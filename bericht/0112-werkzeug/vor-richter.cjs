#!/usr/bin/env node
// DER VOR-RICHTER (1.12.2026; Wort des Schöpfers 15:37 „die cloudagenten arbeiten nicht mit gpu proben“): der Stations-Kandidat einer
// Bahn (cloud-post/<bahn>-station/*.diff, neu im Kopf gegenüber origin/main) fährt über dem Stand von punkte-maschine AM KOPF an der
// Radeon — BEVOR der Kopf gestempelt, gelandet und gesetzt wird. Er BUCHT NICHT und SETZT NICHT: keine Akte nach git, kein Schub; die
// Akten des Laufs liegen nur im Log-Ordner. Aufruf (der Ankunfts-Automat je Kopf):
//   bash vor-richter.sh <bahn> <kopf40> [kennung,kennung]      (oder node vor-richter.cjs …)
// stdout: je beanspruchte Station EINE Zeile „VOR-RICHTER <kennung> <GRÜN|ROT|UNGEMESSEN> · <Zahl oder Grund ≤ 160>“, bei Exit 2/3
// davor „VOR-RICHTER GRUND · <Grund>“; letzte Zeile „VOR-RICHTER ENDE <n grün>/<m> · <s> s“. Fortschritt auf stderr, alles ins Log.
// Exit 0 alle beanspruchten Stationen Richter GRÜN · 1 mindestens eine ROT · 2 kein Kandidat / Anspruch nicht lesbar / Kandidat passt
// nicht sauber auf den pm-Stand (die Datei beim Namen) · 3 Werkzeug-Fehler, Deckel (VR_DECKEL_S, Vorgabe 900 s) oder UNGEMESSEN.
// DER ANSPRUCH (die Kennungen, die der Kopf beansprucht), in dieser Reihe: (1) das dritte Argument · (2) cloud-post/<bahn>-station/
// ANSPRUCH.txt im Kopf (je Zeile eine Kennung) · (3) die LETZTE Stelle „buchbar:“ / „beansprucht:“ / „Anspruch:“ in cloud-post/<bahn>.md
// des Kopfs, bis zur ersten Klammer, „;“ oder „·“ · (4) die Kennungen im Betreff des Kopfs. Kurzformen („fossil#3“) lösen sich gegen
// den Katalog (stand.json von punkte-maschine) — eindeutig oder Exit 2.
// DER KANDIDAT je Datei: glatt (`git apply`), schon im pm-Stand (rückwärts glatt) oder Drei-Wege gegen seine Basis (die index-Zeile des
// Diffs, `git merge-file`); ein Konflikt ist Exit 2 mit Datei und Zahl der Stellen — nie ein stiller Rückfall auf den alten Stand.
// DER BAUM: ein eigener schlanker pm-Baum (VR_BAUM, Vorgabe <hier>/pm-vr; --no-checkout, nur die Pfade der Maschine wie hand-wand.sh),
// je Lauf an die pm-Spitze gehoben, danach die Stationen zurück; EIN Lauf je Baum (Sperre <baum>.sperre). punkte.cjs nimmt das
// GPU-Schloss selbst — nie unter gpu-lauf.sh rufen. Wände: nie AnazhRealm-pm-kand, nie pm-pruefland, nie der Auscheck des Haupt-Klons.
"use strict";
const cp = require("child_process"), fs = require("fs"), path = require("path");

const T0 = Date.now();
const DECKEL_S = +(process.env.VR_DECKEL_S || 900);
const REPO = process.env.VR_REPO || "C:/Users/micha/AnazhRealm-profiband";
const HIER = __dirname;
const BAUM = process.env.VR_BAUM || path.join(HIER, "pm-vr");
const BER_HOLEN = process.env.VR_BER_HOLEN || "C:/Users/micha/AppData/Local/Temp/claude/3c7f7ef9549389d2/9198e0cd-302f-42e2-be9b-9e3a035ce699/scratchpad/wz/ber-holen.cjs";
const GERAET = process.env.VR_GERAET || "radeon";
const PFADE = ["meisterkarte-quelle/src", "meisterkarte-quelle/punkte/punkte.cjs", "meisterkarte-quelle/punkte/hilfe.cjs", "meisterkarte-quelle/punkte/gpu-zeuge.cjs",
    "meisterkarte-quelle/punkte/konsum-zeuge.cjs", "meisterkarte-quelle/punkte/deckel.json", "meisterkarte-quelle/punkte/stand.json", "meisterkarte-quelle/punkte/weg.json",
    "meisterkarte-quelle/punkte/stationen", "meisterkarte-quelle/punkte/werkzeug", "meisterkarte-quelle/punkte/gegenlauf", ":(glob)meisterkarte-quelle/punkte/messung/*.json",
    ":(glob)vision/*", "vision/richter", "vision/pruefer", "vision/vorrat/klasse-offen.json"];
