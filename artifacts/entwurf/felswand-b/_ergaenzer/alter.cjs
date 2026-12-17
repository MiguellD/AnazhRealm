// In der Welt (lage ≠ null) ändert das Alter nie die mittlere Lage: Fläche gegen die Gerade Fuß→Kopf bei freiKa 0,1 · 750 · 1500
const fs = require('fs'), path = require('path'); const S = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const { K, W, lageF } = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE') + '\nreturn {K:KERN,W:WELT,lageF};')();
const n = 21, L = { x0: -40, dx: 4, n, zF: new Float32Array(n), yF: new Float32Array(n), hoehe: new Float32Array(n), lauf: new Float32Array(n) };
for (let i = 0; i < n; i++) { L.hoehe[i] = 16 * Math.min(1, Math.min(i, n - 1 - i) / 3); L.lauf[i] = L.hoehe[i] / Math.tan(75 * Math.PI / 180); }
for (const freiKa of [0.1, 750, 1500]) {
  const p = W.bindung({ gestein: 2, wandHoehe: 16, freiKa }); const b = K.build(p, 60, true, null, L); const k0 = K.gelaende(b.p, b.d).kueste(0);
  const dz = []; for (const k of b.schichten[0].kacheln) for (let v = 0; v < 33 * 33; v++) { const x = -k.P[v * 3], lf = lageF(L, x), yr = (k.P[v * 3 + 1] - lf.yF) / lf.h; if (lf.h < 4 || yr < 0.2 || yr > 0.8) continue; dz.push(-k.P[v * 3 + 2] - (k0 + lf.zF + lf.lauf * yr)); }
  dz.sort((a, c) => a - c); console.log(`freiKa ${freiKa}: p.t ${(p.t / 3.15576e10).toFixed(0)} ka · Fläche gegen die Gerade Median ${dz[dz.length >> 1].toFixed(2)} m, 5/95 % ${dz[Math.floor(dz.length * 0.05)].toFixed(1)}/${dz[Math.floor(dz.length * 0.95)].toFixed(1)} m · kueste(0) ${k0.toFixed(1)}`);
}
