// Probe (Ergänzer moos-b 18.12.): reicht die EINE Grenze des Schirms (1,4 M) an der EINSTELLUNG überhaupt für 0,8 der Blätter UND der
// Sporophyten des Bilds (173 981 · 3 884, die Seite der Linie frei)? Teilungen Blatt:Sporophyt bei Hülle und Tropfen ≈ 0
const fs = require("fs"), path = require("path");
const S = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const schnitt = (s, a, e) => { const i = s.indexOf(a), j = s.indexOf(e, i); return s.slice(i, j + e.length); };
const { KERN, WELT } = new Function(schnitt(S, "// KERN-ANFANG", "// KERN-ENDE") + "\n" + schnitt(S, "// WELT-ANFANG", "// WELT-ENDE") + "\n; return { KERN, WELT };")(); // prettier-ignore
const E = WELT.EINSTELLUNG, d = E.ziel.map((z, i) => z - E.auge[i]), n = Math.hypot(...d);
for (const a of [0.62, 0.64, 0.66, 0.7]) {
  const G = 1.4e6 - 6000, b = { blatt: Math.round(G * a), sporophyt: Math.round(G * (1 - a)), huelle: 1, tropfen: 1 };
  const bau = KERN.build(Object.assign({}, E.p), 0.5864, true, { pos: E.auge.slice(), dir: d.map((x) => x / n), fov: E.fov, px: 1080, aspekt: 16 / 9, frei: true, budget: b });
  const k = bau.schichten.filter((s) => /kapseln/.test(s.name)).reduce((x, s) => x + s.anzahl, 0);
  console.log(`Blatt ${a}: Blätter ${bau.blaetter} (${(bau.blaetter / 173981).toFixed(2)}) · Sporophyten ${k} (${(k / 3884).toFixed(2)}) · ${(bau.dreiecke / 1e6).toFixed(3)} M`);
}
