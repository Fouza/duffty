import { ordersCollection } from '../../../models/index.js';
export default (id, { withToken = false } = {}) => {
  const q = ordersCollection.findById(id);
  if (withToken) q.select('+accessToken');
  return q.lean();
};
