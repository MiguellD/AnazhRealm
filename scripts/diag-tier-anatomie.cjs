#!/usr/bin/env node
// diag-tier-anatomie.cjs — DIE ANATOMIE-LINSE DER TIERE
// (npm run gate:tier-anatomie). Sie misst die GEBACKENE Gestalt — denselben Bäcker, den Worker und Wirt rufen
// (foundry-core BAKERS_BY_KIND.kreatur, three r184 im node-vm wie im Foundry-Worker) — an der Haut der Ruhe-Pose,
// normiert auf den Widerrist W, gegen das SOLL des Gesetzbuchs (tetrapoda-core ANATOMIE_SOLL, die Natur-Bänder je Art):
//   widerristM · brustTiefe · aufzug · rumpf · unterarm · kopfHoehe · ohr · rute   (die Gestalt)
//   kontrast (Bauch/Rücken) · lauf (Läufe/Flanke) · spitze (Rutenspitze/Flanke)    (das Fell-Muster am Vertex)
// Rot nennt den Täter: `fox rute 0.62 < 0.7`. Dazu je Art die Dreiecke beider Stufen gegen die Budget-Zeile
// (PORTAL_RENDER_CONFIG.lod.budget.kreatur) — die Gestalt hält ihr Budget.
//   --selftest: (S1) der Rumpf 1,4× gestreckt → brustTiefe rot · (S2) das Muster einfarbig → kontrast rot ·
//   (S3) der Maßstab 1 → widerristM rot · (S4) der Hals 1,8× breit → halsBreite rot · (S5) der Kopf in den Hals
//   geschoben → kopfFrei rot · (S6) die Läufe ohne ihre Fell-Zeilen → beinUnten kahl · (S7) die Wurzel ohne
//   Deck-Mantel und Rumpf-Zeilen → rumpf kahl · (S8) der Kopf ohne Schalen → Kopf-Fell rot · (S9) die äußerste Schale
//   kehrt zurück → äußerste rot · (S10) das Kopf-Fell unter der Wolle-Schwelle → Kopf-Fell kahl · (S17) jedes Tier im Alter des
//   Buchs gegossen → das Kalb ist das verkleinerte Alttier mit Geweih · (S18) der Guss überhört das Alter →
//   der Welpe ist der verkleinerte Wolf mit dem Fang des Alttiers · (S19) der Ofen liest das Muster ohne das Kleid des Alters →
//   Fleckenkleid fehlt · (S20) die Geburt ohne Wurf-Gesetz → das Junge kommt allein · (S21) die Mutter
//   gründet keine Familie → Junge außerhalb der Familie ihrer Mutter · (S22) die Chance des Wurfs ohne ÷ mittlerer Wurf → die
//   Jungen je Jahr brechen die Bilanz · (S23) das Leben in einem zweiten Jahr (refS 2 100 s) → Lebensdauer des Fuchses 0,55 a ·
//   (S24) der Wurf ohne Fenster → Wurf außerhalb des Fensters · (S25) die Rate je Takt als feste Zahl → die Jungen am doppelten
//   Takt halbiert, die Rate beim Namen · (S26) die Geburt ohne Bau → die Bärin gebiert im April. Die Linse feuert, sonst ist sie vakuös.
// DIE JUNG-LINSE (`--kalb` allein, ~1,5 min): je Art mit Jung-Zeile (tetrapoda JUNG_GESTALT) das Junge der ersten Guss-Stufe am
// Ofen, die späteren am Gesetz, gegen das Band der Natur; das Fleckenkleid des Kalbs an der Ecken-Farbe der Schalen.
// DER WURF IM BESTAND (`--bestand` allein, Sekunden): die Geburt des Stamms über zwei Jahre des Planeten (`bestandUrteil`).
// Dazu kopfFrei (Anteil der Kopf-Länge vor der Leib-Haut) und halsBreite (die Leib-Haut auf 60 % Schulter → Kopf).
// DIE KAHL-LINSE: je Region (rumpf · hals · beinOben · beinUnten · rute — nach dem dominanten Bone
// der Schale) der Anteil der innersten Fell-Schale, deren Dichte unter der Wolle-Schwelle des Welt-Materials liegt
// (aSchale.y < 0,05: dort deckt keine Unterwolle — Stamm, Klasse fellSchale). Rot über KAHL_MAX.
// DIE GANG-LINSE (`--gang` allein, node, unter 1 s; `--gang --selftest`): das EINE Gang-Gesetz der Tiere (tetrapoda `gangSchritt`)
// je Art (Hirsch, Wolf, Pferd — L = HUF.beinJeWiderrist × die Mitte des Widerrists aus ANATOMIE_SOLL) und Gangart gegen die
// Bänder der Quelle: λ/L ÷ Alexander & Jayes 1983 (2,3 · v̂^0,6) in 0,9–1,1 · der Tastgrad der Gangart (Hildebrand 1965,
// Alexander 1984: Schritt 0,6–0,7, Trab 0,4–0,5, Galopp 0,2–0,3) · die Kadenz: der Wolf galoppiert bei 8,7 m/s mit ~3 Hz
// (± 15 %), das Pferd geht 1,37 · 1,82 m/s mit 0,863 · 0,940 Hz (Clayton 1995, ± 10 %), die Kadenz derselben Gangart fällt über
// die Arten mit M^−0,14 (Heglund, Taylor & McMahon 1974; ± 0,04). Neben jeder Zahl steht der Deckel bei festem Tastgrad (der
// Tastgrad weicht dem Bein nicht, die Klasse vor dem Schnitt) — --selftest: er fährt als Zeile des Gesetzes → ROT beim Namen.
//   node scripts/diag-tier-anatomie.cjs [--selftest] [--json] [--gang]
"use strict";
const { urteilEnde, fadenScope, SELBSTTEST, OFEN_KERNE } = require("./lib/welt-boot.cjs");
if (process.argv.includes("--gang")) {
    require("../planet-core.js");
    require("../tetrapoda-core.js");
    require("../klang-core.js");
    const TC = globalThis.__tetrapodaCore,
        AS = TC.ANATOMIE_SOLL,
        bein = globalThis.__klangCore.HUF.beinJeWiderrist,
        g = TC.GANG_GESETZ.g;
    const mitte = (b) => (b[0] + b[1]) / 2;
    // die Masse: Wolf 40 kg und Hirsch 94 kg (tetrapoda-core, die Zeilen der Masse), das Pferd aus seinem Soll
    const ARTEN_GANG = {
        hirsch: { L: bein * mitte(AS.deer.widerristM), kg: 94 },
        wolf: { L: bein * mitte(AS.wolf.widerristM), kg: 40 },
        pferd: { L: bein * mitte(AS.pferd.widerristM), kg: mitte(AS.pferd.masseKg) },
    };
    const GAENGE = [
        ["schritt", 0.5, undefined, [0.6, 0.7]],
        ["trab", 1.2, "trab", [0.4, 0.5]],
        ["galopp", 3.5, "galopp", [0.2, 0.3]],
    ];
    const FEST = Object.freeze({ tastgradBoden: [0.65, 0.5, 0.3] }); // der Boden = der Tastgrad der Gangart: er weicht dem Bein nie
    const KADENZ = [
        ["wolf", 8.7, "galopp", 3.0, 0.15, "Natur ~3 Hz"],
        ["pferd", 1.37, undefined, 0.863, 0.1, "Clayton 1995"],
        ["pferd", 1.82, undefined, 0.94, 0.1, "Clayton 1995"],
    ];
    const TAETER = "Täter: tetrapoda gangSchritt (der Deckel des Beins: der Tastgrad weicht ihm nicht — tastgradBoden · winkelLauf)";
    const urteil = (Z) => {
        const v = [],
            roh = {},
            fTrab = {};
        for (const [art, A] of Object.entries(ARTEN_GANG))
            for (const [gang, vh, vor, tb] of GAENGE) {
                const vM = vh * Math.sqrt(g * A.L),
                    s = TC.gangSchritt(vM, A.L, Z, vor);
                const lamL = s.schritt / A.L,
                    r = lamL / (2.3 * Math.pow(vh, 0.6)),
                    f = vM / s.schritt;
                if (gang === "trab") fTrab[art] = f;
                roh[art + " " + gang] = { lamL, r, tast: s.tast, f };
                const wo = `${art} ${gang} v̂ ${vh}`;
                if (s.art !== gang) v.push(`${wo}: Gangart ${s.art}`);
                if (!(r >= 0.9 && r <= 1.1)) v.push(`${wo}: λ/L ${lamL.toFixed(2)} = ${r.toFixed(2)} × Alexander & Jayes (Soll 0,9–1,1) — ${TAETER}`);
                if (!(s.tast >= tb[0] - 1e-9 && s.tast <= tb[1] + 1e-9)) v.push(`${wo}: Tastgrad ${s.tast.toFixed(3)} (Soll ${tb[0]}–${tb[1]})`);
            }
        for (const [art, vM, vor, soll, tol, q] of KADENZ) {
            const f = vM / TC.gangSchritt(vM, ARTEN_GANG[art].L, Z, vor).schritt;
            roh[`${art} ${vM} m/s`] = { f, soll };
            if (Math.abs(f / soll - 1) > tol) v.push(`${art} ${vM} m/s: Kadenz ${f.toFixed(2)} Hz (${q} ${soll} ± ${tol * 100} %) — ${TAETER}`);
        }
        const exp = Math.log(fTrab.wolf / fTrab.pferd) / Math.log(ARTEN_GANG.wolf.kg / ARTEN_GANG.pferd.kg);
        roh.exponent = exp;
        if (Math.abs(exp + 0.14) > 0.04) v.push(`Kadenz im Trab ∝ M^${exp.toFixed(3)} (Heglund, Taylor & McMahon 1974 −0,14 ± 0,04)`);
        return { v, roh };
    };
    if (SELBSTTEST) {
        console.log("=== SELBST-TEST: die Gang-Linse feuert am Deckel mit festem Tastgrad ===");
        const { v } = urteil(FEST);
        for (const z of v) console.log("  [Selbsttest] ❌ " + z);
        const muss = [/^wolf trab v̂ 1\.2: λ\/L .* Täter: tetrapoda gangSchritt/, /^hirsch galopp v̂ 3\.5: λ\/L/, /^wolf 8\.7 m\/s: Kadenz/];
        const fehlt = muss.filter((m) => !v.some((z) => m.test(z)));
        return void urteilEnde(fehlt.length, `\n❌ SELBST-TEST ROT — der feste Tastgrad geht unerkannt durch (${fehlt.join(" · ")}).`, "\n✅ SELBST-TEST GRÜN — der feste Tastgrad fällt beim Namen."); // prettier-ignore
    }
    console.log("=== DIE GANG-LINSE: der Schritt der Tiere gegen Alexander & Jayes, Hildebrand, Clayton, Heglund (fester Tastgrad → Gesetz) ===");
    const neu = urteil(null),
        alt = urteil(FEST).roh;
    for (const [k, n] of Object.entries(neu.roh)) {
        const a = alt[k];
        if (k === "exponent") console.log(`  Kadenz im Trab ∝ M^${a.toFixed(3)} → M^${n.toFixed(3)}`);
        else if (n.lamL === undefined) console.log(`  ${k}: Kadenz ${a.f.toFixed(3)} → ${n.f.toFixed(3)} Hz (Soll ${n.soll})`);
        else console.log(`  ${k}: λ/L ${a.lamL.toFixed(2)} → ${n.lamL.toFixed(2)} (${a.r.toFixed(2)} → ${n.r.toFixed(2)} × A&J) · Tastgrad ${a.tast.toFixed(3)} → ${n.tast.toFixed(3)} · Kadenz ${a.f.toFixed(2)} → ${n.f.toFixed(2)} Hz`); // prettier-ignore
    }
    if (process.argv.includes("--json")) console.log(JSON.stringify(neu.roh, null, 1));
    return void urteilEnde(neu.v.length, `\n❌ ROT — ${neu.v.length} Abweichung(en):\n  ` + neu.v.join("\n  "), "\n✅ GRÜN — jede Art schreitet nach dem Gesetz, der Deckel greift erst, wo das Bein nicht weiter reicht."); // prettier-ignore
}
// DAS HEIM DES BESTANDS (`--heim` allein, node, Millisekunden; `--heim --selftest`): das Gesetz tetrapoda `heimOrt` (HEIM_GESETZ)
// über jede Gattung des Lebensraums und 240 Saaten einer Region mit Siedlung (ein Reich von 60–150 m, Reich des Dorfs 112 m),
// See und Fluss, Wald und Wiese — der Anker liegt wie im Verzeichnis irgendwo in der Region, jeder zweite im Reich. Das Heim
// liegt nie im Reich und nie im Wasser und trägt die Gattung; der erste Leib steht binnen der halben Seite (100 m, das Maß des
// Entlaufens `_bestandEntlaufen`) von ihm. --selftest: der Täter ist die Spirale bis 198 m vom Anker ohne Heim (bis herde1,
// `_bestandLeibOrt`) — sie gebiert entlaufen und lässt den Anker in der Siedlung → ROT beim Namen. DAS EINE GESETZ (herde2,
// tetrapoda `lebensraumAm`): dasselbe trägt die Kapazität des Gaus je Zelle (keine Zelle in Reich oder Wasser) und den Ort
// jedes Tods (das Heim, ohne Heim der nächste freie Grund) — der Täter des Selbsttests fragt dort nur die Boden-Klasse und den Anker.
if (process.argv.includes("--heim")) {
    require("../planet-core.js");
    require("../tetrapoda-core.js");
    const TC = globalThis.__tetrapodaCore,
        L = TC.LEBENSRAUM_GESETZ,
        H = TC.HEIM_GESETZ;
    const S = TC.BESTAND_GESETZ.revierM * Math.sqrt(Math.PI),
        halb = S / 2;
    const zug = (s) => () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) | 0), (s >>> 0) / 4294967296);
    const welt = (saat) => {
        const u = zug(saat * 7919 + 13);
        const ort = { x: u() * S, z: u() * S, r: 60 + 90 * u() };
        const see = { x: u() * S, z: u() * S, r: 30 + 50 * u() };
        const fluss = { z: (u() - 0.5) * 3 * S, b: 6 + 10 * u() };
        const ph = u() * 6.283;
        const sd = (x, z) => 0.5 + 0.45 * Math.sin(x / 70 + ph) * Math.cos(z / 90 - ph);
        const reich = (x, z) => Math.hypot(x - ort.x, z - ort.z) <= ort.r;
        const land = (x, z) => Math.hypot(x - see.x, z - see.z) > see.r && Math.abs(z - fluss.z) > fluss.b;
        const klasse = (x, z) => TC.bodenKlasse(Math.max(0, Math.abs(z - fluss.z) - fluss.b), 0, sd(x, z), L);
        // dieselbe Welt als Leser des Lebensraums am Ort (tetrapoda `lebensraumAm`, herde2): Wildnis, Hülle des Orts, Land, Klasse
        const leser = { wildnis: () => true, orte: TC.ortFeld([ort.x, ort.z, ort.r], 256), land, flussRand: (x, z) => ({ dist: Math.abs(z - fluss.z), halfW: fluss.b }), hang: () => 0, bestand: sd }; // prettier-ignore
        // der Anker des Gesetzes fragt nur die Saat: jeder zweite liegt im Reich des Orts
        const a = u() < 0.5 ? { x: ort.x + (u() - 0.5) * ort.r, z: ort.z + (u() - 0.5) * ort.r } : { x: u() * S, z: u() * S };
        return { reich, land, klasse, a, leser };
    };
    const urteil = (alt) => {
        const v = [],
            z = { tiere: 0, ankerReich: 0, heimReich: 0, heimWasser: 0, ohneHeim: 0, entlaufen: 0, fernMax: 0, gauZellen: 0, gauReich: 0, gauWasser: 0, aasReich: 0, aasWasser: 0 }; // prettier-ignore
        for (const g of Object.keys(L.gattung))
            for (let saat = 1; saat <= 240; saat++) {
                const W = welt(saat);
                const lebt = (x, z) => TC.lebensraum(g, W.klasse(x, z), L) > 0;
                const gilt = (x, z) => TC.lebensraumAm(g, W.leser, x, z, L) > 0;
                z.tiere++;
                // DIE KAPAZITÄT DES GAUS (voxel-worker `gauFeldBauen`): je Zelle zu 10 m über der Region die Eignung — der Täter fragt nur
                // die Boden-Klasse (bis herde2), das Gesetz den Lebensraum am Ort; gezählt wird, was in Reich oder Wasser trägt
                for (let cx = 5; cx < S; cx += 10)
                    for (let cz = 5; cz < S; cz += 10) {
                        const lr = alt ? TC.lebensraum(g, W.klasse(cx, cz), L) : TC.lebensraumAm(g, W.leser, cx, cz, L);
                        if (!(lr > 0)) continue;
                        z.gauZellen++;
                        if (W.reich(cx, cz)) z.gauReich++;
                        else if (!W.land(cx, cz)) z.gauWasser++;
                    }
                if (W.reich(W.a.x, W.a.z)) z.ankerReich++;
                let heim, leib;
                if (alt) {
                    // der Täter: das Heim ist der Anker, der Leib am ersten freien Punkt der Spirale 25 m × √k (k < 64) um ihn
                    heim = W.a;
                    const imRaum = lebt(W.a.x, W.a.z);
                    for (let k = 0; k < 64 && !leib; k++) {
                        const [x, zz] = [W.a.x + Math.cos(k * 2.39996) * 25 * Math.sqrt(k), W.a.z + Math.sin(k * 2.39996) * 25 * Math.sqrt(k)]; // prettier-ignore
                        if (W.land(x, zz) && !W.reich(x, zz) && (!imRaum || lebt(x, zz))) leib = { x, z: zz };
                    }
                } else {
                    heim = TC.heimOrt(W.a.x, W.a.z, gilt, H.sucheM, H.schrittM);
                    leib = heim && TC.heimOrt(heim.x, heim.z, gilt, H.geburtM, H.schrittM);
                }
                // DER ORT DES TODS (`_bestandTodOrt`): der Täter legt das Aas an den Anker, das Gesetz an das Heim, ohne Heim auf den
                // nächsten freien Grund (`lebensraumFrei`)
                const frei = (x, zz) => TC.lebensraumFrei(W.leser, x, zz);
                const aas = alt ? W.a : heim || TC.heimOrt(W.a.x, W.a.z, frei, H.sucheM, H.schrittM) || W.a;
                if (W.reich(aas.x, aas.z)) z.aasReich++;
                else if (!W.land(aas.x, aas.z)) z.aasWasser++;
                if (!heim) {
                    z.ohneHeim++;
                    continue;
                }
                if (W.reich(heim.x, heim.z)) z.heimReich++;
                if (!W.land(heim.x, heim.z)) z.heimWasser++;
                if (!leib) continue;
                const d = Math.hypot(leib.x - heim.x, leib.z - heim.z);
                z.fernMax = Math.max(z.fernMax, d);
                if (d > halb) z.entlaufen++;
            }
        if (z.heimReich) v.push(`${z.heimReich} von ${z.tiere} Heimen im Reich eines Orts — Täter: das Heim ist der Anker des Gesetzes`); // prettier-ignore
        if (z.heimWasser) v.push(`${z.heimWasser} von ${z.tiere} Heimen im Wasser`);
        if (z.gauReich || z.gauWasser) v.push(`${z.gauReich} Zellen der Kapazität im Reich eines Orts, ${z.gauWasser} im Wasser (von ${z.gauZellen}) — Täter: das Feld des Gaus fragt nur die Boden-Klasse`); // prettier-ignore
        if (z.aasReich || z.aasWasser) v.push(`${z.aasReich} Leichname im Reich eines Orts, ${z.aasWasser} im Wasser (von ${z.tiere}) — Täter: das Aas liegt am Anker`); // prettier-ignore
        if (z.entlaufen) v.push(`${z.entlaufen} von ${z.tiere} Leibern entlaufen geboren (fernster ${z.fernMax.toFixed(0)} m > ${halb.toFixed(0)} m) — Täter: die Spirale bis 198 m vom Anker`); // prettier-ignore
        return { v, z };
    };
    const t0 = Date.now();
    const neu = urteil(false),
        alt = urteil(true);
    if (SELBSTTEST) {
        console.log("=== SELBST-TEST: die Heim-Linse feuert an der Spirale vom Anker ohne Heim ===");
        for (const s of alt.v) console.log("  [Selbsttest] ❌ " + s);
        const muss = [/Heimen im Reich eines Orts/, /Leibern entlaufen geboren/, /Zellen der Kapazität im Reich/, /Leichname im Reich/];
        const fehlt = muss.filter((m) => !alt.v.some((s) => m.test(s)));
        return void urteilEnde(fehlt.length, `\n❌ SELBST-TEST ROT — der Täter geht unerkannt durch (${fehlt.join(" · ")}).`, "\n✅ SELBST-TEST GRÜN — der Anker als Heim fällt beim Namen."); // prettier-ignore
    }
    console.log(`=== DAS HEIM DES BESTANDS: ${Object.keys(L.gattung).length} Gattungen × 240 Saaten, Anker → Heim → Leib (${Date.now() - t0} ms) ===`); // prettier-ignore
    for (const k of Object.keys(neu.z)) console.log(`  ${k}: ${+alt.z[k].toFixed(1)} → ${+neu.z[k].toFixed(1)}`);
    return void urteilEnde(neu.v.length, `\n❌ ROT — ${neu.v.length} Abweichung(en):\n  ` + neu.v.join("\n  "), "\n✅ GRÜN — jedes Heim, jede Zelle der Kapazität und jeder Leichnam liegt auf freiem Grund im Lebensraum, jeder Leib wird zu Hause geboren."); // prettier-ignore
}

