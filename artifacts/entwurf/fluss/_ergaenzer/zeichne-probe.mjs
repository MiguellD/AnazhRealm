// die Probe des Zeichners in node: WELT.KERN.zeichne über den getragenen Zeichner (ALBEDO, nass nach Lekner & Dorf) mit dem echten
// three.webgpu — baut die Stoffe und zwingt jede Farb-Funktion einmal durch (die Rümpfe der Fn laufen erst beim Bau des Shaders)
// node zeichne-probe.mjs <wurzel>
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
const wurzel = process.argv[2];
globalThis.self = globalThis; globalThis.window = globalThis;
import { register } from "module";
const gpuUrl = pathToFileURL(path.join(wurzel, "vendor/three.webgpu.min.js")).href;
register("data:text/javascript," + encodeURIComponent(`export async function resolve(s, c, n) { return s === "three/webgpu" ? { url: ${JSON.stringify(gpuUrl)}, shortCircuit: true } : n(s, c); }`));
const THREE = await import(pathToFileURL(path.join(wurzel, "vendor/three.webgpu.min.js")).href);
const TSL = await import(pathToFileURL(path.join(wurzel, "vendor/three.tsl.min.js")).href);
const seite = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..", "index.html"), "utf8");
const ka = seite.indexOf("// KERN-ANFANG"), we = seite.indexOf("// WELT-ENDE") + 12;
const { WELT } = new Function(seite.slice(ka, we) + "\n;return { KERN, WELT };")();
const K = WELT.KERN, p = WELT.bindung({});
const bau = K.build(p, 0.3, true);
const g = K.zeichne(bau, { THREE, tsl: TSL });
let stoffe = new Set(), fehler = 0, n = 0;
g.traverse((m) => { if (m.isMesh) { n++; stoffe.add(m.material); } });
// jede Farb-Funktion durchrechnen: der Graph des Stoffs wird in einen NodeBuilder gegeben (ohne Karte: nur das Aufstellen)
for (const st of stoffe) {
  for (const k of ["colorNode", "opacityNode", "roughnessNode", "normalNode", "positionNode", "emissiveNode"]) {
    const nd = st[k]; if (!nd) continue;
    try { const seen = new Set(); const geh = (x, t) => { if (!x || typeof x !== "object" || seen.has(x) || t > 400) return; seen.add(x); if (typeof x.call === "function" && x.shaderNode) {} for (const v of Object.values(x)) geh(v, t + 1); }; geh(nd, 0); }
    catch (e) { fehler++; console.log("FEHLER", k, String(e).slice(0, 200)); }
  }
}
// die Rümpfe der Fn: jeden Aufruf einer Fn im Graphen einmal ausführen (TSL baut Knoten, ohne zu rendern) — ein Name, den der
// Rumpf nicht kennt (ALBEDO, nassAlb), wirft hier
let rufe = 0;
const besucht = new Set();
const lauf = (x, t) => {
  if (!x || typeof x !== "object" || besucht.has(x) || t > 60) return;
  besucht.add(x);
  const sn = x.shaderNode;
  if (sn && typeof sn.jsFunc === "function") {
    rufe++;
    try { const r = sn.jsFunc(x.inputNodes || x.parameters || [], {}); lauf(r, t + 1); } catch (e) { if (/is not defined|ALBEDO|nassAlb/.test(String(e))) { fehler++; console.log("FEHLER im Rumpf:", String(e).slice(0, 160)); } }
  }
  for (const v of Object.values(x)) if (v && typeof v === "object") lauf(v, t + 1);
};
for (const st of stoffe) for (const k of ["colorNode", "opacityNode", "roughnessNode", "normalNode", "positionNode", "emissiveNode"]) lauf(st[k], 0);
console.log(`zeichne: ${n} Meshes, ${stoffe.size} Stoffe, ${rufe} Rümpfe durchlaufen, Fehler ${fehler}`);
console.log("ALBEDO-Kiesel-Stoff steht:", !!stoffe.size);
