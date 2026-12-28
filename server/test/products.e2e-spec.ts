import { INestApplication } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { createTestApp } from './test-app.js';

describe('products and categories', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  // two separate stores, made just for this test file
  const storeA = `store-a-${Date.now()}`;
  const storeB = `store-b-${Date.now()}`;

  let adminToken: string;
  let customerToken: string;
  let superAdminToken: string;
  let categoryId: string;
  let productId: string;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    const tokens = app.get(TokenService);

    const a = await prisma.store.create({ data: { name: 'A', slug: storeA } });
    await prisma.store.create({ data: { name: 'B', slug: storeB } });

    const admin = await prisma.user.create({
      data: {
        storeId: a.id,
        email: 'admin@a.test',
        passwordHash: 'x',
        role: 'STORE_ADMIN',
      },
    });
    const customer = await prisma.user.create({
      data: { storeId: a.id, email: 'customer@a.test', passwordHash: 'x' },
    });

    adminToken = (await tokens.issue(admin.id)).accessToken;
    customerToken = (await tokens.issue(customer.id)).accessToken;

    // the super admin account lives in store A but works in every store
    const superAdmin = await prisma.user.create({
      data: {
        storeId: a.id,
        email: 'super@a.test',
        passwordHash: 'x',
        role: 'SUPER_ADMIN',
      },
    });
    superAdminToken = (await tokens.issue(superAdmin.id)).accessToken;
  });

  afterAll(async () => {
    await prisma.product.deleteMany({
      where: { store: { slug: { in: [storeA, storeB] } } },
    });
    await prisma.store.deleteMany({
      where: { slug: { in: [storeA, storeB] } },
    });
    await app.close();
  });

  const api = () => request(app.getHttpServer());

  it('lets a store admin create a category', async () => {
    const res = await api()
      .post('/categories')
      .set('x-store', storeA)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Smart Watch ', imageUrl: 'https://example.com/w.jpg' })
      .expect(201);

    expect(res.body.slug).toBe('smart-watch');
    categoryId = res.body.id;
  });

  it('does not let a customer create a category', () => {
    return api()
      .post('/categories')
      .set('x-store', storeA)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ name: 'Speakers', imageUrl: 'https://example.com/s.jpg' })
      .expect(403);
  });

  it('does not let a guest create a product', () => {
    return api().post('/products').set('x-store', storeA).send({}).expect(401);
  });

  it('lets a store admin create a product', async () => {
    const res = await api()
      .post('/products')
      .set('x-store', storeA)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Noise Halo 2',
        description: 'Round dial smart watch',
        price: 449900,
        imageUrl: 'https://example.com/halo.jpg',
        categoryId,
        stock: 10,
      })
      .expect(201);

    expect(res.body.category.slug).toBe('smart-watch');
    productId = res.body.id;
  });

  it('rejects a negative price', () => {
    return api()
      .post('/products')
      .set('x-store', storeA)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Bad product',
        description: 'x',
        price: -5,
        imageUrl: 'https://example.com/x.jpg',
        categoryId,
      })
      .expect(400);
  });

  it('lists products to guests and filters by category and search', async () => {
    const all = await api().get('/products').set('x-store', storeA).expect(200);
    expect(all.body.items).toHaveLength(1);
    expect(all.body.nextCursor).toBeNull();

    const byCategory = await api()
      .get('/products?category=smart-watch')
      .set('x-store', storeA)
      .expect(200);
    expect(byCategory.body.items).toHaveLength(1);

    const noMatch = await api()
      .get('/products?search=earbuds')
      .set('x-store', storeA)
      .expect(200);
    expect(noMatch.body.items).toHaveLength(0);
  });

  it('pages through products with a cursor', async () => {
    await api()
      .post('/products')
      .set('x-store', storeA)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Layers Anarc',
        description: 'Octagonal smart watch',
        price: 699900,
        imageUrl: 'https://example.com/anarc.jpg',
        categoryId,
      })
      .expect(201);

    const first = await api()
      .get('/products?limit=1')
      .set('x-store', storeA)
      .expect(200);
    expect(first.body.items).toHaveLength(1);
    expect(first.body.nextCursor).toBeTruthy();
    expect(first.body.total).toBeGreaterThan(1);

    const second = await api()
      .get(`/products?limit=1&cursor=${first.body.nextCursor}`)
      .set('x-store', storeA)
      .expect(200);
    expect(second.body.items).toHaveLength(1);
    expect(second.body.items[0].id).not.toBe(first.body.items[0].id);
    expect(second.body.nextCursor).toBeNull();
  });

  it('shows the product count on categories', async () => {
    const res = await api()
      .get('/categories')
      .set('x-store', storeA)
      .expect(200);
    expect(res.body[0].productCount).toBe(2);
  });

  it('keeps one store from seeing another store products', async () => {
    const list = await api()
      .get('/products')
      .set('x-store', storeB)
      .expect(200);
    expect(list.body.items).toHaveLength(0);

    await api()
      .get(`/products/${productId}`)
      .set('x-store', storeB)
      .expect(404);
  });

  it('does not delete a category that still has products', () => {
    return api()
      .delete(`/categories/${categoryId}`)
      .set('x-store', storeA)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(409);
  });

  it('lets a store admin update and delete a product', async () => {
    const updated = await api()
      .patch(`/products/${productId}`)
      .set('x-store', storeA)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 399900 })
      .expect(200);
    expect(updated.body.price).toBe(399900);

    await api()
      .delete(`/products/${productId}`)
      .set('x-store', storeA)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);

    await api()
      .get(`/products/${productId}`)
      .set('x-store', storeA)
      .expect(404);
  });

  it('lets a super admin manage a store that is not their own', async () => {
    const res = await api()
      .post('/categories')
      .set('x-store', storeB)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ name: 'Speakers', imageUrl: 'https://example.com/s.jpg' })
      .expect(201);
    expect(res.body.slug).toBe('speakers');
  });

  it('still keeps a store admin out of other stores', () => {
    return api()
      .post('/categories')
      .set('x-store', storeB)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Cables', imageUrl: 'https://example.com/c.jpg' })
      .expect(403);
  });
});
