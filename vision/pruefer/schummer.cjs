// schummer.cjs — DER EINE SCHUMMERER des Blind-Prüfers (planet.geologie.platten#1, 29.11.): Höhenraster → Schummerung (PNG, Graustufen),
// für BEIDE Seiten eines Blatts derselbe Weg — das Spiel-Raster (faecher.cjs liest `_voxelSurfaceY`, den Boden, auf dem der Spieler
// läuft) und das reale Raster (hole.cjs, NOAA NCEI ETOPO 2022) gehen durch dieselbe Funktion, dieselbe Beleuchtung, dasselbe Maß m/px und dieselbe
// Bildgröße; sonst trennt der Prüfer am Zeichenstil statt am Relief.
//
// DIE NORM: Licht aus Nordwest, Azimut 315°, Höhe 45° (Imhof 1982, Cartographic Relief Presentation: das Licht von links oben; die
// Voreinstellung der GIS-Werkzeuge ESRI Hillshade und GDAL gdaldem hillshade: az 315°, alt 45°, z-Faktor 1), der Gradient nach Horn 1981
// (Proc. IEEE 69(1), 14–47: 3 × 3-Fenster, Gewichte 1-2-1), Grau = 255 · (cos Z · cos S + sin Z · sin S · cos(A − Asp)), unter 0 → 0.
// DIE REGION: 10⁴ km² wie das Vorbild der Station (k2-planet.js platten S1 „Schummerung einer realen Gebirgsregion 10⁴ km²“) — 360 × 240
// Zellen zu 339 m (122,0 × 81,4 km = 9 929 km²), Seitenverhältnis 3:2 wie das Blatt (paare.cjs 480 × 320), Norden oben.
//
//   node vision/pruefer/schummer.cjs --selftest
//   node vision/pruefer/schummer.cjs <raster.tif> <aus.png>      (ein GeoTIFF float32/int16, unkomprimiert oder deflate)
"use strict";
const fs = require("fs");
const zlib = require("zlib");

const REGION = Object.freeze({ w: 360, h: 240, mPx: 339 });
const LICHT = Object.freeze({ azimut: 315, hoehe: 45 });

// Höhen (Float32Array, Zeile für Zeile, Zeile 0 = Norden, Spalte 0 = Westen) → Grau (Uint8Array); der Rand wiederholt die Nachbarzelle
function schummer(hoehen, w, h, mPx) {
    if (!(hoehen && hoehen.length === w * h)) throw new Error("Raster " + (hoehen ? hoehen.length : 0) + " Zellen ≠ " + w + " × " + h);
    const Z = ((90 - LICHT.hoehe) * Math.PI) / 180, A = (((360 - LICHT.azimut + 90) % 360) * Math.PI) / 180;
    const cz = Math.cos(Z), sz = Math.sin(Z), grau = new Uint8Array(w * h);
    const at = (x, y) => hoehen[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const a = at(x - 1, y - 1), b = at(x, y - 1), c = at(x + 1, y - 1), d = at(x - 1, y), f = at(x + 1, y), g = at(x - 1, y + 1), hh = at(x, y + 1), i = at(x + 1, y + 1);
            const dx = (c + 2 * f + i - (a + 2 * d + g)) / (8 * mPx), dy = (g + 2 * hh + i - (a + 2 * b + c)) / (8 * mPx);
            const S = Math.atan(Math.hypot(dx, dy));
            let asp = Math.atan2(dy, -dx);
            if (asp < 0) asp += 2 * Math.PI;
            const v = 255 * (cz * Math.cos(S) + sz * Math.sin(S) * Math.cos(A - asp));
            grau[y * w + x] = v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v);
        }
    return grau;
}

// ───── PNG (8 bit Grau, Filter 0, zlib) ─────
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(grau, w, h) {
    const roh = Buffer.alloc((w + 1) * h);
    for (let y = 0; y < h; y++) { roh[y * (w + 1)] = 0; Buffer.from(grau.buffer, grau.byteOffset + y * w, w).copy(roh, y * (w + 1) + 1); }
    const stueck = (typ, daten) => { const l = Buffer.alloc(4); l.writeUInt32BE(daten.length); const td = Buffer.concat([Buffer.from(typ, "ascii"), daten]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
    return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), stueck("IHDR", ihdr), stueck("IDAT", zlib.deflateSync(roh, { level: 9 })), stueck("IEND", Buffer.alloc(0))]);
}

