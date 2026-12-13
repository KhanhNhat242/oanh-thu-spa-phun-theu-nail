'use client'

import { useContent } from '@/components/providers/ContentProvider'
import { Editable } from '@/components/cms/edit'
import { CrownIcon } from './icons'

/**
 * Logo chữ dựng lại từ ấn phẩm gốc (main-logo.jpg là banner ngang, không dùng trực tiếp được):
 * chữ script "Oanh Thư" hồng đậm + vương miện nhỏ + dòng phụ "Spa · Phun Thêu · Nail".
 */
/** tone="light": chữ trắng – dùng khi logo nằm trên ảnh tối (header trong Hero) */
export default function Logo({
  size = 'md',
  tone = 'default',
  className = '',
}: {
  size?: 'md' | 'lg'
  tone?: 'default' | 'light'
  className?: string
}) {
  const { site } = useContent()
  const big = size === 'lg'
  const light = tone === 'light'
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`}>
      <span className="relative">
        <CrownIcon
          className={`absolute text-gold ${big ? '-top-4 left-1 h-4 w-7' : '-top-3 left-0.5 h-3 w-5'}`}
        />
        <span className={`font-script font-bold transition-colors duration-300 ${light ? 'text-white' : 'text-rose-deep'} ${big ? 'text-[44px]' : 'text-[30px] sm:text-[32px]'}`}>
          <Editable path={['site', 'brand']} value={site.brand} label="Tên logo" />
        </span>
      </span>
      <span
        // ≥ 11px để đọc được trên điện thoại (8.5px trước đây bị công cụ kiểm tra báo chữ quá nhỏ)
        className={`mt-0.5 whitespace-nowrap font-medium uppercase transition-colors duration-300 ${light ? 'text-white/85' : 'text-muted'} ${big ? 'text-[12px] tracking-[0.2em]' : 'text-[11px] tracking-[0.12em]'}`}
      >
        <Editable path={['site', 'tagline']} value={site.tagline} label="Dòng phụ logo" />
      </span>
    </span>
  )
}
