// diag-asset-contract.cjs — P1 DAUER-GATE: jeder Produzent, der den Asset-Vertrag v1 spricht,
// MUSS die eingefrorenen Goldens byte-genau treffen. Bootet den Studio-Generator als Worker
// (die EINE Harness), baut jeden Golden-Fall neu, fingerabdruckt die Puffer (sha256 je Attribut,
// die geteilte fingerprintMeshes) und vergleicht sha256 + Byte-Länge + prüft das Schema (cv,
// Pflichtfelder). Dazu die drei Daten-Kanäle (recipes/world-params/render-config) gegen ihre
// eingefrorenen JSONs.
//
// GRÜN ⇒ der Vertrag hält, kein stiller Drift möglich. ROT ⇒ die erste Divergenz mit Ort
// (Datei · Mesh · Attribut) — eine benannte Änderung, keine Meinung.
//
//   npm run gate:asset-contract
const { runWithWorker, fingerprintMeshes, DATEN_KANAELE, ersteAbweichung, KLASSE, kanalImVm, gegenZeile, winterAufSommer, goldenAufloesen, goldenLesen } = require("./lib/asset-worker-harness.cjs"); // prettier-ignore
const { probeWand } = require("./lib/plattform-probe.cjs");
const { hauptLauf, wandEnde, jsonLesen, jsonSchreiben, jsonKlon, ausDatei, path, fs, studioKern, kernRequire, kernFamilien } = require("./lib/welt-boot.cjs");
const {
    dek,
    bildDeckung,
    bildLagen,
    bildAus,
    kroneAus,
    kartenSkaliert,
    kartenVervielfacht,
    schwebe,
    unterBoden,
} = require("./lib/kronen-linse.cjs");
require("../samen-core.js"); // der Samen-Baum vor jedem Kern (Welle SAMEN)
kernRequire("phyto-core.js"); // das Budget-Gesetz (budgetSippen · kerneVereinen) — dieselbe Datei wie Worker und Wirt
const PC = globalThis.__phytoCore;

const PORT = Number(process.env.CONTRACT_PORT || 4542);
const DIR = path.resolve(__dirname, "..", "spec", "asset-contract", "v1", "golden");
// DIE BILD-TAFEL (S3 pflanzen, Wand D): je Baum-Art × Same (Sommer) das Bild seiner L0 und seiner L1 JE BLICK-HEBUNG
// (Krone UND Rinde, kronen-linse bildAus/bildDeckung — Mittel der acht Azimute je Hebung 0°, 30°, 60° von unten;
// Raster-Kante `px` = L0-Höhe / 300 für beide Stufen) und seine Karte (die Studio-Karte aus der L1: Deckung der Mip 0,
// mittlere lineare Kronenfarbe der opaken Texel) — gebaut aus dem Ist ihres Stands (`node
// scripts/diag-asset-contract.cjs --tafel`; zuerst V18.536 auf 76c9624d, neu gemünzt im Vertrags-Akt K20: die Bäume
// tragen ihr Welt-Maß — Schaft und Schlankheit in Metern, die Karte rahmt den höheren Baum). Jede spätere Stufe deckt je Hebung 0,92–1,08 davon, jede Karte
// 0,92–1,08 bei ΔE76 ≤ 2.
const TAFEL_BILD = path.resolve(__dirname, "..", "spec", "asset-contract", "v1", "bild-tafel.json");
const TAFEL_STAND = "T2"; // der Stand der Tafel (zuerst V18.536, K20; T2: die Zeilen der Laubkronen, der Bestand trägt seine Krone hoch und schmal)
const BILD_BAND = [0.92, 1.08];
const GESTALT_BAND = [0.85, 1.15];
// Die Lagen-Kante: die Lagen je Pixel-Mitte sind ein Punkt-Maß, das Raster (Stufen-Höhe / 120) reicht.
const LAGEN_TEILER = 120;

function parseName(f) {
    // <preset>-s<seed>-L<lod>-<season>.json
    const m = f.match(/^(.+)-s(-?\d+)-L(\d+)-(\w+)\.json$/);
    if (!m) return null;
    return { presetId: m[1], seed: Number(m[2]), lod: Number(m[3]), season: m[4] };
}

const SCHEMA_ATTRS = ["position"]; // Pflicht-Attribut je Mesh
function schemaError(rec) {
    if (rec.cv !== 1) return "cv != 1";
    if (typeof rec.presetId !== "string") return "presetId fehlt";
    if (!Array.isArray(rec.meshes) || !rec.meshes.length) return "meshes leer";
    for (let i = 0; i < rec.meshes.length; i++) {
        const m = rec.meshes[i];
        if (typeof m.kind !== "string") return `Mesh${i}: kind fehlt`;
        if (!m.mat || typeof m.mat !== "object") return `Mesh${i}: mat fehlt`;
        if (!m.attrs) return `Mesh${i}: attrs fehlt`;
        for (const a of SCHEMA_ATTRS) if (!m.attrs[a] || !m.attrs[a].sha256) return `Mesh${i}: Attribut '${a}' fehlt`;
    }
    return null;
}

function meshDiff(tag, gold, live) {
    if (gold.length !== live.length) return `${tag}: Mesh-Zahl ${gold.length} vs ${live.length}`;
    for (let i = 0; i < gold.length; i++) {
        const a = gold[i],
            b = live[i];
        if (a.kind !== b.kind) return `${tag} Mesh${i}: kind ${a.kind} vs ${b.kind}`;
        // Der Schatten-Teil der Baum-L1 (S3): welches Teil wirft, ist Teil des Vertrags.
        if ((a.teil === undefined ? null : a.teil) !== (b.teil === undefined ? null : b.teil))
            return `${tag} Mesh${i}: teil ${a.teil} vs ${b.teil}`;
        if (JSON.stringify(a.mat || null) !== JSON.stringify(b.mat || null)) return `${tag} Mesh${i}: mat divergiert`;
        const keys = new Set([...Object.keys(a.attrs || {}), ...Object.keys(b.attrs || {})]);
        for (const k of keys) {
            const av = (a.attrs || {})[k],
                bv = (b.attrs || {})[k];
            if (!av || !bv) return `${tag} Mesh${i}: Attribut '${k}' nur auf einer Seite`;
            if (av.itemSize !== bv.itemSize) return `${tag} Mesh${i}.${k}: itemSize ${av.itemSize} vs ${bv.itemSize}`;
            if (av.bytes !== bv.bytes) return `${tag} Mesh${i}.${k}: Byte-Länge ${av.bytes} vs ${bv.bytes}`;
            if (av.sha256 !== bv.sha256)
                return `${tag} Mesh${i}.${k}: sha256-Divergenz`;
        }
        if (((a.index || null) !== null) !== ((b.index || null) !== null))
            return `${tag} Mesh${i}: index nur auf einer Seite`;
        if (a.index && a.index.sha256 !== b.index.sha256) return `${tag} Mesh${i}.index: sha256-Divergenz`;
    }
    return null;
}

/// DIE BUDGET-WAND — der KONSUM des Budgets (render-config lod.budget,
// Studio-Vertrag B2c), gelesen NACH dem Transport aus dem get-book-Umschlag:
//  (K) KOSTEN — jede gelieferte Gitter-Stufe jeder Art wird über die echte Brücke gebaut (alle Golden-Fälle,
//      jedes Rezept der Art bei Samen 7, wo kein Golden die Stufe trägt, und JEDE GESTALT DER WELT: die Samen
//      1..V aus budget.gestalten, mit denen der Host baut — W5) und gegen ihre Zeile gehalten:
//      Dreiecke ≤ tris, Draws (phyto-core budgetSippen = die Regel des Wirts, Stoff mit Seh-Klasse) ≤ draws. Rot nennt den
//      Täter: `tree[1] weide-s12345-L1-summer: 10204 Dreiecke > 10000`. Die Karten-Stufe (karte) ist kein
//      Gitter — ihre L2-Geometrie wird nicht geliefert (die Karten-Linse in gate:studio-vertrag hält das).
//  (A) STECKBRIEF — der gemalte EINE Blatt-Atlas passt in die deklarierten Kerne (Alpha>0 nie jenseits `kern`)
//      und seine Füllungen sind die deklarierten (±0,01): Breitblatt-Zellen und Wedel-Zelle (S3: der Nadel-Ast).
//  (D) DECKUNG — die gebaute L1-Krone bedeckt die L0-Krone desselben Baums im Band budget.tree[1].deckung, als
//      Verhältnis der BILD-DECKUNG (scripts/lib/kronen-linse.cjs, S7): die Silhouette gerastert in 24 Ansichten (acht
//      Azimute × Blick-Hebung 0°/30°/60° von unten), Karten mit der Alpha des EINEN Atlas — ein Pixel zählt einmal.
//      Die Flächen-Summe von gestern (mittlere Projektion nach Cauchy) sah keine Überlappung: sie meldete 0,99, das
//      Labor-Bild zeigte 0,76 (Prüfer W5, R3). Je Art × Same (Sommer; die Winter-Krone ist dieselbe Gestalt).
//  (S) SCHWEBE + BODEN — jede Karte einer Baum-L0 hängt an ihrer Rinde (oder an einer hängenden Karte: die Strähne ist
//      eine Kette), kein Laub liegt unter dem Boden der Vorlage (Prüfer W5, R1/R2: schwebende Nadel-Karten, Strähnen
//      ohne Peitsche und unter dem Boden-Rand). Rot nennt den Fall, die Zahl und eine Stelle.
// DIE FERN-WAND (S3 haus, docs/studio-vertrag.md N5): jede gebaute NUR-WURF-Stufe (B2c `nurWurf`) trägt den Beipack `__fern` in
// der EINEN Hüllen-Form — Teile box · keil · kapsel mit endlichen Zahlen auf dem Raster 2^-12, die First-Kante ±x/±z, der
// Walm in [0, 1], die Farbe je sichtbarem Teil, höchstens 24 Teile im Fernbild (rolle "sicht"/"beide" — der Welt-March läuft je
// Pixel über alle Teile seines Eintrags; "wurf"-Teile wirft nur die NUR-WURF-Stufe, das Tor 1110-9). Der Wirt bricht ohne sie
// (KERN-PFLICHT in `_archFoundryZiegel`); hier fällt der Bruch am Studio-Ausgang auf. null = die Form steht.
function huellenFormFehler(h) {
    const r = (x) => Number.isFinite(x) && Number.isInteger(x * 4096);
    const v3 = (a) => Array.isArray(a) && a.length === 3 && a.every(r);
    if (!h || typeof h !== "object") return "fehlt";
    if (!Number.isInteger(h.stufe)) return "ohne stufe";
    if (!Array.isArray(h.teile) || !h.teile.length) return "ohne teile";
    const imBild = h.teile.filter((t) => t && (t.rolle === "sicht" || t.rolle === "beide")).length;
    if (imBild > 24) return `${imBild} Teile im Fernbild > 24`;
    for (const t of h.teile) {
        if (!t || !["fest", "sicht", "wurf", "beide"].includes(t.rolle)) return "rolle";
        if (t.art === "box" || t.art === "keil") {
            if (!v3(t.c) || !v3(t.h)) return `${t.art} c/h nicht auf dem Raster`;
            if (t.art === "keil" && !["+x", "-x", "+z", "-z"].includes(t.first)) return `keil first ${t.first}`;
            if (t.walm != null && !(t.walm >= 0 && t.walm <= 1)) return `walm ${t.walm}`;
        } else if (t.art === "kapsel") {
            if (!v3(t.a) || !v3(t.b) || !(r(t.r) && t.r > 0)) return "kapsel a/b/r";
        } else return `art ${t.art}`;
        if (t.rolle !== "fest" && !v3(t.farbe)) return "farbe";
    }
    return null;
}
function fernUrteil(mess) {
    const out = [];
    for (const m of mess) {
        const f = huellenFormFehler(m.fern);
        if (f) out.push(`${m.fall}: __fern ${f}`);
    }
    return out;
}

// DIE HÖHE EINER GESTALT über dem Boden der Vorlage (Lagen, Schatten-Teil, Raster der Tafel): die höchste y-Lage ihrer Punkte
// über max(0, der tiefsten) — `ps` die Lagen-Reihen (xyz). Bis w21-laub-jahr-fern zählte jede Wand sie in eigener Schleife.
function hoeheVon(ps) {
    let lo = Infinity,
        hi = -Infinity;
    for (const p of ps)
        for (let i = 1; i < p.length; i += 3) {
            if (p[i] < lo) lo = p[i];
            if (p[i] > hi) hi = p[i];
        }
    return hi - Math.max(0, lo);
}
// Dreiecke und Draws einer gebauten Antwort — DIESELBE Regel wie Budget-Gesetz und Wirt (phyto-core budgetSippen:
// je Stoff × Attribut-Form ein Draw, jedes Flügel-Teil und jede Haut eines; Beipack ohne position zählt nicht).
function teileAus(meshes) {
    return (meshes || [])
        .filter((m) => m.attrs?.position)
        .map((m) => {
            const t = { kind: m.kind, mat: m.mat };
            for (const k of ["tuer", "joint", "teil", "welle"]) if (m[k]) t[k] = m[k];
            // in der Form des Kerns (die Antwort trägt sie): bis einheit-relief las die Linse jedes Attribut als Float32 —
            // der Verband je Ecke (Uint8) zerfiel zu einem Viertel seiner Ecken
            for (const k of Object.keys(m.attrs)) {
                const Form = /^(Ui|I)nt(8|16|32)Array$|^Float32Array$/.test(m.attrs[k].form) && globalThis[m.attrs[k].form];
                if (!Form) throw new Error(`teileAus: ${m.kind}.${k} reist ohne bekannte Form (${m.attrs[k].form})`);
                t[k] = { array: dek(m.attrs[k].b64, Form), itemSize: m.attrs[k].itemSize };
            }
            if (m.index) t.index = dek(m.index, Uint32Array);
            return t;
        });
}
function kosten(meshes) {
    const k = PC.budgetSippen(teileAus(meshes));
    return { tris: k.tris, draws: k.draws, bewegt: k.bewegt || 0 };
}
// DAS SEH-GESETZ an gelieferten Stufen (Integration W8): jeder Stoff trägt seine Seh-Klasse aus dem Gesetzbuch, und
// auch auf EINEN Draw gezwungen faltet nichts über die Grenze von Bindung × Seh-Klasse × Glimmen — der Ausgang bleibt
// über der Zeile und meldet den Bruch, statt das Auge in die Haut zu falten. Rot nennt Fall und Stoff.
const SEH_FAELLE = [
    ["mensch", 0], // Auge · Haut · Haar · Stoff
    ["wolf", 0], // das glimmende Auge · Hornhaut · Nase · Fell
    ["suv", 0], // Glas · Chrom · Lack · Gummi · Lichter
    ["alemannisch", 1], // Glas · Putz · Holz
    ["verkalkt", 0], // Metall · Stein · Leucht-Linien, je Flügel
];
const sehVon = (stoff) => {
    const m = /\|v:([a-z]+)/.exec(stoff || "");
    return m ? m[1] : null;
};
const glimmt = (stoff) => /\|e:/.test(stoff || "");
function sehKreuz(faltungen) {
    return faltungen
        .filter((f) => sehVon(f.von) !== sehVon(f.nach) || glimmt(f.von) !== glimmt(f.nach))
        .map((f) => `faltet über die Seh-Grenze ${f.von} → ${f.nach}`);
}
function sehUrteil(proben) {
    const v = [];
    for (const p of proben) {
        const ohne = p.teile.filter((t) => !PC.budgetSeh(t.mat));
        if (ohne.length) v.push(`${p.fall}: ${ohne.length} Stoffe ohne Seh-Klasse (${PC.budgetStoff(ohne[0].kind, ohne[0].mat)})`);
        const res = PC.budgetErzwingen(p.teile, { tris: 1e12, draws: 1 });
        v.push(...sehKreuz(res.bericht.faltungen).map((x) => `${p.fall}: ${x}`));
        const klassen = new Set(p.teile.map((t) => PC.budgetSeh(t.mat)));
        if (res.bericht.nachher.draws < klassen.size)
            v.push(`${p.fall}: auf ${res.bericht.nachher.draws} Draws gefaltet, trägt aber ${klassen.size} Seh-Klassen`);
    }
    return v;
}
// DER STEIN AUSSER DER ZEILE (E8.1) und DIE BEWEGTEN TEILE: gezählt wird über die EINE Zählung des Harness (`gegenZeile`) —
// die Dreiecke ohne die freien, die Draws ohne die bewegten (gegen `bewegt` der Zeile).
function kostenUrteil(messungen, budget) {
    const v = [];
    for (const mm of messungen) {
        const z = budget[mm.kind] && budget[mm.kind][mm.lod];
        if (!z) {
            v.push(`${mm.kind}[${mm.lod}] ${mm.fall}: keine Budget-Zeile`);
            continue;
        }
        if (z.karte) continue;
        const g = gegenZeile(mm);
        if (g.tris > z.tris) v.push(`${mm.kind}[${mm.lod}] ${mm.fall}: ${g.tris} Dreiecke > ${z.tris}`);
        if (g.draws > z.draws) v.push(`${mm.kind}[${mm.lod}] ${mm.fall}: ${g.draws} Draws > ${z.draws}`);
        if (g.bewegt > (z.bewegt | 0)) v.push(`${mm.kind}[${mm.lod}] ${mm.fall}: ${g.bewegt} bewegte Draws > ${z.bewegt | 0}`);
    }
    return v;
}
function steckbriefUrteil(atlas, breit, wedel, gross, weide) {
    const v = [];
    if (!breit || !(breit.kern > 0) || !(breit.fuellung > 0) || !(breit.zellen >= 1))
        return ["Steckbrief BLATT_ATLAS_BREIT fehlt"];
    if (!wedel || !(wedel.kern > 0) || !(wedel.fuellung > 0) || !Number.isInteger(wedel.zelle))
        return ["Steckbrief BLATT_ATLAS_WEDEL fehlt"];
    for (let c = 0; c < breit.zellen; c++)
        if (atlas.ext[c] > breit.kern)
            v.push(`Zelle ${c}: Alpha reicht bis ${atlas.ext[c].toFixed(4)} > kern ${breit.kern}`);
    const f = atlas.fill.slice(0, breit.zellen).reduce(addiere, 0) / breit.zellen;
    if (Math.abs(f - breit.fuellung) > 0.01)
        v.push(`Breitblatt-Füllung ${f.toFixed(4)} ≠ Steckbrief ${breit.fuellung}`);
    // Die Wedel-Zelle mit ihrem eigenen Kern, die Großblatt- und die Weiden-Zelle mit dem Kern der Baum-Zweige — je eine
    // eigene Füllung.
    for (const [name, z, kern] of [
        ["Wedel", wedel, wedel.kern],
        ["GROSS", gross, breit.kern],
        ["WEIDE", weide, breit.kern],
    ]) {
        if (!z || !Number.isInteger(z.zelle) || !(z.fuellung > 0)) {
            v.push(`Steckbrief BLATT_ATLAS_${name} fehlt`);
            continue;
        }
        if (atlas.ext[z.zelle] > kern)
            v.push(`${name}-Zelle ${z.zelle}: Alpha reicht bis ${atlas.ext[z.zelle].toFixed(4)} > kern ${kern}`);
        if (Math.abs(atlas.fill[z.zelle] - z.fuellung) > 0.01)
            v.push(`${name}-Füllung ${atlas.fill[z.zelle].toFixed(4)} ≠ Steckbrief ${z.fuellung}`);
    }
    return v;
}
// DIE GESTALTEN-WAND (S3, Studio-Vertrag B2c `gestalten`): V Gestalten je Art sind V verschiedene Individuen —
// die Welt zieht je Gestalt einen eigenen Körper (`_foundryVariantFor`, je Gestalt × Stufe × Teil ein Leaf und ein Befehl).
// Ein Rezept, dessen Bau den Samen nicht liest, trägt mit V ≥ 2 byte-gleiche Zwillinge als eigene Leaves (Genesis: zwei
// Drachentore = zwei Leaves, 43 Befehle, 8,67 MB). Die Wand baut je Art und Rezept mit V ≥ 2 JEDE Gestalt 1..V über die
// echte Brücke (die erste gelieferte Gitter-Stufe, der EINE Bau-Fingerabdruck `bauAbdruck`; die Zweit-Kerne aus dem Bau
// des Kosten-Zugs, kein Zweitbau) — V Gestalten müssen V verschiedene Abdrücke zeigen, jeder Zwilling ist ROT beim Namen
// („Gestalten-Lüge: vehicle-Rezept gt (8 von 16 verschieden: 1=9, …)").
// Eine Seed-Achse zu schaffen ist ein Re-Mint-Akt des Kerns, nie eine Zahl in der Zeile.
const SELBST_GESTALT = "drachentor"; // der Selbsttest: porta-Rezept, seed-invariant, mit V 2 MUSS es rot werden
const SELBST_ACHSE = "gt"; // der Selbsttest hinter Same 2: das Lack-Gesetz wiederholt sich nach V — mit V + 1 MUSS es rot werden
function gestaltenV(gestalten, preset) {
    const V = Number.isInteger(gestalten[preset]) && gestalten[preset] >= 1 ? gestalten[preset] : gestalten["*"];
    return Number.isInteger(V) && V >= 1 ? V : 0;
}
// abdruecke[preset] = { lod, h: [Abdruck von Same 1, Same 2, …] } — das Urteil liest die ersten V.
function gestaltenUrteil(abdruecke, gestalten, kernVon) {
    const v = [];
    for (const [preset, a] of Object.entries(abdruecke)) {
        const V = gestaltenV(gestalten, preset);
        if (V < 2) continue;
        const fehlt = [];
        for (let s = 1; s <= V; s++) if (!a.h[s - 1]) fehlt.push(s);
        if (fehlt.length) {
            v.push(`Gestalten: ${kernVon(preset)}-Rezept ${preset} ohne Abdruck für Same ${fehlt.join(", ")}`);
            continue;
        }
        const erste = new Map(),
            zwillinge = [];
        for (let s = 1; s <= V; s++) {
            const h = a.h[s - 1];
            if (erste.has(h)) zwillinge.push(`${erste.get(h)}=${s}`);
            else erste.set(h, s);
        }
        if (zwillinge.length)
            v.push(
                `Gestalten-Lüge: ${kernVon(preset)}-Rezept ${preset} (${erste.size} von ${V} verschieden: ` +
                    zwillinge.slice(0, 8).join(", ") +
                    (zwillinge.length > 8 ? ", …" : "") +
                    ")"
            );
    }
    return v;
}
// der Selbsttest: trägt das Rezept `preset` V Gestalten, nennt die Wand es eine Lüge? (`G` die Wand: abdruecke · gestalten · kernVon)
const luegtMit = (G, preset, V) =>
    gestaltenUrteil(G.abdruecke, { ...G.gestalten, [preset]: V }, G.kernVon).some((x) => x.startsWith(`Gestalten-Lüge: ${G.kernVon(preset)}-Rezept ${preset} (`)); // prettier-ignore

