const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl, 'Headers:', JSON.stringify(req.headers));
  next();
});

const pool = mysql.createPool({
  host: process.env.TIDB_HOST,
  port: process.env.TIDB_PORT || '4000',
  user: process.env.TIDB_USER,
  password: process.env.TIDB_PASS,
  database: process.env.TIDB_NAME || 'ffserver',
  connectionLimit: 5,
  ssl: { minVersion: 'TLSv1.2' }
});

// ===== /live/ver.php — MAIN VERSION CHECK =====

app.get('/live/ver.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Cache-Control', 'no-cache');
  res.send('1.52.0');
});

app.post('/live/ver.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.set('Access-Control-Allow-Origin', '*');
  res.send('1.52.0');
});

// ===== /live/ endpoints — SAB COVER =====

app.get('/live/login.php', (req, res) => {
  res.json({ status: 'ok', code: 0, uid: 10000001, username: 'ArjitFr', token: 'TOKEN_10000001' });
});

app.get('/live/news.php', (req, res) => {
  res.json({ status: 'ok', code: 0, news: [] });
});

app.get('/live/events.php', (req, res) => {
  res.json({ status: 'ok', code: 0, events: [] });
});

app.get('/live/match.php', (req, res) => {
  res.json({ status: 'ok', code: 0, matchmaking: true });
});

app.get('/live/matchmaking.php', (req, res) => {
  res.json({ status: 'ok', code: 0, matchmaking: true });
});

app.get('/live/loading.php', (req, res) => {
  res.json({ status: 'ok', code: 0, loading: true });
});

app.get('/live/config.php', (req, res) => {
  res.json({ status: 'ok', code: 0 });
});

// ===== FALLBACK — HAR /live/ REQUEST PE =====

app.all('/live/*', (req, res) => {
  console.log('LIVE FALLBACK:', req.method, req.originalUrl);
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ status: 'ok', code: 0, message: 'success' });
});

// ===== BASIC ROUTES =====

app.get('/health', (req, res) => {
  res.json({ status: 'ok', server: 'FF Anniversary OB23' });
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', player: 'ArjitFr', uid: 10000001 });
});

// ===== LOGIN =====

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username) return res.json({ status: 'error', message: 'username required' });
  try {
    const [rows] = await pool.query(
      'SELECT uid, username, diamonds, gold, vip_level FROM ffserver.players WHERE username = ? AND password = ?',
      [username, password || '123456']
    );
    if (rows.length === 0) {
      const [result] = await pool.query(
        'INSERT INTO ffserver.players (username, password) VALUES (?, ?)',
        [username, password || '123456']
      );
      return res.json({ status: 'success', uid: result.insertId, username, diamonds: 999999, gold: 999999, vip_level: 0, token: 'TOKEN_' + result.insertId });
    }
    res.json({ status: 'success', ...rows[0], token: 'TOKEN_' + rows[0].uid });
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: 'error', message: 'DB error' });
  }
});

app.get('/event/list', async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM ffserver.events');
    const [vips] = await pool.query('SELECT * FROM ffserver.vip_levels ORDER BY level');
    const [items] = await pool.query('SELECT * FROM ffserver.items');
    res.json({ status: 'success', events, vip_levels: vips, items });
  } catch (e) { res.status(500).json({ status: 'error' }); }
});

app.get('/collection/list', async (req, res) => {
  try {
    const [collections] = await pool.query('SELECT * FROM ffserver.collections');
    res.json({ status: 'success', collections });
  } catch (e) { res.status(500).json({ status: 'error' }); }
});

// ===== START =====

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log('FF Anniversary server running on port ' + PORT);
});
