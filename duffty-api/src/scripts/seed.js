// Demo data. Usage:
//   npm run seed                 → only if the database is empty
//   npm run seed -- --reset      → wipes shop data and re-creates the demo (never on a live shop!)
//   npm run seed -- --no-orders  → catalogue + content only (use this for production)
//   npm run seed -- --indexes-only
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dayjs from 'dayjs';
import mongoose from 'mongoose';
import config from '../config.js';
import { connectDb, disconnectDb } from '../models/connection/index.js';
import * as models from '../models/index.js';
import * as databaseApi from '../services/databaseApi/index.js';
import saveImage from '../services/mediaApi/saveImage.js';
import { getBucket } from '../services/mediaApi/gridfs.js';
import defaultSettings from '../services/databaseApi/Settings/defaultSettings.js';
import products from '../data/seedProducts.js';
import { settingsContent, pages } from '../data/seedContent.js';
import { computeTotals } from '../helpers/pricing.js';

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const dir = path.dirname(fileURLToPath(import.meta.url));
const L = (de, en, fr) => ({ de, en, fr });

await connectDb(config.mongoUri);

if (has('--indexes-only')) {
  for (const m of Object.values(models)) await m.syncIndexes();
  console.log('Indexes synced'); await disconnectDb(); process.exit(0);
}

if (has('--reset')) {
  if (config.env === 'production' && !has('--force')) { console.error('Refusing --reset in production without --force'); process.exit(1); }
  for (const name of ['products', 'collections', 'orders', 'reviews', 'coupons', 'pages', 'customers', 'subscribers', 'messages', 'settings', 'counters']) await mongoose.connection.db.collection(name).deleteMany({});
  await getBucket().drop().catch(() => {});
  console.log('Shop data wiped');
} else if (await models.productsCollection.estimatedDocumentCount()) {
  console.log('Products already exist – nothing done (use --reset to re-create the demo)'); await disconnectDb(); process.exit(0);
}
for (const m of Object.values(models)) await m.syncIndexes();

// 1. Images → GridFS
const img = {};
for (const f of await fs.readdir(path.join(dir, '../data/seedImages'))) {
  const r = await saveImage(await fs.readFile(path.join(dir, '../data/seedImages', f)), f);
  img[f.replace('.webp', '')] = r.url;
}
console.log(`Images: ${Object.keys(img).length}`);

// 2. Settings + pages
await models.settingsCollection.create({ ...defaultSettings, ...settingsContent(img) });
for (const p of pages) await databaseApi.insertPage(p);

// 3. Collections
const cols = {};
const colData = [
  ['homme', L('Collection Homme', 'Men', 'Collection Homme'), L('Holzige, würzige und frische Düfte für Ihn.', 'Woody, spicy and fresh scents for him.', 'Des parfums boisés, épicés et frais pour lui.'), 'product-intense'],
  ['femme', L('Collection Femme', 'Women', 'Collection Femme'), L('Florale, pudrige und sinnliche Düfte für Sie.', 'Floral, powdery and sensual scents for her.', 'Des parfums floraux, poudrés et sensuels pour elle.'), 'product-elegance'],
  ['mixte', L('Collection Mixte', 'Unisex', 'Collection Mixte'), L('Düfte ohne Grenzen – für alle.', 'Fragrances without limits – for everyone.', 'Des parfums sans frontières – pour tous.'), 'product-ambre'],
];
for (const [i, [slug, name, description, image]] of colData.entries()) cols[slug] = await databaseApi.insertCollection({ slug, name, description, image: img[image], sortOrder: i });

// 4. Products
const created = [];
for (const [i, p] of products.entries()) {
  const { image, collection, ...rest } = p;
  const alt = image === 'product-intense' ? 'product-noble' : 'product-intense';
  created.push(await databaseApi.insertProduct({
    ...rest, subtitle: L('Eau de Parfum', 'Eau de Parfum', 'Eau de Parfum'), status: 'active', sortOrder: i,
    collectionIds: [cols[collection]._id], images: [{ url: img[image], alt: `DUFFTY ${p.name}` }, { url: img['hero-bottle'], alt: `DUFFTY ${p.name} Flakon` }, { url: img[alt], alt: 'DUFFTY Parfums' }],
  }));
}
console.log(`Products: ${created.length}`);

