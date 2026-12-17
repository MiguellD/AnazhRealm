// das Mittel des Jahres (hydro) gegen qM der Bindung, an der Vorgabe und an einem Bach — node hydro-probe.cjs
const fs = require("fs"), path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { WELT } = new Function(s.slice(s.indexOf("// KERN-ANFANG"), s.indexOf("// WELT-ENDE") + 12) + "\n;return { WELT };")();
for (const w of [{}, { einzugKm2: 0.2, gefaelle: 0.05 }, { einzugKm2: 30 }]) {
  const p = WELT.bindung(w), H = WELT.KERN.hydro, yl = p.jahr * 86400, t0 = Math.floor(p.t / yl) * yl;
  let sq = 0, mx = 0, a = [];
  for (let k = 0; k < 365; k++) { const q = H(p, t0 + ((k + 0.5) / 365) * yl); sq += q; mx = Math.max(mx, q); if (k % 30 === 0) a.push(q.toFixed(3)); }
  console.log(JSON.stringify(w), "qM", p.qM.toFixed(4), "Mittel", (sq / 365).toFixed(4), "Verhältnis", (sq / 365 / p.qM).toFixed(2), "max", mx.toFixed(2), "| Monate", a.join(" "));
}
