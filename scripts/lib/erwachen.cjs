"use strict";
// DAS GERÄT ERWACHT VON SELBST (dienst 1, 7.12.; Schöpfer 7.12. ≈ 02:53: „welche wachen stellen, welches gerät welche rolle, alles sauber
// definiert … sobald das system robust, stabil und glasklar“ · Koordinator 03:26, elf Minuten nach dem Kontowechsel: Tür 4496, Folge,
// Signal-Dienst 4313 und der Chrome der Welt waren tot — „starb 03:15 ohne Ende durch Node (nativ oder von außen beendet)“ —, die Hand hob
// die Folge über Win32_Process.Create; der Haupt-Klon stand 1 294 Köpfe hinter der Linie; sechs Handgriffe des Aufwachens lebten nur im
// Gedächtnis eines Koordinators). Drei Teile, EIN Griff `werkbank.cjs erwachen`:
//   1. DER STARTER (`dienstStarten`): jeder Dienst des Geräts entsteht außerhalb jeder Sitzung. Ein mit `spawn({ detached })` gestartetes
//      Kind bleibt im Job-Objekt seines Rufers; endet die Sitzung (JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE), stirbt es mit ihr. Band: Microsoft
//      Learn „Job Objects“ — „child processes created using Win32_Process.Create are not associated with the job“; der Starter ruft
//      Win32_Process.Create (CIM) für einen kurzen node-Starter, der den Dienst mit Log und Umgebung losgelöst startet und geht: sein
//      Dienst hat keinen lebenden Ahn, keine Sitzung.
//   2. DER HALTER DES HALTERS (`planGriff`, NUR auf `erwachen plan an`): die Aufgabenplanung ruft `erwachen --still` bei Anmeldung und
//      alle 5 min — Band systemd.service(5) `Restart=always` mit Grenze systemd.unit(5) `StartLimitBurst` je `StartLimitIntervalSec`
//      (Vorgabe 5 je 10 s, freedesktop.org systemd-system.conf; „units … can be started again … by a timer … after the interval has
//      passed“): hier höchstens 3 Hebungen je Dienst in 10 min (`TUER_WIEDERKEHR` der Tür), dann liegt er und steht beim Namen.
//   3. DER HAUPT-KLON FOLGT DER LINIE (`hauptKlonFolgen`): aus ihm lädt jede Koordinator-Sitzung CLAUDE.md und champion.md — vorwärts nur
//      bei sauberem Baum auf `main`, sonst beim Namen; die Folge ruft es mit jeder Landung, `erwachen` bei jedem Wecken.
const fs = require("fs");
const path = require("path");
const os = require("os");
const cp = require("child_process");

const ERWACHEN = Object.freeze({ aufgabe: "AnazhRealm-erwachen", taktMin: 5, grenze: 3, fensterMs: 600e3, starterMs: 20000, blickMs: 250, tuerWarteMs: 150000 }); // prettier-ignore
const lebt = (pid) => {
    if (!(pid > 0)) return false;
    try {
        return process.kill(pid, 0), true;
    } catch (e) {
        return e.code === "EPERM";
    }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const schlaf = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); // der synchrone Blick des Starters

