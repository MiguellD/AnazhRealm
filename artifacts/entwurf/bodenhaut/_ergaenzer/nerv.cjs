// DER NERV der Bodenhaut: 500 Sätze der Welt (Gestein × Klima × Ort × Kultur × Alter × Uhr aus der Saat, rein) durch WELT.bindung →
// alle Lehren (Bindung UND Kern), die Form (derive: Deckung, Höhe, Strauch), dazu build an drei Augen und Sprung ↔ kalt der Uhr.
// Aufruf: node artifacts/entwurf/bodenhaut/_ergaenzer/nerv.cjs
const fs = require('fs'), path = require('path');
const S = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const M = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE') + '\nreturn { KERN, WELT };')();
const { KERN: K, WELT: W } = M;
const h = (i, k) => { let x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const GEST = W.GROESSEN.find((g) => g.name === 'gestein').werte, KULT = W.GROESSEN.find((g) => g.name === 'kultur').werte;
let n = 0, falsch = 0, wirft = 0; const je = {}, form = { C: [], H: [], strauch: 0, nan: 0 };
const saetze = [];
for (let i = 0; i < 500; i++) {
  const mars = i % 50 === 0;
  const w = { gestein: GEST[i % GEST.length], ortSaat: 1 + Math.floor(h(i, 1) * 9998), niederschlagMm: mars ? 0 : 3000 * Math.pow(h(i, 2), 1.6),
    tJahrC: mars ? -60 : -25 + 55 * h(i, 3), sommerAnteil: h(i, 4), windMs: 12 * h(i, 5) * h(i, 5), hoeheM: 5000 * Math.pow(h(i, 6), 2),
    g: mars ? 3.71 : 9.81, bodenDruckKPa: mars ? 0.6 : null, trockenMonate: null, feuerA: null, kultur: KULT[Math.floor(h(i, 7) * KULT.length)],
    alterA: i % 7 === 0 ? 0.05 + 3 * h(i, 8) : null, saison: h(i, 9), stunde: h(i, 10) };
  if (w.bodenDruckKPa == null) w.bodenDruckKPa = 101.3 * Math.exp(-w.hoeheM / 8434);
  saetze.push(w);
  try {
    const p = W.bindung(w);
    for (const l of [...W.lehren(w), ...K.lehren(p).map((l) => ({ name: 'Kern: ' + l.name, wahr: l.ok !== undefined ? l.ok : l.wahr, ist: l.ist, soll: l.soll }))]) {
      n++; if (!l.wahr) { falsch++; (je[l.name] = je[l.name] || []).push(`${w.gestein} P${w.niederschlagMm.toFixed(0)} T${w.tJahrC.toFixed(0)} ${l.ist} (Soll ${l.soll})`); }
    }
    const d = K.derive(p);
    if (![d.C, d.H, d.strauchAnteil].every(Number.isFinite)) form.nan++;
    form.C.push(d.C); form.H.push(d.H); if (d.strauchAnteil > 0.05) form.strauch++;
  } catch (e) { wirft++; (je['WIRFT'] = je['WIRFT'] || []).push(String(e.message).slice(0, 90)); }
}
const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(f * (s.length - 1))]; };
console.log(`Nerv: 500 Sätze der Welt · Lehren ${n - falsch} von ${n} wahr · falsch ${falsch} · wirft ${wirft}`);
for (const k in je) console.log(`  FALSCH ${k}: ${je[k].length}× — z. B. ${je[k].slice(0, 3).join(' | ')}`);
console.log(`  Form: Deckung C 5/50/95 % ${q(form.C, 0.05).toFixed(2)} / ${q(form.C, 0.5).toFixed(2)} / ${q(form.C, 0.95).toFixed(2)} · Horst-Höhe ${q(form.H, 0.05).toFixed(2)} / ${q(form.H, 0.5).toFixed(2)} / ${q(form.H, 0.95).toFixed(2)} m · Strauch > 5 % in ${form.strauch} Sätzen · NaN ${form.nan}`);
// build an drei Augen (Nähe): Teile und Dreiecke
const w0 = {}; for (const g of W.GROESSEN) w0[g.name] = g.wert;
const p0 = W.bindung(w0);
for (const z of [2, 30, 300]) { const t = Date.now(), b = K.build(p0, 400, true, { pos: [0, z, 0], dir: [0, -0.3, -0.95], fov: 44, px: 1080 }); console.log(`  build Auge ${z} m → ${b.schichten.map((s) => s.name).join(', ')} · ${Math.round(b.dreiecke).toLocaleString('de')} Dreiecke · ${Date.now() - t} ms`); }
// PFLICHT 3 — Sprung ↔ kalt: die Uhr springt um 6 h (stunde + 0,25); derselbe Satz kalt bei der neuen Uhr gebunden muss byte-gleich bauen
const sig = (b) => { let s = 0, k = 0; for (const L of b.schichten) { const arrs = L.instanz ? [L.instanz.matrizen, ...Object.values(L.instanz.daten || {})] : [L.position]; for (const a of arrs) if (a) for (let i = 0; i < a.length; i += 97) { s += a[i] * (1 + (k++ % 7)); } } return s; };
let ungleich = 0;
for (let i = 0; i < 20; i++) {
  const w = saetze[i * 25];
  const p = W.bindung(w);
  const pS = W.bindung({ ...w, stunde: (w.stunde + 0.25) % 1 }); // nach dem Sprung (die Welt reicht die neue Stunde)
  K.build(p, 400, true, { pos: [0, 1.7, 0], dir: [0, -0.2, -0.98], fov: 44, px: 1080 }); // der Bau vor dem Sprung (Gedächtnis darf nichts halten)
  const nach = K.build(pS, 400, true, { pos: [0, 1.7, 0], dir: [0, -0.2, -0.98], fov: 44, px: 1080 });
  const kalt = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE') + '\nreturn { KERN, WELT };')();
  const kb = kalt.KERN.build(kalt.WELT.bindung({ ...w, stunde: (w.stunde + 0.25) % 1 }), 400, true, { pos: [0, 1.7, 0], dir: [0, -0.2, -0.98], fov: 44, px: 1080 });
  if (sig(nach) !== sig(kb) || nach.dreiecke !== kb.dreiecke) ungleich++;
  const tS = K.derive(pS).t, tK = kalt.KERN.derive(kalt.WELT.bindung({ ...w, stunde: (w.stunde + 0.25) % 1 })).t;
  if (tS !== tK) ungleich++;
}
console.log(`  Sprung 6 h ↔ kalt bei der neuen Uhr: 20 Sätze · ungleich ${ungleich}`);
