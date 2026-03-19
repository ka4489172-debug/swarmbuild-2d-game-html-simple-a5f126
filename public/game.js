(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayMessage = document.getElementById('overlayMessage');
  const saveScoreSection = document.getElementById('saveScoreSection');
  const playerNameInput = document.getElementById('playerName');
  const startBtn = document.getElementById('startBtn');
  const currentScoreEl = document.getElementById('currentScore');
  const highScoreEl = document.getElementById('highScore');
  const leaderboard = document.getElementById('leaderboard');
  const leaderboardBody = document.getElementById('leaderboardBody');

  // Game constants
  const GRID_SIZE = 20;         // cells per row/col
  const CELL = canvas.width / GRID_SIZE; // px per cell (30)
  const SPEEDS = {
    initial: 150,   // ms per tick
    min: 60,        // fastest
  };

  // Game state
  let snake, direction, nextDirection, food, score, highScore, gameLoop, running, gameOver;
  highScore = 0;

  function initGame() {
    snake = [
      { x: 10, y: 10 },
      { x: 9,  y: 10 },
      { x: 8,  y: 10 },
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    running = false;
    gameOver = false;
    spawnFood();
    updateScoreDisplay();
    drawFrame();
  }

  function spawnFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    food = pos;
  }

  function getSpeed() {
    // Increase speed every 50 points, capped at min
    const level = Math.floor(score / 50);
    return Math.max(SPEEDS.min, SPEEDS.initial - level * 10);
  }

  function startGame() {
    clearInterval(gameLoop);
    initGame();
    running = true;
    overlay.classList.add('hidden');
    leaderboard.classList.add('hidden');
    saveScoreSection.classList.add('hidden');
    playerNameInput.value = '';
    scheduleNext();
  }

  function scheduleNext() {
    if (!running) return;
    gameLoop = setTimeout(() => {
      tick();
      scheduleNext();
    }, getSpeed());
  }

  function tick() {
    direction = { ...nextDirection };

    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y,
    };

    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      endGame();
      return;
    }

    // Self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      endGame();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      if (score > highScore) highScore = score;
      updateScoreDisplay();
      spawnFood();
    } else {
      snake.pop();
    }

    drawFrame();
  }

  function endGame() {
    clearInterval(gameLoop);
    running = false;
    gameOver = true;
    drawFrame();
    showGameOver();
  }

  // ---- Drawing ----

  function drawFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    drawFood();
    drawSnake();
  }

  function drawGrid() {
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(canvas.width, i * CELL);
      ctx.stroke();
    }
  }

  function drawSnake() {
    snake.forEach((seg, i) => {
      const isHead = i === 0;
      const alpha = isHead ? 1 : Math.max(0.4, 1 - i * 0.03);

      ctx.save();
      ctx.shadowBlur = isHead ? 16 : 6;
      ctx.shadowColor = '#39ff14';
      ctx.fillStyle = isHead ? '#39ff14' : `rgba(57, 255, 20, ${alpha})`;
      ctx.fillRect(
        seg.x * CELL + 1,
        seg.y * CELL + 1,
        CELL - 2,
        CELL - 2
      );
      ctx.restore();

      // Eyes on head
      if (isHead) {
        ctx.fillStyle = '#0a0a0a';
        const eyeSize = CELL * 0.15;
        const eyeOffset = CELL * 0.25;
        // Position eyes based on direction
        let eye1, eye2;
        if (direction.x === 1) {
          eye1 = { x: seg.x * CELL + CELL * 0.7, y: seg.y * CELL + eyeOffset };
          eye2 = { x: seg.x * CELL + CELL * 0.7, y: seg.y * CELL + CELL - eyeOffset - eyeSize };
        } else if (direction.x === -1) {
          eye1 = { x: seg.x * CELL + CELL * 0.15, y: seg.y * CELL + eyeOffset };
          eye2 = { x: seg.x * CELL + CELL * 0.15, y: seg.y * CELL + CELL - eyeOffset - eyeSize };
        } else if (direction.y === -1) {
          eye1 = { x: seg.x * CELL + eyeOffset, y: seg.y * CELL + CELL * 0.15 };
          eye2 = { x: seg.x * CELL + CELL - eyeOffset - eyeSize, y: seg.y * CELL + CELL * 0.15 };
        } else {
          eye1 = { x: seg.x * CELL + eyeOffset, y: seg.y * CELL + CELL * 0.7 };
          eye2 = { x: seg.x * CELL + CELL - eyeOffset - eyeSize, y: seg.y * CELL + CELL * 0.7 };
        }
        ctx.fillRect(eye1.x, eye1.y, eyeSize, eyeSize);
        ctx.fillRect(eye2.x, eye2.y, eyeSize, eyeSize);
      }
    });
  }

  function drawFood() {
    const fx = food.x * CELL;
    const fy = food.y * CELL;
    ctx.save();
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ff3333';
    ctx.fillStyle = '#ff3333';
    // Draw as a circle
    ctx.beginPath();
    ctx.arc(fx + CELL / 2, fy + CELL / 2, CELL / 2 - 3, 0, Math.PI * 2);
    ctx.fill();
    // Shine
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(fx + CELL * 0.35, fy + CELL * 0.3, CELL * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- Overlay ----

  function showGameOver() {
    overlayTitle.textContent = 'GAME OVER';
    overlayTitle.style.color = '#ff3333';
    overlayTitle.style.textShadow = '0 0 20px #ff3333';
    overlayMessage.textContent = `Your score: ${score}`;
    saveScoreSection.classList.remove('hidden');
    startBtn.textContent = 'PLAY AGAIN';
    overlay.classList.remove('hidden');
    fetchAndShowLeaderboard();
  }

  function showStart() {
    overlayTitle.textContent = 'SNAKE';
    overlayTitle.style.color = '#39ff14';
    overlayTitle.style.textShadow = '0 0 20px #39ff14';
    overlayMessage.textContent = 'Use arrow keys or WASD to move';
    saveScoreSection.classList.add('hidden');
    startBtn.textContent = 'START GAME';
    overlay.classList.remove('hidden');
  }

  // ---- Score API ----

  async function fetchAndShowLeaderboard() {
    try {
      const res = await fetch('/api/scores');
      if (!res.ok) return;
      const scores = await res.json();
      renderLeaderboard(scores);
      leaderboard.classList.remove('hidden');
    } catch {
      // Server not available — hide leaderboard silently
    }
  }

  function renderLeaderboard(scores) {
    leaderboardBody.innerHTML = '';
    if (!scores || scores.length === 0) {
      leaderboardBody.innerHTML = '<tr><td colspan="3" style="text-align:center;color:#555;padding:16px">No scores yet</td></tr>';
      return;
    }
    scores.forEach((entry, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${i + 1}</td><td>${escapeHtml(entry.name)}</td><td>${entry.score}</td>`;
      leaderboardBody.appendChild(tr);
    });
    // Update local high score display
    if (scores[0]) {
      highScore = Math.max(highScore, scores[0].score);
      updateScoreDisplay();
    }
  }

  async function submitScore(name, scoreVal) {
    try {
      await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), score: scoreVal }),
      });
    } catch {
      // Server not available
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- UI updates ----

  function updateScoreDisplay() {
    currentScoreEl.textContent = score;
    highScoreEl.textContent = highScore;
  }

  // ---- Input ----

  document.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (direction.y !== 1) nextDirection = { x: 0, y: -1 };
        e.preventDefault();
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (direction.y !== -1) nextDirection = { x: 0, y: 1 };
        e.preventDefault();
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (direction.x !== 1) nextDirection = { x: -1, y: 0 };
        e.preventDefault();
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (direction.x !== -1) nextDirection = { x: 1, y: 0 };
        e.preventDefault();
        break;
    }
  });

  startBtn.addEventListener('click', async () => {
    if (gameOver) {
      const name = playerNameInput.value.trim();
      if (name && score > 0) {
        await submitScore(name, score);
      }
    }
    startGame();
  });

  // ---- Init ----
  initGame();
  showStart();
  fetchAndShowLeaderboard();
})();
