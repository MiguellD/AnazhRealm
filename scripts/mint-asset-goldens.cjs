// mint-asset-goldens.cjs — P1: die Goldens des Asset-Vertrags v1 münzen (im Node-vm über den Kanal der Brücke; die
// Produktions-Laufzeit bleibt die Wahrheit — gate:asset-contract richtet im Browser der CI, node-V8 kann in Transzendenten abweichen).
// Die Goldens sind ab dem Münzen EINGEFROREN (Taille-Disziplin `spec/golden/v1`): dieses Skript
// VERWEIGERT das Überschreiben. Nur wenn der golden/-Ordner fehlt/leer ist, mintet es.
//
//   node scripts/mint-asset-goldens.cjs           # mintet, wenn leer
//   MINT_FORCE=1 node scripts/mint-asset-goldens.cjs   # bewusster Re-Mint (nur mit Absicht)
const { kanalImVm, fingerprintMeshes, winterAufSommer, DATEN_KANAELE } = require("./lib/asset-worker-harness.cjs");
const { hauptLauf, ausDatei, path, fs, stammLib, jsonLesen, jsonSchreiben } = require("./lib/welt-boot.cjs");

const DIR = path.resolve(__dirname, "..", "spec", "asset-contract", "v1", "golden");

// Die kuratierte Fall-Liste (Playbook P1): die Baum-Presets über die Matrix + je 1 Nicht-Baum. Buche · Karst ·
// stehendes Totholz tragen dieselbe Matrix wie jeder Baum — zwei
// Samen × L0/L1/L2 × Sommer/Winter: der Laubfall, das kahle Totholz und das Bake-Subjekt der Karte sind eingefroren.
const TREES = ["eiche", "fichte", "birke", "weide", "mammut", "tanne", "buche", "karst", "totholz", "kiefer", "erle"];
const T_SEEDS = [7, 12345];
// L1 ist eine GELIEFERTE Stufe (die Mittelfeld-Krone, Blattkarten bei Eiche/Birke) — eingefroren wie
// L0/L2; gate:asset-contract misst an den L0/L1-Paaren die Budget-Deckung.
const T_LODS = [0, 1, 2];
const T_SEASONS = ["summer", "winter"];
const OTHERS = ["findling", "kristalle", "blume", "strauch"]; // je 1 Fall, seed 7 / L0 / summer
// Die GELIEFERTEN Strauch-Stufen (kindStages shrub [0, 1, 2]) — die Nah-Stufe L0 (OTHERS, die alte L1 Byte für
// Byte) und die Mittel-Stufe L1 (hier), eingefroren wie die Baum-Stufen (gate:asset-contract hält sie byte-genau).
const EXTRA = [{ presetId: "strauch", seed: 7, lod: 1, season: "summer" }];
// DER WALDBODEN (additiv gemünzt — die 77 Fälle davor blieben byte-gleich): je Boden-Art ihre gelieferten
// Stufen L0/L1 und die neue Blumen-Stufe L2.
const WALDBODEN = [];
for (const presetId of ["farn", "schilf", "gestruepp", "totstamm", "stumpf"])
    for (const lod of [0, 1]) WALDBODEN.push({ presetId, seed: 7, lod, season: "summer" });
WALDBODEN.push({ presetId: "blume", seed: 7, lod: 2, season: "summer" });
// DAS GRAS (additiv gemünzt — die Fälle davor blieben byte-gleich): die zwei Vorlagen der
// Nah-Wiese (Samen 1 und 2 = die Gestalten der Welt) je gelieferter Stufe L1/L2 — die gestufte Ähre ist eingefroren.
const GRAS = [];
for (const seed of [1, 2]) for (const lod of [1, 2]) GRAS.push({ presetId: "gras", seed, lod, season: "summer" });

function cases() {
    const out = [];
    for (const season of T_SEASONS)
        for (const presetId of TREES)
            for (const seed of T_SEEDS) for (const lod of T_LODS) out.push({ presetId, seed, lod, season });
    for (const presetId of OTHERS) out.push({ presetId, seed: 7, lod: 0, season: "summer" });
    for (const c of EXTRA) out.push(Object.assign({}, c));
    for (const c of WALDBODEN) out.push(Object.assign({}, c));
    for (const c of GRAS) out.push(Object.assign({}, c));
    return out;
}
const fileFor = (c) => `${c.presetId}-s${c.seed}-L${c.lod}-${c.season}.json`;

