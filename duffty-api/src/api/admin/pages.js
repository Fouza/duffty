import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_EDIT_CONTENT } from '../../helpers/roles.js';
import { notFound } from '../../helpers/errors.js';

export default () => {
  const router = Router();
  router.get('/', async (_req, res) => res.json(await databaseApi.getPages({ onlyActive: false })));
  router.get('/:id', validateObjectId(), async (req, res) => { const p = await databaseApi.getPageById(req.params.id); if (!p) throw notFound(); res.json(p); });
  router.post('/', requireRoles(...CAN_EDIT_CONTENT), async (req, res) => res.status(201).json(await databaseApi.insertPage(req.body)));
  router.put('/:id', validateObjectId(), requireRoles(...CAN_EDIT_CONTENT), async (req, res) => res.json(await databaseApi.updatePage(req.params.id, req.body)));
  router.delete('/:id', validateObjectId(), requireRoles(...CAN_EDIT_CONTENT), async (req, res) => { await databaseApi.deletePage(req.params.id); res.json({ ok: true }); });
  return router;
};
