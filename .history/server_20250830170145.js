require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();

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
// --- subscribe POST route (save and respond with JSON) ---
app.post('/subscribe', async (req, res) => {
  try {
    const { name = '', email = '', phone = '' } = req.body || {};

    // basic validation
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email address." });
    }

    try {
      const sub = new Subscriber({
        name: String(name).trim(),
        email: String(email).toLowerCase().trim(),
        phone: String(phone).trim()
      });
      await sub.save();

      // ✅ send success JSON instead of redirect
      return res.json({ message: `Thank you ${sub.name || ''} for subscribing!` });

    } catch (saveErr) {
      console.error('Save error:', saveErr);
      if (saveErr.code === 11000) {
        // ✅ duplicate email JSON
        return res.json({ message: "You are already subscribed!" });
      }
      return res.status(500).json({ message: "Server error while saving subscription." });
    }

  } catch (err) {
    console.error('Subscribe route error:', err);
    return res.status(500).json({ message: "Server error" });
  }
});

// ===========================================================================================================================================================================
// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
