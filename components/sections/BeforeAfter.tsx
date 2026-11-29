import { Section, SectionHeading } from '@/components/ui/Section'
import { beforeAfterCases } from '@/data/gallery'
import { services } from '@/data/services'
import BeforeAfterSlider from './BeforeAfterSlider'

/**
 * Section 5 – Trước / Sau (F3) · nền trắng (đổi 29/11 khi Bảng giá chuyển sang blush tràn viền) · 96px / 60px
 * Bố cục: tab dịch vụ → khung so sánh kéo được (trái) + chú thích ca & danh sách ca cùng nhóm (phải).
 * Tab lấy tên từ data/services (một nguồn), chỉ hiện nhóm có ca – nhóm Gội đầu chưa có ảnh nên ẩn.
 */
export default function BeforeAfter() {
  const tabs = services
    .filter((s) => beforeAfterCases.some((c) => c.serviceId === s.id))
    .map((s) => ({ value: s.id, label: s.name }))

  return (
    <Section id="truoc-sau" label="Ảnh trước và sau" className="bg-white py-[60px] lg:py-[96px]">
      {/* Tiêu đề căn giữa (khách yêu cầu 29/11) */}
      <SectionHeading center title="Hình ảnh trước – sau" />
      <BeforeAfterSlider cases={beforeAfterCases} tabs={tabs} />
    </Section>
  )
}
