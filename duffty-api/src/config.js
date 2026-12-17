// src/config.js — every secret comes from the environment (see .env.example)
const env = process.env;
const list = (v) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

export default {
  env: env.NODE_ENV ?? 'development',
  port: Number(env.PORT ?? 4000),
  mongoUri: env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/duffty_local',
  jwtSecret: env.JWT_SECRET ?? 'dev-only-secret-change-me',
  corsOrigin: list(env.CORS_ORIGIN),
  bodyLimit: env.BODY_LIMIT ?? '2mb',
  // Public URLs, used in emails, Stripe redirects, feeds and sitemaps
  shopUrl: (env.SHOP_URL ?? 'http://localhost:5173').replace(/\/$/, ''),
  adminUrl: (env.ADMIN_URL ?? 'http://localhost:5174').replace(/\/$/, ''),
  apiUrl: (env.API_URL ?? 'http://localhost:4000').replace(/\/$/, ''),
  stripe: {
    secretKey: env.STRIPE_SECRET_KEY,
    webhookSecret: env.STRIPE_WEBHOOK_SECRET,
  },
  mail: {
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT ?? 587),
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
    from: env.MAIL_FROM ?? 'Duffty Parfums <no-reply@duffty.de>',
  },
  // Run cron jobs inside the web process (useful on free hosting without a worker)
  schedulerInWeb: env.SCHEDULER_IN_WEB === 'true',
};
