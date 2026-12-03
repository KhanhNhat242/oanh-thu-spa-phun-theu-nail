import type { Metadata } from 'next'
import { Suspense } from 'react'
import AdminApp from '@/components/admin/AdminApp'
import { requireAdmin } from '@/lib/cms/session'
import { getAdminSnapshot } from '@/lib/cms/store'

export const metadata: Metadata = {
  title: 'Quản trị nội dung | OANH THƯ',
  robots: { index: false, follow: false },
}

/**
 * Trang quản trị CMS (REQUIREMENTS 7.4 – C2). Đọc cookie phiên → phải nằm trong Suspense (Cache Components):
 * phần khung tĩnh trả về ngay, dữ liệu admin stream vào sau khi kiểm tra phiên.
 */
export default function AdminPage() {
  return (
    <div className="bg-blush">
      <Suspense fallback={<p className="p-8 text-center text-muted">Đang tải trang quản trị…</p>}>
        <AdminLoader />
      </Suspense>
    </div>
  )
}

async function AdminLoader() {
  const user = await requireAdmin()
  return <AdminApp initial={await getAdminSnapshot()} user={user} />
}
