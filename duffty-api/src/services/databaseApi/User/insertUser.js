import bcrypt from 'bcryptjs';
import { usersCollection } from '../../../models/index.js';
export default async ({ password, ...data }) => {
  const u = await usersCollection.create({ ...data, password: await bcrypt.hash(password, 10) });
  const { password: _p, ...rest } = u.toObject();
  return rest;
};
