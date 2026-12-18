import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminController } from './admin.controller.js';
import { BookingsService } from './bookings.service.js';
import { CmsExceptionFilter } from './cms-exception.filter.js';
import { CmsStoreService } from './cms-store.service.js';
import { WriteQueue } from './domain/exclusive.js';
import { HitLimiter } from './domain/rate-limit.js';
import { CMS_REPOSITORY } from './persistence/cms.repository.js';
import { MongoCmsRepository } from './persistence/mongo-cms.repository.js';
import { MEDIA_REPOSITORY } from './persistence/media.repository.js';
import { MongoMediaRepository } from './persistence/mongo-media.repository.js';
import {
  BOOKING_MODEL,
  BookingSchema,
  CONTENT_MODEL,
  ContentSchema,
  MEDIA_MODEL,
  MediaSchema,
  TRASH_MODEL,
  TrashSchema,
} from './persistence/mongo.schemas.js';
import { PublicController } from './public.controller.js';
import { PurgeScheduler } from './purge.scheduler.js';
import { UploadsService } from './uploads.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CONTENT_MODEL, schema: ContentSchema },
      { name: TRASH_MODEL, schema: TrashSchema },
      { name: BOOKING_MODEL, schema: BookingSchema },
      { name: MEDIA_MODEL, schema: MediaSchema },
    ]),
  ],
  controllers: [PublicController, AdminController],
  providers: [
    { provide: CMS_REPOSITORY, useClass: MongoCmsRepository },
    { provide: MEDIA_REPOSITORY, useClass: MongoMediaRepository },
    // Một hàng đợi ghi dùng chung cho nội dung, thùng rác và lịch hẹn
    { provide: WriteQueue, useValue: new WriteQueue() },
    // Form Đặt lịch: 5 lần / 10 phút mỗi IP
    { provide: HitLimiter, useValue: new HitLimiter(5, 10 * 60 * 1000) },
    { provide: APP_FILTER, useClass: CmsExceptionFilter },
    CmsStoreService,
    BookingsService,
    UploadsService,
    PurgeScheduler,
  ],
})
export class CmsModule {}
