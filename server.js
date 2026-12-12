const express = require('express');
const { createClient } = require('redis');
const { Pool } = require('pg');

const app = express();
const redis = createClient({ url: 'redis://redis:6379' });
redis.on('error', (e) => console.log('Redis error', e.message));
redis.connect();

const pool = new Pool({
  host: 'db',
  user: 'postgres',
  password: 'secret',
  database: 'devopsdb',
});

app.get('/', async (req, res) => {
  try {
    const visits = await redis.incr('visits');
    const result = await pool.query('SELECT NOW() AS time');
    res.send(`
      <h1>DevOps Project - Jenkins CI/CD (Kainat Khan)</h1>
      <p>Page visits (Redis): ${visits}</p>
      <p>Database time (PostgreSQL): ${result.rows[0].time}</p>
      <p>Served via Nginx -> Node.js container</p>
    `);
  } catch (err) {
    res.status(500).send('Error: ' + err.message);
  }
});

app.listen(3000, () => console.log('App running on port 3000'));
