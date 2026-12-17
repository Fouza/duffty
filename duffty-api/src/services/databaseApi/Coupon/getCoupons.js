import { couponsCollection } from '../../../models/index.js';
export default () => couponsCollection.find().sort({ createdAt: -1 }).lean();
