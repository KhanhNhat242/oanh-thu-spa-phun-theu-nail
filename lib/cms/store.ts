/**
 * Lưu trữ CMS bằng file JSON trên server (REQUIREMENTS 7.4) – CHỈ import từ code chạy trên server.
 * - content/content.json : nội dung + số phiên bản
 * - content/trash.json   : thùng rác (xoá mềm, giữ 30 ngày)
 * - content/uploads/     : ảnh admin tải lên (phục vụ qua /media/...)
 * - content/bookings.json: lịch hẹn khách gửi (lib/cms/bookings.ts)
 * Mọi thao tác ghi xếp hàng qua `exclusive()` (lib/cms/fs.ts) để 2 request ghi cùng lúc không đè nhau.
 * Muốn chuyển sang database: chỉ cần thay file này, giữ nguyên chữ ký hàm.
 */
import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { describeBooking, isBookingExpired, readBookings, writeBookings } from './bookings'
import { CmsError, DAY, ROOT, exclusive, readJson, writeJson } from './fs'
import { buildDefaultContent, upgradeLegacyBeforeAfter, upgradeLegacyPricing } from './defaults'
import { describeItem, getList, listSection, trashBlocker } from './lists'
import { LIST_MIN, ValidationError, validateSection } from './schema'
import { refillAfterRemove, shownIds } from './visibility'
import { BOOKINGS_LIST, SECTION_KEYS, SECTION_LABELS, TRASH_RETENTION_DAYS, type AdminSnapshot, type Booking, type Content, type SectionKey, type StoredContent, type TrashEntry } from './types'

const CONTENT_FILE = path.join(ROOT, 'content.json')
const TRASH_FILE = path.join(ROOT, 'trash.json')
export const UPLOAD_DIR = path.join(ROOT, 'uploads')

export { CmsError }

/**
 * Đọc nội dung; chưa có file → dùng mặc định từ data/*.ts.
 * Ghép từng tab với mặc định để file cũ vẫn chạy khi code thêm trường mới.
 */
export async function readStored(): Promise<StoredContent> {
  const stored = await readJson<StoredContent>(CONTENT_FILE)
  const defaults = buildDefaultContent()
  if (!stored) return { revision: 0, updatedAt: new Date(0).toISOString(), content: defaults }
  const content = {} as Record<SectionKey, unknown>
  for (const key of SECTION_KEYS) {
    let saved = stored.content?.[key] as unknown as Record<string, unknown> | undefined
    // Bảng giá dạng cũ (theo 5 mã dịch vụ) → danh mục; ghi lại theo dạng mới ở lần lưu kế tiếp
    if (key === 'pricing' && saved) saved = upgradeLegacyPricing(saved, stored.content?.services?.items) as Record<string, unknown>
    if (key === 'beforeAfter' && saved) saved = upgradeLegacyBeforeAfter(saved, stored.content?.services?.items)
    content[key] = saved ? { ...defaults[key], ...saved } : defaults[key]
  }
  return { ...stored, content: content as unknown as Content }
}

export async function readContent(): Promise<Content> {
  return (await readStored()).content
}

async function writeStored(content: Content, prevRevision: number): Promise<StoredContent> {
  const next: StoredContent = { revision: prevRevision + 1, updatedAt: new Date().toISOString(), content }
  await writeJson(CONTENT_FILE, next)
  return next
}

async function readTrashRaw(): Promise<TrashEntry[]> {
  return (await readJson<TrashEntry[]>(TRASH_FILE)) ?? []
}

const newestFirst = (a: TrashEntry, b: TrashEntry) => b.deletedAt.localeCompare(a.deletedAt)

async function snapshot(stored?: StoredContent, trash?: TrashEntry[], bookings?: Booking[]): Promise<AdminSnapshot> {
  const s = stored ?? (await readStored())
  const t = trash ?? (await readTrashRaw())
  const b = bookings ?? (await readBookings())
  return { revision: s.revision, content: s.content, trash: [...t].sort(newestFirst), bookings: b }
}

/** Dữ liệu cho trang quản trị – dọn mục quá hạn trước khi trả về */
export async function getAdminSnapshot(): Promise<AdminSnapshot> {
  await purgeExpired()
  return snapshot()
}

/**
 * Lưu một tab (có thể gồm nhiều phần nội dung, vd. tab Thông tin tiệm = site + contact) trong MỘT lần ghi.
 * `revision` khác bản trên đĩa → có người/tab khác vừa lưu, không ghi đè.
 */
