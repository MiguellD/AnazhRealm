// Laeuft build(p, naehe, nurWerk) in node? (die Welt baut mit nurWerk = true, feld-dsl.js _entwurfBauen)
const fs = require("fs"), path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const cut = (a, e) => s.slice(s.indexOf(a), s.indexOf(e) + e.length);
const M = new Function(cut("// KERN-ANFANG", "// KERN-ENDE") + "\n" + cut("// WELT-ANFANG", "// WELT-ENDE") + "\n;return { KERN, WELT };")();
const p = M.KERN.grundwerte("fuego"); p.buehne = 0;
const t0 = process.hrtime.bigint();
const b = M.KERN.build(p, { pix: 0.0006 }, true);
console.log("build ms", Number(process.hrtime.bigint() - t0) / 1e6, "dreiecke", b.dreiecke, Object.keys(b.schichten));
