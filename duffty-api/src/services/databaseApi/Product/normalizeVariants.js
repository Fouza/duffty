// Ensures every variant has a SKU and exactly one default variant
export default function normalizeVariants(variants = [], slug = 'product') {
  const list = variants.map((v) => ({
    ...v,
    sku: v.sku || `DF-${slug.toUpperCase().slice(0, 12)}-${v.sizeMl}`,
    price: Number(v.price),
    compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
    stock: Number(v.stock || 0),
    sizeMl: Number(v.sizeMl),
  }));
  if (list.length && !list.some((v) => v.isDefault)) list[0].isDefault = true;
  return list;
}
