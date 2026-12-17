import { customersCollection } from '../../../models/index.js';
export default (id) => customersCollection.findById(id).lean();
