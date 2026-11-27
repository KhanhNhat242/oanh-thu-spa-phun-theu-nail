'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import BookButton from '@/components/ui/BookButton'
import { ArrowRightIcon } from '@/components/ui/icons'
import { services } from '@/data/services'
import { nb } from '@/lib/text'
import { btnPrimary } from '@/lib/ui'

const N = services.length
/** Quãng cuộn (theo chiều cao màn hình) dành cho mỗi lần chuyển thẻ */
const STEP_SVH = 60

/**
 * Hình dạng thẻ theo khoảng cách có dấu d = i − pos tới thẻ đang chọn (kiểu băng chuyền cong):
 * thẻ phụ xoay quanh trục dọc để cạnh NGOÀI cao hơn cạnh trong (bên phải: rotateY âm, bên trái: dương),
 * càng xa càng nghiêng và nhỏ dần. perspective() riêng từng thẻ → mỗi thẻ là một hình thang cân đối.
 */
function cardStyle(d: number) {
  const c = Math.max(-1.6, Math.min(1.6, d))
  const a = Math.min(2, Math.abs(d))
  return {
    transform: `perspective(1100px) rotateY(${(-c * 24).toFixed(2)}deg) scale(${(1 - a * 0.07).toFixed(3)})`,
    opacity: String(1 - Math.min(1, a) * 0.12),
  }
}

/**
 * Section 3 – Dịch vụ: carousel chạy theo cuộn trang.
 * Section cao (100svh + (N-1)·60svh); khối bên trong sticky. Tiến độ cuộn p ∈ [0,1] → vị trí pos = p·(N-1).
 * Track dịch sang trái theo pos (thẻ đang xem luôn ở giữa); thẻ phụ hai bên xoay 3D (xem cardStyle).
 * Đoạn chữ góc trên phải đổi theo thẻ đang chọn (round(pos)).
 */
export default function ServicesCarousel() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const barRef = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return
    let frame = 0

    const update = () => {
      frame = 0
      const rect = section.getBoundingClientRect()
      const total = section.offsetHeight - window.innerHeight
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0
      const pos = p * (N - 1)
      const first = cardRefs.current[0]
      const step = first ? first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || '0') : 0

      track.style.transform = `translate3d(${-pos * step}px,0,0)`
      cardRefs.current.forEach((card, i) => {
        if (!card) return
        const st = cardStyle(i - pos)
        card.style.transform = st.transform
        card.style.opacity = st.opacity
      })
      if (barRef.current) barRef.current.style.transform = `scaleX(${(pos + 1) / N})`

      const next = Math.round(pos)
      if (next !== activeRef.current) {
        activeRef.current = next
        setActive(next)
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  /** Bấm thẻ / thanh tiến độ → cuộn trang tới đúng vị trí của thẻ đó */
  const goTo = useCallback((i: number) => {
    const section = sectionRef.current
    if (!section) return
    const total = section.offsetHeight - window.innerHeight
    const top = section.getBoundingClientRect().top + window.scrollY + (total * i) / (N - 1)
    window.scrollTo({ top: Math.ceil(top) + 1, behavior: 'smooth' })
  }, [])

  const s = services[active]

  return (
    <section
      ref={sectionRef}
      id="dich-vu"
      aria-label="Dịch vụ"
      className="relative bg-blush"
      style={{ height: `calc(100svh + ${(N - 1) * STEP_SVH}svh)` }}
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[84px] pb-6 lg:pt-[100px] lg:pb-10">
        {/* Hàng trên: tiêu đề (trái) | nội dung thẻ đang chọn (phải) */}
        <div className="mx-auto grid w-full max-w-[1200px] gap-4 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-12 lg:px-8">
          <div>
            <h2 className="max-w-[560px] font-heading text-[28px] leading-[1.12] font-semibold text-ink sm:text-[36px] lg:text-[46px]">
              {nb('5 nhóm dịch vụ làm đẹp tại tiệm')}
            </h2>
            <p className="mt-3 hidden text-sm font-semibold tracking-[0.14em] text-muted uppercase tabular-nums lg:block">
              {String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
            </p>
          </div>

          <div aria-live="polite" className="min-h-[156px] sm:min-h-[150px] lg:min-h-[200px]">
            <div key={s.id} className="lightbox-fade">
              <p className="text-sm font-semibold tracking-[0.12em] text-rose-deep uppercase tabular-nums lg:hidden">
                {String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
              </p>
              <h3 className="mt-1 font-heading text-[21px] leading-snug font-semibold text-ink sm:text-2xl lg:mt-0">{nb(s.name)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted sm:text-base">{nb(s.desc)}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
                <BookButton serviceId={s.id} className={`${btnPrimary} min-h-11 px-5 text-[15px]`}>
                  Đặt dịch vụ này <ArrowRightIcon className="h-4 w-4" />
                </BookButton>
                <span className="hidden text-sm text-muted sm:inline">{s.tags.join(' · ')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel – thẻ đang xem nằm giữa màn hình */}
        <div className="relative mt-5 flex min-h-0 flex-1 items-center lg:mt-8">
          <div
            ref={trackRef}
            className="flex h-full max-h-[460px] items-center gap-4 pl-[calc(50%-var(--cw)/2)] will-change-transform [--cw:min(58vw,calc((100svh-430px)*0.76))] sm:gap-6 lg:[--cw:min(320px,calc((100svh-380px)*0.76))]"
          >
            {services.map((sv, i) => (
              <button
                key={sv.id}
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Xem dịch vụ ${sv.name}`}
                aria-current={i === active ? 'true' : undefined}
                className="relative aspect-[3/4] w-[var(--cw)] min-w-[150px] shrink-0 overflow-hidden rounded-[22px] bg-blush-strong text-left transition-[transform,opacity] duration-150 ease-out focus-visible:outline-offset-4 motion-reduce:transition-none"
                style={cardStyle(i)}
              >
                {sv.image ? (
                  <>
                    <Image
                      src={sv.image.src}
                      alt={sv.image.alt}
                      fill
                      sizes="(min-width: 1024px) 320px, 58vw"
                      className="object-cover"
                      style={{ objectPosition: sv.image.position }}
                    />
                    {sv.image.illustrative && (
                      <span className="absolute right-3 bottom-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-medium text-white">
                        Ảnh minh hoạ
                      </span>
                    )}
                  </>
                ) : (
                  /* Chưa có ảnh thật đạt chuẩn → thẻ chữ với hạng mục thật, không dùng hình minh hoạ */
                  <span className="absolute inset-0 flex flex-col justify-end p-5 sm:p-6">
                    <span className="font-heading text-[26px] leading-tight font-semibold text-ink sm:text-[30px]">{nb(sv.name)}</span>
                    <span className="mt-3 flex flex-wrap gap-1.5">
                      {sv.tags.map((t) => (
                        <span key={t} className="rounded-full bg-white px-2.5 py-1 text-[13px] font-medium text-ink">
                          {t}
                        </span>
                      ))}
                    </span>
                  </span>
                )}
                <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
