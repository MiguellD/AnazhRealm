// Kleiner Server für den Sockel: liefert den Baum aus (Wurzel = Projekt, damit vendor/ und die Entwürfe erreichbar sind)
// und nimmt Bilder entgegen (POST /speichern?datei=reihe/01-x.jpg → unter artifacts/entwurf/konstrukt/). node sockel-server.cjs 4483
const http = require('http'), fs = require('fs'), path = require('path');
const WURZEL = path.resolve(__dirname, '../../..'), HIER = __dirname, PORT = +process.argv[2] || 4483;
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.cjs': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.md': 'text/plain; charset=utf-8' };
http.createServer((q, a) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST' && u.pathname === '/speichern') {
    const datei = path.resolve(HIER, u.searchParams.get('datei') || 'bild.jpg');
    if (!datei.startsWith(HIER)) { a.writeHead(403); return a.end('nein'); }
    const teile = []; q.on('data', (c) => teile.push(c)); q.on('end', () => {
      let buf = Buffer.concat(teile); const s = buf.slice(0, 40).toString();
      if (s.startsWith('data:')) buf = Buffer.from(buf.toString().split(',')[1], 'base64');
      fs.mkdirSync(path.dirname(datei), { recursive: true }); fs.writeFileSync(datei, buf);
      a.writeHead(200); a.end(path.relative(HIER, datei) + ' ' + buf.length);
    });
    return;
  }
  const f = path.join(WURZEL, decodeURIComponent(u.pathname));
  if (!f.startsWith(WURZEL)) { a.writeHead(403); return a.end(); }
  fs.readFile(f, (e, d) => { if (e) { a.writeHead(404); return a.end('404'); } a.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); a.end(d); });
}).listen(PORT, () => console.log('Sockel-Server', PORT, WURZEL));
