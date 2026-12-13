/**
 * Đăng nhập admin (REQUIREMENTS 7.4 – C1): 1 tài khoản khai báo bằng biến môi trường
 * (ADMIN_USERNAME, ADMIN_PASSWORD_HASH, SESSION_SECRET). Sai 5 lần / 15 phút → khoá tạm theo IP.
 */
import { Injectable, ServiceUnavailableException, UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sameText, verifyPassword } from '../cms/domain/password.js';
import { LoginLimiter } from '../cms/domain/rate-limit.js';
import {
  MIN_SECRET_LENGTH,
  REMEMBER_MAX_AGE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifySessionToken,
} from '../cms/domain/session-token.js';

export interface LoginResult {
  username: string;
  token: string;
  /** Giây */
  maxAge: number;
  expiresAt: string;
}

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly limiter: LoginLimiter,
  ) {}

  private get username() {
    return this.config.get<string>('ADMIN_USERNAME');
  }
  private get passwordHash() {
    return this.config.get<string>('ADMIN_PASSWORD_HASH');
  }
  private get secret() {
    return this.config.get<string>('SESSION_SECRET');
  }

  isConfigured(): boolean {
    return Boolean(this.username && this.passwordHash && (this.secret?.length ?? 0) >= MIN_SECRET_LENGTH);
  }

  async login(input: { username: string; password: string; remember?: boolean }, ip: string, now = Date.now()): Promise<LoginResult> {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException('Máy chủ chưa cấu hình tài khoản quản trị (ADMIN_USERNAME, ADMIN_PASSWORD_HASH, SESSION_SECRET).');
    }
    const wait = this.limiter.lockedFor(ip, now);
    if (wait) throw new HttpException(`Bạn đã nhập sai nhiều lần. Hãy thử lại sau ${wait} phút.`, HttpStatus.TOO_MANY_REQUESTS);

    const username = input.username.trim();
    // Luôn băm mật khẩu kể cả khi sai tên – thời gian phản hồi không lộ tên đăng nhập đúng
    const passOk = await verifyPassword(input.password, this.passwordHash);
    if (!passOk || !sameText(username, this.username!)) {
      this.limiter.recordFail(ip, now);
      throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng.');
    }
    this.limiter.clear(ip);
    // Ghi nhớ → token sống 10 ngày; không → 8 giờ
    const maxAge = input.remember === true ? REMEMBER_MAX_AGE : SESSION_MAX_AGE;
    return {
      username,
      token: createSessionToken(this.secret!, username, maxAge, now),
      maxAge,
      expiresAt: new Date(now + maxAge * 1000).toISOString(),
    };
  }

  /** Tên admin nếu token hợp lệ */
  verify(token: string | undefined): string | null {
    return verifySessionToken(token, this.secret, this.username);
  }

  /** Cookie chỉ gửi qua HTTPS ở production; ADMIN_COOKIE_INSECURE=1 chỉ dùng khi thử trên máy chủ chưa có HTTPS */
  cookieSecure(): boolean {
    return this.config.get('NODE_ENV') === 'production' && this.config.get('ADMIN_COOKIE_INSECURE') !== '1';
  }
}
