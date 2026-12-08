"use strict";
// DIE POSE DER AUFNAHME ALS FUNKTION DES BILDS (pose2 8.12.; Schöpfer: „Gemessen wird Konsum-TIEFE, nie Existenz“ — von 5 701
// Referenzen trugen 2 eine Pose, von Hand): Licht und Blick jeder Referenz sind eine reine Funktion ihrer Bytes, gerechnet wo sie
// gebraucht wird (`poseZumBild`, `referenz hole`, `referenz pose`), nie als Polster in den INDEX geschrieben — eine Pose von Hand in
// der Zeile (`referenz pose … --licht … --blick …`) ist GESCHICHTE und geht vor, die Schätzung ist FUNKTION und trägt ihre Sicherheit
// `s` (0 … 1); unter POSE.sicherMin heißt sie „unsicher“ und stellt nichts.
// Profis: Lalonde, Efros, Narasimhan 2012 (IJCV 98:123–145): die Sonne aus EINEM Bild aus schwachen Hinweisen — Himmel (heller zur
// Sonne hin), Schatten, senkrechte Flächen — gebündelt; Pentland 1982 (JOSA 72:448): die Kippung der Beleuchtung aus dem Mittel der
// Helligkeitsgradienten (das Licht kommt von der helleren Seite); Hoiem, Efros, Hebert 2008 (IJCV 80:3): der Horizont ist die Linie
// der Fluchtpunkte waagerechter Kanten; Hold-Geoffroy u. a. 2017 (CVPR): ein Netz trifft die Sonne bei 80 % der Bilder binnen 45° —
// das Band, unter dem eine Schätzung ohne Netz ehrlich „unsicher“ sagt.
// Gelesen wird nur der GLEICHANTEIL eines JPEG (je 8 × 8 Pixel ein Wert, kein IDCT, progressive: nur der erste DC-Durchgang) und PNG
// über zlib — beides in node, ein Bild in Millisekunden, das Bild der Analyse hat höchstens POSE.kante Pixel Breite.
const zlib = require("zlib");

const POSE_STAND = 4; // steigt, wenn die Schätzung anders rechnet (das Gedächtnis eines alten Stands fällt)
const POSE = {
    kante: 192, // Breite des Analyse-Bilds (px) — ein Commons-Bild von 1280 px gibt 160 Gleichanteile
    fovDiag: 55, // diagonaler Bildwinkel ohne EXIF (°): Kleinbild 43 mm ≈ 53°, Telefon 26 mm ≈ 79°, die Mitte der Sammlung
    sicherMin: 0.35, // darunter heißt eine Schätzung „unsicher“
};
const G = 180 / Math.PI;
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));

