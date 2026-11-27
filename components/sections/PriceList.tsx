'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import BookButton from '@/components/ui/BookButton'
import ReflectiveFrame from '@/components/ui/ReflectiveFrame'
import { prices, pricesAreDemo } from '@/data/prices'
import { services, type Service, type ServiceId } from '@/data/services'
import { site } from '@/data/site'
import { formatPrice, nb } from '@/lib/text'
import { btnPrimary } from '@/lib/ui'

/** Nhãn nhóm dạng viên thuốc (như "NAIL SERVICES" ở ảnh mẫu) – chữ rose-deep trên trắng 5.79:1 */
function Pill({ children }: { children: string }) {
  return (
    <h3 className="w-fit rounded-full border border-pink bg-white px-5 py-1.5 font-heading text-[17px] font-semibold tracking-[0.04em] text-rose-deep sm:text-lg">
      {nb(children)}
    </h3>
  )
}

/**
 * Ảnh dịch vụ trong khung vòm (tab chẵn) hoặc tròn (tab lẻ) như ảnh mẫu; viền mảnh đồng tâm cách ảnh 6px.
 * Ảnh minh hoạ (chưa xác nhận chụp tại tiệm) ghi nhãn ngay dưới.
 */
function ServicePhoto({ service, round }: { service: Service; round: boolean }) {
  const img = service.image
  if (!img) return null
  return (
    <figure className="mx-auto w-fit">
      {/* Hiệu ứng phản chiếu (ReflectiveCard – React Bits, khách yêu cầu): nghiêng theo chuột + vệt lóa */}
      <ReflectiveFrame
        frameClassName="rounded-full border border-rose/40 p-1.5"
        innerClassName={`overflow-hidden rounded-full bg-white ${
          round
            ? 'h-[240px] w-[240px] sm:h-[280px] sm:w-[280px] lg:h-[340px] lg:w-[340px] xl:h-[380px] xl:w-[380px]'
            : 'h-[300px] w-[200px] sm:h-[360px] sm:w-[240px] lg:h-[440px] lg:w-[290px] xl:h-[480px] xl:w-[320px]'
        }`}
      >
        <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1280px) 380px, (min-width: 1024px) 340px, 280px" className="object-cover" style={{ objectPosition: img.position }} />
      </ReflectiveFrame>
      {img.illustrative && <figcaption className="mt-2 text-center text-[13px] text-muted">Ảnh minh hoạ</figcaption>}
    </figure>
  )
}

/**
 * Phần tương tác của Bảng giá (F1): giữ nguyên thanh tab 5 nhóm + cơ chế chuyển tab (click / phím ← →).
 * Bấm tab nào → khung bên dưới hiển thị bảng giá của nhóm đó (nhóm 4 tách 3 nhãn Nail / Makeup / Triệt lông body).
 * Bố cục nội dung xen kẽ theo thứ tự tab như các hàng của ảnh mẫu: tab chẵn = giá trái + ảnh vòm phải,
 * tab lẻ = ảnh tròn trái + giá phải. Mobile: ảnh trên, giá dưới.
 */
export default function PriceList() {
  const [active, setActive] = useState<ServiceId>(services[0].id)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const tabListRef = useRef<HTMLDivElement>(null)
  const activeIndex = services.findIndex((s) => s.id === active)
  const current = services[activeIndex]
  const flip = activeIndex % 2 === 1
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
    <div className="mt-8 lg:mt-12">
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
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} key={active} className="lightbox-fade mx-auto mt-8 max-w-[1120px] sm:mt-12">
        <div
          className={`grid grid-cols-1 items-center gap-8 lg:justify-center lg:gap-x-[clamp(56px,6vw,112px)] ${
            flip ? 'lg:grid-cols-[auto_minmax(0,600px)]' : 'lg:grid-cols-[minmax(0,600px)_auto]'
          }`}
        >
          {/* Ảnh: mobile luôn ở trên; desktop đổi bên theo tab */}
          <div className={flip ? 'lg:order-first' : 'lg:order-last'}>
            <ServicePhoto service={current} round={flip} />
          </div>

          <div className="space-y-8">
            {groups.map((g, gi) => (
              <section key={g.title ?? gi} aria-label={g.title ?? current.name}>
                <Pill>{g.title ?? current.name}</Pill>
                <ul className="mt-3">
                  {g.items.map((item) => (
                    <li key={item.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-2">
                      <span className="flex min-w-0 items-baseline gap-2.5 text-ink">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 translate-y-[-3px] rounded-full bg-rose-deep" />
                        <span>{nb(item.name)}</span>
                      </span>
                      <span className="flex items-baseline gap-2 whitespace-nowrap">
                        {item.from && <span className="text-sm text-muted">từ</span>}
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
        </div>

        <div className="mt-10 flex flex-col items-start gap-4 border-t border-pink/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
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