// ── 1 · DER STARTER ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// `spec` { datei, argv, cwd, env, log, exe } → { pid, weg }: `pid` ist der Dienst selbst (node), nie ein Zwischenprozess. SYNCHRON (≈ 1–2 s
// für PowerShell und den Starter): jeder Rufer bleibt, wie er war — auch das Wecken der Wache im Wunden-Kopf jeder Antwort
function dienstStarten(spec, { plattform = process.platform } = {}) {
    const exe = spec.exe || process.execPath;
    fs.mkdirSync(path.dirname(spec.log), { recursive: true });
    if (plattform !== "win32") {
        const fd = fs.openSync(spec.log, "a");
        const k = cp.spawn(exe, [spec.datei, ...(spec.argv || [])], { cwd: spec.cwd, detached: true, stdio: ["ignore", fd, fd], env: { ...process.env, ...(spec.env || {}) } }); // prettier-ignore
        fs.closeSync(fd);
        k.unref();
        return { pid: k.pid, weg: "setsid" };
    }
    const id = `${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const auftrag = path.join(os.tmpdir(), `anazh-start-${id}.json`);
    fs.writeFileSync(auftrag, JSON.stringify({ exe, datei: spec.datei, argv: spec.argv || [], cwd: spec.cwd, env: spec.env || {}, log: spec.log }));
    const zeile = `"${exe}" "${__filename}" --starter "${auftrag}"`;
    // Win32_ProcessStartup.ShowWindow 0 (SW_HIDE): kein Fenster am Schirm des Spielers
    const ps = "$si = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ShowWindow=[uint16]0}; $r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine=$env:ANAZH_STARTER; CurrentDirectory=$env:ANAZH_STARTER_DIR; ProcessStartupInformation=$si}; \"$($r.ReturnValue) $($r.ProcessId)\""; // prettier-ignore
    const q = cp.spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", ps], { windowsHide: true, encoding: "utf8", env: { ...process.env, ANAZH_STARTER: zeile, ANAZH_STARTER_DIR: spec.cwd } }); // prettier-ignore
    const r = { e: q.error, o: String(q.stdout || ""), err: String(q.stderr || "") };
    const m = /^(\d+) (\d+)/m.exec(r.o.trim());
    if (!m || m[1] !== "0") {
        try {
            fs.unlinkSync(auftrag);
        } catch {}
        throw new Error(`Win32_Process.Create fiel (${m ? `ReturnValue ${m[1]}` : (r.e && r.e.message) || r.err.trim().slice(0, 160) || "keine Antwort"})`);
    }
    const ok = auftrag + ".ok";
    // gezählte Blicke (gate:altlasten Warte-Wand): der Starter schreibt die Nummer seines Diensts und geht
    for (let n = 0; n * ERWACHEN.blickMs < ERWACHEN.starterMs; n++) {
        schlaf(ERWACHEN.blickMs);
        let a = null;
        try {
            a = JSON.parse(fs.readFileSync(ok, "utf8"));
        } catch {
            if (!lebt(+m[2]) && n > 4) break;
            continue;
        }
        for (const f of [auftrag, ok]) try { fs.unlinkSync(f); } catch {} // prettier-ignore
        if (a.fehler) throw new Error(`der Starter (Prozess ${m[2]}) startete nicht — ${a.fehler}`);
        return { pid: a.pid, weg: "Win32_Process.Create" };
    }
    throw new Error(`der Starter (Prozess ${m[2]}) nannte keinen Dienst binnen ${ERWACHEN.starterMs / 1000} s (Auftrag ${auftrag})`);
}
// der Starter selbst (`node erwachen.cjs --starter <auftrag>`): startet losgelöst, schreibt die Nummer, geht
function starterLauf(auftrag) {
    const ok = auftrag + ".ok";
    try {
        const s = JSON.parse(fs.readFileSync(auftrag, "utf8"));
        const fd = fs.openSync(s.log, "a");
        const k = cp.spawn(s.exe, [s.datei, ...s.argv], { cwd: s.cwd, detached: true, stdio: ["ignore", fd, fd], windowsHide: true, env: { ...process.env, ...s.env } }); // prettier-ignore
        fs.closeSync(fd);
        k.on("error", (e) => fs.writeFileSync(ok, JSON.stringify({ fehler: e.message })));
        k.unref();
        if (k.pid) fs.writeFileSync(ok, JSON.stringify({ pid: k.pid }));
        setTimeout(() => process.exit(0), 200);
    } catch (e) {
        fs.writeFileSync(ok, JSON.stringify({ fehler: String((e && e.message) || e).slice(0, 300) }));
        process.exit(1);
    }
}

// ── DIE PROZESSE UND IHRE AHNEN ────────────────────────────────────────────────────────────────────────────────────────────────────
function prozesse() {
    if (process.platform !== "win32") return [];
    const q = "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name,CommandLine,@{n='C';e={$_.CreationDate.ToString('o')}} | ConvertTo-Json -Compress"; // prettier-ignore
    const r = cp.spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", q], { encoding: "utf8", maxBuffer: 1 << 26, windowsHide: true });
    if (r.status !== 0) throw new Error(`Win32_Process über PowerShell: ${String(r.stderr || r.status).trim().slice(0, 160)}`);
    return JSON.parse(r.stdout || "[]").map((p) => ({ pid: p.ProcessId, ppid: p.ParentProcessId, name: p.Name || "", cmd: p.CommandLine || "", seit: p.C || "" })); // prettier-ignore
}
// die Kette der Ahnen eines Prozesses (rein): bis zum ersten toten Ahn oder einer neu vergebenen Nummer (ein Ahn, jünger als sein Kind);
// eine SITZUNG ist ein Ahn, dessen Ende das Kind beendet: der Claude-Rufer (claude.exe) → { kette: [Zeilen], sitzung: pid | null }
const SITZUNG = /^claude(\.exe)?$/i;
function ahnenKette(pid, liste) {
    const by = new Map(liste.map((p) => [p.pid, p]));
    const ich = by.get(pid);
    const kette = [];
    let sitzung = null;
    let x = ich && by.get(ich.ppid);
    const gesehen = new Set([pid]);
    while (x && !gesehen.has(x.pid) && kette.length < 12) {
        if (ich.seit && x.seit && x.seit > ich.seit) break; // die Nummer trägt heute ein Jüngerer
        gesehen.add(x.pid);
        kette.push(`${x.name.replace(/\.exe$/i, "")} ${x.pid}`);
        if (SITZUNG.test(x.name) && !sitzung) sitzung = x.pid;
        x = by.get(x.ppid);
    }
    kette.push("(tot)");
    return { kette, sitzung };
}

// ── DIE DIENSTE DES GERÄTS ─────────────────────────────────────────────────────────────────────────────────────────────────────────
// der Dienst eines Prozesses aus seiner Befehlszeile (rein) → "folge" | "wache" | "tuer" | "signal" | "save" | "buehne" | null — `port` die Welt
function dienstVon(cmd, port) {
    const c = String(cmd || "");
    const p = new RegExp(`--port\\s+${port}(\\s|$)`);
    if (/werkbank\.cjs"?\s+folge\b/.test(c) && p.test(c) && !/--einmal/.test(c)) return "folge";
    if (/werkbank\.cjs"?\s+buch\b.*--wache/.test(c)) return "wache";
    if (/werkbank\.cjs"?\s+start\b/.test(c) && p.test(c)) return "tuer";
    if (/signaling-server\.js/.test(c)) return "signal";
    if (/save-server\.js/.test(c)) return "save";
    if (/entwurf-buehne\.cjs/.test(c)) return "buehne";
    return null;
}
// die Grenze der Hebungen (rein): Zeiten je Dienst in `fensterMs` → { darf, n }
function hebungDarf(zeiten, jetzt, G = ERWACHEN) {
    const n = (zeiten || []).filter((t) => jetzt - t < G.fensterMs).length;
    return { darf: n < G.grenze, n };
}
// wer an einem Port lauscht (netstat -ano, die Nummer am Ende der Zeile) → pid | null
function lauscher(port) {
    const r = cp.spawnSync("netstat", ["-ano", "-p", "TCP"], { encoding: "latin1", windowsHide: true, maxBuffer: 1 << 24 });
    const m = new RegExp(`^\\s*TCP\\s+\\S+:${port}\\s+\\S+:0\\s+\\S+\\s+(\\d+)\\s*$`, "m").exec(String(r.stdout || ""));
    return m ? Number(m[1]) : null;
}
const klopf = (port, host = "127.0.0.1") =>
    new Promise((ja) => {
        const s = require("net").connect(port, host);
        const aus = (x) => (s.destroy(), ja(x));
        s.once("connect", () => aus(true));
        s.once("error", () => aus(false));
        s.setTimeout(2000, () => aus(false));
    });

// ── 3 · DER HAUPT-KLON ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// das Urteil (rein) aus dem Zustand des Klons → { tat: "still" | "vor" | "halt", grund }
function hauptKlonUrteil(z) {
    if (!z.zweig) return { tat: "halt", grund: "steht ohne Zweig (losgelöster HEAD)" };
    if (z.zweig !== "main") return { tat: "halt", grund: `steht auf ${z.zweig}, nicht auf main` };
    if (!(z.hinter > 0)) return { tat: "still", grund: "trägt die Linie" };
    if (z.vor > 0) return { tat: "halt", grund: `trägt ${z.vor} eigene Köpfe — geht eigene Wege, nur die Hand führt ihn` };
    if (z.schmutz > 0) return { tat: "halt", grund: `${z.schmutz} geänderte Dateien unter Aufsicht — nur ein sauberer Baum geht vorwärts` };
    return { tat: "vor", grund: "" };
}
// der Haupt-Klon des Lagers (der erste Arbeitsbaum: `git worktree list`), NUR gelesen (kein fetch, kein merge) → { klon, name, z,
// dateien } | null — die geänderten Dateien unter Aufsicht beim Namen (15.12.: der Klon stand 107 Köpfe zurück, drei fremde Dateien
// darin, und nur die Folge sagte es, einmal je Wortlaut; der Brief des Koordinators schwieg)
function hauptKlonLesen(git, wo) {
    const klon = (/^worktree (.+)$/m.exec(String(git(wo, "worktree", "list", "--porcelain").stdout || "")) || [])[1];
    if (!klon || !fs.existsSync(klon)) return null;
    const zweig = String(git(klon, "symbolic-ref", "--short", "-q", "HEAD").stdout || "").trim();
    const zahl = (a, b) => Number(String(git(klon, "rev-list", "--count", `${a}..${b}`).stdout || "").trim()) || 0;
    const z = { zweig, hinter: zweig === "main" ? zahl("HEAD", "origin/main") : 0, vor: zweig === "main" ? zahl("origin/main", "HEAD") : 0, schmutz: 0 };
    const dateien = String(git(klon, "status", "--porcelain", "--untracked-files=no").stdout || "").split("\n").filter(Boolean).map((l) => l.slice(3).trim()); // prettier-ignore
    z.schmutz = dateien.length;
    return { klon, name: path.basename(klon), z, dateien };
}
// das Wort über den gelesenen Klon (rein) → { zeile, rot, hinter, tat }
function hauptKlonZeile(k) {
    if (!k) return { zeile: "der Haupt-Klon ist nicht lesbar (git worktree list)", rot: true, hinter: null, tat: "halt" };
    const u = hauptKlonUrteil(k.z);
    if (u.tat === "still") return { zeile: `${k.name} trägt die Linie (origin/main)${k.dateien.length ? ` · ${k.dateien.length} geänderte Dateien darin (${k.dateien.slice(0, 4).join(", ")})` : ""}`, rot: false, hinter: 0, tat: u.tat }; // prettier-ignore
    const wer = k.dateien.length && u.tat === "halt" ? ` (${k.dateien.slice(0, 4).join(", ")}${k.dateien.length > 4 ? " …" : ""})` : "";
    return { zeile: `${k.name} steht ${k.z.hinter} Köpfe hinter origin/main${u.grund ? ` — ${u.grund}${wer}` : ""}`, rot: u.tat === "halt", hinter: k.z.hinter, tat: u.tat }; // prettier-ignore
}
// der Haupt-Klon folgt der Linie → { zeile, vorgefuehrt, hinter } — `git(cwd, ...args)` spawnSync
function hauptKlonFolgen(git, wo, geholt = null) {
    const g = (cwd, ...a) => git(cwd, ...a);
    const vorab = (/^worktree (.+)$/m.exec(String(g(wo, "worktree", "list", "--porcelain").stdout || "")) || [])[1];
    if (!vorab || !fs.existsSync(vorab)) return { zeile: "der Haupt-Klon ist nicht lesbar (git worktree list)", vorgefuehrt: 0, hinter: null };
    const name = path.basename(vorab);
    // die Folge holt die Linie in FETCH_HEAD (`--refmap=`), nie in origin/main — der Klon folgt erst, wenn main geholt ist (EIN fetch)
    const hol = geholt || g(vorab, "fetch", "-q", "origin", "main"); // `geholt`: das Wecken holte schon, während es die Prozesse las
    if (hol.status !== 0) return { zeile: `${name}: origin/main nicht geholt — ${String(hol.stderr || "").trim().slice(0, 160)}`, vorgefuehrt: 0, hinter: null, rot: true }; // prettier-ignore
    const k = hauptKlonLesen(g, wo);
    const w = hauptKlonZeile(k);
    if (w.tat !== "vor") return { zeile: w.zeile, vorgefuehrt: 0, hinter: w.hinter, rot: w.rot || undefined };
    const { klon, z } = k;
    const vor = String(g(klon, "rev-parse", "--short=10", "HEAD").stdout || "").trim();
    const m = g(klon, "merge", "--ff-only", "-q", "origin/main");
    if (m.status !== 0) return { zeile: `${name} steht ${z.hinter} Köpfe hinter origin/main — der Vorlauf fiel: ${String(m.stderr || m.stdout || "").trim().split("\n").slice(0, 2).join(" | ").slice(0, 220)}`, vorgefuehrt: 0, hinter: z.hinter, rot: true }; // prettier-ignore
    const nach = String(g(klon, "rev-parse", "--short=10", "HEAD").stdout || "").trim();
    return { zeile: `${name} vorgeführt um ${z.hinter} Köpfe (${vor} → ${nach}) — die nächste Sitzung lädt CLAUDE.md und champion.md der Linie`, vorgefuehrt: z.hinter, hinter: 0 }; // prettier-ignore
}

// ── 2 · DER HALTER DES HALTERS — NUR AUF AUSDRÜCKLICHEN RUF ───────────────────────────────────────────────────────────────────────
// (dienst 1, 7.12. 04:16; Koordinator: „du hast die Aufgabe … in die Windows-Aufgabenplanung eingetragen … ohne das Wort des Schöpfers;
// einen Griff zum Abschalten gibt es nicht“ — bis 69710860 trug JEDER Ruf von `erwachen` sie ein, `/Create /F` mit <Enabled>true</Enabled>
// hätte eine deaktivierte bei geändertem Wecker wieder eingeschaltet). Jetzt: `erwachen` LIEST die Aufgabe nur; eintragen, zeigen und
// entfernen ist EIN Griff `erwachen plan an|aus|zeige`, nie ein Nebeneffekt. Die zwei Auslöser fangen Verschiedenes:
//   · bei Anmeldung (LogonTrigger, ein Ereignis): hebt nach Neustart oder Kontowechsel binnen Sekunden — fängt NICHT den Dienst, der
//     mitten in der Sitzung stirbt (die Folge hebt Tür und Signal-Dienst, ihr Hüter das Kind dreimal in 10 min; stirbt der Hüter selbst
//     oder die Wache oder der save-server, hebt sie niemand bis zur nächsten Anmeldung)
//   · alle 5 min (TimeTrigger): hebt auch mitten in der Sitzung, höchstens 5 min spät — fängt NICHT die ersten bis zu 5 min nach der
//     Anmeldung und kostet je Lauf ≈ 20 s Rechenzeit (CIM ≈ 4 s, fetch ≈ 3 s), 288 Läufe am Tag
//   `plan an` trägt BEIDE ein (Anmeldung für den Start, Takt für den Tod mitten in der Sitzung) — auf das Wort des Schöpfers.
// der Wecker (JScript für wscript, ohne Fenster) und die Aufgabe (XML der Aufgabenplanung, UTF-16) — rein bis aufs Schreiben
const jsText = (s) => String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
function weckerText(baum, exe = process.execPath) {
    const werk = path.join(baum, "scripts", "werkbank.cjs");
    return [
        "// geschrieben von werkbank.cjs erwachen plan an (scripts/lib/erwachen.cjs): die Aufgabenplanung weckt das Geraet", // nur ASCII: wscript liest ANSI
        'var sh = new ActiveXObject("WScript.Shell");',
        `sh.CurrentDirectory = "${jsText(baum)}";`,
        `sh.Run("\\"${jsText(exe)}\\" \\"${jsText(werk)}\\" erwachen --still", 0, true);`,
        "",
    ].join("\r\n");
}
const xmlText = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function aufgabeXml(wecker, nutzer, jetzt = new Date()) {
    const ab = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate()).toISOString().slice(0, 10) + "T00:00:00";
    return `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>AnazhRealm: das Gerät erwacht von selbst — hebt Folge, Wache und save-server außerhalb jeder Sitzung (scripts/lib/erwachen.cjs; entfernen: werkbank.cjs erwachen plan aus)</Description></RegistrationInfo>
  <Triggers><LogonTrigger><UserId>${xmlText(nutzer)}</UserId><Enabled>true</Enabled></LogonTrigger><TimeTrigger><Repetition><Interval>PT${ERWACHEN.taktMin}M</Interval><StopAtDurationEnd>false</StopAtDurationEnd></Repetition><StartBoundary>${ab}</StartBoundary><Enabled>true</Enabled></TimeTrigger></Triggers>
  <Principals><Principal id="Author"><UserId>${xmlText(nutzer)}</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
  <Settings><MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>false</StopIfGoingOnBatteries><StartWhenAvailable>true</StartWhenAvailable><ExecutionTimeLimit>PT10M</ExecutionTimeLimit><Enabled>true</Enabled></Settings>
  <Actions Context="Author"><Exec><Command>wscript.exe</Command><Arguments>//B //Nologo //E:jscript "${xmlText(wecker)}"</Arguments></Exec></Actions>
</Task>
`;
}
// der Zustand aus dem Text der Aufgabe (rein): eingetragen? aktiv (<Enabled> in <Settings>)? welche Auslöser, welcher Befehl?
function aufgabeZustand(xml) {
    if (!xml || !/<Task[\s>]/.test(xml)) return { da: false };
    const settings = (/<Settings>([\s\S]*?)<\/Settings>/.exec(xml) || [])[1] || "";
    const aktiv = !/<Enabled>false<\/Enabled>/.test(settings.replace(/<IdleSettings>[\s\S]*?<\/IdleSettings>/, ""));
    const ausloeser = [/<LogonTrigger>/.test(xml) && "bei Anmeldung", ...[...xml.matchAll(/<Interval>PT(\d+)M<\/Interval>/g)].map((m) => `alle ${m[1]} min`)].filter(Boolean); // prettier-ignore
    const befehl = `${((/<Command>([\s\S]*?)<\/Command>/.exec(xml) || [])[1] || "").trim()} ${((/<Arguments>([\s\S]*?)<\/Arguments>/.exec(xml) || [])[1] || "").trim()}`.trim(); // prettier-ignore
    const klar = befehl.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    const datei = ((/"([^"]+\.js)"/.exec(klar) || [])[1] || "").trim();
    return { da: true, aktiv, ausloeser, befehl: klar, datei };
}
// die Aufgabe lesen (nie schreiben) — `abfrage` austauschbar für den trockenen Selbsttest
const aufgabeAbfrage = () => cp.spawnSync("schtasks", ["/Query", "/TN", ERWACHEN.aufgabe, "/XML"], { encoding: "utf8", windowsHide: true });
function aufgabeLesen(abfrage = aufgabeAbfrage) {
    if (process.platform !== "win32" && abfrage === aufgabeAbfrage) return { da: false, fremd: "keine Aufgabenplanung (nicht Windows)" };
    const q = abfrage();
    return q.status === 0 ? { ...aufgabeZustand(String(q.stdout || "")), xml: String(q.stdout || "") } : { da: false };
}
// die Zeile in der Antwort von `erwachen` (rein): ehrlich, was den Halter hält — oder dass keiner eingetragen ist
function aufgabeZeile(z, letzt, jetzt = Date.now()) {
    if (!z.da) return { zeile: `kein Halter des Halters eingetragen — \`erwachen plan an\` auf das Wort des Schöpfers${z.fremd ? ` (${z.fremd})` : ""}`, rot: false }; // prettier-ignore
    if (!z.aktiv) return { zeile: `${ERWACHEN.aufgabe} eingetragen, aber DEAKTIVIERT (${z.ausloeser.join(" + ") || "ohne Auslöser"}) — sie weckt nichts; \`erwachen plan zeige\` · \`plan an\` / \`plan aus\` auf das Wort des Schöpfers`, rot: false }; // prettier-ignore
    const vor = letzt ? Math.round((jetzt - letzt.um) / 60e3) : null;
    const takt = z.ausloeser.some((a) => /min/.test(a));
    return { zeile: `${ERWACHEN.aufgabe} aktiv (${z.ausloeser.join(" + ")})${letzt ? ` · zuletzt geweckt vor ${vor} min${letzt.gehoben && letzt.gehoben.length ? ` (hob ${letzt.gehoben.join(", ")})` : ""}` : " · noch kein Lauf des Weckers"}`, rot: takt && vor != null && vor > 2 * ERWACHEN.taktMin }; // prettier-ignore
}
// `erwachen plan an|aus|zeige` — der EINE Ort, an dem die Aufgabe entsteht oder fällt → Zeilen
function planGriff(was, baum, ablage) {
    const z = aufgabeLesen();
    const wecker = path.join(ablage, "erwachen-wecker.js");
    const xml = path.join(ablage, "erwachen-aufgabe.xml");
    if (was === "zeige") {
        if (!z.da) return [`PLAN · ${ERWACHEN.aufgabe}: nicht eingetragen${z.fremd ? ` (${z.fremd})` : ""} — \`erwachen plan an\` auf das Wort des Schöpfers`];
        let w = "";
        try {
            w = fs.readFileSync(z.datei || wecker, "utf8");
        } catch {
            w = "(die Wecker-Datei fehlt)";
        }
        return [`PLAN · ${ERWACHEN.aufgabe}: ${z.aktiv ? "AKTIV" : "DEAKTIVIERT"} · Auslöser ${z.ausloeser.join(" + ") || "—"} · Befehl ${z.befehl.replace(/&quot;/g, '"')} · Datei ${z.datei || "—"}`, "--- Text der Aufgabe ---", z.xml.trim(), `--- ${z.datei || wecker} ---`, w.trim()]; // prettier-ignore
    }
    if (was === "aus") {
        const aus = [];
        if (z.da) {
            const d = cp.spawnSync("schtasks", ["/Delete", "/TN", ERWACHEN.aufgabe, "/F"], { encoding: "utf8", windowsHide: true });
            if (d.status !== 0) throw new Error(`erwachen plan aus: die Aufgabe fällt nicht — ${String(d.stderr || d.stdout).trim().slice(0, 200)}`);
            aus.push(`${ERWACHEN.aufgabe} entfernt`);
        }
        for (const f of [...new Set([z.datei, wecker, xml].filter(Boolean))]) if (fs.existsSync(f)) fs.unlinkSync(f), aus.push(`${f} gelöscht`); // prettier-ignore
        return [`PLAN AUS · ${aus.length ? aus.join(" · ") : "es war nichts eingetragen"}`];
    }
    if (was === "an") {
        if (process.platform !== "win32") throw new Error("erwachen plan an: keine Aufgabenplanung (nicht Windows)");
        const nutzer = `${process.env.USERDOMAIN || os.hostname()}\\${os.userInfo().username}`;
        fs.mkdirSync(ablage, { recursive: true });
        fs.writeFileSync(wecker, weckerText(baum));
        fs.writeFileSync(xml, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(aufgabeXml(wecker, nutzer), "utf16le")]));
        const c = cp.spawnSync("schtasks", ["/Create", "/TN", ERWACHEN.aufgabe, "/XML", xml, "/F"], { encoding: "utf8", windowsHide: true });
        if (c.status !== 0) throw new Error(`erwachen plan an: NICHT eingetragen — ${String(c.stderr || c.stdout).trim().slice(0, 200)}`);
        return [`PLAN AN · ${ERWACHEN.aufgabe} eingetragen: bei Anmeldung von ${nutzer} + alle ${ERWACHEN.taktMin} min → wscript ${wecker} → erwachen --still · entfernen: \`erwachen plan aus\``]; // prettier-ignore
    }
    throw new Error("erwachen plan an|aus|zeige — der Halter des Halters nur auf ausdrücklichen Ruf");
}

