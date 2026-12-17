import { messagesCollection } from '../../../models/index.js';
export default (id, patch) => messagesCollection.findByIdAndUpdate(id, patch, { new: true }).lean();
