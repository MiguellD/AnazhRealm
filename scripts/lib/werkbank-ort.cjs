"use strict";
// DER ORT AUS DER FUNKTION (A58): `werkbank.cjs ort --wo <bedingung>` sucht den nächsten Ort zur Heimat, an dem eine Bedingung des
// Kerns gilt, und druckt „Welt <saat> · Pose px,py,pz>lx,ly,lz“ mit dem Blick AUF den Gegenstand — `blick`/`bild` nehmen `--wo`
// direkt (werkbank-blick-befehl `briefOrt`). Kein Zwilling: jede Bedingung ruft die reinen Funktionen von gelaende-core/planet-core
// (hoehe, benannteSeen/talWeg, planetLagerstaette/lagerArt, meerEis, ortSaatWahl), die die Welt selbst liest.
// Quelle: Hargitai 2015 (Encyclopedia of Planetary Landforms, „angle of repose“): Schüttwinkel ≈ 35 °, Steilhang 30–40 ° — die Stufe zählt,
// solange die Neigung ≥ tan 35 ° = 0,700 bleibt.
const path = require("path");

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
    K = { G, P, SN, EINGANG, heim };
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

const f1 = (v) => (Math.round(v * 10) / 10).toString();

function steilFinde(k, N, o) {
    const { G, heim: L } = k;
    const memo = new Map();
    const h = (x, z) => {
        const s = x + "," + z;
        let v = memo.get(s);
        if (v === undefined) memo.set(s, (v = G.hoehe(L, x, z, true)));
        return v;
    };
    const d = SUCHE.raster;
    const grob = 0.6 * Math.min(N, d * STEIL);
    for (const [x, z] of ringe(o.ab, o.bis, d)) {
        const h0 = h(x, z);
        for (const [x1, z1] of [[x + d, z], [x, z + d]]) { // prettier-ignore
            if (!(Math.abs(h(x1, z1) - h0) >= grob)) continue;
            const m = steilMass(G, L, (x + x1) / 2, (z + z1) / 2);
            if (!(m.hoch >= N) || !(m.fuss.y > L.waterLevel + 1)) continue;
            const ab = Math.max(25, 1.2 * m.hoch); // die ganze Wand im Bild: der Abstand wächst mit ihrer Höhe (fov 75 °)
            const cx = m.fuss.x - m.u.x * ab, cz = m.fuss.z - m.u.z * ab; // prettier-ignore
            const lx = (m.fuss.x + m.kopf.x) / 2, lz = (m.fuss.z + m.kopf.z) / 2, ly = (m.fuss.y + m.kopf.y) / 2; // prettier-ignore
            return {
                welt: k.EINGANG,
                pose: `${f1(cx)},+1.6,${f1(cz)}>${f1(lx)},${f1(ly)},${f1(lz)}`,
                gilt: () => steilMass(G, L, Math.round(lx * 10) / 10, Math.round(lz * 10) / 10).hoch,
                schwelle: N,
                mass: `Stufe ${f1(m.hoch)} m ≥ ${N} m bei Neigung ≥ 35 °, Fuß ${f1(m.fuss.y)} m · ${Math.round(Math.hypot(lx, lz))} m von der Heimat`,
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
        let best = null;
        for (const i of idx) {
            const x = -R + (i % n) * step, z = -R + Math.floor(i / n) * step; // prettier-ignore
            const r = Math.hypot(x, z);
            if (r < o.ab || r > o.bis) continue;
            if (!(G.talWeg(L, x, z).senke === 1)) continue;
            if (!best || r < best.r) best = { x, z, r };
        }
        if (!best) continue;
        const hs = G.hoehe(L, best.x, best.z, true);
        const ux = -best.x / best.r, uz = -best.z / best.r; // prettier-ignore
        let s = 4;
        while (s < 400 && !(G.hoehe(L, best.x + s * ux, best.z + s * uz, true) > hs + 2)) s += 4;
        s += 15;
        const sx = Math.round(best.x * 10) / 10, sz = Math.round(best.z * 10) / 10; // prettier-ignore
        return {
            welt: k.EINGANG,
            pose: `${f1(best.x + s * ux)},+1.6,${f1(best.z + s * uz)}>${f1(sx)},+2,${f1(sz)}`,
            gilt: () => (G.talWeg(L, sx, sz).senke === 1 ? 1 : 0),
            schwelle: 1,
            mass: `benannter See (Senke 1) · ${Math.round(best.r)} m von der Heimat, Kamera ${s} m am Ufer`,
        };
    }
    return null;
}

// Kugel-Ringe um den Anker des Planeten, nur Land, auf gerundeten Grad — wie die Reise sie fragt (diag-planet 639–645)
function kugelFinde(k, test) {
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
            const delta = P.planetOrt(S, br * RAD, la * RAD, og).delta;
            const teil = { samen: EINGANG, version: P.VERSION, breite: br, laenge: la, zeitMa: 0, delta: { klima: delta.klima, meer: delta.meer, wetter: delta.wetter, wuchs: delta.wuchs, eis: delta.eis, wildnis: delta.wildnis } }; // prettier-ignore
            const w = G.ortSaatWahl(teil, G.erbgutNormal(G.ortErbgut(k.heim.erbgut.terme, delta.wildnis)), SN);
            const lp = w.landung || G.LANDUNG;
            if (!lp || !Number.isFinite(lp.x)) throw new Error(`ort: die Reise-Welt ${w.saat} trägt keine Landung`);
            return { br, la, dg, teil, saat: w.saat, landung: lp, wert: t };
        }
    }
    return null;
}

