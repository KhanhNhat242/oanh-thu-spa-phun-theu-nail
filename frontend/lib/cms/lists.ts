import type { Content, SectionKey } from './types'

/**
 * Khoá danh sách cho xoá mềm / khôi phục. Dạng:
 *  - "hero.slides", "about.usps", "services.items", "beforeAfter.cases", "promotions.items", "gallery.items", "booking.steps"
 *  - "pricing.categories"                     – danh mục (tab) bảng giá
 *  - "pricing.groups:<categoryId>"           – nhóm con trong một danh mục bảng giá
 *  - "pricing.items:<categoryId>:<groupId>"  – dòng giá trong một nhóm con
 * Dùng trong trình duyệt để sửa bản nháp – phải khớp khoá danh sách của backend (src/cms/domain/lists.ts).
 */
type Item = { id: string } & Record<string, unknown>

const STATIC: Record<string, { section: SectionKey; get: (c: Content) => unknown[] }> = {
  'hero.slides': { section: 'hero', get: (c) => c.hero.slides },
  'about.usps': { section: 'about', get: (c) => c.about.usps },
  'services.items': { section: 'services', get: (c) => c.services.items },
  'beforeAfter.categories': { section: 'beforeAfter', get: (c) => c.beforeAfter.categories },
  'beforeAfter.cases': { section: 'beforeAfter', get: (c) => c.beforeAfter.cases },
  'promotions.items': { section: 'promotions', get: (c) => c.promotions.items },
  'gallery.items': { section: 'gallery', get: (c) => c.gallery.items },
  'booking.steps': { section: 'booking', get: (c) => c.booking.steps },
  'pricing.categories': { section: 'pricing', get: (c) => c.pricing.categories },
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
