// DER ANKUNFTS-AUTOMAT des Koordinators (1.12.): nimmt dem Koordinator die Handarbeit je Vorprüf-Kopf.
//   node ankunft.cjs --saat      alle heutigen Zweig-Köpfe als gesehen merken (kein Urteil, keine Post)
//   node ankunft.cjs --trocken   EIN Umlauf, druckt nur, was er täte
//   node ankunft.cjs             Schleife (alle 240 s)
//   node ankunft.cjs --frei <sha40>   einen gehaltenen Kopf von Hand freigeben (nächster Umlauf startet die Kette)
// Je NEUEM Vorprüf-Kopf einer Bahn: Wände (glatt gegen main · Paket/Bild · Pflicht-Wände · Wachstum · Siegel) → Stempel-Kette (wartet selbst auf die
// Batterie). Je rotem Job eines verfolgten Kopfs: die roten Zeilen binnen eines Umlaufs in den Briefkasten der Bahn.
// Ereignisse stehen als Zeile „EREIGNIS …“ auf stdout — der Koordinator liest nur diese.
const cp = require("child_process"), fs = require("fs"), path = require("path");
const R = "C:/Users/micha/AnazhRealm-profiband";
const A = "C:/Users/micha/AppData/Local/Temp/claude/3c7f7ef9549389d2/9198e0cd-302f-42e2-be9b-9e3a035ce699/scratchpad";
const S = "C:/Users/micha/AppData/Local/Temp/claude/5922d96c36b34865/a6821565-3859-46cf-81cf-755ad35a64d7/scratchpad";
const D = __dirname.replace(/\\/g, "/");
const BASH = "C:/Program Files/Git/bin/bash.exe";
const ZUSTAND = D + "/zustand.json";
const arg = process.argv.slice(2);
const TROCKEN = arg.includes("--trocken"), SAAT = arg.includes("--saat");
const AUS = /^(main|integ-probe|koordination|punkte-maschine|gh-pages)$|-wip$|-alt$|^w28-|^buendel-|^dependabot/;
const WUERFEL = /Mehrspieler-Wand|Kampf und Maus|Kamera-Laub|Fall-Waechter|Studio-Dither-Blende|Der Körper steht|Settlement-Kanal|Persistenz-Härtung Teil 1|Stand-Takt|Die Klang-Linse/; // am main benannt (würfelt bis mp-folge 3) — Post ohne Auftrag
const SIEGEL = /(^|[^\wäöüß])(fertig|vollendet|vollzogen|schluss|SCOPE ZU)([^\wäöüß]|$)/i;
const SPIEL = /^(stamm\/|worlds\/|index\.html$|[^/]+\.js$)/, BILD = /^cloud-post\/.+\.(png|jpe?g|webp)$/i;
for (const d of ["ketten", "post", "logs"]) fs.mkdirSync(D + "/" + d, { recursive: true });

const uhr = () => new Date().toTimeString().slice(0, 5);
const tag = () => { const d = new Date(); return d.getDate() + "." + (d.getMonth() + 1) + "."; };
const melde = (...t) => console.log("EREIGNIS " + uhr() + " " + t.join(" "));
const git = (a, o = {}) => cp.execFileSync("git", a, { cwd: R, encoding: "utf8", maxBuffer: 64e6, stdio: ["ignore", "pipe", "pipe"], ...o }).trim();
const gitOk = (a) => { try { git(a); return true; } catch { return false; } };
const lauf = (cmd, a, ms = 90000) => { try { return { rc: 0, aus: cp.execFileSync(cmd, a, { cwd: R, encoding: "utf8", maxBuffer: 64e6, timeout: ms, stdio: ["ignore", "pipe", "pipe"] }) }; } catch (e) { return { rc: e.status == null ? 99 : e.status, aus: String(e.stdout || "") + String(e.stderr || "") }; } };
const lies = () => { try { return JSON.parse(fs.readFileSync(ZUSTAND, "utf8")); } catch { return { gesehen: {}, koepfe: {} }; } };
const schreib = (z) => { if (!TROCKEN) fs.writeFileSync(ZUSTAND, JSON.stringify(z, null, 1)); };
const kinder = new Map(); // sha → ChildProcess der Kette

function koepfeAmRemote() {
    const aus = {};
    for (const z of git(["ls-remote", "origin", "refs/heads/*"]).split("\n")) {
        const m = /^([0-9a-f]{40})\trefs\/heads\/(.+)$/.exec(z);
        if (m) aus[m[2]] = m[1];
    }
    return aus;
}

