const form = document.getElementById("subscribeForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault(); // stop default redirect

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
