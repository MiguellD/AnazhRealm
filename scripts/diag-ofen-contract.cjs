#!/usr/bin/env node
// diag-ofen-contract.cjs — DER OFEN-VERTRAG (S1 Wände): das Byte-Golden des Tier- und Mensch-Bakes je
// Stoff-Klasse × Gelenk (npm run gate:ofen-contract).
//
// Sein Ausgang war ohne Golden: 3a0248e8 (das Fell folgt der Haut) und 8e6f628c (die Hand-Mitte) bewiesen ihren
// Byte-Stand von Hand („sha256 je Stoff-Klasse × Gelenk, 189 Klassen: 185 byte-gleich, anders nur die vier
// fellSchale@wolf"; „Mensch-Bake byte-gleich, 53 Klassen"). Diese Linse macht den Handbeweis zur Datei.
//
// Fälle: jede Art des Tier-Gesetzbuchs (wolf · fox · bear · deer) und der Mensch, je deklarierte Stufe (kindStages
// kreatur/koerper [0, 1]), Samen 1 (der Ofen liest den Samen nie — die Linse friert die Invarianz ein: Samen 7 ==
// Samen 1). Je Fall drei Arten von Klassen, jede mit eigenem sha256:
//   <fall>|<klasse>|<gelenk>  — die Meshes einer Stoff-Klasse (material.userData.__klasse) an einem Gelenk
//                               (userData.__assetJoint), in traverse-Reihenfolge: Typ · matrixWorld (Float64) ·
//                               Stoff-Signatur (Farbe · Emissiv · Rauheit · Metall · Deckkraft · Stoff-userData) ·
//                               alle Attribute (Name sortiert, itemSize + rohe Bytes) · Index
//   <fall>|gelenk|<name>      — das Gelenk des Skelett-Beipacks (parent · pos · quat · scale)
//   <fall>|beipack            — der übrige Beipack (root · art · base · skinJoints · tailSegs · masse · handMitte)
// Rot nennt den Täter beim Namen: `wolf-L0|fell|earL: sha256 weicht ab`, `…: fehlt im Ist`, `…: neu (nicht im Golden)`.
//
// PLATTFORM: die Bäcker rechnen in three r184 (der Faden) und den Kernen mit sin/cos/pow — Math.pow kippt seit dem Raster in
// tetrapoda-core (skullR) keine Klasse, sin/cos stehen benannt in spec/asset-contract/plattform-ratsche.json (Satz
// `ofen`). Node 22 (CI) und Node 24 (lokal) prägen dieselben Bytes.
//
// Goldens: spec/asset-contract/ofen/golden/bake.json — EINGEFROREN, gemintet NUR wenn die Datei fehlt (oder
// MINT_FORCE=1, ein benannter Vertrags-Akt im Commit).
//   --selftest: (S1) ein verschobenes Gelenk (wolf L0 earL +1 cm, Skelett und Ohr-Haut) → rot genau an
//   gelenk|earL und den Klassen am Gelenk earL · (S2) eine falsche Stoff-Zuordnung (wolf L0: der Zahn am Kopf trägt
//   die Klasse zahnfleisch) → rot an zahn|headGroup (fehlt) und zahnfleisch|headGroup · (S3) korruptes Golden → rot.
//   node scripts/diag-ofen-contract.cjs [--selftest]
"use strict";
const { OFEN_KERNE, fadenQuellen, selbsttestEnde, wandEnde, fadenScope, pruefer, jsonLesen, jsonSchreiben, jsonKlon, ausDatei, SELBSTTEST, path, fs, crypto, vm, stammLib, ROOT } = require("./lib/welt-boot.cjs");
const { probeWand, objektAbdruck } = require("./lib/plattform-probe.cjs");

const GOLDEN_DIR = path.join(ROOT, "spec/asset-contract/ofen/golden");
const GOLDEN = path.join(GOLDEN_DIR, "bake.json");
const SAME = 1;

const { errs, check } = pruefer();

// Die Welt des Ofens: die Engine des Fadens (three r184, `fadenScope`) und die Kerne im node-vm wie im Foundry-Worker; das Math des Gates (die
// Plattform-Probe erreicht so den Guss).
const ladeOfen = () => fadenScope(OFEN_KERNE);

