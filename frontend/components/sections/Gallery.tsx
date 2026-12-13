'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronIcon, CloseIcon } from '@/components/ui/icons'
import BookButton from '@/components/ui/BookButton'
import { useContent } from '@/components/providers/ContentProvider'
import { AddItem, EditImage, Editable, ItemTools, ShownNote, useEditFor } from '@/components/cms/edit'
import { TextField } from '@/components/admin/fields'
import type { GalleryImage } from '@/lib/cms/types'
import { showLimit, shownOnly } from '@/lib/cms/visibility'
import { nb } from '@/lib/text'
import { btnPrimary } from '@/lib/ui'

/**
 * Khung collage kiểu bìa sau tạp chí (ảnh mẫu khách gửi 29/11): 3 cột ảnh so le, ảnh lớn ở giữa.
 * Khung thứ k hiển thị ảnh thứ k trong CMS (tâm ảnh `position` admin chỉnh được).
 * className: mobile (lưới 2 cột) + desktop (lưới 12 cột × 28 hàng 24px). Đủ đúng 8 ảnh mới dùng bố cục này.
 */
// Mobile/tablet: lưới 2 cột, mọi ảnh cùng tỉ lệ 4:5 (trước đây trộn 4:3 / 16:9 / 3:4 + ảnh chiếm 2 cột → lưới lởm chởm)
const M = 'aspect-[4/5] lg:aspect-auto'
const SLOTS: string[] = [
  // Cột trái – dưới khối chữ, các ảnh lệch nhẹ để không thẳng hàng như lưới
  `${M} lg:col-span-3 lg:col-start-1 lg:row-span-7 lg:row-start-6`,
  `${M} lg:col-span-2 lg:col-start-2 lg:row-span-6 lg:row-start-14`,
  `${M} lg:col-span-3 lg:col-start-1 lg:row-span-6 lg:row-start-22`,
  // Cột giữa – ảnh ngang trên, ảnh lớn (khu gội đầu – thấy rõ không gian), ảnh ngang dưới
  `${M} lg:col-span-5 lg:col-start-4 lg:row-span-6 lg:row-start-1`,
  `${M} lg:col-span-5 lg:col-start-4 lg:row-span-12 lg:row-start-7`,
  `${M} lg:col-span-4 lg:col-start-4 lg:row-span-8 lg:row-start-20`,
  // Cột phải – ảnh dọc cao, ảnh ngang
  `${M} lg:col-span-3 lg:col-start-9 lg:row-span-11 lg:row-start-3`,
  `${M} lg:col-span-4 lg:col-start-9 lg:row-span-7 lg:row-start-15`,
]

/**
 * Bề rộng hiển thị trên desktop theo số cột của khung (lưới 12 cột, khung ≤ 1240px → ~104px / cột).
 * Trước đây mọi khung đều khai 560px → khung 2 cột (~186px) vẫn tải ảnh ~560px, nặng gấp 3 lần cần thiết.
 */
function slotSizes(slot: string) {
  const span = Number(slot.match(/lg:col-span-(\d+)/)?.[1] ?? 6)
  return `(min-width: 1024px) ${span * 104}px, 50vw`
}

function PhotoButton({
  img,
  index,
  onOpen,
  sizes = '(min-width: 1024px) 25vw, 50vw',
}: {
  img: GalleryImage
  index: number
  onOpen: (i: number, el: HTMLElement) => void
  sizes?: string
}) {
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
        sizes={sizes}
        className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        style={{ objectPosition: img.position }}
      />
    </button>
  )
}

