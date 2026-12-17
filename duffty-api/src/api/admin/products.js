import { Router } from 'express';
import * as databaseApi from '../../services/databaseApi/index.js';
import validateObjectId from '../../middleware/validateObjectId.js';
import requireRoles from '../../middleware/requireRoles.js';
import { CAN_MANAGE_SHOP, CAN_EDIT_CONTENT } from '../../helpers/roles.js';
import { notFound } from '../../helpers/errors.js';
import { productsCollection } from '../../models/index.js';
import toCsv from '../../helpers/csv.js';

export default () => {
  const router = Router();
  router.get('/', async (req, res) => res.json(await databaseApi.getAdminProducts(req.query)));

  router.get('/export.csv', async (_req, res) => {
    const products = await databaseApi.getAdminProducts();
    const rows = products.flatMap((p) => p.variants.map((v) => ({ p, v })));
    res.type('text/csv').attachment('duffty-products.csv').send(toCsv(rows, [
      ['Product', (r) => r.p.name], ['Status', (r) => r.p.status], ['SKU', (r) => r.v.sku], ['Size ml', (r) => r.v.sizeMl],
      ['Price', (r) => r.v.price], ['Old price', (r) => r.v.compareAtPrice ?? ''], ['Stock', (r) => r.v.stock], ['Sold', (r) => r.p.salesCount],
    ]));
  });

  router.get('/:id', validateObjectId(), async (req, res) => {
    const p = await databaseApi.getProductById(req.params.id);
    if (!p) throw notFound();
    res.json(p);
  });
  router.post('/', requireRoles(...CAN_EDIT_CONTENT), async (req, res) => res.status(201).json(await databaseApi.insertProduct(req.body)));
  router.put('/:id', validateObjectId(), requireRoles(...CAN_EDIT_CONTENT), async (req, res) => res.json(await databaseApi.updateProduct(req.params.id, req.body)));
  router.delete('/:id', validateObjectId(), requireRoles(...CAN_MANAGE_SHOP), async (req, res) => { await databaseApi.deleteProduct(req.params.id); res.json({ ok: true }); });

  router.post('/:id/duplicate', validateObjectId(), requireRoles(...CAN_EDIT_CONTENT), async (req, res) => {
    const p = await databaseApi.getProductById(req.params.id);
    if (!p) throw notFound();
    const { _id, createdAt, updatedAt, ratingAvg, ratingCount, salesCount, ...rest } = p;
    const suffix = Date.now().toString(36).slice(-4);
    const copy = await databaseApi.insertProduct({
      ...rest, name: `${p.name} (Kopie)`, slug: `${p.slug}-${suffix}`, status: 'draft',
      variants: p.variants.map(({ _id: _v, ...v }) => ({ ...v, sku: `${v.sku}-${suffix}`.toUpperCase() })),
    });
    res.status(201).json(copy);
  });

  // Inline price / stock edit from the list
  router.patch('/:id/variants/:variantId', validateObjectId('id'), validateObjectId('variantId'), requireRoles(...CAN_MANAGE_SHOP), async (req, res) => {
    const p = await databaseApi.updateVariantQuick(req.params.id, req.params.variantId, req.body);
    if (!p) throw notFound();
    res.json(p);
  });

  router.patch('/bulk/status', requireRoles(...CAN_MANAGE_SHOP), async (req, res) => {
    const { ids = [], status } = req.body;
    await productsCollection.updateMany({ _id: { $in: ids } }, { status });
    res.json({ ok: true });
  });

  // Drag-and-drop ordering: [{ _id, sortOrder }]
  router.patch('/bulk/order', requireRoles(...CAN_EDIT_CONTENT), async (req, res) => {
    await productsCollection.bulkWrite((req.body.items || []).map((i) => ({ updateOne: { filter: { _id: i._id }, update: { sortOrder: i.sortOrder } } })));
    res.json({ ok: true });
  });
  return router;
};