// Die Fälle aus den Gesetzbüchern selbst: jede Art × jede deklarierte Stufe.
function faelle(sb) {
    const out = [];
    const T = sb.__tetrapodaCore;
    const K = sb.__koerperCore;
    for (const [kind, kern] of [
        ["kreatur", T],
        ["koerper", K],
    ]) {
        const stufen = kern.PORTAL_RENDER_CONFIG.lod.kindStages[kind];
        for (const art of Object.keys(kern.PRESETS)) for (const lod of stufen) out.push({ kind, kern, art, lod });
    }
    return out;
}

// Der Fingerabdruck einer gebackenen Gruppe → { schlüssel: { meshes, verts, tris, sha256 } }.
function fingerabdruck(g, fall) {
    const klassen = {};
    const hashes = {};
    g.updateMatrixWorld(true);
    g.traverse((o) => {
        const geo = o.geometry;
        if (!geo || !geo.attributes || !geo.attributes.position) return;
        const m = o.material || {};
        const mu = Object.assign({}, m.userData || {});
        const klasse = mu.__klasse;
        delete mu.__klasse;
        const key = `${fall}|${klasse}|${o.userData && o.userData.__assetJoint}`;
        const h = hashes[key] || (hashes[key] = crypto.createHash("sha256"));
        const k = klassen[key] || (klassen[key] = { meshes: 0, verts: 0, tris: 0 });
        k.meshes++;
        k.verts += geo.attributes.position.count;
        k.tris += (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
        objektAbdruck(h, o, m, {
            ud: Object.keys(mu)
                .sort()
                .map((x) => [x, mu[x]]),
        });
    });
    for (const key in hashes) klassen[key].sha256 = hashes[key].digest("hex");
    const sk = g.userData && g.userData.__skelett;
    if (sk) {
        for (const j of sk.joints)
            klassen[`${fall}|gelenk|${j.name}`] = {
                sha256: stammLib.sha(JSON.stringify([j.parent, j.pos, j.quat, j.scale])),
            };
        const rest = Object.assign({}, sk);
        delete rest.joints;
        klassen[`${fall}|beipack`] = {
            sha256: stammLib.sha(
                JSON.stringify(
                    Object.keys(rest)
                        .sort()
                        .map((x) => [x, rest[x]])
                )
            ),
        };
    }
    return klassen;
}

const fallName = (c) => `${c.art}-L${c.lod}`;
const backe = (sb, c, same) => sb.BAKERS_BY_KIND[c.kind](c.kern, c.art, same, c.lod, null);

// nur: die Menge der Fall-Namen, die gebacken werden (die Plattform-Probe backt nur, was der Kopf ändert) — fehlt sie, backt er alle.
function allesBacken(sb, same, eingriff, nur) {
    const ist = {};
    for (const c of faelle(sb)) {
        if (nur && !nur.has(fallName(c))) continue;
        const g = backe(sb, c, same);
        if (eingriff) eingriff(sb, c, g);
        Object.assign(ist, fingerabdruck(g, fallName(c)));
    }
    return ist;
}

// DIE FÄLLE, DEREN BYTES DER KOPF ÄNDERT (fluss 25): jede Klasse, die gegen das Golden der Datei oder das Golden am Stand
// OFEN_BASIS (Vorgabe HEAD — ein schon geschriebener, ungelandeter Re-Mint zählt so mit) abweicht, fehlt oder neu ist → ihr Fall.
function geaenderteFaelle(ist) {
    const faelle = new Set();
    const gruende = [];
    const golden = [];
    if (fs.existsSync(GOLDEN)) golden.push(["Datei", jsonLesen(GOLDEN).klassen]);
    const basis = process.env.OFEN_BASIS || "HEAD";
    try {
        const rel = path.relative(ROOT, GOLDEN).split(path.sep).join("/");
        const t = require("child_process").execFileSync("git", ["show", `${basis}:${rel}`], {
            cwd: ROOT,
            encoding: "utf8",
            maxBuffer: 1 << 28,
            stdio: ["ignore", "pipe", "ignore"],
        });
        golden.push([basis, JSON.parse(t).klassen]);
    } catch {
        gruende.push(`kein Golden am Stand ${basis}`);
    }
    for (const [wo, g] of golden) {
        const vor = faelle.size;
        for (const z of vergleiche(g, ist)) faelle.add(z.split("|")[0].split(":")[0]);
        gruende.push(`gegen das Golden ${wo === "Datei" ? "der Datei" : "am Stand " + wo}: ${faelle.size - vor} Fälle neu anders`);
    }
    return { faelle, grund: gruende.join(" · ") + (faelle.size ? ` (${[...faelle].join(", ")})` : "") };
}

// DER MINT FOLGT DEM SCHNITT (bewohner12, Gebot 7: die Kosten an der Änderung): ein Mint (MINT_FORCE=1, der Kopf) backt nur die
// Arten, deren Guss eine berührte Funktion erreicht — erreichbar ist, was ein Bäcker (`BAKERS_BY_KIND`) nennt, und was das Genannte
// nennt, über alle Quellen des Fadens (Bezeichner, Eigenschaft, Zeichenkette — der Name ist die Kante, mehr Fälle statt weniger);
// ein Schnitt außerhalb benannter Funktionen (ein Gesetz, eine Tafel, die Fälle selbst) mintet alle, OFEN_MINT_VOLL=1 ebenso. Die
// übrigen Fälle tragen ihr Golden unverändert. Bis hier backte jeder Mint alle 30 Fälle dreimal (Guss, Determinismus, Samen 7):
// Radeon 161 s für einen Kopf, der `spielProgramm` berührte, das kein Bäcker liest.
function mintFolgt(sb) {
    if (process.env.MINT_FORCE !== "1" || process.env.OFEN_MINT_VOLL === "1" || !fs.existsSync(GOLDEN)) return null;
    const basis = process.env.OFEN_BASIS || "HEAD";
    const quellen = fadenQuellen(OFEN_KERNE);
    let diff;
    try {
        diff = require("child_process").execFileSync("git", ["diff", "-U0", basis, "--", ...quellen], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); // prettier-ignore
    } catch {
        return null;
    }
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
            const name = nameVon(n);
            if (name) (def.get(name) || def.set(name, []).get(name)).push(n);
        });
    }
    // die berührten Funktionen: je Stück des Diffs die innerste benannte um seine Zeilen
    const beruehrt = new Set();
    for (const teil of diff.split(/^diff --git /m).slice(1)) {
        const f = (teil.match(/^\+\+\+ b\/(.+)$/m) || [])[1];
        if (!f || !baum[f]) return { arten: null, grund: `${f || "eine Quelle"} fällt aus dem Faden` };
        const { t, b } = baum[f];
        const ab = [0];
        for (let i = t.indexOf("\n"); i !== -1; i = t.indexOf("\n", i + 1)) ab.push(i + 1);
        for (const m of teil.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
            const z0 = Number(m[1]),
                z1 = z0 + Math.max(1, m[2] == null ? 1 : Number(m[2])) - 1;
            for (const z of [z0, z1]) {
                const i = ab[Math.min(Math.max(0, z - 1), ab.length - 1)];
                let innen = null;
                stammLib.wandere(b, (n) => {
                    if (n.start > i || n.end <= i) return false;
                    innen = nameVon(n) || innen;
                    return true;
                });
                if (!innen) return { arten: null, grund: `${f}:${z} liegt außerhalb benannter Funktionen` };
                beruehrt.add(innen);
            }
        }
    }
    const arten = new Set();
    for (const [kind, bf] of Object.entries(sb.BAKERS_BY_KIND)) {
        const erreicht = new Set([bf.name]);
        const reihe = [bf.name];
        while (reihe.length) {
            for (const n of def.get(reihe.pop()) || [])
                stammLib.wandere(n, (k) => {
                    const w = k.type === "Identifier" ? k.name : k.type === "Literal" && typeof k.value === "string" ? k.value : null;
                    if (w && def.has(w) && !erreicht.has(w)) (erreicht.add(w), reihe.push(w));
                });
        }
        if ([...beruehrt].some((n) => erreicht.has(n))) arten.add(kind);
    }
    return { arten, grund: `berührt ${beruehrt.size ? [...beruehrt].join(", ") : "nichts"} gegen ${basis}` };
}

