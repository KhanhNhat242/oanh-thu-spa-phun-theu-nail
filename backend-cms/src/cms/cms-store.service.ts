/**
 * Nội dung CMS + Thùng rác (REQUIREMENTS 7.4 – C2, C4, C5) – chuyển từ lib/cms/store.ts của repo frontend,
 * lớp lưu trữ đổi từ file JSON sang MongoDB (CmsRepository).
 * Mọi thao tác ghi xếp hàng qua WriteQueue để 2 request ghi cùng lúc không đè nhau.
 */
import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { describeBooking, isBookingExpired, bookingExpiresAt } from './domain/booking-rules.js';
import { buildDefaultContent, upgradeLegacyBeforeAfter, upgradeLegacyPricing } from './domain/defaults.js';
import { CmsError, DAY } from './domain/errors.js';
import { WriteQueue } from './domain/exclusive.js';
import { describeItem, getList, listSection, trashBlocker } from './domain/lists.js';
import { LIST_MIN, ValidationError, validateSection } from './domain/schema.js';
import {
  BOOKINGS_LIST,
  SECTION_KEYS,
  SECTION_LABELS,
  TRASH_RETENTION_DAYS,
  type AdminSnapshot,
  type Booking,
  type Content,
  type SectionKey,
  type StoredContent,
  type TrashEntry,
} from './domain/types.js';
import { refillAfterRemove, shownIds } from './domain/visibility.js';
import { CMS_REPOSITORY, type CmsRepository } from './persistence/cms.repository.js';
import { UploadsService } from './uploads.service.js';

const CONFLICT_MESSAGE = 'Nội dung vừa được lưu ở một cửa sổ khác. Hãy tải lại trang để lấy bản mới nhất rồi sửa tiếp.';

@Injectable()
export class CmsStoreService {
  constructor(
    @Inject(CMS_REPOSITORY) private readonly repo: CmsRepository,
    private readonly queue: WriteQueue,
    private readonly uploads: UploadsService,
  ) {}

  /**
   * Đọc nội dung; chưa có bản ghi → dùng mặc định từ seed.
   * Ghép từng phần với mặc định để bản ghi cũ vẫn chạy khi code thêm trường mới.
   */
  async readStored(): Promise<StoredContent> {
    const stored = await this.repo.getContent();
    const defaults = buildDefaultContent();
    if (!stored) return { revision: 0, updatedAt: new Date(0).toISOString(), content: defaults };
    const content = {} as Record<SectionKey, unknown>;
    for (const key of SECTION_KEYS) {
      let saved = stored.content?.[key] as unknown as Record<string, unknown> | undefined;
      // Bảng giá / Trước – sau dạng cũ (theo 5 mã dịch vụ) → danh mục; ghi lại dạng mới ở lần lưu kế tiếp
      if (key === 'pricing' && saved) saved = upgradeLegacyPricing(saved, stored.content?.services?.items) as Record<string, unknown>;
      if (key === 'beforeAfter' && saved) saved = upgradeLegacyBeforeAfter(saved, stored.content?.services?.items);
      content[key] = saved ? { ...defaults[key], ...saved } : defaults[key];
    }
    return { ...stored, content: content as unknown as Content };
  }

  async readContent(): Promise<Content> {
    return (await this.readStored()).content;
  }

  private async writeStored(content: Content, prevRevision: number): Promise<StoredContent> {
    const next: StoredContent = { revision: prevRevision + 1, updatedAt: new Date().toISOString(), content };
    if (!(await this.repo.saveContent(next, prevRevision))) throw new CmsError(CONFLICT_MESSAGE, 409);
    return next;
  }

  private async snapshot(stored?: StoredContent): Promise<AdminSnapshot> {
    const [s, trash, bookings] = await Promise.all([stored ?? this.readStored(), this.repo.listTrash(), this.repo.listBookings()]);
    return { revision: s.revision, content: s.content, trash, bookings };
  }

  /** Dữ liệu cho trang quản trị – dọn mục quá hạn trước khi trả về */
  async getAdminSnapshot(): Promise<AdminSnapshot> {
    await this.purgeExpired();
    return this.snapshot();
  }

