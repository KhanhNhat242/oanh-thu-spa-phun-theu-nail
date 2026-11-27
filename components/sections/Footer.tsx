import Logo from '@/components/ui/Logo'
import { FacebookIcon, MessengerIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { navItems, site } from '@/data/site'
import { services } from '@/data/services'
import { nb } from '@/lib/text'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Section 10 – Footer · nền #FFF0F3 · 56px / 44px */
export default function Footer() {
  return (
    <footer className="border-t border-pink/60 bg-blush pt-11 pb-28 lg:pt-14 lg:pb-14">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-12 lg:px-8">
        <div className="text-center sm:col-span-2 sm:text-left lg:col-span-1">
          <Logo size="lg" />
          <p className="mx-auto mt-4 max-w-[400px] text-base leading-relaxed text-muted sm:mx-0">
            {nb(
              'Tiệm làm đẹp nhỏ xinh tại Vũng Tàu: phun thêu mày môi, chăm sóc da, gội đầu dưỡng sinh, nail và làm tóc. Chủ tiệm trực tiếp làm, tận tâm với từng khách ghé tiệm.',
            )}
          </p>
          <div className="mt-5 flex justify-center gap-2.5 sm:justify-start">
            {[
              { href: site.links.facebook, label: 'Facebook', Icon: FacebookIcon },
              { href: site.links.messenger, label: 'Messenger', Icon: MessengerIcon },
              { href: site.links.zalo, label: 'Zalo', Icon: ZaloIcon },
            ].map(({ href, label, Icon }) => (
              <a key={label} href={href} {...ext} aria-label={label} className="grid h-11 w-11 place-items-center rounded-full border border-pink/60 bg-white text-rose-deep transition-colors hover:bg-rose hover:text-white">
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Liên kết nhanh" className="text-center sm:text-left">
          <p className="font-heading text-lg font-semibold text-ink">Liên kết nhanh</p>
          <ul className="mt-3 space-y-0">
            {navItems.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="inline-flex min-h-11 items-center text-base text-muted transition-colors hover:text-rose-deep">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-center sm:text-left">
          <p className="font-heading text-lg font-semibold text-ink">Dịch vụ</p>
          <ul className="mt-3 space-y-0">
            {services.map((s) => (
              <li key={s.id} className="flex min-h-11 items-center justify-center text-base text-muted sm:justify-start">
                {nb(s.name)}
              </li>
            ))}
          </ul>
          <a href={site.links.tel} className="mt-4 inline-flex items-center gap-2 font-semibold text-rose-deep">
            <PhoneIcon className="h-4 w-4" /> {site.phoneDisplay}
          </a>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-2 border-t border-pink/60 pt-6 text-center text-sm text-muted sm:flex-row sm:text-left">
          <p>© 2026 {site.name} · {site.area}</p>
          <p>{nb('Giá và ưu đãi trên trang là thông tin tham khảo.')}</p>
        </div>
      </div>
    </footer>
  )
}
