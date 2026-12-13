const express = require('express');
const path = require('path');
const { createClient } = require('redis');
const { Pool } = require('pg');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const redis = createClient({ url: 'redis://redis:6379' });
redis.on('error', (e) => console.log('Redis error', e.message));
redis.connect();

const pool = new Pool({
  host: 'db',
  user: 'postgres',
  password: 'secret',
  database: 'devopsdb',
});

// Database tayyar hone tak retry karta hai
async function initDb() {
  for (let i = 0; i < 20; i++) {
    try {
      await pool.query(`CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        done BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      )`);
      console.log('Database ready');
      return;
    } catch (e) {
      console.log('Waiting for database...');
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}
initDb();

app.get('/api/tasks', async (req, res) => {
  try {
    const visits = await redis.incr('visits');
    const result = await pool.query('SELECT * FROM tasks ORDER BY id DESC');
    res.json({ visits, tasks: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  const title = (req.body.title || '').trim();
  if (!title) return res.status(400).json({ error: 'Title required' });
  const result = await pool.query('INSERT INTO tasks (title) VALUES ($1) RETURNING *', [title]);
  res.json(result.rows[0]);
});

app.put('/api/tasks/:id', async (req, res) => {
  const result = await pool.query('UPDATE tasks SET done = NOT done WHERE id = $1 RETURNING *', [req.params.id]);
  res.json(result.rows[0]);
});

app.delete('/api/tasks/:id', async (req, res) => {
  await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
});

app.listen(3000, () => console.log('App running on port 3000'));
