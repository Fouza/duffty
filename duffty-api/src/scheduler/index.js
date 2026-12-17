// Cron jobs. Runs as its own process (`npm run scheduler`) or inside the web process when SCHEDULER_IN_WEB=true.
import { fileURLToPath } from 'node:url';
import cleanupPendingOrders from './jobs/cleanupPendingOrders.js';
import sendReviewRequests from './jobs/sendReviewRequests.js';

const JOBS = [cleanupPendingOrders, sendReviewRequests];

export function startJobs() {
  const jobs = JOBS.map((make) => make());
  jobs.forEach((j) => j.start());
  console.log(`Scheduler: ${jobs.length} jobs started`);
  return jobs;
}

// Standalone process
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { default: config } = await import('../config.js');
  const { connectDb } = await import('../models/connection/index.js');
  await connectDb(config.mongoUri);
  const jobs = startJobs();
  process.on('SIGTERM', () => { jobs.forEach((j) => j.stop()); process.exit(0); });
}
