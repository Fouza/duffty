import { couponsCollection } from '../../../models/index.js';
export default (code, by = 1) => (code ? couponsCollection.updateOne({ code }, { $inc: { usedCount: by } }) : null);
