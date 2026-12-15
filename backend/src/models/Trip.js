import mongoose from 'mongoose';

const daySchema = new mongoose.Schema({
  day: { type: Number, required: true, min: 1 },
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, required: true, trim: true, maxlength: 4000 }
}, { _id: false });

const tripSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  destination: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, required: true, trim: true, maxlength: 8000 },
  price: { type: Number, required: true, min: 0 },
  durationDays: { type: Number, required: true, min: 1, max: 365 },
  imageUrl: { type: String, trim: true, maxlength: 2000, default: '' },
  hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', default: null },
  itinerary: { type: [daySchema], default: [] },
  isVisible: { type: Boolean, default: true, index: true },
  isDemo: { type: Boolean, default: false, index: true }
}, { timestamps: true, versionKey: false });

export const Trip = mongoose.model('Trip', tripSchema);
