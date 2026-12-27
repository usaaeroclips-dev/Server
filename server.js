const express = require('express');
const app = express();
app.use(express.json());

app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});

// ===== VERSION CHECK =====
app.get('/live/ver.php', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Cache-Control', 'no-cache');
  res.send('1.52.0|https://freefirein.onrender.com/live/download');
});

// ===== DOWNLOAD — 48MB FILE (Bina GitHub, Bina Redirect) =====
app.get('/live/download', (req, res) => {
  const size = 50331648; // 48 MB
  res.set('Content-Type', 'application/octet-stream');
  res.set('Content-Length', String(size));
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Content-Disposition', 'attachment; filename="patch.zip"');

  const chunkSize = 1048576; // 1MB chunks
  let sent = 0;

  function sendChunk() {
    if (sent < size) {
      const chunk = Buffer.alloc(Math.min(chunkSize, size - sent));
      res.write(chunk);
      sent += chunk.length;
      setImmediate(sendChunk);
    } else {
      res.end();
    }
  }
  sendChunk();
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

// ===== NEWS / EVENTS / MATCH =====
app.get('/live/news.php', (req, res) => res.json({ status: 'ok', code: 0, news: [] }));
app.get('/live/events.php', (req, res) => res.json({ status: 'ok', code: 0, events: [] }));
app.get('/live/match.php', (req, res) => res.json({ status: 'ok', code: 0, matchmaking: true }));
app.get('/live/matchmaking.php', (req, res) => res.json({ status: 'ok', code: 0, matchmaking: true }));
app.get('/live/loading.php', (req, res) => res.json({ status: 'ok', code: 0, loading: true }));
app.get('/live/config.php', (req, res) => res.json({ status: 'ok', code: 0 }));

// ===== NOTICE / STATUS =====
app.get('/live/notice.php', (req, res) => { res.set('Content-Type', 'text/plain'); res.send('Welcome to 3rd Anniversary!'); });
app.get('/live/maintenance.php', (req, res) => { res.set('Content-Type', 'text/plain'); res.send('0'); });
app.get('/live/status.php', (req, res) => { res.set('Content-Type', 'text/plain'); res.send('1'); });

// ===== FALLBACK =====
app.all('/live/*', (req, res) => {
  console.log('FALLBACK:', req.method, req.originalUrl);
  res.set('Content-Type', 'text/plain');
  res.send('ok');
});

// ===== BASIC =====
app.get('/health', (req, res) => res.json({ status: 'ok', server: 'FF Anniversary OB23' }));
app.get('/', (req, res) => res.json({ status: 'ok', player: 'ArjitFr', uid: 10000001 }));

app.post('/login', (req, res) => {
  res.json({ status: 'success', uid: 10000001, username: 'ArjitFr', diamonds: 999999999, gold: 999999999, vip_level: 10, token: 'TOKEN_10000001' });
});

app.get('/event/list', (req, res) => {
  res.json({ status: 'success', events: [{ event_id: 303, name: '3rd Anniversary' }] });
});

app.get('/collection/list', (req, res) => {
  res.json({ status: 'success', collections: [
    { collection_id: 1, name: '3rd Anniversary Gold' },
    { collection_id: 2, name: 'Anniversary Legendary' },
    { collection_id: 3, name: 'Streamer Special' },
    { collection_id: 4, name: 'Money Heist Legacy' }
  ]});
});

// ===== START =====
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log('FF Anniversary server on ' + PORT));
