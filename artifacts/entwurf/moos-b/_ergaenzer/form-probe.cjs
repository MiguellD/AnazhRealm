// Knick und Scheitel der Fläche je Typ: Gitter mit Schritt e über die Kolonie, Normale je Punkt, größter Winkel zwischen Nachbar-Normalen
// (ein Knick bleibt bei jedem Schritt gleich groß, eine Rundung fällt mit dem Schritt) · Krümmung am höchsten Punkt (zweite Differenz)
//   node form-probe.cjs
const { KERN, WELT } = require("./lade.cjs")();
const K = WELT.KERN, JAHR = 31557600;
const faelle = Object.keys(KERN.TYPEN).filter((t) => t !== "Mars-Oberfläche").map((t) => [t, null]).concat([["Torfmoos", 1000]]);
for (const [t, a] of faelle) {
  const p = Object.assign({}, KERN.TYPEN[t]); delete p._art; if (a) p.t = a * JAHR;
  let R = 0; for (let x = 0.05; x < 6; x *= 1.15) if (K.feld(p, x, 0).hoehe > 0 || K.feld(p, 0, x).hoehe > 0 || K.feld(p, -x, 0).hoehe > 0) R = x;
  const N = 140, e = (2 * R) / N, H = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H.push(K.feld(p, -R + i * e, -R + j * e).hoehe);
  const h = (i, j) => H[j * (N + 1) + i];
  const nrm = (i, j) => { const gx = (h(i + 1, j) - h(i - 1, j)) / (2 * e), gz = (h(i, j + 1) - h(i, j - 1)) / (2 * e), l = Math.hypot(gx, 1, gz); return [-gx / l, 1 / l, -gz / l]; };
  let knick = 0, n15 = 0, nIn = 0, top = -1, ti = 0, tj = 0;
  for (let j = 2; j < N - 1; j++) for (let i = 2; i < N - 1; i++) {
    if (!(h(i, j) > 0 && h(i + 1, j) > 0 && h(i, j + 1) > 0 && h(i - 1, j) > 0 && h(i, j - 1) > 0 && h(i + 2, j) > 0 && h(i, j + 2) > 0)) continue;
    nIn++; const a0 = nrm(i, j), b = nrm(i + 1, j), c = nrm(i, j + 1);
    const w = Math.max(Math.acos(Math.min(1, a0[0] * b[0] + a0[1] * b[1] + a0[2] * b[2])), Math.acos(Math.min(1, a0[0] * c[0] + a0[1] * c[1] + a0[2] * c[2]))) * 180 / Math.PI;
    if (w > knick && process.env.WO) globalThis.__wo = [i, j, h(i, j), h(i + 1, j), h(i, j + 1), h(i - 1, j), h(i, j - 1)]; knick = Math.max(knick, w); if (w > 15) { n15++; if (process.env.HV) (globalThis.__hv = globalThis.__hv || []).push(h(i, j)); }
    if (h(i, j) > top) { top = h(i, j); ti = i; tj = j; }
  }
  const kx = (h(ti + 1, tj) - 2 * h(ti, tj) + h(ti - 1, tj)) / (e * e), kz = (h(ti, tj + 1) - 2 * h(ti, tj) + h(ti, tj - 1)) / (e * e);
  const s = (h(ti + 1, tj) - h(ti - 1, tj)) / (2 * e);
  if (globalThis.__hv) { const v = globalThis.__hv.sort((a, b) => a - b); console.log("   h bei Knick (mm): " + [0.1, 0.5, 0.9].map((q) => (v[Math.floor(q * (v.length - 1))] * 1000).toFixed(2)).join(" / ")); globalThis.__hv = null; }
  console.log(`${(t + (a ? " " + a + " a" : "")).padEnd(20)} R ${R.toFixed(2)} m · Schritt ${(e * 1000).toFixed(1)} mm · Knick max ${knick.toFixed(1)}° · Punkte > 15° ${n15} von ${nIn} (${(100 * n15 / Math.max(1, nIn)).toFixed(2)} %) · Scheitel H ${(top * 1000).toFixed(0)} mm, Krümmung ${(-(kx + kz) / 2).toFixed(1)} 1/m, Neigung neben dem Scheitel ${(Math.atan(Math.abs(s)) * 57.3).toFixed(1)}°` + (globalThis.__wo ? ' · wo ' + globalThis.__wo.map((v) => +v.toFixed(4)).join(' ') : '')); globalThis.__wo = null;
}
