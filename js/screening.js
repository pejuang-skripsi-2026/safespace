// ============================================================
// SAFE'space — Screening Emosional
// v4: + Telegram notif (via Apps Script)
// ============================================================

const MOOD_TO_CATEGORY = {
  senang: 'tenang',
  biasa:  'ragu',
  sedih:  'sendiri',
  cemas:  'tenang',
  marah:  'berjuang',
  lelah:  'lelah',
};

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

const URGENCY = {
  berjuang: 5,
  sendiri:  4,
  lelah:    3,
  ragu:     2,
  tenang:   1,
};

function decideCategory(mood, concern, intensity) {
  const moodCat    = MOOD_TO_CATEGORY[mood]    || 'tenang';
  const concernCat = CONCERN_TO_CATEGORY[concern] || null;
  if (concernCat && intensity >= 4) return concernCat;
  if (concernCat && URGENCY[concernCat] > URGENCY[moodCat]) return concernCat;
  return moodCat;
}

const moodButtons = document.querySelectorAll('.mood-btn');
const concernSelect = document.getElementById('concern');
const intensityInput = document.getElementById('intensity');
const intensityLabel = document.getElementById('intensity-label');
const q4Input = document.getElementById('q4');
const q4Label = document.getElementById('q4-label');
const q5Input = document.getElementById('q5');
const q5Label = document.getElementById('q5-label');
const btnNext = document.getElementById('btn-next');
const island = document.getElementById('island');

// Step 5 elements
const step5 = document.getElementById('step5');
const namaInput = document.getElementById('nama');
const kontakInput = document.getElementById('kontak');
const consentBox = document.getElementById('consent');
const btnKirim = document.getElementById('btn-kirim');
const btnLewati = document.getElementById('btn-lewati');

let selectedMood = null;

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

const MOOD_MESSAGE = {
  senang: '🌿 Senang mendengarnya! Tetap jaga energi baik ini ya.',
  biasa:  '🌿 Hari biasa juga tetap layak disyukuri.',
  sedih:  '🌿 Tidak apa-apa sedih. Kamu boleh merasa.',
  cemas:  '🌿 Cemas itu wajar. Tarik napas pelan-pelan.',
  marah:  '🌿 Marah itu manusiawi. Kamu tidak sendirian.',
  lelah:  '🌿 Lelah itu tanda kamu sudah berusaha.',
};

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

// Label maps
const INTENSITY_LABEL = { 1: 'Ringan', 2: 'Ringan', 3: 'Sedang', 4: 'Berat', 5: 'Sangat berat' };
const Q4_LABEL = { 1: 'Jarang', 2: 'Kadang', 3: 'Sering', 4: 'Sering banget', 5: 'Setiap hari' };
const Q5_LABEL = { 1: 'Tidak', 2: 'Sedikit', 3: 'Cukup', 4: 'Lumayan', 5: 'Sangat' };

function updateSliderFill(input) {
  const min = Number(input.min);
  const max = Number(input.max);
  const val = Number(input.value);
  const percent = ((val - min) / (max - min)) * 100;
  input.style.setProperty('--progress', percent + '%');
}

intensityInput.addEventListener('input', () => {
  const val = Number(intensityInput.value);
  intensityLabel.textContent = INTENSITY_LABEL[val];
  updateSliderFill(intensityInput);
});

q4Input.addEventListener('input', () => {
  const val = Number(q4Input.value);
  q4Label.textContent = Q4_LABEL[val];
  updateSliderFill(q4Input);
});

q5Input.addEventListener('input', () => {
  const val = Number(q5Input.value);
  q5Label.textContent = Q5_LABEL[val];
  updateSliderFill(q5Input);
});

updateSliderFill(intensityInput);
updateSliderFill(q4Input);
updateSliderFill(q5Input);

// --- Telegram endpoint (Apps Script) ---
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxtQjX3vr6VWI7vAh_qHnPuPMEIkzd4HnTM26_hxQd4wrQDb9R3It8iOmLZfYCPIbLz/exec';

