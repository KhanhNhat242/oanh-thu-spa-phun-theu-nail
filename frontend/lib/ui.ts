/**
 * Class dùng chung – giữ đồng nhất trên toàn trang.
 * Nút: không quầng sáng màu, không "nảy lên" khi hover; chỉ đổi màu 200ms + thu nhẹ khi nhấn (100ms).
 * Accessible: vùng chạm ≥ 48px (nút chính) / 44px (nút phụ), focus 3px.
 */
const focus = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-rose-deep'
const press = 'active:scale-[0.97] active:duration-100'

export const btnPrimary = `inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-rose px-6 text-base font-semibold text-white transition-[background-color,scale] duration-200 ease-out hover:bg-rose-deep ${press} ${focus}`

/** Nút nhỏ dạng viền (CTA phụ trong thẻ) */
export const btnSoft = `inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-rose/40 bg-white px-5 text-[15px] font-semibold text-rose-deep transition-[background-color,border-color,color,scale] duration-200 ease-out hover:border-rose hover:bg-rose hover:text-white ${press} ${focus}`

/**
 * Khung nội dung dùng chung cho mọi section + header/footer (NGUỒN DUY NHẤT – không tự đặt max-w/px riêng).
 * Màn lớn: nội dung trải gần hết bề ngang (khách không muốn khoảng trống thừa 2 mép), lề co giãn 16px → 96px.
 * Đoạn văn vẫn giữ độ rộng đọc 560–640px bằng max-w riêng của chúng.
 */
export const container = 'mx-auto w-full max-w-[1920px] px-[clamp(16px,5vw,96px)]'

/** id khung form trong section Đặt lịch – nút "Đặt lịch" trên mobile cuộn thẳng tới đây (requestBooking) */
export const BOOKING_FORM_ID = 'dat-lich-form'
