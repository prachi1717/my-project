// models/Contact.js
const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
    phone: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },

  // NEW fields for admin reply tracking
  status: { type: String, enum: ['New', 'Replied'], default: 'New' },
  replyMessage: { type: String },    // admin's reply text (optional)
  repliedAt: { type: Date },

  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);
