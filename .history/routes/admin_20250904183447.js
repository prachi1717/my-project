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
// routes/admin.js
router.post('/admin/subscribers/delete/:id', async (req, res) => {
    try {
        const deletedSubscriber = await Subscriber.findByIdAndDelete(req.params.id);

        if (!deletedSubscriber) {
            return res.status(404).send('Subscriber not found');
        }

        res.send('Deleted successfully'); // AJAX ke liye simple response
    } catch (err) {
        console.error(err);
        res.status(500).send('Error deleting subscriber');
    }
});


// ---------------------
// 3️⃣ Send Bulk Email to Subscribers
// ---------------------
router.post('/admin/send-update', async (req, res) => {
    try {
        const { message } = req.body;

        const subscribers = await Subscriber.find();

        // Nodemailer setup
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL,      // apna email .env me
                pass: process.env.PASSWORD    // app password
            }
        });

        // Loop through subscribers and send email
        for (let sub of subscribers) {
            await transporter.sendMail({
                from: process.env.EMAIL,
                to: sub.email,
                subject: 'Latest Update / Event',
                text: `Hi ${sub.name},\n\n${message}\n\nRegards,\nAdmin`
            });
        }

        res.send('Email sent to all subscribers successfully!');
    } catch (err) {
        console.error(err);
        res.send('Error sending emails');
    }
});
module.exports = router;