const NUR_ART = process.argv.indexOf("--art"); // Hand-Lauf einer Art: --art deer
const ARTEN = NUR_ART > 0 ? [process.argv[NUR_ART + 1]] : ["wolf", "fox", "bear", "deer"];
const WOLLE_SCHWELLE = 0.05; // aSchale.y, ab der die inneren Schalen decken (Welt-Material fellSchale)
const KAHL_MAX = 0.02; // höchster kahler Anteil je Region
const KOPF_KAHL_MAX = 0.1; // höchster kahler Anteil des Kopf-Fells (das Fell weicht Auge, Nase, Lefze, Zahn und Ohr)
const BEIN_OBEN = new Set(["flU", "frU", "hlT", "hrT", "legFL", "legFR", "legHL", "legHR"]);
const BEIN_UNTEN = new Set(["flL", "flP", "frL", "frP", "hlC", "hlP", "hrC", "hrP"]);

// Der kahle Anteil der innersten Fell-Schale je Region (Bind-Raum der Wurzel: aWurzel, Bein-Gelenke aus dem Skelett).
function kahlAnteile(g) {
    const sk = g.userData.__skelett;
    const pos = {};
    for (const j of sk.joints) pos[j.name] = j.pos;
    const zS = pos.legFL[2],
        zH = pos.legHL[2],
        span = zS - zH;
    let schale = null;
    g.traverse((o) => {
        if (o.isMesh && o.material.userData.__klasse === "fellSchale") schale = o.geometry;
    });
    if (!schale) return { fehlt: 1 };
    const S = schale.attributes.aSchale.array,
        Wz = schale.attributes.aWurzel.array,
        SI = schale.attributes.skinIndex.array,
        SW = schale.attributes.skinWeight.array;
    let tmin = Infinity;
    for (let i = 0; i < S.length; i += 3) tmin = Math.min(tmin, S[i]);
    const zahl = {},
        kahl = {};
    for (let i = 0; i < S.length / 3; i++) {
        if (Math.abs(S[i * 3] - tmin) > 1e-6) continue;
        let best = 0,
            bw = -1;
        for (let k = 0; k < 4; k++)
            if (SW[i * 4 + k] > bw) {
                bw = SW[i * 4 + k];
                best = SI[i * 4 + k];
            }
        const j = sk.skinJoints[best];
        const r =
            j === sk.root
                ? Wz[i * 3 + 2] > zS + 0.05 * span
                    ? "hals"
                    : "rumpf"
                : BEIN_OBEN.has(j)
                  ? "beinOben"
                  : BEIN_UNTEN.has(j)
                    ? "beinUnten"
                    : /^tail/.test(j)
                      ? "rute"
                      : "sonst";
        zahl[r] = (zahl[r] || 0) + 1;
        if (!(S[i * 3 + 1] >= WOLLE_SCHWELLE)) kahl[r] = (kahl[r] || 0) + 1;
    }
    const out = {};
    for (const r of Object.keys(zahl)) out[r] = (kahl[r] || 0) / zahl[r];
    return out;
}

const ladeWelt = () => fadenScope(OFEN_KERNE);

// DIE KOPF-SCHALEN: jede starre Kopf-Haut (Kopf und Kiefer — die Fell-Meshes an headGroup und jawGroup) trägt
// Schalen im EINEN Stapel: Ecken mit Gewicht 1 an ihrem Gelenk, auf kopfSchalen − 1 Höhen (t = s / kopfSchalen), im Raster
// des Rumpfs (aSchale.z wie der Leib) und deckend (aSchale.y ≥ die Wolle-Schwelle); im ganzen Stapel fehlt die äußerste Höhe
// (t = 1 trägt keine Locke); kahl (am Auge, an Nase und Lefze) höchstens KOPF_KAHL_MAX der Ecken. Rot vor K28 (der Kopf glatt, dann 19 Karten): `wolf Kopf-Fell: headGroup trägt keine Schale`.
function kopfUrteil(sb, art, g) {
    const v = [];
    const NK = sb.TIER_FELL.kopfSchalen;
    const sk = g.userData.__skelett;
    let schale = null;
    const haeute = new Set();
    g.traverse((o) => {
        if (!o.isMesh) return;
        const kl = o.material.userData.__klasse;
        if (kl === "fellSchale") schale = o.geometry;
        if (kl === "fell" && (o.userData.__assetJoint === "headGroup" || o.userData.__assetJoint === "jawGroup"))
            haeute.add(o.userData.__assetJoint);
    });
    if (!schale) return { v: [`${art} Kopf-Fell: kein Schalen-Stapel`], roh: null };
    if (!haeute.size) return { v: [`${art} Kopf-Fell: keine Kopf-Haut`], roh: null };
    const S = schale.attributes.aSchale.array,
        SI = schale.attributes.skinIndex.array,
        SW = schale.attributes.skinWeight.array;
    const je = {};
    const leibZellen = new Set();
    let tMax = 0;
    for (let i = 0; i < S.length / 3; i++) {
        tMax = Math.max(tMax, S[i * 3]);
        const jn = SW[i * 4] === 1 ? sk.skinJoints[SI[i * 4]] : null;
        if (!haeute.has(jn)) {
            leibZellen.add(S[i * 3 + 2]);
            continue;
        }
        const e = je[jn] || (je[jn] = { n: 0, t: new Set(), zellen: new Set(), kahl: 0 });
        e.n++;
        e.t.add(Math.round(S[i * 3] * NK * 1000) / 1000);
        e.zellen.add(S[i * 3 + 2]);
        if (!(S[i * 3 + 1] >= WOLLE_SCHWELLE)) e.kahl++;
    }
    if (!(tMax < 1 - 1e-6)) v.push(`${art} Schalen: die äußerste Schale (t = ${tMax.toFixed(3)}) ist gegossen`);
    const roh = {};
    for (const h of haeute) {
        const e = je[h];
        if (!e) {
            v.push(`${art} Kopf-Fell: ${h} trägt keine Schale`);
            continue;
        }
        roh[h] = e.n;
        const hoehen = [...e.t].sort(aufsteigend);
        if (hoehen.join() !== Array.from({ length: NK - 1 }, (_, k) => k + 1).join())
            v.push(`${art} Kopf-Fell: ${h} trägt die Höhen ${hoehen.map((x) => x + "/" + NK).join(" ")} statt 1…${NK - 1}/${NK}`);
        if (leibZellen.size !== 1 || e.zellen.size !== 1 || [...e.zellen][0] !== [...leibZellen][0])
            v.push(`${art} Kopf-Fell: ${h} liegt nicht im Raster des Rumpfs`);
        if (e.kahl > KOPF_KAHL_MAX * e.n) v.push(`${art} Kopf-Fell: ${h} kahl in ${e.kahl} von ${e.n} Ecken (> ${KOPF_KAHL_MAX})`);
    }
    return { v, roh };
}

// Die gebackene Gruppe → Teile in der Ruhe-Pose (Gelenk-Welt aus dem __skelett-Beipack).
function teileDerRuhe(sb, g) {
    const T = sb.THREE;
    const sk = g.userData.__skelett;
    const by = {};
    for (const j of sk.joints) by[j.name] = j;
    const memo = {};
    const welt = (n) => {
        if (memo[n]) return memo[n];
        const j = by[n];
        const m = new T.Matrix4().compose(new T.Vector3(...j.pos), new T.Quaternion(...j.quat), new T.Vector3(...j.scale));
        memo[n] = j.parent && by[j.parent] ? new T.Matrix4().multiplyMatrices(welt(j.parent), m) : m;
        return memo[n];
    };
    const teile = [];
    const v = new T.Vector3();
    g.traverse((m) => {
        if (!m.isMesh) return;
        const geo = m.geometry;
        const pa = geo.attributes.position;
        const jn = m.userData.__assetJoint || sk.root;
        const MW = welt(jn);
        const P = new Float32Array(pa.count * 3);
        for (let i = 0; i < pa.count; i++) {
            v.fromBufferAttribute(pa, i).applyMatrix4(MW);
            P[i * 3] = v.x;
            P[i * 3 + 1] = v.y;
            P[i * 3 + 2] = v.z;
        }
        teile.push({
            kl: m.material.userData.__klasse,
            joint: jn,
            P,
            n: geo.index ? geo.index.count / 3 : pa.count / 3,
            C: geo.attributes.color ? geo.attributes.color.array : null,
            CS: geo.attributes.color ? geo.attributes.color.itemSize : 3,
            SI: geo.attributes.skinIndex ? geo.attributes.skinIndex.array : null,
            SW: geo.attributes.skinWeight ? geo.attributes.skinWeight.array : null,
        });
    });
    const lage = (n) => new T.Vector3().setFromMatrixPosition(welt(n));
    return { teile, sk, lage, welt };
}

const { linSrgb, luma709 } = require("./lib/abnahme-urteil.cjs");
const sRGB = (l) => linSrgb(l) * 255;
const lum = (c) => luma709(c.map(sRGB));

