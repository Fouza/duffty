// Bootstrap: DB connect → express app → socket.io → listen
import http from 'node:http';
import config from './config.js';
import createApp from './app.js';
import { connectDb } from './models/connection/index.js';
import { attachSocket } from './socket.js';
import registerSocketHandlers from './middleware/socket.js';
import { startJobs } from './scheduler/index.js';

await connectDb(config.mongoUri);
const app = createApp();
const server = http.createServer(app);
const io = attachSocket(server, config.corsOrigin.length ? config.corsOrigin : '*');
registerSocketHandlers(io);
if (config.schedulerInWeb) startJobs();

server.listen(config.port, () => console.log(`Duffty API listening on :${config.port} (${config.env})`));
