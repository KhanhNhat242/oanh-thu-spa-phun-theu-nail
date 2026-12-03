/**
 * Kiểu nội dung CMS – dùng chung cho landing page (đọc) và trang quản trị (sửa).
 * Mỗi khoá cấp 1 của `Content` = một tab trong trang quản trị = một lần lưu.
 * Mọi phần tử trong danh sách có `id` để xoá mềm / khôi phục đúng chỗ.
 */

export type ServiceId = 'phun-theu' | 'cham-soc-da' | 'goi-dau' | 'nail-makeup' | 'toc'

/** 5 nhóm cố định theo phiếu (REQUIREMENTS mục 5) – CMS không được thêm/xoá/đổi thứ tự */
export const SERVICE_IDS: readonly ServiceId[] = ['phun-theu', 'cham-soc-da', 'goi-dau', 'nail-makeup', 'toc']

/**
 * Mục danh sách có thể ẩn khỏi trang chủ: mỗi danh sách chỉ hiện đúng số mục mặc định
 * (lib/cms/visibility.ts), thêm mục mới thì admin chọn mục nào hiện.
 */
export interface Hideable {
  /** true = chỉ lưu trong CMS, không hiện trên trang chủ */
  hidden?: boolean
}

export interface ImageRef {
  src: string
  alt: string
  /** object-position, vd. "50% 40%" – tâm chủ thể khi ảnh bị cắt */
  position?: string
}

export interface SiteInfo {
  name: string
  brand: string
  tagline: string
  owner: string
  area: string
  /** 10 số, bắt đầu bằng 0 */
  phone: string
  phoneDisplay: string
  links: {
    /** Tự sinh từ `phone` khi lưu */
    tel: string
    zalo: string
    facebook: string
    messenger: string
    maps: string
    mapEmbed: string
  }
  hours: { open: string; close: string; label: string }
}

export interface HeroSlide extends ImageRef, Hideable {
  id: string
  /** Nhãn ngắn trên thanh tiến trình */
  title: string
  caption: string
  position: string
}

export interface HeroContent {
  titleTop: string
  titleScript: string
  desc: string
  ctaLabel: string
  slides: HeroSlide[]
}

export interface TextItem extends Hideable {
  id: string
  title: string
  desc: string
}

export interface AboutContent {
  titleTop: string
  titleMain: string
  desc: string
  image: ImageRef
  usps: TextItem[]
}

/**
 * Dịch vụ trên carousel – danh sách tự do (admin thêm / sửa / xoá, khách chọn 03/12).
 * `id` của 5 nhóm phiếu là ServiceId; dịch vụ thêm sau có mã riêng và CHỈ hiện ở carousel.
 */
export interface Service extends Hideable {
  id: string
  order: number
  name: string
  desc: string
  /** Hạng mục con – tách đúng từ tên nhóm trên phiếu */
  tags: string[]
  image?: ImageRef & {
    /** true = ảnh minh hoạ (chưa xác nhận chụp tại tiệm) → hiện nhãn "Ảnh minh hoạ" ở Bảng giá */
    illustrative?: boolean
  }
}

/** Một trong 5 nhóm của phiếu – dùng cho Bảng giá, Đặt lịch, Trước – sau, Ưu đãi (lib/cms/services.ts) */
export type FixedService = Service & { id: ServiceId }

export interface ServicesContent {
  title: string
  items: Service[]
}

export interface PriceItem extends Hideable {
  id: string
  name: string
  price: number
  /** Hiển thị "từ ..." */
  from?: boolean
  unit?: string
}

export interface PriceGroup extends Hideable {
  id: string
  title?: string
  items: PriceItem[]
}

/**
 * Danh mục bảng giá = một tab của Bảng giá (khách yêu cầu 03/12: admin thêm / sửa / xoá danh mục).
 * Danh sách riêng của Bảng giá – không ảnh hưởng form Đặt lịch / Trước – sau / Ưu đãi (vẫn 5 nhóm phiếu).
 * 5 danh mục mặc định giữ mã ServiceId cũ để khoá danh sách trong Thùng rác vẫn khớp.
 */
export interface PriceCategory extends Hideable {
  id: string
  name: string
  /** Ảnh khung vòm / tròn cạnh bảng giá */
  image?: ImageRef & { illustrative?: boolean }
  groups: PriceGroup[]
}

export interface PricingContent {
  title: string
  /** true = giá mẫu (DEMO) → hiện dòng "Giá tham khảo…" */
  demo: boolean
  categories: PriceCategory[]
}

/** Danh mục (tab) Trước – sau – danh sách riêng của section (khách yêu cầu 03/12: admin thêm / sửa / xoá) */
export interface BeforeAfterCategory extends Hideable {
  id: string
  name: string
}

