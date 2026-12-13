import type { Booking, BookingStatus, StoredContent, TrashEntry } from '../domain/types.js';
import type { CmsRepository } from './cms.repository.js';

/** Lưu trữ trong bộ nhớ – dùng cho test (cùng hành vi với MongoCmsRepository) */
export class InMemoryCmsRepository implements CmsRepository {
  content: StoredContent | null = null;
  trash: TrashEntry[] = [];
  bookings: Booking[] = [];

  async getContent() {
    return this.content ? structuredClone(this.content) : null;
  }

  async saveContent(next: StoredContent, prevRevision: number) {
    if ((this.content?.revision ?? 0) !== prevRevision) return false;
    this.content = structuredClone(next);
    return true;
  }

  async listTrash() {
    return structuredClone(this.trash).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  }

  async findTrash(id: string) {
    const t = this.trash.find((x) => x.id === id);
    return t ? structuredClone(t) : null;
  }

  async insertTrash(entry: TrashEntry) {
    this.trash.push(structuredClone(entry));
  }

  async deleteTrash(ids: string[] | 'all') {
    const before = this.trash.length;
    this.trash = ids === 'all' ? [] : this.trash.filter((t) => !ids.includes(t.id));
    return before - this.trash.length;
  }

  async listBookings() {
    return structuredClone(this.bookings).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async countBookings() {
    return this.bookings.length;
  }

  async hasActiveDuplicate(b: Pick<Booking, 'phone' | 'date' | 'time' | 'serviceId'>) {
    return this.bookings.some(
      (x) => x.status !== 'cancelled' && x.phone === b.phone && x.date === b.date && x.time === b.time && x.serviceId === b.serviceId,
    );
  }

  async upsertBooking(b: Booking) {
    this.bookings = [...this.bookings.filter((x) => x.id !== b.id), structuredClone(b)];
  }

  async updateBookingStatus(id: string, status: BookingStatus, updatedAt: string) {
    const b = this.bookings.find((x) => x.id === id);
    if (!b) return null;
    Object.assign(b, { status, updatedAt });
    return structuredClone(b);
  }

  async deleteBookings(ids: string[]) {
    const before = this.bookings.length;
    this.bookings = this.bookings.filter((b) => !ids.includes(b.id));
    return before - this.bookings.length;
  }
}
