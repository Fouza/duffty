// CMS pages: Impressum, Datenschutz, AGB, Widerruf, Versand, Über uns...
import mongoose from 'mongoose';
import { localized } from './localized.js';

const pageSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  title: localized,
  content: localized,       // rich text HTML
  showInFooter: { type: String, enum: ['none', 'legal', 'help', 'brand'], default: 'none' },
  sortOrder: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
  seo: { title: localized, description: localized },
}, { timestamps: true });
export default pageSchema;
