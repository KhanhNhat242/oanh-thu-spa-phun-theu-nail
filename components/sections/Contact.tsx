import { ClockIcon, FacebookIcon, MapPinIcon, MessengerIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { Section, SectionHeading } from '@/components/ui/Section'
import { site } from '@/data/site'
import { btnPrimary } from '@/lib/ui'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Section 9 – Liên hệ & Bản đồ (F5) · nền #FFFFFF · 96px / 60px */
export default function Contact() {
  const rows = [
    { Icon: MapPinIcon, label: 'Khu vực', value: site.area, href: site.links.maps, external: true },
    { Icon: PhoneIcon, label: 'Hotline / Zalo', value: site.phoneDisplay, href: site.links.tel, external: false },
    { Icon: ClockIcon, label: 'Giờ mở cửa [DEMO]', value: site.hours.label, href: undefined, external: false },
  ]

  return (
    <Section id="lien-he" label="Liên hệ" className="bg-white py-[60px] lg:py-[96px]">
      <SectionHeading centerMobile title="Ghé tiệm hoặc liên hệ ngay" desc="Gọi điện, nhắn Zalo hay ghé thẳng tiệm, Oanh Thư luôn sẵn lòng tư vấn cho bạn." />

      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
        {/* NAP */}
        <address className="flex flex-col rounded-[20px] border border-pink/60 bg-white p-6 not-italic sm:p-8">
          <p className="font-heading text-xl font-semibold text-ink">{site.name}</p>

          <ul className="mt-6 space-y-4">
            {rows.map(({ Icon, label, value, href, external }) => {
              const content = (
                <>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blush text-rose-deep">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="leading-snug">
                    <span className="block text-sm text-muted">{label}</span>
                    <span className="block font-medium text-ink">{value}</span>
                  </span>
                </>
              )
              return (
                <li key={label}>
                  {href ? (
                    <a href={href} {...(external ? ext : {})} className="flex items-center gap-3 transition-colors hover:text-rose-deep">
                      {content}
                    </a>
                  ) : (
                    <div className="flex items-center gap-3">{content}</div>
                  )}
                </li>
              )
            })}
          </ul>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a href={site.links.facebook} {...ext} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-pink/60 px-4 text-sm font-medium text-ink transition-colors hover:border-rose hover:text-rose-deep">
              <FacebookIcon className="h-4 w-4" /> Facebook
            </a>
            <a href={site.links.messenger} {...ext} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-pink/60 px-4 text-sm font-medium text-ink transition-colors hover:border-rose hover:text-rose-deep">
              <MessengerIcon className="h-4 w-4" /> Messenger
            </a>
            <a href={site.links.zalo} {...ext} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-pink/60 px-4 text-sm font-medium text-ink transition-colors hover:border-rose hover:text-rose-deep">
              <ZaloIcon className="h-6 w-6" /> Zalo
            </a>
          </div>

          <a href={site.links.maps} {...ext} className={`${btnPrimary} mt-7 w-full text-base`}>
            <MapPinIcon className="h-5 w-5" /> Mở chỉ đường Google Maps
          </a>
        </address>

        {/* Bản đồ */}
        <div className="relative min-h-[320px] overflow-hidden rounded-[20px] border border-pink/60 bg-blush shadow-soft sm:min-h-[400px]">
          {/* Nền dự phòng hiển thị khi bản đồ đang tải / bị chặn */}
          <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted">
            <MapPinIcon className="h-8 w-8 text-rose-deep" />
            <span className="text-sm">Đang tải bản đồ…</span>
          </div>
          <iframe
            title={`Bản đồ đường tới ${site.name}`}
            src={site.links.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="relative h-full min-h-[320px] w-full border-0 sm:min-h-[400px]"
          />
        </div>
      </div>
    </Section>
  )
}
