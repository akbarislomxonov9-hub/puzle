const levels = {
    1: { pieces: 10, cols: 5, rows: 2 },
    2: { pieces: 20, cols: 5, rows: 4 },
    3: { pieces: 30, cols: 6, rows: 5 },
    4: { pieces: 40, cols: 8, rows: 5 },
    5: { pieces: 50, cols: 10, rows: 5 }
};

let currentLevel = 1;
let coins = 0;
let timeLeft = 500; 
let timerInterval;
let piecesArray = [];
let selectedPiece = null;
let gameActive = true; 

const board = document.getElementById('puzzle-board');
const timerVal = document.getElementById('timer-val');
const timerWarning = document.getElementById('timer-warning');
const coinsVal = document.getElementById('coins-val');
const levelVal = document.getElementById('level-val');
const nextLevelScreen = document.getElementById('next-level-screen');
const winScreen = document.getElementById('win-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const pauseScreen = document.getElementById('pause-screen');
const claimPrizeBtn = document.getElementById('claim-prize-btn');
const nextLevelBtn = document.getElementById('next-level-btn');
const pauseBtn = document.getElementById('pause-btn');
const resumeBtn = document.getElementById('resume-btn');

function initGame() {
    clearInterval(timerInterval);
    timerVal.textContent = timeLeft;
    
    gameActive = true;
    
    timerInterval = setInterval(() => {
        if (gameActive) {
            timeLeft--;
            timerVal.textContent = timeLeft;

            if (timeLeft <= 100) {
                timerVal.classList.add('timer-urgent');
                if(timerWarning) timerWarning.classList.remove('hidden');
            } else {
                timerVal.classList.remove('timer-urgent');
                if(timerWarning) timerWarning.classList.add('hidden');
            }

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                showGameOver();
            }
        }
    }, 1000);

    loadLevel(currentLevel);
}

function loadLevel(level) {
    levelVal.textContent = level;
    board.innerHTML = '';

    document.body.className = ''; 
    if (level >= 3) {
        document.body.classList.add(`level-${level}`);
    }

    const config = levels[level];
    board.style.gridTemplateColumns = `repeat(${config.cols}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${config.rows}, 1fr)`;

    piecesArray = [];
    const w = 400 / config.cols;
    const h = 400 / config.rows;
    let totalPieces = config.cols * config.rows;

    for (let i = 0; i < totalPieces; i++) {
        let r = Math.floor(i / config.cols);
        let c = i % config.cols;

        let piece = document.createElement('div');
        piece.classList.add('puzzle-piece');
        piece.style.backgroundPosition = `-${c * w}px -${r * h}px`;
        piece.dataset.correctIndex = i;

        piecesArray.push(piece);
    }

    let shuffled = [...piecesArray].sort(() => Math.random() - 0.5);

    shuffled.forEach((piece) => {
        board.appendChild(piece);
        piece.addEventListener('click', () => onPieceClick(piece));
    });
}

function onPieceClick(piece) {
    if (!gameActive) return; // Pauza vaqtida bosish ishlamaydi

    if (!selectedPiece) {
        selectedPiece = piece;
        piece.style.outline = "3px solid #fff";
    } else {
        if (selectedPiece !== piece) {
            let temp = document.createElement('div');
            board.replaceChild(temp, selectedPiece);
            board.replaceChild(selectedPiece, piece);
            board.replaceChild(piece, temp);
            
            selectedPiece.style.outline = "none";
            selectedPiece = null;

            checkWinCondition();
        } else {
            selectedPiece.style.outline = "none";
            selectedPiece = null;
        }
    }
}

function checkWinCondition() {
    let currentNodes = Array.from(board.children);
    let isCorrect = true;

    currentNodes.forEach((piece, index) => {
        if (parseInt(piece.dataset.correctIndex) !== index) {
            isCorrect = false;
        }
    });

    if (isCorrect) {
        piecesArray.forEach(p => board.appendChild(p));
        piecesArray.forEach(p => p.style.outline = "none");

        coins++;
        coinsVal.textContent = coins;
        gameActive = false; 

        if (currentLevel < 5) {
            nextLevelScreen.classList.remove('hidden');
        } else {
            clearInterval(timerInterval);
            showWinScreen();
        }
    }
}

// PAUZA MANTIQI
pauseBtn.addEventListener('click', () => {
    if (gameActive) {
        gameActive = false; // Taymerni to'xtatadi
        pauseScreen.classList.remove('hidden'); // Ekran chiqaradi
    }
});

resumeBtn.addEventListener('click', () => {
    gameActive = true; // O'yinni davom ettiradi
    pauseScreen.classList.add('hidden');
});

nextLevelBtn.addEventListener('click', () => {
    nextLevelScreen.classList.add('hidden');
    currentLevel++;
    gameActive = true;
    loadLevel(currentLevel); 
});

function showWinScreen() {
    winScreen.classList.remove('hidden');
    if (coins >= 5) {
        claimPrizeBtn.classList.remove('hidden');
    }
}

function showGameOver() {
    gameActive = false;
    gameOverScreen.classList.remove('hidden');
}

claimPrizeBtn.addEventListener('click', () => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const playTone = (freq, start, duration) => {
        let osc = ctx.createOscillator();
        let gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.3, start);
        gain.gain.exponentialRampToValueAtTime(0.01, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
    };

    let now = ctx.currentTime;
    playTone(250, now, 0.1);
    playTone(250, now + 0.15, 0.1);
    playTone(250, now + 0.3, 0.1);
    playTone(400, now + 0.45, 0.5); 

    alert("🎉 BA-BA-BA-BAM!!! Tilla tangalar va sovrin muvaffaqiyatli olindi!");
});

document.getElementById('restart-btn').addEventListener('click', restartWholeGame);
document.getElementById('fail-restart-btn').addEventListener('click', restartWholeGame);

function restartWholeGame() {
    currentLevel = 1;
    coins = 0;
    timeLeft = 500; 
    coinsVal.textContent = coins;
    winScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    nextLevelScreen.classList.add('hidden');
    claimPrizeBtn.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    initGame();
}

initGame();