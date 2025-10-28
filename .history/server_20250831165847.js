require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');


const app = express();
app.use(express.static(path.join(__dirname, 'public')));

// body-parser optional, but kept for your comments
const bodyParser = require('body-parser');
// path duplicate removed (already required above)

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
// ---------------- Gmail transporter ----------------
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false, // true for 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

async function sendEmail({ to, subject, html, text }) {
  const mailOptions = {
    from: process.env.FROM_EMAIL,
    to,
    subject,
    text,
    html
  };
  return transporter.sendMail(mailOptions);
}
// ===========================================================================================================================================================================
// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