// Vergleich → Abweichungen beim Namen (auch der Selbst-Test ruft ihn).
function vergleiche(golden, ist) {
    const bad = [];
    for (const k of Object.keys(golden)) {
        const g = golden[k];
        const a = ist[k];
        if (!a) bad.push(`${k}: fehlt im Ist`);
        else if (g.sha256 !== a.sha256)
            bad.push(
                `${k}: sha256 weicht ab (${g.sha256.slice(0, 12)}… != ${a.sha256.slice(0, 12)}…)` +
                    (g.verts != null && (g.verts !== a.verts || g.tris !== a.tris)
                        ? ` — ${g.verts}/${g.tris} → ${a.verts}/${a.tris} Ecken/Dreiecke`
                        : "")
            );
    }
    for (const k of Object.keys(ist)) if (!golden[k]) bad.push(`${k}: neu (nicht im Golden)`);
    return bad;
}
const namen = (bad) => bad.map((s) => s.split(":")[0]);

// ── Die Täter des Selbst-Tests (wolf L0) ──
// S1 — ein verschobenes Gelenk: earL wandert 1 cm nach außen, das Skelett UND die Haut am Gelenk.
function taeterGelenk(sb, c, g) {
    if (c.art !== "wolf" || c.lod !== 0) return;
    const j = g.userData.__skelett.joints.find((x) => x.name === "earL");
    j.pos = [j.pos[0] + 0.01, j.pos[1], j.pos[2]];
    g.traverse((o) => {
        if (o.geometry && o.userData && o.userData.__assetJoint === "earL") o.geometry.translate(0.01, 0, 0);
    });
}
// S2 — eine falsche Stoff-Zuordnung: der Zahn am Kopf trägt die Klasse des Zahnfleischs.
function taeterStoff(sb, c, g) {
    if (c.art !== "wolf" || c.lod !== 0) return;
    g.traverse((o) => {
        if (
            o.material?.userData &&
            o.material.userData.__klasse === "zahn" &&
            o.userData.__assetJoint === "headGroup"
        ) {
            o.material = o.material.clone();
            o.material.userData = Object.assign({}, o.material.userData, { __klasse: "zahnfleisch" });
        }
    });
}

