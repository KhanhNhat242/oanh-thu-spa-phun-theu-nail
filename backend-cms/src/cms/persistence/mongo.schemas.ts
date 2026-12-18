import { Schema } from 'mongoose';

/**
 * Tên collection MongoDB của CMS. Cần tạo trước (hoặc để Mongoose tự tạo ở lần ghi đầu):
 *  - cms_contents : 1 bản ghi `_id = "main"` chứa toàn bộ nội dung + số phiên bản
 *  - cms_trash    : thùng rác (xoá mềm, giữ 30 ngày)
 *  - bookings     : lịch hẹn khách gửi (dữ liệu cá nhân, tự xoá 90 ngày sau ngày hẹn)
 *  - cms_media    : ảnh admin tải lên (WebP đã nén, `_id` = tên file "<uuid>.webp")
 */
export const COLLECTIONS = {
  contents: 'cms_contents',
  trash: 'cms_trash',
  bookings: 'bookings',
  media: 'cms_media',
} as const;

export const CONTENT_MODEL = 'CmsContent';
export const TRASH_MODEL = 'CmsTrash';
export const BOOKING_MODEL = 'Booking';
export const MEDIA_MODEL = 'CmsMedia';

/** Mã bản ghi nội dung duy nhất */
export const CONTENT_DOC_ID = 'main';

const base = { versionKey: false, minimize: false, strict: true } as const;

export const ContentSchema = new Schema(
  {
    _id: { type: String, required: true },
    revision: { type: Number, required: true },
    updatedAt: { type: String, required: true },
    content: { type: Schema.Types.Mixed, required: true },
  },
  { ...base, collection: COLLECTIONS.contents },
);

export const TrashSchema = new Schema(
  {
    _id: { type: String, required: true },
    list: { type: String, required: true },
    index: { type: Number, required: true },
    item: { type: Schema.Types.Mixed, required: true },
    label: { type: String, required: true },
    where: { type: String, required: true },
    section: { type: String, required: true },
    deletedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { ...base, collection: COLLECTIONS.trash },
);
TrashSchema.index({ deletedAt: -1 });
TrashSchema.index({ expiresAt: 1 });

export const BookingSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    serviceId: { type: String, required: true },
    serviceName: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    note: { type: String, default: '' },
    status: { type: String, required: true, enum: ['new', 'contacted', 'done', 'cancelled'] },
    createdAt: { type: Date, required: true },
    updatedAt: { type: Date, required: true },
  },
  { ...base, collection: COLLECTIONS.bookings },
);
BookingSchema.index({ createdAt: -1 });
BookingSchema.index({ phone: 1, date: 1, time: 1, serviceId: 1 });

export const MediaSchema = new Schema(
  {
    _id: { type: String, required: true },
    data: { type: Buffer, required: true },
    size: { type: Number, required: true },
    createdAt: { type: Date, required: true },
  },
  { ...base, collection: COLLECTIONS.media },
);
MediaSchema.index({ createdAt: -1 });
