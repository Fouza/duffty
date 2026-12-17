// Filter object for the shop catalogue (only active products)
import mongoose from 'mongoose';
import escapeRegex from '../../../helpers/escapeRegex.js';

const arr = (v) => (v ? String(v).split(',').filter(Boolean) : []);

export default function buildShopProductQuery(q = {}) {
  const filter = { status: 'active' };
  if (q.gender) filter.gender = { $in: arr(q.gender) };
  if (q.family) filter.families = { $in: arr(q.family) };
  if (q.season) filter.seasons = { $in: arr(q.season) };
  if (q.collectionId && mongoose.isValidObjectId(q.collectionId)) filter.collectionIds = q.collectionId;
  if (q.intensity) filter['profile.intensity'] = { $gte: Number(q.intensity) };
  if (q.minPrice || q.maxPrice) {
    filter['variants.price'] = {};
    if (q.minPrice) filter['variants.price'].$gte = Number(q.minPrice);
    if (q.maxPrice) filter['variants.price'].$lte = Number(q.maxPrice);
  }
  if (q.featured === 'true') filter.featured = true;
  if (q.search) {
    const rx = new RegExp(escapeRegex(q.search.trim()), 'i');
    filter.$or = [{ name: rx }, { 'notes.top.de': rx }, { 'notes.heart.de': rx }, { 'notes.base.de': rx },
      { 'notes.top.en': rx }, { 'notes.heart.en': rx }, { 'notes.base.en': rx }, { families: rx }];
  }
  return filter;
}
