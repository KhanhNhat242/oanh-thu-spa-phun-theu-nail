'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import Image from 'next/image'
import BookButton from '@/components/ui/BookButton'
import { ArrowRightIcon, ChevronIcon } from '@/components/ui/icons'
import { services } from '@/data/services'
import { nb } from '@/lib/text'
import { btnPrimary, container } from '@/lib/ui'

const N = services.length
/** Quãng cuộn (theo chiều cao màn hình) dành cho mỗi lần chuyển thẻ */
const STEP_SVH = 60
const pad = (n: number) => String(n).padStart(2, '0')
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
/** Nội suy tuyến tính, kẹp ở hai đầu (giống useTransform của motion) */
const lerp = (v: number, [a, b]: [number, number], [c, d]: [number, number]) => c + (d - c) * clamp((v - a) / (b - a), 0, 1)

/**
 * Coverflow – chuyển thể từ mẫu Carousel Coverflow của motion-plus (không cài thư viện, rule chỉ cho gsap ở Hero).
 * Mẫu tính theo px với thẻ 350px: offset ±200 → xoay ±20°, scale 0.7; offset ±800 → kéo vào 100% bề rộng.
 * Ở đây d tính theo số thẻ; vị trí ngang lấy theo khoảng trải (Spread) đo từ bề rộng khung.
 */
interface Spread {
  /** tâm thẻ thứ 1 / thứ 2 mỗi bên cách tâm khung bao nhiêu px */
  s1: number
  s2: number
}

/** Tỉ lệ bề ngang màn hình mà cả cụm 5 thẻ trải ra (khách yêu cầu ~80% trên desktop) */
const SPAN = 0.8

/**
 * Thẻ thứ 2 mỗi bên (đã thu 0.7) chạm mép vùng SPAN; thẻ thứ 1 vẫn chồng lên thẻ giữa như mẫu.
 * Màn hẹp (mobile) không đủ chỗ → giữ khoảng cách gốc của mẫu (0.75w / 1.17w).
 */
function measureSpread(stageW: number, w: number): Spread {
  const s2 = Math.max(w * 1.17, (stageW * SPAN) / 2 - w * 0.35)
  const s1 = clamp(s2 * 0.5, w * 0.75, w * 0.8)
  return { s1, s2 }
}

