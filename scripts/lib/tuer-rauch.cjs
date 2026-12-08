"use strict";
// DER RAUCH DER TÜR IM SCHUB (werk22; 7.12. 15:2x: der Kopf 12b881f70b verlor beim Verschieben des Uhr-Blocks EINE Zeile — die Wache vor
// `aktLiegen` —, der Haken im Schub prüfte Syntax und Quelltext, startete die Tür aber nie: beim nächsten Zug der Folge starb die Tür an
// BEIDEN Geräten (4496, 4851) an der ersten Antwort ohne Akt, je ≈ 10 min). Jetzt startet der Haken, sobald ein Schub auf welt die Werkbank
// oder ihre Bibliothek berührt, den Code DIESES Baums als Tür ohne Welt (`start --ohne-welt`, eine leere Seite, keine zweite Welt) auf
// einem freien Port, fragt `/status`, `/akt` und noch einmal `/status` ohne Akt und beendet sie über `/stop` — eine Tür, die stirbt oder
// eine Antwort verweigert, hält den Kopf im Baum. Band: Rauchtests vor dem Einreichen ≤ 10 s (ChunkHound tests/SMOKE_TESTS.md ≈ 10 s:
// „server startup crashes“; cp2k test_precommit.sh: gunicorn starten, 3 s, Log lesen); Nielsen 1993: 10 s hält den Autor bei der Aufgabe.
// Ein Rauch über der Frist hält nie (er steht laut beim Namen, wie jedes Glied des Takts); nur ein Tod oder eine Fehl-Antwort hält.
const cp = require("child_process");
const http = require("http");
const net = require("net");
const path = require("path");

const RAUCH = Object.freeze({ fristMs: 7000, ports: [4581, 4599], blickMs: 120, stopMs: 2000 }); // Frist + Stop unter der Frist des Takts (10 s)
// die Bücher, deren Code die Tür lädt (rein): die Werkbank und ihre Bibliothek
const RAUCH_BUECHER = /^scripts\/(werkbank\.cjs|lib\/[^/]+\.cjs)$/;
const rauchNoetig = (buecher) => (buecher || []).some((d) => RAUCH_BUECHER.test(d));

// ein Port P, an dem P und P − 1 (der Seiten-Server der Tür) frei sind
const frei = (p) => new Promise((ja) => { const s = net.createServer(); s.once("error", () => ja(false)); s.listen(p, "127.0.0.1", () => s.close(() => ja(true))); }); // prettier-ignore
async function freierPort([von, bis] = RAUCH.ports) {
    for (let p = von; p <= bis; p += 2) if ((await frei(p)) && (await frei(p - 1))) return p;
    return null;
}
// ein Ruf an die Tür ohne Akt → { code, json } | { fehler }
const ruf = (port, weg, ms) =>
    new Promise((ja) => {
        const q = http.request({ host: "127.0.0.1", port, path: weg, method: "POST", agent: false, timeout: ms, headers: { "Content-Type": "application/json", "x-autor": "rauch" } }, (a) => { // prettier-ignore
            let t = "";
            a.on("data", (d) => (t += d));
            a.on("end", () => { try { ja({ code: a.statusCode, json: JSON.parse(t) }); } catch { ja({ code: a.statusCode, fehler: `keine JSON-Antwort: ${t.slice(0, 120)}` }); } }); // prettier-ignore
        });
        q.on("timeout", () => (q.destroy(), ja({ fehler: `keine Antwort binnen ${ms} ms` })));
        q.on("error", (e) => ja({ fehler: e.code || e.message }));
        q.end("{}");
    });
const schlaf = (ms) => new Promise((ja) => setTimeout(ja, ms));
// die Profile der Rauch-Tür (`anazh-<pid>-*` im Temp): ein Chrome, dessen Besitzer tot ist, fällt; das Profil geht → Zahl der Waisen
function rauchWaisenFegen(pid) {
    const os = require("os");
    const fs = require("fs");
    const WB = require("./welt-boot.cjs");
    let n = 0;
    for (const name of fs.readdirSync(os.tmpdir()).filter((x) => x.startsWith(`anazh-${pid}-`))) {
        const d = path.join(os.tmpdir(), name);
        if (WB.waiseFegen(d)) n++;
        try { WB.loesche(d, 0); } catch {} // prettier-ignore
    }
    return n;
}

