// Probe: wie trägt der Boden der Welt den Querschnitt eines Laufs? (hoehe quer zur Bahn, flussAm-Spiegel, Sohlen ba/bb)
const path = require("path");
const W = require("./welt-laeufe.cjs");
const wurzel = path.resolve(__dirname, "../../../..");
const fs = require("fs");
const lies = (d) => fs.readFileSync(path.join(wurzel, d), "utf8");
const H = require(path.join(wurzel, "scripts/lib/asset-worker-harness.cjs"));
const c = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]);
const G = c.__gelaendeCore, g = G.GRUND;
const saat = "anazh-realm-seed";
const L = G.lageAus({ seed: saat, baseHeight: g.basis, waterLevel: g.basis - g.meerUnterBasis, ort: null, erbgut: { terme: G.erbgutNormal(undefined), wildnis: 1 }, regionSize: g.kachel }, c.SimplexNoise);
const t0 = Date.now();
const laeufe = G.flussLaeufe(L, -3072, -3072, 3072, 3072, 4);
console.log("Läufe", laeufe.length, Date.now() - t0, "ms", "wl", L.waterLevel);
const gl = laeufe.flatMap((l) => l.glieder.map((x) => ({ ...x, k: l.k, ende: l.ende }))).sort((a, b) => a.A - b.A);
for (const q of [0.05, 0.5, 0.95]) {
  const x = gl[Math.floor(q * (gl.length - 1))];
  const b = x.bahn[x.bahn.length >> 1];
  const nx = -b.fz, nz = b.fx;
  const w = G.flussBreite(x.A);
  console.log(`A ${(x.A / 1e6).toFixed(2)} km² k${x.k} ba ${x.ba.toFixed(2)} bb ${x.bb.toFixed(2)} breite ${w.toFixed(1)} t ${b.t.toFixed(2)} sohleLerp ${(x.ba + (x.bb - x.ba) * b.t).toFixed(2)} bahnKeys ${Object.keys(b)}`);
  const row = [];
  for (let n = -3 * w; n <= 3 * w + 1e-9; n += w / 4) {
    const X = b.x + nx * n, Z = b.z + nz * n;
    const h = G.hoehe(L, X, Z);
    let f = null; try { f = G.flussAm(L, X, Z); } catch (e) { f = { err: e.message.slice(0, 60) }; }
    row.push(`${(n / w).toFixed(2)}:${h.toFixed(2)}${f ? (f.err ? "!" + f.err : "/" + (f.surfaceY ?? 0).toFixed(2)) : ""}`);
  }
  console.log(row.join(" "));
}
