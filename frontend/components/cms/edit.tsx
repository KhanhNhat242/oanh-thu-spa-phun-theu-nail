'use client'

/**
 * Sửa trực tiếp trên bản xem trước (trang quản trị – REQUIREMENTS 7.4 C2).
 * Các section của landing page bọc chữ / ảnh / link bằng các component dưới đây:
 * - Trên trang chủ KHÔNG có EditContext → chỉ hiển thị nội dung như cũ (không thêm DOM, không đổi bố cục).
 * - Trong /admin/preview có EditContext → chữ gõ trực tiếp, ảnh / link / giá mở khung nổi để sửa.
 * Chỉ phần nội dung thuộc tab đang mở mới sửa được (`canEdit`) – vd. SĐT hiện ở Hero nhưng sửa ở tab Thông tin tiệm.
 */
import { createContext, use, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type MouseEvent, type PointerEvent, type ReactElement, type ReactNode, type Ref } from 'react'
import { Button, Popover, Tooltip } from 'antd'
import { EyeIcon, EyeOffIcon, GripIcon, ImageIcon, PlusIcon, TrashIcon } from '@/components/ui/icons'
import type { Content, ImageRef, SectionKey } from '@/lib/cms/types'
import { shownIds, shownOnly, shownState } from '@/lib/cms/visibility'
import { ImageField } from '@/components/admin/fields'

export type Path = (string | number)[]

export interface EditApi {
  content: Content
  /** Phần nội dung của tab đang mở – chỉ các phần này được sửa */
  keys: SectionKey[]
  set: (path: Path, value: unknown) => void
  /** Xoá mềm phần tử (đưa vào Thùng rác) */
  trash: (listKey: string, itemId: string) => void
}

const EditContext = createContext<EditApi | null>(null)
export const EditProvider = EditContext.Provider

/** null = đang ở trang chủ (không sửa) */
export function useEdit(): EditApi | null {
  return use(EditContext)
}

/** Trả về API sửa nếu đường dẫn thuộc tab đang mở, ngược lại null (hiển thị như thường) */
export function useEditFor(path: Path): EditApi | null {
  const ed = use(EditContext)
  return ed && ed.keys.includes(path[0] as SectionKey) ? ed : null
}

/** Cập nhật bất biến theo đường dẫn, vd. setIn(c, ['hero','slides',0,'title'], 'x') */
export function setIn<T>(obj: T, path: Path, value: unknown): T {
  if (!path.length) return value as T
  const [head, ...rest] = path
  const src = obj as unknown as Record<string | number, unknown>
  const copy = (Array.isArray(obj) ? [...(obj as unknown[])] : { ...src }) as Record<string | number, unknown>
  copy[head] = setIn(src?.[head], rest, value)
  return copy as unknown as T
}

export function getIn(obj: unknown, path: Path): unknown {
  return path.reduce<unknown>((o, k) => (o == null ? o : (o as Record<string | number, unknown>)[k]), obj)
}

/* ------------------------------------------------------------------ */
/* Chữ                                                                 */
/* ------------------------------------------------------------------ */

/**
 * Chữ sửa trực tiếp. `children` = cách hiển thị trên trang chủ (vd. nb(text), FoldText…);
 * khi sửa hiển thị chữ thô để gõ. Enter = xong (trừ `multiline`).
 */
export function Editable({
  path,
  value,
  children,
  multiline = false,
  placeholder = 'Nhập nội dung…',
  label,
  commit,
}: {
  path: Path
  value: string | undefined
  children?: ReactNode
  multiline?: boolean
  placeholder?: string
  /** Tên trường cho trình đọc màn hình */
  label?: string
  /** Thay cho ed.set(path, chữ) – khi một chữ phải đồng bộ thêm trường khác (vd. SĐT hiển thị ↔ SĐT gọi). Chỉ dùng từ Client Component */
  commit?: (text: string) => void
}) {
  const ed = useEditFor(path)
  if (!ed) return <>{children ?? value}</>
  return <EditableText ed={ed} path={path} value={value ?? ''} multiline={multiline} placeholder={placeholder} label={label} commit={commit} />
}

