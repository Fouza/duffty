import { messagesCollection } from '../../../models/index.js';
export default (q = {}) => messagesCollection.find(q.status ? { status: q.status } : {}).sort({ createdAt: -1 }).limit(500).lean();