// DAS URTEIL (rein): der Lauf { tot: Code|null, antworten: [{ weg, fehler? }], ueberFrist, ms, log } → { urteil: GRÜN|ROT|OFFEN, zeile }
function rauchUrteil(L) {
    const s = (L.ms / 1000).toFixed(1).replace(".", ",") + " s";
    const fehl = L.antworten.filter((a) => a.fehler);
    const logZeilen = String(L.log || "").trim().split("\n").slice(-6).map((z) => "    " + z.slice(0, 200));
    if (L.tot != null) return { urteil: "ROT", zeile: [`RAUCH DER TÜR ROT · ${s}: die Tür ohne Welt aus diesem Baum starb (Code ${L.tot}) nach ${L.antworten.map((a) => a.weg + (a.fehler ? " ✗" : " ✓")).join(" ")} — dieser Kopf tötet jede Tür beim Zug der Folge`, ...logZeilen].join("\n") }; // prettier-ignore
    if (fehl.length && !L.ueberFrist) return { urteil: "ROT", zeile: [`RAUCH DER TÜR ROT · ${s}: ${fehl.map((a) => `${a.weg} ${a.fehler}`).join(" · ")}`, ...logZeilen].join("\n") }; // prettier-ignore
    if (L.ueberFrist) return { urteil: "OFFEN", zeile: `RAUCH DER TÜR OFFEN · über der Frist ${RAUCH.fristMs / 1000} s (${L.antworten.map((a) => a.weg + (a.fehler ? " ✗" : " ✓")).join(" ") || "keine Antwort"}) — der Schub geht laut` }; // prettier-ignore
    return { urteil: "GRÜN", zeile: `RAUCH DER TÜR GRÜN · ${s}: die Tür ohne Welt aus diesem Baum beantwortete ${L.antworten.map((a) => a.weg).join(" · ")} ohne Akt und lebt${L.waisen ? ` · ihr Chrome überlebte sie und fiel beim Namen (${L.waisen})` : ""}` }; // prettier-ignore
}

// DER LAUF: die Tür starten, fragen, beenden → das Urteil (immer, nie ein Wurf)
async function tuerRauch({ cwd = path.resolve(__dirname, "../.."), fristMs = RAUCH.fristMs } = {}) {
    const t0 = Date.now();
    const port = await freierPort();
    if (!port) return { urteil: "OFFEN", zeile: `RAUCH DER TÜR OFFEN: kein freier Port in ${RAUCH.ports.join("–")} — der Schub geht laut` };
    const BAUM = require("./baum-ende.cjs");
    const kind = BAUM.stempel(cp.spawn(process.execPath, ["scripts/werkbank.cjs", "start", "--ohne-welt", "--port", String(port)], { cwd, windowsHide: true, env: { ...process.env, WERKBANK_AUTOR: "rauch" } }), t0); // prettier-ignore
    let log = "";
    let tot = null;
    kind.stdout.on("data", (d) => (log += d));
    kind.stderr.on("data", (d) => (log += d));
    const ging = new Promise((ja) => kind.on("close", (c) => ((tot = c == null ? "Signal" : c), ja())));
    const L = { tot: null, antworten: [], ueberFrist: false, ms: 0, log: "" };
    const rest = () => fristMs - (Date.now() - t0);
    // bis /status antwortet (die Tür lauscht erst nach dem Start ihrer Seite)
    let s = { fehler: "kein Ruf" };
    while (tot == null && rest() > 0) {
        s = await ruf(port, "/status", Math.max(200, Math.min(1500, rest())));
        if (!s.fehler || !/ECONNREFUSED|ECONNRESET/.test(s.fehler)) break;
        await schlaf(RAUCH.blickMs);
    }
    if (tot == null && !s.fehler) {
        // (reise1) die heißen Wege der Tür (`tuerWegeLader`): sie leben ohne Übergabe — ein Weg, der nicht lädt, hält den Kopf hier, nie
        // erst am ersten Ruf eines Machers
        const wege = s.json && s.json.wege && s.json.wege.fehler ? `die Wege der Tür: ${s.json.wege.fehler}` : null;
        L.antworten.push({ weg: "/status", ...(s.json && s.json.fehler && String(s.json.fehler) ? { fehler: String(s.json.fehler).slice(0, 160) } : wege ? { fehler: wege.slice(0, 200) } : {}) }); // prettier-ignore
        for (const weg of ["/akt", "/status"]) {
            if (tot != null || rest() <= 0) break;
            const a = await ruf(port, weg, Math.max(200, rest()));
            L.antworten.push({ weg, ...(a.fehler ? { fehler: a.fehler } : a.json && a.json.fehler ? { fehler: String(a.json.fehler).slice(0, 160) } : {}) }); // prettier-ignore
            await schlaf(50); // ein Tod nach der Antwort (die verlorene Wache: die Lesung NACH dem Senden) kommt im selben Atemzug
        }
    } else if (tot == null) L.antworten.push({ weg: "/status", fehler: s.fehler });
    L.tot = tot;
    L.ueberFrist = tot == null && (rest() <= 0 || L.antworten.some((a) => /keine Antwort binnen/.test(a.fehler || "")));
    // das Ende: `/stop` schließt den Browser der Tür (er ist abgelöst — ein harter Schuss ließe ihn als Waise), dann der Baum
    if (tot == null) {
        await ruf(port, "/stop", RAUCH.stopMs);
        await Promise.race([ging, schlaf(RAUCH.stopMs)]);
        if (tot == null || kind.exitCode == null) try { BAUM.baumEndeLos([kind]); } catch {} // prettier-ignore
    }
    // KEIN CHROME ÜBERLEBT DEN RAUCH (netz1 8.12.; 11:28 blieb der kopflose Chrome der Rauch-Tür 374536 als Waise bis 11:45): ihr Browser
    // ist abgelöst (er überlebt jeden harten Schuss auf node) — der Rauch räumt ihn beim Namen, über die Besitzer-Datei ihres Profils
    // (welt-boot `waiseFegen`: der Besitzer tot, Chrome mit seiner Startzeit), und löscht das Profil
    await Promise.race([ging, schlaf(RAUCH.stopMs)]);
    L.waisen = rauchWaisenFegen(kind.pid);
    L.ms = Date.now() - t0;
    L.log = log;
    return { ...rauchUrteil(L), port, ms: L.ms };
}

