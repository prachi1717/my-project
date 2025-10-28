// models/Volunteer.js
const mongoose = require('mongoose'); // ✅ Add this line

const volunteerSchema = new mongoose.Schema({
  fullName: { type: String, required: true },  // make sure case matches frontend
  email: { type: String, required: true },
  phone: String,
  address: String,
  dob: Date,
  skills: String,
  program: String,
  motivation: String,
  status: { type: String, default: 'pending' },
  adminNote: String,
  appliedAt: { type: Date, default: Date.now },
  reviewedAt: Date
}, { timestamps: true }); 

module.exports = mongoose.model('Volunteer', volunteerSchema);
