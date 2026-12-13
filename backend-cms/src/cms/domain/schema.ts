import { services as defaultServices } from '../seed/services.js'
import { SERVICE_IDS, type Content, type SectionKey, type ServiceId } from './types.js'
import { normalizeShown } from './visibility.js'

/**
 * Kiểm tra dữ liệu admin gửi lên trước khi ghi (không tin dữ liệu từ trình duyệt).
 * Bộ kiểm tra tự viết, gọn – không thêm thư viện validate chỉ cho vài form.
 * Thông báo lỗi tiếng Việt kèm đường dẫn trường, vd. "Hero › Ảnh 2 › Mô tả ảnh: không được để trống".
 */
export class ValidationError extends Error {}

type Check<T> = (value: unknown, label: string) => T
const fail = (label: string, msg: string): never => {
  throw new ValidationError(`${label}: ${msg}`)
}

// Ký tự điều khiển (trừ xuống dòng) không bao giờ hợp lệ trong nội dung hiển thị
const CONTROL = /[\u0000-\u0009\u000B-\u001F\u007F]/g

function text(opts: { max: number; required?: boolean; multiline?: boolean }): Check<string> {
  return (v, label) => {
    if (v === undefined || v === null) v = ''
    if (typeof v !== 'string') return fail(label, 'dữ liệu không hợp lệ')
    let s = v.normalize('NFC').replace(CONTROL, '')
    s = opts.multiline ? s.replace(/\r\n?/g, '\n').trim() : s.replace(/\s+/g, ' ').trim()
    if (opts.required && !s) return fail(label, 'không được để trống')
    if (s.length > opts.max) return fail(label, `tối đa ${opts.max} ký tự (hiện ${s.length})`)
    return s
  }
}

/** Trường chữ không bắt buộc: chuỗi rỗng → bỏ trường */
function optText(max: number): Check<string | undefined> {
  const t = text({ max })
  return (v, label) => t(v, label) || undefined
}

function int(min: number, max: number): Check<number> {
  return (v, label) => {
    if (typeof v !== 'number' || !Number.isInteger(v)) return fail(label, 'phải là số nguyên')
    if (v < min || v > max) return fail(label, `phải từ ${min.toLocaleString('vi-VN')} đến ${max.toLocaleString('vi-VN')}`)
    return v
  }
}

const bool: Check<boolean> = (v) => v === true

const id: Check<string> = (v, label) =>
  typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : fail(label, 'mã không hợp lệ')

const serviceId: Check<ServiceId> = (v, label) =>
  SERVICE_IDS.includes(v as ServiceId) ? (v as ServiceId) : fail(label, 'chọn một trong 5 nhóm dịch vụ')

/** Ảnh chỉ được lấy từ kho ảnh của web (/images/...) hoặc ảnh đã tải lên (/media/...) */
const imageSrc: Check<string> = (v, label) =>
  typeof v === 'string' && /^\/(images|media)\/[A-Za-z0-9._\-/]+$/.test(v) && !v.includes('..')
    ? v
    : fail(label, 'chưa chọn ảnh hoặc đường dẫn ảnh không hợp lệ')

const position: Check<string> = (v, label) => {
  if (v === undefined || v === '') return '50% 50%'
  const m = typeof v === 'string' ? /^(\d{1,3})% (\d{1,3})%$/.exec(v) : null
  return m && +m[1] <= 100 && +m[2] <= 100 ? (v as string) : fail(label, 'dạng "x% y%" (0–100)')
}

const time: Check<string> = (v, label) =>
  typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : fail(label, 'dạng HH:mm, vd. 08:00')

/** Link ngoài: chỉ https, giới hạn tên miền để không nhúng/chuyển hướng tới trang lạ */
function url(hosts: string[]): Check<string> {
  return (v, label) => {
    let u: URL
    try {
      u = new URL(String(v ?? '').trim())
    } catch {
      return fail(label, 'đường link không hợp lệ')
    }
    const host = u.hostname.replace(/^www\./, '')
    if (u.protocol !== 'https:') return fail(label, 'phải bắt đầu bằng https://')
    if (!hosts.some((h) => host === h || host.endsWith(`.${h}`))) return fail(label, `chỉ chấp nhận link ${hosts.join(', ')}`)
    return u.toString()
  }
}

type Shape = Record<string, [Check<unknown>, string]>
type Out<S extends Shape> = { [K in keyof S]: ReturnType<S[K][0]> }

/** Đối tượng: chỉ giữ các trường khai báo (bỏ trường lạ), bỏ trường undefined */
function obj<S extends Shape>(shape: S): Check<Out<S>> {
  return (v, label) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return fail(label, 'dữ liệu không hợp lệ')
    const src = v as Record<string, unknown>
    const out: Record<string, unknown> = {}
    for (const [key, [check, name]] of Object.entries(shape)) {
      const val = check(src[key], `${label} › ${name}`)
      if (val !== undefined) out[key] = val
    }
    return out as Out<S>
  }
}

