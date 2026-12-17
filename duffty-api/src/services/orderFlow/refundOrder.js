import * as databaseApi from '../databaseApi/index.js';
import refundPayment from '../stripeApi/refundPayment.js';
import { badRequest } from '../../helpers/errors.js';
import cancelOrder from './cancelOrder.js';

// Full refund. Stripe orders are refunded through Stripe; bank transfers must be paid back manually.
export default async function refundOrder(orderId, { by, restock = true, note } = {}) {
  const order = await databaseApi.getOrderById(orderId);
  if (!order) throw badRequest('Order not found');
  if (order.payment.status !== 'paid') throw badRequest('Order is not paid');
  if (order.payment.method === 'stripe') {
    if (!order.payment.stripePaymentIntentId) throw badRequest('No Stripe payment found');
    await refundPayment(order.payment.stripePaymentIntentId);
  }
  await databaseApi.updateOrder(orderId, { 'payment.status': 'refunded' });
  if (restock) return cancelOrder(orderId, { by, note: note || 'Refunded', status: 'refunded' });
  return databaseApi.updateOrder(orderId, { status: 'refunded' }, { status: 'refunded', note: note || 'Refunded', by });
}
