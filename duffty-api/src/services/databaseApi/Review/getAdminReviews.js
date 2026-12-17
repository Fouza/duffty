import { reviewsCollection } from '../../../models/index.js';
export default (q = {}) => reviewsCollection.find(q.status ? { status: q.status } : {}).sort({ createdAt: -1 }).limit(500).populate('productId', 'name slug images').lean();
