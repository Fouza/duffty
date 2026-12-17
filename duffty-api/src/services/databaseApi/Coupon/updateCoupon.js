import { couponsCollection } from '../../../models/index.js';
export default (id, patch) => { delete patch._id; delete patch.usedCount; return couponsCollection.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean(); };
