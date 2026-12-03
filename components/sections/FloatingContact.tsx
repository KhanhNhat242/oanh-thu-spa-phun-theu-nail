'use client'

import { useEffect, useState } from 'react'
import { MessengerIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { useContent } from '@/components/providers/ContentProvider'
import type { SiteInfo } from '@/lib/cms/types'

const getItems = (site: SiteInfo) => [
  { href: site.links.tel, label: `Gọi ${site.phoneDisplay}`, Icon: PhoneIcon, bg: 'bg-rose', ring: 'text-rose-deep', external: false },
  { href: site.links.zalo, label: 'Nhắn Zalo', Icon: ZaloIcon, bg: 'bg-zalo', ring: 'text-zalo', external: true },
  { href: site.links.messenger, label: 'Nhắn Messenger', Icon: MessengerIcon, bg: 'bg-messenger', ring: 'text-messenger', external: true },
]

/** Cụm nút liên hệ nổi (F4). Tự ẩn khi nút gửi form đang hiển thị để không che nút trên điện thoại. */
export default function FloatingContact() {
  const { site } = useContent()
  const items = getItems(site)
  const [hidden, setHidden] = useState(false)

  // Trên mobile: ẩn khi đang ở màn hình Hero (để không che 2 nút CTA) và khi nút gửi form đang hiển thị
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    let submitVisible = false
    const update = () => setHidden(mq.matches && (submitVisible || window.scrollY < window.innerHeight * 0.55))
    const target = document.getElementById('booking-submit')
    const io =
      target && 'IntersectionObserver' in window
        ? new IntersectionObserver(([e]) => {
            submitVisible = e.isIntersecting
            update()
          }, { threshold: 0.1 })
        : null
    if (target) io?.observe(target)
    update()
    window.addEventListener('scroll', update, { passive: true })
    mq.addEventListener('change', update)
    return () => {
      io?.disconnect()
      window.removeEventListener('scroll', update)
      mq.removeEventListener('change', update)
    }
  }, [])

  return (
    <div
      className={`fixed right-4 bottom-6 z-40 flex flex-col gap-3.5 transition-all duration-300 sm:right-6 ${
        hidden ? 'pointer-events-none translate-x-24 opacity-0' : 'opacity-100'
      }`}
    >
      {items.map(({ href, label, Icon, bg, ring, external }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          title={label}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={`group relative isolate grid h-[52px] w-[52px] place-items-center rounded-full ${ring} sm:h-14 sm:w-14`}
        >
          <span className={`grid h-full w-full place-items-center rounded-full ${bg} text-white shadow-lift transition-transform duration-200 ease-out group-hover:scale-105 group-active:scale-95 group-active:duration-100`}>
            <Icon className="h-6 w-6" />
          </span>
          <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-ink px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 md:block">
            {label}
          </span>
        </a>
      ))}
    </div>
  )
}
