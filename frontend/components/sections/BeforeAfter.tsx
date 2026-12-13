import { Editable } from '@/components/cms/edit'
import { Section, SectionHeading } from '@/components/ui/Section'
import type { Content } from '@/lib/cms/types'
import BeforeAfterSlider from './BeforeAfterSlider'

/**
 * Section 5 – Trước / Sau (F3) · nền trắng (đổi 29/11 khi Bảng giá chuyển sang blush tràn viền) · 96px / 60px
 * Bố cục: tab danh mục → khung so sánh kéo được (trái) + chú thích ca & danh sách ca cùng danh mục (phải).
 * Danh mục là danh sách riêng của section (admin thêm / sửa / xoá – 03/12); trang chủ chỉ hiện danh mục có ca –
 * Gội đầu chưa có ảnh nên ẩn.
 */
export default function BeforeAfter({ content }: { content: Content }) {
  const { beforeAfter } = content
  return (
    <Section id="truoc-sau" label="Ảnh trước và sau" className="bg-white py-[60px] lg:py-[96px]">
      {/* Tiêu đề căn giữa (khách yêu cầu 29/11) */}
      <SectionHeading center title={<Editable path={['beforeAfter', 'title']} value={beforeAfter.title} label="Tiêu đề" />} />
      <BeforeAfterSlider categories={beforeAfter.categories} cases={beforeAfter.cases} />
    </Section>
  )
}
