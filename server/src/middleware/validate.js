import { AppError } from '../utils/AppError.js';

export function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || String(value).trim() === '';
    });
    if (missing.length) return next(new AppError(`Required fields: ${missing.join(', ')}.`, 400));
    next();
  };
}
