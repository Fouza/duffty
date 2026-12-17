import { reviewsCollection } from '../../../models/index.js';
import recomputeProductRating from '../Product/recomputeProductRating.js';
export default async (id) => {
  const r = await reviewsCollection.findByIdAndDelete(id).lean();
  if (r) await recomputeProductRating(r.productId);
  return r;
};
