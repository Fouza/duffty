import { pagesCollection } from '../../../models/index.js';
export default (slug) => pagesCollection.findOne({ slug, active: true }).lean();
