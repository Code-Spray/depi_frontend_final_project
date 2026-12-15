import mongoose from 'mongoose';
import { HttpError } from '../utils/http.js';

export function notFound(_req, _res, next) { next(new HttpError(404, 'المسار المطلوب غير موجود')); }

export function errorHandler(error, _req, res, _next) {
  if (error instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(error.errors).map(item => ({ field: item.path, message: item.message }));
    return res.status(400).json({ message: 'تحقق من البيانات المدخلة', errors });
  }
  if (error instanceof mongoose.Error.CastError) return res.status(400).json({ message: 'قيمة أحد الحقول غير صالحة' });
  if (error?.code === 11000) return res.status(409).json({ message: 'هذا السجل موجود بالفعل' });
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status >= 500 ? 'حدث خطأ داخلي. حاول مرة أخرى.' : error.message, ...(error.details ? { errors: error.details } : {}) });
}
