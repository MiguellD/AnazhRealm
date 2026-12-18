"use strict";
// werkbank-band-einschwingen.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): bandEinschwingen · uhrSelbsttest · sollIstSchreiben · tierZahl · treueLicht · kachelLoch
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { WL, gitRuf, klonWert } = WERKBANK_NAMEN; // prettier-ignore

const { fehlerText, statikServer, startePuppeteer, browserUebernehmen, browserAbgeben, werkbankRuf, werkbankAutor, attrappeAn, selbsttestTuer, werkbankTor, seitenAbbruch, ROOT: root, selbsttestEnde, sleep, hauptLauf, argOpt: opt, pngDatei, WARTEN_SEITE, ausDatei, path, fs, stammLib, jsonLesen, jsonSchreiben, ortZug, halteBis, rufOrt, fernHost } = require("./welt-boot.cjs");
// der Name des Rufers (`--autor`, WERKBANK_AUTOR, sonst der Zweig seines Baums — welt-boot.cjs `werkbankAutor`) oder "" ohne Namen
const { Absage, fangAntwort, fangSelbsttest, STAPEL_ZEILE } = require("./absage.cjs"); // die EINE Art des Bedienfehlers (werk 8)
const autorName = () => (werkbankAutor() === "unbenannt" ? "" : werkbankAutor());
const http = require("http");
const AA = require("./ausgabe-aufnahme.cjs");
const { AUSGABE_INSTALL, wetterUrteil, buehneSelbsttest, nahFolgtSelbsttest, schussSelbsttest } = AA;
const LL = require("./licht-linsen.cjs");
// DER EINE FINDER DER LEBEWESEN (werk 31): Tier und Bewohner in jedem Weg der Welt, gelesen von der Schau und vom Porträt
const { LEBEWESEN, lebewesenPose, lebewesenSelbsttest } = require("./lebewesen.cjs");
// die Fälle eines Selbsttests [ist, soll] (soll: Wert oder Muster), die nicht treffen — Nässe und Laub-Licht
const istSoll = (f) => f.filter(([ist, soll]) => (soll instanceof RegExp ? !soll.test(ist) : ist !== soll));
const { ZAEHLER_INSTALL, FALTE_INSTALL, gangLauf, heapStichprobe, heapBuecher } = require("./draw-zaehler.cjs");
const { FLUSS_INSTALL } = require("./fluss-linse.cjs");
const SICHT = require("./sicht-linse.cjs");
const DIAET = require("./diaet-linse.cjs");
const STAND = require("./stand-linse.cjs");
const SP = require("./schirm-proben.cjs"); // das Fenster am Schirm (`fenster`)
const { GPU_FEHLER_INSTALL, GPU_FEHLER_OBJEKT } = require("./gpu-fehler.cjs");
const BAND = require("./band-urteil.cjs");
const ZL = require("./zerlege-linse.cjs");
const SK = require("./shader-kosten.cjs");
const AT = require("./albedo-tafel.cjs");
// DIE WIESE des Messorts: die EINE Messung und ihr Urteil, in die Seite getragen beim Umstellen
const { WIESE_INSTALL, BELEG_INSTALL } = require("./welt-orte.cjs");
// DER VRAM-ABGRIFF (jede GPU-Allokation beim Namen, dazu der Grund des Ziel-Zensus) — EINE Quelle für Werkbank und Gates.
const { vramAbgriff } = require("./vram-abgriff.cjs");
const ZZ = require("./ziel-zensus.cjs");
const HL = require("./haenger-linse.cjs");
const WW = require("./wirt-wache.cjs");

