'use client'

import { useEffect, useState } from 'react'
import Logo from '@/components/ui/Logo'
import { CloseIcon, MenuIcon, PhoneIcon } from '@/components/ui/icons'
import { requestBooking } from '@/components/ui/BookButton'
import { navItems, site } from '@/data/site'
import { btnPrimary } from '@/lib/ui'

const HEADER_H = 76

/**
 * Header 2 trạng thái:
 * - Trong phạm vi Hero: KHÔNG cố định (position: absolute ở đầu trang) → cuộn đi cùng Hero, không bao giờ đè lên chữ Hero.
 *   Nền trong suốt (hoà vào Hero), logo sát trái, menu ngay sau logo, ẩn nút "Đặt lịch ngay".
 *   Desktop: cách đỉnh 16px để mép trên thẳng hàng với mép trên ảnh mảnh ghép (Hero.tsx).
 * - Ra khỏi Hero: cố định (fixed) sát đỉnh, nền trắng, trượt xuống (.header-slide-in), menu trượt ra giữa, nút đặt lịch hiện lại.
 * Mở menu mobile → luôn cố định để menu không bị cuộn mất.
 */
export default function Header() {
  const [inHero, setInHero] = useState(true)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero || !('IntersectionObserver' in window)) return
    // Hero còn "chạm" vùng dưới header → vẫn đang ở phạm vi Hero
    const io = new IntersectionObserver(([e]) => setInHero(e.isIntersecting), {
      rootMargin: `-${HEADER_H}px 0px 0px 0px`,
      threshold: 0,
    })
    io.observe(hero)
    return () => io.disconnect()
  }, [])

  // Menu mobile mở → khoá cuộn trang (khoá cả <html> vì iOS Safari bỏ qua overflow trên <body>),
  // Esc để đóng, màn hình nới ra ≥ lg (menu mobile ẩn) thì tự đóng để không kẹt khoá cuộn.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    root.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const mq = window.matchMedia('(min-width: 1024px)')
    const onMq = () => mq.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      root.style.overflow = ''
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  const solid = !inHero || open
  const docked = inHero && !open // nằm trong Hero, cuộn theo trang
  const ease = 'duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
  const move = `lg:transition-[left,translate] ${ease}`

  return (
    <header
      data-in-hero={inHero}
      // Mobile: chiều cao chuyển 69px (thanh) ↔ 100dvh (menu mở toàn màn hình); desktop luôn auto
      className={`inset-x-0 z-50 flex flex-col overflow-hidden border-b transition-[background-color,border-color,box-shadow,height] ${ease} lg:h-auto lg:overflow-visible ${
        open ? 'h-dvh' : 'h-[69px]'
      } ${solid ? `border-pink/60 shadow-soft backdrop-blur-md ${open ? 'bg-white' : 'bg-white/95'}` : 'border-transparent bg-transparent'} ${
        // Mở menu ngay trong Hero: chỉ cố định + nở chiều cao, không trượt xuống (2 chuyển động chồng nhau gây giật)
        docked ? 'absolute top-0 lg:top-4' : `fixed top-0 ${inHero ? '' : 'header-slide-in'}`
      }`}
    >
      <div className="relative mx-auto flex h-[68px] w-full max-w-[1200px] shrink-0 items-center justify-between gap-4 px-4 sm:px-6 lg:h-[76px] lg:px-8">
        {/* Logo: luôn sát trái */}
        <a href="#" aria-label={`${site.name} – về đầu trang`} className="shrink-0 pt-2">
          <Logo />
        </a>

        {/* Menu: ngay sau logo (trong Hero) ↔ trượt ra giữa (ngoài Hero) */}
        <nav
          aria-label="Menu chính"
          className={`hidden lg:absolute lg:top-1/2 lg:block lg:-translate-y-1/2 ${move} ${
            inHero ? 'lg:left-[184px] lg:translate-x-0' : 'lg:left-1/2 lg:-translate-x-1/2'
          }`}
        >
          <ul className="flex items-center">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="relative inline-flex min-h-11 items-center rounded-full px-2.5 text-[15px] font-medium whitespace-nowrap text-ink transition-colors duration-200 after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-rose after:transition-transform after:duration-300 hover:text-rose-deep hover:after:scale-x-100 xl:px-3 xl:after:inset-x-3"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 lg:ml-auto">
          {/* Ẩn trong phạm vi Hero (invisible → không nhận focus/click) */}
          <span
            aria-hidden={inHero && !open}
            className={`hidden transition-[opacity,translate,visibility] sm:block ${ease} ${
              inHero && !open ? 'invisible translate-x-3 opacity-0' : 'visible translate-x-0 opacity-100'
            }`}
          >
            <button type="button" onClick={() => requestBooking()} className={`${btnPrimary} min-h-11 px-5 text-sm`}>
              Đặt lịch ngay
            </button>
          </span>
          <button
            type="button"
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="grid h-11 w-11 place-items-center rounded-full border border-pink/60 bg-white text-ink transition-colors hover:text-rose-deep lg:hidden"
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Menu mobile – lấp phần còn lại của màn hình; màn thấp thì cuộn bên trong menu (không cuộn trang) */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <nav aria-label="Menu di động" className="border-t border-pink/60 px-4 pt-2 pb-[max(20px,env(safe-area-inset-bottom))]">
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center border-b border-pink/60 text-base font-medium text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a href={site.links.tel} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-pink font-semibold whitespace-nowrap text-rose-deep">
              <PhoneIcon className="h-4 w-4" /> {site.phoneDisplay}
            </a>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                requestBooking()
              }}
              className={btnPrimary}
            >
              Đặt lịch ngay
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}