// ── JPEG: nur der Gleichanteil (ITU-T T.81 Anhang F/G: Huffman, Grund- und progressiver Ablauf) ──
function huffTafel(zahl, sym) {
    const lut = new Uint16Array(65536);
    let code = 0, k = 0; // prettier-ignore
    for (let l = 1; l <= 16; l++) {
        for (let i = 0; i < zahl[l - 1]; i++) {
            const a = code << (16 - l), b = (code + 1) << (16 - l); // prettier-ignore
            for (let j = a; j < b && j < 65536; j++) lut[j] = (l << 8) | sym[k];
            k++;
            code++;
        }
        code <<= 1;
    }
    return lut;
}
function exifDrehung(b, s, e) {
    if (b.toString("latin1", s, s + 4) !== "Exif") return 1;
    const t = s + 6;
    const le = b[t] === 0x49;
    const u16 = (o) => (le ? b[o] | (b[o + 1] << 8) : (b[o] << 8) | b[o + 1]);
    const u32 = (o) => (le ? (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16)) + b[o + 3] * 16777216 : b[o] * 16777216 + ((b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3])); // prettier-ignore
    const ifd = t + u32(t + 4);
    if (ifd + 2 > e) return 1;
    const n = u16(ifd);
    for (let i = 0; i < n; i++) {
        const o = ifd + 2 + i * 12;
        if (o + 12 > e) break;
        if (u16(o) === 0x0112) return u16(o + 8) || 1;
    }
    return 1;
}
function jpegDC(b) {
    if (!(b[0] === 0xff && b[1] === 0xd8)) return { fehlt: "kein JPEG" };
    const q = [];
    const dcT = [], acT = []; // prettier-ignore
    let F = null, ri = 0, dreh = 1, adobe = -1; // prettier-ignore
    let p = 2;
    const n = b.length;
    while (p < n - 1) {
        if (b[p] !== 0xff) {
            p++;
            continue;
        }
        const m = b[p + 1];
        if (m === 0xff || m === 0x00 || m === 0x01 || (m >= 0xd0 && m <= 0xd8)) {
            p += m === 0xff ? 1 : 2;
            continue;
        }
        if (m === 0xd9) break;
        const s = p + 4, e = p + 2 + ((b[p + 2] << 8) | b[p + 3]); // prettier-ignore
        if (m === 0xdb) {
            for (let i = s; i < e; ) {
                const pq = b[i] >> 4, tq = b[i] & 15; // prettier-ignore
                q[tq] = pq ? (b[i + 1] << 8) | b[i + 2] : b[i + 1];
                i += 1 + (pq ? 128 : 64);
            }
        } else if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
            const h = (b[s + 1] << 8) | b[s + 2], w = (b[s + 3] << 8) | b[s + 4], nc = b[s + 5]; // prettier-ignore
            const cs = [];
            for (let i = 0; i < nc; i++) cs.push({ id: b[s + 6 + i * 3], H: b[s + 7 + i * 3] >> 4, V: b[s + 7 + i * 3] & 15, tq: b[s + 8 + i * 3] }); // prettier-ignore
            F = { prog: m === 0xc2, w, h, cs, Hm: Math.max(...cs.map((c) => c.H)), Vm: Math.max(...cs.map((c) => c.V)) };
            F.mx = Math.ceil(w / (8 * F.Hm));
            F.my = Math.ceil(h / (8 * F.Vm));
            for (const c of cs) (c.bw = F.mx * c.H), (c.bh = F.my * c.V), (c.dc = new Int32Array(c.bw * c.bh));
        } else if ((m >= 0xc3 && m <= 0xcf) && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
            return { fehlt: `JPEG-Art SOF${(m - 0xc0).toString(16)} (verlustfrei/arithmetisch) — nicht gelesen` };
        } else if (m === 0xc4) {
            for (let i = s; i < e; ) {
                const tc = b[i] >> 4, th = b[i] & 15; // prettier-ignore
                const zahl = b.subarray(i + 1, i + 17);
                let k = 0;
                for (let j = 0; j < 16; j++) k += zahl[j];
                (tc ? acT : dcT)[th] = huffTafel(zahl, b.subarray(i + 17, i + 17 + k));
                i += 17 + k;
            }
        } else if (m === 0xdd) ri = (b[s] << 8) | b[s + 1];
        else if (m === 0xe1 && dreh === 1) dreh = exifDrehung(b, s, e);
        else if (m === 0xee && b.toString("latin1", s, s + 5) === "Adobe") adobe = b[s + 11];
        else if (m === 0xda) {
            if (!F) return { fehlt: "JPEG ohne Rahmen vor dem Durchgang" };
            const nsc = b[s];
            const sc = [];
            for (let i = 0; i < nsc; i++) {
                const c = F.cs.find((x) => x.id === b[s + 1 + i * 2]);
                if (!c) return { fehlt: "JPEG: Durchgang nennt eine fremde Komponente" };
                sc.push({ c, td: b[s + 2 + i * 2] >> 4, ta: b[s + 2 + i * 2] & 15 });
            }
            const o = s + 1 + nsc * 2;
            const Ss = b[o], Ah = b[o + 2] >> 4, Al = b[o + 2] & 15; // prettier-ignore
            p = e;
            if (Ss === 0 && Ah === 0) {
                try {
                    p = durchgang(b, p, F, sc, ri, dcT, acT, Al);
                } catch (x) {
                    return { fehlt: `JPEG: ${x.message}` };
                }
            }
            // jeden weiteren Durchgang (AC, Verfeinerung) überspringen: bis zum nächsten Marker, der kein RST und kein FF00 ist
            while (p < n - 1 && !(b[p] === 0xff && b[p + 1] !== 0 && b[p + 1] !== 0xff && !(b[p + 1] >= 0xd0 && b[p + 1] <= 0xd7))) p++;
            continue;
        }
        p = e;
    }
    if (!F) return { fehlt: "JPEG ohne Rahmen" };
    if (F.cs.length !== 1 && F.cs.length !== 3) return { fehlt: `JPEG mit ${F.cs.length} Komponenten (CMYK) — nicht gelesen` };
    const w = Math.ceil(F.w / 8), h = Math.ceil(F.h / 8); // prettier-ignore
    const rgb = new Float32Array(w * h * 3);
    const wert = F.cs.map((c) => {
        const q0 = (q[c.tq] || 1) / 8;
        return (x, y) => c.dc[Math.floor((y * c.V) / F.Vm) * c.bw + Math.floor((x * c.H) / F.Hm)] * q0 + 128;
    });
    const rgbRoh = F.cs.length === 3 && (adobe === 0 || (F.cs[0].id === 82 && F.cs[1].id === 71));
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 3;
            if (F.cs.length === 1) rgb[i] = rgb[i + 1] = rgb[i + 2] = klemm(wert[0](x, y), 0, 255);
            else if (rgbRoh) for (let k = 0; k < 3; k++) rgb[i + k] = klemm(wert[k](x, y), 0, 255);
            else {
                const Y = wert[0](x, y), cb = wert[1](x, y) - 128, cr = wert[2](x, y) - 128; // prettier-ignore
                rgb[i] = klemm(Y + 1.402 * cr, 0, 255);
                rgb[i + 1] = klemm(Y - 0.344136 * cb - 0.714136 * cr, 0, 255);
                rgb[i + 2] = klemm(Y + 1.772 * cb, 0, 255);
            }
        }
    return { w, h, rgb, dreh, voll: [F.w, F.h], art: F.prog ? "jpeg progressiv" : "jpeg" };
}
// ein DC-Durchgang (Grundablauf: die AC-Koeffizienten werden gelesen und verworfen) → die Position nach den Daten
function durchgang(b, p, F, sc, ri, dcT, acT, Al) {
    let buf = 0, cnt = 0, pos = p, marke = false; // prettier-ignore
    const n = b.length;
    const fill = () => {
        while (cnt <= 16) {
            let x = 0;
            if (!marke && pos < n) {
                x = b[pos];
                if (x === 0xff) {
                    if (b[pos + 1] === 0) pos += 2;
                    else (marke = true), (x = 0);
                } else pos++;
            }
            buf = ((buf << 8) | x) & 0xffffff;
            cnt += 8;
        }
    };
    const deko = (lut) => {
        fill();
        const v = lut[(buf >>> (cnt - 16)) & 0xffff];
        if (!v) throw new Error("ungültiger Huffman-Code");
        cnt -= v >> 8;
        return v & 255;
    };
    const bits = (k) => {
        if (!k) return 0;
        fill();
        cnt -= k;
        return (buf >>> cnt) & ((1 << k) - 1);
    };
    const ext = (v, s) => (v < 1 << (s - 1) ? v - (1 << s) + 1 : v);
    for (const t of sc) {
        t.dl = dcT[t.td];
        t.al = acT[t.ta];
        if (!t.dl || (!F.prog && !t.al)) throw new Error("Huffman-Tafel fehlt");
    }
    const vor = new Int32Array(sc.length);
    const block = (t, j, bx, by) => {
        const s = deko(t.dl);
        vor[j] += s ? ext(bits(s), s) : 0;
        if (bx < t.c.bw && by < t.c.bh) t.c.dc[by * t.c.bw + bx] = vor[j] << Al;
        if (!F.prog)
            for (let k = 1; k < 64; ) {
                const rs = deko(t.al);
                const r = rs >> 4, z = rs & 15; // prettier-ignore
                if (!z) {
                    if (r !== 15) break;
                    k += 16;
                } else (k += r + 1), bits(z);
            }
    };
    const neu = () => {
        (buf = 0), (cnt = 0), (marke = false);
        while (pos < n - 1 && !(b[pos] === 0xff && b[pos + 1] >= 0xd0 && b[pos + 1] <= 0xd7)) pos++;
        pos += 2;
        vor.fill(0);
    };
    if (sc.length === 1) {
        const t = sc[0], c = t.c; // prettier-ignore
        const bw = Math.ceil(Math.ceil((F.w * c.H) / F.Hm) / 8), bh = Math.ceil(Math.ceil((F.h * c.V) / F.Vm) / 8); // prettier-ignore
        let k = 0;
        for (let by = 0; by < bh; by++)
            for (let bx = 0; bx < bw; bx++) {
                if (ri && k && k % ri === 0) neu();
                block(t, 0, bx, by);
                k++;
            }
    } else {
        let k = 0;
        for (let my = 0; my < F.my; my++)
            for (let mx = 0; mx < F.mx; mx++) {
                if (ri && k && k % ri === 0) neu();
                sc.forEach((t, j) => {
                    for (let v = 0; v < t.c.V; v++) for (let h = 0; h < t.c.H; h++) block(t, j, mx * t.c.H + h, my * t.c.V + v);
                });
                k++;
            }
    }
    return marke ? pos : Math.max(p, pos - Math.floor(cnt / 8));
}

