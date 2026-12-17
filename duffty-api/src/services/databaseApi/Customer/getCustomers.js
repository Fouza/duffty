import { customersCollection } from '../../../models/index.js';
import escapeRegex from '../../../helpers/escapeRegex.js';
export default async function getCustomers(q = {}) {
  const filter = {};
  if (q.search) { const rx = new RegExp(escapeRegex(q.search.trim()), 'i'); filter.$or = [{ email: rx }, { firstName: rx }, { lastName: rx }]; }
  if (q.type === 'registered') filter.isGuest = false;
  if (q.type === 'guest') filter.isGuest = true;
  const limit = Math.min(Number(q.limit) || 50, 1000);
  const page = Math.max(Number(q.page) || 1, 1);
  const [items, total] = await Promise.all([
    customersCollection.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    customersCollection.countDocuments(filter),
  ]);
  return { items, total, page, pages: Math.ceil(total / limit) };
}
