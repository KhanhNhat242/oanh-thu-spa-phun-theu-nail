/**
 * Mật khẩu admin băm bằng scrypt (node:crypto).
 * Định dạng ADMIN_PASSWORD_HASH: "scrypt:<salt hex>:<hash hex>" – sinh bằng `npm run admin:hash-password -- "mat-khau"`
 * (cùng định dạng với script của repo frontend, nên dùng lại được giá trị cũ).
 */
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const KEY_LEN = 64;
/** Băm giả khi chưa cấu hình hash – thời gian phản hồi không lộ cấu hình */
const DUMMY_SALT = Buffer.alloc(16);

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEY_LEN);
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string | undefined): Promise<boolean> {
  const [algo, saltHex, hashHex] = (stored ?? '').split(':');
  if (algo !== 'scrypt' || !saltHex || !hashHex) {
    await scrypt(password, DUMMY_SALT, KEY_LEN);
    return false;
  }
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length || KEY_LEN);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** So sánh chuỗi thời gian hằng (không lộ độ dài phần trùng) */
export function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
