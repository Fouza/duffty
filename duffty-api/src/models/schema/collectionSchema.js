import mongoose from 'mongoose';
import { localized } from './localized.js';

const collectionSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  name: localized,
  description: localized,
  image: String,
  sortOrder: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
  showOnHome: { type: Boolean, default: true },
  seo: { title: localized, description: localized },
}, { timestamps: true });
export default collectionSchema;
