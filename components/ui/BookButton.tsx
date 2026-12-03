'use client'

import type { ReactNode } from 'react'
import { useEdit } from '@/components/cms/edit'
import type { ServiceId } from '@/lib/cms/types'

export const BOOK_EVENT = 'oanhthu:book'

export interface BookEventDetail {
  serviceId?: ServiceId
  note?: string
}

/** Cuộn tới form đặt lịch và (nếu có) chọn sẵn dịch vụ / ghi chú ưu đãi */
export function requestBooking(detail: BookEventDetail = {}) {
  window.dispatchEvent(new CustomEvent<BookEventDetail>(BOOK_EVENT, { detail }))
  document.getElementById('dat-lich')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function BookButton({
  serviceId,
  note,
  className = '',
  children,
}: BookEventDetail & { className?: string; children: ReactNode }) {
  // Trang quản trị: nút chỉ để xem, chữ bên trong sửa trực tiếp (contentEditable không chạy trong <button>)
  if (useEdit()) return <span className={className}>{children}</span>
  return (
    <button type="button" onClick={() => requestBooking({ serviceId, note })} className={className}>
      {children}
    </button>
  )
}
