// German law (PAngV) requires the price per 100 ml next to the price
export const pricePer100 = (price, ml) => (ml ? (price / ml) * 100 : 0);
export const minVariant = (p) => (p?.variants || []).reduce((m, v) => (!m || v.price < m.price ? v : m), null);
export const defaultVariant = (p) => p?.variants?.find((v) => v.isDefault) || minVariant(p);
export const isSoldOut = (p) => !(p?.variants || []).some((v) => v.stock > 0);
export const hasSale = (v) => v?.compareAtPrice && v.compareAtPrice > v.price;
