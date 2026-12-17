import mongoose from 'mongoose';
import { reviewsCollection } from '../../../models/index.js';

const SORTS = { latest: { createdAt: -1 }, highest: { rating: -1, createdAt: -1 }, lowest: { rating: 1, createdAt: -1 } };

export default async function getProductReviews(productId, q = {}) {
  const pid = new mongoose.Types.ObjectId(String(productId));
  const filter = { productId: pid, status: 'approved' };
  if (q.rating) filter.rating = Number(q.rating);
  const limit = Math.min(Number(q.limit) || 6, 50);
  const page = Math.max(Number(q.page) || 1, 1);
  const [items, total, histogramRaw] = await Promise.all([
    reviewsCollection.find(filter).sort(SORTS[q.sort] || SORTS.latest).skip((page - 1) * limit).limit(limit).select('-email').lean(),
    reviewsCollection.countDocuments(filter),
    reviewsCollection.aggregate([{ $match: { productId: pid, status: 'approved' } }, { $group: { _id: '$rating', count: { $sum: 1 } } }]),
  ]);
  const histogram = [5, 4, 3, 2, 1].map((r) => ({ rating: r, count: histogramRaw.find((h) => h._id === r)?.count || 0 }));
  return { items, total, page, pages: Math.ceil(total / limit), histogram };
}
