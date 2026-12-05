// mint-asset-goldens.cjs — P1: die Goldens des Asset-Vertrags v1 EINMALIG münzen (im Browser,
// die Produktions-Laufzeit ist die Wahrheit — node-V8 kann in Transzendenten abweichen).
// Die Goldens sind ab dem Münzen EINGEFROREN (Taille-Disziplin `spec/golden/v1`): dieses Skript
// VERWEIGERT das Überschreiben. Nur wenn der golden/-Ordner fehlt/leer ist, mintet es.
//
//   node scripts/mint-asset-goldens.cjs           # mintet, wenn leer
//   MINT_FORCE=1 node scripts/mint-asset-goldens.cjs   # bewusster Re-Mint (nur mit Absicht)
const { runWithWorker, kanalImVm, fingerprintMeshes, winterAufSommer, DATEN_KANAELE } = require("./lib/asset-worker-harness.cjs");
const { hauptLauf, ausDatei, path, fs, stammLib, jsonLesen, jsonSchreiben } = require("./lib/welt-boot.cjs");

const PORT = Number(process.env.MINT_PORT || 4541);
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

hauptLauf(async () => {
    if (process.env.MINT_NUR_DATEN === "1") return nurDaten();
    fs.mkdirSync(DIR, { recursive: true });
    const existing = fs.readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "manifest.json");
    if (existing.length && !process.env.MINT_FORCE) {
        console.error(`❌ ${existing.length} Goldens existieren bereits in ${path.relative(process.cwd(), DIR)}.`);
        console.error("   Die Goldens sind EINGEFROREN (NIE regenerieren). MINT_FORCE=1 nur mit Absicht.");
        process.exit(1);
    }
    const CASES = cases();
    console.log(`Münze ${CASES.length} Goldens (Browser-Worker, swiftshader) …`);
    const manifest = { cv: 1, mintedCases: CASES.length, files: {} };
    await runWithWorker(PORT, async ({ build, getData }) => {
        // Die drei Daten-Kanäle einfrieren (reine Daten, JSON — der Vertrag normiert sie).
        // SYNERGIE-WELLE — der EINE Umschlag (get-book) traegt die drei Payloads.
        const bookReply = await getData("get-book");
        for (const [field, key] of DATEN_KANAELE) {
            const body = bookReply[field];
            const json = JSON.stringify(body);
            fs.writeFileSync(path.join(DIR, key + ".json"), json + "\n");
            manifest.files[key + ".json"] = stammLib.sha(json);
        }
        const sommerVon = {};
        for (const c of CASES) {
            const a = await build(c);
            if (!a.meshes || !a.meshes.length) throw new Error(`0 Meshes: ${fileFor(c)}`);
            const meshes = fingerprintMeshes(a.meshes); // byte-exakter Fingerabdruck (sha256/Puffer), nicht die Rohdaten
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
    });
    jsonSchreiben(path.join(DIR, "manifest.json"), manifest, 2, "\n");
    console.log(
        `✅ ${CASES.length} Goldens + 3 Daten-Kanäle + manifest.json gemünzt → ${path.relative(process.cwd(), DIR)}`
    );
    console.log("   EINGEFROREN. Ab jetzt richtet gate:asset-contract gegen diese Bytes.");
    process.exit(0);
});
