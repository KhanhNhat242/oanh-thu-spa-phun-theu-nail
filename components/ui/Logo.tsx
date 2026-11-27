import { site } from '@/data/site'
import { CrownIcon } from './icons'

/**
 * Logo chữ dựng lại từ ấn phẩm gốc (main-logo.jpg là banner ngang, không dùng trực tiếp được):
 * chữ script "Oanh Thư" hồng đậm + vương miện nhỏ + dòng phụ "Spa · Phun Thêu · Nail".
 */
export default function Logo({ size = 'md', className = '' }: { size?: 'md' | 'lg'; className?: string }) {
  const big = size === 'lg'
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`}>
      <span className="relative">
        <CrownIcon
          className={`absolute text-gold ${big ? '-top-4 left-1 h-4 w-7' : '-top-3 left-0.5 h-3 w-5'}`}
        />
        <span className={`font-script font-bold text-rose-deep ${big ? 'text-[44px]' : 'text-[30px] sm:text-[32px]'}`}>
          {site.brand}
        </span>
      </span>
      <span
        className={`mt-0.5 whitespace-nowrap font-medium uppercase tracking-[0.22em] text-muted ${big ? 'text-[11px]' : 'text-[8.5px]'}`}
      >
        {site.tagline}
      </span>
    </span>
  )
}