// 5. Coupons
await databaseApi.insertCoupon({ code: 'WILLKOMMEN10', type: 'percent', value: 10, description: 'Newsletter welcome code' });
await databaseApi.insertCoupon({ code: 'DUFFTY20', type: 'fixed', value: 20, minSubtotal: 120, description: '20 € ab 120 €' });
await databaseApi.insertCoupon({ code: 'GRATISVERSAND', type: 'free_shipping', value: 0, description: 'Kostenloser Versand' });

// 6. Reviews
const reviewTexts = [
  [5, 'Mein neuer Lieblingsduft', 'Unglaublich langanhaltend, ich bekomme ständig Komplimente.', 'de'],
  [5, 'Pure Eleganz', 'Der Flakon ist wunderschön und der Duft hält den ganzen Tag.', 'de'],
  [4, 'Sehr schön', 'Toller Duft, etwas intensiv am Anfang, danach perfekt.', 'de'],
  [5, 'Absolutely stunning', 'Smells like a niche perfume at a fraction of the price. Fast delivery too.', 'en'],
  [5, 'Magnifique', 'Un parfum sublime, très tenace. Livraison rapide en France.', 'fr'],
  [4, 'Gutes Preis-Leistungs-Verhältnis', 'Qualität überzeugt, Versand war schnell.', 'de'],
  [5, 'Wow', 'Bester Kauf des Jahres. Die Verpackung ist ein Traum.', 'de'],
];
const names = ['Laura M.', 'Jonas K.', 'Sophie B.', 'Michael R.', 'Camille D.', 'Lena S.', 'Tim W.', 'Anna P.', 'Lucas F.', 'Mia H.'];
for (const [pi, p] of created.entries()) {
  const count = Math.max(2, 7 - pi);
  for (let k = 0; k < count; k++) {
    const [rating, title, body, language] = reviewTexts[(pi + k) % reviewTexts.length];
    const rev = await models.reviewsCollection.create({ productId: p._id, name: names[(pi * 3 + k) % names.length], rating, title, body, language, verified: true, status: 'approved' });
    const at = dayjs().subtract(k * 4 + pi, 'day').toDate();
    await models.reviewsCollection.collection.updateOne({ _id: rev._id }, { $set: { createdAt: at, updatedAt: at } });
  }
  await databaseApi.recomputeProductRating(p._id);
}
await models.reviewsCollection.create({ productId: created[0]._id, name: 'Neue Kundin', rating: 5, title: 'Traumhaft', body: 'Wartet auf Freigabe im Backoffice.', status: 'pending', verified: false });

