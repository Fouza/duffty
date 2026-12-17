// Back-office staff
import mongoose from 'mongoose';
import { ALL_ROLES } from '../../helpers/roles.js';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  firstName: String,
  lastName: String,
  roles: { type: [String], enum: ALL_ROLES, default: ['manager'] },
  active: { type: Boolean, default: true },
  lastLoginAt: Date,
  resetToken: { type: String, select: false },
  resetTokenExp: { type: Date, select: false },
}, { timestamps: true });
export default userSchema;
