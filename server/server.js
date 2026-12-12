// Один сервер: раздаёт игру по HTTPS и обслуживает комнаты по WebSocket.
const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const ROOT = path.resolve(__dirname, '..');
const PORT = process.env.PORT || 8080;
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); return res.end('Bad request'); }
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, {
      'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': pathname === '/sw.js' ? 'no-cache' : 'public, max-age=300'
    });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });
const rooms = new Map();
function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
wss.on('connection', ws => {
  ws.on('message', raw => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (m.type === 'create' || m.type === 'join') {
      const room = String(m.room || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      if (!room) return send(ws, { type: 'error', message: 'Неверный код комнаты' });
      if (m.type === 'create' && rooms.has(room))
        return send(ws, { type: 'error', message: 'Комната уже существует' });
      if (m.type === 'join' && !rooms.has(room))
        return send(ws, { type: 'error', message: 'Комната не найдена. Попроси создать её заново.' });
      if (!rooms.has(room)) rooms.set(room, new Set());
      const peers = rooms.get(room);
      if (peers.size >= 2) return send(ws, { type: 'error', message: 'В комнате уже два игрока' });
      ws.room = room;
      ws.playerId = Math.random().toString(36).slice(2);
      peers.add(ws);
      send(ws, { type: 'joined', id: ws.playerId, room });
      for (const peer of peers) if (peer !== ws) send(peer, { type: 'peer-joined', id: ws.playerId });
      return;
    }
    if (m.type === 'state' && ws.room) {
      const peers = rooms.get(ws.room) || new Set();
      for (const peer of peers) if (peer !== ws) {
        send(peer, {
          type: 'state', id: ws.playerId,
          x: Number(m.x) || 0, z: Number(m.z) || 0,
          rot: Number(m.rot) || 0, name: String(m.name || 'Выдра').slice(0, 14)
        });
      }
    }
  });
  ws.on('close', () => {
    if (ws.room && rooms.has(ws.room)) {
      const peers = rooms.get(ws.room);
      peers.delete(ws);
      for (const peer of peers) send(peer, { type: 'peer-left' });
      if (!peers.size) rooms.delete(ws.room);
    }
  });
});
server.listen(PORT, () => console.log('Otter game listening on', PORT));