function EditableText({
  ed,
  path,
  value,
  multiline,
  placeholder,
  label,
  commit,
}: {
  ed: EditApi
  path: Path
  value: string
  multiline: boolean
  placeholder: string
  label?: string
  commit?: (text: string) => void
}) {
  const ref = useRef<HTMLSpanElement>(null)
  // Không render chữ bằng React (sẽ nhảy con trỏ khi gõ) – chỉ đồng bộ khi ô không được focus
  useLayoutEffect(() => {
    const el = ref.current
    if (el && document.activeElement !== el && el.textContent !== value) el.textContent = value
  }, [value])

  return (
    <span
      ref={ref}
      role="textbox"
      aria-label={label ?? placeholder}
      aria-multiline={multiline}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder}
      data-empty={value ? undefined : ''}
      className="cms-editable"
      onInput={(e) => {
        const text = e.currentTarget.textContent ?? ''
        if (commit) commit(text)
        else ed.set(path, text)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !multiline) {
          e.preventDefault()
          e.currentTarget.blur()
        }
        // Phím trong ô chữ không được kích hoạt thẻ/nút bao ngoài (carousel, tab…)
        e.stopPropagation()
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
      }}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Khung nổi dùng chung                                                 */
/* ------------------------------------------------------------------ */

export function EditPopover({ title, content, children, width = 520 }: { title: string; content: ReactNode; children: ReactElement; width?: number }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="click"
      title={title}
      destroyOnHidden
      // Đủ chỗ phía nào thì mở phía đó (lật / dịch ngang khi gần mép khung xem trước)
      autoAdjustOverflow
      content={
        // Khung nổi nằm trong iframe xem trước (thấp hơn cửa sổ): giới hạn theo chiều cao iframe để không bị cắt đáy,
        // nội dung dài thì cuộn bên trong
        <div
          style={{ width: `min(${width}px, calc(100vw - 48px))`, maxHeight: 'min(70vh, calc(100vh - 200px))' }}
          className="overflow-y-auto overscroll-contain pr-1 pb-1"
          onKeyDown={(e) => e.stopPropagation()}
        >
          {content}
        </div>
      }
    >
      {children}
    </Popover>
  )
}

/** Nút nhỏ "Sửa …" đặt nổi trong khối `relative` */
export function EditChip({
  label,
  className = '',
  icon,
  ref,
  onClick,
  onPointerDown,
  ...rest
}: { label: string; className?: string; icon?: ReactNode; ref?: Ref<HTMLButtonElement> } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      ref={ref}
      type="button"
      {...rest}
      onPointerDown={(e) => {
        e.stopPropagation()
        onPointerDown?.(e)
      }}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.(e)
      }}
      className={`cms-chip ${className}`}
    >
      {icon ?? <ImageIcon className="h-4 w-4" />}
      {label}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Ảnh                                                                 */
/* ------------------------------------------------------------------ */

/**
 * Đổi ảnh: đặt BÊN TRONG khung ảnh (khung đã `relative`) – không bọc ảnh nên không đổi bố cục.
 * mode="overlay": phủ cả khung, bấm chỗ nào trên ảnh cũng mở; mode="chip": chỉ một nút nhỏ (khi ảnh nằm dưới chữ/nút khác).
 */
export function EditImage<T extends ImageRef>({
  path,
  value,
  label = 'Ảnh',
  withPosition = false,
  aspect,
  extra,
  mode = 'overlay',
  chipClassName = 'top-3 right-3',
}: {
  path: Path
  value: T
  label?: string
  withPosition?: boolean
  aspect?: string
  /** Ô sửa thêm trong khung nổi (vd. chú thích ảnh) */
  extra?: ReactNode
  mode?: 'overlay' | 'chip'
  chipClassName?: string
}) {
  const ed = useEditFor(path)
  if (!ed) return null
  const content = (
    <div className="space-y-4">
      <ImageField label={label} value={value} onChange={(v) => ed.set(path, v)} withPosition={withPosition} aspect={aspect} />
      {extra}
    </div>
  )
  return (
    <EditPopover title={`Sửa ${label.toLowerCase()}`} content={content}>
      {mode === 'overlay' ? (
        <button type="button" aria-label={`Sửa ${label.toLowerCase()}`} className="cms-image-target group/img" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
          <span className={`cms-chip ${chipClassName}`}>
            <ImageIcon className="h-4 w-4" /> Đổi ảnh
          </span>
        </button>
      ) : (
        <EditChip label="Đổi ảnh" className={chipClassName} />
      )}
    </EditPopover>
  )
}

