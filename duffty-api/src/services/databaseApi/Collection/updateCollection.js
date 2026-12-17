import { collectionsCollection } from '../../../models/index.js';
import slugify from '../../../helpers/slugify.js';
export default (id, data) => {
  const patch = { ...data }; delete patch._id;
  if (patch.slug) patch.slug = slugify(patch.slug);
  return collectionsCollection.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean();
};
