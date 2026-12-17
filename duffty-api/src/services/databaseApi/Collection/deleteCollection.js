import { collectionsCollection, productsCollection } from '../../../models/index.js';
export default async (id) => {
  await productsCollection.updateMany({ collectionIds: id }, { $pull: { collectionIds: id } });
  return collectionsCollection.findByIdAndDelete(id);
};
