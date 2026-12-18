'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import HeroImage from '@/components/ui/HeroImage'
import { PauseIcon, PlayIcon } from '@/components/ui/icons'
import { useContent } from '@/components/providers/ContentProvider'
import { AddItem, EditImage, Editable, ItemTools, ShownNote, useEditFor } from '@/components/cms/edit'
import { showLimit, shownIds } from '@/lib/cms/visibility'
import { container } from '@/lib/ui'

/** Thời lượng mỗi ảnh (khách yêu cầu ~5s) – dùng chung cho zoom ảnh và thanh tiến trình qua biến --slide */
const SLIDE_MS = 5000

/**
 * Slider Hero (bố cục theo ảnh mẫu khách gửi 28/11): ảnh phủ toàn màn, chữ trái dưới, thẻ thông tin ảnh bên phải,
 * thanh tiến trình theo từng ảnh ở đáy.
 * - Nhịp chuyển do CSS quyết định: hết animation .hero-progress của ảnh đang chiếu (animationend) → sang ảnh kế.
 *   Nhờ vậy zoom ảnh, thanh tiến trình và việc chuyển ảnh không bao giờ lệch nhau; tạm dừng chỉ cần paused play-state.
 * - Tự dừng khi Hero ra khỏi màn hình; có nút Tạm dừng (WCAG 2.2.2). prefers-reduced-motion → không tự chạy, không zoom.
 * - Ảnh mới hiện dần đè lên ảnh trước (ảnh trước giữ nguyên bên dưới) để không loé nền tối giữa 2 ảnh.
 */
