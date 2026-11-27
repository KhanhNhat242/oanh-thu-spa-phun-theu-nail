import type { ReactNode } from 'react'
import { nb } from '@/lib/text'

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
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">{children}</div>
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
}: {
  title: string
  desc?: string
  className?: string
}) {
  return (
    <div className={`mb-8 grid gap-4 lg:mb-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-end lg:gap-12 ${className}`}>
      <h2 className="max-w-[620px] font-heading text-[30px] leading-[1.15] font-semibold text-ink sm:text-[36px] lg:text-[42px]">
        {nb(title)}
      </h2>
      {desc && (
        <div className="max-w-[560px] lg:pb-1.5">
          <p className="text-base leading-relaxed text-muted sm:text-[17px]">{nb(desc)}</p>
        </div>
      )}
    </div>
  )
}
