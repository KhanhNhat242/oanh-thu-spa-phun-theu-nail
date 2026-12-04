/**
 * Gọi API backend CMS (NestJS, repo riêng). Frontend chỉ còn giao diện – mọi kiểm tra dữ liệu, lưu trữ,
 * phiên đăng nhập, giới hạn số lần gửi, thùng rác, tự dọn mục quá hạn đều nằm ở backend.
 * Lỗi backend dạng `{ statusCode, message, error }` – `message` là thông báo tiếng Việt (hoặc mảng thông báo).
 */

/** Gốc API – đổi bằng NEXT_PUBLIC_API_URL (được nhúng lúc build) */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'https://oanh-thu-spa-phun-theu-nail-backend-cms.onrender.com').replace(/\/+$/, '')

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string; status: number }

const NETWORK_ERROR = 'Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.'

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Object → gửi JSON; FormData → gửi multipart */
  body?: unknown
  token?: string | null
  signal?: AbortSignal
}

function errorText(data: unknown, status: number): string {
  const m = (data as { message?: unknown } | null)?.message
  if (typeof m === 'string' && m.trim()) return m
  if (Array.isArray(m) && m.length) return m.filter((x) => typeof x === 'string').join(' ')
  if (status === 413) return 'Ảnh quá lớn – tối đa 8MB.'
  if (status === 429) return 'Bạn thao tác quá nhanh. Hãy thử lại sau ít phút.'
  return 'Có lỗi phía máy chủ. Hãy thử lại.'
}

/** Không bao giờ ném lỗi: lỗi mạng / lỗi máy chủ đều trả về `{ ok: false, error }` */
export async function apiFetch<T>(path: string, opts: ApiOptions = {}): Promise<ActionResult<T>> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  let body: BodyInit | undefined
  if (opts.body instanceof FormData) body = opts.body
  else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(opts.body)
  }
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, { method: opts.method ?? 'GET', headers, body, signal: opts.signal, cache: 'no-store' })
  } catch {
    return { ok: false, error: NETWORK_ERROR, status: 0 }
  }
  // 204 (đăng xuất) không có nội dung
  const text = await res.text().catch(() => '')
  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }
  if (!res.ok) return { ok: false, error: errorText(data, res.status), status: res.status }
  return { ok: true, data: data as T }
}
