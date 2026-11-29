'use client'

import Image from 'next/image'
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import BookButton from '@/components/ui/BookButton'
import { ArrowRightIcon, SliderHandleIcon } from '@/components/ui/icons'
import type { BeforeAfterCase } from '@/data/gallery'
import type { ServiceId } from '@/data/services'
import { nb } from '@/lib/text'
import { btnPrimary } from '@/lib/ui'

interface Props {
  cases: BeforeAfterCase[]
  tabs: { value: ServiceId; label: string }[]
}

const focus = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-rose-deep'

export default function BeforeAfterSlider({ cases, tabs }: Props) {
  const [tab, setTab] = useState(tabs[0]?.value)
  const [activeId, setActiveId] = useState(cases.find((c) => c.serviceId === tabs[0]?.value)?.id)
  const [position, setPosition] = useState(50)
  const frameRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const dragging = useRef(false)
  const uid = useId()

  const visible = cases.filter((c) => c.serviceId === tab)
  const active = visible.find((c) => c.id === activeId) ?? visible[0]

  const updateFromPointer = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect) return
    setPosition(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)))
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    updateFromPointer(event.clientX)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) updateFromPointer(event.clientX)
  }
  const stopDragging = () => {
    dragging.current = false
  }

  const chooseTab = (index: number) => {
    const i = (index + tabs.length) % tabs.length
    setTab(tabs[i].value)
    setActiveId(cases.find((c) => c.serviceId === tabs[i].value)?.id)
    setPosition(50)
    tabRefs.current[i]?.focus()
  }

  // Phím mũi tên / Home / End di chuyển giữa các tab (mẫu ARIA tabs)
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const map: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: tabs.length - 1,
    }
    if (event.key in map) {
      event.preventDefault()
      chooseTab(map[event.key])
    }
  }

  if (!active) return null
  const activeTabIndex = tabs.findIndex((t) => t.value === tab)

  return (
    <div>
      {/* Tab dịch vụ – căn giữa (khách yêu cầu 29/11), cuộn ngang trên mobile khi tên nhóm dài */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Chọn dịch vụ"
          className="inline-flex max-w-full gap-1 overflow-x-auto rounded-[20px] border border-pink/70 bg-white p-1.5"
        >
          {tabs.map((t, index) => {
            const selected = t.value === tab
            return (
              <button
                key={t.value}
                ref={(el) => {
                  tabRefs.current[index] = el
                }}
                id={`${uid}-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${uid}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => chooseTab(index)}
                onKeyDown={(event) => onTabKey(event, index)}
                className={`min-h-11 cursor-pointer rounded-2xl px-5 text-[15px] font-semibold whitespace-nowrap transition-[background-color,color,scale] duration-200 active:scale-[0.97] active:duration-100 sm:px-6 ${focus} ${
                  selected ? 'bg-rose text-white' : 'text-ink hover:bg-blush hover:text-rose-deep'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${activeTabIndex}`}
        className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-[auto_minmax(0,640px)] lg:justify-center lg:items-start lg:gap-10"
      >
        {/*
          Khung so sánh 4:5 (ảnh đã cắt sẵn đúng 4:5 nên 2 lớp luôn khớp).
          Desktop: rộng theo chiều cao màn hình để cả khung nằm gọn trong 1 màn.
        */}
        <div
          ref={frameRef}
          className="group/frame relative mx-auto aspect-[4/5] w-full max-w-[520px] cursor-ew-resize touch-pan-y overflow-hidden rounded-[20px] bg-ink shadow-soft select-none lg:mx-0 lg:w-[min(44vw,calc((100svh-200px)*0.8),640px)] lg:max-w-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
        >
          <Image
            key={`${active.id}-sau`}
            src={active.after.src}
            alt={active.after.alt}
            fill
            sizes="(min-width: 1024px) 640px, (min-width: 640px) 520px, 100vw"
            className="lightbox-fade pointer-events-none object-cover"
            draggable={false}
          />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
            <Image
              key={`${active.id}-truoc`}
              src={active.before.src}
              alt={active.before.alt}
              fill
              sizes="(min-width: 1024px) 640px, (min-width: 640px) 520px, 100vw"
              className="lightbox-fade pointer-events-none object-cover"
              draggable={false}
            />
          </div>

          <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-ink">Trước</span>
          <span className="absolute top-3 right-3 rounded-full bg-rose px-3 py-1 text-[13px] font-semibold text-white">Sau</span>

          {/* Đường chia + tay kéo (điều khiển thật: kéo chuột/chạm, hoặc phím mũi tên qua ô range ẩn) */}
          <div className="pointer-events-none absolute inset-y-0" style={{ left: `${position}%` }} aria-hidden="true">
            <div className="absolute inset-y-0 -ml-px w-0.5 bg-white" />
            <div className="absolute top-1/2 -ml-6 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-rose text-white ring-4 ring-white group-has-[input:focus-visible]/frame:outline-3 group-has-[input:focus-visible]/frame:outline-offset-4 group-has-[input:focus-visible]/frame:outline-rose-deep">
              <SliderHandleIcon className="size-6" />
            </div>
          </div>

          <label htmlFor={`${uid}-range`} className="sr-only">
            Kéo để so sánh ảnh trước và sau
          </label>
          <input
            id={`${uid}-range`}
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(position)}
            onChange={(event) => setPosition(Number(event.target.value))}
            className="sr-only"
          />
        </div>

        <div className="min-w-0">
          {/* Chú thích ca đang xem */}
          <dl className="grid gap-4 rounded-[20px] border border-pink/60 bg-white p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <dt className="text-sm text-muted">Tình trạng ban đầu</dt>
              <dd className="mt-1 text-[17px] font-semibold text-ink">{nb(active.condition)}</dd>
            </div>
            <div className="sm:border-l sm:border-pink/60 sm:pl-6">
              <dt className="text-sm text-muted">Dịch vụ thực hiện</dt>
              <dd className="mt-1 text-[17px] font-semibold text-rose-deep">{nb(active.solution)}</dd>
            </div>
          </dl>

          {/* Các ca cùng nhóm */}
          <ul className="mt-4 space-y-3">
            {visible.map((c) => {
              const selected = c.id === active.id
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setActiveId(c.id)
                      setPosition(50)
                    }}
                    className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl border-2 bg-blush p-2.5 text-left transition-[border-color,scale] duration-200 active:scale-[0.98] active:duration-100 ${focus} ${
                      selected ? 'border-rose' : 'border-transparent hover:border-pink'
                    }`}
                  >
                    <span className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-xl bg-blush-strong">
                      <Image src={c.after.src} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-base font-semibold text-ink">{nb(c.condition)}</span>
                      <span className="block text-sm text-rose-deep">{c.solution}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
