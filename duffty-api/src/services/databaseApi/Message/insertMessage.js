import { messagesCollection } from '../../../models/index.js';
export default (data) => messagesCollection.create(data);
