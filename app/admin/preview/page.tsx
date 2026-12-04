import type { Metadata } from 'next'
import PreviewApp from '@/components/admin/PreviewApp'

export const metadata: Metadata = {
  title: 'Xem trước – Quản trị nội dung | OANH THƯ',
  robots: { index: false, follow: false },
}

/**
 * Bản xem trước sửa trực tiếp – chỉ mở bên trong iframe của /admin (REQUIREMENTS 7.4 – C2).
 * Nội dung do trang quản trị gửi sang qua postMessage; kho ảnh PreviewApp tự tải từ backend.
 */
export default function PreviewPage() {
  return <PreviewApp />
}
