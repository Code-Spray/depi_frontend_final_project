import mongoose from 'mongoose';

const hotelSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  country: { type: String, required: true, trim: true, maxlength: 100 },
  address: { type: String, trim: true, maxlength: 300, default: '' },
  stars: { type: Number, min: 1, max: 5, default: null },
  description: { type: String, trim: true, maxlength: 4000, default: '' },
  imageUrl: { type: String, trim: true, maxlength: 2000, default: '' }
}, { timestamps: true, versionKey: false });

export const Hotel = mongoose.model('Hotel', hotelSchema);
