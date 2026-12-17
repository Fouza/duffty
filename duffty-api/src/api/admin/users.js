import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { ROLES } from '../../helpers/roles.js';
import { badRequest, forbidden } from '../../helpers/errors.js';

export default () => {
  const router = Router();
  router.use(requireRoles(ROLES.ADMIN));
  const isSuper = (req) => req.scope.includes(ROLES.SUPERADMIN);
  router.get('/', async (_req, res) => res.json(await databaseApi.getUsers()));
  router.post('/', async (req, res) => {
    if (!req.body.password || req.body.password.length < 8) throw badRequest('Password must have at least 8 characters');
    if (req.body.roles?.includes(ROLES.SUPERADMIN) && !isSuper(req)) throw forbidden();
    res.status(201).json(await databaseApi.insertUser(req.body));
  });
  router.put('/:id', validateObjectId(), async (req, res) => {
    if (req.body.roles?.includes(ROLES.SUPERADMIN) && !isSuper(req)) throw forbidden();
    if (req.body.password && req.body.password.length < 8) throw badRequest('Password must have at least 8 characters');
    res.json(await databaseApi.updateUser(req.params.id, req.body));
  });
  router.delete('/:id', validateObjectId(), async (req, res) => {
    if (String(req.params.id) === String(req.user_id)) throw badRequest('You cannot delete yourself');
    await databaseApi.deleteUser(req.params.id); res.json({ ok: true });
  });
  return router;
};
