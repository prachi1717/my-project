// routes/admin.js
const express = require("express");
const router = express.Router();
const Subscriber = require("../models/subscribers");

// ✅ Subscribers list page
router.get("/subscribers", async (req, res) => {
  try {
    const subscribers = await Subscriber.find().sort({ createdAt: -1 });
    res.render("admin/subscribers", { subscribers }); 
    // admin/subscribers.ejs render hoga
  } catch (err) {
    res.status(500).send("Error loading subscribers");
  }
});

module.exports = router;
