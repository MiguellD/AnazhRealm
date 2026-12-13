// DER EINZUG (einbauer3 13.12.): der Kern des Entwurfs artifacts/entwurf/dichte (index.html, zwischen KERN-ANFANG und KERN-ENDE)
// zieht WORTGLEICH in den Namensraum DICHTE von phyto-wald.js — dieselben Konstanten, dieselbe Reihenfolge, Zeichen für Zeichen.
// Der Block zwischen den Marken DICHTE-ANFANG / DICHTE-ENDE gehört diesem Skript; ein zweiter Lauf schreibt ihn neu (idempotent).
// node artifacts/entwurf/dichte/einziehen.cjs
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const a = src.indexOf("// KERN-ANFANG"), e = src.indexOf("// KERN-ENDE");
if (a < 0 || e < 0) throw new Error("einziehen: KERN-ANFANG/KERN-ENDE fehlt in index.html");
const kern = src.slice(src.indexOf("\n", a) + 1, e).replace(/\r/g, "");
const namen = [...kern.matchAll(/^(?:function\s+([A-Za-z_]\w*)|const\s+([A-Za-z_]\w*)\s*=)/gm)].map((m) => m[1] || m[2]);
const block =
    "    // DICHTE-ANFANG (geschrieben von artifacts/entwurf/dichte/einziehen.cjs — nie von Hand; der Beweis: zahlengleich.cjs)\n" +
    "    // DAS GESETZBUCH DER DICHTE (einbauer3 13.12.): der freie Entwurf artifacts/entwurf/dichte (Buchen-Altbestand mit Hutewald-Erbe,\n" +
    "    // Urwald Sababurg im Oktober) WORTGLEICH — Arten-Tafel, PARAMETER, derive → bestand → gelaende → baum/achse/roehre → build → lehren.\n" +
    "    // Die Bühne (worlds/terrain/dichte.js) zeichnet `build(p)`; die Welt nennt p mit ihren Namen (`dichteParameter`). " + namen.length + " Namen.\n" +
    "    // prettier-ignore\n" +
    "    const DICHTE = (function () {\n" +
    kern +
    "return { " + namen.join(", ") + " };\n" +
    "    })();\n" +
    "    // DICHTE-ENDE\n";
const ziel = path.join(root, "phyto-wald.js");
let w = fs.readFileSync(ziel, "utf8");
const ma = w.indexOf("    // DICHTE-ANFANG"), me = w.indexOf("    // DICHTE-ENDE\n");
if (ma >= 0 && me >= 0) w = w.slice(0, ma) + block + w.slice(me + "    // DICHTE-ENDE\n".length);
else {
    const anker = "    // DIE DICHTE DES BESTANDS (C225";
    const i = w.indexOf(anker);
    if (i < 0) throw new Error("einziehen: Anker „DIE DICHTE DES BESTANDS (C225“ fehlt in phyto-wald.js");
    w = w.slice(0, i) + block + "\n" + w.slice(i);
}
fs.writeFileSync(ziel, w);
console.log(`DICHTE: ${namen.length} Namen wortgleich in phyto-wald.js (${kern.split("\n").length} Zeilen): ${namen.join(" · ")}`);
