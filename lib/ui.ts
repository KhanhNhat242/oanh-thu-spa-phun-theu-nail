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
