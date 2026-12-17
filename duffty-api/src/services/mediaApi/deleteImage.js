import mongoose from 'mongoose';
import { getBucket } from './gridfs.js';
export default (id) => getBucket().delete(new mongoose.Types.ObjectId(id));
