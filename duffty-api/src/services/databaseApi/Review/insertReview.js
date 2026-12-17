import { reviewsCollection } from '../../../models/index.js';
export default (data) => reviewsCollection.create(data);
