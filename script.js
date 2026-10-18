// --- 1. MODE TERANG & GELAP ---
const themeToggleBtn = document.getElementById('theme-toggle');
const body = document.body;

// Cek preferensi tema sebelumnya di LocalStorage
if (localStorage.getItem('theme') === 'dark') {
    body.classList.add('dark-mode');
    themeToggleBtn.innerText = '☀️ Light Mode';
}

themeToggleBtn.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    if (body.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
        themeToggleBtn.innerText = '☀️ Light Mode';
    } else {
        localStorage.setItem('theme', 'light');
        themeToggleBtn.innerText = '🌙 Dark Mode';
    }
});

// --- 2. TANGGAL & JAM REAL-TIME ---
function updateDateTime() {
    const now = new Date();
    
    // Format Tanggal (Contoh: Senin, 18 Oktober 2026)
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').innerText = now.toLocaleDateString('id-ID', options);
    
    // Format Jam (HH:MM:SS)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('current-time').innerText = `${hours}:${minutes}:${seconds}`;
}
setInterval(updateDateTime, 1000);
updateDateTime(); // Panggil fungsi di awal agar jam langsung muncul tanpa delay

// --- 3. API JADWAL SALAT TERKINI ---
async function fetchPrayerTimes() {
    const prayerCardsContainer = document.getElementById('prayer-cards');
    try {
        // Mengambil data salat untuk Serang, Banten dari Aladhan API
        const response = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Serang&country=Indonesia&method=11');
        const data = await response.json();
        
        if (data && data.data && data.data.timings) {
            const timings = data.data.timings;
            // Filter hanya salat wajib
            const prayers = [
                { name: 'Subuh', time: timings.Fajr },
                { name: 'Dzuhur', time: timings.Dhuhr },
                { name: 'Ashar', time: timings.Asr },
                { name: 'Maghrib', time: timings.Maghrib },
                { name: 'Isya', time: timings.Isha }
            ];

            prayerCardsContainer.innerHTML = '';
            prayers.forEach(p => {
                prayerCardsContainer.innerHTML += `
                    <div class="p-card glass-panel">
                        <span>${p.name}</span>
                        <strong>${p.time}</strong>
                    </div>
                `;
            });
        }
    } catch (error) {
        prayerCardsContainer.innerHTML = '<div class="p-card glass-panel">Gagal memuat jadwal</div>';
        console.error("Error fetching prayer times:", error);
    }
}
fetchPrayerTimes();

// --- 4. LOGIKA APLIKASI MENGETIK ---
const textDisplay = document.getElementById('text-display');
const textInput = document.getElementById('text-input');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const timerDisplay = document.getElementById('timer');

// Database kata baku sesuai KBBI (Umum)
const dictionary = [
    "pustaka", "negara", "rakyat", "ekonomi", "budaya", "sejarah", "manusia",
    "lingkungan", "masyarakat", "pendidikan", "teknologi", "informasi", 
    "pembangunan", "keadilan", "keamanan", "kesehatan", "industri", "pertanian",
    "wilayah", "sumber", "daya", "ilmu", "pengetahuan", "aktivitas", "kreatif",
    "mandiri", "nasional", "internasional", "prestasi", "generasi", "bangsa",
    "indonesia", "perubahan", "tujuan", "metode", "proses", "sistem", "kualitas"
];

let startTime;
let timerInterval;
let timeLeft = 60;
let isPlaying = false;
let totalCharactersTyped = 0;

function generateKBBIParagraph() {
    let task = [];
    const length = Math.floor(Math.random() * 4) + 6; 
    for (let i = 0; i < length; i++) {
        const word = dictionary[Math.floor(Math.random() * dictionary.length)];
        task.push(word);
    }
    return task.join(" ").toLowerCase();
}

function loadNewSession() {
    const targetText = generateKBBIParagraph();
    textDisplay.innerHTML = '';
    targetText.split('').forEach(char => {
        const span = document.createElement('span');
        span.innerText = char;
        textDisplay.appendChild(span);
    });
    textInput.value = ''; 
}

function startTimer() {
    isPlaying = true;
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft + "s";
        
        if (timeLeft <= 0) {
            finishGame();
        }
    }, 1000);
}

function finishGame() {
    clearInterval(timerInterval);
    isPlaying = false;

    // Sembunyikan elemen input dan statistik
    textInput.style.display = 'none';
    textDisplay.style.display = 'none';
    document.getElementById('stats').style.display = 'none';
    document.getElementById('reset-btn').style.display = 'none';

    // Kalkulasi final
    const finalWpm = wpmDisplay.innerText;
    const finalAccuracy = accuracyDisplay.innerText;

    // Tampilkan panel hasil
    const resultScreen = document.getElementById('result-screen');
    document.getElementById('final-wpm').innerText = finalWpm;
    document.getElementById('final-accuracy').innerText = finalAccuracy;
    resultScreen.style.display = 'block'; 
}

textInput.addEventListener('input', () => {
    if (!isPlaying && timeLeft > 0) {
        startTimer();
        startTime = new Date();
    }

    textInput.value = textInput.value.toLowerCase();
    const arrayQuote = textDisplay.querySelectorAll('span');
    const arrayValue = textInput.value.split('');
    let errors = 0;
    let isComplete = true;

    arrayQuote.forEach((charSpan, index) => {
        const character = arrayValue[index];
        if (character == null) {
            charSpan.classList.remove('correct', 'incorrect');
            isComplete = false;
        } else if (character === charSpan.innerText) {
            charSpan.classList.add('correct');
            charSpan.classList.remove('incorrect');
        } else {
            charSpan.classList.add('incorrect');
            charSpan.classList.remove('correct');
            errors++;
            isComplete = false; 
        }
    });

    if (isComplete && arrayValue.length === arrayQuote.length) {
        totalCharactersTyped += arrayValue.length + 1; 
        loadNewSession();
    }

    const timeElapsed = (new Date() - startTime) / 60000;
    const currentTyped = totalCharactersTyped + arrayValue.length;
    const wpm = Math.round((currentTyped / 5) / timeElapsed);
    
    if (wpm > 0 && wpm !== Infinity) wpmDisplay.innerText = wpm;
    
    const accuracy = Math.round(((currentTyped - errors) / currentTyped) * 100);
    accuracyDisplay.innerText = (accuracy > 0 ? accuracy : 100) + "%";
});

// Inisialisasi Pertama Kali
loadNewSession();
timerDisplay.innerText = timeLeft + "s";