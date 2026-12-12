// diag-vehicle-contract.cjs — ASSET-VERTRAG v3 (Fahrzeuge): der Byte-Beweis
// für vehicle-core.js buildInstance (Studio-Vertrag B2, docs/studio-vertrag.md).
// Läuft DIREKT in Node (Gesetzbuch-Gate ohne Browser): vehicle-core braucht
// nur THREE-Geometrie/Material-Klassen — das vendorte r128-UMD lädt in Node,
// kein Browser, keine swiftshader-Fragilität.
//
// Fingerabdruck je Fall (rezeptId × seed × lod): sha256 über den kanonischen
// Byte-Strom der gebauten Gruppe in traverse-Reihenfolge — je Objekt mit
// Geometrie: Typ · matrixWorld (Float64-Bytes) · Material-Signatur (Farbe/
// roughness/metalness/opacity) · alle Attribute (Name sortiert, itemSize +
// rohe Puffer-Bytes) · Index. Ein einziges abweichendes Byte kippt den Hash.
//
// SEED-INVARIANZ (cv:3, dokumentiert in spec/asset-contract/v3/CONTRACT.md):
// das Garage-Studio trägt keinen stochastischen Term — derselbe Bauplan bei
// seed 7 und 12345 ist byte-gleich. Das wird hier ALS Invariante geprüft: wer
// Seed-Variation einführt, bricht bewusst die Goldens (Re-Mint-Entscheid).
//
// Goldens: spec/asset-contract/v3/golden/vehicles.json — EINGEFROREN
// (Taille-Disziplin), gemintet NUR wenn die Datei fehlt (oder MINT_FORCE=1).
// SELBST-TEST: ein in-memory korrumpiertes Golden MUSS rot erkannt werden.
// PLATTFORM-PROBE (Integration W5; S1 Wände: alle Transzendenten, scripts/lib/plattform-probe.cjs): Math.pow ±1 ULP
// kippt kein Byte — die Goldens tragen unter Node 22 (CI) und Node 24 (lokal) dieselben Bytes; sin/cos/atan2/hypot
// erreichen die Bytes (Float64-Matrizen, ungerastert) und stehen benannt in spec/asset-contract/plattform-ratsche.json.
//   node scripts/diag-vehicle-contract.cjs
const { fingerabdruck: fingerprint, goldenSelbsttest, vertragIst, goldenWand, kernProbe } = require("./lib/plattform-probe.cjs");

const { studioKern, pruefer, ROOT: root, path, fs, fadenScope } = require("./lib/welt-boot.cjs");
const { errs, check, wandEnde } = pruefer();
const VC = studioKern("vehicle-core.js", "__vehicleCore");

// ── Die eingefrorenen Fälle: Gattungen × Seeds × LODs (+ ov-Kultur-Kanal) ──
// Die Gattungen zählt der KERN auf (`GATTUNGEN`: seine Fahrzeug-Rezepte, dieselbe Liste, aus der der Verkehr wählt). Bis
// fahrzeug-gattungen stand hier eine Hand-Liste der fünf alten — der Transporter fuhr als sechste ohne Byte-Beweis, und die
// Wand blieb grün. Ein Rezept ohne Golden nennt die Golden-Wand beim Namen („fehlt im Golden“).
// VERTRAGS-AKT fahrzeug-gattungen: drei Fälle neu (transporter: zwei Saaten fein, Stufe 1), die siebzehn alten byte-gleich.
// VERTRAGS-AKT fahrzeug-gattung: sieben Fälle neu (boot und karren je zwei Saaten fein und Stufe 1, dazu das Boot auf
// welligem Wasser — der Eingang `welle` wählt das Spitzboot), die zwanzig alten byte-gleich.
const GATTUNGEN = [...VC.GATTUNGEN];
const SEEDS = [7, 12345];
const LODS = [0]; // kindStages.vehicle = [0, 1] — die feine Stufe je Seed; die Stufe 1 trägt je Gattung EINEN Fall (unten)
const CASES = [];
for (const g of GATTUNGEN) for (const s of SEEDS) for (const l of LODS) CASES.push({ rezeptId: g, seed: s, lod: l });
// DIE STUFE 1 (K43-2, Vertrags-Akt: fünf Fälle neu, die zwölf alten byte-gleich): derselbe Bau unter FAHRZEUG_DETAIL_1
for (const g of GATTUNGEN) CASES.push({ rezeptId: g, seed: 7, lod: 1 });
// ov-Kanal (CULTURES als Parameter-Override) — friert auch die Merge-Semantik ein
CASES.push({ rezeptId: "gt", seed: 7, lod: 0, ovKultur: "toro" });
CASES.push({ rezeptId: "supersport", seed: 7, lod: 0, ovKultur: "cavallo" });
CASES.push({ rezeptId: "boot", seed: 7, lod: 0, ovWelle: 0.5 });

