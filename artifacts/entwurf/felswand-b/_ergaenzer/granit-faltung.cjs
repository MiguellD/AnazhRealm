// Wie oft trägt ein Granit-Ort (ortGestein 3) der Welt die Feld-Faltung des Orts? Gitter des Planeten wie `wandZonen` (4°, ±70°).
const { GK, C } = require("./spiegel-zahl.cjs");
const P = C.__planetCore, R = Math.PI / 180, og = GK.ortGesetz();
for (const samen of process.argv.slice(2).length ? process.argv.slice(2) : ["anazh", "heimat"]) {
  const plan = P.planetPlan(samen, P.PLANET_ERDE), S = P.planetScheibe(plan, 0), p = {};
  let n = 0, voll = 0, teil = 0, sum = 0, nAlle = 0; const je = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let b = -70; b <= 70; b += 4) for (let l = -180; l < 180; l += 4) {
    P.planetPunkt(S, b * R, l * R, 16, p); if (!(p.hoeheM > 0)) continue;
    const o = P.planetOrt(S, b * R, l * R, og, undefined, plan), g = GK.ortGestein(p, o.krusteAlterMa), f = o.wildnis.faltung || 0;
    je[g]++; nAlle++;
    if (g !== 3) continue;
    n++; sum += f; if (f >= 0.99) voll++; else if (f > 0) teil++;
  }
  const G1 = GK.felsGeoGestein(3, 1, 0, 0);
  console.log(`Saat ${samen}: Land-Orte ${nAlle} · Gestein 1..7 ${je.slice(1).join("/")} · Granit ${n}: Faltung voll ${voll} · teil ${teil} · Mittel ${(sum / Math.max(1, n)).toFixed(2)} → bei voller Faltung λ ${(2 * Math.PI / G1.k).toFixed(1)} m, Amplitude ${G1.amp.toFixed(1)} m, Schenkel 60°`);
}
