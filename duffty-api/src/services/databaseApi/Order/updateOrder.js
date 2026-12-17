import { ordersCollection } from '../../../models/index.js';

// Partial update + optional timeline entry
export default function updateOrder(id, $set = {}, timelineEntry) {
  const update = { $set };
  if (timelineEntry) update.$push = { timeline: { ...timelineEntry, at: new Date() } };
  return ordersCollection.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean();
}
