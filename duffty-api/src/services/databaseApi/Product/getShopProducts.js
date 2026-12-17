import { productsCollection } from '../../../models/index.js';
import buildShopProductQuery from './buildShopProductQuery.js';

const SORTS = {
  popular: { salesCount: -1, sortOrder: 1 },
  newest: { createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
  price_asc: { minPrice: 1 },
  price_desc: { minPrice: -1 },
  default: { sortOrder: 1, createdAt: -1 },
};

export default async function getShopProducts(query = {}) {
  const filter = buildShopProductQuery(query);
  const limit = Math.min(Number(query.limit) || 24, 100);
  const page = Math.max(Number(query.page) || 1, 1);
  const sort = SORTS[query.sort] || SORTS.default;
  const [items, total] = await Promise.all([
    productsCollection.aggregate([
      { $match: filter },
      { $addFields: { minPrice: { $min: '$variants.price' } } },
      { $sort: sort },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { description: 0, seo: 0 } },
    ]),
    productsCollection.countDocuments(filter),
  ]);
  return { items, total, page, pages: Math.ceil(total / limit) };
}
