import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import Logo from '@/components/ui/Logo'
import { ContentProvider } from '@/components/providers/ContentProvider'
import { getContent } from '@/lib/cms/content'
import { BOOKING_RETENTION_DAYS, TRASH_RETENTION_DAYS } from '@/lib/cms/types'
import { container } from '@/lib/ui'

export const metadata: Metadata = {
  title: 'Chính sách bảo mật thông tin | OANH THƯ Spa-Phun Thêu-Nail',
  description: 'Cách tiệm OANH THƯ Spa-Phun Thêu-Nail (Vũng Tàu) thu thập, sử dụng và xoá thông tin khách gửi qua form đặt lịch.',
  alternates: { canonical: '/chinh-sach-bao-mat' },
  openGraph: { url: '/chinh-sach-bao-mat' },
}

/**
 * Chính sách bảo mật (ngoài phiếu – thêm theo báo lỗi 07/12: form đặt lịch thu họ tên + SĐT nhưng chưa có chính sách).
 * Nội dung chỉ mô tả đúng cách hệ thống đang xử lý dữ liệu (backend CMS: lưu trên server của tiệm, chỉ admin xem,
 * tự xoá 90 ngày sau ngày hẹn, không gửi bên thứ ba) – đổi cách xử lý thì phải sửa trang này.
 */
export default function PrivacyPage() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-blush" aria-busy="true" aria-label="Đang tải trang" />}>
      <PrivacyContent />
    </Suspense>
  )
}

async function PrivacyContent() {
  const content = await getContent()
  const { site } = content
  const h2 = 'mt-10 font-heading text-2xl font-semibold text-ink'
  const p = 'mt-3 text-base leading-relaxed text-ink'
  const li = 'text-base leading-relaxed text-ink'
  return (
    <ContentProvider value={content}>
      <header className="border-b border-pink/60 bg-white">
        <div className={`${container} flex min-h-[69px] items-center justify-between py-3`}>
          <Link href="/" aria-label={`Về trang chủ ${site.name}`}>
            <Logo />
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-rose-deep underline-offset-4 hover:underline">
            ← Về trang chủ
          </Link>
        </div>
      </header>
      <main id="noi-dung" className={`${container} flex-1 py-14 lg:py-20`}>
        <article className="mx-auto max-w-[720px]">
          <h1 className="font-heading text-[32px] leading-tight font-semibold text-ink sm:text-[40px]">Chính sách bảo mật thông tin</h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Trang này giải thích {site.name} thu thập những thông tin gì khi bạn đặt lịch trên website, dùng để làm gì và giữ trong bao lâu.
          </p>

          <h2 className={h2}>1. Thông tin tiệm thu thập</h2>
          <p className={p}>Khi bạn gửi form Đặt lịch, tiệm nhận được:</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-6">
            <li className={li}>Họ tên và số điện thoại của bạn;</li>
            <li className={li}>Dịch vụ, ngày và khung giờ bạn chọn;</li>
            <li className={li}>Ghi chú bạn tự nhập (nếu có).</li>
          </ul>
          <p className={p}>
            Website không yêu cầu tạo tài khoản và không thu thập thông tin thanh toán. Địa chỉ IP của bạn chỉ được dùng tạm thời để chặn gửi form quá nhiều lần trong
            thời gian ngắn, không lưu kèm lịch hẹn.
          </p>

          <h2 className={h2}>2. Mục đích sử dụng</h2>
          <p className={p}>
            Thông tin chỉ dùng để tiệm gọi điện hoặc nhắn Zalo xác nhận, sắp xếp lịch hẹn với bạn. Tiệm không dùng thông tin này để quảng cáo và không bán hay chia sẻ cho
            bên thứ ba.
          </p>

          <h2 className={h2}>3. Lưu trữ và thời gian giữ</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-6">
            <li className={li}>Lịch hẹn được lưu trên máy chủ của tiệm; chỉ chủ tiệm đăng nhập trang quản trị mới xem được.</li>
            <li className={li}>Lịch hẹn tự xoá vĩnh viễn sau {BOOKING_RETENTION_DAYS} ngày kể từ ngày hẹn.</li>
            <li className={li}>
              Lịch hẹn bị xoá thủ công nằm trong thùng rác tối đa {TRASH_RETENTION_DAYS} ngày (để khôi phục khi xoá nhầm) rồi bị xoá vĩnh viễn.
            </li>
          </ul>

          <h2 className={h2}>4. Dịch vụ bên ngoài trên trang</h2>
          <p className={p}>
            Bản đồ trong mục Liên hệ được nhúng từ Google Maps; các nút Zalo, Facebook, Messenger mở sang trang của các dịch vụ đó. Khi bạn dùng các dịch vụ này, việc xử lý
            thông tin theo chính sách riêng của họ. Thông tin trong form Đặt lịch không được gửi cho các dịch vụ này.
          </p>

          <h2 className={h2}>5. Quyền của bạn</h2>
          <p className={p}>
            Bạn có thể yêu cầu xem, sửa hoặc xoá lịch hẹn đã gửi bất cứ lúc nào bằng cách gọi hoặc nhắn Zalo cho tiệm qua số{' '}
            <a href={site.links.tel} className="font-semibold text-rose-deep underline underline-offset-4">
              {site.phoneDisplay}
            </a>
            .
          </p>
        </article>
      </main>
    </ContentProvider>
  )
}