function messe(sb, g) {
    const { teile, sk, lage } = teileDerRuhe(sb, g);
    const zS = lage("legFL").z,
        zH = lage("legHL").z,
        xS = Math.abs(lage("legFL").x),
        span = zS - zH;
    let haut = null;
    for (const t of teile) if (t.kl === "fell" && t.SI && (!haut || t.n > haut.n)) haut = t;
    if (!haut) throw new Error("keine geskinnte Haut");
    let minY = Infinity;
    for (const t of teile) if (t.kl !== "fellSchale") for (let i = 1; i < t.P.length; i += 3) minY = Math.min(minY, t.P[i]);
    const P = haut.P,
        nV = P.length / 3;
    const dominant = (i) => {
        let best = -1,
            bw = -1;
        for (let k = 0; k < 4; k++)
            if (haut.SW[i * 4 + k] > bw) {
                bw = haut.SW[i * 4 + k];
                best = haut.SI[i * 4 + k];
            }
        return sk.skinJoints[best];
    };
    // Ober-/Unterlinie im Mittelstreifen. DER WIDERRIST (W) liest nur die Haut des Rumpfs (dominantes Gelenk die Wurzel, `wTop`):
    // der Widerrist ist der Kamm der Dornfortsätze über den Schulterblättern, nie das Haar darüber — die Mähne der Equiden (der
    // Kamm am Hals, tetrapoda `hals.kamm`, ihre Scheiben hängen am Hals) ragte bis an die Schulter: das Pferd maß 1,73 statt
    // 1,64 m, Maultier, Esel und Onager je über ihrem Band (Kopf „Gespanne zu Ende“). Die alten Arten tragen ihren Widerrist an der
    // Wurzel (byte-gleich).
    const NB = 40,
        z0 = zH - 0.4 * span,
        z1 = zS + 0.3 * span;
    const top = new Array(NB).fill(-Infinity),
        wTop = new Array(NB).fill(-Infinity),
        bot = new Array(NB).fill(Infinity);
    for (let i = 0; i < nV; i++) {
        const x = P[i * 3],
            y = P[i * 3 + 1] - minY,
            z = P[i * 3 + 2];
        if (z < z0 || z > z1 || Math.abs(x) >= 0.25 * xS) continue;
        const b = Math.min(NB - 1, Math.floor(((z - z0) / (z1 - z0)) * NB));
        top[b] = Math.max(top[b], y);
        if (dominant(i) === sk.root) wTop[b] = Math.max(wTop[b], y);
        bot[b] = Math.min(bot[b], y);
    }
    const zb = (b) => z0 + ((b + 0.5) / NB) * (z1 - z0);
    let W = 0,
        brust = Infinity,
        aufzug = -Infinity;
    for (let b = 0; b < NB; b++) {
        if (zb(b) > zS - 0.35 * span && zb(b) < zS - 0.02 * span) W = Math.max(W, wTop[b]);
        if (zb(b) > zS - 0.35 * span && zb(b) < zS + 0.05 * span) brust = Math.min(brust, bot[b]);
        if (zb(b) > zH + 0.1 * span && zb(b) < (zS + zH) / 2) aufzug = Math.max(aufzug, bot[b]);
    }
    // Rumpf-Länge: Haut-Punkte der Wurzel im Band 0,55–0,78 W
    let za = Infinity,
        ze = -Infinity;
    for (let i = 0; i < nV; i++) {
        const y = P[i * 3 + 1] - minY;
        if (y > 0.55 * W && y < 0.78 * W && dominant(i) === sk.root) {
            za = Math.min(za, P[i * 3 + 2]);
            ze = Math.max(ze, P[i * 3 + 2]);
        }
    }
    // Unterarm: Tiefe des rechten Vorderlaufs bei 0,3 W
    let ua = Infinity,
        ue = -Infinity;
    for (let i = 0; i < nV; i++) {
        const x = P[i * 3],
            y = P[i * 3 + 1] - minY,
            z = P[i * 3 + 2];
        if (x > 0 && Math.abs(y - 0.3 * W) < 0.015 * W && Math.abs(z - zS) < 0.4 * span) {
            ua = Math.min(ua, z);
            ue = Math.max(ue, z);
        }
    }
    let kopf = -Infinity,
        o0 = Infinity,
        o1 = -Infinity;
    for (const t of teile) {
        if (t.joint === "headGroup" && t.kl === "fell") for (let i = 1; i < t.P.length; i += 3) kopf = Math.max(kopf, t.P[i] - minY);
        if (t.joint === "earL")
            for (let i = 1; i < t.P.length; i += 3) {
                o0 = Math.min(o0, t.P[i]);
                o1 = Math.max(o1, t.P[i]);
            }
    }
    const tn = sk.tailSegs || [];
    const rute = tn.length ? lage("tailRoot").distanceTo(lage(tn[tn.length - 1])) : 0;
    // DER KOPF VOR DEM HALS: wie viel der Kopf-Länge (die starren Kopf-Häute) ragt vor die Leib-Haut in seiner
    // Höhe? (der Bär mit dem Brustkorb-dicken Hals trug den Kopf IN sich: nur die Nase sah heraus)
    let hz0 = Infinity,
        hz1 = -Infinity,
        hy0 = Infinity,
        hy1 = -Infinity;
    for (const t of teile)
        if ((t.joint === "headGroup" || t.joint === "jawGroup") && t.kl === "fell")
            for (let i = 0; i < t.P.length; i += 3) {
                hz0 = Math.min(hz0, t.P[i + 2]);
                hz1 = Math.max(hz1, t.P[i + 2]);
                hy0 = Math.min(hy0, t.P[i + 1]);
                hy1 = Math.max(hy1, t.P[i + 1]);
            }
    let leibVorn = -Infinity;
    for (let i = 0; i < nV; i++) {
        const y = P[i * 3 + 1];
        if (y >= hy0 && y <= hy1) leibVorn = Math.max(leibVorn, P[i * 3 + 2]);
    }
    const kopfFrei = (hz1 - Math.max(hz0, leibVorn)) / Math.max(1e-6, hz1 - hz0);
    // DER HALS: die Breite der Leib-Haut auf 60 % des Wegs vom Schulter-Gelenk zum Kopf (eine Scheibe ±0,04 W)
    const pS = lage("legFL"),
        pK = lage("headGroup");
    pS.x = 0;
    const pN = pS.clone().lerp(pK, 0.6);
    let hx0 = Infinity,
        hx1 = -Infinity;
    for (let i = 0; i < nV; i++) {
        if (Math.abs(P[i * 3 + 2] - pN.z) > 0.04 * W || Math.abs(P[i * 3 + 1] - pN.y) > 0.15 * W) continue;
        hx0 = Math.min(hx0, P[i * 3]);
        hx1 = Math.max(hx1, P[i * 3]);
    }
    // DAS MUSTER: mittlere Farbe je Region der Haut (der Vertex trägt sie — die Welt liest nur ihn)
    const region = { ruecken: [0, 0, 0, 0], bauch: [0, 0, 0, 0], flanke: [0, 0, 0, 0], lauf: [0, 0, 0, 0], spitze: [0, 0, 0, 0] };
    const add = (r, i) => {
        region[r][0] += haut.C[i * haut.CS];
        region[r][1] += haut.C[i * haut.CS + 1];
        region[r][2] += haut.C[i * haut.CS + 2];
        region[r][3]++;
    };
    const unten = new Set(["flL", "flP", "frL", "frP", "hlC", "hlP", "hrC", "hrP"]);
    const letzte = tn[tn.length - 1];
    if (haut.C)
        for (let i = 0; i < nV; i++) {
            const y = P[i * 3 + 1] - minY,
                z = P[i * 3 + 2];
            const d = dominant(i);
            if (unten.has(d)) {
                if (y < 0.3 * W) add("lauf", i);
                continue;
            }
            if (d === letzte) {
                add("spitze", i);
                continue;
            }
            if (d !== sk.root || z < zH || z > zS) continue;
            const b = Math.min(NB - 1, Math.max(0, Math.floor(((z - z0) / (z1 - z0)) * NB)));
            const v = (y - bot[b]) / Math.max(1e-6, top[b] - bot[b]);
            if (v > 0.85) add("ruecken", i);
            else if (v < 0.15) add("bauch", i);
            else if (v > 0.35 && v < 0.6) add("flanke", i);
        }
    const L = {};
    for (const [k, s] of Object.entries(region)) L[k] = s[3] ? lum([s[0] / s[3], s[1] / s[3], s[2] / s[3]]) : NaN;
    // DER HALS IM PROFIL (Fund Radeon 5.12.: der Hirsch trug einen Lama-Hals — lang, gerade, gleich dick): die Leib-Haut des
    // Gelenks neckRoot über der Achse neckRoot → headGroup in 20 Scheiben; halsWinkel = die Kammlinie (Regression der
    // Ober-Kante auf 15–85 %) gegen die Waagrechte, halsZulauf = Tiefe am Kopf (85 %) ÷ Tiefe am Bug (20 %).
    // Dazu der Kopf im Profil (die starren Kopf-Häute in 8 z-Bändern): ganasche = die tiefste Stelle der
    // hinteren drei Achtel ÷ die Tiefe des Fangs (vordere 25 %), kehle = Hals-Tiefe am Kopf ÷ die Tiefe hinten — der Kehlgang.
    const pR = lage("neckRoot"),
        uz = pK.z - pR.z,
        uy = pK.y - pR.y,
        uL = Math.hypot(uz, uy);
    const HB = 20,
        hOb = new Array(HB).fill(-Infinity),
        hUn = new Array(HB).fill(Infinity);
    for (let i = 0; i < nV; i++) {
        if (dominant(i) !== "neckRoot") continue;
        const dz = P[i * 3 + 2] - pR.z,
            dy = P[i * 3 + 1] - pR.y;
        const s = (dz * uz + dy * uy) / (uL * uL),
            t = (-dz * uy + dy * uz) / uL;
        if (!(s >= 0 && s < 1)) continue;
        const b = Math.floor(s * HB);
        hOb[b] = Math.max(hOb[b], t);
        hUn[b] = Math.min(hUn[b], t);
    }
    const hT = (s) => {
        const b = Math.min(HB - 1, Math.floor(s * HB));
        return hOb[b] - hUn[b];
    };
    let kx = 0,
        ky = 0,
        kxx = 0,
        kxy = 0,
        km = 0;
    for (let b = 0; b < HB; b++) {
        const s = (b + 0.5) / HB;
        if (s < 0.15 || s > 0.85 || !Number.isFinite(hOb[b])) continue;
        const z = pR.z + s * uz + (-uy / uL) * hOb[b],
            y = pR.y + s * uy + (uz / uL) * hOb[b];
        kx += z;
        ky += y;
        kxx += z * z;
        kxy += z * y;
        km++;
    }
    const halsWinkel = (Math.atan((km * kxy - kx * ky) / (km * kxx - kx * kx)) * 180) / Math.PI;
    const KB = 8,
        kOb = new Array(KB).fill(-Infinity),
        kUn = new Array(KB).fill(Infinity);
    for (const t of teile)
        if ((t.joint === "headGroup" || t.joint === "jawGroup") && t.kl === "fell" && !t.SI)
            for (let i = 0; i < t.P.length; i += 3) {
                const b = Math.min(KB - 1, Math.floor(((t.P[i + 2] - hz0) / Math.max(1e-6, hz1 - hz0)) * KB));
                kOb[b] = Math.max(kOb[b], t.P[i + 1]);
                kUn[b] = Math.min(kUn[b], t.P[i + 1]);
            }
    const kT = kOb.map((x, b) => x - kUn[b]);
    const kopfHinten = Math.max(kT[0], kT[1], kT[2]);
    // DIE ZEICHNUNG (Fund Radeon 5.12.: „einfarbig orange“): sattel = Flanke ÷ Rücken-Sattel, spiegel = der Keulen-Fleck
    // (die Leib-Haut der Wurzel im hinteren Zehntel des Rumpfs, 0,5–0,9 W hoch) ÷ Flanke, maehne = Flanke ÷ Hals (die
    // Leib-Haut des neckRoot auf 25–75 % der Achse).
    const zug = { spiegel: [0, 0, 0, 0], hals: [0, 0, 0, 0] };
    const zu = (r, i) => {
        zug[r][0] += haut.C[i * haut.CS];
        zug[r][1] += haut.C[i * haut.CS + 1];
        zug[r][2] += haut.C[i * haut.CS + 2];
        zug[r][3]++;
    };
    if (haut.C)
        for (let i = 0; i < nV; i++) {
            const y = P[i * 3 + 1] - minY,
                z = P[i * 3 + 2],
                d = dominant(i);
            if (d === sk.root && z < za + 0.1 * (ze - za) && y > 0.5 * W && y < 0.9 * W) zu("spiegel", i);
            if (d === "neckRoot") {
                const s = ((z - pR.z) * uz + (P[i * 3 + 1] - pR.y) * uy) / (uL * uL);
                if (s > 0.25 && s < 0.75) zu("hals", i);
            }
        }
    const zl = (r) => (zug[r][3] ? lum([zug[r][0] / zug[r][3], zug[r][1] / zug[r][3], zug[r][2] / zug[r][3]]) : NaN);
    // DAS GEWEIH (GEWEIH): die Geometrie des Gelenks `geweih` — geweihM = die weiteste Spitze von der Rose (m über MASSSTAB im
    // Urteil), geweihEnden = Enden je Stange (die Äste, geweihMessen). Dazu das Jahr: die Pose (tierPose, der echte Leser) setzt das Gelenk in der
    // Brunft auf die volle Stange, nach dem Abwurf auf null — geweihJahr = Stange(Brunft) − Stange(Abwurf), 1 = das Jahr fließt.
    const gw = geweihMessen(sb, g, teile, sk, lage);
    let tris = 0;
    for (const t of teile) tris += t.n;
    return {
        W,
        brustTiefe: (W - brust) / W,
        aufzug: aufzug / W,
        rumpf: (ze - za) / W,
        unterarm: (ue - ua) / W,
        kopfHoehe: kopf / W,
        ohr: (o1 - o0) / W,
        rute: rute / W,
        kopfFrei,
        halsBreite: (hx1 - hx0) / W,
        kontrast: L.bauch / L.ruecken,
        lauf: L.lauf / L.flanke,
        spitze: L.spitze / L.flanke,
        halsWinkel,
        halsZulauf: hT(0.85) / hT(0.2),
        ganasche: kopfHinten / ((kT[KB - 2] + kT[KB - 1]) / 2),
        kehle: hT(0.85) / kopfHinten,
        sattel: L.flanke / L.ruecken,
        spiegel: zl("spiegel") / L.flanke,
        maehne: L.flanke / zl("hals"),
        geweihE: gw.L,
        geweihEnden: gw.enden,
        geweihJahr: gw.jahr,
        tris,
    };
}

// Das Geweih der gebackenen Gruppe: die Äste des Gelenks `geweih` — Rohre hängen über ihre Dreiecke und über gleiche Lage
// zusammen (die Glieder einer Stange und einer Sprosse stoßen Deckel-Mitte an Deckel-Mitte; die Sprosse wurzelt in der Achse
// der Stange, nie in ihrer Haut): je Stange ein Ast bis zur Spitze und einer je Sprosse — Enden je Stange = Äste ÷ 2.
const GEWEIH_JAHR = { brunft: 0.6, abwurf: 0.09 };
function geweihMessen(sb, g, teile, sk, lage) {
    if (!sk.joints.some((j) => j.name === "geweih")) return { L: 0, enden: 0, jahr: 0 };
    const jahr = geweihJahr(sb);
    let mesh = null;
    g.traverse((o) => {
        if (o.isMesh && o.userData.__assetJoint === "geweih") mesh = o;
    });
    const t = teile.find((x) => x.joint === "geweih");
    if (!mesh || !t) return { L: 0, enden: 0, jahr };
    const P = t.P,
        n = P.length / 3,
        idx = mesh.geometry.index ? mesh.geometry.index.array : null;
    // Zusammenhang: über die Dreiecke und über gleiche Lage (Mantel und Deckel eines Rohrs teilen keine Ecke, nur den Ort)
    const wurzel = Array.from({ length: n }, (_, i) => i);
    const finde = (i) => (wurzel[i] === i ? i : (wurzel[i] = finde(wurzel[i])));
    const eine = (a, b) => (wurzel[finde(a)] = finde(b));
    if (idx) for (let k = 0; k < idx.length; k += 3) eine(idx[k + 1], idx[k]), eine(idx[k + 2], idx[k]);
    const ort = new Map();
    for (let i = 0; i < n; i++) {
        const key = [0, 1, 2].map((k) => Math.round(P[i * 3 + k] * 1e4)).join();
        if (ort.has(key)) eine(i, ort.get(key));
        else ort.set(key, i);
    }
    const gruppen = new Map();
    for (let i = 0; i < n; i++) {
        const r = finde(i);
        if (!gruppen.has(r)) gruppen.set(r, []);
        gruppen.get(r).push(i);
    }
    // die weiteste Spitze von der Rose
    const rose = lage("geweih");
    let L = 0;
    for (let i = 0; i < n; i++) L = Math.max(L, Math.hypot(P[i * 3] - rose.x, P[i * 3 + 1] - rose.y, P[i * 3 + 2] - rose.z));
    return { L, enden: gruppen.size / 2, jahr };
}

// Das Jahr durch den echten Leser: tierPose bis zum Gang (der Wirt hält dort an) — die Stange in der Brunft − nach dem Abwurf.
function geweihJahr(sb) {
    const halt = {};
    const stange = (phase) => {
        const gelenk = () => ({ s: 1, scale: { setScalar(v) { this.v = v; } } });
        const teileP = { geweih: gelenk(), bast: gelenk() };
        const tb = { teile: teileP };
        Object.defineProperty(tb, "_gang", {
            get() {
                throw halt;
            },
        });
        const W = { M3: null, tmp: {}, nowS: () => 0, jahr: () => phase };
        try {
            sb.__tetrapodaCore.tierPose(W, { userData: {} }, tb, 0, 0, false, {}, null);
        } catch (e) {
            if (e !== halt) throw e;
        }
        return Number.isFinite(teileP.geweih.scale.v) ? teileP.geweih.scale.v : 1;
    };
    return stange(GEWEIH_JAHR.brunft) - stange(GEWEIH_JAHR.abwurf);
}

// DIE MASSE DES GUSSES (kg; nur wo das Soll sie nennt — die Zugtiere, `masseKg`): das Volumen der geschlossenen Haut (Klassen
// fell · haut; die Schalen des Fells und offene Teile tragen keine Masse, wie stamm `_leibVolumen`) × (Meter je Einheit)³ ×
// MASSSTAB.dichteKgM3.
function masseKg(sb, g, M) {
    const T = sb.THREE;
    const a = new T.Vector3(),
        b = new T.Vector3(),
        c = new T.Vector3();
    let v = 0;
    g.updateMatrixWorld(true);
    g.traverse((o) => {
        if (!o.isMesh || !o.geometry || !o.geometry.index) return;
        const kl = o.material && o.material.userData ? o.material.userData.__klasse : null;
        if (kl !== "fell" && kl !== "haut") return;
        const p = o.geometry.attributes.position,
            ix = o.geometry.index;
        const kanten = new Map();
        let s = 0;
        for (let t = 0; t < ix.count; t += 3) {
            const i0 = ix.getX(t),
                i1 = ix.getX(t + 1),
                i2 = ix.getX(t + 2);
            a.fromBufferAttribute(p, i0).applyMatrix4(o.matrixWorld);
            b.fromBufferAttribute(p, i1).applyMatrix4(o.matrixWorld);
            c.fromBufferAttribute(p, i2).applyMatrix4(o.matrixWorld);
            s += a.dot(b.clone().cross(c)) / 6;
            for (const [u, w] of [[i0, i1], [i1, i2], [i2, i0]]) {
                const k = u < w ? u * 1e7 + w : w * 1e7 + u;
                kanten.set(k, (kanten.get(k) || 0) + 1);
            }
        }
        for (const z of kanten.values()) if (z % 2) return;
        v += Math.abs(s);
    });
    return v * M * M * M * sb.__tetrapodaCore.MASSSTAB.dichteKgM3;
}

function urteile(sb, art, m, M) {
    const S = sb.__tetrapodaCore.ANATOMIE_SOLL[art];
    const roh = Object.assign({}, m, { widerristM: m.W * M, geweihM: m.geweihE * M });
    const v = [];
    for (const [k, band] of Object.entries(S)) {
        if (!Array.isArray(band)) continue; // ein Wort (familie), kein Band
        const x = roh[k];
        if (!Number.isFinite(x)) v.push(`${art} ${k} nicht messbar`);
        else if (x < band[0]) v.push(`${art} ${k} ${x.toFixed(3)} < ${band[0]}`);
        else if (x > band[1]) v.push(`${art} ${k} ${x.toFixed(3)} > ${band[1]}`);
    }
    return { roh, v };
}

function lauf(sb, opts) {
    const TC = sb.__tetrapodaCore;
    const M = opts && opts.massstab != null ? opts.massstab : TC.MASSSTAB.meterJeEinheit;
    const budget = TC.PORTAL_RENDER_CONFIG.lod.budget.kreatur;
    const ergebnis = {};
    const fehler = [];
    for (const art of (opts && opts.arten) || ARTEN) {
        const g = sb.BAKERS_BY_KIND.kreatur(TC, art, 0, 0, null);
        if (opts?.verzerre) opts.verzerre(sb, g);
        const m = messe(sb, g);
        if (TC.ANATOMIE_SOLL[art] && TC.ANATOMIE_SOLL[art].masseKg) m.masseKg = masseKg(sb, g, M);
        const u = urteile(sb, art, m, M);
        m.kahl = kahlAnteile(g);
        for (const [r, x] of Object.entries(m.kahl)) if (!(x <= KAHL_MAX)) u.v.push(`${art} kahl ${r} ${x.toFixed(3)} > ${KAHL_MAX}`);
        u.roh.kahl = m.kahl;
        const kz = kopfUrteil(sb, art, g);
        u.v.push(...kz.v);
        u.roh.kopfFell = kz.roh;
        // die zweite Stufe (die gelenkige Grobstufe) gegen ihre Budget-Zeile
        const g1 = opts && opts.ohneL1 ? null : sb.BAKERS_BY_KIND.kreatur(TC, art, 0, 1, null);
        let t1 = 0;
        if (g1) g1.traverse((o) => {
            if (o.isMesh) t1 += o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3;
        });
        if (m.tris > budget[0].tris) u.v.push(`${art} L0 ${m.tris} Dreiecke > ${budget[0].tris}`);
        if (t1 > budget[1].tris) u.v.push(`${art} L1 ${t1} Dreiecke > ${budget[1].tris}`);
        u.roh.trisL1 = t1;
        ergebnis[art] = u.roh;
        fehler.push(...u.v);
    }
    return { ergebnis, fehler };
}

function zeige(ergebnis) {
    const r3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));
    for (const [art, m] of Object.entries(ergebnis)) {
        const kahl = Object.entries(m.kahl)
            .map(([r, x]) => `${r} ${r3(x)}`)
            .join(" ");
        console.log(
            `  ${art.padEnd(5)} W ${m.widerristM.toFixed(2)} m · Brust ${r3(m.brustTiefe)} · Aufzug ${r3(m.aufzug)} · Rumpf ${r3(m.rumpf)} · Unterarm ${r3(m.unterarm)} · Kopf ${r3(m.kopfHoehe)} · Ohr ${r3(m.ohr)} · Rute ${r3(m.rute)} · Kopf frei ${r3(m.kopfFrei)} · Hals ${r3(m.halsBreite)} · Kontrast ${r3(m.kontrast)} · Lauf ${r3(m.lauf)} · Spitze ${r3(m.spitze)} · Kamm ${r3(m.halsWinkel)}° Zulauf ${r3(m.halsZulauf)} · Ganasche ${r3(m.ganasche)} · Kehle ${r3(m.kehle)} · Sattel ${r3(m.sattel)} · Spiegel ${r3(m.spiegel)} · Mähne ${r3(m.maehne)} · Geweih ${r3(m.geweihM)} m ${m.geweihEnden} Enden Jahr ${r3(m.geweihJahr)} · Kopf-Fell ${JSON.stringify(m.kopfFell)} · L0 ${m.tris} / L1 ${m.trisL1} Dreiecke · kahl ${kahl}`
        );
    }
}

