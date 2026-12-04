import { cacheLife, cacheTag } from 'next/cache'
import { API_URL } from '@/lib/api'
import { buildDefaultContent } from './defaults'
import type { Content, StoredContent } from './types'

export const CONTENT_TAG = 'cms-content'

/**
 * Nội dung cho landing page lấy từ backend (`GET /api/content`), nằm trong static shell.
 * Admin lưu / xoá / khôi phục xong → trang quản trị gọi refreshSiteAction → updateTag(CONTENT_TAG): trang chủ đổi ngay.
 * cacheLife('hours') chỉ là lưới an toàn khi nội dung đổi mà không qua trang quản trị.
 * Backend lỗi / đang ngủ (Render free) quá 60 giây → tạm dùng nội dung mặc định từ data/*.ts để trang không sập.
 */
export async function getContent(): Promise<Content> {
  'use cache'
  cacheTag(CONTENT_TAG)
  cacheLife('hours')
  try {
    const res = await fetch(`${API_URL}/api/content`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(60_000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as StoredContent
    if (!data?.content?.site) throw new Error('Dữ liệu nội dung không hợp lệ')
    return data.content
  } catch (e) {
    console.error('[cms] Không tải được nội dung từ backend – dùng nội dung mặc định:', (e as Error)?.message)
    return buildDefaultContent()
  }
}
