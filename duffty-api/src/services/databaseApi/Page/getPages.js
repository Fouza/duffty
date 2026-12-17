import { pagesCollection } from '../../../models/index.js';
export default ({ onlyActive = true, withContent = false } = {}) => {
  const q = pagesCollection.find(onlyActive ? { active: true } : {}).sort({ sortOrder: 1 });
  if (!withContent) q.select('-content');
  return q.lean();
};