// DAS JUNGTIER (Karte 2 leben.tiere.lebenszyklus#2, tetrapoda JUNG_GESTALT): je Art mit Jung-Zeile das Junge der ersten Guss-Stufe
// und das Alttier des Buchs durch denselben Bäcker; gemessen Lauf (Schulter-Gelenk über der Sohle), Kopf (Höhe der Kopf-Häute — der Fang streckt sie nicht) und
// Rumpf (Schulter- bis Hüft-Gelenk), der Fang (Nase vor dem Auge ÷ die Kopf-Höhe) — je ÷ dasselbe am Alttier, gegen das Band der
// Natur (`soll`). Die späteren Stufen liest die Linse am Gesetz (`jungGestalt`, dieselbe Zahl, die der Guss trägt: am Guss der ersten
// Stufe gemessen 1,488 gegen das Gesetz 1,500). Das Junge unter zwei Jahren trägt kein Geweih. DAS FLECKENKLEID (der Hirsch): die
// Flecken des Gesetzes (`kitzFlecken`, Soll `kleid.zahl` ± 5 %) im Ton der Schalen — je Fleck eine Wurzel der Schale in seinem Kern
// (getroffen) und das Licht der Schale im Fleck ÷ daneben im selben Fach (Seite · Länge · Tiefe unter dem Rücken) ≥ 1,25 (der Konsum: die Lage des Kleids am Guss, aKleid, durch das Feld, das der Stoff je Pixel liest — nie die Formel allein); ab
// `kleid.blass[1]` fort. Rot nennt den Täter: `deer Kalb 0 J: Lauf/Rumpf 1.000 < 1.3 — das Junge ist das verkleinerte Alttier`,
// `deer Kalb 0 J: Fleckenkleid fehlt — Licht im Fleck 1.00 < 1.25`. Die Güsse merkt der Lauf (`gussMerk`): das Alttier aus dem
// Arten-Lauf, je Stufe EIN Guss.
const JUNG_NAME = { deer: "Kalb", wolf: "Welpe", fox: "Welpe", bear: "Junges" };
const KLEID = { zahlTol: 0.05, licht: 1.25 };
function jungMessen(sb, g, art, dials) {
    const TC = sb.__tetrapodaCore;
    const { teile, sk, lage } = teileDerRuhe(sb, g);
    let minY = Infinity,
        z0 = Infinity,
        z1 = -Infinity,
        nase = -Infinity,
        aug = [0, 0];
    for (const t of teile) if (t.kl !== "fellSchale") for (let i = 1; i < t.P.length; i += 3) minY = Math.min(minY, t.P[i]);
    for (const t of teile) {
        if ((t.joint === "headGroup" || t.joint === "jawGroup") && t.kl === "fell")
            for (let i = 1; i < t.P.length; i += 3) (z0 = Math.min(z0, t.P[i])), (z1 = Math.max(z1, t.P[i]));
        if (t.kl === "nase") for (let i = 2; i < t.P.length; i += 3) nase = Math.max(nase, t.P[i]);
        if (t.kl === "tierauge") for (let i = 2; i < t.P.length; i += 3) (aug[0] += t.P[i]), aug[1]++;
    }
    // der Maßstab des Rumpfs (das Band `soll` misst Lauf und Kopf ÷ X_rumpf, q^⅓): der Abstand Schulter → Hüfte ÷ die Länge des
    // Alters (`jungLang`, das Kalb trägt den langen Rumpf: USFWS-Kalb Rumpf 1,05 W)
    const P = TC.deriveTierParams(Object.assign({}, TC.GATTUNGEN[art], dials || {}));
    const rumpf = (lage("legFL").z - lage("legHL").z) / (P.jungLang > 0 ? P.jungLang : 1);
    let tris = 0;
    g.traverse((o) => {
        if (o.isMesh) tris += o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3;
    });
    const m = { bein: (lage("legFL").y - minY) / rumpf, kopf: (z1 - z0) / rumpf, schnauze: (nase - aug[0] / aug[1]) / (z1 - z0), geweih: sk.joints.some((j) => j.name === "geweih"), tris };
    // das Kleid am Guss: die Wurzeln der Schalen (je Ort einmal) mit ihrer Farbe und der Lage des Kleids (aKleid, je Pixel gelesen vom
    // Stoff: Ton des Flecks × `kleidFeld` × Stärke) gegen die Flecken des Gesetzes
    if (art === "deer" && P.jungKleid > 0) {
        const F = TC.kitzFlecken(P, sk.masse);
        const R = sk.masse.rumpf,
            n = R.oben.length - 1;
        const wurzeln = new Map();
        g.traverse((o) => {
            if (!o.isMesh || o.material.userData.__klasse !== "fellSchale") return;
            const W = o.geometry.attributes.aWurzel,
                C = o.geometry.attributes.color,
                K = o.geometry.attributes.aKleid || null,
                T = TC.KLEID_RASTER.tonLin;
            for (let i = 0; i < W.count; i++) {
                const k = W.getX(i).toFixed(4) + "," + W.getY(i).toFixed(4) + "," + W.getZ(i).toFixed(4);
                if (wurzeln.has(k)) continue;
                const f = K ? TC.kleidFeld(K.getX(i), K.getY(i), K.getZ(i), 0) * K.getW(i) : 0;
                const c = [C.getX(i), C.getY(i), C.getZ(i)].map((v, j) => v + (T[j] - v) * f);
                wurzeln.set(k, [W.getX(i), W.getY(i), W.getZ(i), 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]]);
            }
        });
        const profil = (Z, z) => {
            const u = Math.max(0, Math.min(1, (z - R.zRear) / (R.zFront - R.zRear))),
                i = Math.min(n - 1, Math.floor(u * n)),
                f = u * n - i;
            return Z[i] + (Z[i + 1] - Z[i]) * f;
        };
        const fz = (z) => profil(R.oben, z);
        // je Fach (Seite · Länge a · Tiefe a/2 unter dem Rücken) Fleck gegen Grund: Sattel, Spiegel und Bauch des Alttiers sind kein Fleck
        const fach = new Map(),
            punkte = [[], []];
        for (const [x, y, z, l] of wurzeln.values()) {
            if (z < R.zRear || z > R.zFront || y < fz(z) - 0.75 * (fz(z) - profil(R.unten, z))) continue;
            const w = TC.kleidFleck(P, sk.masse, x, y, z),
                q = Math.hypot(x, fz(z) - y),
                k = (x >= 0) + "|" + Math.floor(z / F.a) + "|" + Math.floor((2 * q) / F.a);
            if (!fach.has(k)) fach.set(k, [[], []]);
            if (w >= 0.5) fach.get(k)[0].push(l);
            else if (w === 0) fach.get(k)[1].push(l);
            punkte[x >= 0 ? 0 : 1].push([z, q]);
        }
        let getroffen = 0;
        for (let s = 0; s < 2; s++)
            for (const f of F.seiten[s]) if (punkte[s].some(([z, q]) => Math.hypot(z - f.z, q - f.q) <= F.r)) getroffen++;
        const mit = (v) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
        const quot = [...fach.values()].filter(([i, n]) => i.length && n.length).map(([i, n]) => mit(i) / mit(n));
        m.kleid = { zahl: F.zahl, getroffen, licht: mit(quot), faecher: quot.length, r: F.r, a: F.a };
    }
    return m;
}
function gussMerk(sb) {
    const TC = sb.__tetrapodaCore,
        M = new Map();
    return (art, ov, lod) => {
        const k = art + "|" + lod + "|" + JSON.stringify(ov || null);
        if (!M.has(k)) M.set(k, sb.BAKERS_BY_KIND.kreatur(TC, art, 0, lod, ov || null));
        return M.get(k);
    };
}
function jungUrteil(sb, art = "deer", guss = gussMerk(sb)) {
    const TC = sb.__tetrapodaCore;
    const J = TC.JUNG_GESTALT && TC.JUNG_GESTALT[art];
    const nm = JUNG_NAME[art] || "Junges";
    const v = [],
        roh = {};
    if (!J) return { v: [`${art}: JUNG_GESTALT trägt keine Zeile — das Junge ist das verkleinerte Alttier`], roh };
    const r3 = (x) => x.toFixed(3);
    const tris = (g) => {
        let t = 0;
        g.traverse((o) => {
            if (o.isMesh) t += o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3;
        });
        return t;
    };
    const alt = jungMessen(sb, guss(art, null, 0), art, null);
    roh.alt = Object.assign(alt, { trisL1: tris(guss(art, null, 1)) });
    const B = TC.PORTAL_RENDER_CONFIG.lod.budget.kreatur;
    J.stufen.forEach((a, si) => {
        let q, m;
        if (si === 0) {
            m = jungMessen(sb, guss(art, { alter: a }, 0), art, { alter: a });
            q = { bein: m.bein / alt.bein, kopf: m.kopf / alt.kopf, schnauze: m.schnauze / alt.schnauze };
            roh[a] = Object.assign({ guss: true, geweih: m.geweih, tris: m.tris, trisL1: tris(guss(art, { alter: a }, 1)), kleid: m.kleid }, q);
            if (a < 2 && m.geweih) v.push(`${art} ${nm} ${a} J trägt ein Geweih`);
            if (m.tris > B[0].tris) v.push(`${art} ${nm} ${a} J L0 ${m.tris} Dreiecke > ${B[0].tris}`);
            if (roh[a].trisL1 > B[1].tris) v.push(`${art} ${nm} ${a} J L1 ${roh[a].trisL1} Dreiecke > ${B[1].tris}`);
        } else {
            const j = TC.jungGestalt(art, a);
            q = { bein: j.bein, kopf: j.kopf, schnauze: j.schnauze };
            roh[a] = Object.assign({ guss: false }, q);
        }
        const S = J.soll[a];
        if (!S) return v.push(`${art} ${nm} ${a} J: kein Band der Natur (JUNG_GESTALT.soll)`);
        for (const [k, wort] of [["bein", "Lauf/Rumpf"], ["kopf", "Kopf/Rumpf"], ["schnauze", "Fang/Kopf"]]) {
            if (!S[k]) continue;
            const zuKlein = !(q[k] >= S[k][0]);
            if (zuKlein || !(q[k] <= S[k][1]))
                v.push(`${art} ${nm} ${a} J: ${wort} ${r3(q[k])} ${zuKlein ? "< " + S[k][0] : "> " + S[k][1]}${Math.abs(q[k] - 1) < 0.01 ? " — das Junge ist das verkleinerte Alttier" : ""}`); // prettier-ignore
        }
        if (J.kleid) {
            const w = TC.jungKleid(art, a);
            if (a >= J.kleid.blass[1] && w > 0) v.push(`${art} ${nm} ${a} J trägt das Fleckenkleid über ${J.kleid.blass[1]} J hinaus`);
            if (si === 0) {
                const K = m.kleid;
                if (!K || !(K.licht >= KLEID.licht)) v.push(`${art} ${nm} ${a} J: Fleckenkleid fehlt — Licht im Fleck ${K ? K.licht.toFixed(2) : "–"} < ${KLEID.licht}`);
                else if (!(Math.abs(K.zahl - J.kleid.zahl) <= KLEID.zahlTol * J.kleid.zahl)) v.push(`${art} ${nm} ${a} J: ${K.zahl} Flecken ∉ ${J.kleid.zahl} ± ${100 * KLEID.zahlTol} %`);
            }
        }
    });
    return { v, roh };
}
function zeigeJung(art, roh) {
    const f = (x) => (Number.isFinite(x) ? x.toFixed(3) : "–");
    const z = Object.keys(roh)
        .filter((k) => k !== "alt")
        .sort((a, b) => a - b)
        .map((a) => {
            const r = roh[a],
                K = r.kleid;
            return `${a} J${r.guss ? "" : " (Gesetz)"} Lauf ${f(r.bein)} Kopf ${f(r.kopf)} Fang ${f(r.schnauze)}${r.geweih ? " Geweih" : ""}${r.guss ? ` L0 ${r.tris} / L1 ${r.trisL1}` : ""}${K ? ` · Kleid ${K.zahl} Flecken, getroffen ${K.getroffen}, Licht ${K.licht.toFixed(2)}` : ""}`;
        });
    if (roh.alt) console.log(`  ${(JUNG_NAME[art] || "Junges").padEnd(6)} ${art} (÷ Alttier, L0 ${roh.alt.tris} / L1 ${roh.alt.trisL1}): ${z.join(" · ")}`);
}

