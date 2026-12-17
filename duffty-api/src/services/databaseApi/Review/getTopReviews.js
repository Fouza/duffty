// Best recent reviews for the homepage
import { reviewsCollection } from '../../../models/index.js';
export default (limit = 6) => reviewsCollection.find({ status: 'approved', rating: { $gte: 4 }, body: { $ne: '' } })
  .sort({ rating: -1, createdAt: -1 }).limit(limit).populate('productId', 'name slug images').select('-email').lean();
