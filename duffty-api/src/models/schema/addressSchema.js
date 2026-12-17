import mongoose from 'mongoose';
export default new mongoose.Schema({
  firstName: String, lastName: String, company: String,
  street: String, street2: String, zip: String, city: String,
  country: { type: String, default: 'DE' }, // ISO 3166-1 alpha-2
  phone: String,
}, { _id: false });
