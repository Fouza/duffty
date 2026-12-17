// Webhooks are mounted before any auth and verify the provider signature.
import { Router } from 'express';
import constructWebhookEvent from '../services/stripeApi/constructWebhookEvent.js';
import { markOrderPaid, cancelOrder } from '../services/orderFlow/index.js';
import * as databaseApi from '../services/databaseApi/index.js';

export default () => {
  const router = Router();
  router.post('/stripe', async (req, res) => {
    let event;
    try {
      event = constructWebhookEvent(req.rawBody, req.headers['stripe-signature']);
    } catch (err) {
      return res.status(400).json({ errorMessage: `Webhook signature: ${err.message}` });
    }
    const session = event.data.object;
    const orderId = session.metadata?.orderId || session.client_reference_id;
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      if (session.payment_status === 'paid') await markOrderPaid(orderId, { by: 'stripe', paymentIntentId: session.payment_intent });
      else await databaseApi.updateOrder(orderId, { 'payment.stripePaymentIntentId': session.payment_intent }, { status: 'pending', note: 'Payment processing (e.g. SEPA)', by: 'stripe' });
    }
    if (event.type === 'checkout.session.expired' || event.type === 'checkout.session.async_payment_failed') {
      const o = await databaseApi.getOrderById(orderId);
      if (o && o.payment.status !== 'paid' && o.status === 'pending') await cancelOrder(orderId, { by: 'stripe', note: event.type === 'checkout.session.expired' ? 'Checkout abandoned (expired)' : 'Payment failed' });
    }
    res.json({ received: true });
  });
  return router;
};
