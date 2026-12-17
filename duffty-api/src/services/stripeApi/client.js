import Stripe from 'stripe';
import config from '../../config.js';

let stripe = null;
export const isStripeConfigured = () => !!config.stripe.secretKey;
export function getStripe() {
  if (!config.stripe.secretKey) throw new Error('Stripe is not configured (STRIPE_SECRET_KEY)');
  stripe ??= new Stripe(config.stripe.secretKey);
  return stripe;
}
