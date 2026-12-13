'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import Image from 'next/image'
import { ChevronIcon } from '@/components/ui/icons'
import { Select } from 'antd'
import { useContent } from '@/components/providers/ContentProvider'
import { AddItem, EditImage, Editable, ItemTools, ShownNote, useEditFor } from '@/components/cms/edit'
import { Field, SwitchField } from '@/components/admin/fields'
import { showLimit, shownIds } from '@/lib/cms/visibility'
import { nb } from '@/lib/text'
import { container } from '@/lib/ui'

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

/** Tỉ lệ bề ngang màn hình mà cả cụm thẻ trải ra (khách yêu cầu ~80% trên desktop) */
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
 * Section cao (100svh + (N-1)·60svh), khối bên trong sticky. N = số dịch vụ hiện trên trang chủ (cố định 5 – lib/cms/visibility.ts;
 * admin thêm / sửa / xoá dịch vụ, khách chọn 03/12 – trang quản trị hiện đủ để chọn).
 * Tiến độ cuộn p ∈ [0,1] → thẻ round(p·(N-1));
 * mỗi lần đổi thẻ, carousel trượt tới thẻ mới (rAF, nhanh rồi chậm dần) và đoạn chữ bên dưới đổi theo.
 * Kéo/vuốt, nút ‹ ›, phím ← →, bấm thẻ phụ → cuộn trang tới đúng vị trí thẻ đó (vị trí cuộn là nguồn trạng thái duy nhất).
 */
