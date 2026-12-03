/** Ảnh admin tải lên – CHỈ chạy trên server. Nén theo rule ảnh của dự án (CLAUDE.md mục 5) */
import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { CmsError, UPLOAD_DIR } from './store'

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp']
/** Tên file do server sinh → route /media chỉ phục vụ đúng dạng này (chặn đọc file khác trên đĩa) */
export const UPLOAD_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/

/**
 * Xoay theo EXIF, thu về cạnh dài ≤ 1920px (ảnh slider Hero phủ toàn màn – các ảnh khác hiển thị nhỏ hơn
 * nên next/image tự thu tiếp), bỏ metadata (vị trí GPS…), lưu WebP.
 */
export async function saveUpload(file: File): Promise<string> {
  if (!ACCEPT.includes(file.type)) throw new CmsError('Chỉ nhận ảnh JPG, PNG hoặc WebP.')
  if (file.size > MAX_UPLOAD_BYTES) throw new CmsError('Ảnh quá lớn – tối đa 8MB.')
  let out: Buffer
  try {
    out = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer()
  } catch {
    throw new CmsError('Không đọc được file ảnh này. Hãy thử ảnh khác.')
  }
  const name = `${randomUUID()}.webp`
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, name), out)
  return `/media/${name}`
}

export async function readUpload(name: string): Promise<Buffer | null> {
  if (!UPLOAD_NAME.test(name)) return null
  try {
    return await fs.readFile(path.join(UPLOAD_DIR, name))
  } catch {
    return null
  }
}
