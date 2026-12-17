"use strict";
// werkbank-lande-abnahme.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): landeAbnahme · landeZeilenZurueck · linieRote · rotTaeterSelbsttest · rotTaeter · abnahmePatch
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { FOLGE_OHNE_WELT, REITER_SEITE, GL, LANDE, STUDIO_GAST, ablage, autorName, fetchZweig, fs, gitKennung, gitRuf, landeUmzug, nervGlied, ordnerFuer, path, root, werkBlob } = WERKBANK_NAMEN; // prettier-ignore

// die zurückgenommenen fremden Zeilen Linie → Kopf (git): die Plus-Zeilen ALLER Dateien zuerst — eine umgezogene Zeile braucht kein
// blame (am Umzugs-Kopf 9aac2471 fielen so ≈ 8 000 von 8 268 Zeilen vor dem teuersten Ruf); je Datei EIN blame der übrigen an der
// Linie, alle zugleich (ein git-Ruf kostet hier ≈ 0,6 s; nacheinander trug die Gegenprobe 23 s); dann `landeUmzug` → [{ datei, kopf }]
async function landeZeilenZurueck(root, L, H, beide, fremd) {
    if (!beide.length) return [];
    const g = (...a) => require("child_process").spawnSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 30, windowsHide: true }).stdout || ""; // prettier-ignore
    // eigener Ruf statt util.promisify: kein-fenster.cjs hüllt execFile, die Hülle trägt die zweiteilige Antwort nicht
    const blame = (arg) => new Promise((ok, nein) => require("child_process").execFile("git", arg, { cwd: root, maxBuffer: 1 << 28, windowsHide: true }, (e, stdout) => (e ? nein(e) : ok(stdout)))); // prettier-ignore
    const plusVon = (diff) => diff.split("\n").filter((x) => x[0] === "+" && !x.startsWith("+++")).map((x) => x.slice(1).trim());
    const plusAlle = new Set(plusVon(g("diff", "-U0", "--no-color", "--no-ext-diff", "--no-renames", L, H)));
    const [zeilen, hunkPlus, je] = [[], new Map(), []];
    for (const block of g("diff", "-U0", "--no-color", "--no-ext-diff", "--no-renames", L, H, "--", ...beide).split(/^diff --git /m).slice(1)) { // prettier-ignore
        const datei = (/^--- a\/(.+)$/m.exec(block) || [])[1];
        if (!datei) continue;
        const reihen = []; // [von, bis, hunk] der Linien-Zeilen, die nicht umzogen
        for (const h of block.split(/^(?=@@ )/m).slice(1)) {
            const m = /^@@ -(\d+)(?:,(\d+))? /.exec(h);
            if (!m) continue;
            const key = `${datei}:${m[1]}`;
            const zl = h.split("\n");
            hunkPlus.set(key, zl.filter((x) => x[0] === "+").map((x) => x.slice(1).trim()));
            let nr = +m[1];
            for (const x of zl.filter((x) => x[0] === "-")) {
                if (!plusAlle.has(x.slice(1).trim())) {
                    const r = reihen[reihen.length - 1];
                    if (r && r[1] === nr - 1 && r[2] === key) r[1] = nr;
                    else reihen.push([nr, nr, key]);
                }
                nr++;
            }
        }
        const hunkVon = (nr) => (reihen.find(([a, b]) => nr >= a && nr <= b) || [])[2];
        if (reihen.length) je.push(blame(["blame", "--porcelain", ...reihen.flatMap(([a, b]) => ["-L", `${a},${b}`]), L, "--", datei]).then((b) => { let k = null; for (const x of b.split("\n")) { const m = /^([0-9a-f]{40}) \d+ (\d+)/.exec(x); if (m) k = { kopf: m[1], nr: +m[2] }; else if (x[0] === "\t" && k) { zeilen.push({ datei, kopf: k.kopf, text: x.slice(1), hunk: hunkVon(k.nr) }); k = null; } } })); // prettier-ignore
    }
    await Promise.all(je);
    const fremdeZeilen = zeilen.filter((z) => fremd.has(z.kopf));
    if (!fremdeZeilen.length) return [];
    // je fremder Landung ihre Hunks (Plus und Vorbild; mit drei Zeilen Umfeld, sonst zerfällt EINE Änderung an einer stehenden
    // Klammer in zwei Hunks), je Datei ihr Text am Kopf
    const fremdHunks = new Map();
    for (const k of new Set(fremdeZeilen.map((z) => z.kopf)))
        for (const block of g("show", "--format=", "-U3", "--no-color", "--no-ext-diff", "--no-renames", k).split(/^diff --git /m).slice(1)) { // prettier-ignore
            const datei = (/^\+\+\+ b\/(.+)$/m.exec(block) || [])[1];
            if (datei) fremdHunks.set(`${k}\0${datei}`, block.split(/^(?=@@ )/m).slice(1).map((h) => ({ plus: h.split("\n").filter((x) => x[0] === "+").map((x) => x.slice(1).trim()), minus: h.split("\n").filter((x) => x[0] === "-").map((x) => x.slice(1).trim()) }))); // prettier-ignore
        }
    const kopfText = new Map([...new Set(fremdeZeilen.map((z) => z.datei))].map((d) => [d, new Set(g("show", `${H}:${d}`).split("\n").map((x) => x.trim()))])); // prettier-ignore
    return landeUmzug(fremdeZeilen, plusAlle, hunkPlus, fremdHunks, kopfText).map(({ datei, kopf, text }) => ({ datei, kopf, text }));
}
// DIE RÜCKBAU-WAND AN JSON LIEST SCHLÜSSEL, NIE ZEILEN (fluss 24; Fund des OMEN 5.12.: `recipes.json` ist EINE Zeile — jede neue Prägung
// „nahm“ die Zeile der fremden Landung b26deffb, deren Werte sie trug; das OMEN landete mit `--nimmt` und prüfte je Schlüssel von Hand).
// Rein: `fassungen` [{ kopf, text }] — die Basis (kopf null), dann je Landung an der Datei bis zur Linie, alt nach neu; `kopfText` der Stand
// des Machers. Ein Blatt (Pfad → Wert) fällt zurück, wenn eine Landung es setzte, die Linie es trägt und der Kopf wieder den Wert davor
// trägt — ein Schlüssel, den der Macher ANDERS setzt, ist seine Entscheidung, kein Rückbau. → [{ datei, kopf, schluessel }]
// Band: der dreiseitige Abgleich je Schlüssel (git merge-file auf Zeilen, jsondiffpatch und RFC 6902 auf Pfaden) — die Einheit des
// Konflikts ist die Einheit der Bedeutung, hier der Pfad
const jsonBlaetter = (v, p = "", aus = new Map()) => {
    if (v && typeof v === "object" && Object.keys(v).length) for (const k of Object.keys(v)) jsonBlaetter(v[k], p ? `${p}.${k}` : k, aus);
    else aus.set(p, JSON.stringify(v));
    return aus;
};
function landeJsonZurueck(datei, fassungen, kopfText) {
    const B = fassungen.map((f) => (f.text == null ? new Map() : jsonBlaetter(JSON.parse(f.text))));
    const gesetzt = new Map(); // Pfad → { kopf, alt, neu } der letzten Landung, die ihn bewegte
    for (let i = 1; i < B.length; i++)
        for (const p of new Set([...B[i - 1].keys(), ...B[i].keys()])) if (B[i - 1].get(p) !== B[i].get(p)) gesetzt.set(p, { kopf: fassungen[i].kopf, alt: B[i - 1].get(p), neu: B[i].get(p) }); // prettier-ignore
    const L = B[B.length - 1], H = jsonBlaetter(JSON.parse(kopfText)); // prettier-ignore
    return [...gesetzt].filter(([p, w]) => L.get(p) === w.neu && H.get(p) !== w.neu && H.get(p) === w.alt).map(([p, w]) => ({ datei, kopf: w.kopf, schluessel: p })); // prettier-ignore
}
// das Urteil über die Betreffe (rein): je Kopf des Schubs eine Zahl, kein Siegel-Wort, keine Marke der vollen Batterie
function landeBetreff(betreffe, siegel) {
    const aus = [];
    for (const b of betreffe) {
        const s = siegel(b);
        if (s) aus.push(`„${b.slice(0, 60)}“ trägt das Siegel-Wort „${s}“ (BETRIEBSGESETZ 1)`);
        if (!/\d/.test(b)) aus.push(`„${b.slice(0, 60)}“ trägt keine Zahl (vorher → nachher)`);
        if (LANDE.marke.test(b)) aus.push(`„${b.slice(0, 60)}“ trägt ${b.match(LANDE.marke)[0]} — die Batterie fährt der Zug, nie der Kopf`);
    }
    return aus;
}
// DIE VORAUSSETZUNGEN DES TAKTS (rein; fluss 22, Fund der GTX: ein frischer Arbeitsbaum ohne `node_modules` fiel im Takt mit
// MODULE_NOT_FOUND und sagte nur „ROT im Takt“): ein Rot nennt seine Ursache dort, wo der Macher sie behebt — je fehlender
// Voraussetzung EINE Zeile mit dem Handgriff, der sie herstellt, VOR dem Kopf. `ist`: { dateien: Set der vorhandenen Pfade unter
// dem Baum, hooksPath, haupt: der Hauptbaum des Klons (seine `node_modules` tragen die anderen Bäume als Verknüpfung) }
const LANDE_TAKT_BRAUCHT = Object.freeze([
    ["node_modules/prettier/bin/prettier.cjs", "Prettier"],
    ["node_modules/eslint/bin/eslint.js", "Lint (eslint)"],
    ["node_modules/acorn/package.json", "diag-atlas und der Stamm-Leser (acorn)"],
]);
function landeVoraussetzungen(ist) {
    const aus = [];
    const fehlt = LANDE_TAKT_BRAUCHT.filter(([d]) => !ist.dateien.has(d)).map(([, was]) => was);
    if (fehlt.length)
        aus.push(`dem Baum fehlt node_modules für ${fehlt.join(", ")} — der Takt fiele mit MODULE_NOT_FOUND. Handgriff: ${ist.haupt ? `\`New-Item -ItemType Junction -Path node_modules -Target "${ist.haupt}\\node_modules"\` (PowerShell, im Baum; wie die anderen Bäume des Klons)` : "`npm ci`"}`); // prettier-ignore
    if (ist.hooksPath !== "scripts/hooks" || !ist.dateien.has("scripts/hooks/pre-push"))
        aus.push(`der Takt im Schub ist aus (core.hooksPath „${ist.hooksPath || "leer"}“${ist.dateien.has("scripts/hooks/pre-push") ? "" : ", scripts/hooks/pre-push fehlt"}) — der Schub ginge ungeprüft. Handgriff: \`git config core.hooksPath scripts/hooks\``); // prettier-ignore
    return aus;
}
// DIE BILANZ UND DIE ABLAGE DER LANDUNGEN DES GERÄTS (fluss 30): je Landung eine Zeile im Temp des Geräts (alle Bäume, alle Macher) —
// `landungenBild` faltet die jüngsten (Leser: `/akt` → `landungen`, die erste Zeile von `brief`)
const LANDE_ABLAGE = path.join(require("os").tmpdir(), "anazh-landungen.jsonl");
const landeAblegen = (z) => {
    try {
        fs.appendFileSync(LANDE_ABLAGE, JSON.stringify(z) + "\n");
    } catch {}
};
// rein: die Zeilen der Ablage → { n, mittelS, maxS, rennen, neu, inhalt, letzte } der Landungen jünger als `fensterMs`, oder null
function landungenFalte(text, jetzt, fensterMs = 6 * 3600e3) {
    const L = String(text || "").split("\n").map((z) => { try { return JSON.parse(z); } catch { return null; } }).filter((x) => x && Number.isFinite(x.s) && jetzt - x.um < fensterMs); // prettier-ignore
    if (!L.length) return null;
    const summe = (k) => L.reduce((a, x) => a + (x[k] || 0), 0);
    return { n: L.length, mittelS: Math.round(summe("s") / L.length), maxS: Math.round(Math.max(...L.map((x) => x.s))), rennen: summe("rennen"), neu: summe("neu"), inhalt: summe("inhalt"), letzte: L.slice(-3).map((x) => `${x.autor} ${Math.round(x.s)} s`) }; // prettier-ignore
}
const landungenBild = (jetzt = Date.now()) => {
    try {
        return landungenFalte(fs.readFileSync(LANDE_ABLAGE, "utf8"), jetzt);
    } catch {
        return null;
    }
};
// das verlorene Rennen um die Linie (rein): die Zeile von git, die sagt, ein anderer schob zuerst
// eine Runde kostet seit dem Urteil nach Inhalt Sekunden (fluss 27), darum fünf statt drei
const LANDE_RENNEN = 5;
// ein RENNEN ist nur, was die Linie abweist — nie ein Haken (pre-push), der rot hält (bis hier war `[rejected]` eine Zeichen-Klasse
// und jeder Fehler ein Rennen: der rote Takt schob dreimal). Der Haken, der die Linie weiter fand und den Kopf umstellte
// (scripts/hooks/pre-push.cjs `umstellen`), meldet ein Rennen (fluss 27, GTX 6.12.: „HAKEN: umgestellt auf die Linie … schiebe neu“
// hieß rot, der Macher rief `lande` neu, jeder Ruf ≈ 4 min). EIN WACKELN DES FERNEN ist auch eine Runde, nie ein Rot (fluss 31, eigene
// Landung 6.12. fcd0562c: „remote unpack failed: index-pack failed … [remote rejected] HEAD -> welt (failed)“ — GitHub schrieb sein
// Paket nicht, `lande` hielt nach 41,0 s rot, der zweite Ruf landete ohne Änderung in 36,6 s)
const landeRennen = (fehler) => {
    const s = String(fehler || "");
    if (/HAKEN: (?:umgestellt auf die Linie|die Linie ging weiter)/.test(s)) return true;
    return /cannot lock ref|fetch first|non-fast-forward|\[rejected\]|failed to update ref|remote unpack failed|index-pack failed|\[remote rejected\][^\n]*\(failed\)|RPC failed|early EOF|Could not resolve host|Connection (?:reset|timed out)|unable to access/i.test(s) && !/HAKEN|hook declined|pre-push/i.test(s); // prettier-ignore
};
// DIE ROTEN SÄTZE EINES GLIEDS (rein): jede Zeile mit ❌ oder ROT und seine letzten Worte (`nervWorte`). Die Gleichheit zweier Sätze
// hängt an dem, WAS rot ist (Wand, Name, Befund), nie an einer POSITION: jede Orts-Zahl fällt — `datei:zeile[,zeile…]`, „Stamm-Zeile
// <n>“, Zeile/Spalte/Offset/Byte <n> — und jede Dauer (fluss 27; Koordinator 6.12.: nexus 2 entfernte 577 Zeilen in feld-nexus.js, das
// stehende Rot „Stoff-Wand: Fang — Stamm-Zeile 171697 `_werkstattKatalog`“ wanderte und hielt als eigen). Eine Zahl im Befund (eine
// Zählung, ein Haushalt) bleibt
const LANDE_ORT = /\b(Stamm-Zeilen?|Zeilen?|Spalten?|line|col(?:umn)?|Offset|Byte)(\s*[:#]?\s*)\d+(?:\s*[,–-]\s*\d+)*/gi;
const landeRotSaetze = (aus) => {
    const roh = String(aus || "").split(/\r?\n/).filter((z) => /❌|(?<![A-Za-zÄÖÜäöüß])ROT(?![A-Za-zÄÖÜäöüß])/.test(z));
    return new Set([...roh, ...GL().nervWorte(aus)].map((z) => z.replace(/([\w.-]+):\d+(?:[:,]\d+)*/g, "$1:#").replace(LANDE_ORT, "$1$2#").replace(/\b\d+(?:[.,]\d+)?\s?(?:ms|s)\b/g, "# s").replace(/\s+/g, " ").trim()).filter(Boolean)); // prettier-ignore
};
// DER TÄTER EINES STEHENDEN ROTS (fluss 29; Wort des Schöpfers 6.12.: „fehler nach dem macher der ihn produziert hat zu lösen (das hat
// er selbst zu erkennen passiv …)“ — bis hier stand an jeder Landung „stand schon vor deinem Kopf rot: …“, acht Rote der Linie ohne
// Besitzer, und der Koordinator trug die Zeilen von Hand). Band: Chromium Findit nennt den Täter eines Waterfall-Rots in ≈ 2 min durch
// Neu-Läufe; Mokhov et al. 2018 (Build Systems à la Carte, „verifying traces“): ein Urteil ist eine Funktion der Blobs seiner Spur —
// darum braucht der Täter KEINEN Lauf. Das rote Urteil der Linie trägt seine Spur (`gelesen`); rückwärts über die Köpfe der Linie, die
// eine Datei der Spur berührten (ein „baum“-Urteil — das Glied fragt git — über jeden Kopf), fragt der Gang je Kopf das Urteil am
// Stand VOR ihm (`urteilAm(<kopf>^)`, aus dem Inhalt, kein Lauf): grün → dieser Kopf machte es rot (sicher); rot → das Rot stand schon,
// weiter zurück; ungeurteilt → dieser Kopf, vermutet. Rein: `u` das rote Urteil, `log` [{ h, an, s, dateien }] die jüngste zuerst
const ROT_TAETER = Object.freeze({ koepfe: 200, schritte: 6 });
function rotTaeter(u, log, urteilAm, schritte = ROT_TAETER.schritte) {
    // ein Orakel der Spur („!git …“, fluss 30) kann jeder Kopf bewegen — der Gang fragt dann über jeden Kopf (wie am Baum)
    const spur = u && u.art === "spur" && Array.isArray(u.gelesen) && !u.gelesen.some((e) => e[0] === "!") ? u.gelesen.filter((e) => e[0] !== "*") : null; // prettier-ignore
    // die Spur liest je Datei ihren Blob (jede Änderung trifft), je „dir/“ nur die Namen darin und je „?pfad“ nur, ob er steht — dort
    // trifft nur, was anlegt oder löscht (`[pfad, art]`, art A · D · M)
    const trifft = ([d, art]) =>
        !spur ||
        spur.some((e) => {
            const p = e.replace(/^\?/, "");
            const neu = art === "A" || art === "D";
            if (e[0] === "?") return neu && (d === p.replace(/\/$/, "") || d.startsWith(p.replace(/\/$/, "") + "/"));
            if (p.endsWith("/")) return neu && d.startsWith(p === "/" ? "" : p); // ein tieferes Anlegen kann ein neues Unterverzeichnis sein
            return d === p;
        });
    // `nachRot`: der Stand NACH dem gefragten Kopf ist rot geurteilt (die Linie selbst ist es); ein ungeurteilter Stand dazwischen macht
    // den Täter zu einem von mehreren (`zwischen`, die jüngeren ungeurteilten Köpfe an der Spur) — er reist nie als Wunde
    let n = 0;
    let nachRot = true;
    let zwischen = [];
    let letzt = null;
    for (const c of log) {
        if (!c.dateien.some(trifft)) continue;
        if (n++ >= schritte) break;
        const v = urteilAm(`${c.h}^`);
        letzt = [c, v];
        if (v && v.code !== 0) (nachRot = true), (zwischen = []);
        else if (!v) (nachRot = false), zwischen.push(c.h);
        else if (nachRot) return { kopf: c.h, an: c.an, s: c.s, sicher: true, grund: "grün am Stand davor, rot danach" };
        else return { kopf: c.h, an: c.an, s: c.s, sicher: false, zwischen, grund: `grün vor ihm, danach ${zwischen.length} Köpfe ungeurteilt — einer von ${zwischen.length + 1}` }; // prettier-ignore
    }
    if (!letzt) return { kopf: null, grund: `kein Kopf der letzten ${log.length} berührte seine Spur` };
    return { kopf: null, grund: `${letzt[1] ? "rot" : "ungeurteilt"} schon vor ${letzt[0].h.slice(0, 10)} — kein grünes Urteil an ${n} Köpfen seiner Spur zurück` }; // prettier-ignore
}
// DIE ROTEN DER LINIE MIT IHREM TÄTER (rein bis auf git und die Ablage der Urteile): jedes Glied von `nerv:glieder`, das am Inhalt der
// Linie ROT geurteilt liegt (gleich welcher Baum, welches Gerät es urteilte) → [{ cmd, satz, taeter }]. Leser: der Wächter je Linie
// (die Wunde reist zum Gerät, dessen Baum den Täter landete), `lande` (das fremde Rot beim Täter), `werkbank taeter`
// Je Stand VOR einem Kopf kein git-Ruf (an der belasteten Radeon kostet einer 0,5–3 s): EIN `ls-tree` der Linie (`inhaltStand`) und
// EIN `git log --raw` tragen alle Stände des Gangs — der Stand vor Kopf k ist die Linie, über die Köpfe bis k zurückgedreht (alter
// Blob je Pfad, neu Angelegtes fällt). Der Läufer und das Lockfile sind das Feste jedes Schlüssels (`urteilFest`), nie die Spur
// eines Glieds: ein Kopf, der nur sie bewegt, macht kein Glied rot
// (fluss 30: der Läufer fiel aus dem Festen — `glieder-lauf.cjs` und `nerv-feld.cjs` sind seither Spur wie jede Datei, die ein Glied liest)
const ROT_FEST = new Set(["package-lock.json"]);
function linieRote(linie, git = gitRuf) {
    const L = git("rev-parse", linie).stdout.trim();
    const pkg = JSON.parse(git("show", `${L}:package.json`).stdout);
    const felder = GL().reflexFelder(pkg.reflexe);
    const basis = GL().inhaltStand(L, root);
    const lesen = new Map([[L, GL().urteilFinder(basis, felder)]]);
    const rote = GL()
        .glieder("nerv:glieder", pkg.scripts)
        .map((cmd) => [cmd, lesen.get(L).lesen(cmd)])
        .filter(([, u]) => u && u.code !== 0);
    if (!rote.length) return [];
    const log = [];
    for (const z of git("log", "--no-merges", `-${ROT_TAETER.koepfe}`, "--raw", "--no-abbrev", "--no-renames", "--format=>%H%x09%P%x09%an%x09%s", L).stdout.split("\n")) {
        if (z.startsWith(">")) {
            const [h, p, an, ...s] = z.slice(1).split("\t");
            log.push({ h, p: p.split(" ")[0], an, s: s.join("\t").slice(0, 120), dateien: [], raw: [] });
        } else if (z.startsWith(":") && log.length) {
            const [meta, pfad] = z.split("\t");
            const [, , alt, , art] = meta.split(" ");
            log[log.length - 1].raw.push([pfad, art === "A" ? null : alt]);
            if (!ROT_FEST.has(pfad)) log[log.length - 1].dateien.push([pfad, art[0]]);
        }
    }
    const betreff = new Map(log.map((c) => [c.h, c.s]));
    // der Stand vor dem Kopf `ref` = „<h>^“: die Linie, über jeden Kopf bis h zurückgedreht (nur außerhalb des Ausschnitts nie)
    const urteilAm = (cmd) => (ref) => {
        if (!lesen.has(ref)) {
            const h = ref.replace(/\^$/, "");
            const i = log.findIndex((c) => c.h === h);
            if (i < 0) lesen.set(ref, null);
            else {
                const m = new Map(basis);
                for (const c of log.slice(0, i + 1))
                    for (const [pfad, alt] of c.raw) {
                        if (alt == null) m.delete(pfad);
                        else if (!basis.sparse || basis.has(pfad)) m.set(pfad, alt);
                    }
                lesen.set(ref, GL().urteilFinder(Object.assign(m, { kopf: log[i].p, betreff: betreff.get(log[i].p) || "", sparse: basis.sparse }), felder)); // prettier-ignore
            }
        }
        const fi = lesen.get(ref);
        return fi ? fi.lesen(cmd) : null;
    };
    return rote.map(([cmd, u]) => ({ cmd, satz: [...landeRotSaetze(u.aus)].pop() || `Ausgang ${u.code}`, taeter: rotTaeter(u, log, urteilAm(cmd)) })); // prettier-ignore
}
// die Wunde eines Rots der Linie (rein): am Täter-Kopf, sonst keine (ein Rot ohne Täter steht in `werkbank taeter` beim Grund)
function rotTaeterSelbsttest(mutante = null) {
    const f = [];
    const gang = mutante === "ohne-gang" ? (u, log, am) => rotTaeter(u, log, am, 1) : rotTaeter;
    const u = { art: "spur", code: 1, gelesen: ["scripts/a.cjs", "stamm/", "?spec/x.json", "*git"] };
    const log = [
        { h: "k6", an: "x", s: "ändert nur einen Namen im Verzeichnis nicht", dateien: [["stamm/alt.js", "M"]] },
        { h: "k5", an: "x", s: "fremd", dateien: [["worlds/q/index.html", "M"]] },
        { h: "k4", an: "x", s: "rot weiter", dateien: [["scripts/a.cjs", "M"]] },
        { h: "k3", an: "x", s: "Täter", dateien: [["stamm/neu.js", "A"]] },
        { h: "k2", an: "x", s: "vorher", dateien: [["spec/x.json/kind", "A"]] },
    ];
    const urteile = { "k4^": { code: 1 }, "k3^": { code: 0 }, "k2^": null };
    const a = gang(u, log, (ref) => urteile[ref]);
    if (a.kopf !== "k3" || !a.sicher) f.push(`(1) rot vor k4, grün vor k3 → Täter k3 sicher: ${JSON.stringify(a)}`);
    const b = gang(u, log, (ref) => (ref === "k4^" ? null : { code: 0 }));
    if (b.kopf !== "k3" || b.sicher || (b.zwischen || []).join() !== "k4") f.push(`(2) ungeurteilt vor k4, grün vor k3 → k3 einer von 2 (zwischen k4): ${JSON.stringify(b)}`); // prettier-ignore
    const c = gang(u, log, () => ({ code: 1 }));
    if (c.kopf !== null || !/rot schon vor k2/.test(c.grund)) f.push(`(3) überall rot → kein Täter, Grund am ältesten: ${JSON.stringify(c)}`);
    const d = gang({ art: "baum", code: 1 }, log, (ref) => (ref === "k5^" ? { code: 0 } : { code: 1 }));
    if (d.kopf !== "k5") f.push(`(4) baum-Urteil über jeden Kopf → k5: ${JSON.stringify(d)}`);
    // (1) trägt auch: k6 ändert stamm/alt.js — die Spur liest nur die Namen in stamm/, nie Täter
    const w = rotWunde({ cmd: "node scripts/diag-x.cjs --selftest", satz: "❌ X", taeter: a }, 7, "R");
    if (!w || w.kopf !== "k3" || !/diag-x/.test(w.zeile) || rotWunde({ cmd: "c", satz: "s", taeter: c }, 7, "R") !== null || rotWunde({ cmd: "c", satz: "s", taeter: b }, 7, "R") !== null) f.push(`(5) Wunde am Täter: ${JSON.stringify(w)}`); // prettier-ignore
    if (!mutante) {
        const m = rotTaeterSelbsttest("ohne-gang");
        if (!m.length) f.push("Mutante (der Gang endet nach einem Kopf an der Spur) blieb grün — der Selbsttest sieht den Gang nicht");
    }
    return f;
}
const rotWunde = (r, um, geraet) => (r.taeter.kopf && r.taeter.sicher ? { kopf: r.taeter.kopf.slice(0, 11), zeile: `${nervGlied(r.cmd)} rot an der Linie seit deinem Kopf (davor grün geurteilt): ${r.satz.replace(/[❌⛔]\s*/g, "")}`.slice(0, 200), um, geraet, port: null } : null); // prettier-ignore
// DAS ABNAHME-BUCH DES BAUMS (werk 2): je Akt an der Tür, der etwas in die Welt brachte oder sie sah, EINE Zeile — `probe` (grün, die
// Blobs der Texte, die die Welt trug, und das Bild ihres inneren Akts) und `blick` (die Blobs, die die Welt von diesem Autor trug,
// `/akt` tausch, und der Code, mit dem der Akt aus diesem Baum lief). Der EINE Leser: `lande` (`landeAbnahme`). Ein Bild zählt nur,
// solange sein `*.abnahme.json` steht; eine gelöschte Datei trägt den Blob ABNAHME_WEG
const ABNAHME_BUCH = () => ablage("abnahme-buch.jsonl");
const ABNAHME_FENSTER_MS = 24 * 3600e3;
const ABNAHME_WEG = "gelöscht";
// DIE ÄNDERUNG JE DATEI (werk 4, gelesen von `landeAbnahme`): Datei → Kennung der EIGENEN Zeilen des Unterschieds `basis` → `kopf`
// (ohne Kopf: → Arbeitsbaum, der Code, mit dem ein Akt dieses Baums läuft); eine Datei ohne Unterschied fehlt. FREMDE ZEILEN ZÄHLEN
// NIE (werk 5; Fund 75397ade6d der Radeon und fluss52 7.12.): die Kennung liest nur die Zeilen + und − ohne Kontext (`-U0`), ohne
// Kopf- und Hunk-Zeilen, ohne Zeilennummern und Leerraum — eine fremde Landung drei Zeilen neben dem eigenen Hunk gab der Patch-ID
// mit Kontext eine neue Kennung. Band: Gerrit `changekind:TRIVIAL_REBASE` (config-labels) — die Stimme bleibt über ein Umsetzen ohne
// Konflikt; git-diff(1) Kontext 3 Zeilen → hier 0. EIN git-Ruf für alle Dateien (bis hier zwei Prozesse je Datei, ≈ 1,2 s je Prozess
// am m924). `mutante` „mit-kontext“: die Kennung liest drei Zeilen Kontext mit (der Selbsttest fällt an ihr)
function abnahmePatch(basis, dateien, kopf = null, ruf = gitRuf, mutante = null) {
    if (!basis || !dateien.length) return {};
    const kontext = mutante === "mit-kontext";
    const o = abnahmeKennungen(ruf("diff", "--no-renames", "--no-color", "--no-ext-diff", kontext ? "-U3" : "-U0", basis, ...(kopf ? [kopf] : []), "--", ...dateien).stdout, kontext); // prettier-ignore
    // eine NEUE Datei der Platte (ungebucht) kennt `diff <basis>` nicht: ihr Patch ist der gegen /dev/null — dieselben Zeilen „+“ wie
    // nach ihrem Commit `diff <basis> HEAD`, die Kennung bleibt über das Buchen hinweg gleich (platz5 C51)
    if (!kopf && mutante !== "ohne-neue") for (const d of baumNeu(dateien, ruf)) Object.assign(o, abnahmeKennungen(ruf("diff", "--no-index", "--no-color", "--no-ext-diff", kontext ? "-U3" : "-U0", "--", "/dev/null", d).stdout, kontext)); // prettier-ignore
    return o;
}
// DIE ÄNDERUNG DES BAUMS (platz5 C51, 11.12.; Fund des Koordinators cd48b49d6c: worlds/gelaende/boden-moos.js und worlds/gelaende/krater.js,
// beide NEU im Gast-Baum, standen in keinem Zug — `diff --name-only` kennt nur, was git schon führt, der Halter buchte das Beet nie,
// `lande` hielt es „nie getauscht“): das Geänderte gegen `basis` UND das Neue der Platte (`ls-files -o --exclude-standard`, wie der
// Tausch `werkbank.cjs` und `studioAenderung` es längst lesen) — EINE Antwort für Halter, Blick und Buch. `pfade` engt beide ein;
// ohne `pfade` liest das Neue nur stamm/ und worlds/ (die Bücher der Welt, nie der Schutt der Ablage). `mutante` „ohne-neue“: der alte Weg
const baumNeu = (pfade, ruf = gitRuf) => String((ruf("ls-files", "-o", "--exclude-standard", "--", ...(pfade && pfade.length ? pfade : ["stamm", "worlds"])) || {}).stdout || "").split("\n").map((d) => d.trim()).filter(Boolean); // prettier-ignore
function baumAenderung(basis, pfade = [], ruf = gitRuf, mutante = null) {
    const r = basis ? ruf("diff", "--name-only", "--no-renames", basis, ...(pfade.length ? ["--", ...pfade] : [])) : null;
    const alt = String((r && r.stdout) || "").split("\n").map((d) => d.trim()).filter(Boolean);
    return [...new Set([...alt, ...(mutante === "ohne-neue" ? [] : baumNeu(pfade, ruf))])];
}
function baumAenderungSelbsttest() {
    const f = [];
    const rufe = [];
    const ruf = (...a) => (rufe.push(a.join(" ")), { status: 0, stdout: a[0] === "ls-files" ? "worlds/gelaende/boden-moos.js\n" : a.includes("--no-index") ? "diff --git a/worlds/gelaende/boden-moos.js b/worlds/gelaende/boden-moos.js\n--- /dev/null\n+++ b/worlds/gelaende/boden-moos.js\n@@ -0,0 +1 @@\n+const moos = 1;\n" : a[0] === "diff" && a.includes("--name-only") ? "gelaende-core.js\n" : "" }); // prettier-ignore
    const neu = baumAenderung("abc", ["stamm", "worlds"], ruf);
    if (!neu.includes("worlds/gelaende/boden-moos.js")) f.push(`die neue Datei fehlt in der Änderung: ${JSON.stringify(neu)}`);
    if (!rufe.some((x) => /^ls-files -o --exclude-standard -- stamm worlds$/.test(x))) f.push(`das Neue fragt nicht ls-files -o unter den Pfaden: ${JSON.stringify(rufe)}`); // prettier-ignore
    if (baumAenderung("abc", ["stamm", "worlds"], ruf, "ohne-neue").includes("worlds/gelaende/boden-moos.js")) f.push("Mutante „ohne-neue“ (nur diff) trägt die neue Datei — der Selbsttest misst nichts"); // prettier-ignore
    if (!baumAenderung(null, [], ruf).includes("worlds/gelaende/boden-moos.js")) f.push("ohne Basis fällt auch das Neue");
    const p = abnahmePatch("abc", ["worlds/gelaende/boden-moos.js"], null, ruf);
    if (!p["worlds/gelaende/boden-moos.js"]) f.push(`die neue Datei trägt keinen Patch: ${JSON.stringify(p)}`);
    if (abnahmePatch("abc", ["worlds/gelaende/boden-moos.js"], null, ruf, "ohne-neue")["worlds/gelaende/boden-moos.js"]) f.push("Mutante „ohne-neue“ trägt einen Patch für die neue Datei");
    return f;
}
// rein: der Text von `git diff` → Datei → sha1 ihrer Zeilen + und − (mit `kontext` auch der Zeilen „ “), je Hunk in Reihe
function abnahmeKennungen(text, kontext = false) {
    const o = {};
    let [alt, d, h, n, imHunk] = [null, null, null, 0, false];
    const ende = () => d && n && (o[d] = h.digest("hex"));
    for (const z of String(text || "").split("\n")) {
        if (z.startsWith("diff --git ")) {
            ende();
            [alt, d, h, n, imHunk] = [null, null, require("crypto").createHash("sha1"), 0, false];
        } else if (!imHunk && z.startsWith("--- ")) alt = z.slice(4).replace(/^a\//, "");
        else if (!imHunk && z.startsWith("+++ ")) d = z.slice(4) === "/dev/null" ? alt : z.slice(4).replace(/^b\//, "");
        else if (!imHunk && /^Binary files /.test(z)) (d = d || (/ b\/(.+) differ$/.exec(z) || [])[1] || alt), h.update(z), n++;
        else if (z.startsWith("@@")) imHunk = true;
        else if (imHunk && h && (z[0] === "+" || z[0] === "-" || (kontext && z[0] === " "))) h.update(z[0] + z.slice(1).replace(/\s+/g, "") + "\n"), n++; // prettier-ignore
    }
    ende();
    return o;
}
// DIE BASIS DER ÄNDERUNG DES BAUMS (werk 5; fluss52 7.12.: dreimal fiel der ERSTE `blick` nach einem frischen Commit, der zweite ohne
// Änderung ging durch — die Basis las nur origin/welt und den FETCH_HEAD, beide schreibt jeder Ruf daneben; am m924 trug das Bild von
// werk4 04:08 eine fremde Datei scripts/lib/tafel-akte.cjs in seiner Änderung): der jüngste Stand der Linie unter HEAD — der Ref des
// Baums `refs/worktree/linie` (jede `lande` setzt ihn auf die Linie, über die sie den Kopf stellt, und auf den gelandeten Kopf),
// origin/welt, die Linie im FETCH_HEAD und der Kopf der Welt; nur Namen, die der Klon kennt. `mutante` „ohne-linie“: ohne den Ref
const LINIE_REF = "refs/worktree/linie";
function abnahmeBasis({ ruf = gitRuf, kennung = null, welt = null, fetch = undefined, mutante = null } = {}) {
    const da = (x) => (kennung ? kennung(`${x}^{commit}`) : gitKennung(`${x}^{commit}`));
    const linie = [mutante === "ohne-linie" ? null : LINIE_REF, "origin/welt", fetch === undefined ? fetchZweig(ruf, "welt") : fetch, welt].filter((x) => x && da(x)); // prettier-ignore
    return linie.length ? ruf("merge-base", "HEAD", ...linie).stdout.trim() : "";
}
// die Änderung der getauschten Dateien (werk 5): je Datei, deren Blob im Baum der getauschte ist, die Kennung gegen die Basis — so
// trägt ein Tausch über ein Umsetzen auf eine weitergelaufene Linie wie ein Bild aus dem Baum
function abnahmePatchGetauscht(traegt, welt = null) {
    const d = Object.keys(traegt || {}).filter((x) => { try { return werkBlob(fs.readFileSync(path.join(root, x))) === traegt[x]; } catch { return false; } }); // prettier-ignore
    return d.length ? abnahmePatch(abnahmeBasis({ welt }), d) : {};
}
// der Hauptbaum eines Baums aus seinem gemeinsamen git-Verzeichnis (rein): der Ordner über ihm, null im Hauptbaum selbst oder wenn
// das Verzeichnis kein Pfad ist (ein wörtlich gedruckter Schalter eines alten git, Fund 357c8b1603)
const landeHaupt = (gemein, baum) => {
    const g = String(gemein || "").trim();
    if (!g || /^-|\n/.test(g)) return null;
    const h = path.resolve(path.dirname(g));
    return h !== path.resolve(baum) ? h : null;
};
// DIE EIGENEN ZEILEN (werk 5, rein): der Text von `git diff -U0` → die Nummern der Zeilen, die er auf der neuen Seite setzt
function eigeneZeilen(text) {
    const s = new Set();
    for (const m of String(text || "").matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) for (let i = 0; i < (m[2] === undefined ? 1 : +m[2]); i++) s.add(+m[1] + i); // prettier-ignore
    return s;
}
// DER AKT AN EINER TÜR BUCHT DAS GERÄT DER TÜR (platz7 A164, FUND 4a0001de84; Koordinator 16.12.: eine Probe an der OMEN stand ohne
// Gerät im Buch, `lande` las sie als „hier“ und fuhr sie an der Meister-Welt :4496 nach): jede Zeile mit `tuer` trägt den Rechner, an
// den der Ruf ging (`fernHost`: `--geraet`, Heim) oder diesen — die EINE Wahl, die `werkbankRuf` fährt; ohne Wahl bleibt sie ohne Gerät
const geraetDerTuer = () => { try { return require("./welt-boot.cjs").fernHost() || require("os").hostname(); } catch { return undefined; } }; // prettier-ignore
function abnahmeBuchen(z) {
    try {
        ordnerFuer(ABNAHME_BUCH());
        const g = z.tuer && !z.geraet ? geraetDerTuer() : undefined;
        fs.appendFileSync(ABNAHME_BUCH(), JSON.stringify({ um: Date.now(), autor: autorName() || "unbenannt", ...(g ? { geraet: g } : {}), ...z }) + "\n"); // prettier-ignore
    } catch (e) {
        console.error(`ABNAHME-BUCH: die Zeile fiel (${e.message}) — \`lande\` sieht diesen Akt nicht`);
    }
}
// DAS BUCH IST EINS JE BAUM, ÜBER ALLE GERÄTE (platz8, FUND 7a1561faa9; fahrzeug1 9.12.: 16 Züge des Studios garage liefen über den Raum
// im Gast-Baum der OMEN, ihr Halter buchte sie ins Buch des Gast-Baums dort, `lande` an der Radeon las nur das Buch ihres Baums — der Kopf
// landete „ohne Studio“). Der Halter eines Gast-Baums (`studioGastBaum`, seine Datei STUDIO_GAST.manifest) bucht nie bei sich: die Zeile
// steht auf dem Zug (`o.abnahme`), der Wächter gibt sie in der Antwort des Befehls zurück (`wacheBefehl` → `befehl.abnahme`), der Rufer
// bucht sie EINMAL im Buch seines Baums (`studioFern` → `raumZugBuchen`). Band: Bazel remote-apis, remote_execution.proto (rpc Execute:
// „the server will run the action and eventually return the result“, ExecuteResponse Feld 1) — das Ergebnis reist in der Antwort, 0 Rufe mehr
const studioGastIst = (baum = root) => fs.existsSync(path.join(baum, "artifacts", "werkbank", STUDIO_GAST.manifest));
// (rein) die Zeile eines Studio-Zugs `o` an der Tür `tuer` mit Code (Datei → Blob) und Kennung je Datei, oder null ohne Datei
function studioZugZeile(o, tuer, code, patch) {
    if (!code || !Object.keys(code).length) return null;
    // LANGSAM IST NICHT TOT (A27; C56: ein Zug von 108 s MIT Bild hieß „lebte NICHT“): tot ist ein Zug ohne Bild oder mit Fehler, ein
    // ROT aus Last oder Maß bleibt eine Zahl im Bericht. Kubernetes Probes 2024: liveness ≠ startup, Startfenster 30 × 10 s = 300 s
    // (platz5 A134, Halte-Liste) ein toter Zug trägt seinen Grund (`tot`): die Wand nennt ihn, statt „lebte NICHT“ ohne Täter
    const lebt = !!o.bild && !(o.fehler || []).length;
    // (platz8 A134) ohne Bild heißt der Grund „Studio gab kein Bild“, gefolgt von der EINEN Zeile des Halters — nie ein leeres Blatt der Mappe
    const erst = (o.fehler || []).find((x) => /Studio gab kein Bild/.test(x)) || (o.fehler || [])[0];
    const tot = o.bild ? erst : `Studio gab kein Bild${erst ? `: ${String(erst).replace(/^.*?Studio gab kein Bild:\s*/, "")}` : " (der Halter nannte keinen Grund)"}`; // prettier-ignore
    // DER KERN LUD, AUCH WENN DIE REFERENZ FEHLT (platz49 A235: fluss und bodenhaut tragen keine maske.png, der Zug starb am Befund
    // der Referenz, nicht am Kern — die Wand hielt ihn als „nie getauscht“): `kernGeladen` heißt Bild da UND jeder Fehler ist nur der
    // Umriss-Befund der Referenz. Band: Kubernetes Probes 2024 — readiness ≠ liveness; ein Kern-Fehler daneben hält ihn tot
    const kernGeladen = !!o.bild && (o.fehler || []).every((x) => /^ENTWURF [^:]+: der Umriss der Referenz kam aus .*, nicht aus maske\.png/.test(String(x))); // prettier-ignore
    return { art: "studio", studio: o.studio, tuer, zug: o.nr, wann: o.wann, lebt, kernGeladen, ...(lebt ? {} : { tot: String(tot).slice(0, 240) }), urteil: o.urteil || null, zugMs: o.zugMs ?? null, studioCode: code, patch: patch || {}, ...(o.rahmenMotiv ? { rahmen: o.rahmenMotiv } : {}) }; // prettier-ignore
}
// (rein) DER BELEG NENNT, WAS DAS STUDIO LUD (platz5 A134, Fund ad066c181c: der Mesh-Kopf und sukzession fielen an der Wand der Ankunft —
// phyto-core.js und phyto-wald.js liegen an der Wurzel, der Beleg las nur stamm/ · worlds/ · artifacts/entwurf/, kein Kopf mit
// Wurzel-Kern konnte landen): die Änderung des Baums `geaendert` (relative Pfade) → die Dateien des Belegs: jede unter den Büchern der
// Welt UND jede, die der Statik-Server des Studios seit dem Laden auslieferte (`geladen`, Set relativer Pfade). Band: Bazel REAPI v2
// 2019, ActionResult — ein Ergebnis gilt für genau die Eingaben, die die Aktion las, keine mehr, keine weniger. `mutante` „ohne-wurzel“:
// der Stand vor A134 (nur die Präfixe), der Selbsttest fällt an ihr
function studioBelegDateien(geaendert, geladen, mutante = null) {
    const g = geladen instanceof Set ? geladen : new Set(geladen || []);
    return (geaendert || []).filter((d) => STUDIO_PFLICHT.test(d) || (mutante !== "ohne-wurzel" && g.has(d)));
}
// ein Pfad des Baums, den ein ferner Beleg tragen darf: relativ, ohne Aufstieg
const BELEG_PFAD = /^(?![\\/]|[A-Za-z]:)(?!.*(^|\/)\.\.(\/|$))[\w@.+\-/]+$/;
// (rein) die Zeile eines fernen Zugs gegen das Buch des Rufers → was er bucht (mit dem Gerät des Zugs) oder null: keine Zeile, keine Datei
// des Baums mit Blob, oder derselbe Zug (Studio · Tür · Zeit des Zugs) steht schon. `mutante` „nur-dort“: der Rufer bucht
// nie (der Stand vor platz8 — der Selbsttest fällt an ihr). Der ferne Beleg trägt, was das Studio dort lud (`studioBelegDateien`) —
// der Rufer siebt nie nach Präfix (A134: ein Wurzel-Kern fiel hier zum zweiten Mal aus dem Beleg)
function raumZugBuchung(z, buch, geraet, mutante = null) {
    if (mutante === "nur-dort" || !z || z.art !== "studio" || !z.wann || !z.studioCode || typeof z.studioCode !== "object") return null;
    const code = Object.entries(z.studioCode).filter(([d, b]) => BELEG_PFAD.test(d) && /^[0-9a-f]{40}$/.test(String(b)));
    if (!code.length || buch.some((x) => x.art === "studio" && x.wann === z.wann && x.tuer === z.tuer && x.studio === z.studio)) return null;
    return { art: "studio", studio: String(z.studio), tuer: z.tuer, zug: z.zug, wann: String(z.wann), lebt: z.lebt === true, kernGeladen: z.kernGeladen === true, ...(z.lebt !== true && z.tot ? { tot: String(z.tot).slice(0, 240) } : {}), urteil: z.urteil || null, zugMs: Number.isFinite(z.zugMs) ? z.zugMs : null, studioCode: Object.fromEntries(code), patch: z.patch && typeof z.patch === "object" ? z.patch : {}, geraet: String(geraet || "?") }; // prettier-ignore
}
// der Rufer bucht den fernen Zug im Buch seines Baums → die Zeile der Antwort an den Macher oder ""
function raumZugBuchen(z, geraet) {
    if (!z) return "";
    const autor = autorName();
    if (!autor) return `ABNAHME-BUCH: Zug ${z.zug} des Studios ${z.studio} an ${geraet} — ohne WERKBANK_AUTOR bucht ihn kein Buch, \`lande\` sieht ihn nicht`; // prettier-ignore
    const n = raumZugBuchung(z, abnahmeBuchLesen(autor), geraet);
    if (n) abnahmeBuchen(n);
    return n ? `ABNAHME-BUCH: Zug ${n.zug} des Studios ${n.studio} an ${geraet} gebucht hier (${Object.keys(n.studioCode).length} Datei${Object.keys(n.studioCode).length === 1 ? "" : "en"}, Bild ${n.lebt ? "lebte" : "lebte NICHT"}${n.zugMs == null ? "" : `, Zug ${Math.round(n.zugMs / 1000)} s ${n.urteil || ""}`}) — \`lande\` liest ihn` : ""; // prettier-ignore
}
// (rein) DER NERV DES FERNEN ZUGS: die Antwort `b` eines Befehls mit Gast-Baum, die getragenen Dateien → die rote Zeile oder "" — ein
// Gast-Zug mit Büchern unter stamm/ oder worlds/ ohne Abnahme-Zeile in der Antwort stünde in keinem Buch (`lande` hielte ihn „nie getauscht“)
function raumZugNerv(b, getragen) {
    const d = (getragen || []).filter((x) => STUDIO_PFLICHT.test(x));
    if (!b || !b.gast || b.abnahme || !d.length || b.code !== 0) return "";
    return `ABNAHME-BUCH ROT: der Zug dort trug ${d.slice(0, 3).join(", ")}${d.length > 3 ? ` (+${d.length - 3})` : ""}, die Antwort keine Abnahme-Zeile — der Wächter dort fährt einen Code ohne \`gastZugAbnahme\` oder der Zug lief nicht zu Ende; \`lande\` sähe ihn nicht: erneut \`studio <name> sieh\``; // prettier-ignore
}
// DER BELEG HÄNGT AM BLOB, NIE AM BAUM ODER AUTOR (platz6 A117; Schlange 13.12.: A113, A116 und A110 standen gebaut, keiner landete am
// Abend, A113 > 47 min vom ersten `lande` — die Wand las nur das Buch des eigenen Baums und darin nur Zeilen des eigenen Autors; der
// Tausch des Koordinators an der Radeon belegte für den Macher nichts): mit `je` (die Dateien des Kopfs) liest sie dazu die Bücher ALLER
// Bäume neben diesem (`<eltern>/<Stamm>*`) und nimmt jede Zeile, gleich wer rief, die einen Blob oder die Änderung des Kopfs trug; die
// Karte und jede Zeile ohne Blob des Kopfs bleiben die des Autors. `fremde` (Texte) ersetzt die Platte im Selbsttest.
// Band: DORA 2021 (Forsgren et al.) — Lead Time elite < 1 h vom Commit bis zur Produktion
const ABNAHME_BLOB_FELDER = ["traegt", "code", "studioCode"];
const abnahmeTraegtKopf = (z, je) => je.some((x) => ABNAHME_BLOB_FELDER.some((f) => z[f] && z[f][x.d] === x.blob) || (!!x.patch && !!z.patch && z.patch[x.d] === x.patch)); // prettier-ignore
function abnahmeBuecherNeben(baum = root) {
    const eltern = path.dirname(path.resolve(baum));
    const stamm = path.basename(path.resolve(baum)).split("-")[0];
    const rel = path.relative(root, ABNAHME_BUCH());
    let namen = [];
    try {
        namen = fs.readdirSync(eltern).filter((n) => n.split("-")[0] === stamm && path.join(eltern, n) !== path.resolve(baum));
    } catch {
        return [];
    }
    return namen.map((n) => path.join(eltern, n, rel)).filter((f) => fs.existsSync(f));
}
function abnahmeBuchLesen(autor, jetzt = Date.now(), text = null, je = null, fremde = null) {
    let t = text;
    if (t == null)
        try {
            t = fs.readFileSync(ABNAHME_BUCH(), "utf8");
        } catch {
            t = "";
        }
    const lies = (z) => { try { return JSON.parse(z); } catch { return null; } }; // prettier-ignore
    const im = (z) => z && jetzt - z.um <= ABNAHME_FENSTER_MS;
    const kopf = (je || []).filter((x) => x.blob && x.blob !== ABNAHME_WEG);
    const nadeln = kopf.flatMap((x) => [x.blob, x.patch].filter(Boolean));
    const eigen = String(t).split("\n").map(lies).filter((z) => im(z) && (z.autor === autor || (kopf.length && abnahmeTraegtKopf(z, kopf)))); // prettier-ignore
    let neben = [];
    if (nadeln.length) {
        const texte = fremde != null ? fremde : abnahmeBuecherNeben().map((f) => { try { return fs.readFileSync(f, "utf8"); } catch { return ""; } }); // prettier-ignore
        // erst die Nadel im Text (ein Buch trägt bis 2,4 MB), dann JSON — gelesen wird nur, was einen Blob des Kopfs nennt
        neben = texte.flatMap((x) => String(x).split("\n").filter((z) => nadeln.some((n) => z.includes(n))).map(lies).filter((z) => im(z) && abnahmeTraegtKopf(z, kopf))); // prettier-ignore
    }
    return [...eigen, ...neben].sort((a, b) => a.um - b.um).map((z) => ({ ...z, bild: !!z.abnahme && (text != null || fremde != null || fs.existsSync(z.abnahme)) })); // prettier-ignore
}
// DIE WAND (rein): je Datei des Kopfs `{ d, blob, art: heiss|kalt|werk, grund }` gegen die Zeilen des Buchs → die roten Sätze, jeder mit
// dem Täter (die Datei, der Blob) und dem nächsten Griff. `mutante` „ohne-bild“: der Tausch allein genügt (der Selbsttest fällt an ihr)
// DER STUDIO-ZUG (werk19; Fund der OMEN 7.12. 12:2x: „heute lief auf keinem Gerät ein Macher mit eigenem Studio“, Wort des Schöpfers:
// „wie konnte das vorgehen brechen, wenn es doch durch den brief gegeben“): mit `studio` ({ ohne: Grund | null }, der Ruf aus `lande`)
// trägt jede Datei unter stamm/ oder worlds/ zusätzlich einen Zug des Studios DESSELBEN Autors, der diesen Blob (oder dieselbe
// Änderung) trug und dessen Bild lebte (huelle-Zug GRÜN, Bild auf der Platte) — die Ausnahme steht im Betreff („ohne Studio: <Grund>“)
// LANDE LIEST DIE STRÖMUNG (werk20; Wort des Schöpfers 7.12. 13:3x „keine züge … das system pusht selbst“): statt eines Studio-Zugs
// fragt die Wand je Blob den LETZTEN Tausch, der ihn trug — ein Zug des Studios (`studio`, Bild lebte), ein Tausch der Welt (`tausch`,
// die Naht sagte „zeichnet“) oder eine grüne Probe (`probe`) — und liest sein `lebt`: lebte das Bild danach, ja oder nein
// (platz5 A102) DER ENTWURF IST STUDIO-PFLICHT: eine Datei unter artifacts/entwurf/<g>/ liest der Studio-Zug der Wahl `entwurf <g>`
// (A78b), nie eine Tür — der Zug bucht ihren Blob in `studioCode`, die Wand verlangt ihn und nie einen `blick` (`ENTWURF_NUR_STUDIO`)
const STUDIO_PFLICHT = /^(stamm|worlds|artifacts\/entwurf)\//;
// ein Kern der Welt (cores.manifest.json: `<name>-core.js` an der Wurzel des Baums) — sein Studio-Zug belegt ihn (`landeAbnahme`)
const KERN_PFAD = /^[a-z0-9-]+-core\.js$/;
const ENTWURF_NUR_STUDIO = /^artifacts\/entwurf\//;
const TRAEGER_ARTEN = Object.freeze({ studio: "studioCode", tausch: "traegt", probe: "traegt" });
// (rein, tuer4) der Täter eines Rot-Kopfs aus Betreff und Rumpf: „Rot zuerst: <Täter>“ (FOLGE ROT · <blob> <macher>, ein FUND, ein Akt) → der
// Täter oder null — ohne Täter beim Namen ist kein Kopf ein Rot-Kopf
const landeRotZuerst = (text) => {
    const m = /\bRot zuerst:\s*([^\n·]{4,200})/i.exec(String(text || ""));
    return m && /[0-9a-f]{7,}|\bAkt\s+\d+|\bFUND\b|FOLGE ROT/i.test(m[1]) ? m[1].trim() : null;
};
// DAS ROTE BILD IST EIN BEFUND, KEIN FEHLENDES BILD (platz8 A134; Koordinator 14.12. 22:58: Sukzession ×2 und Felswand hielten an „kein
// Bild nach dem Tausch“, obwohl die Tür ein Bild legte — ROT, „Ankunft im Blick offen“, eine Kiefer in 129 m nach 10 s): die Tür wirft
// „<Urteil> · ROT-Bild <pfad>-rot.png“ (werkbank-starte.cjs), das Buch trägt es als `bild-rot` OHNE `abnahme` — es belegt nie, es nennt
// den Grund. (rein) der Fehlertext → { rotBild, rot } oder null. Band: Shingo 1986 (Poka-Yoke: der Halt nennt die Ursache am Ort)
const rotBildAus = (text) => {
    const t = String(text || "");
    const m = /\s*·?\s*ROT-Bild (\S+\.png)/.exec(t);
    return m ? { rotBild: m[1], rot: t.slice(0, m.index).trim().slice(0, 300) || "ROT" } : null;
};
function landeAbnahme(dateien, buch, jetzt, mutante = null, studio = null) {
    const k = (b) => String(b || "").slice(0, 8);
    // (platz5 A134, Halte-Liste) jede Lücke trägt die Zeile ihrer Regel (`aus.orte`, nicht aufzählbar: die Texte bleiben, wie sie waren) —
    // die Landung nennt je Halt Regel mit Datei:Zeile, was fehlt, den Griff
    const roh = [];
    const orte = [];
    const aus = { push: (s) => (orte.push(ortRufer(1)), roh.push(s)) };
    // `studio.nur`: Dateien, deren EINZIGER Leser das Studio ist (Entwurf, worlds/ ohne Leser der Welt) — nur die erste Schleife fragt sie
    const nur = (studio && studio.nur) || [];
    if (studio && !studio.ohne)
        for (const x of [...dateien, ...nur].filter((y) => STUDIO_PFLICHT.test(y.d) && y.blob !== ABNAHME_WEG && y.art !== "kalt")) {
            const feld = (z) => TRAEGER_ARTEN[z.art] && z[TRAEGER_ARTEN[z.art]] && z[TRAEGER_ARTEN[z.art]][x.d];
            const traeger = buch.filter((z) => feld(z) !== undefined && feld(z) !== null && feld(z) !== false);
            const dieser = traeger.filter((z) => feld(z) === x.blob || (!!x.patch && !!z.patch && z.patch[x.d] === x.patch)).sort((a, b) => b.um - a.um); // prettier-ignore
            const l = dieser[0];
            if (!l) aus.push(`${x.d} (${k(x.blob)}): ${traeger.length ? `${traeger.length} Tausch/Züge, keiner trug diesen Blob` : "nie getauscht"} — Speichern im Studio (\`studio <name> sieh\`)${nur.includes(x) ? "" : " oder `tausch` aus diesem Baum"}, oder „ohne Studio: <Grund>“ im Betreff`); // prettier-ignore
            // ein Eintrag ohne Urteil (gebucht vor werk20, `lebt` fehlt) staut niemanden (Koordinator 14:05: „lande ohne Zug und ohne Stau“)
            else if (l.lebt === false) aus.push(`${x.d} (${k(x.blob)}): nach dem letzten Tausch dieses Blobs (${l.art}, vor ${Math.round((jetzt - l.um) / 60000)} min) lebte das Bild NICHT${l.tot ? ` (${l.tot})` : ""} — heilen, dann neu speichern/tauschen${!l.tot && l.studio ? ` (den Fehler des Halters nennt \`werkbank studio ${l.studio} sieh\`)` : ""}`); // prettier-ignore
        }
    // (platz1 A134) die Karte nach dem letzten Tausch (`schritt A --blatt`) hält nicht mehr: das Paar des Laufs tragen die Griffe selbst
    for (const x of dateien) {
        // EINE KALTE DATEI IST BELEGT WIE JEDE (werk29, die kalte Fracht): derselbe Autor lud die Welt seiner Tür mit DIESEM Blob kalt
        // (`tausch <d> --aus .`, die Zeile trägt `kalt`) und ein Bild steht danach — bis hier fiel jede kalte Datei ohne Weg an dieser Wand
        // DER LETZTE KALTE WEG (giesserei1 9.12.): eine Datei, die die Probe als Übergang befindet (`uebergang`: ein Kern, an der Linie
        // kalt aus Bindungen und am Kopf heiß — `kernUebergang`; eine Datei, die nur mit der Seite lädt — `plan.laden`), ist ohne Tausch
        // angenommen — keine Welt, die mit dem Text der Linie lud, nimmt sie heiß; die Tür lädt EINMAL kalt aus der Linie
        if (x.uebergang) continue;
        if (x.art === "kalt") {
            const kt = buch.filter((z) => z.art === "tausch" && z.kalt && z.traegt && z.traegt[x.d] === x.blob);
            const ab = kt.length ? Math.min(...kt.map((z) => z.um)) : null;
            if (!kt.length) aus.push(`${x.d} tauscht nicht heiß (${x.grund}) — der kalte Weg: \`tausch ${x.d} --aus .\` (die Welt lädt EINMAL mit deinem Blob ${k(x.blob)}), dann \`bild\``); // prettier-ignore
            else if (mutante !== "ohne-bild" && !buch.some((z) => z.bild && z.um >= ab && z.traegt && z.traegt[x.d] === x.blob)) aus.push(`kein Bild nach dem kalten Tausch von ${x.d} (${k(x.blob)}) — \`bild\` aus diesem Baum`); // prettier-ignore
            continue;
        }
        // EIN NEUES GESETZ HAT KEIN VORHER (platz5 A134): fand die Probe den Kern am Ort neu ankommend (`art: "ankunft"`, dieser Blob),
        // belegt ihn das Studio-Bild desselben Blobs, das lebte — nie eine Probe gegen nichts
        // EIN NEUES WERK HAT KEIN VORHER (platz5 A134; Koordinator 14.12., Fund e0cf2c5858 von platz4: phyto-wald.js, 795 Zeilen, an der
        // Linie nicht vorhanden, liest nur die Studio-Seite — die Wand verlangte einen Tausch gegen die Linie, der Tausch verweigerte die
        // Studio-Seite als FREMD, sukzession konnte nie landen): trägt die Linie die Datei nicht (`linie: null`), ist das lebende
        // Studio-Bild DIESES Blobs ihr Beleg wie bei der Ankunft; ohne es gilt der Weg der Tür, nur ohne Vorher (kein „gegen die Linie“).
        // Band: git-ls-tree(1) — ein Pfad, der im Baum der Linie fehlt, hat keinen Blob. Mutante „neu braucht Vorher“: der Stand bis hier
        const neu = x.linie === null && mutante !== "neu braucht Vorher";
        if (neu && buch.some((z) => z.art === "studio" && z.studioCode && z.studioCode[x.d] === x.blob && z.lebt !== false)) continue;
        if (mutante !== "ohne-ankunft" && buch.some((z) => z.art === "ankunft" && z.ankunft && z.ankunft[x.d] === x.blob)) {
            const st = buch.filter((z) => z.art === "studio" && z.studioCode && z.studioCode[x.d] === x.blob);
            if (!st.length) aus.push(`${x.d} (${k(x.blob)}) kommt am Ort neu an (Befund der Probe) — der Beleg ist das Studio-Bild dieses Blobs: \`studio <name> sieh\``); // prettier-ignore
            else if (st[st.length - 1].lebt === false) aus.push(`${x.d} (${k(x.blob)}) kommt am Ort neu an — nach dem letzten Studio-Zug dieses Blobs lebte das Bild NICHT — heilen, dann neu speichern`); // prettier-ignore
            continue;
        }
        // DER KERN IM ECHTEN BROWSER IST AUCH DER ZUG DES STUDIOS (platz49 A245-Wand; kette.md:94/108: nur EIN Macher tauscht am OMEN,
        // die anderen belegen in node und im Spiegel ihres Baums — drei gebaute Schnitte hielten hier an „nie getauscht“): ein Kern
        // (`*-core.js`, heiß) ist geladen, wenn ein Studio-Zug GENAU diesen Blob (oder dieselbe Änderung, Patch-ID) trug und sein Bild
        // lebte. Band: git-patch-id(1) — gleiche Patch-ID, gleiche Änderung. Ohne diesen Zug und ohne Tausch gegen die Linie bleibt er rot.
        // Mutante „nur-welt“: der Stand bis hier (der Studio-Zug belegt keinen Kern); „nur-lebend“: ein Zug, der nur an der fehlenden
        // maske.png der Referenz starb (`kernGeladen`), belegt den Kern nicht — der Stand vor A235
        if (x.art === "heiss" && KERN_PFAD.test(x.d) && mutante !== "nur-welt" && buch.some((z) => z.art === "studio" && (z.lebt === true || (mutante !== "nur-lebend" && z.kernGeladen === true)) && z.studioCode && (z.studioCode[x.d] === x.blob || (!!x.patch && !!z.patch && z.patch[x.d] === x.patch)))) continue; // prettier-ignore
        const feld = x.art === "heiss" ? "traegt" : "code";
        const griff =x.art === "heiss" ? `\`werkbank probe ${x.d} -- bild <px py pz lx ly lz>\` (Tausch von der Linie und Bild in einem Akt, gleich an welcher Tür und aus welchem Baum; geht er nicht heiß: \`tausch ${x.d} --aus .\` lädt die Welt EINMAL mit deinem Blob, dann \`bild\`)` :"`werkbank blick` aus diesem Baum (der Leser eines Kopfs ohne Seitenbezug ist ein Akt der Tür mit seinem Code)"; // prettier-ignore
        const mit = buch.filter((z) => z[feld] && z[feld][x.d] !== undefined);
        // DAS BILD GILT FÜR DIE ÄNDERUNG, NIE FÜR DIE UMGESETZTE DATEI (werk 4; Koordinator 7.12.: vier Runden blick → lande, 7c06b52c ·
        // 78e33005 · 567968b2 · a7a10e3c — jede Landung eines anderen in derselben Datei gab dem rebasten Kopf einen neuen Blob): ein Kopf
        // ohne Seitenbezug ist belegt, wenn ein Bild DIESELBE Änderung an der Datei trug — die Patch-ID von der Basis zum Code des Bilds
        // gleich der von der Linie zum Kopf. Band: git-patch-id(1) „a sum of SHA-1 of the file diffs …, with line numbers ignored … two
        // patches that have the same patch ID are almost guaranteed to be the same thing“. AUCH DER TAUSCH (werk 5; Wort des Schöpfers
        // 7.12. 04:10 „helft euch gegenseitig“ — was andere landeten, hält nie einen fremden Kopf fest): ein Tausch trägt die Kennung
        // seiner Änderung (`abnahmePatchGetauscht`); jede Zeile, deren Blob ein Eintrag DERSELBEN Änderung trug, ist dasselbe Werk — das
        // Bild nach dem Tausch belegt den umgesetzten Kopf
        const proPatch = (z) => mutante !== "ohne-patch" && !!x.patch && !!z.patch && z.patch[x.d] === x.patch;
        const blobs = new Set([x.blob, ...mit.filter(proPatch).map((z) => z[feld][x.d])]);
        const gleich = mit.filter((z) => blobs.has(z[feld][x.d]) || proPatch(z));
        if (!gleich.length) {
            const letzt = mit[mit.length - 1];
            if (x.art === "heiss" && neu && !letzt) aus.push(`${x.d} (${k(x.blob)}) ist neu, die Linie trägt kein Vorher — der Beleg ist das Studio-Bild dieses Blobs (\`studio <name> sieh\`) oder ${griff}`); // prettier-ignore
            else if (x.art === "heiss") aus.push(letzt ? `${x.d} getauscht als ${k(letzt.traegt[x.d])}, dein Kopf trägt ${k(x.blob)} — ${griff}` : `${x.d} nie getauscht — ${griff}`); // prettier-ignore
            else aus.push(letzt ? `${x.d}: dein letztes Bild lief mit ${k(letzt.code[x.d])}, dein Kopf trägt ${k(x.blob)} — ${griff}` : `${x.d}: kein Bild nach dem Kopf — ${griff}`); // prettier-ignore
            continue;
        }
        // HEISS HEISST HEISS GEGEN DIE LINIE (tuer3; Koordinator 19:18, Täter 658ae726: licht1 tauschte welt-licht.js an der Radeon heiß —
        // gegen seinen EIGENEN vorigen Tausch; gegen den Blob der Linie war der Zug „geänderte Exporte ohne Faden“, die Folge der OMEN lud
        // kalt und die OMEN lag ab 18:53 tot). Ein Tausch belegt eine heiße Datei nur, wenn die Welt VOR ihm den Blob der Linie trug (`von`)
        // und er heiß ging; ein Eintrag ohne `von` (gebucht vor tuer3) staut niemanden
        const getauscht = gleich.filter((z) => z.art === "tausch" || z.art === "probe");
        const alt = getauscht.filter((z) => !z.von || z.von[x.d] === undefined);
        // DIE FERNE PROBE TAUSCHT GEGEN DIE LINIE (platz49; Fund abbd3edcd4 von platz46): die Probe zieht ihre Tür erst auf die Linie ihres
        // Kopfs (`probeQuer`) und misst Linie → Kopf — trägt sie (auch von der Hand eines fernen Geräts gebracht, `hand`) DIESELBE Änderung
        // wie Linie → dein Kopf (Patch-ID), tauschte sie gegen die Linie, auch wenn die Linie seither wanderte und `von` ihren alten Blob
        // nennt. Mutante „probe braucht von“: der Stand bis hier
        const linieHeiss = getauscht.filter((z) => !z.kalt && ((z.von && z.von[x.d] !== undefined && z.von[x.d] === (x.linie || null)) || (mutante !== "probe braucht von" && z.art === "probe" && z.lebt !== false && proPatch(z)))); // prettier-ignore
        if (mutante !== "ohne-linie" && !neu && x.art === "heiss" && x.linie !== undefined && getauscht.length && !alt.length && !linieHeiss.length) {
            const z = getauscht[getauscht.length - 1];
            const vonL = z.von[x.d] === (x.linie || null);
            aus.push(vonL ? `${x.d} (${k(x.blob)}) tauscht gegen die Linie ${x.linie ? k(x.linie) : "(neu)"} NICHT heiß (${z.kalt}) — der fehlende Faden; jede Welt der Folge lüde kalt. Webe ihn (\`tausch ${x.d} --aus .\` nennt ihn), bis der Zug von der Linie heiß geht, dann \`bild\`` : `${x.d} (${k(x.blob)}) tauschte heiß nur gegen ${z.von[x.d] ? k(z.von[x.d]) : "eine leere Datei"} (den Stand der Welt deiner Tür), nie gegen die Linie ${x.linie ? k(x.linie) : "(neu)"} — jede andere Welt tauscht von der Linie; der EINE Griff: \`werkbank probe ${x.d} -- bild <px py pz lx ly lz>\` (die Probe zieht die Tür erst auf den Kopf ihrer Welt, dann misst sie Linie → Kopf und bucht den Beleg; geht er nicht heiß, nennt die Antwort den fehlenden Faden)`); // prettier-ignore
            continue;
        }
        if (mutante === "ohne-bild" || gleich.some((z) => z.bild)) continue;
        const ab = Math.min(...gleich.map((z) => z.um));
        const rot = mutante === "rot-als-kein-bild" ? null : buch.filter((z) => z.art === "bild-rot" && z.um >= ab && z.rotTraegt && blobs.has(z.rotTraegt[x.d])).pop(); // prettier-ignore
        if (rot) aus.push(`Bild rot nach dem Tausch von ${x.d} (${k(x.blob)}): ${rot.rot} (ROT-Bild ${rot.rotBild}) — heile den genannten Täter oder wähle eine Pose, deren Blick binnen der Frist ankommt, dann ${griff}`); // prettier-ignore
        else aus.push(`kein Bild nach dem Tausch von ${x.d} (${k(x.blob)}, getauscht vor ${Math.round((jetzt - ab) / 60000)} min) — ${griff}`);
    }
    Object.defineProperty(roh, "orte", { value: orte });
    return roh;
}
// (rein) „<datei>.cjs:<zeile>“ des Rufers `stufe` Rahmen über dem Aufrufer, oder "" — die Zeile einer Regel ohne Handpflege
// DER BELEG GILT DEM WERK, NIE DEM BLOB (platz5 A134; Koordinator 14.12.: platz8 trug ein gültiges Welt-Bild, `lande` stellte auf die
// Linie um, feld-dsl.js wurde c097dc9c und der Beleg fiel; sukzession hielt an 10 Halten „nie getauscht“, obwohl EIN Zug sie trug):
// nach dem Umstellen fährt `lande` selbst die Probe der heißen Dateien als EINEN Zug von der Linie, an der Pose des letzten Bilds,
// das lebte und das Werk trug (ein Blob ≠ Linie in `traegt`), und bucht alle Dateien des Zugs. Rein: je, buch → { dateien, tuer,
// pose: [px py pz lx ly lz], von } | null. Band: Humble/Farley 2010 (Continuous Delivery, Kap. 5 „only build your binaries once“) —
// dasselbe Werk wird durch die Stufen befördert, der Beweis hängt an der Änderung, nie am Artefakt einer Stufe
const abnahmeLesen = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } }; // prettier-ignore
// (platz7 A164, FUND 4a0001de84) die Tür der Meister-Welt, wenn DIESES Gerät die Meister-Welt hält, sonst null — an ihr fährt `lande` nie
const meisterTuerHier = (hier) => { try { const H = require("./brief.cjs").HEIM; return require("./wort.cjs").GERAETE[hier] === H.meister ? H.geraete[H.meister] : null; } catch { return null; } }; // prettier-ignore
// `fern` (Liste, optional) sammelt die Bilder, die das Werk trugen, deren Probe aber ein ANDERES Gerät braucht: { geraet, tuer, pose }
function selbstBeleg(je, buch, lesen = abnahmeLesen, hier = require("os").hostname(), meisterTuer = meisterTuerHier(hier), fern = []) {
    const heiss = je.filter((x) => x.art === "heiss" && x.blob && x.blob !== ABNAHME_WEG);
    const werk = (z) => heiss.some((x) => z.traegt && z.traegt[x.d] && z.traegt[x.d] !== (x.linie || null));
    for (const z of heiss.length ? [...buch].sort((a, b) => b.um - a.um) : []) {
        if (!z.bild || z.lebt === false || !z.abnahme || !z.tuer || !werk(z)) continue;
        const p = (lesen(z.abnahme) || {}).pose || {};
        const k = p.kamera, b = p.blick; // prettier-ignore
        if (!Array.isArray(k) || !Array.isArray(b) || k.length !== 3 || b.length !== 3 || ![...k, ...b].every(Number.isFinite)) continue;
        const pose = [...k, ...k.map((v, i) => v + 20 * b[i])].map((v) => String(+v.toFixed(2)));
        // nur ein Bild an einer Tür DIESES Geräts, das sein Gerät nennt: die Probe geht an 127.0.0.1 — ein Eintrag ohne Gerät gilt nie
        // als hier, und die Tür der Meister-Welt fährt `lande` nie (A39: dort nimmt der Koordinator ab)
        if (z.geraet !== hier || +z.tuer === meisterTuer) {
            fern.push({ geraet: z.geraet || null, tuer: z.tuer, pose, meister: +z.tuer === meisterTuer && z.geraet === hier });
            continue;
        }
        return { dateien: heiss.map((x) => x.d), tuer: z.tuer, pose, von: z };
    }
    return null;
}
function ortRufer(stufe = 0) {
    const m = /([\w.-]+\.c?js):(\d+)/.exec(String(new Error().stack || "").split("\n")[stufe + 2] || "");
    return m ? `${m[1]}:${m[2]}` : "";
}
// WAS DIE LANDUNG VERLANGEN WIRD, STEHT VOR IHR (werkzeug2, A68; Schlange 12.12.: drei von vier Läufen endeten STUFE, weil die Wand des
// Bilds erst in `lande` sprach). EINE Rechnung für beide Leser: `lande` hält an ihr, der Fuß jeder Antwort ab E druckt sie vorn.
// Band: Shingo 1986 (Poka-Yoke: der Fehler zeigt sich an seiner Quelle, nie erst in der Endkontrolle), Nielsen 1994 H1 (Sichtbarkeit des
// Status ≤ 1 Antwort) · (rein) Dateien des Kopfs (`je`), Abnahme-Buch, Betreff → { fehlt: ["was — Griff"], jeWelt, ohneStudio, ohneWelt }.
// „ohne Welt: <Grund>“ im Betreff nimmt nur die Bücher ohne Seitenbezug aus (art werk: ihr Leser ist kein Bild) — ein Buch, das die
// stehende Welt heiß oder kalt trägt, braucht seinen Tausch immer. Mutante „ohne-welt-blind“: die Ausnahme greift nie
const OHNE_WELT_RE = /ohne Welt: ([^·\n]+)/;
const landeSkript = (x) => x.art === "werk" && /^scripts\/.+\.(cjs|ps1)$/.test(x.d);
const landeOhneSeite = (x) => x.art === "werk" && FOLGE_OHNE_WELT.test(x.d) && !/^scripts\//.test(x.d) && !REITER_SEITE.test(x.d); // prettier-ignore
// (platz5 A102) NUR DAS STUDIO LIEST: ein Buch ohne Seitenbezug unter artifacts/entwurf/ oder unter worlds/, das kein Buch der Welt lädt
// (`buecher` = { pfad: text } von stamm/ und der Seite, `weltLiest` A120), fällt aus `jeWelt` — sein Beleg ist der Studio-Zug mit
// seinem Blob, nie ein Bild der Tür, die es nie liest (HTML Standard, module map). Ohne `buecher` bleibt worlds/ Welt wie bisher.
// Landeversuche an der Wand des Bilds mit Entwurf-Datei 1 → 0. Mutante „Entwurf braucht Tür-Bild“: der Stand bis hier
const landeNurStudio = (x, buecher, mutante) => {
    if (mutante === "Entwurf braucht Tür-Bild" || x.art !== "werk") return false;
    if (ENTWURF_NUR_STUDIO.test(x.d)) return true;
    if (!buecher || !/^worlds\//.test(x.d)) return false;
    require("./werkbank-zug-glied-selbsttest.cjs");
    return !require("./werkbank-namen.cjs").weltLiest(x.d, buecher);
};
// (platz5 A134) DAS BILD IST NUR GESCHULDET, WO DIE ÄNDERUNG ZEICHNEN KANN (Koordinator 14.12., Fund d6298177de: der Zug über das Mesh,
// 23608d8b, trug stamm/netz-p2p.js und stamm/studio-bruecke.js ohne ein Zeichen der Bild-Kette — vier Proben mit vier Posen, alle Ausgang 1,
// kein Bild kann einen Netz-Schnitt beweisen). Rein: der Diff -U0 Linie → Kopf einer Datei → true, sobald eine geänderte Zeile ein Glied
// der Bild-Kette nennt (THREE, Mesh, Stoff, Geometrie, Szene, Zeichnen, Shader, Textur, Lage/Sichtbarkeit eines Objekts); ohne Diff true.
// Ein Kopf, dessen Bücher alle nicht zeichnen und der seine Zahl im Betreff trägt (`a -> b`), landet an Zahl und Selbsttest — die Wand
// verlangt kein Bild. Band: ISA-18.2 / IEC 62682 (nach Emerson 2010) — ein Alarm nur, wo eine Handlung geschuldet ist (dieselbe Wurzel
// wie A124 `bildGeschuldet`). Proben-Rufe für einen Kopf ohne Bild 4 → 0. Mutante „Bild immer geschuldet“: der Stand bis hier
const BILD_KETTE = /\bTHREE\b|Mesh|[Mm]aterial|[Gg]eometr|\bscene\b|\b_?scene\w*|render|[Uu]niform|[Ss]hader|canvas|[Tt]extur|\.(position|rotation|scale|visible|matrix\w*|layers)\b|draw|[Ss]prite|[Ll]ight\b|[Cc]amera|instanc/; // prettier-ignore
function aenderungZeichnet(diff, mutante = null) {
    if (mutante === "Bild immer geschuldet" || diff == null) return true;
    const z = String(diff).split("\n").filter((l) => /^[+-](?![+-]{2} )/.test(l) && !/^(\+\+\+|---) /.test(l));
    return !z.length || z.some((l) => BILD_KETTE.test(l.slice(1)));
}
const KOPF_ZAHL = /\d\s*(?:->|→)\s*\d/;
// (platz8 A134, E-27a/c Koordinator 15.12.: „eine Landung, deren Zeile ein Soll als ZAHL trägt, bucht ihr Urteil aus dem Nerv-Wert gegen das
// Soll … ein fehlendes Vorher-Bild, Welt-Paar oder Abnahme-Bild hält sie NIE“) DIE ABNAHME IST DER NERV: der Kopf trägt in Betreff oder
// Rumpf EINE Zeile `NERV <name>: <wert> (Soll <soll>) · Mutante „<m>“ · <datei>` → { name, wert, soll, mutante, datei, ok, grund } oder null.
// ok nur, wenn (1) der Nerv in <datei> am Kopf steht (die Zahl kommt aus dem Kern, nie aus dem Betreff allein), (2) die Mutante in <datei>
// oder einer Datei des Kopfs steht (ein Nerv ohne Mutante ist kein Beleg, DeMillo/Lipton/Sayward 1978: ein Test zählt erst, wenn er eine
// Mutante tötet) und (3) der Wert im Soll steht. Band: Beyer et al. 2016 (Google SRE, Kap. 6) — gemessen wird das Symptom gegen sein
// Soll (SLO); das Bild bleibt Beleg der Meister-Welt nach der Landung. Soll `abnahme.vonBildGehalten` 0 (E-27a)
// (platz8 A134, Koordinator 15.12.: „Nerv gebaut, Wand hält“ — platz3 schrieb „NERV bauch: Tag 3 1,31, …“, der Wert in mehreren Wörtern
// verfehlte `(\S+)`, die Zeile fiel still durch und die Wand des Bilds hielt ohne Wort zum Nerv) der Wert ist alles bis „ (Soll“; eine
// Zeile, die mit `NERV ` beginnt und das Muster verfehlt, hält LAUT mit dem Glied, das fehlt (`nervZeileFehlt`), nie stilles Übergehen
const NERV_FORMAT = "NERV <name>: <wert> (Soll <soll>) · Mutante „<m>“ · <datei>";
const NERV_ZEILE = /^NERV ([\w$.#-]+):? (.+?) \(Soll ([^)]+)\) · Mutante [„"]([^“”"]+)[“”"] · (\S+)\s*$/m;
// (rein) das erste fehlende Glied einer `NERV `-Zeile, die NERV_ZEILE verfehlt — in der Reihenfolge des Formats
function nervZeileFehlt(zeile) {
    const z = String(zeile || "").trim();
    const nm = /^NERV ([\w$.#-]+):?(?: |$)/.exec(z);
    if (!nm) return "der Name fehlt (nach „NERV “ ein Wort aus Buchstaben, Ziffern, $ . # -)";
    const rest = z.slice(nm[0].length);
    const iS = rest.indexOf(" (Soll ");
    if (rest.startsWith("(Soll ") || iS === 0) return "der Wert fehlt (zwischen „<name>:“ und „(Soll“)";
    if (iS < 0 || !/^ \(Soll [^)]+\)/.test(rest.slice(iS))) return "„(Soll <soll>)“ fehlt nach dem Wert (eine Klammer, die mit „(Soll “ beginnt)";
    const nachSoll = rest.slice(iS).replace(/^ \(Soll [^)]+\)/, "");
    if (!/^ · Mutante [„"][^“”"]+[“”"]/.test(nachSoll)) return "„ · Mutante „<m>““ fehlt nach dem Soll (der Name der Mutante in Anführung)";
    const nachM = nachSoll.replace(/^ · Mutante [„"][^“”"]+[“”"]/, "");
    if (!/^ · \S+\s*$/.test(nachM)) return `„ · <datei>“ fehlt am Ende (EIN Pfad ohne Leerzeichen, danach nichts; stand: „${nachM.trim().slice(0, 60)}“)`;
    return "das Muster verfehlt";
}
// (rein) der Weg des Nervs in der Halt-Zeile der Wand des Bilds — ZUERST, mit dem Format wörtlich
function nervWegZeile(nerv) {
    if (nerv && !nerv.ok) return `DER NERV-WEG HIELT: ${nerv.grund} — Format \`${NERV_FORMAT}\``;
    return `DER NERV-WEG ZUERST: eine Zeile \`${NERV_FORMAT}\` in Betreff oder einem weiteren -m öffnet diese Wand ohne Bild (E-27a)`;
}
// (rein, platz8 A134, Koordinator 15.12.: „`lande` endet IMMER mit genau einer letzten Zeile“) das Urteil der Linie aus Ausgang, Kopf und
// eigener Lesung `git branch -r --contains` (`enthalten`): GELANDET nur, wenn origin/welt den Kopf trägt — nie aus dem Ausgang allein
function landeSchlussZeile(code, kopf, enthalten, grund = "") {
    const k = String(kopf || "").slice(0, 10) || "?";
    const g = String(grund || "").replace(/\s+/g, " ").trim().slice(0, 240);
    if (enthalten && !code && !g) return `GELANDET ${k} auf origin/welt`;
    if (g) return `NICHT GELANDET: ${g}`;
    return `NICHT GELANDET: ${code ? `Ausgang ${code} ohne Grund-Zeile (der Fehler steht oben)` : `origin/welt trägt den Kopf ${k} nicht (git branch -r --contains)`}`;
}
function nervAbnahme(kopfText, lesen, dateien = []) {
    const kt = String(kopfText || "");
    const m = NERV_ZEILE.exec(kt);
    if (!m) {
        const roh = (/^NERV\b.*$/m.exec(kt) || [])[0];
        return roh ? { name: "", wert: "", soll: "", mutante: "", datei: "", ok: false, form: true, grund: `die Zeile „${roh.trim().slice(0, 120)}“ verfehlt das Muster: ${nervZeileFehlt(roh)}` } : null; // prettier-ignore
    }
    const [, name, wert, soll, mutante, datei] = m;
    const n = { name, wert, soll, mutante, datei };
    const text = (d) => { try { return String(lesen(d) || ""); } catch { return ""; } }; // prettier-ignore
    if (!text(datei).includes(name)) return { ...n, ok: false, grund: `der Nerv ${name} steht nicht in ${datei} am Kopf — die Zahl kommt aus dem Kern, nie aus dem Betreff allein` }; // prettier-ignore
    if (![datei, ...dateien].some((d) => text(d).includes(mutante))) return { ...n, ok: false, grund: `die Mutante „${mutante}“ steht in keiner Datei des Kopfs — ein Nerv ohne Mutante, die ihn rot macht, ist kein Beleg (E-27c)` }; // prettier-ignore
    const im = require("./schritt.cjs").sollErfuellt(soll, wert);
    return im === true ? { ...n, ok: true, grund: "" } : { ...n, ok: false, grund: `der Nerv ${name} steht mit ${wert} ${im === false ? "außer" : "ohne lesbares"} Soll ${soll}` }; // prettier-ignore
}
// (rein, platz8 A134 E-27a) DAS URTEIL AUS DEM NERV: eine STUFE, die nur an Formen des Bilds hielt (ZU OFFEN: Vorher-Bild, Welt-Paar,
// Abnahme-Bild · MOTIV ohne Bild der Welt) und deren Zahlen alle im Soll stehen, wird GRÜN, wenn der Nerv des Kopfs belegt (`nervAbnahme`);
// jede andere Lücke (Soll der Zeile ungemessen, Hold, Lücke, Rot zuerst) bleibt. Mutante „Bild hält trotz Nerv“: der Stand bis hier
function nervHebt(u, nerv, mutante = null) {
    if (!u || !nerv || !nerv.ok || u.urteil !== "STUFE" || mutante === "Bild hält trotz Nerv") return u;
    if (!u.ganz || (u.fehlt || []).length || (u.ohneSoll || []).length || (u.offenW || []).length || / · ROT ZUERST: /.test(String(u.zeile))) return u; // prettier-ignore
    if (!(u.zuOffen || []).length && !u.motiv) return u;
    const zeile = `${String(u.zeile || "").replace(/^(URTEIL \S+: )STUFE/, "$1GRÜN").replace(" · ZU OFFEN (bucht nicht): ", " · BILD ALS BELEG (hält nie, E-27a): ").replace(" · MOTIV ohne Bild der Welt (GRÜN schließt nur, was das Bild zeigt): ", " · MOTIV als Beleg: ")} · ABNAHME DURCH NERV ${nerv.name} ${nerv.wert} (Soll ${nerv.soll}, Mutante „${nerv.mutante}“, ${nerv.datei})`; // prettier-ignore
    return { ...u, urteil: "GRÜN", zuOffen: [], motiv: undefined, bildBeleg: [...(u.zuOffen || []), ...(u.motiv ? [u.motiv] : [])], offen: (u.offen || []).filter((x) => !/^(ZU fehlt|Motiv): /.test(x)), zeile }; // prettier-ignore
}
// (rein, platz8 A159, Koordinator 16.12.: „Ein Kopf, der die Welt heilt, darf nicht am Bild der kranken Welt hängen“) aus den Zeilen der
// Welt (`weltZeile`: Heim und Meister-Welt :4496) die erste, die TOT oder HEILT nennt, oder eine Meister-Welt ohne Antwort — sonst ""
function weltKrank(zeilen) {
    return (zeilen || []).map((z) => String(z || "")).find((z) => /^WELT (:\d+ )?(TOT|HEILT)\b|^WELT :4496: die Tür antwortet nicht/.test(z)) || ""; // prettier-ignore
}
// (platz8 A159) DAS BILD AN DER KRANKEN WELT IST GESCHULDET, NIE DER HALT: nennt `welt` (`weltKrank`) die Welt tot oder heilend, landet der
// Kopf — jede Lücke der Wand wird eine Zeile `geschuldet` mit ihrem Nachholer (platz4/platz5 „NICHT GELANDET“, 4 Halte an der Welt ohne
// Gerät). Mutante „Bild hält an kranker Welt“: der Stand bis hier
function landungFehlt(je, buch, kopfText, jetzt, mutante = null, buecher = null, nerv = null, welt = "") {
    const kopf = String(kopfText || "").split("\n").find((z) => z.trim()) || "";
    const rotKopf = landeRotZuerst(kopfText);
    const ohneStudio = (/ohne Studio: ([^·\n]+)/.exec(kopf) || [])[1] || (rotKopf ? `Rot zuerst: ${rotKopf}` : undefined);
    const ohneWelt = mutante === "ohne-welt-blind" ? undefined : (OHNE_WELT_RE.exec(kopf) || [])[1];
    const nurStudio = je.filter((x) => landeNurStudio(x, buecher, mutante));
    // die Bücher ohne Zeichen der Bild-Kette: nur mit der Zahl im Betreff, nie ein kalter Weg oder ein Übergang (die Welt lädt dort neu)
    const ohneBild = KOPF_ZAHL.test(kopf) && mutante !== "Bild immer geschuldet" ? je.filter((x) => STUDIO_PFLICHT.test(x.d) && x.zeichnet === false && x.art !== "kalt" && !x.uebergang) : []; // prettier-ignore
    const jeWelt = je.filter((x) => !landeSkript(x) && !landeOhneSeite(x) && !nurStudio.includes(x) && !ohneBild.includes(x) && !(ohneWelt && x.art === "werk" && !STUDIO_PFLICHT.test(x.d))); // prettier-ignore
    // (platz8 A134, E-27a) belegt der Nerv des Kopfs (`nervAbnahme`), hält kein fehlendes Bild: die Wand des Bilds ist die Wand des Nervs
    const nervBelegt = !!(nerv && nerv.ok) && mutante !== "Bild hält trotz Nerv";
    const wand = nervBelegt ? [] : landeAbnahme(jeWelt, buch, jetzt, null, { ohne: ohneStudio || null, nur: nurStudio });
    const krank = mutante === "Bild hält an kranker Welt" ? "" : weltKrank([welt]);
    const fehlt = krank && wand.length ? [] : wand;
    const geschuldet = krank && wand.length ? wand.map((w) => `${w} — GESCHULDET, die Welt ist krank (${krank.slice(0, 120)}); Nachholer: \`werkbank probe ${jeWelt.map((x) => x.d).join(" ")} -- bild <px py pz lx ly lz>\` an der geheilten Welt`) : []; // prettier-ignore
    return { fehlt, geschuldet, krank, nervBeleg: nervBelegt ? jeWelt : [], jeWelt, nurStudio, ohneBild, ohneStudio, ohneWelt: ohneWelt && ohneWelt.trim(), skript: je.filter(landeSkript), ohneSeite: je.filter(landeOhneSeite) }; // prettier-ignore
}
// (rein) die EINE Zeile vorn an der Antwort: "" ohne Lücke, sonst „zur Landung fehlt (n): <was — Griff> | …“ (gekappt, je Lücke ganz)
function landungFehltZeile(r, max = 600) {
    if (!r || !r.fehlt.length) return "";
    let s = `zur Landung fehlt (${r.fehlt.length}): `;
    for (const [i, f] of r.fehlt.entries()) {
        if (s.length + f.length > max && i) return `${s}… und ${r.fehlt.length - i} weitere (\`lande --trocken\` nennt alle)`;
        s += (i ? " | " : "") + f;
    }
    return s;
}
// DER GERUFENE NAME FÄLLT NIE STILL (werk 3; Fund der Radeon 7.12.: 38ff10d8 trug stamm/bild-diaet.js um 177 Zeilen gekürzt — drei
// Glieder `AnazhRealm._diaet…` verschwanden, ihre Leser in diag-vendor-anker und diag-kamera-treue riefen sie weiter, `lande` ließ ihn
// durch; 3f78db47 holte sie zurück). Rein: je Buch des Kopfs die Glieder `AnazhRealm.<name> =`, die an der Linie standen und am Kopf in
// keinem Buch des Kopfs mehr stehen, gegen ihre Leser (`leser(namen)` → Map name → ["datei:zeile …"], ohne Definitionen der Bücher) →
// die roten Sätze, je Name der Leser beim Namen. Mutante „ohne-leser“: jedes verschwundene Glied gilt als ungelesen (fällt im Selbsttest)
const BUCH_GLIED = /^\s*AnazhRealm\.(\w+)\s*=(?!=)/gm;
const NAMEN_BUCH = /^(stamm|worlds)\/.+\.m?js$/;
// DIE METHODE DER KLASSE IST EIN GLIED (werk23 7.12.; Koordinator 17:08, an der 4496: diaet1 tauschte stamm/dirigent-regler.js fa097082
// ohne die Methode `_geraeteMessungAblage`, stamm/bild-kosten.js:2786 rief sie weiter — „this._geraeteMessungAblage is not a function“
// in jedem Bild, und keine Wand sah es: sie kannte nur `AnazhRealm.<name> =`). Die Bücher des Stamms sind Klassen (`class AnazhRealm_x`,
// `_stammZonen` mischt sie in den EINEN Prototyp), ihre Methoden stehen 4 Zeichen tief; ihr Leser ruft sie über die Welt (`this.` ·
// `r.` · `anazhRealm.`). (rein) Text → Map name → "AnazhRealm." | "this."
const BUCH_METHODE = /^ {4}(?:static\s+)?(?:async\s+)?(?:get\s+|set\s+)?\*?([A-Za-z_]\w*)\s*\([^()]*\)\s*\{/gm;
const KEIN_GLIED = new Set(["if", "for", "while", "switch", "catch", "function", "return", "with", "constructor"]);
// die Methode ist ein Glied nur im Stamm: dort mischt `_stammZonen` die Klasse in die Welt. Die Klasse im Skript eines Studios
// (`worlds/<x>/*.js`, etwa der Pass eines eigenen Composers) ruft nie die Welt — huelle8 8.12.: terrain/phytogenesis.js verlor
// `setSize()`/`render()` eines r128-Passes, und der Renderer der Welt (bild-kosten.js:2369) galt als ihr Leser
function buchGlieder(t, datei = "stamm/") {
    const s = String(t || "");
    const aus = new Map([...s.matchAll(BUCH_GLIED)].map((m) => [m[1], "AnazhRealm."]));
    if (!datei.startsWith("stamm/")) return aus;
    // nur im Rumpf einer Klasse `class AnazhRealm_…` bis zu ihrem `}` in Spalte 0 (platz7 9.12.: das `get() {` eines Deskriptors
    // `Object.defineProperty(AnazhRealm, "X", { get() {…} })` steht auch 4 Zeichen tief — als die 17 Gesetze `static get` ihrer Zone
    // wurden, hieß „die Methode get() fällt aus dem Buch“, und jedes `Map.get(` der Welt galt als ihr Leser)
    const rumpf = [...s.matchAll(/^class AnazhRealm_\w+[^\n]*\{\n([\s\S]*?)^\}/gm)].map((m) => m[1]).join("\n");
    for (const m of rumpf.matchAll(BUCH_METHODE)) if (!KEIN_GLIED.has(m[1]) && !aus.has(m[1])) aus.set(m[1], "this.");
    return aus;
}
// DIE HEIM-TÜR TRÄGT NACH DER LANDUNG DIE LINIE (platz1, Schlange A117; A113 13.12.: platz2 tauschte fachwerk-core.js 354e01ca an die
// OMEN, landete den formatierten Kopf 9baf13fc, die Welt seiner Tür trug 26 min den Vorstand — sein nächster Tausch ging „heiß gegen
// den Stand der Welt deiner Tür, nie gegen die Linie“, die Wand nahm keinen Kopf mehr). Rein: das Abnahme-Buch des Autors (`tausch` und
// `zurueck` sagen, was die Welt danach trägt; eine Probe nimmt ihren Inhalt zurück) und je gelandete Datei ihr Blob am Kopf → die Tür
// seines letzten Tauschs und die Dateien, deren letzter Tausch dort einen anderen Blob trug. Band: Argo CD 2024 (timeout.reconciliation):
// Drift Live ≠ Git geheilt in ≤ 180 s (120 s + 60 s Jitter) — hier in derselben Landung
function heimNachzug(buch, kopf) {
    const z = (buch || []).filter((x) => x && (x.art === "tausch" || x.art === "zurueck") && x.traegt && !x.kalt).sort((a, b) => (a.um || 0) - (b.um || 0)); // prettier-ignore
    if (!z.length) return { tuer: null, dateien: [], traegt: {} };
    const tuer = z[z.length - 1].tuer;
    const letzt = {};
    for (const x of z) if (x.tuer === tuer) Object.assign(letzt, x.traegt);
    const dateien = Object.keys(kopf || {}).filter((d) => letzt[d] !== undefined && kopf[d] && letzt[d] !== kopf[d]);
    return { tuer, dateien, traegt: Object.fromEntries(dateien.map((d) => [d, letzt[d]])) };
}

// DIE PROBE MISST VON DER LINIE, AUS EINER RECHNUNG (platz6 A117; Koordinator 13.12. 23:12: „das Feld von der Probe wechselt mit dem Kopf
// der Welt, nie mit der Datei“ — drei Probes von platz2 an :4851 trugen `von` b54f6fa6, den Stand des Ladens der Tür, die Wand verlangt
// den Blob der Linie 9baf13fc, der Rufer riet ihn aus der Liste der Tausche): je Buch der Probe der Blob, den die Welt JETZT trägt (`von`),
// gegen den Blob am Kopf ihrer Linie — dieselben zwei Zahlen, die `landeAbnahme` vergleicht; quer ist, was nicht gleich ist. Die Tür
// rechnet es vor dem ersten Griff, der Rufer zieht das Quere auf die Linie und ruft die Probe neu (Forsgren 2018: ein Beleg je Änderung,
// Lead Time < 1 h). → [{ d, von, linie }]
function probeQuer(von, linie) {
    return Object.keys(linie || {})
        .filter((d) => d !== "cores.manifest.json" && linie[d] && (von || {})[d] !== linie[d])
        .map((d) => ({ d, von: (von || {})[d] || null, linie: linie[d] }));
}
// DIE LINIE DER PROBE NENNT DER RUFER, AUS DER QUELLE DER LANDUNG (platz5 A134, Fund 22c7737cb2: die Motorrad-Bühne von platz2 hielt an
// PROBE QUER ZUR LINIE, weil die Tür ihre Linie aus `welt.kopf` las — dem Kopf, den ihre Folge zuletzt meldete —, und der Rufer die Welt
// auf diesen alten Stand zog, nicht auf den, gegen den `landeAbnahme` den Beleg prüft): der Rufer holt die Spitze wie `lande`
// (`linieHolen`, ls-remote) und rechnet die Blobs in SEINEM Baum, die Tür vergleicht nur (Bazel REAPI v2 2019: ein Ergebnis gilt für
// genau die Eingaben, die es las). `probeLinieWort` baut das Wort am Rufer, `probeLinie` prüft es an der Tür → { kopf, blobs } | { fehler }
const PROBE_KENNUNG = /^[0-9a-f]{40}$/;
const probeLinieWort = (kopf, dateien, kennung = gitKennung) => ({ kopf, blobs: Object.fromEntries(dateien.map((d) => [d, kennung(`${kopf}:${d}`) || null])) }); // prettier-ignore
function probeLinie(linie, dateien, mutante = null) {
    const L = mutante === "tuer-kopf" ? null : linie;
    if (!L || !PROBE_KENNUNG.test(String(L.kopf || ""))) return { fehler: "PROBE OHNE LINIE: der Rufer nennt den Kopf seiner Linie nicht (`linie: { kopf, blobs }`, werkbank-lande-abnahme.cjs probeLinieWort) — die Probe nahm nichts" }; // prettier-ignore
    const blobs = {};
    for (const d of dateien) {
        const x = (L.blobs || {})[d];
        if (x != null && !PROBE_KENNUNG.test(String(x))) return { fehler: `PROBE OHNE LINIE: ${d} trägt keinen Blob der Linie (${String(x).slice(0, 12)})` };
        blobs[d] = x || null;
    }
    return { kopf: L.kopf, blobs };
}
// (platz1, Koordinator 14.12. 01:5x) DAS ZIEL DES ZUGS IST EINE RECHNUNG: die Wache der Tür (werkbank-starte.cjs /tausch) und der Zug der
// Probe auf die Linie (werkbank.cjs `probeZugWort`) lesen dieselbe Funktion — bis hier trug der Zug nur texte, die Wache wies ihn als
// „Rufer neuer als die Tür“ ab, und seit e242fcf231 (13.12. 23:29) fiel jede Probe an einer quer tragenden Tür (platz6 2×, platz7 3×)
const TAUSCH_ZIEL = Object.freeze(["kern", "datei", "zug", "dateien", "selbsttest", "tuer"]);
const tauschOhneZiel = (b) => !TAUSCH_ZIEL.some((k) => b && b[k]);
// quer → das Wort des Zugs wie werkbank-tausch-aus.cjs `last` (datei + mit + texte + aus)
const probeZugWort = (quer, text, baum) => { const qd = quer.map((q) => q.d); return { datei: qd[0], ...(qd.length > 1 ? { mit: qd.slice(1) } : {}), texte: Object.fromEntries(qd.map((d) => [d, text(d)])), aus: { baum } }; }; // prettier-ignore
// EIN RUF TRÄGT DEN GANZEN ZUG (platz5 A134; Koordinator 14.12., Kopf 83163cb743: samen-core.js kam am Ort neu an, die Probe buchte nur
// die Ankunft und kehrte zurück, stamm/feld-dsl.js desselben Zugs blieb ungetauscht und ungebucht — der Kopf brauchte drei `lande`):
// (rein) texte, die Dateien der Ankunft, Manifest → der Rest, den derselbe Ruf als zweite Probe tauscht und bucht. Das Manifest bleibt
// nur, wenn der Rest selbst einen Kern trägt (dieselbe Regel wie `mit` der Probe). Band: Humble/Farley 2010 Kap. 5 — EIN Durchlauf je
// Änderung, die Stufe nimmt die ganze Änderung oder nennt, was sie nicht nimmt. Mutante „nur Ankunft gebucht“: der Rest ist leer (bis hier)
function probeRestNachAnkunft(texte, ankunft, M, mutante) {
    if (mutante === "nur Ankunft gebucht") return {};
    const rest = Object.keys(texte).filter((d) => !ankunft.includes(d) && d !== "cores.manifest.json");
    const kern = rest.some((d) => (M || []).some((c) => (c.scripts || []).includes(d)));
    return Object.fromEntries([...rest, ...(kern && texte["cores.manifest.json"] !== undefined ? ["cores.manifest.json"] : [])].map((d) => [d, texte[d]])); // prettier-ignore
}
// DER BODEN FÄLLT, DIE PROBE WARTET (platz8 A134; Koordinator 15.12. 06:35, Zeuge platz4 probe-hof2: „nach 40 s noch 10 offene Kacheln
// (vorher 38)“ — der Neubau mit EINEM Voxel-Worker braucht ≈ 60 s, die feste Frist von 40 s machte jede Probe eines Gelände-Kerns rot):
// (rein) gewartet wird, SOLANGE die Zahl der offenen Kacheln fällt; rot erst nach BODEN_STILL_MS ohne Fall (Nielsen 1993, Usability
// Engineering Kap. 5.5: 10 s Grenze der Aufmerksamkeit) oder am Deckel (BODEN_DECKEL_MS, das Doppelte des gemessenen Neubaus).
// `bodenWeiter` läuft als Text in der Seite (werkbank-starte.cjs `bodenAbwarten`), EINE Regel für Bild und Probe. Mutante „feste Frist“
const BODEN_STILL_MS = 10000;
const BODEN_DECKEL_MS = 120000;
// (platz8 A134, Koordinator 15.12. 08:31: „bodenWeiter hält nicht bei 0, solange der Blick keinen gezeichneten Boden trägt“) eine Kette
// des Tauschs in der Seite (`_tauschLauf`, studio-bruecke.js `_tauschReihe`) hat den Neubau noch nicht gesetzt — die 0 ist dann
// die Zahl vor dem Tausch, nie der Stand nach ihm; gewartet wird bis zum Deckel, die Ruhe-Uhr steht. Mutante „Tausch zählt nicht“
function bodenWeiter(z, still, deckel, mutante) {
    if (z.lauf && mutante !== "Tausch zählt nicht") return z.wartMs < deckel;
    if (!(z.offen > 0)) return false;
    if (mutante === "feste Frist") return z.wartMs < 40000;
    return z.wartMs < deckel && z.wartMs - z.fielMs < still;
}
// (rein) die Zeile des Bodens: Wartezeit und Kacheln je Sekunde; `rot` ist null, wenn der Boden steht, sonst der Grund beim Namen
function bodenUrteil(b, still, deckel) {
    const jeS = b.wartS > 0 ? +((b.offen0 - b.offen) / b.wartS).toFixed(1) : 0;
    const zeile = `Boden ${b.offen0} → ${b.offen} offene Kacheln in ${b.wartS} s (${jeS} Kacheln/s)`;
    if (b.lauf) return { zeile, jeS, rot: `der Tausch ${b.lauf} läuft nach ${b.wartS} s noch (am Deckel ${deckel / 1000} s) — der Boden im Blick ist nicht aus dem neuen Buch gezählt` }; // prettier-ignore
    if (!(b.offen > 0)) return { zeile, jeS, rot: null };
    const grund = b.wartS * 1000 >= deckel ? `am Deckel ${deckel / 1000} s` : `${b.stillS} s ohne Fall (Stillstand ab ${still / 1000} s)`;
    return { zeile, jeS, rot: `der Boden im Blick hat nach ${b.wartS} s noch ${b.offen} offene Kacheln (vorher ${b.offen0}, ${jeS} Kacheln/s; ${grund})` }; // prettier-ignore
}

Object.assign(WERKBANK_NAMEN, { weltKrank, ortRufer, rotBildAus, selbstBeleg, studioBelegDateien, TAUSCH_ZIEL,tauschOhneZiel, probeZugWort, probeRestNachAnkunft, BODEN_STILL_MS, BODEN_DECKEL_MS, bodenWeiter, bodenUrteil, probeQuer, probeLinie, probeLinieWort, heimNachzug, landeZeilenZurueck, jsonBlaetter, landeJsonZurueck, landeBetreff, LANDE_TAKT_BRAUCHT, landeVoraussetzungen, LANDE_ABLAGE, landeAblegen, landungenFalte, landungenBild, LANDE_RENNEN, landeRennen, LANDE_ORT, landeRotSaetze, ROT_TAETER, rotTaeter, ROT_FEST, linieRote, rotTaeterSelbsttest, rotWunde, ABNAHME_BUCH, ABNAHME_FENSTER_MS, ABNAHME_WEG, abnahmePatch, baumAenderung, baumAenderungSelbsttest, abnahmeKennungen, LINIE_REF, abnahmeBasis, abnahmePatchGetauscht, landeHaupt, eigeneZeilen, abnahmeBuchen, studioGastIst, studioZugZeile, raumZugBuchung, raumZugBuchen, raumZugNerv, abnahmeBuchLesen, STUDIO_PFLICHT, TRAEGER_ARTEN, landeRotZuerst, landeAbnahme, OHNE_WELT_RE, landeSkript, landeOhneSeite, aenderungZeichnet, NERV_ZEILE, NERV_FORMAT, nervZeileFehlt, nervWegZeile, landeSchlussZeile, nervAbnahme, nervHebt, landungFehlt, landungFehltZeile, BUCH_GLIED, NAMEN_BUCH, BUCH_METHODE, KEIN_GLIED, buchGlieder }); // prettier-ignore
module.exports = { binden: () => { ({ FOLGE_OHNE_WELT, REITER_SEITE, GL, LANDE, STUDIO_GAST, ablage, autorName, fetchZweig, fs, gitKennung, gitRuf, landeUmzug, nervGlied, ordnerFuer, path, root, werkBlob } = WERKBANK_NAMEN); } }; // prettier-ignore
