import { BookingsService } from './bookings.service.js';
import { CmsStoreService } from './cms-store.service.js';
import { CmsError } from './domain/errors.js';
import { WriteQueue } from './domain/exclusive.js';
import { InMemoryCmsRepository } from './persistence/in-memory-cms.repository.js';
import type { UploadsService } from './uploads.service.js';

// 04/12/2026 10:00 giờ Việt Nam
const NOW = Date.parse('2026-12-04T03:00:00Z');
const valid = { name: '  Nguyễn  Lan ', phone: '0901 234 567', service: 'cham-soc-da', date: '2026-12-05', time: '09:00', note: 'Buổi sáng' };

function setup() {
  const repo = new InMemoryCmsRepository();
  const queue = new WriteQueue();
  const store = new CmsStoreService(repo, queue, {} as UploadsService);
  return { repo, bookings: new BookingsService(repo, queue, store) };
}

describe('BookingsService', () => {
  it('stores a cleaned booking with status "new"', async () => {
    const { repo, bookings } = setup();
    await bookings.create(valid, NOW);
    expect(repo.bookings).toHaveLength(1);
    expect(repo.bookings[0]).toMatchObject({
      name: 'Nguyễn Lan',
      phone: '0901234567',
      serviceId: 'cham-soc-da',
      serviceName: 'Chăm sóc da, nặn mụn',
      status: 'new',
    });
  });

  it.each(["Đỗ Thị Ánh-Dương", "O'Neil Mai", 'Lê T. Hà'])('accepts the real-world name %s', async (name) => {
    const { repo, bookings } = setup();
    await bookings.create({ ...valid, name }, NOW);
    expect(repo.bookings[0].name).toBe(name);
  });

  it('ignores an identical resubmission', async () => {
    const { repo, bookings } = setup();
    await bookings.create(valid, NOW);
    await bookings.create(valid, NOW);
    expect(repo.bookings).toHaveLength(1);
  });

  it.each([
    [{ phone: '12345' }, 'Số điện thoại'],
    [{ phone: '0000000000' }, 'Số điện thoại'],
    [{ phone: '0123456789' }, 'Số điện thoại'],
    [{ phone: '0283 456 789' }, 'Số điện thoại'],
    [{ phone: '0461234567' }, 'Số điện thoại'],
    [{ phone: '09012345678' }, 'Số điện thoại'],
    [{ service: 'spa-moi' }, 'chọn dịch vụ'],
    [{ date: '2026-12-03' }, 'Ngày hẹn đã qua'],
    [{ date: '2026-12-04', time: '09:30' }, 'Khung giờ này đã qua'],
    [{ time: '19:30' }, 'Khung giờ không hợp lệ'],
    [{ name: '<b>x</b>😀' }, 'chỉ gồm chữ cái'],
    [{ name: 'Lan 😀' }, 'chỉ gồm chữ cái'],
    [{ name: '12345' }, 'chỉ gồm chữ cái'],
    [{ name: 'A' }, 'ít nhất 2 chữ cái'],
  ])('rejects %o', async (patch, message) => {
    const { repo, bookings } = setup();
    await expect(bookings.create({ ...valid, ...patch }, NOW)).rejects.toThrow(message);
    expect(repo.bookings).toHaveLength(0);
  });

  it('changes the status and answers 404 for an unknown booking', async () => {
    const { repo, bookings } = setup();
    await bookings.create(valid, NOW);
    const list = await bookings.setStatus(repo.bookings[0].id, 'contacted');
    expect(list[0].status).toBe('contacted');
    const err = await bookings.setStatus('missing', 'done').catch((e: unknown) => e);
    expect((err as CmsError).status).toBe(404);
  });
});
