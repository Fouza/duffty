import * as databaseApi from '../databaseApi/index.js';
import { sendOrderCancelled } from '../mailApi/emails.js';

// Gives the stock back once, frees the coupon, optionally emails the customer
export default async function cancelOrder(orderId, { by = 'system', note = 'Cancelled', notify = false, status = 'cancelled' } = {}) {
  const order = await databaseApi.getOrderById(orderId);
  if (!order) return null;
  if (!order.stockRestored) {
    await databaseApi.adjustStock(order.items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })), 1);
    if (order.couponCode) await databaseApi.incrementCouponUse(order.couponCode, -1);
  }
  const $set = { status, stockRestored: true };
  if (order.payment.status === 'pending') $set['payment.status'] = 'failed';
  const updated = await databaseApi.updateOrder(orderId, $set, { status, note, by });
  if (notify) await sendOrderCancelled(updated);
  return updated;
}
