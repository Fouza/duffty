import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  type: { type: String, enum: ['percent', 'fixed', 'free_shipping'], default: 'percent' },
  value: { type: Number, default: 0 },
  minSubtotal: { type: Number, default: 0 },
  maxUses: Number,          // empty = unlimited
  usedCount: { type: Number, default: 0 },
  startsAt: Date,
  endsAt: Date,
  active: { type: Boolean, default: true },
  description: String,
}, { timestamps: true });
export default couponSchema;
