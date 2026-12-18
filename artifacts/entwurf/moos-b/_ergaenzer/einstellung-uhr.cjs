// Probe (Ergänzer moos-b 18.12., Mangel 2): nach einem SPRUNG der Welt-Uhr (+2, +50, +300 a) steht die Einstellung so, wie sie dort kalt
// gerechnet stünde (Satz 8). Warm: EIN Kern, der vorher am alten Tag rechnete; kalt: ein frisch geladener Kern je Tag.
//   node artifacts/entwurf/moos-b/_ergaenzer/einstellung-uhr.cjs [seite.html]
const fs = require("fs"), path = require("path");
const S = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "index.html"), "utf8");
const schnitt = (s, a, e) => { const i = s.indexOf(a), j = s.indexOf(e, i); return s.slice(i, j + e.length); };
const lade = () => new Function(schnitt(S, "// KERN-ANFANG", "// KERN-ENDE") + "\n" + schnitt(S, "// WELT-ANFANG", "// WELT-ENDE") + "\n; return { KERN, WELT, einstellung };")(); // prettier-ignore
const warm = lade();
// die Welt am Ort des Bogens (−1824 −608): die Vorgaben der GROESSEN, die Uhr springt
const w0 = {}; for (const g of warm.WELT.GROESSEN) w0[g.name] = g.wert;
const txt = (e) => [...e.auge, ...e.ziel].map((x) => x.toFixed(4)).join(" ");
let gut = 0; const tage = [0, 2, 50, 300].map((a) => Math.round(a * 365.25));
for (let i = 0; i < tage.length; i++) {
  const w = Object.assign({}, w0, { weltTag: (w0.weltTag || 0) + tage[i] });
  const pw = warm.WELT.bindung(w), ew = warm.einstellung(pw);
  const kalt = lade(), ek = kalt.einstellung(kalt.WELT.bindung(w));
  const gleich = txt(ew) === txt(ek);
  if (i > 0 && gleich) gut++;
  console.log(`Uhr +${(tage[i] / 365.25).toFixed(0)} a · t ${pw.t.toFixed(3)} · warm ${txt(ew)} · kalt ${txt(ek)} · ${gleich ? "gleich" : "ALT"}`);
}
console.log(`Sprünge der Uhr, nach denen die Einstellung neu steht: ${gut} von ${tage.length - 1}`);