export default function HeroSlider({ children }: { children: ReactNode }) {
  const allSlides = useContent().hero.slides
  const ed = useEditFor(['hero'])
  // Trang chủ chạy đúng 4 ảnh mặc định; ảnh thêm sau → admin chọn ảnh nào hiện. Trang quản trị giữ đủ để chọn
  const shown = shownIds('hero.slides', allSlides)
  const limit = showLimit('hero.slides')
  const heroSlides = ed ? allSlides : allSlides.filter((sl) => shown.has(sl.id))
  const N = heroSlides.length
  const rootRef = useRef<HTMLDivElement>(null)
  const [activeRaw, setActive] = useState(0)
  // Admin vừa xoá ảnh cuối → không trỏ ra ngoài danh sách
  const active = Math.min(activeRaw, N - 1)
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

  // Lúc mở trang chỉ tải ảnh đầu; các ảnh sau chờ trang tải xong để không tranh băng thông (ảnh 2 chiếu sau 5 giây)
  const [loadRest, setLoadRest] = useState(false)
  useEffect(() => {
    const start = () => setLoadRest(true)
    if (document.readyState === 'complete') {
      const t = setTimeout(start, 0)
      return () => clearTimeout(t)
    }
    window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [])

  const go = (i: number) => {
    if (i === active) return
    setPrev(active)
    setActive(i)
    setRound((r) => r + 1)
  }

  return (
    <div ref={rootRef} className={`absolute inset-0 flex flex-col ${paused || offscreen || ed ? 'hero-paused' : ''}`} style={{ '--slide': `${SLIDE_MS}ms` } as CSSProperties}>
      {/* Ảnh: đang chiếu ở trên cùng (hiện dần), ảnh trước nằm ngay dưới, còn lại ẩn */}
      {heroSlides.map((sl, i) => {
        const isActive = i === active
        const isPrev = i === prev
        return (
          <div
            key={sl.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out motion-reduce:transition-none ${
              isActive ? 'z-[2] opacity-100' : isPrev ? 'z-[1] opacity-100' : 'z-0 opacity-0'
            }`}
          >
            {(i === 0 || isActive || loadRest || ed) && (
              <HeroImage src={sl.src} alt={sl.alt} position={sl.position} first={i === 0} className={isActive || isPrev ? 'hero-zoom' : ''} />
            )}
          </div>
        )
      })}

      {heroSlides[active] && (
        <EditImage
          path={['hero', 'slides', active]}
          value={heroSlides[active]}
          label={`Ảnh slider ${active + 1}`}
          withPosition
          aspect="16 / 9"
          mode="chip"
          chipClassName="top-24 right-4 lg:top-28 lg:right-8"
        />
      )}

      {/* Lớp tối ở đáy + mép trái (chỗ có chữ) và đỉnh (menu) – giữa ảnh để sáng như mẫu */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-ink/85 via-ink/5 to-ink/45" />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-r from-ink/65 via-ink/10 to-transparent" />

      {/* lg:pr nới lề phải để nút nổi Gọi/Zalo/Messenger (F4) không che thẻ và nút tạm dừng */}
      <div className={`${container} relative z-[4] flex flex-1 flex-col justify-end pt-[96px] pb-5 lg:pr-[max(clamp(16px,5vw,96px),104px)] lg:pb-9`}>
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
          <div>{children}</div>
        </div>

        {/* Thanh tiến trình theo từng ảnh – bấm để chuyển */}
        <div className="mt-8 flex items-start gap-3 lg:mt-12 lg:gap-6">
          <ol aria-label="Chọn ảnh" className="grid min-w-0 flex-1" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
            {heroSlides.map((sl, i) => {
              const isActive = i === active
              const done = i < active
              const bar = (
                <span className="relative flex items-center">
                  <span
                    className={`relative z-[1] h-3.5 w-3.5 shrink-0 rounded-full border-2 transition-colors duration-300 ${
                      isActive || done ? 'border-pink bg-pink' : 'border-white/70 bg-ink/40 group-hover:border-white'
                    } ${isActive ? 'ring-4 ring-pink/30' : ''}`}
                  />
                  <span className="relative h-0.5 flex-1 overflow-hidden bg-white/30">
                    {done && <span className="absolute inset-0 bg-pink" />}
                    {isActive && <span key={round} className="hero-progress absolute inset-0 bg-pink" onAnimationEnd={() => go((active + 1) % N)} />}
                  </span>
                </span>
              )
              const labels = (
                <>
                  <span
                    className={`mt-3 block pr-2 text-[13px] leading-snug font-semibold transition-colors duration-200 sm:text-[15px] ${
                      isActive ? 'text-white' : 'text-white/70 group-hover:text-white'
                    }`}
                  >
                    <Editable path={['hero', 'slides', i, 'title']} value={sl.title} label={`Nhãn ảnh ${i + 1}`} placeholder="Nhãn ngắn…">
                      {sl.title}
                    </Editable>
                  </span>
                  <span className="mt-0.5 hidden pr-2 text-[13px] text-white/65 lg:block">
                    <Editable path={['hero', 'slides', i, 'caption']} value={sl.caption} label={`Chú thích ảnh ${i + 1}`} placeholder="Chú thích…">
                      {sl.caption}
                    </Editable>
                  </span>
                </>
              )
              return (
                <li
                  key={sl.id}
                  className={shown.has(sl.id) ? undefined : 'cms-hidden-item'}
                  // Thanh công cụ Hero nằm dưới thanh tiến trình → đánh dấu các chặng làm đích kéo đổi thứ tự
                  data-sort-list={ed ? 'hero.slides' : undefined}
                  data-sort-index={ed ? i : undefined}
                >
                  {ed ? (
                    // Trang quản trị: ô gõ chữ không đặt được trong <button> → chỉ chấm + đường kẻ là nút chọn ảnh
                    <div className="group block min-h-11 w-full text-left">
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-label={`Chọn ảnh ${i + 1}`}
                        aria-current={isActive ? 'true' : undefined}
                        className="block w-full pt-[15px] pb-1 focus-visible:outline-offset-4"
                      >
                        {bar}
                      </button>
                      {labels}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`Ảnh ${i + 1}: ${sl.title}`}
                      aria-current={isActive ? 'true' : undefined}
                      className="group block min-h-11 w-full pt-[15px] text-left focus-visible:outline-offset-4"
                    >
                      {bar}
                      {labels}
                    </button>
                  )}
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

        {/* Trang quản trị: slider dừng tự chạy; bấm chặng để chọn ảnh, rồi đổi ảnh / chữ / thứ tự ngay tại đây */}
        {ed && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[13px] text-white/85">
              Ảnh {active + 1}/{N}:
            </span>
            <ItemTools inline path={['hero', 'slides']} listKey="hero.slides" index={active} items={heroSlides} min={1} noun="ảnh" />
            <AddItem
              path={['hero', 'slides']}
              items={heroSlides}
              max={8}
              label="Thêm ảnh"
              idPrefix="slide"
              template={{
                src: heroSlides[active].src,
                position: heroSlides[active].position,
                alt: '',
                title: 'Ảnh mới',
                caption: '',
                hidden: shown.size >= limit,
              }}
            />
            {!shown.has(heroSlides[active].id) && <span className="cms-note">Ảnh này đang ẩn khỏi trang chủ</span>}
            <ShownNote path={['hero', 'slides']} shown={shown.size} limit={limit} total={allSlides.length} noun="ảnh" className="" />
          </div>
        )}
      </div>
    </div>
  )
}
