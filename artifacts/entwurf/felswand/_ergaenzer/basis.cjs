const M = require("./lade.cjs")();
// Halt 1: p aus PARAMETER allein (wert null)
const roh = {}; for (const q of M.PARAMETER) roh[q.name] = q.wert;
console.log("null-Werte", M.PARAMETER.filter(q => q.wert === null).length, "von", M.PARAMETER.length);
try { const L = M.lehren(roh); console.log("lehren(roh) wirft nicht:", L.filter(l => l.wahr).length, "von", L.length); } catch (e) { console.log("lehren(roh) WIRFT", e.message); }
for (let g = 0; g < 7; g++) {
  const p = M.szene({ gestein: g });
  let t = Date.now(); const b = M.build(p, p.naehe); const tb = Date.now() - t;
  const S = b.schichten, kt = S.koerper.reduce((a, q) => a + q.netz.dreiecke * q.zahl, 0);
  t = Date.now(); const b2 = M.build(p, 0.5); const tn = Date.now() - t;
  t = Date.now(); const L = M.lehren(p); const tl = Date.now() - t;
  console.log(`g${g} naehe ${p.naehe} bau ${tb} ms · Nähe 0.5 ${tn} ms · Dreiecke ${(b.zahl.dreiecke/1e6).toFixed(2)} M (Körper ${(kt/1e6).toFixed(2)} Scharn ${(S.scharniere.dreiecke/1e6).toFixed(2)} Fläche ${(S.flaeche.dreiecke/1e6).toFixed(2)} Meer ${S.meer ? (S.meer.dreiecke/1e6).toFixed(2) : 0} Gras ${(S.gras.zahl*S.gras.form.dreiecke/1e6).toFixed(2)}) · lehren ${tl} ms ${L.filter(l=>l.wahr).length}/${L.length} ` + L.filter(l => !l.wahr).map(l => "FALSCH " + l.name + " ist " + l.ist).join(" | "));
}
