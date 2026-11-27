// === SAFE'space — Shared behavior (navbar toggle + auto active link) ===
(function () {
  // 1) Mobile menu toggle
  const btn = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-mobile');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const isHidden = menu.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!isHidden));
    });
  }

  // 2) Auto-highlight active nav link berdasarkan URL
  const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('[data-nav]').forEach((el) => {
    if (el.dataset.nav === current) el.classList.add('nav-active');
  });
})();