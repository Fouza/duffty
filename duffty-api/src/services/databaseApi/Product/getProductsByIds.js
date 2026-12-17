import { productsCollection } from '../../../models/index.js';
export default (ids) => productsCollection.find({ _id: { $in: ids } }).lean();
