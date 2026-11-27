import Image from 'next/image'
import { Section } from '@/components/ui/Section'
import PriceList from './PriceList'

/**
 * Section 4 – Bảng giá (F1) · nền trắng · 104px / 64px
 * Bố cục kiểu poster: banner ảnh thật + tiêu đề lớn ở trên, "tờ" bảng giá có tab ở dưới.
 */
export default function Pricing() {
  return (
    <Section id="bang-gia" label="Bảng giá" className="bg-white py-16 lg:py-[104px]">
      <div className="overflow-hidden rounded-[24px] border border-pink/60">
        {/* Banner – ảnh cận mi thật tại tiệm, phủ tối để chữ trắng đạt tương phản */}
        <div className="relative isolate flex min-h-[220px] flex-col items-center justify-center px-4 py-10 text-center sm:min-h-[280px] lg:min-h-[320px]">
          <Image src="/images/site/mi-can-canh.jpg" alt="" fill sizes="(min-width: 1200px) 1136px, 100vw" className="-z-10 object-cover object-[50%_45%]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-ink/70" />
          <p className="text-xs font-semibold tracking-[0.32em] text-white/85 uppercase sm:text-sm">Đẹp hơn mỗi ngày</p>
          <h2 className="mt-4 font-heading text-[44px] leading-none font-normal tracking-[0.12em] text-white uppercase sm:text-[64px] lg:text-[80px]">
            Bảng giá
          </h2>
          <p className="mt-4 text-base text-white/90 sm:text-lg">Giá tham khảo theo từng nhóm dịch vụ</p>
        </div>

        <PriceList />
      </div>
    </Section>
  )
}
