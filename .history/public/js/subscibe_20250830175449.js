const form = document.getElementById("subscribeForm");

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

    // ✅ Subscribe popup band karo
    document.getElementById("subscribePopup").style.display = "none";

    // ✅ Thank you popup show karo
    document.getElementById("thankyouText").innerText = result.message || "Thank you for subscribing!";
    document.getElementById("thankyouPopup").style.display = "flex";

  } catch (error) {
    console.error("Error:", error);
    alert("Something went wrong. Please try again.");
  }
});

function closeThankyou() {
  document.getElementById("thankyouPopup").style.display = "none";
}