// DIE MESSUNG IN DIE SOLL-TAFEL (`bild --klasse … --ist <id>[:L<n>|:wirkung]`, `licht --ist <id>`): das Werkzeug
// schreibt, was es gemessen hat, in die EINE Tafel (spec/abnahme/soll-tafel.json, wie `--nachziehen` die Albedo-Tafel) — Ist
// und Täter rechnet die Linse daraus (abnahme-urteil `sollTafelUrteil`); von Hand steht dort keine Zahl.
const SOLL_TAFEL = path.join(root, "spec", "abnahme", "soll-tafel.json");
// der Ordner einer Datei, die das Werkzeug schreibt
const ordnerFuer = (datei) => fs.mkdirSync(path.dirname(datei), { recursive: true });
const jsonAb = (datei, o) => (ordnerFuer(datei), jsonSchreiben(datei, o));
// die Ablage der Werkbank (artifacts/werkbank); `zeitAblage`: die gewählte Datei, sonst <name>-<Zeit>.<endung> in der Ablage
// DER ORDNER ENTSTEHT MIT DEM NAMEN (Koordinator 15.12., frischer Baum AnazhRealm-kette: artifacts/werkbank/ fehlte, jeder Schreiber über
// `ablage(...)` stürzte mit ENOENT) — wer den Namen nimmt, findet den Ordner stehen; `ablageIn` ist dieselbe Funktion über einem Baum
const ablageIn = (basis, ...teile) => {
    const d = path.join(basis, "artifacts", "werkbank", ...teile);
    fs.mkdirSync(path.dirname(d), { recursive: true });
    return d;
};
const ablage = (...teile) => ablageIn(root, ...teile);
const zeitAblage = (wahl, name, endung) => path.resolve(wahl || ablage(`${name}-${Date.now()}.${endung}`));
// DER ORT DER BILDER DER TAFEL (abnahme-urteil `bildPfadFehler`): je Ziel `--ist <id>[:teil]` EIN Name unter
// artifacts/soll-tafel/ (gitignored, lokal) — Bild, Maske und Begleit-JSON nebeneinander
const sollAblage = (ziel, endung) => {
    const d = path.join(root, "artifacts", "soll-tafel");
    fs.mkdirSync(d, { recursive: true });
    return path.join(d, String(ziel).replace(/:/g, "-") + endung);
};
// der Stand des Arbeitsbaums für jedes Begleit-JSON: `gitStand` und der Code-Abdruck jeder Quelle (abnahme-urteil)
const AU = require("./abnahme-urteil.cjs");
const { luma709 } = AU;
const { stammVersion, pruefsumme, kernStand, sollQuelle, gitStand } = AU.standLeser(root);
// DER EINE SCHUSS (W1-n1, abnahme-urteil `schussVon`): das erste Ziel von „a,b:L1,…" trägt den Schuss mit dem Abdruck der
// Quellen ALLER Ziele, jedes weitere NENNT es; geschrieben wird einmal, nach der Prüfung jeder Zeile
function sollIstSchreiben(ziele, messung) {
    const text = ausDatei(SOLL_TAFEL);
    const t = JSON.parse(text);
    const liste = String(ziele).split(",").filter(Boolean);
    const orte = liste.map((ziel) => [t.klassen.find((x) => x.id === ziel.split(":")[0]), ziel.split(":")[1], ziel]);
    for (const [k, teil, ziel] of orte)
        if (!k || (teil && teil !== "wirkung" && !/^L\d$/.test(teil)))
            throw new Error(`--ist ${ziel}: keine Klasse der Soll-Tafel oder Teil unbekannt (L<n> je Stufe, wirkung)`);
    // DER STAND (abnahme-urteil `messStand`): die Version des Stamms und die Prüfsumme jeder Quelle der Klasse, wie sie
    // beim Messen auf der Platte standen — ändert sich eine, ist das Ist veraltet
    messung.stand = Object.assign({}, messung.stand, { version: messung.stand.version || stammVersion() });
    messung.quellen = Object.fromEntries([...new Set(orte.flatMap(([k]) => k.quellen || []))].map((d) => [d, pruefsumme(d)]));
    orte.forEach(([k, teil], i) => {
        const s = i ? liste[0] : messung;
        if (teil === "wirkung") (k.wirkung = k.wirkung || {}).messung = s;
        // je Stufe ein Schuss (`milchweiss`: die Tore des Schusses in der Stufe L<n>)
        else if (teil) (k.mass.messung = Object(k.mass.messung) === k.mass.messung ? k.mass.messung : {})[teil] = s;
        else k.mass.messung = s;
    });
    // DER SCHREIBER PRÜFT (abnahme-urteil `sollIstAbweisung`): in die Tafel fällt nur, was die Linse liest — ein Schuss,
    // in dem die Klasse nicht zeichnete (der L1-Schuss 14 s nach dem Umstellen: Membran und Nebel ohne Tor), bricht laut
    const ab = AU.sollIstAbweisung(JSON.parse(text), t, sollQuelle());
    if (ab.length)
        throw new Error(`--ist ${ziele}: die Linse liest die Messung nicht — ${ab.join(" · ")} — die Tafel bleibt, wie sie war`);
    fs.writeFileSync(SOLL_TAFEL, tafelText(t) + "\n");
    return `${liste.join(", ")} → spec/abnahme/soll-tafel.json`;
}
// DIE TAFEL IN IHRER FORM (F1 + L2, Wachstums-Wand): eine Zahlen-Reihe steht auf EINER Zeile, und jede Teil-Klasse einer Messung
// (`klassen` unter einem `werkzeug`) steht auf EINER Zeile — eine Neumessung ersetzt ihre Zeilen, ein neues Maß-Feld wächst die
// Tafel nie
function tafelText(v, ein = "") {
    if (Array.isArray(v) && v.every((x) => x === null || typeof x !== "object")) return `[${v.map((x) => JSON.stringify(x)).join(", ")}]`;
    if (!v || typeof v !== "object") return JSON.stringify(v);
    const innen = ein + "    ";
    const jeZeile = (k) => k === "klassen" && v.werkzeug && v[k] && typeof v[k] === "object" && !Array.isArray(v[k]);
    const wert = (k) =>
        jeZeile(k) && Object.keys(v[k]).length
            ? "{\n" +
              Object.keys(v[k]).map((n) => `${innen}    ${JSON.stringify(n)}: ${JSON.stringify(v[k][n])}`).join(",\n") +
              "\n" +
              innen +
              "}"
            : tafelText(v[k], innen);
    const teile = Array.isArray(v)
        ? v.map((x) => innen + tafelText(x, innen))
        : Object.keys(v).map((k) => `${innen}${JSON.stringify(k)}: ${wert(k)}`);
    if (!teile.length) return Array.isArray(v) ? "[]" : "{}";
    return (Array.isArray(v) ? "[\n" : "{\n") + teile.join(",\n") + "\n" + ein + (Array.isArray(v) ? "]" : "}");
}
const argv = process.argv.slice(2);
// DIE UHR DES RUFS (werk27; Wort des Schöpfers 7.12. ≈ 22:20 „wieder messungen und proben“, diaet5: 59–226 s vor der Tür, ungemessen):
// jedes Glied eines Griffs an der Welt (`tausch`, `probe`) trägt seine Zeit ab dem Start des Prozesses — `rufGlied` schließt ein Glied
// der Reihe, `rufNeben` nennt ein Glied, das daneben lief (der Reflex), der Faden misst, wie lange der Rufer selbst am Stück stand
// (`monitorEventLoopDelay`: ein synchrones Glied hält jede Antwort der Tür an). Die Zeile `ZEIT …` steht am Ende jeder Antwort.
// Band: Nielsen 1993 (Usability Engineering, 1 s: der Fluss bleibt, 10 s: die Aufmerksamkeit bleibt) — das Soll `REFLEX.handMs` bis zur Tür
// IM FADEN DER HAND (platz3, A22b): `performance.now()` zählt dort ab dem Start des WÄCHTERS (gemessen 10.12.: „Laden 765 s“ bei 1,4 s
// Griff) — die Null der Uhr ist der Ruf an den Faden (`handStandFaden` legt `t0` in workerData), sonst der Start des Prozesses
const rufNull = (wd = require("worker_threads").workerData, jetzt = performance.now(), wand = Date.now()) => (wd && wd.handStand && Number.isFinite(wd.handStand.t0) ? Math.max(0, jetzt - Math.max(0, wand - wd.handStand.t0)) : 0); // prettier-ignore
// DER NERV DER UHR (rein, O(1), auf der Zahl, die die Zeile ohnehin trägt): kein Glied ist länger als die Wand-Zeit seit dem Ruf — sonst zählt
// die Uhr ab einem anderen Start als dem des Griffs (der Wächter: 765 s „Laden“ bei 1,4 s Griff). Schwelle 50 ms (Auflösung der Uhr des
// Fadens, `monitorEventLoopDelay` 20 ms × 2 + Rundung) → Text | null
// DER NERV DES FADENS (platz3, A22b; rein, O(1), auf `monitorEventLoopDelay.max`, das die Zeile ohnehin misst): ein `schritt` hält seinen
// Faden nie länger am Stück als das Band des Flusses (Nielsen 1993: 1 s) — ein sync Glied darüber hält jede Antwort daneben an (bis hier:
// vier git-Rufe des K, 0,9–1,4 s, der Sockel des Nervs wartete 1 011 ms mit) → Text | null
const FADEN_HALT_MS = 1000;
const fadenHaltNerv = (was, fadenMs) => (/^schritt/.test(String(was)) && Number.isFinite(fadenMs) && fadenMs > FADEN_HALT_MS ? `NERV faden-halt: ${String(was).slice(0, 40)} hielt den Faden ${Math.round(fadenMs)} ms am Stück (Schwelle ${FADEN_HALT_MS} ms, Nielsen 1993) — ein sync Glied hält die Antworten daneben an · Täter raum (scripts/werkbank.cjs schritt, das längste Glied der Zeile ZEIT)` : null); // prettier-ignore
const uhrNullNerv = (ladenMs, wandMs) => (Number.isFinite(ladenMs) && Number.isFinite(wandMs) && ladenMs > wandMs + 50 ? `NERV uhr-null: das Glied Laden zählt ${Math.round(ladenMs)} ms, seit dem Ruf vergingen ${Math.round(wandMs)} ms — die Uhr läuft ab einem anderen Start als dem des Griffs (Schwelle 50 ms) · Täter raum (scripts/werkbank.cjs rufNull, raum-halter.cjs handStandFaden t0)` : null); // prettier-ignore
// DER NERV DES KOPFS (platz7 10.12., Schlange A21; rein, O(1), auf den Marken, die die Uhr ohnehin setzt): das Glied Worte — der Kopf jeder
// Antwort an einen Macher — bleibt unter der Grenze des Sofort (Nielsen 1993: 0,1 s); bis hier fuhr es je Griff `git rev-parse` für den
// Namen und lud das Brief-Buch samt zweitem Lesen des Stroms (0,15–0,21 s kalt im Faden der Hand) → Text | null
const KOPF_WORTE_MS = 100;
const kopfWorteNerv = (marken) => {
    const i = (marken || []).findIndex(([n]) => n === "Worte");
    const ms = i > 0 ? marken[i][1] - marken[i - 1][1] : NaN;
    return Number.isFinite(ms) && ms > KOPF_WORTE_MS ? `NERV kopf-worte: der Kopf der Worte hielt die Antwort ${Math.round(ms)} ms (Schwelle ${KOPF_WORTE_MS} ms, Nielsen 1993: 0,1 s gilt als sofort) — ein Buch oder ein Prozess kam in den Kopf · Täter wort (scripts/lib/werkbank-wort-griff.cjs worteKopf, welt-boot.cjs werkbankAutor)` : null; // prettier-ignore
};
// DER NERV DES WARMEN FADENS (platz7 10.12., Schlange A21; rein, O(1), auf der Marke Laden, die die Uhr ohnehin setzt): ein Griff, den der
// warme Faden des Wächters trug (raum-halter.cjs `handWarmStellen`), lädt die Werkbank unter der Grenze des Sofort (Nielsen 1993: 0,1 s;
// gemessen warm 38–58 ms gegen kalt 270–580 ms) — darüber griff das Vorab-Übersetzen nicht (Stempel, Hook, Bytecode) → Text | null
const LADEN_WARM_MS = 100;
const ladenWarmNerv = (stand, ladenMs) => (stand && stand.warm && Number.isFinite(ladenMs) && ladenMs > LADEN_WARM_MS ? `NERV laden-warm: der warme Faden lud die Werkbank in ${Math.round(ladenMs)} ms (Schwelle ${LADEN_WARM_MS} ms, Nielsen 1993: 0,1 s gilt als sofort; ${stand.vorab ?? "?"} Dateien vorab übersetzt) — die Vorarbeit griff nicht · Täter hand (scripts/lib/raum-halter.cjs handWarmStellen, der Zweig handWarm)` : null); // prettier-ignore
const RUF_UHR = { an: null, marken: [], neben: [], faden: null, null: rufNull() };
const rufGlied = (name, extra = "") => void RUF_UHR.marken.push([name, performance.now() - RUF_UHR.null, extra]);
const rufNeben = (name, ms, extra = "") => void RUF_UHR.neben.push([name, ms, extra]);
// das Glied der Tür (`seit`: der Ruf ging ab): ihre Reihe (`wartete`), der Griff selbst (`probeMs` der Probe; am Tausch trägt die
// Antwort das `ms` des Griffs) und der Rest bis zur Antwort — die Lesung der Wirkung (Bild, Speicher, GPU) und der Weg
function rufTuer(o, seit) {
    const x = o && typeof o === "object" ? o : {};
    const ganz = Date.now() - seit;
    const reihe = +x.wartete || 0;
    // das `ms` der Tür zählt ab der Ankunft (die Reihe darin), das `probeMs` der Probe nur den Griff
    const griff = Math.max(0, (+(x.probeMs ?? x.ms) || 0) - (x.probeMs == null ? reihe : 0));
    const s = (ms) => (ms / 1000).toFixed(1);
    const bild = bildNachSpeichern(performance.now() - RUF_UHR.null - ganz, reihe, x.schritte);
    rufGlied("Tür und Tausch", `Reihe ${s(reihe)} s · Griff ${s(griff)} s · Wirkung und Weg ${s(Math.max(0, ganz - reihe - griff))} s${bild == null ? "" : ` · BILD nach ${s(bild)} s ab dem Ruf (Soll ≤ ${FLUSS_BILD_MS / 1000} s)`}`); // prettier-ignore
    RUF_UHR.marken[RUF_UHR.marken.length - 1][3] = reihe;
}
// SPEICHERN BIS BILD (A31b, platz1; GLIED D9/Zeichnen: Arbeit → Schlange → Zeichnen → Bild): das Bild steht, sobald die Tür den
// ersten Takt nach dem Tausch zeichnete — die Wache danach prüft nur. Band: React Fast Refresh 2019 (1–2 s), Vite-HMR 95–510 ms
// (Vercel 2025), Nielsen 1993 (1 s hält den Fluss) — Soll ≤ 3 s vom Ruf. (rein) `vorTuer` ms vom Ruf bis zur Tür, `reihe` ms
// in der Reihe der Tür, `schritte` [[Name, ms, …]] der Tür → ms bis zum Bild | null (kein Takt, kein Tausch: kein Bild)
const FLUSS_BILD_MS = 3000;
function bildNachSpeichern(vorTuer, reihe, schritte) {
    if (!Array.isArray(schritte)) return null;
    const bis = ["takt", "tausch"].map((n) => schritte.findIndex((z) => z && z[0] === n)).find((i) => i >= 0);
    if (bis == null) return null;
    return Math.round(Math.max(0, vorTuer) + (reihe || 0) + schritte.slice(0, bis + 1).reduce((s, z) => s + (+z[1] || 0), 0));
}
// (rein) die Zeile aus Marken [name, msSeitStart, extra], Nebenläufern [name, ms, extra] und dem längsten Halt des Fadens (ms)
function rufUhrZeile(was, marken, neben, fadenMs) {
    const s = (ms) => (ms / 1000).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const je = marken.map(([n, t, x], i) => [n, t - (i ? marken[i - 1][1] : 0), x]);
    const lang = je.reduce((a, b) => (b[1] > a[1] ? b : a), ["", -1]);
    // der Akt beginnt, wenn der Ruf an der Tür ankommt (das Ende des Glieds davor) und seine Reihe wartete (`[3]` am Glied der Tür)
    const i = marken.findIndex(([n]) => n === "Tür und Tausch");
    return `ZEIT ${was} · ${s(marken.length ? marken[marken.length - 1][1] : 0)} s${i > 0 ? ` (der Akt begann an der Tür nach ${s(marken[i - 1][1] + (marken[i][3] || 0))} s)` : ""}: ${je.map(([n, ms, x]) => `${n} ${s(ms)}${x ? ` (${x})` : ""}`).join(" · ")}${neben.length ? ` · daneben ${neben.map(([n, ms, x]) => `${n} ${s(ms)}${x ? ` (${x})` : ""}`).join(" · ")}` : ""}${fadenMs != null ? ` · der Faden des Rufers stand am Stück bis ${s(fadenMs)} s` : ""}${lang[1] >= 0 ? ` — das längste Glied: ${lang[0]}` : ""}`; // prettier-ignore
}
// der Griff schaltet die Uhr ein; ihre Zeile steht beim Ende des Prozesses (auch nach `process.exit`, auch nach einem Fehler)
// JEDER GRIFF TRÄGT SEINE UHR (platz6 9.12., Schlange A21: `schritt` stand 431-mal im Median 12,4 s, ohne dass ein Macher sah, woran):
// die Zeile steht, sobald der Griff länger als `schwelleMs` dauerte (Nielsen 1993: 1 s Fluss — das Band FLUSS_MS aus der Hand)
const FLUSS_MS = 2000;
const uhrZeigt = (ms, schwelleMs) => ms >= schwelleMs; // (rein) der Nerv des Griffs: still im Fluss, laut darüber
// (rein) provoziert: ein Griff über dem Band nennt sein längstes Glied beim Namen, einer darunter schweigt
function uhrSelbsttest() {
    const f = [];
    const z = rufUhrZeile("schritt P", [["Laden", 200], ["Journal", 1400], ["Nerv", 1900], ["Ende", 2300]], [], 400);
    if (!uhrZeigt(2300, FLUSS_MS) || !/ZEIT schritt P · 2,3 s: Laden 0,2 · Journal 1,2 · Nerv 0,5 · Ende 0,4 .*das längste Glied: Journal$/.test(z)) f.push(`die Uhr über dem Band: ${z}`); // prettier-ignore
    if (uhrZeigt(1200, FLUSS_MS) || !uhrZeigt(10, 0)) f.push("die Uhr spricht im Fluss, oder tausch und probe schweigen");
    // (platz3, A22b) die Null im Faden: der Ruf ging vor 1,4 s ab, der Wächter lebt seit 765 s → die Null liegt bei 763,6 s; ohne Faden 0
    const n0 = rufNull({ handStand: { t0: 10000 } }, 765000, 11400);
    if (Math.abs(n0 - 763600) > 1 || rufNull(null, 765000, 11400) !== 0) f.push(`die Null der Uhr im Faden: ${n0}`);
    // der Nerv: provoziert (765 s Laden bei 1,4 s Wand) laut, ohne Bruch (0,4 s bei 1,4 s) still
    if (!/^NERV uhr-null/.test(uhrNullNerv(765000, 1400) || "") || uhrNullNerv(400, 1400) !== null) f.push("der Nerv uhr-null feuert nicht oder ohne Bruch");
    // (platz3, A22b) der Nerv des Fadens: provoziert (schritt K hielt 1 400 ms am Stück) laut, ohne Bruch (300 ms) und außerhalb von schritt still
    if (!/^NERV faden-halt/.test(fadenHaltNerv("schritt K", 1400) || "") || fadenHaltNerv("schritt K", 300) !== null || fadenHaltNerv("brief", 5000) !== null) f.push("der Nerv faden-halt feuert nicht oder ohne Bruch"); // prettier-ignore
    // (platz7, A21) der Nerv des Kopfs: provoziert (Worte 210 ms nach Wunden, das Vorher) laut, ohne Bruch (35 ms) und ohne Glied still
    if (!/^NERV kopf-worte: .* 210 ms/.test(kopfWorteNerv([["Laden", 200], ["Wunden", 210], ["Worte", 420]]) || "") || kopfWorteNerv([["Laden", 200], ["Wunden", 210], ["Worte", 245]]) !== null || kopfWorteNerv([["Laden", 200]]) !== null) f.push("der Nerv kopf-worte feuert nicht oder ohne Bruch"); // prettier-ignore
    // (platz7, A21) der Nerv des warmen Fadens: provoziert (warm, Laden 270 ms, das kalte Vorher) laut, ohne Bruch (warm 45 ms) und kalt still
    if (!/^NERV laden-warm: .* 270 ms/.test(ladenWarmNerv({ warm: true, vorab: 70 }, 270) || "") || ladenWarmNerv({ warm: true }, 45) !== null || ladenWarmNerv({ t0: 1 }, 580) !== null) f.push("der Nerv laden-warm feuert nicht oder ohne Bruch"); // prettier-ignore
    // (platz7, A21) der Name aus der Datei HEAD wie git: ein Zweig nennt sich, die Linie und ein loser Kopf nennen keinen
    const ZH = require("./welt-boot.cjs").zweigAusHead;
    if (ZH("ref: refs/heads/platz7\n") !== "platz7" || ZH("ref: refs/heads/main\n") !== null || ZH("2ee0856bc5f0\n") !== null) f.push(`der Name aus HEAD: ${ZH("ref: refs/heads/platz7\n")} · ${ZH("ref: refs/heads/main\n")}`); // prettier-ignore
    // (platz3, A22b) die Klon-config ohne Prozess: die Form der Datei (Abschnitt, Unterabschnitt, Anführung, Kommentar) und jeder Wert der
    // Werkbank dieses Klons gleich dem, was `git config --get` sagt
    const K = require("./welt-boot.cjs").klonConfigWerte('[core]\n\tbare = false\n[werkbank]\n\twelt = 4496 # Tür\n\tBroker = "ws://127.0.0.1:4313"\n[remote "origin"]\n\turl = "C:\\\\a b"\n[werkbank]\n\twelt = 4851\n'); // prettier-ignore
    if (K.get("werkbank.welt") !== "4851" || K.get("werkbank.broker") !== "ws://127.0.0.1:4313" || K.get("remote.origin.url") !== "C:\\a b" || K.get("core.bare") !== "false") f.push(`die Klon-config liest sich anders als git: ${JSON.stringify([...K])}`); // prettier-ignore
    for (const k of ["werkbank.welt", "werkbank.broker", "werkbank.weltbaum", "werkbank.blaetter"]) if (klonWert(k) !== gitRuf("config", "--get", k).stdout.trim()) f.push(`klonWert(${k}) „${klonWert(k)}“ ≠ git config „${gitRuf("config", "--get", k).stdout.trim()}“`); // prettier-ignore
    // die Glieder des Rundwegs (wort.cjs `rundwegGlieder`): Sockel 39 · Raum 6 · Quittung 11 · Antwort 13 (gemessen 10.12.), ein fehlendes Glied „–“
    const G = WL().rundwegGlieder({ t0: 0, offen: 39, raum: 45, quittung: 56, ende: 69 });
    if (G.text !== "Sockel 39 · Raum 6 · Quittung 11 · Antwort 13 ms" || G.ganz !== 69 || WL().rundwegGlieder({ t0: 0, ende: 5 }).sockel !== null) f.push(`die Glieder des Rundwegs: ${G.text}`); // prettier-ignore
    return f;
}
function rufUhrAn(was, schwelleMs = 0) {
    if (RUF_UHR.an) return;
    RUF_UHR.an = was;
    RUF_UHR.faden = require("perf_hooks").monitorEventLoopDelay({ resolution: 20 });
    RUF_UHR.faden.enable();
    process.on("exit", () => {
        RUF_UHR.faden.disable();
        rufGlied("Ende");
        // (platz7 A150) die Zeilen der Uhr stehen in EINEM Schreiben: der Haushalt setzt das Bild des Griffs einmal dahinter
        const zeilen = [];
        if (uhrZeigt(performance.now() - RUF_UHR.null, schwelleMs)) zeilen.push(rufUhrZeile(RUF_UHR.an, RUF_UHR.marken, RUF_UHR.neben, RUF_UHR.faden.max / 1e6)); // prettier-ignore
        const wd = require("worker_threads").workerData;
        zeilen.push(wd && wd.handStand && Number.isFinite(wd.handStand.t0) && RUF_UHR.marken.length ? uhrNullNerv(RUF_UHR.marken[0][1], Date.now() - wd.handStand.t0) : null); // prettier-ignore
        zeilen.push(fadenHaltNerv(RUF_UHR.an, RUF_UHR.faden.max / 1e6), kopfWorteNerv(RUF_UHR.marken));
        zeilen.push(ladenWarmNerv(wd && wd.handStand, RUF_UHR.marken.length && RUF_UHR.marken[0][0] === "Laden" ? RUF_UHR.marken[0][1] : NaN)); // prettier-ignore
        const z = zeilen.filter(Boolean);
        if (z.length) console.log(z.join("\n"));
    });
}
const hat = (k) => argv.includes("--" + k);
const SELBST = hat("selbsttest"); // `<befehl> --selbsttest`: das Urteil ohne Welt
// DIE TÜR OHNE FLAG (tuer1 8.12.): die Heim-Tür des Baums (scripts/lib/welt-boot.cjs `heimLesen`, gelegt von `brief`), wenn sie an
// DIESEM Gerät steht — sonst die stehende Welt des Geräts (`werkbank.welt` aus der config des Klons, ohne git-Ruf) — sonst 4490. Bis hier
// fiel jeder Griff ohne `--port` an 4490, wo an der Radeon nichts steht (`akt`, `bild`: ECONNREFUSED, gemessen 8.12. 13:2x). Wer eine
// Welt startet, stoppt, lädt oder übergibt, und jeder Selbsttest, bleibt bei 4490 — nie trifft ein `stop` ohne Flag die Meister-Welt
const PORT_OHNE_FLAG = (() => {
    const WB = require("./welt-boot.cjs");
    if (!WB.heimGilt(process.argv, process.env)) return 4490;
    const h = WB.heimLesen(root);
    if (h && WB.heimZiel([], {}, h, require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40)).host === null) return h.port;
    try {
        const g = WB.gitVerzeichnis(root);
        const gemein = fs.existsSync(path.join(g, "commondir")) ? path.resolve(g, fs.readFileSync(path.join(g, "commondir"), "utf8").trim()) : g; // prettier-ignore
        const m = /\[werkbank\][^[]*?^\s*welt\s*=\s*(\d+)/m.exec(fs.readFileSync(path.join(gemein, "config"), "utf8"));
        if (m) return Number(m[1]);
    } catch {
        /* ohne Klon-config: 4490 */
    }
    return 4490;
})();
const PORT = Number(opt("--port", process.env.WERKBANK_PORT || PORT_OHNE_FLAG));
const SEITEN_PORT = PORT - 1;
// Das Holz-Profil der Welt: ohne Wahl erkennt sie swiftshader und fährt „kienspan" (ohne Schatten,
// kleiner Ring) — Kosten-Fragen für das Schöpfer-Holz stellen `--holz voll`.
const HOLZ = opt("--holz", process.env.WERKBANK_HOLZ || "");
const ECHT = hat("echt");
// DIE GPU-FEHLER-LINSE nur auf Zuruf (`start --gpu-fehler`): sie hüllt jeden Draw in eine JS-Probe — eine Zeit-Messung
// (lauf, gpu-bank, band) liefe sonst mit ihrer Last.
const GPU_FEHLER = hat("gpu-fehler");
// DER MESSORT VOR DEM BOOT (`start --ort <id>`): ein Ort ohne Dorf-Zug (`dorfZug: false` im Haushalt) sperrt den Auto-Zug ab
// dem ersten Skript der Seite — sonst käme ein im Boot losgegangener Auftrag danach an, und jeder Boot mäße eine andere Szene.
// `umstellen --ort` stellt den Ort, wie er im Haushalt steht — der Dorf-Ort schaltet den Zug dort wieder an.
const START_ORT = argv[0] === "start" ? opt("--ort", null) : null;
// der Start-Ort als Platz (`ladeOrt`, werk9): wohin jede Ladung den Spieler stellt, solange die Tür keinen Stand von ihm gelesen hat
const START_MESSORT = START_ORT ? require("./welt-orte.cjs").messort(START_ORT) : null;
// DAS FENSTER DER SITZUNG (`start --fenster <B>x<H>`, w28-probe-schirm): die Welt lebt ab dem Boot in dieser Größe; ohne Wort 640 × 360
// DIE ÜBERGABE DER TÜR (`start --uebergabe --port P`, werk 7 5.12.): der neue Prozess übernimmt den LEBENDEN Browser der Werkbank an
// Port P und ihre Ports, statt Browser und Welt neu zu gebären — neuer Tür-Code lebt ohne Neu-Laden der Seite (unten `starte`).
// DER RUF KEHRT NICHT ZURÜCK (Koordinator 18.12. 13:05, ein Lauf hing 20 min daran): dieser Prozess IST danach die Tür und läuft aus dem
// Baum, aus dem er gerufen wurde — als Hintergrund rufen, nie im Vordergrund warten; zurück holt sie derselbe Ruf aus dem anderen Baum
const UEBERGABE = argv[0] === "start" && hat("uebergabe");
// DIE SEITE OHNE WELT (`start --ohne-welt`): die Tür über einer leeren Seite mit einem Zähler (`__seitenId`, `__ticks`) — der Beweis
// der Übergabe an einer Wegwerf-Tür, ohne eine zweite Welt zu laden (7,8 GB); jedes Laden geht dorthin, nie zu `index.html`
const OHNE_WELT = argv[0] === "start" && hat("ohne-welt");
const LEER_SEITE = "data:text/html,<title>werkbank-ohne-welt</title><script>window.__seitenId=Math.random().toString(36).slice(2);window.__ticks=0;window.r=null;window.THREE=null;setInterval(()=>window.__ticks++,100)</script>"; // prettier-ignore
const startFenster = () => {
    const m = /^(\d+)x(\d+)$/.exec(String(opt("--fenster", process.env.WERKBANK_FENSTER || "640x360")));
    if (!m) throw new Absage("--fenster erwartet <Breite>x<Höhe>, z. B. 1920x1080");
    return { width: +m[1], height: +m[2], deviceScaleFactor: 1 };
};
// DIE SEITE der echten Welt: `--seite` (oder WERKBANK_SEITE) hat EINE Bedeutung — die URL des save-servers
// (Ursprung, z. B. http://localhost:4312), nie eine Portnummer. Alles andere bricht laut ab, statt still eine
// falsche Adresse („5312/") zu bauen.
const echtSeite = () => {
    const s = String(opt("--seite", process.env.WERKBANK_SEITE || "http://localhost:4312"));
    if (!/^https?:\/\/[^/\s]+\/?$/.test(s))
        throw new Absage(`--seite/WERKBANK_SEITE erwartet die URL des save-servers (http://host:port), nicht „${s}"`);
    return s.replace(/\/$/, "");
};
const SERIE = opt("--serie", process.env.WERKBANK_SERIE || "");
// DAS LANGSAME GERÄT AM SCHNELLEN (`start --drossel <n>`, w28-welt-steht): der Haupt-Faden der Seite läuft n-mal langsamer (CDP
// `Emulation.setCPUThrottlingRate`, die Sitzung bleibt angehängt, über jede Ladung) — die GTX 1050 mit dem i7-950 von 2009 an der
// Radeon nachgestellt: was die Welt beim „steht" noch nicht zeichnete, zeigt sich hier, nie erst auf dem fremden Läufer
const DROSSEL = +opt("--drossel", 0) || 0;
// … und sein GPU-Prozess (`start --pipeline-verzug <ms>`): die asynchronen Pipelines stehen in EINER Schlange, jede <ms> nach der
// vorigen — die GTX 1050 übersetzt kalt (leerer Treiber-Cache) in einer Schlange auf dem alten Kern, was nach dem Bild bestellt
// wird, steht hinten; die Drossel des Haupt-Fadens allein bremst den GPU-Prozess nie
const PIPELINE_VERZUG = +opt("--pipeline-verzug", 0) || 0;
// … und seine Platte (`start --abruf-verzug <ms> [--abruf-muster <regex>]`): jede Antwort eines Abrufs der Seite (mit Muster: nur,
// deren Adresse es trifft) kommt <ms> später — die kalte HDD der GTX 1050 (der zweite Start liest aus dem Cache des Systems)
const ABRUF_VERZUG = +opt("--abruf-verzug", 0) || 0;
const ABRUF_MUSTER = opt("--abruf-muster", "");

