const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema({
  name: { type: String },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  isActive: { type: Boolean, default: true } // true = subscribed, false = unsubscribed
}, { timestamps: true }); // ✅ timestamps add kiya

module.exports = mongoose.model('Subscriber', subscriberSchema);
