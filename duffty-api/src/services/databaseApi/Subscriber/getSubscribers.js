import { subscribersCollection } from '../../../models/index.js';
export default (q = {}) => subscribersCollection.find(q.status ? { status: q.status } : {}).sort({ createdAt: -1 }).select('-confirmToken').lean();
