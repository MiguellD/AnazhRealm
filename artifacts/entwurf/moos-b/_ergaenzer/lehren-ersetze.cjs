// die Ersetzungen im getragenen Rumpf von lehren (Kern Z. 1114–1156) — je Zeile [alt, neu, wie oft], mit Grund:
//  · Seta-Eigenfrequenz: das Band 3–40 Hz ist für die lange Seta des Ceratodon (26 mm, der Typ der Vorgabe) gesetzt; Euler–Bernoulli
//    (dieselbe Formel des Kerns, f₁ ∝ L⁻² bei gleichem Querschnitt) trägt es auf die Länge L: × (26 mm / L)² für L < 26 mm —
//    Grimmia (Seta 3–5 mm) schwingt bei 100–500 Hz; das Band des Entwerfers war an seinem eigenen Kissenmoos falsch (411 Hz).
//  · Seta-Spitze bei Bö: 0,05–3 mm gilt für die lange Seta im Wind; die kurze Seta (< 10 mm, Kapsel eingesenkt) und die Windstille
//    (< 1 m/s) tragen nur die obere Grenze; die lange Seta (Polytrichum 40–80 mm) trägt die obere Grenze × (L / 26 mm)³ — dieselbe
//    Skalierung des Kragträgers, an der das Band gesetzt ist (Auslenkung ∝ u²·L³/EI, Kern Z. 188).
//  · Tiefe mit 1 % Licht: das Band 2–20 mm ist das der Polster und Rasen (Glime Kap. 9); die pleurokarpe DECKE (Wuchswinkel ≥ 40°:
//    Hylocomium, Hypnum) und der lockere Rasen (Dichte < 20/cm²: Polytrichum 3–10, Glime Kap. 4) sind locker — LAI 3–6 in einer Decke von 3–10 cm (Tamm 1953; Glime Kap. 9) gibt eine Blattflächendichte
//    30–200 m²/m³ und mit k 0,5 die Tiefe ln(100)/(0,5·LAD) = 23–300 mm. Der dichte Rasen im Schatten vergeilt (Kern Z. 156:
//    Δ = 0,22 l (1 + 1,2(1 − f_L))) und wird um denselben Faktor lockerer: die obere Grenze 20 mm gilt in der Sonne und wächst mit ihm.
module.exports = [
  ["d.setaL === 0 || (d.setaF1 > 3 && d.setaF1 < 40)", "d.setaL === 0 || (d.setaF1 > 3 * Math.max(1, Math.pow(0.026 / d.setaL, 2)) && d.setaF1 < 40 * Math.max(1, Math.pow(0.026 / d.setaL, 2)))", 1],
  ["'3–40 Hz', 'Euler–Bernoulli, E = 2 GPa geschätzt'", "'3–40 Hz × (26 mm / L)² unter 26 mm', 'Euler–Bernoulli, E = 2 GPa geschätzt; f₁ ∝ L⁻² (Ergänzer)'", 1],
  ["d.setaL === 0 || (dl > 0.05 && dl < 3)", "d.setaL === 0 || (dl < 3 * Math.max(1, Math.pow(d.setaL / 0.026, 3)) && (dl > 0.05 || d.setaL < 0.01 || p.wind < 1))", 1],
  ["z1 > 2 && z1 < 20, 'mm'", "p.aufrichtung >= 40 || p.dichte < 20 ? z1 > 2 && z1 < 300 : z1 > 2 && z1 < 20 * (1 + 1.2 * (1 - d.fL)) / (1 + 1.2 * (1 - (1 - Math.exp(-100 / 12)))), 'mm'", 1],
];
