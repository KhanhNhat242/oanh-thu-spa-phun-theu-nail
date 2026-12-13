'use client'

import type { ReactNode } from 'react'
import { useEdit } from '@/components/cms/edit'
import type { ServiceId } from '@/lib/cms/types'
import { BOOKING_FORM_ID } from '@/lib/ui'

export const BOOK_EVENT = 'oanhthu:book'

export interface BookEventDetail {
  serviceId?: ServiceId
  note?: string
}

/**
 * Cuộn tới form đặt lịch và (nếu có) chọn sẵn dịch vụ / ghi chú ưu đãi.
 * Desktop: tới đầu section (tiêu đề bên trái, form bên phải cùng lúc trong màn hình).
 * Mobile/tablet: form nằm dưới phần giới thiệu → cuộn thẳng tới form để thấy ngay ô Họ và tên.
 */
export function requestBooking(detail: BookEventDetail = {}) {
  window.dispatchEvent(new CustomEvent<BookEventDetail>(BOOK_EVENT, { detail }))
  const stacked = window.matchMedia('(max-width: 1023px)').matches
  const target = (stacked && document.getElementById(BOOKING_FORM_ID)) || document.getElementById('dat-lich')
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
