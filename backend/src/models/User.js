import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer', index: true }
}, { timestamps: true, versionKey: false });

userSchema.methods.checkPassword = function(password) { return bcrypt.compare(password, this.passwordHash); };
userSchema.statics.hashPassword = password => bcrypt.hash(password, 12);
export const User = mongoose.model('User', userSchema);
