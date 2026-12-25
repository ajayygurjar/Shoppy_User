import { INestApplication } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { createTestApp } from './test-app.js';

describe('stores', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const stamp = Date.now();
  const homeSlug = `home-${stamp}`;
  const homeDomain = `home-${stamp}.test`;
  const newSlug = `new-store-${stamp}`;
  let superAdminToken: string;
  let adminToken: string;

  const api = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    const tokens = app.get(TokenService);

    const home = await prisma.store.create({
      data: {
        name: 'Home Store',
        slug: homeSlug,
        domain: homeDomain,
        tagline: 'Sound for every day',
      },
    });
    const makeUser = (email: string, role: 'STORE_ADMIN' | 'SUPER_ADMIN') =>
      prisma.user.create({
        data: { storeId: home.id, email, passwordHash: 'x', role },
      });

    const superAdmin = await makeUser('super@home.test', 'SUPER_ADMIN');
    const admin = await makeUser('admin@home.test', 'STORE_ADMIN');
    superAdminToken = (await tokens.issue(superAdmin.id)).accessToken;
    adminToken = (await tokens.issue(admin.id)).accessToken;
  });

  afterAll(async () => {
    await prisma.store.deleteMany({
      where: { slug: { in: [homeSlug, newSlug] } },
    });
    await app.close();
  });

  it('finds the store from the web address', async () => {
    const res = await api().get('/store').set('Host', homeDomain).expect(200);
    expect(res.body).toEqual({
      name: 'Home Store',
      slug: homeSlug,
      tagline: 'Sound for every day',
      supportEmail: null,
    });
  });

  it('finds the store when a proxy passes the web address along', async () => {
    const res = await api()
      .get('/store')
      .set('X-Forwarded-Host', `${homeDomain}:5173`)
      .expect(200);
    expect(res.body.slug).toBe(homeSlug);
  });

  it('uses the default store for an unknown web address', async () => {
    const res = await api()
      .get('/store')
      .set('Host', 'unknown.test')
      .expect(200);
    expect(res.body.slug).toBe('shoppy');
  });

  it('answers 404 for a store name that does not exist', () => {
    return api().get('/store').set('x-store', 'no-such-store').expect(404);
  });

  it('does not let a store admin create a store', () => {
    return api()
      .post('/stores')
      .set('x-store', homeSlug)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Nope',
        adminEmail: 'a@nope.test',
        adminPassword: 'password123',
      })
      .expect(403);
  });

  it('lets a super admin create a store with its first admin', async () => {
    const res = await api()
      .post('/stores')
      .set('x-store', homeSlug)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'New Store',
        slug: newSlug,
        adminEmail: 'Owner@New.test',
        adminPassword: 'password123',
      })
      .expect(201);
    expect(res.body.slug).toBe(newSlug);

    // the new admin can log in on the new store and is a store admin
    const login = await api()
      .post('/auth/login')
      .set('x-store', newSlug)
      .send({ email: 'owner@new.test', password: 'password123' })
      .expect(200);
    expect(login.body.user.role).toBe('STORE_ADMIN');
  });

  it('refuses a second store with the same slug', () => {
    return api()
      .post('/stores')
      .set('x-store', homeSlug)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: 'Copy',
        slug: newSlug,
        adminEmail: 'owner@copy.test',
        adminPassword: 'password123',
      })
      .expect(409);
  });

  it('lists the stores for a super admin only', async () => {
    const res = await api()
      .get('/stores')
      .set('x-store', homeSlug)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .expect(200);
    const slugs = res.body.map((store: { slug: string }) => store.slug);
    expect(slugs).toContain(homeSlug);
    expect(slugs).toContain(newSlug);

    await api()
      .get('/stores')
      .set('x-store', homeSlug)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);
  });
});
