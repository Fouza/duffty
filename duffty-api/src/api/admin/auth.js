// Back-office login (public part) + current user
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import * as databaseApi from '../../services/databaseApi/index.js';
import { usersCollection } from '../../models/index.js';
import { signToken } from '../../helpers/jwt.js';
import { unauthorized, badRequest } from '../../helpers/errors.js';
import { loginLimit } from '../../helpers/rateLimits.js';
import { randomToken } from '../../helpers/random.js';
import { sendPasswordReset } from '../../services/mailApi/emails.js';
import { authStaff } from '../../middleware/auth.js';

const safe = ({ password: _p, resetToken: _r, resetTokenExp: _e, ...u }) => u;

export default () => {
  const router = Router();
  router.post('/login', loginLimit, async (req, res) => {
    const u = await databaseApi.getUserByEmail(req.body.email || '', { withPassword: true });
    if (!u?.active || !(await bcrypt.compare(req.body.password || '', u.password))) throw unauthorized('Invalid email or password');
    await usersCollection.updateOne({ _id: u._id }, { lastLoginAt: new Date() });
    res.json({ token: signToken({ _id: u._id, roles: u.roles, type: 'staff' }, '7d'), user: safe(u) });
  });
  router.post('/forgot', loginLimit, async (req, res) => {
    const u = await databaseApi.getUserByEmail(req.body.email || '');
    if (u) {
      const token = randomToken();
      await usersCollection.updateOne({ _id: u._id }, { resetToken: token, resetTokenExp: new Date(Date.now() + 3600e3) });
      await sendPasswordReset({ email: u.email, token, lang: 'en', isStaff: true });
    }
    res.json({ ok: true });
  });
  router.post('/reset', loginLimit, async (req, res) => {
    const { token, password } = req.body;
    if (!password || password.length < 8) throw badRequest('Password must have at least 8 characters');
    const u = await usersCollection.findOne({ resetToken: token, resetTokenExp: { $gt: new Date() } });
    if (!u) throw badRequest('The link is invalid or expired');
    u.password = await bcrypt.hash(password, 10); u.resetToken = undefined; u.resetTokenExp = undefined; await u.save();
    res.json({ ok: true });
  });
  router.get('/me', authStaff, async (req, res) => {
    const u = await databaseApi.getUserById(req.user_id);
    if (!u?.active) throw unauthorized();
    res.json(u);
  });
  router.put('/me', authStaff, async (req, res) => {
    const { firstName, lastName, password, currentPassword } = req.body;
    const patch = { firstName, lastName };
    if (password) {
      const u = await usersCollection.findById(req.user_id).select('+password');
      if (!(await bcrypt.compare(currentPassword || '', u.password))) throw badRequest('Current password is wrong');
      if (password.length < 8) throw badRequest('Password must have at least 8 characters');
      patch.password = password;
    }
    res.json(await databaseApi.updateUser(req.user_id, patch));
  });
  return router;
};