// ── DER START DES OFENS: was jeder Studio-Faden rechnet, bevor er antwortet ──
// Die Brücke lädt im Faden als letzte und ruft `foundryModus` (jeder Foundry-Faden beim Start: das Buch, die Bäcker, die
// Helfer); dessen `buildMaterials` prägt die Rinden-Normale (`makeBarkNormal`). Ihre Kerne griffen an gebrochenen Indizes in ein Float32Array: das schreibt nichts (die Spezifikation
// verwirft den Index) und nimmt den langsamen Pfad der Eigenschafts-Namen — Radeon kalt 1,3 s im Buch-Faden vor dem Buch,
// 2,0–3,1 s in jedem der acht Fäden zugleich. Die Linse zählt jeden Zugriff eines Start-Arrays an einem gebrochenen Index
// (Täter beim Namen) und hält die Bytes der Normale (sha256, die Prägung der Saat 99). B3a: jede Start-Leinwand ist eine
// CPU-Leinwand (willReadFrequently) — ihr putImageData auf der GPU-Leinwand wartete im Faden auf den GPU-Prozess (Radeon kalt 2,27 s).
const RINDE_SHA = "039367ab31640d7f";
const BRUECKE = ausDatei("foundry-bruecke.js");
function ofenStart(eingriff) {
    const sb = ladeOfen();
    let bild = null;
    const gpu = [];
    sb.OffscreenCanvas = function (w, h) {
        this.width = w;
        this.height = h;
        this.getContext = (_art, o) => (gpu.push(!(o?.willReadFrequently)), {
            createImageData: (iw, ih) => ({ data: new Uint8ClampedArray(iw * ih * 4) }),
            putImageData: (img) => (bild = img.data),
        });
    };
    if (eingriff) eingriff(sb);
    const zaehl = { gebrochen: 0, zugriffe: 0 };
    const kanonBruch = (k) => {
        if (typeof k !== "string") return false;
        const n = Number(k);
        return String(n) === k && !Number.isInteger(n) && Number.isFinite(n);
    };
    const falle = {
        get(t, k) {
            if (kanonBruch(k)) zaehl.gebrochen++;
            return t[k];
        },
        set(t, k, v) {
            if (kanonBruch(k)) zaehl.gebrochen++;
            t[k] = v;
            return true;
        },
    };
    const echt = {};
    for (const T of ["Float32Array", "Float64Array"]) {
        echt[T] = vm.runInContext(T, sb);
        sb[T] = function (n) {
            zaehl.zugriffe++;
            return new Proxy(new echt[T](n), falle);
        };
    }
    // der Faden-Start selbst: die Brücke lädt als letzte (self.__PHYTO_FOUNDRY_WORKER) und ruft foundryModus
    sb.__PHYTO_FOUNDRY_WORKER = true;
    sb.postMessage = () => {};
    sb.window = undefined; // im Faden gibt es kein Fenster (die Kerne luden mit ihm wie im Labor)
    const t0 = Date.now();
    try {
        vm.runInContext(BRUECKE, sb, { filename: "foundry-bruecke.js" });
    } finally {
        for (const T in echt) sb[T] = echt[T];
    }
    const sha = bild ? stammLib.sha(Buffer.from(bild.buffer)) : null;
    return {
        gebrochen: zaehl.gebrochen,
        gpu: gpu.filter(Boolean).length,
        arrays: zaehl.zugriffe,
        sha,
        ms: Date.now() - t0,
        bytes: bild ? bild.length : 0,
    };
}
// S4 — die alte Rinde: jeder Kern-Zugriff greift, ob er schreibt oder nicht (der Bau vor K60-2).
function taeterRinde(sb) {
    const src = vm.runInContext("makeBarkNormal.toString()", sb);
    const alt = src.replace(/if \(ganz\(k\)\) /g, "").replace(", { willReadFrequently: true }", "");
    if (alt === src)
        throw new Error(
            "S4: die Schreib-Regel `if (ganz(k))` fehlt in makeBarkNormal — der Selbst-Test kennt den Kern nicht mehr"
        );
    vm.runInContext(alt, sb);
}

