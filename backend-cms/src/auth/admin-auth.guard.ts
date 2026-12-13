import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { SESSION_COOKIE } from '../cms/domain/session-token.js';
import { AdminAuthService } from './admin-auth.service.js';
import { IS_PUBLIC } from './public.decorator.js';

/** Đọc token từ header `Authorization: Bearer …` hoặc cookie httpOnly `ot_admin` */
export function readSessionToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim();
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === SESSION_COOKIE) {
      try {
        return decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

/** Guard toàn cục: mọi route cần phiên admin hợp lệ, trừ route gắn @Public() */
@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AdminAuthService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()])) return true;
    const req = context.switchToHttp().getRequest<Request & { adminUser?: string }>();
    const user = this.auth.verify(readSessionToken(req));
    if (!user) throw new UnauthorizedException('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.');
    req.adminUser = user;
    return true;
  }
}