// MINT_NUR_DATEN=1 — der Vertrags-Akt am UMSCHLAG allein: die drei Daten-Kanäle (recipes · world-params ·
// render-config) neu einfrieren, jede Geometrie-Golden bleibt unberührt (ein neues Rezept im Buch ändert den Umschlag,
// nicht die Bytes der Bäume). Das Manifest trägt die neuen Hashes der drei.
// OHNE BROWSER (fluss 24; der Griff hielt an jedem Gerät mit offener Welt an der Schranke der zweiten Welt, `werkbank kopf` hatte
// keinen Ersatz): derselbe Kanal der Brücke im Node-vm (`kanalImVm`, dieselben Dateien wie der Faden) — die Wand U von
// gate:studio-vertrag liest den Umschlag genau dort, gate:asset-contract beweist ihn im Browser der CI; die Daten sind JSON, keine
// Transzendente der Geometrie
async function nurDaten() {
    const manifest = jsonLesen(path.join(DIR, "manifest.json"));
    const bookReply = kanalImVm()({ type: "get-book" });
    for (const [field, key] of DATEN_KANAELE) {
        const json = JSON.stringify(bookReply[field]);
        const alt = ausDatei(path.join(DIR, key + ".json")).trim();
        fs.writeFileSync(path.join(DIR, key + ".json"), json + "\n");
        manifest.files[key + ".json"] = stammLib.sha(json);
        console.log(`  ${alt === json ? "=" : "✔ neu"} ${key}.json`);
    }
    jsonSchreiben(path.join(DIR, "manifest.json"), manifest, 2, "\n");
    process.exit(0);
}

