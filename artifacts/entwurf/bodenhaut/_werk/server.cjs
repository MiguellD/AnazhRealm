// kleiner Werkstatt-Server: liefert das Projekt (nur lesend) und speichert NUR in den Ordner bodenhaut
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../..'), OUT=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webm':'video/webm','.woff2':'font/woff2','.md':'text/plain'};
http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x');
  if(q.method==='POST'&&u.pathname==='/save'){
    const f=u.searchParams.get('f')||''; const dst=path.resolve(OUT,f);
    if(!dst.startsWith(OUT+path.sep)||f.includes('..')){r.writeHead(403);return r.end('nein');}
    const ch=[];q.on('data',c=>ch.push(c));q.on('end',()=>{let b=Buffer.concat(ch);
      const s=b.toString('latin1',0,40); if(s.startsWith('data:')){b=Buffer.from(b.toString().split(',')[1],'base64');}
      fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,b);r.writeHead(200);r.end('ok '+b.length);});return;}
  if(q.method==='POST'&&u.pathname==='/log'){const ch=[];q.on('data',c=>ch.push(c));q.on('end',()=>{fs.appendFileSync(path.join(OUT,'_werk','log.txt'),Buffer.concat(ch).toString()+'\n');r.end('ok');});return;}
  const p=path.resolve(ROOT,'.'+decodeURIComponent(u.pathname));
  if(!p.startsWith(ROOT)){r.writeHead(403);return r.end();}
  fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end('404');}r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d);});
}).listen(4731,'127.0.0.1',()=>console.log('bodenhaut-server 4731'));
