// Game State
const gameState = {
  board: ["", "", "", "", "", "", "", "", ""],
  currentPlayer: "X",
  gameActive: true,
  gameMode: "ai", // "ai" or "player"
  player1Score: 0,
  player2Score: 0,
  drawScore: 0,
};

// DOM Elements
const cells = document.querySelectorAll(".cell");
const gameBoard = document.getElementById("gameBoard");
const resetBtn = document.getElementById("resetBtn");
const clearStatsBtn = document.getElementById("clearStatsBtn");
const gameStatus = document.getElementById("gameStatus");
const turnIndicator = document.getElementById("turnIndicator");
const player1ScoreDisplay = document.getElementById("player1Score");
const player2ScoreDisplay = document.getElementById("player2Score");
const drawScoreDisplay = document.getElementById("drawScore");
const modeSubtitle = document.getElementById("modeSubtitle");
const ruleMsg = document.getElementById("ruleMsg");
const player1Label = document.getElementById("player1Label");
const player2Label = document.getElementById("player2Label");
const aiModeBtn = document.getElementById("aiModeBtn");
const playerModeBtn = document.getElementById("playerModeBtn");

// Winning combinations
const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Initialize game
function init() {
  loadStats();
  cells.forEach((cell) => {
    cell.addEventListener("click", handleCellClick);
    cell.textContent = "";
    cell.classList.remove("x", "o", "winner", "disabled");
  });
  gameBoard.classList.remove("celebrate");
}

// Load statistics from localStorage
function loadStats() {
  const savedStats = localStorage.getItem("tictactoeStats");
  if (savedStats) {
    const stats = JSON.parse(savedStats);
    gameState.player1Score = stats.player1Score || 0;
    gameState.player2Score = stats.player2Score || 0;
    gameState.drawScore = stats.drawScore || 0;
  }
  updateStatsDisplay();
}

// Save statistics to localStorage
function saveStats() {
  const stats = {
    player1Score: gameState.player1Score,
    player2Score: gameState.player2Score,
    drawScore: gameState.drawScore,
  };
  localStorage.setItem("tictactoeStats", JSON.stringify(stats));
}

// Update statistics display
function updateStatsDisplay() {
  player1ScoreDisplay.textContent = gameState.player1Score;
  player2ScoreDisplay.textContent = gameState.player2Score;
  drawScoreDisplay.textContent = gameState.drawScore;
}

// Handle cell click
function handleCellClick(e) {
  const cell = e.target;
  const index = parseInt(cell.dataset.index);

  // Prevent multiple clicks on same cell or after game ends
  if (gameState.board[index] !== "" || !gameState.gameActive) {
    return;
  }

  // Current player move
  const currentPlayer = gameState.currentPlayer;
  gameState.board[index] = currentPlayer;
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer.toLowerCase(), "disabled");

  // Check if current player won
  if (checkWinner(currentPlayer)) {
    const winner = currentPlayer === "X" ? "Player 1" : "Player 2";
    endGame(`${winner} Won! 🎉`, currentPlayer);
    return;
  }

  // Check for draw
  if (isBoardFull()) {
    endGame("It's a Draw! 🤝", "draw");
    return;
  }

  // Switch player for 2-player mode, or call AI for AI mode
  if (gameState.gameMode === "ai") {
    gameState.currentPlayer = "O";
    updateGameStatus();
    setTimeout(makeAIMove, 800);
  } else {
    // 2-player mode - alternate turns
    gameState.currentPlayer = gameState.currentPlayer === "X" ? "O" : "X";
    updateGameStatus();
  }
}

// AI Move (Minimax algorithm)
function makeAIMove() {
  const bestMove = getBestMove();
  gameState.board[bestMove] = "O";
  const cell = document.querySelector(`[data-index="${bestMove}"]`);
  cell.textContent = "O";
  cell.classList.add("o", "disabled");

  // Check if AI won
  if (checkWinner("O")) {
    endGame("AI Won! 🤖", "O");
    return;
  }

  // Check for draw
  if (isBoardFull()) {
    endGame("It's a Draw! 🤝", "draw");
    return;
  }

  // Switch back to player
  gameState.currentPlayer = "X";
  updateGameStatus();
}

