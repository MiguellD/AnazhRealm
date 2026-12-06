// glieder-lauf.cjs — DIE KETTE IN GLIEDERN: ein npm-Skript, das eine &&-Kette ist (`check:statik:glieder`), läuft Glied für Glied
// auf n Fäden statt eines nach dem anderen. Die Kette in package.json bleibt die EINE Quelle ihrer Glieder (`npm run -s X` darin
// löst dieser Läufer bis auf die Befehle auf, wie gate:ci-deckung `aufloesen`); hier steht nur, WIE sie läuft.
//
// DAS URTEIL IST DAS DER SERIELLEN KETTE: Ausgang 1, sobald ein Glied rot ist, und genannt wird ZUERST das rote Glied, an dem
// `&&` gehalten hätte (das erste in Ketten-Ordnung — nie das, das zuerst fertig war), danach jedes weitere rote. Ein grünes Urteil
// heißt: jedes Glied lief und endete mit 0 — dasselbe wie die serielle Kette.
//
// Gemessen (GTX 1050, i7-950 4 Kerne/8 Fäden, main a5bc5088): seriell `npm run check:statik:glieder` gegen diesen Läufer am
// selben Baum — die Zahl steht im Commit. Die Reihenfolge des Starts: das längste Glied zuerst (die Zeiten des letzten Laufs in
// artifacts/glieder-lauf/<skript>.json), ohne Zeiten die Ketten-Ordnung. Ein Glied, das läuft und schweigt, nennt die
// Herzschlag-Zeile alle 60 s beim Namen (ein hängendes Glied hielt die serielle Kette ebenso — hier steht es mit Name da).
//
//   node scripts/glieder-lauf.cjs <npm-skript> [--faeden n] [--alle | --schub a,b]   (n: GLIEDER_FAEDEN, sonst die Hälfte der
//       logischen Kerne, ≥ 2). Ein REFLEX (package.json `reflexe`, s. u.) feuert nur, wenn der Schub ein Buch seines Felds bewegt.
//   node scripts/glieder-lauf.cjs --selbsttest                 (in check:statik: das Urteil der Ketten-Ordnung, die Auflösung)
//   node scripts/glieder-lauf.cjs <npm-skript> --nerv [a,b|ganz]  DER NERV (welt-nerv 1): ein Reflex feuert nur, wenn eine
//       geänderte Datei sein ERKLÄRTES Feld berührt, jedes andere Glied (es fragt git) bei jedem Impuls. Ohne Liste: die Dateien
//       des Kopfs gegen origin/main samt ungebuchter Arbeit, die sich seit dem letzten Impuls bewegt haben (.nerv-stand.json);
//       `ganz` feuert jedes Glied; `lande:a,b` (werkbank.cjs `lande`) feuert JEDES Glied, das die Bücher a,b berühren, ohne
//       Aufschub und ohne die alte Wunde des Baums, auf den Fäden des Geräts. Das Urteil steht in artifacts/glieder-lauf/nerv-letzt.json (Leser: werkbank.cjs nerv — der
//       Schmerz steht als Zeile im Bruch-Buch der offenen Welt und als Streifen über dem Spiel). Ein feuernder Reflex läuft am
//       Impuls wie in der Kette (`check:statik`, der Puls) unter dem Vorlader scripts/lib/nerv-feld.cjs, der sein Feld prüft.
"use strict";
require("./lib/kein-fenster.cjs"); // KEIN FENSTER: kein Kind dieses Werkzeugs öffnet eine Konsole (Schöpfer 4.12.: „du basht 100 fenster“)
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
// DER EINE SCHLAF und DER EINE ABSTURZ-FÄNGER der Boot-Lib (die Stall-Akte, voll 17/18 an 1063e686: „Träger glieder-lauf.cjs“)
const { sleep, hauptLauf } = require("./lib/welt-boot.cjs");

const ROOT = path.resolve(__dirname, "..");
const NPM_RUN = /^npm run (?:(?:-s|--silent) )?([\w:.@/-]+)$/;

