'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import Image from 'next/image'
import BookButton from '@/components/ui/BookButton'
import { ArrowRightIcon, PauseIcon, PlayIcon } from '@/components/ui/icons'
import { heroSlides } from '@/data/gallery'
import { nb } from '@/lib/text'
import { container } from '@/lib/ui'

const N = heroSlides.length
/** Thời lượng mỗi ảnh (khách yêu cầu ~5s) – dùng chung cho zoom ảnh và thanh tiến trình qua biến --slide */
const SLIDE_MS = 5000
const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Slider Hero (bố cục theo ảnh mẫu khách gửi 28/11): ảnh phủ toàn màn, chữ trái dưới, thẻ thông tin ảnh bên phải,
 * thanh tiến trình theo từng ảnh ở đáy.
 * - Nhịp chuyển do CSS quyết định: hết animation .hero-progress của ảnh đang chiếu (animationend) → sang ảnh kế.
 *   Nhờ vậy zoom ảnh, thanh tiến trình và việc chuyển ảnh không bao giờ lệch nhau; tạm dừng chỉ cần paused play-state.
 * - Tự dừng khi Hero ra khỏi màn hình; có nút Tạm dừng (WCAG 2.2.2). prefers-reduced-motion → không tự chạy, không zoom.
 * - Ảnh mới hiện dần đè lên ảnh trước (ảnh trước giữ nguyên bên dưới) để không loé nền tối giữa 2 ảnh.
 */
export default function HeroSlider({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)
  /** Tăng mỗi lần chuyển → đổi key thanh tiến trình để animation chạy lại từ đầu */
  const [round, setRound] = useState(0)
  const [paused, setPaused] = useState(false)
  const [offscreen, setOffscreen] = useState(false)

  useEffect(() => {
    const el = rootRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const go = (i: number) => {
    if (i === active) return
    setPrev(active)
    setActive(i)
    setRound((r) => r + 1)
  }

  const s = heroSlides[active]
  const linkCls =
    'inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-white transition-colors duration-200 hover:text-pink active:scale-[0.97] active:duration-100'

  return (
    <div
      ref={rootRef}
      className={`absolute inset-0 flex flex-col ${paused || offscreen ? 'hero-paused' : ''}`}
      style={{ '--slide': `${SLIDE_MS}ms` } as CSSProperties}
    >
      {/* Ảnh: đang chiếu ở trên cùng (hiện dần), ảnh trước nằm ngay dưới, còn lại ẩn */}
      {heroSlides.map((sl, i) => {
        const isActive = i === active
        const isPrev = i === prev
        return (
          <div
            key={sl.src}
            aria-hidden={!isActive}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out motion-reduce:transition-none ${
              isActive ? 'z-[2] opacity-100' : isPrev ? 'z-[1] opacity-100' : 'z-0 opacity-0'
            }`}
          >
            <Image
              src={sl.src}
              alt={sl.alt}
              fill
              preload={i === 0}
              sizes="100vw"
              className={`object-cover ${isActive || isPrev ? 'hero-zoom' : ''}`}
              style={{ objectPosition: sl.position }}
            />
          </div>
        )
      })}

      {/* Lớp tối ở đáy + mép trái (chỗ có chữ) và đỉnh (menu) – giữa ảnh để sáng như mẫu */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-ink/85 via-ink/5 to-ink/45" />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-r from-ink/65 via-ink/10 to-transparent" />

      {/* lg:pr nới lề phải để nút nổi Gọi/Zalo/Messenger (F4) không che thẻ và nút tạm dừng */}
      <div className={`${container} relative z-[4] flex flex-1 flex-col justify-end pt-[96px] pb-5 lg:pr-[max(clamp(16px,5vw,96px),104px)] lg:pb-9`}>
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
          <div>{children}</div>

          {/* Thẻ thông tin ảnh đang chiếu (desktop) */}
          <div aria-live="polite" className="hidden rounded-[20px] border border-white/15 bg-ink/75 p-6 text-white shadow-lift lg:block">
            <div key={active} className="lightbox-fade">
              <p className="text-[13px] font-semibold tracking-[0.14em] text-white/75 uppercase tabular-nums">
                Ảnh {pad(active + 1)} / {pad(N)}
              </p>
              <p className="mt-3 font-heading text-[30px] leading-tight">{nb(s.title)}</p>
              <p className="mt-1 text-base text-white/80">{nb(s.caption)}</p>
              <div className="mt-5 border-t border-white/15 pt-3">
                {s.serviceId ? (
                  <BookButton serviceId={s.serviceId} className={linkCls}>
                    Đặt lịch {s.title.toLowerCase()} <ArrowRightIcon className="h-4 w-4" />
                  </BookButton>
                ) : (
                  <a href="#dich-vu" className={linkCls}>
                    Xem 5 nhóm dịch vụ <ArrowRightIcon className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Thanh tiến trình theo từng ảnh – bấm để chuyển */}
        <div className="mt-8 flex items-start gap-3 lg:mt-12 lg:gap-6">
          <ol aria-label="Chọn ảnh" className="grid min-w-0 flex-1 grid-cols-4">
            {heroSlides.map((sl, i) => {
              const isActive = i === active
              const done = i < active
              return (
                <li key={sl.src}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Ảnh ${i + 1}: ${sl.title}`}
                    aria-current={isActive ? 'true' : undefined}
                    className="group block min-h-11 w-full pt-[15px] text-left focus-visible:outline-offset-4"
                  >
                    <span className="relative flex items-center">
                      <span
                        className={`relative z-[1] h-3.5 w-3.5 shrink-0 rounded-full border-2 transition-colors duration-300 ${
                          isActive || done ? 'border-pink bg-pink' : 'border-white/70 bg-ink/40 group-hover:border-white'
                        } ${isActive ? 'ring-4 ring-pink/30' : ''}`}
                      />
                      <span className="relative h-0.5 flex-1 overflow-hidden bg-white/30">
                        {done && <span className="absolute inset-0 bg-pink" />}
                        {isActive && (
                          <span
                            key={round}
                            className="hero-progress absolute inset-0 bg-pink"
                            onAnimationEnd={() => go((active + 1) % N)}
                          />
                        )}
                      </span>
                    </span>
                    <span
                      className={`mt-3 block pr-2 text-[13px] leading-snug font-semibold transition-colors duration-200 sm:text-[15px] ${
                        isActive ? 'text-white' : 'text-white/70 group-hover:text-white'
                      }`}
                    >
                      {sl.title}
                    </span>
                    <span className="mt-0.5 hidden pr-2 text-[13px] text-white/65 lg:block">{sl.caption}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Tiếp tục chạy ảnh' : 'Tạm dừng chạy ảnh'}
            aria-pressed={paused}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/40 text-white transition-colors duration-200 hover:bg-white/15 active:scale-[0.97] active:duration-100 motion-reduce:hidden"
          >
            {paused ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
