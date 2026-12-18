import type { MediaRepository, StoredMedia } from './media.repository.js';

/** Kho ảnh trong bộ nhớ – dùng cho test (cùng hành vi với MongoMediaRepository) */
export class InMemoryMediaRepository implements MediaRepository {
  items = new Map<string, StoredMedia>();

  async insert(m: StoredMedia) {
    if (this.items.has(m.name)) throw new Error(`Ảnh ${m.name} đã tồn tại`);
    this.items.set(m.name, { name: m.name, data: Buffer.from(m.data), createdAt: new Date(m.createdAt) });
  }

  async get(name: string) {
    const m = this.items.get(name);
    return m ? Buffer.from(m.data) : null;
  }

  async listNames() {
    return [...this.items.values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map((m) => m.name);
  }

  async deleteUnused(keep: Set<string>, before: Date) {
    let removed = 0;
    for (const m of this.items.values()) {
      if (!keep.has(m.name) && m.createdAt < before) {
        this.items.delete(m.name);
        removed++;
      }
    }
    return removed;
  }
}
