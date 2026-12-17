import { couponsCollection } from '../../../models/index.js';
export default (id) => couponsCollection.findByIdAndDelete(id);
