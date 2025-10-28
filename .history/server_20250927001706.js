require('dotenv').config();
console.log("SMTP_USER:", process.env.SMTP_USER);
console.log("SMTP_PASS length:", process.env.SMTP_PASS ? process.env.SMTP_PASS.length : "undefined");

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcryptjs');
const router = express.Router();
const Razorpay = require("razorpay");

const app = express();
app.use(express.static(path.join(__dirname, 'public')));


// ---------------------- Middleware ----------------------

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
const MONGO = "mongodb+srv://ngo_user:ngo_user123@cluster0.dcf83bm.mongodb.net/ngoDB?retryWrites=true&w=majority&appName=Cluster0";

mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => console.error('MongoDB connection error:', err));


// --- Model --------------------------------------------------------
const Subscriber = require('./models/subscriber');
const Volunteer = require('./models/Volunteer');
const Contact = require('./models/Contact');
const Donation = require('./models/donation');
const Admin = require('./models/Admin');  
const Project = require("./models/project");
// ----------------------------------------------------------------------------------
// our project


// ----------------- Our Projects Page -----------------
// ✅ Admin Project Add (Dashboard se)
app.post("/admin/projects/add", async (req, res) => {
  try {
    const { title, description, image, link } = req.body;
    await Project.create({ title, description, image, link });
    res.redirect("/ourproject"); // add karte hi frontend pe redirect
  } catch (err) {
    console.error("Error adding project:", err);
    res.send("Error adding project");
  }
});

// ✅ Frontend route to show projects
app.get("/ourproject", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    console.log("Projects route hit! DB projects:", projects);
    res.render("ourproject", { projects });
  } catch (err) {
    console.error("Error loading projects:", err);
    res.render("ourproject", { projects: [] });
  }
});
app.get("/ourproject", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    console.log("Projects fetched:", projects); // debug
    res.render("ourproject", { projects });
  } catch (err) {
    console.error("Error fetching projects:", err); // ✅ err yahan defined
    res.render("ourproject", { projects: [] });
  }
});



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




// ---------------- Gmail transporter ----------------
// ---------------------- Nodemailer Setup ----------------------
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
    service: 'gmail',
  secure:false , // 465 => secure true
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





















// ==========================================================================================================================================================================
// admin login
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 2 } // 2 hours
  })
);

// ---- Seed an initial admin on server start (if not exists) ----
// Kyun? Taaki pehla admin ban jaye bina manual DB edits ke.
(async function seedAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL;
    const pass = process.env.ADMIN_PASSWORD;
    if (!email || !pass) {
      console.warn('ADMIN_EMAIL/ADMIN_PASSWORD missing in .env — seeding skipped');
      return;
    }
    const existing = await Admin.findOne({ email });
    if (!existing) {
      const passwordHash = await bcrypt.hash(pass, 10);
      await Admin.create({ email, passwordHash, name: 'Super Admin' });
      console.log('✅ Seeded default admin:', email);
    }
  } catch (e) {
    console.error('Admin seeding error:', e.message);
  }
})();

// ------ Small helper: expose req.session to EJS if you want ------
app.use((req, res, next) => {
  res.locals.adminLoggedIn = !!req.session.adminId;
  next();
});

// ------ Auth guard (middleware) ------
function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) return next();
  return res.redirect('/admin/login');
}

// ------------------- AUTH ROUTES -------------------

// GET /admin/login -> hamesha login page dikhao
app.get('/admin/login', (req, res) => {
  res.render('admin/login', { error: null });
});

// POST /admin/login -> verify & login, then dashboard
app.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email: (email||'').toLowerCase().trim() });
    if (!admin) return res.status(401).render('admin/login', { error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) return res.status(401).render('admin/login', { error: 'Invalid credentials' });

    // login success
    req.session.adminId = admin._id;
    req.session.adminEmail = admin.email;


    return res.redirect('/admin/dashboard');  // ✅ ab sidha dashboard
  } catch (e) {
    console.error(e);
    return res.status(500).render('admin/login', { error: 'Server error' });
  }
});


// GET /admin/logout -> destroy session
// and this logouts the admin
app.get('/admin/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/admin/login');
  });
});

// ------------------- PROTECTED ADMIN AREA -------------------
// dashboard pe jaane ke baad joh total count and recent activity hai uska code

// Admin Dashboard route
app.get('/admin/dashboard',requireAdmin,  async (req, res) => {
  try {
    const totalDonations = await Donation.countDocuments();
    const totalVolunteers = await Volunteer.countDocuments();
    const totalSubscribers = await Subscriber.countDocuments();
    const totalMessages = await Contact.countDocuments();

    // Recent activities (latest 5)
    const recentDonations = await Donation.find().sort({ createdAt: -1 }).limit(5);
    const recentVolunteers = await Volunteer.find().sort({ createdAt: -1 }).limit(5);
    const recentSubscribers = await Subscriber.find().sort({ createdAt: -1 }).limit(5);
    const recentMessages = await Contact.find().sort({ createdAt: -1 }).limit(5);

    // Merge recent activities into one list
    const activities = [
      ...recentDonations.map(d => ({ type: 'Donation', text: `New donation from ${d.name}`, date: d.createdAt })),
      ...recentVolunteers.map(v => ({ type: 'Volunteer', text: `New volunteer application from ${v.name}`, date: v.appliedAt })),
      ...recentSubscribers.map(s => ({ type: 'Subscriber', text: `New subscriber: ${s.email}`, date: s.createdAt })),
      ...recentMessages.map(m => ({ type: 'Message', text: `New contact message from ${m.name}`, date: m.createdAt })),
    ];

    // Sort activities by date (latest first)
    activities.sort((a, b) => b.date - a.date);

    res.render('admin/dashboard', {
      totalDonations,
      totalVolunteers,
      totalSubscribers,
      totalMessages,
      activities
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});


app.post('/admin/approve-volunteer', requireAdmin, async (req, res) => { /* ... */ });
// ================================================================================================================================================
// ab agar dashbaord se subscibe pe click kiya
// then yeh code woh link ke liye hai
const adminRoutes = require("./routes/admin");
app.use("/admin", adminRoutes);
// ===================================================================================================================================
// Logout route
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if(err){
            console.log(err);
            return res.redirect('/dashboard'); // agar error ho toh wapas dashboard
        }
        res.clearCookie('connect.sid'); // session cookie remove
        res.redirect('admin/login');          // login page pe bhej do
    });
});






















// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
