// Der Vertrag der Lage (build 5. Argument): drei Verläufe der Welt, je Verlauf Haut an hoehe(x) + yF(x), Enden, Dreiecke, structuredClone
const fs = require('fs'), path = require('path'); const S = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const { KERN: K, WELT: W } = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE') + '\nreturn {KERN: Object.assign({}, KERN, { __lageF: lageF }),WELT};')();
const dx = 4;
const verlauf = (name, laenge, hMax, zF, hoehe) => { const n = Math.round(laenge / dx) + 1, x0 = -laenge / 2; const L = { x0, dx, n, zF: new Float32Array(n), yF: new Float32Array(n), hoehe: new Float32Array(n) };
  for (let i = 0; i < n; i++) { const x = x0 + i * dx, r = Math.min(i, n - 1 - i); L.zF[i] = zF(x); L.yF[i] = 0.05 * x; L.hoehe[i] = hoehe(x) * Math.min(1, r / 3); } L.lauf = Float32Array.from(L.hoehe, (h) => h / Math.tan(75 * Math.PI / 180)); return { name, L, hMax }; };
const V = [
  verlauf('gerade 80 × 16 m', 80, 16, () => 0, () => 16),
  verlauf('Bogen 80 × 16 m, 12 m Versatz', 80, 16, (x) => 12 * (1 - (x / 40) ** 2), () => 16),
  verlauf('300 × 132 m, Scharte auf halber Höhe', 300, 132, () => 0, (x) => (Math.abs(x) < 12 ? 66 : 132)),
];
{ // der vierte Verlauf: der Kern der Welt (platz3 gelaende-core wandOrtVerlauf) an einer gebogenen Stufe von 16 m, 80 m lang, 12 m Versatz — die Gestalt der Wand an reise 28 148
  const GK = require('C:/Users/micha/AnazhRealm-platz3/scripts/lib/welt-boot.cjs').studioKern('gelaende-core.js', '__gelaendeCore');
  const hf = (x) => (x < 10 ? 0 : x > 15 ? 16 : ((x - 10) / 5) * 16), bogen = (x, z) => (Math.abs(z) > 40 ? 0 : hf(x - 12 * (1 - Math.cos(z / 40))));
  const L = GK.wandOrtVerlauf(bogen, { xF: 10, zF: 0, yF: 0, xK: 15, zK: 0, hoehe: 16, richtung: Math.PI / 2 });
  if (!L.lauf) L.lauf = Float32Array.from(L.hoehe, (h) => h / Math.tan(72 * Math.PI / 180)); V.push({ name: 'Kern der Welt wandOrtVerlauf (Bogen 80 × 16 m, n ' + L.n + ', zF ' + Math.min(...L.zF).toFixed(1) + '…' + Math.max(...L.zF).toFixed(1) + ' m)', L, hMax: 16 });
}
const lageF = (L, x) => K.__lageF(L, x);
for (const { name, L, hMax } of V) {
  const w = { gestein: 2, breite: 47, tSommer: 16, tWinter: -2, regenMm: 900, zeitKa: 0, wandHoehe: hMax };
  for (let j = 0; j < 3; j++) w.wandHoehe *= hMax / K.derive(W.bindung(w)).hoehe;
  const p = W.bindung(w);
  const t0 = Date.now(); const bau0 = K.build(p, 60, true, null, L); const ms = Date.now() - t0;
  let bau; try { bau = structuredClone(bau0); } catch (e) { console.log(name, 'structuredClone RISS', e.message); continue; }
  const H = bau.schichten.find((s) => s.name === 'haut'), De = bau.schichten.find((s) => s.name === 'haut-decke');
  const x1 = L.x0 + (L.n - 1) * L.dx; let jenseits = 0, ueber = 0, n = 0; const top = new Map();
  for (const k of H.kacheln) for (let v = 0; v < k.P.length / 3; v++) { const x = -k.P[v * 3], y = k.P[v * 3 + 1]; if (!(x || y || k.P[v * 3 + 2])) continue; n++; if (x < L.x0 - 1e-3 || x > x1 + 1e-3) jenseits++; const lf = lageF(L, x); if (y > lf.h + lf.yF + 1) ueber++; const b = Math.round(x); top.set(b, Math.max(top.has(b) ? top.get(b) : -1e9, y - lf.h - lf.yF)); }
  const k0 = K.gelaende(bau.p, bau.d).kueste(0), dz = []; for (const k of H.kacheln) for (let v = 0; v < 33 * 33; v++) { const x = -k.P[v * 3], lf = lageF(L, x); const yr = (k.P[v * 3 + 1] - lf.yF) / lf.h; if (lf.h < 4 || yr < 0.2 || yr > 0.8) continue; dz.push(-k.P[v * 3 + 2] - (k0 + lf.zF + lf.lauf * yr)); } dz.sort((a, b) => a - b); const q = (f) => (dz.length ? dz[Math.floor(dz.length * f)].toFixed(1) : "-");
  let unter = 0, bins = 0; const zeig = []; for (const [b, d] of top) { if (lageF(L, b).h < 2) continue; bins++; if (d < -1) { unter++; if (zeig.length < 6) zeig.push(b + ":" + d.toFixed(1)); } } if (process.env.ZEIG) console.log(zeig.join(" "), H.kacheln.map((k) => k.key).join(" "), K.derive(p).hoehe, K.derive(p).H);
  const tri = H.kacheln.length * H.index.length / 3, triS = bau.schichten.filter((s) => s.art === 'schar' && !s.dynamisch).reduce((a, s) => a + (s.inst.length / 8) * s.geo.I.length / 3, 0);
  console.log(`${name}: Ecken ${n} · über hoehe+yF > 1 m ${ueber} · Kante unter hoehe+yF > 1 m in ${unter} von ${bins} Metern · jenseits der Enden ${jenseits} · Haut ${H.kacheln.length} Kacheln ${tri} Dr. (+ Tiefe = ${2 * tri}) · Decke ${De.kacheln.length} · Scharen ${triS} Dr. · Fläche gegen die Gerade Fuß→Kopf (20–80 % der Höhe): Median ${q(0.5)} m, 5/95 % ${q(0.05)}/${q(0.95)} m · structuredClone ja · ${ms} ms`);
}
const p0 = W.bindung({}); const b0 = K.build(p0, 60, true, null, null); console.log(`lage = null: Haut ${b0.schichten[0].kacheln.length} Kacheln, Decke ${b0.schichten[1].kacheln.length} (wie heute)`);
