// Multigame DebMa Bot - Game Logic

let currentGame = null;

const gameStates = {
  guess: { targetNumber: 0, attempts: 0, gameActive: false },
  rps: { playerScore: 0, computerScore: 0 },
  snake: {
    canvas: null, ctx: null, snake: [], food: {},
    direction: 'right', gameRunning: false,
    score: 0, highScore: 0, intervalId: null
  },
  puzzle: { tiles: [], emptyIndex: 8, moves: 0, solved: false }
};

// ================= MENU =================
function showMenu() {
  document.querySelectorAll('.game').forEach(game => game.classList.add('hidden'));
  document.getElementById('menu').classList.remove('hidden');
  currentGame = null;
}

function showGame(gameId) {
  document.getElementById('menu').classList.add('hidden');
  document.querySelectorAll('.game').forEach(game => game.classList.add('hidden'));
  document.getElementById(gameId).classList.remove('hidden');
  currentGame = gameId;
  initializeGame(gameId);
}

function initializeGame(gameId) {
  switch (gameId) {
    case 'guess': initGuessGame(); break;
    case 'rps': initRPSGame(); break;
    case 'snake': initSnakeGame(); break;
    case 'puzzle': initPuzzleGame(); break;
  }
}

// ================= GUESS GAME =================
function initGuessGame() { resetGuessGame(); }
function resetGuessGame() {
  gameStates.guess.targetNumber = Math.floor(Math.random() * 100) + 1;
  gameStates.guess.attempts = 0;
  gameStates.guess.gameActive = true;
  document.getElementById('guessInput').value = '';
  document.getElementById('attempts').textContent = '0';
  document.getElementById('guessResult').textContent = '';
  document.getElementById('playAgainGuess').classList.add('hidden');
}
function makeGuess() {
  if (!gameStates.guess.gameActive) return;
  const guess = parseInt(document.getElementById('guessInput').value, 10);
  if (isNaN(guess) || guess < 1 || guess > 100) {
    alert('Enter a number between 1-100.');
    return;
  }
  gameStates.guess.attempts++;
  document.getElementById('attempts').textContent = gameStates.guess.attempts;
  const target = gameStates.guess.targetNumber;
  if (guess === target) {
    document.getElementById('guessResult').textContent = `🎉 Correct! DebMa's number was ${target}!`;
    document.getElementById('playAgainGuess').classList.remove('hidden');
    gameStates.guess.gameActive = false;
  } else if (guess < target) {
    document.getElementById('guessResult').textContent = 'Too low!';
  } else {
    document.getElementById('guessResult').textContent = 'Too high!';
  }
}

// ================= RPS =================
function initRPSGame() {
  gameStates.rps.playerScore = 0;
  gameStates.rps.computerScore = 0;
  updateRPSScore();
  document.getElementById('rpsResult').textContent = 'Make your move!';
}
function playerMove(move) {
  const moves = ['rock', 'paper', 'scissors'];
  const comp = moves[Math.floor(Math.random() * 3)];
  const result = determineRPSResult(move, comp);
  document.getElementById('rpsResult').innerHTML = `You chose ${move}, computer chose ${comp}. ${result}`;
  updateRPSScore();
}
function determineRPSResult(p, c) {
  if (p === c) return "It's a tie!";
  if ((p === 'rock' && c === 'scissors') || (p === 'paper' && c === 'rock') || (p === 'scissors' && c === 'paper')) {
    gameStates.rps.playerScore++; return "🎉 You win!";
  } else {
    gameStates.rps.computerScore++; return "Computer wins!";
  }
}
function updateRPSScore() {
  document.getElementById('playerScore').textContent = gameStates.rps.playerScore;
  document.getElementById('computerScore').textContent = gameStates.rps.computerScore;
}

// ================= SNAKE =================
const snakeSize = 20;
function initSnakeGame() {
  const canvas = document.getElementById('snakeCanvas');
  const ctx = canvas.getContext('2d');
  gameStates.snake.canvas = canvas; gameStates.snake.ctx = ctx;
  gameStates.snake.snake = [{ x: 160, y: 200 }];
  gameStates.snake.direction = 'right';
  gameStates.snake.score = 0;
  placeFood();
  if (gameStates.snake.intervalId) clearInterval(gameStates.snake.intervalId);
  gameStates.snake.intervalId = setInterval(gameLoop, 120);
  document.addEventListener('keydown', snakeKeyDown);
}
function snakeKeyDown(e) {
  if (e.key === 'ArrowUp' && gameStates.snake.direction !== 'down') gameStates.snake.direction = 'up';
  if (e.key