"use strict";
// DER ORT AUS DER FUNKTION (A58): `werkbank.cjs ort --wo <bedingung>` sucht den nächsten Ort zur Heimat, an dem eine Bedingung des
// Kerns gilt, und druckt „Welt <saat> · Pose px,py,pz>lx,ly,lz“ mit dem Blick AUF den Gegenstand — `blick`/`bild` nehmen `--wo`
// direkt (werkbank-blick-befehl `briefOrt`). Kein Zwilling: jede Bedingung ruft die reinen Funktionen von gelaende-core/planet-core
// (hoehe, benannteSeen/talWeg, planetLagerstaette `fels`, meerEis, ortSaatWahl), die die Welt selbst liest.
// Quelle: Hargitai 2015 (Encyclopedia of Planetary Landforms, „angle of repose“): Schüttwinkel ≈ 35 °, Steilhang 30–40 ° — die Stufe zählt,
// solange die Neigung ≥ tan 35 ° = 0,700 bleibt.
const fs = require("fs");
const path = require("path");
const { Absage } = require("./absage.cjs"); // die EINE Art des Bedienfehlers: ort --wo ohne Bedingung oder unerfüllbar ist Absage, kein Stapel

const STEIL = Math.tan((35 * Math.PI) / 180);
const RAD = Math.PI / 180;
const SUCHE = { ab: 300, bis: 4000, raster: 16, kugelSchritt: 1.5, kugelBis: 60 };

let K = null;
function kerne(root) {
    if (K) return K;
    require(path.join(root, "samen-core.js"));
    const P = require(path.join(root, "planet-core.js"));
    require(path.join(root, "gelaende-core.js"));
    const G = globalThis.__gelaendeCore;
    const RN = require(path.join(root, "vendor", "simplex-noise.js"));
    const SN = RN.SimplexNoise || RN.default || RN;
    const EINGANG = globalThis.__samenCore && globalThis.__samenCore.EINGANG;
    if (!G || !P || !P.planetPlan || typeof SN !== "function" || !EINGANG) throw new Error("ort: ein Kern fehlt (gelaende-core · planet-core · samen-core · simplex-noise)");
    const heim = G.lageGrund(EINGANG, SN);
    if (!Number.isFinite(heim.waterLevel)) throw new Error("ort: die Heimat-Lage trägt keinen waterLevel");
    K = { G, P, SN, EINGANG, heim, root };
    return K;
}

// Die Stufe am Punkt: entlang des Gradienten bergauf und bergab, solange die Neigung je Meter ≥ tan 35 ° — {hoch, fuss, kopf, u}
function steilMass(G, L, x, z) {
    const h = (a, b) => G.hoehe(L, a, b, true);
    const gx = (h(x + 1, z) - h(x - 1, z)) / 2;
    const gz = (h(x, z + 1) - h(x, z - 1)) / 2;
    const g = Math.hypot(gx, gz);
    if (!(g >= STEIL)) return { hoch: 0 };
    const ux = gx / g, uz = gz / g; // prettier-ignore
    const lauf = (s) => {
        let px = x, pz = z, ph = h(x, z); // prettier-ignore
        for (let i = 0; i < 400; i++) {
            const nh = h(px + s * ux, pz + s * uz);
            if (!(s * (nh - ph) >= STEIL)) break;
            px += s * ux;
            pz += s * uz;
            ph = nh;
        }
        return { x: px, z: pz, y: ph };
    };
    const kopf = lauf(1), fuss = lauf(-1); // prettier-ignore
    return { hoch: kopf.y - fuss.y, fuss, kopf, u: { x: ux, z: uz } };
}

// die quadratischen Ringe um die Heimat (0,0), nächster zuerst
function* ringe(ab, bis, d) {
    for (let r = Math.ceil(ab / d) * d; r <= bis; r += d) {
        for (let t = -r; t < r; t += d) {
            yield [t, -r];
            yield [r, t];
            yield [-t, r];
            yield [-r, -t];
        }
    }
}

// GROB-FEIN (A59): die Höhe kostet ≈ 1,6 ms je Punkt, ein dichter Ring bis 3 km hält ~30 000 Punkte (eis 46,9 s, bucht 14,9 s);
// Nielsen 1993: 10 s ist die Grenze der Aufmerksamkeit — das Wasser fällt im groben Ring, die Linie fällt per Halbierung
// das Meer des Eises ist km-weit (wasser 256 m: 9,2 s → ≈ 2,3 s an eis:0.5), die Bucht braucht den Strand-Streifen (kueste 64 m)
const GROB = { wasser: 256, kueste: 64, halb: 16 };
// → {x, z} des ersten Punkts unter `unter` längs des Strahls von (cx, cz) zum ersten groben Treffer | null
function wasserGrob(h, cx, cz, ab, bis, d, unter) {
    for (const [rx, rz] of ringe(ab, bis, d)) {
        if (!(h(cx + rx, cz + rz) < unter)) continue;
        if (h(cx, cz) < unter) return { x: cx + rx, z: cz + rz };
        let a = 0, b = 1; // prettier-ignore
        for (let i = 0; i < GROB.halb; i++) {
            const m = (a + b) / 2;
            if (h(cx + rx * m, cz + rz * m) < unter) b = m;
            else a = m;
        }
        return { x: cx + rx * b, z: cz + rz * b };
    }
    return null;
}

const f1 = (v) => (Math.round(v * 10) / 10).toString();
const r1 = (v) => Math.round(v * 10) / 10;

// DIE SICHTLINIE (A59): die Pose ist eine Funktion der Höhe — vom Auge (Grund + 1,6 m) zum Gegenstand läuft die Mittel-Linie, je
// Meter ein Treffer, wo das Gelände über ihr steht; dazu ein Raster nx × ny Strahlen über das Bild (fov 75 °, 16:9): ein Strahl ist
// VERDECKT, wenn er vor 0,75 des Abstands Gelände über Augenhöhe trifft (abwärts trifft er nur den Boden vor den Füßen).
// Quelle: Franklin & Ray 1994 (Viewshed R3): je Ziel eine Sichtlinie gegen das Höhenmodell, abgetastet je Zellweite (hier 1 m).
const SICHT = { fov: 75, aspekt: 16 / 9, nx: 16, ny: 9, schritt: 1, nah: 0.75, rand: 1.5, auge: 1.6, schwelle: 0.05 };
const DREH = [0, 15, -15, 30, -30, 45, -45, 60, -60, 90, -90, 120, -120, 180];

// DER WALD IM STRAHL (A96, GLIED werkbank/Sicht): der Strahl läuft über die OBERFLÄCHE der Welt — Gelände plus Kronen-Dach aus dem
// Wald-Gesetz (phyto `planForestCell`, dieselben geborenen Darts, die der Faden pflanzt), das Auge steht auf dem Gelände.
// Quelle: Franklin & Ray 1994 (Viewshed über dem Oberflächenmodell DSM, nicht DTM); Kronenhöhe H = 2T / 0,19 (Kiefer, Kronenbreite ÷
// Höhe 0,19 · 0,29 · 0,42, n 9764 — das schlanke Ende: die höchste Krone zu ihrem Radius T); unter dem Kronenansatz bei 0,37 H sieht
// der Strahl zwischen den Stämmen durch (Mäkinen & Isomäki 2004: der Ansatz steigt bis 37 % der Höhe; SLU: Kronenanteil ≥ 50 %).
const KRONE = Object.freeze({ breiteZuHoehe: 0.19, ansatz: 0.37 });
// (rein) das Dach der Kronen {x, z, T, y, H} am Punkt (x, z) für den Strahl in der Höhe y: max(y + H) über die Kreise, die ihn
// decken und deren Ansatz er nicht unterläuft (ohne y jede Krone) — sonst −∞
function kronenDach(kronen, x, z, y) {
    let top = -Infinity;
    for (const c of kronen) {
        const dx = x - c.x, dz = z - c.z; // prettier-ignore
        if (dx * dx + dz * dz < c.T * c.T && c.y + c.H > top && !(y < c.y + KRONE.ansatz * c.H)) top = c.y + c.H;
    }
    return top;
}
let PH = null;
function phyto(root) {
    if (PH) return PH;
    // der Kern mit seinen Familien in der Reihenfolge seiner Zeile im Manifest (welt-boot `kernFamilien`)
    const zeile = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8")).find((c) => c.scripts.includes("phyto-core.js"));
    for (const d of zeile.scripts.slice(0, zeile.scripts.indexOf("phyto-core.js") + 1)) require(path.join(root, d));
    PH = globalThis.__phytoCore;
    if (!PH || typeof PH.planForestCell !== "function") throw new Error("ort: phyto-core trägt kein planForestCell (das Wald-Gesetz)");
    return PH;
}
// Die Oberfläche o(x, z) = max(Gelände, Kronen-Dach) einer Lage L über der Höhe h: die geborenen Darts der Zelle (ohne die gelichteten)
// mit dem ctx des Fadens (voxel-worker kammKrone, die F-Zeile aus stamm/vegetation-wiese AnazhRealm.FOREST) — ohne Orte, Rodung und
// Erdbau eine Obermenge der Stehenden (sie dünnen nur aus); die Feuchte (am Fluss) wählt nur die Art. Gedächtnis je Zelle.
function waldOberflaeche(k, L, h, see) {
    const { G } = k;
    const PC = phyto(k.root);
    const FP = PC.FOREST_PACK;
    const crown = {};
    for (const [id, r] of Object.entries(FP.crown)) crown[PC.FOREST_SPECIES.labToHost[id] || "baum_" + id] = r;
    const F = { cell: FP.cell, pack: FP.pack, dartsPerCell: 36, slopeLo: 0.35, slopeHi: 1.25, dryScale: 40, standFreq: 0.006, crown };
    const n = new k.SN(L.seed + ":forest");
    const fbm = (px, pz) => (n.noise2D(px, pz) + 1) * 0.5 * 0.65 + (n.noise2D(px * 2.7 + 11.3, pz * 2.7 - 5.9) + 1) * 0.5 * 0.35;
    const wl = L.waterLevel;
    const ctx = {
        F, baseH: L.baseHeight || 0, extras: [], fbm, wuchs: L.ort.wuchs, ortFrei: () => true, orte: [], // prettier-ignore
        stand: (x, z) => n.noise2D(x * F.standFreq, z * F.standFreq),
        schnee: (x, z, y) => G.schnee(L, y, x, z, 0),
        stufe: (x, z, y) => G.waldStufe(L, y, x, z),
        ort: (x, z) => PC.forestOrtAbstand([], x, z),
        surfaceYAt: h,
        // der Spiegel wie die Welt ihn dem Wald gibt (vegetation-wiese `_landSpiegelAt`): Meer UND See — sonst wächst Wald im See
        // `see` (seeFinde): der Spiegel der Senke, den der Griff selbst als Ufer rechnet — die Lage des Griffs trägt den See-Atlas nicht
        waterYAt: (x, z) => Math.max(G.landSpiegel(L, x, z, h(x, z)), see ? see(x, z) : -Infinity),
        slopeAt: (x, z) => Math.hypot((h(x + 2, z) - h(x - 2, z)) / 4, (h(x, z + 2) - h(x, z - 2)) / 4),
        feuchteAt: (x, z, sy) => Math.max(0, Math.min(1, 0.55 - (sy - wl) / 400)),
    };
    const seedInt = globalThis.__samenCore.samenHash(L.seed);
    const zellen = new Map();
    const zelle = (cx, cz) => {
        const s = cx + "," + cz;
        let v = zellen.get(s);
        if (!v) {
            v = [];
            for (const d of PC.planForestCell(cx, cz, seedInt, ctx))
                if (!d.gelichtet) v.push({ x: d.x, z: d.z, T: d.T, y: d.surfaceY, H: (2 * d.T) / KRONE.breiteZuHoehe });
            zellen.set(s, v);
        }
        return v;
    };
    const o = (x, z, y) => {
        let top = h(x, z);
        const cx = Math.floor(x / F.cell), cz = Math.floor(z / F.cell); // prettier-ignore
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) top = Math.max(top, kronenDach(zelle(cx + a, cz + b), x, z, y)); // prettier-ignore
        return top;
    };
    o.zellen = zellen;
    return o;
}

