import { productsCollection } from '../../../models/index.js';
import escapeRegex from '../../../helpers/escapeRegex.js';

export default async function getAdminProducts(q = {}) {
  const filter = {};
  if (q.status) filter.status = q.status;
  if (q.search) filter.$or = [{ name: new RegExp(escapeRegex(q.search), 'i') }, { 'variants.sku': new RegExp(escapeRegex(q.search), 'i') }];
  if (q.lowStock === 'true') filter.$expr = { $lte: [{ $min: '$variants.stock' }, '$lowStockThreshold'] };
  return productsCollection.find(filter).sort({ sortOrder: 1, createdAt: -1 }).select('-description').lean();
}
