"use strict";
// werkbank-folge-stand.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): folgeStand · BILD_PULS_SEITE · ABGLEICH · blickKlassen · ladeTafel · SCHWUND
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { ANKUNFT_FRIST_S, BRUCH_STAND_JS, FOLGE_BEREIT, FOLGE_OHNE_WELT, REITER_SEITE, STAMM_BUCH, STIMME_BLICK, STROM, TAUSCH_NAHT, ableitungZu, blobRoh, fadenBuch, folgeBereit, fs, gliederDerSeite, kaltBuecher, kernVon, leseRuf, path, root, seitenTeile, sleep, stammLib, stromSeite, weltStudioSeiten, wurzelBuecher } = WERKBANK_NAMEN; // prettier-ignore

// DIE FORM, IN DER DIE SEITE DAS MANIFEST LIEST (rein; fluss 23, Meister-Folge 5.12. 21:02: drei `liest`-Zeilen luden die Welt neu):
// beim Laden id · scripts · ns · vertrag je Zeile in ihrer Reihe, beim Tausch holt `kernTausch` die Zeile frisch — `liest` und jedes
// andere Feld lesen nur Werkzeuge in node (welt-boot, glieder-lauf, diag-studio-vertrag). Die Antwort: die Zeilen, deren Form wechselte
const manifestForm = (m) => (Array.isArray(m) ? m : []).map((c) => JSON.stringify([c && c.id, c && c.scripts, c && c.ns, c && c.vertrag])); // prettier-ignore
function manifestFormWechsel(alt, neu) {
    const [a, n] = [manifestForm(alt), manifestForm(neu)];
    if (a.length === n.length && a.every((z, i) => z === n[i])) return [];
    const ids = new Set();
    for (const z of [...a.filter((x) => !n.includes(x)), ...n.filter((x) => !a.includes(x))]) ids.add(JSON.parse(z)[0]);
    return ids.size ? [...ids] : ["die Reihe der Kerne"];
}
// DIE SEITE NENNT SIE NIE (fluss 45; 6.12. 23:45 lud e397a87a jede Welt kalt für „signaling-server.js (kein heißer Weg: weder Kern,
// Stamm, Wurzel noch Faden)“ — die Seite des OMEN stand danach 1 209 s vor ihrem Loop, und keine Seite lädt den Dienst je): eine
// Datei, deren Namen der Code der Seite nirgends trägt (index.html, jedes Skript und Blatt, das sie lädt, jeder Kern des Manifests —
// Kommentare zählen nicht), lädt keine Seite; ein Worker, ein Worklet, ein Abruf nennen ihre Datei beim Namen und bleiben laden. Der
// Text der Seite wird erst gelesen, wenn eine Datei sonst kalt fiele (EIN git-Ruf). → (d) => nennt sie die Seite?
function seiteNennt(ziel, html, manifest) {
    let text = null;
    return (d) => {
        if (text === null) {
            const quellen = [...new Set([...[...String(html).matchAll(/(?:src|href)="([^"?:#]+)/g)].map((m) => m[1]), ...manifest.flatMap((c) => c.scripts)])].filter((p) => /\.(?:c?js|mjs|html|css)$/.test(p)); // prettier-ignore
            const T = gitObjekte(quellen.map((p) => `${ziel}:${p}`));
            text = [String(html).replace(/<!--[\s\S]*?-->/g, ""), ...[...T.values()].filter(Boolean).map((b) => stammLib.ohneKommentare(b.toString("utf8")))].join("\n"); // prettier-ignore
        }
        // EIN index.html UNTER EINEM ORDNER TRÄGT SEINEN ORDNER IM NAMEN (koordinator 12.12. 20:55: eb695a037f lud die Meister-Welt 73 s
        // kalt für artifacts/entwurf/lebenslauf/index.html, ef1486abc4 davor für erde — der bloße Name „index.html“ steht in jedem Text
        // der Seite und nennt die Seite der Welt selbst, nie die Seite eines Entwurfs)
        const teile = d.split("/");
        const name = (teile.length > 1 && teile[teile.length - 1] === "index.html" ? teile.slice(-2).join("/") : teile[teile.length - 1]).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // prettier-ignore
        return new RegExp(`(?<![\\w.-])${name}(?![\\w-])`).test(text);
    };
}
// DER DIENST EINER DATEI (rein): der Eintrag in package.json, der sie als Prozess startet (`"signaling": "node signaling-server.js"`)
const dienstVon = (d, paket) => Object.entries((paket && paket.scripts) || {}).find(([, v]) => new RegExp(`^node\\s+(?:\\./)?${d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\s|$)`).test(String(v))); // prettier-ignore
function folgePlan(dateien, manifest, wurzel = [], kalt = [], seite = [], teil = [], nennt = null) {
    const kerne = [];
    const laden = [];
    const stamm = [];
    const reiter = [];
    const fremd = []; // die Seite nennt sie nie (`seiteNennt`)
    for (const d of dateien) {
        const z = kernVon(d, manifest);
        if (z) kerne.includes(z.id) || kerne.push(z.id);
        else if (kalt.includes(d)) laden.push(d); // die Naht des Tauschs selbst: die Seite lädt neu (`kaltBuecher`)
        else if (STAMM_BUCH.test(d) || wurzel.includes(d)) stamm.push(d);
        // eine Studio-Seite, die die Welt nicht lädt, lädt die Welt nie neu (bis fluss 21: 4 von 11 Neu-Ladungen der Meister-Folge
        // am 5.12. trugen nur worlds/garage/garage.js oder worlds/tetrapoda/*, Bildzeit 36,7 → 71,8 ms an der GTX)
        else if (REITER_SEITE.test(d) && !seite.includes(d)) reiter.push(d);
        // ein Teil der Seite, der heiß tauscht (`seitenTeile`, fluss 23): die Studio-Seite der Welt, der Prozessor des Klangs
        else if (teil.some((re) => re.test(d))) stamm.push(d);
        else if (FOLGE_OHNE_WELT.test(d)) continue;
        else if (nennt && d !== "index.html" && d !== "cores.manifest.json" && !nennt(d)) fremd.push(d);
        else laden.push(d);
    }
    return { kerne, laden, stamm, reiter, fremd };
}
// DER GRUND STEHT VOR DEM LADEN (fluss 21; Meister 5.12. 18:50:13: die Folge lud, der Grund stand erst 66 s später im Log): je Datei
// die Regel, die sie kalt macht, und der Kopf — gesagt, BEVOR die Seite lädt (rein)
const folgeLadeGrund = (laden, kalt, ziel, form = null) =>
    `${laden.map((d) => `${d} (${kalt.includes(d) ? "die Naht des Tauschs selbst" : d === "cores.manifest.json" && form && form.length ? `die Ladeform der Seite wechselt: ${form.join(", ")}` : "kein heißer Weg: weder Kern, Stamm, Wurzel noch Faden"})`).join(", ")} · Kopf ${String(ziel).slice(0, 8)}`; // prettier-ignore
const gitRuf = (...arg) => require("child_process").spawnSync("git", arg, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
// (platz3, A22b) ein Wert der Klon-config ohne git-Prozess (scripts/lib/welt-boot.cjs `klonWert`) — dasselbe wie `git config --get <k>`, je Ruf 0 statt 40–95 ms
const klonWert = (k) => require("./welt-boot.cjs").klonWert(root, k);
// DIE EXISTENZ-FRAGE HOLT NIE (werk 1, 7.12.; gesehen 01:52 und 01:57 an der GTX: der Wächter fragte `cat-file -e <fremder Kopf>^{commit}`,
// der Teil-Klon blob:none holte still die ganze Geschichte — `fetch -c fetch.negotiationAlgorithm=noop --filter=blob:none --stdin`
// (promisor-remote.c), ohne ein einziges „have“: 72 822 Objekte, ein Pack je Stoß, Minuten im spawnSync). Jede Frage an einen Commit,
// dessen Kennung aus einer Nachricht kommt (Wache, Tür, `/akt`, Argument, Saat) — kennst du ihn, ist er Vorfahr, wie weit — läuft hier:
// „unbekannt“ ist die Wahrheit, das Holen gehört der Folge (`linieStossen`). Band: git(1) `--no-lazy-fetch` = GIT_NO_LAZY_FETCH=1,
// „useful together with git cat-file -e <object> to see if the object is locally available“ — 1 Holen → 0, 0 Objekte. Blob-Lesungen
// (`show <ref>:<pfad>`, `cat-file -e <ref>:<pfad>` der Tafel) behalten ihr Holen: ein Blob. Linse: `existenzOhneSperre` in `lande`
const GIT_OHNE_HOLEN = Object.freeze({ GIT_NO_LAZY_FETCH: "1" });
const gitDa = (...arg) => require("child_process").spawnSync("git", arg, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, ...GIT_OHNE_HOLEN } }); // prettier-ignore
// DER DIFF DES TAUSCHS HOLT NIE (werk27; gemessen 7.12. 22:36 am Baum nerv, `tausch stamm/siedlung-zug.js --aus .` an 4496: das Glied
// „Diff und Leitern“ hielt den Rufer 38,8 s, der Faden stand 39,6 s am Stück — `git diff <blob> <blob>` fragte nach Fassungen eines
// Baums, die der Teil-Klon blob:none nie kennt, und git holte je unbekanntem Objekt still beim promisor: 20,8 s für „bad object“,
// ohne Holen 0,7 s; der Diff kam dazu LEER zurück, das Delta der Strömung (`stromKann`) las nichts). Die Fassung im Baum wird ein Objekt
// des Klons (`hash-object -w`) — so kennt der nächste Tausch jedes Baums die Fassung, die die Welt trägt —, der Diff fragt ohne Holen
// (`gitDa`); eine Fassung, die kein Baum dieses Klons schrieb, steht als ungelesen beim Namen, nie still leer.
// `alt` die Kennung der Fassung, die die Welt trägt, `d` das Buch im Baum → der Text des Diffs ("" ohne Änderung)
// Geelnard 2017: ein Prozess-Start kostet unter Windows > 20 × Linux; Myers 1986: der Zeilen-Diff O(ND) — beides im Prozess (Schlange A21)
function tauschDiff(alt, d) {
    const buf = fs.readFileSync(path.join(root, d));
    const neu = blobLegen(buf);
    if (!alt || alt === neu) return "";
    const a = require("./git-frage.cjs").gitFrageSync(root).inhalt(alt);
    if (!a) return void console.log(`  KANN ${d}: die Fassung ${alt.slice(0, 8)}, die die Welt trägt, kennt dieser Klon nicht — das Delta der Strömung ist für dieses Buch ungelesen`) || ""; // prettier-ignore
    return require("./zeilen-diff.cjs").zeilenDiff(a.toString("utf8"), buf.toString("utf8"), d);
}
// DER BLOB IM KLON (rein bis auf EINE Datei): die Kennung wie `git hash-object -w`, das lose Objekt nur, wenn der Kern es nicht kennt —
// der nächste Tausch aus jedem Baum dieses Klons kennt die Fassung, die die Welt trägt, ohne einen git-Prozess
function blobLegen(buf) {
    buf = blobRoh(buf);
    const kopf = Buffer.from(`blob ${buf.length}\0`);
    const id = require("crypto").createHash("sha1").update(kopf).update(buf).digest("hex");
    const GF = require("./git-frage.cjs");
    if (GF.gitFrageSync(root).da(id)) return id;
    const ziel = path.join(GF.gemeinVon(root) || path.join(root, ".git"), "objects", id.slice(0, 2), id.slice(2));
    fs.mkdirSync(path.dirname(ziel), { recursive: true });
    const tmp = `${ziel}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, require("zlib").deflateSync(Buffer.concat([kopf, buf])), { mode: 0o444 });
    try {
        fs.renameSync(tmp, ziel);
    } catch (e) {
        fs.rmSync(tmp, { force: true });
        if (!fs.existsSync(ziel)) throw e;
    }
    return id;
}
// DIE KOPF- UND EXISTENZ-FRAGE IN EINEM PROZESS (werk 4, scripts/lib/git-frage.cjs; gemessen an der GTX: ein Prozess je Frage ≈ 1,2 s,
// das Glied warm ≈ 17 ms): die Kennung eines Namens — Ref, `X^{commit}`, `<rev>:<pfad>` — oder "" (unbekannt), beantwortet von EINEM
// langlebigen `git cat-file --batch` je Prozess der Werkbank; holt nie (wie `gitDa`), `<rev>:<pfad>` liest den Baum seines
// Ordners, nie den Blob (die Tafel fragte `cat-file -e <ref>:<pfad>` und holte im Teil-Klon den ganzen Blob). `gitDa` bleibt für die
// Fragen, die kein Name beantwortet (Vorfahr, Abstand). Linse: `frageJeProzess` in `lande`
const gitKennung = (name, cwd = root) => require("./git-frage.cjs").gitFrageSync(cwd).kennung(name) || "";
// das asynchrone Gesicht für den Wächter: EIN Kern im gemeinsamen git-Verzeichnis des Klons (die Refs teilen alle Bäume)
const GL_FRAGE = () => { const GF = require("./git-frage.cjs"); return GF.gitFrage(GF.gemeinVon(root) || root); }; // prettier-ignore
// DIE LINSE DER KLASSE (rein): je Code-Zeile von `text`, die git nach einem Commit fragt — Vorfahr (`--is-ancestor`), Schälung
// (`^{commit}`), `cat-file -e` ohne `<ref>:<pfad>` — und weder `gitDa`, GIT_OHNE_HOLEN noch GIT_NO_LAZY_FETCH trägt: „datei:zeile …“.
// `lande` liest sie an jedem Kopf, der scripts/werkbank.cjs oder scripts/lib/*.cjs berührt (ROT beim Namen, vor dem Schub)
const EXISTENZ_FRAGE = new RegExp(["--is-" + "ancestor", "\\^\\{commit\\}", '"cat-file",\\s*"-e",\\s*(?:`[^`:]*`|"[^":]*"|[\\w.]+)\\s*[,)\\]]'].join("|")); // prettier-ignore
const EXISTENZ_SPERRE = /\bgitDa\w*\(|\bgitKennung\(|\bgitFrage\w*\(|\bGL_FRAGE\(|GIT_OHNE_HOLEN|GIT_NO_LAZY_FETCH/;
const existenzOhneSperre = (text, datei, nur = null) =>
    String(text)
        .split("\n")
        .flatMap((z, i) => ((!nur || nur.has(i + 1)) && !/^\s*(\/\/|\*)/.test(z) && EXISTENZ_FRAGE.test(z) && !EXISTENZ_SPERRE.test(z) ? [`${datei}:${i + 1} ${z.trim().slice(0, 120)}`] : [])); // prettier-ignore
// (werk 4) ohne scripts/lib/git-frage.cjs: das Glied IST die Sperre (GIT_NO_LAZY_FETCH in seinem Start) und fragt als einziges je Name
const EXISTENZ_DATEIEN = /^scripts\/(werkbank\.cjs|lib\/(?!git-frage\.cjs$)[\w-]+\.cjs)$/;
// EINE FRAGE, EIN PROZESS (werk 4, rein): je Code-Zeile von `text`, die über `gitRuf`/`gitDa` einen Namen nach seiner Kennung fragt
// (`rev-parse [-q] [--verify] <name>`, `cat-file -e`) — der Prozess je Frage, den `gitKennung` ersetzt: „datei:zeile …“ (ROT in `lande`)
const FRAGE_JE_PROZESS = /\b(?:gitRuf|gitDa)\(\s*(?:"rev-parse",\s*(?:"(?:-q|--verify)",\s*)*(?!"--?[\w-])["`\w]|"cat-file",\s*"-e")/;
const frageJeProzess = (text, datei, nur = null) =>
    String(text)
        .split("\n")
        .flatMap((z, i) => ((!nur || nur.has(i + 1)) && !/^\s*(\/\/|\*)/.test(z) && FRAGE_JE_PROZESS.test(z) ? [`${datei}:${i + 1} ${z.trim().slice(0, 120)}`] : [])); // prettier-ignore
const gitZeile = (g) => String(g.stderr || g.stdout || "").trim().split("\n")[0];
// die git-Prüfsumme eines Inhalts unter dem Pfad `d` (dieselben Filter wie der Baum: eol=lf) — der Vergleich mit dem Blob des Kopfs
const gitBlob = (d, inhalt) => {
    const g = require("child_process").spawnSync("git", ["hash-object", "--path=" + d, "--stdin"], { cwd: root, input: inhalt, encoding: "utf8" });
    return g.status === 0 ? g.stdout.trim() : null;
};
// VIELE OBJEKTE IN EINEM git-RUF (`git cat-file --batch`, `--batch-check` mit `nurKennung`): je Name (`<ref>:<pfad>` oder eine
// Kennung) der Inhalt als Buffer bzw. die Kennung, null, wo git ihn nicht kennt — die Kosten an der Zahl der Rufe, nie der Namen
function gitObjekte(namen, nurKennung = false, ruf = (arg, input) => require("child_process").spawnSync("git", arg, { cwd: root, input, maxBuffer: 1 << 29 })) {
    const aus = new Map();
    if (!namen.length) return aus;
    const g = ruf(["cat-file", nurKennung ? "--batch-check" : "--batch"], namen.join("\n") + "\n");
    if (g.status !== 0) throw new Error(`git cat-file: ${String(g.stderr || "").trim().split("\n")[0]}`);
    const b = Buffer.from(g.stdout);
    let i = 0;
    for (const n of namen) {
        const nl = b.indexOf(10, i);
        if (nl < 0) throw new Error(`git cat-file: die Antwort endet vor ${n}`);
        const kopf = b.toString("utf8", i, nl).split(" ");
        i = nl + 1;
        const da = kopf.length === 3 && /^[0-9a-f]{40,64}$/.test(kopf[0]);
        if (!da || nurKennung) {
            aus.set(n, da ? kopf[0] : null);
            continue;
        }
        aus.set(n, b.subarray(i, i + Number(kopf[2])));
        i += Number(kopf[2]) + 1;
    }
    return aus;
}
// GEBUCHT JE EINTRAG (rein bis auf `objekte`): ein Tausch (`kopf` damals, `datei`, `blob`, `amKopf`) ist am Kopf `jetzt` gebucht, wenn
// seine Fassung die des Kopfs von jetzt ist — oder die des Kopfs von damals, und der von jetzt trägt dieselbe Datei bis auf die
// Nummer der Versions-Stufe (die Regel von `folgeGeaendert`: die Folge schrieb nur die Nummer weiter). Höchstens ZWEI git-Rufe für
// alle Einträge (die Kennungen, dann nur die Texte der Versions-Frage) → Map Eintrag → Urteil
function tauschGebuchtJe(liste, jetzt, objekte = gitObjekte) {
    const aus = new Map();
    const mit = liste.filter((t) => t.blob);
    for (const t of liste) if (!t.blob) aus.set(t, false);
    if (!mit.length) return aus;
    const amJetzt = (t) => `${jetzt}:${t.datei}`;
    const id = objekte([...new Set(mit.map(amJetzt))], true);
    const frage = mit.filter((t) => t.blob !== id.get(amJetzt(t)) && t.blob === t.amKopf && t.kopf !== jetzt && id.get(amJetzt(t)));
    for (const t of mit) if (!frage.includes(t)) aus.set(t, t.blob === id.get(amJetzt(t)));
    if (!frage.length) return aus;
    const T = objekte([...new Set(frage.flatMap((t) => [t.blob, amJetzt(t), `${t.kopf}:package.json`, `${jetzt}:package.json`]))]);
    const nummer = (ref) => {
        try {
            return JSON.parse(T.get(`${ref}:package.json`).toString("utf8")).version || null;
        } catch {
            return null;
        }
    };
    const ohne = (buf, v) => (buf && v ? buf.toString("utf8").split(v).join("§V") : null);
    for (const t of frage) {
        const a = ohne(T.get(t.blob), nummer(t.kopf));
        aus.set(t, a != null && a === ohne(T.get(amJetzt(t)), nummer(jetzt)));
    }
    return aus;
}
const gitText = (...arg) => {
    const g = gitRuf(...arg);
    if (g.status !== 0) throw new Error(`git ${arg.join(" ")}: ${gitZeile(g)}`);
    return g.stdout.trim();
};
// (platz8, A159) DER SHA EINER WELT-SEITE AN EINEM KOPF DER LINIE — dieselbe Rechnung wie die Welt (`_entwurfWeltLesen`, studio-bruecke):
// SHA-256 von Kern-Block + "\n" + Welt-Block, die ersten 6 Bytes hex; null, wo die Seite keinen Welt-Block trägt. Ein GEDÄCHTNIS, dessen
// Schlüssel jede Eingabe trägt (Kopf + Seite, ein Kopf ist unveränderlich): je /akt kein git-Ruf, nur am neuen Kopf einer je Seite
const ENTWURF_LINIE_SHA = new Map();
function entwurfLinieSha(kopf, g) {
    const k = `${kopf}:artifacts/entwurf/${g}/index.html`;
    if (!ENTWURF_LINIE_SHA.has(k)) {
        if (ENTWURF_LINIE_SHA.size > 400) ENTWURF_LINIE_SHA.clear();
        if (!globalThis.__samenCore) require(path.join(root, "samen-core.js"));
        const blob = gitKennung(k), SC = globalThis.__samenCore, buf = blob ? gitObjekte([blob]).get(blob) : null; // prettier-ignore
        const html = buf ? buf.toString("utf8") : null, welt = html == null ? null : SC.entwurfWeltBlock(html); // prettier-ignore
        ENTWURF_LINIE_SHA.set(k, welt == null ? null : require("crypto").createHash("sha256").update(SC.entwurfKernBlock(html) + "\n" + welt).digest("hex").slice(0, 12)); // prettier-ignore
    }
    return ENTWURF_LINIE_SHA.get(k);
}
// (rein) NERV entwurfLinie (platz8, A159; :4496 16.12. 08:45: die Welt an faccfecda8 zeichnete fluss am sha ffa9e8a4d589 von 07:35,
// die Linie trug e28bf273e28d — die Folge nannte die Seite „fremd“ und tauschte sie nie): je Seite im Gedächtnis der Welt (`welt`
// [[g, sha]], der Puls der Tür) der sha am Kopf der Linie, an dem die Welt steht (`soll(g)`) — jede Abweichung { seite, soll, ist }.
// Mutante „Linie blind“: der Nerv vergleicht nicht und schweigt immer
function entwurfLinieNerv(welt, soll, mutante = null) {
    if (!Array.isArray(welt) || mutante === "Linie blind") return [];
    const aus = [];
    for (const [g, ist] of welt) {
        const s = soll(g);
        if (s && ist && s !== ist) aus.push({ seite: g, soll: s, ist });
    }
    return aus;
}
// (rein, platz8 A159; :4496 16.12. 09:30: vulkanausbruch-b stand an bda7fe1bec74, die Linie trug 57e85ba7ddef — die Seite kam mit
// 457c44643a, bevor die Folge Seiten tauschte, seither war der Unterschied der KÖPFE leer und die Folge sagte „der Baum trägt“)
// DIE VERPASSTEN SEITEN: die Folge plant aus dem STAND DER WELT gegen die Linie (die Zeilen des Nervs, `/akt` entwurfLinie), nicht nur
// aus zwei Köpfen — jede Seite an altem sha tauscht sie nach; eine Seite, die ein Macher tauschte, hält, solange die Linie sie seit
// seinem Tausch nicht änderte (`kennung(datei, kopf)` die Kennung der Datei an einem Kopf). Band: Bazel/Make — Ziel gegen ALLE Eingaben
function entwurfVerpasst(linie, kennung, ziel) {
    if (!Array.isArray(linie)) return [];
    const macher = (x) => x.von && !/^(laden|folge)$/.test(x.von) && x.vonKopf;
    return linie
        .filter((x) => x && x.seite && x.seite !== "?" && !x.fehler && x.soll && x.ist)
        .map((x) => [`artifacts/entwurf/${x.seite}/index.html`, x])
        .filter(([d, x]) => !(macher(x) && kennung(d, x.vonKopf) === kennung(d, ziel)))
        .map(([d]) => d);
}
const entwurfLinieZeile = (n, kopf) => (n && n.length ? `NERV entwurfLinie: ${n.length} Welt-Seite${n.length > 1 ? "n" : ""} an altem sha gegen die Linie ${String(kopf || "").slice(0, 10)} — ${n.map((x) => (x.fehler ? x.fehler : `${x.seite} Soll ${x.soll} Ist ${x.ist}${x.von ? ` (zuletzt getauscht von ${x.von})` : ""}`)).join(" · ")} (Täter: die Folge, die die Seite nicht tauschte — werkbank-folge-stand folgePlan / seitenTeile)` : null); // prettier-ignore
// DIE TAFEL DER LADUNG (takt 15; Wort des Schöpfers 6.12. ≈ 20:14: „die werkstatt startet noch zu oft neu, nicht mit hotswaps“): je
// Datei eines Kopfs EIN Urteil — heiß (ein Kern, ein Buch des Stamms, der Wurzel, ein Faden, ein Teil der Seite) · unbeteiligt (die
// Welt liest sie nie: Werkzeug, Referenz, Blätter, die Seiten der Reiter) · kalt mit Grund. Die Folge fährt nach ihr, `lande` nennt sie
// dem Macher VOR dem Schieben („dein Kopf lädt die Welt neu: …“). Band: Vite HMR — fällt ein Update auf keine Grenze, die es annimmt,
// meldet der Server „page reload <datei>“ beim Namen, bevor die Seite lädt. Am Stand `ziel`, die Welt an `welt` (das Manifest davor)
function ladeTafel(dateien, ziel, welt) {
    const manifestZiel = JSON.parse(gitText("show", `${ziel}:cores.manifest.json`));
    const faeden = fadenBuch(gitText("show", `${ziel}:stamm/gelaende-chunks.js`));
    const [htmlZiel, nahtZiel] = [gitText("show", `${ziel}:index.html`), gitText("show", `${ziel}:${TAUSCH_NAHT}`)];
    const kalt = kaltBuecher(ziel, nahtZiel);
    // (A120) die Seite trägt die Module ihrer Bücher (`weltStudioSeiten` mit Leser am Stand `ziel`): ein Bauer tauscht heiß wie ein Buch
    let T = null;
    const liesZiel = (d) => {
        if (T === null) T = gitObjekte([...new Set([...[...String(htmlZiel).matchAll(/src="([^"?:#]+\.js)/g)].map((m) => m[1]), ...manifestZiel.flatMap((c) => [].concat(c.scripts || []))])].map((p) => `${ziel}:${p}`)); // prettier-ignore
        const b = T.get(`${ziel}:${d}`);
        if (b !== undefined) return b ? b.toString("utf8") : null;
        const e = gitObjekte([`${ziel}:${d}`]).get(`${ziel}:${d}`);
        return e ? e.toString("utf8") : null;
    };
    const seite = weltStudioSeiten(htmlZiel, liesZiel);
    const plan = folgePlan(dateien, manifestZiel, [...wurzelBuecher(htmlZiel, manifestZiel), ...faeden], kalt, seite, seitenTeile(ziel, nahtZiel), seiteNennt(ziel, htmlZiel, manifestZiel)); // prettier-ignore
    // … und was sie nie nennt, berührt keine Welt: ein Dienst darunter trägt seinen neuen Code erst nach SEINEM Neustart (beim Namen)
    const paket = plan.fremd.length ? JSON.parse(gitText("show", `${ziel}:package.json`)) : null;
    plan.dienste = plan.fremd.map((d) => [d, dienstVon(d, paket)]).filter(([, x]) => x).map(([d, [n]]) => `${d} (npm run ${n})`); // prettier-ignore
    // das Manifest trägt, solange die Form der Seite bleibt (`manifestFormWechsel`): eine neue `liest`-Zeile lädt nie neu
    const formWechsel = plan.laden.includes("cores.manifest.json") ? manifestFormWechsel(JSON.parse(gitText("show", `${welt}:cores.manifest.json`)), manifestZiel) : null; // prettier-ignore
    if (formWechsel && !formWechsel.length) plan.laden = plan.laden.filter((d) => d !== "cores.manifest.json");
    const heiss = [...plan.kerne, ...plan.stamm];
    const unbeteiligt = dateien.filter((d) => !plan.laden.includes(d) && !plan.stamm.includes(d) && !kernVon(d, manifestZiel));
    const grund = plan.laden.length ? folgeLadeGrund(plan.laden, kalt, ziel, formWechsel) : null;
    return { manifestZiel, plan, formWechsel, kalt, heiss, unbeteiligt, grund, seite };
}
// WAS ZWISCHEN ZWEI STÄNDEN WIRKLICH ANDERS IST: die Versions-Stufe jeder Landung schreibt ihre Nummer in jede versionierte Datei
// (index.html `?v=`, der Stamm) — eine Datei, die sich NUR in der Nummer unterscheidet, ist dieselbe (sonst lüde jede Landung neu)
function folgeGeaendert(basis, ziel) {
    const nummer = (ref) => JSON.parse(gitText("show", `${ref}:package.json`)).version;
    const [va, vb] = [nummer(basis), nummer(ziel)];
    const text = (ref, d, v) => {
        const g = gitRuf("show", `${ref}:${d}`);
        return g.status === 0 ? g.stdout.split(v).join("§V") : null;
    };
    return gitText("diff", "--name-only", basis, ziel)
        .split("\n")
        .filter((d) => d && !FOLGE_OHNE_WELT.test(d) && text(basis, d, va) !== text(ziel, d, vb));
}
// DIE GRUPPEN IM BLICK (Seite, `(${blickKlassen})()`, Koordinator 4.12. Kopf 11): je Täter-Klasse des Stamms (`r._taeterKlasse`, die
// Namen des Draw-Zählers) ihre Objekte und Dreiecke, die im Kegel der Kamera ANGELEGT sind — sichtbar, im Frustum (Hüllkugel), Index
// bzw. Ecken im Zeichenbereich × Instanzen. Eine Obergrenze VOR der Auslese der GPU (Compute-Auslese, indirekte Züge, Stufen-Wahl
// zählt sie nicht): sie nennt, welche Gruppe wuchs, die Summe der Arbeit bleibt der Zähler des Renderers. Gemessen an der Meister-Welt
// 4.12. 16:40: 5 ms, 188 Objekte, 48 Klassen — der genaue Draw-Zähler (`__drawZensus`, Bündel neu, alle Kaskaden) riss dort die
// 60-s-Wand der Tür und kommt darum nicht in die Folge
// IN SCHEIBEN (fluss 47; GTX 1050 7.12. 01:17: der Stand-Akt der Folge hielt den Haupt-Faden 1,8 s, die Wache schnitt ihn an ihrer
// Grenze 1,75 s, und die Folge las „DIE WELT STEHT NICHT MEHR“ an einer Welt mit 36 Bildern/s): der Gang über die Szene gibt nach
// LESE_SCHEIBE_MS den Faden ab (`setTimeout`, die Welt zeichnet dazwischen) — kein Lesen hält ihn länger als eine Scheibe.
// Band: Chrome „Long Tasks“ (W3C Long Tasks API) — eine Aufgabe über 50 ms ist lang; RAIL: Antwort binnen 100 ms
async function blickKlassen() {
    const F = r._frustumVon(st.camera); // der EINE Bau des Frustums (stamm/dirigent-takt.js), nie ein eigenes
    const je = {};
    const reihe = [st.scene];
    while (reihe.length) {
        await __scheibe(); // die EINE Scheibe der Tür (≤ 40 ms, `einrichten`)
        const o = reihe.pop();
        if (!o.visible) continue;
        const g = o.geometry;
        if (o.isMesh && g) {
            if (o.frustumCulled !== false && !g.boundingSphere && g.computeBoundingSphere) g.computeBoundingSphere();
            if (o.frustumCulled === false || !g.boundingSphere || F.intersectsObject(o)) {
                const roh = g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0;
                const bereich = g.drawRange && Number.isFinite(g.drawRange.count) ? Math.min(roh, g.drawRange.count) : roh;
                const inst = o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? (g.instanceCount ?? 1) : 1;
                const e = je[r._taeterKlasse(o)] || (je[r._taeterKlasse(o)] = [0, 0]);
                e[0]++;
                e[1] += Math.round((bereich / 3) * inst);
            }
        }
        for (let i = o.children.length - 1; i >= 0; i--) reihe.push(o.children[i]);
    }
    return je;
}
// DIE STIMME DER WELT FLIESST (fluss 37; Wort des Schöpfers 6.12. ≈ 18:20, über das OMEN: „… misst etwas das das system lahmlegt,
// statt passive nerven zu verwenden“; Tür-Log der Meister-Welt bis 18:33: 139 Tausche der Folge, je 8,3 Akte `folge · eval`, 3 462 s
// Tür): bis hier hielt jeder Stand die Tür als Akt, hielt den Loop an, wartete auf die stehende Welt und trieb 45 Takte der
// Werkbank — ≈ 3 s je Stand, kein Macher dazwischen, der Spieler sah eine stehende Welt. Jetzt liest der Stand NEBEN der Tür
// (`/lesen`, kein Akt) die Bilder, die die Welt ohnehin zeichnet: dieselbe Lesung wie die Antwort jedes Tauschs (`stromSeite`,
// FOLGE_STAND.bilder Bilder — das Mittel der Arbeit, der Median der Bildzeit, die Glieder je Buch), dazu das Bruch-Buch (ein Wurf
// des lebenden Loops steht dort, `_loopErrorBoundary`), die Gruppen im Blick, das Offene der Ankunft, die Sprossen. Hält ein Akt den
// Loop an, wartet die Lesung auf die nächsten Bilder, höchstens FOLGE_STAND.fensterMs — dann steht das Bild beim Namen. Nur eine Welt,
// die zwischen den Akten ruht (ohne `folge --lebt`), zeichnet nichts von selbst: dort treibt die Lesung ihre Takte selbst.
// Band: OPC UA Part 4 §5.13 (Subscription statt zyklischem Read — der Server tastet ab, der Client liest, was ohnehin fließt)
const FOLGE_STAND = Object.freeze({ bilder: 45, fensterMs: 60000 });
// DER SCHWUND (rein, fluss 28): trägt die Welt im selben Blick nach dem Schritt weniger als SCHWUND.anteil der Objekte UND der Dreiecke
// von vorher (die Gruppen im Blick, `blickKlassen`), steht der Satz mit den Zahlen; sonst null. Ein Kopf, der Dreiecke spart, lässt die
// Objekte stehen — erst beide zusammen heißen „die Stadt ist halb“. Band: 05:02 Bauten 416 → 212 (51 %), Dreiecke 691 690 → 221 605 (32 %)
// DER SCHWUND URTEILT AN EINER WELT, DIE NICHT MEHR BAUT (fluss 36; Koordinator 6.12. 17:47: 14 Ladungen der Meister-Welt seit 15:29,
// 7 davon „Schwund nach dem Tausch“, vier in 20 min — jede fand die Welt frisch „ganz“; ein Laden kostet 69 s bis bereit und ≈ 5 min
// bis zu den Leuten, die Welt stand nie mit ihnen): ein Tausch, der neu ableitet (`_kernWerkeNeu` …), leert den Blick, bis seine
// Ableitung schließt — gemessen an der Meister-Welt 17:49:48 nach dem fachwerk-Tausch 3126e8a3 (je ≈ 2 s, Objekte im Blick · offen):
// 184 foundry 23 karten 12 → 156 → 173 → 296 karten 11 → 342 karten 1 → 342 nichts offen; der Blick war ≥ 13 s halb, und die Welt
// NANNTE es in `_weltOffen`. `baut` sind die offenen Stufen SCHWUND.baut der Ankunft im Blick (`_ankunftOffen`; die Leute
// nie — an der lebenden Welt schließen sie nie). Das Urteil (rein, `folgeSchwundUrteil`): baut das Nachher, WARTET die Folge, bis es
// schließt, höchstens ANKUNFT_FRIST_S (dieselbe Frist, an der die Ankunft ROT wird — ein Dorf, dessen Plan wirft, schließt nie und
// fällt dort beim Namen). Baute schon das Vorher, ist es keine ganze Welt, und ein Laden schiede nichts: bleibt der Schwund nach der
// Ableitung, steht er ROT am Kopf (`rot`), die Folge lädt nicht — der echte Schwund (das Dorf fällt, 16:06) fällt weiter beim Namen.
// Band: Kubernetes Deployment `progressDeadlineSeconds` (Vorgabe 600 s) — ein Rollout, der Fortschritt meldet, ist nicht krank; erst
// der stehende Fortschritt über der Frist heißt Bruch.
const SCHWUND = Object.freeze({ anteil: 0.6, mindestObjekte: 50, baut: ["boden", "bauten", "wald"] });
function folgeSchwund(vor, nach) {
    const obj = (s) => Object.values((s && s.klassen) || {}).reduce((n, e) => n + (e[0] || 0), 0);
    const [ov, on, dv, dn] = [obj(vor), obj(nach), (vor && vor.dreiecke) || 0, (nach && nach.dreiecke) || 0];
    if (ov < SCHWUND.mindestObjekte || !dv) return null;
    if (on >= ov * SCHWUND.anteil || dn >= dv * SCHWUND.anteil) return null;
    const zu = (a, b) => `${a.toLocaleString("de-DE")} → ${b.toLocaleString("de-DE")}`;
    return `Objekte im Blick ${zu(ov, on)}, Dreiecke ${zu(dv, dn)}`;
}
// → { wartet: [Felder] } (das Nachher baut noch) · { schwund } (laden und urteilen) · { rot } (das Vorher baute: kein Laden) · {}
// DER SCHWUND URTEILT NUR IM SELBEN BLICK (takt 15; Meister 6.12.: 10 von 18 Ladungen des Tages hießen „Schwund nach dem Tausch“ — zwei
// davon kamen direkt nach einer Schau eines Machers, „Objekte im Blick 257 → 0“: das Auge stand woanders, nicht die Welt war halb):
// weicht die Kamera zwischen vorher und nachher (`blick`: Lage und Drehung) über SCHWUND_BLICK, ist es kein Vergleich — kein Laden
const SCHWUND_BLICK = Object.freeze({ m: 2, dreh: 0.995 }); // 2 m · |q·q'| ≥ 0,995 (≈ 11,5° Drehung)
function blickWich(vor, nach) {
    const [a, b] = [vor && vor.blick, nach && nach.blick];
    if (!Array.isArray(a) || !Array.isArray(b) || a.length < 7 || b.length < 7) return null;
    const m = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const dot = Math.abs(a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6]);
    return m > SCHWUND_BLICK.m || dot < SCHWUND_BLICK.dreh ? `das Auge wich ${m.toFixed(1)} m, Drehung ${((2 * Math.acos(Math.min(1, dot)) * 180) / Math.PI).toFixed(0)}°` : null; // prettier-ignore
}
const { ankunftEnde } = require("./werkbank-ankunft-ende.cjs"); // das Ende der Ankunft am Ort (rein, platz9 A2b)
function folgeSchwundUrteil(vor, nach, gewartetMs = 0) {
    const s = vor && nach && !nach.fehlt ? folgeSchwund(vor, nach) : null;
    if (!s) return {};
    const wich = blickWich(vor, nach);
    if (wich) return { wich: `${s} — ${wich}: kein Vergleich im selben Blick, kein Laden` };
    const baut = (x) => (Array.isArray(x && x.baut) ? x.baut : []);
    if (baut(nach).length && gewartetMs < ANKUNFT_FRIST_S * 1000) return { wartet: baut(nach) };
    const satz = baut(nach).length ? `${s}, die Welt baut nach ${Math.round(gewartetMs / 1000)} s noch (${baut(nach).slice(0, 4).join(", ")})` : s; // prettier-ignore
    if (baut(vor).length) return { rot: `die Welt trägt nach dem Schritt weniger: ${satz} — das Vorher baute noch (${baut(vor).slice(0, 4).join(", ")}), kein Laden scheidet Kopf und Tausch` }; // prettier-ignore
    return { schwund: satz };
}
// DER ABGLEICH NACH DEM TAUSCH (fluss 47; Wort des Schöpfers 7.12. ≈ 00:00: „wird durch den hotswap etwas gewechselt das die welten
// bricht? sie in den neustart zwing, sind alle wieder weg“; Tür-Log 4496 6.12.: 11 von 37 Ladungen der Seite hießen „Schwund nach dem
// Tausch“ — 6 „Objekte → 0“ vor dem Urteil im selben Blick, 5 halb (310 → 129, 298 → 122, 289 → 125, 275 → 131, 314 → 127; Dreiecke
// −43 … −75 %), und KEINE Zeile nannte, WAS fehlte; ein Laden kostete die Radeon 114–167 s, das OMEN 12 min): fehlt nach einem heißen
// Tausch Welt im Blick, lädt die Seite nie — Soll (vorher) gegen Ist (nachher) je Täter-Klasse (`blickKlassen`) nennt das Fehlende
// (`schwundFehlt`), und je Familie ruft die Folge den Bauer, der GENAU sie am Ort neu ableitet (ABGLEICH, die Leser von KERN_TAUSCH
// und WELT_FAEDEN im Stamm, nie ein neuer). Was nur die ganze gebaute Welt trägt (Bauten, Arena, Wiese, Ferne), kommt am Ort neu an
// (`_kernWeltAmOrt`: Abschied und Ankunft derselben Welt, die Seite, ihre Programme und jedes getauschte Buch bleiben warm). Danach
// urteilt dasselbe Schwund-Urteil EINMAL; bleibt der Schwund oder hat eine Klasse keinen Bauer, steht er ROT am Buch des Tauschs mit
// den Klassen beim Namen — die Welt bleibt, wie sie ist, nie still und nie neu geladen.
// Band: Erlang/OTP supervisor (erlang.org/doc/system/sup_princ) — `one_for_one`: nur das gefallene Kind startet neu, Vorgabe
// intensity 1 in period 5 s, darüber eskaliert der Supervisor statt zu kreisen: EIN Abgleich je Schwund, dann ROT
const ABGLEICH = Object.freeze([
    Object.freeze({ familien: ["bewohner", "bewohner-satz", "tafel-gedeckn"], leser: "_bewohnerFortAlle", was: "die Leute der wachen Orte" }), // prettier-ignore
    Object.freeze({ familien: ["_verkehrGespannTakt", "_tickVerkehr", "wagen"], leser: "_verkehrWagenNeu", was: "die Wagen der Orte" }),
    Object.freeze({ familien: ["tier", "tier-satz", "vogel", "fisch"], leser: "_tiereNeu", was: "die Tiere" }),
    Object.freeze({ familien: ["spieler"], leser: "_spielerLeibNeu", was: "der Leib des Spielers" }),
    Object.freeze({ familien: ["voxelChunk", "bodenSatz", "wasserSatz"], leser: "_bodenNeu", was: "der Boden am Ort" }),
    // die gebaute Welt: Bauten (Foundry, Karten, Streu, Host-Bauplan), die Arena ihrer Instanzen, Wiese, Ferne, Rauch, Tore
    Object.freeze({ familien: ["f", "fimp", "fscatter", "g", "geometrie-arena", "bauSatz", "bauWurf", "bestand-kisten", "nahWiese", "streuNah", "horizont", "kamm-krone", "dorf-rauch", "stadt-ferne-wand", "stadt-ferne-dach", "stadt-ferne-band", "siedlung-einfriedung", "_tickPortalMembranes"], leser: "_kernWeltAmOrt", was: "die gebaute Welt am Ort" }), // prettier-ignore
]);
// → [[klasse, vorher, nachher]] je Klasse, deren Objekte im selben Blick unter SCHWUND.anteil fielen (die meisten fehlenden zuerst);
// eine leere Hülle (`leer:…`) zeichnet nie und fehlt nie
function schwundFehlt(vor, nach) {
    const [a, b] = [(vor && vor.klassen) || {}, (nach && nach.klassen) || {}];
    const f = [];
    for (const [k, e] of Object.entries(a)) {
        const [v, n] = [e[0] | 0, ((b[k] || [])[0] | 0)];
        if (!k.startsWith("leer:") && v >= 2 && n < v * SCHWUND.anteil) f.push([k, v, n]);
    }
    return f.sort((x, y) => y[1] - y[2] - (x[1] - x[2]));
}
// → { bauer: [{ leser, was, klassen }], ohne: [klassen] } — die gebaute Welt am Ort trägt jede andere Familie mit, dann ruft sie allein
function abgleichPlan(fehlt) {
    const je = new Map();
    const ohne = [];
    for (const [k] of fehlt) {
        const z = ABGLEICH.find((x) => x.familien.includes(k.split(":")[0]));
        if (!z) ohne.push(k);
        else (je.get(z) || je.set(z, []).get(z)).push(k);
    }
    const welt = [...je.keys()].find((z) => z.leser === "_kernWeltAmOrt");
    // ruft der Plan die gebaute Welt am Ort, trägt ihr Abschied und ihre Ankunft JEDE Klasse des Orts — auch eine ohne eigene Zeile
    // (Folge :4496 11.12. 14:54: „kein Bauer für tier-satz“ ROT neben „die Welt ist ganz“); Richter bleibt das Urteil nach dem Bauer.
    // Erlang/OTP one_for_one (Armstrong 2003): ein Neustart, der trägt, ist kein Fehler — erst der Schwund danach eskaliert
    if (welt) return { bauer: [{ leser: welt.leser, was: welt.was, klassen: [...je.values()].flat().concat(ohne) }], ohne: [] };
    return { bauer: [...je.keys()].map((z) => ({ leser: z.leser, was: z.was, klassen: je.get(z) })), ohne };
}
const fehltZeile = (fehlt) => fehlt.slice(0, 5).map(([k, v, n]) => `${k} ${v} → ${n}`).join(", ") + (fehlt.length > 5 ? ` … ${fehlt.length}` : ""); // prettier-ignore
// der Bauer in der Seite (ein Akt `/eval`): je Leser des Plans sein Ruf, seine Zeile zurück; ein Leser, den der Stamm nicht trägt, ist
// ein Bruch beim Namen, nie ein stiller Ausfall
const ABGLEICH_SEITE = `async (bauer, grund) => {
    const aus = [];
    for (const z of bauer) {
        if (typeof r[z.leser] !== "function") { aus.push({ leser: z.leser, fehler: "der Stamm trägt keinen " + z.leser }); continue; }
        try {
            const v = await r[z.leser](z.leser === "_kernWeltAmOrt" || z.leser === "_bodenNeu" ? grund : undefined);
            aus.push({ leser: z.leser, zeile: v == null ? "" : String(v).slice(0, 160) });
        } catch (e) { aus.push({ leser: z.leser, fehler: String((e && e.message) || e).slice(0, 200) }); }
    }
    return aus;
}`;
// `schliesst`: DIE SEITE SAGT DAS ENDE DER ABLEITUNG (fluss 37, Vorschlag des OMEN (d)): die Lesung wartet IN der Seite, bis die Stufen
// SCHWUND.baut der Ankunft nichts mehr offen halten (`_weltOffen`, je Bild gefragt, ohne Ruf über die Tür), höchstens ANKUNFT_FRIST_S —
// bis hier fragte die Folge alle 2 s mit einem ganzen Stand und verglich Fenster um Fenster (`folgeRuhe`, bis 24 Akte); das Warten ist
// dieselbe Funktion wie in der Stimme des Tauschs (`ableitungZu`, fluss 38)
const folgeStand = async (schliesst = false, maxMs = FOLGE_BEREIT.maxMs) => {
    await folgeBereit(undefined, undefined, undefined, undefined, undefined, maxMs);
    const code = `const takt = window.__weltLebt ? null : ((window.__werkWurf = null), __werkTakt);
const ableitungZu = ${ableitungZu}; const F = ${JSON.stringify(SCHWUND.baut)};
const { gewartetMs } = await ableitungZu(${schliesst ? ANKUNFT_FRIST_S * 1000 : 0}, F, takt);
const s = await (${stromSeite})(${FOLGE_STAND.bilder}, ${FOLGE_STAND.fensterMs}, null, takt, ${gliederDerSeite});
if (s.fehlt) throw new Error(s.fehlt);
if (!s.bilder) throw new Error("das Bild steht — 0 Bilder in " + Math.round(s.fensterMs / 1000) + " s");
const z0 = performance.now(); const klassen = await (${blickKlassen})();
const scheibe = () => __scheibe(0); // die EINE Scheibe der Tür, hier zwischen den Gliedern immer
await scheibe(); const offen = typeof r._weltOffen === "function" ? Object.fromEntries(Object.entries(r._weltOffen()).filter((e) => e[1])) : null;
await scheibe(); const { baut } = await ableitungZu(0, F);
await scheibe();
const sprossen = [...(r._sprossenStand || new Map())].map(([id, s]) => [id, s.schweigt ? "STILL: " + s.schweigt : s.rot.join(", ")]);
const c = r.state.camera; const blick = c ? [...c.position.toArray(), ...c.quaternion.toArray()].map((v) => +v.toFixed(3)) : null;
return { ...${BRUCH_STAND_JS}, wurf: takt ? window.__werkWurf : null, ms: s.ms, bilder: s.bilder, dc: s.dc, dreiecke: s.dreiecke, glieder: s.glieder, glieder0: s.glieder0, haelften: s.haelften, rausch: s.rausch, klassen, zensusMs: Math.round(performance.now() - z0), offen, baut, gewartetMs, ankunft: r._ankunftZuletzt || null, sprossen, blick, geladen: Math.round(performance.timeOrigin) };`; // prettier-ignore
    // ein Umzug an der Tür (ein Tausch, ein Laden) lässt keinen Leser hinein — die Lesung fragt nach STIMME_BLICK.ms neu (wie die
    // Stimme des Tauschs, `weltStimme`)
    let antwort = null;
    for (let i = 0; i < STIMME_BLICK.n; i++) {
        antwort = await leseRuf(code);
        if (!(antwort && antwort.tauschLaeuft)) break;
        await sleep(STIMME_BLICK.ms);
    }
    // die Welt gibt keinen Stand (ein Wurf im Mess-Takt, die Seite mitten im Laden): ihr eigener Fehler steht beim Namen — am 2.12.
    // 23:14 fiel die Schleife hier an „reading 'dc' of undefined“ und folgte dem main zwölf Minuten nicht, ohne dass es jemand las
    const s = antwort && antwort.ergebnis;
    if (!s) throw new Error(`folge: die offene Welt gibt keinen Stand — ${String((antwort && (antwort.fehler || JSON.stringify(antwort))) || "leere Antwort").slice(0, 300)}`);
    // der Zähler fehlt (kein Renderer, ein anderer Name): laut, nie ein stilles 0 → 0, das jeden Sprung verschluckt
    if (!(s.dc > 0 && s.dreiecke > 0)) throw new Error(`folge: der Zähler des Renderers gibt keine Arbeit je Bild (Zeichen-Aufrufe ${s.dc}, Dreiecke ${s.dreiecke})`);
    // die Bildzeit ist der Median der Lesung (`stromSeite`, dieselbe wie im Tausch), die Arbeit ihr Mittel
    return { bruch: s.bruch, wurf: s.wurf, ms: s.ms, bilder: s.bilder, dc: s.dc, dreiecke: s.dreiecke, glieder: s.glieder || null, klassen: s.klassen, zensusMs: s.zensusMs, offen: s.offen, baut: s.baut || [], gewartetMs: s.gewartetMs || 0, ankunft: s.ankunft || null, sprossen: s.sprossen || [], blick: s.blick || null, geladen: s.geladen || null, bruchSeit: s.bruchSeit, t: s.t }; // prettier-ignore
};
// DAS BILD LEBT ODER IST TOT (fluss 8, Schöpfer 5.12. ≈ 00:00: „die werkbank der gtx1050 sicher seit 10min schwarz“ — die Tür der
// 4490 antwortete, `/akt` sagte `tot: null`, kein Log trug eine Zeile, der Schöpfer war das erste Messgerät): eine Tür, die antwortet,
// ist nicht gesund, solange die Seite kein Bild liefert. Der Herzschlag der Tür (`BILD_PULS.alleMs`) liest je Schlag EINEN Wert der
// Seite ohne Pixel und ohne Warten auf ein Bild (`BILD_PULS_SEITE`): den Zähler der Bilder (`renderer.info.render.calls`, er zählt
// jedes `render()` und fällt nie), die Zeichen-Rufe des letzten Bilds (`drawCalls` — `autoReset` ist aus, `_loopRender` setzt ihn je
// gezeichnetem Bild zurück, er trägt also immer das letzte ganze Bild), Ladeschirm, Welt-Wechsel am Ort, Loop, Sichtbarkeit, Gerät.
// `bildUrteil` (rein): steht der Zähler bei bereiter Welt `standMs`, zeichnet das Bild 0 Rufe so lange, antwortet die Seite so lange
// nicht oder ist das Gerät verloren → tot mit Grund; ein Ladeschirm ist kein totes Bild, er hat seine eigene Frist (Laden `ladeMs`,
// Welt-Wechsel am Ort `tauschMs`); ein Akt an der Tür, die Heilung und eine Welt ohne `folge --lebt` ruhen gewollt (der Zähler zählt
// neu). Gemeldet wird spätestens `standMs + alleMs` = 30 s nach dem letzten Bild.
// Quelle: Kubernetes „Configure Liveness, Readiness and Startup Probes“ — Liveness fängt den Prozess, der läuft, aber nicht vorankommt (periodSeconds 10 · failureThreshold 3); Startup deckt das Hochfahren (30 × 10 = 300 s), erst danach urteilt Liveness
// `tempo`: DAS GERÄT IST NIE ZU LANGSAM FÜR SEIN EIGENES SYSTEM (werkbank1, Schöpfer 6.12. ≈ 19:00: „ihr habt das system wieder
// umgangen statt es robuster zu machen“) — die Frist ohne Regung wächst mit der längsten Lücke zwischen zwei Regungen DIESER Ankunft
// (`tempo` × Lücke): ein Gerät, das je 150 s einen Schritt tut, stirbt nie an 300 s
const BILD_PULS = Object.freeze({ alleMs: 10000, standMs: 20000, tauschMs: 120000, ladeMs: 300000, evalMs: 1500, kreisMs: 600000, tempo: 3 });
// die Werkzeuge, die `einrichten` der Seite gibt und deren Fehlen die Zeile nennt (`werkzeugeDa`; der Stempel entscheidet, die Namen erklären)
const TUER_WERKZEUGE = Object.freeze(["__loop", "__werkTakt", "__ungebaut", "__buehne", "__buehneAus"]);
// DER SCHLAG SIEHT DIE FEHLENDEN WERKZEUGE (rein, fluss 33): die Seite steht bereit (kein Laden, kein Wechsel am Ort, Motor da) und
// trägt nicht den Stempel dieser Tür → die Tür richtet sie neu ein; eine ladende Seite urteilt ihr eigener Weg (`bildUrteil`)
const werkzeugeFehlen = (s, stempel) => !!(s && s.bereit && !s.lade && !s.tausch && !s.nein && !s.gebrochen && s.werkzeug !== stempel); // prettier-ignore
// DIE HEILUNG KREIST (rein): heilte der Schlag dieselbe Welt schon binnen `kreisMs` (zwei Ladefristen), lädt er sie nicht erneut
const heilKreist = (geheilt, jetzt) => geheilt != null && jetzt - geheilt < BILD_PULS.kreisMs;
// DER GRIFF DES HERZSCHLAGS (rein, fluss 46; Tür 4496 6.12. 21:58:58Z und 22:26:59Z: „DAS BILD IST TOT: kein neues Bild seit 20 s … der
// Loop läuft“ 15 und 20 s nach dem Ende eines Tauschs der Folge — kein Akt hielt die Welt, der erste Schlag lud sofort neu, die Heilung
// hielt die Tür 591 s): ein Bild, das bei antwortender Seite steht oder schwarz zeichnet, ist beim ERSTEN Urteil ein ANSTOSS — die Bühne
// fällt, der Loop läuft an der Seite, die Zeile nennt den Akt, der eben endete (er trägt die Nachwirkung beim Namen) —, erst das ZWEITE
// Urteil `standMs` danach lädt neu. Die stumme Seite, das verlorene Gerät, der fehlende Motor, die Ankunft ohne Regung heilen wie bisher;
// die Heilung kreist nie (`heilKreist`). Band: Kubernetes Liveness (periodSeconds 10 × failureThreshold 3 = 30 s vor dem Neustart — ein
// Fehlschlag ist kein Tod); DIN VDE 0119-207-5 Sifa (nach 30 s erst die Warnung, nach 2,5 s der Ton, dann erst die Zwangsbremsung).
// `u` das Urteil (`bildUrteil`), `s` die Lesung, `z` = { anstoss (Zeit des Anstoßes dieses Tods oder null), letzterAkt ({ nr, autor, was,
// ende }), geheilt, jetzt } → { griff: "vorn" | "anstoss" | "heilen" | "kreist", zeile }
const BILD_NACHWIRKUNG_MS = 60000; // so lange nach seinem Ende steht ein Akt in der Zeile eines stehenden Bilds
// DIE PAUSE DER HEILUNG WÄCHST, DIE TÜR GIBT NIE AUF (rein, platz2 A146; Meister-Welt :4496 15.12.: das Gerät der GPU verloren 12:32:02Z,
// geheilt 12:32:12Z, 12:32:52Z wieder verloren → „die Heilung kreist … die Welt braucht die Hand“, während die Wand `kein-umweg` die Hand
// verweigerte, weil die Tür antwortete — 11 min ohne Bild, bis 12:43:32Z ein Akt den Tod löste und die Heilung in 6 s griff): je Heilung
// `heilungen` (Zeiten) zählt die Serie `k` die Heilungen, zwischen denen weniger als `ruheMs` lag; die nächste kommt `ersteMs · 2^(k−1)`
// (Decke `deckeMs`) nach dem Tod `seit`, höchstens `jeStunde` je Stunde — danach wartet sie, bis die älteste aus der Stunde fällt
// Quelle: Kubernetes Pod Lifecycle „Container restarts“ — exponential backoff 10 s, 20 s, 40 s …, capped at 300 s; reset after 10 min without problems
const HEIL_PAUSE = Object.freeze({ ersteMs: 10000, deckeMs: 300000, ruheMs: 600000, stundeMs: 3600000, jeStunde: 8 });
function heilPause(heilungen, jetzt, seit = jetzt) {
    const P = HEIL_PAUSE;
    const h = (heilungen || []).filter((t) => t != null && jetzt - t < P.stundeMs).sort((a, b) => a - b);
    let k = 0;
    if (h.length && jetzt - h[h.length - 1] < P.ruheMs) for (k = 1; k < h.length && h[h.length - k] - h[h.length - k - 1] < P.ruheMs; k++);
    const pauseMs = k ? Math.min(P.ersteMs * 2 ** (k - 1), P.deckeMs) : 0;
    const voll = h.length >= P.jeStunde;
    const ab = Math.max(seit + pauseMs, voll ? h[h.length - P.jeStunde] + P.stundeMs : 0);
    return { k, pauseMs, stunde: h.length, voll, inMs: Math.max(0, ab - jetzt) };
}
// DIE KARTE DER SEITE (A146, je Schlag nur bei verlorenem Gerät): WebGPU `requestAdapter()` an der toten Seite — eine Karte ohne Rückfall
// (`isFallbackAdapter`, W3C WebGPU §4.3: der Software-Adapter) heißt, der Treiber steht wieder; null heißt, er steht nicht
const KARTE_SEITE = `(async () => { if (!navigator.gpu) return { da: false, name: "kein navigator.gpu" }; const a = await navigator.gpu.requestAdapter(); if (!a) return { da: false, name: null }; const i = a.info || {}; return { da: true, rueckfall: !!(a.isFallbackAdapter || i.isFallbackAdapter), name: [i.vendor, i.architecture].filter(Boolean).join(" ") || "ohne Namen" }; })()`; // prettier-ignore
// DAS VERLORENE GERÄT (rein, A146): heilt nur, wenn die Karte da ist und die Pause der Serie um — sonst „ohne karte“ oder „wartet“, beide
// urteilt der nächste Schlag neu (nie ein gehaltener Tod, nie „die Hand“)
function geraetGriff(z) {
    const K = z.karte;
    if (!K || !K.da) return { griff: "ohne karte", zeile: `keine Karte antwortet (requestAdapter ${K ? `null${K.name ? ` · ${K.name}` : ""}` : `schweigt ${BILD_PULS.evalMs / 1000} s`}) — die Tür heilt nicht, bevor der Treiber wieder steht, und fragt je Schlag` }; // prettier-ignore
    if (K.rueckfall) return { griff: "ohne karte", zeile: `nur der Rückfall antwortet (${K.name}, Software) — die Tür heilt nicht auf ihn und fragt je Schlag` };
    const P = heilPause(z.heilungen || (z.geheilt != null ? [z.geheilt] : []), z.jetzt, z.seit == null ? z.jetzt : z.seit);
    if (P.inMs > 0) return { griff: "wartet", zeile: `die Karte ist da (${K.name}) — ${P.voll ? `die Decke von ${HEIL_PAUSE.jeStunde} Heilungen je Stunde steht` : `Heilung ${P.k + 1} der Serie nach ${P.pauseMs / 1000} s Pause`}, sie kommt in ${Math.ceil(P.inMs / 1000)} s` }; // prettier-ignore
    return { griff: "heilen", zeile: `die Karte ist da (${K.name}) — die Werkbank lädt die Welt am Ort neu (Heilung ${P.k + 1} der Serie${P.k ? ` nach ${P.pauseMs / 1000} s Pause` : ""})` }; // prettier-ignore
}
// WER HIELT DIE KARTE (A146, Täter des Verlusts nach platz5, fund 7d5ef610e6: die Entwurfseite vulkan im Studio, DXGI_ERROR_DEVICE_HUNG):
// ein Fenster der Werkbank, das auf der Karte zeichnet, schreibt Beginn und Ende (und sein längstes Bild) in das EINE Buch des Geräts
// (`os.tmpdir()`, jede Tür und jedes Studio jedes Baums liest dasselbe); `karteTaeter` (rein) nennt das Fenster, das zur Zeit `t` des
// Verlusts offen war oder binnen `nachMs` davor schloss — das offene zuerst (das hängende schreibt nie sein Ende), dann das längste Bild
const KARTE_NACH_MS = 30000;
const KARTE_OFFEN_MS = 120000; // zweimal die Frist eines Bilds im Studio (60 s, entwurfZeichnen)
// DIE FRIST DER KARTE (A146, Kennwert der Werkbank): so lange darf ein Bild einer Seite im Studio die Karte halten, bevor das Studio sie
// weigert — Microsoft „Timeout Detection and Recovery“: TdrDelay 2 s setzt den Treiber zurück (DXGI_ERROR_DEVICE_HUNG); 0,3 s ist ein
// Siebtel davon und das Neunfache eines Bilds bei 30 Hz (33 ms) — kein gesundes Bild reicht hin, jedes hängende fällt vor dem Treiber
const KARTE_FRIST_MS = 300;
// DAS GITTER DER KACHELN (platz8 A159): eine Seite, deren Bild die Karte länger hält als die Frist, zeichnet ihr Foto in g×g Kacheln, je
// Bild eine; aus der gemessenen Zeit `ms` einer Kachel im Gitter `g` folgt das ganze Bild ≈ (ms − 16,7) · g² + 16,7 (die Fläche skaliert,
// ein Bild-Takt bleibt) und das Gitter, dessen Kachel die halbe Frist hält — rein, im Reiter als Text gerufen; 1..max (8: 64 Bilder je Foto; unter der Schere ruft der Halter 16)
function kachelGitter(ms, g, frist, max = 8) {
    const ganz = Math.max(0, ms - 16.7) * g * g + 16.7;
    return Math.min(max, Math.max(1, Math.ceil(Math.sqrt(ganz / (frist / 2)))));
}
const karteBuch = () => path.join(require("os").tmpdir(), "anazh-karte.jsonl");
function karteBuchen(e) {
    try {
        const d = karteBuch();
        if (fs.existsSync(d) && fs.statSync(d).size > 65536) fs.writeFileSync(d, fs.readFileSync(d, "utf8").split("\n").slice(-200).join("\n"));
        fs.appendFileSync(d, JSON.stringify(e) + "\n");
    } catch (x) {
        console.log(`[karte] das Buch der Karte nahm die Zeile nicht: ${String(x && x.message).slice(0, 120)}`);
    }
}
const karteLesen = () => {
    try {
        return fs.readFileSync(karteBuch(), "utf8").split("\n").filter(Boolean).map((z) => { try { return JSON.parse(z); } catch { return null; } }).filter(Boolean); // prettier-ignore
    } catch {
        return [];
    }
};
function karteTaeter(zeilen, t) {
    const offen = new Map();
    for (const e of zeilen || []) {
        const alt = offen.get(e.id) || { id: e.id, fenster: e.fenster, autor: e.autor, ab: e.ab, ende: null, ms: 0 };
        offen.set(e.id, Object.assign(alt, e.ende != null ? { ende: e.ende } : {}, { ms: Math.max(alt.ms, e.ms || 0) }));
    }
    // (platz8 A159) ein Fenster ohne Ende, das länger offen stand als KARTE_OFFEN_MS, ist die Zeile eines toten Halters (er schrieb sein
    // Ende nie), kein Täter: jedes Bild fällt nach 60 s an der Wache des Halters — die Täter-Zeile nannte sonst eine Seite von Stunden davor
    const k = [...offen.values()].filter((e) => e.ab <= t && (e.ende == null ? t - e.ab <= KARTE_OFFEN_MS : e.ende >= t - KARTE_NACH_MS)).sort((a, b) => (a.ende == null ? 0 : 1) - (b.ende == null ? 0 : 1) || b.ms - a.ms || b.ab - a.ab); // prettier-ignore
    return k[0] || null;
}
function bildGriff(u, s, z) {
    if (s && s.verloren) return geraetGriff(z);
    const steht = !!(s && /^(kein neues Bild|das Bild zeichnet)/.test(String(u.tot || "")));
    if (steht && s.verdeckt) return { griff: "vorn", zeile: "der Tab kommt nach vorn" };
    const a = z.letzterAkt;
    const nach = a && a.ende != null && z.jetzt - a.ende < BILD_NACHWIRKUNG_MS ? `Akt ${a.nr} (${a.autor} · ${a.was}) endete vor ${Math.round((z.jetzt - a.ende) / 1000)} s` : null; // prettier-ignore
    if (steht && z.anstoss == null) return { griff: "anstoss", zeile: `ANSTOSS statt Laden — die Bühne fällt, der Loop läuft an der Seite${nach ? ` (${nach})` : ""}; erst wenn das Bild ${BILD_PULS.standMs / 1000} s danach noch steht, lädt die Werkbank` }; // prettier-ignore
    const danach = steht ? `auch ${Math.round((z.jetzt - z.anstoss) / 1000)} s nach dem Anstoß — ` : "";
    // (A146) der Kreis hält den Tod nie: der nächste Schlag urteilt neu, nach `kreisMs` heilt die Tür wieder — keine Welt ruft die Hand, die die Wand verweigert
    if (heilKreist(z.geheilt, z.jetzt)) return { griff: "kreist", zeile: `${danach}die Heilung kreist (die letzte vor ${Math.round((z.jetzt - z.geheilt) / 1000)} s) — die Werkbank lädt erst in ${Math.ceil((BILD_PULS.kreisMs - (z.jetzt - z.geheilt)) / 1000)} s erneut` }; // prettier-ignore
    return { griff: "heilen", zeile: `${danach}die Werkbank lädt die Welt am Ort neu${nach ? ` (${nach})` : ""}` };
}
// DIE SEITE NENNT IHREN FORTSCHRITT ROH, DIE TÜR URTEILT (`pulsSeite`, werkbank1): die Abrufe zählt ein PerformanceObserver (der Puffer
// der Resource Timing hält 250 Einträge — W3C Resource Timing, MDN setResourceTimingBufferSize: „250 or greater“ —, danach stand die
// alte Zahl still, während die Seite weiter lud), die Globalen wachsen mit jedem defer-Buch, `dcl` ist das Ende von DOMContentLoaded
// (Navigation Timing), die Ankunft trägt ihren Grund und ihre Stufen; `ohneThree` urteilt erst die Tür — vor DOMContentLoaded ist
// es Laden, nie ein Bruch (WHATWG HTML „The end“: readyState wird „interactive“, BEVOR Module und defer-Bücher laufen).
// DIE HERKUNFT IST DIE DER WELT (platz1 9.12., A17): `herkunft` und `weltbild` zählen ab der Navigation ODER dem Beginn des Welt-Wechsels
// am Ort (`_weltAnfang`, speicher-laden `_weltWechsel`) — bis hier las die Tür einen Wechsel am Ort als Laden seit der Navigation (OMEN
// 9.12. 16:05 „ANKUNFT HÄNGT seit 3240 s“ und Neu-Laden, die Treppe trug die Dauer 1149 s, Frist 128 → 1 800 s)
const BILD_PULS_SEITE = `(() => { const r = window.anazhRealm, st = r && r.state, R = st && st.renderer, anfang = (r && r._weltAnfang) || 0, herkunft = Math.round(performance.timeOrigin + anfang);
const M = R && R.info && R.info.memory, L = (st && st.logBuffer) || [], nav = performance.getEntriesByType("navigation")[0];
if (!window.__pulsAbrufe) { window.__pulsAbrufe = { n: 0 }; try { new PerformanceObserver((l) => (window.__pulsAbrufe.n += l.getEntries().length)).observe({ type: "resource", buffered: true }); } catch (e) { window.__pulsAbrufe.n = -1; } }
const ankunft = r && typeof r._ankunftStufenBild === "function" ? r._ankunftStufenBild(1)[0] || null : null;
const roh = { herkunft, wechsel: anfang > 0, dcl: !!(nav && nav.domContentLoadedEventEnd > 0), abrufe: window.__pulsAbrufe.n, globale: Object.keys(window).length, geo: M ? M.geometries : -1, tex: M ? M.textures : -1, logN: L.length, logLetzte: String(L[L.length - 1] || "").slice(0, 160), ankunft, platte: r && typeof r._platteBild === "function" ? r._platteBild() : null, start: (r && r._startHaengt) || null, entwurf: r && r._entwurfWeltGed ? [...r._entwurfWeltGed].map(([g, S]) => [g, S && S.sha]) : null, wache: window.__stromWache && typeof window.__stromWache.stand === "function" ? window.__stromWache.stand() : null };
if (typeof THREE === "undefined") return { ...roh, ohneThree: true };
if (!R || !R.info || !R.info.render) return { ...roh, nein: "der Stamm lebt nicht" };
return { ...roh, bilder: R.info.render.calls, rufe: R._isHeadlessNull ? null : R.info.render.drawCalls, bereit: st.rendererReady === true, lade: typeof r._ladeschirmSteht === "function" && r._ladeschirmSteht(), tausch: !!r._weltTausch, loop: typeof R.getAnimationLoop === "function" ? !!R.getAnimationLoop() : null, verloren: !!st._deviceLost, verdeckt: document.visibilityState === "hidden", leistung: typeof r._leistung === "function" ? r._leistung() : null, glieder: (${gliederDerSeite})(r, ${STROM.glieder}), werkzeug: window.__werkzeugStempel || null, wurf: st._loopErrorCount | 0, wurfZuletzt: st._loopWurfZuletzt ? String(st._loopWurfZuletzt).slice(0, 200) : null, wurfWo: typeof r !== "undefined" && r && r._bruchBuch ? [...r._bruchBuch].filter(([t, e]) => /^Loop-Frame-Fehler/.test(t) && e && e.wo).sort((a, b) => b[1].n - a[1].n).slice(0, 3).map(([, e]) => String(e.wo).slice(0, 300)) : [], wurfWas: typeof r !== "undefined" && r && r._bruchBuch ? [...r._bruchBuch].filter(([t, e]) => /^Loop-Frame-Fehler/.test(t) && e && e.wo).sort((a, b) => b[1].n - a[1].n).slice(0, 1).map(([t]) => String(t).slice(0, 400)) : [], weltbild: st._weltbildDa > 0 && st._weltbildDa >= anfang ? +((st._weltbildDa - anfang) / 1000).toFixed(1) : null }; })()`; // prettier-ignore

Object.assign(WERKBANK_NAMEN, { entwurfLinieSha, entwurfLinieNerv, entwurfLinieZeile, entwurfVerpasst, manifestForm,manifestFormWechsel, seiteNennt, dienstVon, folgePlan, folgeLadeGrund, gitRuf, klonWert, GIT_OHNE_HOLEN, gitDa, tauschDiff, blobLegen, gitKennung, GL_FRAGE, EXISTENZ_FRAGE, EXISTENZ_SPERRE, existenzOhneSperre, EXISTENZ_DATEIEN, FRAGE_JE_PROZESS, frageJeProzess, gitZeile, gitBlob, gitObjekte, tauschGebuchtJe, gitText, ladeTafel, folgeGeaendert, blickKlassen, FOLGE_STAND, SCHWUND, folgeSchwund, SCHWUND_BLICK, blickWich, ankunftEnde, folgeSchwundUrteil, ABGLEICH, schwundFehlt, abgleichPlan, fehltZeile, ABGLEICH_SEITE, folgeStand, BILD_PULS, TUER_WERKZEUGE, werkzeugeFehlen, heilKreist, BILD_NACHWIRKUNG_MS, HEIL_PAUSE, heilPause, KARTE_SEITE, geraetGriff, KARTE_NACH_MS, KARTE_FRIST_MS, kachelGitter, karteBuch, karteBuchen, karteLesen, karteTaeter, bildGriff, BILD_PULS_SEITE }); // prettier-ignore
module.exports = { binden: () => { ({ ANKUNFT_FRIST_S, BRUCH_STAND_JS, FOLGE_BEREIT, FOLGE_OHNE_WELT, REITER_SEITE, STAMM_BUCH, STIMME_BLICK, STROM, TAUSCH_NAHT, ableitungZu, blobRoh, fadenBuch, folgeBereit, fs, gliederDerSeite, kaltBuecher, kernVon, leseRuf, path, root, seitenTeile, sleep, stammLib, stromSeite, weltStudioSeiten, wurzelBuecher } = WERKBANK_NAMEN); } }; // prettier-ignore
