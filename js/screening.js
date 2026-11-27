// ============================================================
// SAFE'space — Screening Emosional
// Logika: pilih mood + concern + intensitas → tentukan kategori
// ============================================================

// --- 1. Peta mood → kategori default ---
const MOOD_TO_CATEGORY = {
  senang: 'tenang',
  biasa:  'ragu',
  sedih:  'sendiri',
  cemas:  'tenang',
  marah:  'berjuang',
  lelah:  'lelah',
};

// --- 2. Peta concern → kategori (null = tidak override) ---
const CONCERN_TO_CATEGORY = {
  akademik:     'berjuang',
  hubungan:     'sendiri',
  keluarga:     'sendiri',
  finansial:    'berjuang',
  eksistensial: 'ragu',
  spiritual:    'tenang',
  kesehatan:    'lelah',
  lainnya:      null,
};

// --- 3. Tingkat urgensi tiap kategori (makin tinggi = makin berat) ---
const URGENCY = {
  berjuang: 5,
  sendiri:  4,
  lelah:    3,
  ragu:     2,
  tenang:   1,
};

// --- 4. Fungsi utama penentu kategori ---
function decideCategory(mood, concern, intensity) {
  const moodCat    = MOOD_TO_CATEGORY[mood]    || 'tenang';
  const concernCat = CONCERN_TO_CATEGORY[concern] || null;

  // Jika intensitas berat (>=4) & concern ada → concern menang
  if (concernCat && intensity >= 4) return concernCat;

  // Jika concern lebih "urgent" dari mood → concern menang
  if (concernCat && URGENCY[concernCat] > URGENCY[moodCat]) return concernCat;

  return moodCat;
}

// --- 5. Ambil elemen DOM ---
const moodButtons = document.querySelectorAll('.mood-btn');
const concernSelect = document.getElementById('concern');
const intensityInput = document.getElementById('intensity');
const intensityLabel = document.getElementById('intensity-label');
const btnNext = document.getElementById('btn-next');
const island = document.getElementById('island');

// --- 6. State sementara ---
let selectedMood = null;

// --- 7. Dynamic Island helper ---
let islandTimer;
function showIsland(message) {
  clearTimeout(islandTimer);
  island.textContent = message;
  island.classList.remove('hide');
  island.classList.add('show');

  islandTimer = setTimeout(() => {
    island.classList.remove('show');
    island.classList.add('hide');
  }, 2500);
}

// --- 8. Pesan personal per mood ---
const MOOD_MESSAGE = {
  senang: '🌿 Senang mendengarnya! Tetap jaga energi baik ini ya.',
  biasa:  '🌿 Hari biasa juga tetap layak disyukuri.',
  sedih:  '🌿 Tidak apa-apa sedih. Kamu boleh merasa.',
  cemas:  '🌿 Cemas itu wajar. Tarik napas pelan-pelan.',
  marah:  '🌿 Marah itu manusiawi. Kamu tidak sendirian.',
  lelah:  '🌿 Lelah itu tanda kamu sudah berusaha.',
};

// --- 9. Event: pilih mood ---
moodButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    moodButtons.forEach((b) => {
      b.classList.remove('selected');
      b.setAttribute('aria-pressed', 'false');
    });

    btn.classList.add('selected');
    btn.setAttribute('aria-pressed', 'true');
    selectedMood = btn.dataset.mood;

    showIsland(MOOD_MESSAGE[selectedMood] || '🌿 Terima kasih sudah jujur.');
    btnNext.disabled = false;
  });
});

// --- 10. Event: slider intensitas ---
const INTENSITY_LABEL = {
  1: 'Ringan',
  2: 'Ringan',
  3: 'Sedang',
  4: 'Berat',
  5: 'Sangat berat',
};

// Update label + isi track slider (WebKit)
function updateSliderFill() {
  const min = Number(intensityInput.min);
  const max = Number(intensityInput.max);
  const val = Number(intensityInput.value);
  const percent = ((val - min) / (max - min)) * 100;
  intensityInput.style.setProperty('--progress', percent + '%');
}

intensityInput.addEventListener('input', () => {
  const val = Number(intensityInput.value);
  intensityLabel.textContent = INTENSITY_LABEL[val];
  updateSliderFill();
});

// Set nilai awal saat halaman dimuat
updateSliderFill();

// --- 11. Event: tombol Lanjut ---
btnNext.addEventListener('click', () => {
  if (!selectedMood) return;

  const concern   = concernSelect.value || 'lainnya';
  const intensity = Number(intensityInput.value);
  const category  = decideCategory(selectedMood, concern, intensity);
  const needHelp  = intensity >= 4;

  const payload = {
    mood: selectedMood,
    concern,
    intensity,
    category,
    needHelp,
    timestamp: Date.now(),
  };

  localStorage.setItem('safespace_screening', JSON.stringify(payload));

  // Debug — buka Console (F12) untuk lihat hasilnya
  console.log('📦 Screening tersimpan:', payload);
  console.log('🎯 Kategori quotes:', category);
  console.log('🆘 Butuh bantuan profesional?', needHelp);

  // Redirect ke halaman quotes
  window.location.href = 'quotes.html';
});