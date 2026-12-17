import { productsCollection } from '../../../models/index.js';

// Same gender or same family first, then best sellers
export default async function getRelatedProducts(product, limit = 4) {
  const items = await productsCollection.find({
    _id: { $ne: product._id }, status: 'active',
    $or: [{ families: { $in: product.families || [] } }, { gender: product.gender }],
  }).sort({ salesCount: -1 }).limit(limit).select('-description -seo').lean();
  return items;
}
