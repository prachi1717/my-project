const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  amount: { type: Number, required: true },
  cause: { type: String, required: true },
  order_id: String,
  payment_id: String,
  status: { type: String, default: "success" },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Donation', donationSchema);
