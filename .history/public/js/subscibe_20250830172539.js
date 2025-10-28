document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("subscribeForm");

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); // ✅ page reload/redirect ko roke

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch("/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        // ✅ yahan popup call karo
        if (result.success) {
          showPopup("🎉 Welcome! " + result.message);
          form.reset();
        } else {
          showPopup("❌ " + result.message);
        }
      } catch (error) {
        showPopup("⚠️ Something went wrong. Please try again.");
      }
    });
  }

  // ✅ popup create function
  function showPopup(message) {
    const oldPopup = document.querySelector(".custom-popup");
    if (oldPopup) oldPopup.remove();

    const popup = document.createElement("div");
    popup.className =
      "custom-popup fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50";

    popup.innerHTML = `
      <div class="bg-white p-6 rounded-lg shadow-lg text-center max-w-sm">
        <h2 class="text-lg font-bold mb-4">${message}</h2>
        <button id="popupOkBtn" class="px-4 py-2 bg-blue-600 text-white rounded">OK</button>
      </div>
    `;

    document.body.appendChild(popup);

    document.getElementById("popupOkBtn").addEventListener("click", () => {
      popup.remove();
    });
  }
});
