const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  orderId: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  paymentId: String,
  amount: Number,
  currency: String,
  status: { type: String, default: "paid" },
  fullName: String,
  from: String,
  to: String,
  duration: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Payment", paymentSchema);