function lagerFinde(k, N) {
    const { G, P } = k;
    const art = (plan, br, la) => G.lagerArt(P.planetLagerstaette(plan, br * RAD, la * RAD, 0).form);
    const f = kugelFinde(k, (plan, S, og, br, la) => (art(plan, br, la) === N ? N : null));
    if (!f) return null;
    const plan = P.planetPlan(k.EINGANG, P.PLANET_ERDE);
    const lx = f.landung.x, lz = f.landung.z; // prettier-ignore
    return {
        welt: f.saat,
        pose: `${f1(lx)},+1.6,${f1(lz)}>${f1(lx + 12)},+0,${f1(lz)}`,
        gilt: () => art(plan, f.br, f.la),
        schwelle: N,
        mass: `Lager-Art ${N} (${P.planetLagerstaette(plan, f.br * RAD, f.la * RAD, 0).form}) bei ${f.br}° ${f.la}° · ${f.dg}° vom Anker`,
    };
}

function eisFinde(k, N) {
    const { G, SN } = k;
    const lage = (teil, saat) => G.lageAus({ seed: saat, baseHeight: k.heim.baseHeight, waterLevel: k.heim.waterLevel, ort: teil, erbgut: k.heim.erbgut, regionSize: k.heim.regionSize }, SN); // prettier-ignore
    const dicke = (L) => {
        let m = 0;
        for (let s = 0; s < 12; s++) m = Math.max(m, G.meerEis(L, L.waterLevel, s / 12).h);
        return m;
    };
    const f = kugelFinde(k, (plan, S, og, br, la) => {
        const delta = k.P.planetOrt(S, br * RAD, la * RAD, og).delta;
        const teil = { samen: k.EINGANG, version: k.P.VERSION, breite: br, laenge: la, zeitMa: 0, delta: { klima: delta.klima, meer: delta.meer, wetter: delta.wetter, wuchs: delta.wuchs, eis: delta.eis, wildnis: delta.wildnis } }; // prettier-ignore
        const h = dicke(lage(teil, k.EINGANG));
        return h >= N ? h : null;
    });
    if (!f) return null;
    const L = lage(f.teil, k.EINGANG);
    let wx = null, wz = null; // prettier-ignore
    for (const [x, z] of ringe(16, 3000, 32)) {
        if (G.hoehe(L, f.landung.x + x, f.landung.z + z, true) < L.waterLevel - 1) {
            wx = f.landung.x + x;
            wz = f.landung.z + z;
            break;
        }
    }
    const lx = f.landung.x, lz = f.landung.z; // prettier-ignore
    return {
        welt: f.saat,
        pose: wx == null ? `${f1(lx)},+1.6,${f1(lz)}>${f1(lx + 12)},+0,${f1(lz)}` : `${f1(lx)},+1.6,${f1(lz)}>${f1(wx)},${f1(L.waterLevel)},${f1(wz)}`,
        gilt: () => dicke(lage(f.teil, k.EINGANG)),
        schwelle: N,
        mass: `Meereis bis ${f1(f.wert)} m ≥ ${N} m bei ${f.br}° ${f.la}° · ${f.dg}° vom Anker${wx == null ? " · kein Wasser bis 3 km um die Landung" : ""}`,
    };
}

