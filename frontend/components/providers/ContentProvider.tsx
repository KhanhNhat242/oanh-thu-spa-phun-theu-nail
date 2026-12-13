'use client'

import { createContext, use, type ReactNode } from 'react'
import type { Content } from '@/lib/cms/types'

/**
 * Nội dung CMS cho Client Component của landing page (Header, slider, bảng giá, form…).
 * page.tsx (Server Component) đọc getContent() một lần rồi truyền xuống đây.
 */
const ContentContext = createContext<Content | null>(null)

export function ContentProvider({ value, children }: { value: Content; children: ReactNode }) {
  return <ContentContext value={value}>{children}</ContentContext>
}

export function useContent(): Content {
  const c = use(ContentContext)
  if (!c) throw new Error('useContent() phải nằm trong <ContentProvider>')
  return c
}