// DER WURF IM BESTAND (Karte 2 leben.tiere.lebenszyklus#2, tetrapoda WURF_GESETZ, `--bestand`): die Geburt des Stamms
// (`_creatureNaturalBirth` → `_bestandWurf`) über sechs Jahre des Planeten (64 Regionen, je ein Fuchs und ein Bär als Gründer)
// Takt für Takt mit der Bilanz der Welt (tetrapoda `bestandBilanz`, Verhulst: geburt × (1 − n/K), darüber der Tod tod × (n/K − 1))
// an der Kapazität des Prüfstands `KAP_BESTAND` je Region (gewählt, die Welt liest K am Feld). Je Wurf: die Kopfzahl, das Alter der
// Jungen und ihre Guss-Stufe, ihre Familie (jedes Junge im Verband seiner Mutter, sie führt ihn), ihr Ort (der der Mutter) und ihr
// Tag im Jahr des Kalenders (`_saisonPhaseZu`, Phase 0 = Frühlings-Äquinoktium). Bänder: der Wurf im Mittel im Band der Art (Fuchs
// 5 ± 1, Bär 2,16 ± 0,5), jeder im Fenster seiner Art (WURF_GESETZ.eintritt), je Mutter höchstens einer im Jahr des Kalenders, jedes
// Junge in der Familie seiner Mutter und in der ersten Guss-Stufe (sichtbar ein Junges). DIE BILANZ: der Bezug ist derselbe Lauf ohne
// Wurf-Gesetz (EIN Junges je Geburt zu jeder Zeit, die Welt vor lebenszyklus#2) — die Jungen in sechs Jahren je Art ±15 % am Bezug
// und die Kopfzahl der zweiten Hälfte (im Mittel, der Bestand an seiner Kapazität) ±15 % am Bezug. DIE LEBENSDAUER (das Alter des
// Tods, leben-core lebensdauerS) in Jahren des KALENDERS im Band der Quelle zwischen dem Mittel und dem Höchstalter in freier
// Wildbahn (`LEBEN_BAND`): Fuchs 3–4 a im Mittel (FEIS Vulpes vulpes), 15 a das älteste (Hokkaido) · Wolf 6–8 a, 13–14 a (PBS) ·
// Braunbär 20–30 a (ADW Ursus arctos), 35 a (NPS).
// Rot nennt den Täter: `fox: Wurf im Mittel 1.00 Junge ∉ [4, 6] — das Junge kommt allein`, `fox: 4 Junge außerhalb der Familie
// ihrer Mutter`, `bear: 412 Junge in 6 Jahren ∉ ±15 % am Bezug 227 — der Wurf bricht die Bilanz`, `fox: Wurf am Tag 300 außerhalb
// des Fensters [12, 71]`, `fox: Lebensdauer 0,55 a ∉ [3, 15]`. `taeter`: die Mutante am Text des Stamms (`ladeTaeter`),
// `eingriff(TC, ctx)` am Kern (im vm des Stamms).
const BESTAND_BAND = { fox: [4, 6], bear: [1.66, 2.66], reh: [1.5, 2] }; // Reh: Bayern 1,73 Kitze (30 · 67 · 3 %), UK ~75 % Zwillinge
const JAHRE_BESTAND = 6;
const LEBEN_BAND = { fox: [3, 15], wolf: [6, 14], bear: [20, 35] };
const LEBEN_KG = { fox: 6, wolf: 64, bear: 200, reh: 22 }; // Reh 20–30 kg (Ricke ~ 22)
const BILANZ_TOL = 0.15;
const KAP_BESTAND = { fox: 16, bear: 8, reh: 12 };
// DIE ARTEN DES LAUFS (`opt.arten`): Fuchs und Bär teilen EINEN Lauf (ihre Selbsttests S20–S26), das Reh (jung1, der Ablieger mit
// Zwillingen, WURF_GESETZ.reh) läuft allein — sein Strom verschöbe sonst die Würfe von Fuchs und Bär
const BESTAND_ARTEN = ["fox", "bear"];
const BESTAND_SEELE = { fox: "fuchs", bear: "baer", reh: "reh" };
// DIE GEBURT IM BAU (gtx-wolf-jahr): je Wurf der Tag der Geburt = Tag des Austritts − das Alter der Jungen (ihr alterS, wie der
// Stamm sie setzt), im Fenster `geburt` des Gesetzes; dazu der Monat der Geburt und des Erscheinens (Tag 0 = 20. März).
// DER TAKT IST FREI (S25, gtx-wolf-jahr): derselbe Lauf mit doppeltem Takt (`opt.faktor` 2: der Stamm liest das Gesetz mit taktS
// × 2) zählt in sechs Jahren dieselben Jungen ±15 % — eine Rate, die als feste Zahl je Takt steht, halbiert sie. Rot nennt die
// Rate: `BESTAND_GESETZ.geburt steht je Takt fest (2.625 je Jahr bei 10 s, 1.313 bei 20 s)`.
const BESTAND_RATEN = ["geburt", "tod", "riss", "fress"];
const OHNE_TAKT = { taktProbe: false }; // die Selbsttests S20–S24, S26 urteilen ohne den Lauf am doppelten Takt (S25 trägt ihn)
const MONAT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]; // prettier-ignore
const monatVon = (tag) => MONAT[new Date(Date.UTC(2026, 2, 20) + Math.round(tag) * 864e5).getUTCMonth()];
const bestandBezug = {}; // je Satz der Arten der Lauf ohne Wurf-Gesetz, einmal (deterministisch: der Strom ist ein Hash)
function bestandUrteil(taeter = null, eingriff = null, bezug = false, opt = {}) {
    const { AnazhRealm: KL, ctx } = require("./lib/stamm.cjs").ladeTaeter(require("path").join(__dirname, ".."), taeter);
    const vm = require("vm");
    const TC = vm.runInContext("__tetrapodaCore", ctx);
    const alt = {};
    if (eingriff) for (const k of Object.keys(TC)) alt[k] = TC[k];
    if (eingriff) eingriff(TC, ctx);
    const faktor = opt.faktor || 1;
    const arten = opt.arten || BESTAND_ARTEN;
    if (faktor !== 1)
        vm.runInContext(
            `(() => { const G = AnazhRealm._bestandGesetz(); AnazhRealm._bestandGesetzMemo = Object.freeze(Object.assign({}, G, { B: Object.create(G.B, { taktS: { value: ${faktor} * G.B.taktS } }) })); })()`,
            ctx
        );
    const r = Object.create(KL.prototype);
    r.state = { seasonPhase: 0, autoSeason: true, dayLengthMinutes: KL.DAY_LENGTH_DEFAULT_MINUTES, worldMeta: {}, spielZeit: 0 };
    const F = { regionen: {} };
    const strom = (k) => {
        let h = 2166136261;
        for (const c of String(k)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
        return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5), ((h >>> 0) % 1e9) / 1e9);
    };
    let wahl = 0;
    Object.assign(r, {
        _bestandRegionen: () => F,
        _gehegeEinsetzen: () => {},
        _wildnisTraegt: () => true,
        worldFieldAt: () => ({}),
        _creatureSoulTags: () => ({}),
        _pickFaunaSoulAtPlayer: () => BESTAND_SEELE[arten[wahl++ % arten.length]],
        _offenheitAt: () => 0,
        _faunaRng: (k) => strom(k),
        _gattungKg: (g) => LEBEN_KG[g],
        _bestandName: (t) => String(t.id),
        journalAppend: () => {},
    });
    const B = vm.runInContext("AnazhRealm._bestandGesetz().B", ctx);
    const K = r._kalender();
    const KEYS = Array.from({ length: 64 }, (_, i) => i + ",0"); // 64 Regionen: Würfe genug für die Bilanz ±15 %
    const rng = strom("bestand");
    // die Gründer: je Region ein Fuchs und ein Bär, erwachsen (ohne reife Mutter tritt die Gruppe des Orts ein)
    for (const key of KEYS) r._creatureNaturalBirth(Object.fromEntries(arten.map((g) => [g, { geburt: 1 }])), key, rng, false, 0);
    const gruender = KEYS.reduce((s, k) => s + F.regionen[k].tiere.length, 0);
    const jahrS = K.jahrK * (K.tagS / K.normS);
    const wuerfe = [];
    const kopfzahl = Object.fromEntries(arten.map((g) => [g, [Infinity, 0]]));
    const spaet = Object.fromEntries(arten.map((g) => [g, []])); // die Kopfzahl je Takt in der zweiten Hälfte (der Bestand an seiner Kapazität)
    for (let t = B.taktS; t <= JAHRE_BESTAND * jahrS; t += B.taktS)
        for (const key of KEYS) {
            const R = F.regionen[key];
            for (const x of R.tiere) x.alterS += B.taktS;
            R.t = t;
            const bilanz = {};
            for (const g of arten) {
                const von = R.tiere.filter((x) => x.g === g);
                bilanz[g] = TC.bestandBilanz(von.length, KAP_BESTAND[g], B);
                if (bilanz[g].tod > 0 && rng() < bilanz[g].tod) R.tiere.splice(R.tiere.indexOf(von[Math.floor(rng() * von.length)]), 1);
            }
            const vor = R.tiere.length;
            r._creatureNaturalBirth(bilanz, key, rng, false, t);
            const neu = R.tiere.slice(vor);
            const je = new Map();
            for (const k of neu) if (k.m != null) (je.get(k.m) || je.set(k.m, []).get(k.m)).push(k); // ohne Mutter: ein Gründer tritt ein
            for (const [m, kinder] of je) {
                // die Familie im Augenblick des Wurfs: die Mutter führt den Verband, jedes Junge steht in ihm, an ihrem Ort
                const mu = R.tiere.find((x) => x.id === m);
                const fremd = kinder.filter((k) => !mu || k.v !== m || mu.v !== m).length;
                const abstand = Math.max(0, ...kinder.map((k) => (mu ? Math.hypot(k.x - mu.x, k.z - mu.z) : Infinity)));
                const tag = r._saisonPhaseZu(t) * K.jahrTage;
                let geburt = tag - (kinder[0].alterS / jahrS) * K.jahrTage; // der Tag der Geburt im Bau, vor dem Austritt
                if (geburt > K.jahrTage / 2) geburt -= K.jahrTage;
                wuerfe.push({ g: kinder[0].g, m, t, kinder, fremd, abstand, alterS: kinder[0].alterS, tag, geburt }); // prettier-ignore
            }
            // der Tod am Alter (lebensdauerS(M∞), wie `_bestandTakt`): die Gründer der Mütter gehen, ihre Töchter werfen im nächsten Jahr
            R.tiere = R.tiere.filter((x) => x.alterS <= r._bestandErbe(x).tod);
            if (key === KEYS[KEYS.length - 1])
                for (const g in kopfzahl) {
                    const n = KEYS.reduce((s2, k2) => s2 + F.regionen[k2].tiere.filter((x) => x.g === g).length, 0);
                    kopfzahl[g] = [Math.min(kopfzahl[g][0], n), Math.max(kopfzahl[g][1], n)];
                    if (t > (JAHRE_BESTAND * jahrS) / 2) spaet[g].push(n);
                }
        }
    const L = vm.runInContext("AnazhRealm._lebenKern()", ctx);
    if (eingriff) Object.assign(TC, alt);
    const v = [],
        roh = { gruender, art: {}, leben: {} };
    // die Lebensdauer je Art in Jahren des Kalenders gegen die Quelle (das Alter des Tods des Art-Mittels, `_bestandErbe`)
    const null0 = L.gesetz().achsen.map(() => 0);
    for (const g in LEBEN_BAND) {
        const a = r._bestandErbe({ g, a: null0, e: null0 }).tod / jahrS;
        roh.leben[g] = a;
        if (!bezug && !(a >= LEBEN_BAND[g][0] && a <= LEBEN_BAND[g][1])) v.push(`${g}: Lebensdauer ${a.toFixed(2)} a ∉ [${LEBEN_BAND[g].join(", ")}]`);
    }
    const sb = arten.join("+");
    if (!bezug && !bestandBezug[sb]) bestandBezug[sb] = bestandUrteil(null, (T) => (T.WURF_GESETZ = {}), true, { arten }).roh;
    for (const g of arten) {
        const ws = wuerfe.filter((w) => w.g === g);
        const kopf = ws.map((w) => w.kinder.length);
        const mittel = kopf.reduce((a, b) => a + b, 0) / Math.max(1, kopf.length);
        // je Mutter der kürzeste Abstand zweier Würfe (das Jahr des Kalenders trennt sie)
        const zuletzt = new Map();
        let luecke = Infinity;
        for (const w of ws) {
            if (zuletzt.has(w.m)) luecke = Math.min(luecke, w.t - zuletzt.get(w.m));
            zuletzt.set(w.m, w.t);
        }
        const fremd = ws.reduce((s, w) => s + w.fremd, 0);
        const abstand = Math.max(0, ...ws.map((w) => w.abstand));
        const alter = ws.length ? ws[0].alterS / jahrS : NaN;
        const tage = ws.map((w) => w.tag);
        const geburt = ws.map((w) => w.geburt);
        const art = TC.artGestalt(TC.deriveTierParams(TC.GATTUNGEN[g])).art; // die Gestalt der Art (das Reh trägt die des Hirschs, wie `_jungGuss`)
        const stufe = TC.jungStufe(art, alter);
        roh.art[g] = { koepfe: kopfzahl[g], junge: kopf.reduce((a, b) => a + b, 0), wuerfe: ws.length, mittel, kopf: [Math.min(...kopf), Math.max(...kopf)], spaet: spaet[g].reduce((a, b) => a + b, 0) / Math.max(1, spaet[g].length), tage: [Math.min(...tage), Math.max(...tage)], geburt: [Math.min(...geburt), Math.max(...geburt)], muetter: zuletzt.size, luecke, fremd, abstand, alter, art, stufe }; // prettier-ignore
        if (bezug) continue;
        const Z = bestandBezug[sb].art[g];
        roh.art[g].bezug = { junge: Z.junge, koepfe: Z.koepfe, spaet: Z.spaet };
        const a = roh.art[g];
        if (Math.abs(a.junge - Z.junge) > BILANZ_TOL * Z.junge)
            v.push(`${g}: ${a.junge} Junge in ${JAHRE_BESTAND} Jahren ∉ ±15 % am Bezug ${Z.junge} — der Wurf bricht die Bilanz`);
        if (Math.abs(a.spaet - Z.spaet) > BILANZ_TOL * Z.spaet)
            v.push(`${g}: Bestand der zweiten Hälfte ${a.spaet.toFixed(1)} Köpfe ∉ ±15 % am Bezug ${Z.spaet.toFixed(1)}`);
        const band = BESTAND_BAND[g];
        if (!ws.length) {
            v.push(`${g}: kein Wurf im Jahr`);
            continue;
        }
        if (!(mittel >= band[0] && mittel <= band[1]))
            v.push(`${g}: Wurf im Mittel ${mittel.toFixed(2)} Junge ∉ [${band[0]}, ${band[1]}]${mittel === 1 ? " — das Junge kommt allein" : ""}`); // prettier-ignore
        const E = TC.WURF_GESETZ[g] ? TC.WURF_GESETZ[g].eintritt : [NaN, NaN];
        const raus = tage.filter((d) => !(d >= E[0] && d < E[1]));
        if (raus.length) v.push(`${g}: Wurf am Tag ${raus[0].toFixed(0)} außerhalb des Fensters [${E[0]}, ${E[1]}] (${raus.length} von ${ws.length})`); // prettier-ignore
        const GB = TC.WURF_GESETZ[g] && TC.WURF_GESETZ[g].geburt ? TC.WURF_GESETZ[g].geburt : [NaN, NaN];
        const ohneBau = geburt.filter((d) => !(d >= GB[0] - 0.5 && d < GB[1] + 0.5));
        if (ohneBau.length) v.push(`${g}: Geburt am Tag ${ohneBau[0].toFixed(0)} (${monatVon(ohneBau[0])}) außerhalb des Fensters [${GB[0]}, ${GB[1]}] im Bau (${ohneBau.length} von ${ws.length})`); // prettier-ignore
        if (luecke < jahrS) v.push(`${g}: eine Mutter wirft nach ${luecke} s wieder, vor dem Jahr ${jahrS} s`);
        if (fremd) v.push(`${g}: ${fremd} Junge außerhalb der Familie ihrer Mutter`);
        if (abstand > 0) v.push(`${g}: Junges ${abstand.toFixed(1)} m fern der Mutter bei der Geburt`);
        if (!(stufe === TC.JUNG_GESTALT[a.art].stufen[0])) v.push(`${g}: das Junge tritt in der Stufe ${stufe} (${alter.toFixed(3)} J), nicht als Junges ${TC.JUNG_GESTALT[a.art].stufen[0]}`); // prettier-ignore
    }
    if (!bezug && opt.taktProbe !== false) {
        // S25 DER TAKT IST FREI: die Rate je Jahr jeder Zeile des Gesetzes bei taktS und 2 × taktS, und die Jungen des Laufs mit
        // doppeltem Takt gegen diesen (derselbe Täter, derselbe Eingriff)
        const B2 = Object.create(B, { taktS: { value: 2 * B.taktS } });
        const jeJahr = (X, k) => (X[k] * jahrS) / X.taktS;
        const fest = BESTAND_RATEN.filter((k) => Math.abs(jeJahr(B2, k) - jeJahr(B, k)) > 1e-9 * Math.abs(jeJahr(B, k)));
        for (const k of fest) v.push(`BESTAND_GESETZ.${k} steht je Takt fest (${jeJahr(B, k).toFixed(3)} je Jahr bei ${B.taktS} s, ${jeJahr(B2, k).toFixed(3)} bei ${B2.taktS} s)`); // prettier-ignore
        const D = bestandUrteil(taeter, eingriff, true, { faktor: 2, arten }).roh;
        roh.takt = {};
        for (const g of arten) {
            const [a, b] = [roh.art[g].junge, D.art[g].junge];
            roh.takt[g] = b;
            if (Math.abs(b - a) > BILANZ_TOL * a)
                v.push(`${g}: ${b} Junge in ${JAHRE_BESTAND} Jahren am Takt ${2 * B.taktS} s ∉ ±15 % am Takt ${B.taktS} s (${a}) — die Rate je Jahr hängt am Takt${fest.length ? ": " + fest.map((k) => "BESTAND_GESETZ." + k).join(", ") + " steht je Takt fest" : ""}`); // prettier-ignore
        }
    }
    return { v, roh };
}
// DER WURF ALLER ARTEN MIT ZEILE: der Lauf von Fuchs und Bär und der des Rehs, EIN Urteil
function bestandUrteilAlle() {
    const [a, b] = [bestandUrteil(), bestandUrteil(null, null, false, { arten: ["reh"] })];
    return { v: a.v.concat(b.v), roh: Object.assign({}, a.roh, { gruender: a.roh.gruender + b.roh.gruender, art: Object.assign({}, a.roh.art, b.roh.art), takt: Object.assign({}, a.roh.takt, b.roh.takt) }) }; // prettier-ignore
}
function zeigeBestand(roh) {
    const f = (x, n = 2) => (Number.isFinite(x) ? x.toFixed(n) : "–");
    const z = Object.entries(roh.art).map(([g, a]) => `${g} ${a.koepfe.join("–")} Köpfe · ${a.junge} Junge in ${a.wuerfe} Würfen (${a.muetter} Mütter) zu ${f(a.mittel)} Jungen [${a.kopf.join("–")}] · 2. Hälfte ${f(a.spaet, 1)} Köpfe (Bezug ${a.bezug ? a.bezug.junge + " Junge, " + a.bezug.koepfe.join("–") + " Köpfe, 2. Hälfte " + f(a.bezug.spaet, 1) : "–"}) · Tag ${f(a.tage[0], 0)}–${f(a.tage[1], 0)} · Lücke ${f(a.luecke, 0)} s · Alter ${f(a.alter, 3)} J Stufe ${a.stufe} · fremd ${a.fremd} · Abstand ${f(a.abstand, 1)} m`); // prettier-ignore
    console.log(`  Wurf im Bestand (${roh.gruender} Gründer, ${JAHRE_BESTAND} Jahre): ${z.join(" · ")}`);
    console.log(`  Lebensdauer in Jahren des Kalenders: ${Object.entries(roh.leben).map(([g, a]) => g + " " + f(a) + " a " + JSON.stringify(LEBEN_BAND[g])).join(" · ")}`); // prettier-ignore
    console.log(`  Geburt im Bau → Erscheinen: ${Object.entries(roh.art).map(([g, a]) => `${g} Tag ${f(a.geburt[0], 0)}–${f(a.geburt[1], 0)} (${monatVon(a.geburt[0])}–${monatVon(a.geburt[1])}) → Tag ${f(a.tage[0], 0)}–${f(a.tage[1], 0)} (${monatVon(a.tage[0])}–${monatVon(a.tage[1])})`).join(" · ")}`); // prettier-ignore
    if (roh.takt) console.log(`  Der Takt ist frei (S25): Junge in ${JAHRE_BESTAND} Jahren am doppelten Takt ${Object.entries(roh.takt).map(([g, n]) => g + " " + n + " (am Takt " + roh.art[g].junge + ")").join(" · ")}`); // prettier-ignore
}

