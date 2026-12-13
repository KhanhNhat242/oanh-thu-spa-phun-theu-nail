import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { Booking, BookingStatus, StoredContent, TrashEntry } from '../domain/types.js';
import type { CmsRepository } from './cms.repository.js';
import { BOOKING_MODEL, CONTENT_DOC_ID, CONTENT_MODEL, TRASH_MODEL } from './mongo.schemas.js';

type Doc = Record<string, any>;

const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : String(d));

function toTrash(d: Doc): TrashEntry {
  return {
    id: d._id,
    list: d.list,
    index: d.index,
    item: d.item,
    label: d.label,
    where: d.where,
    section: d.section,
    deletedAt: iso(d.deletedAt),
    expiresAt: iso(d.expiresAt),
  };
}

function toBooking(d: Doc): Booking {
  return {
    id: d._id,
    name: d.name,
    phone: d.phone,
    serviceId: d.serviceId,
    serviceName: d.serviceName,
    date: d.date,
    time: d.time,
    note: d.note ?? '',
    status: d.status,
    createdAt: iso(d.createdAt),
    updatedAt: iso(d.updatedAt),
  };
}

const isDuplicateKey = (e: unknown) => (e as { code?: number })?.code === 11000;

@Injectable()
export class MongoCmsRepository implements CmsRepository {
  constructor(
    @InjectModel(CONTENT_MODEL) private readonly contents: Model<Doc>,
    @InjectModel(TRASH_MODEL) private readonly trash: Model<Doc>,
    @InjectModel(BOOKING_MODEL) private readonly bookings: Model<Doc>,
  ) {}

  async getContent(): Promise<StoredContent | null> {
    const d = await this.contents.findById(CONTENT_DOC_ID).lean<Doc>().exec();
    return d ? { revision: d.revision, updatedAt: d.updatedAt, content: d.content } : null;
  }

  async saveContent(next: StoredContent, prevRevision: number): Promise<boolean> {
    try {
      // Lọc theo revision cũ: bản ghi đã đổi → không khớp → upsert chèn trùng _id → lỗi 11000 = xung đột
      const res = await this.contents
        .updateOne(
          { _id: CONTENT_DOC_ID, revision: prevRevision },
          { $set: { revision: next.revision, updatedAt: next.updatedAt, content: next.content } },
          { upsert: true },
        )
        .exec();
      return res.matchedCount === 1 || res.upsertedCount === 1;
    } catch (e) {
      if (isDuplicateKey(e)) return false;
      throw e;
    }
  }

  async listTrash(): Promise<TrashEntry[]> {
    const docs = await this.trash.find().sort({ deletedAt: -1 }).lean<Doc[]>().exec();
    return docs.map(toTrash);
  }

  async findTrash(id: string): Promise<TrashEntry | null> {
    const d = await this.trash.findById(id).lean<Doc>().exec();
    return d ? toTrash(d) : null;
  }

  async insertTrash(entry: TrashEntry): Promise<void> {
    const { id, deletedAt, expiresAt, ...rest } = entry;
    await this.trash.create({ _id: id, ...rest, deletedAt: new Date(deletedAt), expiresAt: new Date(expiresAt) });
  }

  async deleteTrash(ids: string[] | 'all'): Promise<number> {
    const filter = ids === 'all' ? {} : { _id: { $in: ids } };
    if (ids !== 'all' && !ids.length) return 0;
    return (await this.trash.deleteMany(filter).exec()).deletedCount;
  }

  async listBookings(): Promise<Booking[]> {
    const docs = await this.bookings.find().sort({ createdAt: -1 }).lean<Doc[]>().exec();
    return docs.map(toBooking);
  }

  countBookings(): Promise<number> {
    return this.bookings.estimatedDocumentCount().exec();
  }

  async hasActiveDuplicate(b: Pick<Booking, 'phone' | 'date' | 'time' | 'serviceId'>): Promise<boolean> {
    const found = await this.bookings
      .exists({ phone: b.phone, date: b.date, time: b.time, serviceId: b.serviceId, status: { $ne: 'cancelled' } })
      .exec();
    return Boolean(found);
  }

  async upsertBooking(b: Booking): Promise<void> {
    const { id, createdAt, updatedAt, ...rest } = b;
    await this.bookings
      .replaceOne({ _id: id }, { ...rest, createdAt: new Date(createdAt), updatedAt: new Date(updatedAt) }, { upsert: true })
      .exec();
  }

  async updateBookingStatus(id: string, status: BookingStatus, updatedAt: string): Promise<Booking | null> {
    const d = await this.bookings
      .findOneAndUpdate({ _id: id }, { $set: { status, updatedAt: new Date(updatedAt) } }, { returnDocument: 'after' })
      .lean<Doc>()
      .exec();
    return d ? toBooking(d) : null;
  }

  async deleteBookings(ids: string[]): Promise<number> {
    if (!ids.length) return 0;
    return (await this.bookings.deleteMany({ _id: { $in: ids } }).exec()).deletedCount;
  }
}
