// Mounts every router, in auth order: public → staff login → staff-only
import { Router } from 'express';
import shop from './shop.js';
import account from './account.js';
import newsletter from './newsletter.js';
import contact from './contact.js';
import media from './media.js';
import webhooks from './webhooks.js';
import feeds from './feeds.js';
import adminAuth from './admin/auth.js';
import dashboard from './admin/dashboard.js';
import products from './admin/products.js';
import collections from './admin/collections.js';
import orders from './admin/orders.js';
import customers from './admin/customers.js';
import reviews from './admin/reviews.js';
import coupons from './admin/coupons.js';
import pages from './admin/pages.js';
import subscribers from './admin/subscribers.js';
import messages from './admin/messages.js';
import settings from './admin/settings.js';
import adminMedia from './admin/media.js';
import users from './admin/users.js';
import { authStaff } from '../middleware/auth.js';

export default (ctx) => {
  const api = Router();
  // Public
  api.use('/webhooks', webhooks(ctx));
  api.use('/feeds', feeds(ctx));
  api.use('/media', media(ctx));
  api.use('/account', account(ctx));
  api.use('/newsletter', newsletter(ctx));
  api.use('/contact', contact(ctx));
  api.use('/admin/auth', adminAuth(ctx));
  api.use('/', shop(ctx));
  // Back office (staff JWT)
  const admin = Router();
  admin.use(authStaff);
  admin.use('/dashboard', dashboard(ctx));
  admin.use('/products', products(ctx));
  admin.use('/collections', collections(ctx));
  admin.use('/orders', orders(ctx));
  admin.use('/customers', customers(ctx));
  admin.use('/reviews', reviews(ctx));
  admin.use('/coupons', coupons(ctx));
  admin.use('/pages', pages(ctx));
  admin.use('/subscribers', subscribers(ctx));
  admin.use('/messages', messages(ctx));
  admin.use('/settings', settings(ctx));
  admin.use('/media', adminMedia(ctx));
  admin.use('/users', users(ctx));
  api.use('/admin', admin);
  return api;
};
