/**
 * Lịch hẹn khách gửi từ form Đặt lịch (REQUIREMENTS 7.4 – C6) – dữ liệu cá nhân:
 * không gửi bên thứ ba, không ghi log nội dung. Xoá mềm / khôi phục / tự xoá quá hạn nằm ở CmsStoreService.
 */
import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { MAX_BOOKINGS, cleanBooking, type BookingInput } from './domain/booking-rules.js';
import { CmsError } from './domain/errors.js';
import { WriteQueue } from './domain/exclusive.js';
import { fixedServices } from './domain/services.js';
import { BOOKING_STATUSES, type Booking, type BookingStatus } from './domain/types.js';
import { CMS_REPOSITORY, type CmsRepository } from './persistence/cms.repository.js';
import { CmsStoreService } from './cms-store.service.js';

@Injectable()
export class BookingsService {
  constructor(
    @Inject(CMS_REPOSITORY) private readonly repo: CmsRepository,
    private readonly queue: WriteQueue,
    private readonly store: CmsStoreService,
  ) {}

  list(): Promise<Booking[]> {
    return this.repo.listBookings();
  }

  /**
   * Lưu lịch hẹn mới. Gửi lại y hệt (cùng SĐT + ngày + giờ + dịch vụ, chưa huỷ) → không tạo bản ghi trùng
   * (khách bấm gửi 2 lần, mạng chập chờn).
   */
  async create(input: BookingInput, now = Date.now()): Promise<void> {
    const content = await this.store.readContent();
    const data = cleanBooking(input, fixedServices(content.services.items), content.site.hours, now);
    await this.queue.run(async () => {
      if (await this.repo.hasActiveDuplicate(data)) return;
      if ((await this.repo.countBookings()) >= MAX_BOOKINGS) {
        throw new CmsError('Tiệm tạm thời chưa nhận thêm lịch qua web. Bạn vui lòng gọi hoặc nhắn Zalo nhé.', 503);
      }
      const at = new Date(now).toISOString();
      await this.repo.upsertBooking({ id: randomUUID(), ...data, status: 'new', createdAt: at, updatedAt: at });
    });
  }

  async setStatus(id: string, status: BookingStatus): Promise<Booking[]> {
    if (!BOOKING_STATUSES.includes(status)) throw new CmsError('Trạng thái không hợp lệ.');
    return this.queue.run(async () => {
      const b = await this.repo.updateBookingStatus(id, status, new Date().toISOString());
      if (!b) throw new CmsError('Lịch hẹn này không còn. Hãy tải lại danh sách.', 404);
      return this.repo.listBookings();
    });
  }
}
