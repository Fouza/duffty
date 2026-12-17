import { pagesCollection } from '../../../models/index.js';
export default (id) => pagesCollection.findByIdAndDelete(id);
