// legt _ergaenzer/welt-block.js direkt nach // KERN-ENDE in die Seite (ersetzt einen vorhandenen Welt-Block)
const fs = require('fs'), path = require('path');
const seite = path.join(__dirname, '..', 'index.html'), blk = fs.readFileSync(path.join(__dirname, 'welt-block.js'), 'utf8').trimEnd();
let s = fs.readFileSync(seite, 'utf8');
const a = s.indexOf('// WELT-ANFANG'), e = s.indexOf('// WELT-ENDE');
if (a >= 0) s = s.slice(0, a) + blk + s.slice(e + '// WELT-ENDE'.length);
else { const k = s.indexOf('// KERN-ENDE') + '// KERN-ENDE'.length; s = s.slice(0, k) + '\n' + blk + s.slice(k); }
fs.writeFileSync(seite, s); console.log('gelegt', blk.split('\n').length, 'Zeilen');
