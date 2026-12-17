import { couponsCollection } from '../../../models/index.js';
export default (code) => (code ? couponsCollection.findOne({ code: String(code).toUpperCase().trim() }).lean() : null);