export function saveSections(patch: Partial<Record<SectionKey, unknown>>, revision: number): Promise<AdminSnapshot> {
  return exclusive(async () => {
    const keys = Object.keys(patch ?? {}) as SectionKey[]
    if (!keys.length || keys.some((k) => !SECTION_KEYS.includes(k))) throw new CmsError('Mục nội dung không hợp lệ.')
    const stored = await readStored()
    if (stored.revision !== revision) {
      throw new CmsError('Nội dung vừa được lưu ở một cửa sổ khác. Hãy tải lại trang để lấy bản mới nhất rồi sửa tiếp.')
    }
    const next = { ...stored.content }
    // Kiểm tra hết rồi mới ghi – một phần lỗi thì không phần nào được lưu
    for (const k of keys) (next as Record<SectionKey, unknown>)[k] = validateSection(k, patch[k], SECTION_LABELS[k])
    return snapshot(await writeStored(next, stored.revision))
  })
}

/** Xoá mềm: gỡ phần tử khỏi nội dung đã lưu và đưa vào thùng rác */
export function trashItem(listKey: string, itemId: string): Promise<AdminSnapshot> {
  return exclusive(async () => {
    const section = listSection(listKey)
    const stored = await readStored()
    const content = structuredClone(stored.content)
    const list = section ? getList(content, listKey) : null
    if (!section || !list) throw new CmsError('Không tìm thấy danh sách chứa mục này. Hãy tải lại trang.')
    const index = list.findIndex((it) => it.id === itemId)
    if (index < 0) throw new CmsError('Mục này không còn trong nội dung đã lưu. Hãy tải lại trang.')
    const min = LIST_MIN[listKey] ?? 0
    if (list.length <= min) throw new CmsError(`Cần giữ lại ít nhất ${min} mục ở danh sách này.`)
    const blocked = trashBlocker(content, listKey, itemId)
    if (blocked) throw new CmsError(blocked)

    const wasShown = shownIds(listKey, list).has(itemId)
    const [item] = list.splice(index, 1)
    // Gỡ mục đang hiện → mục ẩn đầu tiên cùng nhóm lên thay (trang chủ luôn đủ số mục mặc định)
    refillAfterRemove(listKey, list, item, wasShown)
    const now = Date.now()
    const entry: TrashEntry = {
      id: randomUUID(),
      list: listKey,
      index,
      item,
      ...describeItem(stored.content, listKey, item),
      section,
      deletedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + TRASH_RETENTION_DAYS * DAY).toISOString(),
    }
    const trash = [entry, ...(await readTrashRaw())]
    // Ghi thùng rác trước: nếu lỗi giữa chừng thì mục vẫn còn trong nội dung, không bị mất
    await writeJson(TRASH_FILE, trash)
    const next = await writeStored(content, stored.revision)
    return snapshot(next, trash)
  })
}

/** Xoá mềm một lịch hẹn: chuyển sang Thùng rác (giữ 30 ngày, nhưng không quá hạn tự xoá 90 ngày của lịch hẹn) */
export function trashBooking(bookingId: string): Promise<AdminSnapshot> {
  return exclusive(async () => {
    const bookings = await readBookings()
    const index = bookings.findIndex((b) => b.id === bookingId)
    if (index < 0) throw new CmsError('Lịch hẹn này không còn. Hãy tải lại danh sách.')
    const [item] = bookings.splice(index, 1)
    const now = Date.now()
    const entry: TrashEntry = {
      id: randomUUID(),
      list: BOOKINGS_LIST,
      index,
      item: item as unknown as TrashEntry['item'],
      ...describeBooking(item),
      section: 'booking',
      deletedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + TRASH_RETENTION_DAYS * DAY).toISOString(),
    }
    const trash = [entry, ...(await readTrashRaw())]
    await writeJson(TRASH_FILE, trash)
    await writeBookings(bookings)
    return snapshot(undefined, trash, bookings)
  })
}

