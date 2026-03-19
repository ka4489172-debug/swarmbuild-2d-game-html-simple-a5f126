const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const SCORES_FILE = path.join(__dirname, 'scores.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readScores() {
  try {
    const data = fs.readFileSync(SCORES_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeScores(scores) {
  fs.writeFileSync(SCORES_FILE, JSON.stringify(scores, null, 2), 'utf8');
}

// GET /api/scores — return top 10 high scores
app.get('/api/scores', (req, res) => {
  const scores = readScores();
  const top10 = scores
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  res.json(top10);
});

// POST /api/scores — save a new high score
app.post('/api/scores', (req, res) => {
  const { name, score } = req.body;
  if (!name || typeof score !== 'number') {
    return res.status(400).json({ error: 'name and score are required' });
  }
  const scores = readScores();
  scores.push({ name: String(name).trim().slice(0, 20), score: Math.floor(score) });
  writeScores(scores);
  res.status(201).json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Snake game server running at http://localhost:${PORT}`);
});