// ───── der GeoTIFF-Leser (eine Bildebene, ein Kanal): Streifen oder Kacheln · unkomprimiert (1) oder deflate (8, 32946) · Prädiktor 1
// · float32/float64/int16/uint16/int32 · der Leerwert (GDAL_NODATA, Tag 42113) und jeder Betrag > 1e30 zählen als `leer` ─────
function tiff(b) {
    const le = b[0] === 0x49 && b[1] === 0x49, be = b[0] === 0x4d && b[1] === 0x4d;
    if (!(le || be) || (le ? b.readUInt16LE(2) : b.readUInt16BE(2)) !== 42) throw new Error("kein TIFF (Anfang der Datei)");
    const u16 = (o) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o)), u32 = (o) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
    const ifd = u32(4), n = u16(ifd), T = {};
    const GR = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };
    for (let k = 0; k < n; k++) {
        const e = ifd + 2 + k * 12, tag = u16(e), typ = u16(e + 2), anz = u32(e + 4), gr = (GR[typ] || 1) * anz, o = gr <= 4 ? e + 8 : u32(e + 8);
        const wert = (i) => (typ === 3 ? u16(o + 2 * i) : typ === 4 ? u32(o + 4 * i) : b[o + i]);
        T[tag] = typ === 2 ? b.toString("latin1", o, o + anz).replace(/\0+$/, "") : Array.from({ length: anz }, (_, i) => wert(i));
    }
    const w = T[256][0], h = T[257][0], bits = (T[258] || [1])[0], form = (T[339] || [1])[0], komp = (T[259] || [1])[0], praed = (T[317] || [1])[0], kanaele = (T[277] || [1])[0];
    if (kanaele !== 1) throw new Error("TIFF mit " + kanaele + " Kanälen — ein Höhenraster hat einen");
    if (![1, 8, 32946].includes(komp)) throw new Error("TIFF-Kompression " + komp + " nicht getragen (nur 1 und deflate)");
    if (praed !== 1) throw new Error("TIFF-Prädiktor " + praed + " nicht getragen");
    const lies = { "3:32": (d, o) => (le ? d.readFloatLE(o) : d.readFloatBE(o)), "3:64": (d, o) => (le ? d.readDoubleLE(o) : d.readDoubleBE(o)), "2:16": (d, o) => (le ? d.readInt16LE(o) : d.readInt16BE(o)), "1:16": (d, o) => (le ? d.readUInt16LE(o) : d.readUInt16BE(o)), "2:32": (d, o) => (le ? d.readInt32LE(o) : d.readInt32BE(o)) }[form + ":" + bits];
    if (!lies) throw new Error("TIFF-Zahlform " + form + ":" + bits + " nicht getragen");
    const by = bits / 8, roh = (o, l) => (komp === 1 ? b.subarray(o, o + l) : zlib.inflateSync(b.subarray(o, o + l)));
    const z = new Float32Array(w * h);
    if (T[322]) {
        const tw = T[322][0], th = T[323][0], offs = T[324], lens = T[325], quer = Math.ceil(w / tw);
        offs.forEach((o, k) => { const d = roh(o, lens[k]), x0 = (k % quer) * tw, y0 = Math.floor(k / quer) * th; for (let y = 0; y < th && y0 + y < h; y++) for (let x = 0; x < tw && x0 + x < w; x++) z[(y0 + y) * w + x0 + x] = lies(d, (y * tw + x) * by); });
    } else {
        const rps = (T[278] || [h])[0], offs = T[273], lens = T[279];
        offs.forEach((o, k) => { const d = roh(o, lens[k]); for (let i = 0; i < rps * w && k * rps * w + i < w * h; i++) z[k * rps * w + i] = lies(d, i * by); });
    }
    const leerWert = T[42113] != null ? Number(T[42113]) : null;
    let leer = 0;
    for (let i = 0; i < z.length; i++) if (!Number.isFinite(z[i]) || Math.abs(z[i]) > 1e30 || (leerWert != null && z[i] === leerWert)) (leer++, (z[i] = NaN));
    return { w, h, z, leer };
}

