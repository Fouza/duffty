import { Router } from 'express';
import * as databaseApi from '../services/databaseApi/index.js';
import { sendAdminContactMessage } from '../services/mailApi/emails.js';
import { badRequest } from '../helpers/errors.js';
import { formLimit } from '../helpers/rateLimits.js';
import { emitToStaff, SOCKET_EVENTS } from '../socket.js';

export default () => {
  const router = Router();
  router.post('/', formLimit, async (req, res) => {
    const { name, email, subject, message, orderNumber, language, website } = req.body;
    if (website) return res.json({ ok: true }); // honeypot field filled by bots
    if (!name || !email || !message) throw badRequest('missing_fields');
    const msg = await databaseApi.insertMessage({ name, email, subject, message: String(message).slice(0, 5000), orderNumber, language });
    emitToStaff(SOCKET_EVENTS.NEW_MESSAGE, { _id: String(msg._id), name });
    await sendAdminContactMessage(msg);
    res.status(201).json({ ok: true });
  });
  return router;
};