// DER LEIB-RAUM DES TIERS (w28-raum-ofen; der Spike Leib-Raum im Zweig `koordination`): eine Gestalt ist ein PUNKT auf
// EINER Vorlage (foundry `__tierRaumVorlage` · `__tierRaumTafel` · `__tierRaumLeib`, der Re-Fit `__leibRaumRefit`). Die Linse mischt
// die Tafel wie der Satz (je Achse stückweise linear zwischen zwei Knoten) und misst die gemischten Ecken an der WAHREN Fläche des
// Leibs an diesem Punkt (sein Feld ohne Raster, `__leibRaumFeld`, im Primitiv-Satz der Vorlage), in mm beim Maßstab des Ziels:
//   F1 das Individuum: Wolf, Hals · Bein · Statur · Größe zugleich an ±2σ, je Achse die Knoten −2σ · 0 · +2σ → max ≤ 2 mm, die
//      Gelenk-Formziele ebenso;
//   F3 das Jungtier: Hirsch → Kalb auf EINER Alters-Achse (Knoten Kalb · ½ · erwachsen), am Kalb und bei ¼ · ¾ → max ≤ 10 mm.
// Rot nennt den Täter: `__leibRaumRefit: Kalb 21,6 % der Ecken > 10 mm neben der Fläche` (der Rahmen ohne Radius),
// `__tierRaumTafel: F1 +2σ max 3,1 mm > 2` (die Mischung). σ 5 % (Hals, Bein, Größe) und 0,05 (Statur) sind gewählt (Spike), bis
// die Achsen ihre σ aus leben-core lesen; das Kalb ist das Gesetz (tetrapoda `jungGestalt`: die Größe × der Rumpf des Alters, der Lauf ×
// sein Lauf relativ zum Rumpf — Größe und Lauf, die zwei Dials, die der Raum trägt; den Kopf des Alters trägt der Guss, die Kalb-Linse).
const RAUM = { f1MaxMm: 2, kalbMaxMm: 10, nebenMm: 10, sigma: 0.05 };
// der Punkt eines Werts auf einer Achse (Knoten-Index samt Bruch) und die Mischung der Tafel an einem Punkt (je Achse ein Bruch)
const raumBruch = (K, v) => {
    if (v <= K[0]) return 0;
    for (let j = 0; j < K.length - 1; j++) if (v <= K[j + 1]) return j + (v - K[j]) / (K[j + 1] - K[j]);
    return K.length - 1;
};
function raumMisch(lage, ziele, achsen, punkt) {
    const n = lage.length / 3,
        breite = ziele.length / 3 / n;
    const X = Float64Array.from(lage);
    let s0 = 0;
    achsen.forEach((a, ai) => {
        const K = a.knoten.length;
        const j = Math.max(0, Math.min(K - 2, Math.floor(punkt[ai])));
        const u = punkt[ai] - j;
        for (let i = 0; i < n; i++)
            for (let c = 0; c < 3; c++) {
                const o = (i * breite + s0 + j) * 3 + c;
                X[i * 3 + c] += (1 - u) * ziele[o] + u * ziele[o + 3];
            }
        s0 += K;
    });
    return X;
}
function raumUrteil(sb, nurKalb) {
    const TC = sb.__tetrapodaCore;
    const mm = (u) => u * TC.MASSSTAB.meterJeEinheit * 1000;
    const t0 = Date.now();
    const v = [],
        roh = {};
    // je gemischte Ecke ihr Abstand zur wahren Fläche des Leibs L (mm beim Maßstab des Ziels) und je Gelenk sein Fehler
    const miss = (V, T, punkt, L) => {
        const s = L.H / V.H;
        const X = raumMisch(T.lage, T.ziele, T.achsen, punkt);
        const d = new Float64Array(T.n);
        for (let i = 0; i < T.n; i++) d[i] = mm(Math.abs(sb.__leibRaumFeld(L.P, L.vox, X[i * 3] * s, X[i * 3 + 1] * s, X[i * 3 + 2] * s)));
        const J = raumMisch(T.gelenke.lage, T.gelenke.ziele, T.achsen, punkt);
        let gmax = 0;
        for (let j = 0; j < J.length / 3; j++)
            gmax = Math.max(gmax, mm(s * Math.hypot(J[j * 3] - L.gelenke[j * 3], J[j * 3 + 1] - L.gelenke[j * 3 + 1], J[j * 3 + 2] - L.gelenke[j * 3 + 2])));
        const a = Float64Array.from(d).sort();
        let neben = 0;
        for (const x of d) if (x > RAUM.nebenMm) neben++;
        return { p95: rang(a, 0.95), max: a[a.length - 1], neben: neben / d.length, gelenk: gmax };
    };
    const f1 = (x) => x.toFixed(1);
    // F1 — das Individuum Wolf an ±2σ (`nurKalb` "f1": nur F1 — der Teil des Laufs, der den Wolf trägt)
    if (!nurKalb || nurKalb === "f1") {
        const g = TC.GATTUNGEN.wolf;
        const sig = { neck: RAUM.sigma * g.neck, leg: RAUM.sigma * g.leg, build: RAUM.sigma, size: RAUM.sigma * g.size };
        const achsen = Object.entries(sig).map(([k, s]) => ({ achse: k, knoten: [g[k] - 2 * s, g[k], g[k] + 2 * s] }));
        const V = sb.__tierRaumVorlage(TC, "wolf", null, 1);
        const T = sb.__tierRaumTafel(TC, V, achsen);
        roh.f1 = { ecken: T.n, tafelKB: Math.round((T.ziele.byteLength + T.gelenke.ziele.byteLength) / 1024) };
        for (const vz of [2, -2]) {
            const d = Object.fromEntries(achsen.map((a) => [a.achse, g[a.achse] + vz * sig[a.achse]]));
            const r = miss(V, T, achsen.map((a) => raumBruch(a.knoten, d[a.achse])), sb.__tierRaumLeib(V, d));
            const nm = (vz > 0 ? "+" : "−") + "2σ";
            roh.f1[nm] = r;
            if (!(r.max <= RAUM.f1MaxMm)) v.push(`__tierRaumTafel: F1 Wolf ${nm} max ${f1(r.max)} mm > ${RAUM.f1MaxMm} neben der Fläche (p95 ${f1(r.p95)})`);
            if (!(r.gelenk <= RAUM.f1MaxMm)) v.push(`__tierRaumTafel: F1 Wolf ${nm} Gelenk-Formziel ${f1(r.gelenk)} mm > ${RAUM.f1MaxMm}`);
        }
    }
    // F3 — das Kalb auf der Alters-Achse des Hirschs
    if (nurKalb !== "f1") {
        const g = TC.GATTUNGEN.deer;
        // die Achse ist der Weg der Gestalt vom Kalb (u 0, `jungGestalt` im Alter 0) zum Alttier (u 1) — die Kurve über die Jahre
        // geht nicht linear (der Lauf reift zuerst); sie liest der Guss je Stufe, der Raum trägt den Weg dazwischen
        const k0 = TC.jungGestalt("deer", 0);
        const alter = { achse: "alter", knoten: [0, 0.5, 1], dials: (u) => ({ size: g.size * (k0.rumpf + (1 - k0.rumpf) * u), leg: g.leg * (k0.bein - (k0.bein - 1) * u) }) };
        const V = sb.__tierRaumVorlage(TC, "deer", null, 1);
        const T = sb.__tierRaumTafel(TC, V, [alter]);
        roh.kalb = { ecken: T.n };
        for (const t of [0, 0.25, 0.75]) {
            const r = miss(V, T, [raumBruch(alter.knoten, t)], sb.__tierRaumLeib(V, Object.assign({}, V.dials, alter.dials(t))));
            roh.kalb["t" + t] = r;
            if (t === 0 && r.neben > 0)
                v.push(`__leibRaumRefit: Kalb ${(100 * r.neben).toFixed(1)} % der Ecken > ${RAUM.nebenMm} mm neben der Fläche (max ${f1(r.max)} mm)`);
            else if (!(r.max <= RAUM.kalbMaxMm)) v.push(`__tierRaumTafel: Kalb t ${t} max ${f1(r.max)} mm > ${RAUM.kalbMaxMm} neben der Fläche`);
        }
    }
    roh.s = (Date.now() - t0) / 1000;
    return { roh, v };
}
// E7, der Satz der Vorlage (foundry `__tierRaumSatz` → `__tierPrims` liest `userData.__haut`): an jeder Land-Wurzel (Wolf, Fuchs, Bär,
// Hirsch) als Vorlage, nah und grob, findet jedes ihrer Primitive am Knoten (±2σ: Größe und Lauf; das Kalb: Größe und Lauf aus `jungGestalt`, Alter 0)
// seinen Partner und kein fremdes kommt hinzu: an 22 Knoten 0. Urteilte die Schwelle minVox je Art (an der Rasterweite des Knotens),
// fehlten 6 Partner und kämen 3 fremde (Fuchs nah ±2σ und Kalb, Hirsch grob Kalb, Bär grob −2σ). Rot: `__tierPrims: Partner fehlt 2 ·
// fremd 0 — fox lod 0 Kalb`.
function satzUrteil(sb, arten = ["wolf", "fox", "bear", "deer"]) {
    const TC = sb.__tetrapodaCore;
    const kalb = TC.jungGestalt("deer", 0);
    const v = [],
        roh = { knoten: 0, fehlt: 0, extra: 0 };
    const t0 = Date.now();
    for (const art of arten)
        for (const lod of [0, 1]) {
            const V = sb.__tierRaumVorlage(TC, art, null, lod);
            const g = V.dials;
            const zwei = (vz) => ({ size: g.size * (1 + 2 * vz * RAUM.sigma), leg: g.leg * (1 + 2 * vz * RAUM.sigma) });
            const knoten = [["+2σ", zwei(1)], ["−2σ", zwei(-1)]];
            // der Welpe des Wolfs wechselt heute den Baum (die Glieder-Zahl folgt der Größe; EIN Bauplan mit fester Zahl ist T1)
            if (art !== "wolf") knoten.push(["Kalb", { size: g.size * kalb.rumpf, leg: g.leg * kalb.bein }]);
            for (const [nm, ov] of knoten) {
                const S = sb.__tierRaumSatz(V, Object.assign({}, g, ov));
                roh.knoten++;
                roh.fehlt += S.fehlt;
                roh.extra += S.extra;
                if (S.fehlt || S.extra) v.push(`__tierPrims: Partner fehlt ${S.fehlt} · fremd ${S.extra} — ${art} lod ${lod} ${nm}`);
            }
        }
    roh.s = (Date.now() - t0) / 1000;
    return { roh, v };
}
// DIE KETTENRÖHRE (R2 ketten-haut, foundry `__kettenRoehre`; der Same: die Richter-Probe `kette.cjs` der zweiten Spike-Runde im Zweig
// `koordination`): eine gerade Kette gleicher Kugeln (Radius r, Länge 0,30 H, n Glieder als Geschwister-Gruppen wie der Hals des
// Baus) durch den echten `__tierPrims` → `__tierFeld`; gemessen der Radius der Null-Fläche quer zur Kette an 41 Stellen der mittleren
// 60 %. Das Raster liegt verankert (`anker`: die Achse auf einer Raster-Linie) — sonst misst die Linse die Phase des Rasters (die
// Röhre bei halber Zelle neben der Achse 0,957 r, bei jedem n gleich), nicht das Gesetz. Soll: jede Stelle Röhre/r ∈ [0,98; 1,02]
// für n 4 … 16 bei r 0,035 und 0,05 H (gemessen 1,000); das Glied-für-Glied-smin trug 0,59 … 1,38 (smin(a, a) = a − blend/4: die
// dichte Kette bläht, die spärliche trägt Perlen). Dazu der KONSUM: je Land-Wurzel sind Hals und Rute je EINE Kette aller ihrer
// getragenen Glieder. Rot: `__kettenRoehre: Röhre/r 1,293 (1,289–1,294) bei n 16, r 0,05 H ∉ [0,98; 1,02]`.
const KETTE = { L: 0.3, n: [4, 6, 8, 10, 12, 16], r: [0.035, 0.05], band: [0.98, 1.02] };
function ketteUrteil(sb) {
    const T = sb.THREE;
    const TH = sb.TIER_HAUT || sb.eval("TIER_HAUT");
    const vox = TH.voxNah,
        bl = TH.blend;
    const mat = Object.assign(new T.MeshBasicMaterial(), { userData: { __klasse: "fell" } });
    const v = [],
        roh = { roehre: [], konsum: [] };
    const t0 = Date.now();
    for (const r of KETTE.r)
        for (const n of KETTE.n) {
            const baum = new T.Group();
            for (let i = 0; i < n; i++) {
                const g = new T.Group();
                g.position.x = -KETTE.L / 2 + (KETTE.L * i) / (n - 1);
                g.add(new T.Mesh(new T.SphereGeometry(r, 4, 3), mat));
                baum.add(g);
            }
            baum.updateMatrixWorld(true);
            const F = sb.__tierFeld(sb.__tierPrims(baum, baum, () => true, vox, bl, () => "kette"), vox, bl, true);
            const quer = (x) => {
                let a = 0,
                    b = 0.3;
                if (sb.__feldWert(F, vox, x, 0, 0) >= 0) return 0;
                for (let k = 0; k < 40; k++) {
                    const m = (a + b) / 2;
                    if (sb.__feldWert(F, vox, x, m, 0) < 0) a = m;
                    else b = m;
                }
                return (a + b) / 2 / r;
            };
            const q = [];
            for (let k = 0; k <= 40; k++) q.push(quer(-0.3 * KETTE.L + (0.6 * KETTE.L * k) / 40));
            const mittel = q.reduce((s, x) => s + x, 0) / q.length;
            roh.roehre.push({ r, n, mittel, min: Math.min(...q), max: Math.max(...q) });
            const lo = Math.min(...q),
                hi = Math.max(...q);
            if (!(lo >= KETTE.band[0] && hi <= KETTE.band[1]))
                v.push(`__kettenRoehre: Röhre/r ${mittel.toFixed(3)} (${lo.toFixed(3)}–${hi.toFixed(3)}) bei n ${n}, r ${r} H ∉ [${KETTE.band[0]}; ${KETTE.band[1]}]`);
        }
    // der Konsum: Hals und Rute jeder Land-Wurzel sind je EINE Kette (alle getragenen Glieder, in Bau-Folge)
    const TC = sb.__tetrapodaCore;
    for (const art of ["wolf", "fox", "bear", "deer"]) {
        const b = sb.__tierRaumBaum(TC, TC.GATTUNGEN[art], []);
        const P = sb.__tierPrims(b.root, b.root, sb.__tierRaumNimm(b, false), TH.voxNah * b.H, TH.blend * b.H, b.gelenkVon);
        const zeile = { art };
        for (const [teil, glieder] of [
            ["Hals", b.B.neckSegs || []],
            ["Rute", b.B.tailSegs || []],
        ]) {
            const getragen = P.filter((p) => glieder.includes(p.node.parent));
            const ketten = new Set(getragen.map((p) => p.kette));
            const K = getragen.length && getragen[0].kette;
            const ganz = ketten.size === 1 && K && K.glieder.length === getragen.length && K.glieder.every((p, i) => p.node.parent === glieder[i]);
            zeile[teil] = `${K ? K.glieder.length : 0}/${glieder.length}`;
            if (!ganz && getragen.length > 1) v.push(`__kettenRoehre: ${art} ${teil} ist keine Kette (${ketten.size} Ketten, ${getragen.length} getragene Glieder)`);
        }
        roh.konsum.push(zeile);
    }
    roh.s = (Date.now() - t0) / 1000;
    return { roh, v };
}
function zeigeKette(roh) {
    const z = roh.roehre.map((e) => `n ${e.n} ${e.mittel.toFixed(3)} (${e.min.toFixed(3)}–${e.max.toFixed(3)})`);
    console.log(`  Kettenröhre r 0,035 H: ${z.slice(0, KETTE.n.length).join(" · ")}`);
    console.log(`  Kettenröhre r 0,05 H:  ${z.slice(KETTE.n.length).join(" · ")}`);
    console.log(`  Ketten im Bau: ${roh.konsum.map((k) => `${k.art} Hals ${k.Hals} Rute ${k.Rute}`).join(" · ")} · ${roh.s.toFixed(1)} s`);
}
function zeigeRaum(roh) {
    const z = (r) => `p95 ${r.p95.toFixed(1)} · max ${r.max.toFixed(1)} mm · Gelenke max ${r.gelenk.toFixed(1)} mm`;
    console.log(`  Leib-Raum F1 Wolf (${roh.f1.ecken} Ecken, Tafel ${roh.f1.tafelKB} KB): +2σ ${z(roh.f1["+2σ"])} | −2σ ${z(roh.f1["−2σ"])}`);
    console.log(`  Leib-Raum F3 Kalb (${roh.kalb.ecken} Ecken): Kalb ${z(roh.kalb.t0)} · ¼ ${z(roh.kalb["t0.25"])} · ¾ ${z(roh.kalb["t0.75"])} · ${roh.s.toFixed(1)} s`);
}

