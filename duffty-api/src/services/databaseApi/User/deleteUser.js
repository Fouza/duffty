import { usersCollection } from '../../../models/index.js';
export default (id) => usersCollection.findByIdAndDelete(id);