// ── PNG (ohne Zeilensprung), verkleinert beim Lesen ──
function pngBild(b) {
    if (b.readUInt32BE(0) !== 0x89504e47) return { fehlt: "kein PNG" };
    let p = 8, w = 0, h = 0, tiefe = 8, art = 0, sprung = 0, pal = null; // prettier-ignore
    const idat = [];
    while (p + 8 <= b.length) {
        const len = b.readUInt32BE(p), typ = b.toString("latin1", p + 4, p + 8), d = b.subarray(p + 8, p + 8 + len); // prettier-ignore
        if (typ === "IHDR") (w = d.readUInt32BE(0)), (h = d.readUInt32BE(4)), (tiefe = d[8]), (art = d[9]), (sprung = d[12]);
        else if (typ === "PLTE") pal = d;
        else if (typ === "IDAT") idat.push(d);
        else if (typ === "IEND") break;
        p += 12 + len;
    }
    if (sprung) return { fehlt: "PNG mit Zeilensprung — nicht gelesen" };
    const kan = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[art];
    if (!kan || (tiefe < 8 && art !== 3 && art !== 0)) return { fehlt: `PNG Art ${art}/${tiefe} Bit — nicht gelesen` };
    const roh = zlib.inflateSync(Buffer.concat(idat));
    const bpp = Math.max(1, (kan * tiefe) >> 3);
    const stride = Math.ceil((w * kan * tiefe) / 8);
    const k = Math.max(1, Math.ceil(w / POSE.kante));
    const ow = Math.ceil(w / k), oh = Math.ceil(h / k); // prettier-ignore
    const sum = new Float64Array(ow * oh * 3), zahl = new Float64Array(ow * oh); // prettier-ignore
    let vor = new Uint8Array(stride), cur = new Uint8Array(stride); // prettier-ignore
    const probe = (x) => {
        if (tiefe >= 8) return cur[x];
        const bit = x * tiefe;
        return (cur[bit >> 3] >> (8 - tiefe - (bit & 7))) & ((1 << tiefe) - 1);
    };
    for (let y = 0; y < h; y++) {
        const o = y * (stride + 1);
        const f = roh[o];
        for (let i = 0; i < stride; i++) {
            const x = roh[o + 1 + i], a = i >= bpp ? cur[i - bpp] : 0, c = i >= bpp ? vor[i - bpp] : 0, u = vor[i]; // prettier-ignore
            let v = x;
            if (f === 1) v = x + a;
            else if (f === 2) v = x + u;
            else if (f === 3) v = x + ((a + u) >> 1);
            else if (f === 4) {
                const pp = a + u - c, pa = Math.abs(pp - a), pb = Math.abs(pp - u), pc = Math.abs(pp - c); // prettier-ignore
                v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? u : c);
            }
            cur[i] = v & 255;
        }
        const oy = Math.floor(y / k);
        const sch = tiefe === 16 ? 2 : 1;
        for (let x = 0; x < w; x++) {
            let r, g, bl, al = 255; // prettier-ignore
            if (art === 3) {
                const ix = probe(x) * 3;
                r = pal ? pal[ix] : 0;
                g = pal ? pal[ix + 1] : 0;
                bl = pal ? pal[ix + 2] : 0;
            } else if (art === 0) r = g = bl = tiefe < 8 ? (probe(x) * 255) / ((1 << tiefe) - 1) : cur[x * sch];
            else if (art === 4) (r = g = bl = cur[x * 2 * sch]), (al = cur[(x * 2 + 1) * sch]);
            else (r = cur[x * kan * sch]), (g = cur[(x * kan + 1) * sch]), (bl = cur[(x * kan + 2) * sch]), (al = art === 6 ? cur[(x * kan + 3) * sch] : 255);
            const t = al / 255;
            const j = oy * ow + Math.floor(x / k);
            sum[j * 3] += r * t + 255 * (1 - t);
            sum[j * 3 + 1] += g * t + 255 * (1 - t);
            sum[j * 3 + 2] += bl * t + 255 * (1 - t);
            zahl[j]++;
        }
        [vor, cur] = [cur, vor];
    }
    const rgb = new Float32Array(ow * oh * 3);
    for (let j = 0; j < ow * oh; j++) for (let c = 0; c < 3; c++) rgb[j * 3 + c] = sum[j * 3 + c] / Math.max(1, zahl[j]);
    return { w: ow, h: oh, rgb, dreh: 1, voll: [w, h], art: "png" };
}

// die EXIF-Drehung anwenden (1 … 8) und auf POSE.kante verkleinern (Kasten-Mittel)
function bildRichten(B) {
    let { w, h, rgb } = B;
    if (B.dreh > 1 && B.dreh <= 8) {
        const quer = B.dreh >= 5;
        const ow = quer ? h : w, oh = quer ? w : h; // prettier-ignore
        const aus = new Float32Array(rgb.length);
        for (let y = 0; y < oh; y++)
            for (let x = 0; x < ow; x++) {
                const [sx, sy] = [null, [x, y], [w - 1 - x, y], [w - 1 - x, h - 1 - y], [x, h - 1 - y], [y, x], [y, h - 1 - x], [w - 1 - y, h - 1 - x], [w - 1 - y, x]][B.dreh]; // prettier-ignore
                for (let c = 0; c < 3; c++) aus[(y * ow + x) * 3 + c] = rgb[(sy * w + sx) * 3 + c];
            }
        [w, h, rgb] = [ow, oh, aus];
    }
    const k = Math.ceil(w / POSE.kante);
    if (k > 1) {
        const ow = Math.ceil(w / k), oh = Math.ceil(h / k); // prettier-ignore
        const aus = new Float32Array(ow * oh * 3), z = new Float32Array(ow * oh); // prettier-ignore
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const j = Math.floor(y / k) * ow + Math.floor(x / k);
                for (let c = 0; c < 3; c++) aus[j * 3 + c] += rgb[(y * w + x) * 3 + c];
                z[j]++;
            }
        for (let j = 0; j < ow * oh; j++) for (let c = 0; c < 3; c++) aus[j * 3 + c] /= z[j];
        [w, h, rgb] = [ow, oh, aus];
    }
    return { ...B, w, h, rgb };
}
// Bytes → das Analyse-Bild { w, h, rgb (0 … 255) } oder { fehlt }
function bildLesen(buf) {
    let B;
    try {
        B = buf[0] === 0xff && buf[1] === 0xd8 ? jpegDC(buf) : buf[0] === 0x89 && buf[1] === 0x50 ? pngBild(buf) : { fehlt: "weder JPEG noch PNG" };
    } catch (x) {
        return { fehlt: `unlesbar: ${x.message}` };
    }
    if (B.fehlt) return B;
    if (!(B.w >= 8 && B.h >= 8)) return { fehlt: `zu klein (${B.w} × ${B.h} Gleichanteile)` };
    return bildRichten(B);
}

