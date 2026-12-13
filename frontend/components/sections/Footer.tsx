import Link from 'next/link'
import { fixedServices } from '@/lib/cms/services'
import Logo from '@/components/ui/Logo'
import { FacebookIcon, MessengerIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { navItems } from '@/data/site'
import { EditOnly, Editable } from '@/components/cms/edit'
import { EditLink } from '@/components/cms/SiteFields'
import type { Content } from '@/lib/cms/types'
import { nb } from '@/lib/text'
import { container } from '@/lib/ui'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Section 10 – Footer · nền #FFF0F3 · 56px / 44px */
export default function Footer({ content }: { content: Content }) {
  const { site, services, contact } = content
  return (
    <footer className="border-t border-pink/60 bg-blush pt-11 pb-28 lg:pt-14 lg:pb-14">
      {/* Mobile: khối thương hiệu trên cùng, "Liên kết nhanh" + "Dịch vụ" xếp 2 cột cạnh nhau (gọn, không thành cột dài) */}
      <div className={`${container} grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-12`}>
        <div className="col-span-2 text-center sm:text-left lg:col-span-1">
          <Logo size="lg" />
          <p className="mx-auto mt-4 max-w-[400px] text-base leading-relaxed text-muted sm:mx-0">
            <Editable path={['contact', 'footerDesc']} value={contact.footerDesc} multiline placeholder="Giới thiệu ngắn" label="Giới thiệu ở chân trang">
              {nb(contact.footerDesc)}
            </Editable>
          </p>
          <div className="mt-5 flex justify-center gap-2.5 sm:justify-start">
            {(
              [
                { field: 'facebook', href: site.links.facebook, label: 'Facebook', Icon: FacebookIcon },
                { field: 'messenger', href: site.links.messenger, label: 'Messenger', Icon: MessengerIcon },
                { field: 'zalo', href: site.links.zalo, label: 'Zalo', Icon: ZaloIcon },
              ] as const
            ).map(({ field, href, label, Icon }) => (
              <EditLink key={label} field={field}>
                <a href={href} {...ext} aria-label={label} className="grid h-11 w-11 place-items-center rounded-full border border-pink/60 bg-white text-rose-deep transition-colors hover:bg-rose hover:text-white">
                  {/* Chữ trong logo Zalo cần cỡ 24px mới đủ đọc (≥ 11px) */}
                  <Icon className={field === 'zalo' ? 'h-6 w-6' : 'h-5 w-5'} />
                </a>
              </EditLink>
            ))}
          </div>
        </div>

        <nav aria-label="Liên kết nhanh">
          <p className="font-heading text-lg font-semibold text-ink">Liên kết nhanh</p>
          <ul className="mt-3 space-y-0">
            {navItems.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="inline-flex min-h-11 items-center text-[15px] text-muted transition-colors hover:text-rose-deep lg:text-base">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="font-heading text-lg font-semibold text-ink">Dịch vụ</p>
          {/* Không phải link → không cần cao 44px như mục bấm được */}
          <ul className="mt-3 space-y-2.5 lg:mt-4">
            {fixedServices(services.items).map((s) => (
              <li key={s.id} className="text-[15px] leading-snug text-muted lg:text-base">
                {nb(s.name)}
              </li>
            ))}
          </ul>
          <a href={site.links.tel} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold whitespace-nowrap text-rose-deep">
            <PhoneIcon className="h-4 w-4" /> {site.phoneDisplay}
          </a>
        </div>
      </div>

      <div className={`${container} mt-10`}>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-pink/60 pt-6 text-center text-sm text-muted sm:flex-row sm:text-left">
          <p>
            © 2026 {site.name} · {site.area} ·{' '}
            <Link href="/chinh-sach-bao-mat" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-rose-deep">
              Chính sách bảo mật
            </Link>
          </p>
          {contact.footerNote ? (
            <p>
              <Editable path={['contact', 'footerNote']} value={contact.footerNote} label="Ghi chú cuối trang">
                {nb(contact.footerNote)}
              </Editable>
            </p>
          ) : (
            <EditOnly path={['contact']}>
              <p>
                <Editable path={['contact', 'footerNote']} value="" placeholder="Ghi chú cuối trang (không bắt buộc)" />
              </p>
            </EditOnly>
          )}
        </div>
      </div>
    </footer>
  )
}
