#!/usr/bin/env node
// ============================================================================
// ULTRAGUSS U3 — DIE KOERPER-KERN-LINSE (gate:koerper-kern).
//
// DER MENSCH IST EINER: das Lab-Anatomie-Gesetz (worlds/koerperstudio/
// koerperstudio.js — Proportions-Zeile Z.99 · morph()-Dial-Formeln Z.1740 ·
// _landmarks()-Urteil Z.1388) ist verbatim nach koerper-core.js gewandert
// (labProportionen/labMorph/labLandmarks). Diese Linse beweist alt==neu:
//
//   (a) ALT = die hier EINGEFRORENEN Original-Formeln (byte-treu aus dem
//       Lab-Stand vor der Wanderung kopiert, Quelle zitiert),
//   (b) NEU = der Kern, wie Shell und Stamm ihn rufen (morphAuf auf den
//       Teile-Baum, labLandmarks auf Messwerte),
//   verglichen auf dem Dial-Gitter: die 6 morph-wirksamen Dials
//   (height/mass/tone/age/gender/arms) je min/def/max kombiniert = 729
//   Gitter-Punkte (>=500; hairLen/hairVol wirken nicht auf morph — sie
//   skalieren nur den Haar-Rebuild). 0 Abweichungen, EXAKTE Gleichheit
//   (Object.is — kein Epsilon: die Ausdrucks-Reihenfolge wanderte mit).
//
// --selftest injiziert je eine Abweichung in Proportionen/Morph/Landmarken
// und beweist, dass die Linse feuert (kein vakuoeses Gruen).
// ============================================================================
"use strict";
const { urteilEnde, SELBSTTEST } = require("./lib/welt-boot.cjs");

require("../koerper-core.js");
require("../samen-core.js"); // der Samen-Baum vor jedem Kern (Welle SAMEN)
require("../phyto-core.js");
require("../gelaende-core.js"); // die Land-Klasse des Ackers (C5: ackerHangTraegt · ackerGefaelle)
require("../tetrapoda-core.js"); // die Froude-Einheit des Gangs (das Können, K3)
require("../fachwerk-core.js"); // die Maschine der Mühle (Teil M: muehleTrieb · muehlenFuer)
require("../schmiede-core.js"); // das Stoff-Gesetz der Stoffstrom-Kette (Verhüttung, das Eisen des Werkzeugs, Teil D)
const RS = require("./lib/reihen-spektrum.cjs"); // der Leser der Reihen im Bild (C7, die Station frucht S1)
const core = globalThis.__koerperCore;
const { mulberry32 } = globalThis.__phytoCore; // der Test-Strom ist der Strom des Kerns

// ────────────────────────────────────────────────────────────────────────────
// ALT — die eingefrorenen Original-Formeln. VERTRAGS-AKT w28-leib-kanon (der Kanon des Leibs, LEIB_SOLL.kanon): vier Zahlen neu
// eingefroren — baseArmX = shoulderHW · 0,82 (vorher 0,95), waistMod 0,86 + 0,14 g (0,76 + 0,24 g), der Brustkorb quer 0,92 + 0,08 g
// (shMod), der Brust-Muskel quer 0,74 + 0,14 g (0,62 + 0,38 g); dazu der Hüft-Abstand je Geschlecht (hipHW · 0,55 · (0,94 + 0,14 (1 − g))).
// Zweiter Akt w28-leib-kanon (die Glieder sind das Profil der Liste, koerper LEIB_RELIEF.traeger): die sieben Muskel-Formeln der
// Glieder (quad, hamstring, calf, bicep, tricep, uarm, forearm) fielen aus Morph und Mock — ihre Träger stellt `_reliefTraegerAuf`
// aus dem Profil, gemessen am Guss (gate:mensch-anatomie FORM, RUHE); die Ruhe der Arme beginnt am Lot: armPose.rotZ = arms · 1,30
// (vorher 0,06 + 0,05 g + arms · 1,30 — der Vorhalt für die dicken Kugeln).
// Dritter Akt w28-leib-kanon Nummer 4 (der Rumpf ist das Profil der Liste, koerper LEIB_RELIEF.profil.rumpf): die dreizehn Formeln der
// Rumpf-Kugeln (ribcage, pelvis, waist, abs, oblique, glute, deltoid, trap, lat, upperBack, chest, pec, breast) und tneck fielen aus
// Morph und Mock — die Träger des Rumpfs, der Gürtel und die Delta-Kappe stellt `_reliefTraegerAuf` aus den Schnitten, gemessen am
// Guss (gate:mensch-anatomie KANON, FORM, RUHE).
// Vierter Akt w28-leib-kanon Nummer 4b/4c (die Schulter ist der Anfang des Arms, koerper LEIB_RELIEF.profil.schulter): der Abstand
// des Schulter-Gelenks je Geschlecht shMod 0,945 + 0,055 g (vorher 0,80 + 0,20 g) — das Verhältnis der Kanon-Breiten 0,224 : 0,237;
// das Gelenk der Frau saß 13,4 cm von der Mitte, 1,8 cm IM eigenen Brustkorb (gemessen am Guss, gate:mensch-anatomie KANON).
// ────────────────────────────────────────────────────────────────────────────

// Lab Z.99 (verbatim eingefroren):
function altProportionen() {
    const H=6.0,headSeg=0.130*H,acromionY=0.818*H,nippleY=0.720*H,trochanterY=0.530*H;const shoulderHW=0.259*H/2,hipHW=0.191*H/2,baseArmX=shoulderHW*0.82;const thighLen=0.245*H,calfLen=0.246*H,upperArmLen=0.186*H,forearmLen=0.146*H;const skullBaseR=headSeg/2,skullCY=headSeg/2,skullRX=skullBaseR*1.03,skullRY=skullBaseR*1.03*1.12,skullRZ=skullBaseR*1.03;const eyeDist=headSeg/1.618,jawW=headSeg*0.56,chinW=headSeg*0.22;const browY=headSeg*0.58,eyeY=headSeg*0.48,cheekY=headSeg*0.33;const noseY=headSeg*0.25,lipY=headSeg*0.03,chinY=-headSeg*0.20,jawY=-headSeg*0.10,hairlineY=headSeg*0.91;
    return {H,headSeg,acromionY,nippleY,trochanterY,shoulderHW,hipHW,baseArmX,thighLen,calfLen,upperArmLen,forearmLen,skullBaseR,skullCY,skullRX,skullRY,skullRZ,eyeDist,jawW,chinW,browY,eyeY,cheekY,noseY,lipY,chinY,jawY,hairlineY};
}

// Lab Z.1740 morph() (verbatim eingefroren; nur die reinen UI-Schwaenze
// updateHairScale/updateLabel/updateSkin sind gestrichen — sie sind Shell,
// kein Gesetz). Operiert auf Mock-parts/base wie das Original auf THREE.
function altMorph(params, parts, base, PROP) {
    const baseArmX = PROP.baseArmX, trochanterY = PROP.trochanterY;
    const p=params;const h=p.height;parts.__character.scale.set(h*0.93,h,h*0.93);const effTone=(0.62+p.tone*0.53)*(1-p.age*0.35);const armM=effTone*(0.68+p.gender*0.32);const armMY=1+(armM-1)*0.10;const legM=effTone*(0.88+p.gender*0.12);const legMY=1+(legM-1)*0.10;const torsoM=effTone*(0.75+p.gender*0.25);const shMod=0.945+p.gender*0.055;const hipMod=1.18-p.gender*0.23;const waistMod=0.86+p.gender*0.14;const totalFat=p.mass+p.age*0.18;const fatScale=1+totalFat*0.7;function pair(name,fn){[-1,1].forEach(sd=>{const k=name+(sd===1?'1':'-1');if(parts[k])fn(parts[k],base[k],sd);});}const neckThick=(1+totalFat*0.22)*(1+effTone*0.15)*(0.78+p.gender*0.22);if(parts.neckMain)parts.neckMain.scale.set(base.neckMain.x*neckThick,base.neckMain.y,base.neckMain.z*neckThick);if(parts.neckBase)parts.neckBase.scale.set(base.neckBase.x*neckThick,base.neckBase.y,base.neckBase.z*neckThick);pair('scm',(m,b)=>m.scale.set(b.x*neckThick,b.y,b.z*neckThick));const jawScale=(0.78+p.gender*0.22)*(1+p.age*0.12)*(1+effTone*0.04);if(parts.jaw)parts.jaw.scale.set(base.jaw.x*jawScale,base.jaw.y,base.jaw.z);if(parts.chin)parts.chin.scale.set(base.chin.x*(0.82+p.gender*0.18),base.chin.y,base.chin.z);pair('buccal',(m,b)=>m.scale.set(b.x*(1+totalFat*0.4+p.age*0.1),b.y,b.z));pair('cheekbone',(m,b)=>m.scale.set(b.x*(0.80+p.gender*0.20),b.y,b.z));pair('masseter',(m,b)=>m.scale.set(b.x*torsoM,b.y,b.z));[-1,1].forEach(sd=>{const k='arm'+(sd===1?'1':'-1');if(parts[k]){parts[k].position.x=sd*baseArmX*shMod;const bz=sd*(p.arms*1.30);const bx=0.05-p.arms*0.05;parts[k].rotation.z=bz;parts[k].rotation.x=bx;parts[k].userData.baseRotZ=bz;parts[k].userData.baseRotX=bx;}});[-1,1].forEach(sd=>{const k='hip'+(sd===1?'1':'-1');if(parts[k])parts[k].position.x=sd*PROP.hipHW*0.55*(0.94+(1-p.gender)*0.14);});if(parts.head){parts.head.position.y=base.headPosY-trochanterY-p.age*0.08;parts.head.position.z=p.age*0.12;}
}

// Lab Z.1388–1408 _landmarks() (verbatim eingefroren; die THREE-Messung
// [P()/radOf()] ist hier durch die uebergebenen Messwerte ersetzt — exakt
// die Naht, an der die neue Shell den Kern ruft):
function altLandmarks(mess) {
    var chin=mess.chin,nb=mess.neckBase,waist=mess.waist,knee=mess.knee;
    var radOfNeckBase=mess.neckBaseRad!=null?mess.neckBaseRad:0.13;
    return {chinY:chin?chin.y:5.44,
        neckTopY:(chin?chin.y:5.44)-0.04,
        collarY:nb?nb.y+0.02:4.95,
        shoulderTopY:nb?nb.y+0.04:5.06,
        neckR:Math.max(0.12,radOfNeckBase*1.05),
        neckCX:nb?nb.x:0,neckCZ:nb?nb.z:0,
        waistY:waist?waist.y:3.9,
        wristFrac:1.36,wristOverlap:0.06,
        kneeY:knee?knee.y:1.86};
}

// ────────────────────────────────────────────────────────────────────────────
// NEU — der Kern, konsumiert exakt wie die neue Shell (morph()-Delegat).
// ────────────────────────────────────────────────────────────────────────────
// NEU — der Kern, wie BEIDE Leser ihn rufen (die Shell und der Stamm): `morphAuf` (koerper-core). Bis w5-physik-k5
// trug die Linse hier eine Abschrift von dessen Rumpf (byte-gleich, 2 282 Zeichen) — ein Zwilling, der den echten Leser
// nie las.
// ────────────────────────────────────────────────────────────────────────────
// Der Mock trägt keine Gestalt (`kugeln: []`): die Ruhe der Arme (w11-koerper, `_armRuhe`) misst an den Kugeln des Baums und
// läuft hier leer — ihren Kontakt misst gate:mensch-anatomie RUHE am Guss.
const neuMorph = (p, { parts, base }) => core.morphAuf({ character: parts.__character, parts, base, kugeln: [] }, p);

// ────────────────────────────────────────────────────────────────────────────
// Mock-Rig + deterministische base-Skalen (mulberry32 — der Test-Strom).
// ────────────────────────────────────────────────────────────────────────────
const SINGLES = ["neckMain","neckBase","jaw","chin","head"];
const PAIRED = ["scm","buccal","cheekbone","masseter","arm"];

const NAMEN = [...SINGLES, ...PAIRED.flatMap((n) => [n + "1", n + "-1"])];
const skala = () => ({ x: 1, y: 1, z: 1, set(x, y, z) { [this.x, this.y, this.z] = [x, y, z]; } });

function mkMock() {
    const rnd = mulberry32(18451);
    const parts = {}, base = {};
    for (const n of NAMEN) {
        parts[n] = {
            scale: skala(),
            position: { x: 0, y: 0, z: 0 },
            rotation: { x: 0, y: 0, z: 0 },
            userData: {},
        };
        base[n] = { x: 0.5 + rnd(), y: 0.5 + rnd(), z: 0.5 + rnd() };
    }
    parts.__character = { scale: skala() };
    base.headPosY = 5.59752; // Lab Z.131: H-headSeg/2-headSeg*0.20*(1-0.92)
    return { parts, base };
}

function snapshot(parts) {
    const out = [];
    for (const n of Object.keys(parts).sort()) {
        const m = parts[n];
        out.push(n, m.scale.x, m.scale.y, m.scale.z);
        if (m.position) out.push(m.position.x, m.position.y, m.position.z);
        if (m.rotation) out.push(m.rotation.x, m.rotation.y, m.rotation.z);
        if (m.userData) for (const k of Object.keys(m.userData).sort()) out.push(k, m.userData[k]);
    }
    return out;
}

// ────────────────────────────────────────────────────────────────────────────
// Der Vergleich (EXAKT — Object.is; 0 Abweichungen sind das Gesetz).
// ────────────────────────────────────────────────────────────────────────────
// Der Selbsttest zählt seine Injektionen, ohne „⛔“ zu drucken (w10-figur: der Puls von dc82a268 las die Mutante quad1 +1e-9,
// „Gitter … Wert[401]“, als gekippten Byte-Vertrag) — jede „⛔“-Zeile ist ein echter Bruch.
function runVergleich(morphFn, labPropFn, labLandmarksFn) {
    const dials = ["height", "mass", "tone", "age", "gender", "arms"].map((id) => core.PARAMS_BY_KIND.koerper.find((d) => d.id === id));

    let diffs = 0, values = 0, points = 0;
    const vgl = (a, n, z) => (values++, !Object.is(a, n) && ++diffs < 5 && !SELBSTTEST && console.log(`  ⛔ ${z}: alt=${a} neu=${n}`));

    // (1) Proportionen — 28 Konstanten, alt vs neu.
    const ap = altProportionen(), np = labPropFn();
    for (const k of Object.keys(ap)) vgl(ap[k], np[k], "Proportion " + k);

    // (2) Morph — das Dial-Gitter (3^6 = 729 Punkte), alt vs neu auf dem Mock-Rig.
    const [gh, gm, gt, ga, gg, gr] = dials.map((d) => [d.min, d.def, d.max]);
    for (const height of gh) for (const mass of gm) for (const tone of gt)
    for (const age of ga) for (const gender of gg) for (const arms of gr) {
        points++;
        const p = { height, mass, tone, age, gender, arms };
        const A = mkMock(), N = mkMock();
        altMorph(p, A.parts, A.base, ap);
        morphFn(p, N);
        const sa = snapshot(A.parts), sn = snapshot(N.parts);
        if (sa.length !== sn.length) { diffs++; continue; }
        for (let i = 0; i < sa.length; i++) vgl(sa[i], sn[i], `Gitter ${JSON.stringify(p)} Wert[${i}]`);
    }

    // (3) Landmarken — Mess-Fixtures (voll · leer · Rand), alt vs neu.
    const fixtures = [
        { chin: { x: 0, y: 5.42, z: 0.1 }, neckBase: { x: 0.01, y: 4.93, z: -0.02 }, waist: { x: 0, y: 3.88, z: 0 }, knee: { x: 0.45, y: 1.84, z: 0 }, neckBaseRad: 0.142 },
        {}, // alles fehlt -> die Fallback-Konstanten tragen
        { neckBase: { x: -0.03, y: 5.01, z: 0.04 } },
        { chin: { x: 0, y: 5.6, z: 0 }, neckBaseRad: 0.09 }, // neckR-Klemme (0.12-Floor)
        { waist: { x: 0, y: 4.1, z: 0 }, knee: { x: 0.4, y: 1.9, z: 0 }, neckBaseRad: 0.2 },
    ];
    for (const mess of fixtures) {
        const la = altLandmarks(mess), ln = labLandmarksFn(mess);
        for (const k of Object.keys(la)) vgl(la[k], ln[k], "Landmarke " + k);
    }

    return { diffs, values, points };
}

// DIE WACHE (Soll-Tafel am Prüfplatz: mensch-kopf und haar zu jeder Uhr). Das EINE Rollen-Gesetz des Tags
// (TAGES_GESETZ.rollen, tagesPlan) trägt die Tag-Wache `waechter` und die Nacht-Wache `nachtwaechter` (um versatzH versetzt):
// über 1 000 Samen-Paare (die Streu ±streuH) steht zu JEDER Stunde (je 0,05 h) eine an ihrem Wache-Punkt — Werk und Platz
// sind der Punkt, wie der Wirt sie setzt; `wacheLeer` zählt die Proben ohne sie (der Byte-Beweis w4-bewohner-wache: zu 12 h,
// 7,2 h und 0 h je 1 000 von 1 000 an ihrem Werk). Bis w4-bewohner-wache schlief um 0 h jeder Bewohner drinnen (`h ≥ ruhe`):
// die Nacht-Zellen von mensch-kopf und haar standen ohne Bild (am alten Kern 217 459 von 480 000 Proben ohne Wache). Leser:
// der Wirt (`_bewohnerSoll` → tagesPlan). Täter (Selbsttest): die Nacht-Wache ohne Versatz.
const wacheLeer = (P, b = "nachtwaechter", a = "waechter", W = {}, O = { heim: 0, werk: W, platz: W, besuch: {} }) => {
    let n = 0;
    for (let s = 0; s < 2000; s += 2)
        for (let h = 0; h < 24; h += 0.05) n += P(s, a, h, O).ort !== W && P(s + 1, b, h, O).ort !== W;
    return n;
};

// DAS VERB DES LEIBS (w28-mensch-menge, koerper TAGES_GESETZ.haltung · `tagesHaltung`; Leser: der Wirt `_bewohnerGemuet`): die
// Stadt um 12 Uhr — 2000 Samen, wer draußen steht (`tagesPlan`), steht in der Haltung seines Akts; Soll ≥ 2 Klassen mit je
// ≥ 10 % der Leiber draußen. Täter (Selbsttest): das Gesetz ohne Haltung (jeder steht neutral, der Stand vor w28-mensch-menge).
// Die Orte sind die der Bindung (w28-ziel-plan: koerper `tagesBindung`, je Bedürfnis ein Ort — der Tisch des Mittags draußen).
const verbKlassen = (P, H, stunde = 12, O = { heim: {}, werk: {}, platz: {}, mahl: {}, abend: {}, besuch: null }) => {
    const z = {};
    let n = 0;
    for (let s = 0; s < 2000; s++) {
        const soll = P(s, null, stunde, O);
        if (soll.drinnen) continue;
        const h = H(soll.akt, null) || "idle";
        [n, z[h]] = [n + 1, (z[h] || 0) + 1];
    }
    return Object.entries(z).filter(([, k]) => k >= 0.1 * n).map(([h, k]) => `${h} ${Math.round((100 * k) / n)} %`); // prettier-ignore
};

// DER SATZ DES LEIBS (leib-liest-satz, die Familie des Verbs — koerper `tagesHaltung(akt, rolle, satz)` · `leibSatzProfil` ·
// `leibSatzNamen` · `trachtDesTags`; Leser im Wirt, der Stamm im vm über stamm.cjs `grundWirt`: `_bewohnerGemuet` · `_bewohnerStaende`
// · `_bewohnerTracht` · `_bestandAnlegen`): der Leib liest den GANZEN Satz seines Menschen.
//   L1 der Kranke (mensch.menge.seuche 1): 2000 Samen je Rolle um 10 Uhr krank (`tagesPlan`), wer draußen ist, steht über
//      `_bewohnerGemuet` anders als der Gesunde desselben Akts (`tagesHaltung(akt, rolle)`) — Soll: jeder (Anteil 1).
//   L2 das Können (mensch.sport.kunst 1): Meister (Können 1,05) und Lehrling (0,3) derselben Kunst je Akt der Kunst (Werk,
//      Zweikampf, Brett) stehen über `_bewohnerGemuet` in verschiedenen Namen, ihre Profile (`leibSatzProfil`) verschieden.
//   L3 die Güte folgt der Übung (mensch.sport.koennen 2): ein Hersteller aus dem Satz des Wirts (BEWOHNER_SATZ, der Kalender der
//      Welt rückt wie in der Station um 10 Stunden seiner Übung je Schritt, elf Schritte) — R² log Güte ↔ log Stunden ≥ 0,8, die
//      Steigung = α/(1−α) des Bands (LEBENSLAUF.uebung.alpha.handwerk, Newell & Rosenbloom 1981).
//   L4 die Tracht des Tags (mensch.kopplung.leib 1): `_bewohnerTracht` am Messort des Dorfs je Epoche (fachwerk EPOCHEN): der
//      Anteil der Lagen im Winter über dem im Sommer, im Regen nicht darunter, der Sommer danach wie der Sommer davor.
//   L5 der ferne Satz trägt jeden Namen (`_bewohnerStaende`): jeder Name, den das Gesetz nennen kann (`leibSatzNamen`), hat seine
//      Zeile — der Bewohner wählt sie über denselben Namen wie sein naher Leib.
//   L6 die Tat der Rolle liest den Satz (rollen-des-tages, mensch.nahrung.tier 2): je Rolle mit Tat (TAGES_GESETZ.rollen `tat`: der
//      Jäger, der Fischer) zur ersten Stunde ihrer Tat (`tagesPlan`, Akt = `tat`) stehen Meister (1,05) und Lehrling (0,3) ihres
//      Werks über `_bewohnerGemuet` in verschiedenen Namen und Profilen, der Kranke anders als der Gesunde — Soll: jede Rolle mit Tat.
//   L8 der Leib trägt seinen Zustand (rollen-menge — mensch.leib.ausdruck 2, mensch.zukunft.leib 1): 6 000 Sätze des Wirts
//      (BEWOHNER_SATZ, je Beruf der Handlung und der Hof) — die verheilte Wunde am Hof und am Werk und das Ersatzglied im Band des
//      Lebenslaufs (LEIB_LAUF, ±3σ binomial), die Last genau beim Einkauf; jeder Leib mit Zustand geht im Band seines Zustands
//      (`leibSatzBand`), langsamer als gesund (`leibSatzTempo`) und steht unterwegs in seinem Namen (`tagesHaltung`).
//   L9 die Hand am Werk (rollen-menge — mensch.wirtschaft.beruf 2): je Beruf der Handlung (LEIB_SATZ.handlung) am Werk über
//      `_bewohnerGemuet` sein Name — Soll: ≥ 10 Namen (die Station) und je Wort der Handlung ein eigenes Profil (`leibSatzProfil`);
//      die Arbeit liegt vor dem Leib: der Winkel, den das Profil jedes Namens am Werk vom Lot nennt (armL/armR gegen idle, wie
//      gate:mensch-anatomie ihn liest), bleibt im Band der Ruhe (ARM_RUHE.spreizGrad) — sonst steht die Menge in der A-Haltung.
//   L10 die Last vor dem Leib (rollen-menge-2): je Wort der Last, deren Gestalt beide Hände greifen, lehnt der Rumpf im Gang und im
//      Stand zurück oder steht im Lot (spineX + bodyX des Profils ≤ 0) — die Last vor dem Bauch zieht den Schwerpunkt vor.
//   L11 die Hand an der Last tut nichts (rollen-menge-2): je Grund mit einem Tun (STAND.tun) und je Wort der Last rühren die Arme
//      des Tuns (`leibStandTun`, der EINE Leser — Rig und gate:mensch-anatomie haltung.tun) keine Seite, die hält; hält eine, tut die freie.
//   L12 das Tun folgt dem Wort der Handlung (rollen-menge-2): je Wort am Werk, das sein Tun nennt (`LEIB_SATZ.werk[w].tun`), tragen die
//      Arme des Tuns am Werk (`pwalk`) dieses Tun — der Ausrufer redet mit der Linken, die Rechte bleibt am Mund; wer betet, liest, trägt
//      oder angelt, hält still.
// Täter (Selbsttest, je beim Namen): „alt“ (die Haltung aus Akt und Rolle, vor leib-liest-satz) → ROT an L1 · „ohneStufe“ (der
// Satz ohne Übung) → ROT an L2 · „einmalRate“ (die Rate liest das Können einmal beim Anlegen, vor leib-liest-satz) → ROT an L3 ·
// „ohneWetter“ (der Schnitt der Epoche, vor leib-liest-satz) → ROT an L4 · „ohneZeile“ (der Satz ohne die Namen) → ROT an L5 ·
// „tatOhneKunst“ (die Tat der Rolle ohne ihre Kunst, LEIB_SATZ.kunst vor rollen-des-tages) → ROT an L6 · „ohneZustand“ (der Lebenslauf
// ohne Last, Wunde und Ersatzglied, vor rollen-menge) → ROT an L8 · „werkGleich“ (der Leib am Werk ohne seinen Beruf, vor rollen-menge)
// → ROT an L9 · „werkSpreizt“ (der Ausrufer hebt den Arm seitlich, Vorprüf-Kopf rollen-menge 1: 52°) → ROT an L9 · „kisteVornueber“
// (die Kiste vor dem Bauch beugt den Rumpf vor, Bild c3da54d4: der Träger kippt ≈ 25°) → ROT an L10 · „tunAnDerLast“ (das Tun liest
// die Last nicht: die Hand am Sack hebt sich im Takt des Stands, der Spieler am Brett setzt mit der Hand am Korb) → ROT an L11 ·
// „tunAusGrund“ (das Tun liest nur den Grund: der Ausrufer schwingt beide Arme wie am Amboss, Bild f553f8f0 x 810) → ROT an L12.
const SATZ_LAGEN = ["pullover", "poncho", "jacket", "jacke", "coat", "mantel", "hoodie"]; // die Lagen, die die Station zählt (mensch.kopplung.leib S1)
function satzUrteil(mutante = null) {
    const path = require("path");
    const dorf = require("../spec/profiband/haushalt.json").messorte.find((o) => o.id === "dorf").spieler;
    const eingriff = (A, ctx) => {
        const K = ctx.__koerperCore, P = A.prototype; // prettier-ignore
        if (mutante === "alt") { const th = K.tagesHaltung; K.tagesHaltung = (akt, rolle) => th(akt, rolle); } // prettier-ignore
        if (mutante === "ohneStufe") { const th = K.tagesHaltung; K.tagesHaltung = (akt, rolle, s) => th(akt, rolle, s && { krank: s.krank, uebung: { haupt: null } }); } // prettier-ignore
        if (mutante === "einmalRate") { const an = P._bestandAnlegen; P._bestandAnlegen = function (liste) { an.call(this, liste); for (const b of liste) if (b.bestand) Object.defineProperty(b.bestand, "rate", { value: b.bestand.rate, writable: true }); }; } // prettier-ignore
        if (mutante === "ohneWetter") P._bewohnerTracht = function (d, T, tuch) { const ov = Object.assign(d, { top: T.top, bottom: T.bottom, shoes: T.shoes }); for (const k of ["topColor", "bottomColor", "shoeColor"]) if (!T.farben.includes(ov[k])) ov[k] = T.farben[Math.max(0, tuch.indexOf(ov[k])) % T.farben.length]; return ov; }; // prettier-ignore
        if (mutante === "ohneZeile") K.leibSatzNamen = () => [];
        if (mutante === "tatOhneKunst") { const th = K.tagesHaltung, taten = Object.values(K.TAGES_GESETZ.rollen).map((R) => R.tat).filter(Boolean); K.tagesHaltung = (akt, rolle, s) => th(akt, rolle, s && taten.includes(akt) ? { krank: s.krank, uebung: { haupt: null } } : s); } // prettier-ignore
        // (kunst-am-leib) der Leib liest die Stufe nicht: Tun und Profil des Namens ohne das Wort der Stufe (der Stand vor dem Gesetz des Könnens)
        if (mutante === "leibOhneKunst") { const stufen = K.LEIB_SATZ.stufe.map((s) => s.wort), ohne = (nm) => nm.split(K.LEIB_SATZ.trenner).filter((w) => !stufen.includes(w)).join(K.LEIB_SATZ.trenner), tun = K.leibStandTun, pr = K.leibSatzProfil; K.leibStandTun = (nm) => tun(typeof nm === "string" ? ohne(nm) : nm); K.leibSatzProfil = (M, nm) => pr(M, typeof nm === "string" ? ohne(nm) : nm); } // prettier-ignore
        // (kunst-am-leib 3) das Brett im Leib des Werks: der Spieler am Brett steht wie der Handwerker (der Stand von Kopf 2)
        if (mutante === "standbildWieMeister") { const pr = K.leibSatzProfil, keys = Object.keys(K.LEIB_SATZ.koennen.pose), merk = new Map(); K.leibSatzProfil = (M, nm) => { const p = pr(M, nm); if (typeof nm !== "string" || !p || !/lehrling|geselle/.test(nm)) return p; if (!merk.has(p)) { const q = pr(M, nm.replace(/lehrling|geselle/, "meister")); merk.set(p, Object.freeze(Object.assign({}, p, Object.fromEntries(keys.map((k) => [k, q[k]]))))); } return merk.get(p); }; } // prettier-ignore
        if (mutante === "ohneZustand") { const ll = P._bewohnerLeibLauf; P._bewohnerLeibLauf = function (S, b, f) { return f === "waffe" ? ll.call(this, S, b, f) : null; }; } // prettier-ignore
        if (mutante === "werkSpreizt") { const pr = K.leibSatzProfil; K.leibSatzProfil = (M, nm) => { const p = pr(M, nm); return p && typeof nm === "string" && nm.split(K.LEIB_SATZ.trenner).includes("ausrufen") ? Object.assign({}, p, { armR: p.armR + 0.9 }) : p; }; } // prettier-ignore
        if (mutante === "kisteVornueber") { const pr = K.leibSatzProfil; K.leibSatzProfil = (M, nm) => { const p = pr(M, nm); return p && typeof nm === "string" && nm.split(K.LEIB_SATZ.trenner).some((w) => K.LEIB_SATZ[w] && K.LEIB_SATZ[w].art === "kiste") ? Object.assign({}, p, { spineX: (Number(p.spineX) || 0) + 0.29 }) : p; }; } // prettier-ignore
        if (mutante === "tunAnDerLast") { const tu = K.leibStandTun; K.leibStandTun = (nm) => tu(typeof nm === "string" ? nm.split(K.LEIB_SATZ.trenner).filter((w) => !(K.LEIB_SATZ[w] && K.LEIB_SATZ[w].feld === "last")).join(K.LEIB_SATZ.trenner) : nm); } // prettier-ignore
        if (mutante === "tunAusGrund") { const tu = K.leibStandTun; K.leibStandTun = (nm) => tu(typeof nm === "string" ? nm.split(K.LEIB_SATZ.trenner).filter((w) => !K.LEIB_SATZ.werk[w]).join(K.LEIB_SATZ.trenner) : nm); } // prettier-ignore
        if (mutante === "werkGleich") { const th = K.tagesHaltung; K.tagesHaltung = (akt, ro, satz) => th(akt, ro, satz && Object.assign({}, satz, { beruf: null })); } // prettier-ignore
        if (mutante === "brettWieWerk") { const th = K.tagesHaltung; K.tagesHaltung = (akt, ro, satz) => th(akt === "brett" ? "arbeit" : akt, ro, satz); } // prettier-ignore
        // (kunst-am-leib 2) die Kunst hängt am Tor der Rolle: die Rolle ohne Haltung steht in jedem Akt neutral, auch im Zweikampf (der Stand vor Kopf 2)
        if (mutante === "kunstAmTor") { const th = K.tagesHaltung; K.tagesHaltung = (akt, ro, satz) => { const R = K.TAGES_GESETZ.rollen[ro]; return R && R.haltung === false ? (satz && satz.krank === true ? "idle" + K.LEIB_SATZ.trenner + "krank" : null) : th(akt, ro, satz); }; } // prettier-ignore
    };
    const { r, A, st, ctx } = require("./lib/stamm.cjs").grundWirt(path.join(__dirname, ".."), null, eingriff);
    const K = ctx.__koerperCore, FC = ctx.__fachwerkCore; // prettier-ignore
    const rot = [], aus = {}; // prettier-ignore
    const O = { heim: {}, werk: {}, platz: {}, mahl: {}, abend: {}, besuch: null };
    const gut = (k) => ({ haupt: "handwerk", handwerk: { h: 7500, koennen: k }, tanz: { h: 7500, koennen: k }, kampf: { h: 7500, koennen: k }, brett: { h: 7500, koennen: k } }); // prettier-ignore
    // L1 der Kranke
    let [n1, anders] = [0, 0];
    for (let s = 0; s < 2000; s++)
        for (const ro of [null, ...Object.keys(K.TAGES_GESETZ.rollen)]) {
            const p = K.tagesPlan(s, ro, 10, O, 0, true);
            if (p.drinnen) continue;
            n1++;
            if (r._bewohnerGemuet({ akt: p.akt, rolle: ro, krank: true, uebung: gut(1), leib: null }).haltung !== K.tagesHaltung(p.akt, ro)) anders++; // prettier-ignore
        }
    aus.krank = { n: n1, anders };
    if (!(n1 > 0) || anders < n1) rot.push(`L1 der Kranke steht wie der Gesunde: ${anders} von ${n1} Kranken draußen um 10 Uhr stehen anders als der Gesunde desselben Akts (Soll: jeder) — Täter: koerper tagesHaltung(akt, rolle, satz) · stamm _bewohnerGemuet`); // prettier-ignore
    // L2 das Können
    const profil = (nm) => (typeof K.leibSatzProfil === "function" ? K.leibSatzProfil(K.MOTION, nm) : K.MOTION[nm] || null);
    const paare = [];
    for (const akt of ["arbeit", "zweikampf", "brett"]) {
        const [m, l] = [1.05, 0.3].map((k) => r._bewohnerGemuet({ akt, rolle: null, krank: false, uebung: gut(k), leib: null }).haltung); // prettier-ignore
        const [pm, pl] = [profil(m), profil(l)];
        if (m !== l && pm && pl && JSON.stringify(pm) !== JSON.stringify(pl)) paare.push(`${akt}: ${m} ↔ ${l}`);
    }
    aus.paare = paare;
    if (paare.length < 3) rot.push(`L2 der Lehrling steht wie der Meister: in ${paare.length} von 3 Künsten trennen sich Name und Profil (Werk, Zweikampf, Brett) — Täter: koerper tagesHaltung · leibSatzProfil · stamm _bewohnerGemuet`); // prettier-ignore
    // L3 die Güte folgt der Übung
    const U = A.LEBENSLAUF.uebung, HS = K.BESTAND_GESETZ.herstellung; // prettier-ignore
    const beruf = Object.keys(HS).find((k) => HS[k].ware && HS[k].jeStunde > 0);
    st.materials = st.materials || {};
    st.materials[HS[beruf].ware] = st.materials[HS[beruf].ware] || {};
    const S = { plan: { seed: 4711, slots: [], name: "satz", jahr: 1500 }, liste: [], wirt: r };
    const b = { seed: "4711:3:0", same: 4711, rolle: null, beruf, heim: 3, orte: { werk: {} }, epoche: { jahr: 1500, n: 2, rang: 0, name: "mittelalter" }, sied: S }; // prettier-ignore
    Object.defineProperties(b, A.BEWOHNER_SATZ);
    r._bestandAnlegen([b]);
    const wm = st.worldMeta;
    r._kalenderZeit();
    const hatte = Object.prototype.hasOwnProperty.call(wm, "kalender"), alt = hatte ? wm.kalender : undefined; // prettier-ignore
    const [v0, l0] = alt || [0, r._kalender().normS];
    const jahrK = r._kalender().jahrK;
    const reihe = [];
    try {
        const h0 = b.uebung.handwerk.h;
        wm.kalender = [v0 + jahrK, l0];
        const proJ = b.uebung.handwerk.h - h0;
        for (let k = 0; k <= 10 && proJ > 0; k++) {
            wm.kalender = [v0 + k * (10 / proJ) * jahrK, l0];
            reihe.push([Math.log(b.uebung.handwerk.h), Math.log(b.bestand.rate / HS[beruf].jeStunde)]);
        }
    } finally {
        if (hatte) wm.kalender = alt;
        else delete wm.kalender;
    }
    const mx = reihe.reduce((s, p) => s + p[0], 0) / reihe.length, my = reihe.reduce((s, p) => s + p[1], 0) / reihe.length; // prettier-ignore
    let [sxx, sxy, syy] = [0, 0, 0];
    for (const [x, y] of reihe) [sxx, sxy, syy] = [sxx + (x - mx) ** 2, sxy + (x - mx) * (y - my), syy + (y - my) ** 2];
    const r2 = sxx > 0 ? (syy > 0 ? (sxy * sxy) / (sxx * syy) : 0) : null;
    const a = U.alpha && U.alpha.handwerk, soll = a / (1 - a); // prettier-ignore
    aus.uebung = { n: reihe.length, r2, steigung: sxx > 0 ? sxy / sxx : null, soll, spanne: reihe.length ? Math.exp(reihe[reihe.length - 1][0]) - Math.exp(reihe[0][0]) : 0 }; // prettier-ignore
    if (reihe.length < 11 || !(r2 >= 0.8)) rot.push(`L3 die Güte steht über der Übung still: R² log Güte ↔ log Stunden ${r2 == null ? "—" : r2.toFixed(3)} über ${aus.uebung.spanne.toFixed(0)} Stunden (Soll ≥ 0,8) — Täter: stamm _bestandAnlegen (die Rate liest b.uebung)`); // prettier-ignore
    else if (!(Math.abs(aus.uebung.steigung - soll) < 1e-6)) rot.push(`L3 die Güte folgt nicht dem Band der Übung: Steigung ${aus.uebung.steigung.toFixed(4)} gegen α/(1−α) ${Number.isFinite(soll) ? soll.toFixed(4) : "— (kein Band je Kunst)"} — Täter: stamm LEBENSLAUF.uebung.alpha · _bewohnerLauf`); // prettier-ignore
    // L4 die Tracht des Tags
    const tuch = Object.keys(K.CLOTH_COLORS);
    const w0 = { season: st.season, phase: st.seasonPhase, w: st.weather, wt: st.weatherTransition };
    const lagen = (jz, w) => {
        r.setSeason(jz);
        [st.weather, st.weatherTransition] = [w, null];
        const E = Object.keys(FC.EPOCHEN);
        return E.filter((e) => SATZ_LAGEN.includes(r._bewohnerTracht({ topColor: "white", bottomColor: "white", shoeColor: "white" }, FC.EPOCHEN[e].tracht, tuch, { x: dorf[0], z: dorf[1] }).top)).length / E.length; // prettier-ignore
    };
    try {
        aus.lagen = { sommer: lagen("summer", "sunny"), winter: lagen("winter", "sunny"), regen: lagen("summer", "rainy"), gegen: lagen("summer", "sunny") }; // prettier-ignore
    } finally {
        r.setSeason(w0.season);
        Object.assign(st, { seasonPhase: w0.phase, weather: w0.w, weatherTransition: w0.wt });
    }
    const L = aus.lagen;
    if (!(L.winter > L.sommer)) rot.push(`L4 die Tracht liest das Wetter nicht: der Anteil der Lagen im Winter ${L.winter.toFixed(3)} gegen den Sommer ${L.sommer.toFixed(3)} am Dorf (Soll: darüber) — Täter: stamm _bewohnerTracht · koerper trachtDesTags`); // prettier-ignore
    else if (!(L.regen >= L.sommer) || L.gegen !== L.sommer) rot.push(`L4 die Tracht folgt dem Wetter nicht zurück: Regen ${L.regen.toFixed(3)}, der Sommer danach ${L.gegen.toFixed(3)} gegen ${L.sommer.toFixed(3)} — Täter: stamm _bewohnerTracht (das Merk der Tracht)`); // prettier-ignore
    // L5 der ferne Satz trägt jeden Namen
    const namen = typeof K.leibSatzNamen === "function" ? K.leibSatzNamen() : [];
    A._bewohnerStaendeListe = null;
    A._bewohnerStaende();
    const ohne = namen.filter((nm) => !A._bewohnerStaende().includes(nm)); // (stand-lebt: je Name STAND.zeilen × seiten Zeilen)
    aus.namen = namen.length;
    if (!namen.length || ohne.length) rot.push(`L5 der ferne Satz trägt die Namen des Satzes nicht: ${namen.length} Namen, ${ohne.length} ohne Zeile (${ohne.slice(0, 3).join(", ")}) — Täter: koerper leibSatzNamen · stamm _bewohnerStaende`); // prettier-ignore
    // L6 die Tat der Rolle liest den Satz
    const tat = [];
    let tatN = 0;
    for (const [ro, R] of Object.entries(K.TAGES_GESETZ.rollen)) {
        if (!R.tat) continue;
        tatN++;
        let stunde = null;
        for (let h = 0; h < 24 && stunde === null; h += 0.25) if (K.tagesPlan(1, ro, h, O, 0).akt === R.tat) stunde = h;
        if (stunde === null) continue;
        const gem = (k, krank) => r._bewohnerGemuet({ akt: R.tat, rolle: ro, krank, uebung: gut(k), leib: null }).haltung;
        const [m, l, kr] = [gem(1.05, false), gem(0.3, false), gem(1.05, true)];
        if (m !== l && kr !== m && JSON.stringify(profil(m)) !== JSON.stringify(profil(l))) tat.push(`${ro} ${R.tat} ${stunde} Uhr: ${m} ↔ ${l} · ${kr}`); // prettier-ignore
    }
    aus.tat = tat;
    if (!tatN || tat.length < tatN) rot.push(`L6 die Tat der Rolle liest den Satz nicht: ${tat.length} von ${tatN} Rollen mit Tat trennen Meister, Lehrling und Kranken am Ort ihrer Tat — Täter: koerper LEIB_SATZ.kunst · tagesHaltung · stamm _bewohnerGemuet`); // prettier-ignore
    // L7 der Leib zeigt sein Können (kunst-am-leib): je Kunst Meister (1,05) und Lehrling (0,3) über `_bewohnerGemuet` →
    // `_animateHumanoidRig` 3 Zyklen à 30 Hz; der Zug ist der Anteil des Tuns an der Schulter (das Rig mit ↔ ohne `leibStandTun`),
    // das Schwanken die Hüfte. Soll je Kunst: der Meister greift, der Lehrling seltener; die Streuung des Ausschlags (CV) des
    // Lehrlings ≥ 2× die des Meisters; der Meister greift in EINER Teilbewegung, der Lehrling in mehr; die Hüfte des Lehrlings
    // schwankt ≥ 1,5× — und der Gegenlauf ist gleich
    const guss = ctx.BAKERS_BY_KIND.koerper(K, "mensch", 1, 0, null);
    r._foundry = { recipes: { [A.KOERPER_HOST_RECIPE]: { fx: { motion: { presets: K.MOTION } } } } };
    const FPS = 30, N = Math.round(3 * K.STAND.zyklus * FPS); // prettier-ignore
    const mw = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
    const sdv = (a) => Math.sqrt(mw(a.map((x) => (x - mw(a)) ** 2)));
    const zeige = (akt, k, rolle = null) => {
        const gem = r._bewohnerGemuet({ akt, rolle, krank: false, uebung: gut(k), leib: null });
        const sig = [[], []], hz = [], roh = K.leibStandTun;
        K.leibGussGestellt(guss, (rig) => {
            for (let i = 0; i < N; i++) {
                r._animateHumanoidRig(rig, i / FPS, 0, false, false, gem);
                const mit = [rig.armL.shoulder.rotation.x, rig.armR.shoulder.rotation.x];
                hz.push(rig.hips.rotation.z);
                K.leibStandTun = () => null;
                try { r._animateHumanoidRig(rig, i / FPS, 0, false, false, gem); } finally { K.leibStandTun = roh; } // prettier-ignore
                sig[0].push(rig.armL.shoulder.rotation.x - mit[0]);
                sig[1].push(rig.armR.shoulder.rotation.x - mit[1]);
            }
        });
        const gipfel = [], teile = [];
        for (const d of sig) {
            const hoch = Math.max(1e-9, ...d), seg = []; // prettier-ignore
            for (let i = 0, an = null; i <= d.length; i++) {
                const oben = i < d.length && d[i] > 0.02 * hoch;
                if (oben && an === null) an = i;
                if (!oben && an !== null) ((an > 0 && i < d.length && seg.push([an, i])), (an = null)); // ein Zug, den der Rand schneidet, zählt nicht
            }
            const g = [];
            for (const [a, b] of seg) {
                let m = a, n = 0; // prettier-ignore
                for (let j = a; j < b; j++) if (d[j] > d[m]) m = j;
                for (let j = a + 1; j < b - 1; j++) if (d[j] > d[j - 1] && d[j] >= d[j + 1] && d[j] > 0.15 * d[m]) n++;
                g.push(d[m]);
                teile.push(n);
            }
            if (g.length) gipfel.push(g);
        }
        return { name: gem.haltung, zuege: gipfel.reduce((s, g) => s + g.length, 0), cv: mw(gipfel.map((g) => sdv(g) / mw(g))), teile: mw(teile), schwanken: sdv(hz), spur: JSON.stringify([sig, hz]) }; // prettier-ignore
    };
    // (kunst-am-leib 2: die Rolle ohne Haltung — die Wache, der Fahrer — steht an ihrem Werk neutral, die benannte Kunst ihres Leibs —
    // der Zweikampf, das Brett, der Hieb der Wache — trägt sie wie jeder: die besten Kämpfer der Stadt sind ihre Wachen)
    const kunst = [], tor = Object.keys(K.TAGES_GESETZ.rollen).filter((ro) => K.TAGES_GESETZ.rollen[ro].haltung === false); // prettier-ignore
    const faelle = [["arbeit", null], ["zweikampf", null], ["brett", null], ["hieb", null]];
    for (const ro of tor) for (const akt of ["zweikampf", "brett", "hieb"]) faelle.push([akt, ro]);
    let gleich = true;
    const leib = {}; // (kunst-am-leib 3) je Kunst der Leib des Meisters: der Grund seines Namens und seine Spur
    for (const [akt, ro] of faelle) {
        const [m, l] = [zeige(akt, 1.05, ro), zeige(akt, 0.3, ro)];
        if (!ro) leib[akt] = { grund: String(m.name).split(K.LEIB_SATZ.trenner)[0], spur: m.spur };
        gleich = gleich && zeige(akt, 0.3, ro).spur === l.spur;
        const f = (x) => x.toFixed(3);
        const z = `${akt}${ro ? " (" + ro + ")" : ""} ${m.name} ↔ ${l.name}: Züge ${m.zuege} ↔ ${l.zuege} · CV ${f(m.cv)} ↔ ${f(l.cv)} · Teile ${f(m.teile)} ↔ ${f(l.teile)} · Hüfte ${(1000 * m.schwanken).toFixed(2)} ↔ ${(1000 * l.schwanken).toFixed(2)} mrad`; // prettier-ignore
        kunst.push(z);
        if (!(m.zuege > 0 && l.zuege > 0 && l.zuege < m.zuege && l.cv >= 2 * m.cv && m.teile <= 1.05 && l.teile >= m.teile + 0.5 && l.schwanken >= 1.5 * m.schwanken)) rot.push(`L7 der Leib zeigt sein Können nicht: ${z} (Soll: beide greifen, der Lehrling seltener, CV ≥ 2×, Teile Meister ≤ 1,05 und Lehrling ≥ +0,5, Hüfte ≥ 1,5×) — Täter: koerper leibKunst · leibStandTun · leibTunWert · leibSatzProfil`); // prettier-ignore
    }
    // drei Künste, drei Leiber: Werk, Zweikampf und Brett tragen je ihr eigenes Profil und ihre eigene Spur — sonst trennt der Blick
    // am Blindpaar zwei Künste nicht (der Meister der OMEN, kunst#1 am Bündel-Kopf 08098b8f: handwerk und brett „pwalk ↔ pwalk“)
    const drei = ["arbeit", "zweikampf", "brett"].map((a) => leib[a] || { grund: null, spur: a });
    aus.leiber = drei.map((x, i) => `${["arbeit", "zweikampf", "brett"][i]} ${x.grund}`).join(" · ");
    if (new Set(drei.map((x) => x.grund)).size < 3 || new Set(drei.map((x) => x.spur)).size < 3) rot.push(`L7 der Leib zeigt sein Können nicht als drei Künste: ${aus.leiber} — zwei Künste tragen denselben Leib — Täter: koerper TAGES_GESETZ.haltung · MOTION · STAND.tun`); // prettier-ignore
    // (kunst-am-leib 3, Post des Koordinators 18:10) DAS STANDBILD: der blinde Prüfer sieht EIN Bild, nicht den Takt. Je Kunst an 20
    // Phasen (fest gelost über 3 Zyklen) die Winkel des Leibs der Welt (Guss + `_animateHumanoidRig`, die Wurzel der Hüfte mit) —
    // Rumpf (Becken → Mitte der Schultern gegen das Lot), Blick unter der Waagrechten, Schultern gegen das Lot, Ellbogen, Knie, die
    // rechte Hand über dem Becken. Ein Merkmal ZÄHLT, wenn |Meister − Lehrling| an ≥ 80 % der Phasen über seiner Streuung liegt (die
    // größere SD der Phase von beiden) UND über der Schwelle des Sichtbaren (5° · 5 cm, ANGENOMMEN — die kleinste Zahl der Quelle,
    // Takayasu 2019, sind 7°); eine Phase ist trennbar, wenn ein zählendes Merkmal dort darüber liegt. Soll: ≥ 16 von 20 je Kunst.
    {
        const qM = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; // prettier-ignore
        const qR = (q, v) => qM(qM(q, [v[0], v[1], v[2], 0]), [-q[0], -q[1], -q[2], q[3]]).slice(0, 3);
        const lage = (J, nm) => { let p = [0, 0, 0]; for (let j = J[nm]; j; j = J[j.parent]) { p = qR(j.quat, p.map((x, i) => x * j.scale[i])); p = p.map((x, i) => x + j.pos[i]); } return p; }; // prettier-ignore
        const sub = (a, b) => a.map((v, i) => v - b[i]), mit = (a, b) => a.map((v, i) => (v + b[i]) / 2); // prettier-ignore
        const wk = (a, b) => (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))))) * 180) / Math.PI; // prettier-ignore
        const J0 = Object.fromEntries(K.leibGussGestellt(guss, (rig) => K.leibRigNeutral(rig)).userData.__skelett.joints.map((j) => [j.name, j])); // prettier-ignore
        const cm = (100 * 1.8 * 0.83) / (lage(J0, "head")[1] - lage(J0, "ankle1")[1]);
        const bild = (gem, t) => {
            let hx = 0, hz = 0; // prettier-ignore
            const J = Object.fromEntries(K.leibGussGestellt(guss, (rig) => { r._animateHumanoidRig(rig, t, 0, false, false, gem); hx = rig.hips.rotation.x; hz = rig.hips.rotation.z; }).userData.__skelett.joints.map((j) => [j.name, j])); // prettier-ignore
            const P = {};
            for (const nm of ["mensch", "head", "eyeL", "eyeR", "arm1", "arm-1", "elbow1", "elbow-1", "hand1", "hand-1", "hip1", "hip-1", "knee1", "knee-1", "ankle1", "ankle-1"]) { let [x, y, z] = lage(J, nm); [y, z] = [y * Math.cos(hx) - z * Math.sin(hx), y * Math.sin(hx) + z * Math.cos(hx)]; [x, y] = [x * Math.cos(hz) - y * Math.sin(hz), x * Math.sin(hz) + y * Math.cos(hz)]; P[nm] = [x, y, z]; } // prettier-ignore
            const nase = mit(P.eyeL, P.eyeR), gl = (s) => 180 - wk(sub(P["arm" + s], P["elbow" + s]), sub(P["hand" + s], P["elbow" + s])), kn = (s) => 180 - wk(sub(P["hip" + s], P["knee" + s]), sub(P["ankle" + s], P["knee" + s])); // prettier-ignore
            return { rumpf: wk(sub(mit(P.arm1, P["arm-1"]), P.mensch), [0, 1, 0]), blick: Math.sign(P.head[1] - nase[1] || 1) * wk(sub(nase, P.head), [0, 0, 1]), schulterL: wk(sub(P.elbow1, P.arm1), [0, -1, 0]), schulterR: wk(sub(P["elbow-1"], P["arm-1"]), [0, -1, 0]), ellbogenL: gl("1"), ellbogenR: gl("-1"), knieL: kn("1"), knieR: kn("-1"), handCm: cm * (P["hand-1"][1] - P.mensch[1]) }; // prettier-ignore
        };
        let los = 12345;
        const PH = [...Array(20)].map(() => ((los = (los * 1103515245 + 12345) % 2147483648) / 2147483648) * 3 * K.STAND.zyklus);
        aus.standbild = [];
        for (const akt of ["arbeit", "zweikampf", "brett"]) {
            const [WM, WL] = [1.05, 0.3].map((k) => { const gem = r._bewohnerGemuet({ akt, rolle: null, krank: false, uebung: gut(k), leib: null }); return PH.map((t) => bild(gem, t)); }); // prettier-ignore
            const je = PH.map(() => false), zaehlt = [];
            for (const n of Object.keys(WM[0])) {
                const m = WM.map((x) => x[n]), l = WL.map((x) => x[n]), s = Math.max(sdv(m), sdv(l), 5); // die Schwelle: 5° je Winkel, 5 cm die Hand
                const ueber = m.map((x, i) => Math.abs(x - l[i]) > s);
                if (ueber.filter(Boolean).length >= 16) (zaehlt.push(`${n} ${(mw(l) - mw(m)).toFixed(1)}${n === "handCm" ? " cm" : "°"}`), ueber.forEach((u, i) => u && (je[i] = true))); // prettier-ignore
            }
            const n = je.filter(Boolean).length;
            aus.standbild.push(`${akt} ${n} von 20 [${zaehlt.join(" · ") || "kein Merkmal"}]`);
            if (n < 16) rot.push(`L7 der Leib zeigt sein Können nicht im Standbild: ${akt} trennbar an ${n} von 20 Phasen [${zaehlt.join(" · ") || "kein Merkmal über Streuung und Schwelle"}] (Soll ≥ 16) — Täter: koerper LEIB_SATZ.koennen.pose · leibSatzProfil`); // prettier-ignore
        }
    }
    const posten = [];
    for (const ro of tor) for (const k of [1.05, 0.3]) for (const krank of [false, true]) { const h = r._bewohnerGemuet({ akt: "arbeit", rolle: ro, krank, uebung: gut(k), leib: null }).haltung; if (h !== (krank ? "idle" + K.LEIB_SATZ.trenner + "krank" : null)) posten.push(`${ro} ${k}${krank ? " krank" : ""}: ${h}`); } // prettier-ignore
    aus.posten = `${tor.length} Rollen ohne Haltung am Werk, ${posten.length} nicht neutral`;
    if (!tor.length || posten.length) rot.push(`L7 der Leib zeigt sein Können nicht, wo er soll: die Rolle ohne Haltung steht am Werk nicht neutral — ${posten.slice(0, 3).join(" · ") || "keine Rolle ohne Haltung"} — Täter: koerper tagesHaltung`); // prettier-ignore
    if (!gleich) rot.push("L7 der Leib zeigt sein Können nicht im Gegenlauf gleich: dieselbe Uhr, derselbe Name, eine andere Spur — Täter: koerper leibTunKunst (Math.random?)"); // prettier-ignore
    aus.kunst = kunst;
    // L8 der Leib trägt seinen Zustand
    const LL = A.LEIB_LAUF, BE = ["hof", ...Object.keys(K.LEIB_SATZ.handlung)]; // prettier-ignore
    const S8 = { plan: { seed: 4711, slots: [], name: "leib", jahr: 1500 }, liste: [], wirt: r };
    const z8 = { hof: [0, 0], werk: [0, 0], erw: 0, ersatz: 0, last: 0, einkauf: 0, zustand: 0, liest: 0, fehl: [] };
    for (let i = 0; i < 6000; i++) {
        const beruf = BE[i % BE.length], akt = i % 5 === 0 ? "einkauf" : "weg"; // prettier-ignore
        const b8 = { seed: `4711:${i}:0`, same: Math.imul(i + 1, 2654435761) >>> 0, rolle: beruf, beruf, heim: i, orte: {}, epoche: { jahr: 1500, n: 2, rang: 0, name: "mittelalter" }, sied: S8, akt }; // prettier-ignore
        Object.defineProperties(b8, A.BEWOHNER_SATZ);
        z8.einkauf += akt === "einkauf";
        z8.last += !!b8.last;
        if (b8.alter >= LL.erwachsenJ) {
            const k = beruf === "hof" ? "hof" : "werk";
            [z8.erw, z8[k][0], z8[k][1], z8.ersatz] = [z8.erw + 1, z8[k][0] + 1, z8[k][1] + !!b8.wunde, z8.ersatz + !!b8.ersatzglied]; // prettier-ignore
        }
        const w = b8.ersatzglied ? "prothese" : b8.wunde && b8.wunde.glied === "bein" ? "hinkt" : b8.last ? K.LEIB_SATZ.baender.find((x) => x && K.LEIB_SATZ[x].art === b8.last.art) : null;
        if (!w || b8.krank) continue;
        z8.zustand++;
        const nm = K.tagesHaltung(akt, null, b8), sauber = { last: null, wunde: null, ersatzglied: null, krank: false }; // prettier-ignore
        if (K.LEIB_SATZ.baender[K.leibSatzBand(b8)] === w && K.leibSatzTempo(1.3, b8) < K.leibSatzTempo(1.3, sauber) && String(nm).split(K.LEIB_SATZ.trenner).includes(w)) z8.liest++; // prettier-ignore
        else if (z8.fehl.length < 3) z8.fehl.push(`${w}: ${nm}`);
    }
    const band = (n, k, p) => Math.abs(k / Math.max(1, n) - p) <= 3 * Math.sqrt((p * (1 - p)) / Math.max(1, n));
    aus.leib = { ...z8, wHof: z8.hof[1] / Math.max(1, z8.hof[0]), wWerk: z8.werk[1] / Math.max(1, z8.werk[0]), e: z8.ersatz / Math.max(1, z8.erw) }; // prettier-ignore
    if (!band(z8.hof[0], z8.hof[1], LL.wunde.anteil.hof) || !band(z8.werk[0], z8.werk[1], LL.wunde.anteil.werk) || !band(z8.erw, z8.ersatz, LL.ersatzglied.anteil) || z8.last !== z8.einkauf) rot.push(`L8 der Leib trägt seinen Zustand nicht: Wunde am Hof ${(100 * aus.leib.wHof).toFixed(1)} % (Band ${100 * LL.wunde.anteil.hof} %), am Werk ${(100 * aus.leib.wWerk).toFixed(1)} % (Band ${100 * LL.wunde.anteil.werk} %), Ersatzglied ${(100 * aus.leib.e).toFixed(2)} % (Band ${(100 * LL.ersatzglied.anteil).toFixed(2)} %), Last ${z8.last} bei ${z8.einkauf} Einkäufen — Täter: stamm _bewohnerLeibLauf · LEIB_LAUF · BEWOHNER_SATZ`); // prettier-ignore
    else if (!z8.zustand || z8.liest < z8.zustand) rot.push(`L8 der Leib trägt seinen Zustand nicht im Gang: ${z8.liest} von ${z8.zustand} Leibern mit Zustand gehen in seinem Band, langsamer und in seinem Namen [${z8.fehl.join(" · ")}] — Täter: koerper leibSatzBand · leibSatzTempo · tagesHaltung`); // prettier-ignore
    // L9 die Hand am Werk
    const werkN = new Map();
    for (const beruf of Object.keys(K.LEIB_SATZ.handlung)) {
        const nm = r._bewohnerGemuet({ akt: "arbeit", rolle: beruf, beruf, krank: false, uebung: gut(1.05), leib: null }).haltung;
        werkN.set(nm, JSON.stringify(profil(nm)));
    }
    const worte = new Set(Object.values(K.LEIB_SATZ.handlung)).size;
    const [idle, oben, spreiz] = [K.MOTION.idle, K.ARM_RUHE.spreizGrad[1], []];
    for (const nm of werkN.keys()) {
        const p = profil(nm), g = Math.max(...["armL", "armR"].map((k) => ((p[k] - idle[k]) * 180) / Math.PI)); // prettier-ignore
        if (g > oben) spreiz.push(`${nm} ${g.toFixed(0)}°`);
    }
    aus.werk = { namen: werkN.size, profile: new Set(werkN.values()).size, worte, spreiz: spreiz.length };
    if (spreiz.length) rot.push(`L9 die Hand am Werk spreizt den Arm über die Ruhe: ${spreiz.slice(0, 3).join(" · ")} > ${oben}° vom Lot (die A-Haltung der Menge, gate:mensch-anatomie haltung.band) — Täter: koerper LEIB_SATZ.werk (die Pose des Worts)`); // prettier-ignore
    if (werkN.size < 10 || aus.werk.profile < worte) rot.push(`L9 die Hand am Werk folgt dem Beruf nicht: ${werkN.size} Namen und ${aus.werk.profile} Profile am Werk über ${Object.keys(K.LEIB_SATZ.handlung).length} Berufe (Soll ≥ 10 Namen, je Wort der Handlung ein Profil: ${worte}) — Täter: koerper LEIB_SATZ.handlung · werk · tagesHaltung(satz.beruf) · leibSatzProfil`); // prettier-ignore
    // L10 die Last vor dem Leib (rollen-menge-2, Koordinator 2.12. 07:27: „der Träger kippt etwa 25° nach vorn — mit der Last vor dem
    // Bauch lehnt ein Mensch zurück, nicht vor“): je Wort der Last, deren Gestalt beide Hände greifen (stamm LEIB_LAUF.last.art.griff),
    // die Neigung des Rumpfs, die das Profil im Gang und im Stand nennt (spineX + bodyX, vor positiv) — Soll ≤ 0
    const LA = A.LEIB_LAUF.last.art, vorn = [];
    for (const w of K.LEIB_SATZ.baender) {
        const Z = w && K.LEIB_SATZ[w], G = Z && Z.feld === "last" && LA[Z.art]; // prettier-ignore
        if (!G || !["armL", "armR"].every((s) => G.griff.some((q) => q[0] === s))) continue;
        for (const grund of ["pwalk", "idle"]) {
            const p = profil(grund + K.LEIB_SATZ.trenner + w), neig = (((Number(p.spineX) || 0) + (Number(p.bodyX) || 0)) * 180) / Math.PI; // prettier-ignore
            vorn.push({ nm: grund + K.LEIB_SATZ.trenner + w, neig });
        }
    }
    aus.lastVorn = vorn;
    const kippt = vorn.filter((v) => v.neig > 0);
    if (!vorn.length || kippt.length) rot.push(`L10 die Last vor dem Leib kippt den Rumpf vor: ${vorn.length ? kippt.map((v) => `${v.nm} ${v.neig.toFixed(1)}°`).join(" · ") : "kein Wort der Last vor dem Leib"} (Soll ≤ 0° — die Last vor dem Bauch zieht den Schwerpunkt vor, der Rumpf lehnt zurück) — Täter: koerper LEIB_SATZ (die Pose des Worts der Last: spineX · bodyX)`); // prettier-ignore
    // L11 die Hand an der Last tut nichts (rollen-menge-2): die Seite ohne Schwung im Wort der Last hält (wie `leibSatzProfil`
    // `haelt`); die Arme des Tuns (`leibStandTun`) rühren sie nicht, und die freie tut, was der Grund ohne Last tut
    const anLast = [];
    for (const grund of Object.keys(K.STAND.tun))
        for (const w of K.LEIB_SATZ.baender) {
            const Z = w && K.LEIB_SATZ[w];
            if (!Z || Z.feld !== "last" || !K.leibStandTun(grund)) continue;
            const T = K.leibStandTun(grund + K.LEIB_SATZ.trenner + w), haelt = Z.schwung.map((x) => x === 0); // prettier-ignore
            for (let s = 0; s < 2; s++) {
                const tut = !!T && (T.seite == null || T.seite === s);
                if (haelt[s] === tut) anLast.push(`${grund}${K.LEIB_SATZ.trenner}${w} ${s ? "rechts" : "links"} ${haelt[s] ? "hält und tut" : "frei und ruht"}`);
            }
        }
    aus.tunAnLast = anLast;
    if (anLast.length) rot.push(`L11 die Hand an der Last tut das Tun des Stands: ${anLast.slice(0, 4).join(" · ")} (Soll: die Seite, die hält, ruht; die freie tut) — Täter: koerper leibStandTun (das Wort der Last, die Seite ohne Schwung)`); // prettier-ignore
    // L12 das Tun folgt dem Wort der Handlung (rollen-menge-2, Koordinator 2.12. 07:27 und 08:34: „der Mann bei x 810 spreizt beide
    // Arme ohne Grund“ — der Händler beim Ausrufen, `pwalk/ausrufen`): wo das Wort sein Tun nennt, trägt der Name am Werk dieses Tun
    const wortTun = [];
    for (const [w, W] of Object.entries(K.LEIB_SATZ.werk)) {
        if (!("tun" in W)) continue;
        const T = K.leibStandTun("pwalk" + K.LEIB_SATZ.trenner + w), soll = W.tun && K.STAND.arme[W.tun.arme]; // prettier-ignore
        const ok = soll ? !!T && T.je === soll.je && T.schulter === soll.schulter && (W.tun.seite == null ? T.seite == null : T.seite === W.tun.seite) : !T; // prettier-ignore
        wortTun.push({ w, ok, ist: T ? `${T.je}×${T.seite == null ? "beide" : T.seite ? "rechts" : "links"}` : "still" });
    }
    aus.wortTun = wortTun;
    const falsch = wortTun.filter((x) => !x.ok);
    if (!wortTun.length || falsch.length) rot.push(`L12 das Tun folgt dem Wort der Handlung nicht: ${wortTun.length ? falsch.map((x) => `pwalk/${x.w} ${x.ist}`).join(" · ") : "kein Wort nennt sein Tun"} (Soll: das Tun des Worts, LEIB_SATZ.werk[w].tun) — Täter: koerper leibStandTun (das Wort der Handlung)`); // prettier-ignore
    return { rot, ...aus };
}

