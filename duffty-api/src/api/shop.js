// Public shop endpoints (no login)
import { Router } from 'express';
import mongoose from 'mongoose';
import * as databaseApi from '../services/databaseApi/index.js';
import { priceCart, placeOrder } from '../services/orderFlow/index.js';
import { notFound, badRequest, unauthorized } from '../helpers/errors.js';
import { optionalAuth } from '../middleware/auth.js';
import { checkoutLimit, formLimit } from '../helpers/rateLimits.js';
import { pickLang } from '../helpers/languages.js';
import { emitToStaff, SOCKET_EVENTS } from '../socket.js';

const cache = (seconds) => (_req, res, next) => { if (process.env.NODE_ENV === 'production') res.set('Cache-Control', `public, max-age=${seconds}`); next(); };

export default () => {
  const router = Router();

  router.get('/settings/public', cache(60), async (_req, res) => res.json(await databaseApi.getPublicSettings()));

  // Everything the homepage needs in one call
  router.get('/home', cache(60), async (_req, res) => {
    const [collections, featured, reviews] = await Promise.all([
      databaseApi.getCollections(),
      databaseApi.getShopProducts({ featured: 'true', limit: 8 }),
      databaseApi.getTopReviews(6),
    ]);
    const bestsellers = featured.items.length ? featured.items : (await databaseApi.getShopProducts({ sort: 'popular', limit: 8 })).items;
    res.json({ collections: collections.filter((c) => c.showOnHome), bestsellers, reviews });
  });

  router.get('/products', cache(30), async (req, res) => res.json(await databaseApi.getShopProducts(req.query)));

  router.get('/products/:slug', async (req, res) => {
    const p = await databaseApi.getProductBySlug(req.params.slug);
    if (!p) throw notFound();
    res.json(p);
  });

  router.get('/products/:slug/related', cache(60), async (req, res) => {
    const p = await databaseApi.getProductBySlug(req.params.slug);
    if (!p) throw notFound();
    res.json(await databaseApi.getRelatedProducts(p));
  });

  router.get('/products/:id/reviews', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw badRequest('Invalid id');
    res.json(await databaseApi.getProductReviews(req.params.id, req.query));
  });

  // New review → pending until approved in the back office
  router.post('/products/:id/reviews', formLimit, optionalAuth, async (req, res) => {
    const { name, email, rating, title, body, language, orderId, orderToken } = req.body;
    if (!mongoose.isValidObjectId(req.params.id)) throw badRequest('Invalid id');
    if (!name || !rating || rating < 1 || rating > 5) throw badRequest('invalid_review');
    const product = await databaseApi.getProductById(req.params.id);
    if (!product) throw notFound();
    let verified = false; let reviewEmail = email;
    if (orderId && orderToken && mongoose.isValidObjectId(orderId)) {
      const o = await databaseApi.getOrderById(orderId, { withToken: true });
      if (o?.accessToken === orderToken && o.items.some((i) => String(i.productId) === String(product._id))) { verified = true; reviewEmail = o.email; }
    } else if (email) verified = await databaseApi.hasCustomerBought(email, product._id);
    const review = await databaseApi.insertReview({
      productId: product._id, customerId: req.userType === 'customer' ? req.user_id : undefined,
      name: String(name).slice(0, 60), email: reviewEmail, rating: Number(rating), title: String(title || '').slice(0, 120), body: String(body || '').slice(0, 3000),
      language: pickLang(language), verified,
    });
    emitToStaff(SOCKET_EVENTS.NEW_REVIEW, { _id: String(review._id), productName: product.name, rating: review.rating });
    res.status(201).json({ ok: true });
  });

  router.get('/collections', cache(60), async (_req, res) => res.json(await databaseApi.getCollections()));
  router.get('/collections/:slug', cache(60), async (req, res) => {
    const c = await databaseApi.getCollectionBySlug(req.params.slug);
    if (!c) throw notFound();
    res.json(c);
  });

  router.get('/pages', cache(300), async (_req, res) => res.json(await databaseApi.getPages()));
  router.get('/pages/:slug', cache(60), async (req, res) => {
    const p = await databaseApi.getPageBySlug(req.params.slug);
    if (!p) throw notFound();
    res.json(p);
  });

  // Prices the cart for the cart drawer and checkout (non-strict: shows stock problems instead of failing)
  router.post('/cart/quote', async (req, res) => {
    const { items, couponCode, country } = req.body;
    if (!items?.length) return res.json({ lines: [], problems: [], totals: null });
    res.json(await priceCart({ items, couponCode, country: country || 'DE', strict: false }));
  });

  router.post('/checkout', checkoutLimit, optionalAuth, async (req, res) => {
    const result = await placeOrder(req.body, {
      customerId: req.userType === 'customer' ? req.user_id : undefined,
      marketing: { fbp: req.body.fbp, fbc: req.body.fbc, userAgent: req.headers['user-agent'], ip: req.ip, sourceUrl: req.headers.referer },
    });
    res.status(201).json(result);
  });

  // Order confirmation page for guests (needs the secret token from the email / redirect)
  router.get('/orders/public/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw badRequest('Invalid id');
    const o = await databaseApi.getOrderById(req.params.id, { withToken: true });
    if (!o || !req.query.token || o.accessToken !== req.query.token) throw unauthorized();
    const { accessToken: _t, marketing: _m, internalNote: _n, ...safe } = o;
    const settings = await databaseApi.getSettings();
    res.json({ ...safe, bankDetails: o.payment.method === 'bank_transfer' ? settings.payments?.bankDetails : undefined });
  });

  return router;
};
