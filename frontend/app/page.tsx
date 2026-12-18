import About from '@/components/sections/About'
import BeforeAfter from '@/components/sections/BeforeAfter'
import Booking from '@/components/sections/Booking'
import Contact from '@/components/sections/Contact'
import FloatingContact from '@/components/sections/FloatingContact'
import Footer from '@/components/sections/Footer'
import Header from '@/components/sections/Header'
import Hero from '@/components/sections/Hero'
import Pricing from '@/components/sections/Pricing'
import Promotions from '@/components/sections/Promotions'
import Services from '@/components/sections/Services'
import Space from '@/components/sections/Space'
import { ContentProvider } from '@/components/providers/ContentProvider'
import { getContent } from '@/lib/cms/content'

/**
 * Landing page one-page – thứ tự section theo luồng chuyển đổi:
 * Hero → Giới thiệu/USP → Dịch vụ → Bảng giá → Trước/Sau → Ưu đãi → Không gian → Đặt lịch → Liên hệ → Footer
 * Nền luân phiên: trắng ↔ hồng phấn, dải hồng nhấn cho Ưu đãi.
 */
export default async function Home() {
  // KHÔNG bọc <Suspense>: nội dung lớn nên React đặt nó vào <div hidden> rồi chờ script mới đưa ra → H1 / ảnh đầu trang
  // hiện trễ (LCP) và tắt JavaScript thì chỉ thấy khung chờ. getContent() có 'use cache' nên vẫn dựng sẵn được lúc build.
  const content = await getContent()
  const { site } = content
  // JSON-LD chỉ chứa thông tin đã xác thực (không có giá / giờ DEMO); "<" được thoát để chữ admin nhập không đóng được thẻ script
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    name: site.name,
    telephone: `+84${site.phone.slice(1)}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Vũng Tàu', addressRegion: 'TP. Hồ Chí Minh', addressCountry: 'VN' },
    sameAs: [site.links.facebook],
  }).replace(/</g, '\\u003c')

  return (
    <ContentProvider value={content}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <a href="#noi-dung" className="skip-link">
        Bỏ qua tới nội dung chính
      </a>
      <Header />
      <main id="noi-dung" tabIndex={-1} className="flex-1 outline-none">
        <Hero content={content} />
        <About content={content} />
        <Services />
        <Pricing content={content} />
        <BeforeAfter content={content} />
        <Promotions content={content} />
        <Space />
        <Booking content={content} />
        <Contact content={content} />
      </main>
      <Footer content={content} />
      <FloatingContact />
    </ContentProvider>
  )
}
