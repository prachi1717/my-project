// models/Volunteer.js
const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email:    { type: String, required: true, lowercase: true, trim: true },
  phone:    { type: String, trim: true },
  address:  { type: String, trim: true },
  dob:      { type: String, trim: true },
  skills:   { type: String, trim: true },
  program:  { type: String, trim: true },
  motivation:{ type: String, trim: true },
  status:   { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  adminNote:{ type: String, trim: true },
  appliedAt:{ type: Date, default: Date.now },
  reviewedAt:{ type: Date }
});

module.exports = mongoose.model('Volunteer', volunteerSchema);
