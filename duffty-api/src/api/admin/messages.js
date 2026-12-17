import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_MANAGE_SHOP } from '../../helpers/roles.js';

export default () => {
  const router = Router();
  router.use(requireRoles(...CAN_MANAGE_SHOP));
  router.get('/', async (req, res) => res.json(await databaseApi.getMessages(req.query)));
  router.patch('/:id', validateObjectId(), async (req, res) => res.json(await databaseApi.updateMessage(req.params.id, { status: req.body.status })));
  router.delete('/:id', validateObjectId(), async (req, res) => { await databaseApi.deleteMessage(req.params.id); res.json({ ok: true }); });
  return router;
};