// ── DIE SCHÄTZUNG (rein): das Analyse-Bild → { licht, blick, spur } ──
const LIN = new Float32Array(256).map((_, i) => (i / 255 <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4));
const quantil = (a, q) => {
    if (!a.length) return NaN;
    const s = Float64Array.from(a).sort();
    return s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))];
};
function poseSchaetzen(B) {
    const { w, h, rgb } = B;
    const N = w * h;
    const luma = new Float32Array(N), Y = new Float32Array(N), sat = new Float32Array(N), blau = new Float32Array(N), warm = new Float32Array(N); // prettier-ignore
    for (let j = 0; j < N; j++) {
        const r = rgb[j * 3], g = rgb[j * 3 + 1], b = rgb[j * 3 + 2]; // prettier-ignore
        luma[j] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        Y[j] = 0.2126 * LIN[r | 0] + 0.7152 * LIN[g | 0] + 0.0722 * LIN[b | 0];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b); // prettier-ignore
        sat[j] = mx > 0 ? (mx - mn) / mx : 0;
        blau[j] = (b - r) / (b + r + 1);
        warm[j] = (r - b) / (r + b + 1);
    }
    // Gradient (Sobel) der Luma
    const gx = new Float32Array(N), gy = new Float32Array(N), gm = new Float32Array(N); // prettier-ignore
    const L = (x, y) => luma[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const j = y * w + x;
            gx[j] = (L(x + 1, y - 1) + 2 * L(x + 1, y) + L(x + 1, y + 1) - L(x - 1, y - 1) - 2 * L(x - 1, y) - L(x - 1, y + 1)) / 8;
            gy[j] = (L(x - 1, y + 1) + 2 * L(x, y + 1) + L(x + 1, y + 1) - L(x - 1, y - 1) - 2 * L(x, y - 1) - L(x + 1, y - 1)) / 8;
            gm[j] = Math.hypot(gx[j], gy[j]);
        }
    // GRAFIK, SCAN, FREISTELLER: weiße, flache Fläche über einem Drittel — kein Licht der Welt im Bild
    let weissFlach = 0, grau = 0; // prettier-ignore
    for (let j = 0; j < N; j++) {
        if (luma[j] > 0.93 && gm[j] < 0.004) weissFlach++;
        if (sat[j] < 0.04) grau++;
    }
    const spur = { w, h, weiss: weissFlach / N, grau: grau / N };
    // DER HIMMEL: von der oberen Kante aus gefüllt über helle, glatte Pixel (blau oder farblos), Schritt nur über kleine Sprünge
    // (Stand 2) auch der warme Himmel der Dämmerung (orange, rosa) in der oberen Hälfte — sonst las ein Sonnenuntergang als „ohne Himmel“
    const kandidat = (j) => luma[j] > 0.3 && gm[j] < 0.045 && (blau[j] > -0.04 || sat[j] < 0.16 || (j < N * 0.6 && warm[j] > 0.05));
    const himmel = new Uint8Array(N);
    const stapel = [];
    // (Stand 3) Saat in den oberen 8 % der Zeilen, nicht nur in der ersten — eine dunkle Wolke am oberen Rand hielt die Flut auf
    for (let j = 0; j < w * Math.max(1, Math.round(0.08 * h)); j++) if (kandidat(j)) (himmel[j] = 1), stapel.push(j);
    while (stapel.length) {
        const j = stapel.pop();
        const x = j % w, y = (j - x) / w; // prettier-ignore
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const xx = x + dx, yy = y + dy; // prettier-ignore
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            const k = yy * w + xx;
            if (!himmel[k] && kandidat(k) && Math.abs(luma[k] - luma[j]) < 0.05 && Math.abs(blau[k] - blau[j]) < 0.05) (himmel[k] = 1), stapel.push(k);
        }
    }
    let nH = 0;
    const unten = new Int32Array(w).fill(-1);
    for (let j = 0; j < N; j++) if (himmel[j]) (nH++, (unten[j % w] = Math.max(unten[j % w], (j / w) | 0)));
    const spalten = [...unten].filter((v) => v >= 0);
    spur.himmel = nH / N;
    spur.himmelSpalten = spalten.length / w;
    const randH = (j) => {
        const x = j % w, y = (j - x) / w; // prettier-ignore
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && himmel[yy * w + xx]) return true; } // prettier-ignore
        return false;
    };
    // ── DER BLICK: der Horizont aus den Fluchten waagerechter Kanten (Hough, Schnittpunkte, Modus der Höhe), gebunden an die
    // Himmelsgrenze (unter dem Horizont kein Himmel); ohne beides der Prior der Sammlung, beim Namen unsicher
    const f = Math.hypot(w, h) / 2 / Math.tan(POSE.fovDiag / 2 / G);
    const cx = (w - 1) / 2, cy = (h - 1) / 2; // prettier-ignore
    const D = Math.ceil(Math.hypot(w, h) / 2) + 1;
    const acc = new Float32Array(180 * (2 * D + 1));
    const schwelle = Math.max(0.02, quantil(gm, 0.85));
    for (let y = 1; y < h - 1; y++)
        for (let x = 1; x < w - 1; x++) {
            const j = y * w + x;
            if (gm[j] < schwelle) continue;
            const th0 = Math.round((((Math.atan2(gy[j], gx[j]) * G) % 180) + 180) % 180);
            for (let d = -2; d <= 2; d++) {
                const t = (th0 + d + 180) % 180;
                const rho = Math.round((x - cx) * Math.cos(t / G) + (y - cy) * Math.sin(t / G));
                acc[t * (2 * D + 1) + rho + D] += Math.min(gm[j], 0.2) * (d === 0 ? 1 : 0.5);
            }
        }
    const linien = [];
    const minStimme = 0.2 * 6; // etwa sechs kräftige Kantenpixel
    const acc2 = acc.slice();
    for (let n = 0; n < 18; n++) {
        let best = -1, bi = 0; // prettier-ignore
        for (let i = 0; i < acc2.length; i++) if (acc2[i] > best) (best = acc2[i]), (bi = i);
        if (best < minStimme) break;
        const t = Math.floor(bi / (2 * D + 1)), rho = (bi % (2 * D + 1)) - D; // prettier-ignore
        for (let dt = -5; dt <= 5; dt++) for (let dr = -3; dr <= 3; dr++) { const tt = (t + dt + 180) % 180, rr = rho + dr + D; if (rr >= 0 && rr <= 2 * D) acc2[tt * (2 * D + 1) + rr] = 0; } // prettier-ignore
        // Richtung der Linie = Normale + 90°; ausgeschlossen: fast senkrecht (± 20°) und fast waagerecht (± 1,5°)
        const neig = ((((t + 90) % 180) + 180) % 180) > 90 ? ((t + 90) % 180) - 180 : (t + 90) % 180;
        if (Math.abs(neig) > 70 || Math.abs(neig) < 1.5) continue;
        linien.push({ t: t / G, rho, v: best, neig });
    }
    const schnitte = [];
    for (let a = 0; a < linien.length; a++)
        for (let b = a + 1; b < linien.length; b++) {
            const A = linien[a], Bq = linien[b]; // prettier-ignore
            if (Math.abs(A.neig - Bq.neig) < 4) continue;
            const det = Math.cos(A.t) * Math.sin(Bq.t) - Math.sin(A.t) * Math.cos(Bq.t);
            if (Math.abs(det) < 1e-6) continue;
            const x = (A.rho * Math.sin(Bq.t) - Bq.rho * Math.sin(A.t)) / det, y = (Math.cos(A.t) * Bq.rho - Math.cos(Bq.t) * A.rho) / det; // prettier-ignore
            if (Math.abs(x) > 4 * w || y < -1.5 * h || y > 1.5 * h) continue;
            schnitte.push({ y: y + cy, g: Math.sqrt(A.v * Bq.v) });
        }
    let fl = null;
    if (schnitte.length >= 3) {
        const sig = 0.035 * h;
        let best = -1, by = 0; // prettier-ignore
        const ges = schnitte.reduce((s, x) => s + x.g, 0);
        for (let yy = -h; yy <= 2 * h; yy += 0.5) {
            let s = 0;
            for (const x of schnitte) s += x.g * Math.exp(-(((x.y - yy) / sig) ** 2) / 2);
            if (s > best) (best = s), (by = yy);
        }
        const nah = schnitte.filter((x) => Math.abs(x.y - by) < 0.06 * h);
        fl = { y: by, halt: nah.reduce((s, x) => s + x.g, 0) / ges, n: nah.length, linien: linien.length };
    }
    spur.fluchten = fl && { y: +(fl.y / h).toFixed(3), halt: +fl.halt.toFixed(2), n: fl.n, linien: fl.linien };
    const himmelUnten = spalten.length >= 0.15 * w ? quantil(spalten, 0.9) : null; // der Horizont liegt nicht über dieser Zeile
    const himmelLinie = spalten.length >= 0.8 * w && nH >= 0.1 * N ? { y: quantil(spalten, 0.5), streu: quantil(spalten, 0.85) - quantil(spalten, 0.15) } : null; // prettier-ignore
    let hy, hs, hwie; // prettier-ignore
    // (Stand 2) eine Flucht weit unter einer offenen Himmelslinie ist Textur (Wellen, Strand), kein Horizont
    const flPasst = fl && fl.halt >= 0.22 && fl.n >= 2 && (himmelUnten == null || fl.y >= himmelUnten - 0.05 * h) && !(himmelLinie && himmelLinie.streu < 0.08 * h && fl.y > himmelLinie.y + 0.12 * h);
    if (flPasst) (hy = fl.y), (hs = klemm(0.35 + fl.halt, 0, 0.9)), (hwie = `Fluchten (${fl.n} Schnitte, Halt ${Math.round(fl.halt * 100)} %)`);
    else if (himmelLinie && himmelLinie.streu < 0.08 * h) (hy = himmelLinie.y + 0.5), (hs = 0.65), (hwie = "offene Himmelslinie");
    else if (himmelUnten != null && himmelUnten > 0.5 * h) (hy = himmelUnten + 0.5), (hs = 0.4), (hwie = "unter der tiefsten Himmelszeile");
    else (hy = Math.max(0.45 * h, himmelUnten == null ? 0 : himmelUnten + 0.5)), (hs = 0.2), (hwie = "Prior der Sammlung (keine Flucht, kein offener Himmel)");
    if (spur.weiss > 0.35) (hs = 0.1), (hwie = `Grafik/Freisteller (${Math.round(spur.weiss * 100)} % weiße Fläche)`);
    const bEl = Math.atan((cy - hy) / f) * G;
    spur.horizont = +(hy / h).toFixed(3);
    const blick = { az: null, el: +bEl.toFixed(1), fov: null, s: +hs.toFixed(2), unsicher: hs < POSE.sicherMin, grund: `geschätzt (Stand ${POSE_STAND}): Horizont bei ${Math.round((hy / h) * 100)} % der Höhe aus ${hwie}; die Seite um das Motiv trägt kein Bild allein` }; // prettier-ignore

    // ── DAS LICHT ──
    const boden = [];
    for (let j = 0; j < N; j++) if (!himmel[j]) boden.push(j);
    const Yb = boden.map((j) => Y[j]);
    const p10 = quantil(Yb, 0.1), p50 = quantil(Yb, 0.5), p90 = quantil(Yb, 0.9); // prettier-ignore
    const kontrast = Math.log2(Math.max(p90, 1e-4) / Math.max(p10, 1e-4));
    let mY = 0;
    for (let j = 0; j < N; j++) mY += Y[j];
    mY /= N;
    const hell = boden.filter((j) => Y[j] >= p90 * 0.8);
    const waerme = hell.length ? hell.reduce((s, j) => s + warm[j], 0) / hell.length : 0;
    const satB = boden.length ? boden.reduce((s, j) => s + sat[j], 0) / boden.length : 0;
    let hBlau = null, hY = null, hSat = null, hWarm = null; // prettier-ignore
    if (nH >= 0.03 * N) {
        let sb = 0, sy = 0, ss = 0, sw = 0; // prettier-ignore
        for (let j = 0; j < N; j++) if (himmel[j]) (sb += blau[j]), (sy += Y[j]), (ss += sat[j]), (sw += warm[j]);
        (hBlau = sb / nH), (hY = sy / nH), (hSat = ss / nH), (hWarm = sw / nH);
        // (R2) ein warmer "Himmel" im hellen Tag ist Dach oder Wand (Ziegel, Putz), kein Himmel — er trägt keine Farbe des Himmels
        if (hBlau < -0.1 && mY > 0.12 && !(hY > 0.5)) (hBlau = null), (hY = null), (hSat = null), (hWarm = null);
    }
    // Schattenanteil: Boden-Pixel unter einem Viertel des hellen Bodens
    const schatten = boden.length ? boden.filter((j) => Y[j] < 0.25 * p90).length / boden.length : 0;
    // die Sonne im Bild (Stand 2): der hellste Fleck, verbunden um das hellste Pixel, klein und kompakt, mit Himmel daneben oder in der
    // oberen Hälfte — steht er unter dem geschätzten Horizont, steht der Horizont an ihm (die Sonne geht nie unter dem Horizont auf)
    let sonneImBild = null;
    {
        let jm = 0;
        for (let j = 1; j < N; j++) if (luma[j] > luma[jm]) jm = j;
        const lm = luma[jm];
        if (lm >= 0.88) {
            const grenze = Math.max(0.85, lm - 0.04);
            const fleck = [jm], drin = new Uint8Array(N); // prettier-ignore
            drin[jm] = 1;
            for (let i = 0; i < fleck.length && fleck.length <= 0.02 * N; i++) {
                const x = fleck[i] % w, y = (fleck[i] - x) / w; // prettier-ignore
                for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy, k = yy * w + xx; if (xx >= 0 && yy >= 0 && xx < w && yy < h && !drin[k] && luma[k] >= grenze) (drin[k] = 1), fleck.push(k); } // prettier-ignore
            }
            const xs = fleck.map((j) => j % w), ys = fleck.map((j) => (j / w) | 0); // prettier-ignore
            const bx = Math.max(...xs) - Math.min(...xs), by = Math.max(...ys) - Math.min(...ys); // prettier-ignore
            const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length; // prettier-ignore
            const amHimmel = fleck.some((j) => himmel[j] || randH(j)) || my < 0.6 * h;
            // (Stand 3) der Hof: der Ring um den Fleck ist hell oder warm — eine weiße Wolke, ein Schneegipfel steht in blauem Himmel und dunklem Fels
            let rl = 0, rw = 0, rn = 0; // prettier-ignore
            const rad = Math.max(2, Math.sqrt(fleck.length) * 1.5);
            for (let a = 0; a < 360; a += 15) { const xx = Math.round(mx + 1.6 * rad * Math.cos(a / G)), yy = Math.round(my + 1.6 * rad * Math.sin(a / G)); if (xx >= 0 && yy >= 0 && xx < w && yy < h) (rl += luma[yy * w + xx]), (rw += warm[yy * w + xx]), rn++; } // prettier-ignore
            const hof = rn ? { l: rl / rn, w: rw / rn } : { l: 0, w: 0 };
            spur.sonneFleck = { x: +mx.toFixed(1), y: +my.toFixed(1), n: fleck.length, lm: +lm.toFixed(3), hofL: +hof.l.toFixed(2), hofW: +hof.w.toFixed(2) };
            if (fleck.length <= 0.015 * N && Math.max(bx, by) <= 0.12 * w + 1 && nH >= 0.05 * N && ((hof.w >= 0.12 && lm >= 0.95 && amHimmel) || (hof.w >= 0.2 && hof.l >= 0.55 && my < 0.85 * h) || (lm >= 0.985 && hof.l >= 0.85 && (hBlau == null || hBlau < 0.12) && amHimmel))) sonneImBild = { x: +mx.toFixed(1), y: +my.toFixed(1), n: fleck.length };
        }
    }
    if (sonneImBild && sonneImBild.y > hy) (hy = sonneImBild.y + 1), (blick.el = +(Math.atan((cy - hy) / f) * G).toFixed(1)), (blick.grund += "; die Sonne im Bild hebt den Horizont an sich"), (spur.horizont = +(hy / h).toFixed(3)); // prettier-ignore
    Object.assign(spur, { kontrast: +kontrast.toFixed(2), mY: +mY.toFixed(4), waerme: +waerme.toFixed(3), satB: +satB.toFixed(3), schatten: +schatten.toFixed(3), himmelBlau: hBlau == null ? null : +hBlau.toFixed(3), himmelY: hY == null ? null : +hY.toFixed(3), sonneImBild }); // prettier-ignore

    // die Art
    let art, sArt, wie; // prettier-ignore
    if (spur.weiss > 0.35) (art = "bedeckt"), (sArt = 0.1), (wie = "Grafik/Freisteller");
    // (Stand 3) die Nacht der Stadt: dunkel im Mittel, Lampen heben nur das p90 — und ein dunkler Himmel; die blaue Stunde: der Himmel heller als der dunkle Boden
    else if (mY < 0.03 && (hY == null || hY < 0.04)) (art = "nacht"), (sArt = 0.75), (wie = `Nacht (mittlere Leuchtdichte ${mY.toFixed(3)})`);
    else if (hWarm != null && hWarm > 0.12 && mY < 0.12) (art = "daemmerung"), (sArt = 0.6), (wie = `warmer Himmel ${hWarm.toFixed(2)}, dunkel`);
    else if (hY != null && hY < 0.2 && p50 < 0.03 && hY > 3 * p50) (art = "daemmerung"), (sArt = 0.5), (wie = `blaue Stunde: Himmel ${hY.toFixed(2)} über dunklem Boden ${p50.toFixed(3)}`);
    else if (satB < 0.12 && kontrast < 2.6 && (hSat == null || hSat < 0.1) && mY > 0.18) (art = "nebel"), (sArt = 0.5), (wie = `farblos und flach (Kontrast ${kontrast.toFixed(1)} Blenden)`);
    else {
        // sonnig ↔ bedeckt: Kontrast in Blenden (Sonne/Himmel ≈ 3–10 : 1 im Schatten), Bläue des Himmels, Wärme des Lichts
        const zKon = klemm((kontrast - 3.2) / 1.6, -1, 1);
        const zBlau = hBlau == null ? 0 : klemm((hBlau - 0.06) / 0.08, -1, 1);
        // (R2) die Wärme des hellen Stoffs: direkte Sonne ist warm (≈ 5 500 K gegen ≈ 6 500–7 500 K des bedeckten Himmels) — ohne
        // Himmel im Bild trägt sie mit, mit Himmel entscheidet seine Bläue (R2: Wärme dort machte Schnee unter blauem Himmel bedeckt)
        const zWarm = klemm((waerme - 0.08) / 0.08, -1, 1);
        const z = hBlau == null ? 0.6 * zKon + 0.4 * zWarm : 0.55 * zKon + 0.45 * zBlau;
        art = z >= 0 ? "sonne" : "bedeckt";
        sArt = klemm(Math.abs(z), 0, 1) * (spur.grau > 0.85 ? 0.6 : 1);
        wie = `Kontrast ${kontrast.toFixed(1)} Blenden${hBlau == null ? "" : `, Himmel blau ${hBlau.toFixed(2)}`}`;
    }
    // die Richtung (nur sonne/daemmerung): seitlich aus Kippung (Pentland) und Himmelsgefälle, vorn ↔ Gegenlicht aus Himmel ↔ Boden und Schatten
    let az = null, el = null, sDir = 0, dwie = ""; // prettier-ignore
    if (sonneImBild && art !== "sonne" && art !== "daemmerung") (art = "sonne"), (sArt = Math.max(sArt, 0.6)), (wie += "; die Sonnenscheibe steht im Bild");
    if (art === "sonne" || art === "daemmerung") {
        let tx = 0, ty = 0, tm = 0; // prettier-ignore
        for (const j of boden) {
            if (randH(j) || gm[j] < 0.01) continue;
            const m = Math.min(gm[j], 0.15);
            tx += (gx[j] / gm[j]) * m;
            ty += (gy[j] / gm[j]) * m;
            tm += m;
        }
        const kipp = tm ? { x: tx / tm, y: ty / tm } : { x: 0, y: 0 };
        spur.kipp = { x: +kipp.x.toFixed(3), y: +kipp.y.toFixed(3) };
        let hGef = null;
        if (spalten.length >= 0.3 * w) {
            let sx = 0, sxx = 0, sxy = 0, sy = 0, n = 0; // prettier-ignore
            for (let x = 0; x < w; x++) {
                let s = 0, k = 0; // prettier-ignore
                for (let y = 0; y < h; y++) if (himmel[y * w + x]) (s += Y[y * w + x]), k++;
                if (!k) continue;
                const u = (x - cx) / (w / 2), v = s / k; // prettier-ignore
                (sx += u), (sxx += u * u), (sxy += u * v), (sy += v), n++;
            }
            const steig = (n * sxy - sx * sy) / Math.max(1e-9, n * sxx - sx * sx);
            hGef = steig / Math.max(1e-4, sy / n);
            spur.himmelGefaelle = +hGef.toFixed(3);
        }
        const seit = klemm((kipp.x / 0.06) * (hGef == null ? 1 : 0.6) + (hGef == null ? 0 : (hGef / 0.35) * 0.4), -1, 1);
        // Gegenlicht: der Himmel viel heller als der Boden, der Boden dunkel (Silhouette); Vorderlicht: kaum Schatten, Himmel tief blau
        // (Stand 2) gegen den HELLEN Boden (p90), nicht den mittleren — dunkler Stoff (Ziegel, Wald) ist kein Gegenlicht
        const rel = hY != null ? Math.log2(Math.max(hY, 1e-4) / Math.max(p90, 1e-4)) : null;
        const gegen = klemm(rel != null ? 0.7 * ((rel - 1.0) / 1.2) + 0.3 * ((schatten - 0.3) / 0.25) - (hBlau != null ? klemm((hBlau - 0.1) / 0.1, 0, 1) * 0.3 : 0) : 0.5 * ((schatten - 0.3) / 0.25), -1, 1); // prettier-ignore — ohne Himmel trägt der Schattenanteil allein nur halb (dunkler Stoff ist kein Gegenlicht)
        spur.himmelZuBoden = rel == null ? null : +rel.toFixed(2);
        if (sonneImBild) {
            az = 180 - Math.atan((sonneImBild.x - cx) / f) * G;
            el = Math.max(0.5, Math.atan((hy - sonneImBild.y) / f) * G);
            sDir = 0.85;
            dwie = "die Sonne steht im Bild";
        } else {
            az = Math.atan2(seit, -gegen) * G;
            sDir = klemm(Math.hypot(seit, gegen), 0, 1);
            // (Stand 3) widersprechen Kippung und Himmelsgefälle einander in der Seite, trägt die Richtung nur halb
            if (hGef != null && Math.abs(kipp.x) > 0.01 && Math.abs(hGef) > 0.05 && Math.sign(kipp.x) !== Math.sign(hGef)) (sDir *= 0.4), (dwie = "Kippung und Himmel widersprechen in der Seite; ");
            // die Höhe: warmes Licht heißt tiefe Sonne, sonst der Mittelwert der Sammlung; kräftiges Oberlicht hebt sie
            el = klemm(42 - 160 * Math.max(0, waerme - 0.06) + 60 * klemm(-kipp.y - 0.02, 0, 0.3), 4, 70);
            if (art === "daemmerung") el = Math.min(el, 6);
            dwie += `seitlich ${seit >= 0 ? "+" : ""}${seit.toFixed(2)} (Kippung ${kipp.x.toFixed(3)}${hGef == null ? "" : `, Himmel ${hGef.toFixed(2)}`}), Gegenlicht ${gegen.toFixed(2)} (Schatten ${Math.round(schatten * 100)} %${rel == null ? "" : `, Himmel/Boden ${rel.toFixed(1)} Blenden`})`; // prettier-ignore
        }
    } else if (art === "nacht") (el = -20), (sDir = 1);
    else sDir = 1; // bedeckt, nebel: die Richtung trägt kein Licht
    const sL = sonneImBild ? Math.max(0.7, sArt) : klemm(sArt * (art === "sonne" || art === "daemmerung" ? 0.35 + 0.65 * sDir : 1), 0, 1);
    const licht = { az: az == null ? null : +(((az + 540) % 360) - 180).toFixed(1), el: el == null ? null : +el.toFixed(1), art, s: +sL.toFixed(2), unsicher: sL < POSE.sicherMin, grund: `geschätzt (Stand ${POSE_STAND}): ${wie}${dwie ? "; " + dwie : ""}` }; // prettier-ignore
    return { licht, blick, spur, himmel };
}
// Bytes → { licht, blick, spur } oder { fehlt }
function poseAusBytes(buf) {
    const B = bildLesen(buf);
    if (B.fehlt) return { fehlt: B.fehlt };
    const r = poseSchaetzen(B);
    return { licht: r.licht, blick: r.blick, spur: { ...r.spur, art: B.art, voll: B.voll, dreh: B.dreh } };
}

