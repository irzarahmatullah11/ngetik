const textDisplay = document.getElementById('text-display');
const textInput = document.getElementById('text-input');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const timerDisplay = document.createElement('b');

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

// Menyiapkan UI Timer di atas statistik
document.getElementById('stats').prepend("Waktu: ");
document.getElementById('stats').insertBefore(timerDisplay, document.getElementById('stats').firstChild.nextSibling);
timerDisplay.innerText = timeLeft + "s | ";

// Fungsi untuk menyusun kalimat acak dari KBBI
function generateKBBIParagraph() {
    let task = [];
    // Mengambil 6 sampai 9 kata acak agar panjang kalimat bervariasi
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
    textInput.value = ''; // Kosongkan kotak ketik
}

function startTimer() {
    isPlaying = true;
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft + "s"; // Update teks waktu
        
        if (timeLeft <= 0) {
            finishGame();
        }
    }, 1000);
}

function finishGame() {
    clearInterval(timerInterval);
    isPlaying = false;

    // Sembunyikan input dan teks display agar fokus ke skor
    textInput.style.display = 'none';
    textDisplay.style.display = 'none';
    document.getElementById('reset-btn').style.display = 'none';

    // Ambil nilai dari statistik saat ini
    const finalWpm = wpmDisplay.innerText;
    const finalAccuracy = accuracyDisplay.innerText;

    // Tampilkan layar hasil
    const resultScreen = document.getElementById('result-screen');
    document.getElementById('final-wpm').innerText = finalWpm;
    document.getElementById('final-accuracy').innerText = finalAccuracy;
    resultScreen.style.display = 'block'; 
}

textInput.addEventListener('input', () => {
    // Mulai timer pada ketikan pertama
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

    // Otomatis ganti ke kalimat baru jika kalimat saat ini selesai dan BENAR
    if (isComplete && arrayValue.length === arrayQuote.length) {
        totalCharactersTyped += arrayValue.length + 1; // +1 untuk spasi antar sesi
        loadNewSession();
    }

    // Kalkulasi Statistik Real-time
    const timeElapsed = (new Date() - startTime) / 60000;
    const currentTyped = totalCharactersTyped + arrayValue.length;
    const wpm = Math.round((currentTyped / 5) / timeElapsed);
    
    if (wpm > 0 && wpm !== Infinity) wpmDisplay.innerText = wpm;
    
    const accuracy = Math.round(((currentTyped - errors) / currentTyped) * 100);
    accuracyDisplay.innerText = (accuracy > 0 ? accuracy : 100) + "%";
});

// Jalankan sesi pertama kali
loadNewSession();