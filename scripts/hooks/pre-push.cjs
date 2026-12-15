// DER SCHUB FÄHRT DEN TAKT, NIE DIE VORAB-STATIK (Koordinator 5.12., Wort des Schöpfers am OMEN 13:29: „Nase geändert, danach etwa
// 3 Minuten Selbsttests — was ist das? Ich dachte Hotswaps“). Bis hier fuhr der Haken je Schub auf welt den Reflex (13 Glieder der
// Vorab-Statik am Buch, Frist 240 s) und danach den Live-Tausch (Frist 90 s): Radeon 51,7 s und 67,4 s, OMEN 96,7 s, GTX 176,6 s und
// 244,4 s — und er HIELT an „über der Frist nicht geurteilt“, obwohl sein Kopf-Kommentar sagte, er lasse dann laut durch.
// Jetzt fährt er nur die Glieder des Takts (CLAUDE.md „Der Betrieb“) über die Bücher des Schubs, zugleich, binnen TAKT.fristMs:
// Prettier (--check), den Rauch der Tür (Werkbank und Bibliothek, scripts/lib/tuer-rauch.cjs), Lint (eslint über die Bücher der Lint-Liste — was `stamm:lint` lintet) und `diag-atlas --check`
// (nur, wenn ein Buch der Seite dabei ist). ROT eines geurteilten Glieds hält; ein Glied, das die Frist reißt, hält NIE — es steht
// laut beim Namen. Die Glieder der Vorab-Statik (diag-wetter-wache, diag-sprache, diag-reconnect, diag-pipeline-constitution,
// diag-studio-vertrag, diag-settlement, diag-profiband, diag-studio-huelle, diag-kreatur-leben, diag-koerper-kern …) urteilt der Zug
// vor dem main und die Batterie am main; ihr Rot trägt die Nachwache als Wunde zum Täter (fluss 31: `lande` urteilt sie nicht mehr
// je Kopf — die Batterie fiel vom Kopf). Der Live-Tausch im Schub (`werkbank.cjs schub`) fiel: die Folge tauscht den Kopf binnen eines Takts.
// Die Linie ist das Netz, nicht die Schranke. Band: Nielsen 1993 (Usability Engineering, 10 s — die Grenze, an der der Autor bei
// seiner Aufgabe bleibt); Google TAP (Memon et al. 2017, ICSE-SEIP: „Taming Google-scale continuous testing“) — vor dem Einreichen
// nur das Schnelle, die Breite nach dem Einreichen, ein Bruch geht vorwärts zurück.
// git ruft den Haken vor jedem Schub (core.hooksPath = scripts/hooks, `werkbank.cjs start|folge|reflex` setzen ihn) und reicht je Ref
// eine Zeile `<lokale ref> <lokaler sha> <ferne ref> <ferner sha>`; nur ein Schub auf refs/heads/welt fährt den Takt. Endet git
// vorzeitig (ein Macher ruft den Schub mit kurzem Timeout), endet der Haken mit seinen Gliedern — nie ein verwaister Haken.
"use strict";
require("../lib/kein-fenster.cjs"); // KEIN FENSTER: kein Kind dieses Werkzeugs öffnet eine Konsole (Schöpfer 4.12.: „du basht 100 fenster“)
const cp = require("child_process");
const fs = require("fs");

const HAKEN = Object.freeze({ ref: "refs/heads/welt", gegen: "origin/welt", leer: /^0+$/ });
const TAKT = Object.freeze({ fristMs: 10000, wandMs: 5000 });
// EINE UHR FÜR DEN GANZEN HAKEN (platz7 9.12.; stoff2 b416a66c: der erste Schub endete „über 15 s“ ohne ein einziges Urteil — die Glieder
// hatten ihre eigene Frist von 10 s ab dem Start des Takts, die Wand 15 s ab dem Start des Hakens; was davor lief (git diff, Linie,
// Plan) am belasteten Gerät länger als 5 s, ließ die Wand mitten im Takt fallen, und sie sagte nur „der Schub geht“). Jetzt endet der Takt
// an der Frist ab dem Start des HAKENS, und die Wand druckt, was steht: jedes geurteilte Glied mit seinem Urteil (ROT hält auch dort),
// jedes offene beim Namen, und die Stelle, an der der Haken hing
const T0 = Date.now();
const lauf = { phase: "Start", stand: null };
// DIE WELT DES GERÄTS: der Port steht dort, wo die Folge ihn beim Start schreibt (`git config werkbank.welt`) → Zahl | null — er nennt
// dem Autor den Befehl seines Urteils (`urteil <kopf> --port <n>`)
function weltPort(git) {
    const n = Number(String(git(["config", "--get", "werkbank.welt"]).stdout || "").trim());
    return Number.isInteger(n) && n > 0 ? n : null;
}