// Die Bild-Deckung eines Paars: L1 gegen L0 auf demselben Raster (Pixel-Kante = L0-Höhe / 300).
function deckungsWert(p, atlas) {
    const px = p.H / 300;
    return bildDeckung(p.l1, atlas, px).mittel / bildDeckung(p.l0, atlas, px).mittel;
}
function deckungsUrteil(paare, band, atlas) {
    const v = [];
    for (const [k, p] of Object.entries(paare)) {
        if (!p.l0 || !p.l1 || !p.l0.length || !p.l1.length) continue;
        const d = deckungsWert(p, atlas);
        p.deckung = d;
        if (d < band[0] || d > band[1])
            v.push(`${k} (${p.art}): L1 deckt ${d.toFixed(2)}x L0, Band [${band.join(", ")}]`);
    }
    return v;
}

// DIE KRONEN-KOSTEN (S3 pflanzen) — die Zeile war nur gegen die sättigende BINÄRE Deckung geeicht; jede Stufe
// trug Geometrie ohne Bild. Drei Wände je Baum-Art × Gestalt (Goldens und jede Gestalt der Welt, Sommer):
//  (L) LAGEN — Quad-Lagen je Kronen-Pixel (kronen-linse bildLagen, 24 Ansichten) ≤ lod.budget.tree[Stufe].lagen;
//  (Q) QUOTE — gefallen (wuchs3, 5.12.): die L1 ist der Wuchs des Baums am Detail ihres größten Bilds (phyto-core
//      `wuchsAnfang`, verschachtelt in der L0, Hoppe 1996), ihre Kosten hält der Haushalt am Bild (`LOD_AUGE.haushalt`,
//      tree[1].tris) — die Quote 0,35 hielt die L1 als „Gerüst + Karten“ und schnitt Äste, die das Bild trug (6–14 px Sprung);
//  (D0) die L0 DECKT ihr Bild der Tafel: Bild-Deckung (Krone und Rinde) nachher/vorher ∈ [0,92; 1,08] gegen die Tafel.
// (L) und (Q) gelten Zeilen, die ihr Feld tragen (Pflicht ab dem Vertrags-Akt); (D0) gilt immer.
// DIE KRONE HAT EIN LAGEN-MASS (w10-lod): jede Stufe misst an tree[0].lagen — die Laub-L1 trägt die Krone der L0, Trauer und
// Nadel wählen ihre Peitschen und Wedel nach derselben Zahl.
// (R) DIE ARBEIT DES LAGEN-RASTERS (w28-ankunft-faden): der Laub-Körper schätzt seine Krone im geschlossenen Kreis
// (foundry-core `__lagenWahl` → phyto-core `kronenLagen` → `quadLagen`, bis zu sieben Raster je Körper) — bis w28 fragte das
// Raster jedes Pixel im Rechteck jedes Dreiecks (Eiche-L1: 261 Proben je Dreieck für 96 Treffer, 6,2 CPU-s vor dem ersten
// Bild der GTX 1050). Das Gesetz: die Probe steht am RAND, das feste Innere einer Zeile zählt ohne sie — die Proben wachsen
// mit der Kante (√Treffer), nie mit der Fläche. Die Wand baut echte Laub-L1 im Faden (vm) und liest phyto-core
// `lagenZaehler`: Proben je Dreieck ÷ √(Treffer je Dreieck) ≤ RASTER_PROBEN_JE_KANTE (gemessen 6,7–7,5; das Innere je Pixel
// 12,7; das ganze Rechteck 26,6). Rot nennt den Fall, die Zahl und die Klasse des Täters.
const RASTER_PROBEN_JE_KANTE = 9;
const RASTER_FAELLE = [
    ["eiche", 1],
    ["birke", 2],
];
const RASTER_MUTANTEN = {
    rechteck: ["if (!(Math.abs(fl) >= splitter) || fl - fl !== 0) {", "if (true) {"],
    innen: ["let innen = cl <= cr;", "let innen = false;"],
};
function rasterMass(quellen) {
    const kanal = kanalImVm(quellen);
    kanal({ type: "get-book" });
    return RASTER_FAELLE.map(([presetId, seed]) => {
        const PCv = kanal.kern("__phytoCore");
        if (!PCv || typeof PCv.lagenZaehler !== "function") return { fall: `${presetId}-s${seed}-L1`, fehlt: "lagenZaehler" };
        PCv.lagenZaehler(true);
        const a = kanal({ type: "build-asset", presetId, seed, lod: 1 });
        return Object.assign({ fall: `${presetId}-s${seed}-L1`, teile: a && a.meshes ? a.meshes.length : 0 }, PCv.lagenZaehler(true));
    });
}
// (LB) DER LEBENSLAUF DES BAUMS (karte2.leben.pflanzen.lebenslauf#2, rein im vm — `--lebenslauf` fährt sie allein): die Gestalt
// folgt dem Alter (phyto-core `baumLebenslauf` · `lebenslaufForm` · die Borke in buildTubeGesetz). Je Art derselbe Same bei
// 1 · 10 · 50 · 150 Jahren (ov `alter` = R(A) ihrer Ertragstafel, `forestErtragKurve`), gelesen am Gewachsenen: das Skelett
// (`skelettDerGestalt`: Kronenbreite ÷ Höhe über acht Azimute der Blatt-Anker, Kronenansatz = tiefstes Blatt ÷ Höhe), die Borke an
// der echten Röhre (foundry `buildTube` am geraden Stamm-Stück mit dem P des Baums: je Ring (p90 − p10) ÷ p50 des Radius) und die
// Dreiecke der L0 und L1 gegen ihre Zeile. Die Bänder: BREITE ÷ Höhe wächst mit dem Alter, 150 a ≥ LB_BAND.breite × 10 a (Kronen-⌀
// ∝ BHD, Demchik et al. 2017; H ∝ BHD^⅔, McMahon 1973 → B/H ∝ √R, für die vier Arten 2,1–2,5); der ANSATZ der Jugend ≤
// LB_BAND.jung der Höhe (die Krone reicht zum Grund), steigt mit dem Alter, die Buche im Alter 100 im Band der astfreien
// Schaftlänge 16 m bei 27–33 m (waldwissen.net); die BORKE des Keimlings (und der Eiche mit 10 a: sie reißt erst mit 15–30 a auf,
// Universität Göttingen) ≤ LB_BAND.glatt der Borke mit 150 a, die Buche bleibt glatt. Die Mutanten „verkleinerter Altbaum“ (die
// Form des Lebenslaufs fällt: der junge Baum ist der gewachsene im kleineren Maß) und „zeitlose Borke“ (die Borke ohne die Jahre)
// MÜSSEN an jeder ihrer Arten unter ihrem Namen rot werden, nur unter ihm.
const LB_ARTEN = ["eiche", "buche", "birke", "kiefer"];
const LB_JAHRE = [1, 10, 50, 150];
// DER STAMM WÄCHST MIT: der Schlankheitsgrad h/d fällt mit dem Alter — h/d ∝ R^−½ (H ∝ BHD^⅔, McMahon 1973; für die vier Arten
// mit 10 a 2,6–3,9 × dem mit 150 a), der Sämling unter der Ähnlichkeit (breiteMin): mit 10 a ≥ LB_BAND.stamm × mit 150 a; die Eiche
// im Bestand im Band des geschlossenen Walds (Forestry Commission: BHD 20 cm mit 50 a, 60 cm mit 150 a; die Höhe ihrer Tafel 10,8 m
// und 23,4 m → h/d 54 und 39, ± 25 %). DER WALD TRÄGT SEINE JAHRE (`waldAlterMass`): mindestens LB_BAND.wald der Darts mit Prägung,
// je Art höchstens drei Sätze (jung · die Vorlage · alt). Die Mutanten „der Stamm wächst nicht mit“ (der Schirm mit dem Blatt der
// Jugend, die Konifere ohne Alter) und „der Wald ohne Jahre“ (der Wirt prägt nur den Jungwuchs) fallen unter ihrem Namen.
const LB_WALD = ["baum_eiche", "baum_buche", "baum_birke", "baum_kiefer", "baum_fichte", "baum_tanne", "baum_erle"];
// DER SOLITÄR TRÄGT DEN STAMM OFFEN GEWACHSENER EICHEN (phyto-core STAMM_KRONE.frei): die Gestalt V+1 der Eiche (`solitaerGestalt`,
// `P.freistand`) mit LB_SOLITAER.jahre in der Welt (R × die Vorlage) — ihr BHD gegen den offen gewachsener Eichen (J. White, Forest
// Research, Woodland-Trust-Tafel: Umfang 185 · 248 · 310 cm mit 75 · 103 · 138 a → BHD 59 · 79 · 99 cm) binnen ± LB_SOLITAER.tol,
// h/d genannt. OFFEN (`LB_SOLITAER.offen`): 138 a — der Rest liegt in der Breite der Solitär-Krone, nicht im Stamm-Gesetz.
// Die Mutante „der Solitär trägt den Stamm des Bestands“ (kd statt frei) fällt unter ihrem Namen.
const LB_SOLITAER = { jahre: [75, 103, 138], bhdM: { 75: 0.589, 103: 0.789, 138: 0.987 }, tol: 0.25, offen: new Set([138]) };
const LB_BAND = { breite: 1.8, jung: 0.3, buche100: [0.48, 0.59], glatt: 0.6, bucheGlatt: 0.3, stamm: 1.8, eicheHd: { 50: [40, 68], 150: [29, 49] }, wald: 0.3, saetze: 3 }; // prettier-ignore
// Name → [[alt, neu] …, die Arten, die rot werden MÜSSEN, die Namen, die als Folge mitfallen DÜRFEN (der Stamm folgt der Krone)]
const LB_MUTANTEN = {
    "verkleinerter Altbaum": [[["if (lauf) schaft *= lebenslaufForm(segs, leaves, schirmNur, runMeta, lauf);", "if (lauf) schaft *= 1;"]], LB_ARTEN, ["der Stamm wächst nicht mit"]], // prettier-ignore
    "zeitlose Borke": [[["P.borke = baumLebenslauf(alter, P.lebensKurve).borke;", ""]], ["eiche", "birke", "kiefer"], []],
    "der Stamm wächst nicht mit": [[["P._ls * (P._jungBlatt || 1)", "P._ls"], [": trunkR * (lauf ? lauf.breite : 1);", ": trunkR;"]], LB_ARTEN, []], // prettier-ignore
    "der Wald ohne Jahre": [[], ["wald"], []],
    "der Solitär trägt den Stamm des Bestands": [[["(frei ? STAMM_KRONE.frei : STAMM_KRONE.kd)", "STAMM_KRONE.kd"]], ["eiche-frei"], []], // prettier-ignore
};
function lebenslaufMass(quellen, mitKosten, ohneJahre) {
    const kanal = kanalImVm(quellen);
    const buch = kanal({ type: "get-book" });
    const PCv = kanal.kern("__phytoCore"),
        skel = kanal.kern("skelettDerGestalt"),
        roehre = kanal.kern("buildTube"),
        T = kanal.kern("THREE");
    if (!PCv || typeof PCv.forestErtragKurve !== "function" || typeof skel !== "function" || typeof roehre !== "function")
        return { fehlt: "forestErtragKurve / skelettDerGestalt / buildTube im Faden" };
    const zeile = buch.renderConfig.lod.budget.tree;
    const gestalt = (art, jahre) => {
        const alter = PCv.forestErtragKurve(art).R(jahre);
        const s = skel(art, 1, 0, { alter });
        const L = s.nodes.leaves;
        let H = 0;
        for (const q of s.nodes.segs) H = Math.max(H, q.p0[1], q.p1[1]);
        for (const l of L) H = Math.max(H, l.pos[1]);
        let b = 0,
            y0 = H;
        for (let k = 0; k < 8; k++) {
            const [c, si] = [Math.cos((k / 8) * Math.PI), Math.sin((k / 8) * Math.PI)];
            let [lo, hi] = [Infinity, -Infinity];
            for (const l of L) ((lo = Math.min(lo, l.pos[0] * c + l.pos[2] * si)), (hi = Math.max(hi, l.pos[0] * c + l.pos[2] * si)));
            b += (hi - lo) / 8;
        }
        for (const l of L) y0 = Math.min(y0, l.pos[1]);
        // die Borke an der echten Röhre: ein gerades Stamm-Stück (12 Ringe, Radius 5 % der Höhe) mit dem P dieses Baums
        const P = s.P,
            r0 = 0.05 * P.height,
            geos = [];
        const ringe = Array.from({ length: 12 }, (_, i) => ({ c: [0, P.height * (0.05 + 0.02 * i), 0], r: r0, sway: 0, depth: 0 }));
        roehre(geos, ringe, P, new T.Color(P.barkA), new T.Color(P.barkB), r0, true, undefined, 0);
        const p = geos[0].attributes.position.array,
            je = new Map();
        for (let i = 0; i < p.length; i += 3) {
            const k = Math.round(p[i + 1] * 1e4);
            if (!je.has(k)) je.set(k, []);
            je.get(k).push(Math.hypot(p[i], p[i + 2]));
        }
        let [furche, n] = [0, 0];
        for (const v of je.values()) {
            if (v.length < 6) continue;
            v.sort((x, y) => x - y);
            const q = (f) => v[Math.floor(f * (v.length - 1))];
            ((furche += (q(0.9) - q(0.1)) / q(0.5)), n++);
        }
        // der Schlankheitsgrad h/d: die Höhe ÷ den Durchmesser des Stamms am Fuß (`trunkR` des Skeletts, der Stamm aus der Krone)
        const hd = H / (2 * s.nodes.trunkR);
        const g = { jahre, alter, breite: b / H, ansatz: y0 / H, hd, borke: furche / Math.max(1, n), glatt: P.barkType === "smooth" };
        if (mitKosten)
            g.tris = [0, 1].map((lod) => {
                const a = kanal({ type: "build-asset", presetId: art, seed: 1, lod, ov: { alter } });
                let t = 0;
                for (const m of (a && a.meshes) || []) {
                    if (!m.position) continue;
                    const ix = m.index && (m.index.array || m.index);
                    t += ix ? ix.length / 3 : (m.position.array || m.position).length / 9;
                }
                return Math.round(t);
            });
        return g;
    };
    return {
        zeile: [zeile[0].tris, zeile[1].tris],
        faelle: LB_ARTEN.map((art) => ({ art, reihe: LB_JAHRE.map((j) => gestalt(art, j)), hundert: art === "buche" ? gestalt(art, 100) : null })),
        wald: waldAlterMass(PCv, ohneJahre),
        solitaer: solitaerMass(PCv, skel, kanal.kern("__gestaltenArt")),
    };
}
// der Solitär der Eiche je Alter in der Welt: H und BHD in Metern (R × die Vorlage × Welt-Skala), h/d
function solitaerMass(PCv, skel, gestalten) {
    const T = PCv.solitaerGestalt("tree", gestalten("eiche"));
    const K = PCv.forestErtragKurve("eiche");
    return LB_SOLITAER.jahre.map((jahre) => {
        const alter = K.R(jahre);
        const s = skel("eiche", T, 0, { alter });
        let H = 0;
        for (const q of s.nodes.segs) H = Math.max(H, q.p0[1], q.p1[1]);
        for (const l of s.nodes.leaves) H = Math.max(H, l.pos[1]);
        const m = alter * (s.P.weltSkala || 0);
        return { jahre, frei: s.P.freistand === 1, hM: H * m, bhdM: 2 * s.nodes.trunkR * m, hd: H / (2 * s.nodes.trunkR) };
    });
}
// DER WALD TRÄGT SEINE JAHRE: der Wirt (`_waldDartSetzen` des Stamms, sein Eintrag in die Schlange des Walds) an Darts jeder Art mit
// Tafel, deren Größe die Phase u ∈ [0, 1] des Flecks trägt (`forestErtragGroesse`, das Mosaik der Bestandsalter) — gezählt die
// Einträge mit Prägung (`studioOv.alter`, die Stufe des Alters) und die Sätze je Art. `ohneJahre`: die Mutante (der Wirt prägt nur den
// Jungwuchs, wie bis lebenslauf#2).
function waldAlterMass(PCv, ohneJahre) {
    const AR = KLASSE.AnazhRealm,
        proto = AR.prototype;
    const fang = [];
    const wirt = Object.assign(Object.create(proto), {
        state: { worldMeta: { seed: 1 } },
        _saat: () => 1,
        _treeVariantIndexFor: () => 0,
        _enqueueVegetationSpawn: (sp, pos, opts) => fang.push({ sp, ov: opts.studioOv }),
    });
    if (ohneJahre) wirt._waldPraegung = (d, alter) => (alter < 1 ? { alter } : undefined);
    const vor = globalThis.__phytoCore;
    globalThis.__phytoCore = PCv;
    try {
        for (const sp of LB_WALD)
            for (let i = 0; i <= 20; i++) proto._waldDartSetzen.call(wirt, { sp, s: PCv.forestErtragGroesse(sp, i / 20), x: i, z: 0, surfaceY: 0, seed: i + 1, rotY: 0 }, 1); // prettier-ignore
    } finally {
        globalThis.__phytoCore = vor;
    }
    const saetze = {};
    for (const f of fang) (saetze[f.sp] || (saetze[f.sp] = new Set())).add(f.ov ? f.ov.alter : 1);
    return { n: fang.length, mitJahren: fang.filter((f) => f.ov && f.ov.alter > 0).length, saetze: Object.fromEntries(Object.entries(saetze).map(([k, v]) => [k, v.size])) }; // prettier-ignore
}
function lebenslaufUrteil(M) {
    if (M.fehlt) return [{ name: "kern", art: "-", wort: M.fehlt }];
    const v = [];
    const zahl = (r, k) => r.map((x) => x[k].toFixed(3)).join(" · ");
    for (const f of M.faelle) {
        const r = f.reihe,
            [jung, zehn, , alt] = r,
            steigt = (k) => r.every((x, i) => i === 0 || x[k] >= r[i - 1][k] - 0.005);
        const krone = [];
        if (!(alt.breite >= LB_BAND.breite * zehn.breite) || !steigt("breite"))
            krone.push(`Kronenbreite ÷ Höhe bei ${LB_JAHRE.join("/")} a ${zahl(r, "breite")} (150 a ≥ ${LB_BAND.breite} × 10 a, steigend)`);
        if (!(zehn.ansatz <= LB_BAND.jung) || !steigt("ansatz"))
            krone.push(`Kronenansatz ÷ Höhe ${zahl(r, "ansatz")} (10 a ≤ ${LB_BAND.jung}, steigend)`);
        if (f.hundert && !(f.hundert.ansatz >= LB_BAND.buche100[0] && f.hundert.ansatz <= LB_BAND.buche100[1]))
            krone.push(`Kronenansatz mit 100 a ${f.hundert.ansatz.toFixed(3)}, Band [${LB_BAND.buche100.join(", ")}] (waldwissen: 16 m astfrei bei 27–33 m)`);
        if (krone.length)
            v.push({ name: "verkleinerter Altbaum", art: f.art, wort: `${f.art}-s1-L0: ${krone.join("; ")} — die Gestalt folgt dem Alter nicht (Täter: lebenslaufForm in growSkeleton, phyto-core baumLebenslauf)` }); // prettier-ignore
        const borke = alt.glatt
            ? alt.borke <= LB_BAND.bucheGlatt
            : jung.borke <= LB_BAND.glatt * alt.borke && (f.art !== "eiche" || zehn.borke <= LB_BAND.glatt * alt.borke);
        if (!borke)
            v.push({ name: "zeitlose Borke", art: f.art, wort: `${f.art}-s1-L0: Furchen-Tiefe der Röhre bei ${LB_JAHRE.join("/")} a ${zahl(r, "borke")} (${alt.glatt ? `glatt ≤ ${LB_BAND.bucheGlatt}` : `jung ≤ ${LB_BAND.glatt} × 150 a`}) — die Borke folgt den Jahren nicht (Täter: P.borke in treeParams, buildTubeGesetz)` }); // prettier-ignore
        const hdBand = f.art === "eiche" ? [50, 150].filter((j) => { const x = r.find((y) => y.jahre === j); return !(x.hd >= LB_BAND.eicheHd[j][0] && x.hd <= LB_BAND.eicheHd[j][1]); }) : []; // prettier-ignore
        if (!(zehn.hd >= LB_BAND.stamm * alt.hd) || hdBand.length)
            v.push({ name: "der Stamm wächst nicht mit", art: f.art, wort: `${f.art}-s1-L0: h/d bei ${LB_JAHRE.join("/")} a ${zahl(r, "hd")} (10 a ≥ ${LB_BAND.stamm} × 150 a${f.art === "eiche" ? `, 50 a in [${LB_BAND.eicheHd[50]}], 150 a in [${LB_BAND.eicheHd[150]}]` : ""}) — der Stamm folgt den Jahren nicht (Täter: stammR in growSkeleton, der Schirm der Jugend / die Konifere)` }); // prettier-ignore
        for (const x of r)
            if (x.tris)
                x.tris.forEach((t, lod) => {
                    if (t > M.zeile[lod]) v.push({ name: "Kosten", art: f.art, wort: `${f.art}-s1-L${lod} mit ${x.jahre} a: ${t} Dreiecke > ${M.zeile[lod]}` });
                });
    }
    const solitaerAus = (M.solitaer || []).filter((x) => !(x.frei && (LB_SOLITAER.offen.has(x.jahre) || Math.abs(x.bhdM / LB_SOLITAER.bhdM[x.jahre] - 1) <= LB_SOLITAER.tol))); // prettier-ignore
    if (solitaerAus.length)
        v.push({ name: "der Solitär trägt den Stamm des Bestands", art: "eiche-frei", wort: `eiche Solitär ${solitaerAus.map((x) => `mit ${x.jahre} a: ${x.frei ? "" : "KEIN Freistand · "}BHD ${(x.bhdM * 100).toFixed(0)} cm bei H ${x.hM.toFixed(1)} m (h/d ${x.hd.toFixed(1)}), offen gewachsene Eichen ${(LB_SOLITAER.bhdM[x.jahre] * 100).toFixed(0)} cm`).join("; ")} (± ${LB_SOLITAER.tol * 100} %, White) — der Stamm des Solitärs folgt nicht der Zahl offen gewachsener Eichen (Täter: STAMM_KRONE.frei in stammAusKrone)` }); // prettier-ignore
    const W = M.wald;
    const zuViele = Object.entries(W.saetze).filter(([, n]) => n > LB_BAND.saetze);
    if (!(W.mitJahren >= LB_BAND.wald * W.n) || zuViele.length)
        v.push({ name: "der Wald ohne Jahre", art: "wald", wort: `_waldDartSetzen an ${W.n} Darts (${LB_WALD.length} Arten × die Phase des Flecks): ${W.mitJahren} mit Prägung (≥ ${LB_BAND.wald} verlangt), Sätze je Art ${JSON.stringify(W.saetze)} (≤ ${LB_BAND.saetze}) — die Welt liest das Alter nicht (Täter: _waldPraegung im Stamm, phyto-core forestAlterStufe)` }); // prettier-ignore
    return v;
}
// DER EINE LESER DER KERNE (gate:source-probes, Quelltext-Wand): die Mutanten der Wände (R) und (LB) schneiden in den Text des
// phyto-core, die der Wand (Z) in den des foundry-core — je Kern ein Text
// — je Kern die Texte seiner Reihe (die Familien vor dem Kern, welt-boot `kernFamilien`: phyto-core.js mit phyto-*.js), je Datei; die
// Mutante schneidet in die Datei, die ihre Stelle trägt (`kernMutante`: [alt, neu]-Paare → die Quellen des Kanals, oder die Zahl der
// Stellen, wenn sie nicht genau einmal greift)
const _kernTexte = {};
function kernTexte(kern) {
    const d = kern + "-core.js";
    return _kernTexte[kern] || (_kernTexte[kern] = Object.fromEntries([...kernFamilien(d), d].map((f) => [f, ausDatei(path.join(__dirname, "..", f))]))); // prettier-ignore
}
function kernMutante(kern, paare) {
    const T = { ...kernTexte(kern) };
    const quellen = {};
    for (const [alt, neu] of paare) {
        const stellen = Object.values(T).reduce((n, t) => n + t.split(alt).length - 1, 0);
        if (stellen !== 1) return { stellen, alt };
        const d = Object.keys(T).find((k) => T[k].includes(alt));
        T[d] = quellen[d] = T[d].replace(alt, neu);
    }
    return { quellen };
}
function lebenslaufWand(fails) {
    const M = lebenslaufMass({}, true);
    const rot = lebenslaufUrteil(M);
    fails.push(...rot.map((x) => "Lebenslauf: " + x.wort));
    const lS = Object.entries(LB_MUTANTEN).map(([name, [paare, arten, auch]]) => {
        const mut = kernMutante("phyto", paare);
        if (!mut.quellen) return `${name}: die Mutante greift nicht (${mut.stellen} Stellen von „${mut.alt}“)`;
        const r = lebenslaufUrteil(lebenslaufMass(mut.quellen, false, name === "der Wald ohne Jahre"));
        const eigen = r.filter((x) => x.name === name);
        const ok = r.every((x) => x.name === name || auch.includes(x.name)) && arten.every((a) => eigen.some((x) => x.art === a)) && eigen.length === arten.length; // prettier-ignore
        return ok ? null : `${name}: rot als [${r.map((x) => x.name + "@" + x.art).join(",") || "—"}]`;
    });
    const lOk = lS.every((x) => x === null);
    console.log(
        `Lebenslauf-Wand (LB): ${(M.faelle || []).map((f) => `${f.art} B/H ${f.reihe.map((x) => x.breite.toFixed(2)).join("/")} Ansatz ${f.reihe.map((x) => x.ansatz.toFixed(2)).join("/")} Borke ${f.reihe.map((x) => x.borke.toFixed(2)).join("/")} h/d ${f.reihe.map((x) => x.hd.toFixed(0)).join("/")} L0 ${f.reihe.map((x) => (x.tris ? x.tris[0] : "-")).join("/")}${f.hundert ? ` Ansatz@100 ${f.hundert.ansatz.toFixed(2)}` : ""}`).join(" · ")} bei ${LB_JAHRE.join("/")} a · Solitär-Eiche ${(M.solitaer || []).map((x) => `${x.jahre} a BHD ${(x.bhdM * 100).toFixed(0)}/${(LB_SOLITAER.bhdM[x.jahre] * 100).toFixed(0)} cm h/d ${x.hd.toFixed(1)}${LB_SOLITAER.offen.has(x.jahre) ? " OFFEN" : ""}`).join(" · ")} · Wald ${M.wald ? `${M.wald.mitJahren}/${M.wald.n} Darts mit Jahren, Sätze ${JSON.stringify(M.wald.saetze)}` : "-"} · ` + // prettier-ignore
            `Selbsttest (${Object.keys(LB_MUTANTEN).join(" · ")}) ${lOk ? "✅" : "❌ " + lS.filter(Boolean).join(" · ")}`
    );
    if (!lOk) fails.push("Selbsttest der Lebenslauf-Wand feuert nicht");
}
// (Z) DER ZERFALL DES TOTHOLZES (leben.oeko.zerfall#3, rein im vm — `--zerfall` fährt sie allein): die Gestalt des toten Holzes
// ist eine Funktion seiner Jahre (foundry-core ZERFALL_GESETZ). Die Wand baut über den EINEN Kanal (`kanalImVm`) jeden Fall bei
// 0 · 10 · 40 Jahren (ov `jahre`, derselbe Same = derselbe Stamm) und liest das Gebaute: die Stufe des Gesetzes am Bezugs-Klima im
// Band der Quellen (Klasse 1 frisch, 2–3,5 nach 10 a, 4,5–5 nach 40 a — Herrmann et al. 2015 λ 0,054/a, Müller-Using & Bartsch
// 2009 Klasse 5 nach ~35 a) und monoton im Alter; die Moos-Ecken wachsen, der Rücken des liegenden Stamms sinkt, die Sämlinge
// (die Ecken in der Nadel-Farbe) fehlen frisch und stehen nach 40 a. Die Mutante „zeitloser Zerfall“ (die Klasse ohne die Jahre,
// der Stand vor zerfall#3) MUSS an jedem Fall unter ihrem Namen rot werden. DAS MOOS DER WURZEL folgt der Lage: auf den freien
// Wurzeln des Stumpfs (weiter als 0,6 m von der Achse — jenseits des Stumpfs —, an der Flanke ny < 0,3 oder fern der Oberfläche des
// Grunds |y| > 0,2 m) liegt nach 40 a kein Moos (≤ 2 % der Ecken); die Mutante „Wurzel-Moos ohne Lage“ (die Wurzel färbt wie der Stamm)
// MUSS am Stumpf unter ihrem Namen rot werden, nur dort.
const ZERFALL_FAELLE = [
    ["totstamm", 1],
    ["totstamm", 7],
    ["stumpf", 1],
];
const ZERFALL_JAHRE = [0, 10, 40];
const ZERFALL_BAND = { 0: [1, 1], 10: [2, 3.5], 40: [4.5, 5] };
const ZERFALL_WURZEL_FLANKE = 0.02;
// je Mutante: [alt, neu, wie viele Fälle rot werden]
const ZERFALL_MUTANTEN = {
    "zeitloser Zerfall": ["zerfallZeichen(zerfallStufe(P.jahre, P.klimaT, zerfallHolz(P.holz)))", "zerfallZeichen(zerfallStufe(12, P.klimaT, zerfallHolz(P.holz)))", ZERFALL_FAELLE.length],
    "Wurzel-Moos ohne Lage": ["__holzZerfall(wurzeln.geometry, Z, P._bphase, true)", "__holzZerfall(wurzeln.geometry, Z, P._bphase)", 1],
};
function zerfallMass(quellen) {
    const kanal = kanalImVm(quellen);
    kanal({ type: "get-book" });
    const stufe = kanal.kern("zerfallStufe"),
        farbe = kanal.kern("vegFarbe");
    if (typeof stufe !== "function" || typeof farbe !== "function") return { fehlt: "zerfallStufe/vegFarbe im Kern" };
    // die Farben des Sämlings (foundry-core `__saemling`: Nadel · Spitze · Stiel) — gezählt wird die Nadel, keine zählt als Holz
    const [nadel, ...saemFarben] = [0x3e6a2a, 0x5a8a34, 0x6a5038].map((h) => farbe(h));
    const gleich = (q, r, g, b) => Math.abs(r - q.r) + Math.abs(g - q.g) + Math.abs(b - q.b) < 1e-3;
    const faelle = ZERFALL_FAELLE.map(([presetId, seed]) => {
        const reihe = ZERFALL_JAHRE.map((jahre) => {
            const a = kanal({ type: "build-asset", presetId, seed, lod: 0, ov: { jahre } });
            let ecken = 0,
                moos = 0,
                saem = 0,
                ruecken = -Infinity,
                flanken = 0,
                flankenMoos = 0;
            for (const m of (a && a.meshes) || []) {
                if (!m.position || !m.color) continue;
                const p = m.position.array,
                    c = m.color.array,
                    nor = m.normal ? m.normal.array : null,
                    n = p.length / 3;
                for (let i = 0; i < n; i++) {
                    const r = c[i * 3],
                        g = c[i * 3 + 1],
                        b = c[i * 3 + 2];
                    if (gleich(nadel, r, g, b)) saem++;
                    if (gleich(nadel, r, g, b) || saemFarben.some((q) => gleich(q, r, g, b))) continue;
                    ecken++;
                    const istMoos = g > r * 1.05 && g > b * 1.25;
                    if (istMoos) moos++;
                    if (p[i * 3 + 1] > ruecken) ruecken = p[i * 3 + 1];
                    const fern = presetId === "stumpf" && Math.hypot(p[i * 3], p[i * 3 + 2]) > 0.6;
                    if (fern && nor && (nor[i * 3 + 1] < 0.3 || Math.abs(p[i * 3 + 1]) > 0.2)) {
                        flanken++;
                        if (istMoos) flankenMoos++;
                    }
                }
            }
            return { jahre, moos: ecken ? moos / ecken : 0, saem, ruecken, wurzelFlanke: flanken ? flankenMoos / flanken : 0 };
        });
        return { fall: `${presetId}-s${seed}-L0`, preset: presetId, reihe };
    });
    return { stufen: ZERFALL_JAHRE.map((j) => stufe(j, null, "buche")), faelle };
}
function zerfallUrteil(M) {
    if (M.fehlt) return [{ name: "kern", wort: M.fehlt }];
    const v = [];
    ZERFALL_JAHRE.forEach((j, i) => {
        const [a, b] = ZERFALL_BAND[j];
        if (!(M.stufen[i] >= a - 1e-9 && M.stufen[i] <= b + 1e-9)) v.push({ name: "band", wort: `die Stufe nach ${j} a ist ${M.stufen[i].toFixed(2)}, Band [${a}, ${b}]` }); // prettier-ignore
    });
    for (const f of M.faelle) {
        const r = f.reihe,
            zahl = (k, d = 2) => r.map((x) => x[k].toFixed(d)).join(" · ");
        const moosWaechst = r.every((x, i) => i === 0 || x.moos > r[i - 1].moos);
        const sinkt = f.preset !== "totstamm" || r.every((x, i) => i === 0 || x.ruecken < r[i - 1].ruecken);
        const saemlinge = r[0].saem === 0 && r[r.length - 1].saem > 0;
        if (!moosWaechst || !sinkt || !saemlinge)
            v.push({
                name: "zeitloser Zerfall",
                wort: `${f.fall}: bei ${ZERFALL_JAHRE.join("/")} a Moos ${zahl("moos")}${f.preset === "totstamm" ? `, Rücken ${zahl("ruecken")} m` : ""}, Sämlings-Ecken ${zahl("saem", 0)} — die Gestalt folgt den Jahren nicht (Täter: die Stufe in emitTotholz, foundry-core ZERFALL_GESETZ)`, // prettier-ignore
            });
        const wf = r[r.length - 1].wurzelFlanke;
        if (wf > ZERFALL_WURZEL_FLANKE)
            v.push({
                name: "Wurzel-Moos ohne Lage",
                wort: `${f.fall}: nach ${ZERFALL_JAHRE[ZERFALL_JAHRE.length - 1]} a tragen ${(wf * 100).toFixed(0)} % der freien Wurzel-Flanken Moos (≤ ${ZERFALL_WURZEL_FLANKE * 100} %) — das Moos der Wurzel folgt der Lage, nie der Klasse allein (Täter: __holzZerfall ohne wurzel in emitTotholz, foundry-core)`, // prettier-ignore
            });
    }
    return v;
}
function zerfallWand(fails) {
    const M = zerfallMass();
    const rot = zerfallUrteil(M);
    fails.push(...rot.map((x) => "Zerfall: " + x.wort));
    const zS = Object.entries(ZERFALL_MUTANTEN).map(([name, [alt, neu, soll]]) => {
        const mut = kernMutante("foundry", [[alt, neu]]);
        if (!mut.quellen) return `${name}: die Mutante greift nicht (${mut.stellen} Stellen)`;
        const r = zerfallUrteil(zerfallMass(mut.quellen));
        return r.length === soll && r.every((x) => x.name === name) ? null : `${name}: rot als [${r.map((x) => x.name).join(",") || "—"}]`; // prettier-ignore
    });
    const zOk = zS.every((x) => x === null);
    console.log(
        `Zerfall-Wand (Z): Stufe nach ${ZERFALL_JAHRE.join("/")} a ${(M.stufen || []).map((s) => s.toFixed(2)).join(" · ")} · ` +
            (M.faelle || []).map((f) => `${f.fall} Moos ${f.reihe.map((x) => x.moos.toFixed(2)).join("/")} Rücken ${f.reihe.map((x) => x.ruecken.toFixed(2)).join("/")} m Sämlings-Ecken ${f.reihe.map((x) => x.saem).join("/")} Wurzel-Flanken-Moos ${f.reihe[f.reihe.length - 1].wurzelFlanke.toFixed(2)}`).join(" · ") + // prettier-ignore
            ` · Selbsttest (${Object.keys(ZERFALL_MUTANTEN).join(" · ")}) ${zOk ? "✅" : "❌ " + zS.filter(Boolean).join(" · ")}`
    );
    if (!zOk) fails.push("Selbsttest der Zerfall-Wand feuert nicht");
    zerfallHolzWand(fails, kernQuelle);
}
// (Z2) DER ZERFALL JE HOLZART (leben.oeko.zerfall#3, rein im vm): die Klasse des Kerns (`zerfallStufe` an der Zeile von
// `zerfallHolz`) je Art und Alter liegt im Band der Quelle — die Klasse, die die kleinste und die größte gemessene Konstante k der
// Art gäben (Yatskov, Harmon & Krankina 2003, Can. J. For. Res. 33:1211, liegende Stämme), m = e^(−kt) gegen die Rest-Masse der
// Klasse 5 (die Buche nach 35 a, λ 0,054); dazu die Folge der Arten nach 20 a (die Birke vor der Buche vor Kiefer und Fichte vor
// der Lärche) und die Gruppe einer Art ohne eigene Messung (Eiche → laub, Tanne → nadel). Mutante „Holzart ohne Wirkung“: jede Art
// liest λ der Buche.
const ZERFALL_HOLZ_BAND = { birke: [0.042, 0.078], fichte: [0.026, 0.049], kiefer: [0.027, 0.044], laerche: [0.015, 0.031] };
const ZERFALL_HOLZ_JAHRE = [5, 20, 50];
const ZERFALL_HOLZ_MUTANTE = ["l = Z.holz[holz];", "l = Z.holz.buche;"];
function zerfallHolzMass(quellen) {
    const k = kanalImVm(quellen);
    const stufe = k.kern("zerfallStufe"),
        holz = k.kern("zerfallHolz");
    const mEnde = Math.exp(-0.054 * 35);
    const klasse = (t, kk) => 1 + 4 * Math.min(1, Math.max(0, (1 - Math.exp(-kk * t)) / (1 - mEnde)));
    const reihe = Object.entries(ZERFALL_HOLZ_BAND).map(([art, [lo, hi]]) => ({
        art,
        je: ZERFALL_HOLZ_JAHRE.map((t) => ({ t, k: stufe(t, null, holz(art)), band: [klasse(t, lo), klasse(t, hi)] })),
    }));
    const zwanzig = Object.fromEntries(["birke", "buche", "kiefer", "fichte", "laerche"].map((a) => [a, stufe(20, null, holz(a))]));
    return { reihe, zwanzig, gruppe: { eiche: holz("baum_eiche"), tanne: holz("tanne") } };
}
function zerfallHolzUrteil(M) {
    const v = [];
    for (const r of M.reihe)
        for (const x of r.je)
            if (!(x.k >= x.band[0] - 1e-9 && x.k <= x.band[1] + 1e-9))
                v.push({ name: "Holzart ohne Wirkung", wort: `${r.art} nach ${x.t} a Klasse ${x.k.toFixed(2)} außerhalb des Bands ${x.band.map((b) => b.toFixed(2)).join("–")}` }); // prettier-ignore
    const z = M.zwanzig;
    if (!(z.birke > z.buche && z.buche > z.kiefer && z.kiefer >= z.fichte && z.fichte > z.laerche))
        v.push({ name: "Holzart ohne Wirkung", wort: `die Folge nach 20 a bricht: ${Object.entries(z).map(([a, k]) => a + " " + k.toFixed(2)).join(" · ")}` }); // prettier-ignore
    if (M.gruppe.eiche !== "laub" || M.gruppe.tanne !== "nadel") v.push({ name: "Gruppe", wort: `Eiche → ${M.gruppe.eiche}, Tanne → ${M.gruppe.tanne}` });
    return v;
}
function zerfallHolzWand(fails, kernQuelle) {
    const M = zerfallHolzMass();
    fails.push(...zerfallHolzUrteil(M).map((x) => "Zerfall je Holzart: " + x.wort));
    const [alt, neu] = ZERFALL_HOLZ_MUTANTE;
    const greift = kernQuelle.split(alt).length === 2;
    const r = greift ? zerfallHolzUrteil(zerfallHolzMass({ "foundry-core.js": kernQuelle.replace(alt, neu) })) : [];
    const ok = greift && r.length > 0 && r.every((x) => x.name === "Holzart ohne Wirkung");
    console.log(
        `Zerfall-Wand je Holzart (Z2): ${M.reihe.map((r) => `${r.art} ${r.je.map((x) => x.k.toFixed(2)).join("/")}`).join(" · ")} bei ${ZERFALL_HOLZ_JAHRE.join("/")} a · nach 20 a ${Object.entries(M.zwanzig).map(([a, k]) => a + " " + k.toFixed(2)).join(" · ")} · ` + // prettier-ignore
            `Selbsttest (Holzart ohne Wirkung) ${ok ? "✅" : "❌ " + (greift ? "rot als [" + r.map((x) => x.name).join(",") + "]" : "die Mutante greift nicht")}` // prettier-ignore
    );
    if (!ok) fails.push("Selbsttest der Zerfall-Wand je Holzart feuert nicht");
}
function rasterUrteil(mess) {
    const v = [];
    for (const m of mess) {
        if (m.fehlt) v.push({ name: "zaehler", wort: `${m.fall}: phyto-core trägt kein ${m.fehlt}` });
        else if (!m.teile || !m.rufe || !m.dreiecke || !m.treffer)
            v.push({ name: "leer", wort: `${m.fall}: ${m.teile} Teile, ${m.rufe} Raster, ${m.dreiecke} Dreiecke, ${m.treffer} Treffer — die Sonde misst nichts` });
        else {
            const k = m.proben / m.dreiecke / Math.sqrt(m.treffer / m.dreiecke);
            m.k = k;
            if (k > RASTER_PROBEN_JE_KANTE) {
                const flaeche = m.proben >= 2 * m.treffer;
                v.push({
                    name: flaeche ? "rechteck" : "innen",
                    wort:
                        `${m.fall}: ${k.toFixed(1)} Proben je Kanten-Pixel > ${RASTER_PROBEN_JE_KANTE} (${(m.proben / m.dreiecke).toFixed(0)} Proben für ` +
                        `${(m.treffer / m.dreiecke).toFixed(0)} Treffer je Dreieck) — ` +
                        (flaeche ? "quadLagen fragt das ganze Rechteck jedes Dreiecks" : "quadLagen zählt das Innere jeder Zeile je Pixel"),
                });
            }
        }
    }
    return v;
}
function lagenUrteil(mess, budget) {
    const v = [];
    for (const m of mess) {
        const z = budget && budget.tree && budget.tree[0];
        if (!z || z.lagen == null) continue;
        if (m.quad > z.lagen) v.push(`tree[${m.lod}] ${m.fall}: ${m.quad.toFixed(1)} Lagen > ${z.lagen}`);
    }
    return v;
}
// (W) DER SCHATTEN-TEIL (S3, das EINE Wurf-Gesetz): je Baum-L1 genau ein Teil `teil: "schatten"` mit aDeckt, höchstens
// tree[1].wurf.tris Dreiecke, seine Karten auf höchstens tree[1].wurf.lagen Lagen.
function wurfUrteil(mess, budget) {
    const v = [];
    const w = budget && budget.tree && budget.tree[1] && budget.tree[1].wurf;
    for (const m of mess) {
        if (m.fehlt) {
            v.push(`${m.fall}: Schatten-Teil ohne ${m.fehlt}`);
            continue;
        }
        if (m.teile !== 1) v.push(`${m.fall}: ${m.teile} Schatten-Teile statt 1`);
        if (w && w.tris != null && m.tris > w.tris) v.push(`${m.fall}: Schatten-Teil ${m.tris} Dreiecke > ${w.tris}`);
        if (w && w.lagen != null && m.lagen > w.lagen) v.push(`${m.fall}: Schatten-Karten ${m.lagen.toFixed(1)} Lagen > ${w.lagen}`);
    }
    return v;
}
// (Z3) DAS LEUCHTEN JEDER LIEFERUNG TRÄGT SEIN DATUM (licht-eine-skala, Entscheid des Koordinators; rein — der Selbsttest
// füttert es): je gelieferter Fläche, die leuchtet (`mat.licht`, `mat.leucht` > 0 oder `mat.emissive`, foundry-bruecke.js
// `out.mat`), EINE Quelle —
//   licht      der Name eines Emitter-Datums: es steht im fachwerk `LICHT_GESETZ` und trägt seine leuchtende Fläche — die
//              Leuchtdichte `cdM2` (das Fenster) oder die Lichtstärke `cd` mit `glasStreu` (das Glas einer Leuchte, nacht-lichter);
//   leucht     ohne `unbeleuchtet`: das Leucht-Gesetz der Flamme (Wert = fachwerk `FEUER_LEUCHT_JE_LUMA`, cd/m² je Luma);
//   tor        `leucht` mit `unbeleuchtet` (Filigran · Saum · Scheibe) oder Emissiv (Rahmen-Glut · Tor-Beschläge) an der Art
//              Tor (`kind` gate) — die Klasse Erscheinung;
//   quelle     Emissiv der Seh-Klasse `glut`: die Lichter des Studios (die Zahl der Studio-Tafel in der Einheit der Welt);
//   rest       Emissiv der Seh-Klasse `auge`: der EINE Rest ohne Gesetz, das Tierauge (Rückstrahl, kein Strahler).
// Alles andere ist ROT beim Namen: Emissiv ohne Quellen-Datum außerhalb der Klasse.
// das Fachwerk über den EINEN Lader: vor ihm die Kerne, die es beim Namen liest (cores.manifest.json `liest`)
const FC = studioKern("fachwerk-core.js", "__fachwerkCore");
function leuchtUrteil(flaechen, fc = FC) {
    const zahl = { licht: 0, leucht: 0, tor: 0, quelle: 0, rest: 0 };
    const [roh, rest] = [[], new Map()];
    const em = (f) => `${f.emissive.map((x) => +(+x).toFixed(3)).join("/")} × ${f.emissiveIntensity == null ? 1 : f.emissiveIntensity}`;
    const wer = (f) => `${f.fall} (${f.art || "?"}) Stoff ${f.stoff || "?"} Seh ${f.seh || "—"}`;
    for (const f of flaechen) {
        // je Befund der Text mit seiner Lieferung; gebündelt wird je Befund ohne den Namen der Lieferung
        const rot = { push: (text) => roh.push({ text, fall: f.fall }) };
        const leucht = typeof f.leucht === "number" && f.leucht > 0;
        if (typeof f.licht === "string") {
            const D = fc.LICHT_GESETZ[f.licht];
            if (D && (D.cdM2 > 0 || (D.cd > 0 && D.glasStreu > 0))) zahl.licht++;
            else rot.push(`Emitter-Datum ohne Gesetz: ${wer(f)} trägt licht „${f.licht}" — ${D ? "die Zeile trägt weder cdM2 noch cd mit glasStreu" : "keine Zeile im fachwerk LICHT_GESETZ"}`); // prettier-ignore
        } else if (leucht && f.unbeleuchtet) {
            if (f.art === "gate") zahl.tor++;
            else rot.push(`Unbeleuchtetes außerhalb der Klasse: ${wer(f)} leuchtet ohne Licht-Antwort (leucht ${f.leucht}) — nur die Art Tor trägt Filigran, Saum und Scheibe`); // prettier-ignore
        } else if (leucht) {
            if (f.leucht === fc.FEUER_LEUCHT_JE_LUMA) zahl.leucht++;
            else rot.push(`Leucht-Gesetz ohne Quelle: ${wer(f)} leuchtet × ${f.leucht} (das Gesetz der Flamme trägt FEUER_LEUCHT_JE_LUMA ${fc.FEUER_LEUCHT_JE_LUMA})`); // prettier-ignore
        } else if (Array.isArray(f.emissive)) {
            if (f.seh === "glut") zahl.quelle++;
            else if (f.art === "gate") zahl.tor++;
            else if (f.seh === "auge") {
                zahl.rest++;
                rest.set(f.fall, (rest.get(f.fall) || 0) + 1);
            } else rot.push(`Emissiv ohne Quellen-Datum außerhalb der Klasse: ${f.fall} ${f.stoff || "?"} ${f.seh || "—"} ${em(f)} (Art ${f.art || "?"})`); // prettier-ignore
        }
    }
    const je = new Map();
    for (const { text, fall } of roh) {
        const schl = fall ? text.split(fall).join("…") : text;
        if (!je.has(schl)) je.set(schl, { text, faelle: new Set() });
        je.get(schl).faelle.add(fall);
    }
    const gebuendelt = [...je.values()].map((b) => (b.faelle.size > 1 ? `${b.text} (dieselbe Fläche an ${b.faelle.size} Lieferungen: ${[...b.faelle].slice(0, 6).join(", ")}${b.faelle.size > 6 ? " …" : ""})` : b.text)); // prettier-ignore
    return { rot: gebuendelt, flaechenRot: roh.length, zahl, rest };
}

