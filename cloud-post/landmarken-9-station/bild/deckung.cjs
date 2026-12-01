// Die Deckung des Gesetzes im Blick des gehobenen Auges (bild:wiese-auge): Σ π·T² der Darts (T = Kronen-Radius des
// Wald-Gesetzes), die die Wildnis trägt, je Landfläche — in einem Keil ±40° um die Blickrichtung, 1–4 km, Stichprobe der Zellen.
const root = process.argv[2];
const r = require(root + "/scripts/lib/welt-orte.cjs").wirtAmGesetz(root);
const C = r.constructor.FOREST.cell, s = r._forestSeedInt(), g = new Map();
const [cx, cz, tx, tz] = [-280.4, -1045.6, -289.61, -1049.5];
const a0 = Math.atan2(tz - cz, tx - cx);
let rng = 12345; const rnd = () => ((rng = (rng * 1103515245 + 12345) >>> 0) / 4294967296);
let land = 0, krone = 0, staemme = 0, n = 0, zellenMitBaum = 0;
const t0 = Date.now();
for (let i = 0; i < +(process.argv[3] || 3000); i++) {
    const d = 1000 + 3000 * Math.sqrt(rnd()), w = a0 + (rnd() * 2 - 1) * (40 * Math.PI / 180);
    const x = cx + d * Math.cos(w), z = cz + d * Math.sin(w);
    const gx = Math.floor(x / C), gz = Math.floor(z / C);
    const y = r._terrainMacroSurfaceY(gx * C + C / 2, gz * C + C / 2);
    if (r._nassAt && r._nassAt(gx * C + C / 2, gz * C + C / 2, 0.3, y)) continue;
    n++; land += C * C;
    const ds = r._forestCellDarts(gx, gz, s, g).filter((q) => r._wildnisTraegt(q.x, q.z));
    if (ds.length) zellenMitBaum++;
    for (const q of ds) { staemme++; krone += Math.PI * q.T * q.T; }
}
console.log(`Zellen ${n} · Deckung ${(100 * krone / land).toFixed(2)} % (Σ Kronenfläche ÷ Land) · Zellen mit Baum ${(100 * zellenMitBaum / n).toFixed(1)} % · Stämme je ha ${(staemme / (land / 1e4)).toFixed(1)} · ${Date.now() - t0} ms`);
