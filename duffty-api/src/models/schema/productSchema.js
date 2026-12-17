import mongoose from 'mongoose';
import { localized } from './localized.js';

const variantSchema = new mongoose.Schema({
  sku: { type: String, required: true },
  sizeMl: { type: Number, required: true },
  price: { type: Number, required: true, min: 0 },     // gross price in EUR (VAT included)
  compareAtPrice: { type: Number, min: 0 },            // old price, shown struck through
  stock: { type: Number, default: 0 },
  isDefault: { type: Boolean, default: false },
}, { _id: true });

const productSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },              // brand name of the scent, same in every language (e.g. "Intense")
  subtitle: localized,                                 // e.g. "Eau de Parfum"
  shortDescription: localized,
  description: localized,                              // rich text HTML
  gender: { type: String, enum: ['homme', 'femme', 'mixte'], default: 'mixte' },
  collectionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'collections' }],
  families: [String],   // woody, oriental, floral, fresh, citrus, spicy, gourmand, aquatic, powdery, leather
  seasons: [String],    // spring, summer, autumn, winter
  occasions: [String],  // day, evening, office, special
  notes: { top: [localized], heart: [localized], base: [localized] },
  profile: {            // 1..5 sliders shown on the product page
    intensity: { type: Number, default: 3 },
    sillage: { type: Number, default: 3 },
    longevity: { type: Number, default: 3 },
    freshWarm: { type: Number, default: 3 },          // 1 fresh … 5 warm
    everydayStatement: { type: Number, default: 3 },  // 1 everyday … 5 statement
  },
  variants: [variantSchema],
  images: [{ url: String, alt: String, _id: false }],
  badges: [String],     // new, bestseller, limited, sale
  featured: { type: Boolean, default: false },  // shows in homepage "Best-sellers"
  status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft' },
  sortOrder: { type: Number, default: 0 },
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  salesCount: { type: Number, default: 0 },
  lowStockThreshold: { type: Number, default: 5 },
  gtin: String,        // EAN barcode, improves Google Shopping
  seo: { title: localized, description: localized },
}, { timestamps: true });

productSchema.index({ status: 1, sortOrder: 1 });
productSchema.index({ collectionIds: 1 });
productSchema.index({ name: 'text', 'description.de': 'text', 'description.en': 'text', 'description.fr': 'text' });
export default productSchema;
