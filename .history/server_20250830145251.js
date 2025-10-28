require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');


const app = express();

// static files
app.use(express.static(path.join(__dirname, 'public')));

const bodyParser = require('body-parser');


app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true })); // for form data
app.use(express.json()); // for JSON bodies
app.set('views',path.join(__dirname,'views'));
app.set('view engine', 'ejs');




// MongoDB connect (local Compass)
const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ngoDB';
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ Connected to MongoDB (local)'))
  .catch(err => console.error('MongoDB connection error:', err));

// Model
const Subscriber = require('./models/Subscriber');






// Routes
app.get('/', (req, res) => {
  res.render('home');
});
// ----------------------------------------------------------------------------------------------------------------------------------------

// about
app.get('/about', (req, res) => {
  res.render('about');
});
// ----------------------------------------------------------------------------------------------------------------------------------------------------------

// program
app.get('/ourprogram', (req, res) => {
  res.render('ourprogram');
});
// -----------------------------------------------------------------------------------------------------------------------------------------------------


// projects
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


//donate
app.get('/donate', (req, res) => {
  res.render('donate');
});

// -----------------------------------------------------------------------------------------------------------------------
// join us
app.get('/joinus', (req, res) => {
  res.render('joinus');
});
// ===============================================================================================================================================
// contact 
app.get('/contact',(req,res)=>{
  res.render('contact');
});
// ========================================================================================================================================================
// ---------------- Subscribe API ----------------
app.post('/subscribe', async (req, res) => {
  try {
    const { name = '', email = '', phone = '' } = req.body || {};

    // Validation
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email.' });
    }

    // Duplicate check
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
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));

