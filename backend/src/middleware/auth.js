import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { asyncHandler, HttpError } from '../utils/http.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'سجّل الدخول للمتابعة');
  let claims;
  try { claims = jwt.verify(token, process.env.JWT_SECRET); }
  catch { throw new HttpError(401, 'انتهت صلاحية الجلسة أو أن رمز الدخول غير صالح'); }
  const user = await User.findById(claims.sub).select('_id fullName email role');
  if (!user) throw new HttpError(401, 'الحساب المرتبط بالجلسة غير موجود');
  req.user = user;
  next();
});

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') return next(new HttpError(403, 'هذه الصفحة متاحة للمدير فقط'));
  next();
}
