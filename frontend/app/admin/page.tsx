import type { Metadata } from 'next'
import AdminLoader from '@/components/admin/AdminLoader'

export const metadata: Metadata = {
  title: 'Quản trị nội dung | OANH THƯ',
  robots: { index: false, follow: false },
}

/** Trang quản trị CMS (REQUIREMENTS 7.4 – C2). Phiên + dữ liệu lấy từ backend phía trình duyệt (AdminLoader) */
export default function AdminPage() {
  return (
    <div className="bg-blush">
      <AdminLoader />
    </div>
  )
}
