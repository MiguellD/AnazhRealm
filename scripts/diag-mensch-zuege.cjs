// ============================================================================
// gate:mensch-zuege — DER CHARAKTERZUG ÄNDERT DEN TAG (Meisterkarte 2, mensch.geist.absicht S1: „20 Personen nach 1 Spieltag
// ihrem Zug zugeordnet ≥ 0,6"). Das Gesetz: koerper-core TAGES_GESETZ.zuege — jeder Mensch trägt aus seinem Samen EINEN Zug
// (`tagesZug`: gesellig · fleissig · haeuslich · ausgeglichen), und der Zug ändert die Wenden seines Tags (`tagesPlan`) und die
// Wahl seiner Orte (`tagesBindung`). Leser im Spiel: der Wirt `_bewohnerListe` → `binden` (stamm/siedlung-bewohner.js,
// `KC.tagesBindung`) und `_bewohnerSoll` (`KC.tagesPlan`, je planH).
//
// DIE PROBE: ein Dorf aus `tagesOrte` (20 Häuser — 18 Wohnhäuser, das Gasthaus, die Kirche — mit dem Platz und zwei Äckern),
// 100 Bewohner (5 je Haus) über das echte `tagesBindung` gebunden, die Orte gestellt wie der Wirt sie stellt (daheim heißt:
// kein eigener Ort, der Plan nennt die Tür). Je Bewohner `tagesPlan` alle 15 min über 24 h. EIN BLINDER ZUORDNER (er liest
// den Zug nie, nur seinen Tag und die Rolle seines Hauses) ordnet jeden nach drei Kennzahlen: Stunden am Werk über dem Maß
// seiner Rolle, Stunden am Treff außer Haus, Stunden daheim in der Freizeit — die Zeit-Art je Akt aus dem Kern (koerper
// TAGES_GESETZ.zeitArt: arbeit · bedarf · haushalt · frei; ein Akt ohne Art ist ROT, die Anker schlaf · morgen · mittag =
// bedarf und arbeit = arbeit stehen fest). DIE KASKADE (Entscheid des Koordinators 25.11.): Werk über dem Maß
// ≥ 1,5 h → fleißig · Treff ≥ 2 h → gesellig · der Anteil seiner Freizeit daheim (frei daheim ÷ alle Freizeit) ≥ Q + 0,15
// UND frei daheim ≥ 2 h → häuslich · sonst ausgeglichen. Q = 0,74 ist der Anteil der Freizeit, den Erwachsene im Mittel
// daheim verbringen: ATUS 2019 Table 11A (15 J und älter, Freizeit und Sport 5,19 h je Tag) — Fernsehen 2,81 · Lesen 0,27 ·
// Ruhe 0,31 · Spiel und Computer 0,43 = 3,82 h der Freizeit des Hauses (Band 0,74–0,80 mit dem halben Geselligen 0,64 daheim;
// ANGENOMMEN: die Zuordnung der Tätigkeit zum Ort — ATUS veröffentlicht keine Tafel der Freizeit je Ort). Bis hier hieß
// häuslich: ≥ 5,4 h wach daheim, und der Morgen im Haus zählte als Freizeit. Soll: Treffer ≥ 0,6 an den ersten 20 und über
// alle 100; bit-gleich (zwei Läufe, dasselbe Wort je Same und Stunde). Dazu ALTER (generationen S1, unten). JE ZUG (mensch-zahlen): jeder der vier Züge wird zu
// ≥ 0,6 erkannt — der Anteil über alle trug einen Zug ohne Gesetz mit (ausgeglichen 2 von 16 bei 0,71 über alle) —, und kein
// Häuslicher trägt seinen Abend außer Haus. Täter (Selbsttest): der Kern mit `tagesZug` → immer „ausgeglichen" (der Stand
// vor dem Zug: der Same verschob jede Wende nur um ±streuH), der Ausgeglichene ohne sein Gesetz (`{}`: das Los band ihn den
// ganzen Abend an Treff oder Haus) und der Häusliche mit dem Los am Abend (treffMal 0,1) fallen ROT an ihrer Zeile — dazu der
// Morgen als Freizeit gezählt (zeitArt morgen = frei: ROT am Anker; an ausgeglichen nicht) und der Häusliche mit zwei Abenden
// Treff je Woche (2/7 seines Abends am Treff, 1,3 h je Tag: sein Anteil unter dem Schnitt, ROT an häuslich). DER TISCH DES
// HEIMWERKERS (der Zug nimmt dem Tag keinen Weg, mensch.K3 4–10): 100 Fleißige, deren Werk ihr Heim ist, essen am Mittag an
// ihrem Tisch (Akt „mittag“), nie am Werk vor der eigenen Tür; Täter: der Kern ohne `_amHeim` in `_tagesWendenOrt` (am
// Start-Dorf trug der Fleißige im Rathaus 3 Wege, Station mensch.K2#2) → ROT an „Heimwerker ohne Tisch“.
// ============================================================================
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { urteilEnde, SELBSTTEST } = require("./lib/welt-boot.cjs");

require("../tetrapoda-core.js");
require("../koerper-core.js");
require("../samen-core.js");
require("../welt-physik-core.js");
const TC = globalThis.__tetrapodaCore;
const KC = globalThis.__koerperCore;
const ZUEGE = ["gesellig", "fleissig", "haeuslich", "ausgeglichen"];

// DAS DORF (plan-lokal, Meter): der Platz in der Mitte, die Häuser auf zwei Ringen, das Gasthaus und die Kirche am Platz
function dorf() {
    const slots = [];
    for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2,
            r = i % 2 ? 34 : 22;
        slots.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, rolle: "wohnhaus" });
    }
    slots.push({ x: 12, z: 6, rolle: "gasthaus" }, { x: -14, z: 9, rolle: "kirche" });
    const plan = {
        slots,
        platz: { cx: 0, cz: 0 },
        staende: [{}, {}],
        felder: [
            { cx: 70, cz: 0, ex: 15 },
            { cx: 0, cz: -75, ex: 15 },
        ],
    };
    return KC.tagesOrte(plan);
}

// DER TAG EINES DORFS: je Bewohner seine Bindung, seine Orte (wie der Wirt sie stellt) und sein Wort je 15 min
function tagDesDorfs(K) {
    const orte = dorf();
    const leute = [];
    for (let s = 0; s < 20; s++)
        for (let k = 0; k < 5; k++) {
            const same = (Math.imul(s * 5 + k + 1, 0x9e3779b1) ^ 0x5bd1e995) >>> 0;
            const rolle = orte[s].art;
            const B = K.tagesBindung(TC, same, rolle, s, orte, null);
            const heim = { name: "heim" };
            const stelle = (wo) => (B[wo] < 0 || (B[wo] === s && wo !== "werk") ? null : { name: wo, i: B[wo] });
            const werk = stelle("werk") && (B.werk !== s || rolle !== "wohnhaus") ? stelle("werk") : null;
            const O = {
                heim,
                werk,
                platz: stelle("platz"),
                mahl: stelle("mahl"),
                abend: stelle("abend"),
                besuch: stelle("besuch"),
            };
            const worte = [];
            for (let q = 0; q < 96; q++) {
                const p = K.tagesPlan(same, rolle, q / 4, O, 0);
                worte.push(`${p.wo}:${p.akt}:${+p.drinnen}`);
            }
            leute.push({ same, rolle, worte, abendAus: B.abend >= 0 && B.abend !== s });
        }
    return leute;
}

