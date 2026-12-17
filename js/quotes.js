// === SAFE'space — Quotes page logic with 2 modes ===
(function () {
  const CATEGORY_TITLES = {
    lelah:    'Untuk yang lelah',
    sendiri:  'Untuk yang merasa sendiri',
    ragu:     'Untuk yang sedang ragu',
    berjuang: 'Untuk yang sedang berjuang',
    tenang:   'Untuk yang mencari tenang'
  };

  const INSPIRE_TITLE = 'Inspirasi untukmu hari ini';
  const INSPIRE_SUB   = 'Kata-kata dari berbagai sudut, tanpa harus relate.';

  const MOOD_LABELS = {
    senang: 'senang',
    biasa:  'biasa aja',
    sedih:  'sedih',
    cemas:  'cemas',
    marah:  'kesal',
    lelah:  'lelah'
  };

  const CATEGORY_LIMIT = 50;
  const INSPIRE_LIMIT = 100;

  const STORAGE_MODE = 'safespace_quotes_mode';

  const state = {
    mode: 'relate',
    category: 'lelah',
    mood: '',
    needHelp: false,
    hasScreening: false,
    allQuotes: [],
    indicatorReady: false,
    isSwitching: false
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
      <div class="quote-card">
        <div class="quote-mark">&ldquo;</div>
        <p class="quote-text">${escapeHtml(q.text)}</p>
        ${author}
      </div>`;
  }

  function pickQuotes() {
    if (!state.allQuotes.length) return [];

    if (state.mode === 'inspire') {
      return shuffle(state.allQuotes).slice(0, INSPIRE_LIMIT);
    }

    const filtered = state.allQuotes.filter(q => q.category === state.category);
    const fallback = state.allQuotes.filter(q => q.category === 'lelah');
    const pool = filtered.length > 0 ? filtered : fallback;
    return shuffle(pool).slice(0, CATEGORY_LIMIT);
  }

  function updateHeader() {
    const titleEl = document.getElementById('category-title');
    const moodEl = document.getElementById('mood-echo');
    const emergency = document.getElementById('emergency');

    if (!titleEl || !moodEl || !emergency) return;

    if (state.mode === 'inspire') {
      titleEl.textContent = INSPIRE_TITLE;
      moodEl.textContent = INSPIRE_SUB;
      moodEl.classList.remove('screening-hint');
      moodEl.innerHTML = escapeHtml(INSPIRE_SUB);
      emergency.classList.add('hidden');
    } else {
      titleEl.textContent = CATEGORY_TITLES[state.category] || 'Untukmu hari ini';

      if (state.mood) {
        moodEl.classList.remove('screening-hint');
        moodEl.textContent = `Kamu memilih mood "${MOOD_LABELS[state.mood] || state.mood}" tadi.`;
      } else if (!state.hasScreening) {
        moodEl.classList.add('screening-hint');
        moodEl.innerHTML = 'Belum ada data screening. <a href="screening.html">Isi sekarang →</a>';
      } else {
        moodEl.classList.remove('screening-hint');
        moodEl.textContent = '';
      }

      if (state.needHelp) {
        emergency.classList.remove('hidden');
      } else {
        emergency.classList.add('hidden');
      }
    }
  }

  function positionIndicator(animate) {
    const indicator = document.getElementById('mode-indicator');
    const activeBtn = document.querySelector('.mode-btn.active');
    if (!indicator || !activeBtn) return;

    const parent = activeBtn.parentElement;
    const pRect = parent.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();

    if (!animate) {
      const prev = indicator.style.transition;
      indicator.style.transition = 'none';
      indicator.style.left = (bRect.left - pRect.left) + 'px';
      indicator.style.width = bRect.width + 'px';
      void indicator.offsetWidth;
      indicator.style.transition = prev;
    } else {
      indicator.style.left = (bRect.left - pRect.left) + 'px';
      indicator.style.width = bRect.width + 'px';
    }

    indicator.classList.add('ready');
  }

  function setModeButtons() {
    const relateBtn = document.getElementById('mode-relate');
    const inspireBtn = document.getElementById('mode-inspire');
    if (!relateBtn || !inspireBtn) return;

    relateBtn.classList.toggle('active', state.mode === 'relate');
    inspireBtn.classList.toggle('active', state.mode === 'inspire');

    relateBtn.setAttribute('aria-selected', state.mode === 'relate');
    inspireBtn.setAttribute('aria-selected', state.mode === 'inspire');

    requestAnimationFrame(() => {
      positionIndicator(state.indicatorReady);
      state.indicatorReady = true;
    });
  }

  function renderGrid(delay) {
    const grid = document.getElementById('cards-grid');
    if (!grid) return;

    const displayLimit = state.mode === 'inspire' ? INSPIRE_LIMIT : CATEGORY_LIMIT;
    grid.innerHTML = buildSkeleton(displayLimit);

    setTimeout(() => {
      const picked = pickQuotes();

      if (picked.length === 0) {
        grid.innerHTML = `
          <p style="grid-column:1/-1;text-align:center;color:#6b7280;padding:2rem;">
            Belum ada kata-kata yang bisa ditampilkan.
          </p>`;
        return;
      }

      grid.innerHTML = picked.map(renderCard).join('');
    }, delay);
  }

  function switchMode(newMode) {
    if (state.mode === newMode || state.isSwitching) return;

    state.isSwitching = true;
    state.mode = newMode;

    try { sessionStorage.setItem(STORAGE_MODE, newMode); } catch (e) {}

    const cards = document.querySelectorAll('#cards-grid .quote-card');
    cards.forEach(c => c.classList.add('exiting'));

    setModeButtons();
    updateHeader();

    setTimeout(() => {
      renderGrid(350);
      setTimeout(() => { state.isSwitching = false; }, 400);
    }, 200);
  }

  async function loadQuotes() {
    try {
      const res = await fetch('data/quotes.json');
      if (!res.ok) throw new Error('Gagal memuat quotes.json');
      const data = await res.json();
      state.allQuotes = Array.isArray(data) ? data : [];
    } catch (e) {
      console.error('[quotes] fetch failed:', e);
      state.allQuotes = [];
    }
  }

  async function init() {
    const screening = getScreening();

    state.category = screening.category || screening.kategori || 'lelah';
    state.mood = screening.mood || screening.suasana || '';
    state.needHelp = !!(
      screening.needHelp ||
      screening.need_help ||
      (typeof screening.intensity === 'number' && screening.intensity >= 4) ||
      (typeof screening.intensitas === 'number' && screening.intensitas >= 4)
    );
    state.hasScreening = !!(
      screening.category || screening.kategori ||
      screening.mood || screening.suasana
    );

    let savedMode = null;
    try { savedMode = sessionStorage.getItem(STORAGE_MODE); } catch (e) {}

    if (savedMode === 'relate' || savedMode === 'inspire') {
      state.mode = savedMode;
    } else {
      state.mode = state.hasScreening ? 'relate' : 'inspire';
    }

    setModeButtons();
    updateHeader();

    await loadQuotes();
    renderGrid(300);

    const relateBtn = document.getElementById('mode-relate');
    const inspireBtn = document.getElementById('mode-inspire');
    if (relateBtn) relateBtn.addEventListener('click', () => switchMode('relate'));
    if (inspireBtn) inspireBtn.addEventListener('click', () => switchMode('inspire'));

    window.addEventListener('resize', () => positionIndicator(false), { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// ============================================================
// QUOTES ENHANCEMENTS — Focus Spotlight + Color Aura + Progress
// ============================================================
(function () {
  const ACCENTS = ['sage', 'lavender', 'blush', 'gold'];

  function setupQuotesEnhancements() {
    const grid = document.getElementById('cards-grid');
    if (!grid) return;

    let activeObserver = null;

    function updateProgress(idx, total) {
      const currentEl = document.querySelector('.quotes-progress-current');
      const totalEl = document.querySelector('.quotes-progress-total');
      if (currentEl) currentEl.textContent = idx;
      if (totalEl) totalEl.textContent = total;
    }

    function updateAura(accent) {
      const html = document.documentElement;
      html.classList.remove('aura-sage', 'aura-lavender', 'aura-blush', 'aura-gold');
      html.classList.add('aura-' + accent);
    }

    function activateCard(card) {
      if (!card || card.classList.contains('is-active')) return;

      const cards = Array.from(grid.querySelectorAll('.quote-card'));
      const idx = cards.indexOf(card);
      if (idx < 0) return;

      cards.forEach(c => c.classList.remove('is-active'));
      card.classList.add('is-active');
      updateProgress(idx + 1, cards.length);
      updateAura(ACCENTS[idx % 4]);
    }

    function observeCards() {
      if (activeObserver) activeObserver.disconnect();

      const cards = grid.querySelectorAll('.quote-card');
      if (!cards.length) return;

      // Activate first card immediately
      if (!grid.querySelector('.quote-card.is-active') && cards[0]) {
        activateCard(cards[0]);
      }

      activeObserver = new IntersectionObserver((entries) => {
        let best = null;
        let bestRatio = 0;
        entries.forEach(entry => {
          if (!entry.target.isConnected) return;
          if (entry.target.classList.contains('exiting')) return;
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            best = entry.target;
          }
        });
        if (best && bestRatio >= 0.5) {
          activateCard(best);
        }
      }, { threshold: [0, 0.25, 0.5, 0.75, 1] });

      cards.forEach(card => activeObserver.observe(card));
    }

    const mutationObserver = new MutationObserver(() => {
      setTimeout(observeCards, 200);
    });
    mutationObserver.observe(grid, { childList: true });

    observeCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupQuotesEnhancements);
  } else {
    setupQuotesEnhancements();
  }
})();