/** Bọc một phần tử (link/nút) – khi sửa, bấm vào phần tử mở khung nổi thay vì điều hướng */
export function EditTrigger({ path, title, content, children }: { path: Path; title: string; content: ReactNode; children: ReactElement }) {
  const ed = useEditFor(path)
  if (!ed) return children
  return (
    <EditPopover title={title} content={content} width={420}>
      {children}
    </EditPopover>
  )
}

/* ------------------------------------------------------------------ */
/* Danh sách: đổi thứ tự / xoá mềm / thêm                               */
/* ------------------------------------------------------------------ */

/** Thanh công cụ nổi của một phần tử – đặt bên trong phần tử đã `relative` */
export function ItemTools({
  path,
  listKey,
  index,
  items,
  min = 0,
  noun,
  className = 'top-2 right-2',
  inline = false,
  blockDelete,
}: {
  /** Đường dẫn tới MẢNG chứa phần tử */
  path: Path
  listKey: string
  index: number
  items: { id: string; hidden?: boolean }[]
  min?: number
  noun: string
  className?: string
  /** Nằm trong dòng thay vì nổi góc phần tử */
  inline?: boolean
  /** Lý do không cho xoá (vd. danh mục còn ca) – nút xoá bị khoá kèm chú thích */
  blockDelete?: string | null
}) {
  const ed = useEditFor(path)
  if (!ed) return null
  // Trang chủ chỉ hiện đúng số mục mặc định → có nhiều hơn thì cho chọn mục nào hiện
  const vis = shownState(listKey, items, index)
  const choosable = vis.total > vis.limit
  // Chặn ở pha bubble (sau khi nút bên trong đã nhận click) để không kích hoạt thẻ/nút bao ngoài
  const stop = { onPointerDown: (e: PointerEvent) => e.stopPropagation(), onClick: (e: MouseEvent) => e.stopPropagation() }
  return (
    <span className={`cms-tools ${inline ? '' : className}`} style={inline ? { position: 'relative' } : undefined} data-list={listKey} data-index={index} {...stop}>
      <DragHandle ed={ed} path={path} listKey={listKey} index={index} items={items} noun={noun} />
      {choosable && (
        <Tooltip
          title={
            vis.shown
              ? `Đang hiện trên trang chủ (${vis.shownInGroup}/${vis.limit}) – bấm để ẩn`
              : vis.full
                ? `Đã đủ ${vis.limit} mục hiện – ẩn bớt một mục trước`
                : `Đang ẩn – bấm để hiện (${vis.shownInGroup}/${vis.limit})`
          }
        >
          <Button
            size="small"
            type="text"
            disabled={!vis.shown && vis.full}
            onClick={() => ed.set([...path, index, 'hidden'], vis.shown)}
            aria-label={`${vis.shown ? 'Ẩn' : 'Hiện'} ${noun} ${index + 1} trên trang chủ`}
            aria-pressed={vis.shown}
            icon={vis.shown ? <EyeIcon className="h-4 w-4" /> : <EyeOffIcon className="h-4 w-4" />}
          />
        </Tooltip>
      )}
      <Tooltip title={items.length <= min ? `Cần giữ ít nhất ${min}` : (blockDelete ?? 'Chuyển vào Thùng rác')}>
        <Button
          size="small"
          type="text"
          danger
          disabled={items.length <= min || Boolean(blockDelete)}
          onClick={() => ed.trash(listKey, items[index].id)}
          aria-label={`Xoá ${noun} ${index + 1}`}
          icon={<TrashIcon className="h-4 w-4" />}
        />
      </Tooltip>
    </span>
  )
}