// ── Client ──────────────────────────────────────────────────────────────────────────────────────
const rufe = (weg, nutzlast) => werkbankRuf(PORT, weg, nutzlast);
// der Name der Tür, an die ein Ruf ohne Flag WIRKLICH geht (welt-boot `rufOrt`; reise1, tuer1 8.12.: Heim-Tür OMEN hieß „:4496“)
const tuerOrt = (weg) => rufOrt(weg, PORT);
const evalRuf = (code) => rufe("/eval", { code });
// DER RUF NEBEN DEM HALTENDEN AKT (die Tür, koordinator 4.12. „keine warteschlangen“): was die Welt nur LIEST oder nur ihre Stimme
// setzt (Bruch-Buch, Streifen) — die Karte, die Stimme vor und nach dem Tausch, der Nerv, das Tafel-Lesen der Folge — geht über
// `/lesen` an der Reihe vorbei; nur tausch · probe · umstellen · reload · bild · eval halten die Tür. Eine Werkbank vor ihrem
// Neustart (ihr `/akt` trägt kein `laut`) kennt den Weg nicht — dann durch die Tür
WERKBANK_NAMEN.nebenWeg = null;
const nebenRuf = async (code) => {
    if (WERKBANK_NAMEN.nebenWeg === null) WERKBANK_NAMEN.nebenWeg = Array.isArray((await rufe("/akt").catch(() => ({}))).laut) ? "/lesen" : "/eval";
    return rufe(WERKBANK_NAMEN.nebenWeg, WERKBANK_NAMEN.nebenWeg === "/eval" ? { code, art: "liest" } : { code });
};
// DER LESE-RUF DER TAFEL (Koordinator 4.12.): Stand und Preis der Folge gehen NUR über `/lesen` — nie ein Akt der Tür, nie ein Bruch des
// Fensters; eine Werkbank ohne `/lesen` gibt keine Akte (der Grund steht), nie ein eval an seiner Stelle
const leseRuf = (code) => rufe("/lesen", { code });
// DER NAME EINES eval-TEXTS (w28-seiten-stille): `werkbank/eval/<Name>.js` — der Name des Rufers (`name`), sonst die erste benannte
// Funktion des Texts (die Probe der Punkte-Maschine: „return (async function startDorfInnen(o) {…})(r, T, …)"), sonst die Nummer des Rufs
WERKBANK_NAMEN.evalNummer = 0;
const evalName = (b) => {
    const n = (b && b.name) || (String((b && b.code) || "").match(/\bfunction\*?\s+([A-Za-z_$][\w$]*)/) || [])[1] || "ruf-" + ++WERKBANK_NAMEN.evalNummer;
    return "werkbank/eval/" + String(n).replace(/[^\w$.-]/g, "_") + ".js";
};
const umstellen = (o) => rufe("/umstellen", o);
const ergebnis = (a) => a.ergebnis || { fehler: a.fehler || "kein Ergebnis" };
// DAS ENDE eines Befehls: die Antwort (ein Satz oder das JSON) und der Exit — 0 nur, wenn `gruen`; ein Fehler ist nie grün
const endeMit = (t, gruen) => (console.log(typeof t === "string" ? t : JSON.stringify(t, null, 1)), process.exit(gruen ? 0 : 1));
// DAS URTEIL AM ENDE EINES BEFEHLS: `fehler` als Zeichenkette ist sein Versagen, `zeit` das Urteil der Böe (`bild --zeit`, `zeit.rot`).
// Eine Ausgabe, die unter `zeit` anderes trägt, ist ROT beim Namen, und ihr Inhalt steht trotzdem da — bis 25.11. brach das Ende
// mit TypeError ab und verlor sie (`umstellen --ort ufer` nach 869 s, die Zeit des Orts unter `zeit`; sie heißt `ortZeit`)
const befehlUrteil = (o) =>
    o?.bildTot
        ? { gruen: false, befund: o.bildTot } // (werk22) die schwarze Welt am Ende des Akts: die erste Zeile jeder Antwort
        : o?.zeit != null && !Array.isArray(o.zeit.rot)
        ? { gruen: false, befund: "die Ausgabe trägt `zeit` ohne das Urteil der Böe (`zeit.rot`) — die Zeit eines Orts heißt `ortZeit`" }
        : o?.gpu?.rot?.length
          ? { gruen: false, befund: `die GPU im Akt: ${o.gpu.rot.join(" · ")}` }
          : { gruen: !!o && !(typeof o.fehler === "string" || o.zeit?.rot.length) };
