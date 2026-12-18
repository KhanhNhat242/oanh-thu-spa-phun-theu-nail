import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { MediaRepository, StoredMedia } from './media.repository.js';
import { MEDIA_MODEL } from './mongo.schemas.js';

type Doc = Record<string, any>;

/** Ảnh nén ≤ 1920px WebP thường vài trăm KB – nằm gọn trong 1 bản ghi (giới hạn 16MB), không cần GridFS */
@Injectable()
export class MongoMediaRepository implements MediaRepository {
  constructor(@InjectModel(MEDIA_MODEL) private readonly media: Model<Doc>) {}

  async insert(m: StoredMedia): Promise<void> {
    await this.media.create({ _id: m.name, data: m.data, size: m.data.length, createdAt: m.createdAt });
  }

  async get(name: string): Promise<Buffer | null> {
    const d = await this.media.findById(name, { data: 1 }).lean<Doc>().exec();
    if (!d?.data) return null;
    // lean() trả về Binary của driver MongoDB – lấy lại Buffer
    const data = d.data as { buffer?: Uint8Array } | Buffer;
    return Buffer.isBuffer(data) ? data : Buffer.from(data.buffer ?? []);
  }

  async listNames(): Promise<string[]> {
    const docs = await this.media.find({}, { _id: 1 }).sort({ createdAt: -1 }).lean<Doc[]>().exec();
    return docs.map((d) => d._id as string);
  }

  async deleteUnused(keep: Set<string>, before: Date): Promise<number> {
    const res = await this.media.deleteMany({ _id: { $nin: [...keep] }, createdAt: { $lt: before } }).exec();
    return res.deletedCount;
  }
}