// → {verdeckt ∈ [0,1], treffer} für das Auge `cam` {x,y,z} und den Gegenstand `ziel` {x,y,z} über der Oberfläche o(x,z)
function sichtVerdeckt(h, cam, ziel, abbruch = false) {
    const dx = ziel.x - cam.x, dy = ziel.y - cam.y, dz = ziel.z - cam.z; // prettier-ignore
    const D = Math.hypot(dx, dy, dz), Dh = Math.hypot(dx, dz); // prettier-ignore
    if (!(D > SICHT.rand)) return { verdeckt: 0, treffer: 0 };
    let treffer = 0;
    for (let s = SICHT.schritt; s < D - SICHT.rand; s += SICHT.schritt) {
        const f = s / D;
        if (h(cam.x + dx * f, cam.z + dz * f, cam.y + dy * f) > cam.y + dy * f) treffer++;
    }
    // `abbruch` (A92): die Suche fragt nur „frei?“ — ein Treffer oder mehr als die Schwelle verdeckt entscheidet ohne den Rest der Strahlen
    if (abbruch && treffer) return { verdeckt: 1, treffer };
    const zuBis = abbruch ? SICHT.schwelle * SICHT.nx * SICHT.ny : Infinity;
    const fx = dx / D, fy = dy / D, fz = dz / D; // prettier-ignore
    const rl = Math.hypot(fx, fz) || 1;
    const rx = -fz / rl, rz = fx / rl; // prettier-ignore
    const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy; // prettier-ignore
    const tv = Math.tan((SICHT.fov * RAD) / 2), th = tv * SICHT.aspekt; // prettier-ignore
    const weit = SICHT.nah * Dh;
    let zu = 0;
    for (let j = 0; j < SICHT.ny; j++) {
        const b = (((j + 0.5) / SICHT.ny) * 2 - 1) * tv;
        for (let i = 0; i < SICHT.nx; i++) {
            const a = (((i + 0.5) / SICHT.nx) * 2 - 1) * th;
            let vx = fx + rx * a + ux * b, vy = fy + uy * b, vz = fz + rz * a + uz * b; // prettier-ignore
            const vl = Math.hypot(vx, vy, vz);
            vx /= vl;
            vy /= vl;
            vz /= vl;
            const vh = Math.hypot(vx, vz);
            if (vy < 0 || vh < 1e-6) continue;
            for (let s = SICHT.schritt; s * vh < weit; s += SICHT.schritt) {
                if (h(cam.x + vx * s, cam.z + vz * s, cam.y + vy * s) >= cam.y + vy * s) {
                    if (++zu > zuBis) return { verdeckt: zu / (SICHT.nx * SICHT.ny), treffer };
                    break;
                }
            }
        }
    }
    return { verdeckt: zu / (SICHT.nx * SICHT.ny), treffer };
}

// Die Pose rückt um den Gegenstand (Drehung × Abstand), bis die Sicht frei ist: 0 Treffer, verdeckt ≤ 5 %; das Auge steht, wo
// `trocken(grund)` gilt, auf dem GEDRUCKTEN (gerundeten) Punkt → {x, z, verdeckt, treffer, drehung, abstand, vorher} | null
// `kegel` (A92): die größte Drehung aus der Richtung von cam0 — eine Wand steht frontal, nie gestreift (C14: −90° ×0,7)
// `o` (A96): die Oberfläche (waldOberflaeche) trägt den Strahl, `h` das Gelände den Stand des Auges
function poseFrei(h, o, cam0, ziel, trocken, kegel = 180, abstaende = [1, 0.7, 1.4]) {
    const ox = cam0.x - ziel.x, oz = cam0.z - ziel.z; // prettier-ignore
    const r0 = Math.hypot(ox, oz), a0 = Math.atan2(oz, ox); // prettier-ignore
    let vorher = null;
    for (const k of abstaende) {
        for (const w of DREH) {
            if (Math.abs(w) > kegel) continue;
            const x = r1(ziel.x + r0 * k * Math.cos(a0 + w * RAD)), z = r1(ziel.z + r0 * k * Math.sin(a0 + w * RAD)); // prettier-ignore
            const g = h(x, z);
            if (!trocken(g)) continue;
            const s = sichtVerdeckt(o, { x, y: g + SICHT.auge, z }, ziel, !!vorher);
            if (!vorher && k === 1 && w === 0) vorher = s;
            if (s.treffer === 0 && s.verdeckt <= SICHT.schwelle) return Object.assign(s, { x, z, drehung: w, abstand: k, vorher });
        }
    }
    return null;
}

// Der Nerv `sichtHaelt`: am gedruckten Ort ist die Sicht frei (0 Treffer, verdeckt ≤ 5 %) — sonst bricht er beim Namen
function sichtHaelt(wo, s) {
    if (!(s.treffer === 0 && s.verdeckt <= SICHT.schwelle))
        throw new Error(`sichtHaelt: ${wo} — die Sicht am gedruckten Ort ist zu (${s.treffer} Treffer, verdeckt ${f1(100 * s.verdeckt)} % > ${100 * SICHT.schwelle} %) — Täter scripts/lib/werkbank-ort.cjs`);
    return s;
}
// Der Nerv `sichtWiderspruch` (rein, O(1) auf zwei Zeilen, die schau ohnehin druckt): sagt der Griff „Sicht frei“ und die Abnahme
// der Welt „Sicht verdeckt“, widerspricht er ihr (A96: felswand stand im Griff frei und in der Welt zu 55,6 % von Kiefern verdeckt).
// Schwelle 5 % wie SICHT.schwelle (Treffer-Rand der Sonde)
function sichtWiderspruch(ortZeile, abnahme) {
    const zu = /Sicht verdeckt ([\d.]+) %/.exec(String(abnahme || ""));
    return zu && Number(zu[1]) > 100 * SICHT.schwelle && /Sicht frei/.test(ortZeile) ? 1 : 0;
}
const sichtWort = (s) => `Sicht frei über Gelände und Wald: ${s.treffer} Treffer, verdeckt ${f1(100 * s.verdeckt)} %${s.drehung || s.abstand !== 1 ? ` (gerückt ${s.drehung}° · ×${s.abstand})` : ""}${s.vorher ? ` · die erste Pose ${s.vorher.treffer} Treffer, ${f1(100 * s.vorher.verdeckt)} %` : ""}`;

// DIE WAND IM BILD (A92, C14): das Auge steht frontal — höchstens 45° aus der Normalen der Wand (Jaud et al. 2019, Steilküste: das
// beste Aufnahme-Band liegt zwischen frontal und 45° Neigung) — und so nah, dass eine Wand von 8 m ein Drittel der Bildhöhe füllt
const WAND = Object.freeze({ kegel: 45, ab: 15, abstaende: [1, 0.7, 0.5, 1.4] });
// (rein) der Anteil der Bildhöhe (fov 75°), den die Wand vom Fuß bis zum Kopf am Auge der Pose s überspannt
function wandAnteil(h, s, m) {
    const y = h(s.x, s.z) + SICHT.auge;
    const w = (p) => Math.atan2(p.y - y, Math.hypot(p.x - s.x, p.z - s.z));
    return Math.min(1, Math.abs(w(m.kopf) - w(m.fuss)) / (SICHT.fov * RAD));
}
// `at` (A92): dieselbe Suche an einer anderen Lage — L die Lage, (cx, cz) die Mitte der Ringe, welt ihre Saat, `passt(ziel)`
// die Bedingung des Gegenstands an der Wand, `gilt(ziel)`/`schwelle` sein Nerv, `vorn` sein Maß vor dem der Stufe
function steilFinde(k, N, o, at = {}) {
    const { G } = k;
    const L = at.L || k.heim, cx = at.cx || 0, cz = at.cz || 0; // prettier-ignore
    const memo = new Map();
    const h = (x, z) => {
        const s = x + "," + z;
        let v = memo.get(s);
        if (v === undefined) memo.set(s, (v = G.hoehe(L, x, z, true)));
        return v;
    };
    const ob = waldOberflaeche(k, L, h);
    const d = SUCHE.raster;
    const grob = 0.6 * Math.min(N, d * STEIL);
    let erste = null;
    for (const [rx, rz] of ringe(o.ab, o.bis, d)) {
        const x = cx + rx, z = cz + rz; // prettier-ignore
        const h0 = h(x, z);
        for (const [x1, z1] of [[x + d, z], [x, z + d]]) { // prettier-ignore
            if (!(Math.abs(h(x1, z1) - h0) >= grob)) continue;
            const m = steilMass(G, L, (x + x1) / 2, (z + z1) / 2);
            if (!(m.hoch >= N) || !(m.fuss.y > L.waterLevel + 1)) continue;
            const ab = Math.max(WAND.ab, 1.2 * m.hoch); // die ganze Wand im Bild: der Abstand wächst mit ihrer Höhe (fov 75 °)
            const ziel = { x: r1((m.fuss.x + m.kopf.x) / 2), y: r1((m.fuss.y + m.kopf.y) / 2), z: r1((m.fuss.z + m.kopf.z) / 2) };
            if (at.passt && !at.passt(ziel, h)) continue;
            const cam0 = { x: r1(m.fuss.x - m.u.x * ab), z: r1(m.fuss.z - m.u.z * ab) };
            // vorher: die Pose vor A59 (nur der Abstand) an der ERSTEN Wand — dieselbe Bedingung für das Soll-Ist
            if (!erste) erste = sichtVerdeckt(ob, { x:cam0.x, y: h(cam0.x, cam0.z) + SICHT.auge, z: cam0.z }, ziel);
            const s = poseFrei(h, ob,cam0, ziel, (g) => g > L.waterLevel + 0.5, WAND.kegel, WAND.abstaende);
            if (!s) continue; // keine freie Pose vor dieser Wand — die nächste
            s.vorher = erste;
            const motiv = wandAnteil(h, s, m);
            return {
                welt: at.welt || k.EINGANG,
                pose: `${f1(s.x)},+1.6,${f1(s.z)}>${f1(ziel.x)},${f1(ziel.y)},${f1(ziel.z)}`,
                gilt: at.gilt ? () => at.gilt(ziel, h) : () => steilMass(G, L, ziel.x, ziel.z).hoch,
                sicht: () => sichtVerdeckt(ob, { x:s.x, y: h(s.x, s.z) + SICHT.auge, z: s.z }, ziel),
                schwelle: at.schwelle != null ? at.schwelle : N,
                mass: `${at.vorn ? at.vorn(ziel, h) + " · " : ""}Stufe ${f1(m.hoch)} m ≥ ${N} m bei Neigung ≥ 35 °, Fuß ${f1(m.fuss.y)} m · frontal ${Math.abs(s.drehung)}° ≤ ${WAND.kegel}° zur Normalen, die Wand füllt ${Math.round(100 * motiv)} % der Bildhöhe · ${Math.round(Math.hypot(ziel.x - cx, ziel.z - cz))} m von ${at.von || "der Heimat"} · ${sichtWort(s)}`,
            };
        }
    }
    return null;
}

function seeFinde(k, o) {
    const { G, heim: L } = k;
    for (const R of [1000, 2000, 4000, 8000]) {
        if (R / 2 < o.ab && R < 8000) continue;
        const n = 250, step = (2 * R) / n; // prettier-ignore
        const idx = G.benannteSeen(L, -R, -R, step, n) || [];
        // A96: der Wald am Ufer kann jede Pose eines Sees schließen — die Seen der Reihe nach vom nächsten an, bis einer frei steht
        const seen = [];
        for (const i of idx) {
            const x = -R + (i % n) * step, z = -R + Math.floor(i / n) * step; // prettier-ignore
            const r = Math.hypot(x, z);
            if (r < o.ab || r > o.bis) continue;
            seen.push({ x, z, r });
        }
        seen.sort((a, b) => a.r - b.r);
        let probiert = 0;
        for (const best of seen) {
        if (!(G.talWeg(L, best.x, best.z).senke === 1)) continue;
        if (++probiert > 6) break;
        const hs = G.hoehe(L, best.x, best.z, true);
        const ux = -best.x / best.r, uz = -best.z / best.r; // prettier-ignore
        let s = 4;
        while (s < 400 && !(G.hoehe(L, best.x + s * ux, best.z + s * uz, true) > hs + 2)) s += 4;
        const sx = r1(best.x), sz = r1(best.z); // prettier-ignore
        const h = (x, z) => G.hoehe(L, x, z, true);
        // der Spiegel der Senke, wie das Ufer ihn rechnet (unter hs + 2, nah der Mitte): dort wurzelt kein Baum
        const spiegel = (x, z) => (Math.hypot(x - best.x, z - best.z) < 1.5 * s + 20 && h(x, z) <= hs + 2 ? hs + 2 : -Infinity); // prettier-ignore
        const ob = waldOberflaeche(k, L, h, spiegel);
        const ziel = { x: sx, y: hs + 2, z: sz };
        // A96: 15 m landein steht das Auge unter dem Ufer-Wald — zuerst am Saum (3 m), dann tiefer
        let f = null;
        for (const d of [3, 8, 15]) {
            f = poseFrei(h, ob, { x: best.x + (s + d) * ux, z: best.z + (s + d) * uz }, ziel, (g) => g > hs + 2);
            if (f) {
                s += d;
                break;
            }
        }
        if (!f) continue;
        return {
            welt: k.EINGANG,
            pose: `${f1(f.x)},+1.6,${f1(f.z)}>${f1(sx)},+2,${f1(sz)}`,
            gilt: () => (G.talWeg(L, sx, sz).senke === 1 ? 1 : 0),
            sicht: () => sichtVerdeckt(ob, { x:f.x, y: h(f.x, f.z) + SICHT.auge, z: f.z }, ziel),
            schwelle: 1,
            mass: `benannter See (Senke 1) · ${Math.round(best.r)} m von der Heimat, Kamera ${s} m am Ufer · ${sichtWort(f)}`,
        };
        }
    }
    return null;
}

