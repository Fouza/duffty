// Every collection, exported as <name>Collection
import mongoose from 'mongoose';
import userSchema from './schema/userSchema.js';
import customerSchema from './schema/customerSchema.js';
import productSchema from './schema/productSchema.js';
import collectionSchema from './schema/collectionSchema.js';
import orderSchema from './schema/orderSchema.js';
import reviewSchema from './schema/reviewSchema.js';
import couponSchema from './schema/couponSchema.js';
import pageSchema from './schema/pageSchema.js';
import subscriberSchema from './schema/subscriberSchema.js';
import messageSchema from './schema/messageSchema.js';
import settingsSchema from './schema/settingsSchema.js';
import counterSchema from './schema/counterSchema.js';
import logSchema from './schema/logSchema.js';

export const usersCollection = mongoose.model('users', userSchema);
export const customersCollection = mongoose.model('customers', customerSchema);
export const productsCollection = mongoose.model('products', productSchema);
export const collectionsCollection = mongoose.model('collections', collectionSchema);
export const ordersCollection = mongoose.model('orders', orderSchema);
export const reviewsCollection = mongoose.model('reviews', reviewSchema);
export const couponsCollection = mongoose.model('coupons', couponSchema);
export const pagesCollection = mongoose.model('pages', pageSchema);
export const subscribersCollection = mongoose.model('subscribers', subscriberSchema);
export const messagesCollection = mongoose.model('messages', messageSchema);
export const settingsCollection = mongoose.model('settings', settingsSchema);
export const countersCollection = mongoose.model('counters', counterSchema);
export const logsCollection = mongoose.model('logs', logSchema);
