#!/usr/bin/env node
// SessionStart-Haken (Claude Code). Läuft in der Exec-Form (.claude/settings.json: `command: node`, `args`) — OHNE Shell.
//
// KEIN GRIFF DURCH DIE GIT-BASH (platz1 9.12., Schlange A21; Schöpfer 9.12. 17:4x: „wo geht aktuell die zeit hin, macher die stunden
// alt werden“): bis hier hieß dieser Haken session-start.sh, Claude Code startete ihn — und die Wand kein-umweg vor JEDEM Bash- und
// PowerShell-Ruf jedes Agenten — über `C:\Program Files\Git\usr\bin\bash.exe -c "…"` (Prozessbaum der Radeon 18:01, Eltern claude.exe).
// Gemessen am selben Gerät, gleiche Stunde: die Wand nativ 344–546 ms, über bash.exe 5 469–8 387 ms je Ruf; `bash.exe -c 'exit 0'`
// allein 2 152–4 089 ms. Band: Claude-Code-Doku „Hooks“ (2026, „Exec form and shell form“): mit `args` wird `command` direkt
// gestartet, „there is no shell“; Nielsen 1993 (Usability Engineering): 1 s ist die Grenze, an der der Fluss hält.
//
// Was er tut (wie zuvor): in der Web-Umgebung (CLAUDE_CODE_REMOTE=true, frischer Container ohne node_modules) `npm install`; lokal
// DAS ERWACHEN (9.12., Schöpfer: „jeder neue account, bei jedem wechsel die hook verloren, oder durch das system automatisch in den
// jeweiligen koordinator integriert?“): jede Sitzung in diesem Klon beginnt mit dem Brief des Koordinators aus der Werkbank und dem
// Selbsttest der Wand kein-umweg. Nichts Zweites: der Brief ist `werkbank.cjs brief koordinator`, hier bekommt er nur seinen Leser.
// Fällt nie zu: kommt der Brief nicht, sagt es der Start beim Namen und die Sitzung beginnt trotzdem (Exit 0).
"use strict";
const cp = require("child_process");
const path = require("path");
const fs = require("fs");

// STILL IM SUBAGENTEN (platz8 10.12., Schlange A24a): der Brief des Koordinators gehört dem Koordinator; ein Macher bekam ihn nach
// JEDER Verdichtung (source compact) — Lauf 8bdaf07c00: 7 × ≈ 8 300 Zeichen. Claude-Code-Doku Hooks (2026): `agent_id` steht im Eingang nur im Subagenten.
const imSubagenten = (roh) => {
  try {
    return Boolean(JSON.parse(String(roh).replace(/^﻿/, "").trim() || "{}").agent_id);
  } catch {
    return false;
  }
};
const eingang = () => {
  try {
    return process.stdin.isTTY ? "" : require("fs").readFileSync(0, "utf8");
  } catch {
    return "";
  }
};
if (imSubagenten(eingang())) process.exit(0);

const START = Object.freeze({ fetchMs: 20000, briefMs: 70000, wandMs: 10000 });
const wurzel = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, "..", "..");
const sag = (t) => process.stdout.write(t + "\n");

// ein Kind direkt (nie über eine Shell): stdout und stderr des Kinds gehen beide in UNSER stdout — der Haken liest nur stdout
function ruf(prog, args, { ms, env, sammeln = false } = {}) {
    const r = cp.spawnSync(prog, args, { cwd: wurzel, env: env || process.env, timeout: ms, windowsHide: true, encoding: "utf8", stdio: sammeln ? ["ignore", "pipe", "pipe"] : ["ignore", "inherit", 1] }); // prettier-ignore
    return { status: r.status, zeit: r.error && r.error.code === "ETIMEDOUT", fehler: r.error && r.error.code !== "ETIMEDOUT" ? r.error.message : null, aus: sammeln ? `${r.stdout || ""}${r.stderr || ""}` : "" }; // prettier-ignore
}

if (process.env.CLAUDE_CODE_REMOTE === "true") {
    // Web-Sitzung: npm ist unter Linux ein echtes Programm (kein .cmd-Shim) — direkt gestartet
    sag("[session-start] npm install ...");
    const r = ruf("npm", ["install"], { ms: 600000 });
    sag(r.status === 0 ? "[session-start] Dependencies bereit -- lint / format:check / audit:strict / playtest sind lauffaehig." : `[session-start] npm install endete mit ${r.zeit ? "der Frist" : r.fehler || "Exit " + r.status}`); // prettier-ignore
    process.exit(0);
}

