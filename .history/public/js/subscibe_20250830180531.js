// public/js/subscribe.js
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("subscribeForm");

  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      const name = document.getElementById("sub-name").value.trim();
      const email = document.getElementById("sub-email").value.trim();
      const phone = document.getElementById("sub-phone").value.trim();

      try {
        const res = await fetch("/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone })
        });

        const data = await res.json();

        if (data.success) {
          // hide subscribe popup
          document.getElementById("subscribePopup").style.display = "none";

          // show thank you popup
          document.getElementById("thankyouText").innerText = data.message;
          document.getElementById("thankyouPopup").style.display = "flex";
        } else {
          alert(data.message); // agar error hua toh
        }
      } catch (err) {
        console.error("Error:", err);
        alert("Something went wrong. Please try again.");
      }
    });
  }
});

// Close Thankyou Popup function
function closeThankyou() {
  document.getElementById("thankyouPopup").style.display = "none";
}
