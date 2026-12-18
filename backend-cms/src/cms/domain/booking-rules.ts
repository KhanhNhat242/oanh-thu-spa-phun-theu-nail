/**
 * Quy tắc lịch hẹn khách gửi từ form Đặt lịch (REQUIREMENTS 7.4 – C6) – thuần logic, không đụng database.
 */
import { CmsError, DAY } from './errors.js';
import { formatDateKey, getTimeSlots, vietnamNow } from './time.js';
import { BOOKING_RETENTION_DAYS, type Booking, type FixedService } from './types.js';

/** SĐT di động Việt Nam: 10 số, đầu 03 / 05 / 07 / 08 / 09 (chặn 0000000000, số bàn 02…). Khớp frontend BookingForm.tsx */
const PHONE_RE = /^0(3|5|7|8|9)[0-9]{8}$/;
/** Họ tên: chỉ chữ cái (có dấu), khoảng trắng, dấu chấm / gạch nối / nháy đơn – chặn thẻ HTML, emoji, ký tự lạ */
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
/** Đặt trước tối đa 1 năm */
const MAX_AHEAD_DAYS = 366;
/** Chặn database bị lấp đầy nếu có ai gửi tự động liên tục */
export const MAX_BOOKINGS = 5000;

export interface BookingInput {
  name: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  note?: string;
}

export type CleanBooking = Pick<Booking, 'name' | 'phone' | 'note' | 'date' | 'time' | 'serviceId' | 'serviceName'>;

/** Hết hạn lưu: quá 90 ngày sau ngày hẹn (tính từ nửa đêm đầu ngày hẹn giờ Việt Nam) */
export function bookingExpiresAt(date: string): number {
  return Date.parse(`${date}T00:00:00+07:00`) + BOOKING_RETENTION_DAYS * DAY;
}

export function isBookingExpired(b: Pick<Booking, 'date'>, now = Date.now()): boolean {
  const end = bookingExpiresAt(b.date);
  return Number.isFinite(end) && now > end;
}

/** Nhãn hiển thị trong Thùng rác */
export function describeBooking(b: Booking): { label: string; where: string } {
  return { label: `${b.name} – ${b.time} ${formatDateKey(b.date)}`, where: `Lịch hẹn › ${b.serviceName}` };
}

/** Kiểm tra lại toàn bộ dữ liệu khách gửi (không tin kiểm tra phía trình duyệt) */
export function cleanBooking(
  input: BookingInput,
  services: readonly FixedService[],
  hours: { open: string; close: string },
  now = Date.now(),
): CleanBooking {
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const name = str(input?.name).normalize('NFC').replace(/\s+/g, ' ').trim();
  const phone = str(input?.phone).replace(/[\s.-]/g, '');
  const note = str(input?.note).trim();
  const date = str(input?.date);
  const time = str(input?.time);
  const service = services.find((s) => s.id === str(input?.service));

  if (!name || name.length > 60) throw new CmsError('Vui lòng nhập họ tên (tối đa 60 ký tự).');
  if (!NAME_RE.test(name)) throw new CmsError('Họ tên chỉ gồm chữ cái và khoảng trắng.');
  if ((name.match(/\p{L}/gu) ?? []).length < 2) throw new CmsError('Họ tên cần ít nhất 2 chữ cái.');
  if (!PHONE_RE.test(phone)) throw new CmsError('Số điện thoại di động gồm 10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.');
  if (!service) throw new CmsError('Vui lòng chọn dịch vụ.');
  if (note.length > 300) throw new CmsError('Ghi chú tối đa 300 ký tự.');

  const today = vietnamNow(now);
  const day = Date.parse(`${date}T00:00:00Z`);
  if (!DATE_RE.test(date) || !Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== date) {
    throw new CmsError('Ngày hẹn không hợp lệ.');
  }
  if (date < today.date) throw new CmsError('Ngày hẹn đã qua – hãy chọn từ hôm nay trở đi.');
  if (day - Date.parse(`${today.date}T00:00:00Z`) > MAX_AHEAD_DAYS * DAY) throw new CmsError('Tiệm nhận đặt lịch trong vòng 1 năm tới.');
  if (!getTimeSlots(hours).includes(time)) throw new CmsError('Khung giờ không hợp lệ – hãy chọn lại giờ.');
  const [h, m] = time.split(':').map(Number);
  if (date === today.date && h * 60 + m < today.minutes) throw new CmsError('Khung giờ này đã qua – hãy chọn giờ khác.');

  return { name, phone, note, date, time, serviceId: service.id, serviceName: service.name };
}
