import { Body, Controller, Get, HttpCode, Ip, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { SESSION_COOKIE } from '../cms/domain/session-token.js';
import { AdminAuthService } from './admin-auth.service.js';
import { Public } from './public.decorator.js';

const loginSchema = z.object({
  username: z.string().max(100),
  password: z.string().max(200),
  remember: z.boolean().optional(),
});
type LoginBody = z.infer<typeof loginSchema>;

@Controller('admin/auth')
export class AuthController {
  constructor(private readonly auth: AdminAuthService) {}

  /**
   * Đăng nhập: đặt cookie httpOnly `ot_admin` và trả về token (dùng làm `Authorization: Bearer` khi frontend khác tên miền).
   */
  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body({ schema: loginSchema }) body: LoginBody, @Ip() ip: string, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(body, ip || 'local');
    res.cookie(SESSION_COOKIE, result.token, {
      httpOnly: true,
      secure: this.auth.cookieSecure(),
      sameSite: 'lax',
      path: '/',
      maxAge: result.maxAge * 1000,
    });
    res.setHeader('Cache-Control', 'no-store');
    return { username: result.username, token: result.token, expiresAt: result.expiresAt };
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(SESSION_COOKIE, { path: '/' });
  }

  @Get('me')
  me(@Req() req: Request & { adminUser?: string }) {
    return { username: req.adminUser };
  }
}
