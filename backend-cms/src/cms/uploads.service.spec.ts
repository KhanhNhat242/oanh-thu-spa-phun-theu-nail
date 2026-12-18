import sharp from 'sharp';
import { DAY } from './domain/errors.js';
import { InMemoryMediaRepository } from './persistence/in-memory-media.repository.js';
import { UploadsService } from './uploads.service.js';

const png = () => sharp({ create: { width: 40, height: 20, channels: 3, background: '#fff' } }).png().toBuffer();

describe('UploadsService', () => {
  it('saves the compressed image in the media repository and reads it back', async () => {
    const repo = new InMemoryMediaRepository();
    const uploads = new UploadsService(repo);
    const buffer = await png();
    const src = await uploads.save({ mimetype: 'image/png', size: buffer.length, buffer });

    const name = src.replace('/media/', '');
    expect(repo.items.has(name)).toBe(true);
    const data = await uploads.read(name);
    expect((await sharp(data!).metadata()).format).toBe('webp');
    expect(await uploads.list()).toEqual([src]);
  });

  it('refuses names the server did not generate', async () => {
    const uploads = new UploadsService(new InMemoryMediaRepository());
    expect(await uploads.read('../.env')).toBeNull();
  });

  it('removes unused images older than 24 hours only', async () => {
    const repo = new InMemoryMediaRepository();
    const uploads = new UploadsService(repo);
    const now = Date.now();
    const old = new Date(now - 2 * DAY);
    const data = Buffer.from('x');
    await repo.insert({ name: 'used.webp', data, createdAt: old });
    await repo.insert({ name: 'old.webp', data, createdAt: old });
    await repo.insert({ name: 'fresh.webp', data, createdAt: new Date(now - 60_000) });

    await uploads.removeUnused(new Set(['used.webp']), now);
    expect([...repo.items.keys()].sort()).toEqual(['fresh.webp', 'used.webp']);
  });
});