function list<T>(item: Check<T>, opts: { max: number; min?: number; itemName: string; noun?: string }): Check<T[]> {
  return (v, label) => {
    if (!Array.isArray(v)) return fail(label, 'dữ liệu không hợp lệ')
    if (v.length > opts.max) return fail(label, `tối đa ${opts.max} ${opts.noun ?? 'mục'}`)
    if (v.length < (opts.min ?? 0)) return fail(label, `cần ít nhất ${opts.min} ${opts.noun ?? 'mục'}`)
    // Cờ ẩn khỏi trang chủ (lib/cms/visibility.ts) – giữ cho mọi mục danh sách
    const out = v.map((x, i) => {
      const it = item(x, `${label} › ${opts.itemName} ${i + 1}`)
      return it && typeof it === 'object' && (x as { hidden?: unknown })?.hidden === true ? { ...it, hidden: true } : it
    })
    const ids = out.map((x) => (x as { id?: string }).id).filter(Boolean)
    if (new Set(ids).size !== ids.length) return fail(label, 'có mục bị trùng mã')
    return out
  }
}

const imageRef = (withPosition: boolean) =>
  obj({
    src: [imageSrc, 'Ảnh'],
    alt: [text({ max: 250, required: true }), 'Mô tả ảnh (alt)'],
    ...(withPosition ? { position: [position, 'Tâm ảnh'] } : {}),
  } as Shape) as Check<{ src: string; alt: string; position?: string }>

const textItem = (titleMax: number, descMax: number) =>
  obj({
    id: [id, 'Mã'],
    title: [text({ max: titleMax, required: true }), 'Tiêu đề'],
    desc: [text({ max: descMax }), 'Mô tả'],
  })

const siteSchema: Check<Content['site']> = (v, label) => {
  const s = obj({
    name: [text({ max: 80, required: true }), 'Tên tiệm'],
    brand: [text({ max: 40, required: true }), 'Tên ngắn (logo)'],
    tagline: [text({ max: 60, required: true }), 'Dòng phụ logo'],
    owner: [text({ max: 40, required: true }), 'Chủ tiệm'],
    area: [text({ max: 80, required: true }), 'Khu vực'],
    phone: [(x, l) => (typeof x === 'string' && /^0\d{9}$/.test(x.replace(/\s/g, '')) ? x.replace(/\s/g, '') : fail(l, '10 số, bắt đầu bằng 0')), 'Số điện thoại'],
    phoneDisplay: [text({ max: 20, required: true }), 'SĐT hiển thị'],
    links: [
      obj({
        zalo: [url(['zalo.me']), 'Zalo'],
        facebook: [url(['facebook.com', 'fb.com']), 'Facebook'],
        messenger: [url(['m.me', 'messenger.com']), 'Messenger'],
        maps: [url(['maps.app.goo.gl', 'goo.gl', 'google.com', 'maps.google.com']), 'Link Google Maps'],
        mapEmbed: [url(['google.com', 'maps.google.com']), 'Link nhúng bản đồ'],
      }),
      'Liên kết',
    ],
    hours: [
      obj({
        open: [time, 'Giờ mở cửa'],
        close: [time, 'Giờ đóng cửa'],
        label: [text({ max: 80, required: true }), 'Dòng giờ mở cửa hiển thị'],
      }),
      'Giờ mở cửa',
    ],
  })(v, label)
  if (s.hours.open >= s.hours.close) fail(`${label} › Giờ mở cửa`, 'giờ mở phải trước giờ đóng')
  // Link gọi luôn sinh từ SĐT để không lệch nhau
  return { ...s, links: { tel: `tel:${s.phone}`, ...s.links } } as Content['site']
}

const priceItem = obj({
  id: [id, 'Mã'],
  name: [text({ max: 100, required: true }), 'Tên dịch vụ'],
  // Giá phải lớn hơn 0 (khách yêu cầu 03/12) – dòng mới thêm có giá 0 → bắt admin nhập giá trước khi lưu
  price: [(v, l) => (typeof v === 'number' && Number.isInteger(v) && v <= 0 ? fail(l, 'phải lớn hơn 0đ') : int(1, 100_000_000)(v, l)), 'Giá'],
  from: [bool, 'Hiện chữ "từ"'],
  unit: [optText(12), 'Đơn vị'],
})

const priceGroup = obj({
  id: [id, 'Mã'],
  title: [optText(40), 'Tên nhóm con'],
  items: [list(priceItem, { max: 30, itemName: 'Dòng', noun: 'dòng' }), 'Danh sách giá'],
})