// `--eigen`: die Welt als Kind von `start` am EINEN Tor (welt-boot `werkbankTor`, bereit am Ereignis), gestoppt am Ende
const eigeneWelt = async (zusatz, tor) => (hat("eigen") ? ((tor = werkbankTor(PORT, zusatz)), await tor.bereit, tor.stop) : null);
// `--datei`: das Ergebnis dorthin; das Ende eines Urteils `{ urteil, befunde }` unter seinem Namen
const dateiAb = (o) => opt("--datei") && jsonAb(path.resolve(opt("--datei")), o);
const urteilEnde = (name, u) => endeMit(`${name} ${u.urteil}${u.befunde.length ? ": " + u.befunde.join(" | ") : ""}`, u.urteil === "GRUEN");

// DIE SICHTBARE BÖE (vegetation.K2 Staffel 1, `bild --zeit Δt`): die zeitliche Luma-Varianz zweier Ausgabe-Bilder (Rec. 709 auf
// sRGB 0–255, `luma709`, Δt auseinander unter der Bild-Uhr der Bühne) auf den Pixeln der Maske `nah` (0–15 m), in der Seite `__boeVarianz`.
// Das Urteil: das Nah-Feld trägt ≥ 5 % des Bilds (NAH), am Kamm der Böe liegt die Varianz ≥ 2× über dem Rausch-Boden (die Paare
// bei Wind 0, nie unter 1 Stufe²; RAUSCH-BODEN), und der Kamm bewegt ≥ 2× so viel wie das Tal (LAUFZEIT) — die EINE wandernde Böe
// (WIND_BOE) erreicht den Ort zu ihrer Laufzeit; Flimmern oder ein eigener Sinus je Schicht hebt beide gleich. Je Zeitpunkt zwei
// Paare in Quadratur der Halm-Phase (uWindTime · 1,7 in `_windSwayOffset`, `viertel` = π/2 / 1,7 s): cos² + sin² hebt die Phase
// des Halms heraus, Kamm und Tal unterscheidet nur die Böe.
const BOE = { nahM: 15, viertel: Math.PI / 2 / 1.7 };
function boeVarianz(a, b, nah) {
    let s = 0,
        n = 0;
    for (let p = 0; p < nah.length; p++) if (nah[p]) (n += 1), (s += (luma709(b, p * 4) - luma709(a, p * 4)) ** 2);
    return n && s / n;
}
// `nah` zählt das Nah-Feld in 2,5 % des Bilds; `rot` nennt nah, ueber (Rausch-Boden) und lauf (Laufzeit) unter 2 beim Namen
const boeUrteil = ({ nahAnteil: n, kamm: K, tal: T }) => {
    const z = { nah: n * 40, ueber: K.v / Math.max(K.boden, 1), lauf: (K.v - K.boden) / Math.max(T.v - T.boden, 1e-3) };
    return Object.assign(z, { rot: Object.keys(z).filter((x) => z[x] < 2) });
};
// Der Selbsttest ohne Welt: die Varianz misst ΔY² nur im Nah-Feld; der Lauf an der Mess-Wiese und eine Böe über Flimmern sind GRÜN,
// Wind 0 (die Mutante), Flimmern allein, ein Sinus je Schicht ohne Böe (Kamm ≈ Tal) und ein Bild ohne Nah-Feld ROT beim Namen.
function boeSelbsttest() {
    const f = Math.abs(boeVarianz([10, 10, 10, 0, 9], [13, 13, 13, 0, 0], [1, 0]) - 9) > 1e-9 ? ["ΔY² im Nah-Feld"] : [];
    for (const [n, kv, tv, b, soll] of [[0.5, 3006, 843, 0, ""], [0.5, 1e-3, 0, 1e-3, "ueber,lauf"], [0.5, 30, 28, 20, "ueber,lauf"], [0.5, 90, 50, 40, ""], [0.5, 1470, 1427, 0, "lauf"], [0.01, 3006, 843, 0, "nah"]]) {
        const rot = boeUrteil({ nahAnteil: n, kamm: { v: kv, boden: b }, tal: { v: tv, boden: b } }).rot.join();
        if (rot !== soll) f.push(`${soll} ≠ ${rot}`);
    }
    // das Ende des Befehls liest `zeit` nur als Urteil der Böe — Täter: `umstellen` mit der Zeit des Orts unter `zeit` → ROT beim Namen
    for (const [n, o, gruen, befund] of [
        ["Böe grün", { zeit: { rot: [] } }, true, false],
        ["Böe rot", { zeit: { rot: ["lauf"] } }, false, false],
        ["Ort mit ortZeit", { ort: { id: "ufer" }, ortZeit: { uhr: 0.35, wetter: "sunny" } }, true, false],
        ["Täter: die Zeit des Orts unter zeit", { ort: { id: "ufer" }, zeit: { worte: ["setze uhrzeit 0.35"], uhr: 0.35 } }, false, true],
    ]) {
        const u = befehlUrteil(o);
        if (u.gruen !== gruen || !!u.befund !== befund) f.push(`Ende ${n}: ${JSON.stringify(u)}`);
    }
    return f;
}

