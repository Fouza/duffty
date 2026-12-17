import { countersCollection } from '../../../models/index.js';
export default async function getNextOrderNumber() {
  const c = await countersCollection.findByIdAndUpdate('order', { $inc: { seq: 1 } }, { new: true, upsert: true });
  return `DF-${10000 + c.seq}`;
}
