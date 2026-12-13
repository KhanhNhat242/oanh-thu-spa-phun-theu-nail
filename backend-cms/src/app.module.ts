import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module.js';
import { CmsModule } from './cms/cms.module.js';
import { validateEnv } from './config/env.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
        dbName: config.get<string>('MONGODB_DB') || undefined,
        autoIndex: config.get<boolean>('MONGODB_AUTO_INDEX'),
        // Không tự tạo collection – dùng các collection đã tạo sẵn (Mongoose vẫn tạo ở lần ghi đầu nếu thiếu)
        autoCreate: false,
      }),
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    CmsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
