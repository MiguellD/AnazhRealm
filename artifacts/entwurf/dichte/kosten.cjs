// DIE KOSTEN JE BAUM NACH ENTFERNUNG (einbauer3 13.12.): die Szene des Entwurfs aus dem Kern (phyto-wald DICHTE), je sichtbarem Baum
// Holz-Dreiecke, Laub-Triebe (× Dreiecke der Trieb-Vorlage) und ms des Baus in node, in Ringen um die Kamera — was mit der Entfernung
// wegfallen darf, und was das Setzen eines Baums kostet, wenn er nur Zahlen in Typed Arrays schreibt (kein Objekt der Szene je Baum).
// node artifacts/entwurf/dichte/kosten.cjs
const path = require("path");
const root = path.resolve(__dirname, "../../..");
for (const f of ["samen-core", "planet-core", "phyto-blatt", "phyto-geruest", "phyto-wald", "phyto-wetter", "phyto-karte", "phyto-budget", "phyto-jahr", "phyto-core"]) require(path.join(root, f + ".js"));
const K = globalThis.__phytoCore.DICHTE;
const p = K.standard();
const W = K.build(p, { breite: 1280, hoehe: 960 }); // die Kamera und die Bühne der Szene
const d = W.d, kam = Object.assign({}, W.kam);
const G = { pos: new K.Puffer(Float32Array, 1 << 20), nor: new K.Puffer(Float32Array, 1 << 20), uv: new K.Puffer(Float32Array, 1 << 19), holz: new K.Puffer(Float32Array, 1 << 20), idx: new K.Puffer(Uint32Array, 1 << 21), dreiecke: 0 };
const L = { nah: { m: new K.Puffer(Float32Array, 1 << 16), info: new K.Puffer(Float32Array, 1 << 14) }, fern: { m: new K.Puffer(Float32Array, 1 << 22), info: new K.Puffer(Float32Array, 1 << 20) }, sprossA: d.sprossFlaeche, flaeche: 0, soll: 0 };
const tNah = W.trieb.nah.dreiecke, tFern = W.trieb.fern.dreiecke;
const RINGE = [10, 25, 50, 125], Z = RINGE.map(() => ({ baeume: 0, holz: 0, laub: 0, ms: 0 }));
const fw = [Math.sin(kam.yaw), 0, -Math.cos(kam.yaw)], hfov = W.hfov;
for (const b of W.st.baeume) {
    const dx = b.x - kam.pos[0], dz = b.z - kam.pos[2], dist = Math.hypot(dx, dz);
    const c = (dx * fw[0] + dz * fw[2]) / dist, w = Math.acos(Math.max(-1, Math.min(1, c)));
    const sicht = dist < b.rk + 0.5 ? dist > 2.2 : w < hfov / 2 + Math.atan(b.rk / dist) + 0.05 && dist < 125;
    if (!sicht) continue;
    const h0 = G.dreiecke, n0 = L.nah.m.n / 16, f0 = L.fern.m.n / 16, t0 = process.hrtime.bigint();
    K.baum(b, d.art, kam, G, L, null);
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    const i = RINGE.findIndex((r) => dist < r);
    const z = Z[i < 0 ? RINGE.length - 1 : i];
    z.baeume++; z.holz += G.dreiecke - h0; z.laub += (L.nah.m.n / 16 - n0) * tNah + (L.fern.m.n / 16 - f0) * tFern; z.ms += ms;
}
let alle = { baeume: 0, holz: 0, laub: 0, ms: 0 };
console.log("Ring        Bäume   Holz-Dr/Baum  Laub-Dr/Baum   ms/Baum (node)");
Z.forEach((z, i) => {
    for (const k in alle) alle[k] += z[k];
    console.log(`${(i ? RINGE[i - 1] : 0) + "–" + RINGE[i] + " m"}`.padEnd(12) + String(z.baeume).padStart(5) + String(Math.round(z.holz / z.baeume)).padStart(14) + String(Math.round(z.laub / z.baeume)).padStart(14) + (z.ms / z.baeume).toFixed(2).padStart(13));
});
console.log(`gesamt ${alle.baeume} Bäume · Holz ${(alle.holz / 1e6).toFixed(2)} M · Laub ${(alle.laub / 1e6).toFixed(2)} M Dreiecke · ${alle.ms.toFixed(0)} ms (${(alle.ms / alle.baeume).toFixed(2)} ms je Baum) · Szene gesamt ${(W.dreiecke / 1e6).toFixed(2)} M (Boden ${W.boden.dreiecke}, Streu ${W.streu.n} × ${W.streuBlatt.dreiecke})`);
