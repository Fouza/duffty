import { collectionsCollection } from '../../../models/index.js';
export default ({ onlyActive = true } = {}) => collectionsCollection.find(onlyActive ? { active: true } : {}).sort({ sortOrder: 1 }).lean();