  /**
   * Lưu một tab (có thể gồm nhiều phần nội dung, vd. tab Thông tin tiệm = site + contact) trong MỘT lần ghi.
   * `revision` khác bản trên database → có người / tab khác vừa lưu, không ghi đè.
   */
  saveSections(patch: Partial<Record<SectionKey, unknown>>, revision: number): Promise<AdminSnapshot> {
    return this.queue.run(async () => {
      const keys = Object.keys(patch ?? {}) as SectionKey[];
      if (!keys.length || keys.some((k) => !SECTION_KEYS.includes(k))) throw new CmsError('Mục nội dung không hợp lệ.');
      const stored = await this.readStored();
      if (stored.revision !== revision) throw new CmsError(CONFLICT_MESSAGE, 409);
      const next = { ...stored.content };
      // Kiểm tra hết rồi mới ghi – một phần lỗi thì không phần nào được lưu
      for (const k of keys) (next as Record<SectionKey, unknown>)[k] = validateSection(k, patch[k], SECTION_LABELS[k]);
      return this.snapshot(await this.writeStored(next, stored.revision));
    });
  }

  /** Xoá mềm: gỡ phần tử khỏi nội dung đã lưu và đưa vào thùng rác */
  trashItem(listKey: string, itemId: string): Promise<AdminSnapshot> {
    return this.queue.run(async () => {
      const section = listSection(listKey);
      const stored = await this.readStored();
      const content = structuredClone(stored.content);
      const list = section ? getList(content, listKey) : null;
      if (!section || !list) throw new CmsError('Không tìm thấy danh sách chứa mục này. Hãy tải lại trang.', 404);
      const index = list.findIndex((it) => it.id === itemId);
      if (index < 0) throw new CmsError('Mục này không còn trong nội dung đã lưu. Hãy tải lại trang.', 404);
      const min = LIST_MIN[listKey] ?? 0;
      if (list.length <= min) throw new CmsError(`Cần giữ lại ít nhất ${min} mục ở danh sách này.`);
      const blocked = trashBlocker(content, listKey, itemId);
      if (blocked) throw new CmsError(blocked);

      const wasShown = shownIds(listKey, list).has(itemId);
      const [item] = list.splice(index, 1);
      // Gỡ mục đang hiện → mục ẩn đầu tiên cùng nhóm lên thay (trang chủ luôn đủ số mục mặc định)
      refillAfterRemove(listKey, list, item, wasShown);
      const now = Date.now();
      const entry: TrashEntry = {
        id: randomUUID(),
        list: listKey,
        index,
        item,
        ...describeItem(stored.content, listKey, item),
        section,
        deletedAt: new Date(now).toISOString(),
        expiresAt: new Date(now + TRASH_RETENTION_DAYS * DAY).toISOString(),
      };
      // Ghi thùng rác trước: nếu lỗi giữa chừng thì mục vẫn còn trong nội dung, không bị mất
      await this.repo.insertTrash(entry);
      try {
        return this.snapshot(await this.writeStored(content, stored.revision));
      } catch (e) {
        await this.repo.deleteTrash([entry.id]);
        throw e;
      }
    });
  }

  /** Xoá mềm một lịch hẹn: chuyển sang Thùng rác (giữ 30 ngày, nhưng không quá hạn tự xoá 90 ngày của lịch hẹn) */
  trashBooking(bookingId: string): Promise<AdminSnapshot> {
    return this.queue.run(async () => {
      const bookings = await this.repo.listBookings();
      const index = bookings.findIndex((b) => b.id === bookingId);
      if (index < 0) throw new CmsError('Lịch hẹn này không còn. Hãy tải lại danh sách.', 404);
      const item = bookings[index];
      const now = Date.now();
      const expires = Math.min(now + TRASH_RETENTION_DAYS * DAY, bookingExpiresAt(item.date));
      const entry: TrashEntry = {
        id: randomUUID(),
        list: BOOKINGS_LIST,
        index,
        item: item as unknown as TrashEntry['item'],
        ...describeBooking(item),
        section: 'booking',
        deletedAt: new Date(now).toISOString(),
        expiresAt: new Date(expires).toISOString(),
      };
      await this.repo.insertTrash(entry);
      await this.repo.deleteBookings([item.id]);
      return this.snapshot();
    });
  }