// EIN Blick auf die Läufe am Kopf: { lauf, fertig, erfolg, rot: [{job, gruppe, schritt}] }
function ciBlick(sha) {
    const r = lauf("node", [A + "/wz/ci-rot.cjs", sha], 60000);
    const k = /^(\d{8,}) Code-Check (\S+)\/(\S+)/m.exec(r.aus);
    const rot = [];
    for (const m of r.aus.matchAll(/^ {3}ROT (\d+) (.+?) \[failure\].*?Schritt: (.+?)(?: \| Urteil|$)/gm)) rot.push({ job: m[1], gruppe: m[2], schritt: m[3] });
    return { lauf: k ? k[1] : null, fertig: !!k && k[2] === "completed", erfolg: !!k && k[3] === "success", rot };
}

// Post in den Briefkasten der Bahn (cloud-post/<bahn>.md im Zweig koordination) — ein Abschnitt, per Plumbing
function post(bahn, titel, rumpf, wer = "Automat") {
    const kopf = "\n\n## " + tag() + " " + uhr() + " — " + wer + ": " + titel + "\n\n" + rumpf.trim() + "\n";
    if (TROCKEN) { console.log("  [trocken] POST an " + bahn + ": " + titel + "\n" + rumpf.trim().split("\n").map((x) => "    " + x.slice(0, 200)).join("\n")); return true; }
    try { git(["fetch", "-q", "origin", "koordination"]); } catch { /* der nächste Umlauf holt nach */ }
    // 1.12. 16:08: NEUESTES OBEN (so liest die Bahn, so schreibt die GPU-Probe), und ein nummerierter Kopf-Zweig (landmarken-9-17)
    // bekommt die Post AUCH im Briefkasten seiner Bahn (landmarken-9.md), den die Sitzung im Wartezimmer liest.
    const ziele = [bahn], basis = bahn.replace(/-\d+$/, "");
    if (basis !== bahn) { try { git(["cat-file", "-e", "origin/koordination:cloud-post/" + basis + ".md"]); ziele.push(basis); } catch { /* kein Bahn-Briefkasten */ } }
    const paare = [], b = D + "/post/" + bahn + ".betreff";
    for (const z of ziele) {
        let alt = "";
        try { alt = git(["show", "origin/koordination:cloud-post/" + z + ".md"]) + "\n"; } catch { alt = "# Briefkasten " + z + "\n"; }
        const f = D + "/post/" + z + ".md", m = /^# [^\n]*\n/.exec(alt);
        fs.writeFileSync(f, m ? m[0] + kopf.replace(/^\n+/, "\n") + "\n" + alt.slice(m[0].length).replace(/^\n+/, "") : kopf.replace(/^\n+/, "") + "\n" + alt);
        paare.push(f + "=cloud-post/" + z + ".md");
    }
    fs.writeFileSync(b, wer + " " + uhr() + ": " + bahn + " — " + titel.slice(0, 110) + "\n");
    const r = lauf("node", [A + "/wz/ko-dateien.cjs", b, ...paare], 90000);
    const ok = /GEBUCHT/.test(r.aus);
    if (!ok) melde("POST SCHEITERT", bahn, r.aus.trim().split("\n").pop().slice(0, 160));
    return ok;
}

