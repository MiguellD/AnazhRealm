// DER NERV der Felswand: 500 Sätze der Welt (Gestein 1..7 × Klima × Ort × Uhr aus der Saat, rein) durch WELT.bindung → alle Lehren
// (Bindung UND Kern) und die Form (derive): H ≤ H_c, β, Halde. Dazu die Achsen, die nur build/sonne bewegen (exposition, tagImJahr, stunde).
const fs = require('fs'), path = require('path');
const S = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const M = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE') + '\nreturn { KERN, WELT };')();
const { KERN: K, WELT: W } = M;
const h = (i, k) => { let x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
let n = 0, falsch = 0; const je = {};
for (let i = 0; i < 500; i++) {
  const w = { gestein: 1 + (i % 7), saat: 1 + Math.floor(h(i, 1) * 99998), breite: -70 + 140 * h(i, 2), wandHoehe: 10 * Math.pow(150, h(i, 3)),
    exposition: 360 * h(i, 4), regenMm: 4000 * Math.pow(h(i, 5), 2), hoeheNN: -50 + 4500 * h(i, 6), freiKa: 0.5 * Math.pow(4000, h(i, 7)),
    zeitKa: i % 5 === 0 ? 22 * h(i, 8) : 0, tagImJahr: 365 * h(i, 9), stunde: 24 * h(i, 10), abfuhr: 0.0001 * Math.pow(5000, h(i, 11)), typ: i % 50 === 0 ? 'Mars-Canyon' : 'Ort' };
  const tm = -25 + 50 * h(i, 12); w.tSommer = tm + 4 + 12 * h(i, 13); w.tWinter = tm - 4 - 12 * h(i, 13);
  const p = W.bindung(w);
  for (const l of [...W.lehren(w), ...K.lehren(p).map((l) => ({ name: 'Kern: ' + l.name, wahr: l.ok, ist: l.ist, soll: l.soll }))]) {
    n++; if (!l.wahr) { falsch++; (je[l.name] = je[l.name] || []).push(`g${w.gestein} ${l.ist} (Soll ${l.soll})`); }
  }
}
console.log(`Nerv: 500 Sätze · Lehren ${n - falsch} von ${n} wahr · falsch ${falsch}`);
for (const k in je) console.log(`  FALSCH ${k}: ${je[k].length}× — z. B. ${je[k].slice(0, 3).join(' | ')}`);
// Achsen, die derive nicht bewegt: die Sonne des Kerns (zeichne/bewege lesen sie)
const w0 = {}; for (const g of W.GROESSEN) w0[g.name] = g.wert;
const s0 = K.sonne(W.bindung(w0));
for (const [k, v] of [['exposition', 260], ['tagImJahr', 172], ['stunde', 9]]) { const s = K.sonne(W.bindung({ ...w0, [k]: v })); console.log(`  ${k} → Sonne im Werk Δ ${Math.hypot(s[0] - s0[0], s[1] - s0[1], s[2] - s0[2]).toFixed(3)} (Höhe ${(Math.asin(s0[1]) * 57.3).toFixed(1)}° → ${(Math.asin(s[1]) * 57.3).toFixed(1)}°)`); }
// Nähe: build am Auge 2 000 m ↔ 60 m (Kacheln und Dreiecke)
for (const z of [2000, 300, 60]) { const b = K.build(W.bindung(w0), 400, true, { pos: [0, 1.7, z], dir: [0, 0.16, -0.99], fov: 35, px: 1080 }); console.log(`  Nähe Auge ${z} m → ${b.schichten[0].kacheln.length} Kacheln · ${Math.round(b.dreiecke).toLocaleString('de')} Dreiecke`); }
