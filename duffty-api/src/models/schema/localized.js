// A text in the three shop languages: { de, en, fr }
import mongoose from 'mongoose';
export const localized = new mongoose.Schema({ de: { type: String, default: '' }, en: { type: String, default: '' }, fr: { type: String, default: '' } }, { _id: false });
