import type { Metadata, Viewport } from 'next'
import { Be_Vietnam_Pro, Dancing_Script, Playfair_Display } from 'next/font/google'
import './globals.css'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { Suspense } from 'react'
import AntdProvider from '@/components/providers/AntdProvider'
import { site } from '@/data/site'

// Font thân: dễ đọc, hỗ trợ đầy đủ dấu tiếng Việt
const body = Be_Vietnam_Pro({
  variable: '--font-body',
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
})

// Font tiêu đề: serif mềm mại, nữ tính
const heading = Playfair_Display({
  variable: '--font-heading-face',
  subsets: ['latin', 'vietnamese'],
  style: ['normal', 'italic'],
  display: 'swap',
})

// Font script: CHỈ dùng cho logo chữ và câu nhấn ngắn
const script = Dancing_Script({
  variable: '--font-script-face',
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
})

const title = `${site.name} | Phun thêu mày môi, chăm sóc da, nail tại Vũng Tàu`
const description =
  'Tiệm làm đẹp trọn gói tại Vũng Tàu: phun thêu mày – mí – môi, chăm sóc da, nặn mụn, gội đầu dưỡng sinh, nail, makeup, triệt lông, nhuộm duỗi tóc. Chủ tiệm trực tiếp làm. Đặt lịch: 0765 876 999.'

// Domain demo: đặt NEXT_PUBLIC_SITE_URL khi deploy (Vercel tự có VERCEL_PROJECT_PRODUCTION_URL)
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: site.name,
  keywords: ['phun thêu mày môi Vũng Tàu', 'spa Vũng Tàu', 'nail Vũng Tàu', 'gội đầu dưỡng sinh Vũng Tàu', 'chăm sóc da Vũng Tàu'],
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: site.name,
    title,
    description,
  },
  formatDetection: { telephone: true },
}

export const viewport: Viewport = {
  themeColor: '#fff5f7',
  colorScheme: 'light',
}

// JSON-LD chỉ chứa thông tin đã xác thực (không có giá / giờ DEMO)
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BeautySalon',
  name: site.name,
  telephone: '+84765876999',
  address: { '@type': 'PostalAddress', addressLocality: 'Vũng Tàu', addressRegion: 'TP. Hồ Chí Minh', addressCountry: 'VN' },
  sameAs: [site.links.facebook],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" className={`${body.variable} ${heading.variable} ${script.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Suspense fallback={null}>
          <AntdRegistry>
            <AntdProvider>{children}</AntdProvider>
          </AntdRegistry>
        </Suspense>
      </body>
    </html>
  )
}
