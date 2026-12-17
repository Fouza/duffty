import { messagesCollection } from '../../../models/index.js';
export default (id) => messagesCollection.findByIdAndDelete(id);
