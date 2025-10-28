require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');


const app = express();
app.use(express.static(path.join(__dirname, 'public')));


// ---------------------- Middleware ----------------------
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true })); // tumhare comment ke hisaab se
app.use(express.urlencoded({ extended: true })); // important for HTML form
app.use(express.json());

app.set('views', path.join(__dirname,'views'));
app.set('view engine', 'ejs');

// ---------------------- Routes ----------------------

// Home
app.get('/', (req, res) => {
  res.render('home');
});
// ----------------------------------------------------------------------------------------------------------------------------------------

// About
app.get('/about', (req, res) => {
  res.render('about');
});
// ----------------------------------------------------------------------------------------------------------------------------------------------------------

// Program
app.get('/ourprogram', (req, res) => {
  res.render('ourprogram');
});
// -----------------------------------------------------------------------------------------------------------------------------------------------------

// Projects
app.get('/ourproject', (req, res) => {
  res.render('ourproject');
});

app.get('/read1', (req, res) => {
  res.render('read1');
});

app.get('/read2', (req, res) => {
  res.render('read2');
});
// ----------------------------------------------------------------------------------------------------------------------------------------------------------------

// Donate
app.get('/donate', (req, res) => {
  res.render('donate');
});
// -----------------------------------------------------------------------------------------------------------------------

// Join Us
app.get('/joinus', (req, res) => {
  res.render('joinus');
});
// ===============================================================================================================================================

// Contact 
app.get('/contact',(req,res)=>{
  res.render('contact');
});

// ---------------------- MongoDB Connection ----------------------
// --- MongoDB connect ---
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ngoDB';
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// --- Model --------------------------------------------------------
const Subscriber = require('./models/subscriber');
const Volunteer = require('./models/Volunteer');
const Contact = require('./models/Contact');
const Donation = require('./models/donation');

// --- Serve home page -------------------------------------------------------------------------------------------------------------
app.get('/', (req, res) => res.render('home'));

// --- AJAX subscribe route ---
app.post('/subscribe', async (req, res) => {
  try {
    const { name = '', email = '', phone = '' } = req.body || {};

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email' });
    }

    try {
      const sub = new Subscriber({ name: name.trim(), email: email.toLowerCase().trim(), phone: phone.trim() });
      await sub.save();
      return res.json({ success: true, already: false });
    } catch(saveErr) {
      if (saveErr.code === 11000) {
        return res.json({ success: true, already: true }); // already subscribed
      }
      return res.status(500).json({ error: 'Server error' });
    }

  } catch(err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Unsubscribe route
app.post('/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body; // frontend se email bheja jaayega

    if (!email) return res.status(400).json({ success: false, message: 'Email required' });

    const subscriber = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (!subscriber) return res.status(404).json({ success: false, message: 'Subscriber not found' });

    subscriber.isActive = false;
    await subscriber.save();

    res.json({ success: true, message: 'You have successfully unsubscribed!' });

  } catch (err) {
    console.error('Unsubscribe error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});
app.post('/check-subscriber', async (req, res) => {
  try{
    const { email } = req.body;
    if(!email) return res.json({ subscribed: false });

    const sub = await Subscriber.findOne({ email: email.toLowerCase().trim(), isActive: true });
    res.json({ subscribed: !!sub });
  }catch(err){
    console.error(err);
    res.json({ subscribed: false });
  }
});

// ---------------- Gmail transporter ----------------
// ---------------------- Nodemailer Setup ----------------------
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  tls: {
    rejectUnauthorized: false  // ✅ Ye line important hai
  }
});


async function sendEmail({ to, subject, text, html }) {
  return transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to,
    subject,
    text,
    html
  });
}


