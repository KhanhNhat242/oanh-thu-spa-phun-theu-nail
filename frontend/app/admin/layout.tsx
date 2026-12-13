import { AntdRegistry } from '@ant-design/nextjs-registry'
import { Suspense } from 'react'

/**
 * Chỉ khu quản trị dùng AntdRegistry: gom style antd vào HTML dựng sẵn để trang đăng nhập / quản trị không nháy giao diện.
 * Không đặt ở layout gốc – registry tạo cache bằng Math.random(), Next (cacheComponents) huỷ phần dựng sẵn bên dưới nó,
 * trang chủ sẽ mất H1 / nội dung trong HTML (lỗi SEO). Khu quản trị không cần SEO (robots chặn /admin) nên chấp nhận được.
 */
export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <Suspense fallback={null}>
      <AntdRegistry>{children}</AntdRegistry>
    </Suspense>
  )
}
