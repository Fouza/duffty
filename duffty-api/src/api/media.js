// Public image delivery from GridFS, cached for one year (URLs never change)
import { Router } from 'express';
import mongoose from 'mongoose';
import { getBucket } from '../services/mediaApi/gridfs.js';
import { notFound } from '../helpers/errors.js';

export default () => {
  const router = Router();
  router.get('/:id/{:name}', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw notFound();
    const _id = new mongoose.Types.ObjectId(req.params.id);
    const [file] = await getBucket().find({ _id }).toArray();
    if (!file) throw notFound();
    res.set({ 'Content-Type': file.metadata?.contentType || 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable', 'Content-Length': file.length });
    getBucket().openDownloadStream(_id).pipe(res);
  });
  return router;
};