function buildCase(c, K = VC) {
    return K.buildInstance(c.rezeptId, c.seed, c.lod, c.ovKultur ? K.CULTURES[c.ovKultur].fx : c.ovWelle ? { welle: c.ovWelle } : undefined);
}
function caseKey(c) {
    return `${c.rezeptId}-s${c.seed}-L${c.lod}${c.ovKultur ? "-ov_" + c.ovKultur : ""}${c.ovWelle ? "-welle" + c.ovWelle : ""}`;
}

// DIE TAFEL DER TEILE (Koordinator 6.12., „EINE Masse ohne THREE“): der Plan der Siedlung rechnet im Ort-Faden ohne Engine
// (fachwerk ortPlan → wendeRVon → exportDrive → carPhys, gespannLage, traegerLage, ladungForm); `teilKg` liest dort die Tafel
// (vehicle-core `TEIL_KG_TAFEL`). Je Wagen, den der Plan fahren kann (`teilKgFaelle`), wiegt der Kern hier mit Engine — die Tafel
// muss jede gewogene Zahl tragen und keine andere (MINT_FORCE, `werkbank kopf vehicle`: sie wird neu geprägt). Danach derselbe
// Kern in einem Faden ohne THREE (`fadenScope`, THREE gelöscht): je Fall dieselbe Masse und dasselbe Gespann wie mit Engine.
function tafelWand() {
    const T = VC.teilKgTafel;
    const roh = (K, f) => Object.assign({}, K.PRESETS[f.rezept].s, K.PRESETS[f.rezept].fx, f.ov || {});
    const ist = {},
        streit = [],
        mit = [];
    for (const f of T.faelle()) {
        T.buch(true);
        let d;
        try {
            d = VC.exportDrive(roh(VC, f), f.rezept);
        } finally {
            for (const [k, v] of Object.entries(T.buch(false))) {
                if (k in ist && ist[k] !== v) streit.push(k);
                ist[k] = v;
            }
        }
        mit.push([f, d]);
    }
    const soll = T.tafel(),
        anders = Object.keys(ist).filter((k) => soll[k] !== ist[k]),
        ueber = Object.keys(soll).filter((k) => !(k in ist));
    let gepraegt = false;
    if ((anders.length || ueber.length) && process.env.MINT_FORCE === "1" && !streit.length) {
        const datei = path.join(root, "vehicle-core.js"),
            alt = fs.readFileSync(datei, "utf8"),
            zeile = JSON.stringify(Object.fromEntries(Object.keys(ist).sort().map((k) => [k, ist[k]]))),
            neu = alt.replace(/^( {4}const TEIL_KG_TAFEL = Object\.freeze\()\{.*\}(\);)$/m, (_, a, b) => a + zeile + b);
        if (neu === alt) throw new Error("diag-vehicle-contract: die Zeile TEIL_KG_TAFEL steht nicht in vehicle-core.js");
        fs.writeFileSync(datei, neu);
        gepraegt = true;
        console.log(`  ◇ TAFEL DER TEILE neu geprägt: ${Object.keys(ist).length} Wagen (${anders.length} neu oder anders, ${ueber.length} entfallen)`);
    }
    check(
        `TAFEL DER TEILE: je Wagen des Plans (${T.faelle().length} Fälle, ${Object.keys(ist).length} Wagen aus Teilen) trägt die Tafel die Zahl des Baus`,
        !streit.length && (gepraegt || (!anders.length && !ueber.length)),
        !streit.length && !anders.length && !ueber.length
            ? undefined
            : streit.length
            ? `ein Schlüssel, zwei Zahlen (${streit.length}): Anspannung oder Huf tragen doch Teile — TEIL_KG_OHNE prüfen`
            : `${anders.length} fehlen oder weichen ab, ${ueber.length} entfallen — werkbank kopf vehicle prägt sie neu (MINT_FORCE=1)`
    );
    // derselbe Kern im Faden ohne Engine (frisch aus der Datei, die Tafel wie geprägt)
    const sb = fadenScope(["vehicle-core.js"]);
    delete sb.THREE;
    const VO = sb.__vehicleCore;
    let maxAbw = 0,
        wurf = null,
        gespann = 0,
        n = 0;
    for (const [f, d] of mit) {
        let o;
        try {
            o = VO.exportDrive(roh(VO, f), f.rezept);
        } catch (e) {
            wurf = wurf || `${f.rezept} ${JSON.stringify(f.ov)}: ${e.message}`;
            continue;
        }
        if (d.masseKg > 0) {
            n++;
            maxAbw = Math.max(maxAbw, Math.abs((o.masseKg || 0) - d.masseKg) / d.masseKg);
        }
        if ((d.gespann && d.gespann.zahl) !== (o.gespann && o.gespann.zahl)) gespann++;
    }
    check(
        `EINE MASSE OHNE THREE: ${n} Wagen des Plans wiegen im Faden ohne Engine wie mit ihr (größte Abweichung ${(maxAbw * 100).toFixed(3)} % ≤ 1 %), ${gespann} Gespanne anders`,
        !wurf && maxAbw <= 0.01 && gespann === 0,
        wurf ? "der Faden ohne THREE wirft: " + wurf : undefined
    );
}

