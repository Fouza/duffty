import { collectionsCollection } from '../../../models/index.js';
export default (slug) => collectionsCollection.findOne({ slug, active: true }).lean();
