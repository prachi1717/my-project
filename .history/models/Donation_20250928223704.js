const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  amount: { type: Number, required: true },
  cause: { type: String, required: true },
  order_id: { type: String },
  payment_id: { type: String },
  status: { 
    type: String, 
    enum: ["pending", "success", "failed"], 
    default: "pending" 
  }
}, { timestamps: true });

module.exports = mongoose.model("Donation", donationSchema);
