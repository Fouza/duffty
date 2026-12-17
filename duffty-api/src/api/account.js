// Customer accounts: register, login, password reset, profile, orders
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import * as databaseApi from '../services/databaseApi/index.js';
import { authCustomer } from '../middleware/auth.js';
import { signToken } from '../helpers/jwt.js';
import { badRequest, unauthorized, notFound } from '../helpers/errors.js';
import { loginLimit } from '../helpers/rateLimits.js';
import { randomToken } from '../helpers/random.js';
import { sendPasswordReset } from '../services/mailApi/emails.js';
import { customersCollection } from '../models/index.js';
import { pickLang } from '../helpers/languages.js';

const publicCustomer = ({ password: _p, resetToken: _r, resetTokenExp: _e, notes: _n, ...c }) => c;

export default () => {
  const router = Router();

  router.post('/register', loginLimit, async (req, res) => {
    const { email, password, firstName, lastName, language, newsletter } = req.body;
    if (!email || !password || password.length < 8) throw badRequest('password_too_short');
    const existing = await databaseApi.getCustomerByEmail(email, { withPassword: true });
    if (existing?.password) throw badRequest('email_taken');
    const hash = await bcrypt.hash(password, 10);
    const lang = pickLang(language);
    const customer = existing
      ? await databaseApi.updateCustomer(existing._id, { password: hash, firstName, lastName, isGuest: false, language: lang })
      : (await databaseApi.insertCustomer({ email, password: hash, firstName, lastName, isGuest: false, language: lang })).toObject();
    if (newsletter) databaseApi.subscribe({ email, language: lang, source: 'register' }).catch(() => {});
    res.status(201).json({ token: signToken({ _id: customer._id, type: 'customer' }, '30d'), customer: publicCustomer(customer) });
  });

  router.post('/login', loginLimit, async (req, res) => {
    const c = await databaseApi.getCustomerByEmail(req.body.email || '', { withPassword: true });
    if (!c?.password || !(await bcrypt.compare(req.body.password || '', c.password))) throw unauthorized('invalid_credentials');
    res.json({ token: signToken({ _id: c._id, type: 'customer' }, '30d'), customer: publicCustomer(c) });
  });

  router.post('/forgot', loginLimit, async (req, res) => {
    const c = await databaseApi.getCustomerByEmail(req.body.email || '');
    if (c) {
      const token = randomToken();
      await customersCollection.updateOne({ _id: c._id }, { resetToken: token, resetTokenExp: new Date(Date.now() + 3600e3) });
      await sendPasswordReset({ email: c.email, token, lang: req.body.language || c.language });
    }
    res.json({ ok: true }); // same answer either way (no account enumeration)
  });

  router.post('/reset', loginLimit, async (req, res) => {
    const { token, password } = req.body;
    if (!password || password.length < 8) throw badRequest('password_too_short');
    const c = await databaseApi.getCustomerByResetToken(token);
    if (!c) throw badRequest('reset_link_invalid');
    await customersCollection.updateOne({ _id: c._id }, { password: await bcrypt.hash(password, 10), isGuest: false, $unset: { resetToken: 1, resetTokenExp: 1 } });
    res.json({ token: signToken({ _id: c._id, type: 'customer' }, '30d'), customer: publicCustomer(c) });
  });

  router.get('/me', authCustomer, async (req, res) => {
    const c = await databaseApi.getCustomerById(req.user_id);
    if (!c) throw unauthorized();
    res.json(publicCustomer(c));
  });

  router.put('/me', authCustomer, async (req, res) => {
    const { firstName, lastName, phone, address, language } = req.body;
    res.json(publicCustomer(await databaseApi.updateCustomer(req.user_id, { firstName, lastName, phone, address, language: pickLang(language) })));
  });

  router.put('/me/password', authCustomer, async (req, res) => {
    const { currentPassword, password } = req.body;
    if (!password || password.length < 8) throw badRequest('password_too_short');
    const c = await customersCollection.findById(req.user_id).select('+password');
    if (!(await bcrypt.compare(currentPassword || '', c.password || ''))) throw badRequest('invalid_credentials');
    c.password = await bcrypt.hash(password, 10); await c.save();
    res.json({ ok: true });
  });

  router.get('/orders', authCustomer, async (req, res) => res.json(await databaseApi.getCustomerOrders(req.user_id)));
  router.get('/orders/:id', authCustomer, async (req, res) => {
    const o = await databaseApi.getOrderById(req.params.id);
    if (!o || String(o.customerId) !== String(req.user_id)) throw notFound();
    const { marketing: _m, internalNote: _n, ...safe } = o;
    res.json(safe);
  });

  return router;
};
