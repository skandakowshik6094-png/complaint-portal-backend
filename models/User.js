const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['user', 'authority'], default: 'user' },
  phone:    { type: String },
  photo:    { type: String, select: false, maxlength: 85000 },
  resetOTP:        { type: String },
  resetOTPExpiry:  { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);