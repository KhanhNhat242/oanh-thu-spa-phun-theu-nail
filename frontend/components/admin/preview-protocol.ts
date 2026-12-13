/**
 * Giao thức trao đổi giữa trang quản trị (/admin) và bản xem trước sửa trực tiếp (/admin/preview, chạy trong iframe).
 * - Trang quản trị giữ bản nháp + lưu / thùng rác / modal chưa lưu; iframe chỉ hiển thị section và báo thay đổi.
 * - Chỉ nhận tin nhắn cùng origin (kiểm tra ở cả 2 phía).
 */
import type { Content, SectionKey } from '@/lib/cms/types'

export type EditTab = 'site' | 'hero' | 'about' | 'services' | 'pricing' | 'beforeAfter' | 'promotions' | 'gallery' | 'booking'
/** Tab không sửa nội dung: lịch hẹn khách gửi (C6), thùng rác */
export type TabKey = EditTab | 'bookings' | 'trash'

/** Mỗi tab = một (hoặc vài) section của landing page; `sections` = phần nội dung được sửa & lưu cùng nhau */
export const EDIT_TABS: { key: EditTab; label: string; sections: SectionKey[]; hint: string }[] = [
  { key: 'site', label: 'Thông tin tiệm & liên hệ', sections: ['site', 'contact'], hint: 'Menu, section Liên hệ và chân trang' },
  { key: 'hero', label: 'Hero (đầu trang)', sections: ['hero'], hint: 'Bấm chặng trên thanh tiến trình để chọn ảnh cần sửa' },
  { key: 'about', label: 'Giới thiệu', sections: ['about'], hint: 'Bấm vào ảnh mảnh ghép để đổi ảnh' },
  { key: 'services', label: 'Dịch vụ', sections: ['services'], hint: 'Bấm ‹ › hoặc bấm thẻ để chọn dịch vụ; sửa / thêm / ẩn / xoá ngay dưới carousel' },
  { key: 'pricing', label: 'Bảng giá', sections: ['pricing'], hint: 'Bấm vào giá để sửa số tiền; rê chuột vào dòng để xoá / đổi thứ tự' },
  { key: 'beforeAfter', label: 'Trước – sau', sections: ['beforeAfter'], hint: 'Chọn tab nhóm và ca cần sửa; nút Đổi ảnh ở góc dưới khung so sánh' },
  { key: 'promotions', label: 'Ưu đãi', sections: ['promotions'], hint: 'Mặt trước và mặt sau phiếu hiện cạnh nhau để sửa' },
  { key: 'gallery', label: 'Không gian', sections: ['gallery'], hint: 'Bấm vào ảnh để đổi ảnh, chú thích, tâm ảnh' },
  { key: 'booking', label: 'Đặt lịch', sections: ['booking'], hint: 'Form đặt lịch cố định theo phiếu, chỉ sửa chữ bên trái' },
]

export const TAB_KEYS: TabKey[] = ['bookings', ...EDIT_TABS.map((t) => t.key), 'trash']

/** Tên mục trên URL (/admin?muc=lich-hen) – tải lại trang vẫn ở đúng mục đang xem */
const TAB_SLUGS: Record<TabKey, string> = {
  bookings: 'lich-hen',
  site: 'thong-tin-tiem',
  hero: 'hero',
  about: 'gioi-thieu',
  services: 'dich-vu',
  pricing: 'bang-gia',
  beforeAfter: 'truoc-sau',
  promotions: 'uu-dai',
  gallery: 'khong-gian',
  booking: 'dat-lich',
  trash: 'thung-rac',
}
export const tabSlug = (key: TabKey) => TAB_SLUGS[key]
export const tabFromSlug = (slug: string | null): TabKey | null => TAB_KEYS.find((k) => TAB_SLUGS[k] === slug) ?? null
export const isEditTab = (key: TabKey): key is EditTab => key !== 'bookings' && key !== 'trash'
export const tabInfo = (key: EditTab) => EDIT_TABS.find((t) => t.key === key)!

/** Trang quản trị → iframe. `seq` = số thứ tự thay đổi mới nhất trang quản trị đã nhận (iframe bỏ qua bản cũ hơn) */
export type ToPreview = { type: 'cms:state'; tab: EditTab; keys: SectionKey[]; content: Content; seq: number }

/** iframe → trang quản trị */
export type FromPreview = { type: 'cms:ready' } | { type: 'cms:change'; patch: Partial<Content>; seq: number } | { type: 'cms:trash'; listKey: string; itemId: string } | { type: 'cms:save' }

export function pickSections(content: Content, keys: SectionKey[]): Partial<Content> {
  return Object.fromEntries(keys.map((k) => [k, content[k]])) as Partial<Content>
}
