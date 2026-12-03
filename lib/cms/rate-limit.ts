/**
 * Chặn dò mật khẩu: sai 5 lần trong 15 phút → khoá IP đó 15 phút.
 * Lưu trong bộ nhớ tiến trình (1 máy chủ `next start`) – đủ cho 1 tài khoản admin.
 */
const WINDOW = 15 * 60 * 1000
const MAX_FAILS = 5
const fails = new Map<string, { count: number; since: number }>()

export function lockedFor(key: string, now = Date.now()): number {
  const f = fails.get(key)
  if (!f || now - f.since > WINDOW) return 0
  return f.count >= MAX_FAILS ? Math.ceil((f.since + WINDOW - now) / 60000) : 0
}

export function recordFail(key: string, now = Date.now()) {
  const f = fails.get(key)
  if (!f || now - f.since > WINDOW) fails.set(key, { count: 1, since: now })
  else f.count++
  // Không để Map phình mãi
  if (fails.size > 1000) for (const [k, v] of fails) if (now - v.since > WINDOW) fails.delete(k)
}

export function clearFails(key: string) {
  fails.delete(key)
}

/** Giới hạn số lần gửi chung (vd. form Đặt lịch: 5 lần / 10 phút mỗi IP) */
const hits = new Map<string, number[]>()

export function tooManyHits(key: string, max = 5, windowMs = 10 * 60 * 1000, now = Date.now()): boolean {
  return (hits.get(key) ?? []).filter((t) => now - t < windowMs).length >= max
}

export function recordHit(key: string, windowMs = 10 * 60 * 1000, now = Date.now()) {
  hits.set(key, [...(hits.get(key) ?? []).filter((t) => now - t < windowMs), now])
  if (hits.size > 1000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k)
}
