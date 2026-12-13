'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import ReflectiveFrame from '@/components/ui/ReflectiveFrame'
import { ChevronIcon } from '@/components/ui/icons'
import { useContent } from '@/components/providers/ContentProvider'
import { AddItem, EditImage, EditTrigger, Editable, ItemTools, ShownNote, useEditFor } from '@/components/cms/edit'
import { showLimit, shownIds } from '@/lib/cms/visibility'
import { Field, PriceInput, SwitchField } from '@/components/admin/fields'
import { priceGroupsKey, priceItemsKey } from '@/lib/cms/lists'
import type { PriceCategory, PriceGroup, PriceItem } from '@/lib/cms/types'
import { formatPrice, nb } from '@/lib/text'

/** Nhãn nhóm dạng viên thuốc (như "NAIL SERVICES" ở ảnh mẫu) – chữ rose-deep trên trắng 5.79:1 */
function Pill({ children }: { children: ReactNode }) {
  return <h3 className="w-fit rounded-full border border-pink bg-white px-5 py-1.5 font-heading text-[17px] font-semibold tracking-[0.04em] text-rose-deep sm:text-lg">{children}</h3>
}

/**
 * Ảnh dịch vụ trong khung vòm (tab chẵn) hoặc tròn (tab lẻ) như ảnh mẫu; viền mảnh đồng tâm cách ảnh 6px.
 * Ảnh minh hoạ (chưa xác nhận chụp tại tiệm) ghi nhãn ngay dưới.
 */
