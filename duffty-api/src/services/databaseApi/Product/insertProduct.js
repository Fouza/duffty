import { productsCollection } from '../../../models/index.js';
import slugify from '../../../helpers/slugify.js';
import normalizeVariants from './normalizeVariants.js';

export default async function insertProduct(data) {
  const slug = slugify(data.slug || data.name);
  return productsCollection.create({ ...data, slug, variants: normalizeVariants(data.variants, slug) });
}