export interface BeforeAfterCase extends Hideable {
  id: string
  /** Mã danh mục Trước – sau (5 danh mục mặc định dùng mã ServiceId cũ) */
  categoryId: string
  /** Tình trạng trước khi làm – chỉ mô tả điều thấy được trong ảnh */
  condition: string
  /** Dịch vụ thực hiện – hạng mục con trong 5 nhóm */
  solution: string
  before: { src: string; alt: string }
  after: { src: string; alt: string }
}

export interface BeforeAfterContent {
  title: string
  categories: BeforeAfterCategory[]
  cases: BeforeAfterCase[]
}

export interface Promotion extends Hideable {
  id: string
  highlight: string
  title: string
  desc: string
  serviceId: ServiceId
  note: string
}

export interface PromotionsContent {
  title: string
  desc: string
  items: Promotion[]
}

export interface GalleryImage extends ImageRef, Hideable {
  id: string
  caption: string
}

export interface GalleryContent {
  title: string
  subtitle: string
  eyebrow: string
  desc: string
  ctaLabel: string
  /** Bố cục bìa tạp chí dùng đúng 8 ảnh theo thứ tự; khác 8 ảnh → lưới đơn giản */
  items: GalleryImage[]
}

export interface BookingContent {
  title: string
  desc: string
  steps: TextItem[]
}

export interface ContactContent {
  title: string
  desc: string
  footerDesc: string
  footerNote: string
}

export interface Content {
  site: SiteInfo
  hero: HeroContent
  about: AboutContent
  services: ServicesContent
  pricing: PricingContent
  beforeAfter: BeforeAfterContent
  promotions: PromotionsContent
  gallery: GalleryContent
  booking: BookingContent
  contact: ContactContent
}

export type SectionKey = keyof Content

export const SECTION_LABELS: Record<SectionKey, string> = {
  site: 'Thông tin tiệm',
  hero: 'Hero (đầu trang)',
  about: 'Giới thiệu',
  services: 'Dịch vụ',
  pricing: 'Bảng giá',
  beforeAfter: 'Trước – sau',
  promotions: 'Ưu đãi',
  gallery: 'Không gian',
  booking: 'Đặt lịch',
  contact: 'Liên hệ & chân trang',
}

export const SECTION_KEYS = Object.keys(SECTION_LABELS) as SectionKey[]

/** Bản lưu trên đĩa: nội dung + số phiên bản (chống ghi đè khi mở 2 tab trình duyệt) */
export interface StoredContent {
  revision: number
  updatedAt: string
  content: Content
}

export interface TrashEntry {
  id: string
  /** Khoá danh sách chứa phần tử – xem lib/cms/lists.ts */
  list: string
  /** Vị trí cũ trong danh sách để khôi phục đúng chỗ */
  index: number
  item: { id: string } & Record<string, unknown>
  label: string
  /** Vị trí hiển thị, vd. "Bảng giá › Nail, makeup, triệt lông body › Nail" */
  where: string
  section: SectionKey
  deletedAt: string
  expiresAt: string
}

export const TRASH_RETENTION_DAYS = 30

/** Trạng thái xử lý lịch hẹn (REQUIREMENTS 7.4 – C6) */
export const BOOKING_STATUSES = ['new', 'contacted', 'done', 'cancelled'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]
export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  new: 'Mới',
  contacted: 'Đã liên hệ',
  done: 'Hoàn thành',
  cancelled: 'Đã huỷ',
}

/** Lịch hẹn khách gửi từ form Đặt lịch – dữ liệu cá nhân, tự xoá sau BOOKING_RETENTION_DAYS ngày kể từ ngày hẹn */
export interface Booking {
  id: string
  name: string
  /** 10 số, bắt đầu bằng 0 */
  phone: string
  serviceId: ServiceId
  /** Tên dịch vụ lúc khách gửi (đổi tên dịch vụ sau đó không làm sai lịch cũ) */
  serviceName: string
  /** yyyy-mm-dd */
  date: string
  /** HH:mm */
  time: string
  note: string
  status: BookingStatus
  createdAt: string
  updatedAt: string
}

export const BOOKING_RETENTION_DAYS = 90

/** Khoá "danh sách" của lịch hẹn trong Thùng rác (không thuộc nội dung CMS) */
export const BOOKINGS_LIST = 'bookings'

/** Phần dữ liệu trang quản trị nhận sau mỗi thao tác ghi */
export interface AdminSnapshot {
  revision: number
  content: Content
  trash: TrashEntry[]
  /** Lịch hẹn, mới gửi lên đầu */
  bookings: Booking[]
}
