// Cart totals. Always computed on the server from database prices. Prices include VAT (German B2C).
import { badRequest } from './errors.js';

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export function findShippingZone(settings, country) {
  const zones = settings?.shipping?.zones || [];
  const c = String(country || '').toUpperCase();
  return zones.find((z) => z.countries?.includes(c)) || zones.find((z) => z.countries?.includes('*')) || null;
}

// Returns an error message (string) or null when the coupon can be used
export function couponProblem(coupon, subtotal, now = new Date()) {
  if (!coupon || !coupon.active) return 'invalid';
  if (coupon.startsAt && now < new Date(coupon.startsAt)) return 'invalid';
  if (coupon.endsAt && now > new Date(coupon.endsAt)) return 'expired';
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) return 'used_up';
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) return 'min_subtotal';
  return null;
}

/**
 * @param {{ lines: {unitPrice:number, quantity:number}[], coupon?: object, settings: object, country?: string }} p
 */
export function computeTotals({ lines, coupon, settings, country = 'DE' }) {
  const subtotal = round2(lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0));

  let discount = 0;
  let freeShippingByCoupon = false;
  let couponError = null;
  if (coupon) {
    couponError = couponProblem(coupon, subtotal);
    if (!couponError) {
      if (coupon.type === 'percent') discount = round2((subtotal * coupon.value) / 100);
      if (coupon.type === 'fixed') discount = round2(Math.min(coupon.value, subtotal));
      if (coupon.type === 'free_shipping') freeShippingByCoupon = true;
    }
  }

  const zone = findShippingZone(settings, country);
  if (!zone) throw badRequest('shipping_country_not_supported');
  const freeAbove = zone.freeAbove ?? settings?.shipping?.freeShippingThreshold;
  const afterDiscount = round2(subtotal - discount);
  const freeShipping = freeShippingByCoupon || (freeAbove != null && freeAbove > 0 && afterDiscount >= freeAbove);
  const shipping = freeShipping ? 0 : round2(zone.price || 0);

  const total = round2(afterDiscount + shipping);
  const vatRate = settings?.tax?.rate ?? 19;
  const vatAmount = round2(total - total / (1 + vatRate / 100));

  return {
    subtotal, discount, shipping, total, vatRate, vatAmount,
    couponError,
    shippingMethod: { name: zone.name, deliveryDays: zone.deliveryDays },
    freeShippingThreshold: freeAbove ?? null,
    amountToFreeShipping: freeAbove && !freeShipping ? round2(freeAbove - afterDiscount) : 0,
  };
}
