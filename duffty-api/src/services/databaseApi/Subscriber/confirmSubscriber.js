import { subscribersCollection } from '../../../models/index.js';
export default (token) => subscribersCollection.findOneAndUpdate(
  { confirmToken: token }, { status: 'confirmed', confirmedAt: new Date(), $unset: { confirmToken: 1 } }, { new: true },
).lean();
