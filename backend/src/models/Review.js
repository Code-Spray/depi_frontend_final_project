import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 2000 },
  isVisible: { type: Boolean, default: true, index: true },
  isDemo: { type: Boolean, default: false, index: true }
}, { timestamps: true, versionKey: false });

export const Review = mongoose.model('Review', reviewSchema);