// (J) DAS JAHR DER GESTALT (w21-laub-jahr-fern, rein — der Selbsttest füttert es): jede Baum-Gestalt (L0 und L1, die Quelle der
// Karte) trägt die Ecken ihres Phänotyps (`artPhaenotyp`): die Nadel keine Laub- oder Blüten-Ecke — sie steht im Jahr
// (SAISON_GESETZ: „Nadel 2 steht") —, eine Laub-Krone welche — sie fällt im Winter auf ihre Mitten. Ihre Leser: die Schale
// (`_foundrySchale`), `_foundryBuildMesh` (`ecken.jahr`), `_jahrLage` und der Bake der Karte (`_karteJahr`). Bis w21 trug der
// Wedel der Konifere Laub (Typ 1): Fichte, Tanne und Mammut standen im Winter nah kahl, ihre Karte voll.
const jahrUrteil = (mess) =>
    mess.filter((m) => (m.nadel ? m.laub : m.blatt && !m.laub)).map((m) => `Jahr: ${m.fall} ${m.nadel ? "Nadel fällt" : "Laub steht"} im Winter`);
// (J) DIE BLÜTE DER KÄTZCHENBLÜHER (jahreslauf#3, rein — der Selbsttest füttert es): jede Art, deren Blüte das PHAENO_GESETZ
// trägt (Hasel, Erle, Birke), trägt in jeder Stufe mit Kätzchen (phyto-core KAETZCHEN_GESETZ `teil`) Ecken vom Typ der Blüte —
// ihr Leser ist `_jahrLage` (`bluehImJahr` der Art) und der Bake der Karte. Bis jahreslauf#3 rechnete der Stoff die Blüte dieser
// Arten, aber 0 Ecken trugen sie (Hasel, Erle, Birke je L0 und L1: 0 Blüten-Ecken). `mess` [{ fall, rezept, art, bluete }],
// `kopplung` die Täter von phyto-core `kaetzchenKopplung`, `rezepte` die Rezepte mit Kätzchen → [Täter]
const bluetenUrteil = (mess, kopplung, rezepte) => [
    ...kopplung.map((x) => `Blüte: ${x}`),
    ...mess.filter((m) => !(m.bluete > 0)).map((m) => `Blüte: ${m.fall} trägt die Blüte der Art ${m.art} (PHAENO_GESETZ), aber keine Ecke der Blüte`),
    ...rezepte.filter((r) => !mess.some((m) => m.rezept === r)).map((r) => `Blüte: das Kätzchen von ${r} wurde nie gebaut — die Wand sieht es nicht`),
]; // prettier-ignore
// (Ä) DIE ÄHRE AM FUSS UND DER WIRT JEDER GESTALT (w26-winter-fichte-2, die Ecken des Jahrs): der Wirt (`_foundryBuildMesh` der
// geladenen Klasse) baut JEDE gelieferte Gestalt ohne Wurf — ein Wurf am Bau cacht nie, die Welt bestellt neu und wirft
// tausendfach —, und emitGrass gebiert den Anker jeder Ähre (Typ `halm`, aCenter y > 0) auf dem Fuß ihres Stängels (aCenter
// x/z einer Halm-Ecke mit y 0) in der Höhe einer Ecke dieses Halms (seiner Spitze). Bis w26-winter-fichte-2 trug die Ähre die
// Spitze, der Wirt suchte den Fuß je Lieferung per Float-Schlüssel (`halmAehrenFuss`) und warf am Schilf (Rohr und Rispe tragen
// Typ halm um ihre Achse): Fernwald 748 Fehler der Welt, der Zug z349 fiel an 12 Wänden. Eine zweite Verlegung über den
// geborenen Ankern findet keinen Schlüssel und bricht (die Mutante „Nachsuche"). → null oder der Täter des Baus `fall`
// Der Stub des Stoffs hält die Ecken fest, die der Wirt ihm reicht (`wirtEcken`, das Urteil (E) des Verbands liest sie).
let wirtEcken = null;
const WIRT = (t) => KLASSE.AnazhRealm.prototype._foundryBuildMesh.call({ _foundryTreeMaterial(_k, _m, _a, _b, _c, ecken) { wirtEcken = ecken; }, _haarAchse() {} }, t); // prettier-ignore
// die erste Ähren-Ecke (aCenter y > 0) von `t`, deren Anker keinen Schlüssel `s` einer Ecke am Boden (aCenter y 0) trifft
const ohneFuss = ({ position: { array: p }, aCenter: { array: c } }, s, an = new Set(Array.from(p, (y, i) => i % 3 == 1 && !(c[i] > 1e-4) && s(p, c, i - 1)))) => c.findIndex((y, i) => i % 3 == 1 && y > 1e-4 && !an.has(c.slice(i - 1, i + 2) + "")); // prettier-ignore
// (E) DAS ECK-FORMAT DER EINEN PIPE (w28-preis-ort, der Preis des Orts): jede gebaute Gestalt trägt Float32 nur in der Lage — die
// Normale in snorm8 × 4, die Farbe in half × 4 (`_eckForm`); Haut und Tuch des Leibs (`seh` haut · stoff) tragen die Normale in
// Float32, das Tuch-Gesetz liest sie dicht (koerper-core `_tuchBind`). Bis w28-preis-ort trug jede Gestalt beide in Float32: an der
// Mess-Wiese 15,1 von 40,9 MB Eck-Bytes. Die Mutante „Pipe in Float32" (der Wirt vor dem Schnitt) ist ROT beim Namen der Art.
// → null oder der Täter
function eckFormUrteil(fall, t, mesh) {
    const g = mesh && mesh.geometry;
    if (!g) return null;
    const tuch = !!(t.mat && (t.mat.seh === "haut" || t.mat.seh === "stoff"));
    const n = g.attributes.normal,
        c = g.attributes.color;
    // am Namen der Form, nie an instanceof: die Klasse lebt in ihrem eigenen Kontext (`ladeKlasse`), ihre Arrays in dessen Reich
    const form = (a) => a.array.constructor.name;
    const art = (a) => `${form(a)} × ${a.itemSize}`;
    if (n && !tuch && !(form(n) === "Int8Array" && n.normalized === true && n.itemSize === 4))
        return `${fall}: Normale der Art ${t.kind} in ${art(n)} statt snorm8 × 4`;
    if (c && !(form(c) === "Float16Array" && c.itemSize === 4))
        return `${fall}: Farbe der Art ${t.kind} in ${art(c)} statt half × 4`;
    return null;
}
// (E) DER VERBAND JE ECKE (einheit-relief): trägt eine gefaltete Stufe die Zeile des Verband-Gesetzes JE ECKE (`aVerband` Uint8,
// phyto-core `_budgetVerbinden`) und ihre Lage in der Wand (`aLage`, fachwerk `_wandLage`), reicht der Wirt beide in WebGPU-Form
// (aVerband Float32 × 1 — r184 kennt kein Uint8 × 1) mit `ecken.verband`/`ecken.lage` an den Stoff, und der Stoff liest die Zeile
// je Ecke (studio-stoff `_verbandStoff`, `verband:ecke+lage`). Bis einheit-relief las der Stoff außerhalb des Bau-Satzes nur die
// Zeile seines Materials: an 12 m kippte die Ausfachung von Backstein mit Fuge (L0) in eine glatte braune Fläche (L1), und die L0
// webte Naturstein über Dach, Holz und Putz. Die Mutante „Wirt vor einheit-relief" ist ROT beim Namen der Art. → null oder der Täter
function verbandUrteil(fall, t, mesh, ecken) {
    const g = mesh && mesh.geometry;
    if (!g) return null;
    const meldet = !!(ecken && (ecken.verband || ecken.lage));
    if (!t.aVerband) return meldet ? `${fall}: Verband je Ecke — die Art ${t.kind} meldet ihn dem Stoff ohne aVerband` : null;
    const v = g.attributes.aVerband,
        l = g.attributes.aLage;
    const form = (a) => `${a.array.constructor.name} × ${a.itemSize}`;
    if (!v || v.array.constructor.name !== "Float32Array" || v.itemSize !== 1)
        return `${fall}: Verband je Ecke — aVerband der Art ${t.kind} ${v ? "in " + form(v) : "fehlt am Wirt"} statt Float32 × 1`;
    for (let i = 0; i < v.count; i++)
        if (v.array[i] !== t.aVerband.array[i]) return `${fall}: Verband je Ecke — die Art ${t.kind} verfälscht die Zeile an Ecke ${i}`;
    if (!ecken || ecken.verband !== true) return `${fall}: Verband je Ecke — der Stoff der Art ${t.kind} liest nur die Zeile seines Materials`;
    if (!!t.aLage !== (ecken.lage === true) || (t.aLage && !(l && l.itemSize === 3)))
        return `${fall}: Verband je Ecke — die Lage der Art ${t.kind} reist nicht an den Stoff (aLage ${t.aLage ? "da" : "fehlt"}, ecken.lage ${ecken.lage})`;
    return null;
}
// `eck` (Liste, optional) sammelt die Täter des Eck-Formats und des Verbands je Ecke (E)
function aehre(fall, teile, wirt = WIRT, eck = null) {
    for (const t of teile) {
        const ohne = t.kind == "grass" ? ohneFuss(t, (p, c, i) => [c[i], p[i + 1], c[i + 2]] + "") : -1;
        try {
            wirtEcken = null;
            const mesh = wirt(t);
            const e = eck ? eckFormUrteil(fall, t, mesh) || verbandUrteil(fall, t, mesh, wirtEcken) : null;
            if (e) eck.push(e);
        } catch (e) {
            return `${fall}: der Wirt bricht (${e.message})`;
        }
        if (ohne >= 0) return `${fall}: Ähre ohne Fuß (Anker ${t.aCenter.array.slice(ohne - 1, ohne + 2)})`;
    }
}
// (D) DAS BILD JE BLICK-HEBUNG gegen die Bild-Tafel (TAFEL_STAND), zweistufig: das Mittel einer ART über ihre Gestalten je
// Stufe und Hebung hält BILD_BAND — die systematische Abweichung (die Koniferen-L1 verlor
// 22–34 % ihrer Seitenansicht in jeder Gestalt); jede einzelne GESTALT hält GESTALT_BAND — eine Gestalt wächst anders als
// die Vorlage, aus der V18.536 sie las (die Wedel tragen die Nadel-Wolke, V18.536 je Nadelstelle eine Spray), sie streut
// um das Mittel. Die Karte misst seit S2 die Welt selbst (`werkbank licht --laub --karte`: Karte gegen Gestalt im
// Welt-Renderer).
function bildUrteil(mess, tafel) {
    const v = [];
    const H = ["0°", "30°", "60°"];
    const band = (x, b) => x >= b[0] && x <= b[1];
    const art = {};
    for (const [k, m] of Object.entries(mess)) {
        const t = tafel && tafel.faelle && tafel.faelle[k];
        if (!t) {
            v.push(`${k}: keine Zeile in der Bild-Tafel`);
            continue;
        }
        m.verhaeltnis = {};
        const a = art[m.art] || (art[m.art] = { L0: [], L1: [] });
        for (const st of ["L0", "L1"]) {
            if (!m[st] || !t[st]) {
                v.push(`${k}: ${st} ${m[st] ? "ohne Tafel-Zeile" : "nicht gemessen"}`);
                continue;
            }
            const r = m[st].map((x, i) => x / t[st][i]);
            m.verhaeltnis[st] = r;
            a[st].push(r);
            r.forEach((x, i) => {
                if (!band(x, GESTALT_BAND))
                    v.push(`${k}: ${st} deckt unter ${H[i]} ${x.toFixed(3)} ihres Bilds der Tafel ${TAFEL_STAND}, Gestalt-Band [${GESTALT_BAND.join(", ")}]`);
            });
        }
    }
    for (const [name, a] of Object.entries(art))
        for (const st of ["L0", "L1"]) {
            if (!a[st].length) continue;
            const n = a[st][0].length;
            for (let i = 0; i < n; i++) {
                const x = a[st].reduce((s2, r) => s2 + r[i], 0) / a[st].length;
                if (!band(x, BILD_BAND))
                    v.push(
                        `${name}: ${st} deckt unter ${H[i]} im Mittel ${x.toFixed(3)} des Bilds der Tafel ${TAFEL_STAND} (${a[st].length} Gestalten), Band [${BILD_BAND.join(", ")}]`
                    );
            }
        }
    for (const k of Object.keys(tafel?.faelle || {})) if (!mess[k]) v.push(`${k}: Tafel-Zeile ohne gebauten Baum`);
    return v;
}

