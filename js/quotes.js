// ============================================================
// SAFE'space — Halaman Kata-kata yang Relate
// Alur: baca localStorage → fetch JSON → skeleton dulu → render
// ============================================================

const CATEGORY_LABEL = {
  lelah:    'Untuk yang lelah',
  sendiri:  'Untuk yang merasa sendiri',
  ragu:     'Untuk yang ragu',
  berjuang: 'Untuk yang sedang berjuang',
  tenang:   'Untuk yang butuh ketenangan',
};

const MOOD_ECHO = {
  senang: '😊 kamu tadi memilih mood senang',
  biasa:  '😐 kamu tadi memilih mood biasa aja',
  sedih:  '😔 kamu tadi memilih mood sedih',
  cemas:  '😰 kamu tadi memilih mood cemas',
  marah:  '😤 kamu tadi memilih mood kesal',
  lelah:  '😴 kamu tadi memilih mood lelah',
};

// --- Elemen DOM ---
const grid       = document.getElementById('cards-grid');
const titleEl    = document.getElementById('category-title');
const moodEchoEl = document.getElementById('mood-echo');
const emergency  = document.getElementById('emergency');
const island     = document.getElementById('island');

// --- Dynamic Island helper ---
let islandTimer;
function showIsland(msg) {
  clearTimeout(islandTimer);
  island.textContent = msg;
  island.classList.remove('hide');
  island.classList.add('show');
  islandTimer = setTimeout(() => {
    island.classList.remove('show');
    island.classList.add('hide');
  }, 3000);
}

// --- Skeleton ---
function showSkeletons(count = 4) {
  grid.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const sk = document.createElement('div');
    sk.className = 'skeleton-card';
    sk.innerHTML = `
      <div class="skeleton" style="height:14px;width:100px;margin-bottom:16px;"></div>
      <div class="skeleton" style="height:16px;width:100%;margin-bottom:10px;"></div>
      <div class="skeleton" style="height:16px;width:95%;margin-bottom:10px;"></div>
      <div class="skeleton" style="height:16px;width:70%;"></div>
    `;
    grid.appendChild(sk);
  }
}

// --- Render kartu ---
function renderCards(quotes) {
  if (!quotes.length) {
    grid.innerHTML = `<p class="col-span-full text-center text-gray-500 py-8">
      Belum ada kata untuk kategori ini. Coba refresh ya.
    </p>`;
    return;
  }

  grid.innerHTML = '';
  quotes.forEach((q, i) => {
    const card = document.createElement('article');
    card.className = 'quote-card';
    card.style.animationDelay = (i * 100) + 'ms';
    card.innerHTML = `
      <p class="text-base md:text-lg text-gray-700 leading-relaxed">
        "${q.text}"
      </p>
      <p class="text-xs text-gray-400 mt-4 font-medium">— SAFE'space</p>
    `;
    grid.appendChild(card);
  });
}

// --- Fungsi utama ---
async function init() {
  // 1. Baca screening dari localStorage
  const raw = localStorage.getItem('safespace_screening');
  let screening = null;
  try { screening = raw ? JSON.parse(raw) : null; } catch {}

  // 2. Fallback kalau belum screening
  if (!screening) {
    titleEl.textContent = CATEGORY_LABEL.tenang;
    moodEchoEl.textContent = 'Kamu belum mengisi screening. Kami tampilkan kata-kata untuk ketenangan.';
    showIsland('🌿 Coba isi screening dulu biar lebih personal.');
  } else {
    const cat = screening.category || 'tenang';
    titleEl.textContent = CATEGORY_LABEL[cat] || CATEGORY_LABEL.tenang;
    const echo = MOOD_ECHO[screening.mood];
    if (echo) moodEchoEl.textContent = 'Kata-kata ini dipilih karena ' + echo + '.';

    // Tampilkan emergency banner kalau needHelp
    if (screening.needHelp) {
      emergency.classList.remove('hidden');
    }

    showIsland('🌿 Ini kata-kata yang kami pilih untukmu.');
  }

  // 3. Skeleton dulu — minimal 800ms biar shimmer kelihatan
  showSkeletons(4);

  const category = (screening && screening.category) || 'tenang';

  try {
    const [quotes] = await Promise.all([
      fetch('data/quotes.json').then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }),
      new Promise((resolve) => setTimeout(resolve, 800)),
    ]);

    const filtered = quotes.filter((q) => q.category === category);
    renderCards(filtered);
  } catch (err) {
    console.error('Gagal memuat quotes:', err);
    grid.innerHTML = `<div class="col-span-full text-center text-gray-500 py-8">
      <p class="mb-2">Kata-kata belum bisa dimuat.</p>
      <p class="text-xs text-gray-400">
        Pastikan halaman dibuka lewat Live Server (bukan double-click file).
      </p>
    </div>`;
  }
}

window.addEventListener('DOMContentLoaded', init);