// Die weiße Kuppe im Blick des gehobenen Auges: die höchste Stelle mit Schnee-Anteil ≥ 0,9 (gelaende-core `schnee`, Versatz 0 =
// Sommer-Mitte) im Keil ±40°, 1–8 km — Höhe über dem Meer und die Luft-Temperatur des Gesetzes zur Sommer-Mitte, Mittag.
const root = process.argv[2];
const r = require(root + "/scripts/lib/welt-orte.cjs").wirtAmGesetz(root);
const G = r.constructor.constructor("return globalThis")().__gelaendeCore, L = r._gelaende();
const [cx, cz, tx, tz] = [-280.4, -1045.6, -289.61, -1049.5];
const a0 = Math.atan2(tz - cz, tx - cx);
const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : null;
let best = null, n = 0, weiss = 0;
for (let d = 1000; d <= 8000; d += 40) for (let k = -40; k <= 40; k += 1) {
    const w = a0 + (k * Math.PI) / 180, x = cx + d * Math.cos(w), z = cz + d * Math.sin(w);
    const y = r._terrainMacroSurfaceY(x, z); n++;
    const s = G.schnee(L, y, x, z, 0);
    if (s >= 0.9) { weiss++; if (!best || y < best.y) best = { x: +x.toFixed(0), z: +z.toFixed(0), y: +y.toFixed(1), d, s: +s.toFixed(2) }; }
}
const T = G.temperatur(L, best.y, G.TEMPERATUR ? G.TEMPERATUR.sommerPhase : 0.375, 0.5);
const T0 = G.temperatur(L, wl ?? 0, 0.375, 0.5);
console.log(JSON.stringify({ wasserspiegel: wl, punkte: n, weissAnteil: +(weiss / n).toFixed(4), tiefsteWeisseKuppe: best, ueberMeer: +(best.y - wl).toFixed(1), T_C: +T.toFixed(1), T_Meer_C: +T0.toFixed(1), SCHNEE: G.SCHNEE }));
