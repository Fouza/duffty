import { customersCollection } from '../../../models/index.js';
export default (customerId, total) => customersCollection.updateOne({ _id: customerId }, { $inc: { ordersCount: 1, totalSpent: total }, lastOrderAt: new Date() });
