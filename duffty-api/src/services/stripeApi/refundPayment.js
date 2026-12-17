import { getStripe } from './client.js';
// amount in EUR; empty = full refund
export default (paymentIntentId, amount) => getStripe().refunds.create({ payment_intent: paymentIntentId, ...(amount ? { amount: Math.round(amount * 100) } : {}) });
