'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import BookButton from '@/components/ui/BookButton'
import { MapPinIcon, PhoneIcon } from '@/components/ui/icons'
import Logo from '@/components/ui/Logo'
import { useContent } from '@/components/providers/ContentProvider'
import { Editable, useEditFor } from '@/components/cms/edit'
import { ServiceSelect } from '@/components/admin/fields'
import type { Promotion } from '@/lib/cms/types'
import { nb } from '@/lib/text'
import { btnPrimary } from '@/lib/ui'

/**
 * Hoạ tiết hình học (theo ảnh mẫu voucher): lưới 3×4 ô, mỗi ô 1 hình tròn / bán nguyệt / góc phần tư tông hồng.
 * Mảng cố định → render giống nhau trên server & client.
 */
const SHAPES = [
  'rounded-tl-full bg-pink', 'rounded-full bg-rose', 'rounded-br-full bg-blush-strong',
  'rounded-t-full bg-pink/70', 'rounded-b-full bg-blush-strong', 'rounded-tr-full bg-pink/60',
  'rounded-full bg-pink', 'rounded-bl-full bg-rose', 'rounded-r-full bg-rose',
  'rounded-bl-full bg-blush-strong', 'rounded-tl-full bg-rose', 'rounded-full bg-pink/70',
]

function Pattern({ seed }: { seed: number }) {
  return (
    <span aria-hidden className="grid h-full grid-cols-3 grid-rows-4 gap-1.5 bg-rose-deep p-1.5">
      {SHAPES.map((_, i) => (
        <span key={i} className={SHAPES[(i + seed * 5) % SHAPES.length]} />
      ))}
    </span>
  )
}

const HOVER_INTENT_MS = 150 // giữ chuột ≥150ms mới mở (tránh bật phiếu khi chỉ lướt qua)
const OPEN_MS = 550 // bay ra giữa: chậm vừa đủ để thấy chuyển động
const CLOSE_MS = 320 // bay về: nhanh hơn (exit nhanh hơn enter) → không có cảm giác trễ
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const CLOSED_BACK = 'translate(16px, -16px) rotate(3deg) scale(1)'

/**
 * Một ưu đãi = cặp phiếu kiểu danh thiếp:
 * - Phiếu TRƯỚC: mặt danh thiếp – logo, giá trị ưu đãi, hàng liên hệ ở đáy, dải hoạ tiết bên phải.
 * - Phiếu SAU: tấm liền chứa chi tiết + nút "Nhận ưu đãi", nghiêng nhẹ & nhô ra góc trên phải.
 * Mở (hover có chủ đích / focus bàn phím / chạm) → phiếu sau bay ra GIỮA MÀN HÌNH (ngang + dọc), phóng to, nền tối mờ.
 * Đóng NGAY (không hẹn giờ) khi chuột ra ngoài cả vùng phiếu gốc lẫn phiếu đang ở giữa; hoặc bấm nền, Esc, cuộn trang.
 * Khi chưa mở: cả cặp phiếu "nổi bồng bềnh" (.float-water) – animate thuộc tính `translate`/`rotate` RIÊNG,
 * không đụng `transform` dùng để bay ra giữa, và không đặt trên thẻ cha (sẽ phá `position: fixed` của nền tối).
 */
