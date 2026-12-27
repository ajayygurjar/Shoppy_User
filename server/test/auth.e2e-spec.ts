import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { createTestApp } from './test-app.js';

describe('auth', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const email = `test-${Date.now()}@example.com`;
  const password = 'secret-password';

  beforeAll(async () => {
    app = await createTestApp();

    prisma = app.get(PrismaService);
    await prisma.store.upsert({
      where: { slug: 'other-store' },
      update: {},
      create: { name: 'Other store', slug: 'other-store' },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.store.deleteMany({ where: { slug: 'other-store' } });
    await app.close();
  });

  it('registers a new customer', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password, name: 'Test User' })
      .expect(201);

    expect(res.body.user.email).toBe(email);
    expect(res.body.user.role).toBe('CUSTOMER');
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.accessToken).toBeDefined();
  });

  it('does not allow the same email twice in one store', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password })
      .expect(409);
  });

  it('rejects a short password', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'short@example.com', password: '123' })
      .expect(400);
  });

  it('rejects a wrong password', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'wrong-password' })
      .expect(401);
  });

  it('blocks /auth/me without a token', () => {
    return request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('logs in, reads the profile and refreshes the token', async () => {
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);
    expect(me.body.email).toBe(email);

    const cookie = login.headers['set-cookie'];
    const refresh = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', cookie)
      .expect(200);
    expect(refresh.body.accessToken).toBeDefined();
  });

  it('does not let a user of one store use another store', async () => {
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .set('x-store', 'other-store')
      .expect(403);
  });

  it('keeps accounts separate per store', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .set('x-store', 'other-store')
      .send({ email, password })
      .expect(401);
  });
});

describe('login rate limit', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    process.env.AUTH_RATE_LIMIT = '3';
    app = await createTestApp();
  });

  afterAll(async () => {
    delete process.env.AUTH_RATE_LIMIT;
    await app.close();
  });

  it('stops login tries after the limit', async () => {
    const tryLogin = () =>
      request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'nobody@shoppy.test', password: 'wrong-password' });

    for (let i = 0; i < 3; i++) {
      await tryLogin().expect(401);
    }
    const blocked = await tryLogin().expect(429);
    expect(blocked.headers['retry-after']).toBeDefined();
  });
});
