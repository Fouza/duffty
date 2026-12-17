// Newsletter with double opt-in (required in Germany)
import mongoose from 'mongoose';

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  language: { type: String, default: 'de' },
  source: String,                       // footer, popup, checkout
  status: { type: String, enum: ['pending', 'confirmed', 'unsubscribed'], default: 'pending' },
  confirmToken: String,
  confirmedAt: Date,
  unsubscribedAt: Date,
}, { timestamps: true });
subscriberSchema.index({ confirmToken: 1 });
export default subscriberSchema;
