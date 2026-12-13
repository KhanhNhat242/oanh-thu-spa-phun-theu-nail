import { CmsStoreService } from './cms-store.service.js';
import { CmsError } from './domain/errors.js';
import { WriteQueue } from './domain/exclusive.js';
import { ValidationError } from './domain/schema.js';
import type { Booking } from './domain/types.js';
import { InMemoryCmsRepository } from './persistence/in-memory-cms.repository.js';
import type { UploadsService } from './uploads.service.js';

function setup() {
  const repo = new InMemoryCmsRepository();
  const uploads = { removeUnused: vi.fn(async () => undefined), list: vi.fn(async () => []) } as unknown as UploadsService;
  const store = new CmsStoreService(repo, new WriteQueue(), uploads);
  return { repo, store, uploads };
}

describe('CmsStoreService', () => {
  it('returns the default content at revision 0 when nothing is stored', async () => {
    const { store } = setup();
    const s = await store.readStored();
    expect(s.revision).toBe(0);
    expect(s.content.site.phone).toBe('0765876999');
    expect(s.content.pricing.categories).toHaveLength(5);
  });

  it('saves a section, bumps the revision and normalises the data', async () => {
    const { store } = setup();
    const { content } = await store.readStored();
    const snap = await store.saveSections({ contact: { ...content.contact, title: '  Liên hệ   tiệm  ' } }, 0);
    expect(snap.revision).toBe(1);
    expect(snap.content.contact.title).toBe('Liên hệ tiệm');
  });

  it('rejects a save made from a stale revision with 409', async () => {
    const { store } = setup();
    const { content } = await store.readStored();
    await store.saveSections({ contact: content.contact }, 0);
    const err = await store.saveSections({ contact: content.contact }, 0).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(CmsError);
    expect((err as CmsError).status).toBe(409);
  });

  it('rejects invalid section data without writing anything', async () => {
    const { store, repo } = setup();
    const { content } = await store.readStored();
    const bad = { ...content.site, phone: '123' };
    await expect(store.saveSections({ site: bad, contact: content.contact }, 0)).rejects.toBeInstanceOf(ValidationError);
    expect(repo.content).toBeNull();
  });

  it('moves an item to the trash and restores it at its old position', async () => {
    const { store } = setup();
    const before = await store.readStored();
    const usp = before.content.about.usps[1];

    const trashed = await store.trashItem('about.usps', usp.id);
    expect(trashed.content.about.usps.map((u) => u.id)).not.toContain(usp.id);
    expect(trashed.trash).toHaveLength(1);
    expect(trashed.trash[0]).toMatchObject({ list: 'about.usps', index: 1, section: 'about' });

    const restored = await store.restoreItem(trashed.trash[0].id);
    expect(restored.content.about.usps[1].id).toBe(usp.id);
    expect(restored.trash).toHaveLength(0);
  });

  it('keeps the minimum number of items in a list', async () => {
    const { store } = setup();
    const { content } = await store.readStored();
    await store.saveSections({ hero: { ...content.hero, slides: content.hero.slides.slice(0, 1) } }, 0);
    await expect(store.trashItem('hero.slides', content.hero.slides[0].id)).rejects.toThrow('ít nhất 1 mục');
  });

  it('purges trash older than 30 days and bookings 90 days past their date', async () => {
    const { store, repo, uploads } = setup();
    const now = Date.parse('2026-12-04T03:00:00Z');
    const booking = (id: string, date: string): Booking => ({
      id,
      name: 'Lan',
      phone: '0901234567',
      serviceId: 'goi-dau',
      serviceName: 'Gội đầu dưỡng sinh',
      date,
      time: '09:00',
      note: '',
      status: 'new',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });
    repo.bookings = [booking('old', '2026-01-10'), booking('recent', '2026-12-01')];
    repo.trash = [
      { id: 't-old', list: 'about.usps', index: 0, item: { id: 'x' }, label: 'a', where: 'b', section: 'about', deletedAt: '2026-10-01T00:00:00.000Z', expiresAt: '2026-10-31T00:00:00.000Z' },
      { id: 't-new', list: 'about.usps', index: 0, item: { id: 'y' }, label: 'a', where: 'b', section: 'about', deletedAt: '2026-12-01T00:00:00.000Z', expiresAt: '2026-12-31T00:00:00.000Z' },
    ];

    expect(await store.purgeExpired(now)).toBe(2);
    expect(repo.bookings.map((b) => b.id)).toEqual(['recent']);
    expect(repo.trash.map((t) => t.id)).toEqual(['t-new']);
    expect(uploads.removeUnused).toHaveBeenCalled();
  });
});
