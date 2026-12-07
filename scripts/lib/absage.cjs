"use strict";
// DIE ABSAGE — die EINE Art des Bedienfehlers (werk 8; Schöpfer 7.12. 04:10 „werkzeuge geschärft und gut untereinander geteilt,
// einheitlich“; Fund Radeon 08:06: `werkbank.cjs schritt` ohne Argument druckte „ABSTURZ: schritt: weder Buchstabe noch Zug noch
// Landung“ mit Stapel). Eine Frage ohne oder mit falschem Argument, ohne Namen, an eine Tür, die nicht steht, oder gegen eine Regel
// (die kalte Naht, die zweite Welt) bekommt EINE Zeile — was fehlt — und die Hilfe ihres Befehls, Exit 1; ein echter Fehler bleibt
// laut: ABSTURZ mit Stapel, Exit 2. Band: POSIX getopt / GNU-Konvention, sysexits.h EX_USAGE = 64 (BSD 4.3, 1987) — ein Bedienfehler
// ist eine kurze Meldung plus Gebrauch, nie ein Stapel; der Stapel gehört dem Fehler des Werkzeugs. Der oberste Fang ist `hauptLauf`
// (scripts/lib/welt-boot.cjs), er druckt über `fangAntwort`
//
// `new Absage(text)`: die Zeile, der oberste Fang hängt die Hilfe des Befehls an (werkbank.cjs `hilfeZu`); `{ hilfe: "" }` ohne Hilfe
// (die Zeile nennt den Weg selbst: die kalte Naht, die Tür, die nicht steht), `{ hilfe: "<zeilen>" }` eine eigene Tafel
class Absage extends Error {
    constructor(text, { hilfe } = {}) {
        super(String(text));
        this.name = "Absage";
        this.hilfe = hilfe;
    }
}
// DIE ANTWORT DES OBERSTEN FANGS (rein): `e` der Wurf, `skript` der Name des Werkzeugs, `hilfe(e)` die Hilfe seines Befehls (nur, wenn die
// Absage keine eigene trägt) → { text, exit, stapel }. Die Absage: ihre Zeile, die Hilfe darunter, Exit 1, kein Stapel; sonst ABSTURZ mit
// Stapel, Exit 2
function fangAntwort(e, skript, hilfe = () => "") {
    if (e instanceof Absage) {
        const h = e.hilfe != null ? e.hilfe : hilfe(e) || "";
        return { text: e.message.split("\n")[0] + (h ? "\n" + h : ""), exit: 1, stapel: false };
    }
    return { text: `${skript} ABSTURZ: ${(e && e.stack) || e}`, exit: 2, stapel: true };
}
// DER SELBSTTEST DES FANGS (rein, mit Mutanten): die Absage ist EINE Zeile + Hilfe und Exit 1 ohne Stapel, der echte Fehler ABSTURZ mit
// Stapel und Exit 2. `fang` ist der Prüfling (Mutante: ein Fang, der jede Absage wie einen Fehler druckt, oder jeden Fehler wie eine Absage)
const STAPEL_ZEILE = /^\s+at .+(:\d+:\d+\)?|\))\s*$/m;
function fangSelbsttest(fang = fangAntwort) {
    const f = [];
    const a = fang(new Absage("schritt: welcher Buchstabe? — I P E R K A"), "werkbank.cjs", () => "  node scripts/werkbank.cjs schritt <I|P|E|R|K|A> …");
    if (a.exit !== 1 || STAPEL_ZEILE.test(a.text) || a.text.split("\n")[0] !== "schritt: welcher Buchstabe? — I P E R K A" || !/schritt <I\|P\|E\|R\|K\|A>/.test(a.text))
        f.push(`die Absage „schritt ohne Buchstabe“ antwortet Exit ${a.exit} ${STAPEL_ZEILE.test(a.text) ? "MIT Stapel" : "ohne Stapel"}: ${JSON.stringify(a.text.slice(0, 120))}`); // prettier-ignore
    const k = fang(new Absage("KALT tausch: x.js tauscht nur kalt", { hilfe: "" }), "werkbank.cjs", () => "HILFE");
    if (k.exit !== 1 || k.text !== "KALT tausch: x.js tauscht nur kalt") f.push(`die kalte Absage trägt „${k.text.slice(0, 80)}“ (Exit ${k.exit}) statt ihrer einen Zeile`); // prettier-ignore
    const e = fang(new TypeError("Cannot read properties of undefined (reading 'x')"), "werkbank.cjs", () => "HILFE");
    if (e.exit !== 2 || !STAPEL_ZEILE.test(e.text) || !/^werkbank\.cjs ABSTURZ: TypeError/.test(e.text) || /HILFE/.test(e.text))
        f.push(`der echte Fehler antwortet Exit ${e.exit} ${STAPEL_ZEILE.test(e.text) ? "mit" : "OHNE"} Stapel: ${JSON.stringify(e.text.slice(0, 80))}`); // prettier-ignore
    return f;
}
module.exports = { Absage, fangAntwort, fangSelbsttest, STAPEL_ZEILE };
