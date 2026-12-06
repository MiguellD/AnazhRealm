// nerv-feld.cjs — DAS EMPFANGSFELD EINES GLIEDS (welt-nerv 1, 2.12.; Wort des Schöpfers: „wie können wir einen impuls geben,
// nervenströme, die schmerzen erzeugen, der riss der haut, des gliedes erkennbar?“).
//
// Ein Glied der Statik (ein Befehl der Kette `check:statik:glieder`) ist ein Rezeptor: es antwortet auf die Dateien, die es LIEST.
// Das Feld ERKLÄRT ein Reflex im Register der Glieder (package.json `reflexe`, reflex 1); diese Datei SIEHT ZU, ob es stimmt: als
// Vorlader (`node --require`, gesetzt vom Glieder-Läufer über NODE_OPTIONS, also auch in jedem node-Kind des Glieds) schreibt sie
// jede Datei des Baums, die er geöffnet, gelesen oder als Modul geladen hat, beim ersten Lesen als JSON-Zeile nach NERV_FELD_DATEI:
//   "stamm/dienst.js"   eine gelesene Datei          "stamm/"   ein gelistetes Verzeichnis (jede Datei direkt darin gehört zum Feld)
//   "*git"              das Glied fragt git (es kann den ganzen Baum lesen — sein Feld ist jede Datei)
//   "?stamm/neu.js"     das Glied fragte, ob eine Datei steht (existsSync · statSync · accessSync …) — kein Lesen, aber ein Teil
//                       seiner Spur (fluss 28: das Urteil hängt an dem, was ein Glied las UND erfragte; `ehrlich` zählt es nicht)
//   "*browser"          das Glied lud puppeteer (ein Browser rechnet für es — sein Urteil hängt an GPU und Treiber, es reist nie)
// Ohne NERV_FELD_DATEI tut die Datei nichts. Sie fasst kein Ergebnis an: jeder Ruf geht unverändert an das Original.
// Leser: scripts/glieder-lauf.cjs `ehrlich` (ein Reflex, der außerhalb seines erklärten Felds liest, steht rot beim Namen).
"use strict";
const ziel = process.env.NERV_FELD_DATEI;
if (ziel) {
    const fs = require("fs");
    const path = require("path");
    const ROOT = path.resolve(__dirname, "..", "..");
    const anhaengen = fs.appendFileSync;
    const feld = new Set();
    // SOFORT geschrieben, je neuem Buch eine Zeile: ein Kind, das getötet wird (der save-server unter diag-taille), erreicht sein
    // exit nie — sein Feld ging bis zum 3.12. verloren (reflex 1)
    const schreibe = (e) => {
        if (!e || feld.has(e)) return;
        feld.add(e);
        anhaengen(ziel, JSON.stringify([e]) + "\n");
    };
    const merke = (p, verzeichnis, frage) => {
        try {
            const text = p instanceof URL ? require("url").fileURLToPath(p) : Buffer.isBuffer(p) ? p.toString() : p;
            if (typeof text !== "string") return;
            const rel = path.relative(ROOT, path.resolve(text));
            if (rel.startsWith("..") || path.isAbsolute(rel)) return;
            const r = rel.split(path.sep).join("/");
            if (/^node_modules\/(puppeteer|puppeteer-core|playwright|playwright-core)\//.test(r)) return schreibe("*browser");
            if (/^(node_modules|artifacts|\.git)(\/|$)/.test(r)) return;
            schreibe(frage ? "?" + r : verzeichnis ? r + "/" : r);
        } catch (e) {}
    };
    if (process.argv[1]) merke(process.argv[1]);
    const huelle = (o, name, verzeichnis, frage) => {
        const alt = o && o[name];
        if (typeof alt !== "function") return;
        const neu = function (p) {
            merke(p, verzeichnis, frage);
            return alt.apply(this, arguments);
        };
        o[name] = Object.assign(neu, alt);
    };
    for (const n of ["readFileSync", "readFile", "openSync", "open", "createReadStream"]) huelle(fs, n, false);
    for (const n of ["readdirSync", "readdir", "opendirSync", "opendir"]) huelle(fs, n, true);
    for (const n of ["readFile", "open"]) huelle(fs.promises, n, false);
    for (const n of ["readdir", "opendir"]) huelle(fs.promises, n, true);
    for (const n of ["existsSync", "statSync", "lstatSync", "accessSync", "stat", "lstat", "access", "exists"]) huelle(fs, n, false, true);
    for (const n of ["stat", "lstat", "access"]) huelle(fs.promises, n, false, true);
    // wer git fragt, kann den ganzen Baum lesen (`git ls-files`, `git grep`, `git show`): sein Feld ist jede Datei
    const cp = require("child_process");
    const GIT = /(^|[\s"'\\/])git(\.exe)?([\s"']|$)/;
    for (const n of ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync"]) {
        const alt = cp[n];
        cp[n] = Object.assign(function (befehl) {
            if (GIT.test(String(befehl))) schreibe("*git");
            return alt.apply(this, arguments);
        }, alt);
    }
    try {
        require("module").syncBuiltinESMExports();
    } catch (e) {}
    // ein ES-Modul (`import()`, z. B. diag-vendor-anker an vendor/) lädt am gepatchten fs vorbei — der Lade-Haken des Moduls nennt
    // jede geladene Datei (Node ≥ 22.15: module.registerHooks; ohne ihn bleibt es beim fs-Haken und require.cache)
    try {
        const mod = require("module");
        if (typeof mod.registerHooks === "function")
            mod.registerHooks({
                load(url, ctx, next) {
                    if (String(url).startsWith("file:")) merke(new URL(url));
                    return next(url, ctx);
                },
            });
    } catch (e) {}
    process.on("exit", () => {
        try {
            for (const m of Object.keys(require.cache)) merke(m);
        } catch (e) {}
    });
}