function ServicePhoto({ image: img, round }: { image: PriceCategory['image']; round: boolean }) {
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

/** Khung nổi sửa giá (trang quản trị): số tiền, chữ "từ", đơn vị */
function PriceEditor({ item, onChange }: { item: PriceItem; onChange: (v: PriceItem) => void }) {
  return (
    <div className="space-y-4">
      <Field label="Giá">
        <PriceInput label={`Giá của ${item.name}`} value={item.price} onChange={(price) => onChange({ ...item, price })} />
        {item.price <= 0 && (
          <p role="alert" className="mt-1.5 text-[13px] font-semibold text-danger">
            Giá phải lớn hơn 0đ mới lưu được.
          </p>
        )}
      </Field>
      <SwitchField label="Hiện chữ “từ” trước giá" checked={Boolean(item.from)} onChange={(v) => onChange({ ...item, from: v || undefined })} />
    </div>
  )
}

/**
 * Phần tương tác của Bảng giá (F1): thanh tab danh mục + cơ chế chuyển tab (click / phím ← →).
 * Bấm tab nào → khung bên dưới hiển thị bảng giá của danh mục đó (vd. Nail / Makeup / Triệt lông body là 3 nhóm con).
 * Danh mục là danh sách riêng của Bảng giá – admin thêm / sửa / xoá / kéo đổi thứ tự (khách yêu cầu 03/12),
 * trang chủ hiện đúng số danh mục mặc định (lib/cms/visibility.ts).
 * Bố cục nội dung xen kẽ theo thứ tự tab như các hàng của ảnh mẫu: tab chẵn = giá trái + ảnh vòm phải,
 * tab lẻ = ảnh tròn trái + giá phải. Mobile: ảnh trên, giá dưới.
 */
export default function PriceList() {
  const { pricing, site } = useContent()
  const ed = useEditFor(['pricing'])
  const all = pricing.categories
  const catShown = shownIds('pricing.categories', all)
  const catLimit = showLimit('pricing.categories')
  // Trang chủ: chỉ danh mục đang hiện; trang quản trị: đủ để chọn / sửa
  const tabs = ed ? all : all.filter((c) => catShown.has(c.id))
  const [activeId, setActive] = useState(tabs[0]?.id)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const tabListRef = useRef<HTMLDivElement>(null)
  // Danh mục đang chọn vừa bị xoá / ẩn → về danh mục đầu
  const current = tabs.find((c) => c.id === activeId) ?? tabs[0]
  const activeIndex = tabs.indexOf(current)
  const ci = all.indexOf(current)
  const flip = activeIndex % 2 === 1
  const groups = current.groups
  const catPath = ['pricing', 'categories', ci]
  // Mỗi danh sách (nhóm con, dòng giá) hiện đúng số mục mặc định; mục thêm sau → admin chọn mục nào hiện
  const groupsKey = priceGroupsKey(current.id)
  const groupShown = shownIds(groupsKey, groups)
  const groupLimit = showLimit(groupsKey)
  /** Ảnh mặc định khi danh mục chưa có ảnh (để admin bấm "Đổi ảnh" gắn ảnh) */
  const fallbackImage = { src: all.find((c) => c.image)?.image?.src ?? '/images/site/khong-gian-tiem.jpg', alt: '', position: '50% 50%' }

  // Mép thanh tab còn tab bị khuất (mobile cuộn ngang) → hiện gợi ý cuộn ở mép đó
  const [edges, setEdges] = useState({ left: false, right: false })
  const updateEdges = useCallback(() => {
    const el = tabListRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEdges((cur) => {
      const next = { left: el.scrollLeft > 4, right: el.scrollLeft < max - 4 }
      return cur.left === next.left && cur.right === next.right ? cur : next
    })
  }, [])
  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [updateEdges, tabs.length])

  // Mobile: thanh tab cuộn ngang → luôn đưa tab đang chọn vào giữa tầm nhìn (chỉ cuộn ngang, không kéo trang)
  useEffect(() => {
    const list = tabListRef.current
    const tab = tabRefs.current[activeIndex]
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
  }, [activeIndex])

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    setActive(tabs[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="mt-8 lg:mt-12">
      {/* Thanh tab – giữ nguyên cơ chế. Mobile cuộn ngang: mép nào còn tab khuất thì mờ dần + nút mũi tên để khách biết còn tab */}
      <div className="relative">
      <div ref={tabListRef} onScroll={updateEdges} role="tablist" aria-label="Danh mục bảng giá" className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {tabs.map((c, i) => {
          const selected = c.id === current.id
          return (
            <button
              key={c.id}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              role="tab"
              id={`tab-${c.id}`}
              aria-selected={selected}
              aria-controls={`panel-${c.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(c.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              // Trang quản trị: tab là đích kéo đổi thứ tự; tab đang ẩn khỏi trang chủ làm mờ
              data-sort-list={ed ? 'pricing.categories' : undefined}
              data-sort-index={ed ? all.indexOf(c) : undefined}
              className={`inline-flex min-h-11 shrink-0 snap-start items-center rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap transition-[background-color,border-color,color,scale] duration-200 ease-out active:scale-[0.96] active:duration-100 ${
                selected ? 'border-rose bg-rose text-white' : 'border-pink bg-white text-ink hover:border-rose hover:text-rose-deep'
              } ${catShown.has(c.id) ? '' : 'opacity-50'}`}
            >
              {c.name}
            </button>
          )
        })}
      </div>
        {(['left', 'right'] as const).map((side) =>
          edges[side] ? (
            <div
              key={side}
              className={`pointer-events-none absolute inset-y-0 flex w-16 items-center sm:hidden ${
                side === 'left' ? '-left-4 justify-start bg-gradient-to-r from-blush from-40% to-transparent pl-1' : '-right-4 justify-end bg-gradient-to-l from-blush from-40% to-transparent pr-1'
              }`}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label={side === 'left' ? 'Xem các danh mục phía trước' : 'Xem thêm danh mục'}
                onClick={() => tabListRef.current?.scrollBy({ left: (side === 'left' ? -1 : 1) * tabListRef.current.clientWidth * 0.7, behavior: 'smooth' })}
                className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full text-rose-deep"
              >
                <ChevronIcon className={`h-5 w-5 rounded-full bg-white shadow-soft ${side === 'left' ? 'rotate-180' : ''}`} />
              </button>
            </div>
          ) : null,
        )}
      </div>

      {/* Trang quản trị: sửa tên / kéo / ẩn / xoá danh mục đang chọn, thêm danh mục (tên không gõ trong tab vì tab là nút bấm) */}
      {ed && (
        <div className="mx-auto mt-4 flex max-w-[900px] flex-wrap items-center justify-center gap-2">
          <span className="text-[13px] text-muted">Tên danh mục:</span>
          <span className="rounded-full border border-pink bg-white px-4 py-1.5 text-[15px] font-semibold text-ink">
            <Editable path={[...catPath, 'name']} value={current.name} label="Tên danh mục" placeholder="Tên danh mục" />
          </span>
          <ItemTools inline path={['pricing', 'categories']} listKey="pricing.categories" index={ci} items={all} min={1} noun="danh mục" />
          <AddItem
            path={['pricing', 'categories']}
            items={all}
            max={10}
            label="Thêm danh mục"
            idPrefix="dm"
            template={{ name: 'Danh mục mới', groups: [], hidden: catShown.size >= catLimit } satisfies Omit<PriceCategory, 'id'>}
          />
          {!catShown.has(current.id) && <span className="cms-note">Danh mục này đang ẩn khỏi trang chủ</span>}
          <ShownNote path={['pricing']} shown={catShown.size} limit={catLimit} total={all.length} noun="danh mục" className="" />
        </div>
      )}

      {/* Bảng giá của tab đang chọn */}
      <div role="tabpanel" id={`panel-${current.id}`} aria-labelledby={`tab-${current.id}`} key={current.id} className="lightbox-fade mx-auto mt-8 max-w-[1120px] sm:mt-12">
        <div
          className={`grid grid-cols-1 items-center gap-8 lg:justify-center lg:gap-x-[clamp(56px,6vw,112px)] ${flip ? 'lg:grid-cols-[auto_minmax(0,600px)]' : 'lg:grid-cols-[minmax(0,600px)_auto]'}`}
        >
          {/* Ảnh: mobile luôn ở trên; desktop đổi bên theo tab */}
          <div className={`relative ${flip ? 'lg:order-first' : 'lg:order-last'}`}>
            <ServicePhoto image={current.image} round={flip} />
            {ed && !current.image && <p className="mx-auto w-fit rounded-2xl border border-dashed border-rose px-6 py-10 text-[15px] text-muted">Danh mục chưa có ảnh</p>}
            <EditImage
              path={[...catPath, 'image']}
              value={current.image ?? fallbackImage}
              label={`Ảnh ${current.name}`}
              withPosition
              aspect="2 / 3"
              mode="chip"
              chipClassName="top-2 left-1/2 -translate-x-1/2"
              extra={
                ed &&
                current.image && (
                  <SwitchField
                    label='Gắn nhãn "Ảnh minh hoạ"'
                    checked={Boolean(current.image.illustrative)}
                    onChange={(v) => ed.set([...catPath, 'image', 'illustrative'], v || undefined)}
                    hint="Bật khi ảnh chưa chắc chắn chụp tại tiệm."
                  />
                )
              }
            />
          </div>

          <div className="space-y-8">
            {groups.map((g, gi) => {
              if (!ed && !groupShown.has(g.id)) return null
              const gPath = [...catPath, 'groups', gi]
              const itemsKey = priceItemsKey(current.id, g.id)
              const itemShown = shownIds(itemsKey, g.items)
              const itemLimit = showLimit(itemsKey)
              return (
                <section key={g.id} aria-label={g.title ?? current.name} className={`relative ${groupShown.has(g.id) ? '' : 'cms-hidden-item'}`}>
                  <Pill>
                    <Editable path={[...gPath, 'title']} value={g.title ?? ''} placeholder={current.name} label="Tên nhóm con">
                      {nb(g.title ?? current.name)}
                    </Editable>
                  </Pill>
                  <ItemTools path={[...catPath, 'groups']} listKey={groupsKey} index={gi} items={groups} noun="nhóm giá" className="top-0 right-0" />
                  <ul className="mt-3">
                    {g.items.map((item, ii) =>
                      !ed && !itemShown.has(item.id) ? null : (
                        <li
                          key={item.id}
                          className={`relative grid items-baseline gap-4 py-2 ${ed ? 'grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3' : 'grid-cols-[minmax(0,1fr)_auto]'} ${itemShown.has(item.id) ? '' : 'cms-hidden-item'}`}
                        >
                          {/* Trang quản trị: kéo / ẩn / xoá luôn hiện ở đầu dòng (rê chuột mới hiện thì khó bấm – khách yêu cầu 03/12) */}
                          <ItemTools inline path={[...gPath, 'items']} listKey={itemsKey} index={ii} items={g.items} noun="dòng giá" />
                          <span className="flex min-w-0 items-baseline gap-2.5 text-ink">
                            <span aria-hidden className="h-1.5 w-1.5 shrink-0 translate-y-[-3px] rounded-full bg-rose-deep" />
                            <span>
                              <Editable path={[...gPath, 'items', ii, 'name']} value={item.name} label="Tên dịch vụ">
                                {nb(item.name)}
                              </Editable>
                            </span>
                          </span>
                          <EditTrigger path={['pricing']} title={`Giá: ${item.name}`} content={ed && <PriceEditor item={item} onChange={(v) => ed.set([...gPath, 'items', ii], v)} />}>
                            <span className={`flex items-baseline gap-2 whitespace-nowrap ${ed ? 'cms-editable' : ''} ${ed && item.price <= 0 ? 'cms-invalid' : ''}`}>
                              {item.from && <span className="text-sm text-muted">từ</span>}
                              <span className="text-[17px] font-semibold text-rose-deep tabular-nums sm:text-lg">
                                {ed && item.price <= 0 ? 'Nhập giá' : formatPrice(item.price)}
                                {item.unit && <span className="font-sans text-sm font-normal text-muted">{item.unit}</span>}
                              </span>
                            </span>
                          </EditTrigger>
                        </li>
                      ),
                    )}
                  </ul>
                  <ShownNote path={['pricing']} shown={itemShown.size} limit={itemLimit} total={g.items.length} noun="dòng giá" className="mt-2" />
                  <AddItem
                    path={[...gPath, 'items']}
                    items={g.items}
                    max={30}
                    label="Thêm dòng giá"
                    className="mt-2"
                    idPrefix={`${g.id}-i`}
                    template={{ name: 'Dịch vụ mới', price: 0, hidden: itemShown.size >= itemLimit } satisfies Omit<PriceItem, 'id'>}
                  />
                </section>
              )
            })}
            {ed && groups.length === 0 && <p className="text-[15px] text-muted">Danh mục chưa có nhóm giá – bấm “Thêm nhóm con” để bắt đầu.</p>}
            <ShownNote path={['pricing']} shown={groupShown.size} limit={groupLimit} total={groups.length} noun="nhóm con" className="" />
            <AddItem
              path={[...catPath, 'groups']}
              items={groups}
              max={6}
              label="Thêm nhóm con"
              idPrefix={`${current.id}-g`}
              template={{ title: 'Nhóm mới', items: [], hidden: groupShown.size >= groupLimit } satisfies Omit<PriceGroup, 'id'>}
            />
          </div>
        </div>
      </div>

      {/* Giá mẫu (REQUIREMENTS mục 10 – 1): admin tắt cờ "Giá mẫu" trong CMS khi có bảng giá thật */}
      {ed && (
        <div className="mx-auto mt-10 w-fit rounded-2xl border border-pink bg-white px-4 py-3">
          <SwitchField label="Hiện dòng giá tham khảo dưới bảng giá" checked={pricing.demo} onChange={(v) => ed.set(['pricing', 'demo'], v)} hint="Tắt khi đã có bảng giá thật của tiệm." />
        </div>
      )}
      {pricing.demo && (
        <p className="mt-10 text-center text-[15px] text-muted">
          {nb('Giá tham khảo – liên hệ để báo giá chính xác.')}{' '}
          <a href={site.links.tel} className="font-semibold whitespace-nowrap text-rose-deep underline-offset-4 hover:underline">
            Gọi {site.phoneDisplay}
          </a>
        </p>
      )}
    </div>
  )
}
