// Kleiner Dienst fuer das Moos-Studio: liefert das Projekt (fuer ../../../vendor) und nimmt Bilder/Filme an,
// die NUR in den Ordner moos-b geschrieben werden. Start: node dienst.cjs [port]
const http = require('http');
const fs = require('fs');
const path = require('path');
const WURZEL = path.resolve(__dirname, '../../../..');
const ORDNER = path.resolve(__dirname, '..');
const PORT = +process.argv[2] || 4712;
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webm': 'video/webm', '.md': 'text/plain; charset=utf-8', '.cjs': 'text/plain' };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname === '/speichern') {
    const rel = (u.searchParams.get('datei') || '').replace(/\\/g, '/');
    const ziel = path.resolve(ORDNER, rel);
    if (!ziel.startsWith(ORDNER + path.sep) || rel.includes('..')) { res.writeHead(403); return res.end('nein'); }
    const teile = [];
    req.on('data', (c) => teile.push(c));
    req.on('end', () => {
      fs.mkdirSync(path.dirname(ziel), { recursive: true });
      fs.writeFileSync(ziel, Buffer.concat(teile));
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('ok ' + rel + ' ' + Buffer.concat(teile).length);
      console.log('gespeichert', rel);
    });
    return;
  }
  if (req.method === 'POST' && u.pathname === '/log') {
    const teile = [];
    req.on('data', (c) => teile.push(c));
    req.on('end', () => { console.log('LOG', Buffer.concat(teile).toString()); res.end('ok'); });
    return;
  }
  let p = decodeURIComponent(u.pathname);
  if (p.endsWith('/')) p += 'index.html';
  const datei = path.resolve(WURZEL, '.' + p);
  if (!datei.startsWith(WURZEL)) { res.writeHead(403); return res.end(); }
  fs.readFile(datei, (err, data) => {
    if (err) { res.writeHead(404); return res.end('fehlt'); }
    res.writeHead(200, { 'content-type': TYP[path.extname(datei)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log('Dienst auf', PORT));
