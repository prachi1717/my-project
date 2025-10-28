// public/js/subscribe.js
document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('popup-form');
  const btn = document.getElementById('subscribeBtn');
  const msg = document.getElementById('subscribeMessage');
  const popup = document.getElementById('subscribe-popup');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    btn.textContent = 'Please wait...';
    msg.style.display = 'none';

    const formData = new FormData(form);
    const body = new URLSearchParams();
    for (const pair of formData.entries()) body.append(pair[0], pair[1]);

    try {
      const resp = await fetch('/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });

      const result = await resp.json();

      if (resp.ok) {
        msg.style.color = 'green';
        msg.textContent = result.message || 'Subscribed!';
        form.reset();
        setTimeout(() => { if (popup) popup.style.display = 'none'; }, 800);
      } else {
        msg.style.color = 'red';
        msg.textContent = result.message || 'Error occurred';
      }
      msg.style.display = 'block';
    } catch (err) {
      msg.style.color = 'red';
      msg.textContent = 'Network error. Try again.';
      msg.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'SUBSCRIBE NOW';
      localStorage.setItem('subscribeShown', 'true');
    }
  });

  // close button
  const closeBtn = document.getElementById('close-popup');
  if (closeBtn) closeBtn.addEventListener('click', () => {
    const overlay = document.getElementById('subscribe-popup');
    if (overlay) overlay.style.display = 'none';
  });

  // show popup once
  if (!localStorage.getItem('subscribeShown')) {
    setTimeout(() => {
      const overlay = document.getElementById('subscribe-popup');
      if (overlay) overlay.style.display = 'flex';
    }, 2000);
  }
});