// DER TIER-ZÄHLER (Seiten-Kontext): die Tiere streuen zwischen Boots stark und stören jede ABAB-Folge — je Messung steht
// ihre Zahl daneben, ein Weltzustand, kein
// Urteil: gesamt, im Sichtkegel des Hauptbilds (die Körper-Kugel des Spiels, `_kreaturAusserBlick` — dieselbe Frage wie Ruhe,
// Satz und `lauf --wandern kreis`; davon nah ≤ `ANALOG_NAH_M`), mit Schatten-Wurf je Kaskade (ein sichtbarer werfender Leib,
// dessen Körper-Kugel das Frustum der Kaskaden-Kamera trifft), die Arten (die Gattung) gesamt und im Sichtkegel.
function tierZahl() {
    const T = THREE;
    const st = r.state;
    const frustum = (kam) => kam && r._frustumVon(kam, true);
    const cam = st.camera;
    const csm = st.csmNode;
    const dl = st.directionalLight;
    const kf = (csm?.lights?.length ? csm.lights.map((l) => l?.shadow?.camera) : dl?.shadow ? [dl.shadow.camera] : []).map(frustum);
    const nahM = r._feldGrenzen(false).ein; // die Nah-Grenze des lebenden Schirms (bis 3.12. ANALOG_NAH_M, der Schirm des Solls)
    const aus = { gesamt: 0, sicht: 0, sichtNah: 0, schatten: {}, arten: {}, artenSicht: {} };
    kf.forEach((_, i) => (aus.schatten["k" + i] = 0));
    const sicht = frustum(cam), kugel = new T.Sphere();
    for (const c of st.creatures) {
        const u = c.userData, art = u.gattung || u.soul || "?";
        aus.gesamt++;
        aus.arten[art] = (aus.arten[art] || 0) + 1;
        if (!r._kreaturAusserBlick(c, sicht, 0)) {
            aus.sicht++;
            aus.artenSicht[art] = (aus.artenSicht[art] || 0) + 1;
            if (cam.position.distanceTo(c.position) <= nahM) aus.sichtNah++;
        }
        let wirft = false;
        c.traverseVisible((n) => (wirft = wirft || (n.isMesh && n.castShadow)));
        kugel.set(c.position, u._ruheKugelR).center.y += u._ruheKugelH;
        if (wirft) kf.forEach((f, i) => f?.intersectsSphere(kugel) && aus.schatten["k" + i]++);
    }
    return aus;
}

