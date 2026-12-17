import { pagesCollection } from '../../../models/index.js';
import slugify from '../../../helpers/slugify.js';
export default (id, data) => { const p = { ...data }; delete p._id; if (p.slug) p.slug = slugify(p.slug); return pagesCollection.findByIdAndUpdate(id, p, { new: true, runValidators: true }).lean(); };
