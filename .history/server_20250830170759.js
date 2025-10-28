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
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ngoDB';
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ Connected to MongoDB (local)'))
  .catch(err => console.error('MongoDB connection error:', err));

// --- require model ---
const Subscriber = require('./models/subscriber'); // ✅ Make sure this file exists with correct path

// --- subscribe POST route (save and redirect to thankyou) ---
app.post('/subscribe', async (req, res) => {
  try {
    // req.body comes from form fields with name="..."
    const { name = '', email = '', phone = '' } = req.body || {};

    // basic validation
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      // Render an error page or just send text
      return res.status(400).send('Please provide a valid email address.');
    }

    // Save to DB (handle duplicate gracefully)
    try {
      const sub = new Subscriber({
        name: String(name).trim(),
        email: String(email).toLowerCase().trim(),
        phone: String(phone).trim()
      });
      await sub.save();
      // Redirect to thank you page and pass name via query (safe & simple)
      return res.redirect(`/thankyou?name=${encodeURIComponent(sub.name || '')}`);
    } catch (saveErr) {
      // duplicate email (unique index) or other save error
      console.error('Save error:', saveErr);
      if (saveErr.code === 11000) {
        // already subscribed — redirect but show different message
        return res.redirect('/thankyou?already=true');
      }
      return res.status(500).send('Server error while saving subscription.');
    }

  } catch (err) {
    console.error('Subscribe route error:', err);
    return res.status(500).send('Server error');
  }
});

// --- thankyou page route ---
app.get('/thankyou', (req, res) => {
  // name or already flag read from query string
  const name = req.query.name || '';
  const already = req.query.already === 'true';
  res.render('thankyou', { name, already });
});

// ===========================================================================================================================================================================
// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
