import { INestApplication } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { createTestApp } from './test-app.js';

describe('cart and orders', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const slug = `orders-store-${Date.now()}`;
  let customerToken: string;
  let otherCustomerToken: string;
  let adminToken: string;
  let productId: string;
  let addressId: string;
  let orderId: string;

  const api = () => request(app.getHttpServer());
  const as = (token: string) => ({
    'x-store': slug,
    Authorization: `Bearer ${token}`,
  });
  const stockOf = async (id: string) =>
    (await prisma.product.findUniqueOrThrow({ where: { id } })).stock;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    const tokens = app.get(TokenService);

    const store = await prisma.store.create({ data: { name: 'Orders', slug } });
    const makeUser = (email: string, role: 'CUSTOMER' | 'STORE_ADMIN') =>
      prisma.user.create({
        data: { storeId: store.id, email, passwordHash: 'x', role },
      });

    const customer = await makeUser('buyer@orders.test', 'CUSTOMER');
    const other = await makeUser('other@orders.test', 'CUSTOMER');
    const admin = await makeUser('admin@orders.test', 'STORE_ADMIN');
    customerToken = (await tokens.issue(customer.id)).accessToken;
    otherCustomerToken = (await tokens.issue(other.id)).accessToken;
    adminToken = (await tokens.issue(admin.id)).accessToken;

    const category = await prisma.category.create({
      data: {
        storeId: store.id,
        name: 'Earbuds',
        slug: 'earbuds',
        imageUrl: 'https://example.com/e.jpg',
      },
    });
    const product = await prisma.product.create({
      data: {
        storeId: store.id,
        categoryId: category.id,
        title: 'OnePlus Buds 3',
        description: 'Earbuds',
        price: 549900,
        imageUrl: 'https://example.com/buds.jpg',
        stock: 5,
      },
    });
    productId = product.id;
  });

  afterAll(async () => {
    await prisma.order.deleteMany({ where: { store: { slug } } });
    await prisma.product.deleteMany({ where: { store: { slug } } });
    await prisma.store.deleteMany({ where: { slug } });
    await app.close();
  });

  it('needs a login to use the cart', () => {
    return api().get('/cart').set('x-store', slug).expect(401);
  });

  it('adds a product to the cart and works out the total', async () => {
    const res = await api()
      .put(`/cart/items/${productId}`)
      .set(as(customerToken))
      .send({ quantity: 2 })
      .expect(200);

    expect(res.body.totalQuantity).toBe(2);
    expect(res.body.total).toBe(1099800);
  });

  it('does not allow more than what is in stock', () => {
    return api()
      .put(`/cart/items/${productId}`)
      .set(as(customerToken))
      .send({ quantity: 6 })
      .expect(409);
  });

  it('saves a delivery address', async () => {
    const res = await api()
      .post('/addresses')
      .set(as(customerToken))
      .send({
        line1: 'Flat 12, Lake View Apartments',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411045',
        phone: '9876543210',
      })
      .expect(201);
    addressId = res.body.id;
  });

  it('places an order, takes the stock and empties the cart', async () => {
    const res = await api()
      .post('/orders')
      .set(as(customerToken))
      .set('Idempotency-Key', 'order-1')
      // a total sent by the client must be ignored
      .send({ addressId, paymentMethod: 'COD', total: 1 })
      .expect(201);

    orderId = res.body.id;
    expect(res.body.total).toBe(1099800);
    expect(res.body.status).toBe('PLACED');
    expect(res.body.items[0].title).toBe('OnePlus Buds 3');
    expect(await stockOf(productId)).toBe(3);

    const cart = await api().get('/cart').set(as(customerToken)).expect(200);
    expect(cart.body.items).toHaveLength(0);
  });

  it('returns the same order when the request is sent twice', async () => {
    const res = await api()
      .post('/orders')
      .set(as(customerToken))
      .set('Idempotency-Key', 'order-1')
      .send({ addressId, paymentMethod: 'COD' })
      .expect(201);

    expect(res.body.id).toBe(orderId);
    expect(await stockOf(productId)).toBe(3);
  });

  it('does not place an order with an empty cart', () => {
    return api()
      .post('/orders')
      .set(as(customerToken))
      .send({ addressId, paymentMethod: 'COD' })
      .expect(400);
  });

  it('refuses the order when the stock ran out after adding to cart', async () => {
    await api()
      .put(`/cart/items/${productId}`)
      .set(as(customerToken))
      .send({ quantity: 3 })
      .expect(200);
    await prisma.product.update({
      where: { id: productId },
      data: { stock: 1 },
    });

    await api()
      .post('/orders')
      .set(as(customerToken))
      .send({ addressId, paymentMethod: 'COD' })
      .expect(409);

    // nothing was taken and no extra order was made
    expect(await stockOf(productId)).toBe(1);
    const orders = await api()
      .get('/orders')
      .set(as(customerToken))
      .expect(200);
    expect(orders.body).toHaveLength(1);
  });

  it('hides an order from other customers', () => {
    return api()
      .get(`/orders/${orderId}`)
      .set(as(otherCustomerToken))
      .expect(404);
  });

  it('keeps customers out of the admin order list', () => {
    return api().get('/admin/orders').set(as(customerToken)).expect(403);
  });

  it('lets the admin move the order forward but not skip steps', async () => {
    await api()
      .patch(`/admin/orders/${orderId}/status`)
      .set(as(adminToken))
      .send({ status: 'DELIVERED' })
      .expect(409);

    const res = await api()
      .patch(`/admin/orders/${orderId}/status`)
      .set(as(adminToken))
      .send({ status: 'PROCESSING' })
      .expect(200);
    expect(res.body.status).toBe('PROCESSING');
  });

  it('lets the customer cancel and puts the stock back', async () => {
    const res = await api()
      .post(`/orders/${orderId}/cancel`)
      .set(as(customerToken))
      .expect(200);

    expect(res.body.status).toBe('CANCELLED');
    expect(await stockOf(productId)).toBe(3);
  });

  it('does not cancel an order twice', () => {
    return api()
      .post(`/orders/${orderId}/cancel`)
      .set(as(customerToken))
      .expect(409);
  });
});
