import { productsCollection } from '../../../models/index.js';
export default (id) => productsCollection.findById(id).lean();
