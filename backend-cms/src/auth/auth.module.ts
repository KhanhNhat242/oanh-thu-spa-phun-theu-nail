import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { LoginLimiter } from '../cms/domain/rate-limit.js';
import { AdminAuthGuard } from './admin-auth.guard.js';
import { AdminAuthService } from './admin-auth.service.js';
import { AuthController } from './auth.controller.js';

@Module({
  controllers: [AuthController],
  providers: [
    AdminAuthService,
    { provide: LoginLimiter, useValue: new LoginLimiter() },
    { provide: APP_GUARD, useClass: AdminAuthGuard },
  ],
})
export class AuthModule {}
