'use client'

/**
 * API trang quản trị (CHỈ chạy trên trình duyệt). Backend khác tên miền nên cookie `ot_admin` không dùng được –
 * đăng nhập trả về token, gửi kèm `Authorization: Bearer <token>`.
 * Token lưu ở sessionStorage (mất khi đóng trình duyệt); tick "Ghi nhớ đăng nhập" → localStorage (hạn do backend đặt: 10 ngày).
 * Iframe /admin/preview cùng origin nên đọc được cùng token.
 */
import { refreshSiteAction } from '@/app/admin/refresh-action'
import { apiFetch, type ActionResult } from './api'
import type { AdminSnapshot, Booking, BookingStatus, SectionKey } from './cms/types'

const KEY = 'ot_admin_session'

type Session = { token: string; username: string; expiresAt: string | number }

function storages(): Storage[] {
  try {
    return [window.sessionStorage, window.localStorage]
  } catch {
    return []
  }
}

/** Phiên còn hạn (null = chưa đăng nhập / hết hạn) */
export function getSession(): Session | null {
  for (const s of storages()) {
    try {
      const raw = s.getItem(KEY)
      if (!raw) continue
      const v = JSON.parse(raw) as Session
      const exp = typeof v.expiresAt === 'number' ? v.expiresAt : Date.parse(v.expiresAt)
      if (v.token && Number.isFinite(exp) && exp > Date.now()) return v
      s.removeItem(KEY)
    } catch {
      // dữ liệu hỏng → coi như chưa đăng nhập
    }
  }
  return null
}

export function clearSession() {
  for (const s of storages()) {
    try {
      s.removeItem(KEY)
    } catch {
      // bỏ qua
    }
  }
}

/** Phiên hết hạn giữa chừng → về trang đăng nhập (trang quản trị lẫn iframe xem trước) */
function toLogin() {
  clearSession()
  const top = window.top ?? window
  top.location.replace('/admin/login?het-han=1')
}

async function admin<T>(path: string, opts: Parameters<typeof apiFetch>[1] = {}): Promise<ActionResult<T>> {
  const session = getSession()
  if (!session) {
    toLogin()
    return { ok: false, error: 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.', status: 401 }
  }
  const res = await apiFetch<T>(path, { ...opts, token: session.token })
  if (!res.ok && res.status === 401) toLogin()
  return res
}

export async function login(input: { username: string; password: string; remember: boolean }): Promise<ActionResult<Session>> {
  const res = await apiFetch<Session>('/api/admin/auth/login', { method: 'POST', body: input })
  if (!res.ok) return res
  clearSession()
  try {
    ;(input.remember ? window.localStorage : window.sessionStorage).setItem(KEY, JSON.stringify(res.data))
  } catch {
    return { ok: false, error: 'Trình duyệt đang chặn lưu dữ liệu – hãy tắt chế độ chặn rồi thử lại.', status: 0 }
  }
  return res
}

export async function logout() {
  const session = getSession()
  clearSession()
  // Chỉ để backend xoá cookie (nếu có); token Bearer hết hiệu lực theo hạn
  await apiFetch('/api/admin/auth/logout', { method: 'POST', token: session?.token })
  window.location.replace('/admin/login')
}

export const getSnapshot = () => admin<AdminSnapshot>('/api/admin/snapshot')

/** Lưu các phần nội dung của tab đang mở (vd. { site, contact }); revision lệch → 409 */
export const saveSections = (patch: Partial<Record<SectionKey, unknown>>, revision: number) =>
  admin<AdminSnapshot>('/api/admin/content', { method: 'PUT', body: { patch, revision } })

export const trashItem = (list: string, itemId: string) => admin<AdminSnapshot>('/api/admin/trash', { method: 'POST', body: { list, itemId } })

export const restoreItem = (trashId: string) => admin<AdminSnapshot>(`/api/admin/trash/${encodeURIComponent(trashId)}/restore`, { method: 'POST' })

/** trashId = null → dọn sạch thùng rác */
export const purgeTrash = (trashId: string | null) =>
  admin<AdminSnapshot>(trashId ? `/api/admin/trash/${encodeURIComponent(trashId)}` : '/api/admin/trash', { method: 'DELETE' })

export const listBookings = () => admin<Booking[]>('/api/admin/bookings')

export const setBookingStatus = (id: string, status: BookingStatus) =>
  admin<Booking[]>(`/api/admin/bookings/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } })

/** Xoá lịch hẹn → Thùng rác */
export const trashBooking = (id: string) => admin<AdminSnapshot>(`/api/admin/bookings/${encodeURIComponent(id)}`, { method: 'DELETE' })

export async function uploadImage(file: File): Promise<ActionResult<string>> {
  const fd = new FormData()
  fd.append('file', file)
  const res = await admin<{ src: string }>('/api/admin/uploads', { method: 'POST', body: fd })
  return res.ok ? { ok: true, data: res.data.src } : res
}

/** Báo Next xoá cache nội dung trang chủ sau khi lưu – false: trang chủ cập nhật theo hạn cache (≤ 1 giờ) */
export async function refreshSite(): Promise<boolean> {
  const session = getSession()
  if (!session) return false
  try {
    return await refreshSiteAction(session.token)
  } catch {
    return false
  }
}

export const listImages = () => admin<{ src: string; uploaded: boolean }[]>('/api/admin/images')
