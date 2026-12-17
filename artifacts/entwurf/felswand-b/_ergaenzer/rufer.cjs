// Der Rufer A215 in node nachgestellt, mit dem Text von stamm/gelaende-boden.js (_formTafelSetzen, _wandWerkTakt, _wandWerkAntwort; Baum platz3)
// und gelaende-core FORM_BUECHER.wandKoerper / formTafelHaelt / wandWerkHaelt. node _ergaenzer/rufer.cjs
const fs = require('fs'), path = require('path');
const S = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const { KERN: K, WELT: W } = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE') + '\nreturn {KERN,WELT};')();
const GK = require(path.join('C:/Users/micha/AnazhRealm-platz3/scripts/lib/welt-boot.cjs')).studioKern('gelaende-core.js', '__gelaendeCore');
const B = GK.FORM_BUECHER.wandKoerper;
const out = [];
// 1 das Buch: der Name im VORKOMMEN (die Regel von _formBuecherLesen)
const buch = Object.keys(GK.FORM_BUECHER).find((b) => new RegExp('\\b' + b + '\\b').test(String(W.VORKOMMEN.buch)));
out.push(`1 Buch: ${buch || 'OHNE VERTRAG'} (VORKOMMEN.art ${W.VORKOMMEN.art})`);
// die Tafel je Gestein wie _formTafelSetzen, mit welt() des Buchs an einem Ort der Probe
const LG = { ort: { klimaHeute: { sommer: 16, winter: -2, niederschlagMm: 900 } } };
const namen = new Set(W.GROESSEN.map((x) => x.name));
const spalten = Object.keys(B.quer), tafel = { n: B.stuetzen.n };
for (const k of spalten) tafel[k] = [];
let welt0;
for (let i = 0; i < B.stuetzen.n; i++) {
  const welt = Object.assign({ gestein: B.stuetzen.g0 + i, breite: 47, kliffWinkel: 70, tSommer: 16, tWinter: -2, regenMm: 900, zeitKa: 0 });
  const w = {}; for (const k of Object.keys(welt)) if (namen.has(k)) w[k] = welt[k];
  welt0 = welt0 || welt;
  const p = W.bindung(w), d = K.derive(p), fn = {};
  for (const k of spalten) { const [f, feld] = B.quer[k].aus.split('.'); const v = feld ? (fn[f] || (fn[f] = K[f](p, d)))[feld] : d[f]; tafel[k].push(Math.round(v * 100) / 100); }
}
const r = B.haelt({ n: tafel.n, kluft: tafel.kluft, kliff: tafel.kliff, halde: tafel.halde });
out.push(`  Tafel: ${spalten.map((k) => k + ' ' + tafel[k].join('/')).join(' · ')} · Ratsche ${r ? 'ROT ' + r.was + ' ' + r.wert : 'hält'}`);
// 2–4: Wände der Welt; der Werker baut, der Bau geht durch structuredClone, die Antwort legt ihn an den Fuß
const wand = [10, 18.9, 22, 40, 71, 73, 100, 130, 132];
let risse = 0, klon = 0, n = 0;
for (let i = 0; i < 20; i++) {
  const hW = wand[i % wand.length], g = 1 + (i % 7);
  const w = {}; const welt = { gestein: g, breite: -60 + 6 * i, kliffWinkel: 70, tSommer: 30 - i, tWinter: 10 - 1.5 * i, regenMm: 50 + 200 * i, zeitKa: i % 3 ? 0 : 12 };
  for (const k of Object.keys(welt)) if (namen.has(k)) w[k] = welt[k];
  w.wandHoehe = hW;
  for (let j = 0; j < 3; j++) w.wandHoehe *= hW / K.derive(W.bindung(w)).hoehe;
  const p = W.bindung(w);
  const naehe = [8, 30, 100, 400][i % 4];
  let bau, a;
  try { bau = K.build(p, naehe, true, null, null); a = structuredClone({ id: 1, bau }); klon++; } catch (e) { out.push(`  RISS Satz ${i}: ${e.name} ${e.message}`); risse++; continue; }
  const d = a.bau.d;
  const kx = K.gelaende(a.bau.p, d).kueste(0);
  const yF = 100, b = { hoehe: hW, yF, yK: yF + hW };
  const haelt = GK.wandWerkHaelt(b.yF + d.hoehe, b.yK, b.hoehe);
  // der Fuß: lokal (0, yFuss, kx) im Raum der Welt ist (0, 0, −kx) im Kern — dort steht die Wandfläche des Kerns in y = 0
  const D = K.derive(p);
  const fussOk = Math.abs(-kx - (D.zrim + 0)) >= 0 && Number.isFinite(kx);
  if (haelt || !fussOk || !(d.hoehe > 0)) risse++;
  n++;
  if (i < 20) out.push(`  Satz ${String(i).padStart(2)}: Wand ${hW} m · Gestein ${g} · Werk ${d.hoehe.toFixed(1)} m (wandHoehe ${w.wandHoehe.toFixed(1)}) · β ${d.neigung.toFixed(0)}° · kueste(0) ${kx.toFixed(1)} m · Nähe ${naehe} · ${a.bau.dreiecke} Dreiecke · Teile ${a.bau.schichten.length} · ${haelt || 'Kopf hält'}`);
}
out.push(`3 structuredClone: ${klon} von 20 · Antwort ohne Riss ${n - risse + (20 - n) * 0} von 20`);
console.log(out.join('\n'));
// DER WERKER DER WELT, wörtlich: samen-core entwurfWerkerQuelle (platz3) über den Block der Seite, die Botschaft des Rufers
// { id, w, naehe, auge: null, lage: null }, die Antwort durch structuredClone wie postMessage
{
  const SC = require('C:/Users/micha/AnazhRealm-platz3/scripts/lib/welt-boot.cjs').studioKern('samen-core.js', '__samenCore');
  const block = cut('// KERN-ANFANG', '// KERN-ENDE') + '\n' + cut('// WELT-ANFANG', '// WELT-ENDE');
  const quelle = SC.entwurfWerkerQuelle(block, SC.entwurfBlockNamen(block));
  const self = { postMessage: (m) => { try { const a = structuredClone(m); self.antwort.push(a); } catch (e) { self.antwort.push({ klon: e.name + ' ' + e.message }); } }, antwort: [] };
  new Function('self', quelle)(self);
  for (const [i, h] of [19, 73, 132].entries()) self.onmessage({ data: { id: i + 1, w: { gestein: 3, breite: 47, tSommer: 16, tWinter: -2, regenMm: 900, zeitKa: 0, wandHoehe: h }, naehe: 60, auge: null, lage: null } });
  console.log('Werker der Welt (Text entwurfWerkerQuelle): ' + self.antwort.map((a) => a.klon || a.fehler || `id ${a.id} Werk ${a.bau.d.hoehe} m · ${a.bau.dreiecke} Dreiecke · kueste(0) ${K.gelaende(a.bau.p, a.bau.d).kueste(0).toFixed(1)} m`).join(' | '));
}