// der Winkel zwischen zwei Sonnen (az relativ zur Kamera, el) in Grad — der Fehler einer Schätzung gegen eine Pose von Hand
function sonnenFehler(a, b) {
    const v = (p) => [Math.cos(p.el / G) * Math.sin(p.az / G), Math.sin(p.el / G), Math.cos(p.el / G) * Math.cos(p.az / G)];
    const [x, y] = [v(a), v(b)];
    return Math.acos(klemm(x[0] * y[0] + x[1] * y[1] + x[2] * y[2], -1, 1)) * G;
}

// ── DIE TAFEL: je Referenz das Analyse-Bild mit Himmel (blau getönt), Horizont (rot, gestrichelt = unsicher), Kippung (weißer Pfeil)
// und der Scheibe der Sonne von oben (unten = hinter der Kamera, oben = vor ihr, rechts = rechts; Abstand zur Mitte = 90° − Höhe):
// gelb geschätzt, grau unsicher, grün von Hand. `blind` zeichnet nur Bild und Nummer (die Pose von Hand vor der Schätzung).
const ZIFFER = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001010010010", "111101111101111", "111101111001111"]; // prettier-ignore
function tafelPng(eintraege, o = {}) {
    const zw = o.zelle || 240, zh = Math.round(zw * 0.75), spalten = o.spalten || 5; // prettier-ignore
    const zeilen = Math.ceil(eintraege.length / spalten);
    const W = zw * spalten, H = zh * zeilen; // prettier-ignore
    const px = new Uint8Array(W * H * 3).fill(24);
    const setz = (x, y, c, a = 1) => {
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        const i = (y * W + x) * 3;
        for (let k = 0; k < 3; k++) px[i + k] = px[i + k] * (1 - a) + c[k] * a;
    };
    const linie = (x0, y0, x1, y1, c, strich = 0) => {
        const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
        for (let i = 0; i <= n; i++) if (!strich || Math.floor(i / strich) % 2 === 0) for (const d of [0, 1]) setz(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + d, c); // prettier-ignore
    };
    const kreis = (x, y, r, c, voll) => {
        for (let a = 0; a < 360; a += 3) setz(x + r * Math.cos(a / G), y + r * Math.sin(a / G), c);
        if (voll) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) setz(x + dx, y + dy, c);
    };
    const zahl = (x, y, n, c) => {
        String(n).split("").forEach((d, k) => {
            const m = ZIFFER[+d];
            for (let i = 0; i < 15; i++) if (m[i] === "1") for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) setz(x + k * 12 + (i % 3) * 3 + a, y + Math.floor(i / 3) * 3 + b, c); // prettier-ignore
        });
    };
    eintraege.forEach((e, n) => {
        const ox = (n % spalten) * zw, oy = Math.floor(n / spalten) * zh; // prettier-ignore
        const B = e.bild;
        if (B) {
            const k = Math.min((zw - 4) / B.w, (zh - 4) / B.h);
            const bw = B.w * k, bh = B.h * k, x0 = ox + (zw - bw) / 2, y0 = oy + (zh - bh) / 2; // prettier-ignore
            for (let y = 0; y < bh; y++)
                for (let x = 0; x < bw; x++) {
                    const sx = Math.min(B.w - 1, Math.floor(x / k)), sy = Math.min(B.h - 1, Math.floor(y / k)), j = sy * B.w + sx; // prettier-ignore
                    let c = [B.rgb[j * 3], B.rgb[j * 3 + 1], B.rgb[j * 3 + 2]];
                    if (!o.blind && e.himmel && e.himmel[j]) c = c.map((v, i) => v * 0.7 + [60, 140, 255][i] * 0.3);
                    setz(x0 + x, y0 + y, c);
                }
            if (!o.blind && e.pose) {
                const P = e.pose;
                const hy = y0 + P.spur.horizont * bh;
                linie(x0, hy, x0 + bw, hy, [255, 40, 40], P.blick.unsicher ? 6 : 0);
                if (P.spur.kipp) linie(x0 + bw / 2, y0 + bh / 2, x0 + bw / 2 + P.spur.kipp.x * 500, y0 + bh / 2 + P.spur.kipp.y * 500, [255, 255, 255]);
            }
            const r = 26, sx = ox + zw - r - 6, sy = oy + r + 6; // prettier-ignore
            kreis(sx, sy, r, [200, 200, 200]);
            linie(sx, sy + r, sx, sy + r - 8, [200, 200, 200]);
            const punkt = (l, c) => {
                if (!l || l.az == null || l.el == null) return;
                const rr = r * (1 - Math.max(0, l.el) / 90);
                kreis(sx + rr * Math.sin(l.az / G), sy + rr * Math.cos(l.az / G), 4, c, true);
            };
            if (!o.blind && e.pose) punkt(e.pose.licht, e.pose.licht.unsicher ? [140, 140, 140] : [255, 220, 0]);
            if (!o.blind && e.hand) punkt(e.hand, [40, 230, 60]);
        }
        zahl(ox + 6, oy + zh - 22, n + 1, [255, 255, 255]);
    });
    return pngSchreiben(W, H, px);
}
const CRC = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
});
function pngSchreiben(W, H, px) {
    const roh = Buffer.alloc((W * 3 + 1) * H);
    for (let y = 0; y < H; y++) Buffer.from(px.buffer, px.byteOffset + y * W * 3, W * 3).copy(roh, y * (W * 3 + 1) + 1);
    const stueck = (typ, d) => {
        const t = Buffer.concat([Buffer.from(typ, "latin1"), d]);
        let c = -1;
        for (const x of t) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
        const aus = Buffer.alloc(12 + d.length);
        aus.writeUInt32BE(d.length, 0);
        t.copy(aus, 4);
        aus.writeUInt32BE((c ^ -1) >>> 0, 8 + d.length);
        return aus;
    };
    const ih = Buffer.alloc(13);
    ih.writeUInt32BE(W, 0);
    ih.writeUInt32BE(H, 4);
    ih[8] = 8;
    ih[9] = 2;
    return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), stueck("IHDR", ih), stueck("IDAT", zlib.deflateSync(roh)), stueck("IEND", Buffer.alloc(0))]); // prettier-ignore
}

