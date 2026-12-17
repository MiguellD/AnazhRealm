// node ausschnitt.cjs <ein.png> <aus.png> x0 y0 x1 y1 [zoom]  — Ausschnitt, vergrößert (nächster Nachbar), RGB-PNG
const fs = require("fs"), zlib = require("zlib");
const src = fs.readFileSync(__dirname + "/sprung.cjs", "utf8");
const png = new Function("require", src.slice(0, src.indexOf("const lin")) + "return png;")(require);
const [ein, aus, x0, y0, x1, y1, zm] = process.argv.slice(2), z = +(zm || 2);
const P = png(ein), w = (x1 - x0) * z, h = (y1 - y0) * z, roh = Buffer.alloc((w * 3 + 1) * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const o = ((+y0 + Math.floor(y / z)) * P.w + (+x0 + Math.floor(x / z))) * P.bpp, q = y * (w * 3 + 1) + 1 + x * 3;
  roh[q] = P.px[o]; roh[q + 1] = P.px[o + 1]; roh[q + 2] = P.px[o + 2];
}
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
const stk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
fs.writeFileSync(aus, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stk("IHDR", ih), stk("IDAT", zlib.deflateSync(roh)), stk("IEND", Buffer.alloc(0))]));
