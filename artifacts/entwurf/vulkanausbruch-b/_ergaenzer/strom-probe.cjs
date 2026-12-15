// Welche Saetze der Welt treffen die Lehren Stromlaenge / Saeule hier falsch? (Qf, X, aktiv, Laenge, Saeule) — ueber zehn Ausbrueche
const fs = require("fs"), path = require("path");
const wurzel = path.resolve(__dirname, "../../../..");
const s = fs.readFileSync(path.join(wurzel, "artifacts/entwurf/vulkanausbruch-b/index.html"), "utf8");
const cut = (a, e) => s.slice(s.indexOf(a), s.indexOf(e) + e.length);
const { KERN, WELT } = new Function(cut("// KERN-ANFANG", "// KERN-ENDE") + "\n" + cut("// WELT-ANFANG", "// WELT-ENDE") + "\n;return { KERN, WELT };")();
require(path.join(wurzel, "samen-core.js")); const P = require(path.join(wurzel, "planet-core.js")); require(path.join(wurzel, "gelaende-core.js"));
const plan = P.planetPlan(globalThis.__samenCore.EINGANG, P.PLANET_ERDE), S = P.planetScheibe(plan, 0), A = P.planetAnker(plan, 0, globalThis.__gelaendeCore.ortGesetz());
const liste = []; P.planetVulkane(S, A.breite, A.laenge, 20100, liste); const K = {};
const zeilen = [];
for (const v of liste) {
  P.planetKlima(S, v.breite * 180 / Math.PI, v.laenge * 180 / Math.PI, -1, K);
  let tg = 100;
  for (let i = 0; i < 11; i++) {
    const w = Object.assign({}, v, { g: 9.81, regenMm: K.niederschlagMm, jahr: 2018, weltTag: tg }), p = WELT.bindung(w), d = WELT.KERN.derive(p);
    for (const l of WELT.KERN.lehren(p)) if (!l.ok) zeilen.push(`${l.name} · art ${v.art} aktiv ${v.aktiv} alterMa ${v.alterMa.toFixed(2)} · rate ${p.rate.toPrecision(3)} Qf ${d.Qf.toPrecision(3)} X ${d.X.toFixed(3)} sio2 ${p.sio2.toFixed(1)} · L ${(d.Lstrom / 1000).toFixed(2)} km (R ${(d.R / 1000).toFixed(1)}) · Saeule ${d.Hsaeule.toFixed(0)} m · ${l.soll}`);
    tg = p.weltEndeTag + 1;
  }
}
const n = {}; for (const z of zeilen) { const k = z.split(" · ")[0]; n[k] = (n[k] || 0) + 1; }
console.log(n); for (const z of zeilen.filter((x) => x.startsWith("Strom")).slice(0, 16)) console.log(z);
