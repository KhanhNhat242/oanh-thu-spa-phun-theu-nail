'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronIcon, CloseIcon } from '@/components/ui/icons'
import BookButton from '@/components/ui/BookButton'
import { gallery } from '@/data/gallery'
import { nb } from '@/lib/text'
import { btnPrimary } from '@/lib/ui'

/**
 * Vị trí từng ảnh trong collage (index = vị trí trong data/gallery.ts).
 * className: mobile (lưới 2 cột) + desktop (cột/hàng lưới 12×27). frame: khung màu lệch phía sau.
 */
const SLOTS: { index: number; className: string; frame: string; position?: string }[] = [
  // C – ảnh lớn: khu gội đầu (thấy rõ không gian)
  { index: 1, className: 'col-span-2 aspect-[4/3] lg:aspect-auto lg:col-span-6 lg:col-start-5 lg:row-span-11 lg:row-start-3', frame: '-top-4 -right-4 h-3/4 w-1/2', position: '50% 35%' },
  // D – ảnh ngang: bảng hiệu + góc chăm sóc da
  { index: 0, className: 'col-span-2 aspect-[16/9] lg:aspect-auto lg:col-span-4 lg:col-start-1 lg:row-span-5 lg:row-start-12', frame: '-top-3 -left-3 h-2/3 w-1/3', position: '50% 22%' },
  // E – ảnh dọc bên phải
  { index: 2, className: 'aspect-[3/4] lg:aspect-auto lg:col-span-3 lg:col-start-8 lg:row-span-7 lg:row-start-15', frame: '-right-4 -bottom-4 h-1/2 w-2/3', position: '60% 40%' },
  // F – ảnh dọc cao bên trái
  { index: 3, className: 'aspect-[3/4] lg:aspect-auto lg:col-span-3 lg:col-start-2 lg:row-span-10 lg:row-start-18', frame: '-bottom-4 -left-4 h-1/3 w-1/2', position: '50% 40%' },
  // G – ảnh vuông ở giữa
  { index: 4, className: 'aspect-square lg:aspect-auto lg:col-span-3 lg:col-start-5 lg:row-span-6 lg:row-start-14', frame: 'hidden', position: '50% 50%' },
]

function PhotoButton({ index, position, onOpen }: { index: number; position?: string; onOpen: (i: number, el: HTMLElement) => void }) {
  const img = gallery[index]
  return (
    <button
      type="button"
      onClick={(e) => onOpen(index, e.currentTarget)}
      aria-label={`Xem ảnh lớn: ${img.caption}`}
      className="group relative block h-full w-full overflow-hidden rounded-[6px] bg-blush"
    >
      <Image
        src={img.src}
        alt={img.alt}
        fill
        sizes="(min-width: 1024px) 560px, (min-width: 640px) 50vw, 100vw"
        className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        style={{ objectPosition: position }}
      />
    </button>
  )
}