// Der Ort der Reise WIE DIE WELT ihn baut: planetOrt mit dem Plan und das Feld des Groß-Terms (voxel-worker `planetOrtAuftrag`) gehen
// in das Erbgut (stamm/gelaende-boden `_reiseSaat`: ortErbgut(Heimat, wildnis, gross)) → {teil, terme}
function ortTeil(k, plan, S, og, br, la) {
    const { G, P, EINGANG } = k;
    const o = P.planetOrt(S, br * RAD, la * RAD, og, undefined, plan);
    // der Fels der Lagerstätte im Δ der Wildnis, wie der Wurf der Welt ihn legt (voxel-worker `wildnis.lager`): ohne ihn trug die
    // Lage des Griffs lager 0, das Gelände der Welt die Art des Orts (B20, an lager:5 Welt 4 gegen Griff 0)
    const delta = { ...o.delta, wildnis: { ...o.delta.wildnis, lager: P.planetLagerstaette(plan, br * RAD, la * RAD, 0).fels } };
    const teil = { samen: EINGANG, version: P.VERSION, breite: br, laenge: la, zeitMa: 0, delta: { klima: delta.klima, meer: delta.meer, wetter: delta.wetter, wuchs: delta.wuchs, eis: delta.eis, wildnis: delta.wildnis } }; // prettier-ignore
    // die Terme zahlt erst, wer sie liest: planetGrossFeld kostete 25,7 von 41,8 s in eis:0.5 (cpu-prof), die Probe des Meereises liest sie nie
    return {
        teil,
        get terme() {
            return G.erbgutNormal(G.ortErbgut(k.heim.erbgut.terme, delta.wildnis, P.planetGrossFeld(S, br * RAD, la * RAD, o.stauchung)));
        },
    };
}
// die Lage der Reise-Welt mit ihrer Saat — dieselben Felder wie gelaende-core `ortSaatWahl`
function ortLage(k, teil, terme, saat) {
    const { G, SN } = k;
    return G.lageAus({ seed: saat, baseHeight: G.GRUND.basis, waterLevel: G.GRUND.basis - G.ortGesetz(teil).meerUnterBasisM, ort: teil, erbgut: { terme, wildnis: terme[0] && terme[0].art === "wildnis" ? 1 : 0 }, regionSize: G.GRUND.kachel }, SN); // prettier-ignore
}

// Kugel-Ringe um den Anker des Planeten, nur Land, auf gerundeten Grad — wie die Reise sie fragt (diag-planet 639–645)
// `nach(f)` prüft den Treffer an der Lage seiner ECHTEN Saat (Wasser, Küste, Sicht) — null heißt weiter suchen
function kugelFinde(k, test, nach) {
    const { G, P, SN, EINGANG } = k;
    const plan = P.planetPlan(EINGANG, P.PLANET_ERDE);
    const S = P.planetScheibe(plan, 0);
    const og = G.ortGesetz();
    const A = P.planetAnker(plan, 0, og);
    const b0 = A.breite, l0 = A.laenge; // prettier-ignore
    for (let dg = SUCHE.kugelSchritt; dg <= SUCHE.kugelBis; dg += SUCHE.kugelSchritt) {
        const d = dg * RAD;
        const na = Math.max(6, Math.round((360 * Math.sin(d)) / SUCHE.kugelSchritt));
        for (let j = 0; j < na; j++) {
            const az = (2 * Math.PI * j) / na;
            const b = Math.asin(Math.sin(b0) * Math.cos(d) + Math.cos(b0) * Math.sin(d) * Math.cos(az));
            let l = l0 + Math.atan2(Math.sin(az) * Math.sin(d) * Math.cos(b0), Math.cos(d) - Math.sin(b0) * Math.sin(b));
            l = Math.atan2(Math.sin(l), Math.cos(l));
            const br = Math.round((b / RAD) * 100) / 100, la = Math.round((l / RAD) * 100) / 100; // prettier-ignore
            if (!(P.planetPunkt(S, br * RAD, la * RAD, 16) > 0)) continue;
            const t = test(plan, S, og, br, la);
            if (t == null) continue;
            // ein Test darf den Ort verlegen ({br, la, wert}: die Küste des Eises), sonst gilt der Punkt des Gitters
            const at = t && typeof t === "object" ? t : { br, la, wert: t };
            const f = reiseWelt(k, plan, S, og, at.br, at.la, dg, at.wert);
            const e = nach ? nach(f) : f;
            if (e) return e;
        }
    }
    return null;
}
// die Reise-Welt an (br, la) in Grad, wie die Welt sie baut: Teil, Erbgut, Saat, Landung und Lage
function reiseWelt(k, plan, S, og, br, la, dg, wert) {
    const { G, SN } = k;
    const { teil, terme } = ortTeil(k, plan, S, og, br, la);
    const w = G.ortSaatWahl(teil, terme, SN);
    const lp = w.landung || G.LANDUNG;
    if (!lp || !Number.isFinite(lp.x)) throw new Error(`ort: die Reise-Welt ${w.saat} trägt keine Landung`);
    return { br, la, dg, teil, terme, saat: w.saat, landung: lp, wert, lage: ortLage(k, teil, terme, w.saat) };
}

function lagerFinde(k, N) {
    const { P } = k;
    // die Art des Felses: planet-core LAGER_SETTING `fels`, dieselbe Zeile, die die Welt ins Erbgut legt (B20)
    const art = (plan, br, la) => P.planetLagerstaette(plan, br * RAD, la * RAD, 0).fels;
    const f = kugelFinde(k, (plan, S, og, br, la) => (art(plan, br, la) === N ? N : null));
    if (!f) return null;
    const plan = P.planetPlan(k.EINGANG, P.PLANET_ERDE);
    const L = f.lage;
    const h = (x, z) => k.G.hoehe(L, x, z, true);
    const ob = waldOberflaeche(k, L, h);
    // B20: der Gegenstand ist der AUSBISS des Erzkörpers (gelaende-core `lagerAusbiss` ≥ ½, dasselbe Maß wie `felsBoden` und
    // `lagerFelsHaelt`: dort trägt die Fläche keinen Boden, gleich wie steil). Bis hier zielte die Pose auf den nächsten Hang ≥ 35°
    // (A59) — an lager:5 lag der Ausbiss auf allen 9 Punkten der Sichtlinie bei 0, das Bild zeigte Rasen (Koordinator 13.12.).
    // Gitter 4 m bis 600 m um die Landung: der schmalste Körper (Flöz, Mächtigkeit 4 m × 0,6) fällt nicht zwischen zwei Proben.
    const GL = k.G.felsGeologie(L);
    if (GL.lager !== N) throw new Absage(`ort --wo lager:${N}: die Lage ${f.saat} trägt im Gelände lager ${GL.lager}, nicht ${N} — planet-core und gelaende-core sind nicht vom selben Stand`);
    // der steile Körper (Stockwerk, Gang, Skarn) ist eine Funktion von (x, z) allein: erst der Ausbiss, dann die Höhe (die Höhe
    // kostet ≈ 1,7 ms je Punkt, 90 000 Punkte rissen die Hand nach 156 s); der Körper längs der Bank braucht die Höhe je Punkt
    const steil = k.G.lagerKoerperU(GL).steil;
    let ziel = null, gr = 0; // prettier-ignore
    // ab 150 m: um die Landung steht das Dorf (an lager:5 verdeckte die Holzhütte den Ausbiss 25 m vor der Landung, Sicht 0,1 %,
    // bei 85 m der Zaun der Einfriedung)
    for (const [x, z] of ringe(150, steil ? 600 : 400, steil ? 4 : 6)) {
        const px = f.landung.x + x, pz = f.landung.z + z; // prettier-ignore
        if (steil && !(k.G.lagerAusbiss(GL, px, 0, pz) >= 0.5)) continue;
        const y = h(px, pz);
        if (!(y > L.waterLevel + 0.5) || !(k.G.lagerAusbiss(GL, px, y, pz) >= 0.5)) continue;
        const gx = (h(px + 1, pz) - h(px - 1, pz)) / 2, gz = (h(px, pz + 1) - h(px, pz - 1)) / 2; // prettier-ignore
        gr = Math.hypot(gx, gz);
        // die Kamera steht hangab (am flachen Ausbiss auf der Seite der Landung) und sieht auf den bloßen Körper
        const ux = gr > 0.05 ? gx / gr : (px - f.landung.x) / Math.hypot(x, z), uz = gr > 0.05 ? gz / gr : (pz - f.landung.z) / Math.hypot(x, z); // prettier-ignore
        ziel = { x: r1(px), y: r1(y), z: r1(pz), gx: ux, gz: uz };
        break;
    }
    if (!ziel) throw new Absage(`ort --wo lager:${N}: unerfüllbar — die Zelle ${f.saat} trägt bis 600 m um die Landung keinen Ausbiss des Körpers über Wasser`);
    const cam0 = { x: ziel.x - ziel.gx * 25, z: ziel.z - ziel.gz * 25 };
    const s = poseFrei(h, ob,cam0, ziel, (g) => g > L.waterLevel + 0.5);
    if (!s) return null;
    return {
        welt: f.saat,
        pose: `${f1(s.x)},+1.6,${f1(s.z)}>${f1(ziel.x)},${f1(ziel.y)},${f1(ziel.z)}`,
        gilt: () => art(plan, f.br, f.la),
        sicht: () => sichtVerdeckt(ob, { x:s.x, y: h(s.x, s.z) + SICHT.auge, z: s.z }, ziel),
        schwelle: N,
        mass: `Lager-Art ${N} (${P.planetLagerstaette(plan, f.br * RAD, f.la * RAD, 0).form}) bei ${f.br}° ${f.la}° · ${f.dg}° vom Anker · Ausbiss ${k.G.lagerAusbiss(GL, ziel.x, ziel.y, ziel.z).toFixed(2)} am Hang ${Math.round(Math.atan(gr) / RAD)}° ${Math.round(Math.hypot(ziel.x - f.landung.x, ziel.z - f.landung.z))} m von der Landung · ${sichtWort(s)}`,
    };
}