// der Anteil der Freizeit daheim im Mittel der Erwachsenen (ATUS 2019 Table 11A, Kopf) und der Schnitt des Häuslichen darüber
const FREI_DAHEIM_Q = 0.74;
const HAEUSLICH_AB = FREI_DAHEIM_Q + 0.15;
// die festen Anker der Zeit-Art (der Kern darf sie nicht verbiegen) und die Arten der Tafel
const ZEIT_ANKER = { schlaf: "bedarf", morgen: "bedarf", mittag: "bedarf", arbeit: "arbeit" };
const ZEIT_ARTEN = new Set(["arbeit", "bedarf", "haushalt", "frei"]);
// DER BLINDE ZUORDNER: liest nur den Tag (die Worte), die Rolle des Hauses und die Zeit-Art des Kerns — nie den Zug
function zuordnen(P, K = KC) {
    const G = K.TAGES_GESETZ;
    const A = G.zeitArt || {};
    const R = G.rollen[P.rolle] || {};
    const W = R.werk || G.werk;
    // die Rolle mit Spiel (`spiel`: das Kind) trägt kein Maß der Arbeit — ihr Fenster ist das Spiel, jede Stunde „hilft“ liegt
    // über dem Maß (bis hier las der Zuordner das Fenster 9–16 als 6 h Arbeit: das helfende Kind, 6,5 h, lag 0,5 h darüber)
    const mass = R.spiel ? 0 : W[1] - W[0] - (R.mittagAmWerk ? 0 : G.mittag[1] - G.mittag[0]);
    let [werk, treff, heimFrei, heimWach, ausFrei] = [0, 0, 0, 0, 0];
    const ohneArt = new Set();
    for (const w of P.worte) {
        const [wo, akt] = w.split(":");
        const art = A[akt];
        if (!ZEIT_ARTEN.has(art)) ohneArt.add(akt);
        if (art === "arbeit") werk += 0.25;
        if (akt !== "schlaf" && wo === "heim") heimWach += 0.25;
        if (art !== "frei") continue;
        if (wo === "abend") treff += 0.25;
        if (wo === "heim") heimFrei += 0.25;
        else ausFrei += 0.25;
    }
    const anteil = heimFrei + ausFrei > 0 ? heimFrei / (heimFrei + ausFrei) : 0;
    const kz = { werkUeber: werk - mass, treff, heimFrei, heimWach, anteil };
    if (kz.werkUeber >= 1.5) return ["fleissig", kz, ohneArt];
    if (treff >= 2) return ["gesellig", kz, ohneArt];
    if (anteil >= HAEUSLICH_AB && heimFrei >= 2) return ["haeuslich", kz, ohneArt];
    return ["ausgeglichen", kz, ohneArt];
}
// DIE TAFEL DER ZEIT-ART: jeder Akt der Haltung (`haltung`) trägt eine Art, die Anker stehen fest
function zeitTafelRot(K) {
    const A = K.TAGES_GESETZ.zeitArt || {};
    const rot = [];
    const ohne = Object.keys(K.TAGES_GESETZ.haltung || {}).filter((a) => !ZEIT_ARTEN.has(A[a]));
    if (ohne.length) rot.push(`Zeit-Art fehlt: ${ohne.join(" · ")} (koerper TAGES_GESETZ.zeitArt)`);
    const krumm = Object.keys(ZEIT_ANKER).filter((a) => A[a] !== ZEIT_ANKER[a]);
    if (krumm.length) rot.push(`Zeit-Art verbogen: ${krumm.map((a) => a + " = " + A[a]).join(" · ")} (Anker: schlaf · morgen · mittag = bedarf, arbeit = arbeit)`);
    return rot;
}

function urteil(K, zugVon) {
    const leute = tagDesDorfs(K);
    let t20 = 0,
        t100 = 0;
    const tafel = {};
    const ohneArt = new Set();
    leute.forEach((P, n) => {
        const ist = zugVon(P.same);
        const [rat, kz, oa] = zuordnen(P, K);
        for (const a of oa) ohneArt.add(a);
        P.ist = ist;
        P.rat = rat;
        P.kz = kz;
        const ok = ist === rat;
        t100 += ok;
        if (n < 20) t20 += ok;
        tafel[ist] = tafel[ist] || { n: 0, ok: 0, werkUeber: 0, treff: 0, heimFrei: 0, heimWach: 0, anteil: 0 };
        const T = tafel[ist];
        T.n++;
        T.ok += ok;
        for (const k in kz) T[k] += kz[k];
    });
    return { t20: t20 / 20, t100: t100 / 100, tafel, leute, ohneArt: [...ohneArt], zeitRot: zeitTafelRot(K), heim: heimwerker(K, zugVon), rollen: rollenDerStadt(K) }; // prettier-ignore
}

// DER TISCH DES HEIMWERKERS: 100 Fleißige (der Zug aus dem Kern der Linse) im Wohnhaus, das Werk ist ihr Heim, ohne Tisch,
// Treff und Besuch — wer am Mittag keine Viertelstunde im Akt „mittag“ trägt, isst am Werk vor seiner Tür
function heimwerker(K, zugVon) {
    const heim = { name: "heim" };
    const O = { heim, werk: heim, platz: null, mahl: null, abend: null, besuch: null };
    let [n, ohne] = [0, 0];
    for (let s = 0; n < 100 && s < 4000; s++) {
        const same = (Math.imul(s + 1, 0x9e3779b1) ^ 0x2545f491) >>> 0;
        if (zugVon(same) !== "fleissig") continue;
        n++;
        let tisch = false;
        for (let q = 0; q < 96 && !tisch; q++) tisch = K.tagesPlan(same, "wohnhaus", q / 4, O, 0).akt === "mittag";
        if (!tisch) ohne++;
    }
    return { n, ohne };
}

