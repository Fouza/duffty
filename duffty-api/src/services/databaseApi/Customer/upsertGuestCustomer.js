// Finds the customer by email or creates a guest customer at checkout
import { customersCollection } from '../../../models/index.js';
export default async function upsertGuestCustomer({ email, firstName, lastName, phone, language, address }) {
  const existing = await customersCollection.findOne({ email: email.toLowerCase() });
  if (existing) {
    if (!existing.address?.street && address) { existing.address = address; await existing.save(); }
    return existing.toObject();
  }
  return (await customersCollection.create({ email, firstName, lastName, phone, language, address, isGuest: true })).toObject();
}
