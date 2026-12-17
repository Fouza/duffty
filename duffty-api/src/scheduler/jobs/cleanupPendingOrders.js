// Every 30 min: Stripe orders still "pending" after 2 h → check Stripe, then mark paid or cancel (gives stock back).
// Bank-transfer orders unpaid after 14 days → cancelled with an email.
import { CronJob } from 'cron';
import dayjs from 'dayjs';
import { ordersCollection } from '../../models/index.js';
import { cancelOrder, markOrderPaid } from '../../services/orderFlow/index.js';
import { getStripe, isStripeConfigured } from '../../services/stripeApi/client.js';

export async function run() {
  const stale = await ordersCollection.find({ status: 'pending', 'payment.method': 'stripe', createdAt: { $lt: dayjs().subtract(2, 'hour').toDate() } }).lean();
  for (const o of stale) {
    try {
      if (isStripeConfigured() && o.payment.stripeSessionId) {
        const s = await getStripe().checkout.sessions.retrieve(o.payment.stripeSessionId);
        if (s.payment_status === 'paid') { await markOrderPaid(o._id, { by: 'stripe', paymentIntentId: s.payment_intent }); continue; }
        if (s.status === 'open') continue;
      }
      await cancelOrder(o._id, { by: 'system', note: 'Checkout not completed' });
    } catch (e) { console.error('[cleanupPendingOrders]', o.number, e.message); }
  }
  const unpaid = await ordersCollection.find({ status: 'awaiting_payment', createdAt: { $lt: dayjs().subtract(14, 'day').toDate() } }).lean();
  for (const o of unpaid) await cancelOrder(o._id, { by: 'system', note: 'Bank transfer not received within 14 days', notify: true });
  return { stale: stale.length, unpaid: unpaid.length };
}

export default () => new CronJob('*/30 * * * *', run, null, false, 'Europe/Berlin');
