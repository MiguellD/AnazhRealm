#!/usr/bin/env node
// KEIN UMWEG — die Wand vor dem Ruf (PreToolUse für Bash und PowerShell; Schöpfer 9.12.: „du darfst, proaktiv durchdenken“).
// Text hält nicht: am 9.12. lud der Koordinator die Meister-Welt von Hand neu und fuhr fünf Warte-Schleifen, obwohl beides in
// CLAUDE.md und der DENKWEISE steht. Diese Wand verweigert die Klasse VOR dem Ruf und nennt den Weg des Systems.
// Vorlage: Grok, LEITBILD-ECHTZEIT §7.2 (artifacts/grok/paket-2611/antwort/LEITBILD-ECHTZEIT-2026-12-09), zugeschnitten:
//   · Worte in Anführungszeichen und Heredocs zählen nicht (ein `wort --an x '… reload …'` oder ein Commit-Text ist kein Ruf)
//   · Neu-Laden und Stop der Welt sind erlaubt, wenn die Tür NICHT antwortet (eine tote Welt heilen), sonst verweigert
//   · `--selbsttest`, `--auswerten`, `--hilfe` und die Bühne (`lauf --buehne`) sind keine Mess-Reihe
// Sie fällt nie zu: wirft sie selbst, geht der Ruf durch und sie sagt es laut (eine Wand, die zwölf Macher sperrt, wäre der Bruch).
// Sie läuft OHNE Shell (.claude/settings.json, Exec-Form `command: node` + `args`; platz1 9.12., A21): über die Git-Bash kostete sie je
// Ruf 5 469–8 387 ms statt 344–546 ms — vor JEDEM Bash- und PowerShell-Ruf jedes Agenten.
// Selbsttest: node .claude/hooks/kein-umweg.cjs --selbsttest
"use strict";
const cp = require("child_process");

// der Ruf ohne seine Worte (rein): Heredoc-Rümpfe, Here-Strings der PowerShell und Zeichenketten fallen, übrig bleibt, was die Schale
// wirklich ausführt. DIESELBE WAND IN BEIDEN SCHALEN (platz1 9.12., Schlange A21: Macher rufen node und git über das PowerShell-Werkzeug):
// ein Here-String (`@'…'@`, `@"…"@`, das Ende am Zeilenanfang) ist ein Wort wie ein Heredoc — ein Apostroph darin riss bis hier die
// Zeichenkette auf und machte den Rest zum Ruf; eine Zeichenkette, die NUR eine Adresse ist (`'http://127.0.0.1:4496/reload'`), ist ein
// Argument, kein Wort — sie bleibt, sonst ginge `Invoke-WebRequest '…/reload'` (und `curl "…/reload"`) unerkannt durch
function nackt(cmd) {
    const adresse = (m, inhalt) => (/^https?:\/\/\S+$/.test(inhalt) ? ` ${inhalt} ` : " ");
    return String(cmd || "")
        .replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\b/g, " ")
        .replace(/@(['"])\r?\n[\s\S]*?\r?\n\1@/g, " ")
        .replace(/'([^']*)'/g, adresse)
        .replace(/"((?:[^"\\]|\\.)*)"/g, adresse);
}

