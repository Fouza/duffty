import { ordersCollection } from '../../../models/index.js';
import escapeRegex from '../../../helpers/escapeRegex.js';

export default async function getOrders(q = {}) {
  const filter = {};
  if (q.status) filter.status = { $in: q.status.split(',') };
  if (q.paymentStatus) filter['payment.status'] = q.paymentStatus;
  if (q.customerId) filter.customerId = q.customerId;
  if (q.from || q.to) {
    filter.createdAt = {};
    if (q.from) filter.createdAt.$gte = new Date(q.from);
    if (q.to) filter.createdAt.$lte = new Date(`${q.to}T23:59:59`);
  }
  if (q.search) {
    const rx = new RegExp(escapeRegex(q.search.trim()), 'i');
    filter.$or = [{ number: rx }, { email: rx }, { 'shippingAddress.lastName': rx }, { 'shippingAddress.firstName': rx }];
  }
  const limit = Math.min(Number(q.limit) || 50, 500);
  const page = Math.max(Number(q.page) || 1, 1);
  const [items, total] = await Promise.all([
    ordersCollection.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    ordersCollection.countDocuments(filter),
  ]);
  return { items, total, page, pages: Math.ceil(total / limit) };
}
