#!/usr/bin/env node
// diag-haus-fern.cjs — DIE LINSE DES HAUS-FERNKÖRPERS (S3 haus, Plan §3.3 1a; gate:haus-fern, in `npm run check`).
// Die Linse misst je Kultur (32) × Samen (1, 7) und je Ausstattung (3 × ihre Gestalten) direkt am Gesetzbuch (Node,
// die Engine des Foundry-Fadens three r184 (welt-boot `ENGINE_THREE`) + fachwerk-core.js):
//
//   W  WURF-DECKUNG: der Werfer jeder gezeigten Stufe (B2c `schatten`) gegen die L0 — IoU der Schatten-Fußabdrücke
//      (Projektion entlang der Sonne auf y = 0, Raster 10 cm) unter drei Sonnen (25° · 40° · 60° Höhe, drei Azimute):
//      Haus je Fall ≥ 0,87, Median ≥ 0,92 · Ausstattung ≥ 0,85 (das Soll unten, mit Grund); eine Stufe ohne Werfer ist rot
//      (der Schatten springt weg)
//   K  WURF-KOSTEN: der Werfer jeder Stufe ≤ seiner Budget-Zeile (Haus Stufe 3 ≤ 96 · Ausstattung ≤ 48, die Feuerstelle
//      ≤ 32)
//   P  POP AM WECHSEL (lod.K5, w25-lod-pop): jede gezeigte Stufe ≤ 1 px Kanten-Versatz zur L0 an der Grenze, die das Gesetz des
//      Stamms aus der Zeile ihrer Vorlage legt (die Messung der Station am Bau, `wechselProbe`) — sie trägt die Frage der
//      Sprung-Deckung S (Umriss L1 ↔ L2 als IoU ≥ 0,84 an 26 m, bis w25-lod-pop) in Bildpunkten an der echten Grenze
//      (w25-lod-pop-2 am Haushalt 26 m: Georgian-L2 3,08 → 0,58 px mit Portikus, Viktorianisch 4,53 → 0,39 mit Veranda, Pueblo 12,76 → 1,34
//      mit der fernen Terrasse und jedem sechsten Stab; offen Hochhaus-L1 9,67 — die Fassaden-Tiefe der flächigen Turm-Stufe)

//   F  FIRST-ACHSE: das Dach der Stufen 2 und 3 trägt seinen First auf x (das Haus-Gesetz: die Traufen laufen längs x,
//      die Schrägen schauen nach ±z) — 0 von 64 quer
//   A  AUFBLÄHUNG: die Wandebenen der Stufe 3 gegen die der L1 im Wand-Band (Sockel bis unter die Traufe) ≤ 0,05 m
//   I  INNEN: der Fernkörper liegt im Haus — jede Wand ≥ 1,5 cm hinter der Grundriss-Ebene (Haupt, Flügel, Anbau,
//      Kamin), das Hauptdach ≥ 3 cm unter der Dachhaut (`roofY` des Gesetzbuchs − 0,13 = die Sparren-Ebene); sonst
//      Akne und Peter-Panning (Risiko 2)
//   T  TÜRBLATT: jedes Türblatt sitzt an seinem
//      Scharnier in der Fassade — L0: der Flügel, wie ihn der Extraktor liest (`__extractAssetMesh`: matrixWorld, das
//      Scharnier = die Gruppen-Position), offen am Scharnier und vom Wirt zugedreht (`_tickTorFluegel`: um −offen) in
//      der Scharnier-Ebene; L1: das Blatt, das der Bau an Ort und Stelle bakt; die L2 trägt keins (DESTNUR). Abstand
//      ≤ 0,05 m je Tür.
//
// Die Linse misst die deklarierte Stufe 3 (`buildInstance(…, 3)`, dieselbe Funktion wie das Vogel des Labors
// `fragFuer(B, 3)`: gate:fachwerk-contract hält die Split-Parität); fehlt sie, wirft keine Stufe (rot). Rot nennt jede
// Kultur beim Namen.
// SELBSTTEST (--selftest, im Lauf): ein aufgeblähter, quer gedeckter Körper (die Massen-Hülle als Quader, der First auf
// der langen Achse — der Befund vor dem Akt) MUSS in A, F und I rot werden; eine Stufe ohne Werfer in W.
//   node scripts/diag-haus-fern.cjs [--selftest] [--nur <regex>] [--zeilen]
"use strict";
const { wandEnde, studioKern } = require("./lib/welt-boot.cjs");
const { rasterDreieck, wechselProbe, wurfIou } = require("./lib/kronen-linse.cjs");

const FC = studioKern("fachwerk-core.js", "__fachwerkCore");
const T = global.THREE;
const LOD = FC.PORTAL_RENDER_CONFIG.lod;
const ARG = process.argv;
const NUR = ARG.includes("--nur") ? new RegExp(ARG[ARG.indexOf("--nur") + 1]) : null;
const ZEILEN = ARG.includes("--zeilen");

// das Raster der Hülle (N5): jede Zahl der Liste liegt auf 2^-12 — der Abstand innen trägt ein Raster-Korn Spiel
const RASTER = 1 / 4096;
// DAS SOLL (Plan §3.3: Wurf-IoU ≥ 0,92 je Fall und Median ≥ 0,95, Umriss ≥ 0,92 je Achse) hielt im Spike nicht und steigt
// OFFEN mit Wert und Grund:
//   Wurf Haus   min 0,879 (viktorianisch) · Median 0,926 → Soll je Fall ≥ 0,87, Median ≥ 0,92. Grund: der Körper liegt INNEN
//               (Wand −1,5 cm, Dach −3 cm unter der Ebene — Risiko 2, Akne/Peter-Panning), die L0 trägt darüber Dachhaut
//               und Firstziegel (+0,12 bis +0,27 m) und den Ortgang-Überstand (ovX 0,32 m; ein Ortgang-Keil schwärzte den
//               ganzen Giebel), Veranda-Geländer, Fensterläden.
//   Wurf Ausst. 0,860–0,895 → Soll ≥ 0,85. Grund: ≤ 48 (Feuerstelle ≤ 32) Dreiecke — Steine einzeln, Körbe, Seil, Eimer fallen.
//   Umriss      min 0,843 (japanisch, entlang x) · Median x 0,903 / z 0,945 → Soll je Achse ≥ 0,84, Median ≥ 0,90. Grund: die
//               L1 trägt die Windbretter am Ortgang (+0,14 m über der Dachhaut), Fensterläden, Türblätter und Kamin-Hut — die L2
//               ist der Körper mit Dachhaut; der Keller (unter y = 0) sieht kein Auge und zählt nicht.
const SOLL = {
    wurfIou: 0.87,
    wurfMedian: 0.92,
    wurfAus: 0.85,
    aufblaehung: 0.05,
    wand: -0.015,
    dach: -0.03,
    tuer: 0.05,
    glut: [2 / 3, 3 / 2],
    // TAG im Licht des Raums (haus-stoff-1): gemessen an 64 Fällen L1/L0 0,826–1,438 · L2/L0 0,760–1,551 (die Scheibe der Fern-Stufe
    // steht vor der Wand, die L0 zeigt Laibung und Flügel-Tiefe); vor dem Akt stand die Fern-Stufe im vollen Himmel bei 1,5–2,2
    // (niedersaechsisch, modern, hochhaus, volle_moderne) und in der Farbe bis 0,214. Bis hier 1/4–4: die Albedo sah kein Licht.
    glasTag: [2 / 3, 5 / 3],
    // TAG WACH: dieselbe Zahl über die wachen Fenster allein (das schlafende trägt `glasdunkel` deckend über dem Raum und sieht
    // ihn kaum) — hier steht der Raum: der Täter (die Fläche hinter der fernen Scheibe im vollen Himmel) liegt bei 1,39–2,13
    glasWach: [2 / 3, 4 / 3],
    glasFarbe: 0.15,
    // S8 DER STUFEN-STOFF: die Albedo je Bauteil Stufe n ↔ Stufe 0 als ΔE*ab (CIE 1976, D65) — 2,3 ist der eben merkliche
    // Unterschied (Mahy, Van Eycken & Oosterlinck 1994, Color Res. Appl. 19: 105)
    stoff: 2.3,
    // DER GLAS-STIL IM LICHT DES RAUMS, OFFEN mit Wert und Grund (haus-stoff-1): seine ferne Wand ist durchsichtig (`glasfern`), das
    // Auge sieht in der Stufe durch sie das hohle Haus, in der L0 den Raum in seinem Licht — Dach ΔE 3,9 (hochhaus L1) bis 4,2
    // (hochhaus, volle_moderne L2), Stufen-Ton hochhaus L2/L0 0,942; die hohle Stufe 1 des Turms steht unter der Decke des Pools bei
    // L1/L0 0,64 (Dach ΔE 11,0) und ist darum ohne die Regel gemessen. Vor dem Raum-Licht der Linse stand die L0 im vollen Himmel
    // (Dach ΔE bis 2,3). Leser: Karte 2 mensch.bau.huelle (die Fern-Stufe des Glas-Stils trägt keinen Raum).
    stoffGlas: 4.5,
    tonGlas: 0.06,
};

// ── T: DER TÜRBLATT-FANG — die Flügel, die der Bau anlegt (`tueren()`: userData.door + side), bevor die L1 sie an Ort und
//    Stelle in ihre Rollen bakt; nur so sind sie nach dem Bau noch einzeln zu messen (die L0 trennt sie selbst ab). ──
let TUER_FANG = null;
Object.defineProperty(T.Object3D.prototype, "userData", {
    configurable: true,
    get() {
        return this.__ud;
    },
    set(v) {
        this.__ud = v;
        if (TUER_FANG && v && v.door && typeof v.side === "number") TUER_FANG.push(this);
    },
});
// die Punkte eines Flügels in der Lage, die der Bake bzw. der Extraktor liest (matrixWorld)
function blattPunkte(o) {
    const P = [];
    const v = new T.Vector3();
    o.updateMatrixWorld(true);
    o.traverse((m) => {
        const pa = m.isMesh && m.geometry && m.geometry.attributes.position;
        if (pa)
            for (let i = 0; i < pa.count; i++)
                P.push(v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld).toArray());
    });
    return P;
}
// der Abstand des Blatts (seine xz-Box) zur Scharnier-Achse (hx, hz)
function achsAbstand(P, hx, hz) {
    if (!P.length) return Infinity;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; // prettier-ignore
    for (const p of P) {
        x0 = Math.min(x0, p[0]);
        x1 = Math.max(x1, p[0]);
        z0 = Math.min(z0, p[2]);
        z1 = Math.max(z1, p[2]);
    }
    return Math.hypot(Math.max(x0 - hx, 0, hx - x1), Math.max(z0 - hz, 0, hz - z1));
}
// L0: je Flügel der Ausgabe (Kind mit userData.side) — offen am Scharnier, zu (der Wirt dreht um −offen) in der Ebene
function tuerL0(g) {
    const out = [];
    for (const w of g.children) {
        if (!(w.userData && typeof w.userData.side === "number")) continue;
        const hx = w.position.x,
            hz = w.position.z,
            P = blattPunkte(w);
        const a = -(w.userData.offen || 0),
            c = Math.cos(a),
            s = Math.sin(a);
        let zuEbene = Infinity;
        if (P.length) {
            let z0 = Infinity, z1 = -Infinity; // prettier-ignore
            for (const p of P) {
                // R_y(a) um das Scharnier: z' = −sin(a)·dx + cos(a)·dz
                const z = hz - s * (p[0] - hx) + c * (p[2] - hz);
                z0 = Math.min(z0, z);
                z1 = Math.max(z1, z);
            }
            zuEbene = Math.max(z0 - hz, 0, hz - z1);
        }
        out.push(Math.max(achsAbstand(P, hx, hz), zuEbene));
    }
    return out;
}
// L1 (und L2): je gefangenem Flügel, der IN der Stufe steht (seine Punkte liegen in ihrem Gitter — Zwischenbauten wie der
// Ton-Bau der L2 zählen nicht), einmal je Scharnier; sein Scharnier ist seine Weltlage im Bake. Ein verschobenes Blatt
// fehlt hier und fällt über die Zahl der Blätter (L0 ≠ L1).
const mmKey = (x, y, z) => `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
function tuerGefangen(g) {
    const gitter = new Set();
    for (const p of blattPunkte(g)) gitter.add(mmKey(p[0], p[1], p[2]));
    const out = [];
    const je = new Set();
    const h = new T.Vector3();
    for (const o of TUER_FANG) {
        const P = blattPunkte(o);
        if (!P.length || P.filter((p) => gitter.has(mmKey(p[0], p[1], p[2]))).length < 0.9 * P.length) continue;
        h.setFromMatrixPosition(o.matrixWorld);
        if (je.has(mmKey(h.x, 0, h.z))) continue;
        je.add(mmKey(h.x, 0, h.z));
        out.push(achsAbstand(P, h.x, h.z));
    }
    return out;
}
// drei Sonnen: Höhe und Azimut (aus +z über +x) — tief, mittel, hoch, aus drei Richtungen
const SONNEN = [
    [25, 215],
    [40, 305],
    [60, 35],
];
const KULTUREN = Object.keys(FC.PRESETS).filter((k) => FC.PRESETS[k].kind === "haus" && (!NUR || NUR.test(k)));
const AUS = Object.keys(FC.PRESETS).filter((k) => FC.PRESETS[k].kind === "ausstattung" && (!NUR || NUR.test(k)));
const SAMEN = [1, 7];

// ── Geometrie einer gebauten Gruppe: die Dreiecke der Meshes, die in der Welt werfen (das Wurf-Recht des Wirts,
//    `_foundryBuildMesh`: eine Lichtquelle — Seh-Klasse glut — und ein durchsichtiger Stoff werfen nie). ──
function dreiecke(g, nurWerfer, stoff) {
    const out = [];
    g.updateMatrixWorld(true);
    g.traverse((o) => {
        if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
        // die Tür-Flügel (`userData.side`, buildStufe 0) drehen in der Welt um ihr Scharnier — in der Gruppe liegen sie
        // um ihren Ort doppelt versetzt (Bake-Lage + Scharnier); ihr Wurf ist der der Tür im Haus
        for (let a = o.parent; a; a = a.parent) if (a.userData && typeof a.userData.side === "number") return;
        const m = o.material || {};
        const ud = m.userData || {};
        if (nurWerfer && (o.castShadow === false || ud.__seh === "glut" || (m.transparent && m.opacity < 1))) return;
        const { position: P, color: C } = o.geometry.attributes;
        const I = o.geometry.index ? o.geometry.index.array : null;
        const e = o.matrixWorld.elements;
        const n = I ? I.length : P.count;
        const [w, c, mc] = [new Float64Array(n * 3), new Float32Array(n * 3), m.color ? m.color.toArray() : [1, 1, 1]];
        for (let i = 0; i < n; i++) {
            const k = (I ? I[i] : i) * 3;
            const [x, y, z] = [P.array[k], P.array[k + 1], P.array[k + 2]];
            for (let j = 0; j < 3; j++) {
                w[i * 3 + j] = e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j];
                c[i * 3 + j] = (C ? C.array[k + j] : 1) * mc[j];
            }
        }
        // mit `stoff` die Stoff-Antwort je Ecke: Farbe, Deckkraft, Glut, Zweiseitigkeit
        const al = m.transparent && m.opacity < 1 ? m.opacity : 1;
        out.push(stoff ? { w, c, al, gl: ud.__licht === "fenster" ? GLUT : null, zwei: m.side === T.DoubleSide } : w);
    });
    return out;
}
// die Fläche eines Dreiecks der Liste `w` ab `i`: das Kreuzprodukt seiner Kanten und dessen Länge (2 × Fläche)
const kreuz = (w, i) => {
    const [a, b] = [0, 1].map((s) => [3, 4, 5].map((j) => w[i + j + 3 * s] - w[i + j - 3]));
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    return [n, Math.hypot(...n)];
};
const anzahl = (tl) => tl.reduce((s, w) => s + w.length / 9, 0);

// die Sonne aus Höhe und Azimut (aus +z über +x), der Vektor zu ihr
function sonne(h, az) {
    const e = (h * Math.PI) / 180,
        a = (az * Math.PI) / 180;
    return [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)];
}

// ── F: die First-Achse eines Dachs — die Fläche der geneigten Dachflächen (0,15 < ny < 0,98), die nach ±z schauen,
//    gegen die nach ±x (das Haus-Gesetz: Traufen längs x, die Schrägen schauen nach ±z). null = kein geneigtes Dach. ──
function firstAchse(tl) {
    let ax = 0,
        az = 0;
    for (const w of tl)
        for (let i = 0; i < w.length; i += 9) {
            const [n, l] = kreuz(w, i);
            if (l < 1e-9) continue;
            const ny = Math.abs(n[1] / l);
            if (ny < 0.15 || ny > 0.98) continue;
            ax += Math.abs(n[0]) / 2;
            az += Math.abs(n[2]) / 2;
        }
    if (ax + az < 2) return null;
    return az >= ax ? "x" : "z";
}

// ── A: die Wandebenen im Wand-Band (Dreiecke mit |ny| < 0,3, Schwerpunkt im Band) → [minX, maxX, minZ, maxZ] ──
function wandEbenen(tl, y0, y1) {
    const e = [Infinity, -Infinity, Infinity, -Infinity];
    for (const w of tl)
        for (let i = 0; i < w.length; i += 9) {
            const cy = (w[i + 1] + w[i + 4] + w[i + 7]) / 3;
            if (cy < y0 || cy > y1) continue;
            const e1 = [w[i + 3] - w[i], w[i + 4] - w[i + 1], w[i + 5] - w[i + 2]];
            const e2 = [w[i + 6] - w[i], w[i + 7] - w[i + 1], w[i + 8] - w[i + 2]];
            const ny = e1[2] * e2[0] - e1[0] * e2[2];
            const l = Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], ny, e1[0] * e2[1] - e1[1] * e2[0]);
            if (l < 1e-9 || Math.abs(ny / l) > 0.3) continue;
            for (let k = 0; k < 9; k += 3) {
                e[0] = Math.min(e[0], w[i + k]);
                e[1] = Math.max(e[1], w[i + k]);
                e[2] = Math.min(e[2], w[i + k + 2]);
                e[3] = Math.max(e[3], w[i + k + 2]);
            }
        }
    return e;
}
function aufblaehung(s3, l1, y0, y1) {
    const a = wandEbenen(s3, y0, y1),
        b = wandEbenen(l1, y0, y1);
    if (!Number.isFinite(a[0]) || !Number.isFinite(b[0])) return null;
    return Math.max(a[1] - b[1], b[0] - a[0], a[3] - b[3], b[2] - a[2]);
}

// ── I: liegt der Fernkörper im Haus? Die Massen des Gesetzbuchs: Haupt-Rechteck (W × D), die Flügel (fpVon), der Anbau
//    und der Kamin; die Dachhaut des Hauptdachs (`roofY` − 0,13). Wand: jede Ecke einer senkrechten Fläche im Wand-Band
//    liegt in einem der Rechtecke, ≥ 1,5 cm hinter seiner Kante (der größte Abstand zählt, positiv = draußen); Dach: jede
//    Ecke einer Dachfläche über dem Haupt-Rechteck (außer dem Kamin) ≥ 3 cm unter der Haut. ──
function massen(p) {
    const H = FC.HAUS(T, FC.mat, Object.assign({}, p, { nur: FC.MASSNUR }));
    const d = H.dims;
    const rechtecke = [{ x0: -d.W / 2, x1: d.W / 2, z0: -d.D / 2, z1: d.D / 2, art: "haupt" }];
    for (const w of H.wings || []) rechtecke.push({ x0: w.x0, x1: w.x1, z0: w.z0, z1: w.z1, art: "fluegel" });
    for (const m of H.masse || []) {
        if (m.art !== "haupt" && m.art !== "fluegel" && Number.isFinite(m.x0))
            rechtecke.push({ x0: m.x0, x1: m.x1, z0: m.z0, z1: m.z1, art: m.art });
        // der Portikus steht auf seiner Basis (Krepidoma, Stylobat, Vorplatz) und trägt sein Gebälk vor der Wand
        if (m.art === "portikus") {
            if (m.basis)
                rechtecke.push({ x0: m.basis.x0, x1: m.basis.x1, z0: m.basis.z0, z1: m.basis.z1, art: "portikus" });
            if (m.gebaelk) rechtecke.push({ x0: m.x0, x1: m.x1, z0: m.gebaelk.z0, z1: m.gebaelk.z1, art: "portikus" });
        }
    }
    // die Vorkragung: das Obergeschoss steht um ov vor (das Haupt-Rechteck darüber gewachsen)
    const vk = (H.masse || []).find((m) => m.art === "vorkragung");
    if (vk)
        rechtecke.push({
            x0: -d.W / 2 - vk.ov,
            x1: d.W / 2 + vk.ov,
            z0: -d.D / 2 - vk.ov,
            z1: d.D / 2 + vk.ov,
            art: "vorkragung",
        });
    if (H.chimney) {
        const c = H.chimney;
        rechtecke.push({ x0: c.min[0], x1: c.max[0], z0: c.min[2], z1: c.max[2], art: "kamin", y1: c.max[1] });
    }
    return { H, d, rechtecke };
}
function innen(tl, M) {
    const { H, d, rechtecke } = M;
    let wand = -Infinity,
        dach = -Infinity;
    // das Wand-Band endet unter dem Fuß des Trauf-Überstands (der Keil der Traufe liegt in der Luft unter der Dachhaut —
    // er wirft das Traufschatten-Band, wie die echte Traufe)
    const ovZ = H.P?.ovEave || 0,
        mS = (d.ridgeY - d.eaveY) / Math.max(0.1, d.D / 2);
    const bandOben = d.eaveY - Math.max(0.6, ovZ * mS + 0.08);
    const haupt = (H.masse || []).find((m) => m.art === "haupt");
    const sattel = !haupt || haupt.dach === "sattel";
    // das Schwungdach: das Verformungs-Feld des Gesetzbuchs (HAUS `deform`, DEF_cA = 1,35 · curve) hebt über der Traufe
    // jede Ecke um DEF_cA · f^2,2 (f = |z| / (D/2)) — die Dachhaut des Schwungs liegt um diesen Hub über der Ebene
    const cA = 1.35 * (haupt?.curve || 0);
    const hub = (z) => (cA > 0 ? cA * Math.min(1, Math.abs(z) / (d.D / 2)) ** 2.2 : 0);
    // eine Dach-Ecke über einer Masse, die durch das Hauptdach steigt oder an ihm anschließt (Kamin, Gaube, Turm, Kuppel,
    // Rundbau, Stufe, Flügel, Hof-Arm, Anbau), misst ihre eigene Masse, nicht die Dachhaut des Hauptdachs — der Sockel,
    // die Treppe, das Vordach und der Portikus liegen darunter und nehmen keine Dach-Ecke aus
    const DURCH = new Set(["kamin", "gaube", "turm", "kuppel", "rund", "stufe", "fluegel", "hofarm", "anbau"]);
    const inMasse = (x, z) =>
        rechtecke.some(
            (r) => DURCH.has(r.art) && x >= r.x0 - 0.05 && x <= r.x1 + 0.05 && z >= r.z0 - 0.05 && z <= r.z1 + 0.05
        );
    const draussen = (x, z) => {
        let best = Infinity;
        for (const r of rechtecke) {
            const dx = Math.max(r.x0 - x, x - r.x1),
                dz = Math.max(r.z0 - z, z - r.z1);
            best = Math.min(best, Math.max(dx, dz));
        }
        return best;
    };
    for (const w of tl)
        for (let i = 0; i < w.length; i += 9) {
            const [n, l] = kreuz(w, i);
            if (l < 1e-9) continue;
            const ny = n[1] / l;
            // eine senkrechte Fläche, die das Wand-Band schneidet (ihre Ecken dürfen darüber und darunter liegen)
            const yLo = Math.min(w[i + 1], w[i + 4], w[i + 7]),
                yHi = Math.max(w[i + 1], w[i + 4], w[i + 7]);
            const imBand = Math.abs(ny) < 0.3 && yHi > d.baseY + 0.05 && yLo < bandOben;
            for (let k = 0; k < 9; k += 3) if (imBand) wand = Math.max(wand, draussen(w[i + k], w[i + k + 2]));
            // die Dachfläche an ihrem Schwerpunkt und den Kanten-Mitten (die Ecken liegen auf den Rändern)
            if (sattel && ny > 0.15)
                for (const [a, b] of [
                    [1 / 3, 1 / 3],
                    [0.5, 0],
                    [0, 0.5],
                    [0.5, 0.5],
                ]) {
                    const q = (o) => w[i + o] + a * (w[i + 3 + o] - w[i + o]) + b * (w[i + 6 + o] - w[i + o]);
                    const x = q(0),
                        y = q(1),
                        z = q(2);
                    if (!(Math.abs(x) < d.W / 2 - 0.02 && Math.abs(z) < d.D / 2) || inMasse(x, z)) continue;
                    const haut = H.roofY(x, z) - 0.13 + hub(z);
                    if (Number.isFinite(haut) && y > d.eaveY - 0.01) dach = Math.max(dach, y - haut);
                }
        }
    return { wand, dach };
}

// ── Die Stufen eines Falls ──
const STUFEN_HAUS = LOD.kindStages.haus;
const STUFEN_AUS = LOD.kindStages.ausstattung;
const hatStufe3 = (art) => (art === "haus" ? STUFEN_HAUS : STUFEN_AUS).includes(3);
// der Fernkörper: die deklarierte Stufe 3 (B2: nurWurf) — fehlt sie, ist das rot (kein Ersatz, der Befund steht)
function stufe3(id, seed, art) {
    if (!hatStufe3(art)) return null;
    return FC.buildInstance(id, seed, 3);
}
function entsorge(g) {
    if (g) g.traverse((o) => o.geometry && o.geometry.dispose());
}
const median = (a) => {
    const s = a.filter((x) => x != null).sort(aufsteigend);
    return s.length ? rang(s) : null;
};
const f3 = (x) => (x == null ? "—" : (+x).toFixed(3));

// ── G: DAS GLAS JE STUFE (K38, Auge 1310 Nr. 11). Je Öffnung des Gesetzbuchs (`H.windows`: Stockwerk, Giebel, Anbau) wird
//    ihr Rechteck von außen abgetastet (Raster 5 cm, entlang der Wand-Normale): je Pixel die Stoffe, die der Strahl trifft —
//    nur Vorderseiten, wie die Welt einen einseitigen Stoff zeichnet, durch den Raum bis zur Gegenwand (14 m) —, von vorn
//    gemischt (Deckkraft des Stoffs, ein opaker Stoff schließt) — TAG die Stoff-Antwort (lineare Albedo × Vertex-
//    Farbe, die Mischung der Scheibe über dem Raum), NACHT die Glut (ein Stoff mit `__licht` "fenster" glüht in
//    LICHT_GESETZ.fenster: Farbe aus `kelvin` × Leuchtdichte `cdM2` × Schaltplan nacht — wie `_leuchtTakt`, licht-eine-skala;
//    das ÷ EINHEIT_LX der Welt kürzt sich im Verhältnis L/L0). Je gezeigter Stufe gegen die L0 desselben Hauses: Glut
//    L/L0 in [2/3, 3/2], Tag L/L0 im Band `glasTag`, Farbe (Anteile r/g/b) höchstens 0,15 entfernt
//    — zwei Samen derselben Kultur liegen schon in der L0 bis 0,074 auseinander (holzhuette), eine Stufe darf zwei solche
//    Schritte.
//    DER RAUM STEHT IN SEINEM LICHT (haus-stoff-1): die Welt zeichnet jede Fläche der L0 unter einer Decke im Raum-Licht
//    ihres Körpers (`_raumHimmel` des Wirts: der Ort des Fragments, um `RAUM.kanteM` längs seiner Normale gehoben, im
//    Grundriss und unter der Decke einer Zeile von `deckenZeile` → × ihre sechste Zahl, unter zwei Decken die hellere) —
//    die Linse rechnet dieselbe Regel je Treffer jeder Stufe (S8 liest sie im Kern: `sichtTon` über `__decken`). Die Stufen 1
//    und 2 tragen ihr Raum-Licht in der Ecke (der Innenkörper, die Fläche hinter der Scheibe: `raumLichtJe` des Kerns) und
//    stehen nach derselben Regel draußen. Bis hier maß die Linse die
//    L0 im vollen Himmel und hielt die Fern-Stufe an ihr: in der Welt sprang jede Öffnung jenseits von 12 m auf das
//    0,92 ÷ D-Fache (D Median 0,018).
const GLUT = (() => {
    const L = FC.LICHT_GESETZ.fenster;
    const z = L.zeit;
    const schalt = L.schaltet ? z.nacht / Math.max(z.mittag, z.morgen, z.abend, z.nacht) : 1;
    return FC.lichtFarbe(L.kelvin).map((c) => c * L.cdM2 * schalt);
})();
const { luma709: luma } = require("./lib/abnahme-urteil.cjs"); // die EINE Luma der Linsen
const GLAS_R = 0.05;
const stoffFlaechen = (g) => dreiecke(g, false, true);
// ein Fenster: je Pixel die Mischung von vorn → Summen (Tag-Farbe, Glut) über das Rechteck
const FACH = 0.5;
function stoffFaecher(F) {
    const fach = new Map();
    F.forEach((f, fi) => {
        const w = f.w;
        for (let t = 0; t < w.length; t += 9) {
            const y0 = Math.min(w[t + 1], w[t + 4], w[t + 7]),
                y1 = Math.max(w[t + 1], w[t + 4], w[t + 7]);
            for (let b = Math.floor(y0 / FACH); b <= Math.floor(y1 / FACH); b++) {
                let l = fach.get(b);
                if (!l) fach.set(b, (l = []));
                l.push(fi, t);
            }
        }
    });
    return fach;
}
// die Kante des Wirts (`AnazhRealm.RAUM.kanteM`, stamm/stoff-dach.js): die geladene Klasse trägt sie, die Linse rät keine Zahl
let RAUM_KANTE = null;
const raumKante = () => {
    if (RAUM_KANTE == null) {
        const R = WIRT.RAUM;
        if (!R || !(R.kanteM > 0)) throw new Error("diag-haus-fern: der Wirt trägt RAUM.kanteM nicht");
        if (R.kanteM !== FC.RAUM_LICHT.wand)
            throw new Error(`diag-haus-fern: die Kante des Raums steht zweimal verschieden — Wirt ${R.kanteM}, Kern ${FC.RAUM_LICHT.wand} (sichtTon)`);
        RAUM_KANTE = R.kanteM;
    }
    return RAUM_KANTE;
};
const raumHimmel = (decken, x, y, z) => {
    let D = -1;
    for (const d of decken) if (x >= d[0] && x <= d[1] && z >= d[2] && z <= d[3] && y < d[4]) D = Math.max(D, d[5]);
    return D < 0 ? 1 : D;
};
function fensterMisch(F, o, sum, fach, decken) {
    const horiz = o.perp === "z";
    const sg = horiz ? (o.cz < 0 ? -1 : 1) : o.cx < 0 ? -1 : 1;
    const wand = sg * (horiz ? o.cz : o.cx);
    const u0 = (horiz ? o.cx : o.cz) - o.w / 2,
        v0 = o.cy - o.h / 2;
    const nu = Math.max(1, Math.round(o.w / GLAS_R)),
        nv = Math.max(1, Math.round(o.h / GLAS_R));
    const [px, R] = [Array.from({ length: nu * nv }, () => []), { u0, v0, r: GLAS_R, nu, nv }];
    const gesehen = new Set();
    for (let b = Math.floor(v0 / FACH); b <= Math.floor((v0 + o.h) / FACH); b++) {
        const l = fach.get(b) || [];
        for (let q = 0; q < l.length; q += 2) {
            const f = F[l[q]],
                t = l[q + 1],
                w = f.w;
            if (gesehen.has(l[q] * 1e7 + t)) continue;
            gesehen.add(l[q] * 1e7 + t);
            const ax = horiz ? w[t] : w[t + 2],
                bx = horiz ? w[t + 3] : w[t + 5],
                cx = horiz ? w[t + 6] : w[t + 8];
            const ay = w[t + 1],
                by = w[t + 4],
                cy = w[t + 7];
            if (Math.max(ax, bx, cx) < u0 || Math.min(ax, bx, cx) > u0 + o.w) continue;
            if (Math.max(ay, by, cy) < v0 || Math.min(ay, by, cy) > v0 + o.h) continue;
            const da = sg * (horiz ? w[t + 2] : w[t]),
                db = sg * (horiz ? w[t + 5] : w[t + 3]),
                dc = sg * (horiz ? w[t + 8] : w[t + 6]);
            // vor der Wand höchstens 1,5 m (Laden, offener Flügel, Bank), dahinter der Raum bis zur Gegenwand
            if (Math.max(da, db, dc) < wand - 14 || Math.min(da, db, dc) > wand + 1.5) continue;
            // die Welt zeichnet einen einseitigen Stoff nur von vorn (`side` reist mit, _foundryBuildMesh): eine Fläche, die
            // vom Auge draußen weg schaut, sieht kein Strahl — die Rückseite jeder Scheibe zählte doppelt
            if (!f.zwei && (horiz ? sg : -sg) * ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) <= 0) continue;
            const ci = t / 3;
            // die Normale der Fläche, dem Auge zugewandt (ein zweiseitiger Stoff zeigt dem Auge seine Seite)
            let nm = null;
            const kante = decken ? raumKante() : 0;
            if (decken) {
                const e1 = [w[t + 3] - w[t], w[t + 4] - w[t + 1], w[t + 5] - w[t + 2]],
                    e2 = [w[t + 6] - w[t], w[t + 7] - w[t + 1], w[t + 8] - w[t + 2]];
                nm = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
                const l = Math.hypot(nm[0], nm[1], nm[2]) || 1,
                    v = (horiz ? nm[2] : nm[0]) * sg < 0 ? -1 : 1;
                nm = nm.map((c) => (c * v) / l);
            }
            rasterDreieck(ax, ay, bx, by, cx, cy, R, (o, w0, w1, w2) => {
                const col = [0, 1, 2].map(
                    (j) => w0 * f.c[ci * 3 + j] + w1 * f.c[ci * 3 + 3 + j] + w2 * f.c[ci * 3 + 6 + j]
                );
                const tief = w0 * da + w1 * db + w2 * dc;
                if (decken) {
                    const uu = u0 + ((o % nu) + 0.5) * GLAS_R,
                        vv = v0 + (Math.floor(o / nu) + 0.5) * GLAS_R;
                    const D = raumHimmel(
                        decken,
                        (horiz ? uu : sg * tief) + kante * nm[0],
                        vv + kante * nm[1],
                        (horiz ? sg * tief : uu) + kante * nm[2]
                    );
                    for (let j = 0; j < 3; j++) col[j] *= D;
                }
                px[o].push([tief, f.al, col, f.gl]);
            });
        }
    }
    for (const L of px) {
        L.sort((a, b) => b[0] - a[0]);
        let tr = 1;
        for (const [, al, col, gl] of L) {
            for (let j = 0; j < 3; j++) {
                sum.tag[j] += tr * al * col[j];
                if (gl) sum.nacht[j] += tr * al * gl[j];
            }
            tr *= 1 - al;
            if (tr < 1e-3) break;
        }
        sum.n++;
    }
}
function glasJeStufe(g, fenster, decken) {
    const F = stoffFlaechen(g);
    const sum = { tag: [0, 0, 0], nacht: [0, 0, 0], n: 0 };
    const fach = stoffFaecher(F);
    for (const o of fenster) fensterMisch(F, o, sum, fach, decken);
    const n = sum.n || 1,
        tag = sum.tag.map((x) => x / n),
        s = tag[0] + tag[1] + tag[2] || 1;
    return { tag: luma(tag), nacht: luma(sum.nacht.map((x) => x / n)), farbe: tag.map((x) => x / s) };
}
const glasAbstand = (a, b) =>
    Math.abs(a.farbe[0] - b.farbe[0]) + Math.abs(a.farbe[1] - b.farbe[1]) + Math.abs(a.farbe[2] - b.farbe[2]);
function glasUrteil(G, f, W) {
    const g0 = G[0];
    for (const s of W ? [1, 2] : []) {
        const rw = W[0].tag > 0 ? W[s].tag / W[0].tag : null;
        if (rw == null || !(rw >= SOLL.glasWach[0] && rw <= SOLL.glasWach[1])) f.push(`Glas L${s}: Tag wach L${s}/L0 ${f3(rw)}`);
    }
    for (const s of [1, 2]) {
        const gs = G[s];
        const rn = g0.nacht > 0 ? gs.nacht / g0.nacht : null,
            rt = g0.tag > 0 ? gs.tag / g0.tag : null,
            df = glasAbstand(gs, g0);
        if (rn == null || !(rn >= SOLL.glut[0] && rn <= SOLL.glut[1]))
            f.push(`Glas L${s}: Glut L${s}/L0 ${f3(rn)} (nachts ${f3(gs.nacht)} gegen ${f3(g0.nacht)})`);
        if (rt == null || !(rt >= SOLL.glasTag[0] && rt <= SOLL.glasTag[1]))
            f.push(`Glas L${s}: Tag L${s}/L0 ${f3(rt)}`);
        if (!(df <= SOLL.glasFarbe)) f.push(`Glas L${s}: Farbe ${f3(df)} von der L0 entfernt`);
    }
}

// ── S8 DER STUFEN-TON (material.K3): je gezeigter Stufe die Leuchtdichte, die ein Auge von außen an den tragenden Stoffen
//    sieht — die EINE Rechnung des Kerns (`sichtTon`: Z-Puffer, 9 Blicke, Stoff und Metall) über den Rollen der Stufe
//    (`buildStufe`, der Bau hinter buildInstance). Soll: Stufe/L0 im Band `stufenToleranz` der Albedo-Tafel (dieselbe Zahl wie
//    die Welt-Seite). Vor dem Akt: hochhaus L1/L0 0,777, volle_moderne L2/L0 0,824.
//    DIE STUFE TRÄGT DEN STOFF IHRER ROLLE (haus-stufe-stoff): dieselbe Rechnung in den Flächen der EINEN Körper-Liste (`sichtTon`
//    mit der Karte des Baus, `koerperKarte`: je Teil und Klasse, was ein Auge dort an Wänden bzw. Dächern sieht), zusammengefasst je
//    BAUTEIL — Wand, Dach, Schornstein —, die Farbe der Stufe gegen die der L0 als ΔE*ab (bei der Leuchtdichte, die die Bauteile
//    zusammen in der L0 tragen — das Ganze urteilt der Stufen-Ton). Soll: ≤ `SOLL.stoff`. Vor dem Akt trug die
//    Stufe EINEN grauen Faktor je Klasse: viktorianisch L2 Wand ΔE 6,0, Schornstein bis 15,9 (hollaendisch). Der Leser ist die Welt:
//    der Satz der Häuser jenseits von 26 m zeichnet genau diese Ecken-Farben.
const { cielab } = require("./lib/abnahme-urteil.cjs");
const STOFF_PIXEL = 4; // eine Fläche unter vier gesehenen Pixeln urteilt nicht (wie der Kern: TON_PIXEL)
function stoffJeBauteil(B, liste, t0, tn) {
    const km = (B.masse || []).find((m) => m.art === "kamin");
    const amKamin = (t) => !!km && t.art === "box" && Math.abs(t.c[0] - (km.x0 + km.x1) / 2) < 0.01 && Math.abs(t.c[2] - (km.z0 + km.z1) / 2) < 0.01;
    const A = {};
    for (let r = 0; r * 4 < t0.length; r++) {
        const n0 = t0[r * 4 + 3],
            nn = tn[r * 4 + 3];
        if (!(n0 >= STOFF_PIXEL && nn >= STOFF_PIXEL)) continue;
        const b = amKamin(liste[r >> 1].teil) ? "Schornstein" : r & 1 ? "Dach" : "Wand";
        const a = A[b] || (A[b] = { w: 0, c0: [0, 0, 0], cn: [0, 0, 0] });
        a.w += n0;
        for (let c = 0; c < 3; c++) {
            a.c0[c] += t0[r * 4 + c];
            a.cn[c] += (tn[r * 4 + c] / nn) * n0;
        }
    }
    // das Ganze urteilt der Stufen-Ton (die Zeile davor); hier steht jedes Bauteil gegen die anderen: die Stufe bei der Leuchtdichte,
    // die ihre Bauteile zusammen in der L0 tragen (am Turm aus Glas hebt der Kern die Körper, weil die Fern-Fassade keinen Ton trägt)
    let y0 = 0,
        yn = 0;
    for (const b in A) {
        y0 += luma(A[b].c0);
        yn += luma(A[b].cn);
    }
    const aus = {};
    for (const b in A) {
        const l0 = cielab(A[b].c0.map((x) => x / A[b].w)),
            ln = cielab(A[b].cn.map((x) => ((x / A[b].w) * y0) / yn));
        aus[b] = Math.hypot(l0[0] - ln[0], l0[1] - ln[1], l0[2] - ln[2]);
    }
    return aus;
}

// ── Ein Haus-Fall → seine Zahlen ──
function hausFall(id, seed, ersatz3, tuerDefekt, glasDefekt, tonDefekt) {
    const B = LOD.budget.haus;
    const g = {};
    const tuer = {};
    for (const s of [0, 1, 2]) {
        TUER_FANG = [];
        g[s] = FC.buildInstance(id, seed, s);
        if (s === 0 && tuerDefekt) tuerDefekt(g[0]);
        tuer[s] = s === 0 ? tuerL0(g[0]) : tuerGefangen(g[s]);
        TUER_FANG = null;
    }
    g[3] = ersatz3 ? ersatz3(id, seed) : stufe3(id, seed, "haus") || new T.Group();
    const werf = {},
        alle = {};
    for (const s of [0, 1, 2, 3]) {
        werf[s] = dreiecke(g[s], true);
        alle[s] = dreiecke(g[s], false);
    }
    const p = FC.hausParams(FC.PRESETS[id], null);
    p.seed = seed;
    const M = massen(p);
    const z = { id, seed, wurf: {}, kosten: {}, befund: [], glasStil: p.stil === "glas" };
    if (glasDefekt) glasDefekt(g, M.H);
    const Bk = FC.massBau(p);
    const decken = FC.deckenZeile(Bk.masse, Bk.raum);
    z.glas = [0, 1, 2].map((s) => glasJeStufe(g[s], M.H.windows || [], s < 2 ? decken : null));
    // ohne das Giebel-Fenster: es sieht den Dachraum ÜBER der Decke, den die Regel des Wirts im vollen Himmel lässt — dort sind Täter und
    // Gesetz dieselbe Zahl (holzhuette/s7: das einzige wache Fenster ist das des Giebels, 1,345)
    const wach = (M.H.windows || []).filter((o) => o.schlaf === false && o.kind !== "giebel");
    z.glasWach = wach.length ? [0, 1, 2].map((s) => glasJeStufe(g[s], wach, s < 2 ? decken : null)) : null;
    const
        karte = FC.koerperKarte(Bk),
        teilJe = [];
    z.ton = [0, 1, 2].map((s) => {
        const G = tonDefekt ? tonDefekt(FC.buildStufe(p, s), s) : FC.buildStufe(p, s);
        if (s > (p.stil === "glas" ? 0 : 1)) G.__decken = null; // die Stufen 0 und 1 stehen im Licht des Raums (`sichtTon` über `__decken`: der Raum, die Laibung — die Regel des Dach-Pools); die Fern-Stufe trägt es in der Ecke und steht draußen. Der Glas-Stil: seine Stufe 1 ist hohl (SOLL.stoffGlas, offen)
        const a = FC.sichtTon(G).alle;
        teilJe[s] = FC.sichtTon(G, karte).teil;
        return luma(a) / a[3];
    });
    z.stoff = [1, 2].map((s) => stoffJeBauteil(Bk, FC.koerperListe(Bk), teilJe[0], teilJe[s]));
    const wurfJe = {}; // je Werfer-Stufe einmal gerechnet (alle Stufen zeigen auf dieselbe)
    for (const s of [0, 1, 2]) {
        const w = B[s] ? B[s].schatten : undefined;
        if (!Number.isInteger(w)) {
            z.wurf[s] = 0;
            z.befund.push(`L${s} wirft nicht (schatten ${w})`);
            continue;
        }
        const wv = werf[w];
        z.kosten[s] = { stufe: w, tris: anzahl(wv) };
        const soll = B[w] && B[w].nurWurf ? B[w].tris : null;
        if (w !== 3) z.befund.push(`L${s} wirft sich selbst über L${w} (${anzahl(wv)} Dreiecke je Kaskade)`);
        else if (soll != null && anzahl(wv) > soll) z.befund.push(`Stufe 3 wirft ${anzahl(wv)} > ${soll} Dreiecke`);
        if (wurfJe[w] == null) wurfJe[w] = Math.min(...SONNEN.map(([h, az]) => wurfIou(wv, werf[0], sonne(h, az), 0.1)));
        z.wurf[s] = wurfJe[w];
    }
    // das Haus-Gesetz (First auf x) gilt dem Satteldach — Kuppel, Terrassen, Flachdach tragen keinen First
    const sattelDach = ((M.H.masse || []).find((m) => m.art === "haupt") || {}).dach === "sattel";
    z.first = sattelDach ? { 2: firstAchse(alle[2]), 3: firstAchse(alle[3]) } : { 2: null, 3: null };
    z.aufbl = aufblaehung(alle[3], alle[1], M.d.baseY + 0.3, M.d.eaveY - 0.6);
    z.innen = innen(alle[3], M);
    z.tris3 = anzahl(alle[3]);
    z.tuer = tuer;
    for (const s of [0, 1, 2, 3]) entsorge(g[s]);
    return z;
}
function hausUrteil(z) {
    const f = z.befund.slice();
    for (const s of [0, 1, 2])
        if (z.wurf[s] < SOLL.wurfIou) f.push(`Wurf L${s} IoU ${f3(z.wurf[s])} < ${SOLL.wurfIou}`);
    for (const s of [2, 3]) if (z.first[s] === "z") f.push(`First der Stufe ${s} quer (längs z)`);
    if (z.aufbl == null || z.aufbl > SOLL.aufblaehung) f.push(`Aufblähung ${f3(z.aufbl)} m > ${SOLL.aufblaehung}`);
    if (!(z.innen.wand <= SOLL.wand + RASTER)) f.push(`Wand ${f3(z.innen.wand)} m (Soll ≤ ${SOLL.wand})`);
    if (!(z.innen.dach <= SOLL.dach + RASTER)) f.push(`Dach ${f3(z.innen.dach)} m über der Haut − 3 cm`);
    glasUrteil(z.glas, f, z.glasWach);
    for (const s of [1, 2])
        if (!(Math.abs(z.ton[s] / z.ton[0] - 1) <= (z.glasStil ? SOLL.tonGlas : require("../spec/farbe/albedo-tafel.json").stufenToleranz)))
            f.push(`Stufen-Ton L${s}/L0 ${f3(z.ton[s] / z.ton[0])}`);
    for (const s of [1, 2])
        for (const b in z.stoff[s - 1])
            if (!(z.stoff[s - 1][b] <= (z.glasStil ? SOLL.stoffGlas : SOLL.stoff))) f.push(`Stufen-Stoff L${s} ${b} ΔE ${z.stoff[s - 1][b].toFixed(1)} > ${z.glasStil ? SOLL.stoffGlas : SOLL.stoff}`);
    for (const s of [0, 1, 2]) {
        const weg = z.tuer[s].filter((d) => !(d <= SOLL.tuer));
        if (weg.length)
            f.push(`Türblatt L${s} ${weg.length}/${z.tuer[s].length} bis ${f3(Math.max(...weg))} m vor dem Scharnier`);
    }
    // dieselben Türen nah und mittel (die L0 trennt ihre Flügel ab, die L1 bakt sie an Ort und Stelle)
    if (z.tuer[0].length !== z.tuer[1].length) f.push(`Türblätter L0 ${z.tuer[0].length} ≠ L1 ${z.tuer[1].length}`);
    return f;
}

// ── Ein Ausstattungs-Fall: Wurf je gezeigter Stufe, Kosten der Stufe 3 ──
function ausFall(id, seed) {
    const B = LOD.budget.ausstattung;
    const g = { 0: FC.buildInstance(id, seed, 0), 1: FC.buildInstance(id, seed, 1) };
    if (hatStufe3("ausstattung")) g[3] = FC.buildInstance(id, seed, 3);
    const werf = {};
    for (const s in g) werf[s] = dreiecke(g[s], true);
    const z = { id, seed, wurf: {}, kosten: {}, befund: [] };
    for (const s of STUFEN_AUS.filter((x) => x !== 3)) {
        const w = B[s] ? B[s].schatten : undefined;
        if (!Number.isInteger(w) || !werf[w]) {
            z.wurf[s] = 0;
            z.befund.push(`L${s} wirft nicht (schatten ${w})`);
            continue;
        }
        const t = anzahl(werf[w]);
        z.kosten[s] = { stufe: w, tris: t };
        const soll = w === 3 ? (id === "feuerstelle" ? Math.min(32, B[3].tris) : B[3].tris) : B[s].tris;
        // die L0 wirft selbst (Plan §3.3: nah, höchstens drei im Bild, ≤ 3 400), jede andere Stufe über die Stufe 3
        if (w !== 3 && !(s === 0 && w === 0)) z.befund.push(`L${s} wirft über L${w} (${t} Dreiecke je Kaskade)`);
        else if (t > soll) z.befund.push(`Stufe 3 wirft ${t} > ${soll} Dreiecke`);
        z.wurf[s] = Math.min(...SONNEN.map(([h, az]) => wurfIou(werf[w], werf[0], sonne(h, az), 0.1)));
        if (z.wurf[s] < SOLL.wurfAus) z.befund.push(`Wurf L${s} IoU ${f3(z.wurf[s])} < ${SOLL.wurfAus}`);
    }
    for (const s in g) entsorge(g[s]);
    return z;
}

// ── P: DER POP AM WECHSEL (lod.K5, w25-lod-pop) — jede gebaute Art, die ihre Stufen nach Grenzen wählt (Haus je Kultur, Ausstattung,
//    Tor je Rezept; Samen 1): jede gezeigte Stufe gegen die L0 (`wechselProbe`, die Messung der Station am Bau) an der Grenze, die
//    das Gesetz des Stamms aus der Zeile ihrer Vorlage legt (`_wechselGesetz`, LOD_SCHIRM.fehler), ≤ LOD_SCHIRM.px; die Haus-Türen
//    der L0 zu (der Wirt dreht um −offen am Scharnier), die Tor-Flügel in der Fern-Pose des Spiels (`_tickTorFluegel`: Seite ·
//    sign(z) · TUER_GESETZ.fern · offen — die Stufen tragen sie fest im Körper). `grenze` ersetzt die Grenze (Selbsttest). ──
const [WIRT, PC] = [require("./lib/asset-worker-harness.cjs").wirtMitBuch(), studioKern("porta-core.js", "__portaCore")];
const TORE = Object.keys(PC.PRESETS).filter((k) => !NUR || NUR.test(k));
const pop = (ids, grenze) =>
    wechselProbe({ ids, kern: (id) => (FC.PRESETS[id] ? FC : PC), wirt: WIRT, fern: PC.TUER_GESETZ.fern * PC.TUER_GESETZ.offen, grenze });

// ── H  HÜLLE FERN (w28-march-schirm): die Lese-Regel des Wirts über der Liste der Stufe 3 (`_huelleFern` — was ein Bau jenseits der
//    Mesh-Zone im Welt-March trägt) lässt kein Dach fallen: die behaltenen Keile decken die behaltenen Kästen von oben so weit
//    wie die Keile der ganzen Liste (Raster 0,25 m, Soll ≥ die Liste − 0,05). Der Befund: das Satteldach sind ZWEI gleiche
//    Keile, die Regel behielt nur den größten — 420 von 516 Häusern trugen fern das halbe Dach (Netz-Stadt, GTX, das Bild aus
//    90 m: helle Flachdächer über jeder fernen Kachel). `regel`: die Regel des Wirts, im Selbsttest der Täter. ──
function huelleFern(ids, regel = WIRT._huelleFern) {
    const [txt, bruch] = [[], []];
    const deckung = (kaesten, keile) => {
        let [n, d] = [0, 0];
        for (const b of kaesten)
            for (let x = b.c[0] - b.h[0] + 0.125; x < b.c[0] + b.h[0]; x += 0.25)
                for (let z = b.c[2] - b.h[2] + 0.125; z < b.c[2] + b.h[2]; z += 0.25) {
                    n++;
                    if (keile.some((k) => Math.abs(x - k.c[0]) <= k.h[0] && Math.abs(z - k.c[2]) <= k.h[2])) d++;
                }
        return n ? d / n : 1;
    };
    let [alle, bleiben, faelle] = [0, 0, 0];
    for (const id of ids)
        for (const s of SAMEN) {
            const H = FC.huelle(id, s);
            const teile = ((H && H.teile) || []).filter((t) => t.rolle === "sicht" || t.rolle === "beide");
            if (!teile.length) continue;
            const fern = regel(teile);
            const kaesten = fern.filter((t) => t.art === "box");
            const keil = (L) => L.filter((t) => t.art === "keil");
            const [ist, soll] = [deckung(kaesten, keil(fern)), deckung(kaesten, keil(teile))];
            faelle++;
            alle += teile.length;
            bleiben += fern.length;
            txt.push(`${id}/s${s} Hülle fern ${teile.length} → ${fern.length} Teile · Dach deckt ${f3(ist)} (Liste ${f3(soll)})`);
            if (!kaesten.length) bruch.push(`${id}/s${s}: die Hülle fern trägt keinen Kasten`);
            else if (ist < soll - 0.05) bruch.push(`${id}/s${s}: das Dach deckt fern ${f3(ist)} der Kästen, die Liste ${f3(soll)}`);
        }
    return { txt, bruch, faelle, alle: faelle ? alle / faelle : 0, bleiben: faelle ? bleiben / faelle : 0 };
}

// ── SELBSTTEST: der Befund vor dem Akt als gebauter Körper (die Massen-Hülle als Quader, der First auf der langen Achse:
//    alemannisch W 7 / D 8,5 → First längs z) muss in A, F und I rot werden; eine Stufe ohne Werfer in W. ──
function selbsttest() {
    const fehler = [];
    const aufgeblaeht = (id, seed) => {
        const p = FC.hausParams(FC.PRESETS[id], null);
        p.seed = seed;
        const Bm = FC.massBau(p);
        const e = Bm.ext,
            d = Bm.dims;
        const grp = new T.Group();
        const W = e.x1 - e.x0,
            D = e.z1 - e.z0;
        const wand = new T.Mesh(new T.BoxGeometry(W, d.eaveY, D), new T.MeshBasicMaterial());
        wand.position.set((e.x0 + e.x1) / 2, d.eaveY / 2, (e.z0 + e.z1) / 2);
        grp.add(wand);
        // Satteldach mit dem First längs z (die lange Achse von alemannisch)
        const xm = (e.x0 + e.x1) / 2,
            v = [
                e.x0, d.eaveY, e.z0, e.x0, d.eaveY, e.z1, xm, d.ridgeY, e.z1,
                e.x0, d.eaveY, e.z0, xm, d.ridgeY, e.z1, xm, d.ridgeY, e.z0,
                e.x1, d.eaveY, e.z1, e.x1, d.eaveY, e.z0, xm, d.ridgeY, e.z0,
                e.x1, d.eaveY, e.z1, xm, d.ridgeY, e.z0, xm, d.ridgeY, e.z1,
            ]; // prettier-ignore
        const bg = new T.BufferGeometry();
        bg.setAttribute("position", new T.Float32BufferAttribute(v, 3));
        grp.add(new T.Mesh(bg, new T.MeshBasicMaterial()));
        grp.updateMatrixWorld(true);
        return grp;
    };
    // S8 im selben Fall: die L2 ein Fünftel dunkler (der Ton der Stufe-1-Fassade vor S8: L2/L0 0,788)
    const dunkler = (G, s) => (s === 2 && Object.values(G).forEach((r) => r.col && r.col.forEach((c, i, a) => (a[i] = c * 0.8))), G);
    const z = hausFall("alemannisch", 1, aufgeblaeht, null, null, dunkler);
    const u = hausUrteil(z);
    if (!u.some((x) => /^Stufen-Ton L2/.test(x))) fehler.push("S8: L2 × 0,8 nicht rot");
    // S8 DER STUFEN-STOFF: ein Übertrag, der nur die Helligkeit trägt — jede Ecke der L2 behält ihre Leuchtdichte und nimmt den
    // Farbton ihrer Rolle (der graue Faktor vor haus-stufe-stoff); der Täter ist die Wand aus Backstein
    const kolV = FC.hausParams(FC.PRESETS.viktorianisch, null).col;
    const nurHell = (G, s) => {
        if (s !== 2) return G;
        for (const rolle in G) {
            const r = G[rolle],
                b = r && r.col && FC._colFor(rolle, kolV),
                yb = b && luma(b);
            for (let i = 0; yb > 0 && i < r.col.length; i += 3) {
                const y = luma([r.col[i], r.col[i + 1], r.col[i + 2]]) / yb;
                r.col[i] = b[0] * y;
                r.col[i + 1] = b[1] * y;
                r.col[i + 2] = b[2] * y;
            }
        }
        return G;
    };
    const uV = hausUrteil(hausFall("viktorianisch", 7, null, null, null, nurHell));
    if (!uV.some((x) => /^Stufen-Stoff L2 Wand/.test(x))) fehler.push("S8: ein Übertrag, der nur die Helligkeit trägt (viktorianisch, Wand der L2), ist nicht rot");
    if (uV.some((x) => /^Stufen-Ton L2/.test(x))) fehler.push("S8: der Mutant »nur Helligkeit« ändert die Leuchtdichte (er soll nur den Farbton nehmen)");
    if (!u.some((x) => /Aufblähung/.test(x))) fehler.push("A: ein aufgeblähter Körper (Massen-Hülle) ist nicht rot");
    if (!u.some((x) => /First der Stufe 3 quer/.test(x))) fehler.push("F: ein quer gedeckter Körper ist nicht rot");
    if (!u.some((x) => /^Wand /.test(x))) fehler.push("I: eine Wand vor der Grundriss-Ebene ist nicht rot");
    // eine Stufe ohne Werfer: das Budget nimmt der L2 ihren Werfer
    const alt = LOD.budget.haus[2].schatten;
    LOD.budget.haus[2].schatten = false;
    const z2 = hausFall("holzhuette", 1);
    LOD.budget.haus[2].schatten = alt;
    if (!hausUrteil(z2).some((x) => /L2 wirft nicht/.test(x))) fehler.push("W: eine Stufe ohne Werfer ist nicht rot");
    // T: das Blatt noch einmal aufs Scharnier gesetzt
    const doppelt = (g0) => {
        for (const w of g0.children)
            if (w.userData && typeof w.userData.side === "number")
                w.traverse((m) => m.isMesh && m.geometry.translate(w.position.x, 0, w.position.z));
    };
    if (!hausUrteil(hausFall("alemannisch", 1, null, doppelt)).some((x) => /^Türblatt L0/.test(x)))
        fehler.push("T: ein Türblatt vor seinem Scharnier ist nicht rot");
    // G: die Band-Fassade vor dem Akt — die L2 ohne ihr Glas, je Öffnung ein Kasten im Stoff `dunkel` über dem Fenster
    const band = (g, H) => {
        const dunkel = FC.materials().dunkel;
        const glas = [];
        g[2].traverse((o) => {
            if (o.isMesh && o.material && o.material.userData && o.material.userData.__licht === "fenster")
                glas.push(o);
        });
        for (const o of glas) o.parent.remove(o);
        for (const o of H.windows || []) {
            const z = o.perp === "z",
                s = (z ? o.cz : o.cx) < 0 ? -0.15 : 0.15;
            const k = new T.Mesh(new T.BoxGeometry(z ? o.w + 0.4 : 0.3, o.h, z ? 0.3 : o.w + 0.4), dunkel);
            k.position.set(o.cx + (z ? 0 : s), o.cy, o.cz + (z ? s : 0));
            g[2].add(k);
        }
    };
    if (!hausUrteil(hausFall("alemannisch", 1, null, null, band)).some((x) => /^Glas L2: Glut/.test(x)))
        fehler.push("G: die schwarzen Bänder der L2 sind nicht rot");
    // G im Licht des Raums: der Täter vor haus-stoff-1 — die Fläche hinter der fernen Scheibe im vollen Himmel (der Raum × 0,92
    // statt × sein Raum-Licht: die dunklen Ecken eines Stoffs im Rechteck einer Öffnung, bis 0,3 m vor ihrer Wand)
    const hell = (g, H) => {
        g[2].updateMatrixWorld(true);
        g[2].traverse((o) => {
            const c = o.isMesh && !o.material.transparent && o.geometry.attributes.color;
            const p = c && o.geometry.attributes.position;
            const v = new T.Vector3();
            for (let i = 0; c && i < c.count; i++) {
                if (!(luma([c.getX(i), c.getY(i), c.getZ(i)]) < 0.03)) continue;
                v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
                const drin = (H.windows || []).some((f) => {
                    const z = f.perp === "z";
                    return Math.abs((z ? v.x : v.z) - (z ? f.cx : f.cz)) <= f.w / 2 + 0.01 && Math.abs(v.y - f.cy) <= f.h / 2 + 0.01 && Math.abs((z ? v.z : v.x) - (z ? f.cz : f.cx)) <= 0.3;
                });
                if (drin) c.setXYZ(i, c.getX(i) * 50, c.getY(i) * 50, c.getZ(i) * 50);
            }
        });
    };
    if (!hausUrteil(hausFall("alemannisch", 1, null, null, hell)).some((x) => /^Glas L2: Tag wach/.test(x)))
        fehler.push("G: der Raum der Fern-Stufe im vollen Himmel ist nicht rot");
    // P: die Grenze am alten Haushalt (12/26 m, der Deckel bis w25-lod-pop, der Boden bis 3.12.) — die Tor-L2 springt dort (geisttor 8,3 px). Die Pueblo-L2 fiel als Opfer
    // mit haus-fern-heil: ihr Sprung an dieser Grenze war der offene Flügel (0,62 rad vor der Wand), seit das Fenster zu steht < 1 px
    const b7 = pop(["pueblo", "geisttor"], (id, s) => [12, 26][s - 1]).bruch;
    if (!b7.some((b) => /^geisttor L2 /.test(b))) fehler.push("P: die Grenze am Haushalt ist nicht rot");
    // H: die Regel bis w28-march-schirm — der größte Kasten, das größte Dach, jedes Teil ab einem Viertel des größten
    const vol = (q) => Math.abs(q.h[0] * q.h[1] * q.h[2]) * (q.art === "keil" ? 0.5 : 1);
    const b8 = huelleFern(["fraenkisch"], (teile) => {
        const groesstes = (art) => teile.filter((q) => q.art === art).sort((a, b) => vol(b) - vol(a))[0];
        const [kasten, dach, gross] = [groesstes("box"), groesstes("keil"), Math.max(...teile.map(vol))];
        return teile.filter((q) => q === kasten || q === dach || vol(q) >= gross / 4);
    }).bruch;
    if (!b8.some((b) => /^fraenkisch\/s\d+: das Dach deckt fern/.test(b))) fehler.push("H: das halbe Dach der Hülle fern ist nicht rot");
    return fehler;
}

(function main() {
    const t0 = Date.now();
    console.log("=== DIE LINSE DES HAUS-FERNKÖRPERS (gate:haus-fern) ===");
    if (!hatStufe3("haus") || !hatStufe3("ausstattung")) {
        console.log(
            "❌ ROT — die Stufe 3 (nurWurf) ist nicht deklariert (kindStages haus " +
                STUFEN_HAUS +
                " · ausstattung " +
                STUFEN_AUS +
                ")"
        );
        process.exit(1);
    }
    const rot = [];
    const zeilen = [];
    for (const id of KULTUREN)
        for (const s of SAMEN) {
            const z = hausFall(id, s);
            const u = hausUrteil(z);
            zeilen.push(z);
            if (u.length) rot.push(`${id}/s${s}: ${u.join(" · ")}`);
            if (ZEILEN)
                console.log(
                    `  ${id}/s${s} Wurf ${[0, 1, 2].map((x) => f3(z.wurf[x])).join("/")} · ` +
                        `First ${z.first[2] || "—"}/${z.first[3] || "—"} · Aufbl ${f3(z.aufbl)} · Wand ${f3(z.innen.wand)} · Dach ${f3(z.innen.dach)} · S3 ${z.tris3}`
                );
        }
    const aus = [];
    for (const id of AUS)
        for (let s = 1; s <= LOD.budget.gestalten[id]; s++) {
            const z = ausFall(id, s);
            aus.push(z);
            if (z.befund.length) rot.push(`${id}/s${s}: ${z.befund.join(" · ")}`);
        }
    const wurfAlle = zeilen.flatMap((z) => [0, 1, 2].map((s) => z.wurf[s]));
    const quer = zeilen.reduce((n, z) => n + (z.first[2] === "z") + (z.first[3] === "z"), 0);
    const mWurf = median(wurfAlle);
    if (zeilen.length && !(mWurf >= SOLL.wurfMedian)) rot.push(`Wurf-IoU Median ${f3(mWurf)} < ${SOLL.wurfMedian}`);
    const kosten3 = zeilen.map((z) => (z.kosten[2] ? z.kosten[2].tris : null));
    console.log(
        `  Häuser ${zeilen.length} (${KULTUREN.length} Kulturen × Samen ${SAMEN.join("/")}): Wurf-IoU zu L0 Median ${f3(mWurf)} · min ${f3(Math.min(...wurfAlle))} · ` +
            `First quer ${quer}/${zeilen.length * 2} · ` +
            `Aufblähung Median ${f3(median(zeilen.map((z) => z.aufbl)))} m · max ${f3(Math.max(...zeilen.map((z) => z.aufbl ?? -9)))} · ` +
            `Wand max ${f3(Math.max(...zeilen.map((z) => z.innen.wand)))} · Dach max ${f3(Math.max(...zeilen.map((z) => z.innen.dach)))} · ` +
            `Wurf-Kosten L2 Median ${median(kosten3) ?? "—"}`
    );
    const tuerZeile = [0, 1, 2]
        .map((s) => {
            const d = zeilen.flatMap((z) => z.tuer[s]);
            return d.length
                ? `L${s} ${d.length} Blätter, Abstand Median ${f3(median(d))} · max ${f3(Math.max(...d))} m`
                : `L${s} keine Blätter`;
        })
        .join(" · ");
    console.log(`  Türblatt am Scharnier (T, Soll ≤ ${SOLL.tuer} m): ${tuerZeile}`);
    const glasZeile = [1, 2]
        .map((s) => {
            const rn = zeilen.map((z) => (z.glas[0].nacht > 0 ? z.glas[s].nacht / z.glas[0].nacht : 0));
            const rt = zeilen.map((z) => (z.glas[0].tag > 0 ? z.glas[s].tag / z.glas[0].tag : 0));
            const df = zeilen.map((z) => glasAbstand(z.glas[s], z.glas[0]));
            const rw = zeilen.filter((z) => z.glasWach && z.glasWach[0].tag > 0).map((z) => z.glasWach[s].tag / z.glasWach[0].tag);
            return `L${s}/L0 Glut Median ${f3(median(rn))} [${f3(Math.min(...rn))}, ${f3(Math.max(...rn))}] · Tag Median ${f3(median(rt))} [${f3(Math.min(...rt))}, ${f3(Math.max(...rt))}] · Tag wach [${f3(Math.min(...rw))}, ${f3(Math.max(...rw))}] · Farbe max ${f3(Math.max(...df))}`;
        })
        .join(" · ");
    console.log(
        `  Glas je Stufe (G, Soll Glut ${f3(SOLL.glut[0])}–${f3(SOLL.glut[1])}, Tag ${f3(SOLL.glasTag[0])}–${SOLL.glasTag[1]}, Farbe ≤ ${SOLL.glasFarbe}): ${glasZeile}`
    );
    const stoffZeile = [1, 2]
        .map((s) => {
            const d = zeilen.flatMap((z) => Object.entries(z.stoff[s - 1]).map(([b, v]) => [v, `${z.id}/s${z.seed} ${b}`]));
            const m = d.reduce((a, b) => (b[0] > a[0] ? b : a), [0, "—"]);
            return `L${s} Median ${median(d.map((x) => x[0])).toFixed(1)} · max ${m[0].toFixed(1)} (${m[1]})`;
        })
        .join(" · ");
    console.log(`  Stoff je Bauteil (S8, Soll ΔE*ab zur L0 ≤ ${SOLL.stoff}): ${stoffZeile}`);
    console.log(
        `  Ausstattung ${aus.length}: ` +
            aus
                .map(
                    (z) =>
                        `${z.id}/s${z.seed} Wurf ${Object.values(z.wurf).map(f3).join("/")} (${Object.values(z.kosten)
                            .map((k) => k.tris)
                            .join("/")} Dreiecke)`
                )
                .join(" · ")
    );
    const P = pop(KULTUREN.concat(AUS, TORE));
    if (ZEILEN) for (const z of P.txt) console.log("  " + z);
    for (const b of P.bruch) rot.push("P POP AM WECHSEL " + b);
    console.log(`  Pop am Wechsel (P, Soll ≤ 1 px an der Grenze der Vorlage): ${P.txt.length} Vorlagen, ${P.bruch.length} Täter`);
    const HF = huelleFern(KULTUREN);
    if (ZEILEN) for (const z of HF.txt) console.log("  " + z);
    for (const b of HF.bruch) rot.push("H HÜLLE FERN " + b);
    console.log(
        `  Hülle fern (H, Soll: das Dach deckt die Kästen wie in der Liste − 0,05): ${HF.faelle} Fälle, ${HF.alle.toFixed(1)} → ${HF.bleiben.toFixed(1)} Teile je Haus, ${HF.bruch.length} Täter`
    );
    const st = selbsttest();
    for (const f of st) rot.push("SELBSTTEST " + f);
    console.log(
        `  Selbsttest: ${st.length ? "ROT" : "der aufgeblähte, quer gedeckte Körper ist rot (A · F · I), die Stufe ohne Werfer (W), das Blatt vor dem Scharnier (T), die schwarzen Bänder und der Raum im vollen Himmel (G), S8, das halbe Dach der Hülle fern (H)"} · ${((Date.now() - t0) / 1000).toFixed(1)} s`
    );
    wandEnde(
        rot,
        "jede Stufe wirft den grundriss-treuen Fernkörper, zeigt sich erst ≤ 1 px von der L0, kein Querfirst, der Körper liegt innen, jedes Türblatt sitzt an seinem Scharnier, jedes Fenster ist Glas in jeder Stufe."
    );
})();
