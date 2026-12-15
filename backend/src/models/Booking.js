import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  phone: { type: String, required: true, trim: true, maxlength: 40 },
  travelersCount: { type: Number, min: 1, max: 50, default: 1 },
  travelDate: { type: Date, required: true },
  notes: { type: String, trim: true, maxlength: 2000, default: '' },
  status: { type: String, enum: ['New', 'Contacted', 'Confirmed', 'Cancelled'], default: 'New', index: true }
}, { timestamps: true, versionKey: false });

export const Booking = mongoose.model('Booking', bookingSchema);
