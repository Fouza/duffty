import jwt from 'jsonwebtoken';
import config from '../config.js';

// type: 'staff' (back office) or 'customer' (shop account)
export function signToken({ _id, roles = [], type }, expiresIn = '7d') {
  return jwt.sign({ _id: String(_id), roles, type }, config.jwtSecret, { expiresIn });
}

export function verifyToken(token) {
  if (!token) throw new Error('missing token');
  return jwt.verify(token, config.jwtSecret);
}
