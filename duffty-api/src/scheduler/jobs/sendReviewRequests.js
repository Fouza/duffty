// Every day at 10:00: asks for a review 10 days after shipping (more reviews = more trust and better SEO).
import { CronJob } from 'cron';
import dayjs from 'dayjs';
import { ordersCollection } from '../../models/index.js';
import { sendReviewRequest } from '../../services/mailApi/emails.js';

export async function run() {
  const orders = await ordersCollection.find({
    status: { $in: ['shipped', 'delivered'] }, reviewRequestedAt: null,
    updatedAt: { $lt: dayjs().subtract(10, 'day').toDate(), $gt: dayjs().subtract(40, 'day').toDate() },
  }).select('+accessToken').limit(200).lean();
  for (const o of orders) {
    await sendReviewRequest(o);
    await ordersCollection.updateOne({ _id: o._id }, { reviewRequestedAt: new Date() });
  }
  return orders.length;
}

export default () => new CronJob('0 10 * * *', run, null, false, 'Europe/Berlin');