/**
 * Tay nắm 3 gạch: giữ chuột / ngón tay rồi kéo để đổi thứ tự (thay 2 nút ‹ › – khách yêu cầu 03/12).
 * Tự viết bằng Pointer Events, không thêm thư viện kéo thả:
 * - Phần tử đang kéo = khối cha của thanh công cụ, hoặc phần tử `data-sort-list` cùng danh sách
 *   (vd. chặng slider Hero – thanh công cụ nằm ngoài phần tử); đích thả = phần tử cùng danh sách gần con trỏ nhất.
 * - Bàn phím: mũi tên lên/trái = lên trước, xuống/phải = ra sau (không phụ thuộc chuột).
 */
type SortTarget = { el: HTMLElement; index: number }

function sortTargets(listKey: string): SortTarget[] {
  const key = CSS.escape(listKey)
  const marked = [...document.querySelectorAll<HTMLElement>(`[data-sort-list="${key}"]`)]
  if (marked.length) return marked.map((el) => ({ el, index: Number(el.dataset.sortIndex) }))
  return [...document.querySelectorAll<HTMLElement>(`.cms-tools[data-list="${key}"]`)].flatMap((t) => (t.parentElement ? [{ el: t.parentElement, index: Number(t.dataset.index) }] : []))
}

/** Khoảng cách từ điểm tới hình chữ nhật (0 nếu nằm trong) */
const distTo = (r: DOMRect, x: number, y: number) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom))

type DragState = {
  x: number
  y: number
  scroll: number
  self: HTMLElement
  home: DOMRect
  targets: SortTarget[]
  to: number
  started: boolean
  over: HTMLElement | null
}

function DragHandle({ ed, path, listKey, index, items, noun }: { ed: EditApi; path: Path; listKey: string; index: number; items: { id: string }[]; noun: string }) {
  const drag = useRef<DragState | null>(null)

  const reorder = (to: number) => {
    if (to === index || to < 0 || to >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(to, 0, moved)
    ed.set(path, next)
  }

  const end = (commit: boolean) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    d.self.classList.remove('cms-dragging')
    d.self.style.translate = ''
    d.over?.classList.remove('cms-drop-target')
    document.documentElement.classList.remove('cms-sorting')
    if (commit && d.started) reorder(d.to)
  }

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const targets = sortTargets(listKey)
    const self = targets.find((t) => t.index === index)?.el ?? (e.currentTarget.closest('.cms-tools')?.parentElement as HTMLElement | null)
    if (!self) return
    drag.current = { x: e.clientX, y: e.clientY, scroll: window.scrollY, self, home: self.getBoundingClientRect(), targets, to: index, started: false, over: null }
  }

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d) return
    const scrolled = window.scrollY - d.scroll
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y + scrolled
    if (!d.started) {
      if (Math.hypot(dx, dy) < 4) return
      d.started = true
      d.self.classList.add('cms-dragging')
      document.documentElement.classList.add('cms-sorting')
    }
    d.self.style.translate = `${dx}px ${dy}px`
    // Tự cuộn khi kéo sát mép trên / dưới khung xem trước
    if (e.clientY < 56) window.scrollBy(0, -12)
    else if (e.clientY > window.innerHeight - 56) window.scrollBy(0, 12)
    // Còn trong chỗ cũ → giữ nguyên; ngược lại thả vào phần tử cùng danh sách gần con trỏ nhất
    const home = new DOMRect(d.home.left, d.home.top - scrolled, d.home.width, d.home.height)
    let best: SortTarget | null = null
    let bestDist = distTo(home, e.clientX, e.clientY)
    for (const t of d.targets) {
      if (t.el === d.self) continue
      const dist = distTo(t.el.getBoundingClientRect(), e.clientX, e.clientY)
      if (dist < bestDist) {
        best = t
        bestDist = dist
      }
    }
    d.to = best ? best.index : index
    const over = best?.el ?? null
    if (d.over !== over) {
      d.over?.classList.remove('cms-drop-target')
      over?.classList.add('cms-drop-target')
      d.over = over
    }
  }

  return (
    <Tooltip title="Giữ và kéo để đổi thứ tự">
      <Button
        size="small"
        type="text"
        className="cms-handle"
        aria-label={`Kéo để đổi thứ tự ${noun} ${index + 1} (hoặc dùng phím mũi tên)`}
        aria-roledescription="tay nắm kéo thả"
        disabled={items.length < 2}
        icon={<GripIcon className="h-4 w-4" />}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => end(true)}
        onPointerCancel={() => end(false)}
        onLostPointerCapture={() => end(true)}
        onKeyDown={(e) => {
          const step = ({ ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 } as Record<string, number>)[e.key]
          if (!step) return
          e.preventDefault()
          e.stopPropagation()
          reorder(index + step)
        }}
      />
    </Tooltip>
  )
}