const STAT = "meisterkarte-quelle/punkte/stationen";

const [BAHN, KOPF_ARG, NUR_ARG] = process.argv.slice(2);
const stempel = ((d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + d.toTimeString().slice(0, 8).replace(/:/g, ""))(new Date()); // Ortszeit
const LAUF = path.join(HIER, "log", (BAHN || "ohne") + "-" + String(KOPF_ARG || "ohne").slice(0, 8) + "-" + stempel);
fs.mkdirSync(LAUF, { recursive: true });
const LOG = path.join(LAUF, "vor-richter.log");
const log = (s) => fs.appendFileSync(LOG, new Date().toTimeString().slice(0, 8) + " " + s + "\n");
const melde = (s) => (log(s), process.stderr.write("vr: " + s + "\n"));
const aus = (s) => (log("OUT " + s), process.stdout.write(s + "\n"));
const kurz = (s, n = 160) => { s = String(s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const sek = () => Math.round((Date.now() - T0) / 1000);
const rest = () => DECKEL_S - (Date.now() - T0) / 1000;

let aufraeumen = () => {};
let anspruch = [];
function ende(code, gruen, grund) {
    try { aufraeumen(); } catch (e) { log("AUFRÄUMEN brach: " + e.message); }
    if (grund) aus("VOR-RICHTER GRUND · " + kurz(grund, 300));
    aus("VOR-RICHTER ENDE " + (gruen || 0) + "/" + anspruch.length + " · " + sek() + " s");
    log("EXIT " + code + " · Log " + LAUF);
    process.exit(code);
}
process.on("uncaughtException", (e) => ende(3, 0, "Werkzeug-Fehler: " + (e && e.message ? e.message : e)));

function git(args, cwd = REPO, o = {}) {
    const r = cp.spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 30, ...o });
    if (r.error) throw r.error;
    return r;
}
function gitOk(args, cwd = REPO, o = {}) {
    const r = git(args, cwd, o);
    if (r.status !== 0) throw new Error("git " + args.slice(0, 3).join(" ") + " brach (Exit " + r.status + "): " + kurz(r.stderr || r.stdout, 200));
    return r.stdout.trim();
}

// ── 1. Aufruf und Kopf ──
if (!BAHN || !/^[A-Za-z0-9._-]+$/.test(BAHN) || !/^[0-9a-f]{40}$/.test(KOPF_ARG || "")) ende(3, 0, "Aufruf: vor-richter.sh <bahn> <kopf40> [kennung,kennung] — bekam „" + process.argv.slice(2).join(" ") + "“");
const KOPF = KOPF_ARG;
melde("Bahn " + BAHN + " · Kopf " + KOPF + " · Deckel " + DECKEL_S + " s · Log " + LAUF);
git(["fetch", "-q", "origin", "main"]);
if (git(["rev-parse", "--verify", "--quiet", KOPF + "^{commit}"]).status !== 0) git(["fetch", "-q", "origin", KOPF]);
if (git(["rev-parse", "--verify", "--quiet", KOPF + "^{commit}"]).status !== 0) ende(3, 0, "der Kopf " + KOPF.slice(0, 10) + " ist weder lokal noch am Remote zu holen");
const MAIN = gitOk(["rev-parse", "origin/main"]);
const T = (gitOk(["ls-remote", "origin", "refs/heads/punkte-maschine"]).split(/\s+/)[0] || "");
if (!/^[0-9a-f]{40}$/.test(T)) ende(3, 0, "die Spitze von punkte-maschine ist am Remote nicht lesbar");
if (git(["cat-file", "-e", T + "^{commit}"]).status !== 0) gitOk(["fetch", "-q", "origin", T]);
melde("main " + MAIN.slice(0, 8) + " · pm-Spitze " + T.slice(0, 8));

// ── 2. der Kandidat im Kopf (nur, was dieser Kopf gegenüber origin/main NEU bringt) ──
const ORD = "cloud-post/" + BAHN + "-station/";
// VR_BASIS=<sha> (ausdrücklich, für einen schon gelandeten Kopf): neu gegenüber dieser Basis statt gegenüber origin/main
const BASIS = process.env.VR_BASIS || "origin/main";
const neu = gitOk(["diff", "--name-only", "--diff-filter=AM", BASIS + "..." + KOPF, "--", ORD]).split(/\r?\n/).filter(Boolean);
const diffs = neu.filter((f) => /\.(diff|patch)$/.test(f)).sort();
if (!diffs.length) ende(2, 0, "kein Kandidat im Kopf: " + ORD + "*.diff bringt " + KOPF.slice(0, 8) + " gegenüber " + (process.env.VR_BASIS ? "VR_BASIS " + BASIS.slice(0, 8) : "origin/main " + MAIN.slice(0, 8)) + " nicht neu (" + neu.length + " andere Dateien)" + (git(["merge-base", "--is-ancestor", KOPF, MAIN]).status === 0 ? " — der Kopf ist schon im main (VR_BASIS=<main vor der Landung>)" : ""));
melde("Kandidat: " + diffs.join(", "));

// ── 3. der Anspruch ──
const katalog = new Set();
for (const m of gitOk(["show", T + ":meisterkarte-quelle/punkte/stand.json"]).matchAll(/"(karte2\.[^"#\s]+#\d+)"/g)) katalog.add(m[1]);
function loese(kurzform) {
    const k = kurzform.replace(/^karte2\./, "");
    if (katalog.has("karte2." + k)) return { id: "karte2." + k };
    const treffer = [...katalog].filter((id) => id.endsWith("." + k));
    if (treffer.length === 1) return { id: treffer[0] };
    return { fehler: kurzform + (treffer.length ? " mehrdeutig (" + treffer.slice(0, 3).join(", ") + ")" : " steht nicht im Katalog") };
}
function kennungen(text, bareErlaubt) {
    const out = [];
    let basis = null;
    for (const m of text.matchAll(/((?:karte2\.)?[a-z][a-z0-9_-]*(?:\.[a-z][a-z0-9_-]*)*)?#(\d+)/g)) {
        if (m[1]) basis = m[1];
        else if (!bareErlaubt || !basis) continue;
        out.push(basis + "#" + m[2]);
    }
    return out;
}
function zeig(rev, datei) {
    const r = git(["show", rev + ":" + datei]);
    return r.status === 0 ? r.stdout : null;
}
let quelle = null, roh = [];
if (NUR_ARG) { quelle = "Argument"; roh = NUR_ARG.split(/[,\s]+/).filter(Boolean); }
if (!roh.length) {
    const a = zeig(KOPF, ORD + "ANSPRUCH.txt");
    if (a) { quelle = ORD + "ANSPRUCH.txt"; roh = a.split(/\r?\n/).map((z) => z.replace(/#(?!\d).*$/, "").trim()).filter(Boolean).flatMap((z) => kennungen(z, false)); }
}
if (!roh.length) {
    const md = zeig(KOPF, "cloud-post/" + BAHN + ".md");
    if (md) {
        const text = md.replace(/\s+/g, " ");
        let letzte = null;
        for (const m of text.matchAll(/(?:buchbar|beansprucht|Anspruch)\s*:\s*/gi)) letzte = m;
        if (letzte) {
            const stueck = text.slice(letzte.index + letzte[0].length).split(/[(;·]|\s—\s/)[0];
            const k = kennungen(stueck, true);
            if (k.length) { quelle = "cloud-post/" + BAHN + ".md „" + kurz(letzte[0] + stueck, 120) + "“"; roh = k; }
        }
    }
}
if (!roh.length) {
    const betreff = gitOk(["log", "-1", "--format=%s", KOPF]);
    const k = kennungen(betreff, false);
    if (k.length) { quelle = "Betreff des Kopfs"; roh = k; }
}
if (!roh.length) ende(2, 0, "Anspruch nicht lesbar: kein Argument, kein " + ORD + "ANSPRUCH.txt, keine Stelle „buchbar:“/„beansprucht:“ in cloud-post/" + BAHN + ".md, keine Kennung im Betreff");
const geloest = roh.map(loese);
const fehlt = geloest.filter((g) => g.fehler);
if (fehlt.length) ende(2, 0, "Anspruch nicht lesbar (" + quelle + "): " + fehlt.map((g) => g.fehler).join(" · "));
anspruch = [...new Set(geloest.map((g) => g.id))];
melde("Anspruch (" + quelle + "): " + anspruch.join(", "));

// ── 4. die Sperre des Baums ──
const SPERRE = BAUM + ".sperre";
const lebt = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };
for (;;) {
    try { fs.mkdirSync(SPERRE); fs.writeFileSync(path.join(SPERRE, "pid"), String(process.pid) + " " + BAHN + " " + KOPF.slice(0, 8)); break; } catch (_e) {}
    let wer = "";
    try { wer = fs.readFileSync(path.join(SPERRE, "pid"), "utf8"); } catch (_e) {}
    const pid = parseInt(wer, 10);
    if (pid && !lebt(pid)) { melde("Sperre des Baums verwaist (" + wer + ") — gelöst"); fs.rmSync(SPERRE, { recursive: true, force: true }); continue; }
    if (rest() < 60) ende(3, 0, "Deckel " + DECKEL_S + " s: der Vor-Richter-Baum war belegt (" + kurz(wer, 80) + ")");
    cp.spawnSync(process.execPath, ["-e", "setTimeout(()=>{},5000)"]);
}
const akten = [];
let geaendert = new Set();
aufraeumen = () => {
    // die Akten und die Messung des Laufs in den Log-Ordner (nie nach git), danach die Stationen zurück auf die Spitze
    for (const a of akten) { try { fs.renameSync(path.join(BAUM, a), path.join(LAUF, path.basename(a))); } catch (_e) {} }
    try {
        const ms = path.join(BAUM, "meisterkarte-quelle/punkte/messung", KOPF.slice(0, 8) + "-" + GERAET + ".json");
        if (fs.existsSync(ms)) fs.renameSync(ms, path.join(LAUF, path.basename(ms)));
    } catch (_e) {}
    if (fs.existsSync(path.join(BAUM, ".git"))) {
        const zurueck = [...geaendert].filter((p) => git(["cat-file", "-e", T + ":" + p]).status === 0);
        if (zurueck.length) git(["checkout", "-q", T, "--", ...zurueck], BAUM);
        git(["clean", "-fdq", "--", STAT, "vision/richter"], BAUM);
        const rest = git(["status", "--short", "--", STAT], BAUM).stdout.trim();
        if (rest) log("NACH DEM AUFRÄUMEN ist " + STAT + " nicht leer: " + kurz(rest, 300));
    }
    fs.rmSync(SPERRE, { recursive: true, force: true });
};

// ── 5. der Baum an der pm-Spitze ──
if (!fs.existsSync(path.join(BAUM, ".git"))) {
    melde("lege den schlanken pm-Baum an: " + BAUM);
    gitOk(["worktree", "add", "-q", "--no-checkout", "--detach", BAUM, T]);
}
gitOk(["reset", "-q", "--soft", T], BAUM);
gitOk(["checkout", "-q", T, "--", ...PFADE], BAUM);
git(["clean", "-fdq", "--", STAT, "vision/richter"], BAUM);
if (git(["diff", "--quiet", T, "--", STAT], BAUM).status !== 0) ende(3, 0, "die Stationen des Baums " + BAUM + " stehen nach dem Heben nicht auf der Spitze " + T.slice(0, 8));
if (!fs.existsSync(BER_HOLEN)) ende(3, 0, "ber-holen.cjs fehlt (" + BER_HOLEN + ") — ohne bericht/ lesen Stationen ENOENT");
const bh = cp.spawnSync(process.execPath, [BER_HOLEN, BAUM, T], { encoding: "utf8" });
log("ber-holen: " + kurz((bh.stdout || "") + (bh.stderr || ""), 300));
if (bh.status !== 0) ende(3, 0, "die Skripte unter bericht/ nicht geholt (ber-holen Exit " + bh.status + ")");
melde("Baum an pm " + T.slice(0, 8) + " · " + sek() + " s");

// ── 6. den Kandidaten einlegen ──
const TMP = path.join(LAUF, "kand");
fs.mkdirSync(TMP, { recursive: true });
function stuecke(text) {
    const z = text.split("\n"), out = [];
    let cur = null;
    for (let i = 0; i < z.length; i++) {
        const l = z[i];
        // ein Datei-Stück beginnt an „diff --git“ oder — im Diff ohne git-Kopf — an „--- “ vor „+++ “, wenn das laufende Stück sein „+++“ schon hat
        if (l.startsWith("diff --git ") || (l.startsWith("--- ") && (z[i + 1] || "").startsWith("+++ ") && (!cur || cur.plus))) { cur = { zeilen: [], plus: false }; out.push(cur); }
        if (!cur) continue;
        cur.zeilen.push(l);
        if (l.startsWith("+++ ")) cur.plus = true;
    }
    return out.map((c) => {
        const t = c.zeilen.join("\n").replace(/\n*$/, "\n");
        const plus = (c.zeilen.find((l) => l.startsWith("+++ ")) || "").slice(4).replace(/\t.*$/, "");
        const minus = (c.zeilen.find((l) => l.startsWith("--- ")) || "").slice(4).replace(/\t.*$/, "");
        const ziel = (plus === "/dev/null" ? minus : plus).replace(/^[ab]\//, "");
        const ix = c.zeilen.find((l) => /^index [0-9a-f]+\.\.[0-9a-f]+/.test(l));
        return { text: t, ziel, basis: ix ? ix.split(" ")[1].split("..")[0] : null };
    });
}
let n = 0;
const arten = [];
for (const d of diffs) {
    const text = gitOk(["show", KOPF + ":" + d]).replace(/\r\n/g, "\n");
    const st = stuecke(text);
    if (!st.length) ende(2, 0, "Kandidat nicht lesbar: " + d + " trägt keinen Datei-Kopf (--- / +++)");
    for (const s of st) {
        n++;
        if (!s.ziel || s.ziel.includes("..") || !/^(meisterkarte-quelle|vision)\//.test(s.ziel)) ende(2, 0, "Kandidat greift außerhalb der Maschine: " + s.ziel + " (" + d + ")");
        const f = path.join(TMP, n + ".diff");
        fs.writeFileSync(f, s.text);
        const voll = path.join(BAUM, s.ziel);
        if (!fs.existsSync(voll) && git(["cat-file", "-e", T + ":" + s.ziel]).status === 0) gitOk(["checkout", "-q", T, "--", s.ziel], BAUM);
        geaendert.add(s.ziel);
        if (git(["apply", "--check", f], BAUM).status === 0) {
            gitOk(["apply", f], BAUM);
            arten.push(s.ziel + " glatt");
            continue;
        }
        if (git(["apply", "-R", "--check", f], BAUM).status === 0) { arten.push(s.ziel + " schon im pm-Stand"); continue; }
        if (!s.basis) ende(2, 0, "Kandidat passt nicht auf pm " + T.slice(0, 8) + ": " + s.ziel + " (" + d + ", ohne index-Zeile — kein Drei-Wege möglich)");
        if (git(["cat-file", "-e", s.basis]).status !== 0) ende(2, 0, "Kandidat passt nicht auf pm " + T.slice(0, 8) + ": " + s.ziel + " (" + d + ", Basis-Blob " + s.basis + " fehlt)");
        const m3 = path.join(TMP, "m3-" + n);
        const basisDatei = path.join(m3, "basis"), ihre = path.join(m3, "b", s.ziel);
        fs.mkdirSync(path.dirname(ihre), { recursive: true });
        fs.writeFileSync(basisDatei, git(["cat-file", "blob", s.basis], REPO, { encoding: "buffer" }).stdout);
        fs.copyFileSync(basisDatei, ihre);
        const ap = git(["-c", "core.autocrlf=false", "apply", f], path.join(m3, "b"));
        if (ap.status !== 0) ende(2, 0, "Kandidat passt nicht einmal auf seine eigene Basis " + s.basis + ": " + s.ziel + " (" + d + ")");
        const mf = git(["-c", "core.autocrlf=false", "merge-file", "-p", voll, basisDatei, ihre], REPO, { encoding: "buffer" });
        if (mf.status !== 0) ende(2, 0, "KONFLIKT " + s.ziel + " · " + (mf.status > 0 ? mf.status + " Stelle(n)" : "merge-file brach") + " gegen pm " + T.slice(0, 8) + " (Kandidat " + path.basename(d) + ", Basis " + s.basis + ") — die Bahn hebt den Kandidaten auf die Spitze");
        fs.writeFileSync(voll, mf.stdout);
        arten.push(s.ziel + " drei-Wege gegen " + s.basis);
    }
}
melde("eingelegt: " + arten.join(" · "));

// ── 6b. die Lade-Wand ohne GPU (1.12., Hand-Lauf leser-mensch-1: der halbe Kandidat brach das Laden „karte2.same.preis.bytes#2:
// doppelt (auf radeon+gtx)“ — nach 30 min Warten am Schloss hätte es dasselbe gesagt): `run --trocken` prüft alle Stationen mit dem
// Kandidaten (pruefeStationen, FAHRT-ROT) ohne Baum- und GPU-Schloss in ≈ 5 s (`gruppen` prüft sie NICHT — sie las den halben Kandidaten
// grün). Bricht es, ist der Kandidat schuld (Exit 2); fehlt eine Kennung in der Liste, fährt sie nicht an diesem Gerät (Exit 3).
{
    const g = cp.spawnSync(process.execPath, ["punkte.cjs", "run", "--sha", KOPF, "--geraet", GERAET, "--nur", anspruch.join(","), "--trocken"], { cwd: path.join(BAUM, "meisterkarte-quelle/punkte"), encoding: "utf8", timeout: 120000 });
    const txt = (g.stdout || "") + (g.stderr || "");
    log("LADE-WAND run --trocken Exit " + g.status + ": " + kurz(txt, 600));
    if (g.status !== 0 || /PUNKTE ROT|FAHRT-ROT/.test(txt)) ende(2, 0, "der Kandidat bricht das Laden der Stationen (run --trocken Exit " + g.status + "): " + kurz(txt.replace(/\r?\n/g, " "), 220));
    const liste = ((txt.match(/^Punkte-Maschine \(trocken\):.*$/m) || [""])[0].split(": ").pop() || "").split(/\s+/).map((s) => s.replace(/\(Zeit\)$/, ""));
    const fehlen = anspruch.filter((id) => !liste.includes(id));
    if (fehlen.length) {
        for (const id of anspruch) aus("VOR-RICHTER " + id + " UNGEMESSEN · " + (fehlen.includes(id) ? "fährt nicht an " + GERAET + " (nicht in `run --trocken --geraet " + GERAET + "`)" : "nicht gefahren: eine andere Kennung des Anspruchs fährt nicht an " + GERAET));
        ende(3, 0, fehlen.join(", ") + " nicht an " + GERAET);
    }
}
melde("Lade-Wand GRÜN · " + sek() + " s");
// VR_TROCKEN=1 (nur zum Prüfen des Werkzeugs, nie für den Automaten): bis hier — Anspruch, Einlegen, Lade-Wand, ohne GPU; Exit 4
if (process.env.VR_TROCKEN === "1") { aus("VOR-RICHTER TROCKEN · " + kurz(anspruch.join(",") + " · " + arten.join(" · "), 400)); ende(4, 0); }

// ── 7. der Lauf an der Radeon (punkte.cjs nimmt Baum- und GPU-Schloss selbst) ──
const OUT = path.join(LAUF, "punkte-run.out");
const fd = fs.openSync(OUT, "a");
const R = rest();
if (R < 120) ende(3, 0, "Deckel " + DECKEL_S + " s: vor dem Lauf blieben " + Math.round(R) + " s");
melde("run --sha " + KOPF.slice(0, 8) + " --geraet " + GERAET + " --nur " + anspruch.join(",") + " · Rest " + Math.round(R) + " s");
const kind = cp.spawn(process.execPath, ["punkte.cjs", "run", "--sha", KOPF, "--geraet", GERAET, "--nur", anspruch.join(",")], {
    cwd: path.join(BAUM, "meisterkarte-quelle/punkte"), env: { ...process.env, PUNKTE_WER: "vorrichter" }, stdio: ["ignore", fd, fd], windowsHide: true,
});
let gedeckelt = false;
const halter = () => {
    const teile = [];
    try {
        const p = parseInt(fs.readFileSync(path.join(REPO, ".claude/worktrees/punkte-" + GERAET + ".sperre/pid"), "utf8"), 10);
        // der Halter beim Namen: Baum und Aufruf seiner Kommandozeile (17:09: pid 229216 war der Setzer in pm-pruefland an 3b5b53e0)
        const c = cp.spawnSync("powershell", ["-NoProfile", "-Command", "(Get-CimInstance Win32_Process -Filter 'ProcessId=" + p + "').CommandLine"], { encoding: "utf8", timeout: 20000 });
        const z = String(c.stdout || "").trim().replace(/"/g, "");
        const m = z.match(/([^\\\/\s]+)[\\\/]meisterkarte-quelle[\\\/]punkte[\\\/]punkte\.cjs (.*)$/);
        teile.push("Spiel-Baum " + GERAET + " hält pid " + p + (m ? " (" + m[1] + ": " + m[2].replace(/--geraet \S+ /, "").replace(/--sha ([0-9a-f]{8})[0-9a-f]+/, "--sha $1") + ")" : z ? " (" + kurz(z, 80) + ")" : " (tot)"));
    } catch (_e) {}
    try { teile.push("GPU-Schloss hält „" + fs.readFileSync(path.join(process.env.LOCALAPPDATA || "C:/Users/micha/AppData/Local", "Temp/claude/gpu-schloss/besitzer.txt"), "utf8").replace(/\s+/g, " ").trim() + "“"); } catch (_e) {}
    return teile.join(" · ") || "Halter nicht lesbar";
};
const uhr = setTimeout(() => {
    gedeckelt = true;
    melde("DECKEL " + DECKEL_S + " s — beende den eigenen Lauf (Baum ab pid " + kind.pid + ") · " + halter());
    cp.spawnSync("taskkill", ["/T", "/F", "/PID", String(kind.pid)], { encoding: "utf8" });
}, R * 1000);
kind.on("exit", (code) => {
    clearTimeout(uhr);
    fs.closeSync(fd);
    const txt = fs.readFileSync(OUT, "utf8");
    log("punkte.cjs Exit " + code + " · " + sek() + " s");
    // ── 8. das Urteil je beanspruchte Station ──
    let gruen = 0, rot = 0, ungemessen = 0;
    for (const id of anspruch) {
        const esc = id.replace(/[.#]/g, (c) => "\\" + c);
        const u = txt.match(new RegExp("^\\s+(GRÜN|ROT|OFFEN|UNGEMESSEN)\\s+" + esc + " · (.*)$", "m"));
        const a = id.replace(/^karte2\./, "").replace("#", ".");
        const ak = txt.match(new RegExp("KARTE2 Akte " + a.replace(/\./g, "\\.") + "\\.[0-9a-f]{8}-" + GERAET + "\\.json: (.*)$", "m"));
        const akteDatei = "vision/richter/" + a + "." + KOPF.slice(0, 8) + "-" + GERAET + ".json";
        if (fs.existsSync(path.join(BAUM, akteDatei))) akten.push(akteDatei);
        if (u) log("URTEIL-ZEILE " + u[0].trim());
        if (ak) log("AKTE-ZEILE " + ak[0].trim());
        let wort, zahl;
        if (u && (u[1] === "GRÜN" || u[1] === "ROT")) {
            wort = u[1];
            const preis = ak ? (ak[1].match(/Preis [^·]*(?:· )?(?:p95 [\d.]+ ms)?/) || [""])[0].replace(/:\s*$/, "") : "Preis ohne Akte";
            zahl = (wort === "GRÜN" ? "Richter GRÜN" : "Richter ROT") + " · " + preis.trim() + " · " + u[2];
        } else {
            wort = "UNGEMESSEN";
            zahl = u ? u[1] + " · " + u[2] : gedeckelt ? "Deckel " + DECKEL_S + " s vor dem Urteil · " + halter() : "keine Urteils-Zeile im Lauf (punkte.cjs Exit " + code + "): " + kurz(txt.trim().split(/\r?\n/).slice(-1)[0] || "", 100);
        }
        if (wort === "GRÜN") gruen++; else if (wort === "ROT") rot++; else ungemessen++;
        aus("VOR-RICHTER " + id + " " + wort + " · " + kurz(zahl));
    }
    if (rot) ende(1, gruen);
    if (ungemessen) ende(3, gruen, gedeckelt ? "Deckel " + DECKEL_S + " s — " + halter() : ungemessen + " Station(en) UNGEMESSEN (punkte.cjs Exit " + code + ", Log " + OUT + ")");
    ende(0, gruen);
});
