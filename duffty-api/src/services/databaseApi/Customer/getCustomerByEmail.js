import { customersCollection } from '../../../models/index.js';
export default (email, { withPassword = false } = {}) => {
  const q = customersCollection.findOne({ email: String(email).toLowerCase().trim() });
  if (withPassword) q.select('+password');
  return q.lean();
};
