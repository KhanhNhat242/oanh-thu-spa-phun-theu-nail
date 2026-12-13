import { Body, Controller, Get, Header, HttpCode, HttpException, HttpStatus, Ip, NotFoundException, Param, Post, StreamableFile } from '@nestjs/common';
import { z } from 'zod';
import { Public } from '../auth/public.decorator.js';
import { BookingsService } from './bookings.service.js';
import { CmsStoreService } from './cms-store.service.js';
import { HitLimiter } from './domain/rate-limit.js';
import { UploadsService } from './uploads.service.js';

/** Kiểm tra chi tiết (tiếng Việt) nằm ở cleanBooking – ở đây chỉ chặn kiểu dữ liệu và độ dài bất thường */
const bookingSchema = z.object({
  name: z.string().max(200),
  phone: z.string().max(30),
  service: z.string().max(64),
  date: z.string().max(10),
  time: z.string().max(5),
  note: z.string().max(1000).optional(),
});
type BookingBody = z.infer<typeof bookingSchema>;

/** API công khai cho landing page – không cần đăng nhập */
@Public()
@Controller()
export class PublicController {
  constructor(
    private readonly store: CmsStoreService,
    private readonly bookings: BookingsService,
    private readonly uploads: UploadsService,
    private readonly bookingLimiter: HitLimiter,
  ) {}

  /** Toàn bộ nội dung trang chủ (gồm cả mục `hidden` – frontend lọc bằng shownOnly như trước) */
  @Get('content')
  async content() {
    const { revision, updatedAt, content } = await this.store.readStored();
    return { revision, updatedAt, content };
  }

  /**
   * Form Đặt lịch (C6): kiểm tra lại toàn bộ dữ liệu, mỗi IP tối đa 5 lần / 10 phút,
   * gửi trùng SĐT + ngày + giờ + dịch vụ không tạo bản ghi mới.
   */
  @Post('bookings')
  @HttpCode(201)
  async createBooking(@Body({ schema: bookingSchema }) body: BookingBody, @Ip() ip: string) {
    const key = `booking:${ip || 'local'}`;
    if (this.bookingLimiter.tooMany(key)) {
      throw new HttpException('Bạn đã gửi nhiều lịch hẹn trong ít phút. Vui lòng gọi hoặc nhắn Zalo cho tiệm nhé.', HttpStatus.TOO_MANY_REQUESTS);
    }
    await this.bookings.create(body);
    this.bookingLimiter.record(key);
    return { ok: true };
  }

  /** Ảnh admin tải lên. Tên file do server sinh (uuid) nên cache vĩnh viễn được */
  @Get('media/:file')
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  @Header('X-Content-Type-Options', 'nosniff')
  async media(@Param('file') file: string) {
    const data = await this.uploads.read(file);
    if (!data) throw new NotFoundException('Không tìm thấy ảnh');
    return new StreamableFile(data, { type: 'image/webp', length: data.length });
  }
}
