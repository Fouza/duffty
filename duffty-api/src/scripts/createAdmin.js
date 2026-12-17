// Usage: npm run create-admin -- email@example.com 'StrongPassword' [First] [Last]
import config from '../config.js';
import { connectDb, disconnectDb } from '../models/connection/index.js';
import * as databaseApi from '../services/databaseApi/index.js';

const [email, password, firstName = 'Admin', lastName = ''] = process.argv.slice(2);
if (!email || !password) { console.log('Usage: npm run create-admin -- email password [first] [last]'); process.exit(1); }
await connectDb(config.mongoUri);
const existing = await databaseApi.getUserByEmail(email);
if (existing) await databaseApi.updateUser(existing._id, { password, roles: ['superadmin'], active: true });
else await databaseApi.insertUser({ email, password, firstName, lastName, roles: ['superadmin'] });
console.log(`Superadmin ready: ${email}`);
await disconnectDb();