hauptLauf(async () => {
    if (process.argv.includes("--lebenslauf")) {
        const lf = [];
        lebenslaufWand(lf);
        return wandEnde(lf, "die Gestalt des Baums folgt seinem Alter (Lebenslauf-Wand LB, rein im vm).");
    }
    if (process.argv.includes("--zerfall")) {
        const zf = [];
        zerfallWand(zf);
        return wandEnde(zf, "die Gestalt des Totholzes folgt seinen Jahren (Zerfall-Wand Z, rein im vm).");
    }
    if (!fs.existsSync(DIR)) {
        console.error(
            `❌ Keine Goldens in ${path.relative(process.cwd(), DIR)} — erst 'node scripts/mint-asset-goldens.cjs'.`
        );
        process.exit(1);
    }
    const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json") && parseName(f));
    if (!files.length) {
        console.error("❌ Keine Asset-Goldens gefunden.");
        process.exit(1);
    }
    const fails = [];
    let ok = 0;
    const paare = {};
    const messungen = [];
    let wand = null;
    const schwebeMess = [];
    let schwebeProbe = null;
    const sehProben = [];
    let gestaltWand = null;
    const tafelSchreiben = process.argv.includes("--tafel");
    const tafel = fs.existsSync(TAFEL_BILD) ? jsonLesen(TAFEL_BILD) : null;
    const lagenMess = [];
    const quotePaare = {};
    const bildMess = {};
    const wurfMess = [];
    const jahrMess = [];
    const bluetenMess = []; // (J) die Blüte der Kätzchenblüher
    const [aehren, aehrenProbe, eckForm, verbandProbe] = [[], {}, [], []];
    const [leuchtFlaechen, leuchtGesehen] = [[], new Set()];
    let kronenProbe = null;
    await runWithWorker(PORT, async ({ build, kostenListe, bauHashListe, getData, atlas, atlasAlpha, probeLauf }) => {
        // Die Atlas-Alpha zuerst: die Kronen-Kosten (L/Q/D0) lesen sie an jedem gebauten Baum.
        const alphaVon = (aa) => ({ w: aa.w, h: aa.h, alpha: dek(aa.b64, Uint8Array), schwelle: 0.5 });
        const alpha0 = alphaVon(await atlasAlpha());
        // Daten-Kanäle gegen die eingefrorenen JSONs.
        // SYNERGIE-WELLE — DER EINE UMSCHLAG (get-book): die drei Daten-Payloads reisen
        // in EINEM Reply; die eingefrorenen JSONs (recipes/world-params/render-config)
        // bleiben die BYTE-Wahrheit der Payloads (nur der Umschlag wechselte).
        // K64-n2: die Abweichung nennt ihren Schlüssel (Ist ≠ eingefroren) und den Vertrags-Akt, der sie heilt.
        const bookReply = await getData("get-book");
        for (const [field, key] of DATEN_KANAELE) {
            const goldPath = path.join(DIR, key + ".json");
            if (!fs.existsSync(goldPath)) continue;
            const gold = ausDatei(goldPath).trim();
            const live = JSON.stringify(bookReply[field]);
            if (live === gold) continue;
            const a = live === undefined ? null : ersteAbweichung(bookReply[field], JSON.parse(gold));
            fails.push(
                `${key}: divergiert vom eingefrorenen JSON${a ? ` — ${a.pfad}: ${a.ist} ≠ eingefroren ${a.soll}` : " (fehlt im Umschlag)"} (Vertrags-Akt: MINT_NUR_DATEN=1 node scripts/mint-asset-goldens.cjs)`
            );
        }
        const buch = bookReply.book || {};
        // DER UMSCHLAG WIE DER WIRT IHN LIEST (W8): die Zweit-Kern-Blöcke (Stufen · Budget · Gestalten) fallen über
        // DIESELBE Funktion in die EINEN Karten wie in `_foundryIngestRenderConfig` (phyto-core kerneVereinen).
        const vereint = (rc) => PC.kerneVereinen(jsonKlon(rc || {}));
        const rcV = vereint(bookReply.renderConfig);
        const lodB = rcV.lod;
        const budget = lodB && lodB.budget;
        const stufen = lodB?.kindStages || {};
        const gestalten = budget?.gestalten || {};
        // Die Arten der Zweit-Kerne (aus dem Umschlag, VOR dem Merge): je Art ihr Kern.
        const kernVonArt = {};
        const zks = (bookReply.renderConfig && bookReply.renderConfig.lod && bookReply.renderConfig.lod.zusatzKindStages) || {};
        for (const core in zks) for (const k in zks[core]) if (!(k in kernVonArt)) kernVonArt[k] = core;
        const artVon = (preset) => buch[preset] && buch[preset].kind;
        const gemessen = new Set(),
            gemessenFall = new Set();
        const fernMess = [];
        // SCHWEBE + BODEN je gebauter Baum-L0 (Goldens und Gestalten der Welt).
        const kroneWand = (c, a, fall) => {
            // (J) die Blüte der Kätzchenblüher, Baum UND Strauch, je Stufe mit Kätzchen
            const kz = c.lod <= 1 ? PC.kaetzchenArt(c.presetId) : null;
            if (kz && kz.teil[c.lod] > 0) {
                const T = KLASSE.ctx.SAISON_GESETZ.typ;
                let bl = 0;
                for (const m of a.meshes) for (const t of m.attrs?.aType ? dek(m.attrs.aType.b64, Float32Array) : []) bl += t === T.bluete;
                bluetenMess.push({ fall, rezept: c.presetId, art: kz.art, bluete: bl });
            }
            if (c.lod > 1 || artVon(c.presetId) !== "tree") return;
            // (J) die Ecken des Jahrs je Gestalt, L0 und L1 (die Typen liest der Kern der Klasse: SAISON_GESETZ `typ`)
            const T = KLASSE.ctx.SAISON_GESETZ.typ;
            const k = kroneAus(a.meshes);
            let laub = 0;
            for (const m of a.meshes) for (const t of m.attrs?.aType ? dek(m.attrs.aType.b64, Float32Array) : []) laub += t === T.laub || t === T.bluete;
            jahrMess.push({ fall, nadel: PC.artPhaenotyp(buch[c.presetId].s, buch[c.presetId]).conifer, laub, blatt: k.length });
            if (c.lod) return;
            const sw = schwebe(a.meshes);
            schwebeMess.push({ fall, karten: sw.karten, schwebend: sw.schwebend });
            if (sw.schwebend > 0)
                fails.push(`Schwebe: ${fall}: ${sw.schwebend} von ${sw.karten} Karten ohne Träger (z. B. bei ${sw.beispiel})`);
            const yb = unterBoden(k);
            if (yb < 0) fails.push(`Boden: ${fall}: Laub reicht bis y = ${yb.toFixed(3)} unter den Boden der Vorlage`);
        };
        // DER SCHATTEN-TEIL je Baum-L1 (Goldens und Gestalten der Welt): Teile, Dreiecke, Lagen seiner Karten.
        const wurfMass = (c, a, fall) => {
            const teile = (a.meshes || []).filter((m) => m.teil === "schatten" && m.attrs && m.attrs.position);
            const k = PC.budgetWurf(teileAus(a.meshes));
            let lag = 0;
            if (teile.length === 1) {
                const m = teile[0];
                const pos = dek(m.attrs.position.b64, Float32Array),
                    uv = m.attrs.uv ? dek(m.attrs.uv.b64, Float32Array) : null,
                    deckt = m.attrs.aDeckt ? dek(m.attrs.aDeckt.b64, Float32Array) : null,
                    ix = dek(m.index, Uint32Array);
                const karten = [];
                if (deckt) for (let t = 0; t < ix.length; t += 3) if (!deckt[ix[t]] && !deckt[ix[t + 1]] && !deckt[ix[t + 2]]) karten.push(ix[t], ix[t + 1], ix[t + 2]);
                if (karten.length && uv)
                    lag = bildLagen([{ kind: "foliageTex", pos, idx: Uint32Array.from(karten), uv }], alpha0, hoeheVon([pos]) / LAGEN_TEILER).quad;
                if (!deckt) wurfMess.push({ fall, fehlt: "aDeckt" });
            }
            wurfMess.push({ fall, teile: teile.length, tris: k.tris, lagen: lag });
        };
        // DIE KRONEN-KOSTEN je Baum-Art × Gestalt × Stufe (Sommer, L0/L1): Lagen (L), Dreiecke der Quote (Q), das Bild je
        // Blick-Hebung (D; der Schatten-Teil zeichnet nur in den Kaskaden — er gehört nicht zum Bild).
        const kronenMass = (c, a) => {
            if (c.lod > 1 || c.season !== "summer" || artVon(c.presetId) !== "tree" || !a.meshes) return;
            const key = `${c.presetId}-s${c.seed}`;
            const bild = bildAus(a.meshes.filter((m) => m.teil !== "schatten"));
            const H = hoeheVon(bild.map((m) => m.pos));
            const krone = kroneAus(a.meshes);
            const lg = bildLagen(krone, alpha0, H / LAGEN_TEILER);
            lagenMess.push({ fall: `${key}-L${c.lod}`, art: c.presetId, lod: c.lod, quad: lg.quad, alpha: lg.alpha });
            const qp = quotePaare[key] || (quotePaare[key] = { l0: 0, l1: 0 });
            qp["l" + c.lod] = kosten(a.meshes).tris;
            if (c.lod === 1) qp.krone = krone.length > 0;
            // die Raster-Kante beider Stufen: die der Tafel (L0-Höhe / 300 ihres Stands), beim Schreiben die der L0
            const t = tafel && tafel.faelle && tafel.faelle[key];
            const bm = bildMess[key] || (bildMess[key] = { art: c.presetId, seed: c.seed, px: t ? t.px : null });
            if (bm.px == null) bm.px = H / 300;
            bm["L" + c.lod] = bildDeckung(bild, alpha0, bm.px).hebung;
            if (c.lod === 0 && key === "eiche-s7") kronenProbe = { bild, krone, H, px: bm.px };
        };
        const miss = (c, a, fall) => {
            const kind = artVon(c.presetId);
            if (!budget || !budget[kind]) return;
            // Nur GELIEFERTE Stufen: eine nicht deklarierte (die Strauch-L0, der Host klemmt sie auf L1) bleibt
            // ein Byte-Golden ohne Budget.
            if (!Array.isArray(stufen[kind]) || !stufen[kind].includes(c.lod)) return;
            const k = a.meshes ? kosten(a.meshes) : a; // der Kosten-Zug trägt `bewegt` wie `kosten`
            messungen.push({ kind, lod: c.lod, fall, tris: k.tris, draws: k.draws, bewegt: k.bewegt || 0, budget: a.budget || null });
            // die NUR-WURF-Stufe trägt ihre Fernform (die Fern-Wand unten)
            if (budget[kind][c.lod] && budget[kind][c.lod].nurWurf && budget[kind].fernform === "huelle") {
                const fb = a.meshes ? (a.meshes.find((m) => m && m.kind === "__fern") || {}).huelle : a.fern;
                fernMess.push({ fall, fern: fb || null });
            }
            if (a.budgetBruch) fails.push(`Budget-Bruch ${fall}: ${JSON.stringify(a.budgetBruch)}`);
            gemessen.add(c.presetId + "|" + c.lod);
            if (c.season === "summer") gemessenFall.add(c.presetId + "|" + c.seed + "|" + c.lod);
        };
        // DIE WÄNDE JE BAU (Goldens und Gestalten der Welt): Kosten, Krone (Schwebe · Boden · Jahr), Kronen-Kosten und
        // (W) DER SCHATTEN-TEIL (S3, das EINE Wurf-Gesetz, Konsum von tree[1].wurf): die Baum-L1 liefert GENAU EIN Teil
        // `teil: "schatten"` — das Gerüst als Dreikant (aDeckt 1) und die Schatten-Karten (aDeckt 0) —, höchstens
        // wurf.tris Dreiecke, seine Karten auf höchstens wurf.lagen Lagen (kronen-linse). Der Wirt bricht ohne das Teil
        // (KERN-PFLICHT); hier fällt der Bruch am Studio-Ausgang auf.
        // (Z3) die leuchtenden Flächen jeder Lieferung (Goldens und Gestalten der Welt über `build`, die Zweit-Kern-Stufen der
        // Welt über die Teile des Kosten-Zugs)
        const leuchtNimm = (fall, art, meshes) => {
            for (const m of meshes || []) {
                const t = m && m.mat;
                if (!t || !(typeof t.licht === "string" || t.leucht > 0 || Array.isArray(t.emissive))) continue;
                leuchtFlaechen.push({ fall, art, stoff: m.kind, seh: t.seh, licht: t.licht, leucht: t.leucht, unbeleuchtet: t.unbeleuchtet, emissive: t.emissive, emissiveIntensity: t.emissiveIntensity }); // prettier-ignore
            }
            leuchtGesehen.add(fall);
        };
        const waende = (c, a, fall) => {
            leuchtNimm(fall, artVon(c.presetId), a.meshes);
            miss(c, a, fall);
            kroneWand(c, a, fall);
            kronenMass(c, a);
            if (!tafelSchreiben && c.lod === 1 && artVon(c.presetId) === "tree") wurfMass(c, a, fall);
            const teile = teileAus(a.meshes);
            aehren.push(aehre(fall, teile, WIRT, eckForm)), (aehrenProbe[artVon(c.presetId)] ||= teile);
        };
        // DER WINTER ALS INDEX DES SOMMERS (landmarken-9) — Selbsttest am ersten Winter-Golden: der Index löst byte-gleich zu
        // dem auf, was der Winter voll schriebe; ein voll geschriebenes Doppel und ein Index ohne Sommer-Mesh fallen beim Namen.
        const wf = files.find((f) => /-winter\.json$/.test(f));
        if (wf) {
            const sommer = jsonLesen(path.join(DIR, wf.replace(/-winter\.json$/, "-summer.json")));
            const voll = goldenLesen(DIR, wf).gold;
            const hin = goldenAufloesen(wf, winterAufSommer(voll, sommer), sommer);
            const doppel = goldenAufloesen(wf, Object.assign({}, voll, { meshes: [sommer.meshes[0]] }), sommer).doppel;
            let ohne = "";
            try {
                goldenAufloesen(wf, Object.assign({}, voll, { meshes: [sommer.meshes.length] }), sommer);
            } catch (e) {
                ohne = e.message;
            }
            if (JSON.stringify(hin.gold) !== JSON.stringify(voll) || hin.doppel.length || !doppel.length || !/ohne Mesh im Sommer-Golden/.test(ohne))
                fails.push(`Winter-Index Selbsttest an ${wf}: Rückweg ${JSON.stringify(hin.gold) === JSON.stringify(voll)} · Doppel ${doppel.length} · ohne Sommer-Mesh „${ohne}“`); // prettier-ignore
        }
        for (const f of files) {
            const c = parseName(f);
            const { gold, doppel } = goldenLesen(DIR, f);
            fails.push(...doppel);
            const a = await build(c);
            const rec = {
                cv: a.cv,
                presetId: a.presetId,
                seed: a.seed,
                lod: a.lod,
                meshes: fingerprintMeshes(a.meshes),
            };
            const se = schemaError(rec);
            if (se) {
                fails.push(`${f}: Schema — ${se}`);
                continue;
            }
            const de = meshDiff(f, gold.meshes, rec.meshes);
            if (de) {
                fails.push(de);
                // Die Linse nennt den Täter: die gebauten Bytes des ersten divergierenden Attributs reisen ins Log
                // (base64, gedeckelt), damit ein Plattform-Unterschied (CI-Runner gegen Präge-Maschine) Wert für Wert
                // gegen den lokalen Bau verglichen werden kann — ein sha256 allein nennt keinen Wert.
                const mm = /Mesh(\d+)\.(\w+): sha256-Divergenz/.exec(de);
                const roh = mm && a.meshes[+mm[1]] && a.meshes[+mm[1]].attrs[mm[2]];
                if (roh?.b64 && roh.b64.length <= 65536)
                    console.log(`DIVERGENZ-BYTES ${f} Mesh${mm[1]}.${mm[2]} ${roh.b64}`);
            } else ok++;
            waende(c, a, f.replace(/\.json$/, ""));
            if (c.lod <= 1 && artVon(c.presetId) === "tree" && c.season === "summer") {
                const pk = `${c.presetId}-s${c.seed}-${c.season}`;
                // Die Nadel-Art ist der Phänotyp der Art (K24: phyto-core artPhaenotyp aus Reglern und Phänotyp-Zeile).
                const ph = PC.artPhaenotyp(buch[c.presetId].s, buch[c.presetId]);
                const pp = paare[pk] || (paare[pk] = { l0: null, l1: null, art: null, conifer: !!ph.conifer, H: 0 });
                const krone = kroneAus(a.meshes);
                if (c.lod === 0) {
                    pp.l0 = krone;
                    pp.H = hoeheVon(a.meshes.filter((m) => m.attrs?.position).map((m) => dek(m.attrs.position.b64, Float32Array)));
                } else {
                    pp.art = krone.some((m) => m.kind === "foliageTex") ? (ph.conifer ? "nadel" : "laub") : "klinge";
                    pp.l1 = krone;
                }
            }
            if (fails.length >= 8) break;
        }
        // Jede gelieferte Gitter-Stufe jedes Rezepts einer Art mit Budget, die kein Golden trägt: Samen 7, Sommer.
        // W8 — die Rezepte der ZWEIT-Kerne baut die Wand über JEDEN Samen, den die Welt von ihnen zieht (Gestalt 1..V,
        // V = lod.budget.gestalten[rezept] aus IHREM Gesetzbuch, `_foundryVariantFor`), und jede deklarierte Stufe —
        // gezählt in der Seite (ohne Puffer-Transport). Fehlt die Gestalten-Zahl, ist das ein Bruch (nie still).
        const alle = Object.keys(buch).filter((p) => budget && budget[artVon(p)] && Array.isArray(stufen[artVon(p)]));
        const welt = [];
        for (const preset of alle) {
            const kind = artVon(preset);
            if (kernVonArt[kind] && !(Number.isInteger(gestalten[preset]) && gestalten[preset] >= 1)) {
                fails.push(`Gestalten: ${kernVonArt[kind]}-Rezept ${preset} trägt keine Gestalten-Zahl (lod.budget.gestalten)`);
                continue;
            }
            for (const lod of stufen[kind]) {
                const z = budget[kind][lod];
                if (z?.karte) continue;
                if (kernVonArt[kind]) {
                    for (let s = 1; s <= gestalten[preset]; s++)
                        welt.push({ presetId: preset, seed: s, lod, season: "summer" });
                    continue;
                }
                if (gemessen.has(preset + "|" + lod)) continue;
                const c = { presetId: preset, seed: 7, lod, season: "summer" };
                miss(c, await build(c), `${preset}-s7-L${lod}-summer`);
            }
        }
        // DIE GESTALTEN-WAND: je Art und Rezept mit V ≥ 2 JEDE Gestalt 1..V an der ersten gelieferten Gitter-Stufe — der
        // Bau-Fingerabdruck über die echte Brücke. Die Zweit-Kerne tragen ihn aus dem Kosten-Zug (dieselben Bauten), die
        // Pflanzen-Arten und die Selbsttests (drachentor Same 1/2, gt Same V + 1) baut `bauHashListe`.
        const ersteStufe = (preset) => {
            const kind = artVon(preset);
            return stufen[kind].find((l) => !(budget[kind][l] && budget[kind][l].karte));
        };
        const weltK = welt.length
            ? await kostenListe(welt, (c) => gestaltenV(gestalten, c.presetId) >= 2 && c.lod === ersteStufe(c.presetId), true)
            : [];
        welt.forEach((c, i) => miss(c, weltK[i], `${c.presetId}-s${c.seed}-L${c.lod}`));
        welt.forEach((c, i) => leuchtNimm(`${c.presetId}-s${c.seed}-L${c.lod}`, artVon(c.presetId), weltK[i] && weltK[i].teile));
        const abdruecke = {};
        const abdruck = (c, h) => {
            const a = abdruecke[c.presetId] || (abdruecke[c.presetId] = { lod: c.lod, h: [] });
            a.h[c.seed - 1] = h || null;
        };
        welt.forEach((c, i) => {
            if (weltK[i] && "abdruck" in weltK[i]) abdruck(c, weltK[i].abdruck);
        });
        const gFaelle = [];
        for (const preset of alle) {
            const lod = ersteStufe(preset);
            if (lod === undefined) continue;
            const V = gestaltenV(gestalten, preset);
            if (preset === SELBST_GESTALT) for (const seed of [1, 2]) gFaelle.push({ presetId: preset, seed, lod, season: "summer" });
            else if (preset === SELBST_ACHSE) gFaelle.push({ presetId: preset, seed: V + 1, lod, season: "summer" });
            if (V < 2 || kernVonArt[artVon(preset)]) continue;
            for (let seed = 1; seed <= V; seed++) gFaelle.push({ presetId: preset, seed, lod, season: "summer" });
        }
        const gH = gFaelle.length ? await bauHashListe(gFaelle) : [];
        gFaelle.forEach((c, i) => abdruck(c, gH[i] && gH[i].teile > 0 ? gH[i].hash : null));
        const kernVon = (preset) => kernVonArt[artVon(preset)] || "phyto";
        gestaltWand = { abdruecke, gestalten, kernVon, zweitBauten: welt.length, hashBauten: gFaelle.length };
        fails.push(...gestaltenUrteil(abdruecke, gestalten, kernVon));
        // JEDE GESTALT DER WELT (W5): der Host baut je Art die Samen 1..V (budget.gestalten, '*' ohne eigene Zeile,
        // _foundryVariantFor) — die Wand misst, was die Welt liefert, nicht nur die eingefrorenen Samen. Die Zweit-Kerne
        // zählt der Zug oben (ihre Gestalten aus IHREM Gesetzbuch, in der Seite gezählt).
        const G = gestalten;
        if (budget && G)
            for (const preset of alle) {
                const kind = artVon(preset);
                if (kernVonArt[kind]) continue;
                const V = Number.isInteger(G[preset]) ? G[preset] : G["*"];
                for (const lod of stufen[kind]) {
                    const z = budget[kind][lod];
                    if (z?.karte) continue;
                    for (let v = 1; v <= V; v++) {
                        if (gemessenFall.has(preset + "|" + v + "|" + lod)) continue;
                        const c = { presetId: preset, seed: v, lod, season: "summer" };
                        waende(c, await build(c), `${preset}-s${v}-L${lod}-summer (Gestalt)`);
                    }
                }
            }
        // DIE SCHWEBE-PROBE: die Fichte s7 L0 (der Selbsttest der Schwebe-Wand).
        {
            const pr = await build({ presetId: "fichte", seed: 7, lod: 0, season: "summer" });
            schwebeProbe = pr.meshes;
        }
        // DIE SEH-PROBEN (Integration W8): gelieferte Zweit-Kern-Stufen mit Auge, Glas, Metall, Haar und Glimmen — die
        // Wand prüft an ihnen das Seh-Gesetz in Node (dieselbe phyto-core-Funktion wie Brücke und Ofen).
        for (const [p, l] of SEH_FAELLE) {
            const a = await build({ presetId: p, seed: 1, lod: l, season: "summer" });
            sehProben.push({ fall: `${p}-s1-L${l}`, teile: teileAus(a.meshes) });
        }
        // Die Tafel schreiben (`--tafel`, auf dem Stand TAFEL_STAND): nur die Bild-Messung, kein Urteil.
        if (tafelSchreiben) return;
        // (E) DER VERBAND JE ECKE an einem Haus: die v1-Goldens tragen keines — alemannisch/s7 (Backstein-Ausfachung, die vier
        // Posen der Relief-Abgabe) in jeder Stufe durch den Wirt; die Teile mit aVerband tragen die Mutante
        for (const l of [0, 1, 2]) {
            const teile = teileAus((await build({ presetId: "alemannisch", seed: 7, lod: l, season: "summer" })).meshes);
            verbandProbe.push(...teile.filter((t) => t.aVerband));
            aehren.push(aehre(`alemannisch-s7-L${l}`, teile, WIRT, eckForm));
        }
        // SELBST-TEST S3 (W8) vorbereitet: der Umschlag OHNE zusatzBudget — welche Kerne verlieren ihre Zeilen?
        const ohneZB = jsonKlon(bookReply.renderConfig || {});
        if (ohneZB.lod) delete ohneZB.lod.zusatzBudget;
        const budgetOhneZB = (vereint(ohneZB).lod || {}).budget || {};
        wand = { budgetOhneZB, kernVonArt };
        const at = await atlas();
        const alpha = alphaVon(await atlasAlpha());
        const band = budget && budget.tree && budget.tree[1] && budget.tree[1].deckung;
        wand = Object.assign(wand, { at, alpha, band, budget, stufen, b1: budget && budget.tree && budget.tree[1] });
        if (!budget) fails.push("Budget: render-config trägt kein lod.budget");
        else if (!Array.isArray(band)) fails.push("Budget: render-config trägt kein lod.budget.tree[1].deckung");
        else {
            fails.push(...kostenUrteil(messungen, budget).map((x) => "Kosten: " + x));
            fails.push(...steckbriefUrteil(at, at.steckbrief, at.wedel, at.gross, at.weide).map((x) => "Steckbrief: " + x));
            fails.push(...deckungsUrteil(paare, band, alpha).map((x) => "Deckung: " + x));
            fails.push(...sehUrteil(sehProben).map((x) => "Seh: " + x));
            fails.push(...lagenUrteil(lagenMess, budget).map((x) => "Lagen: " + x));
            fails.push(...wurfUrteil(wurfMess, budget).map((x) => "Wurf: " + x));
            // DIE FERN-WAND (S3 haus, N5): jede Art mit NUR-WURF-Stufe gebaut, jede mit __fern in der Form; Selbsttest: ohne
            // __fern und mit einem Keil ohne gültige First-Kante MUSS sie rot werden
            const nwArten = Object.keys(stufen).filter((k) => budget[k] && budget[k].fernform === "huelle" && stufen[k].some((s) => budget[k][s] && budget[k][s].nurWurf === true));
            const nwGebaut = new Set(fernMess.map((m) => m.fall.split("-s")[0]));
            if (nwArten.length && !fernMess.length) fails.push("Fern: keine NUR-WURF-Stufe gebaut (" + nwArten.join(",") + ")");
            fails.push(...fernUrteil(fernMess).map((x) => "Fern: " + x));
            const fernSelbst =
                fernUrteil([{ fall: "S", fern: null }]).length === 1 &&
                fernUrteil([{ fall: "S", fern: { stufe: 3, teile: [{ art: "keil", c: [0, 0, 0], h: [1, 1, 1], first: "y", rolle: "sicht", farbe: [0.5, 0.5, 0.5] }] } }]).length === 1;
            if (!fernSelbst) fails.push("Selbsttest der Fern-Wand feuert nicht");
            console.log(
                `Fern-Wand (N5): ${fernMess.length} NUR-WURF-Stufen gebaut (${nwArten.join(" · ") || "keine Art"}; ${nwGebaut.size} Rezepte), ` +
                    `höchstens ${Math.max(0, ...fernMess.map((m) => (m.fern?.teile ? m.fern.teile.length : 0)))} Teile · ` +
                    `Selbsttest (ohne __fern · Keil ohne First) ${fernSelbst ? "✅" : "❌"}`
            );
            fails.push(...bildUrteil(bildMess, tafel).map((x) => "Bild: " + x));
        }
        // (J) DAS JAHR DER GESTALT und sein Selbsttest: die Nadel mit einer Laub-Ecke (der Wedel bis w21) und die Laub-Krone ohne
        // eine MÜSSEN rot werden
        fails.push(...jahrUrteil(jahrMess));
        const jS = jahrUrteil([{ nadel: 1, laub: 1 }, { blatt: 1 }]).length === 2;
        console.log(`Jahres-Wand (J): ${jahrMess.length} Gestalten · Selbsttest ${jS ? "✅" : "❌"}`);
        if (!jS) fails.push("Selbsttest der Jahres-Wand feuert nicht");
        // (J) DIE BLÜTE und ihr Selbsttest: die Gestalt ohne Blüten-Ecke (jede Kätzchen-Art vor jahreslauf#3), die Art mit Blüte ohne
        // Kätzchen (eine Blüte-Zeile mehr im PHAENO_GESETZ) und das nie gebaute Kätzchen MÜSSEN rot werden
        const kzRezepte = Object.keys(PC.KAETZCHEN_GESETZ.arten);
        fails.push(...bluetenUrteil(bluetenMess, PC.kaetzchenKopplung(), kzRezepte));
        const bS =
            bluetenUrteil([{ fall: "S", rezept: "strauch", art: "busch_hazel", bluete: 0 }], [], ["strauch"]).length === 1 &&
            bluetenUrteil([], PC.kaetzchenKopplung({ bluete: Object.assign({ baum_eiche: 400 }, PC.PHAENO_GESETZ.bluete) }), []).length === 1 &&
            bluetenUrteil([], [], ["strauch"]).length === 1;
        console.log(`Blüten-Wand (J): ${bluetenMess.length} Gestalten mit Kätzchen (${bluetenMess.map((m) => m.fall + " " + m.bluete).join(" · ")}) · Selbsttest ${bS ? "✅" : "❌"}`); // prettier-ignore
        if (!bS) fails.push("Selbsttest der Blüten-Wand feuert nicht");
        // (Ä) DIE ÄHRE AM FUSS und ihr Selbsttest an den gebauten Teilen: die Geburt bis w26 (der Anker auf der Spitze seines
        // Stängels) und die zweite Verlegung im Wirt (`halmAehrenFuss` über den geborenen Ankern, am Gras wie am Schilf) MÜSSEN rot werden
        fails.push(...aehren.filter(Boolean).map((x) => "Ähre: " + x));
        const { grass: aG = [], reed: aR = [] } = aehrenProbe;
        // die Nachsuche bis w26-winter-fichte-2 (phyto-core `halmAehrenFuss` im Wirt): der Stängel jeder Ähre am Float-Schlüssel ihres Ankers
        const nachsuche = (t) => {
            if (t.aCenter && ohneFuss(t, (p, c, i) => p.slice(i, i + 3) + "") >= 0) throw Error("eine Ähre ohne Stängel");
            return WIRT(t);
        };
        const aS = [
            aehre("Gras, Ähre verrückt", aG.map((t) => ({ ...t, aCenter: { array: t.aCenter.array.map((v, i, c) => v + (i % 3 == 0 && c[i + 1] > 1e-4) * 0.01) } }))), // prettier-ignore
            aehre("Gras mit Nachsuche", aG, nachsuche),
            aehre("Schilf mit Nachsuche", aR, nachsuche),
        ];
        const aOk = ["ohne Fuß", "bricht", "bricht"].every((w, i) => String(aS[i]).includes(w));
        console.log(`Ähren-Wand (Ä): ${aehren.length} Gestalten durch den Wirt · Selbsttest ${aOk ? "✅" : "❌"} — ${aS.join(" · ")}`);
        if (!aOk) fails.push("Selbsttest der Ähren-Wand feuert nicht");
        // (E) DAS ECK-FORMAT und sein Selbsttest: der Wirt vor w28-preis-ort (Normale und Farbe in Float32) MUSS rot werden
        fails.push(...[...new Set(eckForm)].map((x) => "Eck-Format: " + x));
        const alterWirt = (t) => {
            const m = WIRT(t);
            for (const k of ["normal", "color"]) {
                const a = m.geometry.attributes[k];
                if (!a) continue;
                const d = new Float32Array(a.count * 3);
                for (let i = 0; i < a.count; i++) for (let j = 0; j < 3; j++) d[i * 3 + j] = a.getComponent(i, j);
                m.geometry.setAttribute(k, new a.constructor(d, 3));
            }
            return m;
        };
        const eS = [];
        aehre("Mutante Pipe in Float32", aG.length ? aG : Object.values(aehrenProbe)[0] || [], alterWirt, eS);
        const eOk = eS.some((x) => /in Float32Array × 3 statt/.test(x));
        console.log(`Eck-Wand (E): ${aehren.length} Gestalten, ${eckForm.length} Täter · Selbsttest ${eOk ? "✅" : "❌"} — ${eS[0] || "keine Mutante gebaut"}`);
        if (!eOk) fails.push("Selbsttest der Eck-Wand feuert nicht");
        // (E) DER VERBAND JE ECKE und sein Selbsttest: der Wirt vor einheit-relief (aVerband in Uint8 × 1, die Ecken ohne verband
        // und lage — der Stoff las die Zeile seines Materials) MUSS rot werden; ein Haus ohne Teil mit aVerband macht die Linse blind
        if (!verbandProbe.length) fails.push("Eck-Format: alemannisch-s7 trägt in keiner Stufe Verband je Ecke — die Linse sieht nichts");
        const vorRelief = (t) => {
            const m = WIRT(t);
            const a = m.geometry.attributes.aVerband;
            if (a) m.geometry.setAttribute("aVerband", new a.constructor(Uint8Array.from(a.array), 1));
            wirtEcken = wirtEcken && { ton: wirtEcken.ton, jahr: wirtEcken.jahr };
            return m;
        };
        const vS = [];
        aehre("Mutante Wirt vor einheit-relief", verbandProbe, vorRelief, vS);
        const vOk = vS.some((x) => /Verband je Ecke — aVerband der Art \w+ in Uint8Array × 1 statt Float32 × 1/.test(x));
        console.log(`Verband je Ecke (E): ${verbandProbe.length} Teile mit aVerband (alemannisch/s7 L0–L2) · Selbsttest ${vOk ? "✅" : "❌"} — ${vS[0] || "keine Mutante gebaut"}`); // prettier-ignore
        if (!vOk) fails.push("Selbsttest des Verbands je Ecke feuert nicht");
        // (Z3) DAS LEUCHTEN und sein Selbsttest an einer Lieferung im Speicher: (m1) Emissiv auf einem Stoff der Seh-Klasse
        // `stoff` an einem Nicht-Tor · (m2) `unbeleuchtet` an einem Nicht-Tor · (m3) `licht: "gibtEsNicht"` MÜSSEN rot werden
        const LU = leuchtUrteil(leuchtFlaechen);
        fails.push(...LU.rot.map((x) => "Leuchten: " + x));
        const fremd = leuchtFlaechen.find((f) => f.art !== "gate" && f.seh === "stoff") || leuchtFlaechen.find((f) => f.art !== "gate") || { fall: "selbsttest-s1-L0", art: "weapon", stoff: "unknown" }; // prettier-ignore
        const roh = { fall: fremd.fall, art: fremd.art, stoff: fremd.stoff };
        const lM = [
            leuchtUrteil([{ ...roh, seh: "stoff", emissive: [1, 0.4, 0.1], emissiveIntensity: 2 }]).rot,
            leuchtUrteil([{ ...roh, seh: fremd.seh, leucht: 1, unbeleuchtet: true }]).rot,
            leuchtUrteil([{ ...roh, seh: fremd.seh, licht: "gibtEsNicht" }]).rot,
        ];
        const lOk =
            lM[0].length === 1 && lM[0][0].startsWith(`Emissiv ohne Quellen-Datum außerhalb der Klasse: ${roh.fall} ${roh.stoff} stoff 1/0.4/0.1 × 2`) &&
            lM[1].length === 1 && lM[1][0].startsWith(`Unbeleuchtetes außerhalb der Klasse: ${roh.fall}`) &&
            lM[2].length === 1 && /licht „gibtEsNicht" — keine Zeile/.test(lM[2][0]);
        const Z = LU.zahl;
        console.log(
            `Leuchten-Wand (Z3): ${leuchtGesehen.size} Lieferungen, ${leuchtFlaechen.length} leuchtende Flächen — licht ${Z.licht} · leucht ${Z.leucht} · ` +
                `Tor-Erscheinung ${Z.tor} · Lichtquelle ${Z.quelle} · Rest (Tierauge) ${Z.rest} an ${LU.rest.size} Lieferungen` +
                ` (${[...new Set([...LU.rest.keys()].map((k) => k.replace(/-s\d+-L\d+.*$/, "")))].join(", ") || "keiner"}) · ` +
                `ROT ${LU.rot.length} · Selbsttest ${lOk ? "✅" : "❌"} — ${lM.map((x) => x[0]).join(" · ")}`
        );
        if (!lOk) fails.push("Selbsttest der Leuchten-Wand feuert nicht");
        // DIE PLATTFORM-PROBE (S1 Wände, scripts/lib/plattform-probe.cjs): jeder Golden-Fall mit Samen 7 im Sommer baut
        // in einem zweiten Worker noch einmal, während dessen Transzendenten ±1 ULP verschoben rechnen. Die Pflanzen
        // sind ungerastert: ihre Zeile in spec/asset-contract/plattform-ratsche.json nennt je Funktion die kippenden
        // Fälle und die Täter-Stelle — auch Math.pow, denn der Wirt ist das gepinnte Chrome (CI und lokal dieselbe V8;
        // ein Chrome-Wechsel ist der Auslöser, den die Zeile beim Namen nennt).
        const probeFaelle = files
            .map(parseName)
            .filter((c) => c.seed === 7 && c.season === "summer")
            .map((c) => ({ key: `${c.presetId}-s${c.seed}-L${c.lod}-${c.season}`, msg: c }));
        const pruefe = (name, okP, detail) => {
            console.log(`  ${okP ? "✅" : "❌"} ${name}${detail ? " — " + detail : ""}`);
            if (!okP) fails.push(`Plattform: ${name}${detail ? " — " + detail : ""}`);
        };
        console.log("Plattform-Probe (Chrome-Worker, alle Transzendenten ±1 ULP):");
        await probeWand("v1", { lauf: probeLauf(probeFaelle) }, pruefe);
    });
    if (tafelSchreiben) {
        const faelle = {};
        const r8 = (x) => +x.toPrecision(8);
        for (const k of Object.keys(bildMess).sort()) {
            const m = bildMess[k];
            faelle[k] = {
                px: r8(m.px),
                L0: m.L0.map(r8),
                L1: m.L1.map(r8),
            };
        }
        jsonSchreiben(TAFEL_BILD, {
                    zweck: "DIE BILD-TAFEL (S3 pflanzen, Wand D in gate:asset-contract; Gegenprüfung R1): je Baum-Art × Same (Sommer) das Bild seiner L0 und L1 je Blick-Hebung 0°/30°/60° von unten (Mittel der acht Azimute der kronen-linse; Krone mit der Atlas-Alpha und Rinde über dem Boden der Vorlage, ohne Schatten-Teil; Raster-Kante px = L0-Höhe / 300 in Vorlagen-Einheiten, Fläche in Vorlagen-Einheiten²) — aus dem Ist des Stands " + TAFEL_STAND + " (zuerst V18.536; K20: die Bäume tragen ihr Welt-Maß). Je Art hält das Mittel über die Gestalten je Stufe und Hebung 0,92–1,08 davon, jede Gestalt 0,85–1,15 (die Karte misst seit S2 die Welt: werkbank licht --laub --karte).",
                    quelle: "node scripts/diag-asset-contract.cjs --tafel (" + TAFEL_STAND + ")",
                    band: BILD_BAND,
                    gestaltBand: GESTALT_BAND,
                    faelle,
                }, 4, "\n");
        console.log(`Bild-Tafel geschrieben: ${Object.keys(faelle).length} Fälle → ${path.relative(process.cwd(), TAFEL_BILD)}`);
        process.exit(0);
    }
    if (wand?.budget && Array.isArray(wand.band)) {
        const B = wand.budget;
        // Die Kosten je Zeile: Maximum über alle gebauten Fälle, der Täter-Kandidat steht daneben. Dabei die SELBST-TESTS 1 und 2
        // der Gitter-Zeile (unten): `halb` die Zeilen, die halbiert nicht rot werden, `leer` die ohne gebauten Fall.
        const [zeilen, halb, leer] = [[], [], []];
        for (const k of Object.keys(wand.stufen))
            for (const st of wand.stufen[k]) {
                const z = B[k] && B[k][st];
                if (!z) continue;
                const mm = messungen.filter((x) => x.kind === k && x.lod === st);
                if (z.karte) {
                    const mx = mm.reduce((s, x) => Math.max(s, x.tris), 0);
                    zeilen.push(
                        `${k}[${st}] Karte (${z.tris})${mm.length ? ` · L2-Gitter nicht geliefert, max ${mx}` : ""}`
                    );
                    continue;
                }
                const top = mm.reduce((s, x) => (!s || gegenZeile(x).tris > gegenZeile(s).tris ? x : s), null);
                const dMax = mm.reduce((s, x) => Math.max(s, gegenZeile(x).draws), 0);
                const vor = mm.reduce((s, x) => Math.max(s, x.budget?.vorher ? x.budget.vorher.draws : 0), 0);
                // gegen die Zeile ohne den freien Stein (E8.1); gebaut steht daneben, das Band misst den Bau
                const frei = mm.reduce((s, x) => Math.max(s, x.budget?.frei || 0), 0);
                zeilen.push(
                    `${k}[${st}] ${top ? gegenZeile(top).tris : "—"}/${z.tris}` +
                        (frei ? ` (Stein frei bis ${frei}, gebaut ${top.tris})` : "") +
                        ` · Draws ${dMax}/${z.draws}` +
                        (vor ? ` (ungefaltet bis ${vor})` : "") +
                        (z.band ? ` · Band ${z.band} (${top ? (top.tris / z.band).toFixed(1) : "—"}×)` : "") +
                        ` (${mm.length} Fälle, max ${top ? top.fall : "—"})`
                );
                if (!mm.length) leer.push(`${k}[${st}]`);
                else
                    for (const [feld, wert] of [
                        ["tris", Math.floor(z.tris / 2)],
                        ["draws", z.draws - 1],
                    ]) {
                        const B2 = jsonKlon(B);
                        B2[k][st][feld] = wert;
                        if (!kostenUrteil(messungen, B2).some((x) => x.startsWith(`${k}[${st}] `)))
                            halb.push(`${k}[${st}].${feld}`);
                    }
            }
        console.log("Budget-Wand (Dreiecke max/Zeile · Draws max/Zeile):\n  " + zeilen.join("\n  "));
        const at = wand.at;
        console.log(
            `Atlas: Breitblatt-Kern bis ${Math.max(...at.ext.slice(0, at.steckbrief.zellen)).toFixed(4)} (Steckbrief ${at.steckbrief.kern}) · ` +
                `Füllung ${(at.fill.slice(0, at.steckbrief.zellen).reduce(addiere, 0) / at.steckbrief.zellen).toFixed(4)} (${at.steckbrief.fuellung}) · ` +
                [["Wedel", at.wedel], ["Großblatt", at.gross], ["Weiden", at.weide]].map(([n, z]) => `${n}-Zelle bis ${at.ext[z.zelle].toFixed(4)} · Füllung ${at.fill[z.zelle].toFixed(4)} (${z.fuellung})`).join(" · ") // prettier-ignore
        );
        const gemesseneP = Object.entries(paare).filter(([, p]) => p.deckung != null);
        console.log(
            `L1-Deckung (Band ${wand.band.join("–")}): ` +
                gemesseneP.map(([k, p]) => `${k} ${p.art} ${p.deckung.toFixed(2)}`).join(" · ")
        );
        // SELBST-TESTS — die Wand ist nicht vakuös:
        //  (1) JEDE Gitter-Zeile MUSS rot werden: tris halbiert, draws um EINS gesenkt (die Zeile ist dicht: ihr
        //      Maximum ist gemessen — ein Puffer über dem Gemessenen fiele hier auf);
        //  (2) jede Gitter-Zeile hat ≥ 1 gebauten Fall;
        //  (3) die Laub-Karte mit 1,5-facher Kante MUSS das Band sprengen (bis S3 die Kante 2,35 von gestern — die Zeile
        //      trägt seit der Gegenprüfung R1 selbst 2,2);
        //  (4) eine Nadel-Karte 1,5× so lang MUSS das Band sprengen;
        //  (5) ein Kern unter der gemalten Ausdehnung MUSS den Steckbrief brechen;
        //  (6) Deckung an Laub-, Nadel- und Klingen-Paaren gemessen;
        //  (7) eine L0-Karte 1,5× so groß (Laub und Nadel) MUSS das Band sprengen (W5: die Nah-Krone hält es auch);
        //  (8) eine Baum-L0 ohne ihre Rinde MUSS schweben (jede Karte ohne Träger);
        //  (9) eine um ihre Höhe abgesenkte Krone MUSS unter dem Boden liegen.
        //  (10, W8) der Umschlag OHNE zusatzBudget: „Budget fehlt" für JEDEN der sechs Zweit-Kerne mit Gestalt;
        //  (11, W8) die Faltung ist der Konsument: je Zweit-Kern-Art liegt ≥ 1 Fall UNGEFALTET über draws (die
        //      Brücke meldet vorher > Zeile) und GEFALTET darin (die Kosten oben);
        //  (12, Seh) ein Stoff ohne Seh-Klasse MUSS brechen (die erste Seh-Probe, ein Stoff entkleidet);
        //  (13, Seh) eine Faltung Auge → Haut und eine Glimmen → ohne Glimmen MUSS die Kreuz-Linse fangen.
        //  (14, Fügung, w28-putz-wand) DER PLAN HÄLT SEIN WORT: drei Teile EINES Stoffs zu 122 016 · 173 844 · 57 996 Ecken (das
        //      gebogene gotische Haus, L0) auf 2 Draws — der Plan zählt 2 (353 856 Ecken / teilVertsMax), die Fügung liefert 2:
        //      das dritte Teil findet das erste Stück. Der Reihe nach gefügt (der Stand davor: Plan 2, geliefert 3, draws
        //      13 > 12 erst im Zug) wären es 3 — die Probe rechnet es nach, sie unterscheidet die beiden.
        const s1 = halb.length === 0;
        const s2 = leer.length === 0;
        const laubP = gemesseneP.filter(([, p]) => p.art === "laub");
        const nadelP = gemesseneP.filter(([, p]) => p.art === "nadel");
        // Die Selbsttests der Deckung rastern je Kronen-Art EIN Paar neu (die Wand ist dieselbe Funktion): die Stufe `l` jedes
        // Paars mit 1,5-facher Kante — die Zahl der Befunde
        const gross = (P, l) => deckungsUrteil(Object.fromEntries(P.map(([k, p]) => [k, { ...p, [l]: kartenSkaliert(p[l], 1.5) }])), wand.band, wand.alpha).length; // prettier-ignore
        const [laub1, nadel1] = [laubP.slice(0, 1), nadelP.slice(0, 1)];
        const s3 = laubP.length && gross(laub1, "l1") === 1;
        const s4 = nadelP.length && gross(nadel1, "l1") === 1;
        const s7 = laubP.length && nadelP.length && gross(laub1.concat(nadel1), "l0") === 2;
        const ohneRinde = (schwebeProbe || []).filter((m) => m.kind === "foliage" || m.kind === "foliageTex");
        const sw8 = schwebe(ohneRinde);
        const s8 = sw8.karten > 0 && sw8.schwebend === sw8.karten;
        const tief = kroneAus(schwebeProbe || []).map((m) => {
            const p = Float32Array.from(m.pos);
            for (let i = 1; i < p.length; i += 3) p[i] -= 100;
            return Object.assign({}, m, { pos: p });
        });
        const s9 = tief.length && unterBoden(tief) < 0;
        const sMax = schwebeMess.reduce((m, x) => Math.max(m, x.schwebend), 0);
        console.log(
            `Schwebe-Wand: ${schwebeMess.length} Baum-L0 gemessen, ${schwebeMess.reduce((m, x) => m + x.karten, 0)} Karten, schwebend höchstens ${sMax}`
        );
        const s5 = steckbriefUrteil(at, Object.assign({}, at.steckbrief, { kern: 0.6 }), at.wedel, at.gross, at.weide).length;
        const arten = new Set(gemesseneP.map(([, p]) => p.art));
        // keine L1-Krone aus Klingen — jede Krone ist Karte.
        const s6 = arten.has("laub") && arten.has("nadel") && !arten.has("klinge") && gemesseneP.length >= 16;
        const fehlt = new Set();
        for (const x of kostenUrteil(messungen, wand.budgetOhneZB))
            if (x.endsWith("keine Budget-Zeile")) fehlt.add(wand.kernVonArt[x.slice(0, x.indexOf("["))]);
        const zweitKerne = new Set(
            messungen.filter((x) => wand.kernVonArt[x.kind]).map((x) => wand.kernVonArt[x.kind])
        );
        const s10 = zweitKerne.size === 6 && [...zweitKerne].every((c) => fehlt.has(c));
        const zweitArten = [...new Set(messungen.filter((x) => x.budget).map((x) => x.kind))];
        const ohneFaltung = zweitArten.filter(
            (k) => !messungen.some((x) => x.kind === k && x.budget.vorher.draws > B[k][x.lod].draws)
        );
        // jede Art der Zweit-Kerne ist gemessen und gefaltet
        const s11 = zweitArten.length === Object.keys(wand.kernVonArt).length && ohneFaltung.length === 0;
        const p0 = sehProben[0];
        const entkleidet = p0
            ? [{ fall: p0.fall, teile: p0.teile.map((t, i) => (i ? t : Object.assign({}, t, { mat: Object.assign({}, t.mat, { seh: undefined }) }))) }]
            : [];
        const s12 = !!p0 && sehUrteil(entkleidet).some((x) => x.includes("ohne Seh-Klasse"));
        const s13 =
            sehKreuz([{ von: "unknown|0.08|0.00|0|1.00|v:auge", nach: "skin|0.62|0.00|0|1.00|v:haut" }]).length === 1 &&
            sehKreuz([{ von: "unknown|0.06|e:0.06,0.02,0.00@0.30|v:auge", nach: "unknown|0.00|v:auge" }]).length === 1 &&
            sehKreuz([{ von: "unknown|0.20|v:auge", nach: "unknown|0.15|v:auge" }]).length === 0;
        const stoffTeil = sehProben.flatMap((p) => p.teile).find((t) => PC.budgetSeh(t.mat) === "stoff" && !t.joint && !t.tuer && !t.rad && !t.skinIndex);
        const ECKEN = [122016, 173844, 57996];
        const nullen = (n) => ({ array: new Float32Array(n * 3), itemSize: 3 });
        const gefuegt = stoffTeil
            ? PC.budgetErzwingen(ECKEN.map((n) => ({ kind: stoffTeil.kind, mat: stoffTeil.mat, position: nullen(n), normal: nullen(n), color: nullen(n) })), { tris: 1e12, draws: 2 }).bericht // prettier-ignore
            : null;
        const derReihe = ECKEN.reduce((a, n) => (a.v + n > PC.BUDGET_GESETZ.teilVertsMax ? { n: a.n + 1, v: n } : { n: a.n, v: a.v + n }), { n: 1, v: 0 }).n; // prettier-ignore
        const s14 = !!gefuegt && gefuegt.vorher.draws === 3 && gefuegt.nachher.draws === 2 && !gefuegt.bruch.length && derReihe === 3;
        console.log(
            `Seh-Wand: ${sehProben.length} Proben (${sehProben.map((p) => p.fall).join(", ")}) · Seh-Klassen ${sehProben.map((p) => new Set(p.teile.map((t) => t.mat && t.mat.seh)).size).join("/")}`
        );
        console.log(
            `Selbsttest Budget-Wand: jede Zeile halbiert/−1 Draw wird rot ${s1 ? "✅" : "❌ " + halb.join(",")} · ` +
                `jede Gitter-Zeile gemessen ${s2 ? "✅" : "❌ " + leer.join(",")} · Laub-Karte 1,5× sprengt das Band ${s3 ? "✅" : "❌"} · ` +
                `Nadel-Karte 1,5× sprengt das Band ${s4 ? "✅" : "❌"} · Kern 0,6 bricht den Steckbrief ${s5 ? "✅" : "❌"} · ` +
                `${gemesseneP.length} Paare (Laub/Nadel, keine Klinge) ${s6 ? "✅" : "❌"} · L0-Karte 1,5× sprengt das Band ${s7 ? "✅" : "❌"} · ` +
                `L0 ohne Rinde schwebt ${s8 ? "✅" : "❌"} · abgesenkte Krone liegt unter dem Boden ${s9 ? "✅" : "❌"} · ` +
                `ohne zusatzBudget fehlt das Budget für ${fehlt.size}/6 Zweit-Kerne ${s10 ? "✅" : "❌ " + [...zweitKerne].filter((c) => !fehlt.has(c)).join(",")} · ` +
                `ungefaltet über draws je Zweit-Art ${s11 ? "✅" : "❌ " + ohneFaltung.join(",")} · ` +
                `Stoff ohne Seh-Klasse bricht ${s12 ? "✅" : "❌"} · Auge→Haut und Glimmen→matt fängt die Kreuz-Linse ${s13 ? "✅" : "❌"} · ` +
                `die Fügung hält den Plan (drei Teile eines Stoffs auf 2 Draws: ${gefuegt ? gefuegt.nachher.draws : "—"}, der Reihe nach ${derReihe}) ${s14 ? "✅" : "❌"}`
        );
        if (!s1 || !s2 || !s3 || !s4 || !s5 || !s6 || !s7 || !s8 || !s9 || !s10 || !s11 || !s12 || !s13 || !s14)
            fails.push("Selbsttest der Budget-Wand feuert nicht");

        // DIE KRONEN-KOSTEN (L/Q/D): die Tabelle je Art × Stufe (Maximum über die Gestalten), dann die Selbsttests —
        //  (L) eine Krone mit verdreifachten Karten (die Eiche-L0 des Samens 7) liegt über 16 Lagen, und die Wand liest
        //      die gebauten Kronen (eine Zeile knapp unter dem kleinsten gemessenen L0-Wert wird rot);
        //  (Q) eine Birke-L1 mit 0,63 der L0 liegt über 0,35, und die Wand liest die gebauten Paare;
        //  (D) eine halbierte Krone (jede Karte mit halber Kante) fällt je Hebung aus dem Band; eine Karte mit 0,8 ihrer
        //      Deckung und eine um ΔE 3 verschobene Kronenfarbe feuern je; die Wand liest jeden Baum der Tafel.
        const proArt = {};
        for (const m of lagenMess) {
            const k = `${m.art}-L${m.lod}`;
            const e = proArt[k] || (proArt[k] = { quad: 0, alpha: 0, n: 0, fall: "" });
            e.n++;
            if (m.quad > e.quad) Object.assign(e, { quad: m.quad, alpha: m.alpha, fall: m.fall });
        }
        const qMax = {};
        for (const [k, p] of Object.entries(quotePaare))
            if (p.l0 > 0 && p.l1 > 0) {
                const art = k.replace(/-s-?\d+$/, "");
                if (!qMax[art] || p.l1 / p.l0 > qMax[art].q) qMax[art] = { q: p.l1 / p.l0, fall: k };
            }
        console.log(
            "Kronen-Kosten (Maximum je Art × Stufe über die Gestalten): " +
                Object.entries(proArt)
                    .sort()
                    .map(([k, e]) => `${k} Lagen ${e.quad.toFixed(1)} (Alpha ${e.alpha.toFixed(1)}, ${e.n} Gestalten)`)
                    .join(" · ") +
                " | Quote L1/L0: " +
                Object.entries(qMax)
                    .sort()
                    .map(([a, e]) => `${a} ${e.q.toFixed(2)}`)
                    .join(" · ")
        );
        // das Bild gegen die Tafel: je Stufe und Hebung die Spanne über die Bäume, die Karte (Deckung, ΔE)
        const spanne = (xs) => (xs.length ? `${Math.min(...xs).toFixed(3)}–${Math.max(...xs).toFixed(3)}` : "—");
        const vh = Object.values(bildMess)
            .map((m) => m.verhaeltnis)
            .filter(Boolean);
        if (vh.length)
            console.log(
                `Bild gegen die Tafel ${TAFEL_STAND} (${vh.length} Bäume): ` +
                    ["L0", "L1"]
                        .map(
                            (st) =>
                                st +
                                " " +
                                ["0°", "30°", "60°"]
                                    .map((h, i) => h + " " + spanne(vh.filter((v) => v[st]).map((v) => v[st][i])))
                                    .join(" · ")
                        )
                        .join(" | ")
            );
        // je Art das Mittel über die Gestalten (das Urteil der Wand)
        const jeArt = {};
        for (const m of Object.values(bildMess)) {
            if (!m.verhaeltnis) continue;
            const e = jeArt[m.art] || (jeArt[m.art] = { L0: [], L1: [] });
            for (const st of ["L0", "L1"]) if (m.verhaeltnis[st]) e[st].push(m.verhaeltnis[st]);
        }
        const mi = (rs, i) => rs.reduce((s2, r) => s2 + r[i], 0) / Math.max(1, rs.length);
        console.log(
            "Bild je Art (Mittel der Gestalten, 0°/30°/60°): " +
                Object.entries(jeArt)
                    .sort()
                    .map(
                        ([a, e]) =>
                            `${a} L0 ${[0, 1, 2].map((i) => mi(e.L0, i).toFixed(2)).join("/")} L1 ${[0, 1, 2].map((i) => mi(e.L1, i).toFixed(2)).join("/")}`
                    )
                    .join(" · ")
        );
        const inBand = (x) => x >= GESTALT_BAND[0] && x <= GESTALT_BAND[1];
        const ausBand = Object.entries(bildMess)
            .filter(([, m]) => {
                const v = m.verhaeltnis;
                if (!v) return true;
                return (
                    ["L0", "L1"].some((st) => !v[st] || !v[st].every(inBand))
                );
            })
            .map(([k]) => k);
        if (ausBand.length)
            console.log(`Gestalten außer ihrem Band: ${ausBand.length} von ${Object.keys(bildMess).length} (${ausBand.join(", ")})`);
        let sL = false,
            sL2 = false,
            sD = false;
        if (kronenProbe) {
            const q3 = bildLagen(kartenVervielfacht(kronenProbe.krone, 3), wand.alpha, kronenProbe.H / LAGEN_TEILER).quad;
            sL = lagenUrteil([{ fall: "eiche-s7-L0 ×3", lod: 0, quad: q3 }], { tree: { 0: { lagen: 16 } } }).length === 1;
            const minL0 = Math.min(...lagenMess.filter((m) => m.lod === 0).map((m) => m.quad));
            sL2 = lagenUrteil(lagenMess, { tree: { 0: { lagen: minL0 - 0.05 } } }).length >= 1;
            const t = tafel && tafel.faelle && tafel.faelle["eiche-s7"];
            if (t) {
                const halb = bildDeckung(kartenSkaliert(kronenProbe.bild, 0.5), wand.alpha, kronenProbe.px).hebung;
                const nur = (m) => bildUrteil({ "eiche-s7": m }, { faelle: { "eiche-s7": t } });
                const echt = { L0: t.L0, L1: t.L1 };
                const gruen = nur(echt).length === 0;
                const kHalb = nur(Object.assign({}, echt, { L0: halb })).length >= 1;
                sD = gruen && kHalb && Object.keys(bildMess).length >= Object.keys(tafel.faelle).length;
            }
        }
        // (W) ein fehlender Schatten-Teil, einer über der Zeile und einer mit 7 Lagen feuern je; die Wand liest die gebauten
        const wB = { tree: { 1: { wurf: { tris: 1200, lagen: 6 } } } };
        const sW =
            wurfUrteil([{ fall: "ohne", teile: 0, tris: 0, lagen: 0 }], wB).length === 1 &&
            wurfUrteil([{ fall: "schwer", teile: 1, tris: 1201, lagen: 3 }], wB).length === 1 &&
            wurfUrteil([{ fall: "dicht", teile: 1, tris: 600, lagen: 7 }], wB).length === 1 &&
            wurfMess.filter((m) => !m.fehlt).length >= 16;
        console.log(
            `Selbsttest Kronen-Kosten: verdreifachte Karten > 16 Lagen ${sL ? "✅" : "❌"} · die Wand liest ${lagenMess.length} Kronen ${sL2 ? "✅" : "❌"} · ` +
                `Schatten-Teil fehlt/schwer/dicht wird rot (${wurfMess.length} gelesen) ${sW ? "✅" : "❌"} · halbierte Krone, Karte 0,8 und Kronenfarbe +12 % Grün fallen aus der Bild-Tafel (${Object.keys(bildMess).length} Bäume) ${sD ? "✅" : "❌"}`
        );
        if (!sL || !sL2 || !sW || !sD) fails.push("Selbsttest der Kronen-Kosten feuert nicht");
        const wMax = wurfMess.reduce((m, x) => (x.tris > m.tris ? x : m), { tris: 0, fall: "—" });
        const wMittel = wurfMess.length ? wurfMess.reduce((s, x) => s + (x.tris || 0), 0) / wurfMess.length : 0;
        console.log(
            `Schatten-Teil (${wurfMess.length} Baum-L1): höchstens ${wMax.tris} Dreiecke (${wMax.fall}), im Mittel ${Math.round(wMittel)}, ` +
                `Karten bis ${wurfMess.reduce((m, x) => Math.max(m, x.lagen || 0), 0).toFixed(1)} Lagen`
        );
    }

    // (R) DIE ARBEIT DES LAGEN-RASTERS und ihr Selbsttest: jede Mutante des Kerns (das ganze Rechteck gefragt · das Innere je
    // Pixel gezählt) MUSS an jedem Fall unter IHREM Namen rot werden, und nur unter ihm
    if (!tafelSchreiben) {
        const rMess = rasterMass();
        const rRot = rasterUrteil(rMess);
        fails.push(...rRot.map((x) => "Raster: " + x.wort));
        const rS = Object.entries(RASTER_MUTANTEN).map(([name, [alt, neu]]) => {
            const mut = kernMutante("phyto", [[alt, neu]]);
            if (!mut.quellen) return `${name}: die Mutante greift nicht (${mut.stellen} Stellen)`;
            const rot = rasterUrteil(rasterMass(mut.quellen));
            return rot.length === RASTER_FAELLE.length && rot.every((x) => x.name === name) ? null : `${name}: rot als [${rot.map((x) => x.name).join(",") || "—"}]`;
        });
        const rOk = rS.every((x) => x === null);
        console.log(
            `Raster-Wand (R): ${rMess.map((m) => `${m.fall} ${m.k ? m.k.toFixed(1) : "—"} Proben je Kanten-Pixel (${m.rufe} Raster, ${m.dreiecke} Dreiecke)`).join(" · ")} ≤ ${RASTER_PROBEN_JE_KANTE} · ` +
                `Selbsttest (Rechteck · Inneres je Pixel) ${rOk ? "✅" : "❌ " + rS.filter(Boolean).join(" · ")}`
        );
        if (!rOk) fails.push("Selbsttest der Raster-Wand feuert nicht");
        // (LB) der Lebenslauf des Baums und sein Selbsttest (rein im vm)
        lebenslaufWand(fails);
        // (Z) der Zerfall des Totholzes und sein Selbsttest (rein im vm)
        zerfallWand(fails);
    }

    // DIE GESTALTEN-WAND — die Zeile und ihr Selbsttest: (14) das Selbsttest-Rezept mit V 2 MUSS als Lüge rot werden;
    // (15) wenigstens eine geprüfte Art zeigt V verschiedene Abdrücke (die Wand ist nicht blind rot); (16) hinter Same 2:
    // das Fahrzeug mit V + 1 MUSS rot werden (das Lack-Gesetz wiederholt sich nach V — Same V + 1 = Same 1).
    if (gestaltWand) {
        const G = gestaltWand;
        const luegen = gestaltenUrteil(G.abdruecke, G.gestalten, G.kernVon);
        const geprueft = Object.keys(G.abdruecke).filter((p) => gestaltenV(G.gestalten, p) >= 2);
        const jeKern = {};
        let gestaltZahl = 0;
        for (const p of geprueft) {
            jeKern[G.kernVon(p)] = (jeKern[G.kernVon(p)] || 0) + 1;
            gestaltZahl += gestaltenV(G.gestalten, p);
        }
        console.log(
            `Gestalten-Wand: ${geprueft.length} Arten/Rezepte mit V ≥ 2, ${gestaltZahl} Gestalten (jede Gestalt 1..V; ` +
                Object.entries(jeKern)
                    .map(([k, n]) => `${k} ${n}`)
                    .join(" · ") +
                `) · Lügen ${luegen.length}` +
                (luegen.length ? ` (${luegen.map((x) => x.replace(/^Gestalten-Lüge: /, "")).join("; ")})` : "") +
                ` · Zweit-Kern-Zug ${G.zweitBauten} Bauten · Hash-Bauten ${G.hashBauten}`
        );
        const s14 = !!G.abdruecke[SELBST_GESTALT] && luegtMit(G, SELBST_GESTALT, 2);
        const s15 = geprueft.some((p) => {
            const V = gestaltenV(G.gestalten, p);
            const h = G.abdruecke[p].h.slice(0, V);
            return h.length === V && h.every(Boolean) && new Set(h).size === V;
        });
        const vAchse = gestaltenV(G.gestalten, SELBST_ACHSE);
        const s16 =
            vAchse >= 2 &&
            !!G.abdruecke[SELBST_ACHSE] &&
            !!G.abdruecke[SELBST_ACHSE].h[vAchse] &&
            luegtMit(G, SELBST_ACHSE, vAchse + 1);
        console.log(
            `Selbsttest Gestalten-Wand: ${SELBST_GESTALT} mit V 2 wird rot ${s14 ? "✅" : "❌"} · V verschiedene Abdrücke gesehen ${s15 ? "✅" : "❌"} · ` +
                `${SELBST_ACHSE} mit V ${vAchse + 1} wird rot (Same ${vAchse + 1} = Same 1) ${s16 ? "✅" : "❌"}`
        );
        if (!s14 || !s15 || !s16) fails.push("Selbsttest der Gestalten-Wand feuert nicht");
    } else fails.push("Gestalten-Wand lief nicht");

    console.log("=== ASSET-VERTRAG v1 — Konformanz-Gate ===");
    console.log(`Goldens: ${files.length} · byte-gleich: ${ok}`);
    wandEnde(fails, "der Generator trifft die eingefrorenen Goldens byte-genau (cv:1). Kein stiller Drift.");
});
