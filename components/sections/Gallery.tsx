'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronIcon, CloseIcon } from '@/components/ui/icons'
import BookButton from '@/components/ui/BookButton'
import { gallery } from '@/data/gallery'
import { nb } from '@/lib/text'
import { btnPrimary } from '@/lib/ui'

/**
 * Vị trí từng ảnh trong collage kiểu bìa sau tạp chí (ảnh mẫu khách gửi 29/11): 3 cột ảnh so le, ảnh lớn ở giữa.
 * index = vị trí trong data/gallery.ts. className: mobile (lưới 2 cột) + desktop (lưới 12 cột × 28 hàng 24px).
 */
const SLOTS: { index: number; className: string; position?: string }[] = [
  // Cột trái – dưới khối chữ, các ảnh lệch nhẹ để không thẳng hàng như lưới
  { index: 2, className: 'aspect-[4/3] lg:aspect-auto lg:col-span-3 lg:col-start-1 lg:row-span-7 lg:row-start-6', position: '50% 45%' },
  { index: 4, className: 'aspect-[4/3] lg:aspect-auto lg:col-span-2 lg:col-start-2 lg:row-span-6 lg:row-start-14', position: '50% 50%' },
  { index: 5, className: 'aspect-[4/3] lg:aspect-auto lg:col-span-3 lg:col-start-1 lg:row-span-6 lg:row-start-22', position: '50% 55%' },
  // Cột giữa – ảnh ngang trên, ảnh lớn (khu gội đầu – thấy rõ không gian), ảnh ngang dưới
  { index: 7, className: 'col-span-2 aspect-[16/9] lg:aspect-auto lg:col-span-5 lg:col-start-4 lg:row-span-6 lg:row-start-1', position: '50% 50%' },
  { index: 1, className: 'col-span-2 aspect-[4/3] lg:aspect-auto lg:col-span-5 lg:col-start-4 lg:row-span-12 lg:row-start-7', position: '50% 35%' },
  { index: 0, className: 'col-span-2 aspect-[16/9] lg:aspect-auto lg:col-span-4 lg:col-start-4 lg:row-span-8 lg:row-start-20', position: '50% 22%' },
  // Cột phải – ảnh dọc cao, ảnh ngang
  { index: 6, className: 'aspect-[3/4] lg:aspect-auto lg:col-span-3 lg:col-start-9 lg:row-span-11 lg:row-start-3', position: '50% 25%' },
  { index: 3, className: 'aspect-[3/4] lg:aspect-auto lg:col-span-4 lg:col-start-9 lg:row-span-7 lg:row-start-15', position: '50% 40%' },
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
        Bìa sau tạp chí (ảnh mẫu khách gửi 29/11): tên lớn căn giữa trên cùng, dưới là 3 cột ảnh so le.
        Cả "trang bìa" giới hạn 1240px để ảnh không bị kéo dẹt trên màn rộng.
      */}
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-8 text-center lg:mb-11">
          <h2 className="font-heading text-[40px] leading-none font-bold tracking-[0.02em] text-ink uppercase sm:text-[56px] lg:text-[80px]">
            {nb('Không gian tiệm')}
          </h2>
          <p className="mt-2 font-heading text-[22px] font-semibold text-rose-deep italic sm:text-[26px] lg:text-[30px]">Vũng&nbsp;Tàu</p>
        </div>

        {/* Mobile: lưới 2 cột đơn giản. Desktop (≥1024px): lưới 12 cột, hàng 24px, đặt vị trí từng khối. */}
        <div className="grid grid-flow-row-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-[repeat(28,24px)] lg:gap-x-5 lg:gap-y-3">
          {/* Khối chữ nhỏ góc trên trái (vị trí dòng thông tin trên bìa tạp chí) */}
          <div className="col-span-2 lg:col-span-2 lg:col-start-2 lg:row-span-5 lg:row-start-1">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-muted uppercase">Ảnh thật tại tiệm</p>
            <p className="mt-2 text-base leading-relaxed text-ink">
              {nb('Góc làm đẹp sạch sẽ, sáng sủa, nơi bạn được thư giãn trọn vẹn mỗi lần ghé.')}
            </p>
          </div>

          {SLOTS.map((slot) => (
            <div key={slot.index} className={`relative ${slot.className}`}>
              <PhotoButton index={slot.index} position={slot.position} onOpen={open} />
            </div>
          ))}

          {/* Góc dưới phải – lối đặt lịch (thay vị trí mã vạch trên bìa mẫu) */}
          <div className="col-span-2 flex flex-col items-center justify-end text-center lg:items-start lg:text-left lg:col-span-4 lg:col-start-9 lg:row-span-5 lg:row-start-23">
            <p className="font-script text-[32px] leading-none text-rose-deep lg:text-[36px]">Đẹp hơn mỗi ngày</p>
            <BookButton className={`${btnPrimary} mt-4`}>Ghé tiệm – đặt lịch trước</BookButton>
          </div>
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