// DAS EINSCHWINGEN DER BAND-MESSUNG (Seiten-Kontext): der Spiel-Takt läuft mit der Bühne (Mittag · Sonne · Sommer),
// bis der Bau ruht — die Foundry-Schlange leer und kein Auftrag im Flug, kein Karten-Bake offen, kein Streu-Nachschub,
// keine aufgeschobene Streu-Region, kein Chunk im Bau, kein Dorf-Export unterwegs und keine wachsende Siedlung (der
// Messort dorf läuft mit dem Dorf-Zug; die EINE Liste `einschwingOffen`, band-urteil), und die Zahl der Chunks, der
// lebenden Instanzen und der
// ungebauten Bauten in der Mesh-Zone steht
// still — `ruhig` Takte am Stück. Ein Bau, der in Ruhe ungebaut bleibt (Bake-Lücke), steht im Ergebnis. Deckel `capMs`:
// dann `eingeschwungen: false`, und die Ratsche verweigert den Nachzug.
function bandEinschwingen(k) {
    return (async () => {
        const st = r.state;
        const RUHIG = k.ruhig || 30;
        // DIE VOLLE WELT: der Regler maß hier Takte mit 50 ms Pause (65 ms je Frame) und drosselte auf loadScale 0 —
        // je nach Vorgeschichte stand die Messung auf einer anderen Welt (Streu-Stufen, Laub-Radius). Die Decke geht hoch
        // (`perfTargetMs` 1000, wie `lauf --regler voll`), der PID wächst auf 1: das Band misst die volle Welt. Die
        // Werkbank setzt die Decke nach den Proben zurück.
        if (window.__bandDecke == null) window.__bandDecke = st.perfTargetMs;
        st.perfTargetMs = 1000;
        const t0 = performance.now();
        const dl = t0 + (k.capMs || 240000);
        let takte = 0,
            ruhig = 0,
            vor = null,
            o = {};
        const stand = () => {
            let instanzen = 0;
            if (st.archInstanceGroups)
                for (const g of st.archInstanceGroups.values()) instanzen += g.mesh ? g.mesh.count : 0;
            const ls = st.perfSense ? +st.perfSense.loadScale.toFixed(3) : 1;
            return { chunks: st.voxelChunks ? st.voxelChunks.size : 0, instanzen, ungebaut: __ungebaut(), loadScale: ls };
        };
        while (performance.now() < dl) {
            // DER TAKT UND SEIN BILD (`__werkTakt`, wie der Takt des Orts in `/umstellen` seit 4f098fa6): bis 31.10. schlief das
            // Band je Takt 50 ms — am Messort genesis (ferne.K2#2) trugen die 40 Takte des Einschwingens und 5 × 20 Takte zwischen
            // den Proben 7 s Schlaf, nie das Werk
            const bild = __werkTakt();
            takte++;
            // was die Welt noch baut — die EINE Liste (band-urteil `einschwingOffen`, mit der Dorf-Wache des Messorts dorf)
            o = __einschwingOffen(r);
            const s = stand();
            if (s.loadScale < 1) o.loadScale = s.loadScale;
            if (vor) for (const key of Object.keys(s)) if (s[key] !== vor[key]) o[key] = `${vor[key]}→${s[key]}`;
            vor = s;
            ruhig = Object.keys(o).length ? 0 : ruhig + 1;
            if (takte >= 40 && ruhig >= RUHIG) break;
            await bild;
        }
        return {
            eingeschwungen: ruhig >= RUHIG,
            takte,
            ms: Math.round(performance.now() - t0),
            stand: vor,
            offen: Object.keys(o).length ? o : null,
        };
    })();
}

