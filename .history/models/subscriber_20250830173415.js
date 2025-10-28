// models/Subscriber.js
const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  phone: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
});

subscriberSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('Subscriber', subscriberSchema);
<!-- POPUP OVERLAY -->
<div id="subscribePopup" class="popup-overlay">
  <div class="popup-box">
    <span id="close-popup" class="close-btn">&times;</span>
    <h2>Welcome to Child Smile Foundation</h2>

    <!-- IMPORTANT: id fix kiya -->
    <form id="subscribeForm" method="POST">
      <input type="text" id="sub-name" name="name" placeholder="Enter your Full Name" required pattern="[A-Za-z\s]{2,}" title="Please enter at least 2 letters.">
      <input type="email" id="sub-email" name="email" placeholder="Enter your Email Address" required>
      <input type="tel" id="sub-phone" name="phone" placeholder="Enter your Phone Number" pattern="[0-9]{10}">
      <button type="submit" id="subscribeBtn">SUBSCRIBE NOW</button>
    </form>
  </div>
</div>


<!-- Thank You Popup -->
<div id="thankyouPopup" class="popup" style="display:none;">
  <div class="popup-content">
    <h2 id="thankyouText">Thank you for subscribing!</h2>
    <button onclick="closeThankyou()">OK</button>
  </div>
</div>


<script>
  window.onload = function() {
    // Show popup after 2 sec (only once per user)
    if (!localStorage.getItem("subscribeShown")) {
      setTimeout(function() {
        document.getElementById("subscribePopup").style.display = "flex";
        localStorage.setItem("subscribeShown", "true");
      }, 2000);
    }

    // Close button logic
    document.getElementById("close-popup").addEventListener("click", function() {
      document.getElementById("subscribePopup").style.display = "none";
    });
  }

  // form submit
    const form = document.getElementById("popup-form");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      // Subscribe popup ko band karo
      document.getElementById("subscribe-popup").style.display = "none";

      // Thank You message set karo
      document.getElementById("thankyouText").innerText = result.message;

      // Thank You popup show karo
      document.getElementById("thankyouPopup").style.display = "flex";
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong. Please try again.");
    }
  });

  // Thank You popup close karne ka function
  function closeThankyou() {
    document.getElementById("thankyouPopup").style.display = "none";
  }
</script>

<%- include('partials/footer') %>
