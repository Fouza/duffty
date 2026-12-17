// Images are stored in MongoDB GridFS (bucket "media") so no extra storage account is needed.
import mongoose from 'mongoose';
let bucket;
export const getBucket = () => (bucket ??= new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'media' }));
