import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'customers' },
  name: { type: String, required: true },
  email: String,
  rating: { type: Number, min: 1, max: 5, required: true },
  title: String,
  body: String,
  language: { type: String, default: 'de' },
  verified: { type: Boolean, default: false }, // bought the product
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reply: String, // public answer from Duffty
}, { timestamps: true });
reviewSchema.index({ productId: 1, status: 1, createdAt: -1 });
reviewSchema.index({ status: 1, createdAt: -1 });
export default reviewSchema;
