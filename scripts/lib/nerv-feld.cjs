// nerv-feld.cjs — DAS EMPFANGSFELD EINES GLIEDS (welt-nerv 1, 2.12.; Wort des Schöpfers: „wie können wir einen impuls geben,
// nervenströme, die schmerzen erzeugen, der riss der haut, des gliedes erkennbar?“).
//
// Ein Glied der Statik (ein Befehl der Kette `check:statik:glieder`) ist ein Rezeptor: es antwortet auf die Dateien, die es LIEST.
// Das Feld ERKLÄRT ein Reflex im Register der Glieder (package.json `reflexe`, reflex 1); diese Datei SIEHT ZU, ob es stimmt: als
// Vorlader (`node --require`, gesetzt vom Glieder-Läufer über NODE_OPTIONS, also auch in jedem node-Kind des Glieds) schreibt sie
// jede Datei des Baums, die er geöffnet, gelesen oder als Modul geladen hat, beim ersten Lesen als JSON-Zeile nach NERV_FELD_DATEI:
//   "stamm/dienst.js"   eine gelesene Datei          "stamm/"   ein gelistetes Verzeichnis (jede Datei direkt darin gehört zum Feld)
//   "*git"              das Glied fragt git (die Wand des erklärten Felds: ein Reflex, der git fragt, erklärt „*git“)
//   "!git <ort> <arg>"  eine lesende Frage an git im Baum — ein Orakel: der Leser stellt sie neu und vergleicht die Antwort (fluss 30)
//   "*gitroh"           eine Frage an git, die kein Orakel ist (schreibend, asynchron, mit Eingabe) — das Urteil hängt am ganzen Baum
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
    const steht = fs.existsSync; // vor jeder Hülle gegriffen: die eigene Frage schreibt nichts ins Feld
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
            // EIN LESEN INS LEERE IST EINE FRAGE (werk19; 7.12. stand `werkbank.cjs hilfe --selbsttest` an jedem Nerv rot: „las
            // .config/config.cjs, .config/puppeteerrc.cjs (und 145 weitere)“ — die Suche der Konfiguration beim Laden von puppeteer, keine
            // davon steht): wer eine Datei öffnen will, die nicht steht, fragt, ob sie steht — wie existsSync, nie ein Lesen
            const leer = !frage && !verzeichnis && !feld.has(r) && !steht(path.resolve(text));
            schreibe(frage || leer ? "?" + r : verzeichnis ? r + "/" : r);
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
    // DIE FRAGE AN GIT IST EIN ORAKEL (fluss 30; die Urteile der Radeon 6.12., 6 h: sechs Glieder fragten git — diag-ci-deckung
    // --selftest Median 192 s, diag-betriebsgesetz 49 s, diag-ci-deckung 34 s, glieder-lauf --selbsttest 25 s, diag-source-probes 5 s,
    // bump-version --selftest 3 s — und hingen darum am ganzen Baum samt Kopf: jeder fremde Kopf ließ sie neu laufen, ≈ 300 s je
    // verlorenem Rennen): eine LESENDE Frage im Baum, synchron und ohne Eingabe, steht als „!git <ort> <argumente>“ in der Spur — der
    // Leser stellt sie am eigenen Stand neu und vergleicht die Antwort (Shake `addOracle`, Mitchell: ein Orakel läuft in jedem Bau,
    // eine gleiche Antwort macht nichts ungültig). Eine Frage außerhalb des Baums (ein Selbsttest mit eigenem Probe-Repo im Temp)
    // liest ihn nicht und steht nicht in der Spur; jede andere (schreibend, asynchron, mit Eingabe, mit Shell-Zeichen) steht als
    // „*gitroh“ — dann bleibt das Glied am Schlüssel des Baums. „*git“ steht bei jeder Frage (die Wand des erklärten Felds liest es)
    const cp = require("child_process");
    const GIT = /(^|[\s"'\\/])git(\.exe)?([\s"']|$)/;
    const GIT_DATEI = /(^|[\\/])git(\.exe)?$/i;
    const LESEND = new Set(["ls-files", "ls-tree", "rev-parse", "log", "show", "rev-list", "merge-base", "diff", "cat-file", "status", "check-ignore", "grep", "describe", "symbolic-ref", "for-each-ref", "show-ref", "name-rev", "blame", "shortlog", "--version", "version"]); // prettier-ignore
    const worte = (s) => (/[|&;<>$`()%'^\r\n]/.test(s) ? null : (s.match(/"[^"]*"|\S+/g) || []).map((w) => w.replace(/^"(.*)"$/, "$1")));
    const gitFrage = (n, a) => {
        let datei, args, opts;
        if (n === "execSync" || n === "exec") {
            const w = worte(String(a[0]));
            if (!w || !w.length) return "*gitroh";
            [datei, args, opts] = [w[0], w.slice(1), a[1] || {}];
        } else [datei, args, opts] = [String(a[0]), Array.isArray(a[1]) ? a[1].map(String) : [], (Array.isArray(a[1]) ? a[2] : a[1]) || {}]; // prettier-ignore
        if (!GIT_DATEI.test(datei)) return "*gitroh";
        let ort = path.resolve(String(opts.cwd || process.cwd()));
        const vorn = [];
        let i = 0;
        for (; i < args.length; i++) {
            const x = args[i];
            if (x === "-C") ort = path.resolve(ort, String(args[++i] || ""));
            else if (x === "-c") vorn.push(x, String(args[++i] || ""));
            else if (/^(--no-pager|--no-optional-locks|-P|--literal-pathspecs)$/.test(x)) vorn.push(x);
            else break;
        }
        const env = opts.env || {};
        if (args.some((x) => /^--(git-dir|work-tree|namespace)\b/.test(x)) || ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE"].some((k) => env[k])) return "*gitroh"; // prettier-ignore
        const rel = path.relative(ROOT, ort);
        if (rel.startsWith("..") || path.isAbsolute(rel)) return null; // außerhalb des Baums: die Frage liest ihn nicht
        const sub = args[i];
        const lesend = LESEND.has(sub) || (sub === "config" && args.some((x) => /^(--get|--get-all|--get-regexp|--bool|--list|-l)$/.test(x))) || (sub === "branch" && args.includes("--show-current")); // prettier-ignore
        if (!lesend || !/Sync$/.test(n) || opts.input != null) return "*gitroh";
        return "!git " + JSON.stringify([rel.split(path.sep).join("/") || ".", [...vorn, ...args.slice(i)]]);
    };
    for (const n of ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync"]) {
        const alt = cp[n];
        cp[n] = Object.assign(function (befehl) {
            if (GIT.test(String(befehl))) {
                schreibe("*git");
                let e = "*gitroh";
                try {
                    e = gitFrage(n, arguments);
                } catch (x) {}
                if (e) schreibe(e);
            }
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
