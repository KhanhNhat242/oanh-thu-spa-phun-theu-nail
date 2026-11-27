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

/**
 * Landing page one-page – thứ tự section theo luồng chuyển đổi:
 * Hero → Giới thiệu/USP → Dịch vụ → Bảng giá → Trước/Sau → Ưu đãi → Không gian → Đặt lịch → Liên hệ → Footer
 * Nền luân phiên: trắng ↔ hồng phấn, dải hồng nhấn cho Ưu đãi.
 */
export default function Home() {
  return (
    <>
      <a href="#noi-dung" className="skip-link">
        Bỏ qua tới nội dung chính
      </a>
      <Header />
      <main id="noi-dung" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <About />
        <Services />
        <Pricing />
        <BeforeAfter />
        <Promotions />
        <Space />
        <Booking />
        <Contact />
      </main>
      <Footer />
      <FloatingContact />
    </>
  )
}