/** Ảnh dịch vụ / danh mục giá (không bắt buộc) + cờ "Ảnh minh hoạ" */
const serviceImage = (x: unknown, l: string) =>
  x ? { ...imageRef(true)(x, l), ...((x as { illustrative?: unknown }).illustrative === true ? { illustrative: true } : {}) } : undefined

/** Dịch vụ carousel: danh sách tự do (thêm / sửa / xoá / đổi thứ tự), trang chủ hiện đúng 5 mục (lib/cms/visibility.ts) */
const servicesSchema: Check<Content['services']> = (v, label) => {
  const s = obj({
    title: [text({ max: 80, required: true }), 'Tiêu đề section'],
    items: [
      list(
        obj({
          id: [id, 'Mã'],
          name: [text({ max: 60, required: true }), 'Tên dịch vụ'],
          desc: [text({ max: 300, required: true }), 'Mô tả'],
          tags: [list(text({ max: 30, required: true }), { max: 6, itemName: 'Hạng mục' }), 'Hạng mục'],
          image: [serviceImage, 'Ảnh'],
        }),
        { min: 1, max: 12, itemName: 'Dịch vụ', noun: 'dịch vụ' },
      ),
      'Dịch vụ',
    ],
  })(v, label)
  return {
    title: s.title,
    items: s.items.map((it, i) => ({ ...it, order: i + 1 })),
  } as Content['services']
}

/**
 * Trước – sau: danh mục (tab) riêng của section – admin thêm / sửa / xoá (khách yêu cầu 03/12) – và các ca gắn `categoryId`.
 * Ca dạng cũ (`serviceId`, vd. khôi phục từ Thùng rác) được đổi sang `categoryId`; ca trỏ tới danh mục không còn → báo lỗi.
 */
const caseItem = obj({
  id: [id, 'Mã'],
  categoryId: [id, 'Danh mục'],
  condition: [text({ max: 80, required: true }), 'Tình trạng ban đầu'],
  solution: [text({ max: 60, required: true }), 'Dịch vụ thực hiện'],
  before: [imageRef(false), 'Ảnh trước'],
  after: [imageRef(false), 'Ảnh sau'],
})
const beforeAfterSchema: Check<Content['beforeAfter']> = (v, label) => {
  const src = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  const cases = Array.isArray(src.cases)
    ? src.cases.map((c) => (c && typeof c === 'object' && !('categoryId' in c) && 'serviceId' in c ? { ...c, categoryId: (c as { serviceId: unknown }).serviceId } : c))
    : src.cases
  const out = obj({
    title: [text({ max: 80, required: true }), 'Tiêu đề'],
    categories: [
      list(obj({ id: [id, 'Mã'], name: [text({ max: 40, required: true }), 'Tên danh mục'] }), { min: 1, max: 10, itemName: 'Danh mục', noun: 'danh mục' }),
      'Danh mục',
    ],
    cases: [list(caseItem, { max: 40, itemName: 'Ca' }), 'Các ca'],
  })({ ...src, cases }, label) as unknown as Content['beforeAfter']
  const ids = new Set(out.categories.map((c) => c.id))
  out.cases.forEach((c, i) => {
    if (!ids.has(c.categoryId)) fail(`${label} › Các ca › Ca ${i + 1}`, 'thuộc danh mục đã bị xoá – khôi phục danh mục đó hoặc chọn danh mục khác cho ca này')
  })
  return out
}

