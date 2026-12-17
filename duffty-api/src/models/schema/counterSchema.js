import mongoose from 'mongoose';
export default new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } });
