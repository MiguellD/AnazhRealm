// ci-klasse.cjs — DIE KLASSE EINES CI-SCHRITTS: braucht er einen Echt-Renderer? Der run-Text wird über package.json bis
// auf die Befehle aufgelöst, jedes `node <datei>` samt seinen lokalen `require` nach dem Rezept an der Weiche durchsucht
// (welt-boot `starteBrowser({ art })`): ein Echt-Rezept (GPU_REZEPTE) ohne Bedingung macht ihn `gpu`; im Zweig
// (`art: X ? "linse" : "null"`) entscheidet der Befehl, ob er X setzt (Schalter oder Umgebung) — sonst `bedingt`. Die Werkbank
// startet ihre Welt an der Weiche vorbei (`startePuppeteer` mit `linsenWebGpuArgs`): ihr Start (`werkbank.cjs start`, `--eigen`,
// `werkbankTor(` in einer Linse) ist `gpu` — bis w27-swift-raus zeichneten gate:nah-fern und gate:schatten-terminator so still
// auf swiftshader in CPU-Gruppen. Der Richter ist die Laufzeit: die Weiche und `werkbank start` nennen ein Echt-Rezept in einer
// CPU-Gruppe ROT, die Weiche eines, das nie zeichnet.
"use strict";
const { GPU_REZEPTE, OFEN_KERNE, fadenQuellen, ausDatei, path, fs, ROOT } = require("./welt-boot.cjs");
const { ohneKommentare } = require("./stamm.cjs");

