// DER EINZUG (einbauer5 13.12.): der Kern des Entwurfs artifacts/entwurf/groesse (index.html) zieht WORTGLEICH in den Namensraum
// GROESSE von menge-core.js — die Statur der Population, der Leib (buildPerson), der Mensch (makePerson), die Wege und das Gedränge
// (stepCrowd), die Kulisse (bBox · pBox · pCyl · blob · tree · car · signal · buildWorld), die Sicht (camPos) und die Sonne (SUN, LVP):
// dieselben Konstanten, dieselbe Reihenfolge, Zeichen für Zeichen. Nicht hier: das GL des Entwurfs (Programme, Puffer, Ziele, Bild) —
// das zeichnet die Bühne worlds/koerperstudio/kreuzung-buehne.js auf dem Renderer des Studios.
// Der Block zwischen den Marken GROESSE-ANFANG / GROESSE-ENDE gehört diesem Skript; ein zweiter Lauf schreibt ihn neu (idempotent).
// node artifacts/entwurf/groesse/einziehen.cjs
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8").replace(/\r/g, "");
// die Stücke des Skripts, je von einer Marke bis vor die nächste (die Marken stehen im Entwurf, nichts wird eingefügt)
function stueck(von, bis, mitBis) {
    const a = src.indexOf(von), e = src.indexOf(bis, a + 1);
    if (a < 0 || e < 0) throw new Error(`einziehen: Marke fehlt in index.html: ${a < 0 ? von : bis}`);
    return src.slice(a, mitBis ? e + bis.length : e);
}
const STUECKE = [
    stueck("const P={pop:", "// ---------------------------------------------------------------- GL"), // P, POPS, POP, G, rng, Mathe, Rauschen
    stueck("// ============================================================ PERSON MESH", "buildWorld();\n", true), // Leib, Menge, Kulisse
    stueck("let camYaw=", "let drag=null;"), // die Sicht und die Sonne
    stueck("function inv4(m){", "\n// ============================================================ FRAME"),
    stueck("let inShadow=false,simT=P.t0", "function resize(){"), // der Anfang der Uhr und das erste Gedränge
];
const kern = STUECKE.join("\n");
// die Namen des Stücks (jede Deklaration am Anfang einer Anweisung): sie kommen als Lese-Griffe heraus (let-Namen ändern sich)
// (oberste Ebene = Tiefe 0 der Klammern; je Anweisung const/let mit allen Deklaratoren, function mit ihrem Namen)
function obersteNamen(t) {
    const out = [];
    let tiefe = 0, satz = "", str = null;
    const fertig = () => {
        const s = satz.trim(); satz = "";
        let m = /^function\s+([A-Za-z_]\w*)/.exec(s);
        if (m) return out.push(m[1]);
        m = /^(?:const|let)\s+([\s\S]*)$/.exec(s);
        if (!m) return;
        let d = 0, teil = "";
        for (const ch of m[1] + ",") { if ("([{".includes(ch)) d++; else if (")]}".includes(ch)) d--; if (ch === "," && d === 0) { const n = /^\s*([A-Za-z_]\w*)/.exec(teil); if (n) out.push(n[1]); teil = ""; } else teil += ch; }
    };
    for (let i = 0; i < t.length; i++) {
        const ch = t[i];
        if (str) { satz += ch; if (ch === "\\") { satz += t[++i]; continue; } if (ch === str) str = null; continue; }
        if (ch === "/" && t[i + 1] === "/") { const e = t.indexOf("\n", i); i = e < 0 ? t.length : e; if (tiefe === 0 && satz.trim() && !/[=,(+\-*&|?:]\s*$/.test(satz)) fertig(); continue; }
        if (ch === "'" || ch === '"' || ch === "`") { str = ch; satz += ch; continue; }
        if ("([{".includes(ch)) tiefe++;
        if (")]}".includes(ch)) { tiefe--; satz += ch; if (tiefe === 0 && ch === "}" && /^\s*function\s/.test(satz)) fertig(); continue; }
        if (tiefe === 0 && (ch === ";" || ch === "\n")) { if (ch === "\n" && /[=,(+\-*&|?:.]\s*$/.test(satz)) { satz += ch; continue; } fertig(); continue; }
        satz += ch;
    }
    fertig();
    return [...new Set(out)];
}
const namen = obersteNamen(kern);
const block =
    "    // GROESSE-ANFANG (geschrieben von artifacts/entwurf/groesse/einziehen.cjs — nie von Hand; der Beweis: zahlengleich.cjs)\n" +
    "    // DAS GESETZBUCH DER GRÖSSE (einbauer5 13.12.): der freie Entwurf artifacts/entwurf/groesse („die Menge an der Kreuzung“,\n" +
    "    // Scramble, Spätnachmittag, Gegenlicht) WORTGLEICH — POPS (MHLW, NCD-RisC, Migliano), makePerson (Statur N(μ, σ), Drillis-Contini,\n" +
    "    // Kopf-Allometrie, Froude), stepCrowd (Wege, Hall-Abstand), buildPerson (17 Teile), die Kulisse, camPos, SUN, LVP. `szene(Q)` nimmt\n" +
    "    // die Adresse des Entwurfs (URLSearchParams: pop · n · seed · g · t · zoom · yaw · pitch) und gibt jeden Namen als Lese-Griff.\n" +
    "    // Die Bühne (worlds/koerperstudio/kreuzung-buehne.js) zeichnet sie. " + namen.length + " Namen.\n" +
    "    // prettier-ignore\n" +
    "    const GROESSE = (function () {\n" +
    "function szene(Q) {\n'use strict';\n" +
    kern +
    "\nreturn { " + namen.map((n) => `get ${n}() { return ${n}; }`).join(", ") + " };\n}\n" +
    "return { szene, NAMEN: " + JSON.stringify(namen) + " };\n" +
    "    })();\n" +
    "    // GROESSE-ENDE\n";
const ziel = path.join(root, "menge-core.js");
let w = fs.readFileSync(ziel, "utf8");
const nl = w.includes("\r\n") ? "\r\n" : "\n";
w = w.replace(/\r/g, "");
const ma = w.indexOf("    // GROESSE-ANFANG"), me = w.indexOf("    // GROESSE-ENDE\n");
if (ma >= 0 && me >= 0) w = w.slice(0, ma) + block + w.slice(me + "    // GROESSE-ENDE\n".length);
else {
    const anker = "    root.__mengeCore = Object.freeze({";
    const i = w.indexOf(anker);
    if (i < 0) throw new Error("einziehen: Anker `root.__mengeCore = Object.freeze({` fehlt in menge-core.js");
    w = w.slice(0, i) + block + "\n" + w.slice(i);
}
if (!/\n        GROESSE,\n/.test(w)) w = w.replace("        selbsttest,\n        VERSION,", "        selbsttest,\n        GROESSE,\n        VERSION,");
fs.writeFileSync(ziel, nl === "\r\n" ? w.replace(/\n/g, "\r\n") : w);
console.log(`GROESSE: ${namen.length} Namen wortgleich in menge-core.js (${kern.split("\n").length} Zeilen): ${namen.join(" · ")}`);