// DER EINKAUF DES HAUSHALTS (tages-gesetz, koerper TAGES_GESETZ.einkauf · `tagesEinkaeufer` · `tagesPlan`; Leser: der Wirt
// `_einkaufAnlegen` · `_bewohnerSoll`, die Station mensch.menge.bild#2 um 8 Uhr am Markt): 1000 Samen eines Wohnhauses als
// Einkäufer seines Haushalts (orte.einkauf = der Markt) und dieselben ohne, je 0,02 h von 3 bis 14 Uhr. M1 der Einkäufer steht in
// der Marktzeit am Markt — sein Akt „einkauf“ beginnt ab der Öffnung `auf`, endet vor dem Schluss `schluss` und dauert dauerH je
// Erwachsenem seines Haushalts (orte.einkaufFuer 1–4) × morgenMal seines Zugs —, danach ist er daheim oder am Werk, und vor ihm stand er nie am Werk (kein Gang aus dem Werk:
// mensch.K2#2, der Schmied am Amboss um 10 Uhr); wer nicht einkauft, steht vor seinem Werk nie am Markt.
// M2 die Leute des Markts (`marktAuf`) stehen 0,05 h nach der Öffnung an ihrem Werk. M5 je Haushalt (500, je 1–6 Leute) genau
// EIN Einkäufer, nie ein Kind (ein Haus nur mit Kindern: keiner). Bis tages-gesetz ging jeder Mensch jeden Morgen über den
// Markt (morgenPlatzH 1 h). Täter (Selbsttest): „jederMorgen“ (jeder geht einkaufen, der Stand vor tages-gesetz) ·
// „ausWerk“ (der Einkäufer steht vor dem Markt am Werk: der Gang vom Werk zum Markt und zurück, der Stand vor heute) ·
// „spaeterMarkt“ (die Leute des Markts kommen mit dem Werk der Stadt) · „kindKauft“ (der Einkäufer ist ein Kind) ·
// „fuerSich“ (er kauft eine halbe Stunde, als kaufte er für sich allein: der Stand vor heute).
const EINKAUF_BASIS = { heim: { o: "heim" }, werk: { o: "werk" }, platz: { o: "platz" }, mahl: { o: "mahl" }, abend: { o: "abend" }, besuch: null };
const einkaufUrteil = (C, P = C.tagesPlan, E = C.tagesEinkaeufer) => {
    const K = C.TAGES_GESETZ.einkauf, B = EINKAUF_BASIS;
    const [mit, ohne] = [Object.assign({}, B, { einkauf: B.platz }), Object.assign({}, B, { einkauf: null })];
    let [n, fenster, danach, fremd, ausWerk] = [0, 0, 0, 0, 0];
    for (let s = 0; s < 1000; s++) {
        let [e0, e1, w0, w0o, amMarkt] = [null, null, null, null, false];
        const mitS = Object.assign({}, mit, { einkaufFuer: 1 + (s % 4) }),
            Z = C.TAGES_GESETZ.zuege[C.tagesZug(s)],
            dauer = K.dauerH * mitS.einkaufFuer * (Z.morgenMal != null ? Z.morgenMal : 1);
        for (let i = 150; i < 700; i++) {
            const h = i / 50,
                p = P(s, "wohnhaus", h, mitS),
                q = P(s, "wohnhaus", h, ohne);
            if (p.akt === "einkauf") [e0, e1] = [e0 == null ? h : e0, h + 0.02];
            if (w0 == null && p.akt === "arbeit") w0 = h;
            if (w0o == null && q.akt === "arbeit") w0o = h;
            if (w0o == null && q.ort === B.platz) amMarkt = true;
        }
        if (amMarkt) fremd++;
        if (e0 != null && w0 != null && w0 < e0) ausWerk++;
        n++;
        if (e0 != null && e0 >= K.auf - 0.021 && e1 <= K.schluss + 0.021 && Math.abs(e1 - e0 - dauer) <= 0.041) fenster++;
        const nach = e1 == null ? null : P(s, "wohnhaus", e1 + 0.05, mitS);
        if (nach && ((nach.ort === B.heim && nach.drinnen) || nach.ort === B.werk)) danach++;
    }
    // M2: die Leute des Markts an ihrem Werk, 0,05 h nach der Öffnung
    const R = C.TAGES_GESETZ.rollen,
        markt = Object.keys(R).filter((r) => R[r].marktAuf);
    let [mn, mDa] = [0, 0];
    for (const r of markt)
        for (let s = 0; s < 200; s++) {
            mn++;
            if (P(s, r, K.auf + 0.05, ohne).akt === "arbeit") mDa++;
        }
    // M5: je Haushalt ein Einkäufer, nie ein Kind
    const ROLLEN = ["wohnhaus", "kind", "wohnhaus", "kind", "schmiede", "haendler", "kind"];
    let [hn, einer, kind] = [0, 0, 0];
    for (let k = 0; k < 500; k++) {
        const gl = [];
        for (let i = 0; i < 1 + (k % 6); i++) gl.push({ same: (k * 7919 + i * 104729) >>> 0, rolle: ROLLEN[(k * 3 + i * 5) % ROLLEN.length] });
        const w = E(gl),
            erw = gl.some((g) => g.rolle !== "kind");
        hn++;
        if (erw ? w >= 0 && w < gl.length : w === -1) einer++;
        if (w >= 0 && gl[w].rolle === "kind") kind++;
    }
    return { n, fenster: n ? fenster / n : 0, danach: n ? danach / n : 0, fremd, ausWerk, markt: markt.join(" · "), mn, mDa: mn ? mDa / mn : 0, hn, einer, kind }; // prettier-ignore
};
const einkaufRot = (e) =>
    [
        e.n >= 1000 && e.fenster >= 0.99 && e.danach >= 0.99 && !e.fremd && !e.ausWerk ? null : `M1 der Einkauf liegt nicht in der Marktzeit: ${(100 * e.fenster).toFixed(1)} % der Einkäufer in ihr, ${(100 * e.danach).toFixed(1)} % danach daheim oder am Werk (Soll ≥ 99 %), ${e.ausWerk} von ${e.n} vor dem Markt am Werk, ${e.fremd} von ${e.n} ohne Einkauf vor dem Werk am Markt (Soll 0 · 0)`, // prettier-ignore
        e.mn > 0 && e.mDa >= 0.95 ? null : `M2 die Leute des Markts stehen nicht ab der Öffnung: ${(100 * e.mDa).toFixed(1)} % von ${e.mn} (${e.markt}) an ihrem Werk 0,05 h nach der Öffnung (Soll ≥ 95 %)`, // prettier-ignore
        e.einer === e.hn && !e.kind ? null : `M5 der Haushalt trägt nicht genau einen Einkäufer: ${e.einer} von ${e.hn} Haushalten, ${e.kind} Kinder als Einkäufer (Soll alle · 0)`, // prettier-ignore
    ].filter(Boolean);
