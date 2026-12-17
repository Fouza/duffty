// Contact form messages
import mongoose from 'mongoose';
export default new mongoose.Schema({
  name: String, email: String, subject: String, message: String, orderNumber: String,
  language: String,
  status: { type: String, enum: ['new', 'read', 'answered', 'archived'], default: 'new' },
}, { timestamps: true });