// DER KERN-LAUF DER FREMDEN SCHWERE (leben.evolution.fremde-physik S1, „Regression aus 50 Saaten je g aus Bildern: Steigung im Band
// der Statik“; `--fremde-physik [--saaten=N] [--taeter] [--akte]`): je Saat und je Schwere der Station (0,3 g und 3 g) jede Gattung
// geschnitten im FELD, das seine Haut zeichnet (foundry-core `__tierBeinQuerFeld`: der Baum des Gusses unter den Dials des Ofens,
// `_ofenKreaturDials` unter dieser Schwere, seine Fell-Primitive, das glatte Feld in der Ebene quer zu Unterarm und Schienbein —
// ≈ 0,2 s je Guss statt ≈ 10,5 s im Bäcker; DENKWEISE Satz 4), gegen die Gestalt der Erde; die Abweichung `_beinStatikAbw`. DAS BILD
// nimmt ab an Saat 0: je Gattung und g dazu der echte Guss (BAKERS_BY_KIND.kreatur), gemessen auf dem EINEN Weg der Welt-Zeile
// (`_beinQuerGuss` → `_beinQuerLeib` → tetrapoda `beinQuerschnitt`) — auch die Haut muss im Band der Statik stehen; der Abstand
// Feld ↔ Haut steht in der Zeile (die Haut zeichnet ihr Feld, `__aufsFeld`: Wolf an der Erde 1,004). Und je Gattung,
// dass der Baum der Grobstufe, den der Feld-Schnitt baut, die Primitive der nahen Stufe trägt (Byte für Byte, sonst ROT). Je Saat gießt er die Population DIESER Saat (`_ofenKreaturDials(…, saat)` → tetrapoda
// `gattungDerWelt`: die Gestalt-Dials im Band der Art) — gegen ihre eigene Erd-Gestalt; je Schlüssel des Ofens einmal, wie das Memo. `--taeter`: der Guss unter g^1,5 statt
// g (der Querschnitt ∝ g^1,2 statt g^0,8) — die Zeile muss an jeder Saat reißen. `--akte`: je Saat eine Saat-Akte (tafel-akte
// `saatAkte`), nur über die Zahl des Buchs. DIE HAUT ZEICHNET IHR FELD: je Gattung und g (0,3 · 1 · 3) die Lauf-Fläche der Haut des Gusses
// (Saat 0) ÷ die des Felds im Band ±2 % (foundry-core `__aufsFeld`), sonst ROT beim Namen; `--taeter-haut`: die Haut ohne `__aufsFeld`
// (die Ecken bleiben im Raster, geglättet) — die Zeile muss an „fox 0.3 g Haut ÷ Feld“ reißen.
if (process.argv.includes("--fremde-physik")) {
    const vm = require("vm");
    const { saatAkte } = require("./lib/tafel-akte.cjs");
    const { AnazhRealm: KL, ctx } = require("./lib/stamm.cjs").ladeKlasse(require("path").join(__dirname, ".."));
    const T = vm.runInContext("THREE", ctx);
    const TC = vm.runInContext("__tetrapodaCore", ctx),
        BAKER = vm.runInContext("BAKERS_BY_KIND", ctx);
    const r = Object.create(KL.prototype);
    r.state = { gravity: KL.WELT_GESETZ_ERDE.schwere, pendingDisposals: new Set() };
    r.log = () => {};
    r._studioPraegung = () => null; // ohne Prägung des Spielers und ohne lebendes Rezept (kein _foundry): die EINE Dial-Quelle
    // (`_tetrapodaStudioDials`) gießt die Population der Saat um das Buch, wie der Vorrat sie gießt
    r._foundryTreeMaterial = () => new T.MeshStandardMaterial(); // der Stoff braucht die Node-Bibliothek des Renderers, die Haut nicht
    const taeter = process.argv.includes("--taeter");
    const taeterHaut = process.argv.includes("--taeter-haut");
    if (taeterHaut) vm.runInContext("__aufsFeld = function () {}", ctx); // die Mutante: die Haut zeichnet ihr Raster, nicht ihr Feld
    const HAUT_BAND = 0.02; // Haut ÷ Feld der vier Läufe: 1 ± 2 %
    const N = Number((process.argv.find((v) => v.startsWith("--saaten=")) || "").slice(9)) || 50;
    const SCHWEREN = [0.3, 3];
    const ARTEN_FP = [...new Set(Object.values(KL.TETRAPODA_SOUL_MAP))];
    const erde = KL.WELT_GESETZ_ERDE.schwere;
    const FELD = vm.runInContext("__tierBeinQuerFeld", ctx);
    const guss = new Map();
    const haut = new Map();
    // DER GUSS DES BILDS (Saat 0): der Bäcker wie im Werk, gemessen an der Haut wie die Welt-Zeile
    const hautQuer = (art, dials) => {
        const g = BAKER.kreatur(TC, art, 0, 0, dials);
        const e = [];
        g.traverse((o) => {
            if (o.isMesh) e.push(r._ofenMeshEintragAusThree(o));
        });
        e.push({ kind: "__skelett", skelett: g.userData.__skelett });
        return r._beinQuerGuss(r._ofenBudget(TC, "kreatur", 0, e, art));
    };
    // DIE PROBEN JE GATTUNG UND g (Koordinator 5.12.: „sind es nicht 50 Proben, sondern EINE fünfzigmal“): `saaten_je_g` zählt die
    // VERSCHIEDENEN Güsse, die eine Gattung unter einer Schwere über die Saaten trägt (der Schlüssel des Ofens) — wirkt die Saat
    // nicht im Guss, ist das n = 1 je Gattung und g, gleich wie viele Saaten der Lauf zählt.
    const proben = new Map();
    const quer = (art, saat, gRel) => {
        const d = r._ofenKreaturDials(art, null, erde * gRel, "fp-s" + saat); // die Population DIESER Saat (`gattungDerWelt`)
        if (taeter && gRel !== 1) d.dials.schwere = Math.pow(gRel, 1.5);
        const key = r._ofenKreaturKey(art, d.dials, 0);
        const pk = art + "|" + gRel;
        if (!proben.has(pk)) proben.set(pk, new Set());
        proben.get(pk).add(key);
        if (!guss.has(key)) guss.set(key, FELD(TC, art, d.dials).A);
        if (saat === 0 && !haut.has(pk)) haut.set(pk, hautQuer(art, d.dials));
        return guss.get(key);
    };
    const t0 = Date.now();
    const je = [],
        hautAbw = [],
        hautFeld = [];
    for (let k = 0; k < N; k++) {
        const saat = "fp-s" + k;
        const z = { saat, abw: -Infinity, wer: "" };
        for (const g of SCHWEREN) {
            for (const art of ARTEN_FP) {
                const abw = KL._beinStatikAbw(quer(art, k, g), quer(art, k, 1), g);
                if (!(abw <= z.abw)) Object.assign(z, { abw, wer: art + " " + g + " g" }); // NaN (kein Ring) bleibt der schlechteste
                if (k === 0) {
                    const Hg = haut.get(art + "|" + g),
                        H1 = haut.get(art + "|1");
                    const abwH = KL._beinStatikAbw(Hg, H1, g);
                    hautAbw.push({ wer: art + " " + g + " g", abw: abwH });
                    for (const gg of g === SCHWEREN[0] ? [g, 1] : [g]) {
                        const q0 = haut.get(art + "|" + gg) / quer(art, k, gg);
                        hautFeld.push({ wer: art + " " + gg + " g", q: q0 });
                    }
                    console.log(`  ${art.padEnd(12)} ${g} g: Feld Steigung ${(Math.log(quer(art, k, g) / quer(art, k, 1)) / Math.log(g)).toFixed(3)} · ${abw.toFixed(1)} % | Haut ${(Math.log(Hg / H1) / Math.log(g)).toFixed(3)} · ${abwH.toFixed(1)} % | Haut ÷ Feld ${(Hg / quer(art, k, g)).toFixed(3)} · an der Erde ${(H1 / quer(art, k, 1)).toFixed(3)}`); // prettier-ignore
                }
            }
        }
        je.push(z);
    }
    // je Gattung und g die Zahl der verschiedenen Güsse (die Erde, gRel 1, zählt als Bezug nicht); die schwächste trägt die Zeile
    const jeArtG = [...proben].filter(([k]) => !k.endsWith("|1")).map(([k, s]) => [k, s.size]);
    const saatenJeG = Math.min(...jeArtG.map(([, n]) => n));
    console.log(`  verschiedene Güsse je Gattung und g: ${jeArtG.map(([k, n]) => k.replace("|", " ") + " g " + n).join(" · ")}`);
    const rot = je.filter((z) => !(z.abw <= 20));
    // der Baum der Grobstufe trägt die Primitive der nahen (je Gattung, Saat 0, 3 g): sonst schnitte das Feld einen anderen Leib
    const baumGleich = vm.runInContext(`(function (art, dials) {
        const sig = (lod) => {
            const { P, B } = __tierBaum(__tetrapodaCore, art, dials, lod);
            const root = B.teile.wolf;
            root.updateMatrixWorld(true);
            const H = (B.masse && B.masse.H) || P.size || 2.4, kopf = B.teile.headGroup;
            const uk = (n) => { for (let c = n; c; c = c.parent) if (c === kopf) return true; return false; };
            return JSON.stringify(__tierPrims(root, root, (n) => !uk(n), TIER_HAUT.voxNah * H, TIER_HAUT.blend * H, () => "wolf").map((p) => [p.r, Array.from(p.Mi), p.auf, p.ext, p.blend || 0]));
        };
        return sig(0) === sig(1);
    })`, ctx); // prettier-ignore
    const baumFremd = ARTEN_FP.filter((art) => !baumGleich(art, r._ofenKreaturDials(art, null, erde * 3, "fp-s0").dials));
    const hautRot = hautAbw.filter((z) => !(z.abw <= 20));
    const hautFeldRot = hautFeld.filter((z) => !(Math.abs(z.q - 1) <= HAUT_BAND));
    console.log(`FREMDE-PHYSIK ${JSON.stringify({ saaten: N, saatenJeG, rot: rot.length, schlechteste: je.reduce((a, z) => (!(z.abw <= a.abw) ? z : a)), taeter, gusse: guss.size, bildRot: hautRot.length, hautFeldRot: hautFeldRot.length, taeterHaut, s: Math.round((Date.now() - t0) / 1000) })}`); // prettier-ignore
    if (process.argv.includes("--akte") && !taeter && N === 50)
        for (const z of je)
            saatAkte({ leiter: "leben.evolution.fremde-physik", n: 1, saat: z.saat, masse: [
                { wort: "saaten_je_g", wert: saatenJeG, richtung: "≥", soll: 50, einheit: "zahl" },
                { wort: "steigung_statik_abw_pct", wert: z.abw, richtung: "≤", soll: 20, einheit: "%" },
            ] }); // prettier-ignore
    const v = rot.map((z) => `${z.saat}: ${z.wer} ${Number.isFinite(z.abw) ? z.abw.toFixed(1) + " %" : "ohne Ring"} (≤ 20 %)`);
    for (const z of hautRot) v.push(`das Bild (Saat 0, die Haut des Gusses): ${z.wer} ${Number.isFinite(z.abw) ? z.abw.toFixed(1) + " %" : "ohne Ring"} (≤ 20 %)`);
    for (const art of baumFremd) v.push(`der Baum der Grobstufe trägt andere Primitive als der nahe (${art}): der Feld-Schnitt schnitte einen anderen Leib`);
    for (const z of hautFeldRot) v.push(`${z.wer} Haut ÷ Feld ${Number.isFinite(z.q) ? z.q.toFixed(3) : "ohne Ring"} (Band 1 ± ${HAUT_BAND}): die Haut zeichnet ihr Feld nicht`);
    if (saatenJeG < 50) v.push(`saaten_je_g ${saatenJeG} (≥ 50): die Saat wirkt nicht im Guss — n = ${saatenJeG} je Gattung und g, nicht ${N} Proben`);
    if (taeterHaut) {
        const fuchs = hautFeldRot.find((z) => z.wer === "fox 0.3 g");
        urteilEnde(
            fuchs ? 0 : 1,
            "\n❌ SELBST-TEST ROT — die Haut ohne `__aufsFeld` blieb an fox 0.3 g im Band",
            `\n✅ SELBST-TEST GRÜN — ohne \`__aufsFeld\` reißt ${fuchs && fuchs.wer} Haut ÷ Feld ${fuchs && fuchs.q.toFixed(3)} (${hautFeldRot.length} Läufe außer Band)`
        );
    } else
        urteilEnde(
            taeter ? (rot.length ? 0 : 1) : v.length,
            taeter ? "\n❌ SELBST-TEST ROT — der Guss unter g^1,5 blieb im Band" : `\n❌ ROT — ${v.length} Abweichung(en):\n  ` + v.slice(0, 12).join("\n  "),
            taeter ? `\n✅ SELBST-TEST GRÜN — der Guss unter g^1,5 reißt an ${rot.length} von ${N} Saaten` : `\n✅ GRÜN — ${N} Saaten je g, jede Gattung im Band der Statik`
        );
}

// Der Täter von S14/S15: die Hals-Haut (dominantes Gelenk neckRoot) in ihren 20 Scheiben auf die mittlere Tiefe gezogen und
// um die Hals-Wurzel 12° steiler gedreht; die Rohre des Geweihs fallen aus dem Guss.
function lamaOhneGeweih(sb, g) {
    const T = sb.THREE;
    const { sk, lage, welt } = teileDerRuhe(sb, g);
    const R = lage("neckRoot"),
        K = lage("headGroup");
    const uz = K.z - R.z,
        uy = K.y - R.y,
        uL = Math.hypot(uz, uy),
        ez = uz / uL,
        ey = uy / uL;
    const weg = [];
    g.traverse((o) => {
        if (o.isMesh && (o.userData.__assetJoint === "geweih" || o.userData.__assetJoint === "bast")) weg.push(o);
        if (!o.isMesh || !o.geometry.attributes.skinIndex || o.userData.__assetJoint !== sk.root) return;
        const A = o.geometry.attributes,
            M = welt(sk.root),
            Mi = M.clone().invert();
        const hals = [];
        const v = new T.Vector3();
        for (let i = 0; i < A.position.count; i++) {
            let b = -1,
                w = -1;
            for (let k = 0; k < 4; k++)
                if (A.skinWeight.array[i * 4 + k] > w) {
                    w = A.skinWeight.array[i * 4 + k];
                    b = A.skinIndex.array[i * 4 + k];
                }
            if (sk.skinJoints[b] !== "neckRoot") continue;
            v.fromBufferAttribute(A.position, i).applyMatrix4(M);
            const s = ((v.z - R.z) * ez + (v.y - R.y) * ey) / uL,
                t = -(v.z - R.z) * ey + (v.y - R.y) * ez;
            hals.push({ i, s, t, x: v.x });
        }
        const NB = 20,
            ob = new Array(NB).fill(-Infinity),
            un = new Array(NB).fill(Infinity);
        const bin = (s) => Math.max(0, Math.min(NB - 1, Math.floor(s * NB)));
        for (const h of hals) {
            ob[bin(h.s)] = Math.max(ob[bin(h.s)], h.t);
            un[bin(h.s)] = Math.min(un[bin(h.s)], h.t);
        }
        const halb = ob.map((x, b) => (x - un[b]) / 2).filter(Number.isFinite);
        const mittel = halb.reduce((a, x) => a + x, 0) / halb.length;
        const dreh = (12 * Math.PI) / 180;
        for (const h of hals) {
            const b = bin(h.s),
                mitte = (ob[b] + un[b]) / 2,
                t = mitte + ((h.t - mitte) * mittel) / Math.max(1e-6, (ob[b] - un[b]) / 2);
            const dz = h.s * uL * ez - t * ey,
                dy = h.s * uL * ey + t * ez;
            v.set(h.x, R.y + dz * Math.sin(dreh) + dy * Math.cos(dreh), R.z + dz * Math.cos(dreh) - dy * Math.sin(dreh)).applyMatrix4(Mi);
            A.position.setXYZ(h.i, v.x, v.y, v.z);
        }
    });
    for (const o of weg) o.parent.remove(o);
}

