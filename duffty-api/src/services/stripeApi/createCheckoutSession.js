// Stripe Checkout: Stripe shows every payment method enabled in the dashboard
// (cards, PayPal, Klarna, Apple Pay, Google Pay, SEPA...). Prices already include VAT.
import config from '../../config.js';
import { getStripe } from './client.js';

const toCents = (n) => Math.round(n * 100);
const STRIPE_LOCALES = { de: 'de', en: 'en', fr: 'fr' };

export default async function createCheckoutSession(order) {
  const stripe = getStripe();
  const lang = order.language || 'de';
  const lineItems = order.items.map((i) => ({
    quantity: i.quantity,
    price_data: {
      currency: 'eur', unit_amount: toCents(i.unitPrice),
      product_data: { name: `DUFFTY ${i.name} – ${i.sizeMl} ml`, ...(i.image?.startsWith('http') ? { images: [i.image] } : {}) },
    },
  }));
  let discounts;
  if (order.discount > 0) {
    const coupon = await stripe.coupons.create({ amount_off: toCents(order.discount), currency: 'eur', duration: 'once', name: order.couponCode || 'Rabatt' });
    discounts = [{ coupon: coupon.id }];
  }
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: STRIPE_LOCALES[lang] || 'auto',
    customer_email: order.email,
    client_reference_id: String(order._id),
    metadata: { orderId: String(order._id), orderNumber: order.number },
    line_items: lineItems,
    discounts,
    shipping_options: [{
      shipping_rate_data: { type: 'fixed_amount', display_name: order.shippingMethod?.name || 'DHL', fixed_amount: { amount: toCents(order.shipping), currency: 'eur' } },
    }],
    success_url: `${config.shopUrl}/${lang}/order/${order._id}?token=${order.accessToken}&paid=1`,
    cancel_url: `${config.shopUrl}/${lang}/checkout?cancelled=${order._id}`,
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60, // 1 hour, then stock is released
  });
  return session;
}
