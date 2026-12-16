// Kern in node: Block zwischen KERN-ANFANG und KERN-ENDE schneiden, ausführen, messen.
const fs = require('fs'); const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('// KERN-ANFANG'), b = html.indexOf('// KERN-ENDE');
const src = html.slice(a, b);
const K = new Function(src + '\nreturn {PARAMETER,TYPEN,ANSICHTEN,derive,feld,build,lehren,erklaere,wetter,regenSuche,JAHR,TAG,STUNDE};')();
const modus = process.argv[2] || 'alles';
if (modus === 'alles' || modus === 'bau') {
  for (const n of Object.keys(K.TYPEN)) {
    const p = K.TYPEN[n]; const d = K.derive(p);
    const line = [n.padEnd(16), 'G', (d.G * 1000).toFixed(1), 'mm/a  L', d.L.toFixed(3), 'H', (d.Hwerk * 1000).toFixed(1), 'mm  nass', d.nass.toFixed(2), 'tau', d.tauTrock.toFixed(1), 'h'];
    for (const nh of [0.05, 0.3, 1]) {
      const t0 = performance.now(); const bau = K.build(p, nh); const ms = performance.now() - t0;
      line.push(`| n${nh}: ${(bau.dreiecke / 1e6).toFixed(2)}M tri ${bau.blaetter} bl ${bau.schichten.length} sch ${ms.toFixed(0)}ms`);
    }
    console.log(line.join(' '));
  }
}
if (modus === 'alles' || modus === 'lehren') {
  const L = K.lehren(K.TYPEN['Hornzahnmoos']);
  let w = 0; for (const l of L) { if (l.wahr) w++; console.log((l.wahr ? 'WAHR ' : 'FALSCH') + ' ' + l.name + ': ist ' + l.ist + ' ' + l.einheit + ' soll ' + l.soll); }
  console.log('lehren', w, 'von', L.length, 'wahr');
}
if (modus === 'regen') {
  // Suche die Einstellung: Ende Mai, Jahr 6, Regen endet 19:00–19:45
  const p = Object.assign({}, K.TYPEN['Hornzahnmoos']);
  for (let saat = 1; saat < 40; saat++) {
    p.saat = saat;
    for (let tag = 6 * 365 + 55; tag < 6 * 365 + 75; tag++) {
      const t0 = tag * 86400 + 12 * 3600 - 6 * 3600; // 12:00 dieses Tages
      const r = K.regenSuche(p, t0, 1, 1);
      if (!r) continue;
      const hEnde = ((r.ende / 3600 + 6) % 24);
      if (r.ende < t0 + 12 * 3600 && hEnde > 19.0 && hEnde < 19.6) {
        const t = r.ende + 25 * 60; const w = K.wetter(p, t);
        console.log('saat', saat, 'tag', tag, 'ende', hEnde.toFixed(2), 't', Math.round(t), 'W', w.W.toFixed(2), 'O', w.O.toFixed(2));
      }
    }
  }
}
