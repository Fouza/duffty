import { Router } from 'express';
import multer from 'multer';
import saveImage from '../../services/mediaApi/saveImage.js';
import listImages from '../../services/mediaApi/listImages.js';
import deleteImage from '../../services/mediaApi/deleteImage.js';
import { badRequest } from '../../helpers/errors.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024, files: 20 } });

export default () => {
  const router = Router();
  router.get('/', async (_req, res) => res.json(await listImages()));
  router.post('/', upload.array('files', 20), async (req, res) => {
    if (!req.files?.length) throw badRequest('No file');
    const bad = req.files.find((f) => !f.mimetype.startsWith('image/'));
    if (bad) throw badRequest(`${bad.originalname} is not an image`);
    res.status(201).json(await Promise.all(req.files.map((f) => saveImage(f.buffer, f.originalname))));
  });
  router.delete('/:id', async (req, res) => { await deleteImage(req.params.id); res.json({ ok: true }); });
  return router;
};
