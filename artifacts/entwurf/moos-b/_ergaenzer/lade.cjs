// lädt Kern-Block (+ Welt-Block, wenn gelegt) der Seite in node; ohne Welt-Block: der rohe Kern als Objekt. Schreibt nichts.
const fs = require("fs"), path = require("path");
module.exports = function lade(seite) {
  const s = fs.readFileSync(seite || path.join(__dirname, "..", "index.html"), "utf8");
  const ka = s.indexOf("// KERN-ANFANG"), ke = s.indexOf("// KERN-ENDE") + 12, wa = s.indexOf("// WELT-ANFANG"), we = s.indexOf("// WELT-ENDE");
  if (wa > 0) return new Function(s.slice(ka, we + 12) + "\n;return { KERN, WELT };")();
  return { KERN: new Function(s.slice(ka, ke) + "\n;return { PARAMETER, TYPEN, derive, feld, build, wetter, lehren, zustandGruender, hoeheAus, profil, torfHoehe, voll, JAHR, TAG, STUNDE };")() };
};