/** Khôi phục về đúng vị trí cũ (hoặc cuối danh sách nếu danh sách đã ngắn đi) */
export function restoreItem(trashId: string): Promise<AdminSnapshot> {
  return exclusive(async () => {
    const trash = await readTrashRaw()
    const entry = trash.find((t) => t.id === trashId)
    if (!entry) throw new CmsError('Mục này không còn trong thùng rác (có thể đã quá hạn 30 ngày).')
    if (entry.list === BOOKINGS_LIST) {
      const bookings = await readBookings()
      const item = entry.item as unknown as Booking
      if (!bookings.some((b) => b.id === item.id)) bookings.push(item)
      bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      const rest = trash.filter((t) => t.id !== trashId)
      await writeBookings(bookings)
      await writeJson(TRASH_FILE, rest)
      return snapshot(undefined, rest, bookings)
    }
    const stored = await readStored()
    const content = structuredClone(stored.content)
    const list = getList(content, entry.list)
    if (!list) {
      throw new CmsError('Nhóm giá chứa dòng này đã bị xoá. Hãy khôi phục nhóm giá đó trước, rồi khôi phục dòng này.')
    }
    if (list.some((it) => it.id === entry.item.id)) throw new CmsError('Mục này đã có trong nội dung.')
    list.splice(Math.min(entry.index, list.length), 0, entry.item)
    try {
      validateSection(entry.section, content[entry.section], SECTION_LABELS[entry.section])
    } catch (e) {
      if (e instanceof ValidationError) throw new CmsError(`Không khôi phục được – ${e.message}`)
      throw e
    }
    const rest = trash.filter((t) => t.id !== trashId)
    const next = await writeStored(content, stored.revision)
    await writeJson(TRASH_FILE, rest)
    return snapshot(next, rest)
  })
}

/** Xoá vĩnh viễn một mục (hoặc tất cả khi `trashId` = null) */
export function purgeTrash(trashId: string | null): Promise<AdminSnapshot> {
  return exclusive(async () => {
    const trash = await readTrashRaw()
    const rest = trashId ? trash.filter((t) => t.id !== trashId) : []
    await writeJson(TRASH_FILE, rest)
    await cleanupUploads()
    return snapshot(undefined, rest)
  })
}

/**
 * Tự xoá vĩnh viễn: mục trong thùng rác quá 30 ngày, lịch hẹn (kể cả lịch đang nằm trong thùng rác)
 * quá 90 ngày sau ngày hẹn. Trả về số mục đã xoá.
 */
export function purgeExpired(now = Date.now()): Promise<number> {
  return exclusive(async () => {
    let removed = 0
    const bookings = await readBookings()
    const keep = bookings.filter((b) => !isBookingExpired(b, now))
    if (keep.length !== bookings.length) {
      await writeBookings(keep)
      removed += bookings.length - keep.length
    }
    const trash = await readTrashRaw()
    const rest = trash.filter((t) => Date.parse(t.expiresAt) > now && !(t.list === BOOKINGS_LIST && isBookingExpired(t.item as unknown as Booking, now)))
    if (rest.length !== trash.length) {
      await writeJson(TRASH_FILE, rest)
      await cleanupUploads()
      removed += trash.length - rest.length
    }
    return removed
  })
}

/**
 * Xoá ảnh tải lên không còn được dùng ở nội dung lẫn thùng rác.
 * Chừa ảnh mới tải trong 24 giờ – có thể đang nằm trong bản nháp chưa lưu.
 */
async function cleanupUploads() {
  let files: string[]
  try {
    files = await fs.readdir(UPLOAD_DIR)
  } catch {
    return
  }
  const refs = JSON.stringify([await readJson(CONTENT_FILE), await readTrashRaw()])
  const used = new Set([...refs.matchAll(/\/media\/([A-Za-z0-9._-]+)/g)].map((m) => m[1]))
  const now = Date.now()
  await Promise.all(
    files
      .filter((f) => !used.has(f))
      .map(async (f) => {
        const file = path.join(UPLOAD_DIR, f)
        const stat = await fs.stat(file)
        if (now - stat.mtimeMs > DAY) await fs.unlink(file)
      }),
  )
}

/** Kho ảnh để admin chọn lại: ảnh đã chọn lọc trong public/images/site + ảnh đã tải lên */
export async function listImageLibrary(): Promise<{ src: string; uploaded: boolean }[]> {
  const out: { src: string; uploaded: boolean }[] = []
  const IMG = /\.(jpe?g|png|webp)$/i
  async function walk(dir: string, url: string) {
    let entries: import('node:fs').Dirent[]
    try {
      entries = await fs.readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      if (e.isDirectory()) await walk(path.join(dir, e.name), `${url}/${e.name}`)
      else if (IMG.test(e.name)) out.push({ src: `${url}/${e.name}`, uploaded: false })
    }
  }
  try {
    const uploads = await fs.readdir(UPLOAD_DIR, { withFileTypes: true })
    const stats = await Promise.all(uploads.filter((e) => e.isFile() && IMG.test(e.name)).map(async (e) => ({ e, t: (await fs.stat(path.join(UPLOAD_DIR, e.name))).mtimeMs })))
    stats.sort((a, b) => b.t - a.t).forEach(({ e }) => out.push({ src: `/media/${e.name}`, uploaded: true }))
  } catch {
    // chưa có ảnh tải lên
  }
  await walk(path.join(process.cwd(), 'public', 'images', 'site'), '/images/site')
  return out
}