// 1) Apply volunteer----------------------------------------------------------------------------------------------------------------------
// 1) Apply volunteer----------------------------------------------------------------------------------------------------------------------
app.post('/volunteer/apply', async (req,res)=>{
  try{
    const { fullName,email,phone,address,dob,skills,program,motivation } = req.body;

    if(!fullName || !email) return res.json({ success:false, error:'Name & email required' });

    // Save to MongoDB
    const vol = new Volunteer({ fullName,email,phone,address,dob,skills,program,motivation });
    await vol.save();

    // ✅ Immediately respond to frontend so popup shows fast
    res.json({ success:true });

    // Send emails asynchronously (background)
    (async () => {
      try{
        await sendEmail({
          to: email,
          subject: 'Thanks for applying',
          text: `Hi ${fullName}, Thanks for applying.`,
          html: `<p>Hi <strong>${fullName}</strong>, Thanks for applying. We'll contact you soon.</p>`
        });
      }catch(e){ console.error('Applicant email error:', e); }

      try{
        await sendEmail({
          to: process.env.ADMIN_EMAIL,
          subject: `New Volunteer Application: ${fullName}`,
          text: `New volunteer application details:

Name: ${fullName}
Email: ${email}
Phone: ${phone}
Address: ${address}
DOB: ${dob}
Skills: ${skills}
Program: ${program}
Motivation: ${motivation}
`,
          html: `<h3>New Volunteer Application</h3>
<p><strong>Name:</strong> ${fullName}</p>
<p><strong>Email:</strong> ${email}</p>
<p><strong>Phone:</strong> ${phone}</p>
<p><strong>Address:</strong> ${address}</p>
<p><strong>DOB:</strong> ${dob}</p>
<p><strong>Skills:</strong> ${skills}</p>
<p><strong>Program:</strong> ${program}</p>
<p><strong>Motivation:</strong> ${motivation}</p>`
        });
      }catch(e){ console.error('Admin email error:', e); }
    })();

  }catch(err){
    console.error('Volunteer apply error:',err);
    res.json({ success:false, error:'Server error' });
  }
});

// 2) Admin middleware
function checkAdminToken(req,res,next){
  const token = req.header('x-admin-token');
  if(!token || token!==process.env.ADMIN_TOKEN) return res.status(401).json({ error:'Unauthorized' });
  next();
}

// 3) Admin list
app.get('/admin/applications', checkAdminToken, async (req,res)=>{
  const list = await Volunteer.find().sort({ appliedAt:-1 }).lean();
  res.json({ success:true, data:list });
});

// 4) Admin view single application
app.get('/admin/application/:id', checkAdminToken, async (req,res)=>{
  const item = await Volunteer.findById(req.params.id).lean();
  if(!item) return res.status(404).json({ error:'Not found' });
  res.json({ success:true, data:item });
});

// 5) Admin update status
app.patch('/admin/application/:id', checkAdminToken, async (req,res)=>{
  try{
    const { status, adminNote } = req.body;
    if(!['approved','rejected','pending'].includes(status)) return res.status(400).json({ error:'Invalid status' });

    const appDoc = await Volunteer.findById(req.params.id);
    if(!appDoc) return res.status(404).json({ error:'Not found' });

    appDoc.status = status;
    if(adminNote) appDoc.adminNote = adminNote;
    appDoc.reviewedAt = new Date();
    await appDoc.save();

    // Email applicant
    try{
      const subject = status==='approved' ? 'Application approved' : 'Application update';
      const html = status==='approved'
        ? `<p>Hi <strong>${appDoc.fullName}</strong>, your application is <strong>approved</strong>.</p>`
        : `<p>Hi <strong>${appDoc.fullName}</strong>, your application status: <strong>${status}</strong>.<br/>${adminNote || ''}</p>`;
      await sendEmail({ to: appDoc.email, subject, text:'', html });
    }catch(e){ console.error('Status email error:', e); }

    return res.json({ success:true, data:appDoc });

  }catch(err){ console.error('Update status error:',err); return res.status(500).json({ error:'Server error' }); }
});


// ===========================================================================================================================================================================
//contact backend 
// ---------------- Contact Form Route ----------------
app.post('/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.json({ success: false, error: 'All fields are required' });
    }

    // 1) Save to MongoDB
    const contact = new Contact({ name, email, subject, message });
    await contact.save();

    // 2) Respond immediately so frontend can show popup
    res.json({ success: true });

    // 3) Send email to Admin in background
    (async () => {
      try {
        await sendEmail({
          to: process.env.ADMIN_EMAIL,
          subject: `New Contact Form Message from ${name}`,
          text: `New contact form submission:

Name: ${name}
Email: ${email}
Subject: ${subject}
Message: ${message}
`,
          html: `<h3>New Contact Form Submission</h3>
<p><strong>Name:</strong> ${name}</p>
<p><strong>Email:</strong> ${email}</p>
<p><strong>Subject:</strong> ${subject}</p>
<p><strong>Message:</strong><br/>${message}</p>`
        });
      } catch (e) {
        console.error('Admin email error (contact form):', e);
      }
    })();

  } catch (err) {
    console.error('Contact form error:', err);
    res.json({ success: false, error: 'Server error' });
  }
});

// ============================================================================================================================================================================
// donation backend
// Donation form route
app.post("/donate", async (req, res) => {
  try {
    const { name, email, phone, amount, cause } = req.body;

    // validation simple (extra validation already frontend me hai)
    if (!name || !email || !amount || !cause) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const newDonation = new Donation({
      name,
      email,
      phone,
      amount,
      cause,
      status: "pending"
    });

    await newDonation.save();

    res.json({ success: true, message: "Donation saved successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

























// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
