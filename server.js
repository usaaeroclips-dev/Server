const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

// ---- LOGS every request ----
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});

// ---- TiDB Connection ----
const pool = mysql.createPool({
  host: process.env.TIDB_HOST,
  port: process.env.TIDB_PORT || '4000',
  user: process.env.TIDB_USER,
  password: process.env.TIDB_PASS,
  database: process.env.TIDB_NAME || 'ffserver',
  connectionLimit: 5,
  ssl: { minVersion: 'TLSv1.2' }
});

// ===== BASIC ROUTES =====

app.get('/health', (req, res) => {
  res.json({ status: 'ok', server: 'FF Anniversary OB23' });
});

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    server: 'FF Anniversary OB23',
    player: 'ArjitFr',
    uid: 10000001
  });
});

// ===== GAME CLIENT ROUTES (/live/ path) =====

app.all('/live/*', (req, res) => {
  console.log('GAME REQUEST:', req.method, req.originalUrl);
  res.json({
    status: 'ok',
    server: 'FF Anniversary OB23',
    version: '157',
    game_version: 'OB23',
    season: '3rd Anniversary'
  });
});

app.get('/live/version', (req, res) => {
  res.json({
    status: 'ok',
    version: '157',
    latest: '157',
    force_update: false,
    download_url: 'https://freefirein.onrender.com/live/download'
  });
});

app.get('/live/live', (req, res) => {
  res.json({
    status: 'ok',
    server_url: 'https://freefirein.onrender.com',
    port: 443,
    protocol: 'https'
  });
});

// ===== LOGIN / AUTO REGISTER =====

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username) {
    return res.json({ status: 'error', message: 'username required' });
  }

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
        status: 'success',
        uid: result.insertId,
        username,
        diamonds: 999999,
        gold: 999999,
        vip_level: 0,
        token: 'TOKEN_' + result.insertId
      });
    }

    res.json({
      status: 'success',
      ...rows[0],
      token: 'TOKEN_' + rows[0].uid
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: 'error', message: 'DB error' });
  }
});

// ===== PLAYER PROFILE (UID 10000001) =====

app.get('/player/10000001', async (req, res) => {
  try {
    const [player] = await pool.query(
      'SELECT uid, username, diamonds, gold, vip_level FROM ffserver.players WHERE uid = ?',
      [10000001]
    );

    const [collections] = await pool.query('SELECT * FROM ffserver.collections');
    const [vips] = await pool.query('SELECT * FROM ffserver.vip_levels ORDER BY level');
    const [badge] = await pool.query(
      'SELECT * FROM ffserver.streamer_badges WHERE uid = ? LIMIT 1',
      [10000001]
    );

    res.json({
      status: 'success',
      player: player[0],
      collections,
      vip_levels: vips,
      streamer_badge: badge[0]
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: 'error' });
  }
});

// ===== EVENT LIST =====

app.get('/event/list', async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM ffserver.events');
    const [vips] = await pool.query('SELECT * FROM ffserver.vip_levels ORDER BY level');
    const [items] = await pool.query('SELECT * FROM ffserver.items');

    res.json({
      status: 'success',
      events,
      vip_levels: vips,
      items
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: 'error' });
  }
});

// ===== COLLECTIONS =====

app.get('/collection/list', async (req, res) => {
  try {
    const [collections] = await pool.query('SELECT * FROM ffserver.collections');
    res.json({ status: 'success', collections });
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: 'error' });
  }
});

// ===== STREAMER BADGE COMMAND =====

app.post('/command/streamer', async (req, res) => {
  const { uid, platform, streamer_name } = req.body;
  const playerUid = uid || 10000001;

  try {
    await pool.query(
      'UPDATE ffserver.players SET vip_level = 10 WHERE uid = ?',
      [playerUid]
    );

    await pool.query(
      'INSERT INTO ffserver.streamer_badges (uid, platform, streamer_name) VALUES (?, ?, ?)',
      [playerUid, platform || 'YouTube', streamer_name || 'ArjitFr']
    );

    await pool.query(
      'INSERT IGNORE INTO ffserver.player_collections (uid, collection_id) SELECT ?, collection_id FROM ffserver.collections',
      [playerUid]
    );

    res.json({
      status: 'success',
      uid: playerUid,
      badge: 'V10 Streamer',
      message: 'Streamer badge + all collections granted'
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: 'error' });
  }
});

// ===== HACK ENDPOINTS =====

app.get('/hack/all', (req, res) => {
  res.json({
    status: 'ok',
    hacks: {
      aimbot: true,
      headshot_rate: 100,
      magic_bullet: true,
      flying: true,
      esp: true,
      godmode_hp: 999999,
      speed_multiplier: 3,
      unlimited_diamonds: true,
      all_weapons_unlocked: true,
      all_skins_unlocked: true,
      vip_level: 10
    }
  });
});

app.get('/hack/aimbot', (req, res) => {
  res.json({ status: 'ok', aimbot: true, headshot: true, accuracy: 100 });
});

app.get('/hack/magic_bullet', (req, res) => {
  res.json({ status: 'ok', magic_bullet: true, auto_hit: true });
});

app.get('/hack/flying', (req, res) => {
  res.json({ status: 'ok', flying: true, gravity: 0 });
});

app.get('/hack/esp', (req, res) => {
  res.json({ status: 'ok', esp: true, wallhack: true });
});

app.get('/hack/godmode', (req, res) => {
  res.json({ status: 'ok', godmode: true, hp: 999999 });
});

app.get('/hack/speed', (req, res) => {
  res.json({ status: 'ok', speed: 300 });
});

app.get('/hack/weapons', (req, res) => {
  res.json({
    status: 'ok',
    weapons: ['AK47','M4A1','SCAR','AWM','MP40','M1887','XM8','Groza','Thompson','UMP']
  });
});

app.get('/hack/skins', (req, res) => {
  res.json({
    status: 'ok',
    skins: ['Gold','Diamond','Legendary','Mythic','Anniversary','Streamer']
  });
});

// ===== START SERVER =====

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log('FF Anniversary server running on port ' + PORT);
});
