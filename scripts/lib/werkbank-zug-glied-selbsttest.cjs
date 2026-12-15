"use strict";
// werkbank-zug-glied-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): zugGliedSelbsttest · zugGliedLesen · zugKaltSelbsttest · zugGliedUrteil · zugKaltUrteil · kaltFrachtLaden
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, GIT_OHNE_HOLEN, PORT, STAMM_BUCH, TAUSCH_NAHT, TUER_HEISS, fs, gitKennung, gitRuf, path, root, tuerHeissSha, zugGanz } = WERKBANK_NAMEN; // prettier-ignore

// DIE GRIFFE EINES TAUSCHS MIT TEXTEN (rein; die EINE Ableitung für `/probe` und `tausch --aus`): je Datei der Texte ihr Kern des
// Manifests (dann tauscht der ganze Kern: Manifest und alle seine Skripte) oder sie selbst als Buch — jeder Griff nur einmal
function tauschArgs(texte, manifest) {
    const args = [];
    for (const d of Object.keys(texte || {}).filter((x) => x !== "cores.manifest.json")) {
        const z = (manifest || []).find((c) => c && Array.isArray(c.scripts) && c.scripts.includes(d));
        const arg = z ? { kern: z.id, dateien: ["cores.manifest.json", ...z.scripts] } : { datei: d, dateien: [d] };
        if (!args.some((x) => (x.kern || x.datei) === (arg.kern || arg.datei))) args.push(arg);
    }
    return args;
}
// DER FREMDE BLOB, DER LEBT (rein; huelle 7.12., Wort des Schöpfers „eigene dateien die macher in die welt und studio tauschen“):
// `tausch <datei> --aus <baum>` trägt die Blobs eines Machers in die Welt seiner Tür, und sie bleiben dort, bis er zurücktauscht
// (`--zurueck`), landet oder die Welt neu lädt. Wahr ist allein die Liste der Tausche seit dem Laden (`tauschSeitLaden`): je Datei
// ihr LETZTER Eintrag — trägt er `fremd`, lebt der Blob des Machers; jeder spätere Tausch derselben Datei (sein Rücktausch, die
// Folge, eine fremde Probe, die nicht auf ihn zurücktauscht) beendet ihn, ein Laden leert die Liste. Kein zweites Gedächtnis, das
// veralten kann. → [{ datei, autor, baum, blob, seitS, nr }]. Mutante „bleibt“: der erste fremde Eintrag gilt, was danach kam, nie
// DIE LANDUNG BEENDET IHN AUCH OHNE TAUSCH (huelle 7.12., c165e3456c an der 4851: siedlung-satz.js 0058827b landete, die Folge tauschte
// nicht — „die Welt trägt … schon“ —, und die Tür nannte ihn weiter FREMD): `linie(datei)` → der Blob am Kopf, dem die Welt jetzt folgt;
// ist er der getauschte, trägt die Welt die Linie
function fremdLebt(liste, jetzt = Date.now(), mutante = null, linie = () => null) {
    const letzt = new Map();
    for (const t of liste || []) if (mutante !== "bleibt" || !letzt.has(t.datei) || !(letzt.get(t.datei) || {}).fremd) letzt.set(t.datei, t); // prettier-ignore
    return [...letzt.values()].filter((t) => t && t.fremd && (mutante === "landet nie" || !t.blob || linie(t.datei) !== t.blob)).map((t) => ({ datei: t.datei, autor: t.autor, baum: t.fremd.baum || null, blob: String(t.blob || "").slice(0, 10), seitS: Math.round((jetzt - t.seit) / 1000), nr: t.nr, wurfVor: Number.isFinite(t.wurfVor) ? t.wurfVor : null })); // prettier-ignore
}
// DER EINE LEBENDE HALTER (schloss1 8.12.; Schöpfer: „wie konnte eine solche kollision entstehen … ins gedächnis oder in den brief des
// koordinators?“ — 14:08 nannte der Brief von patina2 stamm/stoff-material.js, während der Blob 55213231 von schnee3 an der 4496 lebte; die
// Tür nannte ihn nur als FREMD LEBT und tauschte darüber): eine Datei der Welt oder der Tür hat genau EINEN lebenden Halter. Ein Griff, der
// einen fremden lebenden Blob mit einem ANDEREN überschriebe, fällt am Beginn seines Akts beim Namen (Halter, Blob, seit wann, der Weg) —
// außer der Rufer übernimmt ihn ausdrücklich (`--auf <halter>`) oder ist die Folge (die Linie trägt einen gelandeten Kopf der Datei).
// Derselbe Blob überschreibt nichts. Band: Git LFS File Locking (docs/api/locking.md, 2017: jede geänderte Datei unter einer fremden Sperre
// hält den Push — 1 Halter je Datei, 0 stille Überschreibungen); Perforce `+l` (die zweite Öffnung fällt mit dem Namen des Halters).
// `lebend` [{ datei, autor, blob, seitS, baum, tuer? }] · `griff` [{ datei, blob }] (blob null: der Rufer schreibt, was die Linie trägt) →
// [Halter, die der Griff überschriebe]. Mutante „überschreibt“: der Rechner sieht keinen
function halterSperre(lebend, griff, autor, auf = [], mutante = null) {
    if (mutante === "überschreibt" || autor === "folge") return [];
    const frei = new Set([autor, ...auf].map((x) => String(x).toLowerCase()));
    const k8 = (x) => String(x || "").slice(0, 8);
    return (lebend || []).filter((h) => !frei.has(String(h.autor).toLowerCase()) && (griff || []).some((g) => g.datei === h.datei && !(g.blob && k8(g.blob) === k8(h.blob)))); // prettier-ignore
}
const halterSperreZeile = (h, port) =>
    `HALTER: ${h.map((x) => `${x.datei} ${String(x.blob).slice(0, 8)} lebt an :${port} von ${x.autor}${x.baum ? ` (Baum ${x.baum})` : ""} seit ${x.seitS >= 120 ? `${Math.round(x.seitS / 60)} min` : `${x.seitS} s`}`).join(" · ")} — dein Griff überschriebe ${h.length === 1 ? "seinen Blob" : "ihre Blobs"}, die Tür tauschte nichts; warte, bis ${[...new Set(h.map((x) => x.autor))].join(" und ")} landet oder zurücktauscht, oder übernimm beim Namen: \`--auf ${[...new Set(h.map((x) => x.autor))].join(",")}\``; // prettier-ignore
// was ein Griff an der Tür schreibt (rein; `/tausch`, `/probe`): der Tür-Weg seine Texte, `--aus` und die Probe ihre Texte, die Linie die
// Dateien ihres Kerns, ihrer Datei oder ihres Zugs; der Rücktausch eines Kerns nichts Fremdes (`zurueckDateien` nimmt nur, was dein letzter
// Tausch war), der Rücktausch einer Datei beim NAMEN aber die Linie über ihren Halter (platz1 9.12.: die Hand des Koordinators nahm mit
// `tausch … --zurueck` platz3s lebende Datei mit — der Name traf, nicht der Blob; ein Rücktausch fremder Blobs geht nur mit `--auf`).
// `blob(d, text)` rechnet erst, wenn ein Halter die Datei trägt → [{ datei, blob }]
function halterGriff(weg, b, manifest, traegt, blob, mutante = null) {
    if (weg !== "/tausch" && weg !== "/probe") return [];
    if (b.tuer) return Object.keys(b.tuer).filter(traegt).map((d) => ({ datei: d, blob: b.zurueck ? "platte" : tuerHeissSha(b.tuer[d]) }));
    if (b.zurueck) return b.datei && mutante !== "Rücktausch blind" ? [b.datei, ...(Array.isArray(b.mit) ? b.mit : [])].map((d) => String(d).replace(/\\/g, "/")).filter(traegt).map((d) => ({ datei: d, blob: null })) : []; // prettier-ignore
    if (b.texte) return Object.keys(b.texte).filter(traegt).map((d) => ({ datei: d, blob: blob(d, b.texte[d]) }));
    const von = (x) => (x.kern ? ((manifest || []).find((c) => c.id === x.kern) || {}).scripts || [] : x.datei ? [x.datei, ...(Array.isArray(x.mit) ? x.mit : [])] : []); // prettier-ignore
    return (Array.isArray(b.zug) ? b.zug : [b]).flatMap(von).filter(traegt).map((d) => ({ datei: d, blob: null }));
}
// ein Schritt eines Akts (`[Name, ms, das längste Stück des Haupt-Fadens]`): das Stück steht ab einer halben Sekunde dabei
const schrittText = ([s, ms, block]) => `${s} ${(ms / 1000).toFixed(1)} s${block >= 500 ? ` (Block ${(block / 1000).toFixed(1)} s)` : ""}`;
// die Zeile, die jeder Rufer über einer Antwort mit lebendem fremdem Blob sieht (die Tür zeigt es in JEDER Antwort, `fremd`)
const fremdZeile = (fremd, port) =>
    `FREMD LEBT an :${port}: ${fremd.map((f) => `${f.datei} ${f.blob.slice(0, 8)} von ${f.autor}${f.baum ? ` (Baum ${f.baum})` : ""} seit ${f.seitS >= 120 ? `${Math.round(f.seitS / 60)} min` : `${f.seitS} s`}`).join(" · ")} — die Welt trägt hier nicht die Linie; zurück: \`tausch <datei> --zurueck\` (ihr Autor) oder die nächste Landung der Datei`; // prettier-ignore
