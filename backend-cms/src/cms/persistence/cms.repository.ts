import type { Booking, BookingStatus, StoredContent, TrashEntry } from '../domain/types.js';

/** Token DI cho lớp lưu trữ – bản chạy thật là MongoCmsRepository, test dùng InMemoryCmsRepository */
export const CMS_REPOSITORY = Symbol('CMS_REPOSITORY');

/**
 * Lớp lưu trữ CMS: nội dung (1 bản ghi có số phiên bản), thùng rác, lịch hẹn.
 * Chỉ đọc / ghi dữ liệu – mọi quy tắc nghiệp vụ nằm ở CmsStoreService / BookingsService.
 */
export interface CmsRepository {
  getContent(): Promise<StoredContent | null>;
  /**
   * Ghi nội dung chỉ khi bản trên database vẫn đang ở `prevRevision` (0 = chưa có bản ghi).
   * Trả về false nếu có người khác vừa lưu (xung đột phiên bản).
   */
  saveContent(next: StoredContent, prevRevision: number): Promise<boolean>;

  /** Mới xoá lên đầu */
  listTrash(): Promise<TrashEntry[]>;
  findTrash(id: string): Promise<TrashEntry | null>;
  insertTrash(entry: TrashEntry): Promise<void>;
  /** `'all'` = dọn sạch. Trả về số mục đã xoá */
  deleteTrash(ids: string[] | 'all'): Promise<number>;

  /** Mới gửi lên đầu */
  listBookings(): Promise<Booking[]>;
  countBookings(): Promise<number>;
  /** Đã có lịch chưa huỷ cùng SĐT + ngày + giờ + dịch vụ */
  hasActiveDuplicate(b: Pick<Booking, 'phone' | 'date' | 'time' | 'serviceId'>): Promise<boolean>;
  /** Thêm mới hoặc ghi lại (khôi phục từ thùng rác) */
  upsertBooking(b: Booking): Promise<void>;
  updateBookingStatus(id: string, status: BookingStatus, updatedAt: string): Promise<Booking | null>;
  deleteBookings(ids: string[]): Promise<number>;
}
