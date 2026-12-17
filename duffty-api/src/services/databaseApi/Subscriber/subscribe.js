import { subscribersCollection } from '../../../models/index.js';
import { randomToken } from '../../../helpers/random.js';

// Returns { subscriber, needsConfirmation }
export default async function subscribe({ email, language, source }) {
  const e = String(email).toLowerCase().trim();
  const existing = await subscribersCollection.findOne({ email: e });
  if (existing?.status === 'confirmed') return { subscriber: existing.toObject(), needsConfirmation: false };
  const confirmToken = randomToken();
  const subscriber = await subscribersCollection.findOneAndUpdate(
    { email: e }, { email: e, language, source, status: 'pending', confirmToken }, { upsert: true, new: true },
  ).lean();
  return { subscriber, needsConfirmation: true };
}
