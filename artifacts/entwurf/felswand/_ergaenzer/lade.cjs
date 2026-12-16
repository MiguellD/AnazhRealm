// lädt Kern-Block (+ Welt-Block, wenn da) der Seite in node — new Function wie welt-pruef.cjs. Schreibt nichts.
const fs = require("fs"), path = require("path");
module.exports = function lade(seite) {
  const s = fs.readFileSync(seite || path.join(__dirname, "..", "index.html"), "utf8");
  const ka = s.indexOf("// KERN-ANFANG"), ke = s.indexOf("// KERN-ENDE") + 12, wa = s.indexOf("// WELT-ANFANG"), we = s.indexOf("// WELT-ENDE");
  const kern = s.slice(ka, ke), welt = wa > 0 ? s.slice(wa, we + 12) : "";
  const namen = "PARAMETER, GESTEIN, szene, voll, derive, gelaende, build, lehren, bankGitter, saeulenGitter, blick, STUFEN, stufeVon, BAU_PX, raster";
  return new Function(kern + "\n" + welt + "\n;return { " + namen + (welt ? ", KERN, WELT" : "") + " };")();
};
