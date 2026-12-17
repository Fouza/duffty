// Resizes to max 1800 px, converts to WebP and stores it. Returns the public URL.
import sharp from 'sharp';
import config from '../../config.js';
import { getBucket } from './gridfs.js';
import slugify from '../../helpers/slugify.js';

export default async function saveImage(buffer, originalName = 'image') {
  const out = await sharp(buffer).rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
  const filename = `${slugify(originalName.replace(/\.[a-z0-9]+$/i, '')) || 'image'}.webp`;
  const id = await new Promise((resolve, reject) => {
    const up = getBucket().openUploadStream(filename, { metadata: { contentType: 'image/webp', width: out.info.width, height: out.info.height, size: out.info.size } });
    up.on('error', reject).on('finish', () => resolve(up.id));
    up.end(out.data);
  });
  return { _id: String(id), url: `${config.apiUrl}/api/media/${id}/${filename}`, filename, width: out.info.width, height: out.info.height };
}
