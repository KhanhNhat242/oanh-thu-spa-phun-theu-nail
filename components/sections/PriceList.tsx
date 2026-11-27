'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import BookButton from '@/components/ui/BookButton'
import { prices, pricesAreDemo } from '@/data/prices'
import { services, type ServiceId } from '@/data/services'
import { site } from '@/data/site'
import { formatPrice, nb } from '@/lib/text'
import { btnPrimary } from '@/lib/ui'

/** Dải tiêu đề nhóm kiểu "ribbon" (đậm ở giữa, mờ dần hai đầu) như poster bảng giá */
function Ribbon({ children }: { children: string }) {
  return (
    // Vùng đậm phủ trọn chữ; chỉ phần đệm 56px hai đầu mờ dần → chữ trắng luôn trên nền rose-deep (5.79:1)
    <h3 className="mx-auto w-fit bg-[linear-gradient(90deg,transparent,var(--color-rose-deep)_56px,var(--color-rose-deep)_calc(100%-56px),transparent)] px-16 py-2">
      <span className="font-heading text-[17px] font-semibold tracking-[0.06em] whitespace-nowrap text-white sm:text-xl">{children}</span>
    </h3>
  )
}

/**
 * Phần tương tác của Bảng giá (F1): giữ nguyên thanh tab 5 nhóm + cơ chế chuyển tab (click / phím ← →).
 * Bấm tab nào → khung bên dưới hiển thị bảng giá của nhóm đó (nhóm 4 tách 3 dải Nail / Makeup / Triệt lông body).
 */
export default function PriceList() {
  const [active, setActive] = useState<ServiceId>(services[0].id)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const tabListRef = useRef<HTMLDivElement>(null)
  const current = services.find((s) => s.id === active)!
  const groups = prices[active]

  // Mobile: thanh tab cuộn ngang → luôn đưa tab đang chọn vào giữa tầm nhìn (chỉ cuộn ngang, không kéo trang)
  useEffect(() => {
    const list = tabListRef.current
    const tab = tabRefs.current[services.findIndex((s) => s.id === active)]
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
  }, [active])

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + services.length) % services.length
    setActive(services[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="bg-blush px-4 pt-6 pb-8 sm:px-8 sm:pt-8 sm:pb-10 lg:px-12">
      {/* Thanh tab – giữ nguyên cơ chế */}
      <div
        ref={tabListRef}
        role="tablist"
        aria-label="Nhóm dịch vụ"
        className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
      >
        {services.map((s, i) => {
          const selected = s.id === active
          return (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={selected}
              aria-controls={`panel-${s.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(s.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`inline-flex min-h-11 shrink-0 snap-start items-center rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap transition-[background-color,border-color,color,scale] duration-200 ease-out active:scale-[0.96] active:duration-100 ${
                selected ? 'border-rose bg-rose text-white' : 'border-pink bg-white text-ink hover:border-rose hover:text-rose-deep'
              }`}
            >
              {s.name}
            </button>
          )
        })}
      </div>

      {/* Bảng giá của tab đang chọn */}
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} key={active} className="lightbox-fade mx-auto mt-8 max-w-[760px] sm:mt-10">
        <div className="space-y-9">
          {groups.map((g, gi) => (
            <section key={g.title ?? gi} aria-label={g.title ?? current.name}>
              <Ribbon>{g.title ?? current.name}</Ribbon>
              <ul className="mt-3">
                {g.items.map((item) => (
                  <li key={item.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-ink/15 py-3.5">
                    <span className="min-w-0">
                      <span className="block font-semibold text-ink">{nb(item.name)}</span>
                    </span>
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      {item.from && <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-semibold text-white">Từ</span>}
                      <span className="text-[17px] font-semibold text-rose-deep tabular-nums sm:text-lg">
                        {formatPrice(item.price)}
                        {item.unit && <span className="font-sans text-sm font-normal text-muted">{item.unit}</span>}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[460px] text-[15px] leading-relaxed text-muted">
            {pricesAreDemo && <strong className="font-semibold text-rose-deep">[DEMO] Giá mẫu. </strong>}
            Liên hệ trực tiếp hoặc nhắn Zalo <span className="whitespace-nowrap">{site.phoneDisplay}</span> để được báo giá chính xác theo tình trạng thực&nbsp;tế.
          </p>
          <BookButton serviceId={active} className={`${btnPrimary} shrink-0`}>
            Đặt lịch nhóm này
          </BookButton>
        </div>
      </div>
    </div>
  )
}
