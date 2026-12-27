const express = require('express');
const app = express();
app.use(express.json());
app.use(express.text());

app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl, 'UA:', req.headers['user-agent'] || 'none');
  next();
});

// ===== VER.PHP — PLAIN TEXT, SIRF VERSION =====
app.get('/live/ver.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.set('Access-Control-Allow-Origin', '*');
  res.send('1.52.0');
});

// ===== DOWNLOAD — 48 MB REAL FILE =====
app.get('/live/download', (req, res) => {
  const size = 50331648;
  res.set('Content-Type', 'application/octet-stream');
  res.set('Content-Length', String(size));
  res.write(Buffer.alloc(size));
  res.end();
});

app.get('/live/download.php', (req, res) => {
  const size = 50331648;
  res.set('Content-Type', 'application/octet-stream');
  res.set('Content-Length', String(size));
  res.write(Buffer.alloc(size));
  res.end();
});

app.get('/live/update.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0');
});

app.get('/live/patch.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('1.52.0');
});

// ===== LOGIN =====
app.get('/live/login.php', (req, res) => {
  res.json({ status: 'ok', code: 0, uid: 10000001, username: 'ArjitFr', diamonds: 999999999, gold: 999999999, vip_level: 10, token: 'TOKEN_10000001' });
});
app.post('/live/login.php', (req, res) => {
  res.json({ status: 'ok', code: 0, uid: 10000001, username: 'ArjitFr', diamonds: 999999999, gold: 999999999, vip_level: 10, token: 'TOKEN_10000001' });
});

// ===== OTHER ENDPOINTS =====
app.get('/live/news.php', (req, res) => res.json({ status: 'ok', code: 0, news: [] }));
app.get('/live/events.php', (req, res) => res.json({ status: 'ok', code: 0, events: [] }));
app.get('/live/match.php', (req, res) => res.json({ status: 'ok', code: 0, matchmaking: true }));
app.get('/live/matchmaking.php', (req, res) => res.json({ status: 'ok', code: 0, matchmaking: true }));
app.get('/live/loading.php', (req, res) => res.json({ status: 'ok', code: 0, loading: true }));
app.get('/live/config.php', (req, res) => res.json({ status: 'ok', code: 0 }));
app.get('/live/notice.php', (req, res) => { res.set('Content-Type', 'text/plain'); res.send('Welcome!'); });
app.get('/live/maintenance.php', (req, res) => { res.set('Content-Type', 'text/plain'); res.send('0'); });
app.get('/live/status.php', (req, res) => { res.set('Content-Type', 'text/plain'); res.send('1'); });

// ===== FALLBACK — SAB KUCH LOG KAREGA =====
app.all('/live/*', (req, res) => {
  console.log('LIVE HIT:', req.method, req.originalUrl);
  res.set('Content-Type', 'text/plain');
  res.send('ok');
});

// ===== BASIC =====
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/', (req, res) => res.json({ status: 'ok', player: 'ArjitFr' }));

app.post('/login', (req, res) => {
  res.json({ status: 'success', uid: 10000001, username: 'ArjitFr', diamonds: 999999999, gold: 999999999, vip_level: 10 });
});

app.get('/event/list', (req, res) => {
  res.json({ status: 'success', events: [{ event_id: 303, name: '3rd Anniversary' }] });
});

app.get('/collection/list', (req, res) => {
  res.json({ status: 'success', collections: [{ collection_id: 1, name: '3rd Anniversary Gold' }, { collection_id: 2, name: 'Anniversary Legendary' }, { collection_id: 3, name: 'Streamer Special' }, { collection_id: 4, name: 'Money Heist Legacy' }] });
});

// ===== START =====
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log('FF Anniversary server on ' + PORT));
