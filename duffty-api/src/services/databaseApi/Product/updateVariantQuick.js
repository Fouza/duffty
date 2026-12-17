// Inline edit from the products list: price, old price, stock
import { productsCollection } from '../../../models/index.js';

export default async function updateVariantQuick(productId, variantId, { price, compareAtPrice, stock }) {
  const $set = {};
  if (price != null) $set['variants.$.price'] = Number(price);
  if (compareAtPrice !== undefined) $set['variants.$.compareAtPrice'] = compareAtPrice ? Number(compareAtPrice) : null;
  if (stock != null) $set['variants.$.stock'] = Number(stock);
  return productsCollection.findOneAndUpdate({ _id: productId, 'variants._id': variantId }, { $set }, { new: true }).lean();
}
