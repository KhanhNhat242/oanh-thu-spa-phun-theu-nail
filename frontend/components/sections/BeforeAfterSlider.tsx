'use client'

import Image from 'next/image'
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ImageIcon, SliderHandleIcon } from '@/components/ui/icons'
import { AddItem, EditImage, EditPopover, Editable, ItemTools, ShownNote, useEditFor, type EditApi } from '@/components/cms/edit'
import { showLimit, shownIds } from '@/lib/cms/visibility'
import { Select } from 'antd'
import { Field, ImageField } from '@/components/admin/fields'
import { trashBlocker } from '@/lib/cms/lists'
import type { BeforeAfterCase, BeforeAfterCategory, Content } from '@/lib/cms/types'
import { nb } from '@/lib/text'

interface Props {
  categories: BeforeAfterCategory[]
  cases: BeforeAfterCase[]
}

/** Cặp ảnh mặc định cho ca / danh mục mới (admin đổi ảnh ngay sau khi thêm) */
const SAMPLE = { before: '/images/site/truoc-sau/phun-may-1-truoc.jpg', after: '/images/site/truoc-sau/phun-may-1-sau.jpg' }

const focus = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-rose-deep'

/**
 * Dòng ca trong trang quản trị (khách yêu cầu 03/12): sửa trực tiếp chữ + ảnh của từng ca ngay trong danh sách.
 * Không dùng <button> như trang chủ vì ô gõ chữ không đặt được trong nút. Bấm vào dòng / bắt đầu gõ → ca đó lên khung so sánh.
 * Ảnh nhỏ → khung nổi đổi cả ảnh trước lẫn ảnh sau. Thanh công cụ (kéo / ẩn / xoá) luôn hiện ở cuối dòng.
 */
function CaseRowEditor({ ed, c, ci, cases, selected, onSelect }: { ed: EditApi; c: BeforeAfterCase; ci: number; cases: BeforeAfterCase[]; selected: boolean; onSelect: () => void }) {
  const base = ['beforeAfter', 'cases', ci]
  return (
    <div
      onClickCapture={onSelect}
      onFocusCapture={onSelect}
      className={`flex w-full items-center gap-4 rounded-2xl border-2 bg-blush p-2.5 text-left transition-[border-color] duration-200 ${selected ? 'border-rose' : 'border-transparent hover:border-pink'}`}
    >
      <EditPopover
        title="Sửa ảnh ca trước – sau"
        width={640}
        content={
          <div className="grid gap-5 sm:grid-cols-2">
            <ImageField label="Ảnh trước" value={c.before} aspect="4 / 5" onChange={(v) => ed.set([...base, 'before'], v)} />
            <ImageField label="Ảnh sau" value={c.after} aspect="4 / 5" onChange={(v) => ed.set([...base, 'after'], v)} />
          </div>
        }
      >
        <button
          type="button"
          aria-label={`Đổi ảnh trước / sau của ca: ${c.condition}`}
          className="group/thumb relative aspect-[4/5] w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-blush-strong"
        >
          <Image src={c.after.src} alt="" fill sizes="56px" className="object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-ink/35 text-white transition-colors duration-150 group-hover/thumb:bg-ink/55">
            <ImageIcon className="h-5 w-5" />
          </span>
        </button>
      </EditPopover>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-ink">
          <Editable path={[...base, 'condition']} value={c.condition} label="Tình trạng ban đầu" placeholder="Tình trạng ban đầu" />
        </span>
        <span className="mt-0.5 block text-sm text-rose-deep">
          <Editable path={[...base, 'solution']} value={c.solution} label="Dịch vụ thực hiện" placeholder="Dịch vụ thực hiện" />
        </span>
      </span>
      <ItemTools inline path={['beforeAfter', 'cases']} listKey="beforeAfter.cases" index={ci} items={cases} noun="ca" />
    </div>
  )
}

