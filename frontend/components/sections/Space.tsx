import { Section } from '@/components/ui/Section'
import Gallery from './Gallery'

/** Section 7 – Thư viện không gian (ngoài phiếu) · nền trắng · 96px / 60px · bố cục collage (tiêu đề nằm trong collage) */
export default function Space() {
  return (
    <Section id="khong-gian" label="Không gian tiệm" className="bg-white py-[60px] lg:py-[96px]">
      <Gallery />
    </Section>
  )
}
