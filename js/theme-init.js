// === SAFE'space — Apply theme SEBELUM paint (cegah flash) ===
(function () {
  try {
    if (localStorage.getItem('safespace_theme') === 'night') {
      document.documentElement.classList.add('theme-night');
    }
  } catch (e) {}
})();