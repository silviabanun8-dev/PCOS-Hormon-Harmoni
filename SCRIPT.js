// Inisialisasi
document.addEventListener('DOMContentLoaded', function() {
    console.log('Aplikasi PCOS To Wellness dimuat!');
    if (!localStorage.getItem('disclaimerSeen')) {
        document.getElementById('disclaimer-popup').style.display = 'flex';
    }
    
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggle(savedTheme);
    
    startQuiz();
});

// Fungsi disclaimer - Fiks: Hilang saat klik
function closeDisclaimer() {
    const popup = document.getElementById('disclaimer-popup');
    if (popup) {
        popup.style.display = 'none';
        localStorage.setItem('disclaimerSeen', 'true');
    }
}

// Fungsi tema
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggle(newTheme);
}

function updateThemeToggle(theme) {
    const button = document.getElementById('theme-toggle');
    if (button) button.textContent = theme === 'dark' ? '☀️ Tema Terang' : '🌙 Tema Gelap';
}

// Fungsi clear data
function clearAllData() {
    if (confirm('Hapus semua data lokal?')) {
        localStorage.clear();
        location.reload();
    }
}

// Data quiz - 10 Soal
const quizData = [
    { question: "Apa penyebab utama PCOS?", options: ["Gangguan hormonal ovarium", "Infeksi virus", "Kurang tidur saja", "Stres kerja"], correct: 0, feedback: "Benar! PCOS disebabkan ketidakseimbangan hormon." },
    { question: "Diet apa yang direkomendasikan untuk PCOS?", options: ["Tinggi karbo sederhana", "Rendah indeks glikemik (GI)", "Hanya buah", "Fast food"], correct: 1, feedback: "Benar! Rendah GI membantu kontrol insulin." },
    { question: "Apakah olahraga membantu PCOS?", options: ["Tidak perlu", "Ya, 150 menit/minggu", "Hanya gym berat", "Malah buruk"], correct: 1, feedback: "Benar! Olahraga kurangi gejala seperti obesitas." },
    { question: "Makanan lokal apa yang baik untuk PCOS?", options: ["Gorengan", "Tempe & tahu", "Mie instan", "Es krim"], correct: 1, feedback: "Benar! Tempe kaya protein nabati." },
    { question: "Gejala PCOS termasuk?", options: ["Haid teratur", "Jerawat & rambut berlebih", "Tidak ada", "Sakit gigi"], correct: 1, feedback: "Benar! Gejala: haid tidak teratur, jerawat." },
    { question: "Apa yang harus dihindari?", options: ["Sayur hijau", "Gula tinggi", "Protein", "Air"], correct: 1, feedback: "Benar! Gula tinggi tingkatkan insulin." },
    { question: "Olahraga apa yang cocok?", options: ["Lari maraton", "Yoga ringan", "Angkat beban berat", "Tidak olahraga"], correct: 1, feedback: "Benar! Yoga bantu relaksasi." },
    { question: "Kalori harian wanita PCOS?", options: ["1000 kcal", "1500-2000 kcal", "3000 kcal", "5000 kcal"], correct: 1, feedback: "Benar! Sesuai BMI dan aktivitas." },
    { question: "Makanan anti-inflamasi?", options: ["Ikan berlemak", "Junk food", "Minuman manis", "Gorengan"], correct: 0, feedback: "Benar! Ikan omega-3 anti-inflamasi." },
    { question: "Konsultasi siapa untuk PCOS?", options: ["Dokter umum", "Dokter spesialis endokrin", "Apoteker", "Tidak perlu"], correct: 1, feedback: "Benar! Dokter endokrin untuk diagnosis." }
];

let currentQuizIndex = 0;
let quizScore = 0;
let userAnswers = [];

function startQuiz() {
    currentQuizIndex = 0;
    quizScore = 0;
    userAnswers = [];
    document.getElementById('quiz-section').style.display = 'block';
    document.getElementById('result-section').style.display = 'none';
    loadQuestion();
}

function loadQuestion() {
    const q = quizData[currentQuizIndex];
    const container = document.getElementById('question-container');
    container.innerHTML = `
        <h3>Pertanyaan ${currentQuizIndex + 1}/10: ${q.question}</h3>
        ${q.options.map((opt, i) => `<label><input type="radio" name="quiz-opt" value="${i}" onchange="selectOption(${i})"> ${opt}</label>`).join('<br>')}
    `;
    document.getElementById('next-btn').disabled = true;
    document.getElementById('submit-btn').style.display = currentQuizIndex === 9 ? 'inline' : 'none';
    updateProgress();
}

function selectOption(selected) {
    document.getElementById('next-btn').disabled = false;
    userAnswers[currentQuizIndex] = selected;
}

function nextQuestion() {
    const selected = userAnswers[currentQuizIndex];
    if (selected == quizData[currentQuizIndex].correct) {
        quizScore++;
        playSound('correct');
        showConfetti();
    } else {
        playSound('wrong');
    }
    currentQuizIndex++;
    if (currentQuizIndex < quizData.length) {
        loadQuestion();
    }
}

function submitQuiz() {
    nextQuestion();
    const percentage = (quizScore / quizData.length) * 100;
    document.getElementById('result-section').style.display = 'block';
    document.getElementById('quiz-section').style.display = 'none';
    document.getElementById('result-score').textContent = `Skor: ${quizScore}/10 (${percentage.toFixed(0)}%)`;
    document.getElementById('result-title').textContent = percentage >= 80 ? 'Selamat! Anda Paham PCOS' : 'Bagus! Pelajari lagi.';
    document.getElementById('result-feedback').innerHTML = `<p>${quizData[currentQuizIndex - 1].feedback}</p>`;
}

function updateProgress() {
    const progress = ((currentQuizIndex) / quizData.length) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
}

function playSound(type) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.setValueAtTime(type === 'correct' ? 800 : 400, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (e) {
        console.log('Sound not supported');
    }
}

function showConfetti() {
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'absolute';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.background = ['red', 'blue', 'green', 'yellow'][Math.floor(Math.random() * 4)];
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.top = '-10px';
        confetti.style.animation = 'fall 3s linear infinite';
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 3000);
    }
}

function shareResult() {
    const score = document.getElementById('result-score').textContent;
    const url = `https://wa.me/?text=Saya dapat skor ${score} di Quiz PCOS To Wellness! Coba juga: [link aplikasi]`;
    window.open(url, '_blank');
}

// Video data
const videoCategories = {
    Motivasi: { id: 'eHJ2hR9t5NA', title: 'Motivasi Wanita Kuat', desc: 'Inspirasi untuk wanita kuat menghadapi tantangan kesehatan.' },
    Olahraga: { id: