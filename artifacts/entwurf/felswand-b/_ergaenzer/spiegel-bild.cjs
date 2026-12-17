// DER BEWEIS OHNE WELT: ein Steilhang 60 × 60 m (Neigung 70°, eine Rinne, eine Rippe — die glatte Fläche des Bodens), frontal
// orthographisch, Sonne von links oben (Azimut −50°, Höhe 35°), Schatten durch Höhenfeld-Marsch, Himmel 0,25.
//   LINKS  heute: das Fels-Buch des Bodens am Granit des Orts (felsGeoGestein(3, faltung 1) — so trägt JEDER Granit-Ort der Welt),
//          Körper `felsWandZ` nur als Normale (stoff-material 2571: der Pixel kippt die Normale, das Netz bleibt glatt), Farbe
//          `felsBasisGestein` (Y ≤ FELS.grundMax 0,22) gemischt nach `hart`.
//   RECHTS gehoben: dieselbe glatte Fläche + das Gesetz des Entwurfs `massiv` (Großklüfte, Schalen parallel zur Wand, Ausbruchnischen,
//          durchlaufende Risse) als GEOMETRIE mit eigenem Schatten, keine Falte (Granit: Verkürzung 0,03), Albedo des Granits 0,38
//          (Hapke 1993; Entwurf PARAMETER.hell), Patina nach dem Alter der Fläche (`_mv.alter`, τ Patina des Entwurfs).
// node spiegel-bild.cjs <aus.png>
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const { GK, K, K2 } = require("./spiegel-zahl.cjs");
const R = Math.PI / 180, W = 400, HPX = 400, M = 60 / W; // 0,125 m je Bildpunkt
const sun = [-Math.cos(35 * R) * Math.sin(50 * R), Math.sin(35 * R), Math.cos(35 * R) * Math.cos(50 * R)]; // x, y, z (z aus der Wand)
const glatt = (x, y) => -y / Math.tan(70 * R) + 3.5 * Math.exp(-(((x + 6) / 7) ** 2)) * -1 + 2.2 * Math.sin((x - 5) / 9.5); // Rinne bei −6 m, Rippen
// --- LINKS: das Buch der Welt
const G = GK.felsGeoGestein(3, 1, 0, 0);
const B = GK.felsBasisGestein(G, null);
const Yl = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
console.log(`Welt Granit: Grundton Y ${Yl(B.basis).toFixed(3)} · harte Bank Y ${Yl(B.akzent).toFixed(3)} · weiche Y ${Yl(B.dunkel).toFixed(3)} · Falte λ ${(2 * Math.PI / G.k).toFixed(1)} m amp ${G.amp.toFixed(1)} m`);
// --- RECHTS: der Entwurf am selben Satz
const D = K.derive({ ...K.TYPEN["Granit-Bigwall"], hoehe: 65, saat: 7 }), D2 = K2.derive({ ...K2.TYPEN["Granit-Bigwall"], hoehe: 65, saat: 7 });
function feld(seite) {
  const z = new Float32Array(W * HPX), alb = new Float32Array(W * HPX * 3), bump = new Float32Array(W * HPX), ao = new Float32Array(W * HPX).fill(1);
  const aus = { bank: 0, hart: 0 };
  for (let j = 0; j < HPX; j++) for (let i = 0; i < W; i++) {
    const x = -30 + (i + 0.5) * M, y = 60 - (j + 0.5) * M, k = j * W + i, z0 = glatt(x, y);
    if (seite === 0) {
      const r = GK.felsWandZ(G, x, y, z0, aus, M);
      z[k] = z0; bump[k] = r; // nur die Normale trägt den Körper
      const c = [0, 1, 2].map((q) => B.dunkel[q] + (B.akzent[q] - B.dunkel[q]) * aus.hart);
      alb[3 * k] = c[0]; alb[3 * k + 1] = c[1]; alb[3 * k + 2] = c[2];
    } else {
      const KK = seite === 2 ? K2 : K, DD = seite === 2 ? D2 : D;
      const mv = KK.massiv(DD, x, y + 2, 2 * M);
      const dz = mv.dz + KK.rauh(x, y, 8, 2 * M, 0.028, DD.seed + 300);
      z[k] = z0 + dz; ao[k] = mv.ao;
      const alter = Math.max(1, mv.alter), pat = 1 - Math.exp(-alter / D.tauPatina); // frisch hell, alt die Rinde
      const ton = 0.85 + 0.3 * mv.ton;
      const frisch = [0.40, 0.39, 0.37], rinde = [0.33, 0.30, 0.26];
      for (let q = 0; q < 3; q++) alb[3 * k + q] = (frisch[q] + (rinde[q] - frisch[q]) * pat) * ton;
    }
  }
  return { z, alb, bump, ao };
}
function bild(F, ox, px) {
  const { z, alb, bump, ao } = F;
  const Z = (i, j) => z[Math.min(HPX - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))] + bump[Math.min(HPX - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))];
  const Zg = (i, j) => z[Math.min(HPX - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))];
  for (let j = 0; j < HPX; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i;
    // Normale der Fläche z(x, y): (−∂z/∂x, −∂z/∂y, 1); y wächst nach oben, j nach unten
    const dzx = (Z(i + 1, j) - Z(i - 1, j)) / (2 * M), dzy = (Z(i, j - 1) - Z(i, j + 1)) / (2 * M);
    let n = [-dzx, -dzy, 1]; const l = Math.hypot(...n); n = n.map((v) => v / l);
    let lam = Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]);
    // Schatten: Marsch zur Sonne im Höhenfeld der GEOMETRIE (die Normale allein wirft keinen)
    if (lam > 0) {
      let x = i, y = j, h = Zg(i, j);
      const st = 0.5, dx = sun[0] / Math.hypot(sun[0], sun[1]) * st, dy = -sun[1] / Math.hypot(sun[0], sun[1]) * st, dh = sun[2] / Math.hypot(sun[0], sun[1]) * st * M;
      for (let s = 0; s < 400; s++) { x += dx; y += dy; h += dh; if (x < 0 || x >= W || y < 0 || y >= HPX) break; if (Zg(Math.round(x), Math.round(y)) > h + 0.02) { lam = 0; break; } }
    }
    const sky = 0.28 * (0.5 + 0.5 * n[2]) * ao[k];
    for (let q = 0; q < 3; q++) {
      const lin = alb[3 * k + q] * (2.4 * lam + sky);
      const s = lin <= 0.0031308 ? 12.92 * lin : 1.055 * Math.pow(lin, 1 / 2.4) - 0.055;
      px[(j * BW + ox + i) * 3 + q] = Math.max(0, Math.min(255, Math.round(s * 255)));
    }
  }
}
const BW = 3 * W + 16, px = new Uint8Array(BW * HPX * 3).fill(255);
console.time("links"); bild(feld(0), 0, px); console.timeEnd("links");
console.time("mitte+rechts"); bild(feld(1), W + 8, px); bild(feld(2), 2 * W + 16, px); console.timeEnd("mitte+rechts");
// PNG
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const raw = Buffer.alloc((BW * 3 + 1) * HPX); for (let j = 0; j < HPX; j++) { raw[j * (BW * 3 + 1)] = 0; Buffer.from(px.buffer, j * BW * 3, BW * 3).copy(raw, j * (BW * 3 + 1) + 1); }
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(BW, 0); ihdr.writeUInt32BE(HPX, 4); ihdr[8] = 8; ihdr[9] = 2;
const out = process.argv[2] || path.join(__dirname, "spiegel-beweis.png");
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
console.log("Bild:", out);
