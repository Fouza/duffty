// End-to-end API tests against a real MongoDB test database
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import createApp from '../src/app.js';
import { connectDb } from '../src/models/connection/index.js';
import * as databaseApi from '../src/services/databaseApi/index.js';
import { productsCollection } from '../src/models/index.js';

let app; let product; let variant; let adminToken; let managerToken; let editorToken;

beforeAll(async () => {
  await connectDb(process.env.MONGODB_URI);
  await mongoose.connection.db.dropDatabase();
  app = createApp();
  await databaseApi.getSettings();
  await databaseApi.updateSettings({ payments: { bankTransferEnabled: true, stripeEnabled: false } });
  product = (await databaseApi.insertProduct({ name: 'Test Scent', status: 'active', gender: 'homme', variants: [{ sizeMl: 50, price: 79.9, stock: 3 }, { sizeMl: 100, price: 119.9, stock: 0 }] })).toObject();
  variant = product.variants[0];
  await databaseApi.insertCoupon({ code: 'TEN', type: 'percent', value: 10 });
  await databaseApi.insertUser({ email: 'admin@test.de', password: 'password123', roles: ['admin'] });
  await databaseApi.insertUser({ email: 'manager@test.de', password: 'password123', roles: ['manager'] });
  await databaseApi.insertUser({ email: 'editor@test.de', password: 'password123', roles: ['editor'] });
  const login = async (email) => (await request(app).post('/api/admin/auth/login').send({ email, password: 'password123' })).body.token;
  adminToken = await login('admin@test.de'); managerToken = await login('manager@test.de'); editorToken = await login('editor@test.de');
});
afterAll(async () => { await mongoose.disconnect(); });

const address = { firstName: 'Max', lastName: 'Muster', street: 'Hauptstr. 1', zip: '10115', city: 'Berlin', country: 'DE' };
const checkout = (body = {}) => request(app).post('/api/checkout').send({ email: 'max@example.com', items: [{ productId: product._id, variantId: variant._id, quantity: 1 }], shippingAddress: address, paymentMethod: 'bank_transfer', acceptTerms: true, language: 'de', ...body });

describe('catalogue', () => {
  it('lists active products', async () => {
    const r = await request(app).get('/api/products');
    expect(r.status).toBe(200);
    expect(r.body.items).toHaveLength(1);
  });
  it('returns a product by slug and 404 otherwise', async () => {
    expect((await request(app).get('/api/products/test-scent')).body.name).toBe('Test Scent');
    expect((await request(app).get('/api/products/nope')).status).toBe(404);
  });
  it('public settings never leak secrets', async () => {
    await databaseApi.updateSettings({ marketing: { metaConversionsApiToken: 'SECRET' } });
    const r = await request(app).get('/api/settings/public');
    expect(JSON.stringify(r.body)).not.toContain('SECRET');
  });
});

describe('cart & checkout', () => {
  it('quotes a cart with coupon and shows out-of-stock problems', async () => {
    const r = await request(app).post('/api/cart/quote').send({ items: [{ productId: product._id, variantId: variant._id, quantity: 1 }, { productId: product._id, variantId: product.variants[1]._id, quantity: 1 }], couponCode: 'ten', country: 'DE' });
    expect(r.body.problems[0].problem).toBe('out_of_stock');
    expect(r.body.totals).toMatchObject({ subtotal: 199.8, discount: 19.98 });
  });
  it('refuses checkout without accepting the terms', async () => {
    expect((await checkout({ acceptTerms: false })).body.errorMessage).toBe('terms_not_accepted');
  });
  it('refuses stripe when it is not configured', async () => {
    expect((await checkout({ paymentMethod: 'stripe' })).body.errorMessage).toBe('payment_method_unavailable');
  });
  it('places a bank-transfer order, reserves stock, and gives it back on cancel', async () => {
    const r = await checkout({ couponCode: 'TEN' });
    expect(r.status).toBe(201);
    expect(r.body.number).toMatch(/^DF-\d+/);
    let p = await productsCollection.findById(product._id).lean();
    expect(p.variants[0].stock).toBe(2);

    const pub = await request(app).get(`/api/orders/public/${r.body.orderId}?token=${r.body.token}`);
    expect(pub.body).toMatchObject({ status: 'awaiting_payment', discount: 7.99, shipping: 0, total: 71.91 });
    expect(pub.body.accessToken).toBeUndefined();
    expect((await request(app).get(`/api/orders/public/${r.body.orderId}?token=wrong`)).status).toBe(401);

    const cancel = await request(app).patch(`/api/admin/orders/${r.body.orderId}/status`).set('Authorization', `Bearer ${managerToken}`).send({ status: 'cancelled', notify: false });
    expect(cancel.body.status).toBe('cancelled');
    p = await productsCollection.findById(product._id).lean();
    expect(p.variants[0].stock).toBe(3);
    // cancelling twice doesn't add stock twice
    await request(app).patch(`/api/admin/orders/${r.body.orderId}/status`).set('Authorization', `Bearer ${managerToken}`).send({ status: 'cancelled' });
    expect((await productsCollection.findById(product._id).lean()).variants[0].stock).toBe(3);
  });
  it('refuses to sell more than the stock', async () => {
    const r = await checkout({ items: [{ productId: product._id, variantId: variant._id, quantity: 5 }] });
    expect(r.body.errorMessage).toBe('cart_changed');
  });
  it('marks paid, ships with tracking link, counts customer stats', async () => {
    const { body } = await checkout();
    const auth = { Authorization: `Bearer ${managerToken}` };
    await request(app).patch(`/api/admin/orders/${body.orderId}/status`).set(auth).send({ status: 'paid' });
    const shipped = await request(app).patch(`/api/admin/orders/${body.orderId}/status`).set(auth).send({ status: 'shipped', tracking: { carrier: 'DHL', number: '123' } });
    expect(shipped.body.tracking.url).toContain('dhl.de');
    const c = await databaseApi.getCustomerByEmail('max@example.com');
    expect(c.ordersCount).toBe(1);
  });
});

