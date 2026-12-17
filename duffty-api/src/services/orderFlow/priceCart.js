// Turns [{ productId, variantId, quantity }] into priced lines using database prices.
import * as databaseApi from '../databaseApi/index.js';
import { computeTotals, round2 } from '../../helpers/pricing.js';
import { badRequest } from '../../helpers/errors.js';

export default async function priceCart({ items = [], couponCode, country = 'DE', strict = true }) {
  if (!Array.isArray(items) || !items.length) throw badRequest('cart_empty');
  const products = await databaseApi.getProductsByIds([...new Set(items.map((i) => i.productId))].filter(Boolean));
  const lines = [];
  const problems = [];
  for (const i of items) {
    const p = products.find((x) => String(x._id) === String(i.productId));
    const v = p?.variants.find((x) => String(x._id) === String(i.variantId));
    const quantity = Math.max(1, Math.min(20, Number(i.quantity) || 1));
    if (!p || p.status !== 'active' || !v) { problems.push({ productId: i.productId, variantId: i.variantId, problem: 'unavailable' }); continue; }
    if (v.stock < quantity) { problems.push({ productId: i.productId, variantId: i.variantId, problem: 'out_of_stock', available: Math.max(0, v.stock) }); if (strict) continue; }
    lines.push({
      productId: p._id, variantId: v._id, name: p.name, slug: p.slug, sku: v.sku, sizeMl: v.sizeMl,
      image: p.images?.[0]?.url, unitPrice: v.price, compareAtPrice: v.compareAtPrice, quantity, lineTotal: round2(v.price * quantity), stock: v.stock,
    });
  }
  const [settings, coupon] = await Promise.all([databaseApi.getSettings(), databaseApi.getCouponByCode(couponCode)]);
  const totals = lines.length ? computeTotals({ lines, coupon, settings, country }) : null;
  return { lines, problems, totals, couponCode: coupon && !totals?.couponError ? coupon.code : null, couponFound: couponCode ? !!coupon : null };
}