// DIE ROLLEN DER STADT (absicht-zug; die Station mensch.geist.absicht#1 liest die ersten 100 der Stadt — Wirt, Händler, Fahrer, Wache,
// Kind —, das Dorf oben trägt nur Wohnhaus, Gasthaus und Kirche): je Rolle des Gesetzes (TAGES_GESETZ.rollen, dazu das Wohnhaus) 100
// Samen im Dorf — wer eine Rolle mit Haus trägt, wohnt in ihrem Slot, jeder andere in einem Wohnhaus —, derselbe blinde Zuordner,
// dasselbe Soll je Zug (≥ 0,6); das Kind wohnt reihum in jedem Haus und trägt ein Alter (1–14 J). OFFEN steht,
// was die Quelle trägt und die Kaskade nicht liest — mit der Zahl, unter die es nicht fällt; erreicht es das Soll, ist die Zeile
// zu streichen (ROT: keine stale Liste)
const ROLLEN_OFFEN = {
    // die Wache steht 14 h am Posten (6–20 Uhr, der Nachtwächter 18–8): die Quelle trägt die lange Schicht (Manteltarifvertrag
    // Sicherheitsdienstleistungen NRW vom 16.01.2017, § 2: Regelarbeitszeit im Mittel 228 h je Monat, 24-Stunden-Dienste); ihr Abend
    // bis zur Ruhe (22 ± 0,5 Uhr) trägt um 2 h, die Kaskade verlangt ≥ 2 h frei daheim — die Hälfte der Häuslichen liegt darunter
    "waechter haeuslich": [19, 33],
    // das fleißige Kind hilft nur am Werk SEINES Hauses und erst ab 9 J (TAGES_GESETZ.kindHilftAbJ; Fabrikgesetz 1833: kein Kind
    // unter 9 in der Fabrik) — unter 9 oder im Wohnhaus ohne Werk spielt es wie jedes Kind, sein Zug zeigt sich am Tag nicht;
    // gelesen werden die Helfer, der Rest liest gesellig. Die Zahl, unter die es nicht fällt, nennt das GESETZ in dieser Probe
    // („helfer“: je fleißiges Kind ab kindHilftAbJ in einem Haus mit Werk, gezählt am Haus und am Alter, nie an der Bindung) —
    // bis rollen-des-tages stand hier die Ziehung [4, 24]: jede neue Rolle verschiebt die Samen und die Häuser der Probe (Jäger
    // und Fischer: 2 von 25 bei unveränderter Quote — über 20 000 Samen 0,174 am Zweig, 0,168 an main)
    "kind fleissig": "helfer",
};
function rollenDerStadt(K) {
    const G = K.TAGES_GESETZ;
    const ROLLEN = ["wohnhaus", ...Object.keys(G.rollen)];
    const slots = [];
    for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2,
            r = i % 2 ? 34 : 22;
        slots.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, rolle: "wohnhaus" });
    }
    slots.push({ x: 12, z: 6, rolle: "gasthaus" }, { x: -14, z: 9, rolle: "kirche" });
    for (const R of ROLLEN) if (!slots.some((s) => s.rolle === R)) slots.push({ x: 8 + slots.length, z: -6, rolle: R });
    const orte = K.tagesOrte({ slots, platz: { cx: 0, cz: 0 }, staende: [{}, {}], felder: [{ cx: 70, cz: 0, ex: 15 }, { cx: 0, cz: -75, ex: 15 }] }); // prettier-ignore
    const tafel = {};
    for (const R of ROLLEN) {
        const sR = orte.findIndex((o) => o.art === R);
        const T = (tafel[R] = {});
        for (let k = 0; k < 100; k++) {
            const same = (Math.imul(k + 1 + 1000 * ROLLEN.indexOf(R), 0x9e3779b1) ^ 0x5bd1e995) >>> 0;
            const s = R === "kind" ? k % slots.length : sR >= 0 && R !== "wohnhaus" ? sR : k % 18;
            const jahre = R === "kind" ? 1 + (k % 14) : undefined;
            const B = K.tagesBindung(TC, same, R, s, orte, null, null, jahre);
            const stelle = (wo) => (B[wo] < 0 || (B[wo] === s && wo !== "werk") ? null : { name: wo, i: B[wo] });
            const werk = stelle("werk") && (B.werk !== s || R !== "wohnhaus") ? stelle("werk") : null;
            const O = { heim: { name: "heim" }, werk, platz: stelle("platz"), mahl: stelle("mahl"), abend: stelle("abend"), besuch: stelle("besuch"), hilft: !!B.hilft }; // prettier-ignore
            const worte = [];
            for (let q = 0; q < 96; q++) {
                const p = K.tagesPlan(same, R, q / 4, O, 0);
                worte.push(`${p.wo}:${p.akt}:${+p.drinnen}`);
            }
            const ist = K.tagesZug(same);
            const z = (T[ist] = T[ist] || { n: 0, ok: 0, als: {}, helfer: 0 });
            const rat = zuordnen({ rolle: R, worte }, K)[0];
            z.n++;
            // (der Helfer, den das Gesetz nennt: das Kind ab kindHilftAbJ in einem Haus mit Werk, das kein Wohnhaus ist)
            const H = orte[s];
            if (jahre >= G.kindHilftAbJ && H.art !== "wohnhaus" && H.bietet && H.bietet.arbeit > 0) z.helfer++;
            if (rat === ist) z.ok++;
            else z.als[rat] = (z.als[rat] || 0) + 1;
        }
    }
    return { tafel };
}
function rollenRot(u) {
    const rot = [],
        offen = [];
    for (const [R, T] of Object.entries(u.tafel))
        for (const z of ZUEGE) {
            const Z = T[z];
            if (!Z) continue;
            const was = `${R} ${z} ${Z.ok}/${Z.n}`;
            const O0 = ROLLEN_OFFEN[`${R} ${z}`];
            const O = O0 === "helfer" ? [Z.helfer, Z.n] : O0;
            if (O && Z.ok / Z.n >= 0.6) rot.push(`${was} ≥ 0,6 — die offene Zeile ist geheilt, streiche sie (ROLLEN_OFFEN)`);
            else if (O && Z.ok / Z.n >= O[0] / O[1]) offen.push(`${was} (offen, nie unter ${O[0]}/${O[1]})`);
            else if (Z.ok / Z.n < 0.6) rot.push(`${was} < 0,6 (gelesen als ${JSON.stringify(Z.als)})`);
        }
    return { rot, offen };
}
const rollenZeile = (u) =>
    Object.entries(u.tafel)
        .map(([R, T]) => `${R} ${ZUEGE.map((z) => (T[z] ? `${T[z].ok}/${T[z].n}` : "—")).join("·")}`)
        .join(" | ") + ` (je Rolle ${ZUEGE.join("·")})`;

