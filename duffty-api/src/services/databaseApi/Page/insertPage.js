import { pagesCollection } from '../../../models/index.js';
import slugify from '../../../helpers/slugify.js';
export default (data) => pagesCollection.create({ ...data, slug: slugify(data.slug || data.title?.de) });