/** Collage không gian tiệm + popup xem ảnh lớn (bàn phím: ← → Esc) */
export default function Gallery() {
  const [index, setIndex] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const isOpen = index !== null
  const close = useCallback(() => setIndex(null), [])
  const go = useCallback(
    (step: number) => setIndex((i) => (i === null ? i : (i + step + gallery.length) % gallery.length)),
    [],
  )

  useEffect(() => {
    if (index === null) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [index, close, go])

  // Accessible: đưa focus vào nút Đóng khi mở, trả focus về ảnh đã bấm khi đóng
  useEffect(() => {
    if (isOpen) {
      closeRef.current?.focus()
    } else {
      triggerRef.current?.focus()
      triggerRef.current = null
    }
  }, [isOpen])

  const open = useCallback((i: number, el: HTMLElement) => {
    triggerRef.current = el
    setIndex(i)
  }, [])

  const current = index === null ? null : gallery[index]

  return (
    <>
      {/*
        Collage kiểu tạp chí (theo ảnh mẫu, giữ ảnh màu thật + bảng màu của trang).
        Mobile: lưới 2 cột đơn giản. Desktop (≥1024px): lưới 11 cột, hàng 28px, đặt vị trí từng khối.
      */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-11 lg:grid-rows-[repeat(27,28px)] lg:gap-x-4 lg:gap-y-3">
        {/* A – khối màu chứa tiêu đề */}
        <div className="col-span-2 flex flex-col justify-between bg-rose-deep p-6 text-white sm:p-8 lg:col-span-3 lg:col-start-2 lg:row-span-11 lg:row-start-1 lg:p-7">
          <div>
            <h2 className="font-heading text-[28px] leading-[1.15] font-semibold sm:text-[32px]">{nb('Không gian tiệm nhỏ ấm cúng')}</h2>
            <p className="mt-4 text-base leading-relaxed text-white/90">
              {nb('Góc làm đẹp sạch sẽ, sáng sủa, nơi bạn được thư giãn trọn vẹn mỗi lần ghé.')}
            </p>
          </div>
          <p className="mt-8 font-heading text-[44px] leading-none font-medium sm:text-[52px]">Vũng&nbsp;Tàu</p>
        </div>

        {/* B – nhãn nhỏ */}
        <div className="col-span-2 self-end lg:col-span-5 lg:col-start-5 lg:row-span-2 lg:row-start-1">
          <p className="text-sm font-medium tracking-[0.14em] text-muted uppercase">Không gian tiệm</p>
          <p className="text-base font-bold tracking-[0.06em] text-ink uppercase">Ảnh thật tại tiệm</p>
        </div>

        {SLOTS.map((slot) => (
          <div key={slot.index} className={`relative isolate ${slot.className}`}>
            {/* Khung màu lệch phía sau ảnh (chỉ desktop) */}
            <span aria-hidden className={`absolute -z-10 hidden bg-pink/45 lg:block ${slot.frame}`} />
            <PhotoButton index={slot.index} position={slot.position} onOpen={open} />
          </div>
        ))}

        {/* H – khối dọc chữ xoay */}
        <div className="flex aspect-square items-center justify-center bg-rose-deep lg:aspect-auto lg:col-span-2 lg:col-start-5 lg:row-span-7 lg:row-start-21">
          <span className="font-heading text-[22px] leading-none font-medium tracking-[0.06em] whitespace-nowrap text-white sm:text-[30px] lg:-rotate-90 lg:text-[40px] lg:tracking-[0.08em]">
            OANH THƯ
          </span>
        </div>

        {/* I – chú thích + hành động */}
        <div className="col-span-2 flex flex-col items-start justify-center lg:col-span-4 lg:col-start-8 lg:row-span-6 lg:row-start-22">
          <p className="font-script text-[34px] leading-none text-rose-deep lg:text-[40px]">Đẹp hơn mỗi ngày</p>
          <p className="mt-1 font-heading text-[30px] leading-tight font-medium tracking-[0.04em] text-ink uppercase lg:text-[34px]">Không gian tiệm</p>
          <BookButton className={`${btnPrimary} mt-5`}>Ghé tiệm – đặt lịch trước</BookButton>
        </div>
      </div>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(45,36,38,0.88)] p-4 backdrop-blur-sm"
          onClick={close}
        >
          <figure key={current.src} className="lightbox-fade relative flex max-h-full w-full max-w-[880px] flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-[72svh] w-full">
              <Image src={current.src} alt={current.alt} fill sizes="(min-width: 900px) 880px, 100vw" className="rounded-2xl object-contain" />
            </div>
            <figcaption className="mt-3 text-center text-sm text-white/90">
              {current.caption} · {index! + 1}/{gallery.length}
            </figcaption>
          </figure>

          <button ref={closeRef} type="button" aria-label="Đóng" onClick={close} className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30">
            <CloseIcon />
          </button>
          <button
            type="button"
            aria-label="Ảnh trước"
            onClick={(e) => {
              e.stopPropagation()
              go(-1)
            }}
            className="absolute top-1/2 left-3 grid h-11 w-11 -translate-y-1/2 rotate-180 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 sm:left-6"
          >
            <ChevronIcon />
          </button>
          <button
            type="button"
            aria-label="Ảnh tiếp theo"
            onClick={(e) => {
              e.stopPropagation()
              go(1)
            }}
            className="absolute top-1/2 right-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 sm:right-6"
          >
            <ChevronIcon />
          </button>
        </div>
      )}
    </>
  )
}
