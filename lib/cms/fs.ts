/**
 * Đọc / ghi file JSON của CMS (nội dung, thùng rác, lịch hẹn) – CHỈ chạy trên server.
 * Mọi thao tác ghi xếp chung một hàng qua `exclusive()` để 2 request ghi cùng lúc không đè nhau
 * (vd. khách gửi lịch hẹn đúng lúc admin xoá một lịch khác).
 */
import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'

export const ROOT = process.env.CMS_DATA_DIR ? path.resolve(process.env.CMS_DATA_DIR) : path.join(process.cwd(), 'content')
export const DAY = 24 * 60 * 60 * 1000

/** Lỗi hiển thị được cho người dùng (thông báo tiếng Việt) */
export class CmsError extends Error {}

let queue: Promise<unknown> = Promise.resolve()
export function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn)
  queue = run.catch(() => undefined)
  return run
}

export async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8')) as T
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw e
  }
}

/** Ghi ra file tạm rồi đổi tên – không bao giờ để lại file JSON ghi dở */
export async function writeJson(file: string, data: unknown) {
  await fs.mkdir(ROOT, { recursive: true })
  const tmp = `${file}.${randomUUID()}.tmp`
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8')
  await fs.rename(tmp, file)
}
