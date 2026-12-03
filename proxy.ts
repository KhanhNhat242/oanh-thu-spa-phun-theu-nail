import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE, verifySessionToken } from '@/lib/cms/session-token'

/**
 * Lớp chặn sớm cho /admin (Next 16: middleware → proxy, chạy Node.js).
 * Chỉ là kiểm tra lạc quan – trang và Server Action vẫn tự gọi requireAdmin().
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const user = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const isLogin = pathname === '/admin/login'

  let res: NextResponse
  if (isLogin && user) res = NextResponse.redirect(new URL('/admin', request.url))
  else if (!isLogin && !user) res = NextResponse.redirect(new URL('/admin/login', request.url))
  else res = NextResponse.next()

  // Trang quản trị không được lên kết quả tìm kiếm
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return res
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
