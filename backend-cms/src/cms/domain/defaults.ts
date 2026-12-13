import { aboutImage, beforeAfterCases, gallery, heroSlides } from '../seed/gallery.js'
import { prices, pricesAreDemo } from '../seed/prices.js'
import { promotions } from '../seed/promotions.js'
import { services } from '../seed/services.js'
import { site } from '../seed/site.js'
import { texts } from '../seed/texts.js'
import { SERVICE_IDS, type Content, type GalleryImage, type PriceGroup, type PricingContent, type Service, type ServiceId } from './types.js'

/**
 * Thứ tự + tâm ảnh của 8 khung collage "Không gian" (bố cục bìa tạp chí 29/11).
 * Khung thứ k hiển thị ảnh thứ k trong CMS → gắn sẵn vị trí cũ (index trong data/gallery.ts) cho đúng như trước.
 */
const GALLERY_ORDER: { index: number; position: string }[] = [
  { index: 2, position: '50% 45%' },
  { index: 4, position: '50% 50%' },
  { index: 5, position: '50% 55%' },
  { index: 7, position: '50% 50%' },
  { index: 1, position: '50% 35%' },
  { index: 0, position: '50% 22%' },
  { index: 6, position: '50% 25%' },
  { index: 3, position: '50% 40%' },
]

const slug = (src: string) => src.split('/').pop()!.replace(/\.\w+$/, '')

/** Nhóm con + dòng giá mặc định của một nhóm dịch vụ (data/prices.ts) */
function priceGroupsFor(sid: ServiceId): PriceGroup[] {
  return prices[sid].map((g, gi) => ({
    id: `${sid}-g${gi + 1}`,
    ...(g.title ? { title: g.title } : {}),
    items: g.items.map((it, ii) => ({ id: `${sid}-g${gi + 1}-i${ii + 1}`, ...it })),
  }))
}

/**
 * Nội dung Bảng giá lưu theo dạng cũ (`groups` theo 5 mã dịch vụ, tên + ảnh lấy từ Dịch vụ) → dạng danh mục (03/12).
 * Giữ nguyên giá admin đã sửa; tên + ảnh lấy từ dịch vụ đã lưu (nếu còn), không thì từ mặc định.
 */
export function upgradeLegacyPricing(saved: Record<string, unknown>, savedServices: readonly Service[] | undefined): Partial<PricingContent> {
  if (Array.isArray(saved.categories) || !saved.groups || typeof saved.groups !== 'object') return saved as Partial<PricingContent>
  const { groups, ...rest } = saved as { groups: Partial<Record<ServiceId, PriceGroup[]>> } & Record<string, unknown>
  const categories = SERVICE_IDS.map((sid, i) => {
    const sv = savedServices?.find((x) => x.id === sid) ?? services[i]
    return { id: sid, name: sv.name, ...(sv.image ? { image: { ...sv.image } } : {}), groups: groups[sid] ?? priceGroupsFor(sid) }
  })
  return { ...(rest as Partial<PricingContent>), categories }
}

/**
 * Trước – sau lưu theo dạng cũ (ca gắn `serviceId`, tab lấy từ 5 nhóm dịch vụ) → dạng danh mục (03/12).
 * Tên danh mục lấy từ dịch vụ đã lưu (nếu còn), không thì từ mặc định.
 */
export function upgradeLegacyBeforeAfter(saved: Record<string, unknown>, savedServices: readonly Service[] | undefined): Record<string, unknown> {
  if (Array.isArray(saved.categories)) return saved
  const categories = SERVICE_IDS.map((sid, i) => ({ id: sid, name: (savedServices?.find((x) => x.id === sid) ?? services[i]).name }))
  const cases = Array.isArray(saved.cases)
    ? saved.cases.map((c: Record<string, unknown>) => {
        if (c.categoryId || !c.serviceId) return c
        const { serviceId, ...rest } = c
        return { ...rest, categoryId: serviceId }
      })
    : saved.cases
  return { ...saved, categories, cases }
}

/** Nội dung khởi tạo CMS – ghép từ data/*.ts (nguồn mặc định, đã đối chiếu REQUIREMENTS) */
export function buildDefaultContent(): Content {
  const categories = services.map((sv) => ({
    id: sv.id,
    name: sv.name,
    ...(sv.image ? { image: { ...sv.image } } : {}),
    groups: priceGroupsFor(sv.id as ServiceId),
  }))

  const galleryItems: GalleryImage[] = GALLERY_ORDER.map(({ index, position }) => ({
    id: slug(gallery[index].src),
    ...gallery[index],
    position,
  }))

  return {
    site: {
      ...site,
      links: { ...site.links },
      hours: { ...site.hours },
    },
    hero: {
      ...texts.hero,
      // serviceId của ảnh slider không còn dùng trên giao diện → không đưa vào CMS
      slides: heroSlides.map((s) => ({ id: slug(s.src), src: s.src, alt: s.alt, title: s.title, caption: s.caption, position: s.position })),
    },
    about: {
      titleTop: texts.about.titleTop,
      titleMain: texts.about.titleMain,
      desc: texts.about.desc,
      image: { ...aboutImage },
      usps: texts.about.usps.map((u, i) => ({ id: `usp-${i + 1}`, ...u })),
    },
    services: {
      title: texts.services.title,
      items: services.map((s) => ({ ...s, tags: [...s.tags], image: s.image ? { ...s.image } : undefined })),
    },
    pricing: { title: texts.pricing.title, demo: pricesAreDemo, categories },
    beforeAfter: {
      title: texts.beforeAfter.title,
      categories: services.map((sv) => ({ id: sv.id, name: sv.name })),
      cases: beforeAfterCases.map(({ serviceId, ...c }) => ({ ...c, categoryId: serviceId, before: { ...c.before }, after: { ...c.after } })),
    },
    promotions: { ...texts.promotions, items: promotions.map((p) => ({ ...p })) },
    gallery: { ...texts.gallery, items: galleryItems },
    booking: {
      title: texts.booking.title,
      desc: texts.booking.desc,
      steps: texts.booking.steps.map((s, i) => ({ id: `step-${i + 1}`, ...s })),
    },
    contact: { ...texts.contact },
  }
}
