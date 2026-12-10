"use strict";
// werkbank-namen-leser.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): namenLeser · codeDerZeile · GLIED_ALIAS · namenFehlen · LESER_DER_WELT_GEWISS · landeSchlossZeile
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { NAMEN_BUCH, buchGlieder, fs, gitDa } = WERKBANK_NAMEN; // prettier-ignore

// ein Glied fehlt nur, wenn es kein anderes Buch definiert (`anderswo`, der Leser findet die Definition): ein umgezogenes geht durch
function namenFehlen(alt, neu, leser, mutante = null) {
    const glieder = (m) => new Map([...m].flatMap(([d, t]) => [...buchGlieder(t, d)]));
    const da = glieder(neu);
    const art = glieder(alt);
    const weg = [...art.keys()].filter((n) => !da.has(n));
    if (!weg.length || mutante === "ohne-leser") return [];
    const L = leser(weg, art);
    const name = (n) => (art.get(n) === "this." ? `die Methode ${n}()` : `AnazhRealm.${n}`);
    return weg.filter((n) => !(L.anderswo && L.anderswo.has(n)) && (L.get(n) || []).length).map((n) => `${name(n)} fällt aus dem Buch, ${L.get(n).length} Leser rufen es weiter: ${L.get(n).slice(0, 3).join(" · ")}`); // prettier-ignore
}
// die Leser verschwundener Glieder im Baum (der Baum IST der Kopf: `lande` stellt nur einen sauberen Baum um) — EIN `git grep`, nur
// wenn ein Glied verschwand; eine Definition (`AnazhRealm.<name> =` in einem Buch, die Methode 4 Zeichen tief) ist nie Leser, sie
// setzt `anderswo`, Kommentare nie. Eine Methode liest nur, wer sie über die Welt ruft (`LESER_DER_WELT`). `ueber` (Datei → Text) steht
// über der Revision: die Texte, die die Welt jetzt trägt (die Tür vor dem Tausch, `tauschLuecke`) — ihre Zeilen der Revision fallen
const LESER_DER_WELT = "(?:\\bthis|\\br|\\banazhRealm|\\brealm|\\bapp|\\bself|\\bsuper)";
// DER GERATENE EMPFÄNGER RUFT (kosten2 9.12., derselbe Fall im Stamm: stamm/koerper-leib.js:890 `const st = r._gangStand;`, r ein Rig):
// `this`, `anazhRealm`, `super` SIND die Welt; `r`, `realm`, `app`, `self` sind nur nach Brauch die Welt — sie lesen eine Methode der
// Welt nur, wenn sie sie rufen (`r._x(`). Das Feld eines Dings (`r._gangStand`, `r._gangStand[0]`, `r._gangStand = …`) wird nie gerufen.
// Gilt im Buch (Stamm, Studio); im Skript (`scripts/`, `src/`) ist `r` die Welt der Probe und liest auch ungerufen (`typeof r._weltOffen`,
// das Umhüllen von `r._windAt`) — gemessen 9.12.: im Stamm 0 ungerufene r-Leser einer Methode ohne Ruf daneben, in den Skripten 1 523.
const LESER_DER_WELT_GEWISS = "(?:\\bthis|\\banazhRealm|\\bsuper)";
const LESER_DER_WELT_BRAUCH = "(?:\\br|\\brealm|\\bapp|\\bself)";
// DER EMPFÄNGER IM KERN (kosten2 9.12., Fund 2bfb00c107; davor leistung4 `_weltNeu` — zwei gesperrte Landungen): eine Datei der Wurzel
// (`*-core.js`, die Kerne, Worker und Diener neben ihnen) hält die Welt nie in `this`, `r`, `self` — dort heißt `r` ein Rig
// (koerper-core `r._gangStand`, r.hips), `self` der Worker. Eine Methode der Welt liest dort nur, wer die Welt beim Namen ruft.
const LESER_DER_WELT_KERN = "(?:\\banazhRealm|\\bAnazhRealm(?:\\.prototype)?)";
const KERN_DATEI = /^[^/\\]+\.m?js$/;
const SKRIPT_DATEI = /^(?:scripts|src)\//;
// DER LESER EINES GLIEDS (scheibe1 9.12., Fund f651cc77bc): ein Glied `AnazhRealm.<name> =` ist ein Feld des Namensraums, nie der Welt —
// gelesen wird es nur über `AnazhRealm` selbst (auch `globalThis.AnazhRealm`, `window.AnazhRealm`) oder über einen Alias, den DIESELBE
// Datei nachweisbar bindet (`const A = AnazhRealm;`, `K = AnazhRealm,`). Die Empfänger der Welt (`LESER_DER_WELT`: this, r, anazhRealm …)
// sind die Instanz, nicht der Namensraum — sie lesen Methoden. Bis hier las `/\.<name>\b/` jedes Feld: `F.scheibe` (gelaende-fern),
// `mat.userData.scheibe` (stoff-material) galten als Leser von `AnazhRealm.scheibe`, und kein Tausch kam von einer Welt weg, die es trug.
// (rein) eine Zeile → die Namen, die sie an den Namensraum bindet
const GLIED_ALIAS = /(?:^|[^\w$.])([A-Za-z_$][\w$]*)\s*=\s*(?:(?:globalThis|window|self)\.)?AnazhRealm\s*(?=[;,)]|$)/g;
function gliedAlias(text) {
    return [...String(text).matchAll(GLIED_ALIAS)].map((m) => m[1]).filter((n) => n !== "AnazhRealm");
}
// DER NAME IM CODE, NIE IM TEXT (werk23; Koordinator 18:0x: `lande` hielt diaet1s Kopf 75280aa3eab an drei „Lesern“ von
// `_geraeteMessungAblage` in scripts/werkbank.cjs — alle drei Zeichenketten des Selbsttests, keiner ruft sie). (rein) eine Zeile
// → dieselbe Zeile ohne den Inhalt ihrer Zeichenketten ("…", '…', `…` — der Code in `${…}` bleibt) und ohne Kommentar (`//`, `/* */`)
function codeDerZeile(z) {
    let aus = "";
    const ebene = []; // je Ebene: eine Zeichenkette (ihr Zeichen) oder Code in `${…}` (die Tiefe seiner Klammern)
    for (let i = 0; i < z.length; i++) {
        const c = z[i], oben = ebene[ebene.length - 1]; // prettier-ignore
        if (oben && oben.q) {
            if (c === "\\") i++;
            else if (oben.q === "`" && c === "$" && z[i + 1] === "{") (ebene.push({ tief: 1 }), (aus += "${"), i++);
            else if (c === oben.q) (ebene.pop(), (aus += c));
            continue;
        }
        if (c === '"' || c === "'" || c === "`") (ebene.push({ q: c }), (aus += c));
        else if (c === "/" && z[i + 1] === "/") break;
        else if (c === "/" && z[i + 1] === "*") {
            const e = z.indexOf("*/", i + 2);
            if (e < 0) break;
            i = e + 1;
        } else {
            if (oben && c === "{") oben.tief++;
            if (oben && c === "}" && --oben.tief === 0) ebene.pop();
            aus += c;
        }
    }
    return aus;
}
// Mutante „feld-liest“: ein Glied liest sich wie bis f651cc77bc an jedem `.<name>` (fällt im Selbsttest); Mutante „fremder-empfaenger“:
// eine Methode liest sich auch im Kern über `r`/`this` wie bis 2bfb00c107 (fällt im Selbsttest)
function namenLeser(namen, rev = null, ruf = gitDa, art = null, ueber = null, wo = ["stamm", "worlds", "scripts", "src"], mutante = null) {
    const aus = new Map(namen.map((n) => [n, []]));
    aus.anderswo = new Set();
    // je Datei die Aliase des Namensraums (`gliedAlias`): der Empfänger eines Glieds ist `AnazhRealm` oder einer von ihnen
    const alias = new Map();
    const empfaenger = (datei) => {
        const a = alias.get(datei);
        return mutante === "feld-liest" ? "" : `(?:\\bAnazhRealm${a && a.size ? `|(?<![\\w$.])(?:${[...a].join("|")})` : ""})\\s*`;
    };
    const je = namen.map((n) => {
        const methode = art && art.get(n) === "this.";
        return { n, methode, glied: new RegExp(`^\\s*AnazhRealm\\.${n}\\s*=(?!=)`), def: new RegExp(`^ {4}(?:static\\s+)?(?:async\\s+)?(?:get\\s+|set\\s+)?\\*?${n}\\s*\\([^()]*\\)\\s*\\{`), welt: new RegExp(`${LESER_DER_WELT}\\.${n}\\b`), weltBuch: new RegExp(`${LESER_DER_WELT_GEWISS}\\.${n}\\b|${LESER_DER_WELT_BRAUCH}\\.${n}\\s*\\(`), weltKern: new RegExp(`${LESER_DER_WELT_KERN}\\.${n}\\b`), liest: new Map() }; // prettier-ignore
    });
    const liest = (x, datei) => {
        if (x.methode) return mutante === "fremder-empfaenger" || SKRIPT_DATEI.test(datei) ? x.welt : KERN_DATEI.test(datei) ? x.weltKern : x.weltBuch; // prettier-ignore
        let r = x.liest.get(datei);
        if (!r) x.liest.set(datei, (r = new RegExp(`${empfaenger(datei)}\\.${x.n}\\b`)));
        return r;
    };
    const zeilen = [];
    const zeile = (datei, nr, roh) => {
        if (/^\s*(\/\/|\*)/.test(roh)) return;
        const text = codeDerZeile(roh); // der Name zählt nur im Code, nie in einer Zeichenkette oder einem Kommentar
        for (const a of gliedAlias(text)) (alias.get(datei) || alias.set(datei, new Set()).get(datei)).add(a);
        zeilen.push([datei, nr, text]);
    };
    const urteil = (datei, nr, text) => {
        for (const x of je) {
            if (!text.includes(x.n)) continue;
            if ((NAMEN_BUCH.test(datei) && x.glied.test(text)) || (/\.m?js$/.test(datei) && x.def.test(text))) aus.anderswo.add(x.n);
            else if (liest(x, datei).test(text)) aus.get(x.n).push(`${datei}:${nr}`);
        }
    };
    const alle = namen.join("|");
    const r = ruf("grep", "-n", "-E", "-e", `\\.(${alle})\\b`, "-e", `^    (static +)?(async +)?(get +|set +)?(${alle}) *\\(`, "-e", "=[[:space:]]*((globalThis|window|self)\\.)?AnazhRealm[[:space:]]*([;,)]|$)", ...(rev ? [rev] : []), "--", ...wo); // prettier-ignore
    for (const z of String(r.stdout || "").split("\n").filter(Boolean)) {
        const m = /^([^:]+):(\d+):(.*)$/.exec(rev && z.startsWith(`${rev}:`) ? z.slice(rev.length + 1) : z);
        if (m && !(ueber && ueber.has(m[1]))) zeile(m[1], m[2], m[3]);
    }
    for (const [d, t] of ueber || []) String(t).split("\n").forEach((x, i) => zeile(d, i + 1, x));
    for (const [d, nr, text] of zeilen) urteil(d, nr, text);
    return aus;
}
// DAS FREMDE SCHLOSS (rein bis auf `stat`; Fund 117240273b): die Zeile von git, die an einem `*.lock` fiel → { pfad, alterS, baum }
// oder null. Ein paralleles git (der Wächter liest jeden Baum, ein `git status` daneben) hält den Index Millisekunden — `lande`
// wartet es ab und nennt es nach LANDE_SCHLOSS.versuche Rufen beim Namen, nie als Konflikt
const LANDE_SCHLOSS = Object.freeze({ versuche: 4, pauseMs: 1500 });
function landeSchloss(text, jetzt = Date.now(), stat = (p) => fs.statSync(p)) {
    const m = /Unable to create '([^']+?\.lock)'/i.exec(String(text || ""));
    if (!m) return null;
    let alterS = null;
    try {
        alterS = Math.round((jetzt - stat(m[1]).mtimeMs) / 1000);
    } catch {
        /* inzwischen frei */
    }
    return { pfad: m[1], alterS, baum: (/[\\/]worktrees[\\/]([^\\/]+)[\\/]/.exec(m[1]) || [])[1] || "der Hauptbaum des Klons" };
}
function landeSchlossZeile(r, prozesse = gitProzesse) {
    const s = landeSchloss(r && r.stderr);
    if (!s) return null;
    const p = prozesse();
    return `ein fremdes git-Schloss hält deinen Baum, kein Konflikt: ${s.pfad} (${s.alterS == null ? "inzwischen frei" : `${s.alterS} s alt`}, Baum ${s.baum}; git läuft jetzt: ${p || "keiner"}) — es stand über ${LANDE_SCHLOSS.versuche} Rufe in ${((LANDE_SCHLOSS.versuche - 1) * LANDE_SCHLOSS.pauseMs) / 1000} s. ${s.alterS == null ? "Ruf `lande` neu" : p ? "Warte, bis dieses git endet, dann `lande` neu" : `Kein git hält es mehr: \`Remove-Item "${s.pfad}"\`, dann \`lande\` neu`}`; // prettier-ignore
}
// die git-Prozesse des Geräts in einer Zeile (PID je Prozess), leer ohne — nur wenn ein Schloss steht (≈ 0,2 s)
function gitProzesse() {
    const w = process.platform === "win32";
    const r = require("child_process").spawnSync(w ? "tasklist" : "pgrep", w ? ["/FI", "IMAGENAME eq git.exe", "/FO", "CSV", "/NH"] : ["-l", "git"], { encoding: "utf8" }); // prettier-ignore
    return String(r.stdout || "").split("\n").map((z) => (w ? z.split('","')[1] : z.trim().split(/\s+/)[0])).filter((x) => x && /^\d+$/.test(x)).map((x) => `git ${x}`).join(", "); // prettier-ignore
}

Object.assign(WERKBANK_NAMEN, { namenFehlen, LESER_DER_WELT, LESER_DER_WELT_GEWISS, LESER_DER_WELT_BRAUCH, LESER_DER_WELT_KERN, KERN_DATEI, SKRIPT_DATEI, GLIED_ALIAS, gliedAlias, codeDerZeile, namenLeser, LANDE_SCHLOSS, landeSchloss, landeSchlossZeile, gitProzesse }); // prettier-ignore
module.exports = { binden: () => { ({ NAMEN_BUCH, buchGlieder, fs, gitDa } = WERKBANK_NAMEN); } }; // prettier-ignore
