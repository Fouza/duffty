import mongoose from 'mongoose';
import { badRequest } from '../helpers/errors.js';

export default (param = 'id') => (req, _res, next) =>
  mongoose.isValidObjectId(req.params[param]) ? next() : next(badRequest(`Invalid ${param}`));
