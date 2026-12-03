'use server'

import { timingSafeEqual } from 'node:crypto'
import { updateTag } from 'next/cache'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { CONTENT_TAG } from '@/lib/cms/content'
import { verifyPassword } from '@/lib/cms/password'
import { clearFails, lockedFor, recordFail } from '@/lib/cms/rate-limit'
import { ValidationError } from '@/lib/cms/schema'
import { isAuthConfigured, requireAdmin } from '@/lib/cms/session'
import { REMEMBER_MAX_AGE, SESSION_COOKIE, SESSION_MAX_AGE, createSessionToken } from '@/lib/cms/session-token'
import { readBookings, setBookingStatus } from '@/lib/cms/bookings'
import { CmsError, purgeTrash, restoreItem, saveSections, trashBooking, trashItem } from '@/lib/cms/store'
import type { AdminSnapshot, Booking, BookingStatus, SectionKey } from '@/lib/cms/types'
import { saveUpload } from '@/lib/cms/uploads'

export type ActionResult<T = AdminSnapshot> = { ok: true; data: T } | { ok: false; error: string }

/**
 * Mọi action quản trị tự kiểm tra phiên (không tin proxy / giao diện) rồi mới thao tác.
 * Lỗi dữ liệu → trả thông báo tiếng Việt; lỗi khác → ghi log server, báo chung chung.
 */
async function guarded<T>(fn: () => Promise<T>, refreshSite: boolean): Promise<ActionResult<T>> {
  await requireAdmin()
  try {
    const data = await fn()
    if (refreshSite) updateTag(CONTENT_TAG)
    return { ok: true, data }
  } catch (e) {
    if (e instanceof CmsError || e instanceof ValidationError) return { ok: false, error: e.message }
    console.error('[cms]', e)
    return { ok: false, error: 'Có lỗi phía máy chủ, chưa lưu được. Hãy thử lại.' }
  }
}

/** Lưu các phần nội dung của tab đang mở (vd. { site, contact }) */
export async function saveSectionsAction(patch: Partial<Record<SectionKey, unknown>>, revision: number) {
  return guarded(() => saveSections(patch, revision), true)
}

export async function trashItemAction(listKey: string, itemId: string) {
  return guarded(() => trashItem(listKey, itemId), true)
}

export async function restoreItemAction(trashId: string) {
  return guarded(() => restoreItem(trashId), true)
}

/** trashId = null → dọn sạch thùng rác */
export async function purgeTrashAction(trashId: string | null) {
  return guarded(() => purgeTrash(trashId), false)
}

/** Lịch hẹn (REQUIREMENTS 7.4 – C6): tải lại danh sách – trang quản trị tự gọi mỗi phút */
export async function listBookingsAction(): Promise<ActionResult<Booking[]>> {
  return guarded(() => readBookings(), false)
}

export async function setBookingStatusAction(id: string, status: BookingStatus): Promise<ActionResult<Booking[]>> {
  return guarded(() => setBookingStatus(id, status), false)
}

/** Xoá lịch hẹn → Thùng rác */
export async function trashBookingAction(id: string) {
  return guarded(() => trashBooking(id), false)
}

export async function uploadImageAction(formData: FormData): Promise<ActionResult<string>> {
  return guarded(async () => {
    const file = formData.get('file')
    if (!(file instanceof File)) throw new CmsError('Chưa chọn ảnh.')
    return saveUpload(file)
  }, false)
}

const sameText = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export async function loginAction(input: { username: string; password: string; remember?: boolean }): Promise<{ ok: false; error: string }> {
  if (!isAuthConfigured()) {
    return { ok: false, error: 'Máy chủ chưa cấu hình tài khoản quản trị (ADMIN_USERNAME, ADMIN_PASSWORD_HASH, SESSION_SECRET).' }
  }
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  const wait = lockedFor(ip)
  if (wait) return { ok: false, error: `Bạn đã nhập sai nhiều lần. Hãy thử lại sau ${wait} phút.` }

  const username = String(input?.username ?? '').trim()
  const password = String(input?.password ?? '')
  // Luôn băm mật khẩu kể cả khi sai tên – thời gian phản hồi không lộ tên đăng nhập đúng
  const passOk = await verifyPassword(password, process.env.ADMIN_PASSWORD_HASH)
  if (!passOk || !sameText(username, process.env.ADMIN_USERNAME!)) {
    recordFail(ip)
    return { ok: false, error: 'Tên đăng nhập hoặc mật khẩu không đúng.' }
  }
  clearFails(ip)
  // Ghi nhớ → cookie + token sống 10 ngày; không → 8 giờ
  const maxAge = input?.remember === true ? REMEMBER_MAX_AGE : SESSION_MAX_AGE
  ;(await cookies()).set(SESSION_COOKIE, createSessionToken(username, maxAge), {
    httpOnly: true,
    // Bản chạy thật phải có HTTPS; ADMIN_COOKIE_INSECURE=1 chỉ dùng khi thử trên máy chủ chưa có HTTPS
    secure: process.env.NODE_ENV === 'production' && process.env.ADMIN_COOKIE_INSECURE !== '1',
    sameSite: 'lax',
    path: '/',
    maxAge,
  })
  redirect('/admin')
}

export async function logoutAction() {
  ;(await cookies()).delete(SESSION_COOKIE)
  redirect('/admin/login')
}
