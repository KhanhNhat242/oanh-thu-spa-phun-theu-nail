/**
 * Nối 2 chữ cuối bằng khoảng trắng không ngắt (U+00A0) để dòng cuối
 * không bao giờ chỉ còn 1 chữ trên mọi kích thước màn hình.
 * Dùng kèm `text-wrap: pretty/balance` trong globals.css (trình duyệt cũ vẫn an toàn nhờ helper này).
 */
export function nb(text: string): string {
  // Dấu gạch "–" không bao giờ đứng đầu dòng: dính vào chữ phía trước
  const trimmed = text.trim().replace(/ – /g, ' – ')
  const i = trimmed.lastIndexOf(' ')
  if (i <= 0) return trimmed
  return `${trimmed.slice(0, i)} ${trimmed.slice(i + 1)}`
}

/** Định dạng tiền VNĐ: 150000 -> "150.000đ" */
export function formatPrice(value: number): string {
  return `${value.toLocaleString('vi-VN')}đ`
}
