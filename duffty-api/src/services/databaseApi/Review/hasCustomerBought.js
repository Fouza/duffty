import { ordersCollection } from '../../../models/index.js';
export default async (email, productId) => !!(await ordersCollection.exists({
  email: String(email).toLowerCase(), 'items.productId': productId, status: { $in: ['paid', 'processing', 'shipped', 'delivered'] },
}));