// der Strahl zur Küste: 8 Richtungen, 5 km je Schritt bis 90 km (die halbe Masche der Kugel-Ringe, 1,5° ≈ 167 km)
const EIS = { kuesten: 3, landwaerts: 1500, strahlen: 8, schritt: 5000, bis: 90000 };
function eisFinde(k, N) {
    const { G, P } = k;
    const dicke = (L) => {
        let m = 0;
        for (let s = 0; s < 12; s++) m = Math.max(m, G.meerEis(L, L.waterLevel, s / 12).h);
        return m;
    };
    // die Probe je Kandidat: Ort und Meer wie die Welt, die Saat der Heimat (die Wahl der Saat zahlt nur der Treffer); meerEis liest
    // nur `ort` und `waterLevel` der Lage (gelaende-core meerEis · temperaturFeld), die Terme des Erbguts bleiben ungerechnet
    const eisAn = (plan, S, og, br, la) => dicke(ortLage(k, ortTeil(k, plan, S, og, br, la).teil, [], k.EINGANG));
    // A92: das Eis ist eine Funktion des Klimas, das MEER eine der Küste — der Punkt des Gitters (1,5° ≈ 167 km) liegt fast nie
    // ≤ 3 km am Wasser (100 von 146 Reise-Welten fielen in eisZeigt, 14,0 von 16,0 s). Darum geht der Kandidat vom kalten Punkt
    // zu SEINER Küste (gelaende-core gezeitKuesten, dieselben Strahlen wie die Bucht) und 1,5 km landwärts: die Welt dort trägt
    // ihr Wasser in Sichtweite der Landung. Die Küste sucht der Strahl über planetPunkt (dasselbe Land/Meer wie die Kugel-Ringe):
    // die Strahlen der Gezeit (buchtHub, 32 bis 600 km) kosteten ≈ 0,6 s je kaltem Punkt, 24,1 s bis zum Treffer
    const R = k.P.planetPlan(k.EINGANG, P.PLANET_ERDE).koerper.radiusKm * 1e3;
    const f = kugelFinde(k, (plan, S, og, br, la) => {
        if (!(eisAn(plan, S, og, br, la) >= N)) return null;
        const land = (x, z) => {
            const t = tangenteOrt(br * RAD, la * RAD, R, x, z);
            return P.planetPunkt(S, t.breite, t.laenge, 16) > 0;
        };
        const kuesten = [];
        for (let j = 0; j < EIS.strahlen; j++) {
            const ux = Math.cos((2 * Math.PI * j) / EIS.strahlen), uz = Math.sin((2 * Math.PI * j) / EIS.strahlen); // prettier-ignore
            let a = 0;
            for (let s = EIS.schritt; s <= EIS.bis; s += EIS.schritt) {
                if (land(ux * s, uz * s)) {
                    a = s;
                    continue;
                }
                let b = s; // die Wasserlinie zwischen a (Land) und b (Meer), halbiert auf ≈ 80 m
                for (let i = 0; i < 6; i++) {
                    const m = (a + b) / 2;
                    if (land(ux * m, uz * m)) a = m;
                    else b = m;
                }
                kuesten.push({ ux, uz, d: a });
                break;
            }
        }
        for (const c of kuesten.sort((p, q) => p.d - q.d).slice(0, EIS.kuesten)) {
            const d = Math.max(0, c.d - EIS.landwaerts);
            const t = tangenteOrt(br * RAD, la * RAD, R, c.ux * d, c.uz * d);
            const b2 = Math.round((t.breite / RAD) * 100) / 100, l2 = Math.round((t.laenge / RAD) * 100) / 100; // prettier-ignore
            if (!(P.planetPunkt(S, b2 * RAD, l2 * RAD, 16) > 0)) continue;
            const v = eisAn(plan, S, og, b2, l2);
            if (v >= N) return { br: b2, la: l2, wert: v };
        }
        return null;
    }, eisZeigt);
    return f;
    // an der echten Saat: das nächste Wasser um die Landung, das Auge 40 m davon an Land, gerückt bis die Sicht frei ist
    function eisZeigt(f) {
    const L = f.lage;
    if (!(dicke(L) >= N)) return null;
    const h = (x, z) => G.hoehe(L, x, z, true);
    const ob = waldOberflaeche(k, L, h);
    const wn = wasserGrob(h, f.landung.x, f.landung.z, 16, 3000, GROB.wasser, L.waterLevel - 1);
    if (!wn) return null;
    const w = { x: r1(wn.x), y: r1(L.waterLevel), z: r1(wn.z) };
    const ex = f.landung.x - w.x, ez = f.landung.z - w.z, el = Math.hypot(ex, ez) || 1; // prettier-ignore
    const a = Math.min(40, el);
    const s = poseFrei(h, ob,{ x: w.x + (ex / el) * a, z: w.z + (ez / el) * a }, w, (g) => g > L.waterLevel + 0.5);
    if (!s) return null;
    return {
        welt: f.saat,
        pose: `${f1(s.x)},+1.6,${f1(s.z)}>${f1(w.x)},${f1(w.y)},${f1(w.z)}`,
        gilt: () => dicke(L),
        sicht: () => sichtVerdeckt(ob, { x:s.x, y: h(s.x, s.z) + SICHT.auge, z: s.z }, w),
        schwelle: N,
        mass: `Meereis bis ${f1(dicke(L))} m ≥ ${N} m bei ${f.br}° ${f.la}° · ${f.dg}° vom Anker · Wasser ${Math.round(el)} m von der Landung · ${sichtWort(s)}`,
    };
    }
}

// DIE BUCHT (A59): der mittlere Hub der Saat ist EIN Gedächtnis je Planet — die Resonanz der nächsten Küste um den Anker
// (gelaende-core gezeitKuesten · gezeitHubMittel, derselbe Weg wie voxel-worker `planetBucht`); die Küste ist die erste
// Wasserlinie um die Heimat, nass auch bei Ebbe neben trocken auch bei Flut, mit flachem Strand (Gefälle ≤ 0,35: der Streifen
// zwischen Ebbe und Flut ist ≥ Hub / 0,35 breit). Quelle: NOAA CO-OPS M2 28,984104 °/h → 12,42 h; Ebbe ↔ Flut 6,21 h.
const BUCHT = { gefaelle: 0.35, blick: 35, rand: 0.5, mitteGrad: 8, kugelBis: 24 };
// der Hub am ORT der Welt (C70): die Heimat misst um den Anker, eine Reise-Welt um ihre Breite/Länge (rad) — derselbe Weg wie
// voxel-worker `planetBucht` mit dem Ort der Welt (stamm/gelaende-chunks `_planetOrtDerWelt`)
function buchtHub(k, breite, laenge) {
    const { G, P, EINGANG } = k;
    const plan = P.planetPlan(EINGANG, P.PLANET_ERDE);
    const A = Number.isFinite(breite) && Number.isFinite(laenge) ? { breite, laenge } : P.planetAnker(plan, 0, G.ortGesetz());
    const R = plan.koerper.radiusKm * 1e3;
    const K = G.gezeitKuesten(G.gezeitPlanetHoehe(P, P.planetScheibe(plan, 0), A.breite, A.laenge, R), 0);
    return { hub: G.gezeitHubMittel(K.faktor), faktor: K.faktor, kuesten: K.kuesten, breite: A.breite, laenge: A.laenge, R };
}
// die Tangente der Gezeit umgekehrt (gelaende-core `gezeitPlanetHoehe`): Meter (x, z) um (b0, l0) → Breite/Länge in rad
function tangenteOrt(b0, l0, R, x, z) {
    const cb = Math.cos(b0), sb = Math.sin(b0), cl = Math.cos(l0), sl = Math.sin(l0), u = x / R, v = z / R; // prettier-ignore
    const px = cb * cl - sl * u - sb * cl * v, py = sb + cb * v, pz = cb * sl + cl * u - sb * sl * v; // prettier-ignore
    const m = Math.hypot(px, py, pz);
    return { breite: Math.asin(py / m), laenge: Math.atan2(pz, px) };
}
// Die Bucht ≥ N m: die Heimat, wenn ihr Hub reicht; sonst die Küsten der Heimat-Liste (32 Strahlen bis 600 km) mit hubM ≥ N, der
// Ort 2–8 km landwärts ihrer Wasserlinie auf der Kugel — die Reise-Welt dort trägt den Faktor IHRER nächsten Küste (am Ort gemessen)
function buchtFinde(k, N, o) {
    const { G, P, EINGANG } = k;
    const hb = buchtHub(k);
    if (hb.hub >= N) {
        const heim = kuesteAn(k, k.heim, 0, 0, o.ab, o.bis, hb, N, EINGANG, "von der Heimat");
        if (heim) return heim;
    }
    const plan = P.planetPlan(EINGANG, P.PLANET_ERDE);
    const S = P.planetScheibe(plan, 0);
    const og = G.ortGesetz();
    // die Mitten der Suche: der Anker, dann Ringe im Abstand BUCHT.mitteGrad (die Strahlen reichen 600 km ≈ 5,4°) bis SUCHE.kugelBis
    const b0 = hb.breite, l0 = hb.laenge; // prettier-ignore
    let kuesten = 0, groesste = 0, kandidaten = 0, mitten = 1; // prettier-ignore
    const grund = { meer: 0, hub: 0, linie: 0 }; // warum ein Kandidat fiel: der Ort im Meer · der Hub am Ort · keine Wasserlinie
    const an = (ctr) => {
        kuesten += ctr.kuesten.length;
        for (const c of ctr.kuesten) groesste = Math.max(groesste, c.hubM);
        const kand = ctr.kuesten.filter((c) => c.hubM >= N).sort((a, b) => b.hubM - a.hubM);
        kandidaten += kand.length;
        for (const c of kand) {
            const ux = c.x / c.abstandM, uz = c.z / c.abstandM; // prettier-ignore
            for (const zurueck of [2e3, 4e3, 8e3]) {
                const t = tangenteOrt(ctr.breite, ctr.laenge, ctr.R, c.x - ux * zurueck, c.z - uz * zurueck);
                const br = Math.round((t.breite / RAD) * 100) / 100, la = Math.round((t.laenge / RAD) * 100) / 100; // prettier-ignore
                if (!(P.planetPunkt(S, br * RAD, la * RAD, 16) > 0)) {
                    grund.meer++;
                    continue;
                }
                const ho = buchtHub(k, br * RAD, la * RAD);
                if (!(ho.hub >= N)) {
                    grund.hub = Math.max(grund.hub, ho.hub);
                    continue;
                }
                grund.linie++;
                const dg = Math.round(Math.acos(Math.min(1, Math.sin(b0) * Math.sin(br * RAD) + Math.cos(b0) * Math.cos(br * RAD) * Math.cos(la * RAD - l0))) / RAD); // prettier-ignore
                const f = reiseWelt(k, plan, S, og, br, la, dg, ho.hub);
                const e = kuesteAn(k, f.lage, f.landung.x, f.landung.z, 16, 3000, ho, N, f.saat, `von der Landung · reise ${br} ${la} · ${dg}° vom Anker`);
                if (e) return e;
            }
        }
        return null;
    };
    const e0 = an(hb);
    if (e0) return e0;
    for (let dg = BUCHT.mitteGrad; dg <= BUCHT.kugelBis; dg += BUCHT.mitteGrad) {
        const d = dg * RAD;
        const na = Math.max(6, Math.round((360 * Math.sin(d)) / BUCHT.mitteGrad));
        for (let j = 0; j < na; j++) {
            const az = (2 * Math.PI * j) / na;
            const b = Math.asin(Math.sin(b0) * Math.cos(d) + Math.cos(b0) * Math.sin(d) * Math.cos(az));
            const l = l0 + Math.atan2(Math.sin(az) * Math.sin(d) * Math.cos(b0), Math.cos(d) - Math.sin(b0) * Math.sin(b));
            let ctr;
            try {
                ctr = buchtHub(k, b, Math.atan2(Math.sin(l), Math.cos(l)));
            } catch (err) {
                if (/kein Strahl fand das Meer/.test(err.message)) continue; // eine Mitte im Binnenland trägt keine Küste
                throw err;
            }
            mitten++;
            const e = an(ctr);
            if (e) return e;
        }
    }
    throw new Absage(`ort --wo bucht:${N}: unerfüllbar — die Heimat trägt ${f1(hb.hub)} m; ${kuesten} Küsten an ${mitten} Mitten bis ${BUCHT.kugelBis}° um den Anker, die größte Bucht ${f1(groesste)} m, ${kandidaten} ≥ ${N} m ohne Ort mit Hub und Wasserlinie (${grund.meer}× der Ort im Meer, der Hub am Ort höchstens ${f1(grund.hub)} m, ${grund.linie}× keine flache Wasserlinie um die Landung; gezeitKuesten)`);
}
// die erste flache Wasserlinie um (cx, cz) in der Lage L: nass bei Ebbe neben trocken bei Flut, auf die Linie halbiert
function kuesteAn(k, L, cx, cz, ab, bis, hb, N, welt, woher) {
    const { G } = k;
    const wl = L.waterLevel, halb = hb.hub / 2; // prettier-ignore
    const h = (x, z) => G.hoehe(L, x, z, true);
    const ob = waldOberflaeche(k, L, h);
    // grob (64 m): jeder nasse Punkt prüft seinen Nachbarn ≥ Hub / Gefälle weiter, die Halbierung legt die Linie auf 1 m
    const d = GROB.kueste;
    for (const [rx, rz] of ringe(ab, bis, d)) {
        const x = cx + rx, z = cz + rz; // prettier-ignore
        if (!(h(x, z) < wl - halb)) continue;
        // der Nachbar liegt jenseits des Streifens zwischen Ebbe und Flut (≥ Hub / Gefälle breit): bei 16 m Raster verlangte ein
        // Hub ≥ 8 m sonst ein Gefälle ≥ 0,53 und keine flache Linie fände sich je (A59 → C70)
        const dn = Math.max(d, Math.ceil((hb.hub + BUCHT.rand) / BUCHT.gefaelle));
        for (const [x1, z1] of [[x + dn, z], [x, z + dn], [x - dn, z], [x, z - dn]]) { // prettier-ignore
            if (!(h(x1, z1) > wl + halb + BUCHT.rand)) continue;
            let a = 0, b = 1; // prettier-ignore
            for (let i = 0; i < 16; i++) {
                const m = (a + b) / 2;
                if (h(x + (x1 - x) * m, z + (z1 - z) * m) < wl) a = m;
                else b = m;
            }
            const wx = x + (x1 - x) * a, wz = z + (z1 - z) * a; // prettier-ignore
            const gx = (h(wx + 1, wz) - h(wx - 1, wz)) / 2, gz = (h(wx, wz + 1) - h(wx, wz - 1)) / 2; // prettier-ignore
            const g = Math.hypot(gx, gz);
            if (!(g > 0 && g <= BUCHT.gefaelle)) continue;
            const nx = gx / g, nz = gz / g, tx = -nz, tz = nx; // prettier-ignore
            let s = 2;
            while (s < 200 && !(h(wx + nx * s, wz + nz * s) > wl + halb + BUCHT.rand)) s += 2;
            const ziel = { x: r1(wx + tx * BUCHT.blick), y: r1(wl), z: r1(wz + tz * BUCHT.blick) };
            const cam0 = { x: wx + nx * (s + 8) - tx * BUCHT.blick, z: wz + nz * (s + 8) - tz * BUCHT.blick };
            const f = poseFrei(h, ob,cam0, ziel, (gr) => gr > wl + halb + BUCHT.rand);
            if (!f) continue;
            const kx = r1(wx), kz = r1(wz); // prettier-ignore
            return {
                welt,
                pose: `${f1(f.x)},+1.6,${f1(f.z)}>${f1(ziel.x)},${f1(ziel.y)},${f1(ziel.z)}`,
                gilt: () => (h(kx - nx * 3, kz - nz * 3) < wl && h(kx + nx * 3, kz + nz * 3) > wl ? buchtHub(k, hb.breite, hb.laenge).hub : 0),
                sicht: () => sichtVerdeckt(ob, { x:f.x, y: h(f.x, f.z) + SICHT.auge, z: f.z }, ziel),
                schwelle: N,
                mass: `Bucht mit mittlerem Hub ${f1(hb.hub)} m ≥ ${N} m (Faktor ${f1(hb.faktor)}), Wasserlinie ${kx},${kz} · Strand-Gefälle ${f1(100 * g)} % → ${Math.round(hb.hub / g)} m zwischen Ebbe und Flut · ${Math.round(Math.hypot(kx - cx, kz - cz))} m ${woher} · Ebbe ↔ Flut 6,21 h (M2 12,42 h) · ${sichtWort(f)}`,
            };
        }
    }
    return null;
}

// DIE FELSWAND (A92, C14): die gefaltete Lage aus der Saat — planet-core legt `wildnis.faltung` (glatt 0,01…0,08 der Störung),
// gelaende-core `felsGeologie` faltet die Bänke daraus (Currie, Patnode & Trump 1962: λ ≈ 27 t, Schenkel ≤ 60°). Gesucht: der
// erste Ort der Kugel mit faltung ≥ FALT.min, dessen Lage die Falte trägt (amp > 0, `faltungHaelt` still), und dort eine Stufe
// ≥ FALT.hoch m ab 150 m um die Landung (das Dorf) — die Bänke liegen im Anschnitt der Wand
// ab 400 m: bei 183 m von der Landung verdeckte die Stadtmauer (stadt-ferne-wand 43 %, das Bild der Tür 13.12.)
const FALT = Object.freeze({ min: 0.5, hoch: 8, ab: 400, bis: 1200 });
function faltFinde(k) {
    const { G } = k;
    return kugelFinde(
        k,
        (plan, S, og, br, la) => {
            const fa = ortTeil(k, plan, S, og, br, la).teil.delta.wildnis.faltung;
            return fa >= FALT.min ? fa : null;
        },
        (f) => {
            const GL = G.felsGeologie(f.lage);
            if (!(GL.amp > 0) || G.faltungHaelt(GL)) return null;
            const grad = f.wert * G.FALTUNG.grad;
            const w = steilFinde(k, FALT.hoch, { ab: FALT.ab, bis: FALT.bis }, { L: f.lage, cx: f.landung.x, cz: f.landung.z, welt: f.saat, von: "der Landung", vorn: () => `Faltung ${f.wert.toFixed(2)} bei ${f.br}° ${f.la}° (${f.dg}° vom Anker) · Schenkel ${f1(grad)}° · λ ${f1(G.FALTUNG.lambda)} m · Amplitude ${f1(GL.amp)} m` }); // prettier-ignore
            if (!w) return null;
            // der Nerv fragt die Falte UND die Wand am gedruckten Ort: ohne Falte gilt 0
            const wand = w.gilt;
            w.gilt = () => (G.felsGeologie(f.lage).amp > 0 ? wand() : 0);
            return w;
        },
    );
}
// DER AUFZUG ÜBER DIE JAHRE (A125): jeder Plan eines Orts stellt EINEN Aufzug an sein höchstes Haus (fachwerk `ortAusstattung`) —
// die Frage „wo und wann steht er?“ ist eine Funktion aus Saat, Ort und Uhr: die Zellen der Heimat (stadt-core `siedlungsZelle`, der
// Zell-Hash der Welt), je Ort seine Gegenwart (`gegenwartVon` wie fachwerk `dorfRegion`), je Gegenwart die Stufe (fachwerk `aufzugEpocheAmOrt`, wo die
// Linie sie trägt). Gebaut wird nur der EINE Plan des besten Treffers (fachwerk `exportSettlement` im Faden wie im Spiel).
// Quelle: Bellis/Strakosch 2010 (The Vertical Transportation Handbook, 4. Aufl.) — die sieben Stufen der Erde: Flaschenzug −25
// (Vitruv) · Tretrad 1220 · Hydraulik 1846 (Armstrong) · Fangvorrichtung 1853 (Otis) · elektrisch 1880 (Siemens) · Treibscheibe
// 1903 (Otis) · maschinenraumlos 1996 (Kone MonoSpace).
const AUFZUG_ERDE = Object.freeze([
    { stufe: "flaschenzug", ab: -25, quelle: "Vitruv, De architectura X" },
    { stufe: "tretrad", ab: 1220, quelle: "Mont-Saint-Michel, Tretrad-Kran" },
    { stufe: "hydraulik", ab: 1846, quelle: "Armstrong 1846, hydraulischer Kran" },
    { stufe: "fang", ab: 1853, quelle: "Otis 1853, Fangvorrichtung" },
    { stufe: "elektrisch", ab: 1880, quelle: "Siemens 1880, Mannheim" },
    { stufe: "treibscheibe", ab: 1903, quelle: "Otis 1903, getriebeloser Treibscheibenantrieb" },
    { stufe: "maschinenraumlos", ab: 1996, quelle: "Kone 1996, MonoSpace" },
]);
const AUFZUG_SUCHE = Object.freeze({ bis: 4000, ringe: [1000, 2000, 4000], anteil: 0.45, kachel: 0.3, uhr: 12 });
// → Index der Erd-Stufe am Jahr (−1 vor Vitruv)
const erdStufe = (jahr) => AUFZUG_ERDE.reduce((s, e, i) => (jahr >= e.ab ? i : s), -1);
let WIRT = null;
function aufzugWirt(root) {
    if (!WIRT) WIRT = require(path.join(root, "scripts", "lib", "welt-boot.cjs")).fadenWieImSpiel({ three: true });
    const [FW, SC, GW] = [WIRT.__fachwerkCore, WIRT.__stadtCore, WIRT.__gelaendeCore];
    if (!FW || !SC || !GW || !FW.EPOCHEN || typeof FW.technikStand !== "function") throw new Error("ort --wo aufzug: der Faden trägt fachwerk (EPOCHEN · technikStand) · stadt-core · gelaende-core nicht");
    return { FW, SC, GW, W: WIRT };
}
// DIE GEGENWART EINES ORTS (fachwerk `dorfRegion`, siedlung.K4): Jahr + Spanne der Epoche, die der Technik-Stand seiner Saat trägt,
// verschoben um d aus demselben Strom wie `dorfWuerfel` (samenStromRoh · knuth(seed·613+29)); ohne Epoche der Wurf über das Klima
function gegenwartVon(FW, sc, seed, epoche, klima) {
    const rnd = sc.samenStromRoh(sc.samenOrt.knuth(Math.round(seed * 613 + 29)));
    const E0 = epoche && epoche !== "gewuerfelt" ? FW.EPOCHEN[epoche] : null;
    const leg0 = E0 ? FW.EPOCHEN[FW.epocheDerSaat(epoche, FW.technikStand(seed, E0.region).stand)] : null;
    if (leg0) return { region: leg0.region, gegenwart: leg0.jahr + (((rnd() - 0.5) * 50) | 0) + leg0.spanne };
    const region = FW.regionImKlima(rnd(), klima);
    if (region === "antik") return { region, gegenwart: -150 + ((rnd() * 400) | 0) + 40 + ((rnd() * 90) | 0) };
    let jahr = 880 + ((rnd() * 680) | 0);
    const sp = rnd(), spanne = sp < 0.35 ? 20 + ((rnd() * 60) | 0) : sp < 0.75 ? 180 + ((rnd() * 300) | 0) : 500 + ((rnd() * 420) | 0); // prettier-ignore
    if (region === "fernost" && jahr > 1500) jahr = 1050 + ((rnd() * 450) | 0);
    return { region, gegenwart: jahr + spanne };
}
// (rein) der Anteil der Bildhöhe (fov 75°), den ein Ding von y0 bis y1 am Auge (x, ey, z) über dem Ding (tx, tz) füllt
function hoehenAnteil(ey, d, y0, y1) {
    return Math.min(1, Math.abs(Math.atan2(y1 - ey, d) - Math.atan2(y0 - ey, d)) / (SICHT.fov * RAD));
}
// Der Nerv `kachelHaelt` (A125): am gedruckten Treffer füllt der Umriss des Dings ≥ 30 % der Kachelhöhe — sonst die Zeile mit Ort,
// Wert und Täter; O(1) auf dem Anteil, den die Pose ohnehin rechnet
function kachelHaelt(wo, anteil) {
    return anteil >= AUFZUG_SUCHE.kachel ? null : `NERV kachelHaelt: ort --wo ${wo} füllt ${f1(100 * anteil)} % < ${100 * AUFZUG_SUCHE.kachel} % der Kachelhöhe — Täter scripts/lib/werkbank-ort.cjs aufzugFinde`; // prettier-ignore
}
// → {welt, pose, mass, gilt, schwelle, sicht, tafel, uhr} — die Tafel Vorkommen je Zeit-Band × Ort-Band und der beste Treffer
function aufzugFinde(k) {
    const { FW, SC, GW, W } = aufzugWirt(k.root);
    const L = GW.lageGrund(W.__samenCore.EINGANG, W.SimplexNoise);
    const S = SC.SIEDLUNG, ws = W.__samenCore.EINGANG, klima = GW.ortKlima(L.ort), bau = L.ort.siedlung.bau; // prettier-ignore
    const baut = (s) => (((s >>> 0 || 1) >>> 12) & 0xffff) / 65536 < bau;
    const hash = (x, z) => {
        const s = `${ws}:dorf:${x},${z}`;
        let h = 2166136261 >>> 0;
        for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
        return h;
    };
    const M = new Map(), T = { segs: [], lebt: baut, fest: () => false }; // prettier-ignore
    const stufeAm = typeof FW.aufzugEpocheAmOrt === "function" ? FW.aufzugEpocheAmOrt : null;
    const orte = [];
    const R = Math.ceil(AUFZUG_SUCHE.bis / S.cellM);
    for (let cx = -R; cx <= R; cx++)
        for (let cz = -R; cz <= R; cz++) {
            const z = SC.siedlungsZelle(S, cx, cz, hash, M, T);
            if (!z || !baut(z.seed)) continue;
            const d = Math.hypot(z.x, z.z);
            if (d > AUFZUG_SUCHE.bis) continue;
            const seed = z.seed >>> 0 || 1, epoche = SC.siedlungsEpoche(seed); // prettier-ignore
            const zt = gegenwartVon(FW, W.__samenCore, seed, epoche, klima);
            orte.push({ cx, cz, x: z.x, z: z.z, d, seed, nH: z.nH, epoche, region: zt.region, jahr: zt.gegenwart, erde: erdStufe(zt.gegenwart), linie: stufeAm ? stufeAm(zt.gegenwart) : null }); // prettier-ignore
        }
    // DIE TAFEL: je Erd-Stufe (Zeit-Band) × Ort-Band die Zahl der Orte, deren Gegenwart in ihr liegt
    const ringe = AUFZUG_SUCHE.ringe;
    const tafel = [{ stufe: "vor Vitruv", ab: -Infinity, quelle: "kein Aufzug der Erde" }, ...AUFZUG_ERDE].map((e, i) => {
        const hier = orte.filter((o) => o.erde === i - 1);
        const n = ringe.map((r, j) => hier.filter((o) => o.d <= r && o.d > (j ? ringe[j - 1] : 0)).length);
        const linie = stufeAm ? [...new Set(hier.map((o) => o.linie))].join("/") : null;
        return { ...e, n, summe: hier.length, linie, jahre: hier.length ? `${Math.min(...hier.map((o) => o.jahr))}–${Math.max(...hier.map((o) => o.jahr))}` : "—" }; // prettier-ignore
    });
    // DER BESTE TREFFER: der nächste Ort, dessen Plan einen Aufzug trägt — die Pose frontal vor dem Schacht, vom Haus weg
    const h = (x, z) => k.G.hoehe(k.heim, x, z, true);
    for (const o of orte.slice().sort((a, b) => a.d - b.d).slice(0, 6)) {
        const plan = FW.exportSettlement({ seed: o.seed, nH: o.nH, epoche: o.epoche, klima, hoehe: GW.hoehenRaster(L, o.x, o.z, FW.trasseRahmen(o.nH)) }); // prettier-ignore
        const q = (plan.gegenstaende || []).find((g) => g && g.art === "aufzug");
        if (!q) continue;
        const mA = FW.aufzugMass(q.gestalt), H = mA.D.Ht; // prettier-ignore
        const haus = plan.slots && plan.slots[q.slot];
        const ziel = { x: o.x + q.x, z: o.z + q.z };
        const g0 = h(ziel.x, ziel.z);
        // die Richtung vom Haus weg (sonst die Normale der Tür, th des Stücks)
        let ux = haus && Number.isFinite(haus.x) ? q.x - haus.x : Math.cos(q.th || 0), uz = haus && Number.isFinite(haus.z) ? q.z - haus.z : Math.sin(q.th || 0); // prettier-ignore
        const ul = Math.hypot(ux, uz) || 1;
        ux /= ul;
        uz /= ul;
        // der Abstand, an dem der Schacht AUFZUG_SUCHE.anteil der Bildhöhe füllt (Halbierung, rein)
        let a = 2, b = 60; // prettier-ignore
        for (let i = 0; i < 30; i++) {
            const m = (a + b) / 2;
            if (hoehenAnteil(g0 + SICHT.auge, m, g0, g0 + H) > AUFZUG_SUCHE.anteil) a = m;
            else b = m;
        }
        const sperren = FW.planSperren(plan, 0, 0, 0.3);
        const imHaus = (x, z) => sperren.some((p) => { const [dx, dz, c, s] = [x - o.x - p.cx, z - o.z - p.cz, Math.cos(p.phi), Math.sin(p.phi)]; return Math.abs(dx * c - dz * s) < p.ex && Math.abs(dx * s + dz * c) < p.ez && Math.hypot(x - ziel.x, z - ziel.z) > 1.5; }); // prettier-ignore
        const ober = (x, z) => h(x, z) + (imHaus(x, z) ? 40 : 0);
        const zielY = { x: ziel.x, y: g0 + H / 2, z: ziel.z };
        const cam0 = { x: ziel.x + ux * a, z: ziel.z + uz * a };
        const stand = (x, z) => (imHaus(x, z) ? NaN : h(x, z)); // das Auge steht nie in einem Haus
        const s = poseFrei(stand, ober, cam0, zielY, (g) => g > L.waterLevel + 0.5, 90, [1, 0.85, 1.2]);
        if (!s) continue;
        const ey = h(s.x, s.z) + SICHT.auge;
        const anteil = hoehenAnteil(ey, Math.hypot(s.x - ziel.x, s.z - ziel.z), g0, g0 + H);
        const pose = `${s.x},+${SICHT.auge},${s.z}>${r1(ziel.x)},${r1(g0 + H / 2)},${r1(ziel.z)}`;
        const stufe = stufeAm ? `Stufe der Linie ${o.linie}` : "die Linie trägt kein Stufen-Gesetz (fachwerk aufzugEpocheAmOrt fehlt, Leser A116)";
        return {
            welt: ws,
            pose,
            uhr: AUFZUG_SUCHE.uhr,
            mass: `Ort ${o.cx},${o.cz} (Same ${o.seed}, ${o.nH} Häuser, ${o.region}, Gegenwart ${o.jahr}) · Aufzug ${f1(H)} m bei ${r1(ziel.x)},${r1(ziel.z)} · ${f1(Math.hypot(s.x - ziel.x, s.z - ziel.z))} m · Kachelhöhe ${f1(100 * anteil)} % · Erde ${o.erde >= 0 ? AUFZUG_ERDE[o.erde].stufe : "vor Vitruv"} · ${stufe}`, // prettier-ignore
            gilt: () => anteil,
            schwelle: AUFZUG_SUCHE.kachel,
            sicht: () => sichtVerdeckt(ober, { x: s.x, y: ey, z: s.z }, zielY),
            tafel: { zeilen: tafel, orte: orte.length, ringe, stufeAm: !!stufeAm, treffer: o.erde },
        };
    }
    return null;
}
// die Tafel als Zeilen: Zeit-Band × Ort-Band mit Anzahl, daneben das Band der Erde mit Quelle und Jahr
function aufzugTafelZeilen(t) {
    const kopf = `TAFEL aufzug · ${t.orte} Orte bis ${t.ringe[t.ringe.length - 1]} m · Ort-Band ${t.ringe.map((r, j) => `${j ? t.ringe[j - 1] : 0}–${r} m`).join(" | ")}`;
    const z = t.zeilen.map((e) => `${e.stufe.padEnd(16)} ab ${String(e.ab === -Infinity ? "—" : e.ab).padStart(5)} | ${e.n.map((n) => String(n).padStart(3)).join(" | ")} | Σ ${String(e.summe).padStart(3)} · Gegenwart ${e.jahre} · Linie ${t.stufeAm ? e.linie || "—" : "LÜCKE"} · Erde: ${e.quelle}`); // prettier-ignore
    const luecke = t.stufeAm ? null : "LÜCKE: die Linie baut jeden Aufzug als Homelift von heute, auch an Orten vor 1853 (Otis) — das Stufen-Gesetz fachwerk AUFZUG.EPOCHE_GESETZ liest Zeile A116";
    return [kopf, ...z, ...(luecke ? [luecke] : [])];
}

