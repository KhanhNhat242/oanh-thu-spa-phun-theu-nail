import { Section } from '@/components/ui/Section'
import PriceList from './PriceList'

/**
 * Section 4 – Bảng giá (F1) · nền trắng · 104px / 64px
 * Bố cục poster theo ảnh mẫu khách gửi ("price list"): tiêu đề chữ lớn "BẢNG GIÁ" trên 1 dòng;
 * bên dưới là thanh tab (giữ nguyên cơ chế) + nội dung nhóm: nhãn nhóm dạng viên thuốc, danh sách giá, ảnh khung vòm/tròn.
 * Không dùng hoạ tiết lấp chỗ của ảnh mẫu (dấu cộng, vòng cung, ngôi sao) – CLAUDE.md 4.1b.
 */
export default function Pricing() {
  return (
    <Section id="bang-gia" label="Bảng giá" className="bg-white py-16 lg:py-[104px]">
      <div className="rounded-[28px] bg-blush px-4 pt-10 pb-8 sm:px-8 sm:pt-12 sm:pb-10 lg:px-14 lg:pt-16 lg:pb-14">
        {/* Tiêu đề 1 dòng (khách chọn); mobile 44px để "BẢNG GIÁ" vừa 1 dòng ở màn 360px */}
        <h2 className="text-center font-heading text-[44px] leading-[1.1] font-normal tracking-[0.06em] whitespace-nowrap text-ink uppercase sm:text-[72px] lg:text-[108px]">
          Bảng <span className="text-rose-deep">Giá</span>
        </h2>

        <PriceList />
      </div>
    </Section>
  )
}
