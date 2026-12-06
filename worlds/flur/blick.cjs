"use strict";
// worlds/flur/blick.cjs — DER BLICK-GRIFF DER FLUR (flur29): `node worlds/flur/blick.cjs <fern|auge|nah|weit> [--datei f.png] [--port 4496]
// [--mass]` nimmt das Bild eines festen Stands an der Flur von Daetert (worlds/flur/staende.json) über `werkbank.cjs bild` in
// 1920 × 1080 — jedes Flur-Bild jedes Machers steht unter demselben Blick (vorher ↔ nachher an derselben Pose). Er setzt nichts in
// der Welt: steht der Spieler zu weit (der Chunk der Kamera ist nicht geladen), nennt `bild` es beim Namen; der Stand nennt, wo er
// stehen muss. Ein Stand `ueberBoden` (flur30: nah, weit) trägt seine Höhen über dem Grund (`bild` mit `+`).
// DAS MASS DES AUGES (flur30, `--mass`, auch `--nur-mass` an einem fertigen Bild): dieselbe Rechnung wie das Studio (worlds/flur/
// auge.js `mass`) am Welt-Bild — die Lage je Pixel aus DERSELBEN Pose über den Plan von Daetert auf der Lage der Welt:
// die Reihen aus der Nähe und der Scheitel gegen den Rand; dazu (flur31) die Reihen im Bildspektrum (`spektrum`, z in σ je Linie
// des Gesetzes: der Kamm des Pflugs und die Drillreihe).
const path = require("path");
const fs = require("fs");
const zlib = require("zlib");
const { spawnSync } = require("child_process");
const S = require("./staende.json");
const a = process.argv.slice(2);
const name = a[0];
const opt = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
if (!S[name] || !S[name].kamera) {
    console.error(`blick: Stand „${name || ""}“ unbekannt — ${Object.keys(S).filter((k) => S[k] && S[k].kamera).join(" · ")}`);
    process.exit(2);
}
const st = S[name];
const datei = opt("--datei", path.join("artifacts", "flur-blick", `${name}.png`));
const hoch = (v, i) => (st.ueberBoden && i === 1 ? "+" + v : String(v));

// das PNG der Werkbank (8 bit, RGB/RGBA, ohne Zeilensprung) → { w, h, lum (sRGB 0–255) }
function pngLesen(f) {
    const b = fs.readFileSync(f);
    let o = 8,
        w = 0,
        h = 0,
        typ = 0;
    const idat = [];
    while (o < b.length) {
        const l = b.readUInt32BE(o),
            t = b.toString("latin1", o + 4, o + 8),
            d = b.subarray(o + 8, o + 8 + l);
        if (t === "IHDR") [w, h, typ] = [d.readUInt32BE(0), d.readUInt32BE(4), d[9]];
        if (t === "IDAT") idat.push(d);
        o += 12 + l;
    }
    const k = typ === 6 ? 4 : 3,
        roh = zlib.inflateSync(Buffer.concat(idat)),
        z = w * k,
        px = Buffer.alloc(z * h),
        lum = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
        const f0 = roh[y * (z + 1)];
        for (let x = 0; x < z; x++) {
            const r = roh[y * (z + 1) + 1 + x],
                A = x >= k ? px[y * z + x - k] : 0,
                B = y ? px[(y - 1) * z + x] : 0,
                C = x >= k && y ? px[(y - 1) * z + x - k] : 0,
                p = A + B - C,
                pa = Math.abs(p - A),
                pb = Math.abs(p - B),
                pc = Math.abs(p - C);
            px[y * z + x] = (r + [0, A, B, (A + B) >> 1, pa <= pb && pa <= pc ? A : pb <= pc ? B : C][f0]) & 255;
        }
        for (let x = 0; x < w; x++) lum[y * w + x] = 0.2126 * px[y * z + x * k] + 0.7152 * px[y * z + x * k + 1] + 0.0722 * px[y * z + x * k + 2];
    }
    return { w, h, lum };
}

function messen(f) {
    const R = path.join(__dirname, "..", "..");
    globalThis.window = globalThis;
    globalThis.SimplexNoise = require(path.join(R, "vendor", "simplex-noise.js"));
    for (const k of ["samen", "planet", "gelaende", "schmiede", "stadt", "flur", "wehr"]) require(path.join(R, k + "-core.js"));
    for (const k of ["phyto-blatt", "phyto-geruest", "phyto-wald", "phyto-wetter", "phyto-karte", "phyto-budget", "phyto-jahr", "phyto-core", "fachwerk-muehle", "fachwerk-sprache", "fachwerk-zeit", "fachwerk-platz", "fachwerk-core"])
        require(path.join(R, k + ".js"));
    const A = require("./auge.js"),
        GK = globalThis.__gelaendeCore,
        E = require("./daetert.json"),
        P = Object.assign({}, E);
    delete P.quelle;
    delete P.saat;
    const ctx = GK.ortCtx(Object.assign(GK.lageGrund(E.saat, globalThis.SimplexNoise), { ort: GK.ortGesetz(null) })),
        fl = globalThis.__flurCore.flurPlan(P, P.ort.x, P.ort.z, ctx),
        B = pngLesen(f),
        v = A.sicht(fl, P, st, B.w, B.h, { hoehe: ctx.hoeheAt }),
        m = A.mass(B.lum, v.s, v.q, B.w, B.h, v.ziel),
        sp = A.spektrum(B.lum, v.quer, v.q, B.w, B.h);
    console.log(
        `mass ${name}: Reihen im Spektrum Kamm ${sp.kamm}σ · Drill ${sp.drill}σ (≥ 3; ${sp.fenster}/${sp.fensterDrill} Fenster) · Reihen ${m.reihen} (≥ 15) · Scheitel/Rand ${m.scheitel} (≥ 1,11) · ${m.pixel} Pixel des Ackers · ${f}`
    );
}

if (!a.includes("--nur-mass")) {
    const args = [path.join(__dirname, "..", "..", "scripts", "werkbank.cjs"), "bild", ...st.kamera.map(hoch), ...st.ziel.map(hoch)];
    // `--wahl 0`: genau die Pose des Stands (die Blick-Wahl der Werkbank rückt die Kamera sonst zu einem freien Blick — flur30: am Hang von
    // Daetert stand das Bild 8 m über der genannten Pose, kein Pixel traf mehr die Lage des Plans)
    args.push("--w", "1920", "--h", "1080", "--fov", String(st.fov), "--wahl", "0", "--datei", datei, "--port", opt("--port", "4496"));
    console.log(`blick ${name}: ${st.was} · Spieler an ${st.spieler.join("/")} · → ${datei}`);
    const r = spawnSync(process.execPath, args, { stdio: "inherit" });
    if (r.status !== 0) process.exit(r.status == null ? 1 : r.status);
}
if (a.includes("--mass") || a.includes("--nur-mass")) messen(datei);
