// === SAFE'space — Quotes page logic ===
(function () {
  const CATEGORY_TITLES = {
    lelah:    'Untuk yang lelah',
    sendiri:  'Untuk yang merasa sendiri',
    ragu:     'Untuk yang sedang ragu',
    berjuang: 'Untuk yang sedang berjuang',
    tenang:   'Untuk yang mencari tenang'
  };

  const MOOD_LABELS = {
    senang: 'senang',
    biasa:  'biasa aja',
    sedih:  'sedih',
    cemas:  'cemas',
    marah:  'kesal',
    lelah:  'lelah'
  };

  function getScreening() {
    try {
      return JSON.parse(localStorage.getItem('safespace_screening') || '{}');
    } catch (e) {
      return {};
    }
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildSkeleton(count) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="skeleton-card">
          <div class="skeleton" style="width:34px;height:34px;border-radius:8px;margin-bottom:14px;"></div>
          <div class="skeleton" style="width:100%;height:14px;margin-bottom:8px;"></div>
          <div class="skeleton" style="width:92%;height:14px;margin-bottom:8px;"></div>
          <div class="skeleton" style="width:74%;height:14px;margin-bottom:18px;"></div>
          <div class="skeleton" style="width:42%;height:12px;"></div>
        </div>`;
    }
    return html;
  }

  function renderCard(q, i) {
    const author = q.author
      ? `<p class="quote-author">${escapeHtml(q.author)}</p>`
      : '';
    return `
      <div class="quote-card" style="animation-delay:${i * 90}ms;">
        <div class="quote-mark">&ldquo;</div>
        <p class="quote-text">${escapeHtml(q.text)}</p>
        ${author}
      </div>`;
  }

  async function init() {
    const screening = getScreening();
    const category = screening.category || screening.kategori || 'lelah';
    const needHelp = !!(
      screening.needHelp ||
      screening.need_help ||
      (typeof screening.intensity === 'number' && screening.intensity >= 4) ||
      (typeof screening.intensitas === 'number' && screening.intensitas >= 4)
    );
    const mood = screening.mood || screening.suasana || '';

    // Header
    const titleEl = document.getElementById('category-title');
    if (titleEl) titleEl.textContent = CATEGORY_TITLES[category] || 'Untukmu hari ini';

    const moodEl = document.getElementById('mood-echo');
    if (moodEl && mood) {
      moodEl.textContent = `Kamu memilih mood "${MOOD_LABELS[mood] || mood}" tadi.`;
    }

    // Emergency banner
    if (needHelp) {
      const em = document.getElementById('emergency');
      if (em) em.classList.remove('hidden');
    }

    const grid = document.getElementById('cards-grid');
    if (!grid) return;

    // Skeleton dulu
    grid.innerHTML = buildSkeleton(4);

    // Fetch
    let allQuotes = [];
    try {
      const res = await fetch('data/quotes.json');
      allQuotes = await res.json();
      if (!Array.isArray(allQuotes)) allQuotes = [];
    } catch (e) {
      console.error('[quotes] fetch failed:', e);
    }

    setTimeout(() => {
      const filtered = allQuotes.filter(q => q.category === category);
      const fallback = allQuotes.filter(q => q.category === 'lelah');
      const pool = filtered.length > 0 ? filtered : fallback;
      const picked = shuffle(pool).slice(0, 4);

      if (picked.length === 0) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#6b7280;">Belum ada kata-kata untuk kategori ini.</p>';
        return;
      }

      grid.innerHTML = picked.map(renderCard).join('');
    }, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();