const t0 = Date.now();
// DER FOKUS ZUERST (Schöpfer 17.12.: „hast du eine hook … damit du den fokus hälst“): der Leser bekommt nur die ersten ≈ 2 KB dieser
// Ausgabe als Vorschau, der Rest liegt in einer Datei. Am 17.12. 11:17 standen dort Selbsttest und zwei Worte, der Koordinator übersprang
// das Erwachen und dirigierte 100 Minuten aus dem Kopf. Darum stehen vorn: die Folge des Erwachens und die Tafel der Kette (je Glied).
{
    const blatt = path.join(wurzel, "artifacts", "meister-1512", "kette.md");
    sag(`ERWACHEN -- VOR JEDEM HANDGRIFF und vor jeder Zusammenfassung: 1 ${fs.existsSync(blatt) ? blatt : "kette.md (Pfad in MEMORY.md)"} GANZ lesen · 2 die Übergabe aus MEMORY.md, Abschnitt 1 · 3 den Brief unten (Datei der vollen Ausgabe öffnen, die Vorschau schneidet ihn ab). Die Kette steht geschrieben: nenne Glied und Zahl aus dem Blatt, erkläre sie nie neu. Gestartet wird nur mit der Ausgabe von brief.`); // prettier-ignore
    try {
        // das Heim kann hinter der Linie stehen (17.12.: ihm fehlte entwurf-kette.cjs) — dann liest die Tafel der Baum, der der Linie folgt
        const baum = [wurzel, path.resolve(wurzel, "..", "AnazhRealm-mp")].find((b) => fs.existsSync(path.join(b, "scripts", "lib", "entwurf-kette.cjs")));
        if (!baum) throw new Error("entwurf-kette.cjs liegt weder im Heim noch in AnazhRealm-mp");
        const t = require(path.join(baum, "scripts", "lib", "entwurf-kette.cjs")).tafel();
        const je = new Map();
        for (const z of t.zeilen) je.set(z.glied, [...(je.get(z.glied) || []), z.g]);
        sag(`KETTE ${t.zeilen.length} Entwürfe je Glied (Etikett der Maschine; das Glied nimmt das Auge am Paar im Skelett-Studio ab): ${[...je].map(([g, n]) => `${g} ${n.length}${n.length <= 6 ? ` (${n.join(", ")})` : ""}`).join(" · ")}`); // prettier-ignore
    } catch (e) {
        sag(`KETTE: die Tafel kam nicht (${String((e && e.message) || e).slice(0, 160)}) -- zieh sie selbst: scripts/lib/entwurf-kette.cjs tafel()`);
    }
}
const wand =ruf(process.execPath, [path.join(wurzel, ".claude", "hooks", "kein-umweg.cjs"), "--selbsttest"], { ms: START.wandMs, sammeln: true }); // prettier-ignore
sag(`ERWACHEN -- die Wand: ${wand.aus.split(/\r?\n/).filter(Boolean).slice(0, 2).join(" ") || (wand.zeit ? "Selbsttest über der Frist" : wand.fehler || "stumm")}`); // prettier-ignore
ruf("git", ["fetch", "-q", "origin", "welt", "koordination"], { ms: START.fetchMs, sammeln: true });
const b = ruf(process.execPath, [path.join(wurzel, "scripts", "werkbank.cjs"), "brief", "koordinator"], { ms: START.briefMs, env: { ...process.env, WERKBANK_AUTOR: "koordinator" } }); // prettier-ignore
if (b.zeit || b.fehler || (b.status !== 0 && b.status !== 1))
    sag(`ERWACHEN: der Brief des Koordinators kam nicht (${b.zeit ? `Frist ${START.briefMs / 1000} s` : b.fehler || `Exit ${b.status}`}) -- zieh ihn selbst: node scripts/werkbank.cjs brief koordinator`); // prettier-ignore
sag(`(ERWACHEN ohne Bash in ${Date.now() - t0} ms)`);
process.exit(0);
