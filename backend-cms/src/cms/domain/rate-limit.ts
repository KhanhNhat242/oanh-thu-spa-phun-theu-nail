/**
 * Giới hạn trong bộ nhớ tiến trình (1 máy chủ) – đủ cho 1 tài khoản admin và form Đặt lịch của 1 tiệm.
 * - Đăng nhập: sai 5 lần trong 15 phút → khoá IP đó tới hết 15 phút.
 * - Gửi form: tối đa `max` lần trong `windowMs` mỗi khoá.
 */
const LOGIN_WINDOW = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 5;
const MAX_KEYS = 1000;

export class LoginLimiter {
  private readonly fails = new Map<string, { count: number; since: number }>();

  /** Số phút còn bị khoá (0 = không khoá) */
  lockedFor(key: string, now = Date.now()): number {
    const f = this.fails.get(key);
    if (!f || now - f.since > LOGIN_WINDOW) return 0;
    return f.count >= LOGIN_MAX_FAILS ? Math.ceil((f.since + LOGIN_WINDOW - now) / 60000) : 0;
  }

  recordFail(key: string, now = Date.now()) {
    const f = this.fails.get(key);
    if (!f || now - f.since > LOGIN_WINDOW) this.fails.set(key, { count: 1, since: now });
    else f.count++;
    if (this.fails.size > MAX_KEYS) for (const [k, v] of this.fails) if (now - v.since > LOGIN_WINDOW) this.fails.delete(k);
  }

  clear(key: string) {
    this.fails.delete(key);
  }
}

export class HitLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly max = 5,
    private readonly windowMs = 10 * 60 * 1000,
  ) {}

  tooMany(key: string, now = Date.now()): boolean {
    return (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs).length >= this.max;
  }

  record(key: string, now = Date.now()) {
    this.hits.set(key, [...(this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs), now]);
    if (this.hits.size > MAX_KEYS) for (const [k, v] of this.hits) if (v.every((t) => now - t >= this.windowMs)) this.hits.delete(k);
  }
}
