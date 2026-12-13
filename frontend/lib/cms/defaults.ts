import { aboutImage, beforeAfterCases, gallery, heroSlides } from '@/data/gallery'
import { prices, pricesAreDemo } from '@/data/prices'
import { promotions } from '@/data/promotions'
import { services } from '@/data/services'
import { site } from '@/data/site'
import { texts } from '@/data/texts'
import type { Content, GalleryImage, PriceGroup, ServiceId } from './types'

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
