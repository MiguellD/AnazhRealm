// Die Zahl des Schnitts: Winkel Fuge ↔ Höhenlinie am Granit, vorher (Bank-Fläche s = y, gelaende-core bankYO) ↔ nachher (Schalen-Feld
// des Entwurfs massiv Z.423: Fugen sind Isolinien von F(x/55, y/90), nicht von y). Gleiche Wand 60 × 60 m, gleiche 899 Proben.
const fs = require("fs"), path = require("path");
const S = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const K = new Function(cut("// KERN-ANFANG", "// KERN-ENDE") + "\nreturn { gn2 };")();
const seed = 7 + 500;
const F = (x, y) => K.gn2(x / 55, y / 90, seed + 1) + 0.45 * K.gn2(x / 17, y / 28, seed + 2) + 0.1 * K.gn2(x / 6, y / 9, seed + 3);
let n = 0, sum = 0, ueber20 = 0;
for (let x = -30; x <= 30; x += 2) for (let y = 2; y <= 58; y += 2) {
  const d = 0.05, gx = (F(x + d, y) - F(x - d, y)) / (2 * d), gy = (F(x, y + d) - F(x, y - d)) / (2 * d);
  let w = Math.abs(Math.atan2(gx, gy)) / (Math.PI / 180); if (w > 90) w = 180 - w;
  sum += w; n++; if (w > 20) ueber20++;
}
console.log(`nachher (Schalen-Feld): Winkel Fuge ↔ Höhenlinie im Mittel ${(sum / n).toFixed(1)}° · über 20° ${ueber20} von ${n}`);
