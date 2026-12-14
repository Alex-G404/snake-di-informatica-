const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const playButton = document.getElementById("playButton");

//MODIFICA: riferimenti all'input del nome e al corpo della tabella punteggi
const playerNameInput = document.getElementById("playerName");
const scoreTableBody = document.getElementById("scoreTableBody");

const canvasSize = 400;
canvas.width = canvasSize;
canvas.height = canvasSize;

const gridSize = 10;
const gridWidth = canvas.width / gridSize;
const gridHeight = canvas.height / gridSize;

let snake = [
  { x: 2, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 0 },
];

let gameSpeed = 150;
let direction = "right";
let newDirection = direction;
let food = createFood();
let score = 0;
let gameLoop = null;

//MODIFICA: nome giocatore corrente e array dei top 5 punteggi
let currentPlayer = "";
let highScores = [];

function createFood() {
  return {
    x: Math.floor(Math.random() * gridWidth),
    y: Math.floor(Math.random() * gridHeight),
  };
}

//MODIFICA: salva il punteggio e mantiene al massimo i 5 punteggi migliori
function saveScore(name, finalScore) {
  highScores.push({ name: name, score: finalScore });

  highScores.sort(function (a, b) {
    return b.score - a.score;
  });

  highScores = highScores.slice(0, 5);

  renderScoreTable();
}

//MODIFICA: disegna le righe della tabella punteggi
function renderScoreTable() {
  scoreTableBody.innerHTML = "";

  for (let i = 0; i < highScores.length; i++) {
    const row = document.createElement("tr");

    const posCell = document.createElement("td");
    posCell.textContent = i + 1;

    const nameCell = document.createElement("td");
    nameCell.textContent = highScores[i].name;

    const scoreCell = document.createElement("td");
    scoreCell.textContent = highScores[i].score;

    row.appendChild(posCell);
    row.appendChild(nameCell);
    row.appendChild(scoreCell);
    scoreTableBody.appendChild(row);
  }
}

function update() {
  const head = { x: snake[0].x, y: snake[0].y };
  direction = newDirection;
  if (direction === "up") head.y--;
  else if (direction === "down") head.y++;
  else if (direction === "left") head.x--;
  else if (direction === "right") head.x++;

  if (head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight) {
    clearInterval(gameLoop);
    //MODIFICA: registra il punteggio del giocatore prima di mostrare Game Over e resettare
    saveScore(currentPlayer, score);
    drawGameOver();
    resetGame();
    return;
  }

  for (let i = 1; i < snake.length; i++) {
    if (snake[i].x === head.x && snake[i].y === head.y) {
      clearInterval(gameLoop);
      //MODIFICA: registra il punteggio del giocatore prima di mostrare Game Over e resettare
      saveScore(currentPlayer, score);
      drawGameOver();
      resetGame();
      return;
    }
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    food = createFood();
    score++;
  } else {
    snake.pop();
  }

  ctx.fillStyle = "#00295B";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f00";
  ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
  ctx.fillStyle = "#0f0";
  snake.forEach(segment => {
    ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
  });
  ctx.fillStyle = "#fff";
  ctx.font = "20px monospace";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "start";
  //MODIFICA: mostra anche il nome del giocatore accanto al punteggio
  ctx.fillText(currentPlayer + " - Score: " + score, 10, 30);
}

function handleInput(event) {
  if (event.key === "ArrowUp" && direction !== "down") newDirection = "up";
  else if (event.key === "ArrowDown" && direction !== "up") newDirection = "down";
  else if (event.key === "ArrowLeft" && direction !== "right") newDirection = "left";
  else if (event.key === "ArrowRight" && direction !== "left") newDirection = "right";
}

function startGame() {
  //MODIFICA: controlla che il giocatore abbia inserito un nome prima di iniziare
  const enteredName = playerNameInput.value.trim();
  if (enteredName === "") {
    alert("Inserisci il tuo nome prima di giocare!");
    playerNameInput.focus();
    return;
  }
  currentPlayer = enteredName;
  playerNameInput.disabled = true;

  if (!gameLoop) {
    gameLoop = setInterval(update, gameSpeed);
    playButton.style.opacity = "0";
    playButton.style.pointerEvents = "none";
  }
}

function drawGameOver() {
  ctx.fillStyle = "#fff";
  ctx.font = "25px monospace";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText("Game Over", canvasSize / 2, canvasSize / 2);
  playButton.textContent = "RESTART";
  playButton.style.opacity = "1";
  playButton.style.pointerEvents = "auto";
  //MODIFICA: riabilita il campo nome così può giocare anche un altro player
  playerNameInput.disabled = false;
}

function resetGame() {
  clearInterval(gameLoop);
  snake = [
    { x: 2, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 0 },
  ];
  direction = "right";
  newDirection = "right";
  food = createFood();
  score = 0;
  gameLoop = null;
}

document.addEventListener("keydown", handleInput);

playButton.addEventListener("click", startGame);