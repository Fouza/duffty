import * as databaseApi from '../databaseApi/index.js';
import notifyNewOrder from './notifyNewOrder.js';
import sendPurchaseEvent from '../metaApi/sendPurchaseEvent.js';
import { sendOrderConfirmation } from '../mailApi/emails.js';
import { emitToStaff, SOCKET_EVENTS } from '../../socket.js';

// Idempotent: a second call (webhook retry) does nothing
export default async function markOrderPaid(orderId, { by = 'stripe', paymentIntentId } = {}) {
  const order = await databaseApi.getOrderById(orderId, { withToken: true });
  if (!order || order.payment.status === 'paid') return order;
  const updated = await databaseApi.updateOrder(orderId, {
    'payment.status': 'paid', 'payment.paidAt': new Date(), status: 'paid',
    ...(paymentIntentId ? { 'payment.stripePaymentIntentId': paymentIntentId } : {}),
  }, { status: 'paid', note: by === 'stripe' ? 'Payment received (Stripe)' : 'Payment marked as received', by });
  const full = { ...updated, accessToken: order.accessToken };
  if (order.customerId) await databaseApi.recordCustomerOrder(order.customerId, order.total);
  if (order.payment.method === 'stripe') await notifyNewOrder(full);
  else { await sendOrderConfirmation(full); emitToStaff(SOCKET_EVENTS.ORDER_UPDATED, { _id: String(orderId) }); }
  sendPurchaseEvent(full).catch(() => {});
  return full;
}
