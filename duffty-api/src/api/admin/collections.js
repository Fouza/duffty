import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_EDIT_CONTENT } from '../../helpers/roles.js';

export default () => {
  const router = Router();
  router.get('/', async (_req, res) => res.json(await databaseApi.getCollections({ onlyActive: false })));
  router.post('/', requireRoles(...CAN_EDIT_CONTENT), async (req, res) => res.status(201).json(await databaseApi.insertCollection(req.body)));
  router.put('/:id', validateObjectId(), requireRoles(...CAN_EDIT_CONTENT), async (req, res) => res.json(await databaseApi.updateCollection(req.params.id, req.body)));
  router.delete('/:id', validateObjectId(), requireRoles(...CAN_EDIT_CONTENT), async (req, res) => { await databaseApi.deleteCollection(req.params.id); res.json({ ok: true }); });
  return router;
};