(async function main() {
    console.log("=== ASSET-VERTRAG v3 — Fahrzeuge (vehicle-core.js buildInstance) ===");

    // 1) Alle Fälle bauen + fingerprinten (und Determinismus im Lauf: doppelt bauen).
    const actual = vertragIst(CASES, buildCase, check, caseKey);

    // 2) Seed-Semantik (cv:3, A76): die GEOMETRIE ist seed-invariant, AUSSER der deklarierten Saat-Achse des Einspurs
    //    (`einspurSaat`: Radstand, Lenkkopf, Sitz im Band der Klasse) — dort MUSS die Saat die Gestalt ändern, und ihr Nerv
    //    (`einspurSaatHaelt`) steht über den Saaten 1..8 still; provoziert (Radstand über dem Band, Lenkkopf 31°) feuert er.
    let seedInv = true,
        saatAchse = 0,
        saatGattungen = 0;
    const saatRisse = [];
    for (const g of GATTUNGEN) {
        const gleich =
            fingerprint(VC.buildInstance(g, 7, 0), true).sha256 ===
            fingerprint(VC.buildInstance(g, 12345, 0), true).sha256;
        if (VC.einspurSaatBand(g)) {
            saatGattungen++;
            if (!gleich) saatAchse++;
            for (let s = 1; s <= 8; s++) {
                const r = VC.buildInstance(g, s, 0).userData.saatRiss;
                if (r) saatRisse.push(r);
            }
        } else if (!gleich) seedInv = false;
    }
    check("Seed-Invarianz der Geometrie: seed 7 == seed 12345 je Gattung ohne Saat-Achse (kein stochastischer Term)", seedInv);
    check(`Saat-Achse des Einspurs: seed 7 ≠ seed 12345 in ${saatAchse} von ${saatGattungen} Gattungen`, saatGattungen > 0 && saatAchse === saatGattungen); // prettier-ignore
    check(`Nerv der Saat still über Saaten 1..8 je Einspur-Gattung (${saatRisse.length} Risse)`, saatRisse.length === 0, saatRisse.slice(0, 3).join(" · ") || undefined); // prettier-ignore
    {
        const zuLang = VC.einspurSaatHaelt("motorrad_supersport", Object.assign({}, VC.einspurSaat("motorrad_supersport", 1), { radstand: 1.6 })); // prettier-ignore
        const steil = VC.einspurSaatHaelt("motorrad_supersport", Object.assign({}, VC.einspurSaat("motorrad_supersport", 1), { lenkkopf: 31 })); // prettier-ignore
        check(`Nerv der Saat feuert provoziert (Radstand 1,6 m: ${zuLang ? "feuert" : "SCHWEIGT"} · Lenkkopf 31°: ${steil ? "feuert" : "SCHWEIGT"})`, !!zuLang && !!steil); // prettier-ignore
    }
    // 3) dass der ov-Kanal wirkt (jede der fünf Kulturen formt den GT anders), hält gate:charakter-achsen K — hier stand bis
    //    w12-fahrzeug-decke ein Zwilling an EINER Kultur (gt ≠ gt+toro)

    // 4) Goldens: einfrieren beim ersten Lauf, danach byte-exakt vergleichen.
    goldenWand(path.join(root, "spec/asset-contract/v3/golden/vehicles.json"), 3, actual, check, CASES.length);

    // 4a) DIE TAFEL DER TEILE und EINE MASSE OHNE THREE
    tafelWand();

    // 4b) PLATTFORM-PROBE: die Bytes hängen an keinem letzten Bit von Math.pow, die übrigen Transzendenten halten ihre
    //     Ratsche (je Lauf ein frisch geladener Kern — die Lack-Stoffe rechnen ihre Farbe beim ersten Bau). Alle Fälle:
    //     der Same wählt den Lack.
    await kernProbe("v3", "vehicle-core.js", "__vehicleCore", CASES, check, { bau: (K, c) => buildCase(c, K), schluessel: caseKey });

    // 5) SELBST-TEST — die Linse ist nicht vakuös: korrumpierte Goldens werden rot.
    // gegen das Ist selbst (S1 Wände): der Selbst-Test misst auch auf einem roten Stand, was er misst
    goldenSelbsttest(actual, check);

    wandEnde(errs, "der Fahrzeug-Asset-Vertrag steht: buildInstance ist deterministisch, die Geometrie seed-invariant ausser der Saat-Achse des Einspurs mit Band ihrer Quelle, die Goldens sind byte-exakt, der Selbst-Test beweist die Linse feuert.");
})();
