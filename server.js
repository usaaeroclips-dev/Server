const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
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

// ===== VERSION CHECK — PLAIN TEXT =====
app.get('/live/ver.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.set('Access-Control-Allow-Origin', '*');
  res.send('1.52.0');
});

// ===== NOTICE =====
app.get('/live/notice.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('Welcome to 3rd Anniversary!');
});

// ===== ANNOUNCE =====
app.get('/live/announce.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('3rd Anniversary Event Live Now!');
});

// ===== MAINTENANCE CHECK =====
app.get('/live/maintenance.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('0');
});

// ===== SERVER STATUS =====
app.get('/live/status.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1');
});

// ===== DOWNLOAD =====
app.get('/live/download.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0');
});

// ===== UPDATE =====
app.get('/live/update.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0');
});

// ===== PATCH =====
app.get('/live/patch.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0');
});

// ===== CONFIG =====
app.get('/live/config.php', (req, res) => {
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ status: 'ok', code: 0 });
});

// ===== LOGIN =====
app.post('/live/login.php', (req, res) => {
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({
    status: 'ok',
    code: 0,
    uid: 10000001,
    username: 'ArjitFr',
    diamonds: 999999999,
    gold: 999999999,
    vip_level: 10,
    token: 'TOKEN_10000001'
  });
});

app.get('/live/login.php', (req, res) => {
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({
    status: 'ok',
    code: 0,
    uid: 10000001,
    username: 'ArjitFr',
    diamonds: 999999999,
    gold: 999999999,
    vip_level: 10,
    token: 'TOKEN_10000001'
  });
});

// ===== MATCHMAKING =====
app.get('/live/match.php', (req, res) => {
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ status: 'ok', code: 0, matchmaking: true });
});

app.get('/live/matchmaking.php', (req, res) => {
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ status: 'ok', code: 0, matchmaking: true });
});

// ===== EVENTS =====
app.get('/live/events.php', (req, res) => {
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ status: 'ok', code: 0, events: [] });
});

// ===== NEWS =====
app.get('/live/news.php', (req, res) => {
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ status: 'ok', code: 0, news: [] });
});

// ===== LOADING =====
app.get('/live/loading.php', (req, res) => {
  res.set('Content-Type', 'application/json');
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ status: 'ok', code: 0, loading: true });
});

// ===== FALLBACK — HAR /live/ REQUEST =====
app.all('/live/*', (req, res) => {
  console.log('LIVE FALLBACK:', req.method, req.originalUrl);
  res.set('Content-Type', 'text/plain');
  res.set('Access-Control-Allow-Origin', '*');
  res.send('ok');
});

// ===== BASIC ROUTES =====
app.get('/health', (req, res) => {
  res.json({ status: 'ok', server: 'FF Anniversary OB23' });
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', player: 'ArjitFr', uid: 10000001 });
});

// ===== LOGIN / AUTO REGISTER =====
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
      return res.json({
        status: 'success', uid: result.insertId, username,
        diamonds: 999999, gold: 999999, vip_level: 0,
        token: 'TOKEN_' + result.insertId
      });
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

app.post('/command/streamer', async (req, res) => {
  const { uid, platform, streamer_name } = req.body;
  const playerUid = uid || 10000001;
  try {
    await pool.query('UPDATE ffserver.players SET vip_level = 10 WHERE uid = ?', [playerUid]);
    await pool.query(
      'INSERT INTO ffserver.streamer_badges (uid, platform, streamer_name) VALUES (?, ?, ?)',
      [playerUid, platform || 'YouTube', streamer_name || 'ArjitFr']
    );
    await pool.query(
      'INSERT IGNORE INTO ffserver.player_collections (uid, collection_id) SELECT ?, collection_id FROM ffserver.collections',
      [playerUid]
    );
    res.json({ status: 'success', uid: playerUid, badge: 'V10 Streamer', message: 'Streamer badge + all collections granted' });
  } catch (e) { console.error(e); res.status(500).json({ status: 'error' }); }
});

// ===== HACK ENDPOINTS =====
app.get('/hack/all', (req, res) => {
  res.json({ status: 'ok', hacks: { aimbot: true, headshot_rate: 100, magic_bullet: true, flying: true, esp: true, godmode_hp: 999999, speed_multiplier: 3, unlimited_diamonds: true, all_weapons_unlocked: true, all_skins_unlocked: true, vip_level: 10 } });
});
app.get('/hack/aimbot', (req, res) => res.json({ status: 'ok', aimbot: true, headshot: true, accuracy: 100 }));
app.get('/hack/magic_bullet', (req, res) => res.json({ status: 'ok', magic_bullet: true, auto_hit: true }));
app.get('/hack/flying', (req, res) => res.json({ status: 'ok', flying: true, gravity: 0 }));
app.get('/hack/esp', (req, res) => res.json({ status: 'ok', esp: true, wallhack: true }));
app.get('/hack/godmode', (req, res) => res.json({ status: 'ok', godmode: true, hp: 999999 }));
app.get('/hack/speed', (req, res) => res.json({ status: 'ok', speed: 300 }));
app.get('/hack/weapons', (req, res) => res.json({ status: 'ok', weapons: ['AK47','M4A1','SCAR','AWM','MP40','M1887','XM8','Groza','Thompson','UMP'] }));
app.get('/hack/skins', (req, res) => res.json({ status: 'ok', skins: ['Gold','Diamond','Legendary','Mythic','Anniversary','Streamer'] }));

// ===== START =====
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log('FF Anniversary server running on port ' + PORT);
});
