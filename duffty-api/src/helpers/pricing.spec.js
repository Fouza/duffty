import { describe, it, expect } from 'vitest';
import { computeTotals, couponProblem } from './pricing.js';

const settings = { shipping: { freeShippingThreshold: 49, zones: [{ name: 'DE', countries: ['DE'], price: 4.9 }, { name: 'CH', countries: ['CH'], price: 14.9, freeAbove: 99 }] }, tax: { rate: 19 } };
const lines = (price, quantity = 1) => [{ unitPrice: price, quantity }];

describe('computeTotals', () => {
  it('adds shipping under the free threshold', () => {
    const t = computeTotals({ lines: lines(19.9), settings, country: 'DE' });
    expect(t).toMatchObject({ subtotal: 19.9, shipping: 4.9, total: 24.8, amountToFreeShipping: 29.1 });
    expect(t.vatAmount).toBeCloseTo(3.96, 2);
  });
  it('free shipping from the threshold', () => {
    expect(computeTotals({ lines: lines(79.9), settings, country: 'DE' }).shipping).toBe(0);
  });
  it('zone-specific free threshold', () => {
    expect(computeTotals({ lines: lines(79.9), settings, country: 'CH' }).shipping).toBe(14.9);
  });
  it('percent coupon applies before the free-shipping check', () => {
    const t = computeTotals({ lines: lines(50), settings, country: 'DE', coupon: { active: true, type: 'percent', value: 10 } });
    expect(t).toMatchObject({ discount: 5, shipping: 4.9, total: 49.9 });
  });
  it('fixed coupon never exceeds subtotal', () => {
    expect(computeTotals({ lines: lines(10), settings, coupon: { active: true, type: 'fixed', value: 50 } }).discount).toBe(10);
  });
  it('free shipping coupon', () => {
    expect(computeTotals({ lines: lines(10), settings, coupon: { active: true, type: 'free_shipping' } }).shipping).toBe(0);
  });
  it('rejects unsupported countries', () => {
    expect(() => computeTotals({ lines: lines(10), settings, country: 'US' })).toThrow('shipping_country_not_supported');
  });
});

describe('couponProblem', () => {
  it('detects expired, used up and minimum', () => {
    expect(couponProblem({ active: true, endsAt: '2000-01-01' }, 100)).toBe('expired');
    expect(couponProblem({ active: true, maxUses: 1, usedCount: 1 }, 100)).toBe('used_up');
    expect(couponProblem({ active: true, minSubtotal: 120 }, 100)).toBe('min_subtotal');
    expect(couponProblem({ active: true }, 100)).toBe(null);
  });
});