function selbsttest() {
    const f = [];
    const soll = (ist, s, was) => ist !== s && f.push(`${was}: ${ist}, Soll ${s}`);
    soll(rauchNoetig(["scripts/werkbank.cjs"]), true, "die Werkbank braucht den Rauch");
    soll(rauchNoetig(["scripts/lib/brief.cjs", "docs/a.md"]), true, "ein Buch der Bibliothek braucht ihn");
    soll(rauchNoetig(["scripts/diag-atlas.cjs", "stamm/a.js", "scripts/lib/x/y.cjs"]), false, "andere Skripte, Stamm und Unterordner nicht");
    const u = (L) => rauchUrteil({ antworten: [], ueberFrist: false, ms: 4200, log: "", ...L }).urteil;
    // der Kopf 12b881f70b: die Antwort ohne Akt tötet die Tür — ROT
    soll(u({ tot: 1, antworten: [{ weg: "/status" }, { weg: "/akt", fehler: "ECONNRESET" }] }), "ROT", "die Tür stirbt an der Antwort ohne Akt");
    soll(u({ tot: null, antworten: [{ weg: "/status" }, { weg: "/akt" }, { weg: "/status" }] }), "GRÜN", "drei Antworten, die Tür lebt");
    soll(u({ tot: null, antworten: [{ weg: "/status" }, { weg: "/akt", fehler: "unbekannter Weg" }] }), "ROT", "eine Fehl-Antwort hält");
    soll(u({ tot: null, ueberFrist: true, antworten: [{ weg: "/status", fehler: "keine Antwort binnen 1500 ms" }] }), "OFFEN", "über der Frist hält nie");
    if (f.length) {
        console.error("❌ SELBSTTEST ROT — " + f.join(" · "));
        process.exit(1);
    }
    console.log("✅ SELBSTTEST GRÜN — der Rauch läuft nur für Werkbank und Bibliothek; eine Tür, die an einer Antwort ohne Akt stirbt oder sie verweigert, ist ROT, drei Antworten und ein lebender Prozess GRÜN, über der Frist OFFEN");
}

if (require.main === module) {
    if (process.argv.includes("--selbsttest")) selbsttest();
    else
        tuerRauch().then((r) => {
            console.log(r.zeile);
            process.exit(r.urteil === "ROT" ? 1 : 0);
        });
}
module.exports = { RAUCH, RAUCH_BUECHER, rauchNoetig, rauchUrteil, tuerRauch, freierPort };
