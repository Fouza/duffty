// Checkout: validates, reserves stock, creates the order, then starts payment.
import * as databaseApi from '../databaseApi/index.js';
import priceCart from './priceCart.js';
import { badRequest } from '../../helpers/errors.js';
import { pickLang } from '../../helpers/languages.js';
import createCheckoutSession from '../stripeApi/createCheckoutSession.js';
import { isStripeConfigured } from '../stripeApi/client.js';
import notifyNewOrder from './notifyNewOrder.js';

const REQUIRED_ADDRESS = ['firstName', 'lastName', 'street', 'zip', 'city', 'country'];
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || ''));

export default async function placeOrder(input, ctx = {}) {
  const { email, items, shippingAddress = {}, billingAddress, couponCode, paymentMethod = 'stripe', customerNote, acceptTerms, newsletter } = input;
  const language = pickLang(input.language);
  if (!isEmail(email)) throw badRequest('invalid_email');
  const missing = REQUIRED_ADDRESS.filter((f) => !String(shippingAddress[f] || '').trim());
  if (missing.length) throw badRequest('address_incomplete', { fields: missing });
  if (!acceptTerms) throw badRequest('terms_not_accepted');

  const settings = await databaseApi.getSettings();
  const stripeOk = settings.payments?.stripeEnabled && isStripeConfigured();
  if (paymentMethod === 'stripe' && !stripeOk) throw badRequest('payment_method_unavailable');
  if (paymentMethod === 'bank_transfer' && !settings.payments?.bankTransferEnabled) throw badRequest('payment_method_unavailable');
  if (!['stripe', 'bank_transfer'].includes(paymentMethod)) throw badRequest('payment_method_unavailable');

  const cart = await priceCart({ items, couponCode, country: shippingAddress.country });
  if (cart.problems.length) throw badRequest('cart_changed', { problems: cart.problems });
  if (couponCode && (!cart.couponFound || cart.totals.couponError)) throw badRequest('coupon_invalid', { reason: cart.totals?.couponError || 'invalid' });

  const customer = ctx.customerId
    ? await databaseApi.getCustomerById(ctx.customerId)
    : await databaseApi.upsertGuestCustomer({ email, firstName: shippingAddress.firstName, lastName: shippingAddress.lastName, phone: shippingAddress.phone, language, address: shippingAddress });

  const stockItems = cart.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity }));
  await databaseApi.adjustStock(stockItems, -1);

  const t = cart.totals;
  let order;
  try {
    order = await databaseApi.insertOrder({
      customerId: customer?._id, email, language,
      items: cart.lines.map(({ productId, variantId, name, sku, sizeMl, image, unitPrice, quantity, lineTotal }) => ({ productId, variantId, name, sku, sizeMl, image, unitPrice, quantity, lineTotal })),
      subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total, vatRate: t.vatRate, vatAmount: t.vatAmount,
      couponCode: cart.couponCode || undefined,
      shippingAddress, billingAddress: billingAddress?.street ? billingAddress : shippingAddress,
      shippingMethod: t.shippingMethod,
      payment: { method: paymentMethod, status: 'pending' },
      status: paymentMethod === 'bank_transfer' ? 'awaiting_payment' : 'pending',
      customerNote,
      marketing: ctx.marketing,
    });
  } catch (err) {
    await databaseApi.adjustStock(stockItems, 1);
    throw err;
  }
  if (cart.couponCode) await databaseApi.incrementCouponUse(cart.couponCode, 1);
  if (newsletter) databaseApi.subscribe({ email, language, source: 'checkout' }).catch(() => {});

  if (paymentMethod === 'stripe') {
    try {
      const session = await createCheckoutSession(order);
      await databaseApi.updateOrder(order._id, { 'payment.stripeSessionId': session.id });
      return { orderId: String(order._id), number: order.number, token: order.accessToken, redirectUrl: session.url };
    } catch (err) {
      await databaseApi.adjustStock(stockItems, 1);
      await databaseApi.updateOrder(order._id, { status: 'cancelled', stockRestored: true, 'payment.status': 'failed' }, { status: 'cancelled', note: `Stripe error: ${err.message}`, by: 'system' });
      if (cart.couponCode) await databaseApi.incrementCouponUse(cart.couponCode, -1);
      throw badRequest('payment_start_failed');
    }
  }
  // Bank transfer: the order exists now, payment comes later
  await notifyNewOrder(order);
  return { orderId: String(order._id), number: order.number, token: order.accessToken, redirectUrl: null };
}
