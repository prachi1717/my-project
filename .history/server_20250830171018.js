require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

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
// MongoDB connect (local)
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ngoDB';
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ Connected to MongoDB (local)'))
  .catch(err => console.error('MongoDB connection error:', err));

// Model
const Subscriber = require('./models/subscriber');
app.post('/subscribe', async (req, res) => {
  try {
    const { name = '', email = '', phone = '' } = req.body || {};

    // Basic validation
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email.' });
    }

    // Prevent duplicate email
    const exists = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({ success: false, message: 'This email is already subscribed.' });
    }

    const sub = new Subscriber({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      phone: String(phone).trim()
    });

    await sub.save();
    return res.json({ success: true, message: 'Thank you! You are subscribed.' });

  } catch (err) {
    console.error('Subscribe error:', err);
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email already exists.' });
    }
    return res.status(500).json({ success: false, message: 'Server error. Try again later.' });
  }
});
// ===========================================================================================================================================================================
// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
