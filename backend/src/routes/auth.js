import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { User } from '../models/User.js';
import { asyncHandler, HttpError } from '../utils/http.js';

const router = Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'محاولات كثيرة. حاول بعد قليل.' } });
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = user => ({ id: user.id, fullName: user.fullName, email: user.email, role: user.role });
const tokenFor = user => jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

router.post('/signup', asyncHandler(async (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const errors = [];
  if (fullName.length < 2 || fullName.length > 100) errors.push({ field: 'fullName', message: 'أدخل الاسم كاملاً' });
  if (!emailPattern.test(email) || email.length > 254) errors.push({ field: 'email', message: 'البريد الإلكتروني غير صالح' });
  if (password.length < 8 || password.length > 128) errors.push({ field: 'password', message: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل' });
  if (errors.length) throw new HttpError(400, 'تحقق من بيانات التسجيل', errors);
  if (await User.exists({ email })) throw new HttpError(409, 'هذا البريد مسجل بالفعل');
  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ fullName, email, passwordHash, role: 'customer' });
  res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
}));

router.post('/login', loginLimit, asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!emailPattern.test(email) || !password) throw new HttpError(400, 'أدخل البريد الإلكتروني وكلمة المرور');
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await user.checkPassword(password))) throw new HttpError(401, 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
  res.json({ token: tokenFor(user), user: publicUser(user) });
}));

export default router;
