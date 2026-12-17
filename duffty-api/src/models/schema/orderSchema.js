import mongoose from 'mongoose';
import addressSchema from './addressSchema.js';

export const ORDER_STATUSES = ['pending', 'awaiting_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
export const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'];

const itemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'products' },
  variantId: mongoose.Schema.Types.ObjectId,
  name: String, sku: String, sizeMl: Number, image: String,
  unitPrice: Number, quantity: Number, lineTotal: Number,
}, { _id: false });

const orderSchema = new mongoose.Schema({
  number: { type: String, unique: true },             // DF-10001
  accessToken: { type: String, select: false },       // lets a guest see their order confirmation
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'customers' },
  email: { type: String, required: true, lowercase: true, trim: true },
  language: { type: String, default: 'de' },
  items: [itemSchema],
  subtotal: Number,
  discount: { type: Number, default: 0 },
  shipping: { type: Number, default: 0 },
  total: Number,
  vatRate: Number,
  vatAmount: Number,       // VAT included in total
  currency: { type: String, default: 'EUR' },
  couponCode: String,
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  shippingMethod: { name: String, deliveryDays: String },
  payment: {
    method: { type: String, enum: ['stripe', 'bank_transfer'], default: 'stripe' },
    status: { type: String, enum: PAYMENT_STATUSES, default: 'pending' },
    stripeSessionId: String,
    stripePaymentIntentId: String,
    paidAt: Date,
  },
  status: { type: String, enum: ORDER_STATUSES, default: 'pending' },
  tracking: { carrier: String, number: String, url: String },
  timeline: [{ status: String, note: String, at: { type: Date, default: Date.now }, by: String, _id: false }],
  customerNote: String,
  internalNote: String,
  stockRestored: { type: Boolean, default: false },
  reviewRequestedAt: Date,
  marketing: { fbp: String, fbc: String, userAgent: String, ip: String, sourceUrl: String },
}, { timestamps: true });

orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ email: 1 });
orderSchema.index({ 'payment.stripeSessionId': 1 });
export default orderSchema;