// DIE LINIE BLEIBT GERADE (Koordinator 4.12. K1 (a): 156 von 651 Commits der Linie hießen „Merge remote-tracking branch“; ein Macher
// schob gegen einen alten Stand, am Meister kollidierte es): je Schub auf welt (rein bis auf `git`) → null, oder { R, L, grund }
// — „weiter“: der ferne Stand liegt nicht im Kopf (die Linie ging weiter), „merge“: der Schub trägt n Merge-Commits
function linienUrteil(text, git) {
    for (const z of String(text || "").split(/\r?\n/)) {
        const [, L, fern, R] = z.trim().split(/\s+/);
        if (fern !== HAKEN.ref || !L || HAKEN.leer.test(L) || !R || HAKEN.leer.test(R)) continue;
        if (git(["merge-base", "--is-ancestor", R, L]).status !== 0) return { R, L, grund: "weiter" };
        const n = git(["rev-list", "--merges", `${R}..${L}`]).stdout.split("\n").filter(Boolean).length;
        if (n) return { R, L, grund: "merge", n };
    }
    return null;
}
// … und stellt um, wo git es ohne Text-Konflikt kann: der Kopf des Baums IST der Schub und der Baum ist sauber → `git rebase <R>`
// (die eigenen Commits auf den Kopf der Linie, Merges fallen weg); ein Konflikt bricht ab und nennt die Dateien. Der Schub selbst fällt
// immer (git schiebt die alte Fassung) — derselbe Befehl schiebt den umgestellten Kopf
function umstellen(u, git) {
    const kopf = git(["rev-parse", "HEAD"]).stdout.trim();
    if (kopf !== u.L || git(["status", "--porcelain", "--untracked-files=no"]).stdout.trim()) return `HAKEN: ${u.grund === "merge" ? `dein Schub trägt ${u.n} Merge-Commit(s)` : "die Linie ging weiter"} — \`node scripts/werkbank.cjs hebe\` (auch mit ungebuchter Arbeit, ohne stash) und schiebe neu (kein Merge auf der Linie)`; // prettier-ignore
    if (git(["cat-file", "-e", u.R + "^{commit}"]).status !== 0) git(["fetch", "-q", "origin", "welt"]);
    const r = git(["rebase", "-q", u.R]);
    if (r.status === 0) return `HAKEN: umgestellt auf die Linie (${u.R.slice(0, 8)}) — dein Kopf ist jetzt ${git(["rev-parse", "--short=8", "HEAD"]).stdout.trim()} ohne Merge; schiebe neu (derselbe Befehl)`; // prettier-ignore
    const konflikt = git(["diff", "--name-only", "--diff-filter=U"]).stdout.split("\n").filter(Boolean);
    git(["rebase", "--abort"]);
    return `HAKEN: die Linie (${u.R.slice(0, 8)}) und dein Kopf ändern dieselben Zeilen in ${konflikt.join(", ") || "(git nennt keine Datei)"} — mische von Hand (git pull --rebase origin welt), dann schiebe neu`; // prettier-ignore
}

// DEIN URTEIL (rein; Koordinator 4.12. Kopf 9: der Nerv endet am Schneider, nicht beim Koordinator): je Kopf auf welt die EINE Zeile
// mit dem Befehl, der zurückgibt, was die Welt des Geräts (`weltPort`) beim Tausch dieses Kopfs spürte (`werkbank.cjs urteil`)
function urteilZeilen(text, port) {
    const aus = [];
    for (const z of String(text || "").split(/\r?\n/)) {
        const [, lokal, fern] = z.trim().split(/\s+/);
        if (fern === HAKEN.ref && lokal && !HAKEN.leer.test(lokal)) aus.push(`dein Urteil: node scripts/werkbank.cjs urteil ${lokal.slice(0, 12)} --port ${port}`);
    }
    return aus;
}

