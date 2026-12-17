import { ordersCollection } from '../../../models/index.js';
export default (sessionId) => ordersCollection.findOne({ 'payment.stripeSessionId': sessionId }).lean();
