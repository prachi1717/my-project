const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  dob: { type: Date, required: true },
  skills: { type: String, required: true },
  program: { type: String, required: true },
  motivation: { type: String, required: true },
  status: { type: String, default: 'Pending' }, // for future admin approval
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Volunteer', volunteerSchema);
