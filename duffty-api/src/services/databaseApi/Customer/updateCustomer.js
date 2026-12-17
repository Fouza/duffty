import { customersCollection } from '../../../models/index.js';
export default (id, patch) => customersCollection.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean();