// DAS BILD UNTER FREMDEM TAUSCH (platz8 A134, Koordinator 15.12. 03:39: Akt 10237 urteilte an der 4496 über gelaende-core +104 MB und
// Bauten 0 von 623 eines ANDEREN Machers): ein Bild, das ein Autor nimmt, während ein anderer einen Blob an derselben Tür hält, zeigt
// fremden Code — es nennt rot, WESSEN Tausch es trägt, und sein Urteil zählt nicht (`bildBeleg` bucht es rot). Band: ANSI SQL-92 §4.28
// (READ COMMITTED: kein Lesen fremder ungebuchter Schreibe — 0 dirty reads); Folge und Laden tragen die Linie, nie fremden Code.
// `halter` = `lebendeHalter()` der Tür → [Halter eines anderen]. Mutante „blind“: der Rechner sieht keinen
function bildUnterFremd(halter, autor, mutante = null) {
    if (mutante === "blind" || !autor) return [];
    const frei = new Set(["folge", "laden", String(autor).toLowerCase()]);
    return (halter || []).filter((h) => h && h.autor && !frei.has(String(h.autor).toLowerCase()));
}
const bildUnterFremdZeile = (u, port) =>
    `ROT: BILD WÄHREND TAUSCH VON ${[...new Set(u.map((x) => x.autor))].join(" und ")} an :${port} (${u.map((x) => `${x.datei} ${String(x.blob || "").slice(0, 8)}`).join(" · ")}) — dieses Bild zeigt fremden Code, sein Urteil zählt nicht; blicke neu, wenn ${u.length === 1 ? "er" : "sie"} landet oder zurücktauscht`; // prettier-ignore
// DER WURF, DEN DIE SEITE SCHON TRUG (platz8 A134; Akt 7622 15.12. 02:41 an :4496: die Probe der Folge tauschte gelaende-core auf den
// Stand vor 2d9370d70a, der Leser stoff-material warf an `MOOS_KUPPE.zelle` NACH dem Namensraum, `hin.pop()` nahm das Buch aus dem
// Rücktausch — die Welt trug alten Kern + neuen Stoff 13 min bis Ladung 18, TREPPE 1 ANKUNFT HÄNGT): ein Wurf heißt nicht, dass die
// Seite das Buch nicht nahm. Das sagt `genommen` (die Texte, die `_buchTexte` im Wurf neu trägt; der Kern merkt sie, sobald sein
// Namensraum steht) — ein genommenes Buch geht mit zurück. Band: Mohan et al. 1992 (ARIES, ACM TODS 17(1) 94–162, Write-Ahead
// Logging: das Undo steht im Log, bevor die Änderung wirkt — 0 Änderungen ohne Undo). Mutante „Wurf nahm nichts“: die alte Lesart
const tauschNahm = (o, mutante = null) =>
    !!(o && Array.isArray(o.genommen) && o.genommen.length && !(mutante === "Wurf nahm nichts" && o.fehler));
// DER ZEUGE NACH DEM RÜCKTAUSCH (der Nerv): je Datei eines Kerns die Länge des Texts, den die Seite trägt (`ist`, null = nie
// getauscht), gegen die der Linie (`soll`) — ein Buch, das im Rücktausch fehlte, steht hier beim Namen. Mutante „Zeuge blind“
function rueckHalb(soll, ist, mutante = null) {
    if (mutante === "Zeuge blind") return [];
    return Object.keys(soll || {}).filter((d) => ist && ist[d] != null && ist[d] !== soll[d]);
}
// (platz8 A134, Akt 7667: der Zeuge schlug ohne Zahl, die Seite trug danach den Text der Linie) — die Zeile trägt je Datei Seite ↔ Soll
const rueckHalbZeile = (h, kopf, soll = null, ist = null) =>
    `NERV HALBER ZUG: nach dem Rücktausch trägt die Seite ${h.map((d) => (soll && ist ? `${d} (Seite ${ist[d]} ↔ Soll ${soll[d]} Zeichen, Soll = der getragene Stand der Tür)` : d)).join(", ")} nicht im Stand der Linie ${String(kopf || "").slice(0, 8)} (Länge des Texts) — ein Buch fehlte im Rücktausch (Täter scripts/lib/werkbank-starte.cjs /probe), die Folge tauscht es vorwärts`; // prettier-ignore
