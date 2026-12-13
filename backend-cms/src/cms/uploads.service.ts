/**
 * Ảnh admin tải lên: nén bằng sharp rồi lưu trên đĩa (thư mục UPLOAD_DIR), phục vụ qua GET /media/:file.
 * Đường dẫn ảnh lưu trong nội dung có dạng "/media/<uuid>.webp" – giống repo frontend.
 */
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';
import { CmsError, DAY } from './domain/errors.js';

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
/** Tên file do server sinh → route /media chỉ phục vụ đúng dạng này (chặn đọc file khác trên đĩa) */
export const UPLOAD_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;

export interface UploadedImage {
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class UploadsService {
  readonly dir: string;

  constructor(config: ConfigService) {
    this.dir = path.resolve(config.get<string>('UPLOAD_DIR') ?? path.join(process.cwd(), 'storage', 'uploads'));
  }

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
    await fs.mkdir(this.dir, { recursive: true });
    await fs.writeFile(path.join(this.dir, name), out);
    return `/media/${name}`;
  }

  async read(name: string): Promise<Buffer | null> {
    if (!UPLOAD_NAME.test(name)) return null;
    try {
      return await fs.readFile(path.join(this.dir, name));
    } catch {
      return null;
    }
  }

  /** Ảnh đã tải lên, mới nhất trước */
  async list(): Promise<string[]> {
    try {
      const entries = await fs.readdir(this.dir, { withFileTypes: true });
      const stats = await Promise.all(
        entries
          .filter((e) => e.isFile() && UPLOAD_NAME.test(e.name))
          .map(async (e) => ({ name: e.name, t: (await fs.stat(path.join(this.dir, e.name))).mtimeMs })),
      );
      return stats.sort((a, b) => b.t - a.t).map((s) => `/media/${s.name}`);
    } catch {
      return [];
    }
  }

  /** Xoá ảnh không nằm trong `used`; chừa ảnh mới tải trong 24 giờ (có thể đang nằm trong bản nháp chưa lưu) */
  async removeUnused(used: Set<string>, now = Date.now()) {
    let files: string[];
    try {
      files = await fs.readdir(this.dir);
    } catch {
      return;
    }
    await Promise.all(
      files
        .filter((f) => UPLOAD_NAME.test(f) && !used.has(f))
        .map(async (f) => {
          const file = path.join(this.dir, f);
          const stat = await fs.stat(file);
          if (now - stat.mtimeMs > DAY) await fs.unlink(file);
        }),
    );
  }
}
