import { collectionsCollection } from '../../../models/index.js';
import slugify from '../../../helpers/slugify.js';
export default (data) => collectionsCollection.create({ ...data, slug: slugify(data.slug || data.name?.en || data.name?.de) });
