import { productsCollection } from '../../../models/index.js';
export default (slug, { onlyActive = true } = {}) =>
  productsCollection.findOne({ slug, ...(onlyActive ? { status: 'active' } : {}) }).populate('collectionIds', 'slug name').lean();
