const express = require("express");
const router = express.Router();
const Subscriber = require("../models/subscriber");
const nodemailer = require('nodemailer');
const Volunteer = require("../models/Volunteer"); // add this near other model requires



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

// this is for showing the list
router.get('/subscribers', requireAdmin, async (req, res) => {
    try {
        const subscribers = await Subscriber.find().sort({ createdAt: -1 });
        res.render('admin/subscribers', { subscribers });
    } catch (err) {
        console.error(err);
        res.send("Error fetching subscribers");
    }
});
// 🔍 Search Subscribers
router.get("/subscribers/search", requireAdmin, async (req, res) => {
  try {
    const searchQuery = req.query.q || "";
    let filter = {};

    if (searchQuery) {
      filter = {
        $or: [
          { name: { $regex: searchQuery, $options: "i" } },
          { email: { $regex: searchQuery, $options: "i" } },
          { phone: { $regex: searchQuery, $options: "i" } }
        ]
      };
    }

    const subscribers = await Subscriber.find(filter).sort({ createdAt: -1 });
    res.render("admin/subscribers", { subscribers, searchQuery });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error searching subscribers");
  }
});

// 2️⃣ Delete Subscriber (AJAX)
router.post('/subscribers/delete/:id', async (req, res) => {
    try {
        const deletedSubscriber = await Subscriber.findByIdAndDelete(req.params.id);
        if (!deletedSubscriber) return res.status(404).send('Subscriber not found');
        console.log('Deleted:', deletedSubscriber);
        res.send('Deleted successfully');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error deleting subscriber');
    }
});

// 3️⃣ Send Bulk Email
router.post('/send-update', requireAdmin, async (req, res) => {
    try {
        const { message } = req.body;
        const subscribers = await Subscriber.find();
        if (!subscribers.length) return res.send('No subscribers found');

        // ✅ Nodemailer transporter
    const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // true for 465, false for 587
    auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD
    },
    tls: {
        rejectUnauthorized: false // bypass self-signed certificate check
    }
});


        // Send emails in parallel
        await Promise.all(subscribers.map(sub => {
            return transporter.sendMail({
                from: process.env.EMAIL,
                to: sub.email,
                subject: 'Latest Update / Event',
                text: `Hi ${sub.name},\n\n${message}\n\nRegards,\nAdmin`
            });
        }));

        res.send('Email sent to all subscribers successfully!');
    } catch (err) {
        console.error('Send update error:', err);
        res.status(500).send('Error sending emails. Check Gmail App Password and EMAIL in .env');
    }
});
// ===========================================================================================================================================================


module.exports = router;