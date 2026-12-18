/**
 * HTTP end-to-end cho API CMS, dùng lưu trữ trong bộ nhớ thay cho MongoDB (không cần database khi chạy test).
 */
import { RequestMethod, StandardSchemaValidationPipe, type INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AuthModule } from '../src/auth/auth.module.js';
import { AdminController } from '../src/cms/admin.controller.js';
import { BookingsService } from '../src/cms/bookings.service.js';
import { CmsExceptionFilter } from '../src/cms/cms-exception.filter.js';
import { CmsStoreService } from '../src/cms/cms-store.service.js';
import { WriteQueue } from '../src/cms/domain/exclusive.js';
import { hashPassword } from '../src/cms/domain/password.js';
import { HitLimiter } from '../src/cms/domain/rate-limit.js';
import { CMS_REPOSITORY } from '../src/cms/persistence/cms.repository.js';
import { InMemoryCmsRepository } from '../src/cms/persistence/in-memory-cms.repository.js';
import { InMemoryMediaRepository } from '../src/cms/persistence/in-memory-media.repository.js';
import { MEDIA_REPOSITORY } from '../src/cms/persistence/media.repository.js';
import { PublicController } from '../src/cms/public.controller.js';
import { UploadsService } from '../src/cms/uploads.service.js';
import sharp from 'sharp';

describe('CMS API (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;

  beforeAll(async () => {
    const env = {
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD_HASH: await hashPassword('mat-khau-thu-nghiem'),
      SESSION_SECRET: 's'.repeat(40),
    };
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, load: [() => env] }), AuthModule],
      controllers: [PublicController, AdminController],
      providers: [
        { provide: CMS_REPOSITORY, useValue: new InMemoryCmsRepository() },
        { provide: MEDIA_REPOSITORY, useValue: new InMemoryMediaRepository() },
        { provide: WriteQueue, useValue: new WriteQueue() },
        { provide: HitLimiter, useValue: new HitLimiter(5, 10 * 60 * 1000) },
        { provide: APP_FILTER, useClass: CmsExceptionFilter },
        CmsStoreService,
        BookingsService,
        UploadsService,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api', { exclude: [{ path: 'media/:file', method: RequestMethod.GET }] });
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves the public content without signing in', async () => {
    const res = await request(app.getHttpServer()).get('/api/content').expect(200);
    expect(res.body.revision).toBe(0);
    expect(res.body.content.site.name).toContain('OANH THƯ');
  });

  it('answers 401 on admin routes without a session', async () => {
    await request(app.getHttpServer()).get('/api/admin/snapshot').expect(401);
  });

  it('answers 401 for a wrong password', async () => {
    await request(app.getHttpServer()).post('/api/admin/auth/login').send({ username: 'admin', password: 'sai-mat-khau' }).expect(401);
  });

  it('signs in, sets the httpOnly cookie and returns a bearer token', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/admin/auth/login')
      .send({ username: 'admin', password: 'mat-khau-thu-nghiem' })
      .expect(200);
    token = res.body.token;
    expect(token).toBeTruthy();
    expect(String(res.headers['set-cookie'])).toMatch(/ot_admin=.*HttpOnly/);
  });

  it('accepts the cookie and the bearer token', async () => {
    const server = app.getHttpServer();
    await request(server).get('/api/admin/auth/me').set('Cookie', `ot_admin=${token}`).expect(200, { username: 'admin' });
    const snap = await request(server).get('/api/admin/snapshot').set('Authorization', `Bearer ${token}`).expect(200);
    expect(snap.body).toMatchObject({ revision: 0, trash: [], bookings: [] });
  });

  it('saves content and answers 409 for a stale revision, 422 for invalid data', async () => {
    const server = app.getHttpServer();
    const auth = { Authorization: `Bearer ${token}` };
    const { body } = await request(server).get('/api/admin/snapshot').set(auth);
    const contact = { ...body.content.contact, title: 'Ghé tiệm nhé' };

    const saved = await request(server).put('/api/admin/content').set(auth).send({ patch: { contact }, revision: 0 }).expect(200);
    expect(saved.body.revision).toBe(1);
    expect(saved.body.content.contact.title).toBe('Ghé tiệm nhé');

    const stale = await request(server).put('/api/admin/content').set(auth).send({ patch: { contact }, revision: 0 }).expect(409);
    expect(stale.body.message).toContain('cửa sổ khác');

    const invalid = await request(server)
      .put('/api/admin/content')
      .set(auth)
      .send({ patch: { contact: { ...contact, title: '' } }, revision: 1 })
      .expect(422);
    expect(invalid.body.message).toContain('không được để trống');

    await request(server).put('/api/admin/content').set(auth).send({ revision: 'x' }).expect(400);
  });

  it('accepts a booking from the public form and rejects an invalid one', async () => {
    const server = app.getHttpServer();
    const tomorrow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const booking = { name: 'Lan', phone: '0901234567', service: 'goi-dau', date: tomorrow, time: '10:00' };
    await request(server).post('/api/bookings').send(booking).expect(201);
    const bad = await request(server).post('/api/bookings').send({ ...booking, phone: '123' }).expect(400);
    expect(bad.body.message).toContain('10 số');

    const list = await request(server).get('/api/admin/bookings').set('Authorization', `Bearer ${token}`).expect(200);
    expect(list.body).toHaveLength(1);
  });

  it('stores an uploaded image in the database and serves it from /media', async () => {
    const server = app.getHttpServer();
    const auth = { Authorization: `Bearer ${token}` };
    const png = await sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#e8a0b4' } }).png().toBuffer();

    const up = await request(server).post('/api/admin/uploads').set(auth).attach('file', png, { filename: 'a.png', contentType: 'image/png' }).expect(201);
    expect(up.body.src).toMatch(/^\/media\/[0-9a-f-]{36}\.webp$/);

    const img = await request(server).get(up.body.src).buffer(true).expect(200);
    expect(img.headers['content-type']).toBe('image/webp');
    const meta = await sharp(img.body as Buffer).metadata();
    expect(meta).toMatchObject({ format: 'webp', width: 1920, height: 960 });

    const lib = await request(server).get('/api/admin/images').set(auth).expect(200);
    expect(lib.body[0]).toEqual({ src: up.body.src, uploaded: true });

    await request(server)
      .post('/api/admin/uploads')
      .set(auth)
      .attach('file', Buffer.from('khong phai anh'), { filename: 'a.txt', contentType: 'text/plain' })
      .expect(415);
  });

  it('answers 404 for an unknown media file', async () => {
    await request(app.getHttpServer()).get('/media/khong-co.webp').expect(404);
  });
});
