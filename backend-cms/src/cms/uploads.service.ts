/**
 * Ảnh admin tải lên: nén bằng sharp rồi lưu trong MongoDB (collection cms_media), phục vụ qua GET /media/:file.
 * Không lưu trên đĩa: đĩa của Render gói miễn phí bị xoá mỗi lần server ngủ / khởi động lại / deploy.
 * Đường dẫn ảnh lưu trong nội dung có dạng "/media/<uuid>.webp" – giống repo frontend.
 */
import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { CmsError, DAY } from './domain/errors.js';
import { MEDIA_REPOSITORY, type MediaRepository } from './persistence/media.repository.js';

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
/** Tên file do server sinh → route /media chỉ nhận đúng dạng này */
export const UPLOAD_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;

export interface UploadedImage {
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class UploadsService {
  constructor(@Inject(MEDIA_REPOSITORY) private readonly media: MediaRepository) {}

  /**
   * Xoay theo EXIF, thu về cạnh dài ≤ 1920px, bỏ metadata (vị trí GPS…), lưu WebP.
   * Trả về đường dẫn "/media/<tên file>".
   */
  async save(file: UploadedImage | undefined): Promise<string> {
    if (!file) throw new CmsError('Chưa chọn ảnh.');
    if (!ACCEPT.includes(file.mimetype)) throw new CmsError('Chỉ nhận ảnh JPG, PNG hoặc WebP.', 415);
    if (file.size > MAX_UPLOAD_BYTES) throw new CmsError('Ảnh quá lớn – tối đa 8MB.', 413);
    let out: Buffer;
    try {
      out = await sharp(file.buffer, { limitInputPixels: 50_000_000 })
        .rotate()
        .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
    } catch {
      throw new CmsError('Không đọc được file ảnh này. Hãy thử ảnh khác.');
    }
    const name = `${randomUUID()}.webp`;
    await this.media.insert({ name, data: out, createdAt: new Date() });
    return `/media/${name}`;
  }

  read(name: string): Promise<Buffer | null> {
    if (!UPLOAD_NAME.test(name)) return Promise.resolve(null);
    return this.media.get(name);
  }

  /** Ảnh đã tải lên, mới nhất trước */
  async list(): Promise<string[]> {
    return (await this.media.listNames()).map((name) => `/media/${name}`);
  }

  /** Xoá ảnh không nằm trong `used`; chừa ảnh mới tải trong 24 giờ (có thể đang nằm trong bản nháp chưa lưu) */
  async removeUnused(used: Set<string>, now = Date.now()) {
    await this.media.deleteUnused(used, new Date(now - DAY));
  }
}