// DIE BÜCHER DES SCHUBS (rein bis auf `git`): je Zeile auf welt die Dateien zwischen der Gabel mit dem fernen Stand und dem lokalen
// (ACMR: ein gelöschtes Buch hat nichts zu prüfen); ohne fernen Stand im Klon gilt HAKEN.gegen
function schubBuecher(text, git) {
    const aus = new Set();
    for (const z of String(text || "").split(/\r?\n/)) {
        const [, lokal, fern, fernSha] = z.trim().split(/\s+/);
        if (fern !== HAKEN.ref || !lokal || HAKEN.leer.test(lokal)) continue;
        const basis = fernSha && !HAKEN.leer.test(fernSha) && git(["cat-file", "-e", fernSha + "^{commit}"]).status === 0 ? fernSha : HAKEN.gegen;
        const d = git(["diff", "--name-only", "--diff-filter=ACMR", `${basis}...${lokal}`]);
        if (d.status !== 0) throw new Error(`git diff ${basis}...${lokal.slice(0, 10)}: ${String(d.stderr).trim().slice(0, 160)}`);
        for (const x of d.stdout.split("\n")) if (x.trim()) aus.add(x.trim());
    }
    return [...aus];
}

// DER PLAN DES TAKTS (rein): die Bücher des Schubs (nur die, die es im Baum gibt) → [{ name, args }] je Glied, je mit EINEM node-Ruf
// (kein npx: sein Start allein trug Sekunden). `lintPfade`: die Pfade des Lint-Glieds der Kette (package.json `lint`)
// DER RAUCH DER TÜR STATT `node --check` (werk22; 12b881f70b tötete beim Zug der Folge die Türen 4496 und 4851 — syntaktisch sauber,
// `node --check` grün): berührt der Schub die Werkbank oder ihre Bibliothek, startet das Glied `tür-rauch` den Code des Baums als Tür
// ohne Welt und fragt sie ohne Akt (scripts/lib/tuer-rauch.cjs). `node --check` fiel: in 14 Tagen an diesem Gerät kein ROT (gezählt in den
// Läufen der Macher: source-probes 6, atlas 1, lint 1, prettier 1, node --check 0) — Prettier parst jedes Buch des Schubs ohnehin, ein
// Syntax-Fehler hält dort, und die Tür lädt den Code, den sie fährt
function taktPlan(buecher, lintPfade = []) {
    const js = buecher.filter((d) => /\.(c?js|mjs)$/.test(d));
    const lint = js.filter((d) => lintPfade.some((p) => d === p || d.startsWith(p + "/")));
    const seite = buecher.some((d) => /^stamm\/|^index\.html$|^[^/]+\.js$/.test(d));
    // … und ein Buch des Stamms: die Probe der Bücher (stoff2 9.12.) urteilt es mit der Regel der Naht gegen den Text der Linie
    const kerne = buecher.filter((d) => /^[^/]+\.js$/.test(d) || /^stamm\/[\w-]+\.js$/.test(d));
    return [
        ...(buecher.length ? [{ name: "prettier", args: ["node_modules/prettier/bin/prettier.cjs", "--check", "--ignore-unknown", ...buecher] }] : []),
        ...(require("../lib/tuer-rauch.cjs").rauchNoetig(buecher) ? [{ name: "tür-rauch", args: ["scripts/lib/tuer-rauch.cjs"] }] : []),
        ...(lint.length ? [{ name: "lint", args: ["node_modules/eslint/bin/eslint.js", ...lint] }] : []),
        ...(seite ? [{ name: "diag-atlas --check", args: ["scripts/diag-atlas.cjs", "--check"] }] : []),
        // ein Kern oder ein Buch des Stamms bewegt: die Probe (scripts/lib/kern-heiss.cjs) — ein berührter Kern, der nur kalt reist (eine
        // `const` · `let` · `class` am Kopf, eine Datei ohne Namensraum), und ein Buch ohne Naht-Ruf, mit geändertem nicht konfigurierbarem
        // Getter oder Kern-Konstruktor, hält; giesserei1 9.12.: phyto reiste bis hier kalt
        ...(kerne.length ? [{ name: "kern-heiss", args: ["scripts/lib/kern-heiss.cjs", ...kerne] }] : []),
        // ein Buch der Seite bewegt: die Probe der Sprache (Koordinator 15.12.; 282205fc66 landete die Gestalt „wiederbewaldung“ ohne
        // Zeile der Tafel, `_tIn` warf im Loop, die OMEN lud bei jedem Kern-Tausch neu) — ein Kopf, dessen Leser einen Schlüssel liest,
        // den stamm/daten.js nicht trägt, hält mit Schlüssel, Leser und Buch (scripts/diag-sprache.cjs --schluessel: K · F · T)
        ...(seite ? [{ name: "sprache", args: ["scripts/diag-sprache.cjs", "--schluessel"] }] : []),
        // ein Skript bewegt: die Quelltext-Proben (≈ 1 s) — bis fluss 21 stand ihre Zeile von Hand im Brief jedes Machers
        ...(buecher.some((d) => /^scripts\/.+\.c?js$/.test(d)) ? [{ name: "diag-source-probes", args: ["scripts/diag-source-probes.cjs"] }] : []), // prettier-ignore
    ];
}
// DAS URTEIL DES TAKTS (rein): je Glied { name, code (null: nicht geurteilt), ms, aus } → { halten, zeilen } — ROT eines geurteilten
// Glieds hält mit seiner Ausgabe; ein ungeurteiltes hält nie, es steht beim Namen
function taktUrteil(erg, ms) {
    const rot = erg.filter((x) => x.code !== null && x.code !== 0), offen = erg.filter((x) => x.code === null);
    const s = (n) => (n / 1000).toFixed(1) + " s";
    const zeilen = [`TAKT im Schub · ${s(ms)}${lauf.vorMs ? ` (davor ${s(lauf.vorMs)}: git, Linie, Plan)` : ""}: ${erg.map((x) => `${x.name} ${x.code === null ? "OFFEN" : x.code ? "ROT" : "GRÜN"}${x.code === null ? "" : " " + s(x.ms)}`).join(" · ") || "kein Glied"}`]; // prettier-ignore
    for (const x of rot) zeilen.push(`  ROT ${x.name}:`, ...String(x.aus || "").trim().split("\n").slice(-12).map((z) => "    " + z));
    if (offen.length) zeilen.push(`HAKEN: ${offen.map((x) => x.name).join(", ")} über der Frist ${s(TAKT.fristMs)} nicht geurteilt — der Schub geht, die Folge urteilt den Kopf nach der Landung`); // prettier-ignore
    if (rot.length) zeilen.push("HAKEN: der Schub auf welt HÄLT — ROT im Takt (oben, mit der Zeile des Glieds); heile und schiebe neu");
    return { halten: rot.length > 0, zeilen };
}
// DIE WAND (rein): der Stand des Takts (null: er begann nie), die Stelle des Hakens, die Zeit → { code, zeilen } — ein geurteiltes ROT
// hält, sonst geht der Schub, aber nie ohne Urteil beim Namen
function wandUrteil(stand, phase, ms) {
    const u = stand ? taktUrteil(stand, ms) : null;
    const s = (n) => (n / 1000).toFixed(1) + " s";
    const zeilen = [...(u ? u.zeilen : []), `HAKEN: über ${s(ms)} — ${u ? "der Takt stand an der Wand, sein Urteil steht oben" : `kein Urteil: der Takt begann nie, der Haken hing an „${phase}“`} — ${u && u.halten ? "ROT hält" : "der Schub geht ohne das Urteil der offenen Glieder, die Folge urteilt den Kopf"}`]; // prettier-ignore
    return { code: u && u.halten ? 1 : 0, zeilen };
}
// DER LAUF (alle Glieder zugleich, die Frist als eigene Uhr): an der Frist und beim Ende des Hakens endet jeder Baum eines Glieds
const kinder = new Set();
// (fluss 31, OMEN 03:18) nie /T: der abgelöste Helfer endet jedes Kind mit seiner Startzeit (scripts/lib/baum-ende.cjs)
const BAUM = require("../lib/baum-ende.cjs");
function baumEnde(p) {
    if (process.platform === "win32") BAUM.baumEndeLos([p]);
    else p.kill("SIGKILL");
}
function taktLauf(plan, fristMs = Math.max(1000, TAKT.fristMs - (Date.now() - T0))) {
    const t0 = Date.now();
    const erg = plan.map((g) => ({ name: g.name, code: null, ms: 0, aus: "" }));
    lauf.stand = erg;
    const laeufe = plan.map(
        (g, i) =>
            new Promise((ok) => {
                const p = BAUM.stempel(cp.spawn(process.execPath, g.args, { windowsHide: true }), Date.now());
                kinder.add(p);
                const teile = [];
                p.stdout.on("data", (d) => teile.push(d));
                p.stderr.on("data", (d) => teile.push(d));
                p.on("error", (e) => teile.push(Buffer.from(`Start-Fehler: ${e.message}`)));
                p.on("close", (code) => {
                    kinder.delete(p);
                    Object.assign(erg[i], { code: code === null ? 1 : code, ms: Date.now() - t0, aus: Buffer.concat(teile).toString("utf8") });
                    ok();
                });
            })
    );
    let uhr;
    return Promise.race([Promise.all(laeufe), new Promise((ok) => (uhr = setTimeout(ok, fristMs)))]).then(() => {
        clearTimeout(uhr);
        for (const p of kinder) baumEnde(p);
        kinder.clear();
        return { erg: erg.map((x) => ({ ...x })), ms: Date.now() - t0 };
    });
}

