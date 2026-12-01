// Emulation der Station mensch.kopplung.leib S2 (GENOM_AN) in node: die Klassen des Stamms (bau-teile, koerper-leib) an EINEM Wirt,
// der Anker je Saat aus planet-core planetAnker am Ort-Gesetz (wie voxel-worker planetAnker). Argument 3: mit Breite (Kandidat) oder ohne.
const fs = require("fs"), vm = require("vm"), R = process.argv[2], N = +process.argv[3] || 200, MIT = process.argv[4] === "mit";
global.window = globalThis; global.self = globalThis;
require(R + "/koerper-core.js"); require(R + "/planet-core.js"); require(R + "/gelaende-core.js"); globalThis.__weltLicht = { BUEHNE_BAHN: { breite: Math.atan(0.4 * Math.SQRT1_2) } };
const src = ["stamm/bau-teile.js", "stamm/koerper-leib.js"].map((f) => fs.readFileSync(R + "/" + f, "utf8"));
const ctx = vm.createContext(globalThis);
class AnazhRealm {}
globalThis.AnazhRealm = AnazhRealm; globalThis._stammZonen = () => {};
const K = src.map((s) => vm.runInContext(s + "\n;" + s.match(/^class\s+(\w+)/m)[1], ctx));
for (const C of K) { for (const k of Object.getOwnPropertyNames(C.prototype)) if (k !== "constructor") Object.defineProperty(AnazhRealm.prototype, k, Object.getOwnPropertyDescriptor(C.prototype, k)); for (const k of Object.getOwnPropertyNames(C)) if (!["length","name","prototype"].includes(k)) Object.defineProperty(AnazhRealm, k, Object.getOwnPropertyDescriptor(C, k)); }
globalThis.AnazhRealm = AnazhRealm; AnazhRealm._kernPflichtBruch = (n) => { throw new Error("KERN " + n); };
const r = new AnazhRealm(), kc = globalThis.__koerperCore, P = globalThis.__planetCore, G = globalThis.__gelaendeCore;
const pearson = (p) => { const m = p.length; const mx = p.reduce((s, q) => s + q[0], 0) / m, my = p.reduce((s, q) => s + q[1], 0) / m; let sxy = 0, sxx = 0, syy = 0; for (const [x, y] of p) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; } return sxy / Math.sqrt(sxx * syy); };
let wurf = 0, msg = ""; const pk = [], toene = new Set(); const t0 = Date.now();
for (let i = 1; i <= N; i++) {
  const saat = "mensch.kopplung.leib-s2-" + i;
  const an = P.planetAnker(P.planetPlan(saat, P.PLANET_ERDE), 0, G.ortGesetz());
  let dunkel = 0;
  try {
    for (const p of ["1:0", "1:1", "2:0", "2:1"]) {
      const g = MIT ? r._rollHumanoidGenome(saat + ":" + p, { breite: an.breite }) : r._rollHumanoidGenome(saat + ":" + p);
      const c = kc.SKIN_TONES[g.skinTone].hex; toene.add(g.skinTone);
      dunkel += 1 - (0.2126 * ((c >> 16) & 255) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255)) / 255;
    }
  } catch (e) { wurf++; msg = e.message; continue; }
  const b = (an.breite * 180) / Math.PI;
  pk.push([90 - Math.abs(b), dunkel / 4]);
}
const rG = pearson(pk.map((x, i) => [pk[(i + 1) % pk.length][0], x[1]]));
console.log(`S2 ${MIT ? "mit Breite (Kandidat)" : "Station wie heute"}: ${pk.length} von ${N} Saaten gemessen, ${wurf} warfen${msg ? " (" + msg + ")" : ""}; r(Äquator-Nähe, Dunkel) = ${pk.length > 2 ? pearson(pk).toFixed(3) : "—"} · Gegenlauf ${pk.length > 2 ? rG.toFixed(3) : "—"} · Töne ${[...toene].join(",")} · ${Date.now() - t0} ms`);
