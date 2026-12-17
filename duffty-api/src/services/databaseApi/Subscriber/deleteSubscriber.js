import { subscribersCollection } from '../../../models/index.js';
export default (id) => subscribersCollection.findByIdAndDelete(id);
