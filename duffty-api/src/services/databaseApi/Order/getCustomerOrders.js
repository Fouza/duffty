import { ordersCollection } from '../../../models/index.js';
export default (customerId) => ordersCollection.find({ customerId }).sort({ createdAt: -1 }).select('-marketing -internalNote').lean();