// DIE PROBEN DER BAND-MESSUNG (Seiten-Kontext): `n` Zähl-Frames, zwischen zweien `zwischen` Spiel-Takte mit der Bühne
// (die Tiere wandern, der Takt rechnet weiter) — die Werkbank nimmt je Klasse × Pass das Maximum (`zensusMax`).
function bandProben(k) {
    return (async () => {
        const proben = [];
        for (let i = 0; i < (k.n || 6); i++) {
            if (i) for (let t = 0; t < (k.zwischen || 20); t++) await __werkTakt(); // ein Bild je Takt, wie das Einschwingen
            __buehne();
            try {
                if (r.state.fernRing) r._tickFeldPass(r.state.fernRing);
            } catch {}
            proben.push(await __drawZensus({ alle: true }));
        }
        return proben;
    })();
}

// DER POP UNTER BEWEGUNG (lod.K2 Staffel 1, die Messung der Station: koordination `bericht/2910-lod-k5/pop.js`; Seiten-Code, `r`
// die Welt): im Ego-Auge an der Mess-Wiese 4 m/s ins Offene, EINE Sekunde = 4 m in 8 Schritten zu 0,5 m. Je Schritt dieselbe Pose
// zweimal aus dem Ausgabe-Pfad (1920 × 1080): A mit dem Stand der Welt vom vorigen Ort, B nach 12 Takten des Spiels am neuen — jeder
// Pixel mit ΔLuma > 18 (Rec. 709) ist ein Pop, den keine Bewegung erklärt (die Blende dithert in beiden dieselbe Folge); die Treue
// nimmt A ein zweites Mal und bricht an jedem Byte. Je Schritt beim Namen, was zwischen A und B eintrat: die Karten-Dinge, die zum
// ersten Mal gezeichnet stehen (Zahl, nächster Abstand), und die Bauten, die ihre Stufe wechselten.
// DER LICHTMESSER DER TREUE (w28-pop-treue): zwei Aufnahmen derselben Szene zeichnen mit derselben Belichtung und demselben Boden
// des Rückstrahls (`info.licht` des gezählten Bilds, `__ausgabeAufnahme`) — sonst trug der erste Schuss den Lichtmesser seiner
// Vorgeschichte (`_rueckstrahlJetzt`: beide Böden unter der Belichtung des Schusses davor gemessen, die Aufwärm-Bilder unter der
// neuen; GTX 1050 an der Mess-Wiese: Boden 0,3866915 ↔ 0,3864365, die Treue 16 496 Bytes). Leer = gleich.
function treueLicht(a, b) {
    if (!a || !b || !Array.isArray(a.boden) || !Array.isArray(b.boden)) return "DER LICHTMESSER: ungemessen (das gezählte Bild trägt kein `info.licht`)";
    const z = (v) => v.map((x) => +x.toPrecision(7)).join("/");
    const t = [];
    if (a.k !== b.k) t.push(`die Belichtung ${+a.k.toPrecision(7)} ↔ ${+b.k.toPrecision(7)}`);
    if (z(a.boden) !== z(b.boden)) t.push(`der Boden des Rückstrahls ${z(a.boden)} ↔ ${z(b.boden)}`);
    return t.length ? `DER LICHTMESSER: ${t.join(", ")} — der erste Schuss maß unter dem Licht seiner Vorgeschichte (_rueckstrahlJetzt)` : "";
}

function treueLichtSelbsttest() {
    const g = { k: 0.51881, boden: [0.386436, 0.488962, 0.106928] };
    const f = [];
    if (treueLicht(g, { ...g, boden: [...g.boden] }) !== "") f.push("gleiches Licht nennt einen Täter");
    if (!/Boden des Rückstrahls 0\.3866915/.test(treueLicht({ ...g, boden: [0.3866915, 0.488962, 0.106928] }, g))) f.push("der Boden von main (0,3866915 ↔ 0,386436) bleibt ungenannt");
    if (!/Belichtung 0\.5219376 ↔ 0\.51881/.test(treueLicht({ ...g, k: 0.5219376 }, g))) f.push("die Belichtung des Schusses davor bleibt ungenannt");
    if (!/ungemessen/.test(treueLicht({ k: 1 }, g))) f.push("ein Bild ohne Boden gilt als gleich");
    return f;
}

// DER WURF DER STUFE (w28-pop-treue): eine Kachel der Wiese (Nähe, Ferne), die zwischen A und B neu baute, wirft an derselben
// Zelle dieselben Büschel — unter dem Anteil BEIDER Bauten (die Ferne baut mit dem Auge mehr dazu, nie anders). Ein Büschel, das
// dort fehlt oder dazukommt, warf die Stufe der Chunks (GTX 1050 an der Mess-Wiese, Schritt 4: drei Chunks 2→1, 31 Kacheln der
// Ferne neu, 18 Büschel weg und 19 dazu — 426 der 591 Pop-Pixel um sie). `alt`, `neu`: { anteil, zellen: [[gi|gj, o]] }.
// Rückgabe: { weg, dazu } — die Zellen beim Namen.
function wurfWechsel(alt, neu) {
    const a = Math.min(alt.anteil, neu.anteil);
    const [A, B] = [alt, neu].map((k) => new Set(k.zellen.filter((z) => z[1] < a).map((z) => z[0])));
    return { weg: [...A].filter((c) => !B.has(c)), dazu: [...B].filter((c) => !A.has(c)) };
}

function wurfWechselSelbsttest() {
    const f = [];
    const k = { anteil: 0.5, zellen: [["1|1", 0.1], ["1|2", 0.3]] };
    const w = (a, b) => wurfWechsel(a, b);
    if (w(k, k).weg.length + w(k, k).dazu.length) f.push("derselbe Wurf nennt einen Wechsel");
    const mehr = { anteil: 0.8, zellen: [...k.zellen, ["2|2", 0.7]] };
    if (w(k, mehr).weg.length + w(k, mehr).dazu.length) f.push("die Ferne, die mit dem Auge mehr dazu baut, gilt als Wechsel");
    const anders = { anteil: 0.5, zellen: [["1|1", 0.1], ["3|3", 0.2]] };
    const r = w(k, anders);
    if (r.weg.join() !== "1|2" || r.dazu.join() !== "3|3") f.push("das getauschte Büschel (1|2 weg, 3|3 dazu) bleibt ungenannt");
    return f;
}

