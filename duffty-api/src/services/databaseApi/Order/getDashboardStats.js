// Numbers for the back-office dashboard
import dayjs from 'dayjs';
import { ordersCollection, productsCollection, reviewsCollection, subscribersCollection, messagesCollection, customersCollection } from '../../../models/index.js';

const PAID = ['paid', 'processing', 'shipped', 'delivered'];

export default async function getDashboardStats({ days = 30 } = {}) {
  const since = dayjs().subtract(days - 1, 'day').startOf('day').toDate();
  const prevSince = dayjs(since).subtract(days, 'day').toDate();
  const today = dayjs().startOf('day').toDate();

  const sum = (from, to) => ordersCollection.aggregate([
    { $match: { status: { $in: PAID }, createdAt: { $gte: from, ...(to ? { $lt: to } : {}) } } },
    { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
  ]).then((r) => r[0] || { revenue: 0, orders: 0 });

  const [current, previous, todayStats, perDay, topProducts, toShip, awaitingPayment, pendingReviews, newMessages, subscribers, newCustomers, lowStock, latestOrders] = await Promise.all([
    sum(since), sum(prevSince, since), sum(today),
    ordersCollection.aggregate([
      { $match: { status: { $in: PAID }, createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Europe/Berlin' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    ordersCollection.aggregate([
      { $match: { status: { $in: PAID }, createdAt: { $gte: since } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.productId', name: { $first: '$items.name' }, image: { $first: '$items.image' }, quantity: { $sum: '$items.quantity' }, revenue: { $sum: '$items.lineTotal' } } },
      { $sort: { quantity: -1 } }, { $limit: 5 },
    ]),
    ordersCollection.countDocuments({ status: { $in: ['paid', 'processing'] } }),
    ordersCollection.countDocuments({ status: 'awaiting_payment' }),
    reviewsCollection.countDocuments({ status: 'pending' }),
    messagesCollection.countDocuments({ status: 'new' }),
    subscribersCollection.countDocuments({ status: 'confirmed' }),
    customersCollection.countDocuments({ createdAt: { $gte: since } }),
    productsCollection.aggregate([
      { $match: { status: 'active' } }, { $unwind: '$variants' },
      { $match: { $expr: { $lte: ['$variants.stock', '$lowStockThreshold'] } } },
      { $project: { name: 1, sku: '$variants.sku', sizeMl: '$variants.sizeMl', stock: '$variants.stock', image: { $first: '$images.url' } } },
      { $sort: { stock: 1 } }, { $limit: 10 },
    ]),
    ordersCollection.find().sort({ createdAt: -1 }).limit(8).select('number email total status payment createdAt shippingAddress.firstName shippingAddress.lastName').lean(),
  ]);

  // Fill missing days with 0 so the chart is continuous
  const map = Object.fromEntries(perDay.map((d) => [d._id, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const date = dayjs(since).add(i, 'day').format('YYYY-MM-DD');
    return { date, revenue: Math.round((map[date]?.revenue || 0) * 100) / 100, orders: map[date]?.orders || 0 };
  });
  const change = (a, b) => (b ? Math.round(((a - b) / b) * 1000) / 10 : null);

  return {
    days,
    revenue: current.revenue, orders: current.orders,
    averageOrderValue: current.orders ? Math.round((current.revenue / current.orders) * 100) / 100 : 0,
    revenueChange: change(current.revenue, previous.revenue), ordersChange: change(current.orders, previous.orders),
    today: todayStats,
    series, topProducts, lowStock, latestOrders,
    todo: { toShip, awaitingPayment, pendingReviews, newMessages },
    subscribers, newCustomers,
  };
}
