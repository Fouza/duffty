import { Router } from 'express';
import dayjs from 'dayjs';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_MANAGE_SHOP } from '../../helpers/roles.js';
import { notFound } from '../../helpers/errors.js';
import toCsv from '../../helpers/csv.js';

export default () => {
  const router = Router();
  router.use(requireRoles(...CAN_MANAGE_SHOP));
  router.get('/', async (req, res) => res.json(await databaseApi.getCustomers(req.query)));
  router.get('/export.csv', async (_req, res) => {
    const { items } = await databaseApi.getCustomers({ limit: 1000 });
    res.type('text/csv').attachment('duffty-customers.csv').send(toCsv(items, [
      ['Email', (c) => c.email], ['First name', (c) => c.firstName], ['Last name', (c) => c.lastName], ['Account', (c) => (c.isGuest ? 'guest' : 'registered')],
      ['Orders', (c) => c.ordersCount], ['Total spent', (c) => c.totalSpent], ['Country', (c) => c.address?.country], ['Language', (c) => c.language], ['Created', (c) => dayjs(c.createdAt).format('DD.MM.YYYY')],
    ]));
  });
  router.get('/:id', validateObjectId(), async (req, res) => {
    const c = await databaseApi.getCustomerById(req.params.id);
    if (!c) throw notFound();
    const { items: orders } = await databaseApi.getOrders({ customerId: c._id, limit: 100 });
    res.json({ ...c, orders });
  });
  router.patch('/:id', validateObjectId(), async (req, res) => {
    const { firstName, lastName, phone, notes, address } = req.body;
    res.json(await databaseApi.updateCustomer(req.params.id, { firstName, lastName, phone, notes, address }));
  });
  return router;
};
