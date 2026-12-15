import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, HttpError, requireId } from '../utils/http.js';

const router = Router();
router.get('/:id', requireAuth, asyncHandler(async (req, res) => {
  requireId(req.params.id, 'المستخدم');
  if (req.user.role !== 'admin' && req.user.id !== req.params.id) throw new HttpError(403, 'لا يمكنك عرض بيانات هذا المستخدم');
  const user = await User.findById(req.params.id).select('_id fullName email role createdAt');
  if (!user) throw new HttpError(404, 'المستخدم غير موجود');
  res.json({ user });
}));
export default router;
