// items: [{ productId, variantId, quantity }]. sign -1 = take from stock, +1 = give back.
import { productsCollection } from '../../../models/index.js';

export default async function adjustStock(items, sign = -1) {
  await Promise.all(items.map((i) =>
    productsCollection.updateOne(
      { _id: i.productId, 'variants._id': i.variantId },
      { $inc: { 'variants.$.stock': sign * i.quantity, salesCount: -sign * i.quantity } },
    )));
}
