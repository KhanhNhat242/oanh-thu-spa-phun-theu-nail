import { BOOKING_STATUSES, BOOKING_STATUS_LABELS, type Booking, type BookingStatus } from './types'

/**
 * Trạng thái hiển thị của lịch hẹn (REQUIREMENTS 7.4 – C6): thêm "Quá hạn" = còn "Mới" mà đã qua ngày hẹn.
 * Tính từ ngày hẹn, KHÔNG lưu database: qua nửa đêm tự đổi, lịch cũ áp dụng ngay, API giữ nguyên 4 trạng thái.
 */
export type BookingViewStatus = BookingStatus | 'overdue'

export const BOOKING_VIEW_STATUSES: readonly BookingViewStatus[] = ['new', 'overdue', ...BOOKING_STATUSES.filter((s) => s !== 'new')]
export const BOOKING_VIEW_LABELS: Record<BookingViewStatus, string> = { ...BOOKING_STATUS_LABELS, overdue: 'Quá hạn' }

/** today: yyyy-mm-dd theo giờ Việt Nam. Lịch trong hôm nay chưa tính quá hạn */
export function bookingViewStatus(b: Pick<Booking, 'status' | 'date'>, today: string): BookingViewStatus {
  return b.status === 'new' && b.date < today ? 'overdue' : b.status
}

/** Lựa chọn cho một lịch: "Mới" chỉ có khi chưa qua ngày hẹn, "Quá hạn" chỉ có khi đã qua */
export function bookingStatusOptions(b: Pick<Booking, 'date'>, today: string): BookingViewStatus[] {
  const unavailable = b.date < today ? 'new' : 'overdue'
  return BOOKING_VIEW_STATUSES.filter((s) => s !== unavailable)
}

/** Giá trị gửi lên backend: "Quá hạn" được lưu là "Mới" */
export const toStoredStatus = (s: BookingViewStatus): BookingStatus => (s === 'overdue' ? 'new' : s)