/** Collage không gian tiệm + popup xem ảnh lớn (bàn phím: ← → Esc) */
export default function Gallery() {
  const { title, subtitle, eyebrow, desc, ctaLabel, items: all } = useContent().gallery
  // Trang chủ hiện đúng 8 ảnh mặc định (khung bìa tạp chí); ảnh thêm sau → admin chọn ảnh nào hiện
  const gallery = shownOnly('gallery.items', all)
  const hiddenImgs = all.filter((img) => !gallery.includes(img))
  const limit = showLimit('gallery.items')
  const magazine = gallery.length === SLOTS.length
  const ed = useEditFor(['gallery'])
  /** Trang quản trị: đổi ảnh / chú thích / tâm ảnh + thứ tự, xoá ngay trên khung ảnh (đường dẫn theo vị trí trong danh sách đầy đủ) */
  const tools = (img: GalleryImage) => {
    const i = all.indexOf(img)
    return (
      ed && (
        <>
          <EditImage
            path={['gallery', 'items', i]}
            value={img}
            label={`Ảnh ${i + 1}`}
            withPosition
            extra={<TextField label="Chú thích (hiện khi xem ảnh lớn)" value={img.caption} max={60} required onChange={(v) => ed.set(['gallery', 'items', i, 'caption'], v)} />}
            chipClassName="bottom-2 left-2"
          />
          <ItemTools path={['gallery', 'items']} listKey="gallery.items" index={i} items={all} noun="ảnh" className="top-2 right-2" />
        </>
      )
    )
  }
  const addPhoto = (
    <AddItem
      path={['gallery', 'items']}
      items={all}
      max={16}
      label="Thêm ảnh"
      idPrefix="anh"
      template={{ src: all[0]?.src ?? '/images/site/khong-gian-tiem.jpg', position: '50% 50%', alt: '', caption: 'Ảnh mới', hidden: gallery.length >= limit }}
    />
  )
  const [index, setIndex] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const isOpen = index !== null
  const close = useCallback(() => setIndex(null), [])
  const count = gallery.length
  const go = useCallback((step: number) => setIndex((i) => (i === null ? i : (i + step + count) % count)), [count])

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
            <Editable path={['gallery', 'title']} value={title} label="Tiêu đề">
              {nb(title)}
            </Editable>
          </h2>
          {(subtitle || ed) && (
            <p className="mt-2 font-heading text-[22px] font-semibold text-rose-deep italic sm:text-[26px] lg:text-[30px]">
              <Editable path={['gallery', 'subtitle']} value={subtitle} placeholder="Dòng phụ" label="Dòng phụ">
                {nb(subtitle)}
              </Editable>
            </p>
          )}
        </div>

        {magazine ? (
          /* Mobile: lưới 2 cột đơn giản. Desktop (≥1024px): lưới 12 cột, hàng 24px, đặt vị trí từng khối. */
          <div className="grid grid-flow-row-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-[repeat(28,24px)] lg:gap-x-5 lg:gap-y-3">
            {/* Khối chữ nhỏ góc trên trái (vị trí dòng thông tin trên bìa tạp chí) */}
            <div className="col-span-2 lg:col-span-2 lg:col-start-2 lg:row-span-5 lg:row-start-1">
              {(eyebrow || ed) && (
                <p className="text-[13px] font-semibold tracking-[0.12em] text-muted uppercase">
                  <Editable path={['gallery', 'eyebrow']} value={eyebrow} placeholder="Nhãn nhỏ" label="Nhãn nhỏ" />
                </p>
              )}
              {(desc || ed) && (
                <p className="mt-2 text-base leading-relaxed text-ink">
                  <Editable path={['gallery', 'desc']} value={desc} multiline placeholder="Mô tả" label="Mô tả">
                    {nb(desc)}
                  </Editable>
                </p>
              )}
            </div>

            {gallery.map((img, i) => (
              <div key={img.id} className={`relative ${SLOTS[i]}`}>
                <PhotoButton img={img} index={i} onOpen={open} sizes={slotSizes(SLOTS[i])} />
                {tools(img)}
              </div>
            ))}

            {/* Góc dưới phải – lối đặt lịch (thay vị trí mã vạch trên bìa mẫu) */}
            <div className="col-span-2 flex flex-col items-center justify-end text-center lg:items-start lg:text-left lg:col-span-4 lg:col-start-9 lg:row-span-5 lg:row-start-23">
              <p className="font-script text-[32px] leading-none text-rose-deep lg:text-[36px]">Đẹp hơn mỗi ngày</p>
              <BookButton className={`${btnPrimary} mt-4`}>
                <Editable path={['gallery', 'ctaLabel']} value={ctaLabel} label="Chữ trên nút" />
              </BookButton>
            </div>
          </div>
        ) : (
          /* Admin chưa để đủ 8 ảnh → lưới đều, không để lỗ trống trong bố cục bìa tạp chí */
          <>
            {(eyebrow || desc) && (
              <div className="mx-auto mb-8 max-w-[620px] text-center">
                {eyebrow && (
                  <p className="text-[13px] font-semibold tracking-[0.12em] text-muted uppercase">
                    <Editable path={['gallery', 'eyebrow']} value={eyebrow} label="Nhãn nhỏ" />
                  </p>
                )}
                {desc && (
                  <p className="mt-2 text-base leading-relaxed text-ink">
                    <Editable path={['gallery', 'desc']} value={desc} multiline label="Mô tả">
                      {nb(desc)}
                    </Editable>
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {gallery.map((img, i) => (
                <div key={img.id} className="relative aspect-[4/3]">
                  <PhotoButton img={img} index={i} onOpen={open} />
                  {tools(img)}
                </div>
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <BookButton className={btnPrimary}>
                <Editable path={['gallery', 'ctaLabel']} value={ctaLabel} label="Chữ trên nút" />
              </BookButton>
            </div>
          </>
        )}
        {ed && hiddenImgs.length > 0 && (
          /* Ảnh đang ẩn – chỉ thấy trong trang quản trị, bấm con mắt để đổi với một ảnh đang hiện */
          <div className="mt-8">
            <p className="mb-3 text-[13px] font-semibold text-muted">Ảnh đang ẩn khỏi trang chủ</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {hiddenImgs.map((img) => (
                <div key={img.id} className="cms-hidden-item relative aspect-[4/3]">
                  <div className="relative h-full w-full overflow-hidden rounded-[6px] bg-blush">
                    <Image src={img.src} alt={img.alt} fill sizes="240px" className="object-cover" style={{ objectPosition: img.position }} />
                  </div>
                  {tools(img)}
                </div>
              ))}
            </div>
          </div>
        )}
        {ed && (
          <div className="mt-8 flex flex-col items-center gap-2 text-center">
            <ShownNote path={['gallery', 'items']} shown={gallery.length} limit={limit} total={all.length} noun="ảnh" className="" />
            {addPhoto}
            <p className="text-[13px] text-muted">Bố cục bìa tạp chí cần đúng 8 ảnh hiện – ít hơn 8 sẽ tự chuyển sang lưới đều.</p>
          </div>
        )}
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

          <button
            ref={closeRef}
            type="button"
            aria-label="Đóng"
            onClick={close}
            className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
          >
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