// Minimax algorithm for AI
function getBestMove() {
  const emptySpaces = gameState.board
    .map((val, idx) => (val === "" ? idx : null))
    .filter((val) => val !== null);

  // Priority: Win if possible
  for (let space of emptySpaces) {
    gameState.board[space] = "O";
    if (checkWinner("O")) {
      gameState.board[space] = "";
      return space;
    }
    gameState.board[space] = "";
  }

  // Block player from winning
  for (let space of emptySpaces) {
    gameState.board[space] = "X";
    if (checkWinner("X")) {
      gameState.board[space] = "";
      return space;
    }
    gameState.board[space] = "";
  }

  // Take center if available
  if (emptySpaces.includes(4)) {
    return 4;
  }

  // Take corners
  const corners = [0, 2, 6, 8].filter((idx) => emptySpaces.includes(idx));
  if (corners.length > 0) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  // Take any remaining space
  return emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
}

// Check for winner
function checkWinner(player) {
  return winningCombinations.some((combination) => {
    return combination.every((index) => gameState.board[index] === player);
  });
}

// Highlight winner cells
function highlightWinnerCells(player) {
  for (let combo of winningCombinations) {
    if (combo.every((index) => gameState.board[index] === player)) {
      combo.forEach((index) => {
        document
          .querySelector(`[data-index="${index}"]`)
          .classList.add("winner");
      });
      break;
    }
  }
}

// Check if board is full
function isBoardFull() {
  return gameState.board.every((cell) => cell !== "");
}

// End game
function endGame(message, winner) {
  gameState.gameActive = false;
  gameStatus.textContent = message;
  gameBoard.classList.add("celebrate");

  // Update scores
  if (winner === "X") {
    gameState.player1Score++;
  } else if (winner === "O") {
    gameState.player2Score++;
  } else if (winner === "draw") {
    gameState.drawScore++;
  }

  // Highlight winner cells
  if (winner === "X" || winner === "O") {
    highlightWinnerCells(winner);
  }

  // Disable all cells
  cells.forEach((cell) => cell.classList.add("disabled"));

  // Update display
  updateStatsDisplay();
  saveStats();
}

// Update game status
function updateGameStatus() {
  if (gameState.gameMode === "ai") {
    // AI mode display
    if (gameState.currentPlayer === "X") {
      gameStatus.textContent = "Your Turn";
      turnIndicator.innerHTML =
        '<span class="indicator-dot active"></span> You are playing';
    } else {
      gameStatus.textContent = "AI is thinking...";
      turnIndicator.innerHTML =
        '<span class="indicator-dot"></span> AI is playing';
    }
  } else {
    // 2-player mode display
    const playerName =
      gameState.currentPlayer === "X" ? "Player 1" : "Player 2";
    gameStatus.textContent = `${playerName}'s Turn`;
    turnIndicator.innerHTML = `<span class="indicator-dot active"></span> ${playerName} (${gameState.currentPlayer})`;
  }
}

// Reset game
function resetGame() {
  gameState.board = ["", "", "", "", "", "", "", "", ""];
  gameState.currentPlayer = "X";
  gameState.gameActive = true;

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("x", "o", "winner", "disabled");
  });

  gameBoard.classList.remove("celebrate");
  updateGameStatus();
}

// Clear all statistics
function clearStats() {
  if (
    confirm(
      "Are you sure you want to clear all statistics? This cannot be undone.",
    )
  ) {
    gameState.player1Score = 0;
    gameState.player2Score = 0;
    gameState.drawScore = 0;
    updateStatsDisplay();
    saveStats();
  }
}

// Switch game mode
function switchGameMode(mode) {
  gameState.gameMode = mode;

  // Update button states
  if (mode === "ai") {
    aiModeBtn.classList.add("active");
    playerModeBtn.classList.remove("active");
    modeSubtitle.textContent = "Play interactively against the AI";
    player1Label.textContent = "You (X)";
    player2Label.textContent = "AI (O)";
    ruleMsg.textContent = "Try to beat the AI! 🤖";
  } else {
    playerModeBtn.classList.add("active");
    aiModeBtn.classList.remove("active");
    modeSubtitle.textContent = "Play with a friend locally";
    player1Label.textContent = "Player 1 (X)";
    player2Label.textContent = "Player 2 (O)";
    ruleMsg.textContent = "Take turns to achieve 3 in a row! 👥";
  }

  // Reset the game
  resetGame();
}

// Event listeners
resetBtn.addEventListener("click", resetGame);
clearStatsBtn.addEventListener("click", clearStats);
aiModeBtn.addEventListener("click", () => switchGameMode("ai"));
playerModeBtn.addEventListener("click", () => switchGameMode("player"));

// Initialize on page load
window.addEventListener("load", () => {
  init();
  updateGameStatus();
});