// DIE TAFEL EINER ART (A132): `ort --wo <art>` liest DASSELBE Gesetz, das das Tier in die Welt setzt — den Lebensraum der
// Gattung am Ort (stamm `_lebensraumAm` = tetrapoda `lebensraumAm`: Wildnis, Hülle der Orte, Land, Boden-Klasse aus Fluss, Hang
// und Bestand) am Wirt der Saat (welt-orte `wirtAmGesetz` mit Wasser) auf einem Raster um die Heimat. Die Arten sind die
// Gattungen des Gesetzes (`LEBENSRAUM_GESETZ.gattung`) und ihre Seelen (`TETRAPODA_SOUL_MAP`) — keine Hand-Zeile je Art.
// Spalten: die Ringe um die Heimat und die Höhenstufe (gelaende-core `waldStufe` gegen phyto-core `FOREST_STUFE`, DAV).
// DIE ERDE: Paleobiology Database (PBDB 2024, CC BY 4.0, data1.2 taxa/list show=app): das Erstauftreten [früh, spät] in Ma
// der Art und ihrer Familie, letztes Auftreten je 0 Ma (Holozän) — z. B. Canis lupus 3,6–2,58 Ma, Canidae 56–39,7 Ma.
const ART_ERDE = Object.freeze({
    deer: Object.freeze({ art: "Cervus elaphus", fad: [5.333, 2.58], familie: "Cervidae", ffad: [37.71, 33.9] }),
    reh: Object.freeze({ art: "Capreolus capreolus", fad: [3.6, 0.774], familie: "Cervidae", ffad: [37.71, 33.9] }),
    fox: Object.freeze({ art: "Vulpes vulpes", fad: [3.55, 1.8], familie: "Canidae", ffad: [56, 39.7] }),
    wolf: Object.freeze({ art: "Canis lupus", fad: [3.6, 2.58], familie: "Canidae", ffad: [56, 39.7] }),
    bear: Object.freeze({ art: "Ursus arctos", fad: [2.58, 0.774], familie: "Ursidae", ffad: [33.9, 31.8] }),
    wildschwein: Object.freeze({ art: "Sus scrofa", fad: [7.246, 0.774], familie: "Suidae", ffad: [41.03, 37.71] }),
});
// bis 3000 m: die 3 × 3 Hydro-Kacheln um die Heimat (GRUND.kachel 2048 m, je ≈ 0,35 s im Wirt; 4000 m zogen 5 × 5 = 8,7 s)
const ART_SUCHE = Object.freeze({ bis: 3000, raster: 75, ringe: Object.freeze([1000, 2000, 3000]), abstand: 16, kegel: 180 });
let ART_WIRT = null, ART_WIRT_MS = 0; // prettier-ignore
function artWirt(root) {
    if (!ART_WIRT) {
        const t0 = Date.now();
        const w = require("./welt-orte.cjs").wirtAmGesetz(root, true);
        // das Meer im Mittel der Gezeit (η = 0, Faktor des offenen Meers), wie der Wirt es verspricht — den Faktor der Bucht rechnet
        // nur der Planet-Faden (`_planetBucht`, ein Worker), den der Wirt ohne Browser nicht hat
        w._gezeitTraeger = Object.freeze({ stunde: null, mond: null, hafen: null, faktor: 1, k: 0 });
        w.wasserUm(0, 0, ART_SUCHE.bis);
        ART_WIRT = w;
        ART_WIRT_MS = Date.now() - t0;
    }
    return ART_WIRT;
}
// → { g, name } der Gattung des Gesetzes zu `wo` (Gattung oder Seele), null sonst
function artGattung(w, wo) {
    const A = w.constructor, L = A._lebensraumGesetz().L, S = A.TETRAPODA_SOUL_MAP; // prettier-ignore
    const g = Object.prototype.hasOwnProperty.call(L.gattung, wo) ? wo : S[wo];
    if (!g || !L.gattung[g]) return null;
    return { g, name: Object.keys(S).find((n) => S[n] === g) || g, arten: Object.keys(L.gattung) };
}
// die Höhenstufe u (0 am Meer, 1 am Dauer-Schnee) als Band der phyto-core FOREST_STUFE
function artStufe(F, u) {
    return u < F.kollin ? 0 : u < F.montan ? 1 : u < 1 ? 2 : 3;
}
const ART_STUFEN = Object.freeze(["kollin", "montan", "subalpin", "alpin"]);
// → {welt, pose, mass, gilt, schwelle, sicht, tafel, tafelZeilen} — die Tafel Vorkommen je Zeit-Band × Ort-Band und der beste Treffer
function artFinde(k, w, a) {
    const A = w.constructor, LG = A._lebensraumGesetz(), L = w._gelaende(), F = phyto(k.root).FOREST_STUFE; // prettier-ignore
    const { G } = k, g = a.g, d = ART_SUCHE.raster, R = Math.floor(ART_SUCHE.bis / d), ringe = ART_SUCHE.ringe; // prettier-ignore
    const n = ringe.map(() => 0), stufe = ART_STUFEN.map(() => 0), klassen = {}; // prettier-ignore
    let alle = 0, best = null;
    const t0 = Date.now();
    for (let i = -R; i <= R; i++)
        for (let j = -R; j <= R; j++) {
            const x = i * d, z = j * d, r = Math.hypot(x, z); // prettier-ignore
            if (r > ART_SUCHE.bis) continue;
            alle++;
            const v = w._lebensraumAm(g, x, z);
            if (!(v > 0)) continue;
            const kl = w._bodenKlasseAt(x, z);
            klassen[kl] = (klassen[kl] || 0) + 1;
            n[ringe.findIndex((q) => r <= q)]++;
            const y = G.hoehe(k.heim, x, z, true);
            stufe[artStufe(F, G.waldStufe(L, y, x, z))]++;
            if (!best || v > best.v || (v === best.v && r < best.r)) best = { x, z, r, v, kl, y };
        }
    const summe = n.reduce((s, v) => s + v, 0);
    const rasterMs = Date.now() - t0;
    // DAS ZEIT-BAND: die Erde (PBDB) setzt Familie und Art, die Welt den Menschen (gelaende-core ORT_SIEDLUNG.mensch) — die Welt
    // trägt je Zeile, was ihr Gesetz trägt: tetrapoda `lebensraumAm` liest keine Zeit, jede Zeile zählt dasselbe
    const E = ART_ERDE[g] || null;
    const mensch = G.ORT_SIEDLUNG && G.ORT_SIEDLUNG.mensch ? G.ORT_SIEDLUNG.mensch[0] : null;
    const zeilen = [
        { band: "Tiefe Zeit", ab: null, erde: 0, quelle: E ? `vor ${E.familie} (PBDB)` : "LÜCKE: die Erde trägt keine Zeile der Gattung" },
        ...(E ? [{ band: `Familie ${E.familie}`, ab: -E.ffad[0], erde: 0, quelle: `${E.familie} ab ${E.ffad[0]}–${E.ffad[1]} Ma, die Art fehlt noch (PBDB 2024)` }, { band: `Art ${E.art}`, ab: -E.fad[0], erde: 1, quelle: `${E.art} ab ${E.fad[0]}–${E.fad[1]} Ma bis heute (PBDB 2024)` }] : []), // prettier-ignore
        ...(mensch != null ? [{ band: "Mensch baut", ab: mensch, erde: E ? 1 : 0, quelle: `gelaende-core ORT_SIEDLUNG.mensch ab ${-mensch} Ma${E ? `, ${E.art} lebt` : ""}` }] : []), // prettier-ignore
    ].map((z) => ({ ...z, n: n.slice(), stufe: stufe.slice(), summe }));
    const luecken = zeilen.filter((z) => z.summe > 0 && !z.erde).map((z) => z.band);
    const tafel = { art: a.name, g, zeilen, alle, ringe, raster: d, klassen, luecken, treffer: zeilen.length - 1, zeitblind: true };
    if (!best) return { tafel, leer: true };
    // DER BESTE TREFFER: die nächste Zelle mit dem höchsten Lebensraum der Gattung — die Pose sieht sie aus ART_SUCHE.abstand
    const h = (x, z) => G.hoehe(k.heim, x, z, true);
    const ob = waldOberflaeche(k, k.heim, h);
    const ziel = { x: best.x, y: r1(best.y + 0.8), z: best.z };
    // der Blick kommt von der Heimat her; steht der Treffer auf ihr, von Westen (+x)
    const [ux, uz] = best.r > 1 ? [best.x / best.r, best.z / best.r] : [1, 0];
    const cam0 = { x: r1(best.x - ux * ART_SUCHE.abstand), z: r1(best.z - uz * ART_SUCHE.abstand) };
    const s = poseFrei(h, ob, cam0, ziel, (y) => y > L.waterLevel + 0.5, ART_SUCHE.kegel, [1, 0.7, 1.4]);
    const p = s || cam0;
    return {
        welt: k.EINGANG,
        pose: `${f1(p.x)},+${SICHT.auge},${f1(p.z)}>${f1(ziel.x)},${f1(ziel.y)},${f1(ziel.z)}`,
        mass: `${a.name} (Gattung ${g}) · Lebensraum ${best.v.toFixed(3)} (${best.kl}) bei ${best.x},${best.z}, ${Math.round(best.r)} m von der Heimat · ${summe} von ${alle} Zellen tragen sie (Raster ${d} m bis ${ART_SUCHE.bis} m, Wirt ${ART_WIRT_MS} ms, Raster ${rasterMs} ms) · ${s ? sichtWort(s) : "keine freie Pose — die Sicht steht verdeckt"}`, // prettier-ignore
        gilt: () => w._lebensraumAm(g, ziel.x, ziel.z),
        schwelle: best.v,
        sicht: () => sichtVerdeckt(ob, { x: p.x, y: h(p.x, p.z) + SICHT.auge, z: p.z }, ziel),
        tafel,
        tafelZeilen: artTafelZeilen,
    };
}
// die Tafel als Zeilen: Zeit-Band × (Ringe | Höhenstufen) mit Anzahl, daneben die Erde mit Quelle und Jahr, die Lücken beim Namen
function artTafelZeilen(t) {
    const kopf = `TAFEL ${t.art} · Gattung ${t.g} · ${t.alle} Zellen im Raster ${t.raster} m bis ${t.ringe[t.ringe.length - 1]} m · Ort-Band ${t.ringe.map((r, j) => `${j ? t.ringe[j - 1] : 0}–${r} m`).join(" | ")} ‖ ${ART_STUFEN.join(" | ")} · Klassen ${Object.entries(t.klassen).map(([kl, v]) => `${kl} ${v}`).join(", ") || "—"}`; // prettier-ignore
    const z = t.zeilen.map((e) => `${e.band.padEnd(28)} ab ${String(e.ab == null ? "—" : `${e.ab} Ma`).padStart(11)} | ${e.n.map((v) => String(v).padStart(4)).join(" | ")} ‖ ${e.stufe.map((v) => String(v).padStart(4)).join(" | ")} | Σ ${String(e.summe).padStart(4)} · Erde ${e.erde ? "trägt" : "0"}: ${e.quelle}`); // prettier-ignore
    const l = t.luecken.length ? [`LÜCKE ${t.art}: ${t.luecken.length} von ${t.zeilen.length} Zeit-Bändern trägt die Welt die Gattung, die Erde nicht (${t.luecken.join(" · ")}) — tetrapoda lebensraumAm liest keine Zeit (zeitMa), Leser leiter Tiere`] : []; // prettier-ignore
    return [kopf, ...z, ...l];
}

