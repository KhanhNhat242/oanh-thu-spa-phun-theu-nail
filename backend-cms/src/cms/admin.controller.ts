import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { BookingsService } from './bookings.service.js';
import { CmsStoreService } from './cms-store.service.js';
import { BOOKING_STATUSES, SECTION_KEYS, SECTION_LABELS, type SectionKey } from './domain/types.js';
import { MAX_UPLOAD_BYTES, UploadsService, type UploadedImage } from './uploads.service.js';

const saveSchema = z.object({
  /** Các phần nội dung của tab đang mở, vd. { site, contact } */
  patch: z.record(z.string(), z.unknown()),
  /** Số phiên bản admin đang sửa – lệch với database → 409 */
  revision: z.number().int().min(0),
});
const trashSchema = z.object({
  /** Khoá danh sách, vd. "hero.slides", "pricing.items:<categoryId>:<groupId>" */
  list: z.string().min(1).max(200),
  itemId: z.string().min(1).max(64),
});
const statusSchema = z.object({ status: z.enum(BOOKING_STATUSES) });
const idSchema = z.string().min(1).max(64);

/** API trang quản trị – mọi route cần phiên admin (guard toàn cục) */
@Controller('admin')
export class AdminController {
  constructor(
    private readonly store: CmsStoreService,
    private readonly bookings: BookingsService,
    private readonly uploads: UploadsService,
  ) {}

  /** Nội dung + thùng rác + lịch hẹn (dọn mục quá hạn trước khi trả về) */
  @Get('snapshot')
  snapshot() {
    return this.store.getAdminSnapshot();
  }

  /** Tên các phần nội dung (tab) */
  @Get('sections')
  sections() {
    return SECTION_KEYS.map((key) => ({ key, label: SECTION_LABELS[key] }));
  }

  /** Lưu các phần nội dung của tab đang mở trong một lần ghi */
  @Put('content')
  save(@Body({ schema: saveSchema }) body: z.infer<typeof saveSchema>) {
    return this.store.saveSections(body.patch as Partial<Record<SectionKey, unknown>>, body.revision);
  }

  /** Xoá mềm một mục danh sách → Thùng rác */
  @Post('trash')
  @HttpCode(200)
  trashItem(@Body({ schema: trashSchema }) body: z.infer<typeof trashSchema>) {
    return this.store.trashItem(body.list, body.itemId);
  }

  @Post('trash/:id/restore')
  @HttpCode(200)
  restore(@Param('id', { schema: idSchema }) id: string) {
    return this.store.restoreItem(id);
  }

  /** Dọn sạch thùng rác (khai báo trước `trash/:id`) */
  @Delete('trash')
  purgeAll() {
    return this.store.purgeTrash(null);
  }

  @Delete('trash/:id')
  purgeOne(@Param('id', { schema: idSchema }) id: string) {
    return this.store.purgeTrash(id);
  }

  @Get('bookings')
  listBookings() {
    return this.bookings.list();
  }

  @Patch('bookings/:id/status')
  setBookingStatus(@Param('id', { schema: idSchema }) id: string, @Body({ schema: statusSchema }) body: z.infer<typeof statusSchema>) {
    return this.bookings.setStatus(id, body.status);
  }

  /** Xoá lịch hẹn → Thùng rác */
  @Delete('bookings/:id')
  trashBooking(@Param('id', { schema: idSchema }) id: string) {
    return this.store.trashBooking(id);
  }

  /** Tải ảnh lên (multipart, trường `file`): JPG/PNG/WebP ≤ 8MB → WebP ≤ 1920px */
  @Post('uploads')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 } }))
  async upload(@UploadedFile() file: UploadedImage | undefined) {
    return { src: await this.uploads.save(file) };
  }

  /** Kho ảnh để chọn lại */
  @Get('images')
  images() {
    return this.store.listImageLibrary();
  }
}
