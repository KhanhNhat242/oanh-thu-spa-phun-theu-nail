/**
 * Lịch hẹn khách gửi từ form Đặt lịch (REQUIREMENTS 7.4 – C6) – CHỈ chạy trên server.
 * Lưu ở content/bookings.json (dữ liệu cá nhân: không gửi bên thứ ba, không ghi log nội dung).
 * Xoá mềm / khôi phục / tự xoá quá hạn nằm ở store.ts (dùng chung Thùng rác).
 */
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { getTimeSlots, formatDateKey, vietnamNow } from '@/lib/time'
import { CmsError, DAY, ROOT, exclusive, readJson, writeJson } from './fs'
import { BOOKING_RETENTION_DAYS, BOOKING_STATUSES, type Booking, type BookingStatus, type FixedService } from './types'

const BOOKINGS_FILE = path.join(ROOT, 'bookings.json')
/** Chặn ổ đĩa bị lấp đầy nếu có ai gửi tự động liên tục */
const MAX_BOOKINGS = 5000
const PHONE_RE = /^0\d{9}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
/** Đặt trước tối đa 1 năm */
const MAX_AHEAD_DAYS = 366

export interface BookingInput {
  name: string
  phone: string
  service: string
  date: string
  time: string
  note?: string
}

export async function readBookings(): Promise<Booking[]> {
  const list = (await readJson<Booking[]>(BOOKINGS_FILE)) ?? []
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function writeBookings(list: Booking[]) {
  await writeJson(BOOKINGS_FILE, list)
}

/** Hết hạn lưu: quá 90 ngày sau ngày hẹn (tính theo nửa đêm đầu ngày hẹn giờ Việt Nam) */
export function isBookingExpired(b: Pick<Booking, 'date'>, now = Date.now()): boolean {
  const start = Date.parse(`${b.date}T00:00:00+07:00`)
  return Number.isFinite(start) && now > start + BOOKING_RETENTION_DAYS * DAY
}

/** Nhãn hiển thị trong Thùng rác */
export function describeBooking(b: Booking): { label: string; where: string } {
  return { label: `${b.name} – ${b.time} ${formatDateKey(b.date)}`, where: `Lịch hẹn › ${b.serviceName}` }
}

/** Kiểm tra lại toàn bộ dữ liệu khách gửi (không tin kiểm tra phía trình duyệt) */
function clean(input: BookingInput, services: readonly FixedService[], hours: { open: string; close: string }, now: number) {
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const name = str(input?.name).replace(/\s+/g, ' ').trim()
  const phone = str(input?.phone).replace(/[\s.-]/g, '')
  const note = str(input?.note).trim()
  const date = str(input?.date)
  const time = str(input?.time)
  const service = services.find((s) => s.id === str(input?.service))

  if (!name || name.length > 60) throw new CmsError('Vui lòng nhập họ tên (tối đa 60 ký tự).')
  if (!PHONE_RE.test(phone)) throw new CmsError('Số điện thoại gồm 10 số, bắt đầu bằng 0.')
  if (!service) throw new CmsError('Vui lòng chọn dịch vụ.')
  if (note.length > 300) throw new CmsError('Ghi chú tối đa 300 ký tự.')

  const today = vietnamNow(now)
  const day = Date.parse(`${date}T00:00:00Z`)
  if (!DATE_RE.test(date) || !Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== date) throw new CmsError('Ngày hẹn không hợp lệ.')
  if (date < today.date) throw new CmsError('Ngày hẹn đã qua – hãy chọn từ hôm nay trở đi.')
  if (day - Date.parse(`${today.date}T00:00:00Z`) > MAX_AHEAD_DAYS * DAY) throw new CmsError('Tiệm nhận đặt lịch trong vòng 1 năm tới.')
  if (!getTimeSlots(hours).includes(time)) throw new CmsError('Khung giờ không hợp lệ – hãy chọn lại giờ.')
  const [h, m] = time.split(':').map(Number)
  if (date === today.date && h * 60 + m < today.minutes) throw new CmsError('Khung giờ này đã qua – hãy chọn giờ khác.')

  return { name, phone, note, date, time, serviceId: service.id, serviceName: service.name }
}

/**
 * Lưu lịch hẹn mới. Gửi lại y hệt (cùng SĐT + ngày + giờ + dịch vụ, chưa huỷ) → không tạo bản ghi trùng
 * (khách bấm gửi 2 lần, mạng chập chờn).
 */
export function createBooking(input: BookingInput, services: readonly FixedService[], hours: { open: string; close: string }): Promise<void> {
  const now = Date.now()
  const data = clean(input, services, hours, now)
  return exclusive(async () => {
    const list = await readBookings()
    const dup = list.some((b) => b.status !== 'cancelled' && b.phone === data.phone && b.date === data.date && b.time === data.time && b.serviceId === data.serviceId)
    if (dup) return
    if (list.length >= MAX_BOOKINGS) throw new CmsError('Tiệm tạm thời chưa nhận thêm lịch qua web. Bạn vui lòng gọi hoặc nhắn Zalo nhé.')
    const at = new Date(now).toISOString()
    list.unshift({ id: randomUUID(), ...data, status: 'new', createdAt: at, updatedAt: at })
    await writeBookings(list)
  })
}

export function setBookingStatus(id: string, status: BookingStatus): Promise<Booking[]> {
  if (!BOOKING_STATUSES.includes(status)) throw new CmsError('Trạng thái không hợp lệ.')
  return exclusive(async () => {
    const list = await readBookings()
    const b = list.find((x) => x.id === id)
    if (!b) throw new CmsError('Lịch hẹn này không còn. Hãy tải lại danh sách.')
    b.status = status
    b.updatedAt = new Date().toISOString()
    await writeBookings(list)
    return list
  })
}
