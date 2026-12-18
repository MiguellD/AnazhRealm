// Probe (Ergänzer moos-b 18.12., Frage des Koordinators): steht das Auge von einstellung(p) am p der Welt AUSSERHALB des Werks?
// Abstand Auge ↔ nächster Punkt der Polster-Oberfläche (feld(p,x,z).hoehe > 0, Gitter 2 mm) — und dasselbe für das statische
// Auge von WELT.EINSTELLUNG am p der Welt. p der Welt: WELT.bindung an den Vorgaben der GROESSEN, und Sätze, bis Rwerk ≈ 0,463 m.
const fs = require("fs"), path = require("path");
const S = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "index.html"), "utf8");
const schnitt = (s, a, e) => { const i = s.indexOf(a), j = s.indexOf(e, i); return s.slice(i, j + e.length); };
const M = new Function(schnitt(S, "// KERN-ANFANG", "// KERN-ENDE") + "\n" + schnitt(S, "// WELT-ANFANG", "// WELT-ENDE") + "\n; return { KERN, WELT, einstellung, derive, feld, voll };")(); // prettier-ignore
const w0 = {}; for (const g of M.WELT.GROESSEN) w0[g.name] = g.wert;
const prob = (p, name) => {
  const d = M.derive(M.voll(p)), R = d.Rwerk * 1.05, st = 0.002;
  const mess = (A) => { let best = 1e9, inn = false; for (let x = -R; x <= R; x += st) for (let z = -R; z <= R; z += st) { const h = M.feld(p, x, z).hoehe; if (h <= 0) continue; best = Math.min(best, Math.hypot(A[0] - x, A[1] - h, A[2] - z)); if (Math.abs(A[0] - x) < st && Math.abs(A[2] - z) < st && A[1] < h) inn = true; } return { cm: best * 100, inn }; }; // prettier-ignore
  const e = M.einstellung(p), a = mess(e.auge), s = mess(M.WELT.EINSTELLUNG.auge);
  console.log(`${name}: Hwerk ${(d.Hwerk * 100).toFixed(1)} cm · Rwerk ${(d.Rwerk * 100).toFixed(1)} cm`);
  console.log(`  einstellung(p): Auge ${e.auge.map((v) => v.toFixed(3)).join(" ")} → nächster Punkt des Polsters ${a.cm.toFixed(1)} cm · ${a.inn ? "IM Werk (unter der Oberfläche)" : "außerhalb"}`);
  console.log(`  statisches WELT.EINSTELLUNG: Auge ${M.WELT.EINSTELLUNG.auge.join(" ")} → ${s.cm.toFixed(1)} cm · ${s.inn ? "IM Werk (unter der Oberfläche)" : "außerhalb"}`);
};
prob(M.WELT.bindung(w0), "p der Welt an den Vorgaben");
// ein Satz mit Rwerk nahe 0,463 m und Hwerk nahe 0,02 m
let bester = null;
for (let i = 0; i < 400; i++) { const w = Object.assign({}, w0, { ortSaat: i, saat: i }); let p; try { p = M.WELT.bindung(w); } catch (e) { continue; } const d = M.derive(M.voll(p)); const f = Math.abs(d.Rwerk - 0.463) / 0.463 + Math.abs(d.Hwerk - 0.02) / 0.02; if (!bester || f < bester.f) bester = { f, p, i }; } // prettier-ignore
prob(bester.p, `Satz ${bester.i} (nächster an R 0,463 · H 0,02)`);
