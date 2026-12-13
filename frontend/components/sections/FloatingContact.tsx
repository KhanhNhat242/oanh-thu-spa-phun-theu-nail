'use client'

import { useEffect, useRef, useState } from 'react'
import { ChatIcon, CloseIcon, MessengerIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { useContent } from '@/components/providers/ContentProvider'
import type { SiteInfo } from '@/lib/cms/types'

const getItems = (site: SiteInfo) => [
  { href: site.links.tel, label: `Gọi ${site.phoneDisplay}`, short: 'Gọi điện', Icon: PhoneIcon, bg: 'bg-rose', ring: 'text-rose-deep', external: false },
  { href: site.links.zalo, label: 'Nhắn Zalo', short: 'Nhắn Zalo', Icon: ZaloIcon, bg: 'bg-zalo', ring: 'text-zalo', external: true },
  { href: site.links.messenger, label: 'Nhắn Messenger', short: 'Messenger', Icon: MessengerIcon, bg: 'bg-messenger', ring: 'text-messenger', external: true },
]

/**
 * Cụm nút liên hệ nổi (F4).
 * - Desktop (≥ 1024px): 3 nút tròn xếp dọc góc phải (nội dung các section đã chừa lề phải ≥ 104px).
 * - Mobile/tablet: chỉ 1 nút "Liên hệ" – bấm mới bung 3 kênh kèm tên. 3 nút cố định trước đây che chữ "Nhắn Zalo",
 *   nút Google Maps, mép phiếu ưu đãi và nút phóng to bản đồ trên màn 375px.
 * Tự ẩn khi đang ở Hero (mobile) và khi nút gửi form đang hiển thị để không che nút.
 */
export default function FloatingContact() {
  const { site } = useContent()
  const items = getItems(site)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Trên mobile: ẩn khi đang ở màn hình Hero (để không che 2 nút CTA) và khi nút gửi form đang hiển thị
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    let submitVisible = false
    const update = () => {
      const hide = mq.matches && (submitVisible || window.scrollY < window.innerHeight * 0.55)
      setHidden(hide)
      if (hide) setOpen(false)
    }
    const target = document.getElementById('booking-submit')
    const io =
      target && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([e]) => {
              submitVisible = e.isIntersecting
              update()
            },
            { threshold: 0.1 },
          )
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

  // Đang mở: bấm ra ngoài / Esc thì thu lại (Esc trả focus về nút)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={rootRef}
      className={`fixed right-4 bottom-6 z-40 flex flex-col items-end gap-3.5 transition-all duration-300 sm:right-6 ${
        hidden ? 'pointer-events-none translate-x-24 opacity-0' : 'opacity-100'
      }`}
    >
      {/* Mobile: chỉ hiện khi đã bấm "Liên hệ"; desktop: luôn hiện */}
      <div id="lien-he-nhanh" className={`flex-col items-end gap-3 lg:flex lg:gap-3.5 ${open ? 'flex' : 'hidden'}`}>
        {items.map(({ href, label, short, Icon, bg, ring, external }) => (
          <a
            key={label}
            href={href}
            aria-label={label}
            title={label}
            onClick={() => setOpen(false)}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={`group relative isolate flex items-center gap-2.5 ${ring}`}
          >
            {/* Mobile: tên kênh luôn hiện cạnh nút; desktop: hiện khi rê chuột */}
            <span className="rounded-full bg-ink px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-white shadow-soft lg:pointer-events-none lg:absolute lg:right-full lg:mr-3 lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100">
              <span className="lg:hidden">{short}</span>
              <span className="hidden lg:inline">{label}</span>
            </span>
            <span
              className={`grid h-12 w-12 place-items-center rounded-full ${bg} text-white shadow-lift transition-transform duration-200 ease-out group-hover:scale-105 group-active:scale-95 group-active:duration-100 lg:h-14 lg:w-14`}
            >
              <Icon className="h-6 w-6" />
            </span>
          </a>
        ))}
      </div>

      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="lien-he-nhanh"
        aria-label={open ? 'Đóng danh sách liên hệ' : 'Liên hệ nhanh: gọi, Zalo, Messenger'}
        className="grid h-[52px] w-[52px] place-items-center rounded-full bg-rose text-white shadow-lift transition-transform duration-200 ease-out active:scale-95 active:duration-100 lg:hidden"
      >
        {open ? <CloseIcon className="h-6 w-6" /> : <ChatIcon className="h-6 w-6" />}
      </button>
    </div>
  )
}
