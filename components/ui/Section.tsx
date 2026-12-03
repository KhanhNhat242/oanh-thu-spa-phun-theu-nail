import type { ReactNode } from 'react'
import { nb } from '@/lib/text'
import { container } from '@/lib/ui'

/**
 * Khung section chuẩn: padding dọc theo bảng định mức (PC / Mobile) và nền luân phiên.
 * Các giá trị padding được truyền dạng class Tailwind đầy đủ để Tailwind quét được.
 */
export function Section({
  id,
  className = '',
  children,
  label,
}: {
  id?: string
  className?: string
  children: ReactNode
  label?: string
}) {
  return (
    <section id={id} aria-label={label} className={`relative ${className}`}>
      <div className={`${container}`}>{children}</div>
    </section>
  )
}

/**
 * Tiêu đề section – căn trái, desktop chia 2 cột (tiêu đề | mô tả) để không lặp
 * khuôn "eyebrow + tiêu đề + mô tả căn giữa" ở mọi section.
 * Khoảng cách tới nội dung: 32px mobile / 44px desktop.
 */
export function SectionHeading({
  title,
  desc,
  className = '',
  center = false,
  centerMobile = false,
}: {
  /** Chuỗi → tự bọc nb(); ReactNode (vd. <Editable>) → giữ nguyên */
  title: ReactNode
  desc?: ReactNode
  className?: string
  /** Tiêu đề và mô tả xếp 2 dòng, căn giữa ngang – chỉ dùng khi khách yêu cầu (hiện: Ưu đãi) */
  center?: boolean
  /** Căn giữa trên mobile/tablet, desktop vẫn căn trái 2 cột – chỉ dùng khi khách yêu cầu (hiện: Liên hệ) */
  centerMobile?: boolean
}) {
  const t = typeof title === 'string' ? nb(title) : title
  const d = typeof desc === 'string' ? nb(desc) : desc
  if (center) {
    return (
      <div className={`mx-auto mb-8 max-w-[760px] text-center lg:mb-11 ${className}`}>
        <h2 className="font-heading text-[30px] leading-[1.15] font-semibold text-ink sm:text-[36px] lg:text-[42px]">{t}</h2>
        {d && <p className="mx-auto mt-4 max-w-[620px] text-base leading-relaxed text-muted sm:text-[17px]">{d}</p>}
      </div>
    )
  }
  const mobileCenter = centerMobile ? 'mx-auto text-center lg:mx-0 lg:text-left' : ''
  return (
    <div className={`mb-8 grid gap-4 lg:mb-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-end lg:gap-12 ${className}`}>
      <h2 className={`max-w-[620px] ${mobileCenter} font-heading text-[30px] leading-[1.15] font-semibold text-ink sm:text-[36px] lg:text-[42px]`}>
        {t}
      </h2>
      {d && (
        <div className={`max-w-[560px] lg:pb-1.5 ${mobileCenter}`}>
          <p className="text-base leading-relaxed text-muted sm:text-[17px]">{d}</p>
        </div>
      )}
    </div>
  )
}
