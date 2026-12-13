import { buildDefaultContent } from './defaults.js'
import { getList, priceGroupsKey, priceItemsKey } from './lists.js'
import type { Content, Hideable, SectionKey } from './types.js'

/**
 * Mỗi danh sách trên trang chủ hiện ĐÚNG số mục mặc định (khách yêu cầu 03/12 – giữ bố cục đã chốt):
 * thêm mục mới thì admin chọn mục nào hiện (trường `hidden`), số mục hiện không đổi.
 * - Giới hạn = số mục của danh sách đó trong nội dung mặc định (data/*.ts).
 * - Trước – sau: tính theo từng nhóm dịch vụ (mỗi nhóm một tab); Bảng giá: theo từng nhóm con / dòng giá.
 * Dùng chung cho trang chủ (lọc), trang quản trị (nút Hiện / Ẩn) và server (kiểm tra khi lưu).
 */
type Item = { id: string } & Hideable & Record<string, unknown>
/** Mục bất kỳ có mã (cờ `hidden` tuỳ chọn) */
type Entry = { id: string; hidden?: boolean }

let defaults: Content | null = null
const def = () => (defaults ??= buildDefaultContent())

/** Danh sách chia nhóm khi tính giới hạn (mục cùng nhóm mới tính chung) */
const groupOf = (key: string, item: Item): string => (key === 'beforeAfter.cases' ? String(item.categoryId) : '')

/** Số mục được hiện trên trang chủ của một danh sách (một nhóm) */
export function showLimit(key: string, group = ''): number {
  const base = getList(def(), key) as Item[] | null
  if (key === 'beforeAfter.cases') {
    // Danh mục chưa có ca mặc định (Gội đầu, danh mục mới) → theo danh mục nhiều ca nhất trong mặc định
    const count = (id: unknown) => (base ?? []).filter((c) => c.categoryId === id).length
    return Math.max(1, count(group) || Math.max(0, ...(base ?? []).map((c) => count(c.categoryId))))
  }
  if (base) return Math.max(1, base.length)
  // Danh mục / nhóm con mới thêm (không có trong mặc định) → theo danh mục / nhóm dài nhất trong mặc định
  const [kind, catId] = key.split(':')
  const cats = def().pricing.categories
  if (kind === 'pricing.groups') return Math.max(1, ...cats.map((c) => c.groups.length))
  if (kind === 'pricing.items') {
    const own = cats.find((c) => c.id === catId)
    return Math.max(1, ...(own ? own.groups : cats.flatMap((c) => c.groups)).map((g) => g.items.length))
  }
  return 1
}

/** Mã các mục hiện trên trang chủ: mục không ẩn, theo thứ tự, tối đa giới hạn của nhóm */
export function shownIds(key: string, items: readonly Entry[]): Set<string> {
  const used = new Map<string, number>()
  const out = new Set<string>()
  for (const raw of items) {
    const it = raw as Item
    if (it.hidden) continue
    const g = groupOf(key, it)
    const n = used.get(g) ?? 0
    if (n < showLimit(key, g)) {
      out.add(it.id)
      used.set(g, n + 1)
    }
  }
  return out
}

/** Lọc danh sách còn các mục hiện trên trang chủ */
export function shownOnly<T extends Entry>(key: string, items: readonly T[]): T[] {
  const ids = shownIds(key, items)
  return items.filter((it) => ids.has(it.id))
}

/** Trạng thái hiện / ẩn của một mục – cho nút con mắt trong trang quản trị */
export function shownState(key: string, items: readonly Entry[], index: number) {
  const ids = shownIds(key, items)
  const it = items[index] as Item
  const g = groupOf(key, it)
  const limit = showLimit(key, g)
  const sameGroup = (items as Item[]).filter((x) => groupOf(key, x) === g)
  const shownInGroup = sameGroup.filter((x) => ids.has(x.id)).length
  return { shown: ids.has(it.id), full: shownInGroup >= limit, limit, shownInGroup, total: sameGroup.length }
}

/** Các danh sách thuộc một phần nội dung */
export function listKeysOf(section: SectionKey, content: Content): string[] {
  switch (section) {
    case 'hero':
      return ['hero.slides']
    case 'about':
      return ['about.usps']
    case 'services':
      return ['services.items']
    case 'beforeAfter':
      return ['beforeAfter.categories', 'beforeAfter.cases']
    case 'promotions':
      return ['promotions.items']
    case 'gallery':
      return ['gallery.items']
    case 'booking':
      return ['booking.steps']
    case 'pricing':
      return ['pricing.categories', ...content.pricing.categories.flatMap((c) => [priceGroupsKey(c.id), ...c.groups.map((g) => priceItemsKey(c.id, g.id))])]
    default:
      return []
  }
}

/**
 * Chuẩn hoá cờ `hidden` theo kết quả hiển thị thật (mục dư → ẩn) và trả về danh sách thiếu mục hiện:
 * nhóm còn mục ẩn mà số mục hiện chưa đủ giới hạn → admin phải chọn thêm.
 * Sửa trực tiếp trên `content`.
 */
export function normalizeShown(section: SectionKey, content: Content): { key: string; group: string; shown: number; limit: number }[] {
  const missing: { key: string; group: string; shown: number; limit: number }[] = []
  for (const key of listKeysOf(section, content)) {
    const list = getList(content, key) as Item[] | null
    if (!list) continue
    const ids = shownIds(key, list)
    for (const it of list) {
      if (ids.has(it.id)) delete it.hidden
      else it.hidden = true
    }
    const groups = new Set(list.map((it) => groupOf(key, it)))
    for (const g of groups) {
      const inGroup = list.filter((it) => groupOf(key, it) === g)
      const shown = inGroup.filter((it) => ids.has(it.id)).length
      const limit = showLimit(key, g)
      if (shown < Math.min(limit, inGroup.length)) missing.push({ key, group: g, shown, limit })
    }
  }
  return missing
}

/**
 * Sau khi gỡ một mục đang hiện khỏi danh sách: đưa mục ẩn đầu tiên cùng nhóm lên thay,
 * để trang chủ vẫn đủ số mục. `removed` = mục vừa gỡ, `wasShown` = trạng thái trước khi gỡ.
 */
export function refillAfterRemove(key: string, list: Entry[], removed: Entry, wasShown: boolean) {
  if (!wasShown) return
  const g = groupOf(key, removed as Item)
  const next = (list as Item[]).find((it) => it.hidden && groupOf(key, it) === g)
  if (next) delete next.hidden
}
