import { Router } from 'express';
import dayjs from 'dayjs';
import * as databaseApi from '../../services/databaseApi/index.js';
import { changeOrderStatus, refundOrder, CARRIER_TRACKING_URLS } from '../../services/orderFlow/index.js';
import { sendOrderConfirmation, sendOrderShipped } from '../../services/mailApi/emails.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_MANAGE_SHOP } from '../../helpers/roles.js';
import { notFound } from '../../helpers/errors.js';
import toCsv from '../../helpers/csv.js';

export default () => {
  const router = Router();
  router.use(requireRoles(...CAN_MANAGE_SHOP));
  const by = async (req) => { const u = await databaseApi.getUserById(req.user_id); return u ? `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email : 'staff'; };

  router.get('/', async (req, res) => res.json(await databaseApi.getOrders(req.query)));
  router.get('/carriers', (_req, res) => res.json(Object.keys(CARRIER_TRACKING_URLS)));

  router.get('/export.csv', async (req, res) => {
    const { items } = await databaseApi.getOrders({ ...req.query, limit: 500 });
    res.type('text/csv').attachment(`duffty-orders-${dayjs().format('YYYY-MM-DD')}.csv`).send(toCsv(items, [
      ['Number', (o) => o.number], ['Date', (o) => dayjs(o.createdAt).format('DD.MM.YYYY HH:mm')], ['Status', (o) => o.status], ['Payment', (o) => `${o.payment.method}/${o.payment.status}`],
      ['Email', (o) => o.email], ['Name', (o) => `${o.shippingAddress?.firstName || ''} ${o.shippingAddress?.lastName || ''}`],
      ['Street', (o) => o.shippingAddress?.street], ['ZIP', (o) => o.shippingAddress?.zip], ['City', (o) => o.shippingAddress?.city], ['Country', (o) => o.shippingAddress?.country],
      ['Items', (o) => o.items.map((i) => `${i.quantity}x ${i.name} ${i.sizeMl}ml`).join(', ')],
      ['Subtotal', (o) => o.subtotal], ['Discount', (o) => o.discount], ['Shipping', (o) => o.shipping], ['Total', (o) => o.total], ['VAT', (o) => o.vatAmount], ['Coupon', (o) => o.couponCode || ''],
      ['Tracking', (o) => o.tracking?.number || ''],
    ]));
  });

  router.get('/:id', validateObjectId(), async (req, res) => {
    const o = await databaseApi.getOrderById(req.params.id);
    if (!o) throw notFound();
    const customer = o.customerId ? await databaseApi.getCustomerById(o.customerId) : null;
    res.json({ ...o, customer });
  });

  // { status: processing|shipped|delivered|paid|cancelled, note, tracking: { carrier, number, url }, notify }
  router.patch('/:id/status', validateObjectId(), async (req, res) => res.json(await changeOrderStatus(req.params.id, req.body, await by(req))));
  router.post('/:id/refund', validateObjectId(), async (req, res) => res.json(await refundOrder(req.params.id, { by: await by(req), restock: req.body.restock !== false, note: req.body.note })));

  router.patch('/:id/note', validateObjectId(), async (req, res) => res.json(await databaseApi.updateOrder(req.params.id, { internalNote: req.body.internalNote })));
  router.patch('/:id/address', validateObjectId(), async (req, res) => res.json(await databaseApi.updateOrder(req.params.id, { shippingAddress: req.body.shippingAddress }, { status: 'note', note: 'Shipping address changed', by: await by(req) })));

  router.post('/:id/resend', validateObjectId(), async (req, res) => {
    const o = await databaseApi.getOrderById(req.params.id, { withToken: true });
    if (!o) throw notFound();
    if (req.body.type === 'shipped') await sendOrderShipped(o); else await sendOrderConfirmation(o);
    await databaseApi.updateOrder(o._id, {}, { status: 'note', note: `Email re-sent (${req.body.type || 'confirmation'})`, by: await by(req) });
    res.json({ ok: true });
  });
  return router;
};
