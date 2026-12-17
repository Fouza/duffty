// Last middleware: logs to the `logs` collection and responds { status, errorMessage }.
import { insertLog } from '../services/databaseApi/index.js';

export default function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Server error';
  if (err.name === 'ValidationError') { status = 400; }
  if (err.name === 'CastError') { status = 400; message = 'Invalid id'; }
  if (err.code === 11000) { status = 409; message = `Already exists: ${Object.keys(err.keyValue || {}).join(', ')}`; }
  if (status >= 500) {
    console.error(err);
    insertLog({ type: 'error', method: req.method, url: req.originalUrl, errorMessage: message, errorStack: err.stack }).catch(() => {});
  }
  res.status(status).json({ status, errorMessage: status >= 500 && process.env.NODE_ENV === 'production' ? 'Server error' : message, ...(err.extra || {}) });
}