// DER KERN MIT EINEM TÄTER: dieselbe Quelle, EINE Stelle getauscht (frischer Kontext) — null, wenn die Stelle fehlt
function kernMitTaeter(stelle, ersatz) {
    const src = fs.readFileSync(path.join(__dirname, "..", "koerper-core.js"), "utf8");
    const mut = src.replace(stelle, ersatz);
    if (mut === src) return null;
    const ctx = vm.createContext({ console });
    vm.runInContext(mut, ctx);
    return ctx.__koerperCore;
}
// DIE TÄTER: der Name, die Stelle im Kern, ihr Ersatz, die Zeile des Urteils, an der er fällt
const TAETER = [
    {
        name: "tagesZug → ausgeglichen (kein Zug ändert den Tag)",
        stelle: /function tagesZug\(same\) \{/,
        ersatz: 'function tagesZug(same) {\n        return "ausgeglichen";',
        faellt: /alle 100 /,
    },
    {
        name: "der Ausgeglichene ohne Gesetz (kein geteilter Abend)",
        stelle: /ausgeglichen: Object\.freeze\(\{[^}]*abendTreffH[^}]*\}\)/,
        ersatz: "ausgeglichen: Object.freeze({})",
        faellt: /^ausgeglichen \d+\/\d+ < 0,6/,
    },
    {
        name: "der Häusliche mit dem Los am Abend (treffMal 0,1)",
        stelle: /treffMal: 0,/,
        ersatz: "treffMal: 0.1,",
        faellt: /Häusliche mit dem Abend außer Haus/,
    },
    {
        name: "der Morgen als Freizeit gezählt (zeitArt morgen = frei)",
        stelle: /morgen: "bedarf"/,
        ersatz: 'morgen: "frei"',
        faellt: /Zeit-Art verbogen: morgen = frei/,
    },
    {
        name: "der Häusliche mit zwei Abenden Treff je Woche (2/7 seines Abends, 1,3 h)",
        stelle: /haeuslich: Object\.freeze\(\{ treffMal: 0, morgenMal: 0\.5,/,
        ersatz: "haeuslich: Object.freeze({ daheimTreff: 0.5, morgenMal: 0.5, abendTreffH: 1.3,",
        faellt: /^haeuslich \d+\/\d+ < 0,6/,
    },
    {
        name: "der Fleißige am eigenen Haus isst am Werk (ohne den Tisch des Heimwerkers)",
        stelle: "_amHeim(orte.werk, orte.heim)) T =",
        ersatz: "false) T =",
        faellt: /Heimwerker ohne Tisch/,
    },
    // DIE TÄTER DER ROLLEN (absicht-zug, die Abfrage je Person an der Kaskade der Station): das Gesetz vor dem Zug je Rolle
    {
        name: "der Wirt ohne Teildienst (10–23 Uhr ohne freie Stunde)",
        stelle: ", teildienst: Object.freeze([14, 3])",
        ersatz: "",
        faellt: /^gasthaus haeuslich \d+\/\d+ < 0,6/,
    },
    {
        name: "der Posten ohne Fleiß (wer regenfest steht, hält nur seine Schicht)",
        stelle: "var vor = Z.werkVorH || 0,\n            nach = Z.werkNachH || 0;",
        ersatz: "var vor = R.regenfest ? 0 : Z.werkVorH || 0,\n            nach = R.regenfest ? 0 : Z.werkNachH || 0;",
        faellt: /^(haendler|fahrer|waechter) fleissig \d+\/\d+ < 0,6/,
    },
    {
        name: "das Kind ohne seinen Zug (es spielt immer am Ort des Spiels)",
        stelle: "var kind = R.spiel ? Z.kind : null;",
        ersatz: "var kind = null;",
        faellt: /^kind (fleissig|haeuslich) \d+\/\d+ < 0,6/,
    },
    {
        name: "der Fleiß gekappt an der Ruhe (der fleißige Wirt verliert sein Maß)",
        stelle: "            w0 -= spaet;\n",
        ersatz: "",
        faellt: /^gasthaus fleissig \d+\/\d+ < 0,6/,
    },
];
// DAS URTEIL: die Zeilen, an denen der Tag ROT fällt
function rotVon(a) {
    const rot = [];
    if (a.t20 < 0.6) rot.push(`erste 20 ${a.t20.toFixed(2)} < 0,6`);
    if (a.t100 < 0.6) rot.push(`alle 100 ${a.t100.toFixed(2)} < 0,6`);
    for (const z of ZUEGE) {
        const T = a.tafel[z];
        if (!T || T.ok / T.n < 0.6) rot.push(`${z} ${T ? T.ok : 0}/${T ? T.n : 0} < 0,6`);
    }
    const aus = a.leute.filter((P) => P.ist === "haeuslich" && P.abendAus).length;
    if (aus) rot.push(`${aus} Häusliche mit dem Abend außer Haus`);
    if (a.ohneArt.length) rot.push(`Akt ohne Zeit-Art im Tag: ${a.ohneArt.join(" · ")} (koerper TAGES_GESETZ.zeitArt)`);
    rot.push(...a.zeitRot);
    if (!(a.heim.n >= 100) || a.heim.ohne) rot.push(`Heimwerker ohne Tisch: ${a.heim.ohne} von ${a.heim.n} Fleißigen am eigenen Haus essen am Werk (koerper _tagesWendenOrt, _amHeim)`);
    rot.push(...rollenRot(a.rollen).rot);
    return rot;
}

const zugVon = (s) => {
    if (typeof KC.tagesZug !== "function") throw new Error("koerper-core: tagesZug fehlt (Pflicht-Bruch)");
    return KC.tagesZug(s);
};

const zeile = (u) =>
    ZUEGE.map((z) => {
        const T = u.tafel[z];
        if (!T) return `${z} 0`;
        const f = (x) => (x / T.n).toFixed(2);
        return `${z} ${T.ok}/${T.n} (Werk+ ${f(T.werkUeber)} h · Treff ${f(T.treff)} h · daheim frei ${f(T.heimFrei)} h · daheim wach ${f(T.heimWach)} h · Anteil frei daheim ${f(T.anteil)})`;
    }).join(" | ");

// ── ALTER (Meisterkarte 2 mensch.geist.generationen S1: „Altersanteile im Band der Epoche, Mittelalter ≥ 35 % Kinder"): das Gesetz
// koerper ALTER_GESETZ (`epochenAlter`, `wuchs`, `alterLeib`, `alterAbstand`), seine Leser im Spiel der Roller des Stamms
// (`_rollHumanoidGenome` → `_bewohnerJahre`), die Wahl der Gestalt (`_bewohnerAbstand`) und die Dials des Leibs (`_dialsAusGenom`) —
// gelesen aus dem virtuellen Stamm (scripts/lib/stamm.cjs, Lehre 12) und ausgeführt wie im Spiel. DIE PROBE: eine Siedlung der
// Epoche 1238 (die Stadt der Station, stadt-voll), 8 Gestalten geschichtet über die Pyramide, 420 Häuser mit 1–7 Leuten; je
// Bewohner die Gestalt seines kleinsten Abstands. Soll: der Anteil unter 15 J an den Jahren der GESTALT (wie die Station sie liest:
// 18 + 62 · ov.age) ≥ 0,35; kein Kind in der Gestalt eines Erwachsenen; die Höhe des Kinds am Dial (height) gegen sein Alter im
// Band der Wachstumskurve (±6 %), der Kopf (height · kopf) im Band ±5 %; keine Kind-Gestalt am Rand des Kopf-Knotens der Menge
// (LEIB_RAUM kopf trägt den Kopf des Zweijährigen, Vertrags-Akt ofen mensch-L2/L3); das Kind im Haus der Schmiede spielt um 10 Uhr (Akt „spiel", am Platz: der Ort seines Angebots), nie „arbeit".
// Täter (Selbsttest): das Alter wie vor generationen-band (0,05–0,5 auf dem Regler) → ROT am Anteil; die Wahl ohne die Lebensphase
// (der Abstand im Regler allein) → ROT an der Gestalt; der Wuchs ohne Höhe → ROT an der Körperhöhe; das Kind ohne Reife (die
// Kind-Gestalt unter 10 J trägt sex fern der Mitte: die kleine Frau, das Bild K1 am 23.11.) → ROT an der Form des Geschlechts; das Spiel
// vor der eigenen Tür (die erste Fassung) → ROT am Kind der Schmiede.
const stammLib = require("./lib/stamm.cjs");
const ALTER_JAHR = 1238;
// die Wachstumskurve (Mittel beider Geschlechter, Höhe ÷ 172 cm; Kopf ÷ erwachsen) — die Referenz der Linse, nicht die des Gesetzes
const ALTER_REF = { 2: [0.506, 0.82], 4: [0.593, 0.86], 6: [0.674, 0.89], 8: [0.744, 0.92], 10: [0.802, 0.94], 12: [0.866, 0.96], 14: [0.94, 0.98] }; // prettier-ignore
function alterWirt(T, K) {
    const W = { __koerperCore: K };
    const A = {
        _kernPflichtBruch: (w) => {
            throw new Error("KERN-PFLICHT " + w);
        },
        KOERPER_DIAL_MAP: K.DIAL_MAP,
        PLAYER_KH: K.LEIB.kopfM,
    };
    // die Probe steht an der Heimat: der Anker der Sonne (−50,5°) ist die Breite der Herkunft, die das Genom liest (`_herkunftBreite`,
    // die Haut `_hautTon`, saaten-sitzung)
    // die Probe steht an der Heimat (die Schwere der Erde): die Physik der Welt ist der Fixpunkt des Buchs (welt-physik `ERDE`)
    const r = { _sonnenAnker: { breite: (-50.5 * Math.PI) / 180 }, _weltPhysik: () => globalThis.__weltPhysikCore.erde(9.81) };
    for (const n of ["_rollGenome", "_rollHumanoidGenome", "_bewohnerJahre", "_bewohnerAbstand", "_dialsAusGenom", "_hautTon", "_herkunftBreite", "_herkunftJahr", "_wuchsDerZeit"]) {
        const m = stammLib.methodeAm(T, n);
        r[n] = new Function("window", "AnazhRealm", `return function (${m.args}) {${m.rumpf}};`)(W, A);
    }
    return r;
}
function alterUrteil(T, K) {
    const r = alterWirt(T, K);
    const seed = 7300;
    const gestalten = [];
    for (let gi = 0; gi < 8; gi++) {
        const gen = r._rollHumanoidGenome(`${seed}:${gi}`, { jahr: ALTER_JAHR, gestalt: gi, von: 8 });
        gen.sex = K.alterGeschlecht(gi % 2 ? 0.75 + gen.sex * 0.25 : gen.sex * 0.25, gen.jahre);
        gestalten.push(gen);
    }
    const jahreG = (G) => 18 + 62 * G.alter;
    const leute = [];
    for (let h = 0; h < 420; h++) {
        const n = 1 + (h % 7);
        for (let k = 0; k < n; k++) {
            const gen = r._rollHumanoidGenome(`${seed}:${h}:${k}`, { jahr: ALTER_JAHR, rang: k, n });
            let best = 0;
            gestalten.forEach((G, gi) => {
                if (r._bewohnerAbstand(gen, G) < r._bewohnerAbstand(gen, gestalten[best])) best = gi;
            });
            leute.push({ gen, G: gestalten[best], seed: `${seed}:${h}:${k}` });
        }
    }
    const J = leute.map((b) => jahreG(b.G));
    const kinder = J.filter((x) => x < 15).length;
    const eigenKinder = leute.filter((b) => jahreG(b.gen) < 15).length;
    const kindInErwachsen = leute.filter((b) => jahreG(b.gen) < 15 && jahreG(b.G) >= 15).length;
    // der Wuchs am Dial: das Kind gegen den Erwachsenen desselben Samens (rang 0), je Alter der Referenz das nächste Kind
    const wuchs = [];
    for (const Jr of Object.keys(ALTER_REF).map(Number)) {
        const b = leute
            .filter((x) => jahreG(x.gen) < 15)
            .sort((x, y) => Math.abs(jahreG(x.gen) - Jr) - Math.abs(jahreG(y.gen) - Jr))[0];
        if (!b) continue;
        const Jb = jahreG(b.gen);
        const er = r._rollHumanoidGenome(b.seed, { jahr: ALTER_JAHR, rang: 0, n: 1 });
        const [dK, dE] = [r._dialsAusGenom(b.gen), r._dialsAusGenom(er)];
        const lo = Object.keys(ALTER_REF).map(Number).filter((x) => x <= Jb).pop() || 2;
        const hi = Object.keys(ALTER_REF).map(Number).find((x) => x >= Jb) || 14;
        const t = hi > lo ? (Jb - lo) / (hi - lo) : 0;
        const ref = [0, 1].map((i) => ALTER_REF[lo][i] + (ALTER_REF[hi][i] - ALTER_REF[lo][i]) * t);
        const hoehe = dK.height / dE.height;
        const kopf = (dK.height * dK.kopf) / (dE.height * dE.kopf);
        wuchs.push({ J: +Jb.toFixed(1), hoehe: +hoehe.toFixed(3), soll: +ref[0].toFixed(3), kopf: +kopf.toFixed(3), kopfSoll: +ref[1].toFixed(3) }); // prettier-ignore
    }
    const wuchsRot = wuchs.filter((w) => Math.abs(w.hoehe / w.soll - 1) > 0.06 || Math.abs(w.kopf / w.kopfSoll - 1) > 0.05);
    // der Leib-Raum der Menge: der Kopf jeder Kind-Gestalt liegt innen (kein Rand-Knoten)
    const ki = K.LEIB_RAUM.achsen.findIndex((a) => a.achse === "kopf");
    const rand = gestalten.filter((G) => {
        if (jahreG(G) >= 15) return false;
        const p = K.leibRaumPunkt(Object.assign({}, K.START_PARAMS, r._dialsAusGenom(G), { age: G.alter, haaransatz: G.haaransatz, hairVol: G.haarFuelle, hairStyle: G.schnitt }));
        return !(p[ki] < K.LEIB_RAUM.achsen[ki].knoten.length - 1);
    }).length;
    // die Reife: Kind-Gestalten unter 10 J tragen die Form keines Geschlechts (sex an der Mitte, koerper alterGeschlecht)
    const reifeRot = gestalten.filter((G) => jahreG(G) < 10 && Math.abs(G.sex - 0.5) > 0.06).map((G) => [+jahreG(G).toFixed(1), +G.sex.toFixed(3)]); // prettier-ignore
    // DAS KIND DER SCHMIEDE UND DES WOHNHAUSES (Entscheid des Koordinators 25.11.): 200 Kinder von 1 bis 14 J, je die Hälfte in der
    // Schmiede und im Wohnhaus — das fleißige hilft am Werk SEINES Hauses (Akt „hilft“, nie „arbeit“, ab kindHilftAbJ, höchstens
    // kindArbeitMaxH), keines an fremdem Werk; das nicht fleißige spielt um 10 Uhr am Platz (das häusliche daheim, zuege.haeuslich
    // `kind: "daheim"`). Bis hier stand EIN Kind (Same 4242) in der Probe: „nie arbeit“ — der Zug kannte kein helfendes Kind
    const G = K.TAGES_GESETZ;
    const orte = K.tagesOrte({ slots: [{ x: 0, z: 0, rolle: "schmiede" }, { x: 30, z: 0, rolle: "wohnhaus" }], platz: { cx: 15, cz: 20 } }); // prettier-ignore
    const kinder2 = { n: 0, hilft: 0, spielt: 0, daheim: 0, hilftMaxH: 0, hilftAbJ: Infinity, meister: [], fremd: [], jung: [], ohneSpiel: [], zuLang: [] }; // prettier-ignore
    for (let k = 0; k < 200; k++) {
        const same = (Math.imul(k + 4242, 0x9e3779b1) ^ 0x2545f491) >>> 0;
        const [heimI, jahre] = [k % 2, 1 + (k % 14)];
        const B = K.tagesBindung(TC, same, "kind", heimI, orte, null, null, jahre);
        const O = { heim: { name: "heim" }, werk: B.werk >= 0 ? { name: "werk" } : null, platz: { name: "platz" }, hilft: !!B.hilft }; // prettier-ignore
        let [hilftH, meister] = [0, false];
        for (let q = 0; q < 96; q++) {
            const p = K.tagesPlan(same, "kind", q / 4, O, 0);
            if (p.akt === "hilft") hilftH += 0.25;
            if (p.akt === "arbeit") meister = true;
        }
        const zehn = K.tagesPlan(same, "kind", 10, O, 0);
        const wer = `${same} (${jahre} J, ${orte[heimI].art})`;
        kinder2.n++;
        if (meister) kinder2.meister.push(wer);
        if (B.hilft) {
            kinder2.hilft++;
            kinder2.hilftMaxH = Math.max(kinder2.hilftMaxH, hilftH);
            kinder2.hilftAbJ = Math.min(kinder2.hilftAbJ, jahre);
            if (B.werk !== heimI) kinder2.fremd.push(wer);
            if (!(jahre >= G.kindHilftAbJ)) kinder2.jung.push(wer);
            if (!(hilftH <= G.kindArbeitMaxH)) kinder2.zuLang.push(`${wer} ${hilftH} h`);
        } else if (K.tagesZug(same) === "haeuslich") kinder2.daheim++;
        else if (zehn.akt === "spiel" && orte[B.werk] && orte[B.werk].art === "platz") kinder2.spielt++;
        else kinder2.ohneSpiel.push(`${wer}: ${zehn.akt} an ${(orte[B.werk] && orte[B.werk].art) || "der Tür"}`);
    }
    // DIE HAUT DER HERKUNFT und DAS JAHR DER SAAT (saaten-sitzung, Karte 2 mensch.kopplung.leib#2): 200 Menschen ohne Siedlung, je
    // einer an einer Breite der Herkunft 0–70° (beide Hälften), dazu derselbe Same ohne Epoche — die Probe der Station (die Saat
    // „q:Haus:Person“). Soll: Äquator-Nähe ↔ Dunkelheit des Tons r ≥ 0,7; kein Genom ohne Epoche wirft.
    const haut = [];
    let hautWurf = 0;
    for (let i = 0; i < 200; i++) {
        const phi = (((i + 0.5) / 200) * 70 * Math.PI) / 180 * (i % 2 ? -1 : 1);
        let c;
        try {
            r._rollHumanoidGenome(`haut-${i}:1:0`);
            c = K.SKIN_TONES[r._rollHumanoidGenome(`haut-${i}:1:0`, { breite: phi }).skinTone].hex;
        } catch (e) {
            hautWurf++;
            continue;
        }
        haut.push([90 - (Math.abs(phi) * 180) / Math.PI, 1 - (0.2126 * ((c >> 16) & 255) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255)) / 255]); // prettier-ignore
    }
    const mw = (l) => l.reduce((a, b) => a + b, 0) / l.length;
    const hx = mw(haut.map((p) => p[0])), hy = mw(haut.map((p) => p[1]));
    const hautR = !haut.length
        ? NaN
        : haut.reduce((a, p) => a + (p[0] - hx) * (p[1] - hy), 0) /
        Math.sqrt(haut.reduce((a, p) => a + (p[0] - hx) ** 2, 0) * haut.reduce((a, p) => a + (p[1] - hy) ** 2, 0));
    // DER WUCHS DER ZEIT (saaten-sitzung, Karte 2 mensch.kopplung.leib#5): dieselben 200 Samen als Erwachsene in fünf Epochen — die
    // mittlere Höhe folgt dem Band des Wuchses (Koepke & Baten 2005: das Tief des 17./18. Jh. unter dem Mittelalter; Hatton & Bray
    // 2010: + 11 cm von 1860 bis 1980). Soll: 1320 − 1700 ≥ 2 cm · 1980 − 1860 ≥ 8 cm.
    const wuchsZeit = {};
    for (const jahr of [1320, 1560, 1700, 1860, 1980]) {
        let s = 0;
        for (let i = 0; i < 200; i++) s += r._rollHumanoidGenome(`wuchs-${i}:1:0`, { jahr, rang: 0, n: 1 }).kh * 800;
        wuchsZeit[jahr] = s / 200;
    }
    return {
        hautR,
        hautWurf,
        wuchsZeit,
        bewohner: leute.length,
        anteil: kinder / leute.length,
        eigen: eigenKinder / leute.length,
        kindInErwachsen,
        jung: Math.min(...J),
        alt: Math.max(...J),
        gestalten: gestalten.map((G) => +jahreG(G).toFixed(1)),
        wuchs,
        wuchsRot,
        rand,
        reifeRot,
        kinder2,
        kindBand: [G.kindHilftAbJ, G.kindHilftH, G.kindArbeitMaxH],
    };
}
function alterRot(u) {
    const rot = [];
    if (!(u.anteil >= 0.35))
        rot.push(`Anteil unter 15 J ${u.anteil.toFixed(3)} < 0,35 — Täter: stamm/koerper-leib.js _rollHumanoidGenome, das Alter nicht aus koerper epochenAlter (ALTER_GESETZ.pyramide)`); // prettier-ignore
    if (u.kindInErwachsen)
        rot.push(`${u.kindInErwachsen} Kinder in der Gestalt eines Erwachsenen — Täter: stamm/siedlung-bewohner.js _bewohnerAbstand ohne koerper alterAbstand (die Lebensphase)`); // prettier-ignore
    if (u.wuchsRot.length)
        rot.push(`Wuchs außer Band ${JSON.stringify(u.wuchsRot)} — Täter: koerper wuchs / alterLeib → _dialsAusGenom`);
    if (u.reifeRot.length)
        rot.push(`Kind-Gestalten unter 10 J mit der Form eines Geschlechts ${JSON.stringify(u.reifeRot)} (J, sex) — Täter: koerper alterGeschlecht / alterLeib (reife)`); // prettier-ignore
    if (u.rand) rot.push(`${u.rand} Kind-Gestalten am Rand des Kopf-Knotens der Menge — Täter: koerper LEIB_RAUM kopf`);
    if (!(u.hautR >= 0.7))
        rot.push(`Haut ↔ Breite der Herkunft r ${u.hautR.toFixed(3)} < 0,7 — Täter: stamm/koerper-leib.js _rollHumanoidGenome, der Hautton ohne die Breite (_hautTon, _herkunftBreite)`); // prettier-ignore
    if (u.hautWurf)
        rot.push(`${u.hautWurf} von 200 Genomen ohne Epoche warfen — Täter: stamm/koerper-leib.js _herkunftJahr ohne das Jahr der Saat`); // prettier-ignore
    if (!(u.wuchsZeit[1320] - u.wuchsZeit[1700] >= 2 && u.wuchsZeit[1980] - u.wuchsZeit[1860] >= 8))
        rot.push(`Wuchs der Zeit 1320/1700/1860/1980 ${[1320, 1700, 1860, 1980].map((j) => u.wuchsZeit[j].toFixed(1)).join("/")} cm — Soll 1320 − 1700 ≥ 2, 1980 − 1860 ≥ 8 — Täter: stamm/koerper-leib.js _rollHumanoidGenome, kh ohne das Jahr (_wuchsDerZeit)`); // prettier-ignore
    const k2 = u.kinder2;
    const kt = "Täter: koerper tagesBindung / tagesPlan rollen.kind, TAGES_GESETZ.kindHilftAbJ · kindArbeitMaxH";
    if (!(u.kindBand[0] > 0 && u.kindBand[1] > 0 && u.kindBand[2] > 0)) rot.push(`das Band des helfenden Kinds fehlt (koerper TAGES_GESETZ.kindHilftAbJ · kindHilftH · kindArbeitMaxH)`); // prettier-ignore
    if (!(k2.hilft > 0 && k2.spielt > 0)) rot.push(`die Kinder blind: ${k2.hilft} helfen, ${k2.spielt} spielen am Platz (${kt})`);
    if (k2.meister.length) rot.push(`${k2.meister.length} Kinder im Akt des Meisters („arbeit“): ${k2.meister.slice(0, 3).join(" · ")} (${kt})`);
    if (k2.fremd.length) rot.push(`${k2.fremd.length} Kinder an fremdem Werk: ${k2.fremd.slice(0, 3).join(" · ")} (${kt})`);
    if (k2.jung.length) rot.push(`${k2.jung.length} Kinder helfen unter ${u.kindBand[0]} J: ${k2.jung.slice(0, 3).join(" · ")} (${kt})`);
    if (k2.zuLang.length) rot.push(`${k2.zuLang.length} Kinder arbeiten länger als ${u.kindBand[2]} h: ${k2.zuLang.slice(0, 3).join(" · ")} (${kt})`);
    if (k2.ohneSpiel.length) rot.push(`${k2.ohneSpiel.length} Kinder spielen um 10 Uhr nicht am Platz: ${k2.ohneSpiel.slice(0, 3).join(" · ")} (${kt})`); // prettier-ignore
    return rot;
}
const ALTER_STAMM = stammLib.text(path.join(__dirname, ".."));
const alterZeile = (u) =>
    `${u.bewohner} Bewohner der Epoche ${ALTER_JAHR}: unter 15 J ${(u.anteil * 100).toFixed(1)} % an der Gestalt (eigen ${(u.eigen * 100).toFixed(1)} %), Alter ${u.jung.toFixed(1)}–${u.alt.toFixed(1)} J, die Gestalten ${JSON.stringify(u.gestalten)}, Kinder in Erwachsenen-Gestalt ${u.kindInErwachsen}, Kind-Gestalten am Kopf-Rand der Menge ${u.rand}, Kind-Gestalten ohne Reife ${u.reifeRot.length}, Haut ↔ Breite r ${u.hautR.toFixed(3)}, ohne Epoche ${u.hautWurf} Würfe, Wuchs ${u.wuchs.map((w) => `${w.J} J ${w.hoehe}/${w.soll} Kopf ${w.kopf}/${w.kopfSoll}`).join(" · ")} · KINDER ${u.kinder2.n}: ${u.kinder2.hilft} helfen am Werk ihres Hauses (höchstens ${u.kinder2.hilftMaxH} h, Band ${u.kindBand[2]} h; ab ${u.kinder2.hilftAbJ} J, Band ${u.kindBand[0]} J), ${u.kinder2.spielt} spielen um 10 Uhr am Platz, ${u.kinder2.daheim} häusliche daheim · HAUT ↔ Breite r ${u.hautR.toFixed(3)} · WUCHS 1320/1700/1860/1980 ${[1320, 1700, 1860, 1980].map((j) => u.wuchsZeit[j].toFixed(1)).join("/")} cm`; // prettier-ignore