if (SELBSTTEST) {
    console.log("=== SELBST-TEST: die Anatomie-Linse feuert ===");
    let rot = 0;
    const pruefe = (name, fehler, muster) => {
        const ok = fehler.some((f) => muster.test(f));
        console.log(`  ${ok ? "✅" : "❌"} ${name}${ok ? " — " + fehler.find((f) => muster.test(f)) : ""}`);
        if (!ok) rot++;
    };
    // S1: der Rumpf (Wurzel-Haut) 1,4× in die Tiefe gestreckt — der Sack kehrt zurück
    {
        const sb = ladeWelt();
        const r = lauf(sb, {
            verzerre: (sb2, g) =>
                g.traverse((o) => {
                    if (!o.isMesh || !o.geometry.attributes.skinIndex || o.userData.__assetJoint !== "wolf") return;
                    const pa = o.geometry.attributes.position;
                    for (let i = 0; i < pa.count; i++) {
                        const y = pa.getY(i);
                        if (y > 0.45 * 2.4) pa.setY(i, 0.45 * 2.4 + (y - 0.45 * 2.4) * 1.0);
                        else pa.setY(i, 0.45 * 2.4 - (0.45 * 2.4 - y) * 1.4);
                    }
                }),
        });
        pruefe("S1 der gestreckte Rumpf wird erkannt", r.fehler, /brustTiefe/);
    }
    // S2: das Muster einfarbig (fellFarbe = Grund) — der Fuchs ohne Strümpfe, der Wolf ohne Sattel
    {
        const sb = ladeWelt();
        const TC = sb.__tetrapodaCore;
        const alt = TC.fellFarbe;
        TC.fellFarbe = (P) => TC.artGestalt(P).muster.basis.slice();
        const r = lauf(sb);
        TC.fellFarbe = alt;
        pruefe("S2 das einfarbige Fell wird erkannt", r.fehler, /kontrast/);
        pruefe("S2b der Hirsch ohne Sattel wird erkannt", r.fehler, /deer sattel/);
        pruefe("S2c der Hirsch ohne Mähne wird erkannt", r.fehler, /deer maehne/);
    }
    // S3: der Maßstab 1 (Lab-Einheit = Meter — der Wolf stand 2,5 m hoch)
    {
        const sb = ladeWelt();
        const r = lauf(sb, { massstab: 1 });
        pruefe("S3 der Riesen-Wolf (Maßstab 1) wird erkannt", r.fehler, /wolf widerristM/);
    }
    // S4: der Hals 1,8× breit (die Kapuze kehrt zurück) — die Leib-Haut vor den Schultern seitlich gedehnt
    // S5: der Kopf um die halbe Länge in den Hals geschoben
    {
        const sb = ladeWelt();
        const r = lauf(sb, {
            verzerre: (sb2, g) =>
                g.traverse((o) => {
                    if (!o.isMesh) return;
                    const pa = o.geometry.attributes.position;
                    if (o.geometry.attributes.skinIndex && o.userData.__assetJoint === "wolf") {
                        let zMax = -Infinity;
                        for (let i = 0; i < pa.count; i++) zMax = Math.max(zMax, pa.getZ(i));
                        for (let i = 0; i < pa.count; i++) if (pa.getZ(i) > zMax - 0.25 * 2.4) pa.setX(i, pa.getX(i) * 1.8);
                    }
                    if (o.userData.__assetJoint === "headGroup" || o.userData.__assetJoint === "jawGroup") {
                        let z0 = Infinity,
                            z1 = -Infinity;
                        for (let i = 0; i < pa.count; i++) {
                            z0 = Math.min(z0, pa.getZ(i));
                            z1 = Math.max(z1, pa.getZ(i));
                        }
                        for (let i = 0; i < pa.count; i++) pa.setZ(i, pa.getZ(i) - 0.6 * (z1 - z0));
                    }
                }),
        });
        pruefe("S4 der Kapuzen-Hals wird erkannt", r.fehler, /wolf halsBreite/);
        pruefe("S5 der Kopf im Hals wird erkannt", r.fehler, /wolf kopfFrei/);
    }
    // S6: die Läufe ohne ihre Fell-Zeilen (Unterarm, Unterschenkel, Mittelfuß) — ihre Haut trägt keine Strähne
    // S7: die Wurzel ohne Deck-Mantel und Rumpf-Zeilen — der Rumpf trägt keine Strähne
    for (const [name, weg, muster] of [
        ["S6 die kahlen Läufe werden erkannt", (row) => /^(fl|fr)[LP]$|^(hl|hr)[CP]$/.test(row.teil || ""), /wolf kahl beinUnten/],
        ["S7 der kahle Rumpf wird erkannt", (row) => row.art === "deck" || row.teil === "wolf", /wolf kahl rumpf/],
    ]) {
        const sb = ladeWelt();
        const TC = sb.__tetrapodaCore;
        const alt = TC.fellStreu;
        TC.fellStreu = (P, M, O) => alt(P, M, O).filter((row) => !weg(row));
        const r = lauf(sb);
        TC.fellStreu = alt;
        pruefe(name, r.fehler, muster);
    }
    // S8–S10: das Kopf-Fell (der Stapel nach dem Guss verzerrt — die Kopf-Ecken verlieren ihr Gelenk, eine Ecke steht bei
    // t = 1, die Kopf-Ecken unter der Wolle-Schwelle)
    const kopfEcken = (g, f) =>
        g.traverse((o) => {
            if (!o.isMesh || o.material.userData.__klasse !== "fellSchale") return;
            const A = o.geometry.attributes;
            const sk = g.userData.__skelett;
            for (let i = 0; i < A.aSchale.count; i++) {
                const jn = A.skinWeight.array[i * 4] === 1 ? sk.skinJoints[A.skinIndex.array[i * 4]] : null;
                if (jn === "headGroup" || jn === "jawGroup") f(i, A);
            }
        });
    for (const [name, verzerre, muster] of [
        ["S8 der Kopf ohne Schalen wird erkannt", (sb2, g) => kopfEcken(g, (i, A) => (A.skinWeight.array[i * 4] = 0.999)), /wolf Kopf-Fell: headGroup trägt keine Schale/],
        ["S9 die äußerste Schale wird erkannt", (sb2, g) => kopfEcken(g, (i, A) => (A.aSchale.array[i * 3] = 1)), /wolf Schalen: die äußerste Schale/],
        ["S10 das kahle Kopf-Fell wird erkannt", (sb2, g) => kopfEcken(g, (i, A) => (A.aSchale.array[i * 3 + 1] = 0.01)), /wolf Kopf-Fell: headGroup kahl/],
    ]) {
        const r = lauf(ladeWelt(), { verzerre });
        pruefe(name, r.fehler, muster);
    }
    // S11: der Rahmen des Re-Fits ohne Radius (Mi_q⁻¹·Mi_p, der Stand vor w28-raum-ofen) — das Kalb fällt neben seine Fläche
    {
        const sb = ladeWelt();
        sb.__leibRaumRahmen = (p) => new sb.THREE.Matrix4().fromArray(Array.from(p.Mi));
        pruefe("S11 der Rahmen ohne Radius wird erkannt", raumUrteil(sb, true).v, /^__leibRaumRefit: Kalb/);
    }
    // S12: die Schwelle minVox je Art (der Satz der Vorlage `__haut` überhört) — Primitive der Vorlage verlieren ihren Partner
    {
        const sb = ladeWelt();
        const alt = sb.__tierPrims;
        sb.__tierPrims = (baum, ...rest) => {
            baum.traverse((o) => delete o.userData.__haut);
            return alt(baum, ...rest);
        };
        pruefe("S12 die Schwelle je Art wird erkannt", satzUrteil(sb).v, /^__tierPrims: Partner fehlt [1-9]/);
    }
    // S13: das smin je Glied (die Kette aus `__tierPrims` überhört, der Stand vor R2) — die Röhre bläht und trägt Perlen
    {
        const sb = ladeWelt();
        const alt = sb.__tierPrims;
        sb.__tierPrims = (...a) => {
            const P = alt(...a);
            for (const p of P) delete p.kette;
            return P;
        };
        pruefe("S13 das smin je Glied wird erkannt", ketteUrteil(sb).v, /^__kettenRoehre: Röhre\/r/);
    }
    // S14–S16 (ein Hirsch-Guss, Fund Radeon 5.12.): der Lama-Hals kehrt zurück (die Hals-Haut gleich dick um ihre Mitte und 12°
    // steiler um die Hals-Wurzel), das Geweih fehlt im Guss (seine Rohre fallen), der Wirt reicht kein Jahr (tierPose ohne W.jahr)
    {
        const sb = ladeWelt();
        const TC = sb.__tetrapodaCore;
        const altPose = TC.tierPose;
        TC.tierPose = (W, ...rest) => altPose(Object.assign({}, W, { jahr: undefined }), ...rest);
        const r = lauf(sb, { arten: ["deer"], ohneL1: true, verzerre: lamaOhneGeweih });
        TC.tierPose = altPose;
        pruefe("S14 der Lama-Hals (gleich dick) wird erkannt", r.fehler, /deer halsZulauf/);
        pruefe("S14b der steile Hals wird erkannt", r.fehler, /deer halsWinkel/);
        pruefe("S15 der Hirsch ohne Geweih wird erkannt", r.fehler, /deer geweihEnden/);
        pruefe("S16 das Geweih ohne Jahr wird erkannt", r.fehler, /deer geweihJahr/);
    }
    {
        // S17 der alte Guss der Welt: jedes Tier trägt das Alter des Buchs (der Zwölfer, 7 Jahre) — das Kalb ist das Alttier
        const sb = ladeWelt();
        const TC = sb.__tetrapodaCore;
        const alt = TC.bauTier;
        TC.bauTier = (F, d) => alt(F, Object.assign({}, d, { alter: TC.GATTUNGEN.deer.alter }));
        const r = jungUrteil(sb);
        TC.bauTier = alt;
        pruefe("S17 das verkleinerte Alttier als Kalb wird erkannt", r.v, /deer Kalb 0 J: Lauf\/Rumpf 1\.000 < .* verkleinerte Alttier/);
        pruefe("S17b das Kalb mit Geweih wird erkannt", r.v, /deer Kalb 0 J trägt ein Geweih/);    }
    {
        // S18 der Welpe als verkleinerter Wolf: der Guss überhört das Alter (die Welt vor der Jung-Zeile der Nesthocker)
        const sb = ladeWelt();
        const TC = sb.__tetrapodaCore;
        const alt = TC.bauTier;
        TC.bauTier = (F, d) => alt(F, Object.assign({}, d, { alter: undefined }));
        const r = jungUrteil(sb, "wolf");
        TC.bauTier = alt;
        pruefe("S18 der Welpe als verkleinerter Wolf wird erkannt", r.v, /wolf Welpe 0\.15 J: Lauf\/Rumpf 1\.000 > .* verkleinerte Alttier/);
        pruefe("S18b der Welpe mit dem Fang des Alttiers wird erkannt", r.v, /wolf Welpe 0\.15 J: Fang\/Kopf 1\.000 >/);
    }
    {
        // S19 das Kleid fällt aus dem Guss: der Ofen liest die Stärke des Kleids ohne das Kleid des Alters (P.jungKleid 0) — die Haut
        // und die Schalen tragen kein aKleid, der Stoff zeichnet keinen Fleck
        const sb = ladeWelt();
        const TC = sb.__tetrapodaCore;
        const alt = TC.fellKleid;
        TC.fellKleid = (P, ...rest) => alt(Object.assign({}, P, { jungKleid: 0 }), ...rest);
        const r = jungUrteil(sb);
        TC.fellKleid = alt;
        pruefe("S19 das Kalb, dessen Ofen das Kleid überhört, wird erkannt", r.v, /deer Kalb 0 J: Fleckenkleid fehlt — Licht im Fleck (0\.9|1\.0)/);
    }
    {
        // S20 die Geburt ohne Wurf (die Welt vor lebenszyklus#2): der Kern trägt kein Wurf-Gesetz — EIN Junges je Geburt
        const r = bestandUrteil(null, (TC) => (TC.WURF_GESETZ = {}), false, OHNE_TAKT);
        pruefe("S20 das Junge, das allein kommt, wird erkannt", r.v, /fox: Wurf im Mittel 1\.00 Junge ∉ \[4, 6\] — das Junge kommt allein/); // prettier-ignore
    }
    {
        // S22 die Chance des Wurfs ohne ÷ mittlerer Wurf: jede Geburt der Bilanz wird ein ganzer Wurf
        const r = bestandUrteil([["_creatureNaturalBirth", "(TC.wurfMittel(g) * reife.length)", "reife.length"]], null, false, OHNE_TAKT);
        pruefe("S22 der Wurf, der die Bilanz bricht, wird erkannt", r.v, /(fox|bear): \d+ Junge in 6 Jahren ∉ ±15 % am Bezug \d+ — der Wurf bricht die Bilanz/); // prettier-ignore
    }
    {
        // S23 das zweite Jahr (die Welt vor gtx-ein-jahr): das Leben steht in Jahren von refS 2 100 ÷ jahreRef 8 = 262,5 s, der
        // Kalender in 2 400 s — der Fuchs stirbt nach 0,55 Jahren des Kalenders, Mütter werfen kaum ein Fenster
        const r = bestandUrteil(null, (TC, ctx) =>
            require("vm").runInContext(
                `(() => { const L = globalThis.__lebenCore, f = 2100 / L.gesetz().refS; globalThis.__lebenCore = Object.assign({}, L, {
                    gesetz: () => Object.assign({}, L.gesetz(), { refS: 2100 }), lebensdauerS: (M) => L.lebensdauerS(M) * f,
                    reifeS: (M) => L.reifeS(M) * f, masseZurZeit: (M, a) => L.masseZurZeit(M, a / f), alterZurMasse: (M, m) => L.alterZurMasse(M, m) * f }); })()`,
                ctx
            ),
            false,
            OHNE_TAKT
        );
        pruefe("S23 das zweite Jahr des Lebens wird erkannt", r.v, /fox: Lebensdauer 0\.55 a ∉ \[3, 15\]/);
    }
    {
        // S24 der Wurf ohne Fenster: jede Mutter wirft zu jeder Zeit des Jahrs
        const r = bestandUrteil(null, (TC) => (TC.wurfFenster = () => ({ an: true, anteil: 1 })), false, OHNE_TAKT);
        pruefe("S24 der Wurf außerhalb des Fensters wird erkannt", r.v, /(fox|bear): Wurf am Tag \d+ außerhalb des Fensters/);
    }
    {
        // S21 die Mutter gründet keine Familie: die Jungen treten in den Verband, in dem die Mutter stand
        const r = bestandUrteil([
            ["_bestandWurf", "mu.v = mu.id;", ""],
            ["_bestandWurf", "v: mu.id });", "v: mu.v });"],
        ], null, false, OHNE_TAKT);
        pruefe("S21 die Jungen außerhalb der Familie ihrer Mutter werden erkannt", r.v, /(fox|bear): \d+ Junge außerhalb der Familie ihrer Mutter/); // prettier-ignore
    }
    {
        // S25 die Rate je Takt als feste Zahl (die Welt vor gtx-ein-jahr, und der Fraß bis gtx-wolf-jahr): jede Rate des Gesetzes steht
        // als ihre Zahl am Takt von 10 s fest — der doppelte Takt halbiert die Jungen je Jahr
        const r = bestandUrteil(null, (TC) => {
            const B = TC.BESTAND_GESETZ;
            const fest = { taktS: B.taktS, revierM: B.revierM, rasterM: B.rasterM, kopfJeHa: B.kopfJeHa, beuteVoll: B.beuteVoll, rissHalb: B.rissHalb }; // prettier-ignore
            for (const k of BESTAND_RATEN) fest[k] = B[k];
            TC.BESTAND_GESETZ = Object.freeze(fest);
        });
        pruefe("S25 die Rate je Takt als feste Zahl wird beim Namen erkannt", r.v, /(fox|bear): \d+ Junge in 6 Jahren am Takt 20 s ∉ ±15 % am Takt 10 s \(\d+\) — die Rate je Jahr hängt am Takt: BESTAND_GESETZ\.geburt, .* steht je Takt fest/); // prettier-ignore
    }
    {
        // S26 die Geburt ohne Bau (die Welt vor gtx-wolf-jahr trug nur das Erscheinen): das Junge kommt am Tag seines Austritts zur Welt
        const r = bestandUrteil(
            null,
            (TC) => {
                const W = TC.WURF_GESETZ;
                TC.WURF_GESETZ = Object.fromEntries(Object.keys(W).map((g) => [g, { kopf: W[g].kopf, geburt: W[g].geburt, eintritt: W[g].eintritt, alter: 0 }])); // prettier-ignore
            },
            false,
            OHNE_TAKT
        );
        pruefe("S26 die Bärin, die nicht im Bau gebiert, wird erkannt", r.v, /bear: Geburt am Tag \d+ \((April|Mai)\) außerhalb des Fensters \[-75, -30\] im Bau/); // prettier-ignore
    }
    urteilEnde(rot, `\n❌ SELBST-TEST ROT — ${rot} Linse(n) vakuös.`, "\n✅ SELBST-TEST GRÜN.");
}

// `--kalb`: nur das Kalb (der Hand-Lauf der Alters-Gestalt, Sekunden)
// `--bestand`: nur der Wurf im Bestand (Sekunden)
if (process.argv.includes("--bestand")) {
    const r = bestandUrteilAlle();
    zeigeBestand(r.roh);
    urteilEnde(r.v.length, `\n❌ ROT — ${r.v.length} Abweichung(en):\n  ` + r.v.join("\n  "), "\n✅ GRÜN — jede Mutter wirft einmal im Jahr den Wurf ihrer Art, ihre Jungen in ihrer Familie, die Bilanz bleibt.");
}
if (process.argv.includes("--kalb")) {
    const sb = ladeWelt(),
        v = [];
    for (const art of Object.keys(sb.__tetrapodaCore.JUNG_GESTALT)) {
        const r = jungUrteil(sb, art);
        zeigeJung(art, r.roh);
        v.push(...r.v);
    }
    urteilEnde(v.length, `\n❌ ROT — ${v.length} Abweichung(en):\n  ` + v.join("\n  "), "\n✅ GRÜN — jedes Junge trägt die Gestalt seines Alters.");
}
// DER HAUPT-LAUF IN ZWEI FÄDEN (worker_threads, EIN Prozess): je Faden zwei Arten — ihr Guss, ihre Jungen und ihr Satz der
// Vorlage — und ein Teil des Leib-Raums (F1 trägt den Wolf, F3 und die Kettenröhre den Hirsch). Je Faden merkt der Lauf seine Güsse:
// jeder Guss (Art, Saat, Stufe, Dials) und jede Vorlage des Leib-Raums ohne Dials einmal — der Arten-Lauf, die Vorlagen
// (`__tierRaumVorlage` gießt für die Namen der Gelenke) und die Jungtiere lesen dieselben. Bis 6.12. lief alles nacheinander und je
// Abschnitt neu gegossen: 4 min 50 s. Der Selbsttest gießt frisch, seine Mutanten verändern den Guss.
const FAEDEN = [
    { arten: ["wolf", "fox"], raum: "f1", kette: false },
    { arten: ["bear", "deer"], raum: true, kette: true },
];
function fadenLauf(T) {
    const sb = ladeWelt();
    const merk = new Map(),
        vMerk = new Map(),
        bake = sb.bakeTierInstance,
        vorlage = sb.__tierRaumVorlage;
    sb.bakeTierInstance = (kern, art, seed, lod, ov) => {
        const k = art + "|" + seed + "|" + lod + "|" + JSON.stringify(ov || null);
        if (!merk.has(k)) merk.set(k, bake(kern, art, seed, lod, ov));
        return merk.get(k);
    };
    sb.BAKERS_BY_KIND.kreatur = sb.bakeTierInstance;
    sb.__tierRaumVorlage = (kern, art, ov, lod) => {
        if (ov) return vorlage(kern, art, ov, lod);
        const k = art + "|" + lod;
        if (!vMerk.has(k)) vMerk.set(k, vorlage(kern, art, ov, lod));
        return vMerk.get(k);
    };
    const t0 = Date.now();
    const { ergebnis, fehler } = lauf(sb, { arten: T.arten });
    const raum = raumUrteil(sb, T.raum);
    fehler.push(...raum.v);
    const jung = {};
    for (const art of T.arten)
        if (sb.__tetrapodaCore.JUNG_GESTALT[art]) {
            const r = jungUrteil(sb, art);
            jung[art] = r.roh;
            fehler.push(...r.v);
        }
    const satz = satzUrteil(sb, T.arten);
    fehler.push(...satz.v);
    const kette = T.kette ? ketteUrteil(sb) : null;
    if (kette) fehler.push(...kette.v);
    return { ergebnis, fehler, raum: raum.roh, jung, satz: satz.roh, kette: kette && kette.roh, s: (Date.now() - t0) / 1000 };
}
const WT = require("worker_threads");
if (!WT.isMainThread) {
    WT.parentPort.postMessage(fadenLauf(WT.workerData));
    return;
}
console.log("=== DIE ANATOMIE-LINSE: die gebackene Gestalt gegen das Soll der Art (tetrapoda ANATOMIE_SOLL) ===");
// DER HAND-LAUF EINER ART (`--art japanrind`): seit den Fäden (6.12.) maß `--art` nichts mehr — die Fäden tragen feste Arten. Hier
// gießt der Haupt-Faden nur die genannte Art und urteilt über ihre Bänder (Gestalt, Masse, Budget); Raum, Junge, Satz und Bestand
// bleiben dem vollen Lauf.
if (NUR_ART > 0) {
    const { ergebnis, fehler } = lauf(ladeWelt());
    zeige(ergebnis);
    for (const [art, m] of Object.entries(ergebnis)) if (Number.isFinite(m.masseKg)) console.log(`  ${art} Masse ${m.masseKg.toFixed(0)} kg`);
    urteilEnde(fehler.length, `\n❌ ROT — ${fehler.length} Abweichung(en):\n  ` + fehler.join("\n  "), "\n✅ GRÜN — die Art steht in ihren Natur-Bändern und hält ihr Budget.");
    return;
}
const t0 = Date.now();
const faeden = Promise.all(
    FAEDEN.map(
        (T) =>
            new Promise((ja, nein) => {
                const w = new WT.Worker(__filename, { workerData: T, argv: process.argv.slice(2) });
                w.once("message", ja);
                w.once("error", nein);
                w.once("exit", (c) => c && nein(new Error("Faden " + T.arten.join("+") + " endet mit " + c)));
            })
    )
);
// der Wurf im Bestand rechnet im Haupt-Faden, während die Fäden gießen (Sekunden)
const bestand = bestandUrteilAlle();
faeden.then((teile) => {
    const ergebnis = Object.assign({}, ...teile.map((t) => t.ergebnis));
    const fehler = [].concat(...teile.map((t) => t.fehler));
    zeige(Object.fromEntries(["wolf", "fox", "bear", "deer"].filter((a) => ergebnis[a]).map((a) => [a, ergebnis[a]])));
    const [A, B] = teile;
    zeigeRaum(Object.assign({}, B.raum, { f1: A.raum.f1, s: Math.max(A.raum.s, B.raum.s) }));
    for (const t of teile) for (const [art, roh] of Object.entries(t.jung)) zeigeJung(art, roh);
    const satz = teile.reduce((a, t) => ({ knoten: a.knoten + t.satz.knoten, fehlt: a.fehlt + t.satz.fehlt, extra: a.extra + t.satz.extra, s: Math.max(a.s, t.satz.s) }), { knoten: 0, fehlt: 0, extra: 0, s: 0 }); // prettier-ignore
    console.log(`  Satz der Vorlage (E7): ${satz.knoten} Knoten an 4 Land-Wurzeln · Partner fehlt ${satz.fehlt} · fremd ${satz.extra} · ${satz.s.toFixed(1)} s`);
    zeigeKette(B.kette);
    zeigeBestand(bestand.roh);
    fehler.push(...bestand.v);
    console.log(`  Zeit: Faden ${teile.map((t) => t.s.toFixed(1) + " s").join(" · ")} · gesamt ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    if (process.argv.includes("--json")) console.log(JSON.stringify(ergebnis, null, 1));
    urteilEnde(fehler.length, `\n❌ ROT — ${fehler.length} Abweichung(en):\n  ` + fehler.join("\n  "), "\n✅ GRÜN — jede Art steht in ihren Natur-Bändern (Gestalt + Fell-Muster) und hält ihr Budget.");
});
