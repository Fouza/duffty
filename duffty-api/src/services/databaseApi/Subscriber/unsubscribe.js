import { subscribersCollection } from '../../../models/index.js';
export default (email) => subscribersCollection.findOneAndUpdate({ email: String(email).toLowerCase() }, { status: 'unsubscribed', unsubscribedAt: new Date() }, { new: true }).lean();
