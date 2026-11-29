import { ClockIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { Section } from '@/components/ui/Section'
import { site } from '@/data/site'
import { nb } from '@/lib/text'
import BookingForm from './BookingForm'

const steps = [
  { title: 'Chọn dịch vụ và giờ', desc: 'Điền thông tin vào form.' },
  { title: 'Tiệm gọi xác nhận', desc: 'Qua điện thoại hoặc Zalo.' },
  { title: 'Đến tiệm làm đẹp', desc: 'Đến đúng hẹn là làm ngay.' },
]

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Section 8 – Đặt lịch (F2) · nền blush · 112px / 72px */
export default function Booking() {
  return (
    <Section id="dat-lich" label="Đặt lịch hẹn" className="bg-blush py-[72px] lg:py-[112px]">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28">
          {/* Mobile/tablet: tiêu đề + mô tả căn giữa (khách yêu cầu 29/11); desktop giữ căn trái cạnh form */}
          <h2 className="text-center font-heading text-[30px] leading-[1.15] font-semibold text-ink sm:text-[36px] lg:text-left lg:text-[42px]">
            {nb('Đặt lịch hẹn chỉ trong 1 phút')}
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-center text-base lg:mx-0 lg:text-left leading-relaxed text-muted sm:text-[17px]">
            {nb('Chọn dịch vụ, ngày và khung giờ phù hợp. Tiệm sẽ gọi lại xác nhận để giữ chỗ cho bạn, nhất là những ngày cận lễ.')}
          </p>

          {/* Thứ tự 1-2-3 có ý nghĩa thật (quy trình) nên giữ số */}
          <ol className="mt-8 divide-y divide-pink/60 border-y border-pink/60">
            {steps.map((s, i) => (
              <li key={s.title} className="flex items-baseline gap-4 py-4">
                <span className="w-6 shrink-0 font-heading text-xl font-semibold text-rose-deep tabular-nums">{i + 1}</span>
                <span>
                  <span className="font-semibold text-ink">{s.title}</span>
                  <span className="text-muted"> — {nb(s.desc)}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <a href={site.links.tel} className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink transition-colors hover:text-rose-deep">
              <PhoneIcon className="h-[18px] w-[18px] text-rose-deep" /> Gọi {site.phoneDisplay}
            </a>
            <a href={site.links.zalo} {...ext} className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink transition-colors hover:text-rose-deep">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-zalo text-white">
                <ZaloIcon className="h-5 w-5" />
              </span>
              Nhắn Zalo
            </a>
          </div>
          <p className="mt-2 flex items-center gap-2 text-[15px] text-muted">
            <ClockIcon className="h-4 w-4 shrink-0 text-rose-deep" />
            <span>
              Mở cửa {site.hours.label} <span className="text-[13px]">(giờ mẫu, chờ tiệm xác nhận)</span>
            </span>
          </p>
        </div>

        <div className="rounded-[20px] border border-pink/60 bg-white p-5 shadow-soft sm:p-8">
          <h3 className="font-heading text-2xl font-semibold text-ink">Thông tin đặt lịch</h3>
          <p className="mt-1 mb-6 text-sm text-muted">Các mục đều bắt buộc, trừ ghi chú.</p>
          <BookingForm />
        </div>
      </div>
    </Section>
  )
}