if (SELBSTTEST) {
    let fails = 0;
    // DIE TÄTER DES ALTERS: der Stamm mit dem Alter von vorher, der Kern ohne Lebensphase, der Kern ohne Wuchs der Höhe
    const kernMit = kernMitTaeter;
    const taeter = [
        ["das Alter 0,05–0,5 wie vorher", stammLib.ersetze(ALTER_STAMM, "_rollHumanoidGenome", "const J = this._bewohnerJahre(g, epoche);", 'const J = 18 + 62 * g.range("alter", 0.05, 0.5);'), KC, /Anteil unter 15 J/], // prettier-ignore
        ["die Wahl ohne Lebensphase", ALTER_STAMM, kernMit(/if \(Ja < A\.kindJ !== Jt < A\.kindJ\) return d \+ A\.phase;\n[^\n]*\n/, ""), /Erwachsenen/], // prettier-ignore
        ["der Wuchs ohne Höhe", ALTER_STAMM, kernMit(/g\.kh \*= w\.hoehe;/, ""), /Wuchs außer Band/],
        ["das Kind ohne Reife", ALTER_STAMM, kernMit(/return J < ALTER_GESETZ\.erwachsenJ \? 0\.5 \+ \(s - 0\.5\) \* wuchs\(J\)\.reife : s;/, "return s;"), /Form eines Geschlechts/], // prettier-ignore
        ["das Spiel vor der eigenen Tür", ALTER_STAMM, kernMit(/spielt \? \(kind === "daheim" \? heimI : wahl\("spiel", H, "werk", null\)\)/, "spielt ? heimI"), /spielen um 10 Uhr nicht am Platz/], // prettier-ignore
        ["das Kind an fremdem Werk (das Haus ohne Werk)", ALTER_STAMM, kernMit("!(eigen && jahre >= G.kindHilftAbJ)", "!(jahre >= G.kindHilftAbJ)"), /Kinder an fremdem Werk/], // prettier-ignore
        ["das Kind ohne Altersgrenze", ALTER_STAMM, kernMit("!(eigen && jahre >= G.kindHilftAbJ)", "!eigen"), /Kinder helfen unter/],
        ["die Haut aus der Palette gewürfelt (wie vorher)", stammLib.ersetze(ALTER_STAMM, "_rollHumanoidGenome", 'this._hautTon(core.SKIN_TONES, this._herkunftBreite(epoche), g.axis("skin"), g.axis("haut2"))', 'g.pick("skin", Object.keys(core.SKIN_TONES))'), KC, /Haut ↔ Breite/], // prettier-ignore
        ["das Genom ohne Epoche ohne das Jahr der Saat", stammLib.ersetze(ALTER_STAMM, "_herkunftJahr", 'if ("jahr" in E) return E.jahr;', "return E.jahr;"), KC, /ohne Epoche warfen/], // prettier-ignore
        ["die Größe aus dem Samen ohne die Zeit (wie vorher)", stammLib.ersetze(ALTER_STAMM, "_rollHumanoidGenome", "this._wuchsDerZeit(this._herkunftJahr(g, epoche))", "1"), KC, /Wuchs der Zeit/], // prettier-ignore
        ["das Kind im Akt des Meisters", ALTER_STAMM, kernMit('R.spiel ? (orte.hilft ? "hilft" : "spiel")', 'R.spiel ? (orte.hilft ? "arbeit" : "spiel")'), /im Akt des Meisters/], // prettier-ignore
    ];
    for (const [name, T, K, soll] of taeter) {
        if (!K || (T === ALTER_STAMM && K === KC)) {
            console.log(`⛔ Selbsttest: der Täter „${name}“ ließ sich nicht setzen`);
            fails++;
            continue;
        }
        const rot = alterRot(alterUrteil(T, K));
        console.log(`[Selbsttest] Täter ${name}: ${rot.length ? "ROT — " + rot.join(" · ").slice(0, 160) : "GRÜN"}`);
        if (!rot.some((x) => soll.test(x))) {
            console.log(`⛔ Selbsttest: der Täter „${name}“ blieb an seiner Stelle GRÜN`);
            fails++;
        }
    }
    for (const t of TAETER) {
        const M = kernMitTaeter(t.stelle, t.ersatz);
        if (!M) {
            console.log(`⛔ Selbsttest: der Täter „${t.name}“ ließ sich nicht setzen (die Stelle fehlt im Kern)`);
            fails++;
            continue;
        }
        const rot = rotVon(urteil(M, zugVon));
        console.log(`[Selbsttest] Täter ${t.name}: ${rot.join(" · ") || "GRÜN"}`);
        if (!rot.some((r) => t.faellt.test(r))) {
            console.log(`⛔ Selbsttest: der Täter „${t.name}“ fiel nicht an seiner Zeile (${t.faellt})`);
            fails++;
        }
    }
    urteilEnde(fails, "❌ ROT — die Linse ist blind.", `✅ Selbsttest: alle ${TAETER.length} Täter des Zugs und die ${taeter.length} des Alters (Alter wie vorher, Wahl ohne Lebensphase, Wuchs ohne Höhe, Kind ohne Reife, Spiel vor der Tür, Kind an fremdem Werk, ohne Altersgrenze, Haut aus der Palette, Genom ohne Jahr der Saat, Größe ohne die Zeit, im Akt des Meisters) fallen ROT an ihrer Zeile.`);
}