// Die roten Zeilen eines Jobs beim Namen (Mutanten-Zeilen „[Täter …]“ sind Soll-Rot des Selbsttests und fallen heraus)
function roteZeilen(job) {
    const f = D + "/logs/job-" + job + ".log";
    lauf("node", [A + "/wz/job-log.cjs", job, f], 60000);
    let t = "";
    try { t = fs.readFileSync(f, "utf8"); } catch { return ["(Job-Log nicht lesbar — der Koordinator liest nach)"]; }
    const z = t.split("\n").map((x) => x.replace(/^\S+Z /, "").replace(/\u001b\[[0-9;]*m/g, "").trimEnd());
    const rot = z.filter((x) => /❌/.test(x) && !/\[Täter /.test(x) && !/Selbst-?[Tt]est .*→ ROT/.test(x));
    const urteil = z.filter((x) => /^URTEIL voll|^URTEIL puls|ABSTURZ|ProtocolError|##\[error\]Process completed/.test(x)).slice(0, 2);
    return [...rot.slice(0, 6), ...urteil].map((x) => x.trim().slice(0, 460));
}

function ankunft(z, bahn, sha, main) {
    if (!gitOk(["cat-file", "-e", sha + "^{commit}"])) { try { git(["fetch", "-q", "origin", "refs/heads/" + bahn]); } catch { return; } }
    const betreff = git(["log", "-1", "--format=%s", sha]);
    const alter = (Date.now() / 1000 - +git(["log", "-1", "--format=%ct", sha])) / 3600;
    if (!/^Vorprüfung /.test(betreff) || alter > 24 || gitOk(["merge-base", "--is-ancestor", sha, main])) return;
    const n = (/^Vorprüfung \S+ (?:Kopf )?(\d+)/.exec(betreff) || [])[1] || "1";
    const k = (z.koepfe[sha] = { bahn, n, seit: uhr(), kette: "prüft", gepostet: [] });
    // eine ältere Kette derselben Bahn wartet an einem überholten Lauf — eigenes Kind beenden
    for (const [s2, k2] of Object.entries(z.koepfe)) if (s2 !== sha && k2.bahn === bahn && k2.kette === "läuft") { beende(s2); k2.kette = "überholt"; }
    const halt = [];
    const rumpf = git(["log", "-1", "--format=%B", sha]);
    const msg = D + "/post/msg-" + sha.slice(0, 10) + ".txt"; fs.writeFileSync(msg, rumpf + "\n");
    if (SIEGEL.test(rumpf) || /(^|\s)RUND(\s|$)/.test(rumpf)) halt.push("Siegel-Wort im Commit-Text (fertig · RUND · vollendet · vollzogen · Schluss · SCOPE ZU) — der Stempel fiele an der Siegel-Wand.");
    const basis = git(["merge-base", sha, main]);
    if (!gitOk(["merge-tree", "--write-tree", main, sha])) halt.push("Der Kopf ist gegen main " + main.slice(0, 8) + " nicht glatt (`git merge-tree --write-tree origin/main HEAD` ≠ 0) — auf den main des Moments setzen.");
    const dateien = git(["diff", "--name-only", basis, sha]).split("\n").filter(Boolean);
    const spiel = dateien.filter((x) => SPIEL.test(x)), bilder = dateien.filter((x) => BILD.test(x));
    if (spiel.length && bilder.length < 2) halt.push("PAKET unvollständig: der Kopf fasst das Spiel an (" + spiel.slice(0, 3).join(", ") + (spiel.length > 3 ? " …" : "") + "), trägt aber " + bilder.length + " Bild(er) unter `cloud-post/" + bahn + "-bild/` — verlangt ist der Dreier Referenzfoto ↔ Spiel vorher ↔ Spiel nachher (alle.md 12:27 und 13:03).");
    const pw = lauf("node", [A + "/wz/pflicht-waende.cjs", basis, sha, msg], 60000);
    if (pw.rc !== 0) halt.push("Probe-Ruf trägt die Pflicht-Wände nicht: " + pw.aus.trim().split("\n").slice(-2).join(" · ").slice(0, 400));
    const bg = lauf("node", ["scripts/diag-betriebsgesetz.cjs", "--grund", main, "--kopf", sha], 120000);
    const ww = bg.aus.split("\n").find((x) => /WACHSTUMS-WAND/.test(x));
    if (ww) halt.push("Wachstums-Wand: " + ww.trim().slice(0, 400));
    k.dateien = dateien.length; k.bilder = bilder.length;
    if (halt.length) {
        k.kette = "halt"; k.halt = halt;
        melde("HALT", bahn, "Kopf", n, sha.slice(0, 10), "—", halt.length, "Wand/Wände:", halt.map((x) => x.slice(0, 70)).join(" | "));
        post(bahn, "Kopf " + n + " (" + sha.slice(0, 8) + ") steht vor " + halt.length + " Wand/Wänden — kein Stempel, Auftrag Kopf " + (+n + 1), halt.map((x, i) => i + 1 + ". " + x).join("\n") + "\n\nDie Batterie läuft weiter; ihr Rot kommt hier Zeile für Zeile an. Der nächste Kopf heilt alle Punkte in EINEM Schub.");
        return;
    }
    k.kette = "bereit";
    melde("ANKUNFT", bahn, "Kopf", n, sha.slice(0, 10), "· Wände grün ·", dateien.length, "Dateien,", bilder.length, "Bilder ·", betreff.replace(/^Vorprüfung \S+ \d+ \([^)]*\): /, "").slice(0, 150));
}

// DER VOR-RICHTER (1.12., Wort des Schöpfers 15:37; Fach 1 „jeder Vorprüf-Kopf zuerst an den Vor-Richter, gestempelt wird nur Grünes“):
// `vor-richter.sh <bahn> <kopf40>` fährt den Stations-Kandidaten des Kopfs an der Radeon, bucht nie. Exit 0 grün · 1 rot · 2 kein
// Kandidat · 3 Werkzeug. ROT hält den Stempel; ohne Kandidat wird gestempelt, der Anspruch zählt aber nicht als Sprosse.
const VR = D + "/vor-richter.sh";
const vrKinder = new Map(); // sha → ChildProcess des Vor-Richters
function starteVorRichter(z, sha) {
    const k = z.koepfe[sha];
    if (TROCKEN || !fs.existsSync(VR)) { k.vr = "ohne-werkzeug"; return; }
    fs.mkdirSync(D + "/vr", { recursive: true });
    const log = D + "/vr/" + k.bahn + "-" + sha.slice(0, 10) + ".log";
    k.vr = "läuft";
    const kind = cp.spawn(BASH, ["-c", 'bash "$0" "$@" >> "$KETTEN_LOG" 2>&1', VR, k.bahn, sha], { cwd: R, stdio: "ignore", env: { ...process.env, MSYS_NO_PATHCONV: "1", KETTEN_LOG: log }, windowsHide: true });
    vrKinder.set(sha, kind);
    melde("VOR-RICHTER START", k.bahn, "Kopf", k.n, sha.slice(0, 10));
    kind.on("exit", (rc) => {
        vrKinder.delete(sha);
        const z2 = lies(), k2 = z2.koepfe[sha]; if (!k2) return;
        let zeilen = []; try { zeilen = fs.readFileSync(log, "utf8").split("\n").filter((x) => /^VOR-RICHTER /.test(x)).slice(-12); } catch { /* ohne Log */ }
        k2.vr = rc === 0 ? "grün" : rc === 1 ? "rot" : rc === 2 ? "ohne-kandidat" : "fehler"; k2.vrZeilen = zeilen;
        if (rc === 1) { beende(sha); if (k2.kette !== "gestempelt") k2.kette = "vr-rot"; }
        schreib(z2);
        melde("VOR-RICHTER " + k2.vr.toUpperCase(), k2.bahn, "Kopf", k2.n, sha.slice(0, 10), "—", zeilen.slice(0, 3).join(" | ").slice(0, 300));
        const tafel = zeilen.length ? "```\n" + zeilen.join("\n") + "\n```\n" : "(keine Urteils-Zeile im Log)\n";
        if (rc === 0) post(k2.bahn, "Vor-Richter GRÜN an Kopf " + k2.n + " (" + sha.slice(0, 8) + ") — eure Station liest an der Radeon grün", tafel + "Der Anspruch steht. Gebucht wird nach Landung + Setzen an der GTX 1060.");
        else if (rc === 1) post(k2.bahn, "Vor-Richter ROT an Kopf " + k2.n + " (" + sha.slice(0, 8) + ") — kein Stempel, Auftrag Kopf " + (+k2.n + 1), tafel + "Die Station eurer Sprosse liest an der ECHTEN GPU rot. Die rote Zeile ist die Spur zur Wurzel: heilt am Gesetz, nie an der Station oder am Soll. Fahrt vor dem nächsten Vorprüf-Kopf die eigene Linse am WIP mit `[gpu-probe: …]` (alle.md 15:52).");
        else if (rc === 2) post(k2.bahn, "Kein Stations-Urteil an Kopf " + k2.n + " (" + sha.slice(0, 8) + ") — der Anspruch zählt noch nicht als Sprosse", tafel + "Der Kopf wird bei grüner Batterie gestempelt. Eine Sprosse bucht aber nur über eine Station: legt den Kandidaten als Diff gegen den Zweig `punkte-maschine` unter `cloud-post/" + k2.bahn.replace(/-\d+$/, "") + "-station/` (+ BEGRUENDUNG.txt) in den nächsten Kopf.");
        else post(k2.bahn, "Vor-Richter an Kopf " + k2.n + " (" + sha.slice(0, 8) + ") ohne Urteil — Werkzeug-Fehler, der Koordinator fährt nach", tafel);
    });
}

function starteKette(z, sha, remote) {
    const k = z.koepfe[sha];
    const b = ciBlick(sha);
    if (!b.lauf) return; // der Lauf steht noch nicht — nächster Umlauf
    k.lauf = b.lauf;
    const betreff = git(["log", "-1", "--format=%s", sha]);
    const satzText = betreff.replace(/^Vorprüfung \S+ (?:Kopf )?\d+ \([^)]*\): /, "").replace(/\s*\[[^\]]*\]/g, "").trim();
    let name = "w28-" + k.bahn;
    if (remote[name]) name = "w28-" + k.bahn + "-k" + k.n;
    if (remote[name]) name = "w28-" + k.bahn + "-" + sha.slice(0, 8);
    const satz = D + "/ketten/satz-" + sha.slice(0, 10) + ".txt";
    fs.writeFileSync(satz, k.bahn + " " + k.n + ": " + satzText + "\n\nKopf: " + k.bahn + " " + sha.slice(0, 8) + " · gestempelt vom Ankunfts-Automaten (Wände grün, Batterie grün).\nOffen beim Namen: steht im Stand-Blatt cloud-post/" + k.bahn + ".md des Kopfs\n");
    k.stempel = name; k.kette = "läuft";
    if (TROCKEN) { console.log("  [trocken] KETTE " + k.bahn + " " + sha.slice(0, 10) + " Lauf " + b.lauf + " Stempel " + name + "\n    Satz: " + satzText.slice(0, 200)); return; }
    const log = D + "/ketten/" + k.bahn + "-" + sha.slice(0, 10) + ".log";
    // 1.12. 15:47: ein vererbter Datei-Griff kam in der MSYS-Schale tot an (Log 0 Byte, `| cut` fiel, Exit 4 am GRÜNEN Kopf leser-rest-1) —
    // die Schale öffnet ihr Log jetzt selbst.
    const kind = cp.spawn(BASH, ["-c", 'bash "$0" "$@" >> "$KETTEN_LOG" 2>&1', D + "/kette.sh", k.bahn, sha, b.lauf, name, satz], { cwd: R, stdio: "ignore", env: { ...process.env, MSYS_NO_PATHCONV: "1", KETTEN_LOG: log }, windowsHide: true });
    k.pid = kind.pid; kinder.set(sha, kind);
    kind.on("exit", (rc) => {
        const z2 = lies(), k2 = z2.koepfe[sha]; if (!k2 || k2.kette === "überholt") return;
        k2.kette = rc === 0 ? "gestempelt" : "rot"; k2.ende = uhr(); schreib(z2); kinder.delete(sha);
        let schwanz = ""; try { schwanz = fs.readFileSync(log, "utf8").trim().split("\n").slice(-2).join(" · ").slice(0, 260); } catch { /* ohne Log */ }
        melde(rc === 0 ? "GESTEMPELT" : "KETTE ENDET ROT (Exit " + rc + ")", k2.bahn, "Kopf", k2.n, sha.slice(0, 10), name, "—", schwanz);
        if (rc === 0) post(k2.bahn, "Kopf " + k2.n + " (" + sha.slice(0, 8) + ") ist gestempelt (" + name + ")", "Batterie grün, Wände grün. Der Zug landet ihn; `alle.md` meldet den neuen main. Nächster Kopf: die nächste Sprosse eures Briefs auf dem neuen main.");
    });
    melde("KETTE START", k.bahn, "Kopf", k.n, sha.slice(0, 10), "Lauf", b.lauf, "Stempel", name);
    post(k.bahn, "Kopf " + k.n + " (" + sha.slice(0, 8) + ") angenommen — Wände grün, Stempel-Kette läuft", "Lauf " + b.lauf + ". Die Kette stempelt, sobald die Batterie grün ist; benannte Würfel fährt sie selbst neu. Rot kommt hier Zeile für Zeile an, sobald ein Job fällt — NICHT auf mich warten, sofort Kopf " + (+k.n + 1) + " bauen. Schiebt den Vorprüf-Zweig erst wieder mit dem heilenden Kopf (ein Schub bricht den laufenden Lauf ab).");
}