// DIE GEGENSTÄNDE DER ENTWÜRFE (A92, artifacts/entwurf/<name>): je einer trägt genau EINE von drei Antworten — `ort` die
// Bedingung, die ihn aus der Saat findet · `tat` die Saat trägt ihn nur als Tat, der Griff stellt ihn (`ding` die Ding-Art der
// Seite für `schau --ziel`) · `kern` + `fehlt` kein Gesetz stellt ihn in die Welt, der Kern und die fehlende Funktion beim Namen.
// EINE Tafel, zwei Leser: `ort --wo <gegenstand>` und `schau --ziel <gegenstand>` (blick/bild --wo über `briefOrt`)
const GEGENSTAND = Object.freeze({
    felswand: { ort: "falte" },
    // moos: `moosDeckung(fe, km, nord, ny)` deckt an keiner Stufe der Heimat (300–4000 m) bei fe = 0 — die Feuchte fe hält nur der Stamm
    moos: { kern: "gelaende-core.js", fehlt: "bodenFeuchte(L, x, z) — die Feuchte, die moosDeckung liest, steht nur im Stamm (stamm/gelaende-boden.js _feuchteAt)" },
    eis: { ort: "eis:0.5" },
    // A152: der Kegel steht als Form im Gelände (erbgut.terme[0].form, der Entwurf vulkanausbruch-b) — die Schau nimmt ihn beim Namen
    vulkan: { tat: `reise 10.68 77.57 (der Kegel als Form des Geländes, Entwurf vulkanausbruch-b) · der Ausbruch: dsl '["lava",x,y,z]'`, ding: "vulkan", welt: "anazh-realm-seed@10.68_77.57_0" }, // prettier-ignore
    sukzession: { tat: "die Fackel entfacht den Brand (stamm/kampf.js _brandEntfachen → stamm/feld-brand.js), der Stubben treibt den Sämling (stamm/vegetation-baum.js) · reise <x> <z> --uhr <h>" },
    lebenslauf: { tat: "der Baum fällt im Brand (stamm/feld-brand.js), sein Stubben treibt den Sämling (stamm/vegetation-baum.js) · reise <x> <z> --uhr <h>" },
    zerfall: { tat: "der Riss eines Tiers (stamm/kreatur-leben.js _kreaturFaellt → KADAVER) · schau --ziel tier", ding: "tier" },
    motorrad: { tat: "dsl spawn_studio motorrad (stamm/feld-dsl.js spawn_studio) · schau --ziel wagen", ding: "wagen" },
    aufzug: { ort: "aufzug" },
    erde: { tat: "reise 38 <länge> -152 (die Epoche zeitMa, stamm/feld-leben.js)" },
    jahreslauf: { tat: "schau <x> <z> --saison <jahreszeit> (die Welt-Uhr trägt das Jahr)" },
    wolken: { tat: `dsl '["weather",…]' (stamm/feld-dsl.js weather → wolken-core)` },
    galaxien: { tat: "reise <x> <z> --uhr 0 (die Nacht, stamm/bild-himmel.js createGalaxySkybox)" },
    groesse: { tat: "dsl spawn_village (die Leute einer Siedlung, koerper-core Koerpergroessen-Skala) · schau --ziel leib", ding: "leib" },
    "fremde-atmosphaeren": { kern: "planet-core.js", fehlt: "planetAtmosphaere(plan) — der Kern trägt nur PLANET_ERDE" },
    mikroben: { kern: "planet-core.js", fehlt: "die heiße Quelle als Ort mit ihrer Matte — hydrothermal steht nur als Form in LAGER_SETTING" },
    sprache: { kern: "klang-core.js", fehlt: "die Stimme aus Glottis und Formanten (Fant 1960)" },
    dichte: { kern: "phyto-core.js", fehlt: "bestandAm(L, x, z) — die Dichte des Bestands steht nur im Stamm (stamm/gelaende-boden.js _forestStandDensity)" },
});
// → { art: "ort" | "tat" | "gesetz", text } — die EINE Antwort des Gegenstands, null für eine Bedingung
function gegenstandAntwort(wo) {
    const g = Object.prototype.hasOwnProperty.call(GEGENSTAND, wo) ? GEGENSTAND[wo] : null;
    // A96: die Bedingung selbst (`schau --ziel lager:2`) ist ihre eigene Ort-Antwort — dieselbe Suche wie `ort --wo lager:2`
    if (!g) return /^(steil|lager|eis|see|bucht|falte)(?::\d+(?:[.,]\d+)?)?$/.test(wo) ? { art: "ort", text: wo } : null;
    if (g.ort) return { art: "ort", text: g.ort };
    if (g.tat) return { art: "tat", text: `${g.welt ? "die Saat trägt ihn an einem Welt-Ort" : "die Saat trägt ihn nur als Tat"} — ${g.tat}`, ding: g.ding || null, welt: g.welt || null }; // prettier-ignore
    return { art: "gesetz", text: `kein Gesetz stellt ihn in die Welt — Kern ${g.kern}, es fehlt ${g.fehlt}` };
}

// Der Nerv `ortHaelt`: die Bedingung gilt am GEDRUCKTEN (gerundeten) Ort — sonst bricht er beim Namen, Täter dieses Buch
function ortHaelt(wo, f) {
    const v = f.gilt();
    if (!(v >= f.schwelle)) throw new Error(`ortHaelt: ${wo} gilt am gedruckten Ort nicht (${f1(v)} < ${f.schwelle}) — Täter scripts/lib/werkbank-ort.cjs`);
    return v;
}
// Der Nerv `sucheHaelt` (A92): eine Suche über 10 s verliert den Rufer (Nielsen 1993: Grenze der Aufmerksamkeit 10 s) — still
// darunter, sonst die Zeile mit Ort, Zeit und Täter; O(1) auf der Zeit, die ortFinde ohnehin misst
const SUCHE_MS = 10000;
function sucheHaelt(wo, ms) {
    return ms > SUCHE_MS ? `NERV sucheHaelt: ort --wo ${wo} suchte ${ms} ms > ${SUCHE_MS} ms (Nielsen 1993) — Täter scripts/lib/werkbank-ort.cjs ortFinde` : null; // prettier-ignore
}

// → {welt, pose, mass, ms} | wirft „ort --wo …: …“ beim Namen
function ortFinde(wo, o = {}) {
    const root = o.root || path.join(__dirname, "..", "..");
    const t0 = Date.now();
    const ga = gegenstandAntwort(String(wo || "").trim());
    if (ga && ga.art !== "ort") throw Object.assign(new Absage(`ort --wo ${wo}: ${ga.text}`), { antwort: ga });
    const bed = ga ? ga.text : String(wo || "").trim();
    const m = /^(steil|lager|eis|see|bucht|falte|aufzug)(?::(\d+(?:[.,]\d+)?))?$/.exec(bed);
    if (!m && /^[a-zäöüß]+$/i.test(bed)) {
        // (A132) ein Lebewesen: die Gattung des Lebensraum-Gesetzes oder ihre Seele — die Tafel aus demselben Gesetz
        const w = artWirt(root);
        const a = artGattung(w, bed);
        if (a) {
            const f = artFinde(kerne(root), w, a);
            if (f.leer) throw Object.assign(new Absage(`ort --wo ${wo}: unerfüllbar — keine Zelle bis ${ART_SUCHE.bis} m trägt die Gattung ${a.g}`), { tafel: f.tafel }); // prettier-ignore
            f.wert = ortHaelt(wo, f);
            const s = sichtHaelt(wo, f.sicht());
            const tz = artTafelZeilen(f.tafel);
            return { welt: f.welt, pose: f.pose, mass: f.mass, wert: f.wert, gilt: f.gilt, schwelle: f.schwelle, sicht: s, ms: Date.now() - t0, tafel: f.tafel, tafelZeilen: tz, zeile: [tz[0], tz[f.tafel.treffer + 1]], uhr: null }; // prettier-ignore
        }
    }
    if (!m) throw new Absage(`ort --wo „${wo}“: die Bedingung heißt steil:<m> · lager:<1-7> · eis:<m> · bucht:<m Hub> · see · falte · aufzug, der Gegenstand ${Object.keys(GEGENSTAND).join(" · ")}, das Lebewesen ${/^[a-zäöüß]+$/i.test(bed) ? Object.keys(artWirt(root).constructor.TETRAPODA_SOUL_MAP).join(" · ") : "<art>"}`); // prettier-ignore
    const art = m[1], N = m[2] == null ? null : Number(m[2].replace(",", ".")); // prettier-ignore
    if (!["see", "falte", "aufzug"].includes(art) && !(N > 0)) throw new Absage(`ort --wo ${wo}: ${art} braucht eine Zahl > 0`);
    const k = kerne(root);
    const such = { ab: o.ab != null ? o.ab : SUCHE.ab, bis: o.bis != null ? o.bis : SUCHE.bis };
    let f;
    if (art === "aufzug") f = aufzugFinde(k);
    else if (art === "falte") f = faltFinde(k);
    else if (art === "steil") f = steilFinde(k, N, such);
    else if (art === "see") f = seeFinde(k, such);
    else if (art === "bucht") f = buchtFinde(k, N, such);
    else if (art === "lager") {
        // die Arten aus planet-core LAGER_SETTING `fels` (eine Quelle: B20 fügte 5–7 an, die Hand-Zahl 4 machte die Absage vakuös)
        const arten = k.P.LAGER_SETTING.slice().sort((a, b) => a.fels - b.fels);
        if (!Number.isInteger(N) || !arten.some((s) => s.fels === N)) throw new Absage(`ort --wo ${wo}: unerfüllbar — die Lager-Art ist ${arten.map((s) => `${s.fels} ${s.form}`).join(" · ")} (planet-core LAGER_SETTING fels)`);
        f = lagerFinde(k, N);
    } else f = eisFinde(k, N);
    if (!f) throw new Absage(`ort --wo ${wo}: unerfüllbar — kein Ort ${art === "lager" || art === "eis" || art === "falte" ? `bis ${SUCHE.kugelBis}° um den Anker` : `von ${such.ab} bis ${such.bis} m um die Heimat`}`);
    f.wert = ortHaelt(wo, f);
    const s = sichtHaelt(wo, f.sicht());
    // (A127) die Zeile der Tafel, aus der der Treffer kommt (Kopf + Zeile seiner Erd-Stufe) — das Bild trägt sie neben sich
    const tz = f.tafel ? aufzugTafelZeilen(f.tafel) : null;
    const zeile = tz && Number.isInteger(f.tafel.treffer) ? [tz[0], tz[f.tafel.treffer + 2] || tz[1]] : null;
    return { welt: f.welt, pose: f.pose, mass: f.mass, wert: f.wert, gilt: f.gilt, schwelle: f.schwelle, sicht: s, ms: Date.now() - t0, tafel: f.tafel || null, zeile, uhr: f.uhr ?? null }; // prettier-ignore
}

