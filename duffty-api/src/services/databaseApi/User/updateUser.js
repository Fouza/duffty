import bcrypt from 'bcryptjs';
import { usersCollection } from '../../../models/index.js';
export default async (id, { password, ...patch }) => {
  delete patch._id;
  if (password) patch.password = await bcrypt.hash(password, 10);
  return usersCollection.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean();
};
