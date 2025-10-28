document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("subscribeForm");

  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      const name = document.getElementById("sub-name").value;
      const email = document.getElementById("sub-email").value;
      const phone = document.getElementById("sub-phone").value;

      try {
        const response = await fetch("/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone }),
        });

        const result = await response.json();

        if (result.success) {
          // Hide subscribe popup
          document.getElementById("subscribePopup").style.display = "none";

          // Show thankyou popup
          document.getElementById("thankyouPopup").style.display = "flex";
          document.getElementById("thankyouText").innerText = result.message;
        } else {
          alert(result.message);
        }
      } catch (err) {
        console.error("Error:", err);
        alert("Something went wrong. Try again.");
      }
    });
  }
});

// Thank you popup close
function closeThankyou() {
  document.getElementById("thankyouPopup").style.display = "none";
}