async function kirimNotifikasiTelegram(dataUser) {
  const formData = new URLSearchParams();
  formData.append('nama',     dataUser.nama     || '');
  formData.append('kontak',   dataUser.kontak   || '');
  formData.append('kategori', dataUser.kategori || '');
  formData.append('severity', dataUser.severity || '');

  try {
    await Promise.race([
      fetch(WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors',
        redirect: 'follow',
        body: formData,
      }),
      new Promise(resolve => setTimeout(resolve, 2000))
    ]);
    console.log('📨 Notifikasi terkirim ke tim SAFE\'space.');
  } catch (err) {
    console.error('Gagal kirim notif:', err);
  }
}

// --- Tombol Lanjut ---
btnNext.addEventListener('click', () => {
  if (!selectedMood) return;

  const concern   = concernSelect.value || 'lainnya';
  const intensity = Number(intensityInput.value);
  const q4        = Number(q4Input.value);
  const q5        = Number(q5Input.value);

  const severityScore = intensity + q4 + q5;
  let severity;
  if (severityScore >= 11)      severity = 'berat';
  else if (severityScore >= 7)  severity = 'sedang';
  else                          severity = 'ringan';

  const needHelp = intensity >= 4;
  const category = decideCategory(selectedMood, concern, intensity);

  const payload = {
    mood: selectedMood,
    concern,
    intensity,
    q4,
    q5,
    severityScore,
    severity,
    category,
    needHelp,
    timestamp: Date.now(),
  };

  localStorage.setItem('safespace_screening', JSON.stringify(payload));

  console.log('📦 Screening tersimpan:', payload);
  console.log('🎯 Kategori quotes:', category);
  console.log('📊 Severity:', severity, '(' + severityScore + ')');
  console.log('🆘 Butuh bantuan profesional?', needHelp);

  // Kalau severity 'berat' → tampilkan Step 5
  if (severity === 'berat') {
    btnNext.classList.add('hidden');
    step5.classList.remove('hidden');
    setTimeout(() => {
      step5.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
    console.log('👉 Step 5 muncul — user bisa isi kontak atau lewati.');
    return;
  }

  // Bukan 'berat' → langsung ke quotes
  window.location.href = 'quotes.html';
});

// --- Step 5: checkbox → enable/disable Kirim ---
consentBox.addEventListener('change', () => {
  btnKirim.disabled = !consentBox.checked;
});

// --- Step 5: tombol Kirim → SIMPAN + KIRIM TELEGRAM + REDIRECT ---
btnKirim.addEventListener('click', async () => {
  let payload;
  try {
    payload = JSON.parse(localStorage.getItem('safespace_screening') || '{}');
  } catch (e) {
    payload = {};
  }

  const nama = namaInput.value.trim();
  const kontak = kontakInput.value.trim();

  payload.nama = nama || null;
  payload.kontak = kontak || null;
  payload.consent = true;

  localStorage.setItem('safespace_screening', JSON.stringify(payload));

  console.log('✅ Kontak disimpan:', { nama, kontak });

  // Kirim ke Telegram (kalau ada nama ATAU kontak)
  if (nama || kontak) {
    await kirimNotifikasiTelegram({
      nama:     nama,
      kontak:   kontak,
      kategori: payload.category || '-',
      severity: payload.severity || '-',
    });
  } else {
    console.log('ℹ️  Nama & kontak kosong — notif nggak dikirim.');
  }

  // Setelah fetch (atau timeout), redirect
  window.location.href = 'quotes.html';
});

// --- Step 5: tombol Lewati ---
btnLewati.addEventListener('click', () => {
  let payload;
  try {
    payload = JSON.parse(localStorage.getItem('safespace_screening') || '{}');
  } catch (e) {
    payload = {};
  }

  payload.nama = null;
  payload.kontak = null;
  payload.consent = false;

  localStorage.setItem('safespace_screening', JSON.stringify(payload));

  console.log('⏭️  Step 5 dilewati. Nggak ada data kontak disimpan.');

  window.location.href = 'quotes.html';
});