export default function VoucherCard({ promo, index }: { promo: Promotion; index: number }) {
  const { site } = useContent()
  const ed = useEditFor(['promotions'])
  const base = ['promotions', 'items', index]
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState<string>(CLOSED_BACK)
  const boxRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLElement>(null)
  const openTimer = useRef<number | undefined>(undefined)

  const clearTimers = () => window.clearTimeout(openTimer.current)

  /** Tính phép dịch để tâm phiếu trùng tâm khung nhìn + mức phóng vừa màn hình */
  const doOpen = useCallback(() => {
    const box = boxRef.current
    if (!box) return
    const r = box.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const dx = vw / 2 - (r.left + r.width / 2)
    const dy = vh / 2 - (r.top + r.height / 2)
    const scale = Math.max(1, Math.min(1.25, (vw - 32) / r.width, (vh - 120) / r.height))
    setTarget(`translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(0deg) scale(${scale.toFixed(3)})`)
    setOpen(true)
  }, [])

  const doClose = useCallback(() => {
    clearTimers()
    setOpen(false)
    setTarget(CLOSED_BACK)
  }, [])

  /** Chuột còn trong vùng phiếu gốc hoặc phiếu đang ở giữa → giữ mở; ra ngoài cả hai → đóng ngay */
  const closeIfOutside = (x: number, y: number) => {
    const inside = (el: Element | null) => {
      if (!el) return false
      const r = el.getBoundingClientRect()
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
    }
    if (!inside(boxRef.current) && !inside(backRef.current)) doClose()
  }

  // Esc / cuộn trang → đóng (vị trí đã thay đổi)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && doClose()
    const onScroll = () => doClose()
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [open, doClose])

  useEffect(() => () => clearTimers(), [])

  const reduce = 'motion-reduce:!transition-none'
  // Nhịp nổi: lệch pha giữa các cặp (phiếu sau còn trễ thêm, xem backStyle)
  const float = { '--float-delay': `${-index * 2.6}s`, '--float-dur': `${6 + index * 0.8}s` } as CSSProperties
  const ms = open ? OPEN_MS : CLOSE_MS
  // Khi đóng: hạ z-index ngay khi bay về xong (CLOSE_MS) để phiếu không chui xuống dưới giữa chừng
  const backStyle = {
    ...float,
    // Phiếu sau trễ nhịp ~1/5 chu kỳ so với phiếu trước → 2 tấm dập dềnh như 2 vật nổi riêng
    '--float-delay': `${-index * 2.6 - 1.3}s`,
    transform: target,
    transition: `transform ${ms}ms ${EASE}, box-shadow ${ms}ms ${EASE}, z-index 0ms linear ${open ? 0 : CLOSE_MS}ms`,
  } as CSSProperties

  const highlight = <Editable path={[...base, 'highlight']} value={promo.highlight} label="Giá trị nổi bật" />
  const frontInner = (
    <>
      <span className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6 lg:p-7">
        {/* Logo mini màu trắng – như góc trên danh thiếp */}
        <span className="-mb-2 origin-top-left scale-[0.8] self-start brightness-0 invert">
          <Logo />
        </span>

        <span className="block">
          <span className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-script text-[30px] leading-none sm:text-[36px]">Ưu đãi</span>
            <span className="font-heading text-[34px] leading-none font-medium tracking-[0.04em] uppercase sm:text-[42px]">{highlight}</span>
          </span>
          <span className="mt-2 block text-[13px] font-semibold tracking-[0.14em] text-white/90 uppercase sm:text-sm">
            <Editable path={[...base, 'title']} value={promo.title} label="Tên ưu đãi">
              {nb(promo.title)}
            </Editable>
          </span>
        </span>

        {/* Hàng liên hệ ở đáy – đặc trưng danh thiếp */}
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/40 pt-3 text-[13px] text-white/90">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <PhoneIcon className="h-3.5 w-3.5" /> {site.phoneDisplay}
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <MapPinIcon className="h-3.5 w-3.5" /> Vũng Tàu
          </span>
        </span>
      </span>
      <span className="w-[30%] shrink-0 sm:w-[34%]">
        <Pattern seed={index} />
      </span>
    </>
  )
  const backInner = (
    <>
      <div>
        <p className="text-[13px] font-semibold tracking-[0.16em] text-muted uppercase">Ưu đãi tại {site.brand}</p>
        <h3 className="mt-1.5 font-heading text-[21px] leading-tight font-semibold text-ink sm:text-2xl">
          {ed ? promo.highlight : highlight} — {nb(promo.title)}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          <Editable path={[...base, 'desc']} value={promo.desc} multiline label="Nội dung ưu đãi">
            {nb(promo.desc)}
          </Editable>
        </p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <BookButton serviceId={promo.serviceId} note={`Ưu đãi: ${promo.title}`} className={`${btnPrimary} min-h-11 px-5 text-[15px]`}>
          Nhận ưu đãi
        </BookButton>
        <span className="text-sm text-muted">
          <Editable path={[...base, 'note']} value={promo.note} placeholder="Ghi chú (vd. cách nhận ưu đãi)" label="Ghi chú">
            {nb(promo.note)}
          </Editable>
        </span>
      </div>
    </>
  )

  // Trang quản trị: 2 mặt phiếu nằm yên cạnh nhau để gõ chữ (không bay ra giữa, không nổi bồng bềnh)
  if (ed) {
    return (
      <div className="grid gap-4 pt-5">
        <div className="relative flex aspect-[1.3] overflow-hidden rounded-[6px] bg-rose-deep text-white shadow-lift sm:aspect-[1.6] lg:aspect-[1.7]">{frontInner}</div>
        <article className="flex flex-col justify-between rounded-[6px] border border-pink bg-white p-5 shadow-soft sm:p-6">
          {backInner}
          <div className="mt-4 border-t border-pink/60 pt-4">
            <ServiceSelect label="Nút “Nhận ưu đãi” chọn sẵn dịch vụ" value={promo.serviceId} onChange={(v) => ed.set([...base, 'serviceId'], v)} />
          </div>
        </article>
      </div>
    )
  }

  return (
    <div data-open={open} className="pt-5 pr-5">
      {/* Nền tối khi phiếu đang ở giữa màn hình */}
      <div
        aria-hidden
        onClick={doClose}
        onPointerMove={(e) => e.pointerType === 'mouse' && open && closeIfOutside(e.clientX, e.clientY)}
        className={`fixed inset-0 z-[55] bg-ink/45 transition-opacity ${open ? 'duration-500' : 'duration-300'} ${reduce} ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      <div ref={boxRef} className="relative aspect-[1.3] sm:aspect-[1.6] lg:aspect-[1.7]">
        {/* PHIẾU TRƯỚC – mặt danh thiếp */}
        <button
          type="button"
          onClick={() => (open ? doClose() : doOpen())}
          onPointerEnter={(e) => {
            if (e.pointerType !== 'mouse') return
            if (!open) openTimer.current = window.setTimeout(doOpen, HOVER_INTENT_MS)
          }}
          onPointerLeave={(e) => {
            // Khi đã mở, nền tối phủ lên phiếu trước → pointerleave giả; việc đóng do nền tối / phiếu giữa quyết định
            if (e.pointerType === 'mouse') window.clearTimeout(openTimer.current)
          }}
          onFocus={(e) => e.currentTarget.matches(':focus-visible') && !open && doOpen()}
          aria-expanded={open}
          aria-label={`Ưu đãi ${promo.highlight} ${promo.title} – xem chi tiết`}
          style={float}
          className={`float-water absolute inset-0 z-10 flex overflow-hidden rounded-[6px] bg-rose-deep text-left text-white shadow-lift transition-[scale,opacity] ${open ? 'duration-500' : 'duration-300'} ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-offset-4 ${reduce} ${
            open ? 'scale-[0.97] opacity-60' : 'scale-100 opacity-100'
          }`}
        >
          {frontInner}
        </button>

        {/* PHIẾU SAU – tấm liền chứa chi tiết */}
        <article
          aria-label={`Chi tiết ưu đãi: ${promo.title}`}
          ref={backRef}
          style={backStyle}
          onPointerLeave={(e) => e.pointerType === 'mouse' && open && closeIfOutside(e.clientX, e.clientY)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) doClose()
          }}
          className={`float-water absolute inset-0 flex flex-col justify-between rounded-[6px] border border-pink bg-white p-5 sm:p-6 lg:p-7 ${reduce} ${
            open ? 'z-[60] shadow-[0_24px_60px_rgba(58,42,48,0.28)]' : 'z-0 shadow-soft'
          }`}
        >
          {backInner}
        </article>
      </div>
      <p className="mt-3 text-[13px] text-muted lg:hidden">Chạm vào phiếu để xem chi tiết</p>
    </div>
  )
}
