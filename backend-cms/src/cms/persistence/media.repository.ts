/** Token DI cho kho ảnh tải lên – bản chạy thật là MongoMediaRepository, test dùng InMemoryMediaRepository */
export const MEDIA_REPOSITORY = Symbol('MEDIA_REPOSITORY');

/** Một ảnh đã nén (WebP), khoá theo tên file do server sinh, vd. "<uuid>.webp" */
export interface StoredMedia {
  name: string;
  data: Buffer;
  createdAt: Date;
}

/**
 * Lưu ảnh admin tải lên trong database (không lưu trên đĩa máy chủ: đĩa của Render gói miễn phí
 * bị xoá mỗi lần server ngủ / khởi động lại / deploy).
 */
export interface MediaRepository {
  insert(media: StoredMedia): Promise<void>;
  /** Bytes của ảnh, null nếu không có */
  get(name: string): Promise<Buffer | null>;
  /** Tên ảnh, mới nhất trước (không tải bytes) */
  listNames(): Promise<string[]>;
  /** Xoá ảnh không nằm trong `keep` và tải lên trước `before`. Trả về số ảnh đã xoá */
  deleteUnused(keep: Set<string>, before: Date): Promise<number>;
}