export default function ServicesCarousel() {
  const { items: all, title } = useContent().services
  const ed = useEditFor(['services'])
  const shown = shownIds('services.items', all)
  const limit = showLimit('services.items')
  const services = ed ? all : all.filter((sv) => shown.has(sv.id))
  const N = services.length
  /** N cho các hàm cuộn / kéo (giữ tham chiếu ổn định, không tạo lại listener mỗi lần đổi số thẻ) */
  const nRef = useRef(N)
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
  /** Trang quản trị: không chạy theo cuộn (khung xem trước thấp hơn màn hình thật → khối sticky cao 1 màn cắt mất phần chữ dưới) */
  const editing = useRef(Boolean(ed))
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
    const next = clamp(Math.round(pos.current), 0, nRef.current - 1)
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
      target.current = clamp(i, 0, nRef.current - 1)
      kick()
    },
    [kick],
  )

  /** Cuộn trang tới vị trí của thẻ i trong section (carousel chạy ngay, không chờ cuộn xong) */
  const scrollToCard = useCallback(
    (i: number) => {
      const section = sectionRef.current
      if (!section) return
      const idx = clamp(i, 0, nRef.current - 1)
      goTo(idx)
      // Trang quản trị: chỉ chuyển thẻ, không cuộn trang
      if (editing.current) return
      if (scrollLock.current) clearTimeout(scrollLock.current.timer)
      scrollLock.current = { idx, timer: window.setTimeout(() => (scrollLock.current = null), 1200) }
      const total = section.offsetHeight - window.innerHeight
      const top = section.getBoundingClientRect().top + window.scrollY + (total * idx) / Math.max(1, nRef.current - 1)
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
      if (drag.current || editing.current) return
      const rect = section.getBoundingClientRect()
      const total = section.offsetHeight - window.innerHeight
      const p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0
      const idx = Math.round(p * (nRef.current - 1))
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

  useEffect(() => {
    editing.current = Boolean(ed)
  }, [ed])

  // Admin thêm / xoá / ẩn dịch vụ → cập nhật số thẻ và vẽ lại vị trí
  useEffect(() => {
    nRef.current = N
    target.current = clamp(target.current, 0, N - 1)
    pos.current = clamp(pos.current, 0, N - 1)
    render()
  }, [N, render])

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
    const last = nRef.current - 1
    pos.current = raw < 0 ? raw * 0.3 : raw > last ? last + (raw - last) * 0.3 : raw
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

  // Admin vừa xoá thẻ cuối → không trỏ ra ngoài danh sách
  const ai = Math.min(active, N - 1)
  const s = services[ai]
  /** Ảnh mặc định khi dịch vụ chưa có ảnh (để admin bấm "Đổi ảnh" gắn ảnh mới) */
  const fallbackImage = { src: all.find((sv) => sv.image)?.image?.src ?? '/images/site/khong-gian-tiem.jpg', alt: '', position: '50% 50%' }
  const arrowBtn =
    'grid h-11 w-11 place-items-center rounded-full border border-rose/40 bg-white text-rose-deep transition-[background-color,color,scale,opacity] duration-200 hover:bg-rose hover:text-white active:scale-[0.97] active:duration-100 disabled:pointer-events-none disabled:opacity-40'

  return (
    <section
      ref={sectionRef}
      id="dich-vu"
      aria-label="Dịch vụ"
      className="relative bg-blush"
      // Trang quản trị: cao theo nội dung (không có quãng cuộn cho từng thẻ)
      style={ed ? undefined : { height: `calc(100svh + ${(N - 1) * STEP_SVH}svh)` }}
    >
      {/* --cw/--ch: rộng/cao thẻ. Mobile/tablet khung 4:5; desktop khung ngang 4:3 cho thẻ rộng mà không cao quá màn.
          Cao co theo màn để tiêu đề + carousel + chữ luôn vừa 1 màn hình */}
      <div className={`${ed ? 'overflow-x-clip pb-12 lg:pb-16' : 'sticky top-0 h-svh overflow-hidden pb-5 lg:pb-8'} flex flex-col pt-[84px] [--cw:max(170px,min(78vw,320px,calc((100svh_-_480px)*0.8)))] sm:[--cw:max(190px,min(420px,calc((100svh_-_470px)*0.8)))] lg:pt-[100px] lg:[--ch:max(260px,min(560px,calc(100svh_-_420px)))] lg:[--cw:calc(var(--ch)*4/3)]`}>
        <h2 className={`${container} text-center font-heading text-[28px] leading-[1.12] font-semibold text-ink sm:text-[36px] lg:text-[46px]`}>
          <Editable path={['services', 'title']} value={title} label="Tiêu đề section">
            {nb(title)}
          </Editable>
        </h2>

        {/* Coverflow – sát mép mới mờ dần (mask) để cụm thẻ trải ~80% bề ngang */}
        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Ảnh các dịch vụ – cuộn trang, kéo ngang hoặc dùng phím mũi tên"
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
              aria-current={i === ai ? 'true' : undefined}
              // Trang quản trị: thẻ là đích kéo đổi thứ tự; thẻ đang ẩn khỏi trang chủ làm mờ
              data-sort-list={ed ? 'services.items' : undefined}
              data-sort-index={ed ? i : undefined}
              className={`${shown.has(sv.id) ? '' : 'cms-hidden-item'} absolute top-0 left-[calc(50%-var(--cw)/2)] aspect-[4/5] lg:aspect-[4/3] w-[var(--cw)] overflow-hidden rounded-[20px] bg-blush-strong text-left shadow-lift will-change-transform`}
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
        <div className="relative mt-4 flex items-center justify-center gap-4 lg:mt-6">
          {/* Trang quản trị: đổi ảnh + hạng mục của thẻ đang ở giữa (tên nhóm cố định theo phiếu) */}
          {ed && s && (
            <EditImage
              path={['services', 'items', ai, 'image']}
              value={s.image ?? fallbackImage}
              label={`Ảnh ${s.name}`}
              withPosition
              aspect="4 / 3"
              mode="chip"
              chipClassName="-top-14 right-4 sm:top-1/2 sm:right-[max(16px,5vw)] sm:-translate-y-1/2"
              extra={
                <>
                  <Field label="Hạng mục con" hint="Gõ rồi nhấn Enter để thêm; tối đa 6.">
                    <Select
                      mode="tags"
                      className="w-full"
                      value={s.tags}
                      open={false}
                      aria-label={`Hạng mục con của ${s.name}`}
                      onChange={(tags: string[]) => ed.set(['services', 'items', ai, 'tags'], tags.slice(0, 6).map((t) => t.slice(0, 30)))}
                    />
                  </Field>
                  {/* Chưa có ảnh thì chưa có gì để gắn nhãn (tránh tạo ảnh rỗng không qua được kiểm tra khi lưu) */}
                  {s.image && (
                    <SwitchField
                      label='Gắn nhãn "Ảnh minh hoạ" ở Bảng giá'
                      checked={Boolean(s.image.illustrative)}
                      onChange={(v) => ed.set(['services', 'items', ai, 'image', 'illustrative'], v || undefined)}
                      hint="Bật khi ảnh chưa chắc chắn chụp tại tiệm."
                    />
                  )}
                </>
              }
            />
          )}
          <button type="button" onClick={() => step(-1)} disabled={ai === 0} aria-label="Dịch vụ trước" className={arrowBtn}>
            <ChevronIcon className="h-5 w-5 rotate-180" />
          </button>
          <span className="min-w-14 text-center text-sm font-semibold text-muted tabular-nums">
            {pad(ai + 1)} / {pad(N)}
          </span>
          <button type="button" onClick={() => step(1)} disabled={ai === N - 1} aria-label="Dịch vụ tiếp theo" className={arrowBtn}>
            <ChevronIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Nội dung thẻ đang chọn – dưới carousel, căn giữa */}
        <div aria-live="polite" className={`${container} mt-3 lg:mt-4`}>
          <div key={s.id} className="lightbox-fade mx-auto max-w-[600px] text-center">
            <h3 className="font-heading text-[21px] leading-snug font-semibold text-ink sm:text-2xl">
              <Editable path={['services', 'items', ai, 'name']} value={s.name} label="Tên dịch vụ">
                {nb(s.name)}
              </Editable>
            </h3>
            <p className="mt-2 text-base leading-relaxed text-muted">
              <Editable path={['services', 'items', ai, 'desc']} value={s.desc} multiline label={`Mô tả ${s.name}`}>
                {nb(s.desc)}
              </Editable>
            </p>
          </div>
          {/* Trang quản trị: kéo / ẩn / xoá thẻ đang ở giữa, thêm dịch vụ mới */}
          {ed && (
            <div className="mx-auto mt-3 flex max-w-[600px] flex-wrap items-center justify-center gap-2">
              <span className="text-[13px] text-muted">
                Dịch vụ {ai + 1}/{N}:
              </span>
              <ItemTools inline path={['services', 'items']} listKey="services.items" index={ai} items={all} min={1} noun="dịch vụ" />
              <AddItem
                path={['services', 'items']}
                items={all}
                max={12}
                label="Thêm dịch vụ"
                idPrefix="dv"
                template={{ order: 0, name: 'Dịch vụ mới', desc: 'Mô tả ngắn về dịch vụ.', tags: [], image: { ...fallbackImage, alt: 'Ảnh dịch vụ' }, hidden: shown.size >= limit }}
              />
              {!shown.has(s.id) && <span className="cms-note">Dịch vụ này đang ẩn khỏi trang chủ</span>}
              <ShownNote path={['services', 'items']} shown={shown.size} limit={limit} total={all.length} noun="dịch vụ" className="" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
