import mongoose from 'mongoose';
import { productsCollection, reviewsCollection } from '../../../models/index.js';

export default async function recomputeProductRating(productId) {
  const [r] = await reviewsCollection.aggregate([
    { $match: { productId: new mongoose.Types.ObjectId(String(productId)), status: 'approved' } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await productsCollection.updateOne({ _id: productId }, { ratingAvg: r ? Math.round(r.avg * 10) / 10 : 0, ratingCount: r?.count || 0 });
}
