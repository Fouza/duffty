import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_MANAGE_SHOP } from '../../helpers/roles.js';

export default () => {
  const router = Router();
  router.use(requireRoles(...CAN_MANAGE_SHOP));
  router.get('/', async (_req, res) => res.json(await databaseApi.getCoupons()));
  router.post('/', async (req, res) => res.status(201).json(await databaseApi.insertCoupon(req.body)));
  router.put('/:id', validateObjectId(), async (req, res) => res.json(await databaseApi.updateCoupon(req.params.id, req.body)));
  router.delete('/:id', validateObjectId(), async (req, res) => { await databaseApi.deleteCoupon(req.params.id); res.json({ ok: true }); });
  return router;
};
