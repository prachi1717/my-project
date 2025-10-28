const express = require("express");
const router = express.Router();
const Subscriber = require("../models/subscriber");

// middleware
function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) return next();
  return res.redirect('/admin/login');
}

// Subscribers list page
// this was for linking
router.get("/subscribers", requireAdmin, async (req, res) => {
  try {
    const subscribers = await Subscriber.find().sort({ createdAt: -1 });
    res.render("admin/subscribers", { subscribers }); 
  } catch (err) {
    res.status(500).send("Error loading subscribers");
  }
});
module.exports = router;
// this is for showing the list
// 1️⃣ Show Subscribers List
router.get('/admin/subscribers', async (req, res) => {
    try {
        const subscribers = await Subscriber.find().sort({ createdAt: -1 });
        res.render('subscribers', { subscribers }); // render EJS page
    } catch (err) {
        console.error(err);
        res.send("Error fetching subscribers");
    }
});
// ---------------------
// 2️⃣ Delete Subscriber
// ---------------------
router.post('/admin/subscribers/delete/:id', async (req, res) => {
    try {
        await Subscriber.findByIdAndDelete(req.params.id);
        res.redirect('/admin/subscribers');
    } catch (err) {
        console.error(err);
        res.send("Error deleting subscriber");
    }
});