const ART = /\bart:\s*([^\n,}]+)/g;
const REZEPT_RE = new RegExp(`["'](${GPU_REZEPTE.join("|")})["']`);
// DIE WERKBANK ZEICHNET: ihr Start als Befehl (`start`, oder `--eigen`: die Welt als Kind) und als Ruf einer Linse (welt-boot
// `werkbankTor`, nie seine Definition); jeder andere Werkbank-Befehl spricht mit einer laufenden Werkbank oder prüft sich selbst
const WERKBANK_BEFEHL = /\bscripts\/werkbank\.cjs\b/;
const WERKBANK_START = /\bwerkbank\.cjs\s+start\b|\s--eigen(?=\s|$)/;
const WERKBANK_TOR = /(?<!function\s)\bwerkbankTor\(/;

// die Befehle eines run-Texts: `npm run x` wird über die Skripte aufgelöst (&& · ; · Zeilen trennen)
function befehle(text, skripte, tiefe = 0) {
    const out = [];
    for (const b of String(text || "")
        .split(/&&|\|\||;|\n/)
        .map((x) => x.trim())
        .filter(Boolean)) {
        const m = /^npm run ([\w:.-]+)/.exec(b);
        if (m && typeof skripte[m[1]] === "string" && tiefe < 16) out.push(...befehle(skripte[m[1]], skripte, tiefe + 1));
        else out.push(b);
    }
    return out;
}

// das Rezept einer Datei und ihrer lokalen requires: { klasse: "gpu" | "bedingt" | null, wo }
// trägt der Befehl die Bedingung X des Zweigs? true · false · null (nicht zu lesen)
// (der Schalter der Weiche `SELBSTTEST` aus welt-boot IST `--selftest`, direkt im Zweig oder über einen Namen)
function bedingungIm(t, ausdruck, befehl) {
    const m = /^\s*\(?\s*([A-Za-z_$][\w$]*)\s*\?/.exec(ausdruck);
    const def = m && (m[1] === "SELBSTTEST" ? [, m[1]] : new RegExp(`(?:const|let|var)\\s+${m[1]}\\s*=\\s*([^;\\n]+)`).exec(t));
    if (!def) return null;
    const text = def[1].replace(/\bSELBSTTEST\b/g, '"--selftest"');
    const schalter = [...text.matchAll(/["'](--[\w-]+)["']/g)].map((x) => x[1]);
    const env = [...text.matchAll(/process\.env\.(\w+)/g)].map((x) => x[1]);
    if (!schalter.length && !env.length) return null;
    const worte = String(befehl || "").split(/\s+/);
    return schalter.some((x) => worte.includes(x)) || env.some((x) => worte.some((w) => w.startsWith(x + "=")));
}

function klasseDerDatei(datei, lies, gesehen = new Set(), befehl = "") {
    if (gesehen.has(datei)) return { klasse: null };
    gesehen.add(datei);
    const t = lies(datei);
    if (t == null) return { klasse: null };
    const rel = path.relative(ROOT, datei).replace(/\\/g, "/");
    if (WERKBANK_TOR.test(t)) return { klasse: "gpu", wo: `${rel} (werkbankTor: die Werkbank zeichnet)` };
    let bedingt = null;
    for (const m of t.matchAll(ART)) {
        if (!REZEPT_RE.test(m[1])) continue;
        // DER LAUF HINTER EINEM SCHALTER (`if (argv.includes("--licht")) return lichtLauf();`): ein Start in der Funktion, die nur
        // der Schalter ruft, gilt nur dem Befehl mit ihm — gate:pruefbuehne (ohne --licht, Rezept standard) zeichnet nie
        const fn = [...t.slice(0, m.index).matchAll(/\bfunction\s+([\w$]+)\s*\(/g)].pop();
        const tor = fn && new RegExp(`\\bargv\\.includes\\(\\s*["'](--[\\w-]+)["']\\s*\\)\\s*\\)\\s*return\\s+${fn[1]}\\(`).exec(t);
        if (tor && !String(befehl).split(/\s+/).includes(tor[1])) continue;
        const wo = `${rel} (art: ${m[1].trim()})`;
        // jeder Zweig ein Echt-Rezept (`ECHT ? "echt" : "linse"`) ist so fest wie keiner
        const zweige = [...m[1].matchAll(/["']([\w-]+)["']/g)].map((x) => x[1]);
        if (!/\?/.test(m[1]) || zweige.every((z) => GPU_REZEPTE.includes(z))) return { klasse: "gpu", wo };
        // der Zweig `X ? <Echt> : "null"` (oder `X ? "null" : <Echt>`): der Befehl entscheidet X
        const dann = /\?\s*["'](null|standard)["']\s*:/.test(m[1]);
        const an = dann || /:\s*["'](null|standard)["']\s*\)?\s*$/.test(m[1]) ? bedingungIm(t, m[1], befehl) : null;
        if (an !== null && an !== dann) return { klasse: "gpu", wo: wo + " — der Befehl entscheidet die Bedingung" };
        if (an !== null) continue;
        bedingt = bedingt || { klasse: "bedingt", wo };
    }
    for (const m of t.matchAll(/require\(\s*["'](\.{1,2}\/[^"']+)["']\s*\)/g)) {
        let f = path.resolve(path.dirname(datei), m[1]);
        if (!/\.c?js$/.test(f)) f += ".cjs";
        const k = klasseDerDatei(f, lies, gesehen, befehl);
        if (k.klasse === "gpu") return { klasse: "gpu", wo: `${rel} → ${k.wo}` };
        if (k.klasse === "bedingt") bedingt = bedingt || k;
    }
    return bedingt || { klasse: null };
}

const liesPlatte = (f) => (fs.existsSync(f) ? ausDatei(f) : null);

// die Klasse eines Schritts (run-Text): "gpu" schlägt "bedingt" schlägt "cpu"
function klasseDesLaufs(run, skripte, lies = liesPlatte, root = ROOT) {
    let bedingt = null;
    for (const b of befehle(run, skripte)) {
        if (WERKBANK_BEFEHL.test(b)) {
            if (WERKBANK_START.test(b)) return { klasse: "gpu", wo: `„${b}" (die Werkbank startet ihre Welt)` };
            continue;
        }
        const m = /\bnode\s+(?:--\S+\s+)*([\w./-]+\.c?js)\b/.exec(b);
        if (!m) continue;
        const k = klasseDerDatei(path.resolve(root, m[1]), lies, new Set(), b);
        if (k.klasse === "gpu") return k;
        if (k.klasse === "bedingt") bedingt = bedingt || k;
    }
    return bedingt || { klasse: "cpu" };
}

// DIE LÄUFER-PLÄTZE des Kontos: höchstens 20 Jobs zugleich — die EINE Zahl für die Waage und das Verteilen.
const LAEUFER_PLAETZE = 20;
// DER GROSSE SCHRITT (CW): über 5 min Median braucht er eine eigene Karte, nie die Waage (sie nennt ihn beim Namen)
const GROSS_S = 300;
// DER DECKEL DES PULSES: 2 min je Push samt Vorbereitung — die EINE Zahl für die Waage (gate:ci-deckung) und das Verteilen
// (ci-zeiten.cjs nimmt, was eine Puls-Gruppe darüber trägt, in die volle Stufe); gewogen in Zehntel-Minuten, der Einheit der
// Anzeige (ein Job-Median streut über die Läufe ±10 s)
const PULS_S = 120;
const ueber = (s, deckel) => Math.round(s / 6) > Math.round(deckel / 6);
// DIE FRIST DES PULSES: seine Tafel trägt den MEDIAN (voll den p90). Der langsamste gelandete Lauf der Statik trug 1,32 × den
// Median (586 s gegen 444 s, neun Zug-Kandidaten 26.–27.11.); mit demselben Rand 1,2 wie in voll hält die Frist 1,6 × den Plan.
// EINE Formel für den Schreiber (ci-zeiten.cjs setzt timeout-minutes des Jobs puls) und die Wand (gate:ci-deckung (T) FRIST):
// z810 (27.11.) — der Zug maß die Statik im Kandidaten neu (431 → 543 s Median), die Frist stand von Hand auf 15 min, und die
// Wand riss erst auf der Fahrt (1,6 × 9,4 min); kein Kopf konnte sie vorher sehen, jede Landung stand.
const PULS_FRIST = 1.6;
const pulsFristMin = (planS) => Math.ceil((PULS_FRIST * planS) / 60);

// ── R6: DER SELBSTTEST RUHT, WO SEINE LINSE RUHT (Schöpfer 07.11.: „wird nicht viel zu viel unnötig gemessen?") ──
// Ein Selbsttest beweist die LINSE, nicht das Spiel: auf einem Zweig, einem PR und integ-probe läuft er nur, wenn der Kandidat
// gegen die Merge-Basis mit origin/main etwas ändert, woran er hängt — sonst fährt nur der echte Lauf. Nachts, auf Abruf, bei
// jedem Push auf main und außerhalb der CI läuft jeder (das Netz; die Ratsche hält gebuchtes Grün). Die EINE Stelle ist die
// Shell der vollen Batterie (check.yml `voll`: defaults.run.shell = R6_SHELL): sie liest den Schritt, nennt je Selbsttest
// beim Namen, warum er läuft oder ruht (die Datei), und fährt den Rest unter `bash -e` wie die Standard-Shell.
const R6_SHELL = "node scripts/lib/ci-klasse.cjs {0}";
const SELBST_RE = / --(?:selftest|selbsttest)(?=\s|$)/;
// Hier ist --selftest ein ZUSATZ zum Hauptlauf im selben Aufruf (die Täter-Welten neben den Hauptwelten, der Täter nach der
// Messung in derselben Welt): ruht er, fährt der Aufruf ohne den Schalter. Jeder andere Aufruf ohne Begleiter läuft ganz.
const R6_ZUSATZ =
    /diag-(haus-welt|koerper-stand|studio-begehen|klang-zensus|pruefbuehne|weltgrenze|boot-rettung|persistence)\./;
const r6Immer = (e) =>
    !e.GITHUB_ACTIONS
        ? "lokal"
        : /^(schedule|workflow_dispatch)$/.test(e.GITHUB_EVENT_NAME)
          ? e.GITHUB_EVENT_NAME
          : e.GITHUB_REF === "refs/heads/main" && "main";
const git = (...a) =>
    require("child_process").execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 30 });
// der Diff des Kandidaten gegen die Merge-Basis mit origin/main: je Datei ihre geänderten Zeilen (- und +); `bekannt` fragt,
// ob der Grund den Aufruf schon trug (ein neuer Aufruf läuft)
function r6Diff(g = git) {
    const basis = g("merge-base", "origin/main", "HEAD").trim();
    const [diff, alt] = [
        new Map(),
        g("show", basis + ":package.json") + g("show", basis + ":.github/workflows/check.yml"),
    ];
    let f;
    for (const z of g("diff", "-U0", "--no-renames", basis, "HEAD").split("\n"))
        if (z.startsWith("diff --git ")) diff.set((f = z.slice(13, 13 + (z.length - 16) / 2)), []);
        else if (/^[-+](?!(--|\+\+) )/.test(z)) diff.get(f).push(z.slice(1));
    return { diff, bekannt: (b) => alt.includes(b) };
}
const NAME_RE = /(?<![\w$])_[A-Za-z]\w{3,}/g;
const LIT_RE = /(["'`])((?:(?!\1)[^\\\n]){24,})\1/g;
const GEBAUT_RE = /require\(\s*(?:path\.)?(?:join|resolve)\(\s*[\w$.]+\s*,\s*((?:["'][^"']+["']\s*,\s*)*["'][^"']+["'])\s*\)\s*\)/g;
// der require-Graph einer Datei: Pfad → Text
const graph = (f, lies, s = new Map()) => {
    const t = s.has(f) ? null : lies(path.join(ROOT, f));
    if (t != null) s.set(f, t);
    for (const m of t == null ? [] : t.matchAll(/require\(\s*["'](\.{1,2}\/[^"']+)["']/g))
        graph(path.posix.join(path.posix.dirname(f), m[1]).replace(/^(?!.*\.(?:c?js|json)$)(.*)$/, "$1.cjs"), lies, s);
    // der gebaute Ruf (pipeline-fluss-1): `require(path.join(SKRIPTE, "lib", "licht-linsen.cjs"))` — die Glieder nach der Basis,
    // aufgelöst neben der Datei, an der Wurzel oder unter scripts/; die erste, die es gibt, gehört zum Graphen
    for (const m of t == null ? [] : t.matchAll(GEBAUT_RE)) {
        const kette = [...m[1].matchAll(/["']([^"']+)["']/g)].map((x) => x[1]).join("/");
        const ort = [path.posix.join(path.posix.dirname(f), kette), path.posix.normalize(kette), path.posix.join("scripts", kette)]
            .filter((x) => !x.startsWith(".."))
            .find((x) => lies(path.join(ROOT, x)) != null);
        if (ort) graph(ort, lies, s);
    }
    return s;
};
// DIE KERNE, DURCH DIE EINE LINSE BAUT (anatomie-r4-heil): eine Linse, die ihre Welt im Faden der Boot-Bibliothek gießt
// (welt-boot `fadenScope` · `studioKern`), hängt an JEDEM Kern, den dieser Ruf lädt — auch an dem, den ihr Text nie beim
// Datei-Namen nennt: die Liste trägt die Bibliothek (`OFEN_KERNE`), der Samen-Baum und die Kerne, die ein Kern liest, kommen
// im Ruf dazu (`fadenQuellen`, dieselbe Liste, die der Faden lädt), ein Ruf über die Skripte des Manifests (`c.scripts`) lädt
// jeden. Bis hier trug der Schlüssel nur, was im Text der Linse stand: w28-mensch-nah (85aec8c18: foundry-core.js +254 Zeilen,
// `__hautUnterStoff`) landete, während der Selbsttest der Mensch-Anatomie ruhte („15 Dateien, 19 Glieder, 124 Zeilen“) — ihre
// Mutante R4 war ab da stumpf, und main fiel erst rot, als ein anderer Diff den Selbsttest weckte. `blind` nennt die Rufe
// einer Linse, deren Liste der Schlüssel nicht lesen kann (kein Literal, keine Liste im Text oder in der Bibliothek, kein
// Kern und kein Manifest im Text) — gate:ci-deckung (Z) nennt sie ROT, nie ruht ihr Selbsttest still.
const KERN_LISTEN = { OFEN_KERNE };
const BAU_RUF = /\b(?:fadenScope|studioKern)\(\s*([^,)]*)/g;
const manifestKerne = (lies) => JSON.parse(lies(path.join(ROOT, "cores.manifest.json"))).flatMap((c) => c.scripts || []);
function r6Kerne(text, lies = liesPlatte) {
    const rufe = [...text.matchAll(BAU_RUF)].map((m) => m[1].trim());
    if (!rufe.length) return { kerne: new Set(), blind: [] };
    // offen: der Ruf nennt seine Liste nicht selbst (kein Literal, keine Liste der Bibliothek, keine `const X = [` im Text)
    const imText = (r) => /^[\w$]+$/.test(r) && new RegExp(`\\bconst ${r.replace(/\$/g, "\\$")} = \\[`).test(text);
    const offen = rufe.filter((r) => !/^["'`[]/.test(r) && !KERN_LISTEN[r] && !imText(r));
    const alle = manifestKerne(lies);
    const genannt = alle.filter((k) => text.includes(k));
    for (const [n, liste] of Object.entries(KERN_LISTEN)) if (new RegExp(`\\b${n}\\b`).test(text)) genannt.push(...liste);
    if (offen.length && text.includes("cores.manifest.json")) genannt.push(...alle);
    return { kerne: new Set(fadenQuellen([...new Set(genannt)])), blind: genannt.length ? [] : offen };
}
// DAS WELT-TOR (ruhe-gesetz, Entscheid des Koordinators 24.11.): eine Linse, deren SEITE die Welt lädt (Stamm, Kerne, Studios,
// index.html), hängt an JEDEM Laufzeit-Byte — ihr echter Leser steht in keinem require-Graphen. Bis hier weckte sie nur ein
// Diff, dessen Zeile eines ihrer Glieder beim Namen nennt: der Selbsttest-Zusatz von gate:koerper-stand ruhte beim Diff von
// w28-auge-der-art (stamm/bild-kosten.js, drei weitere Stamm-Dateien, tetrapoda-core.js — „15 Dateien, 0 Kerne, 67 Glieder,
// 24 Zeilen“). Regel statt Schlüssel: ein Welt-Tor ruht NUR, wenn der Diff kein Laufzeit-Byte trägt. Die Türen zur Welt liest
// der Schlüssel aus der Boot-Bibliothek selbst (jede ihrer Funktionen, die — auch über andere — den Browser startet); eine
// Linse ist Welt-Tor, wenn ihr eigener Text eine Tür ruft, die sie nicht selbst unter diesem Namen baut.
const LAUFZEIT_RE = /^(?:stamm\/|worlds\/|index\.html$|cores\.manifest\.json$|[^/]+\.js$)/;
const TUER_SAAT = ["starteBrowser", "startePuppeteer", "werkbankTor"];
// DIE STAMM-TÜR (pipeline-fluss-1): eine Linse ohne Welt, die die Klasse aus den Stamm-Dateien baut (`ladeKlasse`) oder seinen
// Text liest (`stammLib.text`, `textAusRev`), liest jedes Byte unter stamm/ — selbst oder über eine Funktion der Boot-Bibliothek,
// die das tut (dieselbe Ableitung wie die Welt-Tür). Gemessen 01.12.: diag-season-meadow, diag-pflanzen-nah, diag-fachwerk-contract
// und diag-mensch-anatomie laden den Stamm ohne Welt-Tor — die Regel bis hier sah sie nur über Glied-Namen im Diff.
const STAMM_LESER = /\bladeKlasse\(|\bstammLib\.text\(|\btextAusRev\(/;
const weltTueren = (lies = liesPlatte) => tuerenVon(lies, TUER_SAAT);
const stammTueren = (lies = liesPlatte) => tuerenVon(lies, [], STAMM_LESER);
// die Türen der Boot-Bibliothek: die Saat, dazu jede ausgeführte Funktion, die (auch über andere) eine Tür ruft oder deren Rumpf `re` trifft
function tuerenVon(lies, saat, re = null) {
    const t = lies(path.join(ROOT, "scripts/lib/welt-boot.cjs")) || "";
    const koepfe = [...t.matchAll(/^(?:async )?function ([\w$]+)\(/gm)];
    // der Rumpf endet an seiner Klammer in Spalte 0 (prettier), Kommentar-Zeilen zählen nicht: sie dürfen eine Tür zitieren
    const rumpf = koepfe.map((m) => {
        const ab = m.index + m[0].length;
        const zu = t.indexOf("\n}", ab);
        return [m[1], t.slice(ab, zu < 0 ? t.length : zu).replace(/^\s*\/\/.*$/gm, "")];
    });
    // Tür wird nur, was die Bibliothek unter dem eigenen Namen ausführt (ein Schlüssel `name: …` ist ein anderes Ding)
    const aus = t.slice(t.lastIndexOf("module.exports = {"));
    const gibtAus = (n) => new RegExp(`^\\s*${n},?\\s*$`, "m").test(aus);
    const tuer = new Set(saat);
    for (let neu = 1; neu; ) {
        neu = 0;
        for (const [n, r] of rumpf)
            if (
                !tuer.has(n) &&
                gibtAus(n) &&
                ((re && re.test(r)) || [...tuer].some((d) => new RegExp(`(?<![\\w$.])${d}\\(`).test(r)))
            )
                neu = tuer.add(n).size;
    }
    return tuer;
}
const istWeltTor = (text, tueren) =>
    [...tueren].some(
        (d) =>
            new RegExp(`(?<![\\w$])${d}\\(`).test(text) &&
            !new RegExp(`\\b(?:function|const|let|var)\\s+${d}\\b(?!\\s*[,}])`).test(text)
    );
// DIE ABHÄNGIGKEIT EINER LINSE (die EINE Quelle; das Schulden-Hauptbuch liest sie mit): ihr require-Graph (`code`), dazu die
// Anker ihres Täters aus ihren EIGENEN Dateien (der Graph der geteilten Boot-Bibliothek welt-boot.cjs trägt keinen): die Datei-
// Namen, die sie nennt (`text`), die Glieder (`_name`) und die Zeilen (Literal ≥ 24 Zeichen), in die sie ihn einspielt — und
// die Kerne, durch die sie baut (`kerne`, oben) — und (pipeline-fluss-1) ob sie den Stamm lädt (`stamm`) und welche Pfade ihr
// GANZER Code beim Namen nennt (`pfade`, auch die Boot-Bibliothek: ihre Leser lesen für jede Linse)
// EINMAL JE LINSE auf der Platte: die Wand und die Auswahl fragen dieselbe Linse viele Male (der Leib des Graphen kostet ~0,3 s)
const R6_MEMO = new Map();
function r6Abhaengig(linse, lies = liesPlatte, oben) {
    if (lies === liesPlatte && oben === undefined)
        return R6_MEMO.get(linse) || R6_MEMO.set(linse, r6AbhaengigVon(linse, lies, obenOrdner())).get(linse);
    return r6AbhaengigVon(linse, lies, oben || obenOrdner());
}
function r6AbhaengigVon(linse, lies, oben) {
    const [code, boot] = [graph(linse, lies), graph("scripts/lib/welt-boot.cjs", lies)];
    const text = [...code]
        .filter(([f]) => !boot.has(f))
        .map(([, t]) => t)
        .join("\n");
    return {
        code,
        text,
        ...r6Kerne(text, lies),
        welt: istWeltTor(text, weltTueren(lies)),
        stamm: STAMM_LESER.test(text) || istWeltTor(text, stammTueren(lies)),
        pfade: pfadeIm(code, oben),
        namen: new Set(text.match(NAME_RE)),
        zeilen: [...text.matchAll(LIT_RE)].map((m) => m[2]).filter((l) => !l.includes("${")),
    };
}
// DIE PFADE, DIE EIN CODE NENNT: jedes Literal mit „/“ (`"spec/ci/x.json"`, `"../../spec/ci/"`, relativ zur Datei aufgelöst) und
// jedes gebaute (`spec/ci/${x}.json`, "spec/ci/" + x: der Ordner davor) und jede Folge von Literalen in `join(…)`/`resolve(…)` nach dem ersten Argument (`path.join(ROOT, "spec", "ci", name)` → spec/ci/);
// ein letztes Glied mit Endung ist eine Datei, sonst ein Ordner, dessen ganzer Inhalt gelesen gilt. Nur was unter einem Ordner der
// Wurzel beginnt (`oben`), zählt — „text/html“ ist kein Pfad.
const PFAD_LIT = /["'`]((?:\.{0,2}\/)?(?:[\w@.-]+\/)+[\w@.-]*)["'`]/g;
const TPL_LIT = /[`"']((?:\.{0,2}\/)?(?:[\w@.-]+\/)+)[^`"'\n]*?(?:\$\{|["']\s*\+)/g; // `spec/ci/${x}` · "spec/ci/" + x → der Ordner
const JOIN_LIT = /\b(?:join|resolve)\(\s*[\w$.]+\s*,\s*((?:["'][\w@.-]+["']\s*,\s*)*["'][\w@.-]+["'])/g;
function obenOrdner(root = ROOT) {
    return new Set(
        fs.readdirSync(root, { withFileTypes: true })
            .filter((d) => d.isDirectory() && !/^(node_modules|\.git)$/.test(d.name))
            .map((d) => d.name)
    );
}
// DER LEIB EINER BIBLIOTHEK, DEN IHR IMPORTEUR FÄHRT: der Hauptblock (`if (require.main === module)`), jeder Export, den kein
// Importeur beim Namen nennt, und jede Funktion der obersten Ebene, die nur sie erreichen, fallen — welt-boots `selbsttest()` liest
// ganz scripts/, aber nur unter gate:welt-boot (der Rauchprobe, die immer fährt), `werkbankTor` nennt scripts/werkbank.cjs, aber
// keine CPU-Linse ruft die GPU-Tür; als Lese-Menge jeder Linse weckten beide die volle Batterie an jeder Skript-Zeile. Erreichbar
// ist, was der übrige Leib (Konstanten, Pfeil-Funktionen) und die GENUTZTEN Exporte beim Namen rufen, transitiv — ein Schlüssel
// `selbsttest:` und `x.selbsttest` rufen in der eigenen Datei nicht. `genutzt(name)` fragt die Importeure (null: jeder Export).
const RUF = (n, fremd) => new RegExp(`(?<![\\w$${fremd ? "" : "."}])${n.replace(/\$/g, "\\$")}(?![\\w$]${fremd ? "" : "|\\s*:(?!:)"})`);
function exporteVon(z) {
    const ab = z.findIndex((l) => /^module\.exports = \{/.test(l));
    if (ab < 0) return null;
    const bis = z.findIndex((l, i) => i >= ab && /\}\s*;?\s*(\/\/.*)?$/.test(l) && (i > ab || /\{.*\}/.test(l)));
    const rumpf = z.slice(ab, bis + 1).join("\n").replace(/^module\.exports = \{/, "").replace(/\}\s*;?\s*(\/\/.*)?$/, "");
    const teile = [];
    let [tiefe, von] = [0, 0];
    for (let i = 0; i <= rumpf.length; i++) {
        const c = rumpf[i];
        if ("([{".includes(c || "_")) tiefe++;
        else if (")]}".includes(c || "_")) tiefe--;
        else if ((c === "," && !tiefe) || i === rumpf.length) teile.push(rumpf.slice(von, i).trim()) && (von = i + 1);
    }
    const ex = new Map();
    for (const t of teile.filter(Boolean)) {
        const m = /^([\w$]+)\s*(?::\s*([\s\S]*))?$/.exec(t);
        if (!m) return null;
        ex.set(m[1], m[2] == null ? m[1] : m[2]);
    }
    return { ab, bis, ex };
}
function bibliothekLeib(t, genutzt = null) {
    const z = ohneKommentare(t).split("\n"); // ein Kommentar ruft nicht (der EINE Stripper, scripts/lib/stamm.cjs)
    const ex = genutzt && exporteVon(z);
    const [fn, rest] = [new Map(), []];
    for (let i = 0; i < z.length; i++) {
        if (ex && i === ex.ab) {
            for (const [k, v] of ex.ex) if (genutzt(k)) rest.push(v);
            i = ex.bis;
            continue;
        }
        const m = /^(?:async\s+)?function\*?\s+([\w$]+)/.exec(z[i]);
        const haupt = /^if \(require\.main === module\)/.test(z[i]);
        if (!m && !haupt) {
            rest.push(z[i]);
            continue;
        }
        let j = i;
        while (j < z.length && z[j] !== "}") j++;
        if (m) fn.set(m[1], z.slice(i, j + 1).join("\n"));
        i = j;
    }
    const leib = [rest.join("\n")];
    for (let neu = true; neu; ) {
        neu = false;
        for (const [n, b] of fn)
            if (leib.some((l) => RUF(n).test(l))) {
                leib.push(b);
                fn.delete(n);
                neu = true;
            }
    }
    return leib.join("\n");
}
// die Leiber eines require-Graphen (Pfad → Text): der Kopf ganz, jede Bibliothek mit den Exporten, die ein anderer Leib beim
// Namen nennt (auch `boot.name`) — bis keiner mehr wächst
function leibDesGraphen(code) {
    const [kopf] = code.keys();
    let leib = new Map([...code].map(([f, t]) => [f, f === kopf ? t : ""]));
    for (let runde = 0; runde < 16; runde++) {
        const neu = new Map(
            [...code].map(([f, t]) => {
                if (f === kopf) return [f, t];
                const andere = [...leib].filter(([g]) => g !== f).map(([, l]) => l).join("\n");
                return [f, bibliothekLeib(t, (k) => RUF(k, true).test(andere))];
            })
        );
        if ([...neu].every(([f, l]) => l.length === leib.get(f).length)) return neu;
        leib = neu;
    }
    return new Map(code); // fail-closed: kein Fixpunkt → der ganze Text
}
function pfadeIm(code, oben) {
    const [dateien, ordner, endungen] = [new Set(), new Set(), new Set()];
    code = leibDesGraphen(code);
    // ein Pfad über eine Basis, die die Quelle nicht kennt (`path.join(SKRIPTE, "lib", "x.cjs")`, `join(root, "samen-core.js")`)
    // ist eine ENDUNG: jede Datei, die so endet, gilt gelesen (fail-closed) — nur ein Literal ohne Endung („text/html“) fällt
    const nimm = (p, von, gebaut = false) => {
        const rel = /^\.{1,2}\//.test(p) ? path.posix.join(path.posix.dirname(von), p) : p.replace(/^\/+/, "");
        const r = rel.replace(/\/+$/, "");
        const datei = /\.[A-Za-z0-9]+$/.test(r.split("/").pop()) && !p.endsWith("/");
        if (oben.has(r.split("/")[0])) (datei ? dateien : ordner).add(r);
        else if (!/^\.{0,2}$|^\.\.\//.test(r) && (datei || gebaut)) endungen.add(r);
    };
    for (const [f, t] of code) {
        if (/\.json$/.test(f)) continue; // ein geladenes JSON ist Datum: seine Pfade liest kein Code (es selbst steht in `code`)
        for (const m of t.matchAll(PFAD_LIT)) nimm(m[1], f);
        for (const m of t.matchAll(TPL_LIT)) nimm(m[1], f);
        for (const m of t.matchAll(JOIN_LIT)) nimm([...m[1].matchAll(/["']([\w@.-]+)["']/g)].map((x) => x[1]).join("/"), f, true); // prettier-ignore
    }
    return { dateien, ordner, endungen };
}
// LIEST DIE LINSE DIESE DATEI? (die EINE Regel für R6 und die Auswahl der vollen Batterie) → der Grund mit der Datei, oder null.
// Die Laufzeit package-lock und vendor/ liest jede; zz sind die geänderten Zeilen der Datei (die Glieder und Zeilen des Täters).
function liestDatei(a, f, zz = []) {
    const pf = a.pfade || { dateien: new Set(), ordner: new Set(), endungen: new Set() }; // eine Abhängigkeit ohne Pfade nennt keine
    if (/^(package-lock\.json|vendor\/)/.test(f) || a.code.has(f) || a.kerne.has(f) || a.text.includes(f)) return f;
    if (a.welt && LAUFZEIT_RE.test(f)) return `${f} (Laufzeit-Byte: die Seite der Linse lädt die Welt)`;
    if (a.stamm && /^stamm\//.test(f)) return `${f} (der Stamm: die Linse baut die Klasse)`;
    if (pf.dateien.has(f)) return `${f} (ihr Code nennt die Datei)`;
    const o = [...pf.ordner].find((d) => f.startsWith(d + "/"));
    if (o) return `${f} (ihr Code liest den Ordner ${o}/)`;
    const e = [...(pf.endungen || [])].find((x) => f === x || f.endsWith("/" + x) || f.startsWith(x + "/") || f.includes("/" + x + "/")); // prettier-ignore
    if (e) return `${f} (ihr Code baut den Pfad „…/${e}“)`;
    // die Glieder und Zeilen des Täters zählen nur in einem Ordner, den die Linse überhaupt liest (ihr Code, ihre Pfade, die
    // Laufzeit) — eine Kopie des Codes in cloud-post/ liest keine Linse
    const oben = new Set([...a.code.keys(), ...pf.dateien, ...pf.ordner].map((x) => x.split("/")[0]));
    const t =
        !/^(scripts|\.github)\/|\.md$/.test(f) &&
        (oben.has(f.split("/")[0]) || (a.welt && LAUFZEIT_RE.test(f))) &&
        zz
            .map((z) => (z.match(NAME_RE) || []).find((n) => a.namen.has(n)) || a.zeilen.find((l) => z.includes(l)))
            .find(Boolean);
    return t ? `${f} ändert „${t.slice(0, 60)}"` : null;
}
// läuft der Selbsttest dieses Aufrufs? { laeuft, grund } — der Grund nennt die Datei (die Laufzeit package-lock und vendor/
// weckt jeden)
function r6Urteil(b, kx, abh = r6Abhaengig) {
    const ja = (grund) => ({ laeuft: true, grund });
    if (kx.immer || !kx.diff) return ja(kx.immer || "kein Diff: " + kx.fehler);
    if (!kx.bekannt(b)) return ja("neuer Aufruf");
    const a = abh((/node\s+([\w./-]+\.c?js)/.exec(b) || [, ""])[1]);
    for (const [f, zz] of kx.diff) {
        const g = liestDatei(a, f, zz);
        if (g) return ja(g);
    }
    return { laeuft: false, grund: `${a.code.size} Dateien, ${a.kerne.size} Kerne, ${a.namen.size} Glieder, ${a.zeilen.length} Zeilen` }; // prettier-ignore
}
// der Schritt unter R6: jede &&-Kette mit einem Selbsttest (auch über `npm run`) wird gelesen; ein ruhender Selbsttest fällt
// aus seiner Kette, wo sein Begleiter (derselbe Aufruf ohne Schalter) mitfährt, sonst fährt R6_ZUSATZ ohne Schalter
function r6Text(text, skripte, urteil, bericht, tiefe = 0) {
    return String(text)
        .split("\n")
        .map((zeile) => {
            const roh = zeile.split("&&").map((x) => x.trim());
            const out = [];
            for (const b of roh) {
                const s = tiefe < 16 && skripte[(/^npm run ([\w:.-]+)$/.exec(b) || [])[1]];
                const neu = typeof s === "string" && r6Text(s, skripte, urteil, bericht, tiefe + 1);
                const [u, ohne] = neu || !SELBST_RE.test(b) ? [] : [urteil(b), b.replace(SELBST_RE, "")];
                const ruht = u && !u.laeuft && (roh.includes(ohne) || R6_ZUSATZ.test(b));
                if (u)
                    bericht.push(
                        `R6 ${ruht ? "ruht" : "läuft"}: ${b} — ${u.laeuft || ruht ? u.grund : "EIN Aufruf mit dem Hauptlauf"}`
                    );
                out.push(neu && neu !== s ? `( ${neu} )` : !ruht ? b : roh.includes(ohne) ? null : ohne);
            }
            const neu = out.filter((x) => x !== null).join(" && ");
            return neu === roh.join(" && ") ? zeile : neu;
        })
        .join("\n");
}
// ── DIE BATTERIE NACH BERÜHRTEM BUCH (pipeline-fluss-1): WELCHER SCHRITT LIEST WELCHE DATEI ──
// Die EINE Quelle ist der Schritt selbst: sein run-Text über package.json bis auf die Befehle, je `node <linse>` ihr require-Graph,
// die Kerne, durch die sie baut, ihr Welt-Tor (die Laufzeit-Bytes), ihr Stamm-Tor und die Pfade, die ihr Code nennt — dieselbe
// Regel `liestDatei`, mit der R6 je Selbsttest urteilt. Kein Schritt steht von Hand in einer Liste.
// die Schritte der vollen Batterie aus check.yml (der Kopf-Job fährt ohne npm ci: kein js-yaml) → [{ name, gruppe, run }]
function vollSchritte(yml) {
    const z = String(yml).replace(/\r/g, "").split("\n");
    const ab = z.findIndex((l) => /^ {4}voll:\s*$/.test(l));
    if (ab < 0) throw new Error("check.yml: kein Job voll");
    const bis = z.findIndex((l, i) => i > ab && /^ {4}[\w-]+:\s*$/.test(l));
    const out = [];
    let s = null;
    const wert = (v) => v.trim().replace(/^(["'])(.*)\1$/, "$2");
    for (let i = ab + 1; i < (bis < 0 ? z.length : bis); i++) {
        const m = /^( {12})- (?:(\w+):\s?(.*))?$/.exec(z[i]) || /^( {14})(\w+):\s?(.*)$/.exec(z[i]);
        if (!m) continue;
        if (m[0].startsWith("            - ")) out.push((s = {}));
        if (!s || !m[2]) continue;
        if (m[2] === "run" && /^[|>][-+]?$/.test(m[3].trim())) {
            const blk = [];
            for (; i + 1 < z.length && (/^ {15,}\S/.test(z[i + 1]) || !z[i + 1].trim()); i++) blk.push(z[i + 1]);
            while (blk.length && !blk[blk.length - 1].trim()) blk.pop();
            const tief = Math.min(...blk.filter((l) => l.trim()).map((l) => l.search(/\S/)));
            s.run = blk.map((l) => l.slice(tief)).join("\n") + "\n";
        } else s[m[2]] = wert(m[3]);
    }
    return out
        .filter((x) => x.run && /matrix\.gruppe == \d+/.test(x.if || ""))
        .map((x) => ({ name: x.name, gruppe: +/matrix\.gruppe == (\d+)/.exec(x.if)[1], run: x.run, shell: x.shell || null }));
}
// DIE WERKZEUGE DER SHELL, die nur lesen, was sie beim Namen tragen (tee schreibt, grep liest sein Log); jeder andere Befehl, der
// keine node-Linse ist, ist FREMD — sein Schritt fährt immer (fail-closed)
const SHELL_LEISE = /^(?:tee|grep|echo|test|cat|true|exit|\[)$/;
// liest der Schritt (run-Text) eine Datei des Diffs? → { liest: [{ datei, grund }], fremd: [befehl] }
function schrittLiest(run, skripte, diff, abh = r6Abhaengig) {
    const [liest, fremd] = [[], []];
    for (const b of befehle(run, skripte).flatMap((x) => x.split(/(?<!\|)\|(?!\|)/).map((y) => y.trim()))) {
        const roh = b.replace(/^(?:[A-Z_][A-Z0-9_]*=\S*\s+)+/, "");
        const node = /^node\s+(?:--\S+\s+)*([\w./-]+\.c?js)(?:\s+(.*))?$/.exec(roh);
        const worte = (node ? node[2] || "" : roh).split(/\s+/).filter(Boolean);
        if (!node && !SHELL_LEISE.test(worte[0] || "")) {
            fremd.push(b);
            continue;
        }
        const a = node && abh(node[1]);
        for (const [f, zz] of diff) {
            const grund = worte.includes(f) ? `${f} (der Befehl nennt sie)` : a && liestDatei(a, f, zz);
            if (grund) liest.push({ datei: f, grund: `${grund} — ${node ? node[1] : worte[0]}` });
        }
    }
    return { liest, fremd };
}
// DIE PIPELINE SELBST und die Bytes, die jede Linse trägt: berührt der Kopf sie, fährt die volle Batterie (Auftrag pipeline-fluss-1:
// index.html, stamm/dienst.js, die Pipeline) — dazu der require-Graph des Kopf-Richters und der Shell (`graph`, nie eine Liste)
const IMMER_VOLL = /^(?:index\.html|stamm\/dienst\.js|package(?:-lock)?\.json|\.github\/.*|spec\/ci\/.*)$/;
// DIE RAUCHPROBE: EIN Welt-Start (welt-boot), der an jedem Kopf fährt
const RAUCH = "npm run gate:welt-boot";
// die Auswahl eines Kopfs: { voll, grund, je: [{ name, gruppe, faehrt, grund }], ruhen: [gruppe] }. Eine Datei, die kein Schritt
// liest, deren Name aber im Code der Batterie steht (ein gebauter Pfad, den die Quelle nicht sieht), ist UNBEKANNT → voll.
const AUSWAHL_FEST = new WeakMap();
function auswahl({ schritte, skripte, diff, lies = liesPlatte, oben, memo = new Map() }) {
    const abh = (l) => memo.get(l) || memo.set(l, r6Abhaengig(l, lies, oben)).get(l);
    const voll = (grund) => ({ voll: true, grund, je: [], ruhen: [] });
    if (!diff || !diff.size) return voll("kein Diff");
    const fest = AUSWAHL_FEST.get(memo) || AUSWAHL_FEST.set(memo, {}).get(memo); // je Memo einmal: der Graph der Pipeline, der Text
    const rohr = (fest.rohr ||= new Set([...graph("scripts/ci-kopf.cjs", lies).keys(), ...graph("scripts/lib/ci-klasse.cjs", lies).keys()])); // prettier-ignore
    const hart = [...diff.keys()].find((f) => IMMER_VOLL.test(f) || rohr.has(f));
    if (hart) return voll(`${hart} (${rohr.has(hart) || /^(\.github|spec\/ci)\//.test(hart) ? "die Pipeline selbst" : "jede Linse trägt sie"})`);
    const je = schritte.map((s) => {
        const r = schrittLiest(s.run, skripte, diff, abh);
        // ein Schritt mit eigener Shell (der volle Playtest unter bash) läuft an der Auswahl-Shell vorbei: er fährt mit seiner Gruppe
        const rauch = s.run.trim() === RAUCH;
        const grund = rauch ? "die Rauchprobe (EIN Welt-Start)" : r.fremd.length ? `fremder Befehl „${r.fremd[0]}"` : r.liest.map((x) => x.grund)[0]; // prettier-ignore
        return { name: s.name, gruppe: s.gruppe, faehrt: Boolean(grund), grund: grund || "liest keine Datei des Kopfs", liest: r.liest }; // prettier-ignore
    });
    const gelesen = new Set(je.flatMap((x) => x.liest.map((l) => l.datei)));
    if (fest.n !== memo.size) [fest.text, fest.n] = [[...new Set([...memo.values()].flatMap((a) => [...a.code.values()]))].join("\n"), memo.size]; // prettier-ignore
    const allerText = fest.text;
    const unbekannt = [...diff.keys()].find((f) => {
        if (gelesen.has(f)) return false;
        const stamm = path.posix.basename(f).replace(/\.[^.]+$/, "");
        return stamm.length > 2 && new RegExp(`["'\`/]${stamm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(allerText);
    });
    if (unbekannt) return voll(`${unbekannt} unbekannt (kein Schritt liest sie, ihr Name steht im Code der Batterie)`);
    const fahren = new Set(je.filter((x) => x.faehrt).map((x) => x.gruppe));
    for (const x of je) if (!x.faehrt && schritte.find((s) => s.name === x.name).shell && fahren.has(x.gruppe)) (x.faehrt = true), (x.grund = "eigene Shell: fährt mit ihrer Gruppe"); // prettier-ignore
    const ruhen = [...new Set(je.map((x) => x.gruppe))].filter((g) => !fahren.has(g)).sort((a, b) => a - b);
    return { voll: false, grund: `${je.filter((x) => x.faehrt).length}/${je.length} Schritte`, je, ruhen };
}
// (SCHNITT B — die Zug-Stelle einer Wand, die der echt-Job auf der Karte UND die volle Batterie auf swiftshader trug — fiel mit
// w27-swift-raus: die GPU-Klasse fährt nur noch auf der Karte, jede Wand an GENAU einer Stelle, gate:ci-deckung (D) (K) (E).)
// als Shell: `node scripts/lib/ci-klasse.cjs <skript>` (check.yml `voll`)
if (require.main === module) {
    const [f, text, e] = [process.argv[2], ausDatei(process.argv[2]), process.env];
    const b = [];
    // DIE AUSWAHL (pipeline-fluss-1): der Kopf-Richter wählte je Gruppe (ci-kopf.cjs, `auswahl`); in einer fahrenden Gruppe ruht
    // hier jeder Schritt, der keine Datei des Diffs liest — dieselbe Regel `schrittLiest` über denselben Diff (r6Diff)
    if (e.CI_AUSWAHL === "an" && text.trim() !== RAUCH) {
        let r, n;
        try {
            const diff = r6Diff().diff;
            [r, n] = [schrittLiest(text, JSON.parse(ausDatei(path.join(ROOT, "package.json"))).scripts, diff), diff.size];
        } catch (x) {
            r = { fremd: [`die Auswahl liest nicht (${x.message.split("\n")[0]}) — der Schritt fährt`], liest: [] }; // fail-closed
        }
        if (!r.fremd.length && !r.liest.length) {
            console.log(`AUSWAHL ruht: der Schritt liest keine der ${n} Dateien des Kopfs gegen main`);
            process.exit(0);
        }
        console.log(`AUSWAHL fährt: ${r.fremd.length ? r.fremd[0] : r.liest[0].grund}`);
    }
    let kx;
    const kontext = () => {
        try {
            return r6Immer(e) ? { immer: r6Immer(e) } : r6Diff();
        } catch (x) {
            return { fehler: x.message.split("\n")[0] };
        }
    };
    fs.writeFileSync(
        f + ".r6",
        r6Text(
            text,
            JSON.parse(ausDatei(path.join(ROOT, "package.json"))).scripts,
            (x) => r6Urteil(x, (kx ||= kontext())),
            b
        )
    );
    if (b.length) console.log(b.join("\n"));
    process.exit(require("child_process").spawnSync("bash", ["-e", f + ".r6"], { stdio: "inherit" }).status ?? 1);
}

module.exports = {
    ROOT,
    befehle,
    vollSchritte,
    schrittLiest,
    auswahl,
    IMMER_VOLL,
    RAUCH,
    r6Diff,
    graph,
    obenOrdner,
    bibliothekLeib,
    leibDesGraphen,
    pfadeIm,
    liestDatei,
    GROSS_S,
    LAEUFER_PLAETZE,
    PULS_FRIST,
    PULS_S,
    pulsFristMin,
    klasseDesLaufs,
    ueber,
    R6_SHELL,
    r6Urteil,
    r6Abhaengig,
    r6Kerne,
    weltTueren,
    istWeltTor,
    LAUFZEIT_RE,
    r6Text,
    r6Immer,
};