// DER MINT FOLGT DEM SCHNITT (phyto1, Fund 0880d69b1e; das Muster bewohner12 c11168d1 `mintFolgt` im Ofen): `MINT_FOLGT=1` neben
// MINT_FORCE (der Griff `werkbank kopf <kern>`) prägt nur die Arten, deren Bytes der Kopf erreicht — bis hier prägte `kopf phyto` nur
// den Umschlag, die Mesh-Goldens eines Schnitts im Wuchs blieben alt (der Browser der vollen Prägung fehlte dem Griff). Erreicht ist:
//   (1) eine Datei des Gusses außerhalb der Quellen des Wuchses (phyto-core · foundry-core und ihre Familien, die Brücke) → alle Fälle;
//   (2) je Stück des Diffs die innerste benannte Funktion, sonst die Zeile der Art in PRESETS (`PRESETS.<art>` — genau diese Art), sonst
//       die oberste Deklaration (eine Tafel); liegt ein Name außerhalb des Wuchses (was `skelettDerGestalt` über Namen erreicht, wie
//       im Ofen: Bezeichner und Zeichenketten sind die Kanten) → alle Fälle;
//   (3) sonst die Arten, deren Wuchs am Stand MINT_BASIS (Vorgabe HEAD) und im Baum verschieden steht: je Fall-Same und Stufe das
//       Skelett (P und Knoten) der Baum- und Strauch-Arten, die Ableitung P (`treeParams`) jeder anderen Pflanze — in node, ohne
//       Browser; dazu jede Art mit eigener PRESETS-Zeile im Diff.
// Die übrigen Fälle tragen ihr Golden unverändert; MINT_VOLL=1 prägt alle. Die Grenze: ein Name des Wuchses, den der Guss am Skelett
// vorbei liest, sähe (3) nicht — die Wand bleibt gate:asset-contract im Browser der CI (alle Fälle, byte-genau).
const MINT_DATEIEN_FREI = /^(scripts|spec|docs|stamm|referenz|worlds|vision|plan|\.github|\.claude)\/|\.(md|json|csv|txt|png|jpg)$/;
function mintFolgt() {
    if (process.env.MINT_VOLL === "1") return { arten: null, grund: "MINT_VOLL=1" };
    const { fadenQuellen, fadenScope, vm, ROOT } = require("./lib/welt-boot.cjs");
    const basis = process.env.MINT_BASIS || "HEAD";
    const git = (...a) => require("child_process").execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); // prettier-ignore
    let namen;
    try {
        namen = git("diff", "--name-only", basis, "--").split("\n").filter(Boolean);
    } catch {
        return { arten: null, grund: `kein Stand ${basis}` };
    }
    const quellen = fadenQuellen(["phyto-core.js", "foundry-core.js"]);
    const fremd = namen.filter((f) => !quellen.includes(f) && !MINT_DATEIEN_FREI.test(f) && !/-core\.js$/.test(f));
    if (fremd.length) return { arten: null, grund: `${fremd.join(", ")} gehört zum Guss, nicht zum Wuchs` };
    const geaendert = namen.filter((f) => quellen.includes(f));
    if (!geaendert.length) return { arten: new Set(), grund: "keine Quelle des Wuchses geändert" };
    // (2) die berührten Namen
    const nameVon = (n) =>
        n.type === "FunctionDeclaration" && n.id ? n.id.name
        : n.type === "VariableDeclarator" && n.id && n.id.type === "Identifier" && n.init && /Function/.test(n.init.type) ? n.id.name
        : (n.type === "Property" || n.type === "MethodDefinition") && !n.computed && n.key && /Function/.test(n.value && n.value.type) ? n.key.name || String(n.key.value)
        : null; // prettier-ignore
    const def = new Map();
    const baum = {};
    for (const f of quellen) {
        const t = ausDatei(path.join(ROOT, f));
        baum[f] = { t, b: stammLib.ast(t) };
        stammLib.wandere(baum[f].b, (n) => {
            const name = nameVon(n) || (n.type === "VariableDeclarator" && n.id && n.id.type === "Identifier" ? n.id.name : null);
            if (name) (def.get(name) || def.set(name, []).get(name)).push(n);
        });
    }
    const beruehrt = new Set();
    const zeilenArten = new Set();
    for (const teil of git("diff", "-U0", basis, "--", ...geaendert).split(/^diff --git /m).slice(1)) {
        const f = (teil.match(/^\+\+\+ b\/(.+)$/m) || [])[1];
        if (!f || !baum[f]) return { arten: null, grund: `${f || "eine Quelle"} fällt aus dem Wuchs` };
        const { t, b } = baum[f];
        const ab = [0];
        for (let i = t.indexOf("\n"); i !== -1; i = t.indexOf("\n", i + 1)) ab.push(i + 1);
        for (const m of teil.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
            const z0 = Number(m[1]),
                z1 = z0 + Math.max(1, m[2] == null ? 1 : Number(m[2])) - 1;
            for (let z = z0; z <= z1; z++) {
                const i0 = ab[Math.min(Math.max(0, z - 1), ab.length - 1)];
                // eine Zeile, die nur Kommentar oder leer ist, trägt keinen Wuchs; gemessen wird am ersten Zeichen der Zeile
                const zeileText = t.slice(i0, t.indexOf("\n", i0) < 0 ? t.length : t.indexOf("\n", i0));
                if (/^\s*(\/\/.*)?$/.test(zeileText)) continue;
                const i = i0 + zeileText.search(/\S/);
                let fn = null,
                    art = null,
                    oben = null,
                    zeiger = null;
                stammLib.wandere(b, (n, ahnen) => {
                    if (n.start > i || n.end <= i) return false;
                    fn = nameVon(n) || fn;
                    if (!oben && n.type === "VariableDeclarator" && n.id && n.id.type === "Identifier") oben = n.id.name;
                    // die Zeile einer Ausfuhr-Tafel (`name: name`) nennt den Namen, den sie ausführt
                    if (n.type === "Property" && n.value && n.value.type === "Identifier") zeiger = n.value.name;
                    const vater = ahnen[ahnen.length - 1];
                    const opa = ahnen[ahnen.length - 2];
                    if (n.type === "Property" && vater && vater.type === "ObjectExpression" && opa && opa.type === "VariableDeclarator" && opa.id.name === "PRESETS") art = n.key.name || String(n.key.value); // prettier-ignore
                    return true;
                });
                if (art && !fn) zeilenArten.add(art);
                else if (fn || zeiger || oben) beruehrt.add(fn || zeiger || oben);
                else return { arten: null, grund: `${f}:${z} liegt außerhalb jeder Deklaration` };
            }
        }
    }
    // der Wuchs: was `skelettDerGestalt` und `treeParams` über Namen erreichen
    const wuchs = new Set(["skelettDerGestalt", "treeParams"]);
    const reihe = [...wuchs];
    while (reihe.length)
        for (const n of def.get(reihe.pop()) || [])
            stammLib.wandere(n, (k) => {
                const w = k.type === "Identifier" ? k.name : k.type === "Literal" && typeof k.value === "string" ? k.value : null;
                if (w && def.has(w) && !wuchs.has(w)) (wuchs.add(w), reihe.push(w));
            });
    const draussen = [...beruehrt].filter((n) => !wuchs.has(n));
    if (draussen.length) return { arten: null, grund: `${draussen.slice(0, 4).join(", ")} liegt außerhalb des Wuchses` };
    // (3) der Wuchs am Stand gegen den Wuchs im Baum
    const fallArten = [...new Set(cases().map((c) => c.presetId))];
    const abdruck = (sb) => {
        const P = vm.runInContext("PRESETS", sb);
        const core = sb.__phytoCore;
        const aus = {};
        for (const id of fallArten) {
            const pre = P[id];
            if (!pre || pre.panel === "rock") continue;
            const teile = [];
            for (const c of cases().filter((x) => x.presetId === id && x.season === "summer"))
                try {
                    teile.push(pre.kind === "tree" || pre.kind === "shrub" ? sb.skelettDerGestalt(id, c.seed, c.lod) : core.treeParams(pre.s, c.seed, c.lod, pre)); // prettier-ignore
                } catch (e) {
                    teile.push("wirft"); // (die Ableitung gilt der Art nicht — der Text ihres Wurfs ist kein Wuchs)
                }
            aus[id] = stammLib.sha(JSON.stringify(teile));
        }
        return aus;
    };
    const jetzt = abdruck(fadenScope(["phyto-core.js", "foundry-core.js"]));
    const QT = require("./lib/welt-boot.cjs");
    const alt = (() => {
        const sb = { console, Math, performance: { now: () => Date.now() }, setTimeout, clearTimeout };
        sb.self = sb.globalThis = sb.window = sb;
        sb.THREE = QT.ENGINE_THREE();
        vm.createContext(sb);
        for (const f of quellen) {
            let t;
            try {
                t = git("show", `${basis}:${f}`);
            } catch {
                t = ausDatei(path.join(ROOT, f));
            }
            vm.runInContext(t, sb, { filename: f });
        }
        return abdruck(sb);
    })();
    const arten = new Set([...zeilenArten].filter((a) => fallArten.includes(a)));
    for (const a of Object.keys(jetzt)) if (jetzt[a] !== alt[a]) arten.add(a);
    return { arten, grund: `Wuchs am Stand ${basis} ↔ Baum (${[...beruehrt].slice(0, 5).join(", ")}${beruehrt.size > 5 ? ", …" : ""}${zeilenArten.size ? `; PRESETS ${[...zeilenArten].join(", ")}` : ""})` }; // prettier-ignore
}