// ── DER GRIFF ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// ctx: { root, git(cwd,...a), port, still, akt(port) → /akt, schritteTafel, haushaltKopf() → Zeile, eicheZeile() → Zeile | null }
async function erwachen(ctx) {
    const t0 = Date.now();
    const z = [];
    const rot = [];
    const sag = (wer, was, istRot) => (z.push(`  ${wer.padEnd(14)} ${was}`), istRot && rot.push(`${wer}: ${was}`));
    const cfg = (k) => String(ctx.git(ctx.root, "config", "--get", k).stdout || "").trim();
    const port = Number(cfg("werkbank.welt")) || ctx.port;
    // EIN fetch von main läuft neben dem Lesen der Prozesse (≈ 3 s Netz neben ≈ 4 s CIM)
    const holt = new Promise((ja) => {
        const k = cp.spawn("git", ["fetch", "-q", "origin", "main"], { cwd: ctx.root, windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
        let err = "";
        k.stderr.setEncoding("utf8").on("data", (d) => (err += d));
        k.on("exit", (c) => ja({ status: c, stderr: err }));
        k.on("error", (e) => ja({ status: 1, stderr: e.message }));
    });
    const ich = os.hostname();
    // DER BAUM DER WELT: die Folge schreibt ihn an ihrem Start (`werkbank.weltbaum`, neben `werkbank.welt`), sonst der Baum der lebenden Tür
    let liste = [];
    try {
        liste = prozesse();
    } catch (e) {
        sag("Prozesse", `nicht lesbar — ${e.message}`, true);
    }
    const je = (d) => liste.filter((p) => /node(\.exe)?$/i.test(p.name) && dienstVon(p.cmd, port) === d);
    const tuerP = je("tuer")[0];
    const ausTuer = tuerP && (/"?([^"\s]+?[\\/]scripts[\\/]werkbank\.cjs)"?/.exec(tuerP.cmd) || [])[1];
    const baum = cfg("werkbank.weltbaum") || (ausTuer ? path.resolve(path.dirname(ausTuer), "..") : "");
    if (!baum || !fs.existsSync(path.join(baum, "scripts", "werkbank.cjs"))) {
        sag("Welt", `das Gerät nennt keinen Baum der Welt (git config werkbank.weltbaum fehlt, keine Tür lebt) — EINMAL: \`werkbank.cjs folge --von origin/welt --port ${port} …\` aus dem Baum der Welt`, true); // prettier-ignore
    }
    const ablage = baum ? path.join(baum, "artifacts", "werkbank") : path.join(ctx.root, "artifacts", "werkbank");
    fs.mkdirSync(ablage, { recursive: true });
    // EIN Wecken zugleich (der Wecker der Aufgabe und die Hand des Koordinators)
    const schloss = path.join(ablage, "erwachen.schloss");
    try {
        const s = JSON.parse(fs.readFileSync(schloss, "utf8"));
        if (s.pid !== process.pid && lebt(s.pid) && Date.now() - s.um < ERWACHEN.tuerWarteMs * 2) return { zeilen: [`ERWACHEN · ein Wecken läuft schon (Prozess ${s.pid}, seit ${Math.round((Date.now() - s.um) / 1000)} s)`], rot: [], gehoben: [] }; // prettier-ignore
    } catch {}
    fs.writeFileSync(schloss, JSON.stringify({ pid: process.pid, um: Date.now() }));
    const hebFile = path.join(ablage, "erwachen-hebungen.json");
    let heb = {};
    try {
        heb = JSON.parse(fs.readFileSync(hebFile, "utf8"));
    } catch {}
    const gehoben = [];
    const ahn = (pid) => {
        const a = ahnenKette(pid, liste);
        return a.sitzung ? `Ahnen ${a.kette.join(" ← ")} — IN DER SITZUNG (claude ${a.sitzung}): stirbt mit ihr` : `Ahnen ${a.kette.join(" ← ")} — außerhalb jeder Sitzung`; // prettier-ignore
    };
    const inSitzung = (pid) => !!ahnenKette(pid, liste).sitzung;
    const heben = async (name, spec) => {
        const jetzt = Date.now();
        const d = hebungDarf(heb[name], jetzt);
        if (!d.darf) return sag(name, `TOT — ${d.n}-mal gehoben binnen 10 min, er bleibt liegen bis zum nächsten Fenster (Log ${path.relative(baum || ctx.root, spec.log)})`, true); // prettier-ignore
        heb[name] = [...(heb[name] || []).filter((t) => jetzt - t < ERWACHEN.fensterMs), jetzt];
        fs.writeFileSync(hebFile, JSON.stringify(heb));
        try {
            const r = dienstStarten(spec);
            gehoben.push(name);
            sag(name, `war TOT — gehoben: Prozess ${r.pid} über ${r.weg} (ohne Ahn, außerhalb jeder Sitzung) · Log ${path.relative(baum || ctx.root, spec.log)}`); // prettier-ignore
            return r.pid;
        } catch (e) {
            sag(name, `TOT und nicht gehoben — ${e.message}`, true);
            return null;
        }
    };
    if (baum) {
        const werk = path.join(baum, "scripts", "werkbank.cjs");
        // (a) der save-server, aus dem die Welt lädt (`--seite` im Aufruf der Tür, ihr Schein trägt ihn über ihren Tod)
        let aufruf = null;
        try {
            aufruf = JSON.parse(fs.readFileSync(path.join(ablage, `tuer-${port}-letzte.json`), "utf8")).aufruf;
        } catch {}
        const seite = (aufruf && aufruf.argv && aufruf.argv[aufruf.argv.indexOf("--seite") + 1]) || "";
        const sPort = Number((/:(\d+)/.exec(seite) || [])[1]) || 0;
        if (!sPort) sag(`save-server`, "die Tür nennt keine Seite (`--seite` in ihrem Schein) — die Welt lädt ohne save-server?", true);
        else if (await klopf(sPort)) {
            const p = lauscher(sPort);
            sag(`save :${sPort}`, `lebt${p ? ` · Prozess ${p} · ${ahn(p)}` : ""}`, p && inSitzung(p));
        } else await heben(`save :${sPort}`, { datei: path.join(baum, "save-server.js"), argv: [], cwd: baum, env: { PORT: String(sPort) }, log: path.join(ablage, `save-${sPort}.log`) }); // prettier-ignore
        // (b) die Folge — sie hält Tür und Signal-Dienst (`tuerDa`, `raumDa`)
        const folgen = je("folge");
        const wurzel = folgen.find((p) => !folgen.some((q) => q.pid === p.ppid));
        // das Rezept aus der lebenden Folge, wenn es noch nicht neben dem Port steht (eine Folge, älter als ihr Schreiben)
        const roh = wurzel && (/werkbank\.cjs"?\s+(folge\b.*)$/.exec(wurzel.cmd.trim()) || [])[1];
        if (roh && !cfg("werkbank.folge")) ctx.git(ctx.root, "config", "werkbank.folge", roh.trim());
        if (!cfg("werkbank.weltbaum")) ctx.git(ctx.root, "config", "werkbank.weltbaum", path.resolve(baum).split(path.sep).join("/"));
        if (wurzel) sag(`Folge :${port}`, `lebt · Prozess ${wurzel.pid} · ${ahn(wurzel.pid)}`, inSitzung(wurzel.pid));
        else {
            const argv = (cfg("werkbank.folge") || `folge --von origin/welt --port ${port} --takt 15 --lebt`).split(/\s+/).filter(Boolean);
            await heben(`Folge :${port}`, { datei: werk, argv, cwd: baum, env: { WERKBANK_AUTOR: "folge" }, log: path.join(ablage, `folge-${port}.log`) });
        }
        // (c) der Wächter des Geräts (Raum, Kacheln, Haushalt, Stoß der Linie)
        const wache = je("wache")[0];
        if (wache) sag("Wache", `lebt · Prozess ${wache.pid} · ${ahn(wache.pid)}`, inSitzung(wache.pid));
        else await heben("Wache", { datei: werk, argv: ["buch", "--wache", "--port", String(port), "--broker", cfg("werkbank.broker") || "ws://127.0.0.1:4313"], cwd: baum, env: { WERKBANK_AUTOR: "buch" }, log: path.join(ablage, "buch-wache.log") }); // prettier-ignore
        // (d) Tür und Signal-Dienst: die Folge hebt sie; nach einem Heben wartet das Wecken gezählte Blicke, bis die Tür antwortet
        const brokerEigen = /^wss?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(cfg("werkbank.broker") || "ws://127.0.0.1:4313");
        let tuerDa = await klopf(port);
        if (!tuerDa && gehoben.length && !ctx.still)
            for (let n = 0; n * ERWACHEN.blickMs < ERWACHEN.tuerWarteMs && !tuerDa; n++) await sleep(ERWACHEN.blickMs), (tuerDa = n % 8 === 7 ? await klopf(port) : false); // prettier-ignore
        const tp = tuerDa ? { pid: lauscher(port) || (je("tuer")[0] || {}).pid } : null;
        sag(`Tür :${port}`, tuerDa ? `lebt${tp && tp.pid ? ` · Prozess ${tp.pid} · ${ahn(tp.pid)}` : ""}` : `TOT — die Folge hebt sie (\`tuerDa\`, Log ${path.relative(baum, path.join(ablage, `tuer-${port}.log`))})`, !tuerDa || (tp && inSitzung(tp.pid))); // prettier-ignore
        if (brokerEigen) {
            const da = await klopf(4313);
            const sp = da ? { pid: lauscher(4313) || (je("signal")[0] || {}).pid } : null;
            sag("Signal :4313", da ? `lebt${sp && sp.pid ? ` · Prozess ${sp.pid} · ${ahn(sp.pid)}` : ""}` : "TOT — die Folge hebt ihn (`raumDa`)", !da || (sp && inSitzung(sp.pid))); // prettier-ignore
        }
        // (e) die Bühne des freien Entwerfers (platz53 18.12., A246): EIN Ursprung trägt seinen Ordner im Heim und die Bühne der Linie —
        // ein Entwerfer, der nach einem Neustart kommt, findet seine Adresse, ohne eine Hand (RFC 6454: Ursprung = Schema, Host, Port)
        const { BUEHNE_PORT } = require("./entwurf-buehne.cjs");
        if (await klopf(BUEHNE_PORT)) {
            const p = lauscher(BUEHNE_PORT) || (je("buehne")[0] || {}).pid;
            sag(`Bühne :${BUEHNE_PORT}`, `lebt${p ? ` · Prozess ${p} · ${ahn(p)}` : ""}`, p && inSitzung(p));
        } else await heben(`Bühne :${BUEHNE_PORT}`, { datei: path.join(baum, "scripts", "lib", "entwurf-buehne.cjs"), argv: [], cwd: baum, log: path.join(ablage, `buehne-${BUEHNE_PORT}.log`) }); // prettier-ignore
        // der Halter des Halters wird GELESEN, nie eingetragen (`erwachen plan an` ist der einzige Ort, an dem er entsteht)
        let letzt = null;
        try {
            letzt = JSON.parse(fs.readFileSync(path.join(ablage, "erwachen-letzt.json"), "utf8"));
        } catch {}
        const au = aufgabeZeile(ctx.aufgabe ? ctx.aufgabe() : aufgabeLesen(), letzt);
        sag("Aufgabe", au.zeile, au.rot);
    }
    const hk = hauptKlonFolgen(ctx.git, ctx.root, await holt);
    sag("Haupt-Klon", hk.zeile, hk.rot);
    if (ctx.haushaltKopf) sag("Haushalt", ctx.haushaltKopf().replace(/^HAUSHALT · /, ""));
    const ez = ctx.eicheZeile && ctx.eicheZeile();
    if (ez) sag("Eichung", ez, true);
    if (!ctx.still && ctx.akt) {
        const a = await ctx.akt(port).catch(() => null);
        if (a) {
            sag("Halter", a.halter ? `Akt ${a.halter.nr}: ${a.halter.autor} · ${a.halter.was}` : `frei${(a.reihe || []).length ? ` · ${a.reihe.length} in der Reihe` : ""}`);
            const t = ctx.schritteTafel ? String(ctx.schritteTafel(a.schritte || [])).split("\n").filter(Boolean) : [];
            sag("Macher", t.length ? `${t.length} im Stand der Tür` : "keiner im Stand der Tür");
            for (const x of t.slice(0, 8)) z.push(`      ${x.slice(0, 200)}`);
        }
        // halbe Zweige: Zweige des Lagers mit Köpfen der letzten 24 h, die die Linie nicht trägt (`git cherry`: gleiche Änderung zählt als getragen)
        const refs = String(ctx.git(ctx.root, "for-each-ref", "--no-merged=origin/welt", "--sort=-committerdate", "--count=12", "--format=%(refname:short)\t%(committerdate:unix)\t%(worktreepath)", "refs/heads").stdout || "").split("\n").map((l) => l.split("\t")).filter((r) => r[0] && Date.now() / 1000 - Number(r[1]) < 86400); // prettier-ignore
        const halb = [];
        for (const [ref, t, wt] of refs) {
            const n = String(ctx.git(ctx.root, "cherry", "origin/welt", ref).stdout || "").split("\n").filter((l) => l.startsWith("+")).length;
            if (n) halb.push(`${ref} ${n} Köpfe${wt ? ` (${path.basename(wt)})` : ""} vor ${((Date.now() / 1000 - Number(t)) / 3600).toFixed(1)} h`);
        }
        sag("Halbe Zweige", halb.length ? halb.slice(0, 8).join(" · ") : "keine (24 h)");
        try {
            const w = JSON.parse(fs.readFileSync(path.join(ablage, "folge-wunden.json"), "utf8")).wunden || [];
            sag("Wunden", w.length ? `${w.length} der Folge, zuletzt ${w[w.length - 1].kopf}: ${String(w[w.length - 1].zeile).slice(0, 140)}` : "keine der Folge");
        } catch {
            sag("Wunden", "kein Blatt der Folge");
        }
    }
    try {
        fs.unlinkSync(schloss);
    } catch {}
    // der Herzschlag des Weckers: jeder Lauf aus der Aufgabe hinterlässt seine Zeit (die Hand liest sie in der Zeile „Aufgabe“)
    try {
        if (ctx.still) fs.writeFileSync(path.join(ablage, "erwachen-letzt.json"), JSON.stringify({ um: Date.now(), pid: process.pid, gehoben, rot: rot.length }));
    } catch {}
    const kopf = `ERWACHEN ${ich} · Welt :${port}${baum ? ` aus ${path.basename(baum)}` : ""} · ${((Date.now() - t0) / 1000).toFixed(1)} s · ${gehoben.length ? `gehoben: ${gehoben.join(", ")}` : "nichts zu heben"}${rot.length ? ` · ROT ${rot.length}` : ""}`; // prettier-ignore
    return { zeilen: [kopf, ...z], rot, gehoben, baum, ablage };
}

function erwachenSelbsttest() {
    const f = [];
    const P = 4496;
    const c = (s) => dienstVon(s, P);
    if (c('"C:\\node.exe" scripts\\werkbank.cjs folge --von origin/welt --port 4496 --takt 15 --lebt') !== "folge") f.push("die Folge wird nicht erkannt");
    if (c("node scripts/werkbank.cjs folge --einmal --port 4496") !== null) f.push("die einmalige Folge zählt als Dienst");
    if (c("node scripts/werkbank.cjs folge --port 4851") !== null) f.push("die Folge einer fremden Tür zählt");
    if (c("node C:\\x\\scripts\\werkbank.cjs buch --wache --port 4496 --broker ws://127.0.0.1:4313") !== "wache") f.push("die Wache wird nicht erkannt");
    if (c("node C:\\x\\scripts\\werkbank.cjs start --echt --seite http://localhost:4396 --port 4496") !== "tuer") f.push("die Tür wird nicht erkannt");
    if (c("node scripts/werkbank.cjs schritt I x --port 4496") !== null) f.push("ein Ruf zählt als Dienst");
    if (c('"C:\\node.exe" "C:\\x\\scripts\\lib\\entwurf-buehne.cjs"') !== "buehne") f.push("die Bühne des Entwerfers wird nicht erkannt");
    // die Grenze: 3 Hebungen binnen 10 min halten, die vierte nach dem Fenster darf (Mutante „nie liegen“)
    const j = 1e9;
    if (!hebungDarf([j - 1e3, j - 2e3], j).darf || hebungDarf([j - 1e3, j - 2e3, j - 3e3], j).darf || !hebungDarf([j - 601e3, j - 700e3, j - 800e3], j).darf) f.push("die Grenze der Hebungen (3 je 10 min)"); // prettier-ignore
    // die Ahnen: die Sitzung (claude.exe) steht beim Namen, ein toter Ahn endet die Kette, eine neu vergebene Nummer nie als Ahn
    const L = [
        { pid: 10, ppid: 5, name: "node.exe", seit: "2026-12-07T03:31" },
        { pid: 5, ppid: 4, name: "cmd.exe", seit: "2026-12-07T03:30" },
        { pid: 20, ppid: 21, name: "node.exe", seit: "2026-12-07T03:38" },
        { pid: 21, ppid: 22, name: "bash.exe", seit: "2026-12-07T03:37" },
        { pid: 22, ppid: 23, name: "claude.exe", seit: "2026-12-07T03:00" },
        { pid: 30, ppid: 31, name: "node.exe", seit: "2026-12-07T01:00" },
        { pid: 31, ppid: 1, name: "claude.exe", seit: "2026-12-07T03:00" },
    ];
    const a1 = ahnenKette(10, L), a2 = ahnenKette(20, L), a3 = ahnenKette(30, L);
    if (a1.sitzung || a1.kette.join("<") !== "cmd 5<(tot)" || a2.sitzung !== 22 || a3.sitzung) f.push(`die Ahnen: ${JSON.stringify([a1, a2, a3])}`);
    // der Haupt-Klon: vorwärts nur sauber auf main ohne eigene Köpfe (Mutanten „schmutzig vor“, „eigene Köpfe überrollt“, „fremder Zweig“)
    const u = (o) => hauptKlonUrteil({ zweig: "main", hinter: 5, vor: 0, schmutz: 0, ...o }).tat;
    if (u({}) !== "vor" || u({ schmutz: 2 }) !== "halt" || u({ vor: 1 }) !== "halt" || u({ zweig: "takt27" }) !== "halt" || u({ hinter: 0 }) !== "still" || u({ zweig: "" }) !== "halt") f.push("das Urteil über den Haupt-Klon"); // prettier-ignore
    // (A134, 15.12.) das Wort nennt die fremden Dateien des haltenden Klons beim Namen und ist ROT; ein vorwärts gehender ist es nie
    const hz = (z, dateien = []) => hauptKlonZeile({ name: "heim", z: { zweig: "main", hinter: 107, vor: 0, schmutz: dateien.length, ...z }, dateien }); // prettier-ignore
    const hzS = hz({}, ["gelaende-core.js", "scripts/lib/werkbank-starte.cjs"]);
    if (!hzS.rot || !/107 Köpfe .*gelaende-core\.js, scripts\/lib\/werkbank-starte\.cjs/.test(hzS.zeile) || hz({}).rot || hz({}).tat !== "vor" || hauptKlonZeile(null).rot !== true) f.push(`das Wort über den Haupt-Klon (${hzS.zeile})`); // prettier-ignore
    // der Wecker: Pfade mit Backslash und Leerzeichen bleiben ganz, kein Fenster (Run …, 0, true)
    const w = weckerText("C:\\Users\\a b\\Anazh", "C:\\Program Files\\nodejs\\node.exe");
    if (!w.includes('sh.Run("\\"C:\\\\Program Files\\\\nodejs\\\\node.exe\\" \\"C:\\\\Users\\\\a b\\\\Anazh\\\\scripts\\\\werkbank.cjs\\" erwachen --still", 0, true);')) f.push(`der Wecker: ${w}`); // prettier-ignore
    const ax = aufgabeXml("C:\\a&b\\w.js", "PC\\micha");
    const az = aufgabeZustand(ax);
    if (!/<Interval>PT5M<\/Interval>/.test(ax) || !/a&amp;b/.test(ax) || az.ausloeser.join("+") !== "bei Anmeldung+alle 5 min" || !az.aktiv || az.datei !== "C:\\a&b\\w.js") f.push(`die Aufgabe (Anmeldung + 5 min, XML-Zeichen): ${JSON.stringify(az)}`); // prettier-ignore
    // TROCKEN (Koordinator 04:16): die deaktivierte Aufgabe der Radeon, wie schtasks /Query /XML sie nennt — DEAKTIVIERT, nie „steht“
    const tot = '<?xml version="1.0"?><Task version="1.2"><Settings><Enabled>false</Enabled><IdleSettings><StopOnIdleEnd>true</StopOnIdleEnd></IdleSettings></Settings><Triggers><TimeTrigger><Repetition><Interval>PT5M</Interval></Repetition><Enabled>true</Enabled></TimeTrigger></Triggers><Actions><Exec><Command>wscript.exe</Command><Arguments>//B "C:\\m\\erwachen-wecker.js"</Arguments></Exec></Actions></Task>'; // prettier-ignore
    const zt = aufgabeLesen(() => ({ status: 0, stdout: tot }));
    if (!zt.da || zt.aktiv || zt.datei !== "C:\\m\\erwachen-wecker.js" || !/DEAKTIVIERT/.test(aufgabeZeile(zt, null).zeile)) f.push(`die deaktivierte Aufgabe: ${JSON.stringify(zt)}`); // prettier-ignore
    const zk = aufgabeLesen(() => ({ status: 1, stdout: "" }));
    if (zk.da || aufgabeZeile(zk, null).zeile !== "kein Halter des Halters eingetragen — `erwachen plan an` auf das Wort des Schöpfers") f.push("ohne Aufgabe: die ehrliche Zeile fehlt"); // prettier-ignore
    if (!aufgabeZeile(az, { um: 0, gehoben: [] }, 30 * 60e3).rot || aufgabeZeile(az, { um: 0, gehoben: [] }, 6 * 60e3).rot) f.push("der schweigende Wecker (> 10 min) färbt nicht");
    // DER GRIFF SCHREIBT NIE (Mutante „jeder Ruf trägt ein“): `erwachen` trägt keine Aufgabe ein, schaltet keine an — nur `planGriff`
    const leib = erwachen.toString();
    if (/planGriff\(|aufgabeSichern\(|\/Create|\/Change|schtasks"/.test(leib)) f.push("erwachen schreibt die Aufgabenplanung — nur `erwachen plan an|aus` darf es");
    return f;
}

if (require.main === module && process.argv[2] === "--starter") starterLauf(process.argv[3]);

module.exports = { ERWACHEN, dienstStarten, lebt, prozesse, ahnenKette, dienstVon, hebungDarf, hauptKlonUrteil, hauptKlonLesen, hauptKlonZeile, hauptKlonFolgen, weckerText, aufgabeXml, aufgabeZustand, aufgabeLesen, aufgabeZeile, planGriff, erwachen, erwachenSelbsttest }; // prettier-ignore
