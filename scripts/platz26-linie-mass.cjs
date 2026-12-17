"use strict";
// platz26 A231 (Prüfcode, wird nicht gelandet): je Ort die Zeilen der Linie — Krone, Sohle, Spiegel, Grund des Werks, Boden der Welt, Rinne
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const ORT = require("./lib/werkbank-ort.cjs");
const k = ORT.kerne(ROOT);
const { G, P } = k;
const ai = process.argv.indexOf("--alt");
if (ai > 0) require(process.argv[ai + 1]);
const SC = globalThis.__samenCore;
const ohneHydro = process.argv.includes("--ohne-hydro");
const plan = P.planetPlan(k.EINGANG, P.PLANET_ERDE);
const S = P.planetScheibe(plan, 0);
const og = G.ortGesetz();
const HY = require("./lib/welt-orte.cjs").wirtAmGesetz(ROOT).constructor.HYDROSPHERE;
const ORTE =[["Vulkan", -27.1, 91.78], ["60/120", 60, 120], ["44/12", 44, 12], ["0/116", 0, 116], ["36/126", 36, 126], ["Heimat"]];
const voll = process.argv.includes("--voll");
let summe = 0, alle = 0; // prettier-ignore
for (const [name, br, la] of ORTE) {
    let L, lp;
    if (br == null) [L, lp] = [k.heim, { x: 0, z: 0 }];
    else {
        const W = ORT.reiseWelt(k, plan, S, og, br, la, 0);
        [L, lp] = [W.lage, W.landung];
    }
    L.hydroGesetz = HY;
    const roh = (x, z) => G.hoehe(L, x, z, true);
    const region = (origin) => {
        L.hydroComputing = true;
        try {
            return Object.assign(G.hydrosphaere(L, HY, roh, origin), { ready: true });
        } finally {
            delete L.hydroComputing;
        }
    };
    L.hydrosphere = region(null);
    L.hydroTiles = new Map();
    if (!ohneHydro) {
        const size = L.regionSize || HY.regionSize, half = size / 2, kk = (v) => Math.floor((v + half) / size); // prettier-ignore
        L.regionSize = size;
        for (let rx = kk(lp.x - 1400); rx <= kk(lp.x + 1400); rx++)
            for (let rz = kk(lp.z - 1400); rz <= kk(lp.z + 1400); rz++)
                if (rx || rz) L.hydroTiles.set(`${rx},${rz}`, region({ x: rx * size - half, z: rz * size - half }));
    }
    {
        const hs = [L.hydrosphere, ...L.hydroTiles.values()];
        console.log(`  Regionen ${hs.length} · lp ${lp.x.toFixed(0)},${lp.z.toFixed(0)}`);
    }
    const boden = (x, z) => {
        const h = G.hoehe(L, x, z, true);
        return G.bodenY ? G.bodenY(L, x, z, h) : h;
    };
    // die Fenster: um die Landung, die Läufe in 1 200 m, je Lauf ein Fenster an der Mitte seines größten Glieds
    const fenster = [];
    const R_ = 1200;
    const drin = (p) => ohneHydro ? Math.abs(p.x - lp.x) > 3200 || Math.abs(p.z - lp.z) > 3200 : Math.abs(p.x - lp.x) < R_ && Math.abs(p.z - lp.z) < R_; // prettier-ignore
    const kand = [];
    for (const lf of G.flussLaeufe(L, lp.x - R_, lp.z - R_, lp.x + R_, lp.z + R_, 8))
        for (const gl of lf.glieder) {
            const inn = gl.bahn.filter(drin);
            if (inn.length) kand.push([gl, inn[inn.length >> 1]]);
        }
    kand.sort((a, b) => b[0].A - a[0].A);
    const belegt = new Set();
    for (const [gl, p0] of kand) {
        const key = Math.round(p0.x / 128) + "," + Math.round(p0.z / 128);
        if (belegt.has(key)) continue;
        belegt.add(key);
        fenster.push(p0);
        const R0 = G.flussKanal(L, p0.x, p0.z);
        console.log(`  Glied ${p0.x.toFixed(0)},${p0.z.toFixed(0)} A ${gl.A} ba ${gl.ba.toFixed(2)} bb ${gl.bb.toFixed(2)} Rinne ${R0 ? R0.P.toFixed(2) + "/L" + R0.L.toFixed(2) : "-"} hoehe ${roh(p0.x, p0.z).toFixed(2)}`); // prettier-ignore
        if (fenster.length >= 4) break;
    }
    let unter = 0, n = 0, ohneR = 0; // prettier-ignore
    const zeilen = [];
    for (const p of fenster) {
        const fx = Math.round(p.x / 32) * 32, fz = Math.round(p.z / 32) * 32; // prettier-ignore
        const lage = SC.entwurfLinieLage(G, L, { x: fx, z: fz, halb: 64, m: 2, fein: 0.5, schritt: 8, hoehe: boden });
        if (!lage) continue;
        const B = lage.bahn, Gr = lage.grund; // prettier-ignore
        for (let q = 0; q < B.n; q++) {
            const x = B.x[q] + fx, z = B.z[q] + fz; // prettier-ignore
            const u = (B.x[q] - Gr.x0) / Gr.m, v = (B.z[q] - Gr.z0) / Gr.m; // prettier-ignore
            const gr = Gr.h[Math.round(u) + Math.round(v) * Gr.nx];
            const R = G.flussKanal(L, x, z);
            const am = G.flussAm(L, x, z);
            n++;
            if (!R) ohneR++;
            if (B.spiegel[q] <= gr) unter++;
            zeilen.push([fx, fz, x.toFixed(1), z.toFixed(1), B.krone[q].toFixed(2), B.sohle[q].toFixed(2), B.spiegel[q].toFixed(2), gr.toFixed(2), boden(x, z).toFixed(2), G.hoehe(L, x, z, true).toFixed(2), R ? R.P.toFixed(2) : "-", am && !am.aue ? am.surfaceY.toFixed(2) : "-"].join(" ")); // prettier-ignore
        }
    }
    summe += unter;
    alle += n;
    console.log(`${name}: Fenster ${fenster.length} · Zeilen ${n} · Spiegel unter dem Grund ${unter} · ohne Rinne ${ohneR} · waterLevel ${L.waterLevel}`);
    const zeig = voll ? zeilen : zeilen.filter((_, i) => i % Math.max(1, Math.floor(zeilen.length / 6)) === 0);
    for (const z of zeig) console.log("  fx fz x z krone sohle spiegel grund boden hoehe rinneP amY: " + z);
}
console.log(`SUMME: Spiegel unter dem Grund ${summe} von ${alle}`);
