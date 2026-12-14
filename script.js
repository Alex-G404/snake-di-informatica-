//COSTANTI E VARIABILI GLOBALI
// Seleziona il canvas e il pulsante dall'HTML
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d"); //Ottiene il contesto 2D per disegnare sul canvas
const playButton = document.getElementById("playButton");

// //MODIFICA: riferimenti all'input del nome e al corpo della tabella punteggi
const playerNameInput = document.getElementById("playerName");
const scoreTableBody = document.getElementById("scoreTableBody");

// Dimensione del canvas
const canvasSize = 400;
canvas.width = canvasSize;
canvas.height = canvasSize;

// Costanti grafiche del gioco
const gridSize = 10; //dimensione del "pixel"
const gridWidth = canvas.width / gridSize; //numero di pixel in orizzontale
const gridHeight = canvas.height / gridSize; //numero di pixel in orizzontale

//Inizializzo serpente: array di oggetti (ogni oggetto contiente due coppie chiave:valore)
let snake = [
  { x: 2, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 0 },
]; //tre segmenti iniziali del serpente posizionati orizzontalmente

//Variabili di gioco
let gameSpeed = 150; // velocità di aggiornamento in millisecondi: NON MINORE DI 20 velocissima!!
let direction = "right"; //direzione corrente
let newDirection = direction;
let food = createFood(); //cibo
let score = 0; //punteggio
let gameLoop = null; //variabile per il ciclo di gioco

// //MODIFICA: nome giocatore corrente e array dei top 5 punteggi
let currentPlayer = "";
let highScores = [];

//FUNZIONI

// Posizione cibo casuale
function createFood() {
  return {
    x: Math.floor(Math.random() * gridWidth),
    y: Math.floor(Math.random() * gridHeight),
  };
}

// //MODIFICA: salva il punteggio e mantiene al massimo i 5 punteggi migliori
function saveScore(name, finalScore) {
  // Aggiunge il nuovo risultato all'array
  highScores.push({ name: name, score: finalScore });

  // Ordina dal punteggio più alto al più basso
  highScores.sort(function (a, b) {
    return b.score - a.score;
  });

  // Mantiene solo i primi 5 punteggi
  highScores = highScores.slice(0, 5);

  // Aggiorna la tabella nell'HTML
  renderScoreTable();
}

// //MODIFICA: disegna le righe della tabella punteggi
function renderScoreTable() {
  scoreTableBody.innerHTML = ""; // svuota la tabella prima di ridisegnarla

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

// Update del gioco
function update() {
  //Calcola la nuova posizione della testa del serpente in base alla direzione corrente
  const head = { x: snake[0].x, y: snake[0].y }; //posizione attuale testa
  // Aggiorna la direzione
  direction = newDirection; //viene assegnato il valore scelto dall'utente
  // Nuova Posizione della testa in base alla direzione
  if (direction === "up") head.y--;
  else if (direction === "down") head.y++;
  else if (direction === "left") head.x--;
  else if (direction === "right") head.x++;

  // Collisione con i bordi
  if (head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight) {
    clearInterval(gameLoop);
    // //MODIFICA: registra il punteggio del giocatore prima di mostrare Game Over e resettare
    saveScore(currentPlayer, score);
    drawGameOver();
    resetGame();
    return;
  }

  // Collisione con il corpo
  for (let i = 1; i < snake.length; i++) {
    if (snake[i].x === head.x && snake[i].y === head.y) {
      clearInterval(gameLoop);
      // //MODIFICA: registra il punteggio del giocatore prima di mostrare Game Over e resettare
      saveScore(currentPlayer, score);
      drawGameOver();
      resetGame();
      return;
    }
  }

  // Aggiunge la Nuova posizione della testa al serpente nell'array
  snake.unshift(head); //unshift aggiunge un elemento, la nuova testa, all'inizio dell'array

  // Controlla se il cibo è stato mangiato
  if (head.x === food.x && head.y === food.y) {
    food = createFood();
    score++;
  } else {
    snake.pop(); // Rimuove la coda
  }

  // Disegna il gioco
  // Disegna lo sfondo
  ctx.fillStyle = "#00295B";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Disegna il cibo
  ctx.fillStyle = "#f00";
  ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
  // Disegna il serpente
  ctx.fillStyle = "#0f0";
  snake.forEach(segment => {
    ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
  });
  // Disegna il punteggio
  ctx.fillStyle = "#fff";
  ctx.font = "20px monospace";
  ctx.textBaseline = "alphabetic"; //allineamento di default
  ctx.textAlign = "start";
  // //MODIFICA: mostra anche il nome del giocatore accanto al punteggio
  ctx.fillText(currentPlayer + " - Score: " + score, 10, 30);
}

// Gestione input da tastiera
//cambio direzione a meno che non sia la direzione opposta (che auto ucciderebbe il serpente)
function handleInput(event) {
  if (event.key === "ArrowUp" && direction !== "down") newDirection = "up";
  else if (event.key === "ArrowDown" && direction !== "up") newDirection = "down";
  else if (event.key === "ArrowLeft" && direction !== "right") newDirection = "left";
  else if (event.key === "ArrowRight" && direction !== "left") newDirection = "right";
}

// Avvia il gioco
function startGame() {
  // //MODIFICA: controlla che il giocatore abbia inserito un nome prima di iniziare
  const enteredName = playerNameInput.value.trim();
  if (enteredName === "") {
    alert("Inserisci il tuo nome prima di giocare!");
    playerNameInput.focus();
    return;
  }
  currentPlayer = enteredName;
  playerNameInput.disabled = true; // blocca il cambio nome durante la partita

  if (!gameLoop) { //se il gioco non è ancora avviato o è stato resettato dopo un game over
    gameLoop = setInterval(update, gameSpeed);
    //setInterval è una funzione che esegue update ogni gameSpeed millisecondi e salva un identificativo del loop in gameLoop
    playButton.style.opacity = "0"; // Nasconde il pulsante (che resta invisibile ma cliccabile)
    playButton.style.pointerEvents = "none"; // Disabilita gli eventi del pulsante (non cliccabile)
  }
}

// "Game Over"
function drawGameOver() {
  ctx.fillStyle = "#fff";
  ctx.font = "25px monospace";
  ctx.textBaseline = "middle"; //allineamento verticale al centro
  ctx.textAlign = "center"; //allineamento orizzontale al centro
  ctx.fillText("Game Over", canvasSize / 2, canvasSize / 2);
  playButton.textContent = "RESTART";
  playButton.style.opacity = "1"; //Visualizza il pulsante RESTART
  playButton.style.pointerEvents = "auto"; //Rende il pulsante cliccabile
  // //MODIFICA: riabilita il campo nome così può giocare anche un altro player
  playerNameInput.disabled = false;
}

// Reset del gioco
function resetGame() {
  clearInterval(gameLoop); //ferma il ciclo di gioco
  snake = [
    { x: 2, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 0 },
  ];
  direction = "right";
  newDirection = "right";
  food = createFood();
  score = 0;
  gameLoop = null; // serve per restart
}

//LISTERNERS

//aggiungo il listener sulla tastiera, che esegue handleInput
document.addEventListener("keydown", handleInput);

// Collega il pulsante all'evento di avvio
playButton.addEventListener("click", startGame);