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
// (werkzeug2, A33) DIE ABSAGE TRÄGT IHR IST AM ENDE (FUND cba8f94b73: `tausch --aus` endete zweimal Exit 1, der Macher sah „nur Hilfe“; FUND
// 38c4b7ee09: die Absage von `wort` über der Grenze las sich als stumm — der Grund stand oben, ≥ 10 Zeilen Hilfe darunter, der Leser liest
// das Ende). Band: rustc dev guide, Diagnostics (eine Meldung: error, darunter höchstens kurze help-Zeilen) · Nielsen 1994 Heuristik 9 (das
// Problem genau, die Lösung daneben): die Hilfe des Befehls höchstens ABSAGE.hilfeMax Zeilen, der Rest ein Verweis, der Grund steht nach der
// Hilfe noch einmal als letzte Zeile. Eine eigene Tafel (`{ hilfe }`) bleibt ganz — ihr Autor wählte sie —, der Grund steht auch nach ihr
const ABSAGE = Object.freeze({ hilfeMax: 3, grundVor: "ABSAGE: " });
function hilfeKurz(h, grund, skript) {
    const z = String(h).split("\n");
    if (z.length <= ABSAGE.hilfeMax) return z;
    const befehl = (/^([a-zäöü][\w-]*)[\s:]/i.exec(grund) || [])[1];
    return [...z.slice(0, ABSAGE.hilfeMax - 1), `  … ${z.length - ABSAGE.hilfeMax + 1} Zeilen Hilfe mehr: \`node scripts/${skript} hilfe${befehl ? ` ${befehl}` : ""}\``];
}
function fangAntwort(e, skript, hilfe = () => "") {
    if (e instanceof Absage) {
        const grund = e.message.split("\n")[0];
        const eigen = e.hilfe != null;
        const h = eigen ? e.hilfe : hilfe(e) || "";
        if (!h) return { text: grund, exit: 1, stapel: false };
        return { text: [grund, ...(eigen ? String(h).split("\n") : hilfeKurz(h, grund, skript)), ABSAGE.grundVor + grund].join("\n"), exit: 1, stapel: false }; // prettier-ignore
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
    // (A33) der Grund ist die LETZTE Zeile, die Hilfe des Befehls höchstens 3 Zeilen — auch bei einem Wort über der Grenze (Mutante: der alte Fang)
    const lang = "wort: das Wort trägt 950 Zeichen — der Strom trägt höchstens 900 (WORT.textMax)";
    const h12 = Array.from({ length: 12 }, (_, i) => `  hilfe ${i}`).join("\n");
    for (const [fall, w, eigen] of [["Absage mit Hilfe", "tausch --aus: der Baum x trägt keine Änderung", null], ["Text über der Grenze", lang, null], ["eigene Tafel", "schritt: der Buchstabe fehlt", h12]]) {
        const r = fang(new Absage(w, eigen ? { hilfe: eigen } : {}), "werkbank.cjs", () => h12).text.split("\n");
        const hilfeN = r.filter((z) => /^ {2}hilfe \d/.test(z)).length;
        if (!r[r.length - 1].includes(w) || r[0] !== w || (eigen ? hilfeN !== 12 : r.length > ABSAGE.hilfeMax + 2)) f.push(`${fall}: letzte Zeile „${r[r.length - 1].slice(0, 60)}“, ${r.length} Zeilen, Hilfe ${hilfeN} (Soll: der Grund zuerst und zuletzt, die Absage ≤ ${ABSAGE.hilfeMax + 2} Zeilen samt Verweis, eine eigene Tafel ganz)`); // prettier-ignore
    }
    const e = fang(new TypeError("Cannot read properties of undefined (reading 'x')"), "werkbank.cjs", () => "HILFE");
    if (e.exit !== 2 || !STAPEL_ZEILE.test(e.text) || !/^werkbank\.cjs ABSTURZ: TypeError/.test(e.text) || /HILFE/.test(e.text))
        f.push(`der echte Fehler antwortet Exit ${e.exit} ${STAPEL_ZEILE.test(e.text) ? "mit" : "OHNE"} Stapel: ${JSON.stringify(e.text.slice(0, 80))}`); // prettier-ignore
    // (platz3, A33) der Ausgang ≠ 0 ohne Grund-Zeile: stumm (studio sieh, Exit 9), eine bloße letzte Zeile, eine Absage (schweigt)
    const stumm = ausgangZeile(9, "", "scripts/lib/werkbank-studio-befehl.cjs:12", ["C:/b/scripts/werkbank.cjs", "studio", "garage", "sieh"]);
    if (!stumm || !/^AUSGANG 9: werkbank\.cjs studio garage sieh .*keine Zeile.*Ort scripts\/lib\/werkbank-studio-befehl\.cjs:12$/.test(stumm)) f.push(`das stumme Ende (Exit 9) trägt keine Grund-Zeile mit Ort: ${stumm}`); // prettier-ignore
    if (ausgangZeile(1, ABSAGE.grundVor + "tausch: x", "", []) !== null || ausgangZeile(1, "❌ SELBSTTEST ROT — x", "", []) !== null) f.push("die Grund-Zeile einer Absage bekommt eine zweite"); // prettier-ignore
    if (!String(ausgangZeile(1, "tausch --aus: --zurueck abgelehnt", "", ["werkbank.cjs", "tausch"])).includes("„tausch --aus: --zurueck abgelehnt“")) f.push("die bloße letzte Zeile steht nicht im Grund"); // prettier-ignore
    const ort = ausgangOrt("Error\n    at process.exit (C:\\b\\scripts\\lib\\urteil-zeile.cjs:130:20)\n    at studioBefehl (C:\\b\\scripts\\lib\\werkbank-studio-befehl.cjs:77:9)"); // prettier-ignore
    if (ort !== "scripts/lib/werkbank-studio-befehl.cjs:77") f.push(`der Ort des Ausgangs liest „${ort}“ statt scripts/lib/werkbank-studio-befehl.cjs:77`);
    return f;
}
// (platz3, A33) DER AUSGANG TRÄGT SEINEN GRUND (Koordinator 12.12.: drei stumme oder grundlose Enden an einem Tag — studio sieh Exit 9
// ohne Zeile, tausch --aus ohne den Griff, der geht): die EINE Stelle ist das Ende des Prozesses (urteil-zeile.cjs `wache`), nie ein Satz je
// Befehl. Band wie oben: rustc (die letzte Meldung ist der Fehler) · Nielsen 1994 H9 · sysexits.h: ein Exit ≠ 0 ist eine Aussage, die einen
// Grund trägt. Eine Grund-Zeile ist die Absage, der Absturz, ein roter Selbsttest oder diese Zeile selbst
const GRUND_ZEILE = /^(?:ABSAGE: |AUSGANG \d|❌)|\bABSTURZ: /;
function ausgangZeile(code, letzte, ort, argv = []) {
    if (GRUND_ZEILE.test(String(letzte || ""))) return null;
    const befehl = [String(argv[0] || "node").replace(/^.*[\\/]/, ""), ...argv.slice(1, 5)].join(" ").slice(0, 80);
    return `AUSGANG ${code}: ${befehl} endete ohne Grund-Zeile — zuletzt ${letzte ? `„${String(letzte).slice(0, 160)}“` : "keine Zeile (stumm)"}${ort ? ` · Ort ${ort}` : ""}`; // prettier-ignore
}
function ausgangOrt(stack) {
    const z = String(stack || "").split("\n").slice(1).find((x) => /\.c?js:\d+/.test(x) && !/urteil-zeile\.cjs/.test(x)) || ""; // prettier-ignore
    const m = /([^\s(]+\.c?js):(\d+)/.exec(z);
    return m ? `${m[1].replace(/\\/g, "/").replace(/^.*?(?=scripts\/)/, "")}:${m[2]}` : "";
}
module.exports = { Absage, fangAntwort, fangSelbsttest, STAPEL_ZEILE, ausgangZeile, ausgangOrt, GRUND_ZEILE };
