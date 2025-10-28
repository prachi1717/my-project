const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  amount: { type: Number, required: true },
  cause: { type: String, required: true },
  status: { type: String, default: "pending" }, // ✅ payment integration ke liye future proof
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true }); 

module.exports = mongoose.model("Donation", donationSchema);
