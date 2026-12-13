import { SECTION_LABELS, type Content, type SectionKey } from './types.js'

/**
 * Khoá danh sách cho xoá mềm / khôi phục. Dạng:
 *  - "hero.slides", "about.usps", "services.items", "beforeAfter.cases", "promotions.items", "gallery.items", "booking.steps"
 *  - "pricing.categories"                     – danh mục (tab) bảng giá
 *  - "pricing.groups:<categoryId>"           – nhóm con trong một danh mục bảng giá
 *  - "pricing.items:<categoryId>:<groupId>"  – dòng giá trong một nhóm con
 * Dùng chung cho trình duyệt (xoá trong bản nháp) và server (xoá trong bản đã lưu).
 */
type Item = { id: string } & Record<string, unknown>

const STATIC: Record<string, { section: SectionKey; get: (c: Content) => unknown[]; noun: string }> = {
  'hero.slides': { section: 'hero', get: (c) => c.hero.slides, noun: 'Ảnh slider' },
  'about.usps': { section: 'about', get: (c) => c.about.usps, noun: 'Điểm mạnh' },
  'services.items': { section: 'services', get: (c) => c.services.items, noun: 'Dịch vụ' },
  'beforeAfter.categories': { section: 'beforeAfter', get: (c) => c.beforeAfter.categories, noun: 'Danh mục trước – sau' },
  'beforeAfter.cases': { section: 'beforeAfter', get: (c) => c.beforeAfter.cases, noun: 'Ca trước – sau' },
  'promotions.items': { section: 'promotions', get: (c) => c.promotions.items, noun: 'Ưu đãi' },
  'gallery.items': { section: 'gallery', get: (c) => c.gallery.items, noun: 'Ảnh không gian' },
  'booking.steps': { section: 'booking', get: (c) => c.booking.steps, noun: 'Bước đặt lịch' },
  'pricing.categories': { section: 'pricing', get: (c) => c.pricing.categories, noun: 'Danh mục giá' },
}

/**
 * Lý do không được xoá mềm một mục (null = xoá được). Danh mục Trước – sau còn ca → phải chuyển / xoá ca trước,
 * tránh ca "mồ côi" không thuộc tab nào (không thấy để sửa, không lưu được).
 */
export function trashBlocker(content: Content, key: string, itemId: string): string | null {
  if (key === 'beforeAfter.categories') {
    const n = content.beforeAfter.cases.filter((c) => c.categoryId === itemId).length
    if (n) return `Danh mục còn ${n} ca – hãy chuyển các ca sang danh mục khác hoặc xoá chúng trước.`
  }
  return null
}

export const priceGroupsKey = (categoryId: string) => `pricing.groups:${categoryId}`
export const priceItemsKey = (categoryId: string, groupId: string) => `pricing.items:${categoryId}:${groupId}`

export function listSection(key: string): SectionKey | null {
  if (STATIC[key]) return STATIC[key].section
  return key.startsWith('pricing.groups:') || key.startsWith('pricing.items:') ? 'pricing' : null
}

/** Trả về mảng thật bên trong `content` (sửa trực tiếp được) hoặc null nếu không tìm thấy */
export function getList(content: Content, key: string): Item[] | null {
  if (STATIC[key]) return STATIC[key].get(content) as Item[]
  const [kind, catId, groupId] = key.split(':')
  const groups = content.pricing.categories?.find((c) => c.id === catId)?.groups
  if (!groups) return null
  if (kind === 'pricing.groups') return groups as unknown as Item[]
  if (kind === 'pricing.items') return (groups.find((g) => g.id === groupId)?.items as unknown as Item[]) ?? null
  return null
}

/** Nhãn dễ đọc cho mục trong Thùng rác */
export function describeItem(content: Content, key: string, item: Item): { label: string; where: string } {
  const section = listSection(key)
  const pick = (...fields: string[]) => fields.map((f) => item[f]).find((v) => typeof v === 'string' && v.trim()) as string | undefined
  if (STATIC[key]) {
    const name = pick('title', 'name', 'caption', 'condition', 'alt') ?? item.id
    return { label: `${STATIC[key].noun}: ${name}`, where: SECTION_LABELS[STATIC[key].section] }
  }
  const [kind, catId, groupId] = key.split(':')
  const category = content.pricing.categories?.find((c) => c.id === catId)
  const service = category?.name ?? catId
  if (kind === 'pricing.groups') {
    const n = Array.isArray(item.items) ? item.items.length : 0
    return { label: `Nhóm giá: ${pick('title') ?? service} (${n} dòng)`, where: `${SECTION_LABELS.pricing} › ${service}` }
  }
  const group = category?.groups.find((g) => g.id === groupId)
  return {
    label: `Dòng giá: ${pick('name') ?? item.id}`,
    where: `${SECTION_LABELS[section ?? 'pricing']} › ${service}${group?.title ? ` › ${group.title}` : ''}`,
  }
}
