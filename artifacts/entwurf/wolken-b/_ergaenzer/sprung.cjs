// Die Zahl des Ergänzers (Lauf 4): Anteil der Bildpunkte ÜBER DEM HORIZONT mit einem Nachbar-Sprung über 10 % Helligkeit
// (rechter oder unterer Nachbar, |ΔY|/max(Y) auf linearer Leuchtdichte des Bilds). PNG ohne Bibliothek (zlib + Filter).
// node sprung.cjs <bild.png> [x0 y0 x1 y1 ...]  — weitere Rechtecke werden einzeln gezählt
const fs = require("fs"), zlib = require("zlib");
function png(datei) {
  const b = fs.readFileSync(datei);
  let o = 8, w = 0, h = 0, ct = 0, bd = 0; const idat = [];
  while (o < b.length) {
    const n = b.readUInt32BE(o), typ = b.toString("ascii", o + 4, o + 8), d = b.subarray(o + 8, o + 8 + n);
    if (typ === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; }
    if (typ === "IDAT") idat.push(d);
    o += 12 + n;
  }
  if (bd !== 8) throw new Error("nur 8 bit");
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : ct === 0 ? 1 : 0;
  const roh = zlib.inflateSync(Buffer.concat(idat)), z = w * bpp, px = Buffer.alloc(z * h);
  for (let y = 0; y < h; y++) {
    const f = roh[y * (z + 1)], s = roh.subarray(y * (z + 1) + 1, (y + 1) * (z + 1));
    for (let x = 0; x < z; x++) {
      const a = x >= bpp ? px[y * z + x - bpp] : 0, u = y > 0 ? px[(y - 1) * z + x] : 0, c = x >= bpp && y > 0 ? px[(y - 1) * z + x - bpp] : 0;
      let v = s[x];
      if (f === 1) v += a; else if (f === 2) v += u; else if (f === 3) v += (a + u) >> 1;
      else if (f === 4) { const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? u : c; }
      px[y * z + x] = v & 255;
    }
  }
  return { w, h, bpp, px };
}
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const L = new Float64Array(256).map((_, i) => lin(i));
function lies(datei) {
  const P = png(datei), Y = new Float64Array(P.w * P.h);
  for (let i = 0; i < P.w * P.h; i++) { const o = i * P.bpp; Y[i] = P.bpp >= 3 ? 0.2126 * L[P.px[o]] + 0.7152 * L[P.px[o + 1]] + 0.0722 * L[P.px[o + 2]] : L[P.px[o]]; }
  // Horizont: die erste Zeile von oben, deren Mittel grün-dunkel ist (Boden der Bühne: G > B)
  let hor = P.h;
  for (let y = 0; y < P.h; y++) { let g = 0, bl = 0; for (let x = 0; x < P.w; x += 8) { const o = (y * P.w + x) * P.bpp; g += P.px[o + 1]; bl += P.px[o + 2]; } if (g > bl * 1.05) { hor = y; break; } }
  return { ...P, Y, hor };
}
function zaehle(B, x0, y0, x1, y1) {
  let n = 0, s = 0;
  for (let y = y0; y < y1 - 1; y++) for (let x = x0; x < x1 - 1; x++) {
    const i = y * B.w + x, a = B.Y[i], r = B.Y[i + 1], d = B.Y[i + B.w];
    n++;
    if (Math.abs(a - r) / Math.max(a, r, 1e-4) > 0.1 || Math.abs(a - d) / Math.max(a, d, 1e-4) > 0.1) s++;
  }
  return { n, s, anteil: s / Math.max(n, 1) };
}
const B = lies(process.argv[2]);
const oben = zaehle(B, 0, 0, B.w, B.hor - 3);
console.log(`${process.argv[2]} ${B.w}x${B.h} Horizont y=${B.hor} · über dem Horizont: ${oben.s} von ${oben.n} = ${(100 * oben.anteil).toFixed(3)} %`);
const r = process.argv.slice(3).map(Number);
for (let k = 0; k + 3 < r.length; k += 4) { const q = zaehle(B, r[k], r[k + 1], r[k + 2], r[k + 3]); console.log(`  Rechteck ${r.slice(k, k + 4).join(",")}: ${q.s} von ${q.n} = ${(100 * q.anteil).toFixed(3)} %`); }
