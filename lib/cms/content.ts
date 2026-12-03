import { cacheLife, cacheTag } from 'next/cache'
import { readContent } from './store'
import type { Content } from './types'

export const CONTENT_TAG = 'cms-content'

/**
 * Nội dung cho landing page: cache lâu (nằm trong static shell), chỉ làm mới khi admin lưu
 * (Server Action gọi updateTag(CONTENT_TAG)) – xem docs Next 16 "09-revalidating.md".
 */
export async function getContent(): Promise<Content> {
  'use cache'
  cacheTag(CONTENT_TAG)
  cacheLife('max')
  return readContent()
}