function selbsttest() {
    const f = [];
    const git = (a) => {
        if (a[0] === "cat-file") return { status: a[2].startsWith("bbbb") ? 0 : 1 };
        return { status: 0, stdout: a[3] === "bbbb...aaaa" ? "stamm/a.js\nscripts/b.cjs\n" : a[3] === "origin/welt...cccc" ? "stadt-core.js\n" : "" };
    };
    const soll = (ist, s, was) => JSON.stringify(ist) !== JSON.stringify(s) && f.push(`${was}: ${JSON.stringify(ist)}, Soll ${JSON.stringify(s)}`);
    soll(schubBuecher("refs/heads/x aaaa refs/heads/welt bbbb\n", git), ["stamm/a.js", "scripts/b.cjs"], "ein Schub auf welt: die Bücher seit dem fernen Stand");
    soll(schubBuecher("refs/heads/x cccc refs/heads/welt 0000\n", git), ["stadt-core.js"], "ein neuer Zweig welt: gegen origin/welt");
    soll(schubBuecher("refs/heads/x cccc refs/heads/welt dddd\n", git), ["stadt-core.js"], "ein ferner Stand, den der Klon nicht trägt: gegen origin/welt");
    soll(schubBuecher("refs/heads/k aaaa refs/heads/koordination bbbb\nrefs/heads/p aaaa refs/heads/punkte-maschine bbbb\n", git), [], "koordination und punkte-maschine: nichts");
    soll(schubBuecher("(delete) 0000 refs/heads/welt bbbb\n", git), [], "ein Löschen von welt: nichts zu prüfen");
    // DER PLAN DES TAKTS: ein Stamm-Buch und ein Kern → alle vier Glieder; ein Skript allein → ohne Atlas; ein Blatt → nur Prettier
    const namen = (b) => taktPlan(b, ["stamm", "stadt-core.js"]).map((g) => g.name + (g.name === "lint" ? " " + g.args.slice(1).join(",") : "")); // prettier-ignore
    soll(namen(["stamm/netz-portal.js", "stadt-core.js", "worlds/tetrapoda/t.js"]), ["prettier", "lint stamm/netz-portal.js,stadt-core.js", "diag-atlas --check", "kern-heiss", "sprache"], "Stamm-Buch und Kern: Prettier, Lint, Atlas, die Probe der Kerne und der Sprache, kein Rauch der Tür"); // prettier-ignore
    soll(namen(["stamm/stoff-gang.js"]), ["prettier", "lint stamm/stoff-gang.js", "diag-atlas --check", "kern-heiss", "sprache"], "ein Buch des Stamms allein: die Probe der Bücher und der Sprache urteilt es"); // prettier-ignore
    // die Gestalt ohne Tafel-Zeile (282205fc66): ein Kern allein (foundry-core.js) fährt die Probe der Sprache, ihr ROT hält den Schub
    soll(namen(["foundry-core.js"]), ["prettier", "diag-atlas --check", "kern-heiss", "sprache"], "ein Kern allein (ein neues Rezept): die Probe der Sprache urteilt es"); // prettier-ignore
    soll(namen(["scripts/werkbank.cjs"]), ["prettier", "tür-rauch", "diag-source-probes"], "die Werkbank: Prettier, der Rauch der Tür und die Quelltext-Proben, kein Atlas");
    soll(namen(["scripts/diag-atlas.cjs"]), ["prettier", "diag-source-probes"], "ein anderes Skript: ohne Rauch der Tür");
    soll(namen(["docs/a.md"]), ["prettier"], "ein Blatt: nur Prettier");
    soll(namen([]), [], "nichts bewegt: kein Glied");
    // DAS URTEIL: ROT hält, GRÜN geht, ein ungeurteiltes Glied geht laut beim Namen (bis hier hielt es: GTX 244,4 s)
    const u = (erg) => { const x = taktUrteil(erg, 4200); return [x.halten, x.zeilen.filter((z) => /^HAKEN/.test(z)).join(" | ").slice(0, 60)]; }; // prettier-ignore
    soll(u([{ name: "prettier", code: 0, ms: 900 }, { name: "lint", code: 1, ms: 4100, aus: "stamm/a.js\n  3:1 error x" }]), [true, "HAKEN: der Schub auf welt HÄLT — ROT im Takt (oben, mit der "], "ROT eines geurteilten Glieds hält"); // prettier-ignore
    soll(u([{ name: "prettier", code: 0, ms: 900 }]), [false, ""], "alles grün geht still");
    soll(u([{ name: "sprache", code: 1, ms: 3100, aus: "F: stamm/studio-wort.js:97 „gestalt.wiederbewaldung“ fehlt in der Tafel (Rezept im Buch phyto-wald.js)" }]), [true, "HAKEN: der Schub auf welt HÄLT — ROT im Takt (oben, mit der "], "Gestalt ohne Tafel-Zeile: ROT der Sprache hält"); // prettier-ignore
    soll(u([{ name: "prettier", code: 0, ms: 900 }, { name: "diag-atlas --check", code: null }]), [false, "HAKEN: diag-atlas --check über der Frist 10.0 s nicht geurte"], "ein Glied über der Frist hält nie, es steht beim Namen"); // prettier-ignore
    // DIE WAND: ein geurteiltes ROT hält auch dort, ein Takt, der nie begann, nennt die Stelle
    const w = (st, ph) => { const x = wandUrteil(st, ph, 15200); return [x.code, x.zeilen[x.zeilen.length - 1].slice(0, 60)]; }; // prettier-ignore
    soll(w([{ name: "kern-heiss", code: 1, ms: 3000, aus: "HAKEN: x reist nur kalt" }, { name: "lint", code: null }], "Takt"), [1, "HAKEN: über 15.2 s — der Takt stand an der Wand, sein Urteil"], "die Wand: ein geurteiltes ROT hält"); // prettier-ignore
    soll(w([{ name: "prettier", code: 0, ms: 900 }, { name: "lint", code: null }], "Takt"), [0, "HAKEN: über 15.2 s — der Takt stand an der Wand, sein Urteil"], "die Wand: grün und offen gehen, beim Namen"); // prettier-ignore
    soll(w(null, "git diff der Bücher"), [0, "HAKEN: über 15.2 s — kein Urteil: der Takt begann nie, der H"], "die Wand: ohne Takt nennt sie die Stelle"); // prettier-ignore
    if (!wandUrteil(null, "git diff der Bücher", 15200).zeilen.join().includes("„git diff der Bücher“")) f.push("die Wand nennt die Stelle nicht");
    soll(urteilZeilen("refs/heads/x aaaabbbbccccdddd refs/heads/welt 0000\nrefs/heads/k eeee refs/heads/koordination ffff\n", 4851), [`dein Urteil: node scripts/werkbank.cjs urteil aaaabbbbcccc --port 4851`], "dein Urteil: nur der Kopf auf welt");
    soll(urteilZeilen("(delete) 0000 refs/heads/welt bbbb\n", 4851), [], "ein Löschen von welt: kein Urteil");
    const lg = (vorn, merges) => (a) => (a[0] === "merge-base" ? { status: vorn ? 0 : 1 } : { status: 0, stdout: merges });
    soll(linienUrteil("refs/heads/x aaaa refs/heads/welt bbbb\n", lg(true, "")), null, "ein gerader Schub auf welt geht");
    soll(linienUrteil("refs/heads/x aaaa refs/heads/welt bbbb\n", lg(false, "")), { R: "bbbb", L: "aaaa", grund: "weiter" }, "die Linie ging weiter: umstellen");
    soll(linienUrteil("refs/heads/x aaaa refs/heads/welt bbbb\n", lg(true, "m1\nm2\n")), { R: "bbbb", L: "aaaa", grund: "merge", n: 2 }, "Merge-Commits im Schub: umstellen");
    soll(linienUrteil("refs/heads/x aaaa refs/heads/welt 0000\nrefs/heads/k aaaa refs/heads/koordination bbbb\n", lg(false, "m\n")), null, "ein neuer Zweig welt und andere Zweige: nichts");
    soll(weltPort(() => ({ status: 0, stdout: "4851\n" })), 4851, "der Port der Welt kommt aus git config werkbank.welt");
    soll(weltPort(() => ({ status: 1, stdout: "" })), null, "ohne Eintrag keine Welt (nie ein fester Port)");
    if (f.length) {
        console.error("❌ SELBSTTEST ROT — " + f.join(" · "));
        process.exit(1);
    }
    console.log("✅ SELBSTTEST GRÜN — der Haken prüft nur einen Schub auf welt (die Bücher seit der Gabel, ohne gelöschte, ein unbekannter ferner Stand gegen origin/welt) mit den Gliedern des Takts (Prettier, Rauch der Tür, Lint, Atlas), ROT hält, ein Glied über der Frist hält nie und steht beim Namen, die Wand druckt jedes Urteil (ROT hält auch dort) und die Stelle, an der der Haken hing; jeder Schub auf welt nennt den Befehl seines Urteils; die Linie bleibt gerade");
}