// Die Glieder einer &&-Kette: geteilt nur an `&&` außerhalb von Anführungszeichen (`node -e "a && b"` bleibt EIN Glied).
// Andere Operatoren (`||`, `|`, `;`) trägt die Kette nicht — ein Glied mit ihnen bliebe ganz, die Linse nennt es.
function kette(text) {
    const out = [];
    let cur = "",
        q = null;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) {
            if (c === q) q = null;
            cur += c;
        } else if (c === '"' || c === "'") {
            q = c;
            cur += c;
        } else if (c === "&" && text[i + 1] === "&") {
            out.push(cur.trim());
            cur = "";
            i++;
        } else cur += c;
    }
    if (q) throw new Error(`glieder-lauf: offenes Anführungszeichen ${q} in „${text.slice(0, 80)}…"`);
    out.push(cur.trim());
    return out.filter(Boolean);
}
// Löst `npm run X` bis auf die Befehle auf (Ketten-Ordnung bleibt) — ein Skript, das keines ist, bricht laut.
function glieder(name, skripte, tiefe = 0) {
    if (typeof skripte[name] !== "string") throw new Error(`glieder-lauf: package.json kennt das Skript „${name}" nicht`);
    if (tiefe > 16) throw new Error(`glieder-lauf: „${name}" ruft sich zu tief (Kreis?)`);
    const out = [];
    for (const g of kette(skripte[name])) {
        const m = NPM_RUN.exec(g);
        if (m) out.push(...glieder(m[1], skripte, tiefe + 1));
        else out.push(g);
    }
    return out;
}
// npm legt node_modules/.bin vor den PATH und fährt das Skript in seiner Shell (Windows: cmd.exe) — dasselbe hier je Glied.
function umgebung() {
    const env = Object.assign({}, process.env);
    const k = Object.keys(env).find((x) => x.toUpperCase() === "PATH") || "PATH";
    env[k] = path.join(ROOT, "node_modules", ".bin") + path.delimiter + (env[k] || "");
    return env;
}
// `grenzeMs` (> 0): die Grenze gegen den Hänger JE GLIED — über ihr endet das Glied samt seinen Kindern und steht als `grenze`
// (nicht geurteilt, nie rot, nie im Urteil nach Inhalt)
// DER ABBRUCH IST KEIN URTEIL (fluss 31; relief 6, 6.12.: sein `lande` endete von außen an `timeout 900`, die getöteten Glieder lagen als
// ROTE Urteile (Ausgang 143, leere Ausgabe) im Speicher und sperrten zwei weitere Landungen über denselben Inhalt): endet der Läufer an
// einem Signal, nimmt er seine Kinder mit und legt nichts mehr ab; ein Glied, das an einem Signal endet (130 · 137 · 143) oder rot ohne
// ein Wort, bleibt ungeurteilt — nie im Speicher, nie im Raum
const LAEUFT = new Set();
const LAUF_ENDE = { ja: false };
const abgebrochen = (r) => LAUF_ENDE.ja || !!r.sig || [130, 137, 143].includes(r.code) || (r.code !== 0 && !String(r.aus || "").trim()); // prettier-ignore
function fahre(cmd, env, grenzeMs = 0) {
    return new Promise((res) => {
        const t0 = Date.now();
        const p = BAUM.stempel(spawn(cmd, { cwd: ROOT, env, shell: true, windowsHide: true }), t0);
        LAEUFT.add(p);
        const teile = [];
        let haengt = false;
        const uhr = grenzeMs > 0 ? setTimeout(() => ((haengt = true), baumEnde(p)), grenzeMs) : null;
        p.stdout.on("data", (d) => teile.push(d));
        p.stderr.on("data", (d) => teile.push(d));
        p.on("error", (e) => teile.push(Buffer.from(`\n[glieder-lauf] Start-Fehler: ${e.message}\n`)));
        p.on("close", (code, sig) => {
            LAEUFT.delete(p);
            if (uhr) clearTimeout(uhr);
            const aus = Buffer.concat(teile).toString("utf8") + (haengt ? `\n[glieder-lauf] endet an der Grenze je Glied ${grenzeMs / 1000} s\n` : "");
            res({ code: haengt ? 124 : code === null ? 1 : code, sig, ms: Date.now() - t0, aus, ...(haengt ? { grenze: true } : {}) });
        });
    });
}
// DIE VORFAHRT DES SCHLOSSES (Koordinator 2.12.: Versuch 1 der Probe heiss-tausch K6 riss am Deckel, 1 068 s statt 362–524 s,
// während dieser Läufer auf vier Kernen neben ihr fuhr): hält ein anderer das GPU-Schloss (eine Probe des Läufers, ein Zeit- oder
// Bild-Lauf), fahren höchstens LEISE Glieder zugleich — vor JEDEM Start gelesen, auch wenn die Probe mitten im Lauf kommt. Der Ort ist
// der der kanonischen Bibliothek (koordination meisterkarte-quelle/punkte/werkzeug/gpu-schloss.sh: GPU_SCHLOSS, sonst
// <tmp>/claude/gpu-schloss); wer selbst hält, nennt sich in GLIEDER_SCHLOSS_ICH (die Zeile 1 von besitzer.txt).
const LEISE = 2;
function schlossHalter() {
    const ort = process.env.GPU_SCHLOSS || path.join(os.tmpdir(), "claude", "gpu-schloss");
    if (!fs.existsSync(ort)) return null;
    let wer = "?";
    try {
        wer = fs.readFileSync(path.join(ort, "besitzer.txt"), "utf8").split(/\r?\n/)[0].trim() || "?";
    } catch (e) {}
    return wer === process.env.GLIEDER_SCHLOSS_ICH ? null : wer;
}
// Der Lauf: höchstens n Glieder zugleich, das längste zuerst. `still` unterdrückt die Ausgabe (Selbsttest).
// DAS FELD (rein): deckt ein Feld die Datei (oder die Liste eines Verzeichnisses, „dir/“)? Ein genanntes Verzeichnis („scripts/“)
// trägt seinen ganzen Baum — jede Datei und jede Liste darunter (Koordinator 4.12. 18:42: der neue Ordner scripts/hooks/ malte an
// allen drei Welten „REFLEX-FELD … las scripts/hooks/“, je Prüfer, der scripts/ durchläuft — diag-start-rezept,
// diag-pipeline-constitution, diag-apparat; ein Nachtrag je Feld heilte nur das Beispiel). „/“ trägt nur die Dateien der Wurzel
function deckt(feld, d) {
    if (feld.includes(d)) return true;
    if (!d.endsWith("/") && feld.includes(d.slice(0, d.lastIndexOf("/") + 1) || "/")) return true;
    return feld.some((e) => e !== "/" && (e.endsWith("/**") ? d.startsWith(e.slice(0, -2)) : e.endsWith("/") && d.startsWith(e)));
}
// feuert ein Glied auf diese Dateien? Ohne Feld ja (es lernt dabei). `*git` im ERKLÄRTEN Feld heißt „fragt git nach dem Stand
// (Zweig, Zählung, Liste der Bücher)“ — es feuert an den Büchern seines Felds, nie an jedem Kopf (fluss 27: die Regel „*git feuert
// immer“ fiel; sie trug kein erklärtes Feld, und die sechs Glieder, die git fragten, standen darum ohne Feld an JEDER Landung)
function feuert(feld, dateien) {
    if (!dateien || !Array.isArray(feld)) return true;
    return dateien.some((d) => d !== "*git" && deckt(feld, d));
}
// DER REFLEX (reflex 1, 3.12.; Wort des Schöpfers: „schmerz löst nur aus, wenn etwas den bereich ändert … eine selbsthaltung, die
// merkt, auch wenn nicht gerade aktiv“): ein Glied, das nur benannte Bücher liest, nennt sein Feld an EINER Stelle, im Register
// der Glieder — package.json `reflexe` { "<glied>": "liest: <buch> <dir/> <dir/**> …" }. Es feuert nur, wenn der Schub (der Kopf
// gegen die Merge-Basis mit origin/main samt ungebuchter Arbeit) oder der Impuls des Nervs ein Buch seines Felds bewegt, sein
// Feld neu steht oder das Instrument selbst (LAEUFER) sich bewegt; sonst schweigt es und kostet nichts. Ehrlich hält das Feld der
// Lauf selbst: ein feuernder Reflex läuft unter nerv-feld.cjs — liest er ein Buch außerhalb seines Felds oder fragt er git, ist er
// ROT beim Namen (ein neues Buch im Skript bewegt das Skript, also feuert er genau dann und nennt es).
// Band: Mokhov, Mitchell, Peyton Jones 2018 (Build Systems à la Carte, ICFP, Minimalität): eine Aufgabe läuft höchstens einmal je
// Bau und nur, wenn sie transitiv von einer geänderten Eingabe abhängt — mit erklärten, am Lauf geprüften Abhängigkeiten fängt die
// Wahl 100 % (die vorhersagende Wahl bei Machalica et al. 2019 fängt ≥ 99,9 % der Fehl-Änderungen mit einem Drittel der Tests).
const LAEUFER = ["scripts/glieder-lauf.cjs", "scripts/lib/nerv-feld.cjs"];
// DAS FELD FOLGT DEM GESETZ DER KERNE (koordinator 4.12.: „NERV ROT · diag-settlement --nur-golden: REFLEX-FELD … las foundry-core.js,
// phyto-core.js“ — seit 26701ec6 liest fachwerk den Phyto-Kern, das Feld stand von Hand nach): ein Kern im Feld trägt die Kerne, die
// er nach `cores.manifest.json` (`liest`) braucht, transitiv — die Lade-Ordnung des Manifests ist die EINE Quelle, nie ein Nachziehen
// des Felds von Hand. Ohne Manifest (ein fremder Baum, der Selbsttest) bleibt das Feld, wie es steht
function kernHuelle(manifest) {
    const je = new Map((Array.isArray(manifest) ? manifest : []).map((k) => [k.id, k]));
    const vonSkript = new Map();
    for (const k of je.values()) for (const s of k.scripts || []) vonSkript.set(s, k);
    // ein Kern in Familien trägt sie (gtx-phyto-familien: phyto-core.js schließt die Naht von phyto-*.js, seine Zeile des Manifests)
    const familie = (b) => {
        const k = vonSkript.get(b);
        const st = b.replace(/-core\.js$/, "-");
        return k && st !== b ? k.scripts.filter((s) => s !== b && s.startsWith(st)) : [];
    };
    // wer einen Kern lädt, liest seine Zeile im Manifest (welt-boot `kernFamilien` · `kernRequire` · `fadenQuellen`): das Feld trägt es
    return (feld) => {
        const aus = new Set(feld.flatMap((b) => [b, ...familie(b)]));
        const offen = feld.map((b) => vonSkript.get(b)).filter(Boolean);
        if (offen.length) aus.add("cores.manifest.json");
        for (const k of offen)
            for (const id of k.liest || []) {
                const n = je.get(id);
                if (!n) continue;
                for (const s of n.scripts || []) if (!aus.has(s)) (aus.add(s), offen.push(n));
            }
        return [...aus];
    };
}
// DAS FELD FOLGT DEN REQUIRES (fluss 28; Linie 400335bf 6.12.: dreizehn Glieder `werkbank.cjs … --selbsttest` standen ROT als
// „las scripts/lib/haushalt.cjs — sein Feld nennt es nicht“ — brief 2 setzte EIN require in werkbank.cjs, die Felder standen von Hand
// nach): ein Skript im Feld trägt jede Datei, die es mit einem RELATIVEN `require("./…")` lädt, transitiv — der Quelltext ist die EINE
// Quelle, wie das Manifest für die Kerne (`kernHuelle`). Auch ein require im Rumpf einer Funktion zählt (ein Feuern mehr ist billiger
// als ein stehendes Rot an jedem Kopf). Rein: `lesen(rel)` → Text oder null
const REQUIRE = /\brequire\(\s*["'](\.{1,2}\/[^"'\n]+)["']\s*\)/g;
function requireHuelle(lesen) {
    const je = new Map();
    const von = (b) => {
        if (je.has(b)) return je.get(b);
        const t = /\.(c?js|mjs)$/.test(b) ? lesen(b) : null;
        const aus = [];
        for (const m of t ? t.matchAll(REQUIRE) : []) {
            const ziel = path.posix.normalize(path.posix.join(path.posix.dirname(b), m[1]));
            const d = [ziel, ziel + ".cjs", ziel + ".js"].find((x) => /\.(c?js|mjs|json)$/.test(x) && lesen(x) != null);
            if (d && !d.startsWith("..")) aus.push(d);
        }
        je.set(b, aus);
        return aus;
    };
    return (feld) => {
        const aus = new Set(feld);
        const offen = [...feld];
        while (offen.length) for (const d of von(offen.pop())) if (!aus.has(d)) (aus.add(d), offen.push(d));
        return [...aus];
    };
}
function reflexFelder(reflexe) {
    let manifest = null;
    try {
        manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "cores.manifest.json"), "utf8"));
    } catch (e) {}
    const huelle = kernHuelle(manifest);
    const texte = new Map();
    const lesen = (rel) => {
        if (!texte.has(rel))
            try {
                texte.set(rel, fs.readFileSync(path.join(ROOT, rel), "utf8"));
            } catch (e) {
                texte.set(rel, null);
            }
        return texte.get(rel);
    };
    const reqs = requireHuelle(lesen);
    const m = new Map();
    for (const [cmd, s] of Object.entries(reflexe || {})) {
        const t = /^liest:\s*(\S.*)$/.exec(String(s));
        if (!t) throw new Error(`glieder-lauf: das Feld des Reflexes „${cmd}“ beginnt nicht mit „liest: <buch> …“`);
        m.set(cmd, reqs(huelle(t[1].trim().split(/\s+/))));
    }
    return m;
}
// DER AUSLÖSER EINES SELBSTTESTS IST SEIN PRÜFER (koordinator 4.12., Wort des Schöpfers 15:00: „was für ein selbsttest, bringt der
// was … statt das system das sich selbst passiv automatisch hält“): ein Selbsttest prüft den Prüfer, nie die Kerne, die er liest —
// er feuert nur, wenn sein Skript oder dessen lib (`scripts/…`) sich bewegt. Sein erklärtes Feld bleibt ganz (`ehrlich` prüft, was er
// liest); nur das Feuern schaut auf den Prüfer. EINE Stelle für Zug, Nerv und Reflex am Tausch (`feuertGlied`)
const SELBSTTEST = /\s--(selftest|selbsttest)\b/;
const ausloeser = (cmd, feld) => (Array.isArray(feld) && SELBSTTEST.test(cmd) ? feld.filter((b) => b === "*git" || b.startsWith("scripts/")) : feld);
const feuertGlied = (cmd, feld, dateien) => feuert(ausloeser(cmd, feld), dateien);
// was ein feuernder Reflex außerhalb seines Felds las (rein; der Vorlader selbst zählt nie). Die Frage nach dem DASEIN einer Datei
// („?pfad“, fs.existsSync · statSync · accessSync) und die Marke „*browser“ sind kein Lesen — sie stehen nur in der Spur (`urteilFinder`)
// — ebenso das Orakel („!git …“, fluss 30) und die Marke „*gitroh“: ob ein Reflex git fragen darf, sagt allein „*git“ im Feld
const fremdGelesen = (feld, gelesen) => gelesen.filter((r) => r !== LAEUFER[1] && r[0] !== "?" && r[0] !== "!" && (r[0] !== "*" || r === "*git") && (r === "*git" ? !feld.includes("*git") : !deckt(feld, r))); // prettier-ignore
// der Satz der Schranke (scripts/lib/welt-boot.cjs `zweiteWeltUrteil`) und das Gedächtnis der Glieder, die an ihr fielen
const SCHRANKE_SATZ = /startet keinen zweiten Browser/;
const SCHRANKE_DATEI = path.join(ROOT, "artifacts", "glieder-lauf", "schranke.json");
function schrankeGlieder() {
    try {
        return JSON.parse(fs.readFileSync(SCHRANKE_DATEI, "utf8"));
    } catch (e) {
        return [];
    }
}
function ehrlich(x, feld) {
    if (!feld) return;
    // ein Reflex ohne mitgeschriebenes Feld (kein node-Prozess, kein Vorlader) ist nicht prüfbar — also kein Reflex
    const f = x.feld ? fremdGelesen(feld, x.feld) : ["(kein Feld mitgeschrieben)"];
    if (!f.length) return;
    x.code = x.code || 1;
    x.fremd = f;
    x.aus += `\n❌ REFLEX-FELD ${x.cmd}: las ${f.slice(0, 5).join(", ")}${f.length > 5 ? ` (und ${f.length - 5} weitere)` : ""} — sein Feld (package.json reflexe) nennt es nicht\n`;
}
// DAS URTEIL NACH INHALT (fluss 27; GTX 6.12.: `lande` verlor das Rennen um welt dreimal in Folge, Takt 233 · 265 · 239 s, weil jeder
// neue Versuch jedes Glied neu urteilte, obwohl die fremde Landung keines seiner Bücher berührte; Radeon: 96 von 97 Gliedern
// 263–302 s plus Gegenlauf 78–97 s je Macher am selben fremden Rot). Ein Glied ist eine Funktion dessen, was es LIEST: das Urteil
// liegt einmal je Gerät (Temp, ohne Schloss) und gilt für jeden Baum, jede Basis und jeden Leser (Nerv, Kette, Gegenlauf der
// Landung); ein grünes Urteil läuft nie zweimal, ein rotes nur der Gegenlauf an der Linie liest aus dem Inhalt (am eigenen Kopf läuft
// es neu — ein wackelndes Rot klebt nie). Band: Bazel Remote Caching (bazel.build, „action key“ = Digest der Eingaben, Treffer
// liefert das Ergebnis ohne Lauf); Ananthanarayanan et al., EuroSys 2019 (Uber SubmitQueue): zwei Änderungen sind unabhängig, wenn
// sie kein gemeinsames Ziel berühren — die Linie war vorher 52 % grün, mit Urteil vor dem Schub immer.
// DIE SPUR DES LESENS (fluss 28; Koordinator 6.12.: ein Kopf, der werkbank.cjs trug, traf die breiten Felder `scripts/` von ≈ 22
// Gliedern — Neu-Urteil nach einem fremden Kopf 127 s, Landungen an der Radeon 223–546 s, an der GTX 697 s Glied-Zeit an einem
// Tier-Kopf): der Schlüssel hing am ERKLÄRTEN Feld, also an jeder Datei, die ein Glied lesen DÜRFTE. Jetzt hängt er an dem, was es
// GELESEN hat — der Vorlader (scripts/lib/nerv-feld.cjs) schreibt jede gelesene Datei, jedes gelistete Verzeichnis und jede Frage
// nach dem Dasein einer Datei („?pfad“) mit; das Urteil liegt unter (Fest, Glied) mit dieser Spur, und ein Leser prüft je Spur, ob
// jede ihrer Dateien heute denselben Blob trägt (Mokhov, Mitchell, Peyton Jones 2018, Build Systems à la Carte, ICFP: „verifying
// traces“ wie Shake — ein Wert gilt, wenn jede Abhängigkeit seiner letzten Ausführung unverändert ist; mit „constructive traces“
// wie Bazel reist er zu jedem Gerät). Das erklärte Feld bleibt die äußere Wand (`ehrlich` hält rot, wer außerhalb liest) und wählt,
// welches Glied feuert; die Spur entscheidet, ob es LAUFEN muss. Wer git fragt („*git“) oder kein node-Kind hat (keine Spur), behält
// den Schlüssel am Baum: das erklärte Feld samt Betreff, ohne Feld der ganze Baum samt Kopf. Ein Glied, das einen Browser lud
// („*browser“, puppeteer im Lauf), urteilt jedes Gerät selbst: seine Spur reist nicht (GPU und Treiber stehen in keinem Blob). Nicht
// in der Spur: was ein Glied unter artifacts/, node_modules/, .git/ liest — es ist Ablage, kein Gesetz
const URTEIL_ORT = path.join(os.tmpdir(), "anazh-glieder-urteil");
const URTEIL_FASSUNG = 2;
const URTEIL_ALTER_MS = 3 * 24 * 3600e3;
const URTEIL_JE_GLIED = 48; // die jüngsten Spuren je (Fest, Glied) — ein Glied liest in einem Tag selten mehr als eine Handvoll Stände
const URTEIL_STAMM = path.join(URTEIL_ORT, String(URTEIL_FASSUNG));
const sha1 = (s) => require("crypto").createHash("sha1").update(s).digest("hex");
// der Inhalt eines Stands (rein bis auf git): Pfad → Blob. `ref` ein Commit (die Linie, ohne Auschecken) oder null — der Arbeitsbaum
// (HEAD, darüber was git status bewegt nennt, gehasht wie git es täte)
function inhaltStand(ref = null, cwd = ROOT) {
    const g = (a, o = {}) => require("child_process").spawnSync("git", a, Object.assign({ cwd, encoding: "utf8", maxBuffer: 1 << 28, windowsHide: true }, o)); // prettier-ignore
    const t = g(["ls-tree", "-r", "-z", ref || "HEAD"]);
    if (t.status !== 0) return null;
    const m = new Map();
    for (const z of t.stdout.split("\0")) {
        const i = z.indexOf("\t");
        if (i > 0) m.set(z.slice(i + 1), z.slice(0, i).split(" ")[2]);
    }
    const kopf = g(["log", "-1", "--format=%H%x09%s", ref || "HEAD"]).stdout.trim().split("\t");
    let schmutz = "";
    if (!ref) {
        const neu = [];
        for (const z of g(["status", "--porcelain", "-z", "--untracked-files=all", "--no-renames"]).stdout.split("\0").filter(Boolean)) {
            const p = z.slice(3);
            if (fs.existsSync(path.join(cwd, p))) neu.push(p);
            else m.delete(p);
        }
        const h = neu.length ? g(["hash-object", "--stdin-paths"], { input: neu.join("\n") }).stdout.split(/\r?\n/) : [];
        neu.forEach((p, i) => m.set(p, h[i] || "?"));
        schmutz = neu.join("\0") + h.join("");
    }
    // DER AUSSCHNITT DES BAUMS (fluss 27, eigene Landung 6.12. 04:12: dieser Baum trägt spike/ nicht — sparse-checkout —, ein anderer
    // Baum des Geräts urteilte diag-betriebsgesetz an der Linie grün, hier stand es rot und hielt als „eigen“): ein Prüfer sieht nur
    // die ausgecheckten Dateien. Der Stand trägt darum nur, was auf der Platte steht (fluss 28: die Dateien außerhalb des Ausschnitts —
    // `ls-files -t` „S“ — fallen; an der Linie fällt eine neue Datei, deren Verzeichnis der Ausschnitt nicht trägt): die Spur eines
    // Glieds sieht den Ausschnitt in ihren Blobs, Bäume mit anderem Ausschnitt teilen jedes Urteil, das ihn nicht berührt. Der
    // Schlüssel am Baum (git sieht auch, was nicht auf der Platte steht) trägt das Muster weiter
    const sparse = g(["config", "--bool", "core.sparseCheckout"]).stdout.trim() === "true" ? g(["sparse-checkout", "list"]).stdout.trim() : "";
    if (sparse) {
        const weg = new Set();
        const idx = new Set();
        const da = new Set();
        for (const z of g(["ls-files", "-t", "-z"]).stdout.split("\0")) {
            if (z.length < 3) continue;
            const p = z.slice(2);
            idx.add(p);
            if (z[0] === "S") weg.add(p);
            else da.add(p.slice(0, p.lastIndexOf("/") + 1));
        }
        for (const p of [...m.keys()]) if (weg.has(p) || (ref && !idx.has(p) && !da.has(p.slice(0, p.lastIndexOf("/") + 1)))) m.delete(p);
    }
    return Object.assign(m, { kopf: kopf[0] + schmutz, betreff: kopf.slice(1).join("\t"), sparse, wurzel: ref ? null : cwd, ref: ref || null });
}
// was je Verzeichnis direkt darin steht (rein, je Stand einmal): "" ist die Wurzel, ein Unterverzeichnis trägt sein „/“
function standVerzeichnisse(stand) {
    if (stand._dirs) return stand._dirs;
    const d = new Map();
    for (const p of stand.keys())
        for (let i = -1; ; ) {
            const j = p.indexOf("/", i + 1);
            const dir = p.slice(0, i + 1);
            if (!d.has(dir)) d.set(dir, new Set());
            d.get(dir).add(j < 0 ? p.slice(i + 1) : p.slice(i + 1, j + 1));
            if (j < 0) break;
            i = j;
        }
    Object.defineProperty(stand, "_dirs", { value: d });
    return d;
}
// der Wert eines Eintrags der Spur am Stand (rein): eine Datei → ihr Blob („-“: fehlt), „dir/“ → was direkt darin steht, „?pfad“ →
// steht er (Datei oder Verzeichnis)
// „!git <ort> <arg>“ → die Antwort von git am Stand (Ausgang und Ausgabe gehasht, je Stand einmal je Frage): nur ein Arbeitsbaum
// (`wurzel`) antwortet — an einem Commit (`ref`: der Gegenlauf aus dem Inhalt, der Gang zum Täter) steht die Frage ungefragt, das
// Urteil trifft dort nie
function spurWert(stand, e) {
    if (e.startsWith("!git ")) {
        if (!stand.wurzel) return `(am Stand ${stand.ref || "?"} ungefragt)`;
        if (!stand._orakel) Object.defineProperty(stand, "_orakel", { value: new Map() });
        if (!stand._orakel.has(e)) {
            let w = "(unlesbar)";
            try {
                const [ort, args] = JSON.parse(e.slice(5));
                const r = require("child_process").spawnSync("git", args, { cwd: path.join(stand.wurzel, ort), maxBuffer: 1 << 28, windowsHide: true }); // prettier-ignore
                w = sha1(`${r.status}\0${r.stdout ? r.stdout.toString("latin1") : ""}`);
            } catch (x) {}
            stand._orakel.set(e, w);
        }
        return stand._orakel.get(e);
    }
    if (e[0] === "?") {
        const p = e.slice(1).replace(/\/$/, "");
        return stand.has(p) || standVerzeichnisse(stand).has(p + "/") ? "1" : "0";
    }
    if (e.endsWith("/")) return [...(standVerzeichnisse(stand).get(e === "/" ? "" : e) || [])].sort().join("|");
    return stand.get(e) || "-";
}
// das Feste jedes Schlüssels (rein): die Fassung, die Umgebung des Prozesses (Node, Plattform), der Läufer, das Lockfile
// DIE UMGEBUNG, DIE EIN URTEIL KIPPEN KANN (fluss 29; GTX 6.12. 05:49: „Urteile von MiguellD gelten hier nicht: Node v24.15.0 …,
// dieses Gerät Node v24.22.2“ — die Reise griff zu 0 %): ein Glied ist JavaScript auf V8 mit ICU; Node hält die V8-Fassung über eine
// ganze Major-Linie (Node 24.0.0: V8 13.6, nodejs.org/blog/release/v24.0.0), ICU wechselt in Patch-Fassungen (24.13.1: ICU 78.2).
// Der Schlüssel trägt darum Node-Major · V8 major.minor · ICU-Major statt der ganzen Fassung — ein Minor-Unterschied reist
const urteilUmgebung = () => [process.versions.node.split(".")[0], process.versions.v8.split(".").slice(0, 2).join("."), String(process.versions.icu || "-").split(".")[0]].join("/"); // prettier-ignore
// DER LÄUFER IST KEIN TEIL DES SCHLÜSSELS (fluss 30; 6.12.: jeder Kopf an glieder-lauf.cjs oder nerv-feld.cjs leerte das Gedächtnis
// aller Geräte — Landung 0c7471a9 617 s mit 96 von 96 Gliedern neu, an der GTX ein Neu-Urteil „0 aus dem Inhalt“ in 473,6 s, und jedes
// Rot der Linie fand seinen Täter nicht, weil kein Urteil vor dem Wechsel blieb): ein Urteil ist eine Funktion dessen, was das Glied
// las (Mokhov et al. 2018), nie der Bytes des Instruments, das es mitschrieb. Was die BEDEUTUNG eines Urteils ändert (der Vorlader
// schreibt anders mit, der Schlüssel rechnet anders), hebt URTEIL_FASSUNG — ein Satz im Code, nie ein Nebeneffekt jedes Kopfs.
// LAEUFER_FEST hält die Bytes des letzten Läufers, der sich selbst in den Schlüssel schrieb (welt 8650bda1): das Gedächtnis überlebt
// auch diesen Wechsel (das Orakel „!git“ kommt nur in neue Spuren, ein altes Urteil bleibt, was es war)
const LAEUFER_FEST = "7b53a567d3b6f1eec6987045b66a3489023111be|14c964eb114d3b50a9c6cdb1af26aaa7c9b27116";
const urteilFest = (stand) => sha1([URTEIL_FASSUNG, urteilUmgebung(), process.platform, process.arch, LAEUFER_FEST, stand.get("package-lock.json") || "-"].join("|")); // prettier-ignore
// die Spur eines Laufs (rein): die gelesenen Einträge ohne Marken; ein Selbsttest trägt nur seinen Prüfer (`ausloeser`: scripts/…)
// → null, wenn das Glied git fragte (es kann den ganzen Baum lesen — sein Schlüssel bleibt am Baum)
// (fluss 30) eine lesende Frage an git ist ein Orakel der Spur („!git …“) — nur eine, die keines ist („*gitroh“), hält am Baum
const INSTRUMENT_LESER = /scripts\/(glieder-lauf|werkbank)\.cjs/;
function spurVon(cmd, gelesen) {
    if (!Array.isArray(gelesen) || gelesen.includes("*gitroh")) return null;
    const pfad = (e) => e.replace(/^\?/, "");
    // (fluss 31) der Vorlader selbst ist Instrument, nie Eingabe: er stand in JEDER Spur (koerper-kern --selftest, wasser-leben
    // --selftest …), jeder Kopf an nerv-feld.cjs ließ alle 97 Glieder neu laufen — was seine Bedeutung ändert, hebt URTEIL_FASSUNG.
    // Nur wer ihn selbst fährt (der Läufer, die Werkbank, deren Selbsttest Glieder unter ihm startet), liest ihn als Eingabe
    const vorlader = INSTRUMENT_LESER.test(cmd);
    return [...new Set(gelesen.filter((e) => e[0] !== "*" && (vorlader || e !== LAEUFER[1]) && (!SELBSTTEST.test(cmd) || e[0] === "!" || pfad(e).startsWith("scripts/"))))].sort(); // prettier-ignore
}
// DER FINDER (rein bis auf das Ablage-Verzeichnis): `urteilFinder(stand, felder)` → { lesen(cmd) → Urteil | null, ablegen(cmd, x) }.
// Je (Fest, Glied) ein Fach mit den Spuren; der Name einer Spur ist der Hash ihrer Einträge mit ihren Werten — ein Leser rechnet ihn
// am eigenen Stand nach, eine gleiche Zeichenkette heißt: jede gelesene Datei trägt denselben Blob. `ort` (Selbsttest) ein anderes
// Ablage-Verzeichnis
function urteilFinder(stand, felder, ort = URTEIL_STAMM) {
    if (!stand) return null;
    const fest = urteilFest(stand);
    const fach = (cmd) => {
        const b = sha1(`${fest}\0${cmd}`);
        return path.join(ort, b.slice(0, 2), b);
    };
    // DAS FELD IST EINGABE (fluss 31, eigene Landung 6.12. 10:40: das Feld von hooks/pre-push --selbsttest nahm scripts/lib/baum-ende.cjs auf,
    // das Urteil „REFLEX-FELD … las baum-ende.cjs“ blieb aus dem Inhalt rot, die Spur des Selbsttests trägt package.json nie): ein Glied
    // mit erklärtem Feld trägt es im Namen seiner Spur — ein neues Feld urteilt neu, ein Glied ohne Feld behält seinen Namen
    const spurName = (cmd, spur) => {
        const feld = felder && felder.get(cmd);
        return sha1(`${fest}\0${cmd}\0${spur.map((e) => `${e}\0${spurWert(stand, e)}`).join("\0")}${feld ? `\0feld\0${feld.join(" ")}` : ""}`);
    };
    // der Schlüssel am Baum: ohne Feld kann das Glied alles lesen und git nach allem fragen — der ganze Baum und der Kopf; wer git
    // fragt, trägt den Betreff; git sieht auch die Dateien außerhalb des Ausschnitts — das Muster gehört dazu
    const alle = [...stand.keys()].sort();
    const baumName = (cmd) => {
        const feld = felder && felder.get(cmd);
        const h = require("crypto").createHash("sha1").update(`${fest}\0baum\0${stand.sparse || ""}\0${cmd}\0${feld ? feld.join(" ") : "*"}\0`); // prettier-ignore
        if (!feld) h.update(stand.kopf + "\0");
        else if (feld.includes("*git")) h.update(stand.betreff + "\0");
        const aus = feld ? ausloeser(cmd, feld).filter((e) => e !== "*git") : null;
        for (const p of alle) if (!aus || deckt(aus, p)) h.update(`${p}\0${stand.get(p)}\0`);
        return h.digest("hex");
    };
    return {
        fest,
        fach,
        // DAS GLIED LÄUFT JE GERÄT EINMAL ZUGLEICH (fluss 31; Koordinator 6.12. 08:33: fünf Landungen standen zugleich an der Radeon, jede
        // fuhr dieselbe Batterie — die Reihe ordnete den Schub, das Urteil lief fünffach): vor dem Lauf nimmt der Läufer das Schloss des
        // Fachs (Fest + Glied, eine Datei mit seiner PID, angelegt mit „wx“); hält es ein lebender anderer, wartet er auf dessen Urteil
        // und liest danach erst — trägt das neue Urteil seine Spur, läuft nichts. Ein toter Halter (PID weg) fällt. Band: Bazel
        // („action deduplication“: dieselbe Aktion läuft je Bau einmal, wartende Konsumenten teilen ihr Ergebnis), Mokhov et al. 2018
        // (Minimalität). `halte(cmd, warten)` → { frei() , wartetMs }
        async halte(cmd, warten = true) {
            const d = fach(cmd);
            const s = path.join(d, ".laeuft");
            const t0 = Date.now();
            fs.mkdirSync(d, { recursive: true });
            for (;;) {
                try {
                    fs.writeFileSync(s, String(process.pid), { flag: "wx" });
                    return { frei: () => fs.rmSync(s, { force: true }), wartetMs: Date.now() - t0 };
                } catch (e) {
                    if (e.code !== "EEXIST") return { frei() {}, wartetMs: Date.now() - t0 };
                }
                let pid = 0;
                try {
                    pid = Number(fs.readFileSync(s, "utf8")) || 0;
                } catch (e) {}
                let lebt = pid > 0;
                if (lebt && pid !== process.pid)
                    try {
                        process.kill(pid, 0);
                    } catch (e) {
                        lebt = e.code === "EPERM";
                    }
                if (lebt && !warten) return { frei() {}, wartetMs: 0 }; // der Vordere der Reihe läuft neben dem Halter, nie hinter ihm
                // gewartet wird, solange der Halter lebt — seine eigene Grenze je Glied endet ihn, nie eine Wanduhr hier
                if (!lebt) fs.rmSync(s, { force: true });
                else await sleep(500);
            }
        },
        // trägt der Stand `basis` (die Linie) jede Datei der Spur des Urteils `u` mit demselben Wert? Dann urteilte das Glied dort gleich
        // (fluss 31: das Rot am Kopf, das der Kopf nicht berührt, ist bewiesen fremd — kein Lauf am Kopf, kein Gegenlauf an der Linie).
        // Ein Orakel („!git“) antwortet an einem Commit nie: dann nicht
        gleichAn(u, basis) {
            if (!u || !basis || u.art !== "spur" || !Array.isArray(u.gelesen) || u.gelesen.some((e) => e[0] === "!")) return false;
            return u.gelesen.every((e) => spurWert(stand, e) === spurWert(basis, e));
        },
        lesen(cmd) {
            const d = fach(cmd);
            let namen;
            try {
                namen = fs.readdirSync(d).filter((n) => /^[0-9a-f]{40}\.json$/.test(n));
            } catch (e) {
                return null;
            }
            const je = [];
            for (const n of namen)
                try {
                    const u = JSON.parse(fs.readFileSync(path.join(d, n), "utf8"));
                    if (u && u.cmd === cmd && Date.now() - u.um < URTEIL_ALTER_MS) je.push([n.slice(0, 40), u]);
                } catch (e) {}
            je.sort((a, b) => b[1].um - a[1].um);
            const gerechnet = new Map();
            let baum = null;
            for (const [n, u] of je) {
                if (u.art === "baum") {
                    if (n === (baum = baum || baumName(cmd))) return u;
                    continue;
                }
                if (!Array.isArray(u.gelesen)) continue;
                const k = u.gelesen.join("\n");
                if (!gerechnet.has(k)) gerechnet.set(k, spurName(cmd, u.gelesen));
                if (gerechnet.get(k) === n) return u;
            }
            return null;
        },
        ablegen(cmd, x) {
            try {
                const spur = spurVon(cmd, x.feld);
                const n = spur ? spurName(cmd, spur) : baumName(cmd);
                const d = fach(cmd);
                fs.mkdirSync(d, { recursive: true });
                const u = { cmd, code: x.code, ms: x.ms, aus: String(x.aus || "").slice(-20000), um: Date.now(), art: spur ? "spur" : "baum", ...(spur ? { gelesen: spur } : {}), ...(Array.isArray(x.feld) && x.feld.includes("*browser") ? { browser: true } : {}) }; // prettier-ignore
                fs.writeFileSync(path.join(d, `${n}.${process.pid}`), JSON.stringify(u));
                fs.renameSync(path.join(d, `${n}.${process.pid}`), path.join(d, `${n}.json`));
                const alt = fs.readdirSync(d).filter((f) => f.endsWith(".json"));
                if (alt.length > URTEIL_JE_GLIED)
                    for (const f of alt.map((f) => [f, fs.statSync(path.join(d, f)).mtimeMs]).sort((a, b) => a[1] - b[1]).slice(0, alt.length - URTEIL_JE_GLIED)) fs.rmSync(path.join(d, f[0]), { force: true }); // prettier-ignore
            } catch (e) {}
        },
    };
}
// DAS URTEIL REIST DURCH DEN RAUM (fluss 28; der Leser: der Wächter des Geräts, werkbank.cjs `buch --wache`): ein Eintrag als
// { b: Fach, n: Spur, u: Urteil } — `urteilEintrag(rel)` liest einen abgelegten (rel: „ab/<fach>/<spur>.json“ unter URTEIL_STAMM),
// `urteilJuengste(ms)` die eigenen jünger als ms, `urteilEinlegen(e, geraet)` legt einen fremden ab (nie über einen eigenen; die
// Felder geprüft — der Raum trägt fremde Bytes). Reisen darf nur ein eigenes Urteil ohne Browser: das eines Geräts mit anderer GPU
// stünde sonst als Urteil hier
const HEX40 = /^[0-9a-f]{40}$/;
function urteilEintrag(rel, ort = URTEIL_STAMM) {
    const m = /^([0-9a-f]{2})[\\/]([0-9a-f]{40})[\\/]([0-9a-f]{40})\.json$/.exec(String(rel || ""));
    if (!m || m[2].slice(0, 2) !== m[1]) return null;
    try {
        const u = JSON.parse(fs.readFileSync(path.join(ort, m[1], m[2], m[3] + ".json"), "utf8"));
        return u && !u.geraet && !u.browser && Date.now() - u.um < URTEIL_ALTER_MS ? { b: m[2], n: m[3], u } : null;
    } catch (e) {
        return null;
    }
}
function urteilJuengste(ms, ort = URTEIL_STAMM, max = 600) {
    const aus = [];
    try {
        for (const a of fs.readdirSync(ort))
            for (const b of fs.readdirSync(path.join(ort, a)))
                for (const n of fs.readdirSync(path.join(ort, a, b))) {
                    if (!n.endsWith(".json") || Date.now() - fs.statSync(path.join(ort, a, b, n)).mtimeMs > ms) continue;
                    const e = urteilEintrag(`${a}/${b}/${n}`, ort);
                    if (e) aus.push(e);
                }
    } catch (e) {}
    return aus.sort((x, y) => y.u.um - x.u.um).slice(0, max);
}
function urteilEinlegen(e, geraet, ort = URTEIL_STAMM) {
    const u = e && e.u;
    if (!u || !HEX40.test(e.b) || !HEX40.test(e.n) || typeof u.cmd !== "string" || u.cmd.length > 2000 || !Number.isInteger(u.code) || !Number.isFinite(u.um)) return "unlesbar"; // prettier-ignore
    if (u.browser || !["spur", "baum"].includes(u.art) || (u.art === "spur" && !(Array.isArray(u.gelesen) && u.gelesen.length <= 20000 && u.gelesen.every((g) => typeof g === "string")))) return "unlesbar"; // prettier-ignore
    if (Date.now() - u.um > URTEIL_ALTER_MS || u.um > Date.now() + 600e3) return "alt";
    const d = path.join(ort, e.b.slice(0, 2), e.b);
    const datei = path.join(d, e.n + ".json");
    if (fs.existsSync(datei)) return "da";
    try {
        fs.mkdirSync(d, { recursive: true });
        const x = { cmd: u.cmd, code: u.code, ms: Number(u.ms) || 0, aus: String(u.aus || "").slice(-20000), um: u.um, art: u.art, ...(u.art === "spur" ? { gelesen: u.gelesen } : {}), geraet: String(geraet || "?").slice(0, 40) }; // prettier-ignore
        fs.writeFileSync(datei + "." + process.pid, JSON.stringify(x));
        fs.renameSync(datei + "." + process.pid, datei);
        return "neu";
    } catch (err) {
        return "unlesbar";
    }
}
// was älter als URTEIL_ALTER_MS liegt, fällt — höchstens einmal je Stunde und Gerät gelesen; die Ablage der Fassung 1 (je Schlüssel
// eine Datei direkt unter URTEIL_ORT/xx/) fällt ganz
function urteilAufraeumen() {
    const marke = path.join(URTEIL_ORT, ".geraeumt");
    try {
        if (Date.now() - fs.statSync(marke).mtimeMs < 3600e3) return;
    } catch (e) {}
    try {
        fs.mkdirSync(URTEIL_ORT, { recursive: true });
        fs.writeFileSync(marke, "");
        for (const d of fs.readdirSync(URTEIL_ORT)) if (/^[0-9a-f]{2}$/.test(d)) fs.rmSync(path.join(URTEIL_ORT, d), { recursive: true, force: true }); // prettier-ignore
        for (const a of fs.readdirSync(URTEIL_STAMM))
            for (const b of fs.readdirSync(path.join(URTEIL_STAMM, a)))
                for (const n of fs.readdirSync(path.join(URTEIL_STAMM, a, b))) {
                    const p = path.join(URTEIL_STAMM, a, b, n);
                    if (Date.now() - fs.statSync(p).mtimeMs > URTEIL_ALTER_MS) fs.rmSync(p, { force: true });
                }
    } catch (e) {}
}
// DER SCHUB (rein bis auf git): die Bücher des Kopfs gegen die Merge-Basis mit origin/main samt ungebuchter Arbeit; ohne Basis null
// (dann feuert jeder Reflex, laut). Dazu die Reflexe, deren erklärtes Feld an der Basis anders stand (ein neues Feld feuert einmal)
function schub() {
    const basis = git("merge-base", "HEAD", "origin/main");
    if (basis.status !== 0) return null;
    const von = basis.stdout.trim();
    const dateien = [...git("diff", "--name-only", von).stdout.split("\n"), ...git("ls-files", "-o", "--exclude-standard").stdout.split("\n")].filter(Boolean);
    let alt = {};
    try {
        alt = JSON.parse(git("show", `${von}:package.json`).stdout).reflexe || {};
    } catch (e) {}
    return { von, dateien: [...new Set(dateien)], alt };
}
// die Wahl am Schub (rein): je Reflex feuern oder schweigen; die Glieder ohne Feld feuern immer
function reflexWahl(liste, reflexe, s) {
    const felder = reflexFelder(reflexe);
    const instrument = !s || s.dateien.some((d) => LAEUFER.includes(d));
    const feuernd = (cmd) => !felder.has(cmd) || instrument || s.alt[cmd] !== reflexe[cmd] || feuertGlied(cmd, felder.get(cmd), s.dateien);
    return { felder, feuern: liste.filter(feuernd), schweigen: liste.filter((c) => !feuernd(c)) };
}
// DIE WORTE EINES ROTEN GLIEDS (rein): seine eigenen roten Zeilen (❌ oder ROT), sonst seine letzten zwei. Ein Lint-Fehler steht
// bei eslint als `  Zeile:Spalte  error  Text  Regel` unter der Zeile seiner Datei — der Nerv fügt beides zu `datei:zeile Text`
function nervWorte(aus) {
    const roh = aus.split(/\r?\n/).filter((s) => s.trim());
    const lint = [];
    let datei = "";
    for (const s of roh) {
        if (/^\S.*\.(js|cjs|mjs|html)$/.test(s)) datei = path.relative(ROOT, s.trim()).split(path.sep).join("/");
        const m = /^\s+(\d+):\d+\s+error\s+(.*)$/.exec(s);
        if (m) lint.push(`${datei}:${m[1]} ${m[2].trim().replace(/\s{2,}/g, " · ")}`);
    }
    const z = roh.map((s) => s.trim());
    const rot = lint.length ? lint : z.filter((s) => /❌|\bROT\b/.test(s) && !/^✅/.test(s));
    return (rot.length ? rot : z).slice(-2).map((s) => s.slice(0, 400));
}
// DIE LEBENSGRENZE DES NERVS (Koordinator 4.12. 20:33: ein Nerv lief 30 min und trug den Code von vor dem Fenster-Schnitt im
// Speicher; gelesen an sieben Bäumen: Läufe von 96–252 s, 66–86 von 95 Gliedern): ein Reflex lebt höchstens eine Minute. Am Impuls
// feuert, was mit der bekannten Zeit auf NERV_FAEDEN Fäden in NERV_LEBEN_MS passt — zuerst die offene Wunde und was der vorige
// Impuls nicht mehr las (`offen`), dann die kürzesten; der Rest steht im Urteil als `offen` und feuert beim nächsten Impuls zuerst.
// Ein Glied, das allein länger braucht, nennt das Urteil beim Namen (`lang`) — es feuert mit `--nerv ganz` und im Puls der Landung.
// Hält der Lauf über NERV_GRENZE_MS, endet der Läufer selbst samt seinen Kindern und nennt, was er nicht mehr las
const NERV_LEBEN_MS = 40000;
const NERV_GRENZE_MS = 50000;
// DAS URTEIL DER LANDUNG (fluss 26; Kopf 85f244f2 6.12. 01:39 kam durch `lande` mit 24 von 97 Gliedern gefeuert, 68 aufgeschoben —
// darunter diag-wetter-wache --quelle, das die Folge danach rot nannte, WANDUHR werkstatt-hud:2319): `lande:<bücher>` feuert jedes
// berührte Glied, kein Aufschub, keine Lebensfrist des Reflexes — nur die harte Grenze gegen einen Hänger; was sie nicht urteilt, ist
// für `lande` rot. Band: Uber SubmitQueue (Ananthanarayanan et al., EuroSys 2019) — ohne Urteil VOR der Linie war die iOS-Linie
// 52 % der Zeit grün, mit ihm an jedem Kopf. DIE GRENZE GILT JE GLIED, NIE ALS SUMME (fluss 27; Koordinator 6.12.: seit f4327ff8
// landete an der GTX 1050 kein Tier-Kopf — 22 Glieder in 645 s, 16 „nicht geurteilt an der Grenze 600 s“, die Wanduhr des Geräts
// hielt jeden Kopf; die Kosten hingen am Gerät statt an der Änderung). Das langsamste Glied der Radeon: diag-phyto-tree 156 s
const NERV_LANDE_GRENZE_MS = 600000; // je Glied, nur gegen den Hänger
const NERV_LANDE_FAEDEN = 8;
const NERV_LANDE_ROT_MS = 20 * 60e3; // ein Rot am selben Inhalt gilt der Landung so lange (die Runden nach verlorenen Rennen)
// (fluss 30) ein eigenes Rot, das in DIESER Landung schon lief (`LANDE_SEIT`, werkbank.cjs `landeGlieder`), gilt jeder weiteren Runde —
// nie kürzer als NERV_LANDE_ROT_MS (die fünf Runden der GTX 6.12. liefen ihre 8 fremden Rote nach je 20 min noch einmal)
const landeRotMs = (seit, jetzt) => Math.max(NERV_LANDE_ROT_MS, Number(seit) > 0 ? jetzt - Number(seit) + 60e3 : 0);
const NERV_UNBEKANNT_MS = 5000;
const NERV_FAEDEN = 3;
// DIE WAHL DES NERVS (rein): `vorn` zuerst, dann die kürzesten; ein Glied feuert, solange seine Zeit und die Summe auf `faeden`
// Fäden in `leben` bleiben. `lang` = allein zu lang und nicht vorn (fällt aus dem Reflex), `offen` = aufgeschoben (reist weiter)
function nervWahl(beruehrt, vorn, zeiten, faeden, leben) {
    const t = (c) => (typeof zeiten[c] === "number" ? zeiten[c] : NERV_UNBEKANNT_MS);
    const reihe = beruehrt.slice().sort((a, b) => vorn.includes(b) - vorn.includes(a) || t(a) - t(b));
    const o = { wahl: [], offen: [], lang: [] };
    let summe = 0;
    for (const c of reihe)
        if (t(c) > leben && !vorn.includes(c)) o.lang.push(c);
        else if (t(c) <= leben && (summe + t(c)) / faeden <= leben) (summe += t(c)), o.wahl.push(c);
        else o.offen.push(c);
    return o;
}
// ein eigenes Kind und seine Nachfahren enden — mit Startzeit an jeder PID, nie /T (scripts/lib/baum-ende.cjs: OMEN 6.12. 03:18)
const BAUM = require("./lib/baum-ende.cjs");
const baumEnde = (kind, o) => BAUM.baumEnde(kind, o);
const VORLADER = path.join(__dirname, "lib", "nerv-feld.cjs").split(path.sep).join("/");
// `inhalt` (urteilFinder): ein Glied, dessen Spur am Stand schon geurteilt ist, läuft nicht — grün immer aus dem Inhalt, rot nur mit
// `rotAusInhalt` (true: der Gegenlauf an der Linie; ms: die Landung, ein EIGENES Rot jünger als diese Frist — die nächste Runde nach
// einem verlorenen Rennen läuft ihre stehenden Rote nicht noch einmal, ein wackelndes klebt höchstens so lange; ein Rot aus dem Raum
// zählt am eigenen Kopf nie); jedes gelaufene Urteil (nicht an der Schranke, nicht an der Grenze) wird abgelegt. Mit `inhalt`
// schreibt JEDES Glied seine Spur mit (der Vorlader unter `feld`), nicht nur ein erklärter Reflex
async function lauf(liste, { faeden, zeiten = {}, still = false, env = umgebung(), schloss = schlossHalter, feld = null, feldNur = null, felder = null, kurzZuerst = false, fertig = null, inhalt = null, rotAusInhalt = false, grenzeJe = 0, basis = null, warten = true }) {
    const ord = liste.map((cmd, i) => ({ i, cmd }));
    // die Kette packt die langen Glieder zuerst (kürzeste Wand); der Nerv feuert die kurzen zuerst (der früheste Schmerz)
    const reihe = ord.slice().sort((a, b) => ((zeiten[b.cmd] || 0) - (zeiten[a.cmd] || 0)) * (kurzZuerst ? -1 : 1) || a.i - b.i);
    const erg = new Array(liste.length);
    const laeuft = new Map();
    const t0 = Date.now();
    const herz = still
        ? null
        : setInterval(() => {
              const s = [...laeuft].map(([i, t]) => `#${i + 1} ${Math.round((Date.now() - t) / 1000)} s ${liste[i].slice(0, 70)}`);
              console.log(`[glieder-lauf] ${Math.round((Date.now() - t0) / 1000)} s · ${erg.filter(Boolean).length} von ${liste.length} fertig · läuft: ${s.join(" | ")}`);
          }, 60000);
    let k = 0,
        maxZugleich = 0,
        gedrosselt = null;
    // (fluss 31) die Regel, ob ein abgelegtes Urteil gilt — außerhalb der Schleife der Arbeiter (eine Frist im Rumpf hieße Warte-Wand)
    const nimm = (alt) => {
        if (!alt) return null;
        const jungRot = rotAusInhalt > 0 && !alt.geraet && Date.now() - alt.um < rotAusInhalt;
        if (alt.code === 0 || rotAusInhalt === true || jungRot) return {};
        return basis && inhalt.gleichAn(alt, basis) ? { fremd: true } : null;
    };
    const arbeiter = async (_, w) => {
        while (k < reihe.length) {
            // Arbeiter ab LEISE wartet, solange ein anderer das Schloss hält (je 5 s gelesen)
            for (let wer; w >= LEISE && k < reihe.length && (wer = schloss()); ) {
                if (!still && gedrosselt !== wer) console.log(`[glieder-lauf] das GPU-Schloss hält „${wer}“ → höchstens ${LEISE} Glieder zugleich`);
                gedrosselt = wer;
                await sleep(still ? 50 : 5000);
            }
            if (w >= LEISE && gedrosselt) {
                if (!still) console.log(`[glieder-lauf] das GPU-Schloss ist frei → ${faeden} Fäden`);
                gedrosselt = null;
            }
            if (k >= reihe.length) return;
            const g = reihe[k++];
            // ein Urteil gilt: grün immer; rot im Gegenlauf, als eigenes Rot dieser Landung, oder wenn die Linie (`basis`) jede Datei
            // seiner Spur gleich trägt — dann ist es bewiesen fremd (`fremd`), der Kopf berührt nichts, was das Glied liest
            const ausInhalt = (alt, wie, wartetMs = 0) => {
                erg[g.i] = { cmd: g.cmd, i: g.i, code: alt.code, ms: 0, aus: alt.aus, feld: alt.gelesen || null, inhalt: alt.um, ...(alt.geraet ? { geraet: alt.geraet } : {}), ...wie, ...(wartetMs ? { wartetMs } : {}) }; // prettier-ignore
                if (fertig) fertig(erg[g.i]);
                if (!still) process.stdout.write(`\n── [#${g.i + 1}/${liste.length}] ${alt.code === 0 ? "GRÜN" : "ROT " + alt.code} aus dem Inhalt (geurteilt vor ${Math.round((Date.now() - alt.um) / 60000)} min${alt.geraet ? " an " + alt.geraet : ""}${wie.fremd ? ", die Linie trägt seine Spur gleich: fremd" : ""}${wartetMs ? `, gewartet ${(wartetMs / 1000).toFixed(0)} s auf den Lauf daneben` : ""}) · ${g.cmd}\n`); // prettier-ignore
            };
            let alt = inhalt && inhalt.lesen(g.cmd);
            let wie = nimm(alt);
            if (wie) {
                ausInhalt(alt, wie);
                continue;
            }
            // das Schloss des Fachs: läuft dasselbe Glied an diesem Gerät gerade (eine andere Landung, die Folge), wartet dieser Lauf auf
            // sein Urteil statt es ein zweites Mal zu fahren
            const schl = inhalt && inhalt.halte ? await inhalt.halte(g.cmd, warten) : null;
            if (schl && schl.wartetMs > 100 && (wie = nimm((alt = inhalt.lesen(g.cmd))))) {
                schl.frei();
                ausInhalt(alt, wie, schl.wartetMs);
                continue;
            }
            laeuft.set(g.i, Date.now());
            maxZugleich = Math.max(maxZugleich, laeuft.size);
            // unter dem Nerv schreibt jedes Glied (und jedes node-Kind) sein Feld in seine eigene Datei
            const fd = feld && (inhalt || !feldNur || feldNur.has(g.cmd)) && path.join(feld, g.i + ".jsonl");
            const r = await fahre(g.cmd, fd ? Object.assign({}, env, { NERV_FELD_DATEI: fd, NODE_OPTIONS: `${env.NODE_OPTIONS || ""} --require "${VORLADER}"`.trim() }) : env, grenzeJe); // prettier-ignore
            laeuft.delete(g.i);
            erg[g.i] = Object.assign({ cmd: g.cmd, i: g.i }, r);
            if (fd)
                try {
                    erg[g.i].feld = [...new Set(fs.readFileSync(fd, "utf8").split("\n").filter(Boolean).flatMap((z) => JSON.parse(z)))].sort();
                } catch (e) {
                    erg[g.i].feld = null; // kein node-Prozess schrieb (ein Glied ohne node): es bleibt ohne Feld und feuert immer
                }
            // DIE SCHRANKE DER ZWEITEN WELT (fluss 25): ein Glied, das einen Browser braucht, fällt an einem Gerät mit offener Welt an
            // welt-boot `zweiteWeltSchranke` — das ist kein Urteil über einen Kopf, sondern „nicht geurteilt: braucht die stehende Welt“
            // (`schranke`); es wird weder rot noch Reflex-Feld (bis hier buchte die Folge diag-taille als „REFLEX-FELD … las *git“ beim
            // OMEN, der es nicht verursacht hatte)
            if (!erg[g.i].grenze && abgebrochen(erg[g.i])) Object.assign(erg[g.i], { grenze: true, abbruch: true, aus: erg[g.i].aus + "\n[glieder-lauf] abgebrochen (Signal oder rot ohne ein Wort) — kein Urteil\n" }); // prettier-ignore
            if (erg[g.i].grenze) erg[g.i].schranke = false;
            else if (erg[g.i].code !== 0 && SCHRANKE_SATZ.test(erg[g.i].aus || "")) erg[g.i].schranke = true;
            // der Reflex liest nur sein Feld — sonst ist er rot beim Namen, bevor ein Leser sein Urteil sieht
            else if (felder) ehrlich(erg[g.i], felder.get(g.cmd));
            // (fluss 31) ein frisch gelaufenes Rot, dessen Spur die Linie gleich trägt, ist ebenso bewiesen fremd — kein Gegenlauf
            const sp = basis && erg[g.i].code !== 0 && !erg[g.i].grenze && !erg[g.i].schranke ? spurVon(g.cmd, erg[g.i].feld) : null;
            if (sp && inhalt.gleichAn({ art: "spur", gelesen: sp }, basis)) erg[g.i].fremd = true;
            if (inhalt && !erg[g.i].schranke && !erg[g.i].grenze && !LAUF_ENDE.ja) inhalt.ablegen(g.cmd, erg[g.i]);
            if (schl) schl.frei();
            if (fertig) fertig(erg[g.i]);
            if (!still) {
                const x = erg[g.i];
                process.stdout.write(`\n── [#${g.i + 1}/${liste.length}] ${x.code === 0 ? "GRÜN" : "ROT " + x.code} ${(x.ms / 1000).toFixed(1)} s · ${g.cmd}\n`);
                process.stdout.write(x.aus.endsWith("\n") || !x.aus ? x.aus : x.aus + "\n");
            }
        }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(faeden, liste.length)) }, arbeiter));
    if (herz) clearInterval(herz);
    const rot = erg.filter((r) => r.code !== 0 && !r.schranke); // Ketten-Ordnung: erg steht nach i
    return { erg, rot, maxZugleich, wandMs: Date.now() - t0, summeMs: erg.reduce((s, r) => s + r.ms, 0) };
}
function urteilZeile(name, n, faeden, r) {
    const zahl = `Wand ${(r.wandMs / 1000).toFixed(0)} s · Summe der Glieder ${(r.summeMs / 1000).toFixed(0)} s · ${faeden} Fäden`;
    if (!r.rot.length) return `GLIEDER ${name} GRÜN: ${n} von ${n} Gliedern grün · ${zahl}`;
    const [erst, ...rest] = r.rot;
    return (
        `GLIEDER ${name} ROT: ${r.rot.length} von ${n} rot · ${zahl}\n` +
        `  das Glied, an dem die Kette hielte: #${erst.i + 1} (Ausgang ${erst.code}) ${erst.cmd}` +
        (rest.length ? "\n" + rest.map((x) => `  dazu rot: #${x.i + 1} (Ausgang ${x.code}) ${x.cmd}`).join("\n") : "")
    );
}
// DER SELBSTTEST (ohne Welt, Sekunden): (a) `&&` in Anführungszeichen teilt nicht, `npm run -s` löst auf, Ordnung bleibt;
// (b) das Urteil nennt das rote Glied der KETTEN-Ordnung, auch wenn ein späteres rotes zuerst fertig ist (die Mutante
// „das zuerst fertige Rot" fiele hier); (c) grün nur, wenn jedes Glied lief.
async function selbsttest() {
    const f = [];
    const n = (s) => `node -e "${s}"`;
    const skripte = {
        k: `${n("process.exit(0)")} && npm run -s u && ${n("process.exit(3)")}`,
        u: `${n("setTimeout(()=>process.exit(1),700)")} && ${n("let a=1&&2")}`,
        g: `${n("0")} && ${n("1")}`,
    };
    const l = glieder("k", skripte);
    if (l.length !== 4) f.push(`(a) 4 Glieder erwartet, ${l.length}: ${JSON.stringify(l)}`);
    if (l[2] !== n("let a=1&&2")) f.push(`(a) das Glied mit && in Anführungszeichen zerfiel: ${JSON.stringify(l[2])}`);
    if (l[1] !== n("setTimeout(()=>process.exit(1),700)")) f.push("(a) die Ordnung der aufgelösten Kette verschob sich");
    try {
        glieder("x", skripte);
        f.push("(a) ein unbekanntes Skript brach nicht");
    } catch (e) {}
    const r = await lauf(l, { faeden: 4, still: true, schloss: () => null });
    if (r.rot.length !== 2) f.push(`(b) 2 rote Glieder erwartet, ${r.rot.length}`);
    else {
        if (r.rot[0].i !== 1) f.push(`(b) das erste Rot ist #${r.rot[0].i + 1}, Soll #2 (Ketten-Ordnung)`);
        const fertigZuerst = r.rot.slice().sort((a, b) => a.ms - b.ms)[0];
        if (fertigZuerst.i === r.rot[0].i) f.push("(b) die Probe trennt Ketten-Ordnung und Fertig-Ordnung nicht (das späte Rot war nicht zuerst fertig)");
    }
    const g = await lauf(glieder("g", skripte), { faeden: 2, still: true, schloss: () => null });
    if (g.rot.length || g.erg.length !== 2 || g.erg.some((x) => !x)) f.push("(c) die grüne Kette lief nicht ganz grün");
    // (d) die Vorfahrt: vier Glieder auf vier Fäden — hält ein anderer das Schloss, laufen höchstens LEISE zugleich; frei alle vier
    // (die Mutante „das Schloss nie lesen“ liefe mit 4 zugleich; ein Wartender endet, wenn die Reihe leer ist — sonst hinge der Lauf); ein Schloss, das mitten im Lauf frei wird, gibt die Fäden frei
    const vier = Array.from({ length: 4 }, () => n("setTimeout(()=>0,400)"));
    const frei = await lauf(vier, { faeden: 4, still: true, schloss: () => null });
    const fremd = await lauf(vier, { faeden: 4, still: true, schloss: () => "ci-runner 1/1 probe" });
    const tGeht = Date.now() + 600;
    const geht = await lauf(vier.concat(vier), { faeden: 4, still: true, schloss: () => (Date.now() < tGeht ? "ci-runner 1/1 probe" : null) });
    if (frei.maxZugleich !== 4) f.push(`(d) ohne Schloss liefen ${frei.maxZugleich} zugleich, Soll 4 (die Probe wäre vakuös)`);
    if (fremd.maxZugleich > LEISE || fremd.rot.length) f.push(`(d) unter fremdem Schloss liefen ${fremd.maxZugleich} zugleich, Soll ≤ ${LEISE}`);
    if (geht.maxZugleich <= LEISE || geht.rot.length) f.push(`(d) das frei gewordene Schloss gab die Fäden nicht frei (${geht.maxZugleich} zugleich)`);
    // (e) das gelesene Feld: der Vorlader schreibt es beim Lauf mit (die gelesene Datei steht darin, die ungelesene nicht), `feuert` trifft
    // nur das berührte Feld — ein Glied ohne Feld und eines mit *git feuern immer, ein gelistetes Verzeichnis trägt seine Dateien
    const fdir = fs.mkdtempSync(path.join(os.tmpdir(), "nerv-"));
    const ne = await lauf([n("require('fs').readFileSync('package.json')"), n("require('fs').readdirSync('scripts/lib')")], { faeden: 2, still: true, schloss: () => null, feld: fdir });
    fs.rmSync(fdir, { recursive: true, force: true });
    const [fa, fb] = ne.erg.map((x) => x.feld || []);
    if (ne.rot.length || !fa.includes("package.json") || fa.includes("CLAUDE.md")) f.push(`(e) das Feld des lesenden Glieds: ${JSON.stringify(fa).slice(0, 120)}`);
    if (!fb.includes("scripts/lib/")) f.push(`(e) das gelistete Verzeichnis fehlt im Feld: ${JSON.stringify(fb).slice(0, 120)}`);
    const fz = [
        [feuert(fa, ["package.json"]), true, "die gelesene Datei feuert"],
        [feuert(fa, ["stamm/dienst.js"]), false, "eine fremde Datei schweigt"],
        [feuert(fb, ["scripts/lib/neu.cjs"]), true, "eine neue Datei im gelisteten Verzeichnis feuert"],
        [feuert(fb, ["scripts/lib/tief/x.cjs"]), true, "ein Unterordner feuert: das genannte Verzeichnis trägt seinen Baum"],
        [feuert(["/", "stamm/"], ["scripts/hooks/x.cjs"]), false, "„/“ trägt nur die Wurzel, nie den Baum"],
        [feuert(["/"], ["package.json"]), true, "„/“ trägt die Dateien der Wurzel"],
        [feuert(undefined, ["x"]), true, "ein Glied ohne Feld feuert (es lernt)"],
        [feuert(["*git", "a.js"], ["x"]), false, "ein Glied, das git fragt, schweigt an fremden Büchern (fluss 27)"],
        [feuert(["*git", "a.js"], ["a.js"]), true, "ein Glied, das git fragt, feuert an seinem Feld"],
        [feuert(fa, null), true, "ohne Liste feuert jedes"],
        [feuertGlied("node scripts/p.cjs --selftest", ["scripts/p.cjs", "scripts/lib/", "fachwerk-core.js"], ["fachwerk-core.js"]), false, "ein Selbsttest schweigt am Kern, den er nur liest"],
        [feuertGlied("node scripts/p.cjs --selbsttest", ["scripts/p.cjs", "scripts/lib/", "fachwerk-core.js"], ["scripts/lib/q.cjs"]), true, "ein Selbsttest feuert an seiner lib"],
        [feuertGlied("node scripts/p.cjs", ["scripts/p.cjs", "fachwerk-core.js"], ["fachwerk-core.js"]), true, "ein Prüfer (kein Selbsttest) feuert am Kern"],
        [kernHuelle([{ id: "a", scripts: ["a-core.js"], liest: ["b"] }, { id: "b", scripts: ["b-core.js"], liest: ["c"] }, { id: "c", scripts: ["c-core.js"] }])(["a-core.js"]).join(" "), "a-core.js cores.manifest.json b-core.js c-core.js", "ein Kern im Feld trägt die Kerne seines Manifests transitiv und das Manifest"],
        [kernHuelle([{ id: "p", scripts: ["p-blatt.js", "p-core.js"] }])(["p-core.js"]).join(" "), "p-core.js p-blatt.js cores.manifest.json", "ein Kern in Familien trägt sie und das Manifest, das sie nennt"],
        [kernHuelle([{ id: "p", scripts: ["p-core.js"] }])(["scripts/x.cjs"]).join(" "), "scripts/x.cjs", "ein Feld ohne Kern bleibt ohne Manifest"],
        // die Mutante „das Feld ohne requires“ hielte das Glied rot, sobald sein Skript ein neues lib-Buch lädt (Linie 400335bf: 13 Glieder)
        [requireHuelle((d) => ({ "scripts/w.cjs": 'const H = require("./lib/h.cjs");\nfunction f() { return require("../x-core.js"); }', "scripts/lib/h.cjs": 'require("./i")', "scripts/lib/i.cjs": "", "x-core.js": 'require("fs")' })[d] ?? null)(["scripts/w.cjs"]).sort().join(" "), "scripts/lib/h.cjs scripts/lib/i.cjs scripts/w.cjs x-core.js", "ein Skript im Feld trägt seine relativen requires transitiv"], // prettier-ignore
    ];
    const lintAus = ["", path.join(ROOT, "stamm", "x.js"), "  12:5   warning  'a' is defined but never used  no-unused-vars", "  40:12  error    'nichtDa' is not defined  no-undef", "", "✖ 2 problems (1 error, 1 warning)"].join("\n");
    const lw = nervWorte(lintAus).join(" | ");
    if (lw !== "stamm/x.js:40 'nichtDa' is not defined · no-undef") f.push(`(e) nervWorte nennt den Lint-Täter nicht: „${lw}“`);
    const dw = nervWorte("✅ a\n❌ der Name _x fehlt\nEnde").join(" | ");
    if (dw !== "❌ der Name _x fehlt") f.push(`(e) nervWorte nennt die rote Zeile nicht: „${dw}“`);
    for (const [ist, soll, was] of fz) if (ist !== soll) f.push(`(e) feuert: ${was} — ${ist}, Soll ${soll}`);
    // (f) der Reflex: der Schub wählt nur die Reflexe, deren erklärtes Feld er bewegt (ein Glied ohne Feld feuert immer, das bewegte
    // Instrument, ein neu erklärtes Feld und ein Schub ohne Basis feuern jeden); ein feuernder Reflex, der ein Buch außerhalb seines
    // Felds liest oder git fragt, ist ROT beim Namen — die Mutante „das Feld nie prüfen“ bliebe hier grün
    const rx = { a: "liest: package.json", b: "liest: scripts/lib/** CLAUDE.md" };
    const rk = ["a", "b", "c"];
    const wahl = (dateien, alt = rx) => reflexWahl(rk, rx, dateien && { von: "x", dateien, alt }).feuern.join(",");
    const fw = [
        [wahl(["package.json"]), "a,c", "das bewegte Buch feuert seinen Reflex, das fremde schweigt"],
        [wahl(["scripts/lib/tief/x.cjs"]), "b,c", "„dir/**“ trägt jede Datei darunter"],
        [wahl(["stamm/dienst.js"]), "c", "ein fremdes Buch: jeder Reflex schweigt"],
        [wahl([LAEUFER[0]]), "a,b,c", "das bewegte Instrument feuert jeden"],
        [wahl([], { a: rx.a }), "b,c", "ein neu erklärtes Feld feuert einmal"],
        [wahl(null), "a,b,c", "ohne Basis feuert jeder"],
    ];
    for (const [ist, soll, was] of fw) if (ist !== soll) f.push(`(f) Reflex-Wahl: ${was} — „${ist}“, Soll „${soll}“`);
    try {
        reflexFelder({ x: "package.json" });
        f.push("(f) ein Feld ohne „liest:“ brach nicht");
    } catch (e) {}
    const rdir = fs.mkdtempSync(path.join(os.tmpdir(), "reflex-"));
    const rl = [n("require('fs').readFileSync('package.json')"), n("require('fs').readFileSync('CLAUDE.md')"), n("require('child_process').spawnSync('git',['--version'])"), n("require('child_process').spawnSync('git',['--version']);0")];
    const rf = new Map([
        [rl[0], ["package.json"]],
        [rl[1], ["package.json"]],
        [rl[2], ["package.json"]],
        [rl[3], ["package.json", "*git"]],
    ]);
    const re = await lauf(rl, { faeden: 4, still: true, schloss: () => null, feld: rdir, feldNur: rf, felder: rf });
    fs.rmSync(rdir, { recursive: true, force: true });
    if (re.erg[0].code !== 0) f.push(`(f) der ehrliche Reflex fiel: ${re.erg[0].aus.slice(-200)}`);
    if (!(re.erg[1].code && /REFLEX-FELD .*las CLAUDE\.md/.test(re.erg[1].aus))) f.push(`(f) der Reflex, der ein fremdes Buch las, stand nicht rot beim Namen: ${re.erg[1].aus.slice(-160)}`);
    if (!(re.erg[2].code && /REFLEX-FELD .*las \*git/.test(re.erg[2].aus))) f.push(`(f) der Reflex, der git fragte, stand nicht rot beim Namen: ${re.erg[2].aus.slice(-160)}`);
    if (re.erg[3].code !== 0) f.push(`(f) der Reflex, der git fragt und es erklärt (*git), fiel: ${re.erg[3].aus.slice(-160)}`);
    // (f) ein Buch, das beim letzten Impuls vom Kopf abwich und nun zur Basis zurückkehrte, hat sich bewegt (sein Tausch feuert)
    const sd = path.join(os.tmpdir(), `nerv-stand-probe-${process.pid}.json`);
    fs.writeFileSync(sd, JSON.stringify({ "stamm/zurueck-zur-basis.js": "1:1" }));
    const zb = bewegt(sd).dateien;
    fs.rmSync(sd, { force: true });
    if (!zb.includes("stamm/zurueck-zur-basis.js")) f.push(`(f) das zur Basis zurückgekehrte Buch hat sich für den Nerv nicht bewegt: ${JSON.stringify(zb).slice(0, 120)}`);
    // (g) die Lebensgrenze: vorn feuert zuerst, die Summe bleibt in der Frist, das zu lange Vorn reist als offen, das zu lange
    // Fremde fällt als lang (die Mutante „vorn nie lesen“ wählte a,b)
    const nw = nervWahl(["a", "b", "c", "d", "w"], ["w", "d"], { a: 1000, b: 20000, c: 90000, d: 30000, w: 90000 }, 1, 40000);
    const nwText = `wahl ${nw.wahl} · offen ${nw.offen} · lang ${nw.lang}`;
    if (nwText !== "wahl d,a · offen w,b · lang c") f.push(`(g) die Wahl des Nervs: „${nwText}“, Soll „wahl d,a · offen w,b · lang c“`);
    // (h) das Urteil nach Inhalt (fluss 27) an der SPUR DES LESENS (fluss 28): ein Buch, das im erklärten Feld steht, das Glied aber
    // nie las, lässt das Urteil stehen; ein gelesenes, ein neues in einem gelisteten Verzeichnis und eine erfragte, die neu entsteht,
    // bewegen es; ein Selbsttest schaut nur auf seinen Prüfer; wer git fragt, hängt am Baum (Feld + Betreff); ein grünes Urteil läuft
    // kein zweites Mal, ein rotes am Kopf schon, im Gegenlauf (`rotAusInhalt`) nicht. Die Mutante „Spur ohne Werte“ träfe nach dem
    // Ändern von a.js, die Mutante „Schlüssel am erklärten Feld“ verfehlte nach dem Ändern von b.js
    const marke = () => `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const ho = fs.mkdtempSync(path.join(os.tmpdir(), "urteil-probe-"));
    const ho2 = fs.mkdtempSync(path.join(os.tmpdir(), "urteil-probe-"));
    const st = (a, b, mehr = {}) => Object.assign(new Map(Object.entries({ "a.js": a, "b.js": b, "scripts/p.cjs": "p1", "fachwerk-core.js": "f1", ...mehr })), { kopf: "k1", betreff: "x", sparse: "" }); // prettier-ignore
    const hf = new Map([["A", ["a.js", "b.js"]], ["G", ["a.js", "*git"]]]);
    const probe = (cmd, gelesen, stand, code = 0) => (urteilFinder(st("a1", "b1"), hf, ho).ablegen(cmd, { code, ms: 5, aus: "", feld: gelesen }), urteilFinder(stand, hf, ho).lesen(cmd)); // prettier-ignore
    const hz = [
        [!!probe("A", ["a.js"], st("a1", "b2")), true, "ein Buch des erklärten Felds, das das Glied nie las, lässt das Urteil stehen"],
        [!!probe("A", ["a.js"], st("a2", "b1")), false, "ein gelesenes Buch bewegt es"],
        [!!probe("L", ["scripts/"], st("a1", "b1", { "scripts/q.cjs": "q1" })), false, "ein neues Buch im gelisteten Verzeichnis bewegt es"],
        [!!probe("L", ["scripts/"], st("a2", "b2")), true, "ein Buch außerhalb des gelisteten Verzeichnisses lässt es stehen"],
        [!!probe("E", ["?neu.js"], st("a1", "b1", { "neu.js": "n1" })), false, "eine erfragte Datei, die neu entsteht, bewegt es"],
        [!!probe("node scripts/p.cjs --selftest", ["scripts/p.cjs", "fachwerk-core.js"], st("a1", "b1", { "fachwerk-core.js": "f2" })), true, "ein Selbsttest schaut nur auf seinen Prüfer"], // prettier-ignore
        [!!probe("G", ["a.js", "*git", "*gitroh"], st("a1", "b1")), true, "wer git ohne Orakel fragt, hängt am Baum: derselbe Stand trifft"],
        [!!probe("G", ["a.js", "*git", "*gitroh"], Object.assign(st("a1", "b1"), { betreff: "y" })), false, "wer git ohne Orakel fragt, hängt am Betreff"],
    ];
    for (const [ist, soll, was] of hz) if (ist !== soll) f.push(`(h) Spur: ${was} — ${ist}, Soll ${soll}`);
    // DAS URTEIL REIST: ein eigenes reist (das eines Browser-Glieds nie), am fremden Gerät trägt es sein Gerät; ein Rot aus dem Raum
    // zählt am eigenen Kopf nicht, ein Grün schon
    urteilFinder(st("a1", "b1"), hf, ho).ablegen("B", { code: 0, ms: 5, aus: "", feld: ["a.js", "*browser"] });
    urteilFinder(st("a1", "b1"), hf, ho).ablegen("R", { code: 3, ms: 5, aus: "❌ x", feld: ["a.js"] });
    const reist = urteilJuengste(60e3, ho);
    const ein = reist.map((e) => urteilEinlegen(JSON.parse(JSON.stringify(e)), "omen", ho2));
    const fremdA = urteilFinder(st("a1", "b2"), hf, ho2).lesen("A");
    if (reist.some((e) => e.u.cmd === "B") || !ein.length || ein.some((x) => x !== "neu") || !fremdA || fremdA.geraet !== "omen") f.push(`(h) das Urteil reist: ${reist.map((e) => e.u.cmd).join(",")} · ${ein.join(",")} · ${JSON.stringify(fremdA).slice(0, 80)}`); // prettier-ignore
    if (urteilEinlegen({ b: "x", n: "y", u: {} }, "omen", ho2) !== "unlesbar") f.push("(h) ein unlesbarer Eintrag aus dem Raum fiel nicht");
    const hl = [n(`process.exit(0)//${marke()}`), n(`console.log('x');process.exit(3)//${marke()}`)]; // ein Rot mit Wort (ein stummes ist kein Urteil, (l))
    const hs = urteilFinder(st("a1", "b1"), new Map(), ho);
    const hd = fs.mkdtempSync(path.join(os.tmpdir(), "nerv-"));
    const h1 = await lauf(hl, { faeden: 2, still: true, schloss: () => null, inhalt: hs, feld: hd });
    const h2 = await lauf(hl, { faeden: 2, still: true, schloss: () => null, inhalt: hs, feld: hd });
    const h3 = await lauf(hl, { faeden: 2, still: true, schloss: () => null, inhalt: hs, feld: hd, rotAusInhalt: true });
    const hb = (r) => r.erg.map((x) => `${x.code}${x.inhalt ? "i" : ""}`).join(",");
    if (`${hb(h1)} ${hb(h2)} ${hb(h3)}` !== "0,3 0i,3 0i,3i") f.push(`(h) aus dem Inhalt: „${hb(h1)} ${hb(h2)} ${hb(h3)}“, Soll „0,3 0i,3 0i,3i“`);
    const hR = urteilFinder(st("a1", "b2"), hf, ho2);
    const h4 = await lauf([n("process.exit(0)//R")], { faeden: 1, still: true, schloss: () => null, inhalt: { lesen: () => hR.lesen("R"), ablegen() {} }, rotAusInhalt: 60e3 }); // prettier-ignore
    if (h4.erg[0].inhalt) f.push("(h) ein Rot aus dem Raum zählte am eigenen Kopf");
    // (i) die Grenze je Glied (fluss 27): der Hänger endet an SEINER Grenze und steht als `grenze` (nicht im Urteil nach Inhalt), das
    // Glied daneben urteilt weiter — die Summe zweier Glieder über der Grenze hält nichts (die Mutante „Grenze als Summe“ fiele hier)
    // (unter der Last einer Landung braucht ein node-Start Sekunden: die kurzen Glieder enden sofort, die Grenze steht bei 6 s)
    const il = [n(`process.exit(0)//${marke()}`), n(`setTimeout(()=>process.exit(0),60000)//${marke()}`), n(`process.exit(0)//${marke()}i`)];
    const ir = await lauf(il, { faeden: 1, still: true, schloss: () => null, inhalt: hs, feld: hd, grenzeJe: 6000 });
    const ib = ir.erg.map((x) => `${x.code}${x.grenze ? "g" : ""}`).join(",");
    if (ib !== "0,124g,0" || hs.lesen(il[1])) f.push(`(i) Grenze je Glied: „${ib}“, Soll „0,124g,0“ (der Hänger nie im Inhalt)`);
    // (j) DAS ORAKEL (fluss 30): eine lesende Frage an git im Baum steht als „!git …“ in der Spur (spawnSync und execSync gleich), eine
    // asynchrone als „*gitroh“, eine außerhalb des Baums gar nicht; die Spur mit Orakel bleibt eine Spur, „*gitroh“ hält am Baum; der
    // Leser stellt die Frage neu — eine andere Antwort verfehlt (die Mutante „das Orakel ohne Antwort“ träfe), ein Commit-Stand fragt nie;
    // der Läufer ist kein Teil des Schlüssels (die Mutante „Fest mit den Bytes des Läufers“ leerte das Gedächtnis an jedem Läufer-Kopf)
    const og = '!git [".",["rev-parse","--is-inside-work-tree"]]';
    const oj = await lauf([n("require('child_process').spawnSync('git',['rev-parse','--is-inside-work-tree'])"), n("require('child_process').execSync('git rev-parse --is-inside-work-tree',{stdio:'pipe'})"), n("require('child_process').spawn('git',['--version']).on('error',()=>0)"), n("require('child_process').spawnSync('git',['--version'],{cwd:require('os').tmpdir()})")], { faeden: 4, still: true, schloss: () => null, feld: hd }); // prettier-ignore
    const [o1, o2, o3, o4] = oj.erg.map((x) => x.feld || []);
    const ob = [o1.includes(og) && !o1.includes("*gitroh"), o2.includes(og), o3.includes("*gitroh") && !o3.some((e) => e[0] === "!"), o4.includes("*git") && !o4.includes("*gitroh") && !o4.some((e) => e[0] === "!"), JSON.stringify(spurVon("x", ["a.js", "*git", og])) === JSON.stringify([og, "a.js"]), spurVon("x", ["a.js", "*git", "*gitroh"]) === null, fremdGelesen(["a.js", "*git"], ["a.js", "*git", og, "*gitroh"]).length === 0]; // prettier-ignore
    if (ob.some((x) => !x)) f.push(`(j) Orakel im Vorlader und in der Spur: ${ob.map((x) => (x ? 1 : 0)).join("")} · ${JSON.stringify([o1, o3, o4]).slice(0, 240)}`); // prettier-ignore
    const fremdOrt = fs.mkdtempSync(path.join(os.tmpdir(), "orakel-"));
    const oStand = (wurzel) => Object.assign(st("a1", "b1"), { wurzel });
    const oW = [spurWert(oStand(ROOT), og), spurWert(oStand(fremdOrt), og), spurWert(oStand(null), og)];
    urteilFinder(oStand(ROOT), hf, ho).ablegen("O", { code: 0, ms: 5, aus: "", feld: ["a.js", "*git", og] });
    const oHit = [!!urteilFinder(oStand(ROOT), hf, ho).lesen("O"), !!urteilFinder(oStand(fremdOrt), hf, ho).lesen("O"), !!urteilFinder(Object.assign(oStand(null), { ref: "k" }), hf, ho).lesen("O")]; // prettier-ignore
    fs.rmSync(fremdOrt, { recursive: true, force: true });
    if (oW[0] === oW[1] || !/ungefragt/.test(oW[2]) || oHit.join() !== "true,false,false") f.push(`(j) die Antwort des Orakels: ${oW.map((w) => w.slice(0, 12)).join(" · ")} · Treffer ${oHit.join()} (Soll true,false,false)`); // prettier-ignore
    if (urteilFest(st("a1", "b1", { "scripts/glieder-lauf.cjs": "L1" })) !== urteilFest(st("a1", "b1", { "scripts/glieder-lauf.cjs": "L2", "scripts/lib/nerv-feld.cjs": "N2" }))) f.push("(j) ein Läufer-Kopf bewegt das Feste jedes Schlüssels — das Gedächtnis aller Geräte fiele"); // prettier-ignore
    if (landeRotMs(Date.now() - 50 * 60e3, Date.now()) < 50 * 60e3 || landeRotMs(undefined, Date.now()) !== NERV_LANDE_ROT_MS) f.push("(j) ein Rot dieser Landung gilt nicht jeder ihrer Runden");
    // (k) DAS SCHLOSS DES FACHS (fluss 31): zwei Läufe zugleich über dasselbe Glied am selben Inhalt — einer fährt, der andere wartet
    // und liest dessen Urteil (die Mutante „ohne Schloss“ führe beide: zweimal ein ms > 0); ein toter Halter hält nichts.
    // DAS BEWIESEN FREMDE ROT: ein rotes Urteil, dessen Spur die Linie (`basis`) gleich trägt, gilt am Kopf ohne Lauf als `fremd`;
    // trägt die Linie eine gelesene Datei anders, läuft es (die Mutante „basis ohne Vergleich“ nähme beide)
    const kc = n(`setTimeout(()=>process.exit(0),1500)//${marke()}k`);
    const kd = fs.mkdtempSync(path.join(os.tmpdir(), "nerv-"));
    const [k1, k2] = await Promise.all([0, 1].map(() => lauf([kc], { faeden: 1, still: true, schloss: () => null, inhalt: urteilFinder(st("a1", "b1"), new Map(), ho), feld: kd }))); // prettier-ignore
    const kLief = [k1, k2].filter((r) => !r.erg[0].inhalt).length;
    const kWart = [k1, k2].filter((r) => r.erg[0].inhalt && r.erg[0].wartetMs > 0).length;
    const tot = urteilFinder(st("a1", "b1"), new Map(), ho);
    fs.mkdirSync(tot.fach("T"), { recursive: true });
    fs.writeFileSync(path.join(tot.fach("T"), ".laeuft"), "999999999");
    const th = await tot.halte("T");
    th.frei();
    if (kLief !== 1 || kWart !== 1 || th.wartetMs > 1500) f.push(`(k) Schloss des Fachs: ${kLief} liefen, ${kWart} warteten (Soll 1 und 1), toter Halter ${th.wartetMs} ms`); // prettier-ignore
    urteilFinder(st("a1", "b1"), hf, ho).ablegen("F", { code: 2, ms: 5, aus: "❌ steht", feld: ["a.js"] });
    const kf = (basis) => lauf([n("process.exit(0)//F")].map(() => "F"), { faeden: 1, still: true, schloss: () => null, inhalt: urteilFinder(st("a1", "b2"), hf, ho), basis }); // prettier-ignore
    const [kGleich, kAnders] = [await kf(st("a1", "b9")), await kf(st("a9", "b2"))];
    if (!kGleich.erg[0].fremd || !kGleich.erg[0].inhalt || kAnders.erg[0].inhalt) f.push(`(k) bewiesen fremd: gleich ${JSON.stringify(kGleich.erg[0]).slice(0, 100)} · anders ${JSON.stringify(kAnders.erg[0]).slice(0, 100)}`); // prettier-ignore
    // (l) DER ABBRUCH IST KEIN URTEIL: rot ohne ein Wort steht ungeurteilt und liegt nie im Speicher, rot mit Wort schon (die Mutante
    // „jedes Ende ist ein Urteil“ legte das stumme Rot ab); ein frisch gelaufenes Rot, dessen Spur die Linie gleich trägt, ist fremd
    const la = [n(`process.exit(1)//${marke()}l`), n(`console.log(String.fromCharCode(10060)+' x');require('fs').readFileSync('package.json');process.exit(1)//${marke()}l`)]; // prettier-ignore
    const lfi = urteilFinder(st("a1", "b1"), new Map(), ho);
    const lr = await lauf(la, { faeden: 2, still: true, schloss: () => null, inhalt: lfi, feld: kd, basis: st("a1", "b1") });
    const lb = await lauf([la[1].replace("//", "//b")], { faeden: 1, still: true, schloss: () => null, inhalt: lfi, feld: kd, basis: st("a1", "b1", { "package.json": "anders" }) }); // prettier-ignore
    if (!lr.erg[0].grenze || lfi.lesen(la[0]) || !lfi.lesen(la[1]) || !lr.erg[1].fremd || lb.erg[0].fremd) f.push(`(l) Abbruch und frisches Rot: stumm ${lr.erg[0].grenze ? "ungeurteilt" : "geurteilt"}/${lfi.lesen(la[0]) ? "abgelegt" : "-"} · mit Wort ${lfi.lesen(la[1]) ? "abgelegt" : "-"} · fremd ${!!lr.erg[1].fremd}/${!!lb.erg[0].fremd} (Soll ungeurteilt/- · abgelegt · true/false)`); // prettier-ignore
    for (const d of [ho, ho2, hd, kd]) fs.rmSync(d, { recursive: true, force: true });
    // (m) DER BAUM ENDET NIE FREMD (fluss 31, OMEN 03:18): die Regel des Läufers rein — explorer mit totem Elter, eine wiederverwendete
    // Nummer, leer/0/≤ 4/ohne Startzeit; die Mutanten fallen. Am Gerät mit Attrappen-Kindern: `node scripts/lib/baum-ende.cjs`
    f.push(...BAUM.baumEndeSelbsttest(null, { lebend: false }).map((x) => `(m) ${x}`));
    for (const m of ["ohne-zeit", "ohne-pruefung"]) if (!BAUM.baumEndeSelbsttest(m).length) f.push(`(m) die Mutante ${m} blieb grün`);
    // (n) DAS FELD IST EINGABE: dasselbe Glied am selben Stand mit einem anderen Feld liest das alte Urteil nie, mit demselben Feld immer
    {
        const hn = fs.mkdtempSync(path.join(os.tmpdir(), "gl-feld-"));
        const cn = "node -e 0 --selbsttest";
        const fa = urteilFinder(st("a1", "b1"), new Map([[cn, ["package.json"]]]), hn);
        fa.ablegen(cn, { code: 1, aus: "❌ REFLEX-FELD", feld: ["package.json"] });
        const gleich = urteilFinder(st("a1", "b1"), new Map([[cn, ["package.json"]]]), hn).lesen(cn);
        const anders = urteilFinder(st("a1", "b1"), new Map([[cn, ["package.json", "scripts/"]]]), hn).lesen(cn);
        if (!gleich || anders) f.push(`(n) das Feld als Eingabe: gleiches Feld ${gleich ? "liest" : "liest nicht"}, anderes ${anders ? "liest das alte Urteil" : "urteilt neu"}`); // prettier-ignore
        fs.rmSync(hn, { recursive: true, force: true });
    }
    if (f.length) {
        console.log("GLIEDER-LAUF SELBSTTEST ROT:\n  " + f.join("\n  "));
        process.exit(1);
    }
    console.log("GLIEDER-LAUF SELBSTTEST GRÜN: && in Anführungszeichen bleibt ein Glied, npm run löst auf, das Urteil nennt das Rot der Ketten-Ordnung (#2 vor dem früher fertigen #4), grün nur ganz, unter fremdem GPU-Schloss höchstens 2 Glieder zugleich; der Vorlader schreibt das gelesene Feld eines Glieds mit; der Schub feuert nur die Reflexe seiner Bücher, ein Reflex außerhalb seines Felds steht rot beim Namen, ein zur Basis zurückgekehrtes Buch hat sich bewegt; der Nerv wählt Wunde und Offenes zuerst und bleibt in seiner Lebensfrist");
}
// DER NERV: die geänderten Dateien → die Glieder, deren Feld sie berührt → ihr Urteil in nerv-letzt.json. Die roten Zeilen eines
// Glieds sind SEINE Worte (die letzten Zeilen mit ❌ oder ROT), der Nerv deutet nichts
const git = (...arg) => require("child_process").spawnSync("git", arg, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
function bewegt(standDatei) {
    const basis = git("merge-base", "HEAD", "origin/main");
    const von = basis.status === 0 ? basis.stdout.trim() : "HEAD";
    const kopf = [...git("diff", "--name-only", von).stdout.split("\n"), ...git("ls-files", "-o", "--exclude-standard").stdout.split("\n")].filter(Boolean);
    let stand = {};
    try {
        stand = JSON.parse(fs.readFileSync(standDatei, "utf8"));
    } catch (e) {}
    const jetzt = {};
    for (const d of new Set(kopf)) {
        let m = "weg";
        try {
            const s = fs.statSync(path.join(ROOT, d));
            m = s.mtimeMs + ":" + s.size;
        } catch (e) {}
        jetzt[d] = m;
    }
    // ein Buch, das zur Basis ZURÜCK kehrt, fällt aus dem Diff — und hat sich doch bewegt: sein Tausch feuert seine Reflexe (der
    // Beweis 3.12.: die Heilung von stamm/bild-kosten.js feuerte nur die offenen Wunden, nie die übrigen Reflexe ihres Felds)
    return { dateien: [...Object.keys(jetzt).filter((d) => stand[d] !== jetzt[d]), ...Object.keys(stand).filter((d) => !(d in jetzt))], jetzt };
}
async function nerv(name, liste, zeiten, zdatei, faedenGeraet, wort, reflexe) {
    const lande = /^lande:/.test(wort);
    if (lande) wort = wort.slice(6);
    const faeden = Math.min(faedenGeraet, lande ? NERV_LANDE_FAEDEN : NERV_FAEDEN);
    // EIN Feld-Buch je Gerät (ein Glied liest dasselbe, in welcher Kette es auch steht) und die Zeiten jeder Kette am Gerät:
    // der Nerv ordnet nach der kürzesten bekannten Zeit und schreibt seine eigenen fort
    const dir = path.dirname(zdatei);
    try {
        for (const d of fs.readdirSync(dir)) {
            if (!/^[\w-]+\.json$/.test(d) || d === "nerv-letzt.json" || d === path.basename(zdatei)) continue;
            const z = JSON.parse(fs.readFileSync(path.join(dir, d), "utf8"));
            for (const c of liste) if (typeof z[c] === "number" && !(c in zeiten)) zeiten[c] = z[c];
        }
    } catch (e) {}
    const sdatei = zdatei.replace(/\.json$/, ".nerv-stand.json");
    const letzt = path.join(path.dirname(zdatei), "nerv-letzt.json");
    const ganz = wort === "ganz" || wort === "lerne" || lande;
    if (wort === "ganz") wort = "";
    const b = wort && wort !== "lerne" ? null : bewegt(sdatei);
    const dateien = wort === "lerne" ? null : b ? b.dateien : wort.split(",").map((x) => x.trim().split(path.sep).join("/")).filter(Boolean);
    // DIE OFFENE WUNDE: ein Glied, das beim letzten Impuls rot war, feuert bei jedem weiteren — bis es grün ist (sonst verstummt
    // der Schmerz, sobald der Macher eine andere Datei anfasst)
    let wunde = [];
    try {
        const alt = JSON.parse(fs.readFileSync(letzt, "utf8"));
        // was der vorige Impuls nicht mehr las (aufgeschoben, abgelöst, an der Grenze geendet), feuert wie die Wunde vorn
        if (alt.skript === name && !lande) wunde = [...new Set([...alt.rot.map((x) => x.cmd), ...(alt.offen || [])])].filter((c) => liste.includes(c));
    } catch (e) {}
    // ein Reflex feuert an seinem ERKLÄRTEN Feld, jedes andere Glied bei jedem Impuls: das gelernte Feld je Gerät (feld.json, ein
    // neuer Baum lernte ≈ 6 min) fiel mit reflex 1 — jedes Glied ohne Reflex fragt git, sein gelerntes Feld war immer „*git“
    const felder = reflexFelder(reflexe);
    const instrument = dateien && dateien.some((d) => LAEUFER.includes(d));
    const feldVon = (cmd) => (felder.has(cmd) && !instrument ? felder.get(cmd) : undefined);
    const beruehrt = liste.filter((cmd) => wunde.includes(cmd) || (dateien && !dateien.length ? false : feuertGlied(cmd, feldVon(cmd), dateien)));
    // DIE GLIEDER DER STEHENDEN WELT (fluss 25): steht an diesem Gerät die offene Welt (ihre Tür antwortet), feuert kein Glied, das
    // schon an der Schranke der zweiten Welt fiel (`schranke.json`) — es steht EINMAL beim Namen als „nicht geurteilt“ (`o.schranke`)
    const WB = require("./lib/welt-boot.cjs");
    const weltPort = WB.weltPortDesGeraets();
    const weltOffen = !!weltPort && (await WB.tuerAntwortet(weltPort));
    const schrankeAlt = weltOffen ? schrankeGlieder().filter((c) => beruehrt.includes(c)) : [];
    const frei = beruehrt.filter((c) => !schrankeAlt.includes(c));
    const { wahl, offen, lang } = ganz ? { wahl: frei, offen: [], lang: [] } : nervWahl(frei, wunde, zeiten, faeden, NERV_LEBEN_MS);
    try {
        os.setPriority(process.pid, os.constants.priority.PRIORITY_BELOW_NORMAL);
    } catch (e) {}
    const fdir = fs.mkdtempSync(path.join(os.tmpdir(), "nerv-"));
    // die roten Worte eines Glieds sind SEINE (die letzten Zeilen mit ❌ oder ROT, sonst seine letzten zwei), der Nerv deutet nichts
    const worte = (aus) => nervWorte(aus);
    // das Urteil wächst je Glied: nerv-letzt.json steht nach JEDEM fertigen Glied neu (`laeuft` zählt die ausstehenden) — der Leser
    // (werkbank.cjs nerv) spricht ein Rot in die offene Welt, sobald es fällt, nicht erst am Ende des längsten Glieds
    const t0 = Date.now();
    // `offen` steht live: was noch feuert und was aufgeschoben ist — wer den Läufer ablöst oder an der Grenze endet, liest es hier
    const o = { skript: name, dateien, gefeuert: wahl.length, von: liste.length, wunde: wunde.length, lang, laeuft: wahl.length, wandS: 0, gruen: [], rot: [], offen: [...wahl, ...offen], schranke: [...schrankeAlt] };
    const schreibe = () => {
        o.wandS = +((Date.now() - t0) / 1000).toFixed(1);
        fs.writeFileSync(letzt + ".neu", JSON.stringify(o, null, 1));
        // Windows: hält ein Leser die Datei gerade offen, wirft der Tausch EPERM/EBUSY — der Nerv fiel daran am 2.12. 23:48 mitten
        // im Feuer (14 Glieder offen, kein Urteil). Er wartet den Leser ab (höchstens 2 s), dann erst ist es ein Bruch
        for (let i = 0; ; i++)
            try {
                fs.renameSync(letzt + ".neu", letzt);
                break;
            } catch (e) {
                if (i >= 80) throw e;
                Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
            }
    };
    fs.mkdirSync(path.dirname(zdatei), { recursive: true });
    schreibe();
    const fertig = (x) => {
        o.laeuft--;
        o.offen = o.offen.filter((c) => c !== x.cmd);
        if (x.inhalt) o.inhalt = (o.inhalt || 0) + 1;
        if (x.geraet) o.raum = (o.raum || 0) + 1; // davon an einem anderen Gerät geurteilt (der Wächter trug es her)
        if (x.wartetMs) o.gewartet = (o.gewartet || 0) + 1; // davon am Lauf daneben gewartet (das Schloss des Fachs, fluss 31)
        if (!x.inhalt && x.ms) o.ms = Object.assign(o.ms || {}, { [x.cmd]: x.ms }); // die Zeit je neu gelaufenem Glied (Leser: die Bilanz von `lande`)
        if (x.code === 0) o.gruen.push(x.cmd);
        else if (x.fremd) o.fremd = [...(o.fremd || []), { cmd: x.cmd, worte: worte(x.aus) }]; // bewiesen fremd: die Linie trägt seine Spur gleich
        else if (x.grenze) (o.grenze = [...(o.grenze || []), x.cmd]), (o.ende = x.abbruch ? "abgebrochen ohne Urteil" : `Grenze je Glied ${NERV_LANDE_GRENZE_MS / 1000} s`);
        else if (x.schranke) {
            o.schranke.push(x.cmd);
            const alt = schrankeGlieder();
            if (!alt.includes(x.cmd)) fs.writeFileSync(SCHRANKE_DATEI, JSON.stringify([...alt, x.cmd].sort(), null, 1));
        } else o.rot.push({ cmd: x.cmd, ausgang: x.code, s: +(x.ms / 1000).toFixed(1), worte: worte(x.aus), ...(lande ? { aus: x.aus.slice(-20000) } : {}) }); // die Landung vergleicht den ganzen Text mit der Linie (werkbank.cjs `landeGegenlauf`)
        schreibe();
    };
    const kurz = (l) => l.map((c) => c.replace(/^node scripts\//, "")).join(", ");
    // die harte Grenze: das Urteil steht mit `ende` und `offen`, dann endet der Läufer samt jedem feuernden Glied
    const grenzeMs = lande || ganz ? 0 : NERV_GRENZE_MS; // die Landung: je Glied (`grenzeJe`), nie als Summe
    const grenze = !grenzeMs
        ? null
        : setTimeout(() => {
              o.ende = `${lande ? "Grenze der Landung" : "Lebensgrenze"} ${grenzeMs / 1000} s`;
              // die Glieder, die feuerten und an der Grenze fielen (fluss 23): sie stehen als Wunde (werkbank.cjs `nervZeilen`), nie stumm
              o.grenze = o.offen.filter((c) => wahl.includes(c));
              o.laeuft = 0;
              schreibe();
              console.log(`NERV ${name}: endet an der ${o.ende} — nicht mehr gelesen: ${kurz(o.offen)}`);
              fs.rmSync(fdir, { recursive: true, force: true });
              baumEnde(BAUM.selbst());
              process.exit(2);
          }, grenzeMs);
    // die Landung packt das längste Glied zuerst (die kürzeste Wand); der Reflex feuert das kürzeste zuerst (der früheste Schmerz)
    // das Urteil nach Inhalt: der Stand des Baums (bei der Landung sauber = der Kopf), je Glied sein Schlüssel
    const inhalt = wahl.length ? urteilFinder(inhaltStand(null), felder) : null;
    // die Landung nennt ihre Linie (`LANDE_LINIE`, werkbank.cjs `landeGlieder`): ein Rot, dessen Spur sie gleich trägt, ist fremd ohne Lauf
    const basis = lande && /^[0-9a-f]{40}$/.test(process.env.LANDE_LINIE || "") && wahl.length ? inhaltStand(process.env.LANDE_LINIE) : null;
    const r = wahl.length ? await lauf(wahl, { faeden, zeiten, still: true, feld: fdir, feldNur: felder, felder, kurzZuerst: !lande, fertig, inhalt, basis, warten: process.env.LANDE_VORN !== "1", rotAusInhalt: lande ? landeRotMs(process.env.LANDE_SEIT, Date.now()) : false, grenzeJe: lande ? NERV_LANDE_GRENZE_MS : 0 }) : { erg: [], rot: [], wandMs: 0 }; // prettier-ignore
    urteilAufraeumen();
    if (grenze) clearTimeout(grenze);
    fs.rmSync(fdir, { recursive: true, force: true });
    // ein grünes Glied schreibt sein Feld neu; ein rotes kann früh gehalten haben — es behält, was es je las
    for (const x of r.erg) if (!x.inhalt) zeiten[x.cmd] = x.ms;
    fs.writeFileSync(zdatei, JSON.stringify(zeiten, null, 1));
    o.laeuft = 0;
    o.ohneFeld = liste.filter((c) => !felder.has(c)).length;
    schreibe();
    if (b) fs.writeFileSync(sdatei, JSON.stringify(b.jetzt, null, 1));
    const was = dateien ? `${dateien.length} bewegte Datei(en)${dateien.length ? ` (${dateien.slice(0, 4).join(", ")}${dateien.length > 4 ? " …" : ""})` : ""}` : "lernt jedes Glied";
    console.log(`NERV ${name}: ${was} → ${wahl.length} von ${liste.length} Gliedern feuern${o.inhalt ? ` (${o.inhalt} aus dem Inhalt${o.raum ? `, ${o.raum} davon aus dem Raum` : ""})` : ""}${lang.length ? ` (${lang.length} lange berührte nicht: ${kurz(lang)})` : ""}${o.offen.length ? ` · ${o.offen.length} aufgeschoben auf den nächsten Impuls: ${kurz(o.offen)}` : ""} · ${o.wandS} s · ${o.rot.length ? "ROT" : "GRÜN"}`);
    if (o.schranke.length) console.log(`  NICHT GEURTEILT (braucht die stehende Welt, an diesem Gerät steht die offene :${weltPort}): ${kurz(o.schranke)}`); // prettier-ignore
    for (const x of o.rot) console.log(`  ROT ${x.cmd} (Ausgang ${x.ausgang}, ${x.s} s)\n    ${x.worte.join("\n    ")}`);
    process.exit(o.rot.length ? 1 : 0);
}
async function main() {
    // die Urteils-Wache (gate:apparat Klinge 9): die eigene ROT-Zeile trägt den Exit; die Ausgabe der Glieder reist roh
    // (process.stdout.write), ihr Urteil ist ihr eigener Ausgang — die Wache liest sie nicht
    require("./lib/urteil-zeile.cjs").wache();
    const a = process.argv.slice(2);
    for (const sig of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"])
        process.on(sig, () => {
            LAUF_ENDE.ja = true;
            const liste = LAEUFT.size ? BAUM.schnappschuss() : null; // EIN Schnappschuss für alle Kinder
            for (const p of LAEUFT) baumEnde(p, { liste });
            process.exit(143);
        });
    if (a.includes("--selbsttest")) return selbsttest();
    const name = a.find((x) => !x.startsWith("--"));
    if (!name) throw new Error("glieder-lauf: welches npm-Skript? (node scripts/glieder-lauf.cjs <skript>)");
    const fi = a.indexOf("--faeden");
    // ohne Wort die Hälfte der logischen Kerne (i7-950: 4 Kerne mit je 2 Fäden), nie unter 2 — der GitHub-Läufer zeigt 2 vCPU
    const n = os.cpus().length;
    const faeden = Math.max(1, Number(fi >= 0 ? a[fi + 1] : process.env.GLIEDER_FAEDEN) || Math.min(n, Math.max(2, Math.floor(n / 2))));
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
    const skripte = pkg.scripts;
    const ganzeKette = glieder(name, skripte);
    const zdatei = path.join(ROOT, "artifacts", "glieder-lauf", name.replace(/[^\w.-]/g, "_") + ".json");
    let zeiten = {};
    try {
        zeiten = JSON.parse(fs.readFileSync(zdatei, "utf8"));
    } catch (e) {}
    // DIE NIEDRIGE PRIORITÄT (Koordinator 2.12.: die fremde Last an der Quelle): der Läufer und jedes Glied laufen unter
    // „below normal“ — Windows vererbt die Klasse BELOW_NORMAL an jedes Kind, POSIX den nice-Wert; eine Probe am selben Gerät
    // behält die Kerne, die sie braucht
    try {
        os.setPriority(process.pid, os.constants.priority.PRIORITY_BELOW_NORMAL);
    } catch (e) {
        console.log(`[glieder-lauf] Priorität nicht gesenkt: ${e.message}`);
    }
    const ni = a.indexOf("--nerv");
    if (ni >= 0) return nerv(name, ganzeKette, zeiten, zdatei, faeden, a[ni + 1] && !a[ni + 1].startsWith("--") ? a[ni + 1] : "", pkg.reflexe);
    // DER SCHUB WÄHLT DIE REFLEXE: nur die, deren Feld er bewegt; `--alle` (oder REFLEXE_ALLE=1) feuert jeden, `--schub a,b` nennt
    // die Bücher selbst (die Messung eines fremden Kopfs: `git diff --name-only` seiner Landung)
    const alle = a.includes("--alle") || process.env.REFLEXE_ALLE === "1";
    const si = a.indexOf("--schub");
    const s = alle ? null : si >= 0 ? { von: "--schub", dateien: String(a[si + 1] || "").split(",").filter(Boolean), alt: pkg.reflexe || {} } : schub();
    const { felder, feuern: liste, schweigen } = reflexWahl(ganzeKette, pkg.reflexe, s);
    const reflexN = ganzeKette.filter((c) => felder.has(c)).length;
    if (reflexN)
        console.log(
            `[glieder-lauf] REFLEXE: ${reflexN - schweigen.length} von ${reflexN} feuern${alle ? " (--alle)" : s ? ` — der Schub trägt ${s.dateien.length} Bücher gegen ${s.von.slice(0, 8)}` : " — ohne Merge-Basis mit origin/main feuert jeder"}${schweigen.length ? ` · es schweigen ${schweigen.length}` : ""}`
        );
    // `--trocken`: nur die Wahl (die Messung eines Schubs ohne Lauf), je Zeile das Glied und ob es feuert
    if (a.includes("--trocken")) return console.log(ganzeKette.map((c) => `${liste.includes(c) ? "FEUERT " : "SCHWEIGT"} ${zeiten[c] ? (zeiten[c] / 1000).toFixed(1) : "?"} s · ${c}`).join("\n"));
    const halter = schlossHalter();
    console.log(`[glieder-lauf] ${name}: ${liste.length} Glieder auf ${faeden} Fäden${Object.keys(zeiten).length ? " (das längste zuerst)" : ""}${halter ? ` — das GPU-Schloss hält „${halter}“: höchstens ${LEISE} zugleich, bis es frei ist` : ""}`);
    const fdir = fs.mkdtempSync(path.join(os.tmpdir(), "reflex-"));
    const r = await lauf(liste, { faeden, zeiten, feld: fdir, feldNur: felder, felder, inhalt: urteilFinder(inhaltStand(null), felder) });
    fs.rmSync(fdir, { recursive: true, force: true });
    try {
        fs.mkdirSync(path.dirname(zdatei), { recursive: true });
        fs.writeFileSync(zdatei, JSON.stringify(Object.assign(zeiten, Object.fromEntries(r.erg.filter((x) => !x.inhalt).map((x) => [x.cmd, x.ms]))), null, 1));
    } catch (e) {}
    const top = r.erg.slice().sort((x, y) => y.ms - x.ms).slice(0, 5);
    console.log(`\n[glieder-lauf] die längsten: ${top.map((x) => `#${x.i + 1} ${(x.ms / 1000).toFixed(0)} s ${x.cmd.slice(0, 60)}`).join(" · ")}`);
    console.log(urteilZeile(name, liste.length, faeden, r));
    process.exit(r.rot.length ? 1 : 0);
}
// der Läufer als Bibliothek (werkbank.cjs `tausch`: DER REFLEX AM TAUSCH fährt die Glieder der Vorab-Statik seines Buchs mit `lauf`)
if (require.main === module) hauptLauf(main);
module.exports = {
    urteilUmgebung, glieder, reflexFelder, feuert, feuertGlied, lauf, nervWorte, umgebung, nervWahl, baumEnde, inhaltStand, urteilFinder, urteilEintrag, urteilJuengste, urteilEinlegen, URTEIL_STAMM, URTEIL_FASSUNG, NERV_GRENZE_MS, NERV_LANDE_GRENZE_MS, NERV_LANDE_FAEDEN };