const SCHEMAS: { [K in SectionKey]: Check<Content[K]> } = {
  site: siteSchema,
  hero: obj({
    titleTop: [text({ max: 30, required: true }), 'Tiêu đề dòng 1'],
    titleScript: [text({ max: 30, required: true }), 'Tiêu đề dòng 2 (chữ uốn)'],
    desc: [text({ max: 300, required: true }), 'Mô tả'],
    ctaLabel: [text({ max: 30, required: true }), 'Chữ trên nút đặt lịch'],
    slides: [
      list(
        obj({
          id: [id, 'Mã'],
          src: [imageSrc, 'Ảnh'],
          alt: [text({ max: 250, required: true }), 'Mô tả ảnh (alt)'],
          title: [text({ max: 40, required: true }), 'Nhãn ngắn'],
          caption: [text({ max: 80 }), 'Chú thích'],
          position: [position, 'Tâm ảnh'],
        }),
        { min: 1, max: 8, itemName: 'Ảnh', noun: 'ảnh' },
      ),
      'Ảnh slider',
    ],
  }) as Check<Content['hero']>,
  about: obj({
    titleTop: [text({ max: 60, required: true }), 'Tiêu đề dòng 1'],
    titleMain: [text({ max: 40, required: true }), 'Tiêu đề dòng 2'],
    desc: [text({ max: 500, required: true, multiline: true }), 'Mô tả'],
    image: [imageRef(false), 'Ảnh mảnh ghép'],
    usps: [list(textItem(60, 140), { max: 6, itemName: 'Điểm mạnh' }), 'Điểm mạnh'],
  }) as Check<Content['about']>,
  services: servicesSchema,
  pricing: obj({
    title: [text({ max: 30, required: true }), 'Tiêu đề'],
    demo: [bool, 'Giá mẫu'],
    // Danh mục (tab) bảng giá – admin thêm / sửa / xoá (khách yêu cầu 03/12)
    categories: [
      list(
        obj({
          id: [id, 'Mã'],
          name: [text({ max: 40, required: true }), 'Tên danh mục'],
          image: [serviceImage, 'Ảnh'],
          groups: [list(priceGroup, { max: 6, itemName: 'Nhóm con', noun: 'nhóm con' }), 'Nhóm con'],
        }),
        { min: 1, max: 10, itemName: 'Danh mục', noun: 'danh mục' },
      ),
      'Danh mục',
    ],
  }) as Check<Content['pricing']>,
  beforeAfter: beforeAfterSchema,
  promotions: obj({
    title: [text({ max: 80, required: true }), 'Tiêu đề'],
    desc: [text({ max: 300 }), 'Mô tả'],
    items: [
      list(
        obj({
          id: [id, 'Mã'],
          highlight: [text({ max: 12, required: true }), 'Giá trị nổi bật'],
          title: [text({ max: 40, required: true }), 'Tên ưu đãi'],
          desc: [text({ max: 200, required: true }), 'Nội dung'],
          serviceId: [serviceId, 'Dịch vụ áp dụng'],
          note: [text({ max: 80 }), 'Ghi chú'],
        }),
        { max: 6, itemName: 'Ưu đãi' },
      ),
      'Danh sách ưu đãi',
    ],
  }) as Check<Content['promotions']>,
  gallery: obj({
    title: [text({ max: 40, required: true }), 'Tiêu đề'],
    subtitle: [text({ max: 40 }), 'Dòng phụ'],
    eyebrow: [text({ max: 40 }), 'Nhãn nhỏ'],
    desc: [text({ max: 200 }), 'Mô tả'],
    ctaLabel: [text({ max: 40, required: true }), 'Chữ trên nút'],
    items: [
      list(
        obj({
          id: [id, 'Mã'],
          src: [imageSrc, 'Ảnh'],
          alt: [text({ max: 250, required: true }), 'Mô tả ảnh (alt)'],
          caption: [text({ max: 60, required: true }), 'Chú thích'],
          position: [position, 'Tâm ảnh'],
        }),
        { max: 16, itemName: 'Ảnh', noun: 'ảnh' },
      ),
      'Ảnh',
    ],
  }) as Check<Content['gallery']>,
  booking: obj({
    title: [text({ max: 80, required: true }), 'Tiêu đề'],
    desc: [text({ max: 300 }), 'Mô tả'],
    steps: [list(textItem(60, 100), { min: 1, max: 5, itemName: 'Bước', noun: 'bước' }), 'Các bước'],
  }) as Check<Content['booking']>,
  contact: obj({
    title: [text({ max: 80, required: true }), 'Tiêu đề'],
    desc: [text({ max: 300 }), 'Mô tả'],
    footerDesc: [text({ max: 400 }), 'Giới thiệu ở chân trang'],
    footerNote: [text({ max: 140 }), 'Ghi chú cuối trang'],
  }) as Check<Content['contact']>,
}

/** Kiểm tra + chuẩn hoá dữ liệu một tab. Ném ValidationError kèm thông báo tiếng Việt */
export function validateSection<K extends SectionKey>(key: K, value: unknown, sectionLabel: string): Content[K] {
  const out = SCHEMAS[key](value, sectionLabel)
  // Mỗi danh sách hiện đúng số mục mặc định: mục dư tự ẩn; thiếu mục hiện (còn mục đang ẩn) → bắt admin chọn
  const missing = normalizeShown(key, { [key]: out } as unknown as Content)
  if (missing.length) {
    const m = missing[0]
    const where = m.group ? ` (${defaultServices.find((s) => s.id === m.group)?.name ?? m.group})` : ''
    fail(
      `${sectionLabel}${where}`,
      `trang chủ cần hiện đúng ${m.limit} mục, đang chọn ${m.shown}. Bấm biểu tượng con mắt ở mục đang ẩn để chọn thêm.`,
    )
  }
  return out
}

/** Số phần tử tối thiểu của danh sách (chặn xoá mềm làm hỏng bố cục, vd. slider cần ≥ 1 ảnh) */
export const LIST_MIN: Record<string, number> = {
  'hero.slides': 1,
  'services.items': 1,
  'pricing.categories': 1,
  'beforeAfter.categories': 1,
  'booking.steps': 1,
}