export default function BeforeAfterSlider({ categories, cases }: Props) {
  // Mỗi tab hiện đúng số ca mặc định của danh mục đó; ca / danh mục thêm sau → admin chọn mục nào hiện (trang quản trị thấy đủ)
  const shown = shownIds('beforeAfter.cases', cases)
  const catShown = shownIds('beforeAfter.categories', categories)
  const catLimit = showLimit('beforeAfter.categories')
  const ed = useEditFor(['beforeAfter'])
  const inTab = (catId: string | undefined) => cases.filter((c) => c.categoryId === catId && (ed || shown.has(c.id)))
  // Trang chủ: danh mục đang hiện VÀ có ca; trang quản trị: mọi danh mục (kể cả chưa có ca, để thêm ca vào)
  const tabs = ed ? categories : categories.filter((c) => catShown.has(c.id) && inTab(c.id).length > 0)
  const [tabRaw, setTab] = useState(tabs[0]?.id)
  // Danh mục đang chọn vừa bị xoá / ẩn → về danh mục đầu
  const tab = tabs.some((t) => t.id === tabRaw) ? tabRaw : tabs[0]?.id
  const [activeId, setActiveId] = useState(inTab(tabs[0]?.id)[0]?.id)
  const [position, setPosition] = useState(50)
  const frameRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const dragging = useRef(false)
  const uid = useId()

  const visible = inTab(tab)
  const limit = showLimit('beforeAfter.cases', tab)
  const shownInTab = visible.filter((c) => shown.has(c.id)).length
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
    setTab(tabs[i].id)
    setActiveId(inTab(tabs[i].id)[0]?.id)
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

  // Admin đã xoá hết ca → nói 1 lần bằng chữ, không bày khung trống (CLAUDE.md 4.1b)
  if (!tabs.length) return <p className="text-center text-base text-muted">Tiệm đang cập nhật ảnh trước – sau, bạn ghé lại sau nhé.</p>

  const activeTabIndex = tabs.findIndex((t) => t.id === tab)
  const current = tabs[activeTabIndex]
  /** Vị trí danh mục đang chọn trong danh sách đầy đủ (đường dẫn sửa trong CMS) */
  const catIndex = categories.indexOf(current)
  const caseCount = cases.filter((c) => c.categoryId === current.id).length
  const addCase = (
    <AddItem
      path={['beforeAfter', 'cases']}
      items={cases}
      max={40}
      label="Thêm ca vào danh mục này"
      className="mt-3 w-full"
      idPrefix="ca"
      template={{
        categoryId: current.id,
        condition: 'Tình trạng ban đầu',
        solution: active?.solution ?? 'Dịch vụ thực hiện',
        before: { src: active?.before.src ?? SAMPLE.before, alt: '' },
        after: { src: active?.after.src ?? SAMPLE.after, alt: '' },
        hidden: shownInTab >= limit,
      }}
    />
  )

  return (
    <div>
      {/* Tab dịch vụ – căn giữa (khách yêu cầu 29/11), cuộn ngang trên mobile khi tên nhóm dài */}
      <div className="flex justify-center">
        <div role="tablist" aria-label="Chọn dịch vụ" className="inline-flex max-w-full gap-1 overflow-x-auto rounded-[20px] border border-pink/70 bg-white p-1.5">
          {tabs.map((t, index) => {
            const selected = t.id === tab
            return (
              <button
                key={t.id}
                // Trang quản trị: tab là đích kéo đổi thứ tự; tab đang ẩn khỏi trang chủ làm mờ
                data-sort-list={ed ? 'beforeAfter.categories' : undefined}
                data-sort-index={ed ? categories.indexOf(t) : undefined}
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
                } ${catShown.has(t.id) ? '' : 'opacity-50'}`}
              >
                {t.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Trang quản trị: sửa tên / kéo / ẩn / xoá danh mục đang chọn, thêm danh mục (tên không gõ trong tab vì tab là nút bấm) */}
      {ed && (
        <div className="mx-auto mt-4 flex max-w-[900px] flex-wrap items-center justify-center gap-2">
          <span className="text-[13px] text-muted">Tên danh mục:</span>
          <span className="rounded-full border border-pink bg-white px-4 py-1.5 text-[15px] font-semibold text-ink">
            <Editable path={['beforeAfter', 'categories', catIndex, 'name']} value={current.name} label="Tên danh mục" placeholder="Tên danh mục" />
          </span>
          <ItemTools
            inline
            path={['beforeAfter', 'categories']}
            listKey="beforeAfter.categories"
            index={catIndex}
            items={categories}
            min={1}
            noun="danh mục"
            blockDelete={trashBlocker({ beforeAfter: { cases } } as Content, 'beforeAfter.categories', current.id)}
          />
          <AddItem path={['beforeAfter', 'categories']} items={categories} max={10} label="Thêm danh mục" idPrefix="dm" template={{ name: 'Danh mục mới', hidden: catShown.size >= catLimit }} />
          {!catShown.has(current.id) && <span className="cms-note">Danh mục này đang ẩn khỏi trang chủ</span>}
          {caseCount === 0 && <span className="cms-note">Danh mục chưa có ca – trang chủ chưa hiện tab này</span>}
          <ShownNote path={['beforeAfter']} shown={catShown.size} limit={catLimit} total={categories.length} noun="danh mục" className="" />
        </div>
      )}

      {/* Danh mục chưa có ca (chỉ gặp trong trang quản trị) → chỉ hiện nút thêm ca */}
      {!active && <div className="mx-auto mt-6 max-w-[520px]">{addCase}</div>}
      {active &&
        (() => {
          /** Vị trí ca đang xem trong danh sách đầy đủ (đường dẫn sửa trong CMS) */
          const ci = cases.findIndex((c) => c.id === active.id)
          const base = ['beforeAfter', 'cases', ci]
          return (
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

                {/* Trang quản trị: đổi riêng ảnh trước / ảnh sau của ca đang xem */}
                <EditImage path={[...base, 'before']} value={active.before} label="Ảnh trước" aspect="4 / 5" mode="chip" chipClassName="bottom-3 left-3" />
                <EditImage path={[...base, 'after']} value={active.after} label="Ảnh sau" aspect="4 / 5" mode="chip" chipClassName="bottom-3 right-3" />

                <label htmlFor={`${uid}-range`} className="sr-only">
                  Kéo để so sánh ảnh trước và sau
                </label>
                <input id={`${uid}-range`} type="range" min={0} max={100} step={1} value={Math.round(position)} onChange={(event) => setPosition(Number(event.target.value))} className="sr-only" />
              </div>

              <div className="min-w-0">
                {/* Chú thích ca đang xem */}
                <dl className="grid gap-4 rounded-[20px] border border-pink/60 bg-white p-5 sm:grid-cols-2 sm:p-6">
                  <div>
                    <dt className="text-sm text-muted">Tình trạng ban đầu</dt>
                    <dd className="mt-1 text-[17px] font-semibold text-ink">
                      <Editable path={[...base, 'condition']} value={active.condition} label="Tình trạng ban đầu">
                        {nb(active.condition)}
                      </Editable>
                    </dd>
                  </div>
                  <div className="sm:border-l sm:border-pink/60 sm:pl-6">
                    <dt className="text-sm text-muted">Dịch vụ thực hiện</dt>
                    <dd className="mt-1 text-[17px] font-semibold text-rose-deep">
                      <Editable path={[...base, 'solution']} value={active.solution} label="Dịch vụ thực hiện">
                        {nb(active.solution)}
                      </Editable>
                    </dd>
                  </div>
                  {ed && (
                    <div className="sm:col-span-2">
                      <Field label="Ca này thuộc danh mục">
                        <Select
                          className="w-full"
                          value={active.categoryId}
                          aria-label="Danh mục của ca này"
                          options={categories.map((c) => ({ value: c.id, label: c.name }))}
                          onChange={(v: string) => ed.set([...base, 'categoryId'], v)}
                        />
                      </Field>
                    </div>
                  )}
                </dl>

                {/* Các ca cùng nhóm */}
                <ul className="mt-4 space-y-3">
                  {visible.map((c) => {
                    const selected = c.id === active.id
                    return (
                      <li key={c.id} className={`relative ${shown.has(c.id) ? '' : 'cms-hidden-item'}`}>
                        {ed ? (
                          <CaseRowEditor
                            ed={ed}
                            c={c}
                            ci={cases.indexOf(c)}
                            cases={cases}
                            selected={selected}
                            onSelect={() => {
                              if (c.id === active.id) return
                              setActiveId(c.id)
                              setPosition(50)
                            }}
                          />
                        ) : (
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
                            {/* aria-hidden: tên nút đã là chữ bên cạnh; alt vẫn ghi để công cụ kiểm không báo "ảnh thiếu alt" */}
                            <span aria-hidden="true" className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-xl bg-blush-strong">
                              <Image src={c.after.src} alt={c.after.alt || `Ảnh sau – ${c.condition}`} fill sizes="56px" className="object-cover" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-base font-semibold text-ink">{nb(c.condition)}</span>
                              <span className="block text-sm text-rose-deep">{c.solution}</span>
                            </span>
                          </button>
                        )}
                      </li>
                    )
                  })}
                </ul>
                <ShownNote path={['beforeAfter', 'cases']} shown={shownInTab} limit={limit} total={visible.length} noun="ca" />
                {addCase}
              </div>
            </div>
          )
        })()}
    </div>
  )
}