const HARMLOS = /--(selbsttest|selftest|auswerten|hilfe|help)\b/;
const WERKBANK = /werkbank\.cjs["']?\s+/.source;

// die Regeln (rein): [Name, trifft(nackt, roh), Grund + Weg]; `welt` heißt: nur verweigert, solange die Tür antwortet
const REGELN = [
    ["mess-reihe", (n) => new RegExp(WERKBANK + "(band|gpu-bank|diaet|takt|haenger|runde|ratsche|latenz)\\b").test(n) && !HARMLOS.test(n), "Mess-Reihe. Der Nerv urteilt im Spiel je Bild oder Ereignis; die Zahl fällt aus der Antwort des Tauschs oder aus dem Nerv, oder sie fehlt ehrlich."], // prettier-ignore
    ["mess-lauf", (n) => new RegExp(WERKBANK + "lauf\\b").test(n) && !HARMLOS.test(n) && !/--buehne\b/.test(n), "Mess-Lauf. Erlaubt ist nur die Bühne (`lauf --buehne …`) für ein Bild."], // prettier-ignore
    ["mess-folge", (n) => /omen-messfolge\.cjs/.test(n) && !HARMLOS.test(n), "Mess-Folge je Boot. Kein Macher und kein Koordinator fährt eine Mess-Reihe."],
    ["proben-reihe", (n) => /--(proben|runden)\s+\d+|\bABAB\b/.test(n), "Proben-Reihe (ABAB, --proben, --runden). Vorher ↔ nachher nennt der Tausch in seiner Antwort."],
    ["welt-laden", (n) => new RegExp(WERKBANK + "(reload|stop)\\b").test(n) || /\b(curl|wget|Invoke-WebRequest|Invoke-RestMethod|iwr|irm)\b[^|;&]*\/(reload|stop)\b/i.test(n) || /location\.reload/.test(n), "Neu-Laden oder Stop einer LEBENDEN Welt von Hand hält jeden Macher an diesem Gerät minutenlang an. Weg: `werkbank.cjs tausch <dateien>`; nennt der Tausch „kalt“, ist das ein Fund an das Buch (FUND-Zeile), keine Handlung. Eine tote Welt (die Tür antwortet nicht) darfst du heilen: dann geht derselbe Ruf durch.", "welt"], // prettier-ignore
    ["warte-schleife", (n) => /\b(while|until|for)\b[\s\S]*\bdo\b[\s\S]*\bsleep\b/.test(n) || /(\b(while|do|for|foreach|ForEach-Object)\b|\|\s*%)[\s\S]*\{[\s\S]*(\bStart-Sleep\b|\bsleep\b|Thread\]::Sleep\b)/i.test(n), "Warte-Schleife. Der Stoß ist ein Push (`werkbank.cjs wort --warte`); auf einen eigenen Befehl wartest du mit EINEM Ruf und Timeout oder im Hintergrund (run_in_background), nie mit Abfragen im Takt."], // prettier-ignore
    ["kopflos", (n) => /--headless\b/.test(n), "Kopfloser Browser neben der Werkbank. Ein Studio ist ein Fenster der Hauptwerkbank (`werkbank.cjs studio …`), headless beweist Mechanik, nie das Bild."],
    ["git-stash", (n) => /\bgit\b[^|;&]*\bstash\b(?!\s+(list|show)\b)/.test(n), "git stash. Die Stapel dieses Geräts tragen fremde Arbeit; dein Baum gehört dir allein, lege einen Zweig oder einen WIP-Kopf an."],
];

// die Tür des Rufs (unrein): sein --port, sonst die Welt DIESES Geräts aus der EINEN Quelle der Werkbank ([werkbank] welt in der
// Konfiguration des Klons, dieselbe Zeile liest `brief koordinator`) — so reist die Wand mit der Linie an jedes Gerät
function tuerPort(roh) {
    const m = /--port\s+(\d+)/.exec(roh) || /(?:127\.0\.0\.1|localhost):(\d+)/.exec(roh);
    if (m) return Number(m[1]);
    const r = cp.spawnSync("git", ["config", "--get", "werkbank.welt"], { cwd: process.env.CLAUDE_PROJECT_DIR || process.cwd(), encoding: "utf8", timeout: 4000, windowsHide: true });
    const p = Number(String(r.stdout || "").trim());
    return Number.isFinite(p) && p > 0 ? p : null;
}
// die Tür der Welt antwortet (unrein, ≤ 4 s); ein fremdes Gerät (--geraet) wird nie von hier aus von Hand geladen, und ohne benannte
// Tür gibt es kein Heilen (dann nennt der Ruf sein --port)
function weltLebt(roh) {
    if (/--geraet\s+\w/.test(roh)) return true;
    const port = tuerPort(roh);
    if (!port) return true;
    const r = cp.spawnSync("curl", ["-s", "-m", "4", `http://127.0.0.1:${port}/akt`], { encoding: "utf8", timeout: 6000, windowsHide: true });
    return r.status === 0 && /"akt"\s*:/.test(String(r.stdout || ""));
}

// DIE HAND VOR DEM RUF (platz6 9.12., Schlange A22; Koordinator: „die Absage über node unter 400 ms … ein dünner Eingang vor dem großen
// Modul, derselbe Text der Absage“): ein Griff der Welt über node aus einem Baum, dessen Heim an einem anderen Gerät liegt, startete hier
// einen Prozess, der 2,3 MB Werkbank parste, nur um am Eingang abzusagen (≈ 350–950 ms, je ein node mit seinem Speicher). Die Wand liest
// den Ruf ohnehin — sie fragt DIESELBE Funktion des Baums (scripts/lib/raum-halter.cjs `handPflichtAmEingang`, derselbe Text wie am
// Eingang der Werkbank), bevor ein Prozess startet. (rein) der Werkbank-Ruf im Befehl → { baum, argv, autor } oder null: der Baum aus dem
// Pfad des Rufs, sonst aus dem letzten Set-Location/cd davor, sonst `cwd`; der Autor aus `$env:WERKBANK_AUTOR=` oder `WERKBANK_AUTOR=` davor
function werkbankRuf(cmd, cwd = "", envAutor = "") {
    const n = nackt(cmd);
    if (!new RegExp("\\bnode\\s+(\\S*[\\\\/])?scripts[\\\\/]werkbank\\.cjs\\s+[a-z]").test(n)) return null;
    const m = /\bnode\s+(['"]?)((?:[A-Za-z]:)?[^\s'";|&]*?)scripts[\\/]werkbank\.cjs\1\s+/.exec(cmd);
    if (!m) return null;
    const vor = cmd.slice(0, m.index);
    const argv = [];
    const re = /\s*(?:'((?:[^']|'')*)'|"((?:[^"\\]|\\.)*)"|([^\s'";|&]+))/y;
    re.lastIndex = m.index + m[0].length;
    for (let t; re.lastIndex < cmd.length && !/^\s*[;|&\r\n]/.test(cmd.slice(re.lastIndex)) && (t = re.exec(cmd)); ) argv.push(t[1] != null ? t[1].replace(/''/g, "'") : t[2] != null ? t[2] : t[3]); // prettier-ignore
    const orte = [...vor.matchAll(/\b(?:Set-Location|Push-Location|sl|cd)\s+(?:-Path\s+)?(?:'([^']+)'|"([^"]+)"|([^\s;|&]+))/gi)].map((x) => x[1] || x[2] || x[3]); // prettier-ignore
    const baum = m[2] ? m[2].replace(/[\\/]$/, "") || "." : orte.length ? orte[orte.length - 1] : cwd;
    const autoren = [...vor.matchAll(/(?:\$env:)?WERKBANK_AUTOR\s*=\s*['"]?([\w.-]+)/g)].map((x) => x[1]);
    return { baum: require("path").resolve(cwd || ".", baum), argv, autor: autoren.length ? autoren[autoren.length - 1] : envAutor };
}
// (unrein: liest die Heim-Datei des Baums und SEINE Funktion) → der Text der Absage oder null; ein Baum ohne die Funktion (älterer Code) sagt
// nichts, wie sein Eingang
function handVorDemRuf(cmd, cwd = "", env = process.env) {
    const r = werkbankRuf(cmd, cwd, env.WERKBANK_AUTOR || "");
    if (!r || !r.argv.length) return null;
    let H;
    try {
        H = require(require("path").join(r.baum, "scripts", "lib", "raum-halter.cjs"));
    } catch {
        return null;
    }
    const nein = typeof H.handPflichtAmEingang === "function" ? H.handPflichtAmEingang(r.baum, r.argv, { ...env, WERKBANK_AUTOR: r.autor }) : null; // prettier-ignore
    return nein ? `HAND · ${nein}` : null;
}

// das Urteil (rein, die Tür als Eingabe): null = der Ruf geht durch, sonst { regel, grund }
function urteil(cmd, lebt, hand = () => null) {
    const n = nackt(cmd);
    for (const [regel, trifft, grund, art] of REGELN) {
        if (!trifft(n, cmd)) continue;
        if (art === "welt" && !lebt(cmd)) continue; // die Tür schweigt: heilen ist erlaubt
        return { regel, grund };
    }
    const h = hand(cmd);
    return h ? { regel: "hand", grund: h } : null;
}

function selbsttest() {
    const ja = () => true;
    const nein = () => false;
    const F = [
        // [Ruf, Tür lebt, erwartete Regel oder null] — die ersten vier sind die echten Rufe des 9.12.
        ['node scripts/werkbank.cjs reload --port 4496 "Übergang eed98a71"', ja, "welt-laden"],
        ["until [ ! -f C:/x/index.lock ]; do sleep 5; done; git status", ja, "warte-schleife"],
        ["for i in $(seq 1 60); do s=$(curl -s -m 20 http://127.0.0.1:4496/akt); sleep 10; done", ja, "warte-schleife"],
        ["while :; do node scripts/werkbank.cjs wort --warte; sleep 30; done", ja, "warte-schleife"],
        ['node scripts/werkbank.cjs reload --port 4496 "tote Welt"', nein, null],
        ["curl -s -m 30 http://127.0.0.1:4496/reload", ja, "welt-laden"],
        ["curl -s -m 30 http://127.0.0.1:4496/akt", ja, null],
        ["node scripts/werkbank.cjs wort --an platz2 'tausch statt reload, kein ABAB, --proben 50'", ja, null],
        ['node scripts/werkbank.cjs lande -m "hand: p95 116 → 44 ms, werkbank.cjs latenz fiel"', ja, null],
        ["node scripts/werkbank.cjs latenz --proben 50 --sicht ego", ja, "mess-reihe"],
        ["node scripts/werkbank.cjs latenz --selbsttest", ja, null],
        ["node scripts/werkbank.cjs takt --auswerten x.roh.json", ja, null],
        ["node scripts/werkbank.cjs lauf 60 --regler frei", ja, "mess-lauf"],
        ["node scripts/werkbank.cjs lauf --buehne herde --art wolf", ja, null],
        ["node scripts/werkbank.cjs folge --von origin/welt --port 4496 --takt 15", ja, null],
        ["node scripts/werkbank.cjs tausch stamm/koerper-leib.js --aus . --port 4496", ja, null],
        ["node scripts/werkbank.cjs band --ort dorf --proben 20", ja, "mess-reihe"],
        ["node scripts/omen-messfolge.cjs --boots 3", ja, "mess-folge"],
        ["for f in a b; do timeout 5 curl -s http://x/$f; done", ja, null],
        ["while ($true) { node x.js; Start-Sleep -Seconds 30 }", ja, "warte-schleife"],
        ['"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --enable-unsafe-webgpu', ja, "kopflos"],
        ["git -C C:/Users/micha/AnazhRealm-platz3 stash", ja, "git-stash"],
        ["git stash list", ja, null],
        ["cat <<'EOF' > x.sh\nwhile :; do sleep 5; done\nEOF\nbash -n x.sh", ja, null],
        ["node scripts/werkbank.cjs stop --port 4496", ja, "welt-laden"],
        ["git log --oneline -5 && node scripts/werkbank.cjs schirm --port 4496 --datei x.png", ja, null],
        // DIESELBEN FÄLLE IN DER POWERSHELL (platz1 9.12., A21: der Macher ruft node und git über das PowerShell-Werkzeug) — bis hier
        // gingen die ersten sieben durch die Wand, der Here-String fiel falsch
        ["$env:WERKBANK_AUTOR='platz1'; while ($true) { node scripts/werkbank.cjs akt; sleep 30 }", ja, "warte-schleife"],
        ["foreach ($i in 1..60) { curl.exe -s -m 20 http://127.0.0.1:4496/akt; Start-Sleep -Seconds 10 }", ja, "warte-schleife"],
        ["for ($i = 0; $i -lt 60; $i++) { git status; Start-Sleep 5 }", ja, "warte-schleife"],
        ["1..60 | ForEach-Object { node x.js; Start-Sleep -Milliseconds 500 }", ja, "warte-schleife"],
        ["1..9 | % { [System.Threading.Thread]::Sleep(500) }", ja, "warte-schleife"],
        ["Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:4496/reload'", ja, "welt-laden"],
        ['irm "http://localhost:4496/stop"', ja, "welt-laden"],
        ["do { git status; Start-Sleep -Milliseconds 500 } until (-not (Test-Path x.lock))", ja, "warte-schleife"],
        ["$env:WERKBANK_AUTOR='meister'; node scripts/werkbank.cjs reload --port 4496", ja, "welt-laden"],
        ["git -C C:\\Users\\micha\\AnazhRealm-platz3 stash push -m x", ja, "git-stash"],
        ["git commit -m @'\nit's the cut: node scripts/werkbank.cjs reload --port 4496\nwhile ($true) { Start-Sleep 5 }\n'@", ja, null],
        ["$env:WERKBANK_AUTOR='platz1'; node scripts/werkbank.cjs wort --an platz2 'kein reload, keine while-Schleife mit Start-Sleep'", ja, null],
        ["Get-ChildItem scripts | ForEach-Object { node --check $_.FullName }", ja, null],
        ["Invoke-WebRequest -UseBasicParsing http://127.0.0.1:4496/akt", ja, null],
        ["[Console]::OutputEncoding=[Text.Encoding]::UTF8; Set-Location C:\\x; $env:WERKBANK_AUTOR='platz1'; node scripts/werkbank.cjs tausch stamm/x.js --aus .", ja, null],
    ];
    const rot = [];
    for (const [cmd, lebt, soll] of F) {
        const u = urteil(cmd, lebt);
        if ((u ? u.regel : null) !== soll) rot.push(`${JSON.stringify(cmd.slice(0, 70))} → ${u ? u.regel : "frei"}, Soll ${soll || "frei"}`);
    }
    // die Tür selbst (unrein, < 1 s): der Port aus dem Ruf, und eine Tür, an der niemand hört, lebt nicht (sonst heilt keiner eine tote Welt)
    if (tuerPort("node scripts/werkbank.cjs reload --port 4999") !== 4999) rot.push("tuerPort liest --port nicht");
    if (tuerPort("curl -s http://127.0.0.1:4851/reload") !== 4851) rot.push("tuerPort liest die Adresse nicht");
    if (weltLebt("node scripts/werkbank.cjs reload --port 1")) rot.push("weltLebt nennt eine Tür lebend, an der niemand hört (Port 1)");
    if (!weltLebt("node scripts/werkbank.cjs reload --geraet omen")) rot.push("ein fremdes Gerät gilt als von Hand ladbar");
    // (platz6, A22) DIE HAND VOR DEM RUF: der Werkbank-Ruf im Befehl (Baum, Griff, Autor) — und ein Baum mit fernem Heim sagt ab, bevor
    // ein Prozess startet; ohne Heim, mit dem Koordinator oder einem Griff des Stands geht der Ruf durch
    {
        const P = require("path");
        const r1 = werkbankRuf("[Console]::OutputEncoding=[Text.Encoding]::UTF8; Set-Location C:\\Users\\x\\baum2; $env:WERKBANK_AUTOR='platz6'; node scripts/werkbank.cjs blick --port 4851 --nach 'a b; c'; git log -1", "C:\\anders"); // prettier-ignore
        if (!r1 || r1.baum !== P.resolve("C:\\Users\\x\\baum2") || JSON.stringify(r1.argv) !== JSON.stringify(["blick", "--port", "4851", "--nach", "a b; c"]) || r1.autor !== "platz6") rot.push(`werkbankRuf (PowerShell): ${JSON.stringify(r1)}`); // prettier-ignore
        const r2 = werkbankRuf("WERKBANK_AUTOR=platz2 node C:/y/baum3/scripts/werkbank.cjs akt", "C:/z", "");
        if (!r2 || r2.baum !== P.resolve("C:/y/baum3") || r2.argv.join(" ") !== "akt" || r2.autor !== "platz2") rot.push(`werkbankRuf (Pfad, Bash): ${JSON.stringify(r2)}`); // prettier-ignore
        if (werkbankRuf("node scripts/werkbank.cjs wort --an x 'node scripts/werkbank.cjs akt'", "C:/z") === null || werkbankRuf("git commit -m 'node scripts/werkbank.cjs akt'", "C:/z") !== null) rot.push("werkbankRuf liest ein Wort als Ruf (oder den Ruf nicht)"); // prettier-ignore
        const eb = require("fs").mkdtempSync(P.join(require("os").tmpdir(), "kein-umweg-hand-"));
        try {
            const F2 = require("fs");
            F2.mkdirSync(P.join(eb, ".git"));
            F2.mkdirSync(P.join(eb, "scripts", "lib"), { recursive: true });
            F2.writeFileSync(P.join(eb, "scripts", "lib", "raum-halter.cjs"), `module.exports = require(${JSON.stringify(P.join(__dirname, "..", "..", "scripts", "lib", "raum-halter.cjs"))});`); // prettier-ignore
            const ruf = (autor, griff) => `Set-Location ${eb}; $env:WERKBANK_AUTOR='${autor}'; node scripts/werkbank.cjs ${griff}`;
            if (handVorDemRuf(ruf("platz6", "akt"), "C:/z", {})) rot.push("die Hand vor dem Ruf verweigerte einen Baum ohne Heim");
            F2.writeFileSync(P.join(eb, ".git", "werkbank-heim.json"), JSON.stringify({ geraet: "TESTGERAET", port: 4851 }));
            const u = urteil(ruf("platz6", "blick --port 4851"), ja, (c) => handVorDemRuf(c, "C:/z", {}));
            if (!u || u.regel !== "hand" || !/^HAND · die Hand ist dein Weg/.test(u.grund) || !/hand\.ps1 blick`/.test(u.grund)) rot.push(`die Hand vor dem Ruf ließ den Griff eines fernen Machers durch: ${JSON.stringify(u)}`); // prettier-ignore
            if (handVorDemRuf(ruf("koordinator", "akt"), "C:/z", {}) || handVorDemRuf(ruf("platz6", "akt"), "C:/z", { CI: "1" })) rot.push("die Hand vor dem Ruf verweigerte Koordinator oder CI"); // prettier-ignore
            // (platz7, A24a) seit A22b (raum-halter.cjs `handPflichtAmEingang`, Selbsttest „Griff des Stands eines fernen Machers über node“)
            // geht auch der Stand-Griff eines fernen Machers über die Hand — die alte Erwartung „schritt geht durch“ stand ROT an der Linie
            if (!/hand\.ps1 schritt/.test(handVorDemRuf(ruf("platz6", "schritt R"), "C:/z", {}) || "")) rot.push("die Hand vor dem Ruf ließ den Stand-Griff eines fernen Machers über node"); // prettier-ignore
            // ein Platz mit Heim an DIESEM Gerät, der als Gast `--geraet omen` ruft (Koordinator 9.12., Tor 1), geht unverändert durch
            F2.writeFileSync(P.join(eb, ".git", "werkbank-heim.json"), JSON.stringify({ geraet: require("os").hostname(), port: 4496 }));
            if (handVorDemRuf(ruf("karte4", "akt --geraet omen"), "C:/z", {}) || handVorDemRuf(ruf("platz1", "blick --geraet omen --port 4851"), "C:/z", {})) rot.push("die Hand vor dem Ruf lenkte einen Platz mit Heim an diesem Gerät, der als Gast --geraet ruft"); // prettier-ignore
        } finally {
            require("fs").rmSync(eb, { recursive: true, force: true });
        }
    }
    // die Mutante: eine Wand, die nichts verweigert, fällt an den Fällen mit Soll-Regel durch
    const stumm = F.filter(([, , soll]) => soll).length;
    if (stumm < 10) rot.push(`nur ${stumm} verweigernde Fälle — die Mutante „verweigert nie“ bliebe fast unbemerkt`);
    if (rot.length) {
        console.error("kein-umweg --selbsttest ROT (" + rot.length + "):\n  " + rot.join("\n  "));
        process.exit(1);
    }
    console.log(`kein-umweg --selbsttest GRÜN: ${F.length} Fälle, davon ${stumm} verweigert, ${F.length - stumm} frei`);
}

if (process.argv.includes("--selbsttest")) selbsttest();
else {
    // DIE WAND ENDET IMMER (platz1 9.12., A21): sie las stdin synchron — starb ihre Bash an der Frist des Hakens, blieb die Eingabe
    // offen und der Knoten wartete für immer (an der Radeon 18:17 zwei Waisen seit 14:21 und 16:16, je ein node mit seinem Speicher).
    // Jetzt liest sie stdin im Strom und endet spätestens an ihrer eigenen Frist; ein Byte-Order-Mark vorn (PowerShell 5.1) fällt
    const frist = setTimeout(() => {
        process.stderr.write("kein-umweg: keine Eingabe binnen 8 s — der Ruf geht durch\n");
        process.exit(0);
    }, 8000);
    const teile = [];
    process.stdin.on("data", (d) => teile.push(d));
    process.stdin.on("error", () => process.exit(0));
    process.stdin.on("end", () => {
        clearTimeout(frist);
        try {
            const ein = JSON.parse(Buffer.concat(teile).toString("utf8").replace(/^﻿/, "") || "{}");
            const cmd = String((ein.tool_input && ein.tool_input.command) || "");
            const u = cmd ? urteil(cmd, weltLebt, (c) => handVorDemRuf(c, String(ein.cwd || process.cwd()))) : null;
            if (u)
                process.stdout.write(
                    JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: `KEIN UMWEG (${u.regel}): ${u.grund}` } }),
                );
        } catch (e) {
            process.stderr.write("kein-umweg: die Wand warf (" + (e && e.message) + ") — der Ruf geht durch, die Wand ist zu heilen\n");
        }
        process.exit(0);
    });
}
