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
const Razorpay = require("razorpay");
const Payment = require('./models/payment');
const adminRoutes = require('./routes/admin');  // path adjust karo agar routes folder ke andar hai


const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('views', path.join(__dirname,'views'));
app.set('view engine', 'ejs');

// ---------------------- MongoDB ----------------------
const MONGO = process.env.MONGO_URI || "mongodb+srv://ngo_user:ngo_user123@cluster0.dcf83bm.mongodb.net/ngoDB?retryWrites=true&w=majority";
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => console.error('MongoDB connection error:', err));

// ---------------------- Models ----------------------
const Subscriber = require('./models/subscriber');
const Volunteer = require('./models/Volunteer');
const Contact = require('./models/Contact');
const Donation = require('./models/donation');
const Admin = require('./models/Admin');  
const Project = require("./models/project");
const Donation = require('../models/Donation'); 






// ---------------------- Nodemailer ----------------------
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  tls: { rejectUnauthorized: false }
});
async function sendEmail({ to, subject, text, html }) {
  return transporter.sendMail({ from: process.env.FROM_EMAIL, to, subject, text, html });
}

// ---------------------- Routes ----------------------
// Home & static pages
app.get('/', (req,res)=>res.render('home'));
app.get('/about', (req,res)=>res.render('about'));
app.get('/ourprogram', (req,res)=>res.render('ourprogram'));
app.get('/ourproject', (req,res)=>res.render('ourproject'));
app.get('/read1', (req,res)=>res.render('read1'));
app.get('/read2', (req,res)=>res.render('read2'));
app.get('/donate', (req,res)=>res.render('donate', { razorpayKey: process.env.RAZORPAY_KEY_ID }));
app.get('/joinus', (req,res)=>res.render('joinus'));
app.get('/contact', (req,res)=>res.render('contact'));

// ---------------------- Subscribe ----------------------
app.post('/subscribe', async (req, res) => {
  try {
    const { name='', email='', phone='' } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Invalid email' });
    try {
      const sub = new Subscriber({ name:name.trim(), email:email.toLowerCase().trim(), phone:phone.trim() });
      await sub.save();
      return res.json({ success:true, already:false });
    } catch(err) {
      if(err.code === 11000) return res.json({ success:true, already:true });
      return res.status(500).json({ error:'Server error' });
    }
  } catch(err) { console.error(err); return res.status(500).json({ error:'Server error' }); }
});




// ---------------------- Volunteer ----------------------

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

// ---------------------- Contact ----------------------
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


// ---------------------- Donation (Razorpay) ----------------------
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Razorpay order
app.post('/create-order', async (req, res) => {
  try {
    const amount = req.body.amount || 10000;
    console.log("Creating order with amount:", amount);

    const order = await razorpay.orders.create({
      amount: amount * 100, // convert to paise
      currency: "INR",
      receipt: "receipt_" + Date.now()
    });

    res.json(order);
  } catch (err) {
    console.error("Order Creation Error:", err);
    res.status(500).json({ success: false, message: "Failed to create order" });
  }
});

// Save donation
app.post("/donate", async (req,res)=>{
  try{
    const { name,email,phone,amount,cause,order_id,payment_id } = req.body;
    const newDonation = new Donation({ 
      name,email,phone,amount,cause,order_id,payment_id,status:"success" 
    });
    await newDonation.save();
    return res.json({ success:true, payment_id:newDonation.payment_id });
  }catch(err){ 
    console.error(err); 
    return res.status(500).json({ success:false, error:"Server error" }); 
  }
});

// Receipt
app.get("/receipt/:payment_id", async (req, res) => {
  try {
    const donation = await Donation.findOne({ payment_id: req.params.payment_id });
    if(!donation){
      return res.status(404).send("Receipt not found");
    }
    res.render("receipt", { donation });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// ---------------------- Admin ----------------------
app.use(session({ 
  secret:process.env.SESSION_SECRET, 
  resave:false, 
  saveUninitialized:false, 
  store:MongoStore.create({ mongoUrl:process.env.MONGO_URI }), 
  cookie:{ maxAge:1000*60*60*2 } 
}));
app.use('/', adminRoutes);

(async function seedAdmin(){
  try{
    const email = process.env.ADMIN_EMAIL, pass=process.env.ADMIN_PASSWORD;
    if(!email||!pass){ console.warn('ADMIN missing in .env'); return; }
    const existing = await Admin.findOne({ email });
    if(!existing){ 
      const hash=await bcrypt.hash(pass,10); 
      await Admin.create({ email, passwordHash:hash, name:'Super Admin' }); 
      console.log('✅ Seeded default admin'); 
    }
  }catch(e){ console.error('Admin seed error',e.message); }
})();

app.use((req,res,next)=>{ res.locals.adminLoggedIn=!!req.session.adminId; next(); });
function requireAdmin(req,res,next){ if(req.session&&req.session.adminId) return next(); return res.redirect('/admin/login'); }

// Admin auth
app.get('/admin/login',(req,res)=>res.render('admin/login',{ error:null }));
app.post('/admin/login', async (req,res)=>{
  try{
    const { email,password } = req.body;
    const admin = await Admin.findOne({ email:(email||'').toLowerCase().trim() });
    if(!admin) return res.status(401).render('admin/login',{ error:'Invalid credentials' });
    const ok = await bcrypt.compare(password,admin.passwordHash);
    if(!ok) return res.status(401).render('admin/login',{ error:'Invalid credentials' });
    req.session.adminId=admin._id; req.session.adminEmail=admin.email;
    res.redirect('/admin/dashboard');
  }catch(e){ console.error(e); res.status(500).render('admin/login',{ error:'Server error' }); }
});
app.get('/admin/logout',(req,res)=>{ req.session.destroy(()=>{ res.clearCookie('connect.sid'); res.redirect('/admin/login'); }); });

// Admin dashboard
app.get('/admin/dashboard', requireAdmin, async(req,res)=>{
  try{
    const totalDonations=await Donation.countDocuments();
    const totalVolunteers=await Volunteer.countDocuments();
    const totalSubscribers=await Subscriber.countDocuments();
    const totalMessages=await Contact.countDocuments();

    const recentDonations=await Donation.find().sort({ createdAt:-1 }).limit(5);
    const recentVolunteers=await Volunteer.find().sort({ createdAt:-1 }).limit(5);
    const recentSubscribers=await Subscriber.find().sort({ createdAt:-1 }).limit(5);
    const recentMessages=await Contact.find().sort({ createdAt:-1 }).limit(5);

    const activities=[
      ...recentDonations.map(d=>({ type:'Donation', text:`New donation from ${d.name}`, date:d.createdAt })),
      ...recentVolunteers.map(v=>({ type:'Volunteer', text:`New volunteer application from ${v.name}`, date:v.appliedAt })),
      ...recentSubscribers.map(s=>({ type:'Subscriber', text:`New subscriber: ${s.email}`, date:s.createdAt })),
      ...recentMessages.map(m=>({ type:'Message', text:`New contact message from ${m.name}`, date:m.createdAt })),
    ];
    activities.sort((a,b)=>b.date-a.date);
    res.render('admin/dashboard',{ totalDonations,totalVolunteers,totalSubscribers,totalMessages, activities });
  }catch(err){ console.error(err); res.status(500).send("Server error"); }
});

// ---------------------- Start server ----------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>console.log(`Server running at http://localhost:${PORT}`));