// ein float32-TIFF (ein Streifen, unkomprimiert) — der Prüfling der Selbsttests von schummer.cjs und hole.cjs, kein Weg der Daten
function tiffF32(z, w, h) {
    const tags = [[256, 4, w], [257, 4, h], [258, 3, 32], [259, 3, 1], [273, 4, 0], [277, 3, 1], [278, 4, h], [279, 4, z.length * 4], [339, 3, 3]];
    const kopf = Buffer.alloc(8 + 2 + tags.length * 12 + 4), daten = Buffer.alloc(z.length * 4);
    kopf.write("II", 0, "latin1"); kopf.writeUInt16LE(42, 2); kopf.writeUInt32LE(8, 4); kopf.writeUInt16LE(tags.length, 8);
    tags.forEach(([tag, typ, v], i) => { const e = 10 + i * 12; kopf.writeUInt16LE(tag, e); kopf.writeUInt16LE(typ, e + 2); kopf.writeUInt32LE(1, e + 4); if (tag === 273) kopf.writeUInt32LE(kopf.length, e + 8); else if (typ === 3) kopf.writeUInt16LE(v, e + 8); else kopf.writeUInt32LE(v, e + 8); });
    z.forEach((v, i) => daten.writeFloatLE(v, i * 4));
    return Buffer.concat([kopf, daten]);
}

// ein Raster mit Löchern trägt keine Schummerung: der Anteil der leeren Zellen steht beim Namen (der Aufrufer verwirft über 1 %)
function lochAnteil(z) { let n = 0; for (let i = 0; i < z.length; i++) if (!Number.isFinite(z[i])) n++; return n / z.length; }

