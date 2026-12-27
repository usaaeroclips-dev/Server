const express = require('express');
const app = express();
app.use(express.json());

app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});

// ===== VER.PHP — VERSION + DOWNLOAD LINK =====
app.get('/live/ver.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0|https://freefirein.onrender.com/live/download');
});

// ===== DOWNLOAD =====
app.get('/live/download', (req, res) => {
  res.set('Content-Type', 'application/octet-stream');
  res.send(Buffer.alloc(1024));
});

app.get('/live/download.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0');
});

app.get('/live/update.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0');
});

app.get('/live/patch.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0');
});

// ===== NOTICE / STATUS =====
app.get('/live/notice.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('Welcome to 3rd Anniversary!');
});

app.get('/live/maintenance.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('0');
});

app.get('/live/status.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1');
});

// ===== LOGIN =====
app.get('/live/login.php', (req, res) => {
  res.json({ status: 'ok', code: 0, uid: 10000001, username: 'ArjitFr', diamonds: 999999999, gold: 999999999, vip_level: 10, token: 'TOKEN_10000001' });
});

app.post('/live/login.php', (req, res) => {
  res.json({ status: 'ok', code: 0, uid: 10000001, username: 'ArjitFr', diamonds: 999999999, gold: 999999999, vip_level: 10, token: 'TOKEN_10000001' });
});

// ===== EVENTS / NEWS / MATCH =====
app.get('/live/events.php', (req, res) => res.json({ status: 'ok', code: 0, events: [] }));
app.get('/live/news.php', (req, res) => res.json({ status: 'ok', code: 0, news: [] }));
app.get('/live/match.php', (req, res) => res.json({ status: 'ok', code: 0, matchmaking: true }));
app.get('/live/matchmaking.php', (req, res) => res.json({ status: 'ok', code: 0, matchmaking: true }));
app.get('/live/loading.php', (req, res) => res.json({ status: 'ok', code: 0, loading: true }));
app.get('/live/config.php', (req, res) => res.json({ status: 'ok', code: 0 }));

// ===== FALLBACK =====
app.all('/live/*', (req, res) => {
  console.log('FALLBACK:', req.method, req.originalUrl);
  res.set('Content-Type', 'text/plain');
  res.send('ok');
});

// ===== BASIC =====
app.get('/health', (req, res) => res.json({ status: 'ok', server: 'FF Anniversary OB23' }));
app.get('/', (req, res) => res.json({ status: 'ok', player: 'ArjitFr', uid: 10000001 }));

// ===== LOGIN =====
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  res.json({ status: 'success', uid: 10000001, username: username || 'ArjitFr', diamonds: 999999999, gold: 999999999, vip_level: 10, token: 'TOKEN_10000001' });
});

app.get('/event/list', (req, res) => {
  res.json({ status: 'success', events: [{ event_id: 303, name: '3rd Anniversary' }] });
});

app.get('/collection/list', (req, res) => {
  res.json({ status: 'success', collections: [{ collection_id: 1, name: '3rd Anniversary Gold' }, { collection_id: 2, name: 'Anniversary Legendary' }, { collection_id: 3, name: 'Streamer Special' }, { collection_id: 4, name: 'Money Heist Legacy' }] });
});

// ===== HACK ENDPOINTS =====
app.get('/hack/all', (req, res) => res.json({ status: 'ok', hacks: { aimbot: true, headshot_rate: 100, magic_bullet: true, flying: true, esp: true, godmode_hp: 999999, speed_multiplier: 3, unlimited_diamonds: true, all_weapons_unlocked: true, all_skins_unlocked: true, vip_level: 10 } }));
app.get('/hack/aimbot', (req, res) => res.json({ status: 'ok', aimbot: true, headshot: true }));
app.get('/hack/magic_bullet', (req, res) => res.json({ status: 'ok', magic_bullet: true }));
app.get('/hack/flying', (req, res) => res.json({ status: 'ok', flying: true }));
app.get('/hack/esp', (req, res) => res.json({ status: 'ok', esp: true }));
app.get('/hack/godmode', (req, res) => res.json({ status: 'ok', godmode: true }));
app.get('/hack/speed', (req, res) => res.json({ status: 'ok', speed: 300 }));
app.get('/hack/weapons', (req, res) => res.json({ status: 'ok', weapons: ['AK47','M4A1','SCAR','AWM','MP40','M1887'] }));
app.get('/hack/skins', (req, res) => res.json({ status: 'ok', skins: ['Gold','Diamond','Legendary','Mythic','Anniversary'] }));

// ===== START =====
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log('FF Anniversary server on port ' + PORT));
