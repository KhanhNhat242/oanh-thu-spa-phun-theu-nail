/**
 * Ký / kiểm tra cookie phiên admin bằng HMAC-SHA256 (node:crypto).
 * Không phụ thuộc next/headers → dùng được cả trong proxy.ts lẫn Server Component / Server Action.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'

export const SESSION_COOKIE = 'ot_admin'
/** Phiên thường: 8 giờ (giây) */
export const SESSION_MAX_AGE = 8 * 60 * 60
/** Tick "Ghi nhớ đăng nhập": 10 ngày tính từ lúc đăng nhập, KHÔNG tự gia hạn – hết hạn phải nhập lại mật khẩu */
export const REMEMBER_MAX_AGE = 10 * 24 * 60 * 60

function secret(): string | null {
  const s = process.env.SESSION_SECRET
  // Bí mật ngắn dễ dò → coi như chưa cấu hình (không cho đăng nhập)
  return s && s.length >= 32 ? s : null
}

const sign = (payload: string, key: string) => createHmac('sha256', key).update(payload).digest('base64url')

export function createSessionToken(username: string, maxAge = SESSION_MAX_AGE, now = Date.now()): string {
  const key = secret()
  if (!key) throw new Error('SESSION_SECRET chưa cấu hình hoặc ngắn hơn 32 ký tự')
  const payload = Buffer.from(JSON.stringify({ u: username, exp: now + maxAge * 1000 })).toString('base64url')
  return `${payload}.${sign(payload, key)}`
}

/** Trả về tên đăng nhập nếu token hợp lệ, chưa hết hạn và đúng tài khoản đang cấu hình */
export function verifySessionToken(token: string | undefined, now = Date.now()): string | null {
  const key = secret()
  if (!key || !token) return null
  const [payload, mac] = token.split('.')
  if (!payload || !mac) return null
  const expected = Buffer.from(sign(payload, key))
  const given = Buffer.from(mac)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  try {
    const { u, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { u?: unknown; exp?: unknown }
    // Hạn nằm trong phần đã ký → không sửa cookie để kéo dài phiên được
    if (typeof u !== 'string' || typeof exp !== 'number' || exp <= now || exp > now + REMEMBER_MAX_AGE * 1000) return null
    // Đổi tài khoản trong .env → phiên cũ hết hiệu lực
    return u === process.env.ADMIN_USERNAME ? u : null
  } catch {
    return null
  }
}