// 7. Demo customers + orders (skip for production)
if (!has('--no-orders')) {
  const settings = await databaseApi.getSettings();
  const people = [['Laura', 'Müller', 'Berlin', '10115', 'DE'], ['Jonas', 'Schmidt', 'Hamburg', '20095', 'DE'], ['Sophie', 'Becker', 'München', '80331', 'DE'], ['Camille', 'Dubois', 'Paris', '75001', 'FR'], ['Lukas', 'Weber', 'Köln', '50667', 'DE'], ['Anna', 'Wagner', 'Wien', '1010', 'AT'], ['Tom', 'de Vries', 'Amsterdam', '1012', 'NL'], ['Mia', 'Hoffmann', 'Frankfurt', '60311', 'DE'], ['Leon', 'Koch', 'Stuttgart', '70173', 'DE'], ['Emma', 'Richter', 'Düsseldorf', '40213', 'DE'], ['Noah', 'Klein', 'Leipzig', '04109', 'DE'], ['Chloé', 'Martin', 'Lyon', '69001', 'FR']];
  const customers = [];
  for (const [firstName, lastName, city, zip, country] of people) {
    customers.push((await models.customersCollection.create({ email: `${firstName}.${lastName}@example.com`.toLowerCase().normalize('NFD').replace(/[̀-ͯ\s]/g, ''), firstName, lastName, isGuest: Math.random() > 0.5, language: country === 'FR' ? 'fr' : 'de', address: { firstName, lastName, street: 'Musterstraße 1', zip, city, country } })).toObject());
  }
  const statuses = ['delivered', 'delivered', 'delivered', 'shipped', 'shipped', 'paid', 'processing', 'awaiting_payment', 'cancelled'];
  for (let i = 0; i < 46; i++) {
    const c = customers[i % customers.length];
    const daysAgo = Math.floor((i / 46) * 30);
    const createdAt = dayjs().subtract(daysAgo, 'day').hour(9 + (i % 12)).minute((i * 7) % 60).toDate();
    const status = daysAgo < 2 ? ['paid', 'processing', 'awaiting_payment'][i % 3] : statuses[i % statuses.length];
    const picks = [created[i % created.length], ...(i % 3 === 0 ? [created[(i + 3) % created.length]] : [])];
    const lines = picks.map((p) => { const v = p.variants.find((x) => x.isDefault) || p.variants[0]; const quantity = i % 5 === 0 ? 2 : 1; return { productId: p._id, variantId: v._id, name: p.name, sku: v.sku, sizeMl: v.sizeMl, image: p.images[0].url, unitPrice: v.price, quantity, lineTotal: Math.round(v.price * quantity * 100) / 100 }; });
    const t = computeTotals({ lines, settings, country: c.address.country });
    const method = status === 'awaiting_payment' ? 'bank_transfer' : i % 4 === 0 ? 'bank_transfer' : 'stripe';
    const paid = !['awaiting_payment', 'cancelled'].includes(status);
    const order = await databaseApi.insertOrder({
      customerId: c._id, email: c.email, language: c.language, items: lines,
      subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total, vatRate: t.vatRate, vatAmount: t.vatAmount,
      shippingAddress: c.address, billingAddress: c.address, shippingMethod: t.shippingMethod,
      payment: { method, status: paid ? 'paid' : status === 'cancelled' ? 'failed' : 'pending', paidAt: paid ? createdAt : undefined },
      status, stockRestored: status === 'cancelled',
      tracking: ['shipped', 'delivered'].includes(status) ? { carrier: 'DHL', number: `00340434${String(100000 + i)}`, url: '' } : undefined,
    });
    // Mongoose treats createdAt as immutable, so back-date with the native driver
    await models.ordersCollection.collection.updateOne({ _id: order._id }, { $set: { createdAt, updatedAt: createdAt, 'timeline.0.at': createdAt, ...(paid ? { 'payment.paidAt': createdAt } : {}) } });
    if (paid) await databaseApi.recordCustomerOrder(c._id, t.total);
  }
  for (const [i, e] of ['marie@example.com', 'paul@example.com', 'julia@example.com', 'max@example.com'].entries()) await models.subscribersCollection.create({ email: e, language: 'de', source: i % 2 ? 'popup' : 'footer', status: 'confirmed', confirmedAt: new Date() });
  await models.messagesCollection.create({ name: 'Julia Neumann', email: 'julia@example.com', subject: 'Geschenkverpackung?', message: 'Hallo, bietet ihr auch eine Geschenkverpackung an? Liebe Grüße, Julia', language: 'de' });
  console.log('Demo customers, orders, subscribers, messages: done');
}

// 8. First back-office user
if (!(await models.usersCollection.estimatedDocumentCount())) {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@duffty.de';
  const password = process.env.SEED_ADMIN_PASSWORD || 'Duffty!2026';
  await databaseApi.insertUser({ email, password, firstName: 'Duffty', lastName: 'Admin', roles: ['superadmin'] });
  console.log(`Back-office login: ${email} / ${password}`);
}
await disconnectDb();
console.log('Seed finished');
