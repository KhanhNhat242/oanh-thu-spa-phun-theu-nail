import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import AntdProvider from '@/components/providers/AntdProvider'
import { site } from '@/data/site'
import { siteUrl } from '@/lib/site-url'

/*
 * Font tự host trong app/fonts (bản quyền OFL – file OFL-*.txt cùng thư mục). Lý do không dùng next/font/google:
 * Google chia mỗi độ đậm thành 3 file latin / latin-ext / vietnamese, mà chữ ư ơ ă đ ĩ ũ nằm trong cả dải latin-ext
 * → trang tiếng Việt luôn tải đủ 3 file mỗi độ đậm (18 file, báo cáo tester 07/12). Ở đây mỗi độ đậm 1 file, cắt sẵn
 * chỉ còn chữ Latin + tiếng Việt (pyftsubset từ bản gốc github.com/google/fonts, cùng dải ký tự Google dùng) → 6 file.
 */

// Font thân: dễ đọc, hỗ trợ đầy đủ dấu tiếng Việt. Chỉ 3 độ đậm thực sự dùng (font-normal / font-medium / font-semibold)
const body = localFont({
  variable: '--font-body',
  src: [
    { path: './fonts/be-vietnam-pro-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/be-vietnam-pro-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/be-vietnam-pro-600.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
})

// Font tiêu đề: serif mềm mại, nữ tính (font biến thiên 400–900)
const heading = localFont({
  variable: '--font-heading-face',
  src: [
    { path: './fonts/playfair-display.woff2', weight: '400 900', style: 'normal' },
    { path: './fonts/playfair-display-italic.woff2', weight: '400 900', style: 'italic' },
  ],
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  // Không tải trước: tranh băng thông với CSS / JS, làm trang hiện trễ hơn
  preload: false,
})

// Font script: CHỈ dùng cho logo chữ và câu nhấn ngắn (font biến thiên 400–700)
const script = localFont({
  variable: '--font-script-face',
  src: [{ path: './fonts/dancing-script.woff2', weight: '400 700', style: 'normal' }],
  display: 'swap',
  // Không tải trước – cùng lý do với font tiêu đề
  preload: false,
})


// Tên tiệm + SĐT lấy từ thông tin đã xác thực (data/site.ts – khớp REQUIREMENTS mục 2), KHÔNG gọi backend:
// metadata phải dựng sẵn được, mà nội dung CMS nằm ở backend khác máy chủ (gọi mạng, cache chỉ 1 phút)
// → Next báo "uncached data in generateMetadata" mỗi lần cache hết hạn. Đổi tên / SĐT ở CMS không đổi metadata.
export function generateMetadata(): Metadata {
  const title = `${site.name} | Phun thêu mày môi, chăm sóc da, nail tại Vũng Tàu`
  const description = `Tiệm làm đẹp trọn gói tại Vũng Tàu: phun thêu mày – mí – môi, chăm sóc da, nặn mụn, gội đầu dưỡng sinh, nail, makeup, triệt lông, nhuộm duỗi tóc. Chủ tiệm trực tiếp làm. Đặt lịch: ${site.phoneDisplay}.`
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    applicationName: site.name,
    keywords: ['phun thêu mày môi Vũng Tàu', 'spa Vũng Tàu', 'nail Vũng Tàu', 'gội đầu dưỡng sinh Vũng Tàu', 'chăm sóc da Vũng Tàu'],
    // Trang con tự khai báo canonical riêng; '/' = trang chủ trên domain chính (metadataBase)
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      url: '/',
      locale: 'vi_VN',
      siteName: site.name,
      title,
      description,
    },
    formatDetection: { telephone: true },
  }
}

export const viewport: Viewport = {
  themeColor: '#fff5f7',
  colorScheme: 'light',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" className={`${body.variable} ${heading.variable} ${script.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/*
          AntdRegistry (gom style antd vào HTML dựng sẵn) chỉ đặt ở app/admin/layout.tsx: nó tạo cache bằng Math.random(),
          với cacheComponents Next huỷ phần dựng sẵn của MỌI trang nằm dưới nó → trang chủ mất H1 / nội dung trong HTML.
          Trang chủ không render component antd nào lúc dựng sẵn (form đặt lịch gắn sau, xem BookingForm.tsx).
        */}
        <AntdProvider>{children}</AntdProvider>
      </body>
    </html>
  )
}
