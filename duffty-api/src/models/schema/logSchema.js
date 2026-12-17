import mongoose from 'mongoose';
const logSchema = new mongoose.Schema({
  app: { type: String, default: 'api' }, type: String, method: String, url: String,
  body: mongoose.Schema.Types.Mixed, errorMessage: String, errorStack: String,
}, { timestamps: true });
logSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 60 }); // keep 60 days
export default logSchema;
