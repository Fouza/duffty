import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_MANAGE_SHOP } from '../../helpers/roles.js';
import recomputeProductRating from '../../services/databaseApi/Product/recomputeProductRating.js';

export default () => {
  const router = Router();
  router.use(requireRoles(...CAN_MANAGE_SHOP));
  router.get('/', async (req, res) => res.json(await databaseApi.getAdminReviews(req.query)));
  // Add a review by hand (e.g. imported from Instagram / email)
  router.post('/', async (req, res) => {
    const r = await databaseApi.insertReview({ ...req.body, status: req.body.status || 'approved' });
    await recomputeProductRating(r.productId);
    res.status(201).json(r);
  });
  router.patch('/:id', validateObjectId(), async (req, res) => {
    const { status, reply, title, body, rating, name } = req.body;
    const patch = Object.fromEntries(Object.entries({ status, reply, title, body, rating, name }).filter(([, v]) => v !== undefined));
    res.json(await databaseApi.updateReview(req.params.id, patch));
  });
  router.delete('/:id', validateObjectId(), async (req, res) => { await databaseApi.deleteReview(req.params.id); res.json({ ok: true }); });
  return router;
};