if (require.main === module) {
    if (process.argv.includes("--selbsttest") || process.argv.includes("--selftest")) selbsttest();
    else {
        const git = (a) => cp.spawnSync("git", a, { encoding: "utf8", windowsHide: true });
        // endet git vorzeitig, endet der Haken mit seinen Gliedern; die Uhr über der Frist ist die letzte Wand gegen einen Hänger
        const ende = (code) => {
            for (const p of kinder) baumEnde(p);
            process.exit(code);
        };
        for (const s of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) process.on(s, () => ende(1));
        // ein geschlossenes Rohr (git ist fort) wirft EPIPE beim Schreiben: der Haken endet mit seinen Gliedern, statt abzustürzen
        for (const s of [process.stdout, process.stderr]) s.on("error", () => ende(1));
        setTimeout(() => {
            const w = wandUrteil(lauf.stand && lauf.stand.map((x) => ({ ...x })), lauf.phase, Date.now() - T0);
            for (const z of w.zeilen) console.error(z);
            ende(w.code);
        }, TAKT.fristMs + TAKT.wandMs).unref();
        let ein = "";
        process.stdin.setEncoding("utf8").on("data", (d) => (ein += d));
        process.stdin.on("end", async () => {
            let buecher;
            lauf.phase = "git diff der Bücher";
            try {
                buecher = schubBuecher(ein, git);
            } catch (e) {
                console.error(`HAKEN: die Bücher des Schubs fehlen (${e.message}) — der Schub geht, laut`);
                process.exit(0);
            }
            // nur ein Schub auf welt fährt Linie, Takt und Urteil; ein Platz-Zweig (die Ratsche, schritt.cjs ratscheLegen) bekommt seinen Kopf
            // auch mit Lint-Fehler, ohne Wand und ohne package.json (platz5 A32, schritt.cjs ratscheSelbsttest Fall 7)
            if (!ein.split("\n").some((z) => z.trim().split(/\s+/)[2] === HAKEN.ref)) process.exit(0);
            const port = weltPort(git);
            const urteil = () => port && urteilZeilen(ein, port).forEach((z) => console.error(z));
            lauf.phase = "die Linie (merge-base, rev-list)";
            const lu = linienUrteil(ein, git);
            if (lu) {
                console.error(umstellen(lu, git));
                process.exit(1);
            }
            const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
            const lintCmd = String((pkg.scripts && pkg.scripts.lint) || "").split("&&").map((x) => x.trim()).find((x) => x.startsWith("eslint ")) || "";
            const lintPfade = lintCmd.split(/\s+/).slice(1).filter((x) => !x.startsWith("-")).map((x) => x.replace(/\/+$/, ""));
            lauf.phase = "der Plan des Takts";
            const plan = taktPlan(buecher.filter((d) => fs.existsSync(d)), lintPfade);
            if (!plan.length) process.exit((urteil(), 0));
            lauf.phase = "der Takt";
            lauf.vorMs = Date.now() - T0;
            const r = await taktLauf(plan);
            const u = taktUrteil(r.erg, r.ms);
            for (const z of u.zeilen) console.error(z);
            if (u.halten) ende(1);
            urteil();
            ende(0);
        });
    }
}
module.exports = { schubBuecher, taktPlan, taktUrteil, taktLauf, wandUrteil, urteilZeilen, linienUrteil, weltPort, HAKEN, TAKT };
