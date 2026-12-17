import { customersCollection } from '../../../models/index.js';
export default (token) => customersCollection.findOne({ resetToken: token, resetTokenExp: { $gt: new Date() } }).lean();
