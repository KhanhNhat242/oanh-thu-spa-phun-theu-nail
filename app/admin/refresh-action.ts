'use server'

import { updateTag } from 'next/cache'
import { apiFetch } from '@/lib/api'
import { CONTENT_TAG } from '@/lib/cms/content'

/**
 * Ngoại lệ duy nhất của rule "không Server Action" (CLAUDE.md mục 5): admin lưu nội dung ở backend xong thì báo
 * Next xoá cache trang chủ để hiện ngay (updateTag chỉ gọi được trong Server Action).
 * Không đọc / ghi dữ liệu – token do backend xác thực (/api/admin/auth/me), sai thì bỏ qua (chặn người lạ xoá cache liên tục).
 */
export async function refreshSiteAction(token: string): Promise<boolean> {
  if (typeof token !== 'string' || !token || token.length > 2000) return false
  const me = await apiFetch<{ username?: string }>('/api/admin/auth/me', { token })
  if (!me.ok || !me.data?.username) return false
  updateTag(CONTENT_TAG)
  return true
}