describe('back office security', () => {
  it('requires a staff token', async () => {
    expect((await request(app).get('/api/admin/orders')).status).toBe(401);
  });
  it('editors cannot see orders but can edit content', async () => {
    expect((await request(app).get('/api/admin/orders').set('Authorization', `Bearer ${editorToken}`)).status).toBe(403);
    expect((await request(app).put('/api/admin/settings').set('Authorization', `Bearer ${editorToken}`).send({ announcements: [] })).status).toBe(200);
    expect((await request(app).put('/api/admin/settings').set('Authorization', `Bearer ${editorToken}`).send({ marketing: { facebookPixelId: '1' } })).status).toBe(403);
  });
  it('managers cannot manage staff, admins can', async () => {
    expect((await request(app).get('/api/admin/users').set('Authorization', `Bearer ${managerToken}`)).status).toBe(403);
    expect((await request(app).get('/api/admin/users').set('Authorization', `Bearer ${adminToken}`)).status).toBe(200);
  });
  it('dashboard returns stats', async () => {
    const r = await request(app).get('/api/admin/dashboard?days=7').set('Authorization', `Bearer ${adminToken}`);
    expect(r.body.series).toHaveLength(7);
  });
  it('masks the Meta token and keeps it when saving the mask back', async () => {
    const auth = { Authorization: `Bearer ${adminToken}` };
    const s = await request(app).get('/api/admin/settings').set(auth);
    expect(s.body.marketing.metaConversionsApiToken).toBe('••••••');
    await request(app).put('/api/admin/settings').set(auth).send({ marketing: { metaConversionsApiToken: '••••••', facebookPixelId: '42' } });
    const full = await databaseApi.getSettings({ withSecrets: true });
    expect(full.marketing.metaConversionsApiToken).toBe('SECRET');
  });
});

describe('reviews, newsletter, customers', () => {
  it('reviews stay pending until approved, then update the rating', async () => {
    await request(app).post(`/api/products/${product._id}/reviews`).send({ name: 'Anna', rating: 4, body: 'Schön' }).expect(201);
    expect((await request(app).get(`/api/products/${product._id}/reviews`)).body.total).toBe(0);
    const [rev] = (await request(app).get('/api/admin/reviews?status=pending').set('Authorization', `Bearer ${managerToken}`)).body;
    await request(app).patch(`/api/admin/reviews/${rev._id}`).set('Authorization', `Bearer ${managerToken}`).send({ status: 'approved' });
    const r = await request(app).get(`/api/products/${product._id}/reviews`);
    expect(r.body.total).toBe(1);
    expect((await databaseApi.getProductById(product._id)).ratingAvg).toBe(4);
  });
  it('newsletter double opt-in', async () => {
    const r = await request(app).post('/api/newsletter/subscribe').send({ email: 'nl@example.com', language: 'en' });
    expect(r.body.needsConfirmation).toBe(true);
    const sub = (await databaseApi.getSubscribers()).find((s) => s.email === 'nl@example.com');
    expect(sub.status).toBe('pending');
  });
  it('customer can register, log in and see own orders', async () => {
    const reg = await request(app).post('/api/account/register').send({ email: 'max@example.com', password: 'longpassword', firstName: 'Max' });
    expect(reg.status).toBe(201); // guest from checkout becomes registered
    const orders = await request(app).get('/api/account/orders').set('Authorization', `Bearer ${reg.body.token}`);
    expect(orders.body.length).toBeGreaterThan(0);
    expect((await request(app).post('/api/account/login').send({ email: 'max@example.com', password: 'wrong' })).status).toBe(401);
  });
});

describe('feeds', () => {
  it('sitemap and product feed', async () => {
    const s = await request(app).get('/api/feeds/sitemap.xml');
    expect(s.text).toContain('/de/p/test-scent');
    expect(s.text).toContain('hreflang="fr"');
    const f = await request(app).get('/api/feeds/products.xml?lang=en');
    expect(f.text).toContain('<g:availability>in_stock</g:availability>');
    expect(f.text).toContain('<g:availability>out_of_stock</g:availability>');
  });
});