// Der Nerv `ortHaelt`: die Bedingung gilt am GEDRUCKTEN (gerundeten) Ort — sonst bricht er beim Namen, Täter dieses Buch
function ortHaelt(wo, f) {
    const v = f.gilt();
    if (!(v >= f.schwelle)) throw new Error(`ortHaelt: ${wo} gilt am gedruckten Ort nicht (${f1(v)} < ${f.schwelle}) — Täter scripts/lib/werkbank-ort.cjs`);
    return v;
}

// → {welt, pose, mass, ms} | wirft „ort --wo …: …“ beim Namen
function ortFinde(wo, o = {}) {
    const root = o.root || path.join(__dirname, "..", "..");
    const t0 = Date.now();
    const m = /^(steil|lager|eis|see)(?::(\d+(?:[.,]\d+)?))?$/.exec(String(wo || "").trim());
    if (!m) throw new Error(`ort --wo „${wo}“: die Bedingung heißt steil:<m> · lager:<1-4> · eis:<m> · see`);
    const art = m[1], N = m[2] == null ? null : Number(m[2].replace(",", ".")); // prettier-ignore
    if (art !== "see" && !(N > 0)) throw new Error(`ort --wo ${wo}: ${art} braucht eine Zahl > 0`);
    const k = kerne(root);
    const such = { ab: o.ab != null ? o.ab : SUCHE.ab, bis: o.bis != null ? o.bis : SUCHE.bis };
    let f;
    if (art === "steil") f = steilFinde(k, N, such);
    else if (art === "see") f = seeFinde(k, such);
    else if (art === "lager") {
        if (!Number.isInteger(N) || N < 1 || N > 4) throw new Error(`ort --wo ${wo}: unerfüllbar — die Lager-Art ist 1 Stockwerk/Linse · 2 Gang · 3 Lager · 4 Schliere (gelaende-core lagerArt)`);
        f = lagerFinde(k, N);
    } else f = eisFinde(k, N);
    if (!f) throw new Error(`ort --wo ${wo}: unerfüllbar — kein Ort ${art === "lager" || art === "eis" ? `bis ${SUCHE.kugelBis}° um den Anker` : `von ${such.ab} bis ${such.bis} m um die Heimat`}`);
    f.wert = ortHaelt(wo, f);
    return { welt: f.welt, pose: f.pose, mass: f.mass, wert: f.wert, gilt: f.gilt, schwelle: f.schwelle, ms: Date.now() - t0 };
}

function ortBefehl(argv, { selbsttestEnde }) {
    const opt = (n) => {
        const i = argv.indexOf(n);
        return i >= 0 && i + 1 < argv.length ? argv[i + 1] : null;
    };
    if (argv.includes("--selbsttest")) {
        const fehler = [];
        const zeilen = [];
        for (const wo of ["steil:10", "see", "lager:1", "eis:0.5"]) {
            try {
                const r = ortFinde(wo);
                const v = r.gilt();
                if (!(v >= r.schwelle)) fehler.push(`${wo}: gilt am gedruckten Ort nicht (${v})`);
                zeilen.push(`${wo} → Welt ${r.welt} · Pose ${r.pose} · ${r.mass} · ${r.ms} ms`);
            } catch (e) {
                fehler.push(`${wo}: ${e.message}`);
            }
        }
        for (const wo of ["steil:5000", "lager:7", "steil", "fels:3"]) {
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
        return selbsttestEnde(fehler, `ort: 4 Bedingungen gelten am gedruckten Ort im Kern, 4 unerfüllbare heißen beim Namen, der Nerv ortHaelt feuert nur am Bruch\n${zeilen.join("\n")}`);
    }
    const wo = opt("--wo");
    if (!wo) throw new Error("ort --wo <steil:m|lager:1-4|eis:m|see> [--ab m] [--bis m]");
    const r = ortFinde(wo, { ab: opt("--ab") != null ? Number(opt("--ab")) : undefined, bis: opt("--bis") != null ? Number(opt("--bis")) : undefined });
    console.log(`Welt ${r.welt} · Pose ${r.pose}`);
    console.log(`ORT ${wo}: ${r.mass} · der Nerv ortHaelt still (${f1(r.wert)} ≥ ${r.schwelle}) · ${r.ms} ms`);
}

module.exports = { ortFinde, ortBefehl, steilMass, ortHaelt };
