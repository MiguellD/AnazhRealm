// Probe: die Windung der Mäander-Geschichte über das Alter je Regel der Abschnürung (dcut), an Sätzen der Welt. Schreibt nichts.
//   node abschnuer-probe.cjs
const fs = require("fs"), path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const kern = s.slice(s.indexOf("// KERN-ANFANG"), s.indexOf("// WELT-ENDE") + 12);
const probe = `
function windung(S) { // dieselbe Rechnung wie lehren (|x| < 30)
  const ch = S.chans[0]; let arc = 0, x0 = 1e9, x1 = -1e9;
  for (let i = 1; i < ch.x.length; i++) if (Math.abs(ch.x[i]) < 30) { arc += Math.hypot(ch.x[i] - ch.x[i-1], ch.z[i] - ch.z[i-1]); x0 = Math.min(x0, ch.x[i]); x1 = Math.max(x1, ch.x[i]); }
  return arc / Math.max(1e-6, x1 - x0);
}
function lauf(p, regel, jahre) {
  const d = derive(p), S = simNeu(p, d), aus = [];
  const alt = simSchritt; // die Regel: dcut als Funktion (d) — hier über einen Ersatz der Konstante im Rumpf
  const src = simSchritt.toString().replace("const dcut = 1.05 + 2.0 * (1 - d.b) * (1 - d.St);", "const dcut = DCUT(d);").replace("if (cut) {", "if (!cut && REGEL(d) > 0) { const Pc = REGEL(d); for (let i = 0; i < ax.length && !cut; i += 2) for (let j = i + SPAN[0]; j < Math.min(ax.length, i + SPAN[1]); j += 2) { const ch = Math.hypot(ax[j] - ax[i], az[j] - az[i]); if (ch > 1.5 && (j - i) * 0.5 > Pc * ch) { cut = [i, j]; break; } } } if (cut) {");
  const f = eval("(" + src.replace("function simSchritt", "function") + ")");
  globalThis.REGEL = regel;
  for (let k = 1; k <= jahre / SIM_DT; k++) { f(S); if (k % 100 === 0) aus.push(windung(S)); }
  return aus;
}
return { lauf, derive };`;
const R = new Function(kern + "\n" + probe)();
const W = new Function(kern + "\n;return WELT;")();
const kernD = (d) => 1.05 + 2.0 * (1 - d.b) * (1 - d.St);
for (const btal of [16.5, 30, 60]) for (const saat of [77, 12]) {
  const p = W.bindung({ einzugKm2: 2.88, gefaelle: 0.0004, kornM: 0.09, auenM: 60, saat, alterA: 1000 });
  p.btal = btal; const d2 = R.derive(p);
  globalThis.SPAN = [24, 120]; globalThis.DCUT = kernD; const a = R.lauf(p, () => 0, 4000).slice(2);
  const m = a.reduce((s, x) => s + x, 0) / a.length;
  console.log(`btal ${btal} D ${(p.D50*1000).toFixed(2)} M ${p.M.toFixed(0)} sinT ${d2.sinT.toFixed(2)} kmig ${d2.kmig.toFixed(3)} · gut ${a.filter((x) => Math.abs(x - d2.sinT) < 0.45).length}/${a.length} m ${m.toFixed(2)} · ${a.map((x) => x.toFixed(2)).join(" ")}`);
}