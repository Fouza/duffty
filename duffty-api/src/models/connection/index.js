import mongoose from 'mongoose';

export async function connectDb(uri) {
  mongoose.set('strictQuery', true);
  // Indexes are built automatically outside production. In production run `npm run seed:prod -- --indexes-only` once.
  await mongoose.connect(uri, { autoIndex: process.env.NODE_ENV !== 'production' || process.env.AUTO_INDEX === 'true' });
  console.log(`MongoDB connected (${mongoose.connection.name})`);
  return mongoose.connection;
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
