const GRID_SIZE = 30;
const board = document.getElementById('gameBoard');
let snake, direction, nextDirection, food, score, speed, gameInterval, isRunning;

// ------------------------------
// Utility Functions
// ------------------------------

// 隨機生成食物位置
function randomFood() {
  return {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  };
}

// 在不被蛇佔據的格子上產生食物；若已填滿回傳 null
function placeFood() {
  const total = GRID_SIZE * GRID_SIZE;
  if (snake && snake.length >= total) return null;
  let attempts = 0;
  const maxAttempts = 1000;
  let p;
  do {
    p = randomFood();
    attempts++;
    if (attempts > maxAttempts) {
      // fallback: 線性掃描一個空位
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          if (!isCollision({ x, y })) return { x, y };
        }
      }
      return null;
    }
  } while (isCollision(p));
  return p;
}

// 處理邊緣傳送
function wrapPosition({ x, y }) {
  if (x < 0) x = GRID_SIZE - 1;
  if (x >= GRID_SIZE) x = 0;
  if (y < 0) y = GRID_SIZE - 1;
  if (y >= GRID_SIZE) y = 0;
  return { x, y };
}

// 檢查是否碰到自己
// 檢查是否碰到自己；若 willGrow === false，允許移入尾巴位置（因為尾巴會被移除）
function isSelfCollision(pt, willGrow = false) {
  for (let i = 0; i < snake.length; i++) {
    // 若不會長大，允許移入尾巴（最後一個元素）
    if (!willGrow && i === snake.length - 1) continue;
    const seg = snake[i];
    if (seg.x === pt.x && seg.y === pt.y) return true;
  }
  return false;
}

// 計算新蛇頭位置
function moveSnake() {
  direction = { ...nextDirection };
  const head = snake[0];
  return wrapPosition({ x: head.x + direction.x, y: head.y + direction.y });
}

// ------------------------------
// Game Mechanics
// ------------------------------

// 初始化棋盤
function initBoard() {
  board.innerHTML = '';
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.x = x;
      cell.dataset.y = y;
      board.appendChild(cell);
    }
  }
}

// 處理吃食物邏輯，回傳是否吃到
function handleFood(head) {
  if (head.x === food.x && head.y === food.y) {
    score++;
    document.getElementById('score').textContent = `Score: ${score}`;
    food = placeFood();
    speed = Math.max(10, speed - 2);
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, speed);
    return true;
  }
  return false;
}

// ------------------------------
// Update & Draw
// ------------------------------

// update
function update() {
  const newHead = moveSnake();
  const willGrow = (food && newHead.x === food.x && newHead.y === food.y);
  if (isSelfCollision(newHead, willGrow)) {
    clearInterval(gameInterval);
    isRunning = false;
    alert('Game Over');
    return;
  }
  snake.unshift(newHead);
  if (!handleFood(newHead)) snake.pop();
}

// 依座標取得格子
function getCell(x, y) {
  return document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
}

// 清空畫面上的蛇與食物
function clearBoard() {
  document.querySelectorAll('.cell').forEach(c => c.classList.remove('snake', 'food'));
}

// 繪製食物
function drawFood() {
  const cell = getCell(food.x, food.y);
  if (cell) {
    cell.classList.add('food');
  }
}

// 繪製蛇身
function drawSnake() {
  for (const segment of snake) {
    const cell = getCell(segment.x, segment.y);
    if (cell) {
      cell.classList.add('snake');
    }
  }
}

// draw
function draw() {
  clearBoard();
  drawFood();
  drawSnake();
}

// ------------------------------
// Control Loop
// ------------------------------

// 遊戲主迴圈
function gameLoop() {
  if (!isRunning) return;
  update();
  draw();
}

// 開始遊戲
function startGame() {
  clearInterval(gameInterval);
  initBoard();
  snake = [{ x: 2, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 0 }];
  direction = { x: 1, y: 0 };
  nextDirection = { ...direction };
  food = placeFood();
  score = 0;
  speed = 200;
  isRunning = true;
  document.getElementById('score').textContent = `Score: ${score}`;
  const pauseBtn = document.getElementById('pauseBtn');
  if (pauseBtn) pauseBtn.textContent = 'Pause';
  gameInterval = setInterval(gameLoop, speed);
}

// 暫停 / 繼續
function togglePause() {
  if (!isRunning) return;
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
  } else {
    gameInterval = setInterval(gameLoop, speed);
  }
  const btn = document.getElementById('pauseBtn');
  if (btn) btn.textContent = gameInterval ? 'Pause' : 'Resume';
}

// 鍵盤控制
function handleKey(e) {
  const dirs = {
    ArrowUp:    { x: 0, y: -1 },
    ArrowDown:  { x: 0, y: 1 },
    ArrowLeft:  { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    KeyW:       { x: 0, y: -1 },
    KeyS:       { x: 0, y: 1 },
    KeyA:       { x: -1, y: 0 },
    KeyD:       { x: 1, y: 0 },
  };
  const newDir = dirs[e.code];
  if (newDir) {
    // 如果尚未開始遊戲或 direction 尚未設定，接受輸入作為下一個方向
    if (!direction) {
      nextDirection = newDir;
      return;
    }
    // 防止 180 度直接反向
    if (newDir.x + direction.x === 0 && newDir.y + direction.y === 0) return;
    nextDirection = newDir;
    return;
  }
  // 非方向鍵：支援暫停/繼續（P 或 Space）
  if (e.code === 'KeyP' || e.code === 'Space') {
    togglePause();
  }
}

// ------------------------------
// UI Binding & Init
// ------------------------------

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('restartBtn').addEventListener('click', startGame);
window.addEventListener('keydown', handleKey);

initBoard();