const express = require("express");
const router = express.Router();
const Subscriber = require("../models/subscriber");
const nodemailer = require('nodemailer');
const Volunteer = require("../models/Volunteer"); // add this near other model requires
const Contact = require('../models/Contact'); 
const Project = require("../models/project");
const Project = require("../models/project"); // Project model
const requireAdmin = require("../middleware/requireAdmin"); 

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
        pass: process.env.SMTP_PASS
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
// volunteers
// ---------- VOLUNTEER ADMIN ROUTES ----------
// List volunteers with search + status filter
router.get('/volunteers', requireAdmin, async (req, res) => {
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
router.get('/volunteers/:id', requireAdmin, async (req, res) => {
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

// Approve volunteer (AJAX)
router.post('/volunteers/:id/approve', requireAdmin, async (req, res) => {
  try {
    const vol = await Volunteer.findByIdAndUpdate(req.params.id, { status: 'Approved' }, { new: true });
    if (!vol) return res.status(404).json({ success: false, msg: 'Not found' });

    // send email to volunteer
    try {
      const transporter = makeTransporter();
      const subject = 'Your volunteer application has been approved';
      const text = `Hi ${vol.name},\n\nGood news — your volunteer application has been APPROVED.\nWe will contact you with next steps.\n\nRegards,\nAdmin`;
      await transporter.sendMail({ from: process.env.EMAIL, to: vol.email, subject, text });
    } catch (mailErr) {
      console.error('Approve email error:', mailErr);
      // continue — still return success but inform in response
      return res.json({ success: true, status: vol.status, mailError: true });
    }

    res.json({ success: true, status: vol.status });
  } catch (err) {
    console.error('Approve error:', err);
    res.status(500).json({ success: false, msg: 'Server error' });
  }
});



// Reject volunteer (AJAX)
router.post('/volunteers/:id/reject', requireAdmin, async (req, res) => {
  try {
    const vol = await Volunteer.findByIdAndUpdate(req.params.id, { status: 'Rejected' }, { new: true });
    if (!vol) return res.status(404).json({ success: false, msg: 'Not found' });

    // send email to volunteer
    try {
      const transporter = makeTransporter();
      const subject = 'Update on your volunteer application';
      const text = `Hi ${vol.name},\n\nWe are sorry to inform you that your volunteer application has been REJECTED.\nThank you for your interest and time.\n\nRegards,\nAdmin`;
      await transporter.sendMail({ from: process.env.EMAIL, to: vol.email, subject, text });
    } catch (mailErr) {
      console.error('Reject email error:', mailErr);
      return res.json({ success: true, status: vol.status, mailError: true });
    }

    res.json({ success: true, status: vol.status });
  } catch (err) {
    console.error('Reject error:', err);
    res.status(500).json({ success: false, msg: 'Server error' });
  }
});

// Delete volunteer (AJAX)
router.post('/volunteers/:id/delete', requireAdmin, async (req, res) => {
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
router.get("/contacts", requireAdmin, async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.render("admin/contacts", { contacts });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching contacts");
  }
});

// ✅ Reply to contact
router.post("/contacts/:id/reply", requireAdmin, async (req, res) => {
  try {
    const { replyMessage } = req.body;
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.json({ success: false, msg: "Contact not found" });

    // 🔹 Nodemailer transporter
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // use TLS
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
  tls: {
    rejectUnauthorized: false // 🟢 certificate check bypass karega
  }
});



    await transporter.sendMail({
      from: process.env.EMAIL,
      to: contact.email,
      subject: `Reply to: ${contact.subject}`,
      text: `Hi ${contact.name},\n\n${replyMessage}\n\nRegards,\nAdmin`,
    });

    res.json({ success: true, msg: "Reply sent successfully!" });
  } catch (err) {
    console.error("Reply error:", err);
    res.json({ success: false, msg: "Error sending reply" });
  }
}); 
// ==============================================================================================================================================
// projects
// 📌 List Projects
router.get("/projects", requireAdmin, async (req, res) => {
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
router.post("/projects/add", requireAdmin, async (req, res) => {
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
router.post("/projects/:id/delete", requireAdmin, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.redirect("/admin/projects");
  } catch (err) {
    console.error(err);
    res.send("Error deleting project");
  }
});
module.exports = router;