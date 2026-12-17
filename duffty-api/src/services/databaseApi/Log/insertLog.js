import { logsCollection } from '../../../models/index.js';
export default (log) => logsCollection.create(log);
