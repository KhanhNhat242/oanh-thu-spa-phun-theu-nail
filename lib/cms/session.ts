/** Data Access Layer cho phiên admin – gọi trong MỌI trang/Server Action quản trị (proxy chỉ là lớp chặn sớm) */
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { SESSION_COOKIE, verifySessionToken } from './session-token'

export async function getAdminUser(): Promise<string | null> {
  // Kiểm tra hạn phiên dùng Date.now() → chỉ chạy lúc có request thật, không chạy khi Next dựng sẵn trang
  // (Cache Components báo lỗi "Date.now() while prerendering" nếu thiếu – xem docs 08-caching.md)
  await connection()
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value)
}

export async function requireAdmin(): Promise<string> {
  const user = await getAdminUser()
  if (!user) redirect('/admin/login')
  return user
}

/** Đủ biến môi trường để đăng nhập chưa – trang đăng nhập dùng để báo rõ cho dev */
export function isAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD_HASH && (process.env.SESSION_SECRET?.length ?? 0) >= 32)
}