function ortBefehl(argv, { selbsttestEnde }) {
    const opt = (n) => {
        const i = argv.indexOf(n);
        return i >= 0 && i + 1 < argv.length ? argv[i + 1] : null;
    };
    if (argv.includes("--selbsttest")) {
        const fehler = [];
        const zeilen = [];
        const bed = ["steil:10", "see", "lager:1", "eis:0.5", "bucht:1"];
        let frei = 0;
        for (const wo of bed) {
            try {
                const r = ortFinde(wo);
                const v = r.gilt();
                if (!(v >= r.schwelle)) fehler.push(`${wo}: gilt am gedruckten Ort nicht (${v})`);
                if (r.sicht.treffer === 0 && r.sicht.verdeckt <= SICHT.schwelle) frei++;
                zeilen.push(`${wo} → Welt ${r.welt} · Pose ${r.pose} · ${r.mass} · ${r.ms} ms`);
            } catch (e) {
                fehler.push(`${wo}: ${e.message}`);
            }
        }
        zeilen.push(`SICHT: 0 Treffer an ${frei} von ${bed.length} Bedingungen`);
        // A92: jeder Gegenstand der Entwürfe trägt genau EINE der drei Antworten, ein Ort gilt am gedruckten Ort in ≤ 10 s (Nielsen 1993)
        const namen = fs.readdirSync(path.join(__dirname, "..", "..", "artifacts", "entwurf"), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name); // prettier-ignore
        let antw = 0;
        const langsam = [];
        for (const g of namen) {
            const ga = gegenstandAntwort(g);
            if (!ga) {
                fehler.push(`${g}: der Gegenstand trägt keine Antwort in GEGENSTAND`);
                continue;
            }
            if (ga.art !== "ort") {
                antw++;
                zeilen.push(`${g} → ${ga.art === "tat" ? "TAT" : "KEIN GESETZ"}: ${ga.text}`);
                continue;
            }
            try {
                const r = ortFinde(g);
                if (!(r.gilt() >= r.schwelle)) fehler.push(`${g}: gilt am gedruckten Ort nicht`);
                if (sucheHaelt(g, r.ms)) langsam.push(`${g} ${r.ms} ms`);
                antw++;
                zeilen.push(`${g} → ORT Welt ${r.welt} · Pose ${r.pose} · ${r.mass} · ${r.ms} ms`);
            } catch (e) {
                fehler.push(`${g}: ${e.message}`);
            }
        }
        // (A132) jede Gattung des Lebensraum-Gesetzes trägt ihre Tafel — gezählt am Gesetz, nie an einer Hand-Liste
        const aw = artWirt(path.join(__dirname, "..", ".."));
        const arten = Object.keys(aw.constructor._lebensraumGesetz().L.gattung);
        let tafeln = 0;
        for (const g of arten) {
            try {
                const r = ortFinde(g);
                if (!(r.gilt() >= r.schwelle)) fehler.push(`${g}: der Lebensraum gilt am gedruckten Ort nicht`);
                if (!ART_ERDE[g]) fehler.push(`${g}: die Gattung trägt keine Erd-Zeile (ART_ERDE, PBDB)`);
                if (sucheHaelt(g, r.ms)) langsam.push(`${g} ${r.ms} ms`);
                if (r.tafelZeilen && r.tafel.zeilen.length >= 2) tafeln++;
                zeilen.push(`${g} → TAFEL ${r.tafel.zeilen.length} Zeit-Bänder · ${r.tafel.luecken.length} Lücken · ${r.mass} · ${r.ms} ms`);
            } catch (e) {
                fehler.push(`${g}: ${e.message}`);
            }
        }
        zeilen.push(`ARTEN MIT TAFEL: ${tafeln} von ${arten.length} (tetrapoda LEBENSRAUM_GESETZ.gattung)`);
        if (tafeln !== arten.length) fehler.push(`Arten mit Tafel ${tafeln} von ${arten.length}`);
        zeilen.push(`ANTWORTEN: ${antw} von ${namen.length} Gegenständen · über 10 s (Nielsen 1993): ${langsam.join(" · ") || "keiner"}`);
        if (langsam.length) fehler.push(`über 10 s je Suche: ${langsam.join(" · ")}`);
        if (!sucheHaelt("probe", SUCHE_MS + 1) || sucheHaelt("probe", 500)) fehler.push("der Nerv sucheHaelt: provoziert still oder unberührt laut");
        if (!kachelHaelt("probe", 0.1) || kachelHaelt("probe", 0.5)) fehler.push("der Nerv kachelHaelt: provoziert still oder unberührt laut");
        // der Nerv sichtHaelt: eine Wand zwischen Auge und Ziel feuert, die offene Ebene schweigt
        const wand = (x) => (x > 10 && x < 12 ? 30 : 0);
        let sf = false, ss = true; // prettier-ignore
        try {
            sichtHaelt("probe", sichtVerdeckt((x) => wand(x), { x: 0, y: 1.6, z: 0 }, { x: 30, y: 0, z: 0 }));
        } catch {
            sf = true;
        }
        try {
            sichtHaelt("probe", sichtVerdeckt(() => 0, { x: 0, y: 1.6, z: 0 }, { x: 30, y: 0, z: 0 }));
        } catch {
            ss = false;
        }
        if (!sf || !ss) fehler.push(`der Nerv sichtHaelt: provoziert ${sf ? "feuert" : "still"} · unberührt ${ss ? "still" : "feuert"}`);
        // A96, der Mutant „Wald fehlt“: eine Kiefer (T 3 m) 15 m vor dem Auge auf ebenem Grund schließt die Sicht über der Oberfläche;
        // ohne ihre Krone (die Oberfläche = das Gelände) stünde die Pose frei — der Griff, der den Wald vergisst, fällt hier ROT
        const ober = (kr) => (x, z) => Math.max(0, kronenDach(kr, x, z));
        const kiefer = [{ x: 15, z: 0, T: 3, y: 0, H: 6 / KRONE.breiteZuHoehe }];
        const mitWald = sichtVerdeckt(ober(kiefer), { x: 0, y: 1.6, z: 0 }, { x: 30, y: 40, z: 0 }); // die Linie quert die Krone bei 21 m
        const ohneWald = sichtVerdeckt(ober([]), { x: 0, y: 1.6, z: 0 }, { x: 30, y: 40, z: 0 });
        if (!(mitWald.treffer > 0) || ohneWald.treffer !== 0) fehler.push(`Wald im Strahl: mit Kiefer ${mitWald.treffer} Treffer (soll > 0) · ohne Wald ${ohneWald.treffer} (soll 0)`); // prettier-ignore
        const wald = "ABNAHME ROT [Sicht verdeckt 55.6 % (Laub · Rinde näher als 2 m): Laub baum_kiefer 55.6 %";
        const wf = sichtWiderspruch(sichtWort({ treffer: 0, verdeckt: 0.04, abstand: 1 }), wald);
        const ws = sichtWiderspruch(sichtWort({ treffer: 0, verdeckt: 0.04, abstand: 1 }), "Sicht verdeckt 3.1 % (…): Laub baum_kiefer 3.1 %");
        if (wf !== 1 || ws !== 0) fehler.push(`der Nerv sichtWiderspruch: Wald verdeckt ${wf} (soll 1) · unter der Schwelle ${ws} (soll 0)`); // prettier-ignore
        const keinLager = `lager:${Math.max(...kerne(path.join(__dirname, "..", "..")).P.LAGER_SETTING.map((s) => s.fels)) + 1}`;
        for (const wo of ["steil:5000", keinLager, "steil", "fels:3", "bucht:50"]) {
            try {
                ortFinde(wo, wo === "steil:5000" ? { bis: 600 } : {});
                fehler.push(`${wo}: druckt einen Ort statt einer Absage`);
            } catch (e) {
                if (!/^ort --wo/.test(e.message)) fehler.push(`${wo}: bricht ohne Namen (${e.message})`);
            }
        }
        // der Nerv: provoziert feuert er, unberührt schweigt er
        let feuert = false;
        try {
            ortHaelt("steil:10", { gilt: () => 3, schwelle: 10 });
        } catch {
            feuert = true;
        }
        let still = true;
        try {
            ortHaelt("steil:10", { gilt: () => 12, schwelle: 10 });
        } catch {
            still = false;
        }
        if (!feuert || !still) fehler.push(`der Nerv ortHaelt: provoziert ${feuert ? "feuert" : "still"} · unberührt ${still ? "still" : "feuert"}`);
        return selbsttestEnde(fehler, `ort: ${bed.length} Bedingungen gelten am gedruckten Ort im Kern mit freier Sicht, ${tafeln} von ${arten.length} Arten tragen ihre Tafel aus dem Lebensraum-Gesetz, 5 unerfüllbare heißen beim Namen, die Nerven ortHaelt und sichtHaelt feuern nur am Bruch\n${zeilen.join("\n")}`);
    }
    const wo = opt("--wo");
    if (!wo) throw new Absage(`ort --wo: die Bedingung fehlt — ort --wo <steil:m|lager:1-7|eis:m|bucht:m|see|falte|${Object.keys(GEGENSTAND).join("|")}> [--ab m] [--bis m]`);
    const ga = gegenstandAntwort(wo);
    if (ga && ga.art !== "ort") return console.log(`${ga.art === "tat" ? "TAT" : "KEIN GESETZ"} ${wo}: ${ga.text}`);
    const r = ortFinde(wo, { ab: opt("--ab") != null ? Number(opt("--ab")) : undefined, bis: opt("--bis") != null ? Number(opt("--bis")) : undefined });
    if (r.tafel) for (const z of r.tafelZeilen || aufzugTafelZeilen(r.tafel)) console.log(z);
    console.log(`Welt ${r.welt} · Pose ${r.pose}${r.uhr != null ? ` · Uhr ${r.uhr}` : ""}`);
    console.log(`ORT ${wo}: ${r.mass} · der Nerv ortHaelt still (${f1(r.wert)} ≥ ${r.schwelle}) · ${r.ms} ms`);
    for (const nerv of [sucheHaelt(wo, r.ms), r.tafel && !r.tafelZeilen ? kachelHaelt(wo, r.wert) : null]) if (nerv) console.log(nerv);
}

module.exports = { GEGENSTAND, gegenstandAntwort, ortFinde, ortBefehl, steilMass, ortHaelt, sichtVerdeckt, poseFrei, sichtHaelt, sichtWiderspruch, buchtHub, kerne, reiseWelt };
