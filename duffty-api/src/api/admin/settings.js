import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
import requireRoles from '../../middleware/requireRoles.js';
import { ROLES, CAN_EDIT_CONTENT } from '../../helpers/roles.js';
import { isStripeConfigured } from '../../services/stripeApi/client.js';
import sendMail from '../../services/mailApi/sendMail.js';
import layout from '../../services/mailApi/layout.js';
import config from '../../config.js';

// Content sections editors may change; the rest needs an admin
const CONTENT_SECTIONS = ['announcements', 'hero', 'benefits', 'values', 'universe', 'newsletter', 'faq', 'seo'];

export default () => {
  const router = Router();
  router.get('/', async (_req, res) => {
    const s = await databaseApi.getSettings({ withSecrets: true });
    if (s.marketing?.metaConversionsApiToken) s.marketing.metaConversionsApiToken = '••••••';
    res.json({ ...s, system: { stripeConfigured: isStripeConfigured(), stripeWebhookConfigured: !!config.stripe.webhookSecret, mailConfigured: !!config.mail.host, shopUrl: config.shopUrl, apiUrl: config.apiUrl } });
  });
  router.put('/', requireRoles(...CAN_EDIT_CONTENT), async (req, res, next) => {
    const isAdmin = (req.scope || []).some((r) => [ROLES.ADMIN, ROLES.SUPERADMIN].includes(r));
    const patch = { ...req.body }; delete patch.system;
    if (!isAdmin) for (const k of Object.keys(patch)) if (!CONTENT_SECTIONS.includes(k)) return next(Object.assign(new Error('Only admins can change this section'), { status: 403 }));
    const s = await databaseApi.updateSettings(patch);
    res.json(s);
  });
  router.post('/test-email', requireRoles(ROLES.ADMIN), async (req, res) => {
    const settings = await databaseApi.getSettings();
    const r = await sendMail({ to: req.body.to, subject: 'DUFFTY – Test-E-Mail', html: layout({ title: 'Test erfolgreich', body: '<p>Der E-Mail-Versand funktioniert. 🎉</p>', settings }) });
    res.json(r);
  });
  return router;
};
