import { reviewsCollection } from '../../../models/index.js';
import recomputeProductRating from '../Product/recomputeProductRating.js';
export default async (id, patch) => {
  const r = await reviewsCollection.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean();
  if (r) await recomputeProductRating(r.productId);
  return r;
};
