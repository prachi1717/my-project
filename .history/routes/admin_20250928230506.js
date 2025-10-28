const express = require("express");
const router = express.Router();
const Subscriber = require("../models/subscriber");
const nodemailer = require('nodemailer');
const Volunteer = require("../models/Volunteer"); 
const Donation = require('../models/Donation'); // <-- ../ to go up one folder
 // add this near other model requires
const Contact = require('../models/Contact'); 
const Project = require("../models/project");



 

// middleware
function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) return next();
  return res.redirect('/admin/login');
}

// Subscribers list page
// this was for linking
router.get("/admin/subscribers", requireAdmin, async (req, res) => {
  try {
    const subscribers = await Subscriber.find().sort({ createdAt: -1 });
    res.render("admin/subscribers", { subscribers }); 
  } catch (err) {
    res.status(500).send("Error loading subscribers");
  }
});

// this is for showing the list
router.get('/admin/subscribers', requireAdmin, async (req, res) => {
    try {
        const subscribers = await Subscriber.find().sort({ createdAt: -1 });
        res.render('admin/subscribers', { subscribers });
    } catch (err) {
        console.error(err);
        res.send("Error fetching subscribers");
    }
});
// 🔍 Search Subscribers
router.get("/admin/subscribers/search", requireAdmin, async (req, res) => {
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
router.post('/admin/subscribers/delete/:id', async (req, res) => {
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
router.post('/admin/send-update', requireAdmin, async (req, res) => {
    try {
        const { message } = req.body;
        const subscribers = await Subscriber.find();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL,
                pass: process.env.PASSWORD
            },
            tls: {
    rejectUnauthorized: false   // self-signed ko accept karega
  }
        });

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
// ==========================================================================================================================================
// volunteers
// ---------- VOLUNTEER ADMIN ROUTES ----------
// List volunteers with search + status filter
router.get('/admin/volunteers', requireAdmin, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const statusFilter = (req.query.status || 'all'); // all | Pending | Approved | Rejected

    const filter = {};
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } }
      ];
    }
    if (statusFilter && statusFilter !== 'all') {
      filter.status = statusFilter;
    }

    const volunteers = await Volunteer.find(filter).sort({ createdAt: -1 });
    res.render('admin/volunteers', { volunteers, q, statusFilter });
  } catch (err) {
    console.error('Volunteers list error:', err);
    res.status(500).send('Error loading volunteers');
  }
});

// View single volunteer details
router.get('/admin/volunteers/:id', requireAdmin, async (req, res) => {
  try {
    const vol = await Volunteer.findById(req.params.id);
    if (!vol) return res.status(404).send('Volunteer not found');
    res.render('admin/volunteerDetails', { vol });
  } catch (err) {
    console.error('Volunteer details error:', err);
    res.status(500).send('Error loading volunteer details');
  }
});

// Helper: create transporter (uses EMAIL & PASSWORD from .env)
function makeTransporter() {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL,
      pass: process.env.PASSWORD
    },
    tls: { rejectUnauthorized: false }
  });
}


// Delete volunteer (AJAX)
router.post('/admin/volunteers/:id/delete', requireAdmin, async (req, res) => {
  try {
    const vol = await Volunteer.findByIdAndDelete(req.params.id);
    if (!vol) return res.status(404).json({ success: false, msg: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    console.error('Delete volunteer error:', err);
    res.status(500).json({ success: false, msg: 'Server error' });
  }
});
// ============================================================================================================================================
//conatct
// ✅ Contact list show karna
router.get("/admin/contacts", requireAdmin, async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.render("admin/contacts", { contacts });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching contacts");
  }
});

router.post('/admin/contacts/:id/reply', requireAdmin, async (req, res) => {
  try {
    console.log('Reply Text Received:', req.body.replyMessage || req.body.replyText);

    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).send("Contact not found");

    contact.replyMessage = req.body.replyText;  // save reply
    contact.status = 'Replied';
    contact.repliedAt = new Date();

    await contact.save();

    console.log('Reply saved:', contact);
    res.redirect('/admin/contacts');
  } catch (err) {
    console.error('Error saving reply:', err);
    res.status(500).send("Error sending reply");
  }
});









// ==============================================================================================================================================
// projects
// 📌 List Projects
router.get("/admin/projects", requireAdmin, async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.render("admin/projects", { projects });
  } catch (err) {
    console.error(err);
    res.send("Error loading projects");
  }
});

// 📌 Add Project (POST)

// 📌 Admin: Add Project
router.post("/admin/projects/add", requireAdmin, async (req, res) => {
  try {
    const { title, description, image, link } = req.body;
    await Project.create({ title, description, image, link });
    res.redirect("/admin/projects");
  } catch (err) {
    console.error(err);
    res.send("Error adding project");
  }
});
// 📌 Delete Project
router.post("/admin/projects/:id/delete", requireAdmin, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.redirect("/admin/projects");
  } catch (err) {
    console.error(err);
    res.send("Error deleting project");
  }
});









router.get("/admin/donations", requireAdmin, async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    res.render("admin/donations", { donations }); // admin/donations.ejs
  } catch (err) {
    console.error("Error fetching donations:", err);
    res.status(500).send("Error loading donations: " + err.message);
  }
});

// Search Donations
// Make sure this is **above** any wildcard routes like router.get('*', ...)
router.get("/admin/donations/search", requireAdmin, async (req, res) => {
  try {
    const searchQuery = req.query.q || "";
    let filter = {};

    if (searchQuery) {
      filter = {
        $or: [
          { name: { $regex: searchQuery, $options: "i" } },
          { email: { $regex: searchQuery, $options: "i" } },
          { cause: { $regex: searchQuery, $options: "i" } }
        ]
      };
    }

    const donations = await Donation.find(filter).sort({ createdAt: -1 });
    res.render("admin/donations", { donations, searchQuery });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error searching donations");
  }
});



module.exports = router;
