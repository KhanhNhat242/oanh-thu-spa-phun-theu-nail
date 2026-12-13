/**
 * Ký / kiểm tra token phiên admin bằng HMAC-SHA256 – cùng định dạng với repo frontend (`<payload base64url>.<mac>`).
 * Token gửi kèm dưới dạng cookie httpOnly `ot_admin` hoặc header `Authorization: Bearer <token>`.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'ot_admin';
/** Phiên thường: 8 giờ (giây) */
export const SESSION_MAX_AGE = 8 * 60 * 60;
/** "Ghi nhớ đăng nhập": 10 ngày kể từ lúc đăng nhập, KHÔNG tự gia hạn */
export const REMEMBER_MAX_AGE = 10 * 24 * 60 * 60;
/** Bí mật ngắn dễ dò → coi như chưa cấu hình */
export const MIN_SECRET_LENGTH = 32;

const sign = (payload: string, key: string) => createHmac('sha256', key).update(payload).digest('base64url');

export function createSessionToken(secret: string, username: string, maxAge = SESSION_MAX_AGE, now = Date.now()): string {
  if (secret.length < MIN_SECRET_LENGTH) throw new Error('SESSION_SECRET chưa cấu hình hoặc ngắn hơn 32 ký tự');
  const payload = Buffer.from(JSON.stringify({ u: username, exp: now + maxAge * 1000 })).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

/** Trả về tên đăng nhập nếu token hợp lệ, chưa hết hạn và đúng tài khoản đang cấu hình */
export function verifySessionToken(
  token: string | undefined,
  secret: string | undefined,
  expectedUser: string | undefined,
  now = Date.now(),
): string | null {
  if (!secret || secret.length < MIN_SECRET_LENGTH || !token || !expectedUser) return null;
  const [payload, mac] = token.split('.');
  if (!payload || !mac) return null;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { u, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { u?: unknown; exp?: unknown };
    // Hạn nằm trong phần đã ký → không sửa token để kéo dài phiên được
    if (typeof u !== 'string' || typeof exp !== 'number' || exp <= now || exp > now + REMEMBER_MAX_AGE * 1000) return null;
    // Đổi tài khoản trong .env → phiên cũ hết hiệu lực
    return u === expectedUser ? u : null;
  } catch {
    return null;
  }
}
