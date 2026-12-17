import { usersCollection } from '../../../models/index.js';
export default () => usersCollection.find().sort({ createdAt: 1 }).lean();
