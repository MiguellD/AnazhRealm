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

// ein Port P, an dem P und P − 1 (der Seiten-Server der Tür) frei sind — frei heißt frei an der Wildcard (`::`, ohne Host) UND an
// 127.0.0.1: am 11.12. lauschte ein fremder Hilfs-Server auf :::4581, die Probe nur an 127.0.0.1 hielt den Port für frei (Windows
// bindet beide nebeneinander), der Rauch traf ihn (200, leerer Rumpf) und hielt jede Landung des Geräts
const frei1 = (p, host) => new Promise((ja) => { const s = net.createServer(); s.once("error", () => ja(false)); s.listen(host ? { port: p, host, exclusive: true } : { port: p, exclusive: true }, () => s.close(() => ja(true))); }); // prettier-ignore
const frei = async (p) => (await frei1(p)) && (await frei1(p, "127.0.0.1"));
// (rein) antwortet an /status etwas, das nicht die eigene Tür ist (leerer oder fremder Rumpf, JSON ohne `boot` und ohne `fehler`) →
// die Zeile beim Namen, sonst null
const fremderLauscher = (s, port) => (s && !s.json && /^keine JSON-Antwort/.test(s.fehler || "")) || (s && s.json && typeof s.json === "object" && !("boot" in s.json) && !s.json.fehler) ? `fremder Lauscher an :${port} (Antwort ${s.code ?? "?"} ohne die Tür: ${String(s.fehler || JSON.stringify(s.json)).slice(0, 80)})` : null; // prettier-ignore
async function freierPort([von, bis] = RAUCH.ports) {
    for (let p = von; p <= bis; p += 2) if ((await frei(p)) && (await frei(p - 1))) return p;
    return null;
}
// ein Ruf an die Tür ohne Akt → { code, json } | { fehler }
const ruf = (port, weg, ms) =>
    new Promise((ja) => {
        const q = http.request({ host: "127.0.0.1", port, path: weg, method: "POST", agent: false, timeout: ms, headers: { "Content-Type": "application/json", "x-autor": "rauch" } }, (a) => { // prettier-ignore
            let t = "";
            a.setEncoding("utf8").on("data", (d) => (t += d));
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

// DIE NAMEN DER TEILE (A65, 12.12. 07:16: `tuerCode` rief `linieLesung` und `linieUebergang`, die nur werkbank-zug-glied-selbsttest.cjs
// erklärte und werkbank-starte.cjs nie band — die Tür der Radeon starb an jeder Anfrage, fünf Tode bis 07:28, und dieser Rauch stand
// über seiner Frist OFFEN): ein Name, den ein Teil der Werkbank ruft, ohne ihn zu binden, und den ein anderer Teil an seinem Kopf
// erklärt, hält ROT, bevor eine Tür startet (rein über die Texte: ESLint no-undef) → [„<teil>:<zeile> <name> (erklärt in <teil>)“]
function rauchNamenAus(teile) {
    const erklaert = new Map();
    for (const [d, t] of teile) for (const m of t.matchAll(/^(?:async\s+)?(?:function\*?\s+|const\s+|let\s+|var\s+|class\s+)([A-Za-z_$][\w$]*)/gm)) if (!erklaert.has(m[1])) erklaert.set(m[1], d); // prettier-ignore
    const linter = new (require("eslint").Linter)();
    const conf = [{ languageOptions: { ecmaVersion: "latest", sourceType: "commonjs" }, rules: { "no-undef": "error" } }];
    const aus = [];
    for (const [d, t] of teile) {
        for (const m of linter.verify(t, conf, d)) {
            const n = /'([^']+)' is not defined/.exec(m.message || "");
            if (n && erklaert.has(n[1]) && erklaert.get(n[1]) !== d) aus.push(`${d}:${m.line} ${n[1]} (erklärt in ${erklaert.get(n[1])})`);
        }
    }
    // die zweite Stelle (A65, 07:38): `binden` am Fuß weist dieselben Namen nach dem Laden aller Teile neu zu — ein Name nur am Kopf
    // bliebe undefined, ein Name nur am Fuß ein stilles Globale; beide Listen tragen dieselben Namen, sonst ROT
    const liste = (s) => new Set((s || "").split(",").map((x) => x.trim()).filter(Boolean)); // prettier-ignore
    for (const [d, t] of teile) {
        const kopf = /^let \{([^}]*)\} = WERKBANK_NAMEN;/m.exec(t), fuss = /binden: \(\) => \{ \(\{([^}]*)\} = WERKBANK_NAMEN\)/.exec(t); // prettier-ignore
        if (!kopf || !fuss) continue;
        const k = liste(kopf[1]), f = liste(fuss[1]); // prettier-ignore
        for (const n of k) if (!f.has(n)) aus.push(`${d}:binden ${n} (nur am Kopf gebunden — nach dem Laden undefined)`);
        for (const n of f) if (!k.has(n)) aus.push(`${d}:binden ${n} (nur am Fuß gebunden — kein Name am Kopf)`);
    }
    return aus;
}
const rauchNamen = (cwd) => {
    const fs = require("fs"), lib = path.join(cwd, "scripts", "lib"); // prettier-ignore
    const teile = fs.readdirSync(lib).filter((d) => d.endsWith(".cjs")).map((d) => [d, fs.readFileSync(path.join(lib, d), "utf8")]);
    return rauchNamenAus(teile.filter(([, t]) => t.includes('require("./werkbank-namen.cjs")')));
};

// DER LAUF: die Tür starten, fragen, beenden → das Urteil (immer, nie ein Wurf)
async function tuerRauch({ cwd = path.resolve(__dirname, "../.."), fristMs = RAUCH.fristMs } = {}) {
    const n0 = Date.now();
    const namen = rauchNamen(cwd);
    if (namen.length) return { urteil: "ROT", zeile: `RAUCH DER TÜR ROT · ${((Date.now() - n0) / 1000).toFixed(1).replace(".", ",")} s: ${namen.length} Name(n) ruft ein Teil der Werkbank, ohne ihn zu binden — die Tür stürbe am ersten Ruf: ${namen.slice(0, 6).join(" · ")}`, port: null, ms: Date.now() - n0 }; // prettier-ignore
    const t0 = Date.now();
    const port = await freierPort();
    if (!port) return { urteil: "OFFEN", zeile: `RAUCH DER TÜR OFFEN: kein freier Port in ${RAUCH.ports.join("–")} — der Schub geht laut` };
    const BAUM = require("./baum-ende.cjs");
    const kind = BAUM.stempel(cp.spawn(process.execPath, ["scripts/werkbank.cjs", "start", "--ohne-welt", "--port", String(port)], { cwd, windowsHide: true, env: { ...process.env, WERKBANK_AUTOR: "rauch" } }), t0); // prettier-ignore
    let log = "";
    let tot = null;
    kind.stdout.setEncoding("utf8").on("data", (d) => (log += d));
    kind.stderr.setEncoding("utf8").on("data", (d) => (log += d));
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
    const fremd = tot == null ? fremderLauscher(s, port) : null;
    if (fremd) s = { fehler: fremd };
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
    // (A65) der Name, den ein Teil ruft und nur ein anderer erklärt: ungebunden ROT, gebunden still, ein Name des Browsers nie
    const B = 'const WERKBANK_NAMEN = require("./werkbank-namen.cjs");\n';
    const zug = ["werkbank-zug.cjs", B + "function linieLesung() { return 1; }\nObject.assign(WERKBANK_NAMEN, { linieLesung });\n"];
    const ohne = ["werkbank-starte.cjs", B + "let { PORT } = WERKBANK_NAMEN;\nconst tuerCode = () => linieLesung() + PORT + window.x;\n"];
    const mit = ["werkbank-starte.cjs", B + "let { PORT, linieLesung } = WERKBANK_NAMEN;\nconst tuerCode = () => linieLesung() + PORT + window.x;\n"];
    soll(rauchNamenAus([zug, ohne]).join(), "werkbank-starte.cjs:3 linieLesung (erklärt in werkbank-zug.cjs)", "der ungebundene Name hält");
    soll(rauchNamenAus([zug, mit]).length, 0, "der gebundene Name hält nie");
    const F = (n) => `module.exports = { binden: () => { ({ ${n} } = WERKBANK_NAMEN); } };\n`;
    soll(rauchNamenAus([zug, [mit[0], mit[1] + F("PORT")]]).join(), "werkbank-starte.cjs:binden linieLesung (nur am Kopf gebunden — nach dem Laden undefined)", "der Name nur am Kopf hält"); // prettier-ignore
    soll(rauchNamenAus([zug, [mit[0], mit[1] + F("PORT, linieLesung")]]).length, 0, "Kopf und Fuß gleich halten nie");
    // (11.12.) der fremde Lauscher: leerer Rumpf und JSON ohne `boot` heißen beim Namen, die eigene Tür und ihr Fehler nie
    soll(!!fremderLauscher({ code: 200, fehler: "keine JSON-Antwort: " }, 4581), true, "leerer Rumpf an /status ist ein fremder Lauscher");
    soll(!!fremderLauscher({ code: 200, json: { ok: 1 } }, 4581), true, "JSON ohne boot ist ein fremder Lauscher");
    soll(fremderLauscher({ code: 200, json: { boot: {}, wege: {} } }, 4581), null, "die eigene Tür ist kein fremder Lauscher");
    soll(fremderLauscher({ code: 500, json: { fehler: "x" } }, 4581), null, "der Fehler der eigenen Tür bleibt ihr Fehler");
    // der Port, an dem schon jemand an der Wildcard lauscht, ist nie frei (die Probe nur an 127.0.0.1 hielt ihn für frei)
    const w = net.createServer();
    w.listen({ port: 0 }, async () => {
        const p = w.address().port;
        soll(await frei(p), false, `ein Port mit Lauscher an der Wildcard (:${p}) ist frei`);
        w.close();
        soll(await frei(p), true, `derselbe Port ohne Lauscher (:${p}) ist nicht frei`);
        if (f.length) {
            console.error("❌ SELBSTTEST ROT — " + f.join(" · "));
            process.exit(1);
        }
        console.log("✅ SELBSTTEST GRÜN — der Rauch läuft nur für Werkbank und Bibliothek; eine Tür, die an einer Antwort ohne Akt stirbt oder sie verweigert, ist ROT, drei Antworten und ein lebender Prozess GRÜN, über der Frist OFFEN; ein Port mit Lauscher an der Wildcard ist nie frei, ein fremder Lauscher an /status heißt beim Namen");
    });
}

if (require.main === module) {
    if (process.argv.includes("--selbsttest")) selbsttest();
    else
        tuerRauch().then((r) => {
            console.log(r.zeile);
            process.exit(r.urteil === "ROT" ? 1 : 0);
        });
}
module.exports = { RAUCH, RAUCH_BUECHER, rauchNoetig, rauchUrteil, tuerRauch, freierPort, fremderLauscher };