const a = urteil(KC, zugVon);
const b = urteil(KC, zugVon);
const gleich = JSON.stringify(a.leute.map((P) => P.worte)) === JSON.stringify(b.leute.map((P) => P.worte));
console.log(`  ZÜGE ${zeile(a)}`);
console.log(`  Treffer erste 20: ${a.t20.toFixed(2)} · alle 100: ${a.t100.toFixed(2)} · bit-gleich: ${gleich} · Heimwerker am Tisch ${a.heim.n - a.heim.ohne} von ${a.heim.n}`);
console.log(`  ROLLEN DER STADT ${rollenZeile(a.rollen)}`);
const rollenOffen = rollenRot(a.rollen).offen;
if (rollenOffen.length) console.log(`  OFFEN (die Quelle trägt die Schicht, ROLLEN_OFFEN): ${rollenOffen.join(" · ")}`);
const rot = rotVon(a);
if (!gleich) rot.push("zwei Läufe, verschiedene Worte (der Tag ist nicht rein)");
if (rot.length) rot.push("Täter: koerper TAGES_GESETZ.zuege / tagesPlan / tagesBindung");
const al = alterUrteil(ALTER_STAMM, KC);
console.log(`  ALTER ${alterZeile(al)}`);
rot.push(...alterRot(al));
urteilEnde(
    rot.length,
    `❌ ROT — ${rot.join(" · ")}`,
    `✅ DER ZUG ÄNDERT DEN TAG — ${a.t20.toFixed(2)} der ersten 20 und ${a.t100.toFixed(2)} aller 100 blind ihrem Zug zugeordnet, jeder Zug ≥ 0,6, bit-gleich · DAS ALTER DER EPOCHE — ${(al.anteil * 100).toFixed(1)} % unter 15 J (≥ 35 %), kein Kind in Erwachsenen-Gestalt, der Wuchs im Band`
);
