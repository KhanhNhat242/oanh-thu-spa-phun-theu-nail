import { Section } from '@/components/ui/Section'
import { Editable } from '@/components/cms/edit'
import type { Content } from '@/lib/cms/types'
import PriceList from './PriceList'

/**
 * Section 4 – Bảng giá (F1) · nền blush tràn viền (khách yêu cầu bỏ khung trắng quanh thẻ 29/11) · 104px / 64px
 * Liền sau Dịch vụ cũng nền blush → kẻ 1 đường hồng mảnh ở mép trên để tách 2 section.
 * Bố cục poster theo ảnh mẫu khách gửi ("price list"): tiêu đề chữ lớn "BẢNG GIÁ" trên 1 dòng;
 * bên dưới là thanh tab (giữ nguyên cơ chế) + nội dung nhóm: nhãn nhóm dạng viên thuốc, danh sách giá, ảnh khung vòm/tròn.
 * Không dùng hoạ tiết lấp chỗ của ảnh mẫu (dấu cộng, vòng cung, ngôi sao) – CLAUDE.md 4.1b.
 */
export default function Pricing({ content }: { content: Content }) {
  const { pricing } = content
  return (
    <Section id="bang-gia" label="Bảng giá" className="border-t border-pink/70 bg-blush py-16 lg:py-[104px]">
      {/* Tiêu đề 1 dòng (khách chọn); mobile 44px để "BẢNG GIÁ" vừa 1 dòng ở màn 360px */}
      <h2 className="text-center font-heading text-[44px] leading-[1.1] font-normal tracking-[0.06em] whitespace-nowrap text-ink uppercase sm:text-[72px] lg:text-[108px]">
        <Editable path={['pricing', 'title']} value={pricing.title} label="Tiêu đề" />
      </h2>

      <PriceList />
    </Section>
  )
}
