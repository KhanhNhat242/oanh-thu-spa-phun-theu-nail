import type { Metadata } from 'next'
import Link from 'next/link'
import LoginForm from '@/components/admin/LoginForm'

export const metadata: Metadata = {
  title: 'Đăng nhập quản trị | OANH THƯ',
  robots: { index: false, follow: false },
}

/** Trang đăng nhập admin (REQUIREMENTS 7.4 – C1). Đã đăng nhập → LoginForm chuyển thẳng tới /admin */
export default function LoginPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-blush px-4 py-12">
      <div className="w-full max-w-[420px]">
        <div className="rounded-[20px] border border-pink/60 bg-white p-6 shadow-soft sm:p-8">
          <p className="font-script text-[32px] leading-none font-bold text-rose-deep">Oanh Thư</p>
          <h1 className="mt-3 font-heading text-2xl font-semibold text-ink">Đăng nhập quản trị</h1>
          <p className="mt-1 mb-6 text-[15px] text-muted">Dành cho chủ tiệm để sửa chữ và ảnh trên trang web.</p>
          <LoginForm />
        </div>
        <p className="mt-5 text-center">
          <Link href="/" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-rose-deep underline-offset-4 hover:underline">
            ← Về trang chủ
          </Link>
        </p>
      </div>
    </main>
  )
}