hauptLauf(async () => {
    if (process.env.MINT_NUR_DATEN === "1") return nurDaten();
    const folgt = process.env.MINT_FOLGT === "1" && process.env.MINT_FORCE === "1" ? mintFolgt() : null;
    if (folgt) {
        const n = folgt.arten ? folgt.arten.size : "alle";
        console.log(`MINT FOLGT: ${n === "alle" ? "alle Arten" : `${n} Arten${n ? ` (${[...folgt.arten].join(", ")})` : ""}`} — ${folgt.grund}`); // prettier-ignore
        if (process.env.MINT_FOLGT_PROBE === "1") process.exit(0);
        if (folgt.arten && !folgt.arten.size) return nurDaten();
    }
    fs.mkdirSync(DIR, { recursive: true });
    const existing = fs.readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "manifest.json");
    if (existing.length && !process.env.MINT_FORCE) {
        console.error(`❌ ${existing.length} Goldens existieren bereits in ${path.relative(process.cwd(), DIR)}.`);
        console.error("   Die Goldens sind EINGEFROREN (NIE regenerieren). MINT_FORCE=1 nur mit Absicht.");
        process.exit(1);
    }
    const CASES = folgt && folgt.arten ? cases().filter((c) => folgt.arten.has(c.presetId)) : cases();
    const t0 = Date.now();
    console.log(`Münze ${CASES.length} Goldens (der Kanal der Brücke im Node-vm) …`);
    // der Mint, der dem Schnitt folgt, schreibt nur seine Fälle ins Manifest: die übrigen tragen ihr Golden
    const manifest = folgt && folgt.arten ? jsonLesen(path.join(DIR, "manifest.json")) : { cv: 1, mintedCases: CASES.length, files: {} };
    // DER MINT BAUT IM FADEN OHNE BROWSER (phyto1 6.12.): bis hier startete er einen eigenen Browser-Worker — an jedem Gerät mit offener
    // Welt fiel er an der Schranke der zweiten Welt (welt-boot `zweiteWeltUrteil`, `kopf phyto` nach 126 s mit 0 Goldens). Derselbe
    // Kanal der Brücke (`kanalImVm`, dieselben Dateien wie der Faden) baut jeden Fall; gemessen am 6.12. an den Goldens, die der Schnitt
    // nicht erreicht (kiefer · fichte · weide, je 2 Samen × L0–L2 × Sommer/Winter): 36 von 36 byte-gleich mit dem Browser. Der Richter
    // bleibt gate:asset-contract im Browser der CI — weicht der vm je in einer Transzendente ab, fällt er dort laut am Fall.
    const kanal = kanalImVm();
    // Die drei Daten-Kanäle einfrieren (reine Daten, JSON — der Vertrag normiert sie); der EINE Umschlag (get-book) trägt sie.
    const bookReply = kanal({ type: "get-book" });
    for (const [field, key] of DATEN_KANAELE) {
        const json = JSON.stringify(bookReply[field]);
        fs.writeFileSync(path.join(DIR, key + ".json"), json + "\n");
        manifest.files[key + ".json"] = stammLib.sha(json);
    }
    // die Puffer wie die Seite des Workers sie reicht (`__build`: je Attribut itemSize + Bytes, der Index) — der Fingerabdruck liest nur sie
    const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString("base64");
    const sommerVon = {};
    for (const c of CASES) {
        const a = kanal(Object.assign({ type: "build-asset" }, c)) || {};
        if (!a.meshes || !a.meshes.length) throw new Error(`0 Meshes: ${fileFor(c)}`);
        const roh = a.meshes.map((m) => {
            const out = { kind: m.kind, mat: m.mat, attrs: {} };
            if (m.teil !== undefined) out.teil = m.teil;
            for (const k of Object.keys(m)) if (m[k] && m[k].array && m[k].itemSize) out.attrs[k] = { itemSize: m[k].itemSize, b64: b64(m[k].array) };
            if (m.index) out.index = b64(m.index);
            return out;
        });
        const meshes = fingerprintMeshes(roh); // byte-exakter Fingerabdruck (sha256/Puffer), nicht die Rohdaten
        const voll = { cv: 1, presetId: a.presetId, seed: a.seed, lod: a.lod, meshes };
        const f = fileFor(c);
        // der Winter trägt jedes Mesh seines Sommers als Index (asset-worker-harness `winterAufSommer`; Sommer zuerst gemünzt)
        const sommer = c.season === "winter" ? sommerVon[fileFor(Object.assign({}, c, { season: "summer" }))] : null;
        const rec = sommer ? winterAufSommer(voll, sommer) : voll;
        if (c.season === "summer") sommerVon[f] = voll;
        const json = JSON.stringify(rec);
        fs.writeFileSync(path.join(DIR, f), json + "\n");
        manifest.files[f] = stammLib.sha(json);
        const verts = meshes.reduce((s, m) => s + (m.attrs.position ? (m.attrs.position.bytes / 12) | 0 : 0), 0);
        console.log(`  ✔ ${f}  (${meshes.length} Meshes, ~${verts} Verts)`);
    }
    jsonSchreiben(path.join(DIR, "manifest.json"), manifest, 2, "\n");
    console.log(
        `✅ ${CASES.length}${folgt && folgt.arten ? ` von ${cases().length}` : ""} Goldens + 3 Daten-Kanäle + manifest.json gemünzt → ${path.relative(process.cwd(), DIR)} (${((Date.now() - t0) / 1000).toFixed(1)} s)`
    );
    console.log("   EINGEFROREN. Ab jetzt richtet gate:asset-contract gegen diese Bytes.");
    process.exit(0);
});
