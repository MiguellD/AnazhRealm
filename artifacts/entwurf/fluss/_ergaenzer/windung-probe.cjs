// Probe: Windung des Kerns (Mäander-Geschichte) gegen Schumm, über Alter und Ufer-Bewuchs, an einem Satz der Welt. Schreibt nichts.
const fs = require("fs"), path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { WELT } = new Function(s.slice(s.indexOf("// KERN-ANFANG"), s.indexOf("// WELT-ENDE") + 12) + "\n;return { KERN, WELT };")();
const K = WELT.KERN;
const w0 = { einzugKm2: 2.56, gefaelle: 0.0076, kornM: 0.09, auenM: 40, saat: 77 };
for (const decke of [1, 0.6]) for (const landnutzung of [0, 1]) for (const alterA of [300, 800, 1500, 3000]) {
  const p = WELT.bindung({ ...w0, decke, landnutzung, alterA }), d = K.derive(p), L = K.lehren(p);
  const z = (n) => { const l = L.find((x) => x.name.startsWith(n)); return l ? (typeof l.ist === "number" ? l.ist.toFixed(2) : l.ist) + (l.wahr ? "" : "!") : "—"; };
  console.log(`decke ${decke} Nutzung ${landnutzung} Alter ${alterA} a · veg ${p.veg.toFixed(2)} b ${d.b.toFixed(2)} M ${p.M.toFixed(1)} sinT ${d.sinT.toFixed(2)} · Windung ${z("Windung")} λ ${z("Mäander-W")} rc ${z("Krümmung")} Fr ${z("Froude")}`);
}
