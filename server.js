const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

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

app.get('/player/10000001', async (req, res) => {
  try {
    const [player] = await pool.query(
      'SELECT uid, username, diamonds, gold, vip_level FROM ffserver.players WHERE uid = ?',
      [10000001]
    );

    const [collections] = await pool.query(
      'SELECT * FROM ffserver.collections'
    );

    const [vips] = await pool.query(
      'SELECT * FROM ffserver.vip_levels ORDER BY level'
    );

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

app.get('/collection/list', async (req, res) => {
  try {
    const [collections] = await pool.query('SELECT * FROM ffserver.collections');
    res.json({ status: 'success', collections });
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: 'error' });
  }
});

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

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log('FF Anniversary server running on port ' + PORT);
});
