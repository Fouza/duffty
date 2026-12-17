import { forbidden } from '../helpers/errors.js';
import { ROLES } from '../helpers/roles.js';

// requireRoles('admin', 'manager') — superadmin always passes
export default (...roles) => (req, _res, next) => {
  const scope = req.scope || [];
  if (scope.includes(ROLES.SUPERADMIN) || roles.some((r) => scope.includes(r))) return next();
  next(forbidden());
};
