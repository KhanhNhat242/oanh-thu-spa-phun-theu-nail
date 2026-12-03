import type { Metadata } from 'next'
import { Suspense } from 'react'
import PreviewApp from '@/components/admin/PreviewApp'
import { requireAdmin } from '@/lib/cms/session'
import { listImageLibrary } from '@/lib/cms/store'

export const metadata: Metadata = {
  title: 'Xem trước – Quản trị nội dung | OANH THƯ',
  robots: { index: false, follow: false },
}

/**
 * Bản xem trước sửa trực tiếp – chỉ mở bên trong iframe của /admin (REQUIREMENTS 7.4 – C2).
 * Nội dung do trang quản trị gửi sang qua postMessage; ở đây chỉ kiểm tra phiên + nạp kho ảnh.
 */
export default function PreviewPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-muted">Đang tải bản xem trước…</p>}>
      <PreviewLoader />
    </Suspense>
  )
}

async function PreviewLoader() {
  await requireAdmin()
  return <PreviewApp initialLibrary={await listImageLibrary()} />
}
