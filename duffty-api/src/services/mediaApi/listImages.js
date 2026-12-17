import config from '../../config.js';
import { getBucket } from './gridfs.js';
export default async function listImages() {
  const files = await getBucket().find({}).sort({ uploadDate: -1 }).limit(500).toArray();
  return files.map((f) => ({ _id: String(f._id), filename: f.filename, url: `${config.apiUrl}/api/media/${f._id}/${f.filename}`, uploadDate: f.uploadDate, ...f.metadata }));
}