function selbsttest() {
    const w = 9, h = 7, m = 30, F = [];
    const ebene = (fx, fy) => Float32Array.from({ length: w * h }, (_, i) => fx * (i % w) * m + fy * Math.floor(i / w) * m); // z = fx·Ost + fy·Süd
    const mitte = (g) => g[3 * w + 4];
    const t = (name, ok) => F.push([name, !!ok]);
    // die Norm an Ebenen mit bekannter Antwort: flach 255·cos 45° = 180; 45° Hang zum Licht (fällt nach NW) = 255; 45° Hang vom Licht weg = 0
    const k = 1 / Math.SQRT2;
    t("flach: 255 · cos 45° = 180", mitte(schummer(ebene(0, 0), w, h, m)) === 180);
    t("Hang 45° fällt nach Nordwest (zum Licht 315°): 255", mitte(schummer(ebene(k, k), w, h, m)) === 255);
    t("Hang 45° fällt nach Südost (vom Licht weg): 0", mitte(schummer(ebene(-k, -k), w, h, m)) === 0);
    t("Hang fällt nach Westen heller als nach Osten (Licht von links)", mitte(schummer(ebene(0.3, 0), w, h, m)) > mitte(schummer(ebene(-0.3, 0), w, h, m)));
    t("Hang fällt nach Norden heller als nach Süden (Licht von oben)", mitte(schummer(ebene(0, 0.3), w, h, m)) > mitte(schummer(ebene(0, -0.3), w, h, m)));
    t("das Maß m/px zählt: dieselbe Zahl an 2 × m ist flacher (näher an 180)", Math.abs(mitte(schummer(ebene(0.3, 0), w, h, 2 * m)) - 180) < Math.abs(mitte(schummer(ebene(0.3, 0), w, h, m)) - 180));
    // die Attrappe: das Licht aus Südost (Azimut 135°) gäbe dem Hang nach Nordwest 0 — die Norm muss ROT sein, wenn sie so stünde
    const A = (((360 - 135 + 90) % 360) * Math.PI) / 180, Sg = Math.atan(1), asp = Math.atan2(k, -k); // der Hang der Ebene (k, k): dz/dOst = dz/dSüd = k
    t("Attrappe Licht 135°: der Hang zum Licht 315° würde 0 — die Norm trägt 315°", Math.round(255 * (k * Math.cos(Sg) + k * Math.sin(Sg) * Math.cos(A - asp))) === 0 && LICHT.azimut === 315 && LICHT.hoehe === 45);
    // PNG: Kopf, Maß, und zurück gelesen dieselben Bytes
    const g = Uint8Array.from({ length: 12 }, (_, i) => i * 20), p = png(g, 4, 3);
    const idat = p.indexOf("IDAT"), lang = p.readUInt32BE(idat - 4), roh = zlib.inflateSync(p.subarray(idat + 4, idat + 4 + lang));
    t("PNG: IHDR 4 × 3 Grau 8 bit, die Zeilen kommen zurück", p.readUInt32BE(16) === 4 && p.readUInt32BE(20) === 3 && p[24] === 8 && p[25] === 0 && roh.length === 15 && roh[1] === 0 && roh[14] === 220);
    // TIFF: ein unkomprimiertes float32 und ein deflate int16 (Streifen), dazu ein Leerwert
    const mach = (komp, form, bits, werte, leerWert) => {
        const by = bits / 8, daten = Buffer.alloc(werte.length * by);
        werte.forEach((v, i) => (form === 3 ? daten.writeFloatLE(v, i * by) : daten.writeInt16LE(v, i * by)));
        const strom = komp === 8 ? zlib.deflateSync(daten) : daten, tags = [[256, 3, 1, 3], [257, 3, 1, 2], [258, 3, 1, bits], [259, 3, 1, komp], [273, 4, 1, 0], [277, 3, 1, 1], [278, 3, 1, 2], [279, 4, 1, strom.length], [339, 3, 1, form]];
        const ascii = leerWert != null ? Buffer.from(String(leerWert) + "\0", "latin1") : null;
        if (ascii) tags.push([42113, 2, ascii.length, 0]);
        const ifd = 8, ende = ifd + 2 + tags.length * 12 + 4, kopf = Buffer.alloc(ende + (ascii ? ascii.length : 0));
        kopf.write("II", 0, "latin1"); kopf.writeUInt16LE(42, 2); kopf.writeUInt32LE(ifd, 4); kopf.writeUInt16LE(tags.length, ifd);
        tags.forEach(([tag, typ, anz, v], i) => { const e = ifd + 2 + i * 12; kopf.writeUInt16LE(tag, e); kopf.writeUInt16LE(typ, e + 2); kopf.writeUInt32LE(anz, e + 4); if (tag === 273) kopf.writeUInt32LE(kopf.length, e + 8); else if (tag === 42113) kopf.writeUInt32LE(ende, e + 8); else if (typ === 3) kopf.writeUInt16LE(v, e + 8); else kopf.writeUInt32LE(v, e + 8); });
        if (ascii) ascii.copy(kopf, ende);
        return Buffer.concat([kopf, strom]);
    };
    const a = tiff(mach(1, 3, 32, [1.5, 2, 3, 4, -3.4e38, 6]));
    t("TIFF float32 unkomprimiert: 3 × 2, die Werte, ein Leerwert > 1e30", a.w === 3 && a.h === 2 && a.z[0] === 1.5 && a.z[5] === 6 && a.leer === 1 && Number.isNaN(a.z[4]));
    const d = tiff(mach(8, 2, 16, [10, -20, 30, 40, -9999, 60], -9999));
    t("TIFF int16 deflate mit GDAL_NODATA −9999", d.z[1] === -20 && d.z[5] === 60 && d.leer === 1);
    let rot = false;
    try { tiff(Buffer.from("\x89PNG\r\n\x1a\n0000", "latin1")); } catch (e) { rot = /kein TIFF/.test(e.message); }
    t("ein PNG ist kein TIFF (am Anfang der Datei)", rot);
    t("das Loch zählt: 1 von 6", Math.abs(lochAnteil(a.z) - 1 / 6) < 1e-9);
    const zz = tiff(tiffF32([1, 2, 3, 4, 5, 6], 2, 3));
    t("der Prüfling tiffF32 liest sich zurück: 2 × 3", zz.w === 2 && zz.h === 3 && zz.z[5] === 6 && zz.leer === 0);
    t("die Region: 3:2 wie das Blatt, ≈ 10⁴ km²", REGION.w * 2 === REGION.h * 3 && Math.abs((REGION.w * REGION.h * REGION.mPx * REGION.mPx) / 1e6 - 1e4) < 200);
    for (const [n, ok] of F) console.log((ok ? "GRÜN " : "ROT  ") + n);
    const r = F.filter((x) => !x[1]).length;
    console.log(F.length - r + " GRÜN · " + r + " ROT");
    return r ? 1 : 0;
}

if (require.main === module && process.argv.includes("--selftest")) process.exitCode = selbsttest();
else if (require.main === module) {
    const [ein, aus] = process.argv.slice(2);
    const R = tiff(fs.readFileSync(ein));
    fs.writeFileSync(aus, png(schummer(R.z, R.w, R.h, REGION.mPx), R.w, R.h));
    console.log(ein + ": " + R.w + " × " + R.h + ", leer " + R.leer + " → " + aus);
}
module.exports = { REGION, LICHT, schummer, png, tiff, tiffF32, lochAnteil, selbsttest };