// was die Welt für den Beleg eines Bilds von DIESEM Autor trägt (rein; Abnahme-Buch, `landeAbnahme`): je Datei der letzte Tausch, wenn er
// seiner ist und einen Blob trägt — der Tausch eines anderen danach nimmt ihn aus dem Beleg (er sähe nicht mehr seinen Blob)
function traegtVon(tausch, autor) {
    const letzt = new Map();
    for (const t of tausch || []) letzt.set(t.datei, t);
    return Object.fromEntries([...letzt.values()].filter((t) => t.autor === autor && t.blob).map((t) => [t.datei, t.blob]));
}
// DER BAUM DER QUELLE (`--aus <baum>`): ein Pfad oder der Name eines Baums neben diesem (D:/omen/wt/<name>) — er muss ein git-Baum sein
function tauschAusBaum(baum, hier, da = fs.existsSync) {
    const w = String(baum || "").trim();
    if (!w || w === "." || w === path.basename(hier)) return hier;
    const p = path.isAbsolute(w) ? w : /[\\/]/.test(w) ? path.resolve(hier, w) : path.join(path.dirname(hier), w);
    // DER PFAD DES RUFERS AN EINEM ANDEREN GERÄT (platz6, A131; FUND 845aecb8a5): `entwurf integriere` trägt seinen Zug als `tausch … --aus
    // <eigener Pfad>` über die Hand an eine ferne Tür — dort rechnet er im Gast-Baum `gast-<baum>` (raum-halter `--gast`, werkbank-reflex-start
    // studioGastBaum), der den Diff des Rufers trägt; der Pfad des Rufers ist dort kein Baum, sein Gast ist dieser Baum
    const gast = /^([A-Za-z]:)?[\\/]/.test(w) ? `gast-${w.split(/[\\/]+/).filter(Boolean).pop()}` : null;
    if (gast && gast === path.basename(hier) && !da(path.join(p, ".git"))) return hier;
    if (!da(path.join(p, ".git"))) throw new Absage(`tausch --aus: „${w}“ ist kein Baum (${p} trägt kein .git) — ein Name neben ${path.basename(hier)} oder ein Pfad`); // prettier-ignore
    return p;
}
// (ankunft2, A23) DER MISCHSTAND EINES ZUGS (rein): was mit dem Zug lebt, ohne dass er es trägt — (a) eine Datei, die der eigene Baum
// gegenüber dem Kopf der Welt ändert (`baumAnders`) und die der Zug nicht trägt: die Welt liefe mit ihrer Linie neben dem neuen Rest
// (:4496 9.12. ≈ 18:18, phyto-wald.js und phyto-core.js aus dem Baum, stamm/vegetation-streu.js von der Linie, die Ankunft hing 127 s);
// (b) eine Datei eines Kerns des Zugs, die die Welt fremd von einem anderen Macher trägt — sie reist im Kern mit. Eine Datei, die die
// Welt schon als deinen Tausch trägt, ist kein Mischstand. → [Zeile]
function zugMischstand({ dateien = [], manifest = [], baumAnders = [], lebend = [], ich = null }) {
    const traegt = new Set(dateien);
    const letzt = new Map();
    for (const t of lebend || []) if (t && t.datei) letzt.set(t.datei, t);
    const tauschbar = (d) => STAMM_BUCH.test(d) || (manifest || []).some((c) => (c.scripts || []).includes(d));
    const aus = [];
    const eigenLebt = (d) => letzt.has(d) && letzt.get(d).autor === ich;
    const fehlt = baumAnders.filter((d) => tauschbar(d) && !traegt.has(d) && !eigenLebt(d));
    if (fehlt.length) aus.push(`MISCHSTAND (dein Baum): ${fehlt.join(", ")} weicht vom Kopf der Welt ab, der Zug trägt es nicht — die Welt liefe mit der Linie dort neben deinem Zug; trag es mit (\`tausch ${[...traegt].filter((d) => d !== "cores.manifest.json").concat(fehlt).join(" ")} --aus .\`)`); // prettier-ignore
    const kerne = (manifest || []).filter((c) => (c.scripts || []).some((d) => traegt.has(d)));
    for (const c of kerne)
        for (const d of c.scripts || []) {
            const t = letzt.get(d);
            if (traegt.has(d) || !t || t.autor === ich) continue;
            aus.push(`MISCHSTAND (fremd lebend): ${d} ${String(t.blob || "").slice(0, 8)} von ${t.autor} reist in deinem Kern ${c.id} mit — dein Zug wirkt über seinem Stand`); // prettier-ignore
        }
    return aus;
}
// (liest) die tauschbaren Dateien, die der Baum `quelle` SELBST änderte: seine Köpfe seit der Gabel vom Kopf der Welt (`weltKopf...HEAD`)
// und was er ungelandet trägt (`HEAD` gegen die Platte) — nie, was die Linie seit seiner Gabel bewegte (das trägt die Welt schon)
function baumAnders(quelle, weltKopf, manifest) {
    try {
        const git = (args) => require("child_process").execFileSync("git", ["-C", quelle, ...args], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }); // prettier-ignore
        const out = git(["diff", "--name-only", `${weltKopf || "HEAD"}...HEAD`]) + "\n" + git(["diff", "--name-only", "HEAD"]);
        return [...new Set(out.split(/\r?\n/).map((d) => d.trim()))].filter((d) => d && (STAMM_BUCH.test(d) || (manifest || []).some((c) => (c.scripts || []).includes(d))));
    } catch {
        return [];
    }
}
// (platz7, A23 Lauf 3) DAS GLIED EINES ZUGS (rein; OMEN 9.12. 17:10: platz5s Zug trug stamm/siedlung-verkehr.js mit der neuen Lesung
// `vc.leibAusscheren`, vehicle-core.js blieb im Baum — die Welt warf `leibAusscheren is not a function` 1036-mal, die Stadt stand ohne
// Verkehr, die Welt lud kalt). Ein GLIED ist eine Funktion, die ein Kern (Datei des Manifests) als `function N(` trägt und ausführt
// (`N: N` oder `N,` im Objekt der Ausfuhr) und die eine andere Datei als `.N` liest. Zwei Brüche, VOR der Tür beim Namen:
// `fehlt` — eine Datei des Zugs liest `.N` neu (ihre Fassung in der Welt liest es nicht), kein Kern der Welt nach dem Zug nennt N, ein Kern
// des Baums trägt und führt es aus → der Träger gehört in den Zug; `genommen` — ein Kern des Zugs nimmt ein ausgeführtes N, kein anderer
// Kern der Welt nach dem Zug trägt es, ein Leser (Datei der Welt außerhalb des Zugs oder eine des Zugs) liest `.N` noch.
// Quelle: ECMA-262 (2024) InitializeEnvironment — ResolveExport null → SyntaxError, BEVOR ein Modul-Körper läuft (0 Anweisungen).
const gliedEsc = (n) => String(n).replace(/\$/g, "\\$");
function gliedSicht(t, merk) {
    const s = String(t || "");
    if (merk && merk.has(s)) return merk.get(s);
    const alle = (re, i = 1) => new Set([...s.matchAll(re)].map((m) => m[i]));
    const v = {
        lesungen: alle(/\.([A-Za-z_][\w$]*)/g),
        defs: alle(/\bfunction\s+([A-Za-z_][\w$]*)\s*\(/g),
        aus: new Set([...alle(/(?:^|[^\w$.])([A-Za-z_][\w$]*)\s*:\s*\1(?![\w$])/g), ...alle(/^[ \t]*([A-Za-z_][\w$]*)[ \t]*,?[ \t]*$/gm)]),
        worte: alle(/[A-Za-z_$][\w$]*/g, 0),
    };
    if (merk) merk.set(s, v);
    return v;
}
// die Namen, an denen ein Glied reißen KANN (die Menge, die der Leser der Welt holt): neue Lesungen der Zug-Dateien, ausgeführte Funktionen,
// die ein Kern des Zugs nimmt → { neu, genommen }
function gliedKandidaten({ zug = {}, welt = {}, kerne = [] } = {}, merk = new Map()) {
    const K = new Set(kerne);
    const neu = new Set();
    const genommen = new Set();
    for (const d of Object.keys(zug)) {
        const alt = gliedSicht(welt[d], merk).lesungen;
        for (const n of gliedSicht(zug[d], merk).lesungen) if (!alt.has(n)) neu.add(n);
    }
    for (const c of Object.keys(zug)) {
        if (!K.has(c) || !welt[c]) continue;
        const a = gliedSicht(welt[c], merk);
        const z = gliedSicht(zug[c], merk);
        for (const n of a.defs) if (a.aus.has(n) && !z.worte.has(n)) genommen.add(n);
    }
    return { neu: [...neu], genommen: [...genommen] };
}
// → [{ art: "fehlt" | "genommen", glied, leser, zeile, traeger }]. Mutante „alt“: kein Urteil (der Zug erreicht die Tür, wie bis A23 Lauf 3)
// Die Kerne der Welt AUSSERHALB des Zugs gehen als Texte (`welt[c]`) oder als Namen ein, die der Leser der Welt mit git grep holt:
// `nennt` (das Wort steht dort) und `traegt` (`function N(` steht dort) — dieselbe Frage, ohne jeden Kern zu lesen
function zugGliedUrteil({ zug = {}, welt = {}, kerne = [], baum = {}, nennt = [], traegt = [], leser = [] } = {}, mutante = null) {
    if (mutante === "alt") return [];
    const merk = new Map();
    const K = new Set(kerne);
    const N = new Set(nennt);
    const T = new Set(traegt);
    for (const c of kerne) if (!(c in zug) && welt[c]) for (const w of gliedSicht(welt[c], merk).worte) N.add(w);
    for (const c of kerne) if (!(c in zug) && welt[c]) for (const w of gliedSicht(welt[c], merk).defs) T.add(w);
    const zugKerne = Object.keys(zug).filter((d) => K.has(d));
    const zeileVon = (t, n) => String(t || "").split(/\r?\n/).findIndex((l) => new RegExp(`\\.${gliedEsc(n)}(?![\\w$])`).test(l)) + 1; // prettier-ignore
    const { neu, genommen } = gliedKandidaten({ zug, welt, kerne }, merk);
    const aus = [];
    for (const n of neu) {
        if (N.has(n) || zugKerne.some((c) => gliedSicht(zug[c], merk).worte.has(n))) continue;
        const t = Object.keys(baum).find((c) => K.has(c) && !(c in zug) && gliedSicht(baum[c], merk).defs.has(n) && gliedSicht(baum[c], merk).aus.has(n)); // prettier-ignore
        const d = t && Object.keys(zug).find((x) => gliedSicht(zug[x], merk).lesungen.has(n) && !gliedSicht(welt[x], merk).lesungen.has(n)); // prettier-ignore
        if (d) aus.push({ art: "fehlt", glied: n, leser: d, zeile: zeileVon(zug[d], n), traeger: t });
    }
    for (const n of genommen) {
        const c = zugKerne.find((x) => welt[x] && gliedSicht(welt[x], merk).defs.has(n) && !gliedSicht(zug[x], merk).worte.has(n)); // prettier-ignore
        if (!c || T.has(n) || zugKerne.some((k) => k !== c && gliedSicht(zug[k], merk).defs.has(n))) continue;
        const re = new RegExp(`\\.${gliedEsc(n)}(?![\\w$])`);
        const l = (leser || []).find((x) => x && !(x.datei in zug) && x.datei !== c && re.test(x.text || "")) || Object.keys(zug).filter((d) => d !== c).map((d) => ({ datei: d, zeile: zeileVon(zug[d], n) })).find((x) => x.zeile > 0); // prettier-ignore
        if (l) aus.push({ art: "genommen", glied: n, leser: l.datei, zeile: l.zeile, traeger: c });
    }
    return aus;
}
const zugGliedText = (G) => G.map((g) => (g.art === "fehlt" ? `GLIED FEHLT: ${g.leser}:${g.zeile} liest .${g.glied}, kein Kern der Welt trägt es — ${g.traeger} deines Baums trägt es, der Zug nicht` : `GLIED GENOMMEN: ${g.traeger} nimmt ${g.glied}, ${g.leser}:${g.zeile} liest es noch`)).join(" · "); // prettier-ignore
// DER NERV DES GLIEDS (rein, an der Stelle, wo der Rufer den Zug freigibt): ein Zug, der mit reißendem Glied die Tür nimmt — Schwelle 0
// (ECMA-262: ein ungelöster Name, 0 Anweisungen laufen). → die Zeile des Bruchs oder null
const zugGliedNerv = ({ glied = [], frei = false, autor = "" } = {}) => (frei && glied.length ? `NERV GLIED: ${autor || "?"} — der Zug nimmt die Tür mit ${glied.length} reißendem Glied (${zugGliedText(glied).slice(0, 200)})` : null); // prettier-ignore
// (liest) die Texte, die das Urteil braucht: die Welt ist der Kopf der Welt mit den lebenden Blobs (`tausch`, der jüngste je Datei), der
// Baum die Platte von `quelle` oder der Kopf `baumRev`; git grep holt nur die Kerne, die einen Kandidaten nennen (-w, die Feinheit urteilt
// die reine Funktion). Ein Fehler des Lesens ist eine Absage, nie ein stilles Durchwinken
function zugGliedLesen({ texte = {}, weltKopf, manifest = [], quelle = null, baumRev = null, tausch = [] } = {}) {
    const t0 = Date.now();
    const sp = (cwd, args) => require("child_process").spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, windowsHide: true, env: { ...process.env, ...GIT_OHNE_HOLEN } }); // prettier-ignore
    const kerne = [...new Set((manifest || []).flatMap((c) => (c && c.scripts) || []).filter((d) => /\.m?js$/.test(d)))];
    const zug = Object.fromEntries(Object.entries(texte).filter(([d]) => /\.m?js$/.test(d)));
    const lebend = {};
    for (const t of tausch || []) if (t && t.datei && t.blob) lebend[t.datei] = t.blob;
    const zeig = (cwd, rev, d) => { const r = sp(cwd, ["show", `${rev}:${d}`]); return r.status === 0 ? r.stdout : ""; }; // prettier-ignore
    // die Texte der Welt aus dem stehenden Kern des Klons (kein Prozess je Tausch): der lebende Blob, sonst der Kopf der Welt
    const stapel = (ds) => {
        const K = require("./git-frage.cjs").gitFrageSync(root);
        return Object.fromEntries(ds.map((d) => [d, (K.inhalt(lebend[d] || `${weltKopf}:${d}`) || "").toString("utf8")]));
    };
    const weltText = (d) => stapel([d])[d] || "";
    const grep = (cwd, rev, args, pfade) => {
        const r = sp(cwd, ["grep", ...args, ...(rev ? [rev] : []), "--", ...pfade]);
        if (r.status > 1) throw new Absage(`tausch: das Glied des Zugs ließ sich nicht prüfen (git grep an ${rev || cwd}: ${String(r.stderr || "").trim().slice(0, 160)}) — keine Tür genommen`); // prettier-ignore
        return String(r.stdout || "").split(/\r?\n/).filter(Boolean).map((z) => (rev && z.startsWith(rev + ":") ? z.slice(rev.length + 1) : z)); // prettier-ignore
    };
    // die Kerne außerhalb des Zugs: ein lebender Blob geht als Text ein (wenige), der Rest als Namen aus git grep am Kopf der Welt
    const aussen = kerne.filter((d) => !(d in zug));
    const welt = stapel([...Object.keys(zug), ...aussen.filter((d) => lebend[d])]);
    const { neu, genommen } = gliedKandidaten({ zug, welt, kerne });
    const fest = aussen.filter((d) => !lebend[d]);
    const def = (l) => `function[[:space:]]+(${l.map(gliedEsc).join("|")})[[:space:]]*\\(`;
    const namenAus = (zeilen) => [...new Set(zeilen.map((z) => /([A-Za-z_$][\w$]*)\s*\(?$/.exec(z.split(":").pop().trim())).filter(Boolean).map((m) => m[1]))]; // prettier-ignore
    const baum = {};
    const leser = [];
    // fehlt: nur, was ein Kern des Baums als Funktion trägt, kann fehlen — erst der Baum, dann die Welt für die wenigen Namen
    const traeger = {}; // Name → die Kerne des Baums, die `function N(` tragen (EIN grep, -o mit Datei)
    if (neu.length && (quelle || baumRev))
        for (const z of grep(quelle || root, baumRev, ["-o", "-E", def(neu)], aussen)) {
            const i = z.lastIndexOf(":");
            const [n] = namenAus([z.slice(i + 1)]);
            if (n) (traeger[n] = traeger[n] || new Set()).add(z.slice(0, i));
        }
    const neuDef = Object.keys(traeger);
    const tBaum = Date.now();
    const frag = [...new Set([...neuDef, ...genommen])];
    // EIN grep am Kopf der Welt über Bücher und Kerne: die Zeilen der Kerne nennen (`nennt`) und tragen (`traegt`), die Zeilen mit `.N` lesen
    const nenntS = new Set();
    const traegtS = new Set();
    const festS = new Set(fest);
    if (frag.length)
        for (const z of grep(root, weltKopf, ["-n", "-w", "-E", frag.map(gliedEsc).join("|")], [...(genommen.length ? ["stamm/*.js"] : []), ...fest])) {
            const m = /^([^:]+):(\d+):(.*)$/.exec(z);
            if (!m) continue;
            for (const n of frag) {
                if (!new RegExp(`(^|[^\\w$])${gliedEsc(n)}(?![\\w$])`).test(m[3])) continue;
                if (festS.has(m[1])) nenntS.add(n);
                if (festS.has(m[1]) && new RegExp(`\\bfunction\\s+${gliedEsc(n)}\\s*\\(`).test(m[3])) traegtS.add(n);
                if (genommen.includes(n)) leser.push({ datei: m[1], zeile: +m[2], text: m[3] });
            }
        }
    const nennt = [...nenntS];
    const tWelt = Date.now();
    const traegt = [...traegtS];
    for (const d of new Set(neuDef.filter((n) => !nenntS.has(n)).flatMap((n) => [...traeger[n]])))
        baum[d] = baumRev ? zeig(root, baumRev, d) : fs.readFileSync(path.join(quelle, d), "utf8");
    return { zug, welt, kerne, baum, nennt, traegt, leser, namen: neu.length + genommen.length, ms: Date.now() - t0, teile: `Baum ${tBaum - t0} · Welt ${tWelt - tBaum} · Träger ${Date.now() - tWelt} ms` };
}
// der Selbsttest (`tausch --aus --selbsttest`): der Fall 17:10 nachgestellt (rein), das genommene Glied, eine fremde Lesung (`.clamp` einer
// inneren Funktion) als Gegenprobe, der Nerv; dann an echten Köpfen: c843f095c4 (leibAusscheren) ohne seinen Kern und rückwärts, und die
// gelandeten Züge der Linie als Gegenprobe (eine Absage dort ist falsch). Mutante „alt“ (kein Urteil)
function zugGliedSelbsttest(mutante = null, { linie = 0 } = {}) {
    const f = [];
    const info = [];
    const K = ["vehicle-core.js"];
    const vAlt = "(function () {\n    function alt() {}\n    function clamp(x) { return x; }\n    return {\n        alt: alt,\n    };\n})();\n";
    const vNeu = vAlt.replace("    return {", "    function leibAusscheren(l, k) {}\n    return {\n        leibAusscheren: leibAusscheren,");
    const bAlt = "const a = vc.alt();\n";
    const bNeu = bAlt + "const b = vc.leibAusscheren(w, k);\n";
    const G1 = zugGliedUrteil({ zug: { "stamm/siedlung-verkehr.js": bNeu }, welt: { "stamm/siedlung-verkehr.js": bAlt, "vehicle-core.js": vAlt }, kerne: K, baum: { "vehicle-core.js": vNeu } }, mutante); // prettier-ignore
    if (G1.length !== 1 || G1[0].art !== "fehlt" || G1[0].glied !== "leibAusscheren" || G1[0].zeile !== 2 || G1[0].traeger !== "vehicle-core.js") f.push(`der Fall 17:10 (Buch ohne Kern): ${JSON.stringify(G1)} — Soll GLIED FEHLT leibAusscheren, Leser :2, Träger vehicle-core.js`); // prettier-ignore
    if (zugGliedUrteil({ zug: { "stamm/siedlung-verkehr.js": bNeu, "vehicle-core.js": vNeu }, welt: { "stamm/siedlung-verkehr.js": bAlt, "vehicle-core.js": vAlt }, kerne: K, baum: { "vehicle-core.js": vNeu } }, mutante).length) f.push("der ganze Zug (Buch mit Kern) reißt"); // prettier-ignore
    const G2 = zugGliedUrteil({ zug: { "vehicle-core.js": vAlt }, welt: { "vehicle-core.js": vNeu }, kerne: K, leser: [{ datei: "stamm/siedlung-verkehr.js", zeile: 2989, text: "        return vc.leibAusscheren(W, k);" }] }, mutante); // prettier-ignore
    if (G2.length !== 1 || G2[0].art !== "genommen" || G2[0].leser !== "stamm/siedlung-verkehr.js" || G2[0].zeile !== 2989) f.push(`das genommene Glied (Kern zurück, Buch liest): ${JSON.stringify(G2)} — Soll GLIED GENOMMEN leibAusscheren, Leser :2989`); // prettier-ignore
    const fremd = zugGliedUrteil({ zug: { "stamm/x.js": "y.clamp(1);\n" }, welt: { "stamm/x.js": "", "vehicle-core.js": vAlt.replace(/clamp/g, "klemm") }, kerne: K, baum: { "vehicle-core.js": vAlt } }); // prettier-ignore
    if (fremd.length) f.push(`die fremde Lesung .clamp (innere Funktion, nicht ausgeführt) reißt: ${JSON.stringify(fremd)}`);
    if (!zugGliedNerv({ glied: [{ art: "fehlt", glied: "x", leser: "a", zeile: 1, traeger: "b" }], frei: true, autor: "platz5" })) f.push("der Nerv schweigt am freigegebenen Zug mit reißendem Glied"); // prettier-ignore
    if (zugGliedNerv({ glied: [], frei: true }) || zugGliedNerv({ glied: [{ glied: "x" }], frei: false })) f.push("der Nerv feuert ohne Bruch");
    if (mutante) return f;
    // an echten Köpfen: der Kopf, der leibAusscheren brachte — sein Buch allein gegen seinen Vater, und sein Kern zurück gegen ihn selbst
    const H = "c843f095c4";
    const da = (r) => !!gitKennung(`${r}^{commit}`);
    const man = (r) => { try { return JSON.parse(gitRuf("show", `${r}:cores.manifest.json`).stdout); } catch { return []; } }; // prettier-ignore
    if (da(H)) {
        const t = (r, d) => ({ [d]: gitRuf("show", `${r}:${d}`).stdout });
        const R1 = zugGliedLesen({ texte: t(H, "stamm/siedlung-verkehr.js"), weltKopf: `${H}^`, manifest: man(H), baumRev: H });
        const E1 = zugGliedUrteil(R1);
        if (!E1.some((g) => g.art === "fehlt" && g.glied === "leibAusscheren" && g.traeger === "vehicle-core.js")) f.push(`echt ${H} (Buch ohne Kern): ${zugGliedText(E1) || "still"} — Soll GLIED FEHLT leibAusscheren`); // prettier-ignore
        const R2 = zugGliedLesen({ texte: t(`${H}^`, "vehicle-core.js"), weltKopf: H, manifest: man(H) });
        const E2 = zugGliedUrteil(R2);
        if (!E2.some((g) => g.art === "genommen" && g.glied === "leibAusscheren" && g.leser === "stamm/siedlung-verkehr.js")) f.push(`echt ${H} (Kern zurück): ${zugGliedText(E2) || "still"} — Soll GLIED GENOMMEN leibAusscheren`); // prettier-ignore
        info.push(`echt ${H}: Buch ohne Kern → ${E1.length} (${R1.ms} ms: ${R1.teile}) · Kern zurück → ${E2.length} (${R2.ms} ms: ${R2.teile})`);
    } else info.push(`echt ${H}: Kopf fehlt in diesem Klon — übersprungen`);
    // die Gegenprobe: jeder gelandete Kopf der Linie, der Bücher oder Kerne trägt, ist ein ganzer Zug — eine Absage dort ist falsch
    if (linie > 0) {
        const koepfe = gitRuf("log", "--format=%H", "-n", String(linie * 3), "origin/welt", "--", "stamm/*.js", "*-core.js", "*.js").stdout.split(/\r?\n/).filter(Boolean); // prettier-ignore
        let n = 0;
        let falsch = 0;
        let msMax = 0;
        for (const k of koepfe) {
            if (n >= linie) break;
            const M = man(k);
            const kern = new Set(M.flatMap((c) => c.scripts || []));
            const ds = gitRuf("diff", "--name-only", "--diff-filter=M", `${k}^`, k).stdout.split(/\r?\n/).filter((d) => d && (STAMM_BUCH.test(d) || kern.has(d))); // prettier-ignore
            if (!ds.length) continue;
            n++;
            const R = zugGliedLesen({ texte: Object.fromEntries(ds.map((d) => [d, gitRuf("show", `${k}:${d}`).stdout])), weltKopf: `${k}^`, manifest: M, baumRev: k }); // prettier-ignore
            const E = zugGliedUrteil(R);
            msMax = Math.max(msMax, R.ms);
            if (E.length) {
                falsch++;
                f.push(`Gegenprobe ${k.slice(0, 10)} (${ds.length} Dateien): ${zugGliedText(E).slice(0, 240)}`);
            }
        }
        info.push(`Gegenprobe Linie: ${n} gelandete Züge, falsche Absagen ${falsch}, Lesen höchstens ${msMax} ms`);
    }
    return mutante ? f : Object.assign(f, { info });
}
// DIE KALTE FRACHT (werk29; Wort des Schöpfers: „was nicht heiß tauscht, ist eine fehlende Fähigkeit — bauen, nicht umgehen“, DENKWEISE
// Satz 8: „nach einem SPRUNG … eines getauschten Buchs steht die Welt im ersten Bild so, wie sie dort kalt geladen stünde“). Bis hier
// endete ein Tausch, der nicht heiß ging, auf drei Wegen falsch: `tausch --aus` sagte nein („ein Blob aus dem Baum lädt die geteilte Welt
// nie neu“), die Seite lud sich mitten im Tausch selbst (8.12., Akte 2080 · 2125 · 2158 an der 4496: `_kernWeltAmOrt` → WELT-WECHSEL brach
// → `location.reload`) und kam OHNE die Blobs des Tauschs an, oder die Probe sagte „getauscht nichts“ — fell2 (foundry-core.js, Kern mit
// 22 Top-Level-Bindungen) konnte nie landen. Jetzt lädt ein Tausch, der nicht heiß geht, die Welt EINMAL kalt mit GENAU seinen Blobs: der
// Seiten-Server der Tür liefert je Datei die Fracht statt der Linie (`kaltFrachtWandle`, der Haken `wandle` des EINEN Statik-Servers),
// solange die Linie die Datei nicht bewegt; die Antwort nennt „kalt: Grund“, die Ladung steht im Buch der Ladungen, das Abnahme-Buch trägt
// den Beleg wie nach jedem Tausch. Band: Vite HMR — ein Update ohne accept-Grenze lädt die Seite GANZ und mit dem neuen Stand („[vite]
// page reload <datei>“); Unreal Live Coding — ein Patch, der Layouts ändert, verlangt den Neustart und sagt es beim Namen; Erlang/OTP —
// Austausch je Modul, nie je Anwendung (darum `--zurueck` je DATEI, `zurueckDateien`). Die Fracht fällt beim Namen: mit einer Heilung
// (ein fremder Blob kann der Täter sein, wie die Geschichte), sobald die Linie die Datei bewegt (die Linie gewinnt), mit dem heißen
// Tausch oder dem Rücktausch derselben Datei.
// DAS GESETZ DER BINDUNGEN (rein, EINE Zählung für Studio und Tür): die Top-Level-Bindungen eines Skripts (const · let · class am
// Zeilenanfang) — ein zweites Laden bindet sie nicht neu, das Buch lädt nur kalt
const topLevelBindungen = (text) => (String(text || "").match(/^(?:const|let|class) /gm) || []).length;
// DER KALTE WEG VORAB (werk29, Koordinator 02:5x nach Akt 2169: foundry-core.js mit 22 Bindungen versuchte erst heiß, warf im Abschied
// der Welt und endete mit exit 1): je Text des Tauschs eine Datei eines KERNS (Zeile des Manifests) mit Top-Level-Bindungen → der Grund,
// und der heiße Weg fällt ganz aus. Ein Buch des Stamms trägt sie immer (76 von 76) — `stammTausch` bindet sie selbst, es bleibt heiß
// → „<datei>: n Top-Level-Bindungen …“ | null
function kaltVorab(texte, manifest) {
    const kern = (d) => (manifest || []).some((c) => c && Array.isArray(c.scripts) && c.scripts.includes(d));
    const k = Object.entries(texte || {}).filter(([d, t]) => /\.m?js$/.test(d) && kern(d) && topLevelBindungen(t) > 0);
    return k.length ? k.map(([d, t]) => `${d}: ${topLevelBindungen(t)} Top-Level-Bindungen (const · let · class) — ein zweites Laden bindet sie nicht neu`).join(" · ") : null; // prettier-ignore
}
// (ankunft2, A23 Lauf 2) DAS URTEIL DES KALTEN WEGS VOR DER TÜR (rein; OMEN 9.12. 18:56: platz2s Zug trug worlds/fachwerk/fachwerk.js — eine
// Studio-Seite, die die Welt-Seite nie lädt — neben fünf Kernen, die Seite brach an ihr, der Rücktausch der Kerne brach mit, die OMEN lud
// kalt, vier Macher verloren die Tür). Je Datei des Zugs EINE Antwort aus den Regeln, die Tür und Seite fragen, für Rufer UND Tür:
// `fremd` — eine Seite unter worlds/, die die Welt-Seite nicht lädt (`weltStudioSeiten`): sie gehört dem Reiter ihres Studios, nie dem Zug der
// Welt; `kalt` — die Naht (`kaltBuecher`), ein Kern mit Bindungen auf oberster Ebene (`kaltVorab`), eine Studio-Seite der Welt ohne den
// Vertrag `__seitenTausch` (`_seitenTeilTausch` lädt sie laut neu). Ein kalter Zug geht nur mit dem Wort des Rufers (`--kalt`).
// Quelle: Erlang/OTP code:soft_purge/1 (2024) — false, solange ein Prozess alten Code fährt, 0 getötete Prozesse; erst code:purge/1 tötet.
// → { kalt: [{ datei, grund }], fremd: [{ datei, grund }] }. Mutante „alt“: das Urteil bis A23 (kein Rufer sah den kalten Weg vor der Tür)
// (A120) `seite` trägt auch die Module der Welt (`weltStudioSeiten(html, lies)`): ein Bauer, den ein Buch beim Pfad lädt, ist Seite, und
// sein Text mit `export` tauscht die Brücke als Modul (`_seitenModul`) — bis hier reiste er als „dient“ in der Fracht unter umgeschriebener
// Adresse im Buch (A103), und allein kam er nie an. Mutante „modul“: ein Modul ohne Vertrag heißt kalt (das Urteil bis A120)
// (A136) ein Zug an `startEternalLoop` ist heiß: die Naht des Tauschs legt den Takt neu aus, sobald sich sein Text ändert
// (stamm/studio-bruecke.js `taktNeu`) — das Kalt-Urteil des Boot-Abschlusses (23df09cb56) fiel dafür beim Namen
function zugKaltUrteil({ dateien = [], texte = {}, manifest = [], naht = [], seite = [], teil = [] } = {}, mutante = null) {
    const kalt = [];
    const fremd = [];
    if (mutante === "alt") return { kalt, fremd };
    const ungeladen = [];
    for (const d of dateien) {
        const t = texte[d];
        if (d === "cores.manifest.json") continue;
        if (naht.includes(d)) kalt.push({ datei: d, grund: "die Naht des Tauschs selbst (stamm/studio-bruecke.js stammTausch)" });
        else if (typeof t === "string" && kaltVorab({ [d]: t }, manifest)) kalt.push({ datei: d, grund: `${topLevelBindungen(t)} Top-Level-Bindungen (const · let · class) — ein zweites Laden bindet sie nicht neu` }); // prettier-ignore
        else if (/^worlds\//.test(d) && teil.some((re) => re.test(d))) {
            if (!seite.includes(d)) ungeladen.push(d);
            // (A120) ein Modul der Seite (`export` auf oberster Ebene) tauscht die Brücke als Modul (`_seitenModul`), ohne den Vertrag
            else if (typeof t === "string" && !t.includes("__seitenTausch") && (mutante === "modul" || !/^export\s/m.test(t))) kalt.push({ datei: d, grund: "eine Seite der Welt ohne den Vertrag des Tauschs (`__seitenTausch`) — sie lädt die Welt laut neu" }); // prettier-ignore
        }
    }
    for (const d of ungeladen) fremd.push({ datei: d, grund: "die Welt-Seite lädt sie nicht, weder als Skript noch als Modul eines ihrer Bücher — sie gehört dem Reiter ihres Studios (`studio <name> sieh`), nie dem Zug der Welt" }); // prettier-ignore
    return { kalt, fremd };
}
// (A120) LIEST DIE WELT DIESE DATEI? (rein; Leser `kopfOhneWelt`, `landeNurStudio`) — ein Buch (kein worlds/) nennt sie beim Pfad, oder ein
// Modul, das die Welt liest, importiert sie relativ (der Bruder des Bauers). `buecher` = { pfad: text }, ein nicht aufzählbares `lies(d)`
// holt die Module dazu. Bis hier fragte `dienLeser` nur den Pfad im Buch, der Bruder hieß Studio
function weltLiest(pfad, buecher = {}) {
    const lies = (d) => (buecher[d] !== undefined ? buecher[d] : typeof buecher.lies === "function" ? buecher.lies(d) : null);
    const mod = [];
    for (const [x, t] of Object.entries(buecher)) if (!/^worlds\//.test(x) && typeof t === "string") for (const m of t.matchAll(/["'`](worlds\/[\w/.-]+\.m?js)["'`]/g)) if (!mod.includes(m[1])) mod.push(m[1]); // prettier-ignore
    for (let i = 0; i < mod.length && !mod.includes(pfad); i++) for (const m of String(lies(mod[i]) || "").matchAll(/(?:\bfrom|\bimport)\s*\(?\s*["'](\.\.?\/[\w/.-]+\.m?js)["']/g)) { const q = path.posix.join(path.posix.dirname(mod[i]), m[1]); if (!mod.includes(q)) mod.push(q); } // prettier-ignore
    return mod.includes(pfad);
}
const zugKaltText = (l) => l.map((x) => `${x.datei}: ${x.grund}`).join(" · ");
// SAGT DIE SEITE ERST IM AKT „NEU LADEN“ (rein, beide Wege der Tür: `/tausch` mit Texten und der Zug am Kopf der Welt): mit dem Wort des
// Rufers, für die Folge (die Linie), auf dem Weg zurück oder nach dem Selbst-Laden der Seite lädt die Tür kalt („kalt“); sonst fällt der
// Zug ganz, samt dem Buch, das nein sagte („faellt“) — ohne „neu laden“ nichts (null). Mutante „alt“: jedes „neu laden“ lud die Welt
function kaltImAkt({ neuLaden = null, selbst = false, wort = false, zurueck = false, autor = "" } = {}, mutante = null) {
    if (selbst) return "kalt";
    if (!neuLaden) return null;
    return mutante === "alt" || wort || zurueck || autor === "folge" ? "kalt" : "faellt";
}
// DER NERV DES KALTEN WEGS (rein, an der Stelle, wo die Tür `kalt` setzt und `kaltTauschen` ruft): eine Ladung der geteilten Welt, die der
// Rufer weder sagte (`wort`) noch die der Rückweg eines gefallenen Zugs erzwingt (`faellt`) noch die Seite selbst schon tat (`selbst`) —
// Schwelle 0 (soft_purge: kein Abbruch ohne das ausdrückliche purge). → die Zeile des Bruchs oder null
function kaltOhneWortNerv({ kalt = null, wort = false, faellt = null, selbst = false, zurueck = false, autor = "" } = {}) {
    if (!kalt || wort || faellt || selbst || zurueck || autor === "folge") return null;
    return `NERV KALT OHNE WORT: ${autor || "?"} — die Tür lüde die geteilte Welt kalt (${String(kalt).slice(0, 200)}), ohne dass der Rufer \`--kalt\` sagte`;
}
// WELCHEN CODE DIE TÜR TRÄGT (rein; Koordinator 9.12. 19:3x: „/akt und die Meister-Ansicht nennen den Kopf, den der Tür-Code trägt, und ob
// die Linie an Tür-Dateien neuer ist“ — er las die Türen bei 4402900f18, sie trugen längst b454864735): der Kopf ihres Codes (`boot.kopf`), der
// Kopf der Welt (`welt.kopf`, dem die Folge ihren Baum nachzieht) und die Werkzeug-Dateien dazwischen (werkbank.cjs, scripts/lib ohne die
// heißen Wege, dieselbe Menge wie `werkzeugStempel`). Quelle: Kubernetes Deployment (2024) `status.observedGeneration` gegen
// `metadata.generation` — der Status nennt beide, erst die Gleichheit heißt „ausgerollt“. → { kopf, linie, werkzeug, neuer, griff, zeile }
function tuerCodeStand({ kopf = null, linie = null, geaendert = [], heiss = [], port = PORT } = {}, mutante = null) {
    const k10 = (x) => (x ? String(x).slice(0, 10) : null);
    const werkzeug = (geaendert || []).filter((d) => /^scripts\/(werkbank\.cjs|lib\/[\w.-]+\.cjs)$/.test(d) && !heiss.includes(d));
    const neuer = mutante !== "blind" && !!kopf && !!linie && werkzeug.length > 0;
    const griff = neuer ? `node scripts/werkbank.cjs uebergabe --port ${port}` : null;
    const zeile = !kopf ? `TÜR-CODE an :${port}: die Tür nennt keinen Kopf ihres Codes (älter als die Übergabe) — \`node scripts/werkbank.cjs uebergabe --port ${port}\` nennt, ob sie sich ohne Laden übergibt` : neuer ? `TÜR-CODE ÄLTER an :${port}: die Tür trägt Kopf ${k10(kopf)}, die Linie der Welt ${k10(linie)} ändert ihr Werkzeug (${werkzeug.slice(0, 4).join(", ")}${werkzeug.length > 4 ? ` … ${werkzeug.length}` : ""}) — Übergabe ohne Laden: \`${griff}\` (die Folge fährt sie nach jeder Landung ihres Werkzeugs)` : null; // prettier-ignore
    return { kopf: k10(kopf), linie: k10(linie), werkzeug, neuer, griff, zeile };
}
// DIE LESUNG DER LINIE (rein; A65, Koordinator 12.12. 06:40: die OMEN-Tür stand 42 min an 24249ef081, drei Köpfe hinter der Linie, `neuer`
// false und kein Wort): der Blick der Tür auf die Linie ist ein GEDÄCHTNIS, sein Schlüssel trägt die Zeit der Lesung (`gelesen`, die Folge
// meldet sie je Takt an `/weltkopf`). Kubernetes (kubelet 10 s, node-monitor-grace-period 40 s): ein Bericht gilt 4 Takte, danach heißt
// der Status Unknown, nie Ready — hier Schwelle max(60 s, 4 × Takt). Eine Tür, an der sich nie eine Folge meldete (`geteilt` false, nie
// gelesen), folgt nicht und sagt es in `folgt`, ohne Banner. → { gelesen, alterS, schwelleS, linie, folgt, still, zeile }
function linieLesung({ gelesen = null, linie = null, welt = null, takt = null, geteilt = false, t0 = null, port = PORT, jetzt = Date.now() } = {}, mutante = null) {
    const schwelleS = Math.max(60, 4 * (Number(takt) > 0 ? Number(takt) : 15));
    const seit = Number.isFinite(gelesen) ? gelesen : geteilt && Number.isFinite(t0) ? t0 : null;
    const alterS = seit == null ? null : Math.max(0, Math.round((jetzt - seit) / 1000));
    const still = mutante !== "blind" && alterS != null && alterS > schwelleS;
    // DER STOSS ERST, WENN DIE FOLGE STEHT (platz5 A134, 14.12.: sieben Stöße 12:45–13:52 an :4496, Lesung → Stoß 62–72 s, jedes Mal
    // lebte die Folge, ein langsames Holen nach einer Landung hielt sie): Kubernetes node-lifecycle (2024) — erst NotReady (die Zeile
    // der Kachel), die Räumung erst nach pod-eviction-timeout; hier der Stoß an den Koordinator erst, wenn zwei Schwellen verstrichen
    const stoss = still && mutante !== "stoss am Rand" ? alterS > 2 * schwelleS : still;
    const uhr = (t) => new Date(t).toTimeString().slice(0, 8);
    const k10 = (x) => (x ? String(x).slice(0, 10) : "?");
    const folgt = seit == null ? "nie — keine Folge meldete sich an dieser Tür" : still ? "steht" : "ja";
    const zeile = !still ? null : `LINIE UNGELESEN an :${port}: ${Number.isFinite(gelesen) ? `die letzte Lesung der Linie war ${uhr(gelesen)} (Linie ${k10(linie)})` : `seit dem Start ${uhr(seit)} las keine Folge die Linie`}, älter als ${schwelleS} s — die Welt steht an ${k10(welt)}, ob die Linie weiter ist, weiß die Tür nicht; die Folge an diesem Gerät: \`node scripts/werkbank.cjs folge --von origin/welt\``; // prettier-ignore
    return { gelesen: Number.isFinite(gelesen) ? new Date(gelesen).toISOString() : null, alterS, schwelleS, linie: linie ? k10(linie) : null, folgt, still, stoss, zeile };
}
// (rein) DER ÜBERGANG DER LESUNG: `vorher` der Schlüssel des letzten Stillstands (null = frisch), `L` die Lesung jetzt → { schl, tat }
// — tat „sag“ (Streifen + Zeile im Log) am Übergang in einen NEUEN Stillstand, „stoss“ (EIN Stoß an den Koordinator) am Übergang
// desselben Stillstands über zwei Schwellen, „heil“ (Streifen fällt) am Übergang zurück, sonst null
function linieUebergang(vorher, L, mutante = null) {
    const schl = L && L.still ? `${L.gelesen || "nie"}${L.stoss ? "!" : ""}` : null;
    if (schl === vorher && mutante !== "je Takt") return { schl, tat: null };
    return { schl, tat: !schl ? (vorher ? "heil" : null) : L.stoss ? "stoss" : "sag" };
}
// (A100) DIE STREIFEN DER TÜR SIND EINE FUNKTION, NIE EIN GEHALTENER ÜBERGANG (Nielsen 1994, Heuristik 1: der Zustand ist sichtbar und
// wahr; Nielsen 1993: Rückmeldung ≤ 1 s — hier ≤ ein Takt von 15 s): je Streifen, den die Tür setzt, sein Soll aus der Lesung jetzt
// (`heil` { text, bis } · `schau` Text oder null) → { id: text | null }
const TUER_STREIFEN = ["linie-banner", "heil-banner", "schau-banner"];
function tuerStreifenSoll({ lesung = null, heil = null, schau = null, jetzt = Date.now() } = {}) {
    return { "linie-banner": lesung && lesung.still ? lesung.zeile || null : null, "heil-banner": heil && heil.bis > jetzt ? heil.text || null : null, "schau-banner": schau || null }; // prettier-ignore
}
// (rein) DER ABGLEICH: `soll` (tuerStreifenSoll) gegen `ist` (die Säule der Seite, { id: text }) → [[id, text | null]], nur die Unterschiede.
// Mutante „gehalten“: der Prozess vergleicht mit seinem Gedächtnis statt mit der Seite — nach der Übergabe leer, der Streifen des
// vorigen Prozesses bleibt (der Fall OMEN :4851, 4 h 46 min)
function streifenAbgleich(soll, ist, mutante = null) {
    const da = mutante === "gehalten" ? {} : ist || {};
    const w = [];
    for (const id of Object.keys(soll || {})) if ((soll[id] || null) !== (da[id] == null ? null : da[id])) w.push([id, soll[id] || null]);
    return w;
}
// DER NERV DES STREIFENS (O(1) auf dem Abgleich, den die Tür ohnehin rechnet): fällt ein Streifen, den DIESER Prozess nie setzte, stand er
// ohne lebende Ursache — Täter der gehaltene Übergang eines früheren Prozesses der Tür → Zeile, sonst null
function streifenNerv(w, gesetzt, ist, port = PORT) {
    const ohne = (w || []).filter(([id, t]) => t == null && !gesetzt.has(id) && ist && ist[id] != null);
    return ohne.length ? `NERV STREIFEN OHNE URSACHE an :${port}: ${ohne.map(([id]) => `${id} „${String(ist[id]).slice(0, 80)}“`).join(" · ")} — das Soll aus der Lesung ist leer, gesetzt hatte ihn ein früherer Prozess der Tür (Schwelle: Rückmeldung ≤ 1 Takt, Nielsen 1993)` : null; // prettier-ignore
}
// der Selbsttest (`tausch --aus --selbsttest`): der Fall 18:56 (die Dateien von b9226d4d26), der kalte Kern, die Seite ohne Vertrag, die Naht,
// der Nerv und der Code der Tür. Mutanten „alt“ (kein Urteil vor der Tür), „blind“ (die Tür nennt nie, dass die Linie neuer ist)
function zugKaltSelbsttest(mutante = null) {
    const f = [];
    const M = [{ id: "fachwerk", scripts: ["fachwerk-core.js", "fachwerk-zeit.js"] }, { id: "samen", scripts: ["samen-core.js"] }];
    const teil = [/^worlds\/[\w/.-]+\.js$/];
    const seite = ["worlds/huelle/huelle.js"];
    const fall = ["samen-core.js", "fachwerk-core.js", "fachwerk-zeit.js", "stamm/studio-wort.js", "worlds/fachwerk/fachwerk.js", "worlds/huelle/huelle.js"];
    const T = { "samen-core.js": "var S = {};\n", "fachwerk-core.js": "(function () {})();\n", "fachwerk-zeit.js": "var Z = 1;\n", "stamm/studio-wort.js": "class X {}\n", "worlds/fachwerk/fachwerk.js": "const F = 1;\n", "worlds/huelle/huelle.js": "if (globalThis.__seitenTausch) {}\n" }; // prettier-ignore
    const U = zugKaltUrteil({ dateien: fall, texte: T, manifest: M, naht: [TAUSCH_NAHT], seite, teil }, mutante);
    if (U.fremd.map((x) => x.datei).join() !== "worlds/fachwerk/fachwerk.js" || U.kalt.length) f.push(`der Fall 18:56: fremd [${U.fremd.map((x) => x.datei)}], kalt [${U.kalt.map((x) => x.datei)}] — Soll fremd worlds/fachwerk/fachwerk.js, nichts kalt`); // prettier-ignore
    const K = zugKaltUrteil({ dateien: ["samen-core.js", TAUSCH_NAHT, "worlds/huelle/huelle.js", "cores.manifest.json"], texte: { "samen-core.js": "const A = 1;\nlet b;\n", [TAUSCH_NAHT]: "class Y {}\n", "worlds/huelle/huelle.js": "var h;\n" }, manifest: M, naht: [TAUSCH_NAHT], seite, teil }, mutante); // prettier-ignore
    if (K.kalt.map((x) => x.datei).join() !== `samen-core.js,${TAUSCH_NAHT},worlds/huelle/huelle.js` || K.fremd.length) f.push(`kalt vorhergesagt: [${K.kalt.map((x) => x.datei)}] — Soll samen-core.js (2 Bindungen), die Naht, die Seite ohne Vertrag`); // prettier-ignore
    if (!/2 Top-Level-Bindungen/.test(zugKaltText(K.kalt))) f.push(`der Grund des kalten Kerns: ${zugKaltText(K.kalt)}`);
    // (A120) der Fall platz7 C294 (OMEN 13.12.): das Buch lädt seinen Bauer beim Pfad, der Bauer importiert einen Bruder relativ — beide
    // sind Module der Welt-Seite (`weltStudioSeiten` mit Leser) und tauschen heiß im Register der Brücke; die Studio-Seite ohne Leser
    // bleibt fremd. Mutante „modul“: die Tür kennt keine Module → Bauer und Bruder laden kalt
    const KL = "stamm/kreatur-leben.js";
    const BA = "worlds/tetrapoda/entwurf-zerfall.js";
    const TB = { [KL]: `return this._seitenModul("${BA}").zug;\n`, [BA]: 'import { z } from "./entwurf-zerfall-mass.js";\nexport function bauer() {}\n', "worlds/tetrapoda/entwurf-zerfall-mass.js": "export const z = 1;\n", "worlds/fachwerk/fachwerk.js": "const F = 1;\n" }; // prettier-ignore
    const SM = WERKBANK_NAMEN.weltStudioSeiten(`<script src="${KL}"></script>`, (d) => TB[d] || null);
    if (SM.join() !== `${BA},worlds/tetrapoda/entwurf-zerfall-mass.js`) f.push(`die Module der Seite: [${SM}] — Soll ${BA} + Bruder`);
    if (!weltLiest("worlds/tetrapoda/entwurf-zerfall-mass.js", TB) || weltLiest("worlds/fachwerk/fachwerk.js", TB)) f.push("weltLiest: der Bruder des Bauers heißt Studio oder fachwerk.js heißt Welt"); // prettier-ignore
    const D = zugKaltUrteil({ dateien: Object.keys(TB), texte: TB, manifest: M, naht: [TAUSCH_NAHT], seite: [...seite, ...SM], teil }, mutante);
    const Dk = ""; // die Mutante „modul“ (der Vertrag vor dem Modul) legt Bauer und Bruder kalt — ROT
    if (D.kalt.map((x) => x.datei).join() !== Dk || D.fremd.map((x) => x.datei).join() !== "worlds/fachwerk/fachwerk.js") f.push(`der Zug mit Bauer: kalt [${D.kalt.map((x) => x.datei)}], fremd [${D.fremd.map((x) => x.datei)}] — Soll kalt [${Dk}], fremd fachwerk.js`); // prettier-ignore
    // der Nerv: ohne Wort feuert er, mit Wort, als Rückweg eines gefallenen Zugs, nach dem Selbst-Laden der Seite und für die Folge schweigt er
    if (!kaltOhneWortNerv({ kalt: "x", autor: "platz2" })) f.push("der Nerv schweigt an einer kalten Ladung ohne Wort");
    for (const o of [{ wort: true }, { faellt: "y" }, { selbst: true }, { zurueck: true }, { autor: "folge" }, { kalt: null }]) if (kaltOhneWortNerv({ kalt: "x", autor: "platz2", ...o })) f.push(`der Nerv feuert bei ${JSON.stringify(o)}`); // prettier-ignore
    // „neu laden“ erst im Akt: ohne Wort fällt der Zug ganz (0 kalte Ladungen), mit Wort, für die Folge, zurück und nach Selbst-Laden kalt
    const ka = (o) => kaltImAkt({ neuLaden: "worlds/huelle/huelle.js trägt den Vertrag nicht", autor: "platz2", ...o }, mutante);
    if (ka({}) !== "faellt") f.push(`„neu laden“ im Akt ohne Wort: ${ka({})} — Soll faellt (die Tür lädt nicht)`);
    for (const o of [{ wort: true }, { autor: "folge" }, { zurueck: true }, { selbst: true, neuLaden: null }]) if (ka(o) !== "kalt") f.push(`„neu laden“ im Akt bei ${JSON.stringify(o)}: ${ka(o)}, Soll kalt`); // prettier-ignore
    if (kaltImAkt({ neuLaden: null, autor: "platz2" }) !== null) f.push("ohne „neu laden“ entschied die Tür etwas");
    // der Code der Tür: die Linie ändert werkbank.cjs → neuer mit Griff; nur ein heißer Weg oder nur ein Buch der Welt → nicht neuer
    const C = tuerCodeStand({ kopf: "b454864735aa", linie: "c68f0c448a445ded", geaendert: ["scripts/werkbank.cjs", "scripts/lib/raum-halter.cjs", "stamm/x.js"], heiss: TUER_HEISS, port: 4851 }, mutante); // prettier-ignore
    if (!C.neuer || C.griff !== "node scripts/werkbank.cjs uebergabe --port 4851" || !/^TÜR-CODE ÄLTER an :4851: die Tür trägt Kopf b454864735, die Linie der Welt c68f0c448a ändert ihr Werkzeug \(scripts\/werkbank\.cjs, scripts\/lib\/raum-halter\.cjs\)/.test(C.zeile || "")) f.push(`die Tür hinter der Linie: ${JSON.stringify(C)}`); // prettier-ignore
    const H = tuerCodeStand({ kopf: "a", linie: "b", geaendert: [TUER_HEISS[0], "stamm/x.js"], heiss: TUER_HEISS, port: 4496 }, mutante);
    if (H.neuer || H.zeile) f.push(`ein heißer Weg und ein Buch der Welt heißen „Tür älter“: ${JSON.stringify(H)}`);
    // (A65) die Lesung der Linie: der Fall OMEN 12.12. (Übernahme 06:13:58, Lesung 06:13, Blick 06:56 → 43 min) sagt es; frisch (10 s),
    // Takt 60 s nach 200 s (Schwelle 240 s) und eine Tür ohne Folge schweigen; eine geteilte Tür ohne Lesung zählt ab ihrem Start
    const T0 = Date.parse("2026-12-12T06:13:58");
    const LO = linieLesung({ gelesen: T0, linie: "24249ef081aa", welt: "24249ef081aa", takt: 15, geteilt: true, port: 4851, jetzt: T0 + 43 * 60e3 }, mutante); // prettier-ignore
    if (!LO.still || LO.alterS !== 2580 || LO.schwelleS !== 60 || !/^LINIE UNGELESEN an :4851: die letzte Lesung der Linie war \d\d:\d\d:\d\d \(Linie 24249ef081\), älter als 60 s/.test(LO.zeile || "")) f.push(`die Tür an der stehenden Folge: ${JSON.stringify(LO)}`); // prettier-ignore
    for (const [was, o] of [["frisch", { gelesen: T0, jetzt: T0 + 10e3 }], ["Takt 60 s", { gelesen: T0, takt: 60, jetzt: T0 + 200e3 }], ["ohne Folge", { jetzt: T0, t0: T0 - 3600e3 }]]) { const L = linieLesung({ geteilt: was !== "ohne Folge", ...o }, mutante); if (L.still || L.zeile) f.push(`die Lesung ${was} heißt still: ${JSON.stringify(L)}`); } // prettier-ignore
    const LN = linieLesung({ geteilt: true, t0: T0, jetzt: T0 + 90e3, port: 4851 }, mutante);
    if (!LN.still || !/seit dem Start \d\d:\d\d:\d\d las keine Folge/.test(LN.zeile || "")) f.push(`die geteilte Tür ohne Lesung schweigt: ${JSON.stringify(LN)}`); // prettier-ignore
    // der Fehl-Stoß 14.12. 13:52:35 an :4496 (Lesung 13:51:33, 62 s; die längste Lücke des Tags 72 s): die Kachel sagt es, kein Stoß
    if (!LO.stoss) f.push(`die stehende Folge (43 min) stößt nicht: ${JSON.stringify(LO)}`);
    const LF = linieLesung({ gelesen: T0, takt: 15, geteilt: true, jetzt: T0 + 72e3 }, mutante);
    if (!LF.still || LF.stoss) f.push(`eine lebende Folge nach einem langsamen Holen (72 s) ${LF.still ? "stößt den Koordinator" : "schweigt auch in der Kachel"}`); // prettier-ignore
    // der Takt der Tür (15 s) über 43 min Stillstand und die Heilung: frisch · 172 × still (ab dem 5. über zwei Schwellen) · frisch →
    // genau ein „sag“, ein „stoss“, ein „heil“
    const reihe = [{ still: false }, ...Array.from({ length: 172 }, (_, i) => ({ still: true, stoss: i >= 4, gelesen: "2026-12-12T05:13:58.000Z" })), { still: false }]; // prettier-ignore
    let sv = null;
    const taten = reihe.map((L) => { const u = linieUebergang(sv, L, mutante === "blind" ? "je Takt" : null); sv = u.schl; return u.tat; }).filter(Boolean); // prettier-ignore
    if (taten.join(",") !== "sag,stoss,heil") f.push(`ein Stillstand von 43 min gibt ${taten.filter((t) => t === "stoss").length} Stöße statt 1 (${taten.join(",")})`); // prettier-ignore
    // (A100) der Fall OMEN :4851 13.12.: die Säule trägt LINIE UNGELESEN 12:26:06 aus dem vorigen Prozess, die Übergabe startet frisch, die
    // Lesung ist 5 s alt → der erste Takt nimmt den Streifen (Mutante „gehalten“: er bleibt) und der Nerv nennt ihn; ein Heil-Streifen
    // nach seinen 120 s fällt, die Schau steht, solange sie läuft; still bleibt still und setzt den Streifen genau einmal
    const J = Date.parse("2026-12-13T17:12:00");
    const alt = { "linie-banner": "LINIE UNGELESEN an :4851: die letzte Lesung der Linie war 12:26:06 (Linie af43ec5890), älter als 60 s" };
    const frisch = linieLesung({ gelesen: J - 5e3, linie: "af43ec5890aa", geteilt: true, port: 4851, jetzt: J });
    const wU = streifenAbgleich(tuerStreifenSoll({ lesung: frisch, jetzt: J }), alt, mutante);
    if (wU.map((x) => `${x[0]}=${x[1]}`).join() !== "linie-banner=null") f.push(`nach der Übergabe an frischer Lesung: ${JSON.stringify(wU)} — Soll [linie-banner, null]`); // prettier-ignore
    if (!/^NERV STREIFEN OHNE URSACHE an :4851: linie-banner „LINIE UNGELESEN/.test(streifenNerv(wU, new Set(), alt, 4851) || "")) f.push("der Nerv schweigt am Streifen ohne Ursache"); // prettier-ignore
    if (streifenNerv(wU, new Set(["linie-banner"]), alt, 4851)) f.push("der Nerv feuert am eigenen Streifen");
    const wH = streifenAbgleich(tuerStreifenSoll({ heil: { text: "HEIL x", bis: J - 1 }, schau: "SCHAU y", jetzt: J }), { "heil-banner": "HEIL x" }, mutante); // prettier-ignore
    if (wH.map((x) => `${x[0]}=${x[1]}`).join() !== "heil-banner=null,schau-banner=SCHAU y") f.push(`Heil nach Ablauf, Schau laufend: ${JSON.stringify(wH)}`); // prettier-ignore
    const S = tuerStreifenSoll({ lesung: LO, jetzt: J });
    if (streifenAbgleich(S, {}, mutante).length !== 1 || streifenAbgleich(S, { "linie-banner": LO.zeile }, mutante).length) f.push("der stehende Stillstand schreibt mehr als einmal"); // prettier-ignore
    // (A65, werkzeug2) der RUFER sieht die Linie: der Fall OMEN 12.12. (Tür an 24249ef081, 8 Köpfe dahinter, der älteste 06:31:22, Blick
    // 09:14, alter Code ohne Lesung) sagt LINIE VORAUS und der Nerv LINIE STUMM feuert; sagt die Tür es selbst (still), schweigt der Nerv;
    // ein Kopf vor 20 s und die Tür AN der Linie schweigen
    const { linieVoraus, linieStummNerv } = require("./welt-boot.cjs");
    const K0 = Date.parse("2026-12-12T06:31:22");
    const zeiten = Array.from({ length: 8 }, (_, i) => K0 + i * 600e3);
    const VO = linieVoraus({ welt: "24249ef081aa", linie: "b862efc7ab00", zeiten, wo: "OMEN :4851", jetzt: Date.parse("2026-12-12T09:14:00") }, mutante); // prettier-ignore
    if (!VO.spaet || VO.hinter !== 8 || VO.schwelleS !== 60 || !/^LINIE VORAUS an OMEN :4851: die Tür steht an 24249ef081, origin\/welt dieses Rufers an b862efc7ab — 8 Köpfe dahinter, der älteste seit 06:31:22 \(163 min, Schwelle 60 s\); die Tür trägt keine Lesung/.test(VO.zeile || "")) f.push(`der Rufer vor der stehenden OMEN: ${JSON.stringify(VO)}`); // prettier-ignore
    if (!/^NERV LINIE STUMM: die Tür sagt `neuer` false, keine Lesung, der Rufer zählt 8 Köpfe/.test(linieStummNerv(VO, { neuer: false }) || "")) f.push("der Nerv schweigt an der stummen Tür"); // prettier-ignore
    if (linieStummNerv(VO, { neuer: false, lesung: { still: true, alterS: 9780 } })) f.push("der Nerv feuert, obwohl die Tür es selbst sagt");
    for (const [was, z] of [["ein Kopf vor 20 s", [Date.parse("2026-12-12T09:13:40")]], ["an der Linie", []]]) { const V = linieVoraus({ zeiten: z, jetzt: Date.parse("2026-12-12T09:14:00") }, mutante); if (V.spaet || V.zeile || linieStummNerv(V, null)) f.push(`${was} heißt still: ${JSON.stringify(V)}`); } // prettier-ignore
    return f;
}
// → { gesetzt: [datei], geloest: [datei] } — je Text: trägt die Linie denselben Blob, löst er die Fracht, sonst setzt er sie
function kaltFrachtSetzen(fracht, texte, { autor, nr, baum = null, grund, linie, blob, jetzt = Date.now() }) {
    const gesetzt = [];
    const geloest = [];
    for (const [d, text] of Object.entries(texte || {})) {
        const b = blob(d, text);
        const l = linie(d) || null;
        if (b && b === l) {
            if (fracht.delete(d)) geloest.push(d);
            continue;
        }
        fracht.set(d, { text, blob: b, amKopf: l, autor, nr, baum, grund, seit: jetzt });
        gesetzt.push(d);
    }
    return { gesetzt, geloest };
}
// vor jedem Laden der Tür (`lade`): mit einer Heilung fällt die ganze Fracht, sonst jede Datei, die die Linie seit dem Tausch bewegte
// → [{ datei, autor, blob, warum }]
// (ankunft2, A23) JE AKT, NIE JE DATEI: `lebend` die fremden Tausche, die die Welt jetzt trägt ([{ datei, nr, amKopf }], der letzte je
// Datei) — bewegte die Linie eine Datei eines Akts (in der Fracht oder lebend heiß), fällt die ganze Fracht dieses Akts, und `fiel.akte`
// nennt ihn der Geschichte (`geschichteWahl` … `gefallen`), damit sie seine heißen Dateien nicht ohne ihn nachspielt. `mutante` „je Datei“
function kaltFrachtLaden(fracht, { heilung = false, linie, lebend = [], mutante = null }) {
    const fiel = [];
    const akte = new Set();
    const warumVon = (d, amKopf) => {
        const l = heilung ? null : linie(d) || null;
        if (!heilung && l === amKopf) return null;
        return heilung ? "die Heilung (ein fremder Blob kann der Täter sein)" : `die Linie trägt jetzt ${String(l || "keine Datei").slice(0, 8)}`;
    };
    // je Datei urteilt die Linie; welcher Zug ganz fällt, sagt EINE Regel (`zugGanz`) — dieselbe wie die der Geschichte
    const faellt = [];
    const bleibt = [];
    for (const [d, e] of fracht) {
        const w = warumVon(d, e.amKopf);
        if (w) faellt.push({ g: { datei: d, nr: e.nr }, warum: w });
        else bleibt.push({ datei: d, nr: e.nr });
    }
    for (const t of lebend || []) {
        if (!t || t.nr == null || fracht.has(t.datei)) continue;
        const w = warumVon(t.datei, t.amKopf || null);
        if (w) faellt.push({ g: { datei: t.datei, nr: t.nr }, warum: w });
    }
    const ganz = mutante === "je Datei" ? { faellt: [] } : zugGanz(bleibt, faellt);
    for (const x of [...faellt.filter((x) => fracht.has(x.g.datei)), ...ganz.faellt]) {
        const e = fracht.get(x.g.datei);
        fracht.delete(x.g.datei);
        if (e.nr != null) akte.add(e.nr);
        fiel.push({ datei: x.g.datei, autor: e.autor, blob: e.blob, nr: e.nr, warum: x.warum });
    }
    fiel.akte = mutante === "je Datei" ? new Set() : akte;
    return fiel;
}

Object.assign(WERKBANK_NAMEN, { tauschArgs, fremdLebt, bildUnterFremd, bildUnterFremdZeile, tauschNahm, rueckHalb, rueckHalbZeile, halterSperre, halterSperreZeile, halterGriff, schrittText, fremdZeile, traegtVon, tauschAusBaum, zugMischstand, baumAnders, gliedEsc, gliedSicht, gliedKandidaten, zugGliedUrteil, zugGliedText, zugGliedNerv, zugGliedLesen, zugGliedSelbsttest, topLevelBindungen, kaltVorab, zugKaltUrteil, zugKaltText, weltLiest, kaltImAkt, kaltOhneWortNerv, tuerCodeStand, linieLesung, linieUebergang, TUER_STREIFEN, tuerStreifenSoll, streifenAbgleich, streifenNerv, zugKaltSelbsttest, kaltFrachtSetzen, kaltFrachtLaden }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, GIT_OHNE_HOLEN, PORT, STAMM_BUCH, TAUSCH_NAHT, TUER_HEISS, fs, gitKennung, gitRuf, path, root, tuerHeissSha, zugGanz } = WERKBANK_NAMEN); } }; // prettier-ignore
