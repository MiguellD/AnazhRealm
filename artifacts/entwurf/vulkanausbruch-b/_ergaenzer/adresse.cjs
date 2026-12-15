// Drei Vulkane der Welt (Strato, Kegel, Schild) als Adresse des Studios: p = WELT.bindung(Eintrag von planetVulkane). Schreibt nichts.
const fs = require("fs"), path = require("path");
const wurzel = process.argv[2];
const s = fs.readFileSync(path.join(wurzel, "artifacts/entwurf/vulkanausbruch-b/index.html"), "utf8");
const { KERN, WELT } = new Function(s.slice(s.indexOf("// KERN-ANFANG"), s.indexOf("// WELT-ENDE") + 12) + "\n;return { KERN, WELT };")();
require(path.join(wurzel, "samen-core.js"));
const P = require(path.join(wurzel, "planet-core.js"));
const plan = P.planetPlan(globalThis.__samenCore.EINGANG, P.PLANET_ERDE), S = P.planetScheibe(plan, 0);
require(path.join(wurzel, "gelaende-core.js"));
const A = P.planetAnker(plan, 0, globalThis.__gelaendeCore.ortGesetz());
const liste = []; P.planetVulkane(S, A.breite, A.laenge, 20100, liste);
const K = {};
const Z = liste.map((v) => { P.planetKlima(S, v.breite * 180 / Math.PI, v.laenge * 180 / Math.PI, -1, K); const w = Object.assign({}, v, { g: plan.koerper.g, regenMm: K.niederschlagMm, stunde: 15 }); const p = WELT.bindung(w); return { v, p, d: KERN.derive(p) }; });
const mitte = (a) => a.sort((x, y) => x.d.H - y.d.H)[a.length >> 1];
const wahl = { strato: mitte(Z.filter((z) => z.v.art === 1 && z.d.wStrato > 0.6)), kegel: mitte(Z.filter((z) => z.v.art === 1 && z.d.wKegel > 0.6)), schild: mitte(Z.filter((z) => z.v.art === 2 && z.v.alterMa < 3)) };
for (const [n, z] of Object.entries(wahl)) {
  const q = KERN.PARAMETER.map((x) => x.name + "=" + (+z.p[x.name].toPrecision(6))).join("&");
  console.log(n + " id " + z.v.id + " alterMa " + z.v.alterMa.toFixed(2) + " H " + z.d.H.toFixed(0) + " R " + z.d.R.toFixed(0) + " X " + z.d.X.toFixed(2) + "\n  ?" + q);
}