function coverflow(d: number, { s1, s2 }: Spread) {
  const a = Math.abs(d)
  const near = 200 / 350
  const rot = lerp(d, [-near, near], [20, -20])
  const scale = lerp(a, [0, near], [1, 0.7])
  // vị trí ngang nội suy từng đoạn: 0 → s1 → s2 → (xa hơn giữ nhịp s2 − s1)
  const off = a <= 1 ? a * s1 : a <= 2 ? s1 + (a - 1) * (s2 - s1) : s2 + (a - 2) * (s2 - s1)
  const x = Math.sign(d) * off
  // thẻ ở xa mờ dần thay vì biến mất đột ngột ở mép
  const opacity = lerp(a, [2.2, 3], [1, 0])
  return {
    transform: `translate3d(${x.toFixed(1)}px,0,0) perspective(500px) rotateY(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
    zIndex: String(Math.max(0, Math.round(1000 - a * 350))),
    opacity: opacity.toFixed(3),
  }
}

/**
 * Section 3 – Dịch vụ: carousel coverflow chạy theo cuộn trang.
 * Section cao (100svh + (N-1)·60svh), khối bên trong sticky. Tiến độ cuộn p ∈ [0,1] → thẻ round(p·(N-1));
 * mỗi lần đổi thẻ, carousel trượt tới thẻ mới (rAF, nhanh rồi chậm dần) và đoạn chữ bên dưới đổi theo.
 * Kéo/vuốt, nút ‹ ›, phím ← →, bấm thẻ phụ → cuộn trang tới đúng vị trí thẻ đó (vị trí cuộn là nguồn trạng thái duy nhất).
 */
export default function ServicesCarousel() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  // pos: vị trí hiện tại (số thực) · target: thẻ cần tới (0..N-1)
  const pos = useRef(0)
  const target = useRef(0)
  const frame = useRef(0)
  const spread = useRef<Spread>({ s1: 0, s2: 0 })
  const reduced = useRef(false)
  const drag = useRef<{ x: number; pos: number; t: number; lastX: number; v: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  /** Đang cuộn tự động tới thẻ này → bỏ qua các thẻ trung gian để carousel không giật lùi */
  const scrollLock = useRef<{ idx: number; timer: number } | null>(null)

  const render = useCallback(() => {
    cardRefs.current.forEach((card, i) => {
      if (!card) return
      const st = coverflow(i - pos.current, spread.current)
      card.style.transform = st.transform
      card.style.zIndex = st.zIndex
      card.style.opacity = st.opacity
    })
    const next = clamp(Math.round(pos.current), 0, N - 1)
    if (next !== activeRef.current) {
      activeRef.current = next
      setActive(next)
    }
  }, [])

  /** Chạy vòng rAF đưa pos tiến dần tới target (nhanh rồi chậm dần), dừng khi tới nơi */
  const kick = useCallback(() => {
    if (frame.current) return
    const tick = () => {
      frame.current = 0
      const diff = target.current - pos.current
      if (drag.current) {
        // đang kéo: pos bám tay, không nội suy
      } else if (reduced.current || Math.abs(diff) < 0.001) {
        pos.current = target.current
      } else {
        pos.current += diff * 0.12
        frame.current = requestAnimationFrame(tick)
      }
      render()
    }
    frame.current = requestAnimationFrame(tick)
  }, [render])

  const goTo = useCallback(
    (i: number) => {
      target.current = clamp(i, 0, N - 1)
      kick()
    },
    [kick],
  )

  /** Cuộn trang tới vị trí của thẻ i trong section (carousel chạy ngay, không chờ cuộn xong) */
  const scrollToCard = useCallback(
    (i: number) => {
      const section = sectionRef.current
      if (!section) return
      const idx = clamp(i, 0, N - 1)
      goTo(idx)
      if (scrollLock.current) clearTimeout(scrollLock.current.timer)
      scrollLock.current = { idx, timer: window.setTimeout(() => (scrollLock.current = null), 1200) }
      const total = section.offsetHeight - window.innerHeight
      const top = section.getBoundingClientRect().top + window.scrollY + (total * idx) / (N - 1)
      window.scrollTo({ top: Math.ceil(top) + 1, behavior: reduced.current ? 'auto' : 'smooth' })
    },
    [goTo],
  )
  const step = (dir: number) => scrollToCard(activeRef.current + dir)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = mq.matches
    const onMq = () => (reduced.current = mq.matches)

    const onScroll = () => {
      if (drag.current) return
      const rect = section.getBoundingClientRect()
      const total = section.offsetHeight - window.innerHeight
      const p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0
      const idx = Math.round(p * (N - 1))
      const lock = scrollLock.current
      if (lock) {
        if (idx !== lock.idx) return
        clearTimeout(lock.timer)
        scrollLock.current = null
      }
      if (idx !== target.current) goTo(idx)
    }
    const measure = () => {
      spread.current = measureSpread(stageRef.current?.offsetWidth ?? 0, cardRefs.current[0]?.offsetWidth ?? 0)
      render()
    }

    measure()
    onScroll()
    // lần đầu (vd. tải lại khi đang ở giữa section) đặt thẳng vào thẻ, không trượt
    pos.current = target.current
    render()
    const ro = new ResizeObserver(measure)
    if (stageRef.current) ro.observe(stageRef.current)
    window.addEventListener('scroll', onScroll, { passive: true })
    mq.addEventListener('change', onMq)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      mq.removeEventListener('change', onMq)
      cancelAnimationFrame(frame.current)
      if (scrollLock.current) clearTimeout(scrollLock.current.timer)
    }
  }, [render, goTo])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { x: e.clientX, pos: pos.current, t: e.timeStamp, lastX: e.clientX, v: 0, moved: false }
    suppressClick.current = false
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || !spread.current.s1) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (!d.moved) return
    const dt = Math.max(1, e.timeStamp - d.t)
    d.v = (e.clientX - d.lastX) / dt // px/ms
    d.t = e.timeStamp
    d.lastX = e.clientX
    // quá hai đầu thì kéo nặng tay (co giãn), không trượt hẳn ra ngoài
    const raw = d.pos - dx / spread.current.s1
    pos.current = raw < 0 ? raw * 0.3 : raw > N - 1 ? N - 1 + (raw - (N - 1)) * 0.3 : raw
    render()
  }
  const endDrag = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved) {
      suppressClick.current = true
      // quán tính: vuốt nhanh thì trượt thêm, rồi dừng đúng một thẻ
      const fling = spread.current.s1 ? (-d.v * 220) / spread.current.s1 : 0
      scrollToCard(Math.round(pos.current + clamp(fling, -2, 2)))
    } else {
      kick()
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      step(-1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      step(1)
    }
  }

  const s = services[active]
  const arrowBtn =
    'grid h-11 w-11 place-items-center rounded-full border border-rose/40 bg-white text-rose-deep transition-[background-color,color,scale,opacity] duration-200 hover:bg-rose hover:text-white active:scale-[0.97] active:duration-100 disabled:pointer-events-none disabled:opacity-40'

  return (
    <section
      ref={sectionRef}
      id="dich-vu"
      aria-label="Dịch vụ"
      className="relative bg-blush"
      style={{ height: `calc(100svh + ${(N - 1) * STEP_SVH}svh)` }}
    >
      {/* --cw/--ch: rộng/cao thẻ. Mobile/tablet khung 4:5; desktop khung ngang 4:3 cho thẻ rộng mà không cao quá màn.
          Cao co theo màn để tiêu đề + carousel + chữ luôn vừa 1 màn hình */}
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[84px] pb-5 [--cw:max(170px,min(78vw,320px,calc((100svh_-_480px)*0.8)))] sm:[--cw:max(190px,min(420px,calc((100svh_-_470px)*0.8)))] lg:pt-[100px] lg:pb-8 lg:[--ch:max(260px,min(560px,calc(100svh_-_420px)))] lg:[--cw:calc(var(--ch)*4/3)]">
        <h2 className={`${container} text-center font-heading text-[28px] leading-[1.12] font-semibold text-ink sm:text-[36px] lg:text-[46px]`}>
          {nb('5 nhóm dịch vụ làm đẹp tại tiệm')}
        </h2>

        {/* Coverflow – sát mép mới mờ dần (mask) để cụm thẻ trải ~80% bề ngang */}
        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Ảnh 5 nhóm dịch vụ – cuộn trang, kéo ngang hoặc dùng phím mũi tên"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className="relative mt-5 h-[calc(var(--cw)*5/4)] lg:h-[var(--ch)] shrink-0 cursor-grab touch-pan-y select-none [mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)] focus-visible:outline-offset-[-3px] active:cursor-grabbing lg:mt-8 lg:[mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)]"
        >
          {services.map((sv, i) => (
            <button
              key={sv.id}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              type="button"
              draggable={false}
              onClick={() => {
                if (suppressClick.current) return
                scrollToCard(i)
              }}
              aria-label={`Xem dịch vụ ${sv.name}`}
              aria-current={i === active ? 'true' : undefined}
              className="absolute top-0 left-[calc(50%-var(--cw)/2)] aspect-[4/5] lg:aspect-[4/3] w-[var(--cw)] overflow-hidden rounded-[20px] bg-blush-strong text-left shadow-lift will-change-transform"
              style={{ transform: `translate3d(${i === 0 ? 0 : 9999}px,0,0)` }}
            >
              {sv.image ? (
                <Image
                  src={sv.image.src}
                  alt={sv.image.alt}
                  fill
                  draggable={false}
                  sizes="(min-width: 1024px) 750px, (min-width: 640px) 420px, 78vw"
                  className="pointer-events-none object-cover"
                  style={{ objectPosition: sv.image.position }}
                />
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
              <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-[13px] font-semibold text-ink tabular-nums">
                {pad(i + 1)}
              </span>
            </button>
          ))}
        </div>

        {/* Nút chuyển thẻ – cho người không kéo được (chuột không cảm ứng, trình đọc màn hình) */}
        <div className="mt-4 flex items-center justify-center gap-4 lg:mt-6">
          <button type="button" onClick={() => step(-1)} disabled={active === 0} aria-label="Dịch vụ trước" className={arrowBtn}>
            <ChevronIcon className="h-5 w-5 rotate-180" />
          </button>
          <span className="min-w-14 text-center text-sm font-semibold text-muted tabular-nums">
            {pad(active + 1)} / {pad(N)}
          </span>
          <button type="button" onClick={() => step(1)} disabled={active === N - 1} aria-label="Dịch vụ tiếp theo" className={arrowBtn}>
            <ChevronIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Nội dung thẻ đang chọn – dưới carousel, căn giữa */}
        <div aria-live="polite" className={`${container} mt-3 lg:mt-4`}>
          <div key={s.id} className="lightbox-fade mx-auto max-w-[600px] text-center">
            <h3 className="font-heading text-[21px] leading-snug font-semibold text-ink sm:text-2xl">{nb(s.name)}</h3>
            <p className="mt-2 text-base leading-relaxed text-muted">{nb(s.desc)}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
