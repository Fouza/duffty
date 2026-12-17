import { ordersCollection } from '../../../models/index.js';
import getNextOrderNumber from './getNextOrderNumber.js';
import { randomToken } from '../../../helpers/random.js';

export default async function insertOrder(data) {
  const number = await getNextOrderNumber();
  const accessToken = randomToken(16);
  const order = await ordersCollection.create({ ...data, number, accessToken, timeline: [{ status: data.status, note: 'Order created', by: 'shop' }] });
  return { ...order.toObject(), accessToken };
}
