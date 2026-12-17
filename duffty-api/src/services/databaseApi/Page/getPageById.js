import { pagesCollection } from '../../../models/index.js';
export default (id) => pagesCollection.findById(id).lean();
