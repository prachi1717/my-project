document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("subscribeForm");

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch("/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        if (result.success) {
          showPopup(result.message); // ✅ success pe popup dikhana
          form.reset();
        } else {
          showPopup(result.message); // ❌ error bhi popup me
        }
      } catch (error) {
        console.error("Error:", error);
        showPopup("Something went wrong. Please try again.");
      }
    });
  }

  // ✅ function jo popup banayega aur close karega
  function showPopup(message) {
    // agar purana popup ho toh delete karo
    const oldPopup = document.querySelector(".custom-popup");
    if (oldPopup) oldPopup.remove();

    // naya popup div banao
    const popup = document.createElement("div");
    popup.className =
      "custom-popup fixed inset-0 flex items-center justify-center bg-black bg-opacity-50";

    popup.innerHTML = `
      <div class="bg-white p-6 rounded-lg shadow-lg text-center">
        <h2 class="text-xl font-bold mb-4">${message}</h2>
        <button id="popupOkBtn" class="px-4 py-2 bg-blue-600 text-white rounded">
          OK
        </button>
      </div>
    `;

    document.body.appendChild(popup);

    // OK button dabate hi popup hat jaye
    document.getElementById("popupOkBtn").addEventListener("click", () => {
      popup.remove();
    });
  }
});