  /** Khôi phục về đúng vị trí cũ (hoặc cuối danh sách nếu danh sách đã ngắn đi) */
  restoreItem(trashId: string): Promise<AdminSnapshot> {
    return this.queue.run(async () => {
      const entry = await this.repo.findTrash(trashId);
      if (!entry) throw new CmsError('Mục này không còn trong thùng rác (có thể đã quá hạn 30 ngày).', 404);
      if (entry.list === BOOKINGS_LIST) {
        await this.repo.upsertBooking(entry.item as unknown as Booking);
        await this.repo.deleteTrash([trashId]);
        return this.snapshot();
      }
      const stored = await this.readStored();
      const content = structuredClone(stored.content);
      const list = getList(content, entry.list);
      if (!list) {
        throw new CmsError('Nhóm giá chứa dòng này đã bị xoá. Hãy khôi phục nhóm giá đó trước, rồi khôi phục dòng này.', 409);
      }
      if (list.some((it) => it.id === entry.item.id)) throw new CmsError('Mục này đã có trong nội dung.', 409);
      list.splice(Math.min(entry.index, list.length), 0, entry.item);
      try {
        validateSection(entry.section, content[entry.section], SECTION_LABELS[entry.section]);
      } catch (e) {
        if (e instanceof ValidationError) throw new CmsError(`Không khôi phục được – ${e.message}`);
        throw e;
      }
      const next = await this.writeStored(content, stored.revision);
      await this.repo.deleteTrash([trashId]);
      return this.snapshot(next);
    });
  }

  /** Xoá vĩnh viễn một mục (hoặc tất cả khi `trashId` = null) */
  purgeTrash(trashId: string | null): Promise<AdminSnapshot> {
    return this.queue.run(async () => {
      if (trashId && !(await this.repo.deleteTrash([trashId]))) {
        throw new CmsError('Mục này không còn trong thùng rác.', 404);
      }
      if (!trashId) await this.repo.deleteTrash('all');
      await this.cleanupUploads();
      return this.snapshot();
    });
  }

  /**
   * Tự xoá vĩnh viễn: mục trong thùng rác quá 30 ngày, lịch hẹn (kể cả lịch đang nằm trong thùng rác)
   * quá 90 ngày sau ngày hẹn. Trả về số mục đã xoá.
   */
  purgeExpired(now = Date.now()): Promise<number> {
    return this.queue.run(async () => {
      const bookings = await this.repo.listBookings();
      let removed = await this.repo.deleteBookings(bookings.filter((b) => isBookingExpired(b, now)).map((b) => b.id));
      const trash = await this.repo.listTrash();
      const expired = trash.filter(
        (t) => Date.parse(t.expiresAt) <= now || (t.list === BOOKINGS_LIST && isBookingExpired(t.item as unknown as Booking, now)),
      );
      if (expired.length) {
        removed += await this.repo.deleteTrash(expired.map((t) => t.id));
        await this.cleanupUploads();
      }
      return removed;
    });
  }

  /** Xoá ảnh tải lên không còn được dùng ở nội dung lẫn thùng rác */
  private async cleanupUploads() {
    const refs = JSON.stringify([await this.repo.getContent(), await this.repo.listTrash()]);
    const used = new Set([...refs.matchAll(/\/media\/([A-Za-z0-9._-]+)/g)].map((m) => m[1]));
    await this.uploads.removeUnused(used);
  }

  /** Kho ảnh để admin chọn lại: ảnh đã tải lên (mới nhất trước) + ảnh có sẵn của web trong nội dung mặc định */
  async listImageLibrary(): Promise<{ src: string; uploaded: boolean }[]> {
    const uploaded = (await this.uploads.list()).map((src) => ({ src, uploaded: true }));
    const builtIn = [...new Set([...JSON.stringify(buildDefaultContent()).matchAll(/"(\/images\/[^"]+)"/g)].map((m) => m[1]))];
    return [...uploaded, ...builtIn.map((src) => ({ src, uploaded: false }))];
  }
}
