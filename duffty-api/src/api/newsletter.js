import { Router } from 'express';
import * as databaseApi from '../services/databaseApi/index.js';
import { sendNewsletterConfirm, sendNewsletterWelcome } from '../services/mailApi/emails.js';
import { badRequest } from '../helpers/errors.js';
import { formLimit } from '../helpers/rateLimits.js';
import { pickLang } from '../helpers/languages.js';

export default () => {
  const router = Router();
  // Double opt-in: the subscriber gets a confirmation email first
  router.post('/subscribe', formLimit, async (req, res) => {
    const { email, language, source } = req.body;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) throw badRequest('invalid_email');
    const { subscriber, needsConfirmation } = await databaseApi.subscribe({ email, language: pickLang(language), source });
    if (needsConfirmation) await sendNewsletterConfirm(subscriber);
    res.json({ ok: true, needsConfirmation });
  });
  router.post('/confirm', async (req, res) => {
    const s = await databaseApi.confirmSubscriber(req.body.token || '-');
    if (!s) throw badRequest('link_invalid');
    await sendNewsletterWelcome(s);
    const settings = await databaseApi.getSettings();
    res.json({ ok: true, couponCode: settings.newsletter?.welcomeCouponCode || null });
  });
  router.post('/unsubscribe', async (req, res) => { await databaseApi.unsubscribe(req.body.email || ''); res.json({ ok: true }); });
  return router;
};
