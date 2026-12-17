import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
export default () => {
  const router = Router();
  router.get('/', async (req, res) => res.json(await databaseApi.getDashboardStats({ days: Math.min(Number(req.query.days) || 30, 365) })));
  return router;
};
