import { Router } from 'express';
import { Trip } from '../models/Trip.js';
import { asyncHandler, HttpError, pageParams, requireId } from '../utils/http.js';

const router = Router();
router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const filter = { isVisible: true };
  const [trips, total] = await Promise.all([
    Trip.find(filter).populate('hotelId', 'name city country stars description imageUrl').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Trip.countDocuments(filter)
  ]);
  res.json({ trips, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  requireId(req.params.id, 'الرحلة');
  const trip = await Trip.findOne({ _id: req.params.id, isVisible: true }).populate('hotelId', 'name city country stars description imageUrl');
  if (!trip) throw new HttpError(404, 'الرحلة غير موجودة أو غير متاحة حالياً');
  res.json({ trip });
}));
export default router;
