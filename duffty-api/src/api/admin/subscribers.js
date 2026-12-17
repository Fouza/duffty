import { Router } from 'express';
import dayjs from 'dayjs';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_MANAGE_SHOP } from '../../helpers/roles.js';
import toCsv from '../../helpers/csv.js';

export default () => {
  const router = Router();
  router.use(requireRoles(...CAN_MANAGE_SHOP));
  router.get('/', async (req, res) => res.json(await databaseApi.getSubscribers(req.query)));
  router.get('/export.csv', async (_req, res) => {
    const subs = await databaseApi.getSubscribers({ status: 'confirmed' });
    res.type('text/csv').attachment('duffty-newsletter.csv').send(toCsv(subs, [['Email', (s) => s.email], ['Language', (s) => s.language], ['Source', (s) => s.source], ['Confirmed', (s) => dayjs(s.confirmedAt).format('DD.MM.YYYY')]]));
  });
  router.delete('/:id', validateObjectId(), async (req, res) => { await databaseApi.deleteSubscriber(req.params.id); res.json({ ok: true }); });
  return router;
};
