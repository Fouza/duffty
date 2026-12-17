// Builds the Express app (no listen) so tests can use it with supertest.
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import compression from 'compression';
import config from './config.js';
import api from './api/index.js';
import errorHandler from './middleware/errorHandler.js';

export default function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(compression());
  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow server-to-server calls (no origin) and configured origins. Empty list = allow all (local dev).
        if (!origin || !config.corsOrigin.length || config.corsOrigin.includes(origin)) return cb(null, true);
        cb(null, false);
      },
      credentials: true,
    }),
  );
  if (config.env !== 'test') app.use(morgan(config.env === 'production' ? 'tiny' : 'dev'));
  // Keep the raw body for webhook signature checks (Stripe)
  app.use(express.json({ limit: config.bodyLimit, verify: (req, _res, buf) => { req.rawBody = buf; } }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/api', api({ config }));
  app.use((_req, res) => res.status(404).json({ status: 404, errorMessage: 'Not found' }));
  app.use(errorHandler);
  return app;
}
