// Shop customers. Guests (no password) are created at checkout.
import mongoose from 'mongoose';
import addressSchema from './addressSchema.js';

const customerSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false },
  firstName: String,
  lastName: String,
  phone: String,
  language: { type: String, default: 'de' },
  address: addressSchema,
  isGuest: { type: Boolean, default: true },
  newsletter: { type: Boolean, default: false },
  ordersCount: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  lastOrderAt: Date,
  notes: String, // internal
  resetToken: { type: String, select: false },
  resetTokenExp: { type: Date, select: false },
}, { timestamps: true });
customerSchema.index({ createdAt: -1 });
export default customerSchema;