function beende(sha) {
    const kind = kinder.get(sha);
    if (kind && kind.pid) { try { cp.execFileSync("taskkill", ["/PID", String(kind.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* schon beendet */ } kinder.delete(sha); }
}

function rotLesen(z, sha) {
    const k = z.koepfe[sha], b = ciBlick(sha);
    for (const r of b.rot) {
        if (k.gepostet.includes(r.job)) continue;
        const wuerfel = WUERFEL.test(r.schritt);
        const zeilen = TROCKEN ? ["(trocken: Log nicht geholt)"] : roteZeilen(r.job);
        const ok = post(k.bahn, "ROT an Kopf " + k.n + " (" + sha.slice(0, 8) + "), " + r.gruppe + " — " + r.schritt.slice(0, 90),
            (wuerfel ? "**Würfel-Schritt laut 7-Tage-Geschichte (im Neulauf meist grün)** — die Kette fährt ihn selbst neu, kein Auftrag. Ausnahme: fasst euer Diff diese Linse oder ihr Gesetz an, lest die Zeilen; fällt er im Neulauf wieder, ist es euer Rot.\n\n" : "Ungelesen vom Koordinator, direkt aus dem Job " + r.job + ". Stand der Schritt am main grün, ist es EUER Rot: Wurzel lesen, als Kopf " + (+k.n + 1) + " heilen (alle roten Zeilen dieses Kopfs in EINEM Schub). Haltet ihr es für geerbt oder gewürfelt: eine Zeile mit dem Gegen-Lauf am main ins Stand-Blatt.\n\n") + zeilen.map((x) => "- `" + x.replace(/`/g, "'") + "`").join("\n"));
        if (ok) { k.gepostet.push(r.job); if (!wuerfel) melde("ROT GEPOSTET", k.bahn, "Kopf", k.n, r.gruppe, "—", r.schritt.slice(0, 80), "·", (zeilen[0] || "").slice(0, 140)); }
    }
    if (k.kette === "halt" && b.fertig) k.kette = b.erfolg ? "halt-grün" : "halt-rot";
}

function umlauf() {
    const z = lies();
    const remote = koepfeAmRemote(), main = remote.main;
    if (SAAT) { z.gesehen = Object.fromEntries(Object.entries(remote).filter(([n]) => !AUS.test(n))); schreib(z); console.log("SAAT: " + Object.keys(z.gesehen).length + " Zweig-Köpfe gemerkt, main " + main.slice(0, 10)); return; }
    for (const [name, sha] of Object.entries(remote)) {
        if (AUS.test(name) || z.gesehen[name] === sha) continue;
        z.gesehen[name] = sha;
        try { ankunft(z, name, sha, main); } catch (e) { melde("FEHLER ankunft", name, String(e.message).split("\n")[0].slice(0, 160)); }
    }
    for (const [sha, k] of Object.entries(z.koepfe)) {
        try {
            // nach einem Neustart des Automaten fährt die Kette eines offenen Kopfs neu an (sie wartet nur und stempelt, ein zweiter Start schadet nicht)
            if (k.kette === "läuft" && !TROCKEN && !kinder.has(sha)) { melde("KETTE NEU", k.bahn, sha.slice(0, 10), "— Automat neu gestartet, die Kette fährt wieder an"); k.kette = "bereit"; }
            if (k.vr === "läuft" && !vrKinder.has(sha)) delete k.vr; // der Vor-Richter starb mit dem alten Automaten
            if (k.kette === "bereit" && k.vr === undefined) starteVorRichter(z, sha);
            if (k.kette === "bereit" && k.vr !== "läuft") starteKette(z, sha, remote); // gestempelt wird erst mit dem Urteil des Vor-Richters
            if (k.kette === "läuft" || k.kette === "halt" || k.kette === "prüft") rotLesen(z, sha);
        } catch (e) { melde("FEHLER", k.bahn, String(e.message).split("\n")[0].slice(0, 160)); }
    }
    schreib(z);
}

// Hand-Post des Koordinators über denselben Weg (neuestes oben, Kopf-Zweig → Bahn-Briefkasten): node ankunft.cjs --post <bahn> "<titel>" <rumpf-datei>
if (arg[0] === "--post") { const ok = post(arg[1], arg[2], fs.readFileSync(arg[3], "utf8"), "Koordinator"); console.log(ok ? "POST GEBUCHT " + arg[1] + " " + uhr() : "POST SCHEITERT"); process.exit(ok ? 0 : 1); }
if (arg[0] === "--frei") { const z = lies(), k = z.koepfe[arg[1]]; if (!k) { console.log("unbekannter Kopf"); process.exit(1); } k.kette = "bereit"; delete k.waise; schreib(z); console.log("frei: " + k.bahn + " " + arg[1].slice(0, 10)); process.exit(0); }
umlauf();
if (!TROCKEN && !SAAT) { console.log("AUTOMAT läuft seit " + uhr() + " · Umlauf alle 240 s"); setInterval(() => { try { umlauf(); } catch (e) { melde("FEHLER umlauf", String(e.message).split("\n")[0].slice(0, 160)); } }, 240000); }