/**
 * Nút thêm phần tử ở cuối danh sách. `template` = phần tử mẫu (object thường, truyền được từ Server Component);
 * mã `id` sinh lúc bấm: `${idPrefix}-xxxxxxxx`.
 */
export function AddItem<T extends { id: string }>({
  path,
  items,
  template,
  idPrefix,
  label,
  max,
  className = '',
}: {
  path: Path
  items: T[]
  template: Omit<T, 'id'>
  idPrefix: string
  label: string
  max: number
  className?: string
}) {
  const ed = useEditFor(path)
  if (!ed) return null
  const full = items.length >= max
  const add = () => ed.set(path, [...items, { ...structuredClone(template), id: `${idPrefix}-${crypto.randomUUID().slice(0, 8)}` }])
  return (
    <button type="button" disabled={full} onClick={add} className={`cms-add ${className}`}>
      <PlusIcon className="h-4 w-4" />
      {full ? `Tối đa ${max}` : label}
    </button>
  )
}

/**
 * Mục danh sách có thể bị ẩn khỏi trang chủ (mỗi danh sách hiện đúng số mục mặc định – lib/cms/visibility.ts):
 * trang chủ không render mục ẩn; trong trang quản trị vẫn hiện để bật lại được.
 * Không thêm DOM – phần tử tự gắn class `cms-hidden-item` (làm mờ) khi không nằm trong `shownIds`.
 */
export function ShownOnSite({ path, listKey, items, id, children }: { path: Path; listKey: string; items: readonly { id: string; hidden?: boolean }[]; id: string; children: ReactNode }) {
  const ed = useEditFor(path)
  return ed || shownIds(listKey, items).has(id) ? <>{children}</> : null
}

/** Dòng ghi chú trong trang quản trị khi danh sách có nhiều mục hơn số được hiện */
export function ShownNote({ path, shown, limit, total, noun, className = 'mt-3' }: { path: Path; shown: number; limit: number; total: number; noun: string; className?: string }) {
  if (!useEditFor(path) || total <= limit) return null
  return (
    <p className={`cms-note ${className}`} role="status">
      Trang chủ hiện {shown}/{limit} {noun} (cố định {limit}). Bấm biểu tượng con mắt để chọn {noun} nào hiện – mục mờ đang ẩn.
    </p>
  )
}

/** Lọc danh sách cho trang chủ; trong trang quản trị giữ đủ để admin chọn (dùng trong Client Component) */
export function useShownItems<T extends { id: string; hidden?: boolean }>(path: Path, listKey: string, items: readonly T[]): readonly T[] {
  return useEditFor(path) ? items : shownOnly(listKey, items)
}

/** Chỉ hiện khi đang sửa đúng tab (vd. ô trống để admin điền một dòng chữ đang bị ẩn vì rỗng) */
export function EditOnly({ path, children }: { path: Path; children: ReactNode }) {
  return useEditFor(path) ? <>{children}</> : null
}

/** Khối chỉ để xem trong trang quản trị (vd. form đặt lịch) – không bấm/gõ được, kèm ghi chú */
export function PreviewOnly({ note, children }: { note: string; children: ReactNode }) {
  if (!useEdit()) return <>{children}</>
  return (
    <div className="relative">
      <div inert className="opacity-70">
        {children}
      </div>
      <p className="cms-chip" style={{ position: 'relative', marginTop: 12 }}>
        {note}
      </p>
    </div>
  )
}