// ── SELBSTTEST (rein, Millisekunden): ein gemaltes Bild mit Sonne rechts, ein bedecktes, PNG hin und zurück ──
function selbsttest() {
    const f = [];
    const mal = (w, h, fn) => {
        const rgb = new Float32Array(w * h * 3);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x / w, y / h); for (let k = 0; k < 3; k++) rgb[(y * w + x) * 3 + k] = c[k]; } // prettier-ignore
        return { w, h, rgb };
    };
    // sonnig, Sonne rechts: Himmel blau und nach rechts heller, Horizont bei 40 %, Kästen mit heller rechter Flanke
    const sonnig = mal(160, 120, (u, v) => {
        if (v < 0.4) return [90 + 60 * u, 150 + 50 * u, 235];
        // Kästen mit heller rechter Flanke, ihre Schlagschatten fallen nach links auf hellen Boden (Sonne zu Schatten ≈ 6 : 1)
        const kasten = Math.floor(u * 8) % 2 === 0 && v > 0.55 && v < 0.85;
        const t = (u * 8) % 1;
        if (kasten) return [60 + 190 * t, 55 + 180 * t, 50 + 160 * t];
        const schatten = Math.floor(u * 8) % 2 === 1 && v > 0.75 && t < 0.6;
        return schatten ? [45, 45, 55] : [205, 190, 160];
    });
    const s = poseSchaetzen(sonnig);
    if (s.licht.art !== "sonne") f.push(`sonnig liest sich als ${s.licht.art} (${s.licht.grund})`);
    if (!(s.licht.az > 20 && s.licht.az < 160)) f.push(`die Sonne rechts liest sich bei az ${s.licht.az}`);
    if (!(Math.abs(s.spur.horizont - 0.4) < 0.06)) f.push(`der Horizont bei 40 % liest sich bei ${s.spur.horizont}`);
    if (!(s.blick.el > 0)) f.push(`ein Horizont über der Mitte heißt Blick von oben, gelesen ${s.blick.el}`);
    const trueb = mal(160, 120, (u, v) => (v < 0.45 ? [205, 207, 210] : [120 + 10 * Math.sin(u * 20), 118, 112]));
    const t = poseSchaetzen(trueb);
    if (t.licht.art !== "bedeckt" && t.licht.art !== "nebel") f.push(`grau und flach liest sich als ${t.licht.art}`);
    const px = new Uint8Array(16 * 16 * 3).map((_, i) => (i % 3 === 2 ? 200 : 40));
    const B = bildLesen(pngSchreiben(16, 16, px));
    if (B.fehlt || B.w !== 16 || Math.abs(B.rgb[2] - 200) > 0.5) f.push(`PNG hin und zurück: ${B.fehlt || B.rgb.slice(0, 3)}`);
    if (Math.abs(sonnenFehler({ az: 0, el: 0 }, { az: 90, el: 0 }) - 90) > 1e-6) f.push("sonnenFehler 0/0 ↔ 90/0 ist nicht 90°");
    return f;
}

module.exports = { POSE, POSE_STAND, bildLesen, jpegDC, pngBild, poseSchaetzen, poseAusBytes, sonnenFehler, tafelPng, selbsttest };
