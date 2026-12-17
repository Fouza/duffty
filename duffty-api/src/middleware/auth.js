// Reads `Authorization: Bearer <JWT>` and sets req.user_id, req.scope (roles), req.userType.
import { verifyToken } from '../helpers/jwt.js';
import { unauthorized } from '../helpers/errors.js';

function read(req) {
  const h = req.headers.authorization || '';
  const [kind, token] = h.split(' ');
  if (kind !== 'Bearer' || !token) return null;
  try { return verifyToken(token); } catch { return null; }
}

function setUser(req, p) {
  req.user_id = p._id;
  req.scope = p.roles || [];
  req.userType = p.type;
}

// Required staff login (back office)
export function authStaff(req, _res, next) {
  const p = read(req);
  if (!p || p.type !== 'staff') return next(unauthorized());
  setUser(req, p);
  next();
}

// Required customer login (shop account)
export function authCustomer(req, _res, next) {
  const p = read(req);
  if (!p || p.type !== 'customer') return next(unauthorized());
  setUser(req, p);
  next();
}

// Optional login: sets the user when a valid token is present
export function optionalAuth(req, _res, next) {
  const p = read(req);
  if (p) setUser(req, p);
  next();
}