(async function main() {
    const selbsttest = SELBSTTEST;
    const sb = ladeOfen();
    check(
        "Ofen geladen (BAKERS_BY_KIND.kreatur + .koerper, __tetrapodaCore + __koerperCore)",
        !!(
            sb.BAKERS_BY_KIND?.kreatur &&
            sb.BAKERS_BY_KIND.koerper &&
            sb.__tetrapodaCore &&
            sb.__koerperCore
        )
    );
    const t0 = Date.now();
    const F = faelle(sb);
    // (der Mint folgt dem Schnitt, `mintFolgt`: gebacken werden die erreichten Arten, die übrigen Fälle tragen ihr Golden — jeder
    // Guss unten, Determinismus und Samen 7 eingeschlossen, liest dieselbe Mischung)
    const mint = selbsttest ? null : mintFolgt(sb);
    const mintNur = mint && mint.arten ? new Set(F.filter((c) => mint.arten.has(c.kind)).map(fallName)) : null;
    const goldenJe = mintNur ? Object.entries(jsonLesen(GOLDEN).klassen) : null;
    const backen = (s, same) => {
        if (!mintNur) return allesBacken(s, same);
        const teil = allesBacken(s, same, null, mintNur);
        // (in der Folge des Goldens — ein Mint ohne Änderung schreibt es byte-gleich; neue Klassen hinten)
        const aus = {};
        for (const [k, v] of goldenJe) {
            if (!mintNur.has(k.split("|")[0])) aus[k] = v;
            else if (k in teil) aus[k] = teil[k];
        }
        for (const k in teil) if (!(k in aus)) aus[k] = teil[k];
        return aus;
    };
    if (mint) console.log(`      ↳ der Mint folgt dem Schnitt: ${mintNur ? mintNur.size : F.length} von ${F.length} Fällen gebacken — ${mint.grund}`);
    const ist = backen(sb, SAME);
    const n = (re) => Object.keys(ist).filter((k) => re.test(k)).length;
    const stoffTier = Object.keys(ist).filter((k) => !/\|gelenk\||\|beipack$/.test(k) && !/^mensch-/.test(k)).length;
    const stoffMensch = Object.keys(ist).filter((k) => !/\|gelenk\||\|beipack$/.test(k) && /^mensch-/.test(k)).length;
    console.log(
        `      ↳ ${F.length} Fälle gebacken in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${stoffTier} Stoff-Klassen × Gelenk Tier, ${stoffMensch} Mensch, ${n(/\|gelenk\|/)} Gelenke, ${n(/\|beipack$/)} Beipacks`
    );

    if (selbsttest) {
        console.log("=== SELBST-TEST: die Ofen-Linse nennt den Täter beim Namen ===");
        const s1 = vergleiche(ist, allesBacken(ladeOfen(), SAME, taeterGelenk));
        const erwartet1 = Object.keys(ist).filter((k) => /^wolf-L0\|(.+\|earL|gelenk\|earL)$/.test(k));
        check(
            `S1 verschobenes Gelenk (wolf L0 earL +1 cm): rot genau an ${erwartet1.length} Klassen — ${erwartet1.join(", ")}`,
            erwartet1.length >= 2 && JSON.stringify(namen(s1).sort()) === JSON.stringify(erwartet1.sort()),
            s1.slice(0, 4).join(" · ")
        );
        const s2 = vergleiche(ist, allesBacken(ladeOfen(), SAME, taeterStoff));
        check(
            "S2 falsche Stoff-Zuordnung (wolf L0: Zahn am Kopf als zahnfleisch): rot an zahn|headGroup (fehlt) und zahnfleisch|headGroup",
            s2.some((s) => s.startsWith("wolf-L0|zahn|headGroup: fehlt im Ist")) &&
                s2.some((s) => s.startsWith("wolf-L0|zahnfleisch|headGroup: sha256 weicht ab")) &&
                s2.length === 2,
            s2.join(" · ")
        );
        const korrupt = jsonKlon(ist);
        const k0 = Object.keys(korrupt)[0];
        korrupt[k0].sha256 = (korrupt[k0].sha256[0] === "0" ? "1" : "0") + korrupt[k0].sha256.slice(1);
        const s3 = vergleiche(korrupt, ist);
        check("S3 korruptes Golden: rot an genau der Klasse", s3.length === 1 && s3[0].startsWith(k0 + ": sha256"));
        const s4 = ofenStart(taeterRinde);
        check(
            `S4 die alte Rinde (jeder Kern-Zugriff greift, GPU-Leinwand): rot an makeBarkNormal mit ${s4.gebrochen} gebrochenen Zugriffen und ${s4.gpu} GPU-Leinwand, dieselben Bytes`,
            s4.gebrochen > 0 && s4.gpu > 0 && !!s4.sha && s4.sha.startsWith(RINDE_SHA),
            `${s4.ms} ms`
        );
        // der Selbsttest: ein verschobenes Gelenk und eine falsche Stoff-Zuordnung werden rot beim Namen.
        selbsttestEnde(errs);
        process.exit(0);
    }

    console.log("=== OFEN-VERTRAG — Tier- und Mensch-Bake je Stoff-Klasse × Gelenk (foundry-core BAKERS_BY_KIND) ===");
    // 1) Determinismus: ein zweiter Guss in einem frischen Kontext ist byte-gleich.
    const zwei = vergleiche(ist, backen(ladeOfen(), SAME));
    check(
        `Determinismus: ein frischer Ofen gießt alle ${Object.keys(ist).length} Klassen byte-gleich`,
        zwei.length === 0,
        zwei[0]
    );
    // 2) Samen-Invarianz: der Ofen liest den Samen nie (Synthese §2.3 „Gestalten ehrlich") — eingefroren.
    const s7 = vergleiche(ist, backen(sb, 7));
    check("Samen-Invarianz: Samen 7 == Samen 1 je Klasse (der Ofen liest den Samen nie)", s7.length === 0, s7[0]);
    // 2b) DIE SPREIZ-POSE IST EINE FESTE DREHUNG (foundry-core SPREIZ_GESETZ, w28-leib-kanon Nummer 4c): ihr cos und sin stehen als
    // Zahlen im Gesetz, damit der Guss für sie keine Transzendente ruft — sie müssen zu ihrem Winkel passen (auf 1e-15)
    const SG = sb.SPREIZ_GESETZ || {};
    const sgFehl = Object.keys(SG).filter((jn) => !(Math.abs(Math.cos(SG[jn].w) - SG[jn].c) < 1e-15 && Math.abs(Math.sin(SG[jn].w) - SG[jn].s) < 1e-15));
    check(`Spreiz-Gesetz: cos und sin je Gelenk passen zum Winkel (${Object.keys(SG).length} Gelenke)`, Object.keys(SG).length === 4 && sgFehl.length === 0, sgFehl.join(", "));
    // 3) Die Klassen-Zahl je Gesetzbuch.
    check(
        `Stoff-Klassen × Gelenk: Tier ${stoffTier} + Mensch ${stoffMensch} = ${stoffTier + stoffMensch} (der Handbeweis: 136 + 53 = 189)`,
        stoffTier + stoffMensch > 0
    );
    // 3b) JEDER HAAR-STIL GIESST — gewandert in gate:mensch-anatomie (w7-gesicht, `kopfJe`): dort gießt jeder Stil der
    // Kappen-Tafel ganz (L0 samt jeder Zeile von haarStreu) und hält das Gesicht an beiden Rändern seines Genoms.
    // 4) Das Golden: einfrieren beim ersten Lauf, danach byte-exakt. Die Fälle, deren Bytes der Kopf ändert, merkt sich der
    // Schritt VOR dem Mint (gegen das Golden der Datei und das Golden am Stand OFEN_BASIS, Vorgabe HEAD) — sie allein gehen
    // in die Plattform-Probe (6).
    const geaendert = geaenderteFaelle(ist);
    if (!fs.existsSync(GOLDEN) || process.env.MINT_FORCE === "1") {
        fs.mkdirSync(GOLDEN_DIR, { recursive: true });
        jsonSchreiben(GOLDEN, {
                    vertrag: "ofen",
                    minted: "foundry-core BAKERS_BY_KIND.kreatur/.koerper(kern, art, 1, lod, null) — sha256 je Stoff-Klasse × Gelenk, je Gelenk, je Beipack",
                    klassen: ist,
                }, 1, "\n");
        console.log(
            `  🧊 GOLDEN GEMINTET (${Object.keys(ist).length} Klassen) → ${path.relative(ROOT, GOLDEN)} — ab jetzt EINGEFROREN`
        );
    }
    const golden = jsonLesen(GOLDEN).klassen;
    const diffs = vergleiche(golden, ist);
    check(`Golden byte-exakt (${Object.keys(golden).length} Klassen)`, diffs.length === 0, diffs[0] || "");
    for (let i = 1; i < Math.min(diffs.length, 40); i++) console.log(`      ↳ ${diffs[i]}`);
    if (diffs.length > 40) console.log(`      ↳ … ${diffs.length - 40} weitere`);

    // 5) DER START DES OFENS: die Rinden-Normale jedes Studio-Fadens greift nie an einen gebrochenen Index.
    const start = ofenStart();
    check(
        `Start des Ofens (die Brücke im Faden, foundryModus): makeBarkNormal greift ${start.gebrochen}-mal an einen gebrochenen Index (Soll 0, ${start.arrays} Start-Arrays) und malt auf ${start.gpu} GPU-Leinwand (Soll 0: dort wartet putImageData auf den GPU-Prozess)`,
        start.gebrochen === 0 && start.gpu === 0,
        `${start.ms} ms`
    );
    check(
        `Start des Ofens: die Rinden-Normale prägt ihre Bytes (sha256 ${RINDE_SHA}…, ${start.bytes} Bytes)`,
        !!start.sha && start.sha.startsWith(RINDE_SHA) && start.bytes === 512 * 512 * 4,
        start.sha ? start.sha.slice(0, 16) : "kein Bild"
    );

    // 6) PLATTFORM-PROBE (scripts/lib/plattform-probe.cjs): jeder Guss noch einmal mit ±1 ULP auf jeder Transzendenten —
    // NUR die Fälle, deren Golden-Bytes der Kopf ändert (Gebot 7: die Kosten hängen an der Änderung, nie an der Weltgröße).
    // Vorher backte jeder Guss alle Fälle (2 + 2 × einzeln + 2 Güsse und die Halbierung je Täter, an der GTX in 3 600 s ohne
    // Ende); ohne geänderten Fall ist die Probe leer und sagt das. OFEN_PROBE_VOLL=1 backt alle (der Nenner der Ratsche).
    const nur = process.env.OFEN_PROBE_VOLL === "1" ? null : geaendert.faelle;
    const teilKlassen = nur ? new Set(Object.keys(ist).filter((k) => nur.has(k.split("|")[0]))) : null;
    console.log(
        nur
            ? `      ↳ die Probe folgt der Änderung: ${nur.size} von ${F.length} Fällen (${teilKlassen.size} von ${Object.keys(ist).length} Klassen) — ${geaendert.grund}`
            : `      ↳ die Probe backt alle ${F.length} Fälle (OFEN_PROBE_VOLL=1)`
    );
    await probeWand(
        "ofen",
        {
            teil: teilKlassen,
            laden: ladeOfen,
            bauen: (s) => {
                const r = {};
                const k = allesBacken(s, SAME, null, nur);
                for (const x in k) r[x] = k[x].sha256;
                return r;
            },
        },
        check
    );

    wandEnde(errs, "der Ofen-Vertrag steht: Tier und Mensch gießen je Stoff-Klasse × Gelenk, je Gelenk und je Beipack byte-gleich zum Golden, deterministisch und samen-invariant; Math.pow erreicht keine Klasse.");
})();