// die Täter: jeder geht einkaufen (der Stand vor tages-gesetz) · der Einkäufer kommt vom Werk · die Leute des Markts mit dem Werk
// der Stadt · das Kind kauft
const jederMorgenVon = (P) => (s, r, h, O) => P(s, r, h, O.einkauf ? O : Object.assign({}, O, { einkauf: O.platz }));
const ausWerkVon = (P) => (s, r, h, O) => (O.einkauf && h >= 6.5 && h < 7 ? { ort: O.werk, wo: "werk", akt: "arbeit", drinnen: false } : P(s, r, h, O));
const spaeterMarktVon = (C, P) => (s, r, h, O) => {
    const R = C.TAGES_GESETZ.rollen[r];
    return R && R.marktAuf && h < C.TAGES_GESETZ.einkauf.auf + 1 ? { ort: O.heim, wo: "heim", akt: "morgen", drinnen: true } : P(s, r, h, O);
};
const fuerSichVon = (P) => (s, r, h, O) => P(s, r, h, O.einkaufFuer ? Object.assign({}, O, { einkaufFuer: 1 }) : O);
const kindKauftVon = (E) => (gl) => (gl.some((g) => g.rolle === "kind") ? gl.findIndex((g) => g.rolle === "kind") : E(gl));
// DIE ANKUNFT ZUR STUNDE (menge-bild, koerper `tagesKette` · `tagesZiel`; Leser: der Wirt `_bewohnerSoll` — und über ihn die
// Wende und die Ankunft): 2000 Samen eines Wohnhauses mit Besuch, jeder Weg zwischen zwei Orten `gehH` Stunden — je Abschnitt
// mit Weg nennt das Ziel zur halben Gehzeit vor der Wende schon den neuen Ort (M3: der Aufbruch liegt um die Gehzeit davor),
// kein Aufbruch liegt vor der Ankunft am vorigen Ort, und das Ziel jeder Stunde ist ein Abschnitt der Kette; `eng` zählt die
// Abschnitte, deren Aufenthalt der Weg frisst. M4: kein Leser im Stamm liest den Plan mit eigener Uhr (`tagesPlan(` ohne die
// Kette). Täter (Selbsttest): „zurWende" (der Aufbruch zur Wende, der Stand vor menge-bild) · „eigeneUhr" (ein Leser des Plans).
const ANKUNFT_ORTE = { heim: { o: "heim" }, werk: { o: "werk" }, platz: { o: "platz" }, mahl: { o: "mahl" }, abend: { o: "abend" }, besuch: { o: "besuch" } };
const ankunftUrteil = (C, gehH, mutante = null) => {
    const geh = (von, nach) => (von === nach ? 0 : gehH);
    let [n, frueh, monoton, eng, ohneAbschnitt] = [0, 0, 0, 0, 0];
    for (let s = 0; s < 2000; s++) {
        const K = C.tagesKette(s, "wohnhaus", ANKUNFT_ORTE, 0, false, mutante === "zurWende" ? () => 0 : geh);
        eng += K.eng;
        const L = K.kette;
        let ank = 0;
        for (let i = 1; i < L.length; i++) {
            const g = L[i - 1].p.ort !== L[i].p.ort ? gehH : 0;
            if (L[i].auf < ank - 1e-9) monoton++;
            ank = L[i].auf + g;
        }
        // je Wende mit Weg, deren Aufenthalt davor die ganze Gehzeit trägt: zur halben Gehzeit vor der Wende ist der neue Ort das Ziel
        const T = C.tagesKette(s, "wohnhaus", ANKUNFT_ORTE, 0, false, () => 0).kette;
        for (let i = 2; i < T.length - 1; i++) {
            if (T[i - 1].p.ort === T[i].p.ort || T[i].auf - T[i - 1].auf < 2 * gehH) continue;
            n++;
            const h = (((T[i].auf - gehH / 2 + K.A + K.v) % 24) + 24) % 24;
            const z = C.tagesZiel(K, h);
            if (z.ort === T[i].p.ort) frueh++;
            if (!L.some((e) => e.p === z)) ohneAbschnitt++;
        }
    }
    return { n, frueh: n ? frueh / n : 0, monoton, eng, ohneAbschnitt };
};
// M4: wer im Stamm liest den Plan der Stunde selbst (der EINE Leser ist die Kette, `tagesZiel`)
const eigeneUhr = (texte) => {
    const wer = [];
    for (const [datei, t] of texte) t.split("\n").forEach((z, i) => /\btagesPlan\(/.test(z) && !/^\s*\/\//.test(z) && wer.push(`${datei}:${i + 1}`));
    return wer;
};
const stammTexte = () => {
    const fs = require("fs"), path = require("path");
    const d = path.join(__dirname, "..", "stamm");
    return fs.readdirSync(d).filter((n) => n.endsWith(".js")).map((n) => [`stamm/${n}`, fs.readFileSync(path.join(d, n), "utf8")]);
};

// TEIL M — DIE MÜHLE (Meisterkarte 2 mensch.wirtschaft.energie#2; fachwerk MUEHLE_GESETZ · muehleTrieb · muehlenFuer, koerper
// MEHL_GESETZ · mehlbodenHalter · mehlbodenMahlen): M1 in der Flaute steht sie (Wind unter Beaufort 3 · Abfluss unter qMin → ω 0),
// M2 der Wind trägt sie nach Betz (P ∝ v³ zwischen Anlauf und Nenn-Wind, ±1 %; λ = ωR/v im Band 1–3 der Holländer; 15–20 U/min
// bei 6,7 m/s), M3 der Mahlgang im Band 150–250 kg/h bei 6,7 m/s (Kansas 1877), M4 das Mehl des Orts: 24 h Flaute leeren den
// Boden um das Mahl seiner Leute (Δ < 0, nichts gemahlen), 24 h Wind füllen ihn (Δ > 0), M5 der Wirt: kein Rad dreht im Leerlauf
// ohne Trieb (die Rad-Rolle des Leibs liest keine Uhr — bis energie#2 drehte jedes ruhende Rad t · 0,7, die Mühle im Sturm wie in
// der Flaute). Leser: der Wirt (`_muehlenSetzen`, `_muehleTrieb`, `_muehleWinkel`, `_mehlImOrt`) und die Station energie S2.
function muehleUrteil(KC, FC, mutante = null, texte = stammTexte()) {
    const rot = [];
    if (!FC || typeof FC.muehleTrieb !== "function" || !KC || typeof KC.mehlbodenMahlen !== "function")
        return { rot: ["M0 der Kern trägt keine Mühle (fachwerk muehleTrieb, koerper mehlbodenMahlen)", ...muehleLeerlauf(texte)] };
    const G = FC.MUEHLE_GESETZ;
    let trieb = (f, x) => FC.muehleTrieb(f, x, 9.81); // die Schwere der Erde (WELT_GESETZ_ERDE.schwere)
    if (mutante === "flauteDreht") trieb = (f, x) => { const t = FC.muehleTrieb(f, x, 9.81); return t.omega ? t : { omega: 0.4, leistungW: 0, mehlKgH: 0 }; }; // prettier-ignore
    if (mutante === "linear") trieb = (f, x) => { const t = FC.muehleTrieb(f, x, 9.81); return f === "wind" ? { ...t, leistungW: t.leistungW ? 1000 * x : 0 } : t; }; // prettier-ignore
    let mahlen = KC.mehlbodenMahlen;
    if (mutante === "mehlAusNichts") mahlen = (H, h, kg, e) => KC.mehlbodenMahlen(H, h, Math.max(kg, 40), e);
    const flaute = [trieb("wind", 0), trieb("wind", 3.3), trieb("wasser", G.wasser.qMin * 0.9)];
    if (flaute.some((t) => t.omega !== 0 || t.mehlKgH !== 0)) rot.push(`M1 in der Flaute dreht die Mühle: ω ${flaute.map((t) => t.omega.toFixed(3)).join(" · ")} rad/s bei 0 · 3,3 m/s und Q/Q̄ ${(G.wasser.qMin * 0.9).toFixed(2)} (Soll 0)`); // prettier-ignore
    const [a, b] = [trieb("wind", 5), trieb("wind", 8)];
    const kubik = b.leistungW / Math.max(1e-9, a.leistungW) / Math.pow(8 / 5, 3);
    const ideal = trieb("wind", G.mahl.idealMS);
    const lambda = (ideal.omega * G.wind.rotorM) / G.mahl.idealMS, upm = (ideal.omega * 60) / (2 * Math.PI);
    if (!(Math.abs(kubik - 1) <= 0.01) || !(lambda >= 1 && lambda <= 3) || !(upm >= 15 && upm <= 20)) rot.push(`M2 der Wind trägt die Mühle nicht nach Betz: P(8)/P(5) ÷ (8/5)³ = ${kubik.toFixed(3)} (Soll 1 ± 1 %), λ ${lambda.toFixed(2)} (Soll 1–3), ${upm.toFixed(1)} U/min bei ${G.mahl.idealMS} m/s (Soll 15–20)`); // prettier-ignore
    if (!(ideal.mehlKgH >= 150 && ideal.mehlKgH <= 250)) rot.push(`M3 der Mahlgang mahlt ${ideal.mehlKgH.toFixed(0)} kg/h bei ${G.mahl.idealMS} m/s (Soll 150–250)`);
    const tag = (v) => { const H = KC.mehlbodenHalter(100, 1357); const n0 = H.n.mehl; for (let h = 100.25; h <= 124 + 1e-9; h += 0.25) mahlen(H, h, trieb("wind", v).mehlKgH, 1357); return { d: H.n.mehl - n0, her: H.her }; }; // prettier-ignore
    const [tf, tw] = [tag(2), tag(G.mahl.idealMS)];
    if (!(tf.d < 0 && tf.her === 0 && tw.d > 0)) rot.push(`M4 das Mehl des Orts folgt dem Wind nicht: 24 h Flaute Δ ${tf.d.toFixed(1)} kg (gemahlen ${tf.her.toFixed(1)}), 24 h Wind Δ ${tw.d.toFixed(1)} kg (Soll < 0 ohne Mahlen ↔ > 0)`); // prettier-ignore
    rot.push(...muehleLeerlauf(mutante === "leerlauf" ? [["stamm/koerper-leib.js", "                    applyJoint(c, b, r, moving ? walkPhase * 1.6 : t * 0.7);"]] : texte));
    return { rot, flaute: flaute.map((t) => t.omega), kubik, lambda, upm, kgH: ideal.mehlKgH, tf, tw };
}
// der Leser der Rad-Rolle: ein `applyJoint(…)`, das ruhend die Uhr `t` dreht (`moving ? walkPhase · 1,6 : t · 0,7`), ist der
// Leerlauf ohne Trieb
function muehleLeerlauf(texte) {
    const aus = [];
    for (const [f, txt] of texte) for (const z of txt.split("\n")) if (/applyJoint\(.*walkPhase \* 1\.6 : t \* 0\.7\)/.test(z)) aus.push(`M5 das Rad dreht im Leerlauf ohne Trieb: ${f} „${z.trim()}“ (Soll: der Winkel aus Wind oder Abfluss, \`_muehleWinkel\`)`); // prettier-ignore
    return aus;
}

// TEIL S — DER STOSS IM GANG (physik.K5, koerper-core `leibStossLesen` · `leibStossSchritt`): der Leib geht (vor, 4,5 m/s,
// Bein 0,85 m) auf ebenem Grund im EINEN Bewegungs-Takt (`leibPlan` → Lage += v·dt → `leibLandung`, die Folge des Wirts), nach
// 1,5 s wirken 200 N × 0,2 s quer (Δv = F·dt/m je Takt in die Geschwindigkeit, zwischen Kontakt und Plan — wie der Stoß eines
// Tiers, `_spielerStoss`, oder die Probe der Station physik.K5#1). Gegen dieselbe Bahn ohne Stoß: S1 der Stoß kommt im
// Schwerpunkt an (die Wurzel quer ≥ ½ Δv am Ende des Stoßes), S2 der Ausfallschritt (ein Fuß des Stoß-Zustands ≥ 0,1 m in
// Stoß-Richtung, in beiden Richtungen), S3 die Erholung (die Wurzel quer ≤ 5 cm/s gegen die Bahn ab ≤ 1,5 s), S4 die doppelte
// Masse halbiert den Schritt (≤ 0,8 ×), S5 ein Hauch (20 N) fängt der Knöchel (kein Schritt), S6 ein Versetzen des Leibs (Lage
// springt, eine neue Geschwindigkeit) trägt keinen Stoß, S7 ein Halt am Ort (Geschwindigkeit 0, die Bühne, die den Leib stellt) auch
// nicht: kein Stoß-Zustand, der Plan fährt den Gang wie ohne Stoß (an z171 ROT: der Halt galt als Stoß rückwärts, die
// Gamepad-Verben gingen gebremst). Bis w5-physik-k5 zog der Antrieb (kAcc 40/s) jeden Stoß in 25 ms auf das Ziel
// des Gangs: der Leib wich 0,008 m. Leser: der Wirt (`_loopPlayerMovement` → leibPlan, `_stepCharacter` → leibLandung) und das
// Körper-Studio (playSchritt). Täter (Selbsttest): der Leib ohne Bein (der Antrieb schluckt den Stoß), kein Ausfallschritt, die
// Wache des Versetzens blind, der Halt als Stoß gelesen.
function stossLauf(C, { kraft = 200, richtung = 1, masse = 89, beinM = 0.85, eingriff = null, mutante = null } = {}) {
    const L = C.leibZustand();
    const K = { tempo: 4.5, gehTempo: 4.5, hang: 1, rittKAcc: null, rittKBrake: null, lage: [0, 0, 0], beinM, g: 9.81 };
    const [p, v] = [K.lage, L.playerVel];
    const bahn = [];
    let ausfall = 0, schritte = 0, versetzt = false;
    for (let k = 0; k < 270; k++) {
        if (kraft && k >= 90 && k < 102) v.setValue(v.x() + (richtung * kraft) / 60 / masse, 0, v.z());
        if (eingriff && k === 150) {
            if (eingriff === "versetzen") p[0] += 40;
            v.setValue(eingriff === "halt" ? +(mutante === "halt") / 1e3 : 0.7, 0, 0);
            if (mutante === "versatz") L._stossLage = [p[0], p[2]];
        }
        C.leibRichtung(L, 0, 1, 0);
        C.leibPlan(L, { vor: 1, quer: 0 }, K, k / 60, 1 / 60);
        const B = L.leibStoss;
        if (B && mutante === "ohneSchritt") B.naechster = Infinity;
        if (B) for (const i of [0, 1]) ausfall = Math.max(ausfall, richtung * C.leibStossFuss(B, i)[0]);
        if (B) [schritte, versetzt] = [Math.max(schritte, B.schritte), versetzt || (eingriff && k >= 150)];
        p[0] += v.x() / 60;
        p[2] += v.z() / 60;
        C.leibLandung(L, true, false, k / 60);
        bahn.push(richtung * p[0]);
    }
    return { bahn, ausfall, schritte, versetzt };
}
// S8 — DER STOSS JENSEITS DER SCHRITT-WEITE (aus dem Stand, dv in EINEM Takt: die Druckwelle, `_druckStoss` → `_spielerStoss`;
// 4,425 m/s ist der Stoß eines Fasses von 60,6 MJ in 1 m, same.physik.reaktion#2): ein Fuß stützt nur, solange das Bein ihn
// erreicht (schrittBein × Bein) — der Leib gewinnt höchstens den Fall bis dorthin (v² ≤ dv² + ω²·(weit + fuss)², 2 % Rand
// des Rechenschritts) und kommt zur Ruhe. Bis front-druckwelle schob der Fuß außer Reichweite weiter (ω²·(e − p) ohne
// Grenze): ab 3,5 m/s wuchs die Geschwindigkeit ohne Ende (im Spiel 282 m/s nach 3,6 s, 326 m Weg, GTX 1050). Täter
// (Selbsttest): der Fuß außer Reichweite schiebt. → { vmax, grenze, ruhe, weg }
function stossStand(C, dv, { beinM = 0.85, mutante = null } = {}) {
    const L = C.leibZustand();
    const K = { tempo: 4.5, gehTempo: 4.5, hang: 1, rittKAcc: null, rittKBrake: null, lage: [0, 0, 0], beinM, g: 9.81 };
    const [p, v, S] = [K.lage, L.playerVel, C.LEIB_STOSS];
    const [w, weit] = [Math.sqrt(K.g / beinM), S.schrittBein * beinM];
    let vmax = 0, ruhe = 1 / 0;
    for (let k = 0; k < 1800 && ruhe === 1 / 0 && Math.abs(p[0]) < 1e4; k++) {
        if (k === 30) v.setValue(dv, 0, 0);
        C.leibRichtung(L, 0, 0, 0);
        C.leibPlan(L, { vor: 0, quer: 0 }, K, k / 60, 1 / 60);
        const B = L.leibStoss;
        if (B && mutante === "ohneReich" && Math.hypot(B.e[0] - B.p[0], B.e[1] - B.p[1]) > weit) {
            const q = B.e[0] + B.d[0] / w - B.p[0];
            const a = (w * w * (B.e[0] - B.p[0] - Math.sign(q) * Math.min(Math.abs(q), S.fussM))) / 60;
            B.d[0] += a;
            v.setValue(v.x() + a, 0, 0);
        }
        p[0] += v.x() / 60;
        C.leibLandung(L, true, false, k / 60);
        vmax = Math.max(vmax, Math.abs(v.x()));
        if (k > 30 && !L.leibStoss && Math.abs(v.x()) < 0.02) ruhe = (k - 30) / 60;
    }
    return { dv, vmax, grenze: 1.02 * Math.hypot(dv, w * (weit + S.fussM)), ruhe, weg: p[0] };
}
function stossUrteil(C, mutante = null) {
    const beinM = mutante === "ohneBein" ? 0 : 0.85;
    const s = beinM ? [4.425, 7].map((dv) => stossStand(C, dv, { beinM, mutante })) : [];
    const lies = (o) => {
        const [P, B] = [o, { kraft: 0, richtung: o.richtung }].map((x) => stossLauf(C, Object.assign({ beinM, mutante }, x)));
        const q = P.bahn.map((x, k) => x - B.bahn[k]);
        const vq = (k) => (q[k] - q[k - 1]) * 60;
        let erholt = 1 / 0;
        for (let k = q.length - 1; k > 102 && Math.abs(vq(k)) <= 0.05; k--) erholt = (k - 90) / 60;
        return { ...P, vEnde: vq(101), erholt };
    };
    const [a, g, m, h] = [{}, { richtung: -1 }, { masse: 178 }, { kraft: 20 }].map(lies);
    const rot = [
        [a.vEnde >= 0.22, `S1 der Antrieb schluckt den Stoß (leibPlan): Wurzel ${a.vEnde.toFixed(3)} m/s`],
        [a.ausfall >= 0.1 && g.ausfall >= 0.1, `S2 kein Ausfallschritt (leibStossSchritt): ${a.ausfall.toFixed(3)} / ${g.ausfall.toFixed(3)} m`],
        [a.erholt <= 1.5, `S3 erholt ${a.erholt} s`],
        [m.ausfall > 0 && m.ausfall <= 0.8 * a.ausfall, `S4 die Masse ×2 zieht nicht: ${m.ausfall.toFixed(3)} m`],
        [!h.schritte, `S5 20 N: ${h.schritte} Schritte`],
        [!stossLauf(C, { kraft: 0, beinM, eingriff: "versetzen", mutante }).versetzt, "S6 das Versetzen trägt einen Stoß (leibStossLesen)"],
        [!stossLauf(C, { kraft: 0, beinM, eingriff: "halt", mutante }).versetzt, "S7 der Halt trägt einen Stoß (leibStossLesen)"],
        [s.every((x) => x.vmax <= x.grenze && x.ruhe < 1 / 0), `S8 der Fuß außer Reichweite schiebt (leibStossSchritt): ${s.map((x) => `${x.dv} m/s → ${x.vmax.toFixed(2)} m/s (Soll ≤ ${x.grenze.toFixed(2)}), Ruhe ${x.ruhe < 1 / 0 ? x.ruhe.toFixed(2) + " s" : "nie"}, Weg ${x.weg.toFixed(1)} m`).join(" · ")}`],
    ].filter(([ok]) => !ok).map(([, z]) => z);
    return { rot, a, m, s };
}

// TEIL B — DER BESTAND (Meisterkarte 2 mensch.wirtschaft markt S1 · handel S1; koerper BESTAND_GESETZ): eine Stadt im Kleinen in der
// Folge des Wirts (`_bestandTausch`, `_verkehrLieferAn`) über die Funktionen des Kerns — ein Acker (Kraut, ein Bauer), ein Stand
// (voll), ein Wagen (leer), der Spieler mit 5 Stein; Tag 3, 6 Uhr. B1 der Tausch: der Stand gibt 1 Kraut und nimmt 1 Stein, Kraut
// und Stein von Stand + Spieler bleiben je gleich (Soll: der Bestand des Händlers sinkt um 1); B2 der Bestand füllt sich nur aus
// Herstellung: der Stand steigt ohne Lieferung nie (je Stunde über zwei Tage), der Acker steigt nur in den Stunden seines Bauern
// (nachts 0); B3 die Lieferung: der Wagen lädt am Acker (> 0) und gibt dem Stand genau, was er trug; B4 ohne Lieferung ist der Stand
// binnen 24 h leer; B5 die Erhaltung: Σ Bestand am Ende − am Anfang = Herstellung − Verbrauch (die Bücher `her` · `ver`), auf 1e-9.
// Täter (Selbsttest): „der Bestand füllt sich ohne Herstellung" (der Stand wächst ohne Lieferung), „der Wagen fährt ohne Ladung" (die
// Ankunft am Acker lädt nichts), „der Tausch erzeugt Ware" (der Stand gibt, ohne zu verlieren). Leser: der Wirt (`_bestandAnlegen`,
// `_bestandTausch`, `_verkehrLieferung`, `_verkehrLieferAn`, `_bestandBild`).
function bestandUrteil(C0, mutante = null) {
    const C = Object.assign({}, C0);
    if (mutante === "ohneHerstellung") C.bestandAm = (H, h, w) => C0.bestandAm(H, h, w) + (H.art === "stand" && h > H.h ? (h - H.h) * 0.25 : 0);
    if (mutante === "ohneLadung") C.bestandAnkunft = (W, an, h) => (an.art === "werk" ? 0 : C0.bestandAnkunft(W, an, h));
    if (mutante === "erzeugt") C.bestandNimm = (H, w, m, h) => (C0.bestandFassen(H, h), Math.min(m, Math.floor(H.n[w] || 0)));
    const h0 = 3 * 24 + 6;
    const acker = C.bestandHalter("werk", "kraut", h0, 0, 12345, "wohnhaus", "feld");
    const stand = C.bestandHalter("stand", "kraut", h0, C.BESTAND_GESETZ.lager.stand, 777, "haendler", "haendler");
    const wagen = C.bestandHalter("wagen", "kraut", h0, 0);
    const spieler = { kraut: 0, stein: 5 };
    const summe = (w) => [acker, stand, wagen].reduce((a, H) => a + C.bestandAm(H, ht, w), 0) + (spieler[w] || 0);
    const rot = [];
    // B1 der Tausch (10 Uhr)
    let ht = h0 + 4;
    const [k0, s0, vor] = [summe("kraut"), summe("stein"), C.bestandAm(stand, ht)];
    const k = C.bestandNimm(stand, "kraut", 1, ht);
    spieler.kraut += k;
    if (k) [spieler.stein] = [spieler.stein - C.bestandGib(stand, "stein", 1, ht)];
    const sinkt = C.bestandAm(stand, ht) - vor;
    if (!(sinkt < 0)) rot.push(`B1 der Bestand des Händlers sinkt beim Tausch nicht (${sinkt})`);
    if (Math.abs(summe("kraut") - k0) > 1e-9 || Math.abs(summe("stein") - s0) > 1e-9)
        rot.push(`B1 der Tausch erzeugt Ware: Kraut ${k0} → ${summe("kraut")}, Stein ${s0} → ${summe("stein")}`);
    // B2 nur Herstellung füllt: der Stand steigt ohne Lieferung nie, der Acker nur in den Stunden seines Bauern
    let ohneHerstellung = 0;
    const fenster = C.tagesFenster(12345, "wohnhaus");
    const imFenster = (h) => fenster.some(([a, b]) => (h % 24) >= a && (h % 24) < b);
    for (let h = ht; h < ht + 48; h += 0.5) {
        ohneHerstellung = Math.max(ohneHerstellung, C.bestandAm(stand, h + 0.5) - C.bestandAm(stand, h));
        if (!imFenster(h) && !imFenster(h + 0.49)) ohneHerstellung = Math.max(ohneHerstellung, C.bestandAm(acker, h + 0.5) - C.bestandAm(acker, h));
    }
    if (!(ohneHerstellung <= 0)) rot.push(`B2 der Bestand füllt sich ohne Herstellung (+${ohneHerstellung.toFixed(3)} je halbe Stunde)`);
    // B3 die Lieferung (18 Uhr am Acker, 19 Uhr am Stand)
    ht = h0 + 12;
    const geladen = C.bestandAnkunft(wagen, acker, ht);
    ht = h0 + 13;
    const standVor = C.bestandAm(stand, ht);
    const abgeladen = -C.bestandAnkunft(wagen, stand, ht);
    if (!(geladen > 0)) rot.push(`B3 der Wagen fährt ohne Ladung (am Acker ${geladen} geladen, der Acker trug ${C.bestandAm(acker, h0 + 12).toFixed(2)})`);
    if (Math.abs(C.bestandAm(stand, ht) - standVor - abgeladen) > 1e-9 || abgeladen !== geladen)
        rot.push(`B3 der Stand erhält nicht, was der Wagen trug (${geladen} geladen, ${abgeladen} abgeladen)`);
    // B4 ohne Lieferung leer binnen der Tagesfrist
    const leer24 = C.bestandAm(stand, ht + 24);
    if (!(leer24 === 0)) rot.push(`B4 der Stand ist 24 h ohne Lieferung nicht leer (${leer24.toFixed(2)})`);
    // B5 die Erhaltung über alles: Σ Ende − Σ Anfang = Herstellung − Verbrauch
    const he = ht + 30;
    const anfang = C.BESTAND_GESETZ.lager.stand + 5; // Kraut am Stand + Stein beim Spieler
    for (const H of [acker, stand, wagen]) C.bestandFassen(H, he);
    const ende = [acker, stand, wagen].reduce((a, H) => a + Object.values(H.n).reduce((x, y) => x + y, 0), 0) + spieler.kraut + spieler.stein;
    const buch = [acker, stand, wagen].reduce((a, H) => a + H.her - H.ver, 0);
    if (Math.abs(ende - anfang - buch) > 1e-9) rot.push(`B5 die Erhaltung bricht: Ende − Anfang ${(ende - anfang).toFixed(4)} ≠ Herstellung − Verbrauch ${buch.toFixed(4)}`);
    return { rot, sinkt, ohneHerstellung, geladen, abgeladen, leer24, her: acker.her, ver: stand.ver };
}

// TEIL C — DIE ACKER-KETTE (Meisterkarte 2 mensch.nahrung strom S1 · frucht S1 · hand S2; koerper `scheuneHalter` ·
// `scheuneFassen`, phyto ACKER_GESETZ · `ackerStand`): ein Hof mit zwei Äckern (Bauern, Same 12345 und 4242) und sechs Essern,
// fünf Tage Stunde für Stunde über die Scheune des Kerns (`scheuneFassen`, wie der Wirt sie ruft). C1 der Sägezahn: an jedem Tag
// steigt die Scheune (eine Ernte) und fällt sie (das Mahl), `ernten` ≥ 1 je Tag; C2 die Erhaltung: Σ Bestand von Äckern und
// Scheune am Ende − am Anfang = Herstellung − Verbrauch (die Bücher), auf 1e-9, und die Scheune bleibt in [0, Lager]; C3 die
// Frucht: über die Tage bis zur Ernte steigt die Höhe nie und reift die Farbe nie zurück, die Saat steht bei 0, die reife bei
// voller Reife, nach der Ernte die Stoppel; `ackerTage` liegt in [0, Jahr). Täter (Selbsttest): „die Scheune erntet nicht" (der
// Ruf legt nur den Verbrauch an), „die Ernte erzeugt Ware" (die Scheune bekommt, was das Werk nicht gab), „der Acker wächst nicht"
// (der Stand bleibt flach), „der Bestand steht dünn" (67 Halme/m² auf 0,3-m-Kämmen, der Stand bis getreide-feld), „der Acker liegt
// am Steilhang" (jedes Gefälle trägt). C4 liest phyto `ackerBestand`, C5 die Land-Klasse gelaende-core `ackerHangTraegt` über
// `ackerGefaelle` (dieselbe, mit der fachwerk `ortPlan` den Acker legt). Leser: der Wirt (`_scheuneAnlegen`,
// `_scheuneFassen`, `_bestandBild`, `_ackerKoerperTakt`, `_ackerHalme`, das Register der Äcker in `_stlWegeBuild`).
let reihenGesehen = null;
function ackerUrteil(C0, P0, mutante = null) {
    const C = Object.assign({}, C0);
    const P = Object.assign({}, P0);
    const LK = Object.assign({}, globalThis.__gelaendeCore);
    if (mutante === "ohneErnte") C.scheuneFassen = (S, w, h) => (C0.bestandFassen(S, h), 0);
    if (mutante === "erzeugt")
        C.scheuneFassen = (S, werke, h) => {
            const n = C0.scheuneFassen(S, werke, h);
            if (n) S.n[S.ware] = Math.min(S.cap, S.n[S.ware] + n);
            return n;
        };
    if (mutante === "flach") P.ackerStand = (t) => Object.assign({}, P0.ackerStand(t), { hoeheM: 0 });
    // die Täter des Bestands: der alte Stand (je 0,3-m-Kamm 30 Blätter je 1,5 m: 67 Halme/m²) und der Acker an jedem Hang
    if (mutante === "duenn") P.ackerBestand = () => ({ pflanzenM2: 22, halmeM2: 30 / (0.3 * 1.5), reiheM: 0.3, jeReiheM: 22 * 0.3 });
    if (mutante === "steil") LK.ackerHangTraegt = () => true;
    if (mutante === "phantom") C.tagesOrte = (plan, steht, wild) => C0.tagesOrte(plan, steht, wild);
    const rot = [];
    const h0 = 3 * 24;
    const werke = [12345, 4242].map((s) => C.bestandHalter("werk", "kraut", h0, 0, s, "wohnhaus", "feld"));
    const S = C.scheuneHalter("kraut", h0, 0, 6);
    const summe = (h) => werke.reduce((a, W) => a + C.bestandAm(W, h), 0) + C.bestandAm(S, h);
    const anfang = summe(h0);
    const tage = 5;
    let [steigt, faellt, raus] = [new Set(), new Set(), 0];
    let vor = C.bestandAm(S, h0);
    for (let h = h0 + 0.5; h <= h0 + 24 * tage; h += 0.5) {
        C.scheuneFassen(S, werke, h);
        const n = C.bestandAm(S, h);
        const d = Math.floor((h - 1e-9) / 24);
        if (n > vor + 1e-9) steigt.add(d);
        if (n < vor - 1e-9) faellt.add(d);
        if (n < -1e-9 || n > S.cap + 1e-9) raus++;
        vor = n;
    }
    // (am ersten Tag ist die Scheune vor der ersten Ernte leer: das Mahl fällt an den Tagen nach ihr)
    if (steigt.size < tage || faellt.size < tage - 1)
        rot.push(`C1 kein Sägezahn: die Scheune steigt an ${steigt.size}, fällt an ${faellt.size} von ${tage} Tagen (Ernten ${S.ernten})`);
    if (S.ernten < tage) rot.push(`C1 die Scheune erntet nicht: ${S.ernten} Ernten in ${tage} Tagen`);
    const he = h0 + 24 * tage;
    for (const W of werke) C.bestandFassen(W, he);
    const buch = [...werke, S].reduce((a, H) => a + H.her - H.ver, 0);
    if (Math.abs(summe(he) - anfang - buch) > 1e-9)
        rot.push(`C2 die Ernte erzeugt Ware: Ende − Anfang ${(summe(he) - anfang).toFixed(4)} ≠ Herstellung − Verbrauch ${buch.toFixed(4)}`);
    if (raus) rot.push(`C2 die Scheune verlässt ihr Lager in ${raus} Proben`);
    // C3 die Frucht nach dem Gesetz des Wuchses
    const G = P.ACKER_GESETZ.frucht;
    let [hoch, reif, zurueck] = [0, 0, 0];
    for (let t = 0; t < G.ernteTag; t++) {
        const a = P.ackerStand(t);
        if (a.hoeheM < hoch - 1e-9 && t <= G.stuetzen[G.stuetzen.length - 3][0]) zurueck++;
        if (a.reife < reif - 1e-9) zurueck++;
        [hoch, reif] = [Math.max(hoch, a.hoeheM), Math.max(reif, a.reife)];
    }
    const [saat, ernte, stoppel] = [P.ackerStand(0), P.ackerStand(G.ernteTag - 6), P.ackerStand(G.ernteTag + 1)];
    if (!(hoch >= 0.5) || zurueck || saat.hoeheM !== 0 || !(ernte.reife >= 0.95) || !stoppel.stoppel)
        rot.push(`C3 der Acker wächst nicht nach dem Gesetz: Höhe bis ${hoch.toFixed(2)} m, ${zurueck} Rückschritte, Saat ${saat.hoeheM} m, Reife zur Ernte ${ernte.reife}, Stoppel ${!!stoppel.stoppel}`);
    const jt = [0, 0.37, 0.99].map((ph) => P.ackerTage(ph, 365));
    if (jt.some((t) => !(t >= 0 && t < 365))) rot.push(`C3 die Tage seit der Saat liegen außerhalb des Jahrs: ${jt.join(", ")}`);
    // C4 DER BESTAND IN REIHEN (getreide-feld, frucht S1): die Halme je m² aus Saat × Feldaufgang × Bestockung im Band der
    // Ähren 500–750/m² (WUR NJAS 506–600; Oklahoma State PSS-2149 ≈ 650–750), die Drillreihe 10–17 cm (Drillsaat 12–15 cm)
    const BS = typeof P.ackerBestand === "function" ? P.ackerBestand() : null;
    if (!BS || !(BS.halmeM2 >= 500 && BS.halmeM2 <= 750) || !(BS.reiheM >= 0.1 && BS.reiheM <= 0.17))
        rot.push(`C4 der Bestand steht dünn: ${BS ? BS.halmeM2.toFixed(0) + " Halme/m² in Reihen zu " + BS.reiheM + " m" : "der Kern trägt keinen Bestand (phyto ackerBestand)"} (Band 500–750 Halme/m², Reihe 0,10–0,17 m)`);
    // C5 DER HANG, DEN EIN PFLUG TRÄGT: 10 % trägt einen Acker, 42 % (der Median am Messort dorf bis getreide-feld) nicht — gemessen
    // als Gefälle (`ackerGefaelle`) eines gedrehten Ackers 12 × 8 m auf einer Ebene dieser Neigung
    const ebene = (k) => (x, z) => 0.6 * k * x + 0.8 * k * z;
    const hangAn = (k) => LK.ackerHangTraegt(LK.ackerGefaelle(ebene(k), 40, -20, 6, 4, 0.7));
    const hang = typeof LK.ackerHangTraegt === "function" && typeof LK.ackerGefaelle === "function" ? [hangAn(0.1), hangAn(0.42)] : null;
    if (!hang || !hang[0] || hang[1]) rot.push(`C5 der Acker liegt am Steilhang: ${hang ? "10 % trägt " + hang[0] + ", 42 % trägt " + hang[1] : "der Kern trägt kein Hang-Maß (gelaende-core ackerHangTraegt · ackerGefaelle)"} (Soll: ≤ 18 % USDA-NRCS)`);
    // C6 KEIN ACKER OHNE LAGE (getreide-feld): ein Acker, den der Wirt verwirft (`_ackerLiegt` → `feldLiegt`: Land und Wuchs), ist
    // kein Ort der Bewohner — bis Vorprüfung 4 gingen sie zur Arbeit auf die 7 Äcker am Steilhang, die das Register nicht malte
    const fo = C.tagesOrte({ slots: [], felder: [{ cx: 40, cz: 0, ex: 8, ez: 5 }, { cx: -40, cz: 0, ex: 8, ez: 5 }] }, null, null, (j) => j === 0);
    const fl = fo.filter((o) => o.art === "feld").map((o) => o.feld);
    if (fl.length !== 1 || fl[0] !== 0) rot.push(`C6 die Bewohner arbeiten auf einem Acker, der nicht liegt: Orte der Äcker [${fl.join(", ")}] (Soll [0]: der Wirt verwirft Acker 1)`);
    // C7 DER LESER DER REIHEN TRENNT (getreide-feld, der Richter „Reihen im Bildspektrum ≥ 3σ“ der Station frucht S1): an Bildern in
    // Perspektive (Reihen zum Fluchtpunkt, stark und schwach unter Rauschen) liest scripts/lib/reihen-spektrum.cjs z ≥ 3, an Rauschen
    // und glatter Fläche z < 3 — das Urteil an diesen Bildern ist rein, es fährt einmal je Lauf. Täter „blind“: ein Leser, der überall
    // Reihen sieht
    const st = mutante === "blind" ? RS.selbsttest(() => ({ z: 99 }), true) : (reihenGesehen ??= RS.selbsttest(RS.reihenSpektrum, true));
    if (!st.ok) rot.push(`C7 der Leser der Reihen trennt nicht: ${st.je.map(([n, z, soll]) => n + " z " + z + " (Soll " + (soll ? "≥" : "<") + " 3)").join(" · ")}`);
    return { rot, ernten: S.ernten, steigt: steigt.size, faellt: faellt.size, voll: C.bestandAm(S, he), hoch, buch, halmeM2: BS ? BS.halmeM2 : 0, reiheM: BS ? BS.reiheM : 0, reihen: st.je };
}

// DAS KÖNNEN AUS DEM LEIB (mensch-zahlen, koerper `leibKoennen`; Meisterkarte 2 mensch.sport.koennen S1): K1 am Bezugs-Leib
// (START_PARAMS + KOENNEN_BEZUG) exakt 1; K2 je Achse des Leibs die Richtung — mehr Muskel-Ton läuft schneller, mehr Alter und
// mehr Masse langsamer, über ein Gitter der übrigen Dials; K3 die Höhe kürzt sich: gleich gebaut und verschieden hoch trägt die
// Froude-Einheit des Gangs (tetrapoda `tempoEinheit` am Bein ∝ Höhe) × `lauf` dasselbe Tempo (1e-9); K4 der Greis ohne
// Ton läuft höchstens 0,8 des jungen Athleten. K5 DER BEZUGS-LEIB IST DER ERWACHSENE MEDIAN (eine-huelle): er trägt die Mitte
// der Achsen, die das Genom rollt (Geschlecht, Gewicht, Muskel-Ton je 0,5), mit 30 J (der Regler `age`: 18–80 J), und über das
// Gitter dieser Achsen (9³, je Achse gleich verteilt wie der Wurf) liegt der Median von `lauf` mit 30 J bei 1 (± 0,01) — bis
// hier war der Bezug START_PARAMS (ein Mann von 27 J, Gewicht 0,35): der Median der Dreißigjährigen lief 0,908, die Stadt 0,87.
// Täter (Selbsttest): „ohne Können“ (der Stand vor dem Gesetz: jeder 1), „ohne Alter“, „ohne Masse“, „mit Höhe“ (die Höhe
// bleibt im Tempo), „Bezug Start“ (der Bezug vor eine-huelle). Leser: der Wirt (`_bewohnerGenome` → das Tempo des Gangs).
function koennenUrteil(C0, mutante = null) {
    const S = C0.START_PARAMS;
    const TC = globalThis.__tetrapodaCore;
    let K = C0.leibKoennen;
    if (mutante === "ohneKoennen") K = () => ({ kraft: 1, lauf: 1 });
    if (mutante === "ohneAlter") K = (d) => C0.leibKoennen(Object.assign({}, d, { age: S.age }));
    if (mutante === "ohneMasse") K = (d) => C0.leibKoennen(Object.assign({}, d, { mass: S.mass }));
    if (mutante === "mitHoehe") K = (d) => ((k) => ({ kraft: k.kraft * d.height, lauf: Math.sqrt(k.kraft * d.height) }))(C0.leibKoennen(d));
    if (mutante === "bezugStart") K = (d) => ((k) => ({ kraft: k, lauf: Math.sqrt(k) }))(C0.leibKoennen(d).kraft / C0.leibKoennen(S).kraft);
    const rot = [];
    const B = C0.KOENNEN_BEZUG;
    if (!B) rot.push("K1 der Kern trägt keinen Bezugs-Leib (KOENNEN_BEZUG)");
    const bezug = Object.assign({}, S, B || {});
    const kanon = K(bezug);
    if (!(kanon.kraft === 1 && kanon.lauf === 1)) rot.push(`K1 das Können des Bezugs-Leibs ist nicht 1 (kraft ${kanon.kraft}, lauf ${kanon.lauf})`);
    const bezugJ = 18 + 62 * bezug.age;
    if (!(Math.abs(bezugJ - 30) < 1e-9 && bezug.gender === 0.5 && bezug.mass === 0.5 && bezug.tone === 0.5 && bezug.height === S.height))
        rot.push(`K5 der Bezugs-Leib ist nicht die Mitte der Achsen mit 30 J (${bezugJ.toFixed(1)} J, Geschlecht ${bezug.gender}, Gewicht ${bezug.mass}, Ton ${bezug.tone}, Höhe ${bezug.height})`);
    const achse = Array.from({ length: 9 }, (_, i) => (i + 0.5) / 9);
    const L30 = [];
    for (const gender of achse) for (const mass of achse) for (const tone of achse) L30.push(K(Object.assign({}, S, { age: (30 - 18) / 62, gender, mass, tone })).lauf); // prettier-ignore
    const median30 = L30.sort((a, c) => a - c)[(L30.length - 1) >> 1];
    if (!(Math.abs(median30 - 1) <= 0.01)) rot.push(`K5 der Median der Bevölkerung mit 30 J läuft ${median30.toFixed(4)} des Bezugs (Gitter 9³ über Geschlecht, Gewicht, Muskel-Ton; Soll 1 ± 0,01)`);
    const stufen = [0, 0.5, 1];
    const gitter = [];
    for (const mass of stufen) for (const tone of stufen) for (const age of [0.05, 0.25, 0.5]) for (const gender of stufen) gitter.push(Object.assign({}, S, { mass, tone, age, gender })); // prettier-ignore
    const faellt = { tone: 0, age: 0, mass: 0 };
    for (const d of gitter)
        for (const [achse, hoch, richtung] of [["tone", 1, 1], ["age", 0.5, -1], ["mass", 1, -1]]) {
            if (d[achse] >= hoch) continue;
            const mehr = Object.assign({}, d, { [achse]: achse === "age" ? Math.min(0.5, d.age + 0.2) : d[achse] + 0.5 });
            if (!((K(mehr).lauf - K(d).lauf) * richtung > 0)) faellt[achse]++;
        }
    if (faellt.tone) rot.push(`K2 das Können folgt dem Muskel nicht (${faellt.tone} Gitter-Punkte)`);
    if (faellt.age) rot.push(`K2 das Können folgt dem Alter nicht (${faellt.age} Gitter-Punkte)`);
    if (faellt.mass) rot.push(`K2 das Können folgt der Masse nicht (${faellt.mass} Gitter-Punkte)`);
    const tempo = (d) => TC.tempoEinheit(0.9 * d.height) * K(d).lauf;
    const hoch = Object.assign({}, S, { height: 1.08, tone: 0.2, age: 0.4 });
    const klein = Object.assign({}, hoch, { height: 0.92 });
    const dH = Math.abs(tempo(hoch) / tempo(klein) - 1);
    if (!(dH < 1e-9)) rot.push(`K3 die Höhe bleibt im Tempo: gleich gebaut, 1,08 gegen 0,92 hoch, Tempo × ${(tempo(hoch) / tempo(klein)).toFixed(4)}`);
    const greis = K(Object.assign({}, S, { tone: 0.1, age: 0.5 })).lauf / K(Object.assign({}, S, { tone: 0.9, age: 0.05 })).lauf;
    if (!(greis <= 0.8)) rot.push(`K4 der Greis läuft wie der Athlet (× ${greis.toFixed(3)}, Soll ≤ 0,8)`);
    const L = gitter.map((d) => K(d).lauf);
    return { rot, greis, min: Math.min(...L), max: Math.max(...L), median30, start: K(S).lauf };
}

// DIE VERBEN AUS DER GESTALT (nerv-bewegung; Meisterkarte 2 mensch.sport.koerper S1; koerper `leibVerben` · `VERB_TAFEL`): der Leib
// der START_PARAMS, wie der Wirt ihn liest (`leibWerte` über fx.bewegung — dieselben Getter, die `Gesetz("koerper:bewegung.*")`
// trägt), gegen das Profi-Band der Station k2-mensch-sport (die Eichung koerper fx.bewegung: Gehen 1,5 · Sprint 6,8 m/s · Sprung
// 0,53 m, je ± 10 %; Bohannon 1997 · Weyand 2000 · Samozino 2008). V1–V3 die drei Zahlen; V4 der Konsum: die Werte des Leibs SIND
// das Gesetz (kein Literal neben ihm); V5 der Sprint ist ein Punkt des Gangs (tetrapoda `gangSchritt` an der Gang-Zeile des
// Menschen: 2·Tastgrad·Φ = 1 — die Kraft der Beine trägt den Schritt, der Fuß gleitet nie); V6 die Masse kürzt sich (der Abdruck
// eines Leibs von 55–110 kg ist seine Sprungkraft, ± 1e-9 — kein Bezugs-Literal); V7 die Verb-Tafel trägt elf Zeilen, die sechs am
// Gerät sind die Verben des Geräte-Gesetzes (VERB_GESETZ), Gehen und Sprint tragen den Schwung (die zwei Enden der Gang-Pose), keine
// Zeile trägt Prosa (`ziele`/`kontakt` fielen in nerv-schwung: kein Leser steuerte sie, 0 von 11); V8 die Gang-Pose ist EINE Kurve
// auf der Froude-Achse (`leibSchwung`): am Gehen der Schwung des Gehens, am Sprint der des Sprints, dazwischen steigt das Knie
// stetig (kein Sprung über 40 % der Spanne je 1/40 des Tempos, heute 18 %), und die Enden liegen im Profi-Band (Novacheck 1998 · Perry 1992 · Mann & Herman 1985: Knie im Schwung Gehen 52–68°,
// Sprint ≥ 120°, Knie beim Aufsatz des Sprints im Gesetz 25–30° (die Welt trägt mit dem Stand-Lock 4° mehr: 30–40°), der Ellbogen des Sprints 80–100°). Täter (Selbsttest): „Literal" (die
// Eichung vom 17.07.: 1,15 · ×4,5 · 2,6), „refKg" (die Kraft am Bezugs-Leib 89 kg), „gleitet" (der Sprint als Vielfaches des
// Gehens), „Tafel" (fünf Zeilen), „Prosa" (eine Zeile trägt wieder Ziele), „Stufe" (die Pose springt am Wechsel vom Gehen zum Sprint). Leser: der Wirt (`computePlayerStats` → `_statsFromTags`, `_sprungKraft`) und das Körper-Studio.
const VERBEN_SOLL = { gehen: [1.5, 0.15], sprint: [6.8, 0.68], sprung: [0.53, 0.053] };
const VERBEN_TAETER = "koerper-core.js fx.bewegung (speed.base · sprintMul · jumpPower.base) · leibVerben · leibSprungKraft · VERB_TAFEL · leibSchwung";
function verbenUrteil(C0, mutante = null) {
    const rot = [];
    const S = C0.START_PARAMS;
    const ohneGesetz = typeof C0.leibVerben !== "function" || !C0.VERB_TAFEL;
    if (ohneGesetz) rot.push("V4 der Kern trägt kein Gesetz der Verben aus der Gestalt (koerper leibVerben · VERB_TAFEL)");
    const V = ohneGesetz ? null : C0.leibVerben();
    let werte = (d) => C0.leibWerte(d);
    let kraft = (jp, m) => C0.leibSprungKraft(jp, m);
    let tafel = C0.VERB_TAFEL || {};
    if (mutante === "Literal") werte = () => ({ speed: 1.15, sprintSpeed: 1.15 * 4.5, jumpPower: 2.6 });
    if (mutante === "refKg") kraft = (jp) => 89 * (9.81 + (jp * jp) / (2 * 0.4));
    if (mutante === "gleitet") werte = (d) => ((w) => Object.assign({}, w, { sprintSpeed: w.speed * 4.5 }))(C0.leibWerte(d));
    if (mutante === "Tafel") tafel = Object.fromEntries(Object.entries(C0.VERB_TAFEL).slice(0, 5));
    if (mutante === "Prosa") tafel = Object.assign({}, C0.VERB_TAFEL, { gehen: Object.assign({}, C0.VERB_TAFEL.gehen, { ziele: { vor: 1 }, kontakt: ["ferse"] }) });
    let schwung = (fr, lauf) => C0.leibSchwung(fr, lauf, {});
    if (mutante === "Stufe") schwung = (fr, lauf) => C0.leibSchwung(fr, lauf > 0.5 ? 1e6 : 0, {});
    const G = C0.LEIB.sprung.refG;
    const w = werte(S);
    const abdruck = (m) => C0.leibAbdruck(kraft(w.jumpPower, m), m, G);
    const h = abdruck(80.94) ** 2 / (2 * G);
    for (const [n, x, sp] of [["V1 Gehen", w.speed, "gehen"], ["V2 Sprint", w.sprintSpeed, "sprint"], ["V3 Sprung", h, "sprung"]]) {
        const [soll, tol] = VERBEN_SOLL[sp];
        if (!(Math.abs(x - soll) <= tol)) rot.push(`${n} ${x.toFixed(3)} verfehlt ${soll} ± ${tol}`);
    }
    if (ohneGesetz) return { rot, w, h, V };
    const B = C0.PRESETS.mensch.fx.bewegung;
    const nah = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
    if (!(nah(w.speed, V.gehen) && nah(w.sprintSpeed, V.sprint) && nah(w.jumpPower, V.abdruck) && nah(B.speed.base * B.sprintMul, V.sprint)))
        rot.push(`V4 die Werte des Leibs sind nicht das Gesetz (gehen ${w.speed.toFixed(4)}/${V.gehen.toFixed(4)}, sprint ${w.sprintSpeed.toFixed(4)}/${V.sprint.toFixed(4)}, Abdruck ${w.jumpPower.toFixed(4)}/${V.abdruck.toFixed(4)})`);
    const Z = Object.assign({}, B.gang, { g: G });
    const gs = globalThis.__tetrapodaCore.gangSchritt(w.sprintSpeed, V.beinM, Z, "galopp");
    const bilanz = 2 * gs.tast * V.kraft;
    if (!(Math.abs(bilanz - 1) <= 1e-6)) rot.push(`V5 der Sprint ist kein Punkt des Gangs (2·Tastgrad·Φ ${bilanz.toFixed(4)}, Soll 1: Tastgrad ${gs.tast.toFixed(4)}, Φ ${V.kraft.toFixed(3)})`);
    const ab = [55, 70, 80.94, 89, 110].map(abdruck);
    const spanne = Math.max(...ab) / Math.min(...ab) - 1;
    if (!(spanne <= 1e-9 && nah(ab[2], w.jumpPower))) rot.push(`V6 die Masse kürzt sich nicht (Abdruck 55–110 kg ${ab.map((x) => x.toFixed(3)).join("/")} gegen die Sprungkraft ${w.jumpPower.toFixed(3)})`);
    const zeilen = Object.entries(tafel);
    const geraet = zeilen.filter(([, z]) => z.geraet).map(([k]) => k).sort().join(",");
    const prosa = zeilen.filter(([, z]) => "ziele" in z || "kontakt" in z).map(([k]) => k);
    const FELDER = ["knie", "knieAufsatz", "aufsatz", "rumpf", "arm", "ellbogen"];
    const ohneSchwung = ["gehen", "sprint"].filter((k) => !(tafel[k] && tafel[k].schwung && FELDER.every((n) => Number.isFinite(tafel[k].schwung[n]))));
    if (zeilen.length !== 11 || prosa.length || ohneSchwung.length || geraet !== Object.keys(C0.VERB_GESETZ).sort().join(","))
        rot.push(`V7 die Verb-Tafel trägt ${zeilen.length} Zeilen (Soll 11), Prosa ohne Leser [${prosa.join(", ")}], ohne Schwung [${ohneSchwung.join(", ")}], am Gerät [${geraet}]`);
    // V8: die Kurve über die Froude-Achse (das Gang-Gesetz gibt fr und lauf, wie der Takt sie liest: tetrapoda gangSchritt)
    const TC = globalThis.__tetrapodaCore;
    const kurve = [];
    for (let i = 0; i <= 40; i++) {
        const v = 0.5 + ((V.sprint - 0.5) * i) / 40, g = TC.gangSchritt(v, V.beinM, Z, "galopp");
        kurve.push(schwung(g.fr, g.lauf));
    }
    const A = C0.VERB_TAFEL.gehen.schwung, Bs = C0.VERB_TAFEL.sprint.schwung, deg = (x) => (x * 180) / Math.PI;
    const gehK = schwung(TC.gangSchritt(V.gehen, V.beinM, Z, "galopp").fr, TC.gangSchritt(V.gehen, V.beinM, Z, "galopp").lauf), spK = kurve[kurve.length - 1];
    const sprungMax = Math.max(...kurve.slice(1).map((k, i) => Math.abs(k.knie - kurve[i].knie)));
    const faellt = kurve.slice(1).some((k, i) => k.knie < kurve[i].knie - 1e-12);
    const band = [["Knie im Schwung Gehen", deg(gehK.knie), 52, 68], ["Knie im Schwung Sprint", deg(spK.knie), 120, 140], ["Knie beim Aufsatz Sprint", deg(spK.knieAufsatz), 25, 30], ["Ellbogen Sprint", deg(spK.ellbogen), 80, 100]].filter(([, x, a, b]) => !(x >= a && x <= b));
    if (!nah(gehK.knie, A.knie) || !nah(spK.knie, Bs.knie) || faellt || sprungMax > 0.4 * (Bs.knie - A.knie) || band.length)
        rot.push(`V8 die Gang-Pose ist keine Kurve der Froude-Achse (Gehen ${deg(gehK.knie).toFixed(1)}°, Sprint ${deg(spK.knie).toFixed(1)}°, größter Sprung ${deg(sprungMax).toFixed(1)}°${faellt ? ", fällt" : ""}${band.map(([n, x, a, b]) => `, ${n} ${x.toFixed(1)}° außer ${a}–${b}`).join("")})`);
    return { rot, w, h, V, tast: gs.tast };
}

// TEIL D — DIE STOFFSTROM-KETTE (Meisterkarte 2 mensch.wirtschaft.stoffstrom#1; koerper `stoffstromHalter` · `stoffstromFassen`,
// schmiede `STOFFSTROM`): Erz → Barren → Werkzeug. Zwei Öfen (die Werke zweier Schmiede, Same 4242 und 12345), die Halde aus dem
// Samen 7, zwölf Hände; sieben Tage ab Tag 3, 6 Uhr, Stunde für Stunde über den Kern, wie der Wirt ihn ruft. D0 die Kette steht:
// der Kern trägt sie, und das Werk der Schmiede ist ihr Ofen (`herstellung.schmiede.aus` das Erz) — sonst schmilzt die Esse kein
// Erz; D1 die Halde schrumpft (nie steigt sie, an jedem Tag fällt sie, solange sie trägt); D2 Barren am Ofen ≥ 1 am Ende;
// D3 Werkzeug in der Hand ≥ 1; D4 die Erhaltung: Halde vorher − nachher = verhüttetes Erz (1e-9), das Eisen der Luppen = Erz ×
// Ausbeute, und es steckt ganz in Luppe + Barren · barrenKg + Anbruch + Werkzeug · werkzeugKg; D5 die Verhüttung erhält die Masse
// (Erz + Kohle = Eisen + Schlacke + CO₂, relativ 1e-12) und die Ausbeute ist ein Anteil des Erzes; D6 kein Eisen aus dem Nichts:
// ein Werk der Schmiede ohne Kette bleibt über einen Tag leer; D7 die Kette ist eine Funktion der Zeit: in 0,37-h-Rufen gelesen
// trägt sie dasselbe wie in Stunden-Rufen. Täter (Selbsttest): „die Esse schmilzt kein Erz" (der Kern ohne Kette, der Stand vor
// stoffstrom-kette: die Schmiede stellte 0,5 Eisen je Stunde aus dem Nichts her), „das Eisen entsteht aus dem Nichts" (das Werk
// stellt her), „die Kette erzeugt Eisen" (ein Barren ohne Luppe), „die Halde schrumpft nicht", „kein Werkzeug in der Hand", „die
// Verhüttung erzeugt Masse". Leser: der Wirt (`_stoffstromAnlegen`, `_stoffstromFassen`, `_stoffstromZensus`, `_stoffstromBild`).
// DER RENNOFEN BRENNT KOHLE (energie#1, schmiede `STOFFSTROM.feuer`): D8 ohne Brennstoff kein Barren — dieselbe Kette mit leerem
// Kohle-Stapel gießt über sieben Tage keinen Barren, keine Luppe, die Halde bleibt, der Ofen steht kalt; D9 der Stapel sinkt je
// Ofenreise um die Kohle ihres Erzes (Stapel vorher − nachher = verbrannt = Erz · kohleJeErz, je Reise > 0); D10 das Feuer trägt
// die Reduktion (Kohle je kg Erz ≥ ihr Kohlenstoff der Verhüttung) und seine Energie ist die Zeile der Kohle (Kohlenstoff × ΔfH
// CO₂). Täter: „Barren ohne Kohle" (der Ofen brennt ohne Stapel — der Stand vor rennofen: 34 Barren aus 941,7 kg Erz bei 0 kg
// Kohle), „der Stapel sinkt nicht".
// DAS WERKSTÜCK TRÄGT DIE HAND (Meisterkarte 2 mensch.sport.kunst#2, schmiede `gueteAnteil(…, hand)` · `handFehler`, koerper
// `stoffstromFassen` · `bestandHalter.koennen`): D11 die zwei Öfen tragen die Hände 0,55 (der Lehrling) und 1,4 (der Meister); jedes
// Werkzeug in der Hand trägt das Können seines Schmieds (je Stück eine der zwei Hände, beide geben), seine Güte ist die der Gestalt
// mal (1 − Fehler der Hand), und über ≥ 10 Stücke erklärt die Hand die Güte (R² ≥ 0,7, der Meister über dem Lehrling); das Band
// der Hand ist die Quelle (Birkmeyer 2013: der Fehler am Band der Guten 5,2 %, 14,5 % ↔ k 0,36). Täter: „die Güte ohne die Hand"
// (der Stand vor kunst#2: die Güte las Rezept und Prägung, R² 0), „das Stück vergisst seinen Schmied" (die Kette zählt nur).
function stoffstromUrteil(C0, S0, mutante = null) {
    const C = Object.assign({}, C0);
    const ST = S0 && S0.STOFFSTROM ? Object.assign({}, S0.STOFFSTROM) : null;
    const B = C0.BESTAND_GESETZ;
    const rot = [];
    if (mutante === "ohneKette") C.stoffstromHalter = undefined;
    if (mutante === "ausNichts")
        C.bestandHalter = (...a) => {
            const H = C0.bestandHalter(...a);
            if (H.art === "werk") H.rate = 0.5;
            return H;
        };
    if (mutante === "erzeugt")
        C.stoffstromFassen = (K, h) => {
            const n = C0.stoffstromFassen(K, h);
            if (n) C0.bestandGib(K.oefen[0], K.oefen[0].ware, 1, K.h);
            return n;
        };
    if (mutante === "haldeVoll")
        C.stoffstromFassen = (K, h) => {
            const n = C0.stoffstromFassen(K, h);
            K.haldeKg = K.halde0;
            return n;
        };
    if (mutante === "ohneHand") C.stoffstromHalter = (o, h, a, w, m, s, k) => C0.stoffstromHalter(o, h, a, w, 0, s, k);
    if (mutante === "ohneKohle")
        C.stoffstromFassen = (K, h) => {
            K.kohleKg = Infinity; // der Ofen brennt ohne Stapel
            return C0.stoffstromFassen(K, h);
        };
    if (mutante === "stapelVoll")
        C.stoffstromFassen = (K, h) => {
            const n = C0.stoffstromFassen(K, h);
            K.kohleKg = K.kohle0;
            return n;
        };
    if (mutante === "stueckOhneSchmied")
        C.stoffstromFassen = (K, h) => {
            const n = C0.stoffstromFassen(K, h);
            if (K.hand) K.hand.fill(1); // die Kette zählt Werkzeuge, ihr Schmied fällt
            return n;
        };
    const gueteAnteil = S0 && (mutante === "gueteOhneHand" ? (id, ov) => S0.gueteAnteil(id, ov) : S0.gueteAnteil);
    if (mutante === "bilanz" && ST)
        ST.verhuettung = (kg, erz) => Object.assign({}, S0.STOFFSTROM.verhuettung(kg, erz), { eisen: S0.STOFFSTROM.verhuettung(kg, erz).eisen * 1.1 });
    const h0 = 3 * 24 + 6;
    const ofen = (same) => C.bestandHalter("werk", "eisen", h0, 0, same, "schmiede", "schmiede");
    // D6 kein Eisen aus dem Nichts: das Werk der Schmiede allein, einen Tag
    const W0 = ofen(4242);
    const leer = C.bestandAm(W0, h0 + 24);
    if (leer > 1e-9) rot.push(`D6 das Eisen entsteht aus dem Nichts: das Werk der Schmiede trägt nach 24 h ohne Erz ${leer.toFixed(2)} Eisen (BESTAND_GESETZ.herstellung.schmiede.jeStunde ${B.herstellung.schmiede.jeStunde})`);
    // D0 die Kette steht
    const P = B.herstellung.schmiede;
    if (typeof C.stoffstromHalter !== "function" || typeof C.stoffstromFassen !== "function" || !ST || !P.aus || !B.stoffstrom) {
        rot.push(`D0 die Esse schmilzt kein Erz: keine Kette Erz → Barren → Werkzeug im Kern (koerper stoffstromHalter ${typeof C.stoffstromHalter}, schmiede STOFFSTROM ${!!ST}, herstellung.schmiede.aus ${P.aus || "—"}) — die Schmiede stellt ${P.jeStunde} Eisen je Stunde aus dem Nichts her, keine Halde, kein Barren`);
        return { rot };
    }
    // D5 die Verhüttung erhält die Masse
    const v = ST.verhuettung(100, ST.erz);
    const ein = v.erz + v.kohle;
    const aus = v.eisen + v.schlacke + v.co2;
    if (Math.abs(ein - aus) > 1e-12 * ein) rot.push(`D5 die Verhüttung erzeugt Masse: Erz + Kohle ${ein.toFixed(6)} kg ≠ Eisen + Schlacke + CO₂ ${aus.toFixed(6)} kg`);
    const ausbeute = ST.ausbeute(ST.erz);
    if (!(ausbeute > 0 && ausbeute < 1)) rot.push(`D5 die Ausbeute ${ausbeute} ist kein Anteil des Erzes`);
    const werkzeugKg = ST.werkEisen(ST.werkzeug);
    // D10 das Feuer trägt die Reduktion, seine Energie ist die Zeile der Kohle
    const F = typeof ST.feuer === "function" ? ST.feuer(1, ST.erz) : null;
    if (!F || !(F.kohle >= F.reduktion) || !(F.energie > 0))
        rot.push(`D10 das Feuer trägt die Reduktion nicht: Kohle je kg Erz ${F ? F.kohle : "—"} kg, ihr Kohlenstoff der Verhüttung ${F ? F.reduktion.toFixed(4) : "—"} kg, Energie ${F ? F.energie : "—"} J (schmiede STOFFSTROM.feuer)`);
    const kohleJeErz = F ? F.kohle : 0;
    const HAENDE = [0.55, 1.4];
    const lauf = (schritt, leer = false) => {
        const oefen = [ofen(4242), ofen(12345)];
        [oefen[0].koennen, oefen[1].koennen] = HAENDE; // der Lehrling und der Meister (D11)
        let K = null;
        try {
            K = C.stoffstromHalter(oefen, h0, ausbeute, werkzeugKg, 12, 7, kohleJeErz);
        } catch (e) {
            return { fehler: String((e && e.message) || e) };
        }
        if (leer) [K.kohleKg, K.kohle0] = [0, 0]; // der Gegenlauf: der Stapel am Ofen ist leer
        const tage = [], stapel = [];
        for (let h = h0 + schritt; h <= h0 + 7 * 24 + 1e-9; h += schritt) {
            C.stoffstromFassen(K, h);
            const d = Math.floor((h - h0 - 1e-9) / 24);
            tage[d] = K.haldeKg;
            stapel[d] = K.kohleKg;
        }
        C.stoffstromFassen(K, h0 + 7 * 24);
        return { K, oefen, tage, stapel };
    };
    const L = lauf(1);
    if (L.fehler) {
        rot.push(`D0 die Esse schmilzt kein Erz: der Kern legt keine Kette an (${L.fehler})`);
        return { rot };
    }
    const { K, oefen, tage, stapel } = L;
    const he = h0 + 7 * 24;
    // D1 die Halde schrumpft (an jedem Tag, solange sie trägt und der Stapel ein Feuer)
    let vor = K.halde0, stieg = 0, flach = 0;
    tage.forEach((x, d) => {
        if (x > vor + 1e-9) stieg++;
        if (x > vor - 1e-9 && vor > 1e-9 && (d ? stapel[d - 1] : K.kohle0) > 1e-9) flach++;
        vor = x;
    });
    if (stieg || flach || !(K.haldeKg < K.halde0))
        rot.push(`D1 die Halde schrumpft nicht: ${K.halde0.toFixed(1)} → ${K.haldeKg.toFixed(1)} kg, ${flach} Tage ohne Abbau, ${stieg} Tage steigend`);
    // D2 Barren am Ofen
    const barren = oefen.reduce((a, O) => a + C.bestandAm(O, he), 0);
    if (!(barren >= 1)) rot.push(`D2 kein Barren am Ofen: ${barren} Barren nach 7 Tagen (gegossen ${K.barren})`);
    // D3 Werkzeug in der Hand
    if (!(K.haende >= 1)) rot.push(`D3 kein Werkzeug in der Hand: ${K.haende} Hände tragen eines (geschmiedet ${K.werkzeug})`);
    // D4 die Erhaltung
    const G = B.stoffstrom;
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    const imEisen = sum(K.luppe) + barren * G.barrenKg + sum(K.anbruch) + K.werkzeug * K.werkzeugKg;
    const fertig = K.erz - sum(K.imOfen || []); // das Erz der beendeten Reisen (der Rest liegt im Schacht)
    if (Math.abs(K.halde0 - K.haldeKg - K.erz) > 1e-9 || Math.abs(K.eisen - fertig * K.ausbeute) > 1e-9 || Math.abs(imEisen - K.eisen) > 1e-9)
        rot.push(`D4 die Kette erzeugt Eisen: Halde ${(K.halde0 - K.haldeKg).toFixed(4)} kg ab, Erz ${K.erz.toFixed(4)} kg geladen (${fertig.toFixed(4)} verhüttet), Eisen der Luppen ${K.eisen.toFixed(4)} kg (Soll ${(fertig * K.ausbeute).toFixed(4)}), im Ofen, im Anbruch und in den Werkzeugen ${imEisen.toFixed(4)} kg`);
    // D9 der Stapel sinkt je Ofenreise
    const ab = K.kohle0 - K.kohleKg;
    if (!(K.reisen >= 1) || !(ab > 1e-9) || Math.abs(ab - K.kohle) > 1e-9 || Math.abs(K.kohle - K.erz * kohleJeErz) > 1e-9)
        rot.push(`D9 der Stapel sinkt nicht je Ofenreise: ${K.reisen} Reisen, Stapel ${(K.kohle0 || 0).toFixed(1)} → ${(K.kohleKg || 0).toFixed(1)} kg, verbrannt ${(K.kohle || 0).toFixed(3)} kg (Soll Erz ${K.erz.toFixed(3)} kg × ${kohleJeErz})`);
    // D8 ohne Brennstoff kein Barren: der Gegenlauf mit leerem Stapel
    const O = lauf(1, true);
    if (O.fehler || O.K.barren > 0 || O.K.eisen > 1e-9 || O.K.haldeKg < O.K.halde0 - 1e-9 || !(O.K.kalt > 0))
        rot.push(`D8 Barren ohne Kohle: mit leerem Stapel ${O.fehler || `${O.K.barren} Barren gegossen, ${O.K.eisen.toFixed(2)} kg Luppe, Halde ${O.K.halde0.toFixed(1)} → ${O.K.haldeKg.toFixed(1)} kg, ${(O.K.kalt || 0).toFixed(1)} h kalt`} — die Esse verhüttet ohne Feuer (koerper stoffstromFassen)`);
    // D7 die Kette ist eine Funktion der Zeit
    const M = lauf(0.37);
    const gleich = !M.fehler && Math.abs(M.K.haldeKg - K.haldeKg) < 1e-9 && Math.abs(M.K.kohleKg - K.kohleKg) < 1e-9 && M.K.reisen === K.reisen && M.K.werkzeug === K.werkzeug && M.K.haende === K.haende && M.K.barren === K.barren;
    if (!gleich) rot.push(`D7 die Kette hängt am Rufmuster: in 0,37-h-Rufen Halde ${M.K ? M.K.haldeKg.toFixed(3) : "—"} kg, ${M.K ? M.K.werkzeug : "—"} Werkzeuge gegen ${K.haldeKg.toFixed(3)} kg, ${K.werkzeug}`);
    // D11 das Werkstück trägt die Hand
    const st = (K.hand || []).map((k) => ({ k, g: typeof gueteAnteil === "function" ? gueteAnteil(ST.werkzeug, null, k) : null }));
    const xs = st.map((p) => p.k), ys = st.map((p) => p.g);
    const r2 = (() => {
        if (st.length < 3 || ys.some((y) => typeof y !== "number")) return 0;
        const mx = xs.reduce((a, x) => a + x, 0) / xs.length, my = ys.reduce((a, y) => a + y, 0) / ys.length;
        let [sxx, sxy, syy] = [0, 0, 0];
        for (let i = 0; i < st.length; i++) [sxx, sxy, syy] = [sxx + (xs[i] - mx) ** 2, sxy + (xs[i] - mx) * (ys[i] - my), syy + (ys[i] - my) ** 2];
        return sxx > 1e-12 && syy > 1e-12 ? (sxy * sxy) / (sxx * syy) : 0;
    })();
    const gVon = (k) => (st.find((p) => p.k === k) || {}).g;
    const [gL, gM] = HAENDE.map(gVon);
    const band = S0 && typeof S0.handFehler === "function" ? [S0.handFehler(1), S0.handFehler(0.36)] : [null, null];
    const hand = { stuecke: st.length, lehrling: st.filter((p) => p.k === HAENDE[0]).length, meister: st.filter((p) => p.k === HAENDE[1]).length, gL, gM, r2, band };
    if (st.length !== K.haende || st.length < 10 || !hand.lehrling || !hand.meister || st.some((p) => !HAENDE.includes(p.k)) || !(r2 >= 0.7) || !(gM > gL) || !(Math.abs(band[0] - 0.052) < 1e-9) || !(Math.abs(band[1] - 0.145) < 0.002))
        rot.push(`D11 das Werkstück trägt nicht die Hand: ${st.length} Stücke in ${K.haende} Händen (Lehrling ${hand.lehrling} · Meister ${hand.meister}), Güte ${gL == null ? "—" : gL.toFixed(4)} ↔ ${gM == null ? "—" : gM.toFixed(4)}, R² Güte ↔ Hand ${r2.toFixed(3)} (Soll ≥ 0,7 über ≥ 10), Fehler der Hand am Band der Guten ${band[0]} · bei k 0,36 ${band[1]} (Soll 0,052 · 0,145) — schmiede gueteAnteil(…, hand) · koerper stoffstromFassen`);
    return { rot, halde0: K.halde0, halde: K.haldeKg, barren, haende: K.haende, werkzeug: K.werkzeug, gegossen: K.barren, erz: K.erz, eisen: K.eisen, ausbeute, werkzeugKg, kohle0: K.kohle0, kohleKg: K.kohleKg, kohle: K.kohle, reisen: K.reisen, kalt: K.kalt, mj: F ? F.energie / 1e6 : 0, gegen: O.K ? O.K.barren : null, hand };
}

// TEIL E — DIE REGEL-GRAMMATIK (Meisterkarte 2 mensch.sport.regeln#1 · mannschaft#1 · arena#1 · geistspiel#1; koerper
// `SPIEL_GESETZ` · `spielProgramm` · `spielKampf` · `spielBrett` · `spielGeschehen`): ein Treff von 150 Gästen aus dem Samen 9
// (Rollen, Geschlecht, Alter 8–75 J, Gewicht, Bein, Kraft, Übung je Gast aus dem Samen — dieselben Felder, die der Wirt aus
// seinem Satz liest, `_spielProgramm`), ein Feld 40 × 8 m, 150 s je Stunde der Uhr, Abend um Abend ab Tag 1. E1 die Rangfolge
// des Laufs folgt dem Leib, nie ganz: über 20 Läufe die Rang-Korrelation (Spearman) der Laufzeit gegen die Leistung des Leibs
// allein (`spielLeib`) im Band 0,6–0,9; E2 im Zweikampf siegt der Stärkere (die höhere Leistung am Tag) in 60–80 % von 200
// Gängen, und kein Paar gleicher Klasse trägt über 40 Gänge (je 40 Same) 100 %; E3 100 Partien am Brett ohne einen regelwidrigen
// Zug (eigene Prüfung je Zug: im Brett, frei; die Partie endet genau an der ersten Reihe von fünf oder am vollen Brett); E4 im
// Ring stehen ≥ 10 Zuschauer, und ihr Blick (die Wendung des Stands + Kopf und Rumpf, `BEWOHNER.kopfMaxRad + rumpfMaxRad`)
// trifft den Punkt des Geschehens (`spielGeschehen`) in ≥ 80 % der Proben (je Gang 5 Zeitpunkte, ±30° wie die Station);
// E5 der Tag liest das Programm: `tagesPlan` mit `orte.spiel` stellt den Gast zur Stunde seines Auftritts in dessen Akt an
// dessen Stand; E6 der Raum des Stands: je zwei Stände verschiedener Gäste, deren Stunden sich decken (Ring, Tisch, Bahn, Zweikampf),
// stehen ≥ `SPIEL_GESETZ.feld.standM` auseinander, und standM liegt über der Tür-Freiheit des Wirts (BEWOHNER.tuerFreiM 0,9 m: wer
// beiseite trat, kehrt erst zurück, wenn kein Leib näher an seinem Stand steht — bis sport-regeln 3 saßen die zwei am Brett 0,8 m
// auseinander, pfarrhaus #723323 trat dem Kind beiseite und kam nie zurück, Kreatur-Linse bewohner 18,80 Uhr); E7 der Abend trägt
// den Weg: kein Gast geht mit den Ständen seines Abends mehr als 10 Wege am Tag (mensch.K3, 4–10 Wege je Tag) — gezählt am Plan
// der Stunde selbst (`tagesPlan` je 0,05 h und an jeder Grenze eines Auftritts, ein Weg = ein neuer Ort, drinnen oder davor), und
// `tagesGaenge` des Kerns zählt nie weniger (das Raster ist die untere Schranke; bis sport-regeln 3 vergab das Programm Lauf, Gang und Ring obendrauf: Patrizierhaus
// #91693 der Stadt ging 13 Wege). Täter (Selbsttest):
// „gewürfelt" (der Sieger des Laufs ohne den Leib), „immer" (der Stärkere siegt jeden Zug), „starr" (der Zuschauer blickt in eine
// feste Richtung), „ohneRegel" (das Brett setzt auf ein besetztes Feld), „ohneTag" (der Tag liest `orte.spiel` nicht), „eng" (die
// zwei am Brett 0,8 m auseinander, der Tisch vor sport-regeln 3), „ohneWeg" (jeder Auftritt zerfällt in acht Stände hin und her). Leser: der Wirt (`_spielTag`, `_spielProgramm` → `orte.spiel`,
// `_bewohnerKopf` → `S.spielJetzt`; der Rückweg des Beiseitegetretenen an seinen Stand, `_bewohnerPlatz` → BEWOHNER.tuerFreiM).
const SPIEL_KOPF_RAD = 1.65; // BEWOHNER.kopfMaxRad 1,2 + rumpfMaxRad 0,45 (stamm/siedlung-bewohner.js) — die Linse liest den Stamm nicht als Quelltext
const SPIEL_WEGE_MAX = 10; // mensch.K3: 4–10 Wege je Tag (die Kreatur-Linse bewohner „Wege", scripts/lib/kreatur-mensch.cjs)
const SPIEL_FREI_M = 0.9; // BEWOHNER.tuerFreiM (stamm/siedlung-bewohner.js): so nah an seinem Stand steht keiner, wenn der Beiseitegetretene zurückgeht
// die Zahl des Samens der Linse (FNV-1a über Same und Wort, in [0,1)) — die Gäste sind die der Linse, nie die des Kerns
function linseZahl(same, wort) {
    let h = (2166136261 ^ (same >>> 0)) >>> 0;
    for (const c of String(wort)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
// die Orte eines Gasts der Linse (je Gast eigene, je ein Gang auseinander): Heim, Markt, Werk, Treff, je zur Hälfte Mittagstisch und Besuch
function spielOrte(i, z) {
    const ort = (k) => ({ x: 10 * i, z: 10 * k });
    return { heim: ort(1), platz: ort(2), werk: ort(3), mahl: z("mahl" + i) < 0.5 ? ort(4) : null, abend: ort(5), besuch: z("besuch" + i) < 0.5 ? ort(6) : null }; // prettier-ignore
}
// E7: die Wege eines Tags am Plan der Stunde — je 0,05 h und an jeder Grenze eines Auftritts, ein Weg = ein neuer Ort (drinnen oder davor)
function planWege(C0, g, orte) {
    const t = new Set();
    for (let k = 0; k < 480; k++) t.add(k * 0.05);
    for (const e of orte.spiel || []) t.add(((e.von % 24) + 24) % 24).add(((e.bis % 24) + 24) % 24);
    const u = [...t].sort((a, b) => a - b), wo = []; // prettier-ignore
    const v = (C0.TAGES_GESETZ.rollen[g.rolle] || {}).versatzH || 0;
    for (let i = 0; i < u.length; i++) {
        const [a, b] = [u[i], i + 1 < u.length ? u[i + 1] : u[0] + 24];
        if (b - a > 1e-9) wo.push(C0.tagesPlan(g.same, g.rolle, (a + b) / 2 + v, orte, 0, false));
    }
    return wo.filter((p, k) => { const q = wo[(k + wo.length - 1) % wo.length]; return p.ort !== q.ort || p.drinnen !== q.drinnen; }).length; // prettier-ignore
}
// der Täter „ohneGegner": der Zweikampf wie vor sport-wurzel — der Auftritt heißt wie der Lauf „wettkampf“ und trägt keinen Gegner
function ohneGegnerVon(P) {
    const alt = (e) => (e.akt === "zweikampf" ? Object.assign({}, e, { akt: "wettkampf", gegner: undefined }) : e);
    return Object.assign({}, P, { auftritte: P.auftritte.map((A) => A.map(alt)) });
}
// der Täter „ohneWeg": jeder Auftritt zerfällt in acht Stände, hin und her zwischen seinem Stand und einem Gang daneben
function ohneWegVon(P) {
    const teile = (e) => Array.from({ length: 8 }, (_, k) => Object.assign({}, e, { von: e.von + ((e.bis - e.von) * k) / 8, bis: e.von + ((e.bis - e.von) * (k + 1)) / 8, x: e.x + (k % 2) * 3 })); // prettier-ignore
    return Object.assign({}, P, { auftritte: P.auftritte.map((A) => A.flatMap(teile)) });
}
function spielGaeste(C0, n, same) {
    const z = (w) => linseZahl(same, w);
    const rollen = ["bauer", "handwerk", "haendler", "kind", "gasthaus"];
    return Array.from({ length: n }, (_, i) => {
        const alterJ = 8 + 67 * z("alter" + i);
        const mass = z("masse" + i);
        const tone = z("ton" + i);
        const age = Math.max(0, Math.min(1, (alterJ - 18) / 62));
        const K = C0.leibKoennen(Object.assign({}, C0.START_PARAMS, { mass, tone, age, gender: z("g" + i) }));
        // die Übung der Liebhaber wie im Lebenslauf des Wirts (stamm LEBENSLAUF.uebung: amateurH 2000 Stunden über ueberJ 15 Jahre,
        // das Potenzgesetz guteH 7500 in Stunden mit dem Exponenten α/(1−α) des Bands, Newell & Rosenbloom 1981: der Kampf α 0,32,
        // das Brett α 0,21; der Zweikampf ab 15 J, das Brett ab 7 J)
        const uebung = (w) => Math.pow(Math.max(1, ((z(w + i) * 2000) / 15) * Math.max(0, alterJ - (w === "kampf" ? 15 : 7))) / 7500, w === "kampf" ? 0.32 / 0.68 : 0.21 / 0.79); // prettier-ignore
        return { same: (same * 7919 + i * 104729) >>> 0, rolle: alterJ < 15 ? "kind" : rollen[i % 4], mann: z("g" + i) >= 0.5, alterJ, masse: mass, beinM: 0.85 + 0.12 * (z("bein" + i) - 0.5), kraft: K.kraft, kampf: uebung("kampf"), brett: uebung("brett"), orte: spielOrte(i, z) }; // prettier-ignore
    });
}
function spearman(a, b) {
    const rang = (x) => { const o = x.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]); const r = []; o.forEach(([, i], k) => (r[i] = k)); return r; }; // prettier-ignore
    const [ra, rb] = [rang(a), rang(b)];
    const m = (a.length - 1) / 2;
    let sab = 0, saa = 0, sbb = 0; // prettier-ignore
    for (let i = 0; i < a.length; i++) (sab += (ra[i] - m) * (rb[i] - m)), (saa += (ra[i] - m) ** 2), (sbb += (rb[i] - m) ** 2);
    return sab / Math.sqrt(saa * sbb);
}
function spielUrteil(C0, mutante = null) {
    const rot = [];
    const fehlt = ["SPIEL_GESETZ", "spielProgramm", "spielKampf", "spielBrett", "brettErlaubt", "spielGeschehen", "spielLeib", "spielTischPartie"].filter((k) => !C0[k]); // prettier-ignore
    if (fehlt.length) {
        rot.push(`E0 der Kern trägt keine Regel-Grammatik (koerper ${fehlt.join(" · ")} fehlt) — kein Bewohner tritt gegen einen anderen an`);
        return { rot };
    }
    const C = Object.assign({}, C0);
    if (mutante === "gewuerfelt") C.spielLeistung = (art, g, tag) => (art === "lauf" ? 6 + linseZahl(g.same, "w" + tag) : C0.spielLeistung(art, g, tag));
    const sek = 150;
    const gaeste = spielGaeste(C0, 150, 9);
    const feld = { L: 40, B: 8 };
    // E1 · E2 · E4: Abend um Abend
    const laeufe = [], kaempfe = [], proben = { n: 0, trifft: 0, seit: 0, seitTrifft: 0 }; // prettier-ignore
    let zuschauerMax = 0;
    const SM = C0.SPIEL_GESETZ.feld.standM;
    const raum = { n: 0, eng: 0, min: Infinity, wo: "—" };
    const wege = { abende: 0, n: 0, ueber: 0, max: 0, wo: "—", anders: 0, andersWo: "—", kurz: 0 }; // prettier-ignore
    const zk = { n: 0, fehl: 0, wo: "—" };
    for (let tag = 1; tag <= 120 && (laeufe.length < 20 || kaempfe.length < 200 || proben.n < 200); tag++) {
        const P = mutante === "gewuerfelt" ? spielProgrammMit(C, gaeste, tag, feld, sek) : C.spielProgramm(4242, tag, gaeste, feld, sek);
        if (!P) continue;
        // E6 der Raum des Stands (der Täter „eng": die zwei am Brett 0,8 m, wie bis sport-regeln 3)
        raumPruefen(mutante === "eng" ? engVon(P, SM) : P, tag, raum, SM);
        // E7 der Abend trägt den Weg (der Täter „ohneWeg": jeder Auftritt in acht Ständen)
        if (wege.abende < 5) wegePruefen(C0, mutante === "ohneWeg" ? ohneWegVon(P) : P, gaeste, tag, wege);
        // E9 der Zweikampf trägt seinen Gegner (der Täter „ohneGegner“): je Gang beide Auftritte im Akt „zweikampf“, jeder mit dem anderen
        const PA = mutante === "ohneGegner" ? ohneGegnerVon(P) : P;
        for (const g of PA.gaenge) {
            if (g.art !== "ringen") continue;
            const [a, b] = g.teil, ea = PA.auftritte[a].find((e) => e.von === g.von), eb = PA.auftritte[b].find((e) => e.von === g.von); // prettier-ignore
            zk.n++;
            if (!(ea && eb && ea.akt === "zweikampf" && eb.akt === "zweikampf" && ea.gegner === b && eb.gegner === a)) (zk.fehl++, zk.wo === "—" && (zk.wo = `Tag ${tag} ${g.klasse}: ${ea ? ea.akt + " gegen " + ea.gegner : "kein Auftritt"} · ${eb ? eb.akt + " gegen " + eb.gegner : "kein Auftritt"}`)); // prettier-ignore
        }
        for (const g of P.gaenge) {
            if (g.art === "lauf" && laeufe.length < 20) laeufe.push(g);
            if (g.art === "ringen" && kaempfe.length < 200) kaempfe.push(g);
            if (g.art === "brett") continue;
            // E4 die Zuschauer dieses Gangs: wer zur Probe im Ring steht
            for (let k = 0; k < 5; k++) {
                const h = g.start + ((k + 0.5) / 5) * (g.bis - g.start);
                const G = C.spielGeschehen(P, h, sek);
                if (!G) continue;
                let n = 0;
                P.auftritte.forEach((A) => {
                    const e = A.find((x) => x.von <= h && h < x.bis);
                    if (!e || e.akt !== "zuschauen") return;
                    n++;
                    // der Kopf des Zuschauers: die Wendung zum Geschehen, gekappt an Kopf + Rumpf (der Leib dreht nach, `_bewohnerKopf`)
                    const soll = Math.atan2(G.x - e.x, G.z - e.z);
                    let da = soll - e.blick;
                    da -= Math.PI * 2 * Math.round(da / (Math.PI * 2));
                    const blick = mutante === "starr" ? e.blick : Math.abs(da) > SPIEL_KOPF_RAD ? soll : e.blick + da;
                    let fehl = soll - blick;
                    fehl -= Math.PI * 2 * Math.round(fehl / (Math.PI * 2));
                    proben.n++;
                    if (Math.abs(fehl) <= Math.PI / 6) proben.trifft++;
                    // (die Proben, in denen das Geschehen seitab des Stands liegt — dort trennt der folgende Blick den starren)
                    if (Math.abs(da) > Math.PI / 6) (proben.seit++, Math.abs(fehl) <= Math.PI / 6 && proben.seitTrifft++);
                });
                zuschauerMax = Math.max(zuschauerMax, n);
            }
        }
    }
    const leib = (gi) => C0.spielLeib("lauf", gaeste[gi].beinM, gaeste[gi].kraft);
    const zeit = [], kraft = []; // prettier-ignore
    for (const g of laeufe) g.teil.forEach((gi, i) => (zeit.push(-g.zeiten[i]), kraft.push(leib(gi))));
    // (die Rangfolge je Lauf: die Paare innerhalb jedes Laufs, gemittelt — der Lauf ordnet nur, wer in ihm läuft)
    let rhoSumme = 0, rhoN = 0; // prettier-ignore
    for (const g of laeufe) {
        const z = g.teil.map((_, i) => -g.zeiten[i]);
        const l = g.teil.map(leib);
        if (g.teil.length >= 3) (rhoSumme += spearman(z, l)), rhoN++;
    }
    const rho = rhoN ? rhoSumme / rhoN : NaN;
    const rhoAlle = zeit.length ? spearman(zeit, kraft) : NaN;
    if (laeufe.length < 20 || !(rhoAlle >= 0.6 && rhoAlle <= 0.9))
        rot.push(`E1 die Rangfolge des Laufs folgt dem Leib nicht im Band: ${laeufe.length} Läufe, ρ (Laufzeit ↔ Leistung des Leibs, ${zeit.length} Läufer) ${rhoAlle.toFixed(3)} (Soll 0,6–0,9; je Lauf gemittelt ${rho.toFixed(3)})`); // prettier-ignore
    // E2 der Stärkere siegt oft, nie immer
    let C2 = C;
    if (mutante === "immer") C2 = Object.assign({}, C, { spielKampf: (a, b) => ({ zuege: [], treffer: [0, 0], sieger: a.s >= b.s ? 0 : 1 }) });
    // (der Ausgang ist der des Programms — der Gang, den das Dorf sieht; der Täter ersetzt ihn)
    const sieg = kaempfe.map((g, i) => (mutante === "immer" ? C2.spielKampf({ s: g.staerke[0] }, { s: g.staerke[1] }, i) : g.kampf)); // prettier-ignore
    const staerker = kaempfe.filter((g, i) => (g.staerke[0] >= g.staerke[1] ? 0 : 1) === sieg[i].sieger).length;
    const quote = kaempfe.length ? staerker / kaempfe.length : NaN;
    let festMax = 0;
    for (const g of kaempfe.slice(0, 20)) {
        let s = 0;
        for (let q = 0; q < 40; q++) s += C2.spielKampf({ s: g.staerke[0], u: gaeste[g.teil[0]].kampf }, { s: g.staerke[1], u: gaeste[g.teil[1]].kampf }, (q * 40503 + 17) >>> 0).sieger === (g.staerke[0] >= g.staerke[1] ? 0 : 1) ? 1 : 0; // prettier-ignore
        festMax = Math.max(festMax, s / 40);
    }
    // (das festeste Paar nennt die Zeile, es urteilt nicht: ein Paar weit ungleicher Stärke siegt in 40 Gängen auch im Gesetz stets)
    if (kaempfe.length < 200 || !(quote >= 0.6 && quote <= 0.8))
        rot.push(`E2 der Stärkere siegt nicht oft und nie immer: ${kaempfe.length} Gänge, Quote ${quote.toFixed(3)} (Soll 0,6–0,8; das festeste der ersten 20 Paare ${festMax.toFixed(3)} über 40 Gänge)`); // prettier-ignore
    // E3 100 Partien ohne regelwidrigen Zug
    let brett = C.spielBrett;
    if (mutante === "ohneRegel")
        brett = (ua, ub, same) => ((p) => (p.zuege.length > 4 ? Object.assign({}, p, { zuege: p.zuege.slice(0, 3).concat([p.zuege[0]], p.zuege.slice(4)) }) : p))(C.spielBrett(ua, ub, same)); // prettier-ignore
    const B = C0.SPIEL_GESETZ.arten.brett;
    const N = B.feld;
    let widrig = 0, siege = 0, zuegeSumme = 0; // prettier-ignore
    for (let q = 0; q < 100; q++) {
        const p = brett(gaeste[q].brett, gaeste[149 - q].brett, (q * 2246822519 + 3) >>> 0);
        const feld = new Array(N * N).fill(0);
        let ende = -1;
        p.zuege.forEach((i, k) => {
            if (ende >= 0) return widrig++; // ein Zug nach dem Ende der Partie
            if (!(Number.isInteger(i) && i >= 0 && i < N * N && feld[i] === 0)) return widrig++;
            feld[i] = 1 + (k % 2);
            if (reiheVon(feld, N, i) >= B.reihe) ende = k;
        });
        const soll = ende >= 0 ? ende % 2 : -1;
        if (p.sieger !== soll || (ende < 0 && p.zuege.length !== N * N)) widrig++;
        if (p.sieger >= 0) siege++;
        zuegeSumme += p.zuege.length;
    }
    if (widrig > 0) rot.push(`E3 das Brett spielt gegen die Regel: ${widrig} regelwidrige Züge oder Urteile in 100 Partien (Soll 0)`);
    // E4 die Arena
    const blick = proben.n ? proben.trifft / proben.n : NaN;
    const seitab = proben.seit ? proben.seitTrifft / proben.seit : NaN;
    if (!(zuschauerMax >= 10) || !(blick >= 0.8) || !(seitab >= 0.8))
        rot.push(`E4 die Zuschauer folgen dem Geschehen nicht: höchstens ${zuschauerMax} im Ring (Soll ≥ 10), Blick trifft ${(100 * blick).toFixed(1)} % von ${proben.n} Proben, seitab des Stands ${(100 * seitab).toFixed(1)} % von ${proben.seit} (Soll je ≥ 80 %)`); // prettier-ignore
    // E5 der Tag liest das Programm
    const P1 = C0.spielProgramm(4242, 1, gaeste, feld, sek);
    let e5 = 0, e5n = 0; // prettier-ignore
    const tag = mutante === "ohneTag" ? (s, r, h, o, n, k) => C0.tagesPlan(s, r, h, Object.assign({}, o, { spiel: null }), n, k) : C0.tagesPlan; // prettier-ignore
    P1.auftritte.forEach((A, gi) => {
        const g = gaeste[gi];
        const orte = Object.assign({}, g.orte, { spiel: A });
        for (const e of A.slice(0, 2)) {
            const h = (e.von + e.bis) / 2;
            const s = tag(g.same, g.rolle, h, orte, false, false);
            e5n++;
            if (s.akt === e.akt && s.ort === e && !s.drinnen) e5++;
        }
    });
    // E7 der Abend trägt den Weg
    if (!C0.tagesGaenge || wege.ueber > 0 || wege.anders > 0 || !wege.n)
        rot.push(`E7 der Abend trägt den Weg nicht: ${wege.ueber} von ${wege.n} Gästen gehen mit dem Abend mehr als ${SPIEL_WEGE_MAX} Wege am Tag (das meiste ${wege.max}, ${wege.wo}); der Kern zählt ${wege.anders}× weniger als der Plan (${wege.andersWo}; koerper tagesGaenge ${C0.tagesGaenge ? "da" : "fehlt"})`); // prettier-ignore
    // E6 der Raum des Stands
    if (!(SM > SPIEL_FREI_M) || raum.eng > 0 || !raum.n)
        rot.push(`E6 die Stände des Abends nehmen einander den Raum: ${raum.eng} von ${raum.n} Paaren näher als standM ${SM} m (das nächste ${raum.min.toFixed(2)} m, ${raum.wo}; standM über der Tür-Freiheit des Wirts ${SPIEL_FREI_M} m) — wer beiseite trat, fände seinen Stand nie frei`); // prettier-ignore
    if (!(e5n > 0 && e5 === e5n)) rot.push(`E5 der Tag liest das Programm nicht: ${e5} von ${e5n} Auftritten stehen im Plan der Stunde (koerper tagesPlan orte.spiel)`);
    // E8 der Platz zieht seine Nachbarschaft (sport-wurzel, koerper `spielGaesteWahl`): ein kleiner Treff wie an stadt-voll (12 mit dem
    // Abend am Platz) und 140 Nachbarn mit dem Abend daheim binnen 95 m, dazu 60 daheim jenseits von 120 m und 30 an einem fernen Treff —
    // Gäste sind die 152 des Platzes ohne die Häuslichen (sie empfangen, koerper zuege `empfaengt`), und an jedem von fünf Abenden läuft ein Lauf, ein Gang und ≥ 10 stehen im Ring. Der Täter
    // „nurTreff“: die Wahl vor sport-wurzel (nur wer den Abend am Platz hat — 40 Tage ohne Lauf und Gang an stadt-voll)
    // E9 der Zweikampf trägt seinen Gegner (sport-wurzel: EIN Akt, zwei Leser — die Siegquote des Sports und der Krieg, krieg#1 zählt,
    // wer einen Gegner trägt): jeder Gang des Ringens stellt beide in den Akt „zweikampf“, jeden mit dem Index des anderen
    if (!(zk.n > 0 && zk.fehl === 0)) rot.push(`E9 der Zweikampf trägt seinen Gegner nicht: ${zk.fehl} von ${zk.n} Gängen ohne den Akt „zweikampf“ mit dem anderen (${zk.wo}; koerper spielProgramm auftritte)`); // prettier-ignore
    const e8 = nachbarUrteil(C0, mutante === "nurTreff");
    if (e8.fehlt) rot.push(`E8 der Platz zieht seine Nachbarschaft nicht: ${e8.fehlt}`);
    return { rot, laeufe: laeufe.length, laeufer: zeit.length, rho: rhoAlle, rhoLauf: rho, kaempfe: kaempfe.length, quote, festMax, partien: 100, widrig, siege, zuege: zuegeSumme, zuschauerMax, blick, seitab, seit: proben.seit, proben: proben.n, e5, e5n, standM: SM, raumN: raum.n, raumMin: raum.min, wegeN: wege.n, wegeMax: wege.max, wegeAbende: wege.abende, wegeKurz: wege.kurz };
}
// E8: die Gäste des Abends am Platz (0, 0) mit Rand 20 m — der Treff, die Nachbarn, die Fernen; fünf Abende des Programms
function nachbarUrteil(C0, nurTreff) {
    if (typeof C0.spielGaesteWahl !== "function") return { fehlt: "der Kern trägt keine Wahl der Gäste (koerper spielGaesteWahl fehlt)" };
    const z = (w) => linseZahl(21, w);
    const leiber = spielGaeste(C0, 242, 21);
    const um = (i, r0, r1) => ((a, r) => ({ x: r * Math.cos(a), z: r * Math.sin(a) }))(2 * Math.PI * z("a" + i), r0 + (r1 - r0) * z("r" + i));
    const fernTreff = um(999, 200, 200); // der Treff eines anderen Platzes, 200 m fort
    const kand = leiber.map((g, i) => Object.assign(i < 12 ? { abend: um(i, 0, 15), heim: um(i + 500, 60, 200) } : i < 152 ? { abend: null, heim: um(i, 20, 95) } : i < 212 ? { abend: null, heim: um(i, 120, 300) } : { abend: fernTreff, heim: um(i, 150, 250) }, { same: g.same })); // prettier-ignore
    const wahl = nurTreff ? kand.map((k, i) => (k.abend && Math.hypot(k.abend.x, k.abend.z) <= 20 ? i : -1)).filter((i) => i >= 0) : C0.spielGaesteWahl(kand, 0, 0, 20); // prettier-ignore
    // (wer empfängt — der Häusliche, koerper zuege `empfaengt` —, ist kein Nachbar: das Soll zählt die Nachbarn ohne ihn)
    const Z = C0.TAGES_GESETZ.zuege;
    const soll = 12 + kand.filter((k, i) => i >= 12 && i < 152 && !Z[C0.tagesZug(k.same)].empfaengt).length;
    const gaeste = wahl.map((i) => Object.assign({}, leiber[i], { orte: Object.assign({}, leiber[i].orte, { abend: kand[i].abend ? leiber[i].orte.abend : null }) })); // prettier-ignore
    const abende = [];
    for (let tag = 1; tag <= 5; tag++) {
        const P = C0.spielProgramm(4242, tag, gaeste, { L: 25, B: 10 }, 150);
        const n = (art) => (P ? P.gaenge.filter((g) => g.art === art).length : 0);
        let ring = 0;
        for (let h = 18; P && h < 21; h += 0.05) ring = Math.max(ring, P.auftritte.filter((A) => A.some((e) => e.akt === "zuschauen" && e.von <= h && h < e.bis)).length); // prettier-ignore
        abende.push({ lauf: n("lauf"), ringen: n("ringen"), ring });
    }
    const leer = abende.filter((a) => !(a.lauf >= 1 && a.ringen >= 1 && a.ring >= 10)).length;
    const zeile = `${wahl.length} Gäste (Soll ${soll}: 12 vom Treff, ${soll - 12} der 140 Nachbarn binnen 95 m, die nicht empfangen), Abende ${abende.map((a) => `${a.lauf} Läufe · ${a.ringen} Gänge · ${a.ring} im Ring`).join(" | ")}`; // prettier-ignore
    return { fehlt: wahl.length !== soll || leer ? `${zeile} — ${leer} von 5 Abenden ohne Lauf, Gang oder Ring von 10 (koerper spielGaesteWahl, SPIEL_GESETZ.programm.nachbarM)` : null, zeile }; // prettier-ignore
}
// E7: je Gast mit einem Auftritt die Wege seines Tags am Plan (planWege) und im Kern (tagesGaenge)
function wegePruefen(C0, P, gaeste, tag, W) {
    W.abende++;
    P.auftritte.forEach((A, gi) => {
        if (!A.length) return;
        const g = gaeste[gi], orte = Object.assign({}, g.orte, { spiel: A }); // prettier-ignore
        const w = planWege(C0, g, orte), k = C0.tagesGaenge ? C0.tagesGaenge(g.same, g.rolle, orte) : NaN; // prettier-ignore
        W.n++;
        // (das Raster ist die untere Schranke: ein Stück kürzer als 0,05 h sieht nur der Kern an den Wenden des Tags — der Kern
        // zählt nie weniger als der Plan zeigt, sonst vergäbe das Programm Stände über das Band)
        const m = Math.max(w, k);
        if (!(m <= SPIEL_WEGE_MAX)) W.ueber++;
        if (m > W.max) [W.max, W.wo] = [m, `Abend ${tag}: ${g.rolle} #${g.same} mit ${A.length} Ständen (${A.map((e) => e.akt).join(" · ")})`]; // prettier-ignore
        if (!(k >= w) && W.anders++ === 0) W.andersWo = `Abend ${tag}: ${g.rolle} #${g.same} Plan ${w}, Kern ${k}`;
        if (k > w) W.kurz++;
    });
}
// E6: je zwei Stände verschiedener Gäste, deren Stunden sich decken — wie viele näher als standM und das nächste Paar
function raumPruefen(P, tag, R, SM) {
    const st = [];
    P.auftritte.forEach((A, gi) => A.forEach((e) => st.push([gi, e])));
    for (let i = 0; i < st.length; i++)
        for (let j = i + 1; j < st.length; j++) {
            const [[ga, a], [gb, b]] = [st[i], st[j]];
            if (ga === gb || !(a.von < b.bis && b.von < a.bis)) continue;
            const d = Math.hypot(a.x - b.x, a.z - b.z);
            R.n++;
            if (!(d >= SM - 1e-9)) R.eng++;
            if (d < R.min) [R.min, R.wo] = [d, `Abend ${tag}: ${a.akt} ↔ ${b.akt} bei ${a.x.toFixed(1)}/${a.z.toFixed(1)}`];
        }
}
// der Täter „eng": die zwei am Brett rücken auf 0,8 m zusammen (der Tisch vor sport-regeln 3)
function engVon(P, SM) {
    const d = ((SM || 0.8) - 0.8) / 2;
    return Object.assign({}, P, { auftritte: P.auftritte.map((A) => A.map((e) => (e.akt === "brett" ? Object.assign({}, e, { z: e.z + (e.blick === 0 ? d : -d) }) : e))) }); // prettier-ignore
}
// das Programm mit einer fremden Leistung (der Täter „gewürfelt"): der Kern rechnet mit seiner eigenen — der Täter ersetzt die Zeiten
function spielProgrammMit(C, gaeste, tag, feld, sek) {
    const P = C.spielProgramm(4242, tag, gaeste, feld, sek);
    if (!P) return P;
    for (const g of P.gaenge) if (g.art === "lauf") g.zeiten = g.teil.map((gi) => feld.L / C.spielLeistung("lauf", gaeste[gi], tag));
    return P;
}
function reiheVon(feld, N, i) {
    const w = feld[i], x = i % N, z = (i / N) | 0; // prettier-ignore
    let best = 0;
    for (const [dx, dz] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        let n = 1;
        for (const s of [-1, 1]) for (let q = 1; q < N; q++) { const xx = x + s * q * dx, zz = z + s * q * dz; if (xx < 0 || zz < 0 || xx >= N || zz >= N || feld[zz * N + xx] !== w) break; n++; } // prettier-ignore
        best = Math.max(best, n);
    }
    return best;
}

// ────────────────────────────────────────────────────────────────────────────
// DIE ROLLE IST IHR TAGES-ANGEBOT (rollen-des-tages; Meisterkarte 2 mensch.macht.megastadt#1 · nahrung.tier#2 · macht.krieg#1;
// koerper TAGES_GESETZ.rollen `streife` · `tat` · `werkAm`, `tagesStreife`, `tagesOrte` Revier und Ufer, `tagesJagdHaushalte`,
// `tagesBeute`, SPIEL_GESETZ.arten.hieb, `spielKampf`; Leser: der Wirt `_bewohnerListe`, `_bewohnerSoll`, `_bewohnerBeute`,
// `_bewohnerHiebTakt`, die Stationen der drei Sprossen). EINE Probe, drei Teile:
//   R  DIE STREIFE — 1 000 Samen je Wache (Tag und Nacht), je 0,05 h: in den Stunden des Werks geht sie ihre Runde über die
//      vier Punkte ihres Reviers (R1), kehrt zwischen zwei Runden an den Posten (R2: Anteil am Posten ≈ 1 − dauerH/jeH ± 0,1),
//      jede Runde trägt jeden Punkt (R3), die Kette des Tags legt eine Wende an jeden Punkt (R4); `tagesStreife` wählt am Gitter
//      die Punkte binnen radiusM, je zwei ≥ abstandM, im Kreis um den Posten (R5); braucht jeder Schritt der Runde 0,3 h (die
//      Runde 1,5 h, länger als ihre Stunde — die Welt rafft den Tag, die Stunde 150 s), bricht jeder Abschnitt außerhalb des
//      Werks höchstens um eine Runde später auf als ohne ihren Weg, keiner fällt (R6: „die Runde beginnt am Posten“, koerper
//      `tagesKette`; Täter `rundeSchiebt`: die Kette vor dem Schnitt, jede Runde schiebt die nächste).
//   J  DIE JAGD — 8 Saaten eines Plans (60 Häuser im Ring, Äcker um ihn, ein Ufer): der Plan trägt das Revier hinter dem
//      äußersten Acker und das Ufer (J1), die Siedlung ≥ 1 Jäger (J2), der Jäger jagt ≥ 1 Stunde am Revier je Tag, der Fischer
//      fischt am Ufer (J3), kein anderer bindet sein Werk ans Revier (J4), die Beute fällt an 0,27 ± 0,02 der Jagdtage (J5),
//      der Fischfang trägt keine Beute aus dem Nichts (J6).
//   H  DER HIEB — 2 000 Zweikämpfe zweier Bewaffneter (`spielKampf` „hieb“): kein Treffer durch die Deckung (H1), der Getroffene
//      antwortet — der Zug nach jedem Treffer ist der seine (H2), der Stärkere siegt öfter (H3, Bradley–Terry), der Kampf endet
//      mit `bis` Treffern (H4), jeder Treffer trägt eine Lage der Tafel des Gesetzes und kein Fehlschlag eine (H5, krieg-lage), die
//      Lagen halten über alle Treffer die Anteile der Tafel ± 0,03 (H6: Longpoint, Franklin 2019).
// Am Kern vor rollen-des-tages ROT: R1 (keine Streife — 280 061 Proben „arbeit“, 0 „streife“), J1 (kein Revier), H0 (kein Hieb).
// Täter (Selbsttest): die Wache ohne Runde, die Runde ohne Rückkehr, der Plan ohne Revier, die Siedlung ohne Jäger, die Rolle
// ohne Tat, die Beute an jedem Tag, der Fang aus dem Nichts, der Hieb durch die Deckung, der Getroffene ohne Antwort, der Treffer
// ohne Lage (der Zug vor krieg-lage: der Wirt schlug fest auf „rumpf“).
// der Täter R6: die Kette vor „die Runde beginnt am Posten“ — derselbe Kern, die Auslassung der Runde ausgeschaltet (fehlt das
// Muster, lädt kein Täter: der Selbsttest fällt laut)
function kernVorDemPosten() {
    const fs = require("fs"), path = require("path"), vm = require("vm"); // prettier-ignore
    const src = fs.readFileSync(path.join(__dirname, "..", "koerper-core.js"), "utf8");
    const a = 'if (j && j < n && e.p.akt === "streife"';
    if (src.split(a).length !== 2) return null;
    const ctx = {};
    vm.runInNewContext(src.replace(a, 'if (false && j < n && e.p.akt === "streife"'), ctx);
    return ctx.__koerperCore || null;
}
function rollenUrteil(C, m = null) {
    const rot = [];
    const G = C.TAGES_GESETZ;
    const P = m === "ohneStreife" ? (s, r, h, O) => C.tagesPlan(s, r, h, Object.assign({}, O, { streife: null }))
        : m === "ohneRueckkehr" ? (s, r, h, O) => { const p = C.tagesPlan(s, r, h, O); return p.akt === "arbeit" && O.streife ? Object.assign({}, p, { akt: "streife", ort: O.streife[0] }) : p; } // prettier-ignore
        : m === "ohneTat" ? (s, r, h, O) => { const p = C.tagesPlan(s, r, h, O); return p.akt === "jagd" || p.akt === "fischfang" ? Object.assign({}, p, { akt: "arbeit" }) : p; } // prettier-ignore
        : C.tagesPlan;
    // R — die Streife
    const W = { x: 0, z: 0 };
    // BÜHNE: die Runde im Raum des Kerns um einen Posten im Ursprung — die Mechanik der Kette, kein Ort der Welt
    const runde = [{ x: 40, z: 0 }, { x: 0, z: 40 }, { x: -40, z: 0 }, { x: 0, z: -40 }];
    const R = (G.rollen.waechter || {}).streife;
    const r = { streife: 0, posten: 0, werk: 0, rundenOhne: 0, runden: 0, kette: 0 };
    if (!R) rot.push("R1 die Wache geht keine Streife (TAGES_GESETZ.rollen.waechter ohne streife)");
    else {
        for (const rolle of ["waechter", "nachtwaechter"]) {
            const v = G.rollen[rolle].versatzH || 0;
            for (let s = 0; s < 1000; s++) {
                const O = { heim: { x: 9, z: 9 }, werk: W, platz: W, besuch: {}, streife: runde };
                let seit = null;
                for (let h = 0; h < 24; h += 0.05) {
                    const p = P(s, rolle, h + v, O);
                    const k = runde.indexOf(p.ort);
                    if (p.akt === "streife") (r.streife++, r.werk++, seit && k >= 0 && seit.add(k));
                    else if (p.ort === W) (r.posten++, r.werk++);
                    // (eine Runde: vom Aufbruch am Posten bis zur Rückkehr — sie trägt jeden Punkt)
                    if (p.akt === "streife" && !seit) seit = new Set([k]);
                    if (p.akt !== "streife" && seit) (r.runden++, seit.size < runde.length && r.rundenOhne++, (seit = null)); // prettier-ignore
                }
            }
        }
        const anteil = r.werk ? r.posten / r.werk : 0;
        if (!r.streife) rot.push(`R1 die Wache geht keine Streife: ${r.posten} Proben am Posten, 0 in der Runde`);
        else if (Math.abs(anteil - (1 - R.dauerH / R.jeH)) > 0.1) rot.push(`R2 die Runde kehrt nicht an den Posten: ${(100 * anteil).toFixed(1)} % des Werks am Posten (Soll ${(100 * (1 - R.dauerH / R.jeH)).toFixed(0)} ± 10 %)`); // prettier-ignore
        if (r.streife && (!r.runden || r.rundenOhne)) rot.push(`R3 die Runde trägt nicht jeden Punkt: ${r.rundenOhne} von ${r.runden} Runden`);
        const K = typeof C.tagesKette === "function" ? C.tagesKette(7, "waechter", { heim: { x: 9, z: 9 }, werk: W, platz: W, besuch: {}, streife: runde }, 0, false, () => 0.02) : null; // prettier-ignore
        const an = new Set(((K && K.kette) || []).map((e) => runde.indexOf(e.p.ort)).filter((k) => k >= 0));
        r.kette = an.size;
        if (r.streife && an.size < runde.length) rot.push(`R4 die Kette des Tags legt ${an.size} von ${runde.length} Punkten der Runde (koerper tagesKette)`); // prettier-ignore
        // R6 — die Runde frisst den Abend nicht: je Schritt der Runde 0,3 h, sonst 0,02 h; der Abschnitt außerhalb des Werks bricht
        // höchstens um eine Runde (5 Schritte) später auf als ohne den Weg der Runde (der Täter: die Kette vor dem Schnitt)
        const KK = m === "rundeSchiebt" ? kernVorDemPosten() : C;
        const schrittH = 0.3, rundeH = (runde.length + 1) * schrittH;
        const gehR = (a, b) => (/^streife/.test(a) || /^streife/.test(b) ? schrittH : 0.02);
        Object.assign(r, { spaetMax: 0, gefallen: 0, aus: 0 });
        for (const rolle of ["waechter", "nachtwaechter"])
            for (let s = 0; s < 200 && KK && typeof KK.tagesKette === "function"; s++) {
                const O = { heim: { x: 9, z: 9 }, werk: W, platz: W, besuch: {}, streife: runde };
                const frei = (K) => K.kette.filter((e) => e.p.akt !== "arbeit" && e.p.akt !== "streife");
                const K1 = KK.tagesKette(s, rolle, O, 0, false, gehR), [e0, e1] = [frei(KK.tagesKette(s, rolle, O, 0, false, () => 0.02)), frei(K1)]; // prettier-ignore
                r.aus += K1.aus || 0;
                if (e1.length !== e0.length) r.gefallen++;
                for (let i = 0; i < Math.min(e0.length, e1.length); i++) r.spaetMax = Math.max(r.spaetMax, e1[i].auf - e0[i].auf);
            }
        if (r.streife && (!KK || r.gefallen || r.spaetMax > rundeH + 1e-6)) rot.push(`R6 die Runde frisst den Abend: ${KK ? `${r.gefallen} von 400 Tagen verlieren Abschnitte außerhalb des Werks, der späteste bricht ${r.spaetMax.toFixed(2)} h später auf (Soll ≤ ${rundeH.toFixed(2)} h, eine Runde)` : "der Kern vor dem Posten ist nicht ladbar"} — koerper tagesKette`); // prettier-ignore
        const gitter = [];
        for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) gitter.push({ x: i * 10, z: j * 10 });
        const w = typeof C.tagesStreife === "function" ? C.tagesStreife(gitter, W, "waechter").map((i) => gitter[i]) : [];
        const ab = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
        const winkel = w.map((q) => Math.atan2(q.x, q.z));
        if (w.length !== R.punkte || w.some((q) => ab(q, W) > R.radiusM || ab(q, W) < R.abstandM) || w.some((q, i) => w.some((u, j) => j > i && ab(q, u) < R.abstandM)) || winkel.some((a, i) => i && a < winkel[i - 1])) rot.push(`R5 das Revier der Streife: ${w.length} Punkte (Soll ${R.punkte} binnen ${R.radiusM} m, je zwei ≥ ${R.abstandM} m, im Kreis) — koerper tagesStreife`); // prettier-ignore
        r.revier = w.length;
    }
    // J — die Jagd
    const j = { saaten: 0, mitRevier: 0, mitUfer: 0, jaeger: 0, jagdH: [], fischH: [], fremd: 0, beute: 0, tage: 0, fang: 0, bindungFalsch: 0 }; // prettier-ignore
    const ohneRevier = m === "ohneRevier";
    for (let saat = 1; saat <= 8; saat++) {
        const rand = mulberry32(saat * 7919);
        const slots = [];
        for (let i = 0; i < 60; i++) {
            const a = (2 * Math.PI * i) / 60, rr = 30 + 40 * rand(); // prettier-ignore
            slots.push({ x: Math.cos(a) * rr, z: Math.sin(a) * rr, rolle: i % 15 === 0 ? "schmiede" : "wohnhaus" });
        }
        const felder = [0, 1, 2, 3].map((k) => ({ cx: Math.cos(k * 1.57 + rand()) * (110 + 30 * rand()), cz: Math.sin(k * 1.57 + rand()) * (110 + 30 * rand()), ex: 20, ez: 15 })); // prettier-ignore
        const plan = { slots, platz: { cx: 0, cz: 0, ex: 12, ez: 10 }, felder };
        let orte = C.tagesOrte(plan, null, { ufer: { x: 0, z: -180 - 20 * rand() } });
        if (ohneRevier) orte = orte.filter((o) => o.art !== "revier" && o.art !== "ufer");
        j.saaten++;
        const rev = orte.findIndex((o) => o.art === "revier"), uf = orte.findIndex((o) => o.art === "ufer"); // prettier-ignore
        if (rev >= 0) j.mitRevier++;
        if (uf >= 0) j.mitUfer++;
        // (die Wahl der Jäger: die Wohnhäuser nächst dem Revier, so viele, wie das Gesetz der Haushalte nennt — koerper tagesJagdWahl)
        const wohn = slots.filter((q) => q.rolle === "wohnhaus");
        const wahl = m === "ohneJaeger" || typeof C.tagesJagdWahl !== "function" || rev < 0 ? [] : C.tagesJagdWahl(wohn, slots.length, orte[rev]);
        const dR = (q) => Math.hypot(q.x - orte[rev].x, q.z - orte[rev].z);
        const n = wahl.length && wahl.length === C.tagesJagdHaushalte(slots.length) && wahl.every((i) => wohn.every((q, k) => wahl.includes(k) || dR(q) >= dR(wohn[i]))) ? wahl.length : 0; // prettier-ignore
        if (rev >= 0 && n > 0) j.jaeger++;
        for (const [rolle, i, L] of [["jaeger", rev, j.jagdH], ["fischer", uf, j.fischH]]) {
            if (i < 0 || !G.rollen[rolle]) continue;
            // (die Bindung der Rolle trägt ihr Werk an den Ort ihrer Tat — der Zensus der Wege liest sie, diag-kreatur-leben)
            const Bj = C.tagesBindung(globalThis.__tetrapodaCore, saat, rolle, 1, orte, () => false);
            const wk = m === "bindungAmPlatz" ? orte.findIndex((o) => o.art === "platz") : Bj.werk;
            if (wk !== i) j.bindungFalsch++;
            const O = { heim: orte[1], werk: orte[i], platz: orte.find((o) => o.art === "platz"), besuch: null };
            let t = 0;
            for (let h = 0; h < 24; h += 0.05) t += P(saat * 101, rolle, h, O).akt === G.rollen[rolle].tat && P(saat * 101, rolle, h, O).ort === O.werk ? 0.05 : 0; // prettier-ignore
            L.push(+t.toFixed(2));
        }
        // (kein anderer bindet ans Revier oder ans Ufer: die Bindung des Wohnhauses, 200 Samen)
        for (let s = 0; s < 200; s++) {
            const B = C.tagesBindung(globalThis.__tetrapodaCore, s, "wohnhaus", 1, orte, () => false);
            for (const k of ["werk", "mahl", "abend", "besuch"]) if (B[k] === rev || B[k] === uf) j.fremd += B[k] >= 0;
        }
    }
    const beute = m === "beuteImmer" ? () => true : m === "fangAusNichts" ? (s, t, tat) => (tat === "fischfang" ? true : C.tagesBeute(s, t, tat)) : C.tagesBeute; // prettier-ignore
    if (typeof beute === "function") for (let s = 0; s < 500; s++) for (let t = 0; t < 20; t++) (j.tage++, (j.beute += beute(s, t, "jagd") ? 1 : 0), (j.fang += beute(s, t, "fischfang") ? 1 : 0)); // prettier-ignore
    const pB = G.jagd && G.jagd.beute ? G.jagd.beute.jagd : null;
    if (j.mitRevier < j.saaten || j.mitUfer < j.saaten) rot.push(`J1 der Plan trägt kein Revier oder Ufer: Revier in ${j.mitRevier}, Ufer in ${j.mitUfer} von ${j.saaten} Saaten (koerper tagesOrte)`); // prettier-ignore
    if (j.jaeger < j.saaten) rot.push(`J2 die Siedlung trägt keinen Jäger: ${j.jaeger} von ${j.saaten} Saaten (koerper tagesJagdWahl · tagesJagdHaushalte)`);
    if (j.jagdH.length < j.saaten || j.jagdH.some((t) => t < 1) || j.fischH.length < j.saaten || j.fischH.some((t) => t < 1)) rot.push(`J3 die Rolle trägt ihre Tat nicht: Jagd je Tag [${j.jagdH.join(", ")}] h, Fischfang [${j.fischH.join(", ")}] h (Soll ≥ 1 h am Ort der Tat in jeder Saat)`); // prettier-ignore
    if (j.fremd) rot.push(`J4 ${j.fremd} Bindungen des Wohnhauses ans Revier oder Ufer (Soll 0: der Ort bietet nur seine Tat)`);
    if (pB == null || !j.tage || Math.abs(j.beute / j.tage - pB) > 0.02) rot.push(`J5 die Beute fällt an ${j.tage ? ((100 * j.beute) / j.tage).toFixed(1) : "—"} % der Jagdtage (Soll ${pB == null ? "—" : (100 * pB).toFixed(0)} ± 2 %)`); // prettier-ignore
    if (j.fang) rot.push(`J6 der Fischfang trägt Beute aus dem Nichts: ${j.fang} von ${j.tage} Tagen (Soll 0 bis zum Bestand der Fische)`);
    if (j.bindungFalsch) rot.push(`J7 die Bindung trägt das Werk von Jäger oder Fischer nicht an Revier oder Ufer: ${j.bindungFalsch} von ${2 * j.saaten} (koerper tagesBindung)`); // prettier-ignore
    // H — der Hieb
    const h = { kaempfe: 0, zuege: 0, deckung: 0, treffer: 0, antwort: 0, staerkerSiegt: 0, ungleich: 0, bisOhne: 0, mitLage: 0, ohneLage: 0, fremd: 0, je: {} }; // prettier-ignore
    const A = C.SPIEL_GESETZ && C.SPIEL_GESETZ.arten && C.SPIEL_GESETZ.arten.hieb;
    if (!A) rot.push("H0 der Kern trägt keinen Hieb (SPIEL_GESETZ.arten.hieb)");
    else {
        const rnd = mulberry32(4711);
        for (let k = 0; k < 2000; k++) {
            const a = { s: 0.5 + rnd(), u: 0.2 + rnd() }, b = { s: 0.5 + rnd(), u: 0.2 + rnd() }; // prettier-ignore
            let K = C.spielKampf(a, b, (k * 2654435761) >>> 0, m === "durchDeckung" ? "ringen" : "hieb");
            if (m === "ohneAntwort") K = Object.assign({}, K, { zuege: K.zuege.map((z) => Object.assign({}, z, { an: 0 })) });
            if (m === "ohneLage") K = Object.assign({}, K, { zuege: K.zuege.map((z) => Object.assign({}, z, { lage: undefined })) });
            h.kaempfe++;
            h.zuege += K.zuege.length;
            K.zuege.forEach((z, i) => {
                if (z.gelesen && z.treffer) h.deckung++;
                if (z.treffer && i + 1 < K.zuege.length) (h.treffer++, K.zuege[i + 1].an !== z.an && h.antwort++);
                if (!z.treffer) h.fremd += z.lage != null ? 1 : 0;
                else if (z.lage == null) h.ohneLage++;
                else if (!(A.lagen || []).some((l) => l.zone === z.lage)) h.fremd++;
                else (h.mitLage++, (h.je[z.lage] = (h.je[z.lage] || 0) + 1));
            });
            if (Math.abs(a.s - b.s) > 0.3) (h.ungleich++, K.sieger === (a.s > b.s ? 0 : 1) && h.staerkerSiegt++);
            if (Math.max(...K.treffer) !== A.bis) h.bisOhne++;
        }
        if (h.deckung) rot.push(`H1 ${h.deckung} Treffer durch die Deckung in ${h.kaempfe} Zweikämpfen (Soll 0)`);
        if (h.antwort < h.treffer) rot.push(`H2 der Getroffene antwortet nicht: ${h.antwort} von ${h.treffer} Treffern (Soll alle)`);
        if (!(h.staerkerSiegt > 0.55 * h.ungleich)) rot.push(`H3 der Stärkere siegt ${h.staerkerSiegt} von ${h.ungleich} ungleichen Zweikämpfen (Soll > 55 %)`); // prettier-ignore
        if (h.bisOhne) rot.push(`H4 ${h.bisOhne} Zweikämpfe enden nicht mit ${A.bis} Treffern`);
        if (!A.lagen || h.ohneLage || h.fremd) rot.push(`H5 der Treffer trägt keine Lage der Tafel: ${h.ohneLage} Treffer ohne Lage, ${h.fremd} Lagen außerhalb der Tafel oder an einem Fehlschlag${A.lagen ? "" : " (SPIEL_GESETZ.arten.hieb.lagen fehlt)"}`); // prettier-ignore
        else {
            const soll = {};
            for (const l of A.lagen) soll[l.zone] = (soll[l.zone] || 0) + l.anteil;
            const ab = Object.keys(soll).filter((z) => Math.abs((h.je[z] || 0) / h.mitLage - soll[z]) > 0.03);
            if (ab.length) rot.push(`H6 die Lagen halten die Tafel nicht: ${ab.map((z) => z + " " + ((h.je[z] || 0) / h.mitLage).toFixed(3) + " (Soll " + soll[z].toFixed(2) + " ± 0,03)").join(", ")}`); // prettier-ignore
        }
    }
    return { rot, r, j, h };
}

// ────────────────────────────────────────────────────────────────────────────
if (SELBSTTEST) {
    // Vier injizierte Abweichungen (Morph, Proportionen, Landmarken, die Wache ohne Versatz) — jede MUSS die Linse zuenden.
    let fails = 0;
    const morphMut = (p, N) => { neuMorph(p, N); N.parts.scm1.scale.x += 1e-9; };
    const propMut = () => { const o = core.labProportionen(); o.acromionY += 1e-9; return o; };
    const lmMut = (m) => { const o = core.labLandmarks(m); o.wristFrac += 1e-9; return o; };
    const t1 = runVergleich(morphMut, core.labProportionen, core.labLandmarks);
    const t2 = runVergleich(neuMorph, propMut, core.labLandmarks);
    const t3 = runVergleich(neuMorph, core.labProportionen, lmMut);
    // die Wache ohne Versatz (der Täter) fällt ROT, das Gesetz hält
    const w = wacheLeer(core.tagesPlan, "waechter");
    // der Stoß im Gang: jeder Täter fällt ROT beim Namen, das Gesetz hält
    const gut = !stossUrteil(core).rot.length;
    const taeter = ["ohneBein S1", "ohneSchritt S2", "versatz S6", "halt S7", "ohneReich S8"].map((m) => [gut && stossUrteil(core, m.split(" ")[0]).rot.some((z) => z.startsWith(m.split(" ")[1])), m]);
    // der Bestand: das Gesetz hält, jeder Täter fällt ROT beim Namen
    const bGut = !bestandUrteil(core).rot.length;
    const bestandTaeter = [["ohneHerstellung", "B2 der Bestand füllt sich ohne Herstellung"], ["ohneLadung", "B3 der Wagen fährt ohne Ladung"], ["erzeugt", "B1 der Tausch erzeugt Ware"]].map(([m, z]) => [bGut && bestandUrteil(core, m).rot.some((r) => r.startsWith(z)), z]);
    // die Acker-Kette: das Gesetz hält, jeder Täter fällt ROT beim Namen
    const aGut = !ackerUrteil(core, globalThis.__phytoCore).rot.length;
    const ackerTaeter = [["ohneErnte", "C1 die Scheune erntet nicht"], ["erzeugt", "C2 die Ernte erzeugt Ware"], ["flach", "C3 der Acker wächst nicht"], ["duenn", "C4 der Bestand steht dünn"], ["steil", "C5 der Acker liegt am Steilhang"], ["phantom", "C6 die Bewohner arbeiten auf einem Acker, der nicht liegt"], ["blind", "C7 der Leser der Reihen trennt nicht"]].map(([m, z]) => [aGut && ackerUrteil(core, globalThis.__phytoCore, m).rot.some((r) => r.startsWith(z)), z]);
    // das Können: das Gesetz hält, jeder Täter fällt ROT beim Namen
    const kGut = !koennenUrteil(core).rot.length;
    const koennenTaeter = [["ohneKoennen", "K2 das Können folgt dem Muskel nicht"], ["ohneAlter", "K2 das Können folgt dem Alter nicht"], ["ohneMasse", "K2 das Können folgt der Masse nicht"], ["mitHoehe", "K3 die Höhe bleibt im Tempo"], ["bezugStart", "K5 der Median der Bevölkerung mit 30 J"]].map(([m, z]) => [kGut && koennenUrteil(core, m).rot.some((r) => r.startsWith(z)), z]);
    // die Stoffstrom-Kette: das Gesetz hält, jeder Täter fällt ROT beim Namen
    const sc = globalThis.__schmiedeCore;
    const sGut = !stoffstromUrteil(core, sc).rot.length;
    const stoffTaeter = [["ohneKette", "D0 die Esse schmilzt kein Erz"], ["ausNichts", "D6 das Eisen entsteht aus dem Nichts"], ["erzeugt", "D4 die Kette erzeugt Eisen"], ["haldeVoll", "D1 die Halde schrumpft nicht"], ["ohneHand", "D3 kein Werkzeug in der Hand"], ["bilanz", "D5 die Verhüttung erzeugt Masse"], ["ohneKohle", "D8 Barren ohne Kohle"], ["stapelVoll", "D9 der Stapel sinkt nicht"], ["gueteOhneHand", "D11 das Werkstück trägt nicht die Hand"], ["stueckOhneSchmied", "D11 das Werkstück trägt nicht die Hand"]].map(([m, z]) => [sGut && stoffstromUrteil(core, sc, m).rot.some((r) => r.startsWith(z)), z]);
    // die Verben aus der Gestalt: das Gesetz hält, jeder Täter fällt ROT beim Namen
    const vGut = !verbenUrteil(core).rot.length;
    const verbenTaeter = [["Literal", "V1 Gehen"], ["Literal", "V3 Sprung"], ["refKg", "V6 die Masse kürzt sich nicht"], ["gleitet", "V5 der Sprint ist kein Punkt des Gangs"], ["Tafel", "V7 die Verb-Tafel"], ["Prosa", "V7 die Verb-Tafel"], ["Stufe", "V8 die Gang-Pose"]].map(([m, z]) => [vGut && verbenUrteil(core, m).rot.some((r) => r.startsWith(z)), `Verben ${m} ${z}`]);
    // die Regel-Grammatik: das Gesetz hält, jeder Täter fällt ROT beim Namen
    const eGut = !spielUrteil(core).rot.length;
    const spielTaeter = [["gewuerfelt", "E1 die Rangfolge des Laufs"], ["immer", "E2 der Stärkere siegt"], ["ohneRegel", "E3 das Brett spielt gegen die Regel"], ["starr", "E4 die Zuschauer folgen"], ["ohneTag", "E5 der Tag liest das Programm nicht"], ["eng", "E6 die Stände des Abends"], ["ohneWeg", "E7 der Abend trägt den Weg nicht"], ["nurTreff", "E8 der Platz zieht seine Nachbarschaft nicht"], ["ohneGegner", "E9 der Zweikampf trägt seinen Gegner nicht"]].map(([m, z]) => [eGut && spielUrteil(core, m).rot.some((r) => r.startsWith(z)), `Spiel ${m} ${z}`]); // prettier-ignore
    // der Einkauf des Haushalts: das Gesetz hält, jeder Täter fällt ROT bei seinem Maß
    const ekGut = einkaufRot(einkaufUrteil(core));
    const eTaeter = [[jederMorgenVon(core.tagesPlan), null, "M1", "jederMorgen"], [ausWerkVon(core.tagesPlan), null, "M1", "ausWerk"], [fuerSichVon(core.tagesPlan), null, "M1", "fuerSich"], [spaeterMarktVon(core, core.tagesPlan), null, "M2", "spaeterMarkt"], [core.tagesPlan, kindKauftVon(core.tagesEinkaeufer), "M5", "kindKauft"]].map(([P, E, m, name]) => [!ekGut.length && einkaufRot(einkaufUrteil(core, P, E || core.tagesEinkaeufer)).some((z) => z.startsWith(m + " ")), `Einkauf ${name} ${m}`]); // prettier-ignore
    // der Satz des Leibs: das Gesetz hält, jeder Täter fällt ROT beim Namen (leib-liest-satz)
    const saGut = !satzUrteil().rot.length;
    const satzTaeter = [["alt", "L1 der Kranke steht wie der Gesunde"], ["ohneStufe", "L2 der Lehrling steht wie der Meister"], ["einmalRate", "L3 die Güte steht über der Übung still"], ["ohneWetter", "L4 die Tracht liest das Wetter nicht"], ["ohneZeile", "L5 der ferne Satz trägt die Namen des Satzes nicht"], ["tatOhneKunst", "L6 die Tat der Rolle liest den Satz nicht"], ["leibOhneKunst", "L7 der Leib zeigt sein Können nicht"], ["kunstAmTor", "L7 der Leib zeigt sein Können nicht"], ["brettWieWerk", "L7 der Leib zeigt sein Können nicht als drei Künste"], ["standbildWieMeister", "L7 der Leib zeigt sein Können nicht im Standbild"], ["ohneZustand", "L8 der Leib trägt seinen Zustand nicht"], ["werkGleich", "L9 die Hand am Werk folgt dem Beruf nicht"], ["werkSpreizt", "L9 die Hand am Werk spreizt den Arm über die Ruhe"], ["kisteVornueber", "L10 die Last vor dem Leib kippt den Rumpf vor"], ["tunAnDerLast", "L11 die Hand an der Last tut das Tun des Stands"], ["tunAusGrund", "L12 das Tun folgt dem Wort der Handlung nicht"]].map(([m, z]) => { const rr = satzUrteil(m).rot; console.log(`  ${saGut && rr.some((x) => x.startsWith(z)) ? "✅" : "⛔"} Satz-Täter „${m}“ → ROT an ${z.split(" ")[0]}`); return [saGut && rr.some((x) => x.startsWith(z)), "Satz " + m + " " + z]; }); // prettier-ignore
    // die Mühle: das Gesetz hält, jeder Täter fällt ROT beim Namen
    const muGut = !muehleUrteil(core, globalThis.__fachwerkCore).rot.length;
    const muehleTaeter = [["flauteDreht", "M1 in der Flaute dreht die Mühle"], ["linear", "M2 der Wind trägt die Mühle nicht nach Betz"], ["mehlAusNichts", "M4 das Mehl des Orts folgt dem Wind nicht"], ["leerlauf", "M5 das Rad dreht im Leerlauf ohne Trieb"]].map(([m, z]) => [muGut && muehleUrteil(core, globalThis.__fachwerkCore, m).rot.some((r) => r.startsWith(z)), `Mühle ${m} ${z}`]); // prettier-ignore
    const ankGut = ankunftUrteil(core, 0.4), ankWende = ankunftUrteil(core, 0.4, "zurWende");
    const uGut = eigeneUhr(stammTexte()), uTaeter = eigeneUhr([["stamm/probe.js", "        const soll = KC.tagesPlan(b.same, b.rolle, stunde, o, regen, b.krank);"]]);
    // die Rolle und ihr Tages-Angebot: das Gesetz hält, jeder Täter fällt ROT beim Namen
    const roGut = !rollenUrteil(core).rot.length;
    const rollenTaeter = [["ohneStreife", "R1 die Wache geht keine Streife"], ["ohneRueckkehr", "R2 die Runde kehrt nicht an den Posten"], ["ohneRevier", "J1 der Plan trägt kein Revier"], ["ohneJaeger", "J2 die Siedlung trägt keinen Jäger"], ["ohneTat", "J3 die Rolle trägt ihre Tat nicht"], ["beuteImmer", "J5 die Beute fällt"], ["fangAusNichts", "J6 der Fischfang trägt Beute aus dem Nichts"], ["durchDeckung", "H1 "], ["ohneAntwort", "H2 der Getroffene antwortet nicht"], ["ohneLage", "H5 der Treffer trägt keine Lage"], ["bindungAmPlatz", "J7 die Bindung trägt das Werk"], ["rundeSchiebt", "R6 die Runde frisst den Abend"]].map(([m, z]) => [roGut && rollenUrteil(core, m).rot.some((r) => r.startsWith(z)), `Rollen ${m} ${z}`]); // prettier-ignore
    const morgenTaeter = [...eTaeter, [ankGut.n >= 1000 && ankGut.frueh >= 0.99 && !ankGut.monoton && !ankGut.ohneAbschnitt && ankWende.frueh < 0.5, "Ankunft zurWende M3 der Aufbruch liegt nicht um die Gehzeit vor der Wende"], [!uGut.length && uTaeter.length === 1, "Ankunft eigeneUhr M4 ein Leser liest den Plan mit eigener Uhr"]]; // prettier-ignore
    for (const [x, n] of [[t1.diffs, "Morph"], [t2.diffs, "Proportionen"], [t3.diffs, "Landmarken"], [w && !wacheLeer(core.tagesPlan), "Wache"], [verbKlassen(core.tagesPlan, () => null).length < 2 && verbKlassen(core.tagesPlan, core.tagesHaltung).length >= 2, "Verb"], ...taeter, ...bestandTaeter, ...ackerTaeter, ...koennenTaeter, ...stoffTaeter, ...verbenTaeter, ...spielTaeter, ...morgenTaeter, ...rollenTaeter, ...satzTaeter, ...muehleTaeter])
        if (!x) {
            console.log(`⛔ Selbsttest: ${n}-Injektion NICHT erkannt`);
            fails++;
        }
    urteilEnde(fails, "❌ ROT — die Linse ist blind.", `✅ Selbsttest: alle neunundachtzig injizierten Abweichungen erkannt (${t1.diffs}/${t2.diffs}/${t3.diffs} Treffer, die Wache, das Verb, fünf Täter des Stoßes, drei Täter des Bestands, sieben Täter der Acker-Kette, fünf Täter des Könnens, zehn Täter der Stoffstrom-Kette, sieben Täter der Verben aus der Gestalt, neun Täter der Regel-Grammatik, sieben Täter des Einkaufs und der Ankunft zur Stunde, elf Täter der Rolle und ihres Tages-Angebots, sechzehn Täter des Satzes des Leibs, vier Täter der Mühle).`);
}

const r = runVergleich(neuMorph, core.labProportionen, core.labLandmarks);
const leer = wacheLeer(core.tagesPlan);
const st = stossUrteil(core);
const verb = verbKlassen(core.tagesPlan, core.tagesHaltung);
if (verb.length < 2) st.rot.push(`VERB die Stadt um 12 Uhr steht in ${verb.length} Haltung(en) [${verb.join(", ")}] (Soll ≥ 2) — Täter: koerper tagesHaltung`);
console.log(`  VERB die Stadt um 12 Uhr: ${verb.join(" · ")}`);
const sa = satzUrteil();
for (const z of sa.rot) st.rot.push("SATZ " + z);
console.log(`  SATZ des Leibs: L1 ${sa.krank.anders} von ${sa.krank.n} Kranken stehen anders · L2 ${sa.paare.length} von 3 Künsten trennen Meister und Lehrling [${sa.paare.join(" · ")}] · L3 R² ${sa.uebung.r2 == null ? "—" : sa.uebung.r2.toFixed(3)} über ${sa.uebung.spanne.toFixed(0)} h (Steigung ${sa.uebung.steigung == null ? "—" : sa.uebung.steigung.toFixed(4)}, Band ${Number.isFinite(sa.uebung.soll) ? sa.uebung.soll.toFixed(4) : "—"}) · L4 Lagen am Dorf Sommer ${sa.lagen.sommer.toFixed(3)} · Winter ${sa.lagen.winter.toFixed(3)} · Regen ${sa.lagen.regen.toFixed(3)} · L5 ${sa.namen} Namen im Satz · L6 ${sa.tat.length} Rollen mit Tat lesen den Satz [${sa.tat.join(" · ")}] · L7 der Leib zeigt sein Können [${sa.kunst.join(" · ")}] · ${sa.posten} · Leiber ${sa.leiber} · Standbild ${(sa.standbild || []).join(" · ")} · L8 Wunde Hof ${(100 * sa.leib.wHof).toFixed(1)} % · Werk ${(100 * sa.leib.wWerk).toFixed(1)} % · Ersatzglied ${(100 * sa.leib.e).toFixed(2)} % · Last ${sa.leib.last}/${sa.leib.einkauf} · ${sa.leib.liest} von ${sa.leib.zustand} Leibern gehen ihren Zustand · L9 ${sa.werk.namen} Namen, ${sa.werk.profile} Profile am Werk (${sa.werk.worte} Worte) · L10 Rumpf mit der Last vor dem Leib ${sa.lastVorn.map((v) => v.nm + " " + v.neig.toFixed(1) + "°").join(" · ")} · L11 Hand an der Last im Tun ${sa.tunAnLast.length} · L12 Tun des Worts ${sa.wortTun.filter((x) => x.ok).length} von ${sa.wortTun.length}`);
const be = bestandUrteil(core);
for (const z of be.rot) st.rot.push("BESTAND " + z + " — Täter: koerper BESTAND_GESETZ");
const ak = typeof core.scheuneFassen === "function" && typeof globalThis.__phytoCore.ackerStand === "function"
    ? ackerUrteil(core, globalThis.__phytoCore)
    : { rot: ["C0 der Kern trägt keine Acker-Kette (koerper scheuneHalter/scheuneFassen, phyto ackerStand)"] };
for (const z of ak.rot) st.rot.push("ACKER " + z + " — Täter: koerper scheuneFassen · tagesOrte · phyto ACKER_GESETZ");
if (!ak.rot.length) console.log(`  ACKER Scheune: ${ak.ernten} Ernten in 5 Tagen, steigt an ${ak.steigt}, fällt an ${ak.faellt} Tagen, am Ende ${ak.voll.toFixed(2)} · Frucht bis ${ak.hoch.toFixed(2)} m · Bestand ${ak.halmeM2.toFixed(0)} Halme/m² in Reihen zu ${ak.reiheM} m`);
if (!ak.rot.length) console.log(`  ACKER Reihen im Bild (C7, scripts/lib/reihen-spektrum.cjs): ${ak.reihen.map(([n, z]) => n + " z " + z).join(" · ")}`);
const sk = stoffstromUrteil(core, globalThis.__schmiedeCore);
for (const z of sk.rot) st.rot.push("STOFFSTROM " + z + " — Täter: koerper stoffstromHalter · stoffstromFassen · schmiede STOFFSTROM");
if (!sk.rot.length) console.log(`  STOFFSTROM Halde ${sk.halde0.toFixed(1)} → ${sk.halde.toFixed(1)} kg in 7 Tagen (Erz ${sk.erz.toFixed(1)} kg, Ausbeute ${sk.ausbeute.toFixed(4)}, Eisen ${sk.eisen.toFixed(2)} kg) · ${sk.gegossen} Barren gegossen, ${sk.barren} am Ofen · ${sk.werkzeug} Werkzeuge zu je ${sk.werkzeugKg.toFixed(3)} kg Eisen, ${sk.haende} in der Hand · RENNOFEN ${sk.reisen} Ofenreisen, Kohle-Stapel ${sk.kohle0.toFixed(1)} → ${sk.kohleKg.toFixed(1)} kg (${sk.kohle.toFixed(1)} kg verbrannt, ${(sk.kohle * sk.mj).toFixed(0)} MJ, ${((sk.kohle * sk.mj) / Math.max(1e-9, sk.eisen)).toFixed(1)} MJ je kg Luppe), ${sk.kalt.toFixed(1)} h kalt · Gegenlauf ohne Kohle ${sk.gegen} Barren · HAND ${sk.hand.stuecke} Stücke in der Hand (Lehrling 0,55: ${sk.hand.lehrling} · Meister 1,4: ${sk.hand.meister}), Güte ${sk.hand.gL.toFixed(4)} ↔ ${sk.hand.gM.toFixed(4)}, R² Güte ↔ Hand ${sk.hand.r2.toFixed(3)}, Fehler der Hand ${sk.hand.band[0]} am Band der Guten · ${sk.hand.band[1].toFixed(4)} bei k 0,36`);
const sp = spielUrteil(core);
for (const z of sp.rot) st.rot.push("SPIEL " + z + " — Täter: koerper SPIEL_GESETZ · spielProgramm · spielKampf · spielBrett · spielGeschehen · tagesPlan");
if (!sp.rot.length) console.log(`  SPIEL ${sp.laeufe} Läufe (${sp.laeufer} Läufer): ρ Laufzeit ↔ Leib ${sp.rho.toFixed(3)} (je Lauf ${sp.rhoLauf.toFixed(3)}) · ${sp.kaempfe} Gänge des Zweikampfs: der Stärkere siegt ${(100 * sp.quote).toFixed(1)} % · ${sp.partien} Partien am Brett, ${sp.zuege} Züge, ${sp.widrig} regelwidrig, ${sp.siege} mit Reihe · Ring bis ${sp.zuschauerMax} Zuschauer, Blick am Geschehen ${(100 * sp.blick).toFixed(1)} % von ${sp.proben} (seitab ${(100 * sp.seitab).toFixed(1)} % von ${sp.seit}) · der Tag stellt ${sp.e5}/${sp.e5n} Auftritte · der Raum des Stands: ${sp.raumN} Paare ≥ ${sp.standM} m, das nächste ${sp.raumMin.toFixed(2)} m · der Abend trägt den Weg: ${sp.wegeN} Gäste an ${sp.wegeAbende} Abenden, höchstens ${sp.wegeMax} Wege (${sp.wegeKurz}× sah der Kern ein Stück unter 0,05 h)`); // prettier-ignore
const ek = einkaufUrteil(core);
for (const z of einkaufRot(ek)) st.rot.push(`EINKAUF ${z} — Täter: koerper TAGES_GESETZ.einkauf · tagesEinkaeufer · tagesPlan`);
console.log(`  EINKAUF des Haushalts (Markt ${ek.markt ? "auf " + core.TAGES_GESETZ.einkauf.auf + " Uhr" : "—"}): ${(100 * ek.fenster).toFixed(1)} % der Einkäufer in der Marktzeit, ${(100 * ek.danach).toFixed(1)} % danach daheim oder am Werk, ${ek.ausWerk} vor dem Markt am Werk, ${ek.fremd} von ${ek.n} ohne Einkauf am Markt · die Leute des Markts (${ek.markt}) ab der Öffnung ${(100 * ek.mDa).toFixed(1)} % · ${ek.einer} von ${ek.hn} Haushalten mit genau einem Einkäufer, ${ek.kind} Kinder`); // prettier-ignore
const an = typeof core.tagesKette === "function" ? ankunftUrteil(core, 0.4) : null;
const uhrLeser = eigeneUhr(stammTexte());
if (!an) st.rot.push("ANKUNFT M3 der Kern trägt keine Kette des Tags (koerper tagesKette · tagesZiel)");
else if (an.n < 1000 || an.frueh < 0.99 || an.monoton || an.ohneAbschnitt) st.rot.push(`ANKUNFT M3 der Aufbruch liegt nicht um die Gehzeit vor der Wende: ${(100 * an.frueh).toFixed(1)} % von ${an.n} Wenden (Soll ≥ 99 %), ${an.monoton} Aufbrüche vor der Ankunft, ${an.ohneAbschnitt} Ziele ohne Abschnitt (Soll 0) — Täter: koerper tagesKette · tagesZiel`);
if (uhrLeser.length) st.rot.push(`ANKUNFT M4 ein Leser liest den Plan mit eigener Uhr: ${uhrLeser.join(", ")} (Soll: der EINE Leser ist die Kette, tagesZiel) — Täter: der Leser`);
if (an) console.log(`  ANKUNFT zur Stunde (je Weg 0,4 h): ${(100 * an.frueh).toFixed(1)} % von ${an.n} Wenden brechen um die Gehzeit davor auf · ${an.monoton} vor der Ankunft · ${an.eng} Abschnitte, deren Aufenthalt der Weg frisst (2000 Samen) · Leser mit eigener Uhr im Stamm: ${uhrLeser.length}`);
const ro = rollenUrteil(core);
for (const z of ro.rot) st.rot.push("ROLLEN " + z + " — Täter: koerper TAGES_GESETZ.rollen · tagesPlan · tagesOrte · tagesStreife · tagesJagdHaushalte · tagesBeute · SPIEL_GESETZ.arten.hieb");
console.log(`  ROLLEN die Streife: ${ro.r.streife} Proben in der Runde, ${ro.r.posten} am Posten (${ro.r.werk ? ((100 * ro.r.posten) / ro.r.werk).toFixed(1) : "—"} % des Werks), ${ro.r.runden} Runden (${ro.r.rundenOhne} ohne jeden Punkt), die Kette an ${ro.r.kette} Punkten, das Revier ${ro.r.revier} Punkte, bei 0,3 h je Schritt ${ro.r.aus} Runden ausgelassen, der Abend höchstens ${(ro.r.spaetMax || 0).toFixed(2)} h später, ${ro.r.gefallen} Tage mit gefallenen Abschnitten · die Jagd: ${ro.j.mitRevier}/${ro.j.saaten} Saaten mit Revier, ${ro.j.mitUfer} mit Ufer, ${ro.j.jaeger} mit Jäger, Jagd je Tag [${ro.j.jagdH.join(", ")}] h, Fischfang [${ro.j.fischH.join(", ")}] h, ${ro.j.fremd} fremde Bindungen, Beute an ${ro.j.tage ? ((100 * ro.j.beute) / ro.j.tage).toFixed(1) : "—"} % der Jagdtage, Fang aus dem Nichts ${ro.j.fang} · der Hieb: ${ro.h.kaempfe} Zweikämpfe, ${ro.h.zuege} Züge, ${ro.h.deckung} durch die Deckung, ${ro.h.antwort} von ${ro.h.treffer} Treffern beantwortet, der Stärkere siegt ${ro.h.staerkerSiegt} von ${ro.h.ungleich}`); // prettier-ignore
const mu = muehleUrteil(core, globalThis.__fachwerkCore);
for (const z of mu.rot) st.rot.push("MÜHLE " + z + " — Täter: fachwerk MUEHLE_GESETZ · muehleTrieb · koerper mehlbodenMahlen · der Wirt (Rad-Rolle)");
if (mu.kubik) console.log(`  MÜHLE Flaute ω ${mu.flaute.map((x) => x.toFixed(2)).join(" · ")} rad/s · P(8)/P(5) ÷ (8/5)³ ${mu.kubik.toFixed(4)} · λ ${mu.lambda.toFixed(2)} · ${mu.upm.toFixed(1)} U/min und ${mu.kgH.toFixed(0)} kg Mehl/h bei 6,7 m/s · 24 h Flaute Δ ${mu.tf.d.toFixed(1)} kg ↔ Wind Δ +${mu.tw.d.toFixed(1)} kg (1 357 Esser)`);
const kn = koennenUrteil(core);
for (const z of kn.rot) st.rot.push("KÖNNEN " + z + " — Täter: koerper leibKoennen");
const vb = verbenUrteil(core);
for (const z of vb.rot) st.rot.push("VERBEN " + z + " — Täter: " + VERBEN_TAETER);
console.log(`  VERBEN der Leib der START_PARAMS: Gehen ${vb.w.speed.toFixed(3)} · Sprint ${vb.w.sprintSpeed.toFixed(3)} m/s · Sprung ${vb.h.toFixed(3)} m (Soll 1,5 · 6,8 · 0,53 ± 10 %)${vb.V ? ` · Bein ${vb.V.beinM.toFixed(4)} m, Φ ${vb.V.kraft.toFixed(3)}, Tastgrad des Sprints ${vb.tast.toFixed(4)}` : ""}`);
console.log(`  KÖNNEN lauf über das Gitter ${kn.min.toFixed(3)}–${kn.max.toFixed(3)} (Bezugs-Leib 1: die Mitte der Achsen mit 30 J) · der Median der Dreißigjährigen ${kn.median30.toFixed(4)} · START_PARAMS ${kn.start.toFixed(4)} · der Greis ohne Ton × ${kn.greis.toFixed(3)} des jungen Athleten`);
console.log(`  BESTAND Tausch ${be.sinkt} · Füllung ohne Herstellung ${be.ohneHerstellung} · Wagen ${be.geladen} geladen, ${be.abgeladen} abgeladen · Stand nach 24 h ${be.leer24} · Herstellung ${be.her.toFixed(2)}, Verbrauch ${be.ver.toFixed(2)}`);
urteilEnde(r.points < 500 || r.diffs || leer || st.rot.length, `❌ ROT — Gitter ${r.points} Punkte, ${r.diffs} Abweichungen alt↔neu, ${leer} Proben ohne Wache${st.rot.length ? " · " + st.rot.join(" · ") : ""}`, `✅ DER MENSCH IST EINER — Dial-Gitter ${r.points} Punkte, ${r.values} Werte alt==neu exakt (0 Abweichungen); Proportionen + Landmarken-Urteil identisch; DIE WACHE STEHT zu jeder Stunde; DER STOSS IM GANG: Ausfall ${st.a.ausfall.toFixed(3)} m (Masse ×2 ${st.m.ausfall.toFixed(3)}), erholt ${st.a.erholt.toFixed(3)} s; aus dem Stand ${st.s.map((x) => `${x.dv} m/s → höchstens ${x.vmax.toFixed(2)} m/s, Ruhe nach ${x.ruhe.toFixed(2)} s und ${x.weg.toFixed(1)} m`).join(" · ")}.`);
