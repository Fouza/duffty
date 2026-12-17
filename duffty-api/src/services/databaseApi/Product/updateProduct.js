import { productsCollection } from '../../../models/index.js';
import slugify from '../../../helpers/slugify.js';
import normalizeVariants from './normalizeVariants.js';

export default async function updateProduct(id, data) {
  const patch = { ...data };
  delete patch._id; delete patch.ratingAvg; delete patch.ratingCount; delete patch.salesCount;
  if (patch.slug) patch.slug = slugify(patch.slug);
  if (patch.variants) patch.variants = normalizeVariants(patch.variants, patch.slug || 'product');
  return productsCollection.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean();
}