// DIE KACHEL FÄLLT ERST MIT IHREM NACHFOLGER (w28-pop-treue): eine Kachel der Wiese (Nähe n, Ferne f) oder der Nah-Streu (s), deren
// Boden, Wasser oder Weite sich ändert, steht mit ihrem alten Satz, bis ihr Neubau sie ablöst — nie ein Takt ohne sie. `reihe`:
// je Takt die stehenden Kacheln (Familie:Schlüssel); `steht[t]`: vor Takt t stand die Welt, es regte sich nur die Boden-Karte
// (der Zwang des Gangs — das Gesetz will jede Kachel weiter); `frei`: die Kacheln, die das Gesetz gehen und wiederkommen lässt
// (die Kachel der Ferne, in der das Auge steht: ganz diesseits der Übergabe trägt sie nichts). Ein LOCH: die Kachel stand in
// t − 1, fehlt in t und steht später wieder (`dauer` Takte) — oder fehlt, während die Welt steht (`dauer` null: sie blieb weg).
// GTX 1050 an der Mess-Wiese, Schritt 4 (drei Chunks 2→1): 46 Kacheln der Ferne fehlten im zweiten Schuss, zwölf Takte nach
// ihrem Fall; der Gegenlauf ohne Wechsel der Stufe (74 Kacheln fallen einmal) popte 159 statt ~30 px.
// Rückgabe: die Löcher beim Namen [{ key, t, dauer }].
function kachelLoch(reihe, steht, frei) {
    const [aus, faellt] = [[], new Map()];
    for (let t = 1; t < reihe.length; t++) {
        for (const key of reihe[t - 1]) if (!reihe[t].has(key) && !frei.has(key)) faellt.set(key, t);
        for (const [key, t0] of faellt)
            if (reihe[t].has(key)) (aus.push({ key, t: t0, dauer: t - t0 }), faellt.delete(key));
    }
    for (const [key, t0] of faellt) if (steht[t0]) aus.push({ key, t: t0, dauer: null });
    return aus;
}

function kachelLochSelbsttest() {
    const f = [];
    const R = (...takte) => takte.map((s) => new Set(s.split(" ").filter(Boolean)));
    const L = (reihe, steht = [], frei = []) => kachelLoch(reihe, steht, new Set(frei)).map((x) => `${x.key}@${x.t}×${x.dauer}`).join(); // prettier-ignore
    if (L(R("n:1,1 f:0,0", "n:1,1 f:0,0", "n:1,1 f:0,0"))) f.push("der stehende Bestand nennt ein Loch");
    if (L(R("n:1,1 n:2,1", "n:2,1", "n:2,1 n:3,1"))) f.push("die Kachel, die den Ring verlässt, und die, die ihn betritt, gelten als Loch");
    if (L(R("f:0,0", "", "", "f:0,0")) !== "f:0,0@1×2") f.push("die Kachel, die zwei Takte fehlt und wiederkommt (f:0,0@1×2), bleibt ungenannt");
    if (L(R("f:0,0 f:1,0", "f:1,0", "f:0,0 f:1,0"), [], ["f:0,0"])) f.push("die Kachel der Ferne unter dem Auge gilt als Loch");
    if (L(R("s:4,4", "", ""), [false, true, true]) !== "s:4,4@1×null") f.push("die Kachel, die bei stehender Welt wegbleibt (s:4,4@1×null), bleibt ungenannt");
    if (L(R("s:4,4", "", ""), [false, false, false])) f.push("die Kachel, die im Gehen den Ring verlässt, gilt bei stehender Welt als Loch");
    return f;
}

// DIE GRÖSSE DER FERNE AM NEUBAU (w28-pop-treue): eine Kachel der Ferne, die zwischen A und B neu baute, zeichnet jedes Büschel,
// das blieb, in derselben GRÖSSE (v · s, `_halmFerne`) — das Gesetz der Ferne am Auge des Schusses über der FRACHT der Instanz
// (der Fuß, die Ebene des Gesetzes in Element 3 und 7, die Ordnung in 11: der Puffer der Senke, den der Stoff und die Wahl der
// GPU lesen). Springt sie, würfelte der Neubau das Gesetz neu: bis w28-pop-treue las es die Stand-Ebene der Stufen-Karte (GTX
// 1050 an der Mess-Wiese, die drei Schritte mit Wechsel 2→1: 7 von 261 gebliebenen Büscheln sprangen um > 0,1, bis 0,00 → 2,50;
// der Gang ohne das Lebende 550 Pop-Pixel, mit der Ebene des Gesetzes 288). `alt`, `neu`: [[Zelle, Größe]]. Rückgabe: die
// Sprünge über `tol` beim Namen [[Zelle, alt, neu]] — eine Größe, die keine Zahl ist, ist ein Sprung.
function groesseWechsel(alt, neu, tol = 0.1) {
    const A = new Map(alt);
    return neu.filter(([z, g]) => A.has(z) && !(Math.abs(g - A.get(z)) <= tol)).map(([z, g]) => [z, A.get(z), g]);
}

function groesseWechselSelbsttest() {
    const f = [];
    const k = [["1|1", 1], ["1|2", 0.4], ["2|2", 0]];
    if (groesseWechsel(k, k).length) f.push("dieselbe Größe nennt einen Sprung");
    if (groesseWechsel(k, [...k, ["3|3", 2.5]]).length) f.push("das Büschel, das die Ferne mit dem Auge dazu baut, gilt als Sprung");
    if (groesseWechsel(k, [["1|1", 1.05], ["1|2", 0.35]]).length) f.push("eine Größe im Band (≤ 0,1) gilt als Sprung");
    const r = groesseWechsel(k, [["1|1", 1], ["1|2", 2.5], ["2|2", 0]]);
    if (r.length !== 1 || r[0].join() !== "1|2,0.4,2.5") f.push("das Büschel, das am Neubau von 0,4 auf 2,5 springt, bleibt ungenannt");
    if (groesseWechsel(k, [["1|1", NaN]]).length !== 1) f.push("eine Fracht ohne Zahl (NaN) gilt als gleich");
    return f;
}

Object.assign(WERKBANK_NAMEN, { fehlerText, statikServer, startePuppeteer, browserUebernehmen, browserAbgeben, werkbankRuf, werkbankAutor, attrappeAn, selbsttestTuer, werkbankTor, seitenAbbruch, root, selbsttestEnde, sleep, hauptLauf, opt, pngDatei, WARTEN_SEITE, ausDatei, path, fs, stammLib, jsonLesen, jsonSchreiben, ortZug, halteBis, rufOrt, fernHost, Absage, fangAntwort, fangSelbsttest, STAPEL_ZEILE, autorName, http, AA, AUSGABE_INSTALL, wetterUrteil, buehneSelbsttest, nahFolgtSelbsttest, schussSelbsttest, LL, LEBEWESEN, lebewesenPose, lebewesenSelbsttest, istSoll, ZAEHLER_INSTALL, FALTE_INSTALL, gangLauf, heapStichprobe, heapBuecher, FLUSS_INSTALL, SICHT, DIAET, STAND, SP, GPU_FEHLER_INSTALL, GPU_FEHLER_OBJEKT, BAND, ZL, SK, AT, WIESE_INSTALL, BELEG_INSTALL, vramAbgriff, ZZ, HL, WW, SOLL_TAFEL, ordnerFuer, jsonAb, ablage, ablageIn, zeitAblage, sollAblage, AU, luma709, stammVersion, pruefsumme, kernStand, sollQuelle, gitStand, sollIstSchreiben, tafelText, argv, rufNull, FADEN_HALT_MS, fadenHaltNerv, uhrNullNerv, RUF_UHR, rufGlied, rufNeben, rufTuer, rufUhrZeile, FLUSS_MS, uhrZeigt, uhrSelbsttest, rufUhrAn, hat, SELBST, PORT_OHNE_FLAG, PORT, SEITEN_PORT, HOLZ, ECHT, GPU_FEHLER, START_ORT, START_MESSORT, UEBERGABE, OHNE_WELT, LEER_SEITE, startFenster, echtSeite, SERIE, DROSSEL, PIPELINE_VERZUG, ABRUF_VERZUG, ABRUF_MUSTER, rufe, tuerOrt, evalRuf, nebenRuf, leseRuf, evalName, umstellen, ergebnis, endeMit, befehlUrteil, eigeneWelt, dateiAb, urteilEnde, BOE, boeVarianz, boeUrteil, boeSelbsttest, tierZahl, bandEinschwingen, bandProben, treueLicht, treueLichtSelbsttest, wurfWechsel, wurfWechselSelbsttest, kachelLoch, kachelLochSelbsttest, groesseWechsel, groesseWechselSelbsttest }); // prettier-ignore
module.exports = { binden: () => { ({ WL, gitRuf, klonWert } = WERKBANK_NAMEN); } }; // prettier-ignore
