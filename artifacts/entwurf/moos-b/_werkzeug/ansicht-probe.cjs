// Bau je Typ und Ansicht mit dem Auge, das das Studio stellt (ohne Grafik): Dreiecke, Schichten, ms.
const fs = require('fs'); const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.slice(html.indexOf('// KERN-ANFANG'), html.indexOf('// KERN-ENDE'));
const K = new Function(src + '\nreturn {TYPEN,ANSICHTEN,derive,feld,build,einstellung};')();
const nurTyp = process.argv[2], nurAns = process.argv[3];
for (const n of Object.keys(K.TYPEN)) {
  if (nurTyp && n !== nurTyp) continue;
  const p = Object.assign({}, K.TYPEN[n]); const d = K.derive(p);
  for (const an of ['Einstellung', 'Davor knien', 'Lupe', 'Das Ganze']) {
    if (nurAns && an !== nurAns) continue;
    const A = an === 'Einstellung' ? K.einstellung(p) : K.ANSICHTEN[an];
    let sk = 1;
    if (an === 'Lupe') sk = Math.max(1, d.Hwerk / 0.03) > 3 ? Math.min(12, d.Hwerk / 0.05) : 1;
    else if (an !== 'Einstellung') sk = Math.max(1, Math.min(6, d.L / 0.85));
    const z = A.ziel.map((v) => v * sk); const hz = K.feld(p, z[0], z[2]).hoehe;
    const ax = A.auge[0] * sk, az = A.auge[2] * sk; const ha = K.feld(p, ax, az).hoehe;
    if (A.aufFlaeche !== undefined) z[1] = hz + A.aufFlaeche; else if (an !== 'Einstellung') z[1] = Math.max(z[1], hz * 0.6 + A.ziel[1] * sk);
    const ay = an === 'Einstellung' ? A.auge[1] : Math.max(A.auge[1] * sk, Math.max(ha, hz) + A.auge[1] * sk * 0.5);
    const dir = [z[0] - ax, z[1] - ay, z[2] - az]; const l = Math.hypot(...dir); dir.forEach((v, i) => (dir[i] = v / l));
    const auge = { pos: [ax, ay, az], dir, fov: A.fov, aspekt: 16 / 9, px: 1080, qualitaet: 1, budget: { blatt: 2.4e6, huelle: 4e5, tropfen: 6000 }, schnitt: null };
    const t0 = Date.now(); const bau = K.build(p, 1, false, auge); const ms = Date.now() - t0;
    console.log(n.padEnd(18), an.padEnd(12), 'auge', auge.pos.map((v) => v.toFixed(3)).join(','), 'abst', l.toFixed(3), '|', (bau.dreiecke / 1e6).toFixed(2) + 'M', bau.schichten.map((s) => s.name + ':' + (s.anzahl || (s.index ? s.index.length / 3 : 0))).join(' '), ms + 'ms');
  }
}
