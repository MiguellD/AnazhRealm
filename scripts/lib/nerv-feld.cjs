// nerv-feld.cjs — DAS EMPFANGSFELD EINES GLIEDS (welt-nerv 1, 2.12.; Wort des Schöpfers: „wie können wir einen impuls geben,
// nervenströme, die schmerzen erzeugen, der riss der haut, des gliedes erkennbar?“).
//
// Ein Glied der Statik (ein Befehl der Kette `check:statik:glieder`) ist ein Rezeptor: es antwortet auf die Dateien, die es LIEST.
// Dieses Feld pflegt keiner von Hand — der Körper lernt es, indem er zusieht: als Vorlader (`node --require`, gesetzt vom
// Glieder-Läufer über NODE_OPTIONS, also auch in jedem node-Kind des Glieds) schreibt diese Datei beim Ende des Prozesses jede
// Datei des Baums, die er geöffnet, gelesen oder als Modul geladen hat, als eine JSON-Zeile nach NERV_FELD_DATEI:
//   "stamm/dienst.js"   eine gelesene Datei          "stamm/"   ein gelistetes Verzeichnis (jede Datei direkt darin gehört zum Feld)
//   "*git"              das Glied fragt git (es kann den ganzen Baum lesen — sein Feld ist jede Datei)
// Ohne NERV_FELD_DATEI tut die Datei nichts. Sie fasst kein Ergebnis an: jeder Ruf geht unverändert an das Original.
// Leser: scripts/glieder-lauf.cjs (`--nerv`: nur die Glieder feuern, deren Feld eine geänderte Datei berührt).
"use strict";
const ziel = process.env.NERV_FELD_DATEI;
if (ziel) {
    const fs = require("fs");
    const path = require("path");
    const ROOT = path.resolve(__dirname, "..", "..");
    const anhaengen = fs.appendFileSync;
    const feld = new Set();
    const merke = (p, verzeichnis) => {
        try {
            const text = p instanceof URL ? require("url").fileURLToPath(p) : Buffer.isBuffer(p) ? p.toString() : p;
            if (typeof text !== "string") return;
            const rel = path.relative(ROOT, path.resolve(text));
            if (rel.startsWith("..") || path.isAbsolute(rel)) return;
            const r = rel.split(path.sep).join("/");
            if (/^(node_modules|artifacts|\.git)(\/|$)/.test(r)) return;
            if (verzeichnis) feld.add(r + "/");
            else if (r) feld.add(r);
        } catch (e) {}
    };
    const huelle = (o, name, verzeichnis) => {
        const alt = o && o[name];
        if (typeof alt !== "function") return;
        const neu = function (p) {
            merke(p, verzeichnis);
            return alt.apply(this, arguments);
        };
        o[name] = Object.assign(neu, alt);
    };
    for (const n of ["readFileSync", "readFile", "openSync", "open", "createReadStream"]) huelle(fs, n, false);
    for (const n of ["readdirSync", "readdir", "opendirSync", "opendir"]) huelle(fs, n, true);
    for (const n of ["readFile", "open"]) huelle(fs.promises, n, false);
    for (const n of ["readdir", "opendir"]) huelle(fs.promises, n, true);
    // wer git fragt, kann den ganzen Baum lesen (`git ls-files`, `git grep`, `git show`): sein Feld ist jede Datei
    const cp = require("child_process");
    const GIT = /(^|[\s"'\\/])git(\.exe)?([\s"']|$)/;
    for (const n of ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync"]) {
        const alt = cp[n];
        cp[n] = Object.assign(function (befehl) {
            if (GIT.test(String(befehl))) feld.add("*git");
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
            if (process.argv[1]) merke(process.argv[1]);
            for (const m of Object.keys(require.cache)) merke(m);
            anhaengen(ziel, JSON.stringify([...feld]) + "\n");
        } catch (e) {}
    });
}
