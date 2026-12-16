// diag.cjs — die Schichten eines Welt-Orts: Dreiecke je Schicht bei naehe und 6·naehe, Welt-Stufe, Kante, Umriss.  node diag.cjs samen b l [naehe]
const M = require("./lade.cjs")(), W = M.WELT, K = W.KERN, ort = require("./ort.cjs");
const [samen, b, l, n] = process.argv.slice(2);
const w = ort(samen, +b, +l, n ? +n : undefined), p = W.bindung(w);
console.log("g" + w.gestein, "naehe", p.naehe, "wandHoehe", p.wandHoehe.toFixed(0), "neigung", p.wandNeigung.toFixed(0), "bankMedian", p.bankMedian, "kluft", p.kluftIndex);
const schicht = (bb) => { const z = {}; for (const k of bb.schichten.koerper) z["k." + k.form + k.stufe] = Math.round(k.netz.dreiecke * k.zahl / 1000); z.scharn = Math.round(bb.schichten.scharniere.dreiecke / 1000); z.flaeche = Math.round(bb.schichten.flaeche.dreiecke / 1000); if (bb.schichten.meer) z.meer = Math.round(bb.schichten.meer.dreiecke / 1000); z.gras = Math.round(bb.schichten.gras.zahl * bb.schichten.gras.form.dreiecke / 1000); return JSON.stringify(z) + " Σ " + (bb.zahl.dreiecke / 1e6).toFixed(2) + " Mio"; };
let t = Date.now();
const a = M.build ? null : null;
const b1 = K.build === undefined ? null : null;
const kb = require("./lade.cjs")().WELT.KERN; // dieselbe
const B1 = (function () { const L = require("./lade.cjs")(); return L; })();
const GB = B1.WELT.KERN;
const g1 = GB.build(p, p.naehe, false), g6 = GB.build(p, p.naehe * 6, false);
console.log("voll  n   ", schicht(g1)); console.log("voll  6n  ", schicht(g6));
const wS = GB.build(p, p.naehe, true); console.log("Welt-Stufe", schicht(wS), "pxS", wS.zahl.pxS.toFixed(3));
for (const L of GB.lehren(p)) if (!L.wahr) console.log("  FALSCH Kern", L.name, L.ist, L.soll);
for (const L of W.lehren(w)) if (!L.wahr) console.log("  FALSCH Welt", L.name, L.ist, L.soll);
console.log((Date.now() - t) + " ms");
