// DER EINBAU DES JAHRESLAUFS (einbauer4 13.12.): der KERN des freien Entwurfs artifacts/entwurf/jahreslauf/index.html zieht
// WORTGLEICH in den Pflanzen-Kern (phyto-jahr.js, Namensraum JAHRESLAUF) — derselbe Text, dieselben Konstanten, dieselbe
// Reihenfolge; nur die Zeile `module.exports` des Entwurfs fällt, der Namensraum gibt jeden Namen des Kerns heraus.
// Erneut fahren, wann immer der Entwurf sich ändert: node artifacts/entwurf/jahreslauf/einbau.cjs — dann zahlengleich.cjs.
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const a = src.indexOf("// KERN-ANFANG\n"), e = src.indexOf("// KERN-ENDE");
if (a < 0 || e < 0) throw new Error("einbau: KERN-ANFANG/KERN-ENDE fehlt in index.html");
const kern = src.slice(a + "// KERN-ANFANG\n".length, e).split("\n").filter((z) => !/^if \(typeof module !== 'undefined'\) module\.exports/.test(z)).join("\n");
const namen = [...kern.matchAll(/^(?:function\s+([A-Za-z_]\w*)|const\s+([A-Za-z_]\w*)\s*=)/gm)].map((m) => m[1] || m[2]);
const ANF = "    // JAHRESLAUF-ANFANG", END = "    // JAHRESLAUF-ENDE";
const block = [
    ANF + " — DAS GESETZBUCH DES JAHRESLAUFS EINER SUBALPINEN WIESE (einbauer4 13.12., Meisterkarte 2 leben.pflanzen.jahreslauf):",
    "    // der KERN des freien Entwurfs artifacts/entwurf/jahreslauf/index.html WORTGLEICH (Klima, Schneedecke im Grad-Tag-Modell, Ausaperung",
    "    // je Ort, Waldgesetz, Phänologie, Blüte, Baum-Allometrie, Gelände als Funktion des Orts, Sonne, Luft) — erzeugt von",
    "    // artifacts/entwurf/jahreslauf/einbau.cjs, NIE von Hand ändern; der Beweis zahlengleich.cjs (Kern gegen Entwurf, Differenz 0).",
    "    // Die Bühne liest es in worlds/terrain/tal.js; die Eingänge der Welt nimmt `jahreslaufParameter` (unten) beim Namen.",
    "    // prettier-ignore",
    "    var JAHRESLAUF = (function () {",
    kern.replace(/\s+$/, ""),
    "return { " + namen.join(", ") + " };",
    "    })();",
    END,
].join("\n");
const ziel = path.join(root, "phyto-jahr.js");
let t = fs.readFileSync(ziel, "utf8");
const i = t.indexOf(ANF), j = t.indexOf(END);
if (i >= 0 && j > i) t = t.slice(0, i) + block + t.slice(j + END.length);
else {
    const anker = "\n    Object.assign(N, {";
    const k = t.lastIndexOf(anker);
    if (k < 0) throw new Error("einbau: der Anker Object.assign(N, { fehlt in phyto-jahr.js");
    t = t.slice(0, k) + "\n" + block + "\n" + t.slice(k);
}
fs.writeFileSync(ziel, t);
console.log(`einbau: ${namen.length} Namen des Kerns (${namen.filter((n) => new RegExp("^function\\s+" + n + "\\b", "m").test(kern)).length} Funktionen) wortgleich in phyto-jahr.js JAHRESLAUF · ${kern.split("\n").length} Zeilen`);
