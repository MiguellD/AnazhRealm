"use strict";
// DER REFERENZ-BOGEN (werk17, 6.12.; Schöpfer 6.12. ≈ 23:32: „eine einheitliche bewertung … auch die der referenzbilder, immer gleiche
// kriterien … das werkzeug prinzip in jedes studio“): sobald `studio <name> reihe --neben <bild>` eine Referenz nennt, liest der Zug
// des Studio-Griffs das Werk an ihr — in JEDEM Studio gleich, ohne eine Zeile im Studio, vier Werte in fester Reihenfolge:
//   1 SICHT   das Werk wird in die Sicht der Referenz gestellt (Richtung, Höhe, Brennweite, dann Maßstab und Lage am Schwerpunkt)
//   2 UMRISS  die Deckung der Umrisse (IoU) in dieser Sicht und das Feld, in dem sie am meisten fehlt — im Bogen rot gerahmt
//   3 MASSE   Streckung L/H, Oberlinie und Füllung je Zehntel der Länge, gemessen in der Höhe H des Umrisses, Werk gegen Referenz
//   4 FARBE   ΔE00 der mittleren Farbe im Umriss, gesamt und je Drittel der Länge
// Profis: Analyse durch Synthese / Render-and-Compare — das Werk wird gedreht, bis sein Umriss den des Bilds deckt; Kandidaten mit
// Umriss-IoU < 0,2 verwirft „Back to the Feature“ (arXiv 2609.06726, 2026), ProgressLabeller (2022) dreht die Pose, bis die IoU steigt ·
// GrabCut (Rother, Kolmogorov, Blake 2004): ein Rahmen um das Motiv, sein Rand ist Hintergrund (`--rahmen`) · Otsu (1979) trennt
// Motiv und Grund · CIEDE2000 (Sharma, Wu, Dalal 2005): ΔE00 ≈ 1 eben merklich, ≤ 2 kaum sichtbar · Typografie: erst an Grundlinie
// und Höhe einpassen, dann Formen vergleichen.
// Die Funktionen laufen im Rahmen des Studios (der Halter reicht sie als Text durch CDP); `KERN` ist rein und läuft auch in node.

// ── DER KERN (rein, Felder als Uint8Array 0/1, Zeile 0 oben) ──
function KERN() {
    const lab = (r, g, b) => {
        const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        const fl = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
        const R = lin(r), G = lin(g), B = lin(b); // prettier-ignore
        const X = fl((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = fl(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = fl((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883); // prettier-ignore
        return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
    };
    // CIEDE2000 (Sharma, Wu, Dalal 2005, Gl. 1–22; kL = kC = kH = 1)
    const de00 = (p, q) => {
        const [L1, a1, b1] = p, [L2, a2, b2] = q; // prettier-ignore
        const rad = Math.PI / 180;
        const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2; // prettier-ignore
        const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
        const a1p = (1 + G) * a1, a2p = (1 + G) * a2; // prettier-ignore
        const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2); // prettier-ignore
        const h = (a, b) => (a === 0 && b === 0 ? 0 : (Math.atan2(b, a) / rad + 360) % 360);
        const h1 = h(a1p, b1), h2 = h(a2p, b2); // prettier-ignore
        const dL = L2 - L1, dC = C2p - C1p; // prettier-ignore
        let dh = 0;
        if (C1p * C2p) dh = Math.abs(h2 - h1) <= 180 ? h2 - h1 : h2 - h1 > 180 ? h2 - h1 - 360 : h2 - h1 + 360;
        const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin((dh / 2) * rad);
        const Lm = (L1 + L2) / 2, Cmp = (C1p + C2p) / 2; // prettier-ignore
        let hm = h1 + h2;
        if (C1p * C2p) hm = Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
        const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad); // prettier-ignore
        const dTh = 30 * Math.exp(-(((hm - 275) / 25) ** 2));
        const RC = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7));
        const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + 0.045 * Cmp, SH = 1 + 0.015 * Cmp * T; // prettier-ignore
        const RT = -Math.sin(2 * dTh * rad) * RC;
        return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
    };
    // Otsu (1979) über 256 Fächer → die Schwelle im Wertebereich
    const otsu = (v) => {
        let lo = Infinity, hi = -Infinity; // prettier-ignore
        for (const x of v) (lo = Math.min(lo, x)), (hi = Math.max(hi, x));
        const sp = Math.max(hi - lo, 1e-9), hist = new Float64Array(256); // prettier-ignore
        for (const x of v) hist[Math.min(255, Math.floor(((x - lo) / sp) * 256))]++;
        let sum = 0, sumB = 0, wB = 0, best = -1, cut = 128; // prettier-ignore
        for (let i = 0; i < 256; i++) sum += i * hist[i];
        for (let t = 0; t < 256; t++) {
            wB += hist[t];
            if (!wB || wB === v.length) continue;
            sumB += t * hist[t];
            const mB = sumB / wB, mF = (sum - sumB) / (v.length - wB), s = wB * (v.length - wB) * (mB - mF) ** 2; // prettier-ignore
            if (s > best) (best = s), (cut = t);
        }
        return lo + ((cut + 1) / 256) * sp;
    };
    // die Fläche eines Felds: Anzahl, Schwerpunkt, Kasten
    const flaeche = (m, w, h) => {
        let n = 0, sx = 0, sy = 0, x0 = w, y0 = h, x1 = -1, y1 = -1; // prettier-ignore
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++)
                if (m[y * w + x]) (n++, (sx += x), (sy += y)), (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)); // prettier-ignore
        return { n, cx: n ? sx / n : 0, cy: n ? sy / n : 0, x0, y0, x1, y1 };
    };
    // die größte zusammenhängende Fläche (4-Nachbarn)
    const groesste = (m, w, h) => {
        const lab_ = new Int32Array(w * h).fill(-1), st = new Int32Array(w * h); // prettier-ignore
        let best = -1, bn = 0; // prettier-ignore
        for (let i0 = 0; i0 < w * h; i0++) {
            if (!m[i0] || lab_[i0] >= 0) continue;
            let top = 0, n = 0; // prettier-ignore
            (st[top++] = i0), (lab_[i0] = i0);
            while (top) {
                const i = st[--top], x = i % w; // prettier-ignore
                n++;
                for (const j of [x + 1 < w ? i + 1 : -1, x > 0 ? i - 1 : -1, i + w < w * h ? i + w : -1, i - w]) if (j >= 0 && m[j] && lab_[j] < 0) (lab_[j] = i0), (st[top++] = j); // prettier-ignore
            }
            if (n > bn) (bn = n), (best = i0);
        }
        const o = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) o[i] = best >= 0 && lab_[i] === best ? 1 : 0;
        return o;
    };
    // Löcher füllen: was der Grund vom Rand her nicht erreicht, gehört zum Umriss
    const fuellen = (m, w, h) => {
        const aussen = new Uint8Array(w * h), st = new Int32Array(w * h); // prettier-ignore
        let top = 0;
        for (let x = 0; x < w; x++) for (const y of [0, h - 1]) if (!m[y * w + x] && !aussen[y * w + x]) (aussen[y * w + x] = 1), (st[top++] = y * w + x); // prettier-ignore
        for (let y = 0; y < h; y++) for (const x of [0, w - 1]) if (!m[y * w + x] && !aussen[y * w + x]) (aussen[y * w + x] = 1), (st[top++] = y * w + x); // prettier-ignore
        while (top) {
            const i = st[--top], x = i % w; // prettier-ignore
            for (const j of [x + 1 < w ? i + 1 : -1, x > 0 ? i - 1 : -1, i + w < w * h ? i + w : -1, i - w]) if (j >= 0 && !m[j] && !aussen[j]) (aussen[j] = 1), (st[top++] = j); // prettier-ignore
        }
        const o = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) o[i] = aussen[i] ? 0 : 1;
        return o;
    };
    // Öffnen (3×3): Abtragen, dann Auftragen — Körner und Haarlinien des Grunds fallen
    const oeffnen = (m, w, h) => {
        const k = (src, und) => {
            const o = new Uint8Array(w * h);
            for (let y = 0; y < h; y++)
                for (let x = 0; x < w; x++) {
                    let a = und ? 1 : 0;
                    for (let dy = -1; dy <= 1; dy++)
                        for (let dx = -1; dx <= 1; dx++) {
                            const X = x + dx, Y = y + dy; // prettier-ignore
                            const v = X >= 0 && Y >= 0 && X < w && Y < h ? src[Y * w + X] : 0;
                            a = und ? a & v : a | v;
                        }
                    o[y * w + x] = a;
                }
            return o;
        };
        return k(k(m, true), false);
    };
    // DER UMRISS DER REFERENZ (GrabCut, Rother, Kolmogorov, Blake 2004, ohne Graph-Schnitt): der Rand des Rahmens ist Grund, die Mitte
    // des Rahmens Motiv; je ein Farb-Modell (k-Mittel in CIELAB, Grund k = 6, Motiv k = 4), jedes Pixel zum näheren Modell, drei
    // Runden mit den neuen Etiketten (der Rand bleibt Grund); dann Öffnen, größte Fläche, Löcher gefüllt
    const segmentiere = (rgba, w, h, innen = null) => {
        const n = w * h, L = new Float32Array(n * 3); // prettier-ignore
        for (let i = 0; i < n; i++) L.set(lab(rgba[4 * i], rgba[4 * i + 1], rgba[4 * i + 2]), 3 * i);
        // der Grund: was außerhalb des Rahmens liegt (`innen` in Pixeln); reicht der Rahmen ans Bild, ein Band von 4 % am Rand
        const band = Math.max(2, Math.round(0.04 * Math.min(w, h)));
        let [ix0, iy0, ix1, iy1] = innen || [0, 0, w, h];
        if (ix0 < 2 && iy0 < 2 && ix1 > w - 2 && iy1 > h - 2) [ix0, iy0, ix1, iy1] = [band, band, w - band, h - band];
        const rand = new Uint8Array(n), rI = [], mI = []; // prettier-ignore
        const mx_ = (ix0 + ix1) / 2, my_ = (iy0 + iy1) / 2; // prettier-ignore
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                if (x < ix0 || y < iy0 || x >= ix1 || y >= iy1) (rand[i] = 1), rI.push(i);
                else if (Math.abs(x - mx_) < (ix1 - ix0) / 4 && Math.abs(y - my_) < (iy1 - iy0) / 4) mI.push(i);
            }
        const d2 = (i, c) => (L[3 * i] - c[0]) ** 2 + (L[3 * i + 1] - c[1]) ** 2 + (L[3 * i + 2] - c[2]) ** 2;
        const mittel = (idx, k) => {
            if (!idx.length) return [];
            const nachL = [...idx].sort((p, q) => L[3 * p] - L[3 * q]);
            const z = [];
            for (let j = 0; j < k; j++) z.push([...L.subarray(3 * nachL[Math.floor(((j + 0.5) / k) * nachL.length)], 3 * nachL[Math.floor(((j + 0.5) / k) * nachL.length)] + 3)]); // prettier-ignore
            const schritt = Math.max(1, Math.floor(idx.length / 6000));
            for (let it = 0; it < 6; it++) {
                const s = z.map(() => [0, 0, 0, 0]);
                for (let q = 0; q < idx.length; q += schritt) {
                    const i = idx[q];
                    let b = 0;
                    for (let j = 1; j < k; j++) if (d2(i, z[j]) < d2(i, z[b])) b = j;
                    (s[b][0] += L[3 * i]), (s[b][1] += L[3 * i + 1]), (s[b][2] += L[3 * i + 2]), s[b][3]++;
                }
                s.forEach((v, j) => v[3] && (z[j] = [v[0] / v[3], v[1] / v[3], v[2] / v[3]]));
                z.anteil = s.map((v) => v[3] / Math.max(1, s.reduce((a, u) => a + u[3], 0)));
            }
            return z;
        };
        const naechst = (i, z) => z.reduce((a, c) => Math.min(a, d2(i, c)), Infinity);
        // DIE GETEILTEN FARBEN: ein Pixel des Rings, das einer Farbe der Mitte näher als ΔE76 15 liegt (der dunkle Ochse vor dunklem
        // Wald, der Führer neben ihm), zählt nicht zum Grund — im Rahmen gehört die Farbe dem Motiv (gemessen am Foto von 1914: mit
        // ihnen fiel der Ochse in den Grund, übrig blieb ein Fleck der Straße)
        let zM = mittel(mI, 4);
        const zKern = zM.filter((c, j) => !zM.anteil || zM.anteil[j] >= 0.2); // nur die tragenden Farben der Mitte (≥ 20 % ihrer Pixel)
        const gI0 = rI.filter((i) => naechst(i, zKern) > 15 * 15);
        const zG = mittel(gI0.length > rI.length * 0.1 ? gI0 : rI, 6);
        const m = new Uint8Array(n);
        for (let runde = 0; runde < 3; runde++) {
            const fI = [];
            for (let i = 0; i < n; i++) if ((m[i] = !rand[i] && naechst(i, zM) < naechst(i, zG) ? 1 : 0)) fI.push(i);
            if (runde < 2 && fI.length) zM = mittel(fI, 4);
        }
        return fuellen(groesste(oeffnen(m, w, h), w, h), w, h);
    };
    // DIE DECKUNG (IoU) zweier gleich großer Felder
    const deckung = (a, b) => {
        let i = 0, u = 0; // prettier-ignore
        for (let j = 0; j < a.length; j++) (i += a[j] & b[j]), (u += a[j] | b[j]);
        return u ? i / u : 0;
    };
    // DIE DECKUNG DER GESTALT: das Werk flächentreu auf die Referenz skaliert und am Schwerpunkt aufgelegt (Maßstab und Lage frei,
    // nur die Gestalt zählt) — die Note jeder Richtung der Suche; |W'| = |R| durch die Flächentreue, Vereinigung = 2 |R| − Schnitt
    const deckungGestalt = (r, wr, hr, m, wm, hm) => {
        const R = flaeche(r, wr, hr), W = flaeche(m, wm, hm); // prettier-ignore
        if (!R.n || !W.n) return 0;
        const s = Math.sqrt(R.n / W.n);
        let schnitt = 0;
        for (let y = R.y0; y <= R.y1; y++)
            for (let x = R.x0; x <= R.x1; x++) {
                if (!r[y * wr + x]) continue;
                const X = Math.round(W.cx + (x - R.cx) / s), Y = Math.round(W.cy + (y - R.cy) / s); // prettier-ignore
                if (X >= 0 && Y >= 0 && X < wm && Y < hm && m[Y * wm + X]) schnitt++;
            }
        return schnitt / (2 * R.n - schnitt);
    };
    // DAS FELD DER GRÖSSTEN ABWEICHUNG: der Kasten beider Umrisse in 4 × 3 Felder; je Feld fehlt (Referenz ohne Werk) + zu viel
    // (Werk ohne Referenz) — das Feld mit der größten Summe, in Bruchteilen des Bilds
    const SPALTE = ["links", "mitte links", "mitte rechts", "rechts"], ZEILE = ["oben", "mitte", "unten"]; // prettier-ignore
    const feld = (r, m, w, h) => {
        const a = flaeche(r, w, h), b = flaeche(m, w, h); // prettier-ignore
        const x0 = Math.min(a.x0, b.x0), y0 = Math.min(a.y0, b.y0), x1 = Math.max(a.x1, b.x1) + 1, y1 = Math.max(a.y1, b.y1) + 1; // prettier-ignore
        if (!(x1 > x0 && y1 > y0)) return null;
        let best = null;
        for (let j = 0; j < 3; j++)
            for (let i = 0; i < 4; i++) {
                const fx0 = Math.floor(x0 + ((x1 - x0) * i) / 4), fx1 = Math.floor(x0 + ((x1 - x0) * (i + 1)) / 4); // prettier-ignore
                const fy0 = Math.floor(y0 + ((y1 - y0) * j) / 3), fy1 = Math.floor(y0 + ((y1 - y0) * (j + 1)) / 3); // prettier-ignore
                let fehlt = 0, zuviel = 0; // prettier-ignore
                for (let y = fy0; y < fy1; y++) for (let x = fx0; x < fx1; x++) (fehlt += r[y * w + x] & (1 - m[y * w + x])), (zuviel += m[y * w + x] & (1 - r[y * w + x])); // prettier-ignore
                const flaeche_ = Math.max(1, (fx1 - fx0) * (fy1 - fy0));
                if (!best || fehlt + zuviel > best.fehlt + best.zuviel)
                    best = { name: `${ZEILE[j]} ${SPALTE[i]}`, fehlt, zuviel, anteil: (fehlt + zuviel) / flaeche_, kasten: [fx0 / w, fy0 / h, fx1 / w, fy1 / h] }; // prettier-ignore
            }
        return best;
    };
    // DIE MASSE EINES UMRISSES in seiner Höhe H: Streckung L/H, je Zehntel der Länge die Oberlinie (Höhe über dem tiefsten Punkt,
    // in H) und die Füllung (Anteil des Zehntels unter dem Kasten, den der Umriss deckt — Bauch zwischen den Beinen, Fenster, Räder)
    const masse = (m, w, h) => {
        const F = flaeche(m, w, h);
        if (!F.n) return null;
        const Lx = F.x1 - F.x0 + 1, H = F.y1 - F.y0 + 1; // prettier-ignore
        const ober = [], fuell = []; // prettier-ignore
        for (let k = 0; k < 10; k++) {
            const a = F.x0 + Math.floor((Lx * k) / 10), b = Math.max(a + 1, F.x0 + Math.floor((Lx * (k + 1)) / 10)); // prettier-ignore
            let top = F.y1 + 1, n = 0; // prettier-ignore
            for (let x = a; x < b; x++) for (let y = F.y0; y <= F.y1; y++) if (m[y * w + x]) (n++, (top = Math.min(top, y))); // prettier-ignore
            ober.push((F.y1 + 1 - top) / H);
            fuell.push(n / ((b - a) * H));
        }
        return { streckung: Lx / H, ober, fuell };
    };
    const vergleich = (w_, r_) => {
        if (!w_ || !r_) return null;
        const groesst = (a, b) => a.reduce((o, v, k) => (Math.abs(v - b[k]) > Math.abs(o.d) ? { d: v - b[k], bei: k } : o), { d: 0, bei: 0 }); // prettier-ignore
        return { streckung: [w_.streckung, r_.streckung], ober: groesst(w_.ober, r_.ober), fuell: groesst(w_.fuell, r_.fuell) };
    };
    // DAS SPEKTRUM ÜBER EINEM TEIL DER BREITE (wuchs7, same.massstab.nahe#1: „Energie über 1/20 der Bildbreite ≥ 50 % der Referenz“):
    // der Anteil der Leistung des Felds L (w × h, Zeile 0 oben) bei Wellenlängen unter w/`zyklen` Pixeln — Mittel ab, Hann-Fenster,
    // 2D-FFT (Radix 2, mit Nullen auf Zweier-Potenzen), der Gleichanteil zählt nicht. Field 1987: natürliche Bilder fallen in der
    // Leistung mit 1/f² — bei 20 Zyklen je Breite liegen dann ≈ 38 % über der Schwelle (256 px), ein Bild ohne Nah-Korn weit darunter
    const spektrumUeber = (L, w, h, zyklen = 20) => {
        const N = 1 << Math.ceil(Math.log2(Math.max(2, w))), M = 1 << Math.ceil(Math.log2(Math.max(2, h))); // prettier-ignore
        const re = new Float64Array(N * M), im = new Float64Array(N * M); // prettier-ignore
        let mu = 0;
        for (let i = 0; i < w * h; i++) mu += L[i] / (w * h);
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) re[y * N + x] = (L[y * w + x] - mu) * (0.5 - 0.5 * Math.cos((2 * Math.PI * (x + 0.5)) / w)) * (0.5 - 0.5 * Math.cos((2 * Math.PI * (y + 0.5)) / h)); // prettier-ignore
        const fft = (o, s, n) => {
            for (let i = 1, j = 0; i < n; i++) {
                let b = n >> 1;
                for (; j & b; b >>= 1) j ^= b;
                j ^= b;
                if (i < j) {
                    const a = o + i * s, c = o + j * s; // prettier-ignore
                    [re[a], re[c], im[a], im[c]] = [re[c], re[a], im[c], im[a]];
                }
            }
            for (let len = 2; len <= n; len <<= 1) {
                const wr = Math.cos((-2 * Math.PI) / len), wi = Math.sin((-2 * Math.PI) / len); // prettier-ignore
                for (let i = 0; i < n; i += len)
                    for (let k = 0, cr = 1, ci = 0; k < len >> 1; k++) {
                        const a = o + (i + k) * s, c = o + (i + k + (len >> 1)) * s; // prettier-ignore
                        const tr = re[c] * cr - im[c] * ci, ti = re[c] * ci + im[c] * cr; // prettier-ignore
                        (re[c] = re[a] - tr), (im[c] = im[a] - ti), (re[a] += tr), (im[a] += ti);
                        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
                    }
            }
        };
        for (let y = 0; y < M; y++) fft(y * N, 1, N);
        for (let x = 0; x < N; x++) fft(x, N, M);
        const fc2 = (zyklen / w) ** 2;
        let alle = 0, ueber = 0; // prettier-ignore
        for (let ky = 0; ky < M; ky++)
            for (let kx = 0; kx < N; kx++) {
                if (!kx && !ky) continue;
                const fx = (kx <= N >> 1 ? kx : N - kx) / N, fy = (ky <= M >> 1 ? ky : M - ky) / M, p = re[ky * N + kx] ** 2 + im[ky * N + kx] ** 2; // prettier-ignore
                alle += p;
                if (fx * fx + fy * fy > fc2) ueber += p;
            }
        return alle > 0 ? ueber / alle : 0;
    };
    // DAS BLINDPAAR (werkzeug2 C51, planet.relief.boden#1 „Blindpaar Ego-Bild gegen Foto, 2AFC ≤ 85 %“): der Ideal-Beobachter sieht vom
    // Stoff je Seite die Farbe (Lab-Mittel) und das Korn (RMS-Kontrast σ_L*) und wählt im 2AFC richtig mit Pc = Φ(d′/√2) — Green & Swets
    // 1966; 85 % liegt bei d′ 1,47. Die Einheit von d′ ist die Streuung, die das Foto selbst trägt: 4 × 4 Kacheln seines Stoff-Rechtecks
    // (Farbe als RMS ΔE00 der Kachel zum Ganzen, Korn als Streuung der Kachel-σ_L*), nie kleiner als 1 (ΔE00 ≈ 1 eben merklich, Sharma
    // 2005). W: Lab-Tripel des Werk-Stoffs, F: Lab-Feld fw × fh des Foto-Stoffs → { pc %, d, dFarbe, dKorn, sigFarbe, sigKorn, korn[2] }
    // (A49 platz5) DIE GESTALT sieht derselbe Beobachter: G = { r, m, Lr, Lw, w, h } (Masken und L* von Referenz und Werk in der eingepassten
    // Sicht) → zwei Kanäle auf RASTER × RASTER Zellen des gemeinsamen Kastens, je Kontrast·Struktur des SSIM cs = (2σxy + C)/(σx² + σy² + C),
    // C = (0,03 · Spanne)² (Wang et al. 2004, K2 0,03): UMRISS über die Deckung je Zelle, RELIEF über das L*-Mittel je Zelle im gemeinsamen
    // Umriss (die Wölbung im Licht — eine flache Platte hat cs ≈ 0). Die Einheit ist, was das Foto selbst bei EINER Zelle Versatz verliert
    // (die Toleranz der Einpassung), nie unter 0,05; d′ = Farbe ⊕ Korn ⊕ Umriss ⊕ Relief (Green & Swets 1966; Geirhos et al. 2019: der
    // Mensch urteilt nach Gestalt vor Textur)
    const RASTER = 8;
    const cs = (x, y, C) => {
        const n = x.length;
        if (n < 2) return null;
        let mx = 0, my = 0, vx = 0, vy = 0, k = 0; // prettier-ignore
        for (let i = 0; i < n; i++) (mx += x[i] / n), (my += y[i] / n);
        for (let i = 0; i < n; i++) (vx += (x[i] - mx) ** 2 / n), (vy += (y[i] - my) ** 2 / n), (k += ((x[i] - mx) * (y[i] - my)) / n);
        return (2 * k + C) / (vx + vy + C);
    };
    const gestalt = (G) => {
        const { r, m, Lr, Lw, w, h } = G, A = flaeche(r, w, h), B = flaeche(m, w, h); // prettier-ignore
        if (!A.n || !B.n) return null;
        // die Zellen eines Kastens [x0, y0, Breite, Höhe]: Deckung und L*-Mittel je Zelle, für Referenz (r) und Werk (w)
        const N = RASTER * RASTER;
        const zellen = (x0, y0, bx, by) => {
            const Z = { zr: new Float64Array(N), zw: new Float64Array(N), lr: new Float64Array(N), lw: new Float64Array(N) };
            for (let j = 0; j < RASTER; j++)
                for (let i = 0; i < RASTER; i++) {
                    const a = x0 + Math.floor((bx * i) / RASTER), b = Math.max(a + 1, x0 + Math.floor((bx * (i + 1)) / RASTER)); // prettier-ignore
                    const c = y0 + Math.floor((by * j) / RASTER), e = Math.max(c + 1, y0 + Math.floor((by * (j + 1)) / RASTER)); // prettier-ignore
                    let nr = 0, nw = 0, sr = 0, sw = 0; // prettier-ignore
                    for (let y = c; y < e; y++)
                        for (let x = a; x < b; x++) {
                            const p = y * w + x;
                            if (r[p]) (nr++, (sr += Lr[p]));
                            if (m[p]) (nw++, (sw += Lw[p]));
                        }
                    const z = j * RASTER + i, f = (b - a) * (e - c); // prettier-ignore
                    (Z.zr[z] = nr / f), (Z.zw[z] = nw / f), (Z.lr[z] = nr ? sr / nr : 0), (Z.lw[z] = nw ? sw / nw : 0);
                }
            return Z;
        };
        // verglichen im gemeinsamen Kasten; die Einheit im Kasten des Fotos allein — sie gehört dem Foto, nie dem Werk
        const V = zellen(Math.min(A.x0, B.x0), Math.min(A.y0, B.y0), Math.max(A.x1, B.x1) + 1 - Math.min(A.x0, B.x0), Math.max(A.y1, B.y1) + 1 - Math.min(A.y0, B.y0)); // prettier-ignore
        const E = zellen(A.x0, A.y0, A.x1 + 1 - A.x0, A.y1 + 1 - A.y0);
        const CU = 0.03 ** 2, CR = (0.03 * 100) ** 2; // prettier-ignore
        // je Kanal: Werk gegen Foto, und das Foto gegen sich selbst um eine Zelle versetzt (rechts und unten zusammen)
        const kanal = (k, gilt, C) => {
            const pw = [], pr = [], s0 = [], s1 = []; // prettier-ignore
            for (let z = 0; z < N; z++) if (gilt(V, z)) pw.push(V[k + "w"][z]), pr.push(V[k + "r"][z]);
            for (let j = 0; j < RASTER; j++)
                for (let i = 0; i < RASTER; i++) {
                    const z = j * RASTER + i;
                    if (i + 1 < RASTER && gilt(E, z, z + 1)) s0.push(E[k + "r"][z]), s1.push(E[k + "r"][z + 1]);
                    if (j + 1 < RASTER && gilt(E, z, z + RASTER)) s0.push(E[k + "r"][z]), s1.push(E[k + "r"][z + RASTER]);
                }
            const s = pw.length < 4 ? 0 : cs(pw, pr, C), selbst = cs(s0, s1, C); // prettier-ignore
            const sig = Math.max(0.05, 1 - (selbst == null ? 0.95 : selbst));
            return { cs: s, sig, d: Math.max(0, 1 - s) / sig };
        };
        const umriss = kanal("z", () => true, CU);
        const relief = kanal("l", (Z, z, z2) => (z2 == null ? Z.zr[z] >= 0.5 && Z.zw[z] >= 0.5 : Z.zr[z] >= 0.5 && Z.zr[z2] >= 0.5), CR); // prettier-ignore
        return { umriss, relief };
    };
    const zweiwahl = (W, F, fw, fh, kacheln = 4, G = null) => {
        const stat = (A, jede) => {
            const s = [0, 0, 0];
            let n = 0, q = 0; // prettier-ignore
            jede((i) => ((s[0] += A[3 * i]), (s[1] += A[3 * i + 1]), (s[2] += A[3 * i + 2]), (q += A[3 * i] * A[3 * i]), n++));
            if (!n) return null;
            const m = s.map((v) => v / n);
            return { lab: m, sL: Math.sqrt(Math.max(0, q / n - m[0] * m[0])) };
        };
        const feld_ = (x0, x1, y0, y1) => (f) => {
            for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) f(y * fw + x);
        };
        const w = stat(W, (f) => { for (let i = 0; i < W.length / 3; i++) f(i); }), r = stat(F, feld_(0, fw, 0, fh)); // prettier-ignore
        if (!w || !r) return null;
        const kt = [];
        for (let ky = 0; ky < kacheln; ky++)
            for (let kx = 0; kx < kacheln; kx++) {
                const t = stat(F, feld_(Math.floor((kx * fw) / kacheln), Math.floor(((kx + 1) * fw) / kacheln), Math.floor((ky * fh) / kacheln), Math.floor(((ky + 1) * fh) / kacheln))); // prettier-ignore
                if (t) kt.push(t);
            }
        const rms = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length);
        const mS = kt.reduce((s, t) => s + t.sL, 0) / kt.length;
        const sigFarbe = Math.max(1, rms(kt.map((t) => de00(t.lab, r.lab)))), sigKorn = Math.max(1, rms(kt.map((t) => t.sL - mS))); // prettier-ignore
        const g = G && gestalt(G), dUmriss = g ? g.umriss.d : 0, dRelief = g ? g.relief.d : 0; // prettier-ignore
        const dFarbe = de00(w.lab, r.lab) / sigFarbe, dKorn = Math.abs(w.sL - r.sL) / sigKorn, d = Math.hypot(dFarbe, dKorn, dUmriss, dRelief); // prettier-ignore
        // Φ über erf (Abramowitz & Stegun 7.1.26, Fehler < 1,5e−7)
        const phi = (x) => {
            const t = 1 / (1 + (0.3275911 * Math.abs(x)) / Math.SQRT2);
            const e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp((-x * x) / 2); // prettier-ignore
            return 0.5 * (1 + Math.sign(x) * e);
        };
        const anteil = d > 0 ? (dUmriss ** 2 + dRelief ** 2) / d ** 2 : 0;
        return { pc: 100 * phi(d / Math.SQRT2), d, dFarbe, dKorn, sigFarbe, sigKorn, korn: [w.sL, r.sL], gestalt: g && { dUmriss, dRelief, csUmriss: g.umriss.cs, csRelief: g.relief.cs, sigUmriss: g.umriss.sig, sigRelief: g.relief.sig, anteil } }; // prettier-ignore
    };
    // DER AUSSCHNITT DER REFERENZ (A71 Lauf 6; Hartley & Zisserman 2004: Bildhöhe = f·H/Z, f = (h/2)/tan(fov_v/2) — three.js hält fov
    // vertikal, die Breite wächst mit dem Seitenverhältnis, Hor+): steht die Kamera des Werks dort, wo die Bühne des Entwurfs sie hat
    // (`hoehengleich`), deckt der Ausschnitt die GANZE Höhe des Bilds um die Bildmitte, Ränder links und rechts, nie beschnitten — der
    // Rahmen um den Umriss mal 1,3 zoomte die Maske gegen das Werk um bis zu 1,97/1,42 = 1,39 (Motorrad: die Maske lag neben dem Werk)
    // sonst (gesucht, Maßstab danach eingepasst): der Umriss `box` [x0, y0, x1, y1] in Pixeln des Bilds mal 1,3, auf das Seitenverhältnis
    // höhengleich: ein Rechteck [x, y, w, h] im Bild A (aw × ah) → dasselbe Stück Welt im Bild B (bw × bh) derselben Kamera, gleicher
    // vertikaler Bildwinkel, Bildmitte auf Bildmitte (Hor+) — auch maske.png (Bühne 1,42) gegen ein bild.jpg anderen Seitenverhältnisses
    const hoehengleich = (aw, ah, bw, bh, r) => {
        const k = bh / ah;
        return [(r[0] - aw / 2) * k + bw / 2, r[1] * k, r[2] * k, r[3] * k];
    };
    const ausschnitt = (bw, bh, asp, box, hg) => {
        if (hg) return hoehengleich(asp, 1, bw, bh, [0, 0, asp, 1]);
        let fw = (box[2] - box[0]) * 1.3, fh = (box[3] - box[1]) * 1.3; // prettier-ignore
        if (fw / fh < asp) fw = fh * asp;
        else fh = fw / asp;
        return [(box[0] + box[2]) / 2 - fw / 2, (box[1] + box[3]) / 2 - fh / 2, fw, fh];
    };
    // ein Gitter der Referenz (Breite gw, Höhe im Seitenverhältnis asp): jeder Punkt des Ausschnitts `aus` (Pixel des Bilds) → Pixel der
    // Maske m0 (cw × ch, sie deckt den Rahmen [rx, ry, rw, rh] des Bilds) → Umriss; außerhalb des Rahmens Grund
    const gitter = (m0, cw, ch, ring, aus, gw, asp) => {
        const [rx, ry, rw, rh] = ring, gh = Math.max(8, Math.round(gw / asp)), m = new Uint8Array(gw * gh); // prettier-ignore
        for (let y = 0; y < gh; y++)
            for (let x = 0; x < gw; x++) {
                const X = Math.floor(((aus[0] + ((x + 0.5) / gw) * aus[2] - rx) / rw) * cw), Y = Math.floor(((aus[1] + ((y + 0.5) / gh) * aus[3] - ry) / rh) * ch); // prettier-ignore
                m[y * gw + x] = X >= 0 && Y >= 0 && X < cw && Y < ch ? m0[Y * cw + X] : 0;
            }
        return { m, w: gw, h: gh };
    };
    // DAS MASS DER BÜHNE (A86; Hartley & Zisserman 2004, Gl. 6.1: Bildgröße ∝ Größe / Abstand — die k-fache Kiste im k-fachen Abstand gibt
    // dasselbe Bild; glTF 2.0: 1 Einheit = 1 m): (rein) die Kiste des MOTIVS im Entwurf gegen die des Werks → k Meter je Einheit. Markiert
    // die Seite kein Werk, ist die Kiste der Umriss der Maske am Abstand (Breite, Höhe in der Bildebene), nie die Szene mit Kulisse;
    // innerhalb Faktor 2 gilt 1 m = 1 m (A71: ein zu kleines Werk bleibt sichtbar zu klein), sonst steht der Entwurf in Einheiten
    const MASS_FAKTOR = 2;
    const buehneMass = (E, W) => {
        const ganz = (a) => Array.isArray(a) && a.length > 1 && a.every((v) => Number.isFinite(v) && v >= 0) && Math.max(...a) > 0;
        const u = E && Array.isArray(E.umriss) && E.umriss.length === 4 ? E.umriss : null, t = Math.tan((((E && E.fov) || 0) * Math.PI) / 360); // prettier-ignore
        let von = null, ke = null, kw = null; // prettier-ignore
        if (E && E.werk && ganz(E.groesse) && W && ganz(W.raum)) [von, ke, kw] = ["Werk der Seite", E.groesse, W.raum];
        else if (u && E.abstand > 0 && t > 0 && W && ganz(W.bild)) [von, ke, kw] = ["Umriss der Maske", [(u[2] - u[0]) * 2 * E.abstand * t * (E.aspect || 1), (u[3] - u[1]) * 2 * E.abstand * t], W.bild]; // prettier-ignore
        if (!von || !ganz(ke)) return { k: 1, einheit: false, von: null, r: null, entwurf: null, werk: null };
        // das geometrische Mittel der Achsen (moos: Breite 0,28, Höhe 0,62 — die längste Achse allein schob die Höhe auf 25 % statt 11 %)
        const r = Math.exp(ke.reduce((s, v, i) => s + Math.log(kw[i] / v), 0) / ke.length), einheit = !(r >= 1 / MASS_FAKTOR && r <= MASS_FAKTOR); // prettier-ignore
        return { k: einheit ? r : 1, einheit, von, r, entwurf: ke, werk: kw };
    };
    // (rein) der Nerv: das Werk füllt im eingepassten Bild denselben Teil der Bildhöhe wie das Motiv im Entwurf, bis auf den Faktor des Maßes
    const buehneMassHaelt = (a) => {
        const s = a && a.kiste;
        if (!s || !(s.anteilEntwurf > 0) || !(s.anteilWerk > 0)) return null;
        const q = s.anteilWerk / s.anteilEntwurf, p = (v) => `${Math.round(v * 1000) / 10} %`.replace(".", ","); // prettier-ignore
        if (q >= 1 / MASS_FAKTOR && q <= MASS_FAKTOR) return null;
        return `NERV buehneMassHaelt: das Werk füllt ${p(s.anteilWerk)} der Bildhöhe, das Motiv im Entwurf ${p(s.anteilEntwurf)} — Faktor ${String(Math.round(q * 100) / 100).replace(".", ",")} jenseits ${MASS_FAKTOR} (Hartley & Zisserman 2004: Bildgröße ∝ Größe / Abstand) bei 1 E = ${String(s.k).replace(".", ",")} m — Täter K.buehneMass, scripts/lib/referenz-bogen.cjs`; // prettier-ignore
    };
    // (rein) DER GEGENSTAND UNTER DER MASKE (A239, Koordinator 18.12.: fluss ΔE00 15,4 → 5,6, weil der Wald aus der Maske fiel): die Kiste,
    // aus der maske.png gezeichnet ist, trägt das Werk in JEDER Achse — im gemeinsamen Maß r (dem geometrischen Mittel aus buehneMass) ragt
    // das Werk in keiner Achse um mehr als MASS_FAKTOR aus ihr (Hartley & Zisserman 2004: ein Abgleich nur zwischen Ansichten DESSELBEN
    // Objekts) — sonst vergleicht der Bogen einen Teil des Gegenstands, und was fehlt, fällt still aus jeder Zahl
    const maskeTraegtWerk = (a) => {
        const s = a && a.kiste, e = s && s.entwurf, w = s && s.werk; // prettier-ignore
        if (!Array.isArray(e) || !Array.isArray(w) || e.length !== w.length || !(s.r > 0)) return null;
        const q = e.map((v, i) => (v > 0 ? w[i] / (v * s.r) : Infinity)), i = q.indexOf(Math.max(...q)), z = (v) => String(Math.round(v * 100) / 100).replace(".", ","); // prettier-ignore
        if (q[i] <= MASS_FAKTOR) return null;
        const achse = (e.length === 3 ? ["Breite", "Höhe", "Tiefe"] : ["Breite", "Höhe"])[i];
        return `NERV maskeTraegtWerk: das Werk ragt in der ${achse} ${z(q[i])}-fach aus der Kiste der Maske (Maske ${e.map(z).join(" × ")} E · Werk ${w.map(z).join(" × ")} m bei r = ${z(s.r)}), Schwelle ${MASS_FAKTOR} (Hartley & Zisserman 2004: derselbe Gegenstand) — unter der Maske liegt ${Math.round(100 / q[i])} % des Gegenstands; Täter das Werk, aus dem entwurf bild Kiste und Maske zieht (scripts/lib/werkbank-werk-baum.cjs)`; // prettier-ignore
    };
    // (rein) DIE FARBE JE BILDPUNKT (A239, Koordinator 18.12.: ΔE00 zweier Flächen-Mittel fraß jede Struktur — fluss Kiesbank je Punkt
    // 19,8 → 23,5, als Mittel 16,9 → 3,9, weil dunkler Grund und helle Bank zum Grau des Kieses mitteln): beide Bilder je Maske geglättet
    // (Kasten ≈ 1 % der Bildbreite, damit der Versatz der Einpassung nicht alles ist), dann CIEDE2000 je Punkt, wo Werk UND Foto den
    // Gegenstand tragen, als Median (Sharma, Wu & Dalal 2005: ΔE00 ist ein Maß je Farbpaar, ≈ 1 eben sichtbar) — dazu der Kontrast
    // σL* Werk ÷ Foto des Korns, das die Glättung nahm (L* − geglättetes L*, dieselben Punkte): die beiden Zahlen teilen die Skalen —
    // über dem Kasten urteilt ΔE00, darunter der Kontrast (1 = gleiches Korn; platz54 an der Bank 1,81 gegen 6,46 → 0,28)
    const farbeJePunkt = (pw, pr, mw, mr, w, h) => {
        const r = Math.max(1, Math.round(w * 0.005)), W1 = w + 1, N = w * h; // prettier-ignore
        const tafel = (px, m) => {
            const S = [0, 1, 2, 3].map(() => new Float64Array(W1 * (h + 1))), L = new Float32Array(N); // prettier-ignore
            for (let y = 0; y < h; y++)
                for (let x = 0; x < w; x++) {
                    const i = y * w + x, j = (y + 1) * W1 + x + 1, l = m[i] ? lab(px[4 * i], px[4 * i + 1], px[4 * i + 2]) : null; // prettier-ignore
                    if (l) L[i] = l[0];
                    for (let c = 0; c < 4; c++) S[c][j] = (l ? (c < 3 ? l[c] : 1) : 0) + S[c][j - 1] + S[c][j - W1] - S[c][j - W1 - 1];
                }
            const glatt = (x, y) => {
                const a = Math.max(0, x - r), b = Math.min(w, x + r + 1), o = Math.max(0, y - r), u = Math.min(h, y + r + 1); // prettier-ignore
                const q = (c) => S[c][u * W1 + b] - S[c][o * W1 + b] - S[c][u * W1 + a] + S[c][o * W1 + a];
                const n = q(3);
                return [q(0) / n, q(1) / n, q(2) / n];
            };
            return { L, glatt };
        };
        const A = tafel(pw, mw), B = tafel(pr, mr); // prettier-ignore
        let x0 = w, x1 = -1; // prettier-ignore
        for (let i = 0; i < N; i++) if (mw[i] && mr[i]) (x0 = Math.min(x0, i % w)), (x1 = Math.max(x1, i % w));
        if (x1 < 0) return { gesamt: null, drittel: [null, null, null], kontrast: null, kontrastDrittel: [null, null, null], n: 0, r };
        const d = [[], [], [], []], s = [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0]); // je Teil: n · ΣLw · ΣLw² · ΣLr · ΣLr²
        for (let y = 0; y < h; y++)
            for (let x = x0; x <= x1; x++) {
                const i = y * w + x;
                if (!mw[i] || !mr[i]) continue;
                const ga = A.glatt(x, y), gb = B.glatt(x, y), v = de00(ga, gb), k = Math.min(2, Math.floor(((x - x0) * 3) / (x1 - x0 + 1))); // prettier-ignore
                const ra = A.L[i] - ga[0], rb = B.L[i] - gb[0]; // das Korn: was die Glättung nahm
                for (const t of [3, k]) (d[t].push(v), (s[t][0] += 1), (s[t][1] += ra), (s[t][2] += ra * ra), (s[t][3] += rb), (s[t][4] += rb * rb)); // prettier-ignore
            }
        const median = (a) => (a.length ? +Float64Array.from(a).sort()[a.length >> 1].toFixed(1) : null);
        const sig = (n, a, b) => Math.sqrt(Math.max(0, b / n - (a / n) ** 2));
        const kon = (t) => (t[0] ? (sig(t[0], t[3], t[4]) > 0 ? +(sig(t[0], t[1], t[2]) / sig(t[0], t[3], t[4])).toFixed(2) : null) : null);
        return { gesamt: median(d[3]), drittel: [0, 1, 2].map((k) => median(d[k])), kontrast: kon(s[3]), kontrastDrittel: [0, 1, 2].map((k) => kon(s[k])), n: d[3].length, r }; // prettier-ignore
    };
    // (rein) WANN DER ABSTAND AM UMRISS EINGEPASST WIRD (A86; Strasdat, Montiel & Davison RSS 2010: monokular 7 Freiheitsgrade, der
    // Maßstab einer davon; Umeyama 1991): steht der Entwurf in Metern (Faktor ≤ 2), gilt 1 m = 1 m und nichts wird eingepasst (A71);
    // steht er in Einheiten, hat die Kiste keinen metrischen Anker — Richtung und Ziel der Bühne bleiben, der Abstand folgt dem Umriss
    const buehneEinpassen = (G, BM, BK) => !G && (!BM || !!(BK && BK.einheit));
    // (rein) B15d DIE KAMERA DER SEITE IN METERN (Hartley & Zisserman 2004 §6.2: Ort und Blick legen die Kamera bis auf ihr Bild fest):
    // Auge `o` und Ziel `zp` (m, Rahmen der Welt) → Richtung `az`/`el` (Grad, ab +z), Abstand `d` längs der Achse und Versatz `sx`/`sy`
    // in der Bildebene um die Mitte `C` des Werks (die Achsen der Kamera nach lookAt mit oben = +y)
    const kameraSeite = (o, zp, C) => {
        const u = [o[0] - zp[0], o[1] - zp[1], o[2] - zp[2]], n = Math.hypot(...u); // prettier-ignore
        if (!(n > 0)) return null;
        for (let i = 0; i < 3; i++) u[i] /= n;
        const rn = Math.hypot(u[2], u[0]), re = rn > 1e-9 ? [u[2] / rn, 0, -u[0] / rn] : [1, 0, 0]; // oben × u
        const ob = [u[1] * re[2] - u[2] * re[1], u[2] * re[0] - u[0] * re[2], u[0] * re[1] - u[1] * re[0]]; // u × re
        const w = [o[0] - C[0], o[1] - C[1], o[2] - C[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; // prettier-ignore
        return { az: (Math.atan2(u[0], u[2]) * 180) / Math.PI, el: (Math.asin(Math.max(-1, Math.min(1, u[1]))) * 180) / Math.PI, d: dot(w, u), sx: dot(w, re), sy: dot(w, ob) }; // prettier-ignore
    };
    // (rein, platz3 C294) DIE BÜHNE SCHLÄGT JEDE SICHT (Hartley & Zisserman 2004: die Kamera, die das Bild nahm, trägt Richtung, Höhe
    // und Öffnung — nur Abstand und Lage bleiben einzupassen): reicht der Halter eine Bühne, nennt dies die Felder, die ihr fehlen;
    // leer = sie steht, sonst hält der Bogen mit ihnen beim Namen und rät keine Sicht (der Rahmen = Motiv braucht keine)
    const buehneSichtFehlt = (b) => (!b || b.rahmen ? [] : ["az", "el", "fov"].filter((k) => !Number.isFinite(b[k])));
    // (rein, platz5 C8) NERV buehneZielHaelt — DIE SICHT ZIELT AUF DAS WERK (Hartley & Zisserman 2004 §6.2: die Hauptachse geht durch den
    // Punkt, auf den die Kamera zielt; im Entwurf ist das die Mitte seines Motivs): das Ziel der Sicht eines Entwurfs liegt in der Kugel
    // um die Kiste des Werks (Mitte, halbe Diagonale); sonst nennt er Ziel, Mitte und Abstand — die Lava zielte auf den Ursprung, das Werk
    // stand bei x = 3, im Rahmen stand das Lagerfeuer
    const buehneZielHaelt = (a) => {
        const k = a && a.kiste, z = k && k.ziel, m = k && k.werkMitte; // prettier-ignore
        if (!Array.isArray(z) || !Array.isArray(m) || !(k.werkHalb > 0)) return null;
        const d = Math.hypot(z[0] - m[0], z[1] - m[1], z[2] - m[2]), f = (v) => String(Math.round(v * 100) / 100).replace(".", ","); // prettier-ignore
        return d <= k.werkHalb ? null : `NERV buehneZielHaelt: das Ziel der Sicht (${z.map(f).join(" | ")}) liegt ${f(d)} m neben der Mitte der Kiste des Werks (${m.map(f).join(" | ")}), Schwelle die halbe Diagonale ${f(k.werkHalb)} m (Hartley & Zisserman 2004: die Hauptachse durch das Motiv) — Täter EINPASSEN Kamera der Seite, scripts/lib/referenz-bogen.cjs`; // prettier-ignore
    };
    // (rein) DER ANKER DER SICHT: die Mitte der Kiste des Entwurfs, die auf die Mitte der Kiste des Werks gelegt wird — nur, wo die Seite
    // ihr Werk nennt (`werk`); ohne Werk ist `mitte` die der ganzen Szene (moos: Stamm 3,2 m, Mitte z −0,96 m) → null, die Sicht bleibt
    const buehneAnker = (b) => (b && b.werk && Array.isArray(b.mitte) && b.mitte.length === 3 && b.mitte.every(Number.isFinite) ? b.mitte : null); // prettier-ignore
    return { lab, kameraSeite, buehneZielHaelt, buehneAnker, de00, otsu, flaeche, groesste, fuellen, oeffnen, segmentiere, deckung, deckungGestalt, feld, masse, vergleich, spektrumUeber, zweiwahl, hoehengleich, ausschnitt, gitter, buehneMass, buehneMassHaelt, maskeTraegtWerk, farbeJePunkt, buehneEinpassen, buehneSichtFehlt }; // prettier-ignore
}

// ── DAS WERK IN DER SZENE (läuft im Rahmen) — für jedes Studio gleich: `window.__g` (die Reihe goss es mit `--nach`), sonst die
// oberste Gruppe mit `userData.werk` (die Bühne der Hülle, huelle.js `B.werk`), sonst das Kind der Szene mit den meisten Dreiecken
// (kein Licht, kein flacher Boden) ──
function WERK_FINDEN(szene, T, nurG) {
    const tris = (o) => {
        let n = 0;
        o.traverse((m) => {
            if (!m.isMesh || !m.geometry || !m.visible) return;
            const g = m.geometry, c = g.index ? g.index.count : (g.attributes.position || {}).count || 0; // prettier-ignore
            n += ((m.isInstancedMesh ? m.count : 1) * c) / 3;
        });
        return n;
    };
    const g = window.__g;
    if (g && g.isObject3D && tris(g) > 0) return { obj: g, von: "window.__g" };
    // (platz5, C51) die Reihe goss mit `--nach`: ihr Werk ist window.__g, nie was die Szene sonst trägt (das Lagerfeuer der Bühne)
    if (nurG) return { obj: null, grund: "die Reihe goss mit --nach kein window.__g mit Dreiecken — kein fremdes Werk der Szene an seiner Stelle" }; // prettier-ignore
    let w = null;
    if (szene) szene.traverse((o) => !w && o !== szene && o.userData && o.userData.werk && (w = o));
    if (w && tris(w) > 0) return { obj: w, von: "userData.werk" };
    if (!szene) return { obj: null, grund: "die Seite nennt keine Szene (panorama().scene, Bühne .szene)" };
    let best = null, bn = 0; // prettier-ignore
    for (const c of szene.children) {
        if (c.isLight || c.isCamera) continue;
        const n = tris(c);
        if (!(n > bn)) continue;
        const s = new T.Box3().setFromObject(c).getSize(new T.Vector3());
        if (s.y < 0.02 * Math.max(s.x, s.z)) continue;
        (bn = n), (best = c);
    }
    return best ? { obj: best, von: `das größte Kind der Szene „${best.name || best.type}“ (${Math.round(bn)} Dreiecke)` } : { obj: null, grund: "die Szene trägt kein Werk — weder window.__g noch userData.werk noch ein Kind mit Dreiecken" }; // prettier-ignore
}

// ── EINPASSEN (läuft im Rahmen): die Referenz → ihr Umriss (im Rahmen `rahmen`), das Werk → sein Umriss (ein Klon, weiß auf schwarz, in
// einer eigenen Szene und einem eigenen Render-Ziel — das Studio sieht davon nichts); Suche über Richtung × Höhe, dann Brennweite, dann
// fein; zuletzt Maßstab (Abstand) und Lage (Verschiebung in der Bildebene) am Schwerpunkt. → { pose, deckung, deckungStudio, feld,
// masse, werkVon, ms } und `window.__studioRef[nr]` für ZEICHNEN ──
async function EINPASSEN(a, K, finde) {
    const t0 = performance.now();
    const S = window.__studio || {}, br = S.bruecke; // prettier-ignore
    const q = br && br.panorama ? await br.panorama() : null;
    const T = (q && q.THREE) || window.THREE;
    if (!q || !q.kamera || !T) return { fehlt: "die Brücke der Seite trägt kein panorama() mit Kamera — das Werk lässt sich nicht in die Sicht der Referenz stellen" }; // prettier-ignore
    const B = (S.buehnen || []).find((x) => x.renderer && x.renderer.domElement === (q.renderer || {}).domElement) || (S.buehnen || [])[0] || null;
    const R = B ? B.renderer : q.renderer;
    const W0 = finde((B && B.szene) || q.scene, T, !!a.nurG);
    if (!W0.obj) return { fehlt: W0.grund };
    const asp = q.kamera.aspect || innerWidth / innerHeight;
    // die Referenz: Bild → Rahmen (GrabCut) → Umriss → Ausschnitt im Seitenverhältnis der Kamera, 15 % Rand um den Umriss
    const s = atob(a.ref.b64), u = new Uint8Array(s.length); // prettier-ignore
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    const bm = await createImageBitmap(new Blob([u], { type: a.ref.art || "image/jpeg" }));
    const rr = a.rahmen || [0, 0, 1, 1];
    // der Ring um den Rahmen (GrabCut: außen ist Grund) — 10 % seiner Größe je Seite, so weit das Bild reicht
    const ex = 0.1 * (rr[2] - rr[0]) * bm.width, ey = 0.1 * (rr[3] - rr[1]) * bm.height; // prettier-ignore
    const rx = Math.max(0, rr[0] * bm.width - ex), ry = Math.max(0, rr[1] * bm.height - ey); // prettier-ignore
    const rw = Math.min(bm.width, rr[2] * bm.width + ex) - rx, rh = Math.min(bm.height, rr[3] * bm.height + ey) - ry; // prettier-ignore
    const sk = Math.min(1, 320 / Math.max(rw, rh));
    const cw = Math.max(16, Math.round(rw * sk)), ch = Math.max(16, Math.round(rh * sk)); // prettier-ignore
    const c0 = new OffscreenCanvas(cw, ch), g0 = c0.getContext("2d", { willReadFrequently: true }); // prettier-ignore
    g0.drawImage(bm, rx, ry, rw, rh, 0, 0, cw, ch);
    const innen = [Math.round(((rr[0] * bm.width - rx) / rw) * cw), Math.round(((rr[1] * bm.height - ry) / rh) * ch), Math.round(((rr[2] * bm.width - rx) / rw) * cw), Math.round(((rr[3] * bm.height - ry) / rh) * ch)]; // prettier-ignore
    // DIE MASKE DES ENTWURFS (platz2 A71; Friedman & Jones 2015, Cryptomatte: die Maske kommt aus dem Renderer, nie aus einer
    // Schwelle des Fotos): reicht der Halter `a.buehne.maskeB64` (maske.png aus `entwurf bild`, weiß = das Werk), ist sie der Umriss
    // der Referenz im selben Ausschnitt — GrabCut rät nur, wo kein Entwurf seine Maske trägt
    let m0 = null;
    if (a.buehne && a.buehne.maskeB64) {
        const sm = atob(a.buehne.maskeB64), um = new Uint8Array(sm.length); // prettier-ignore
        for (let i = 0; i < sm.length; i++) um[i] = sm.charCodeAt(i);
        const mb = await createImageBitmap(new Blob([um], { type: "image/png" }));
        // der Rahmen des Bilds → maske.png höhengleich (der Aufzug: bild.jpg 830 × 420, maske.png 1280 × 900 — fx ≠ fy zog die Maske)
        const [qx, qy, qw, qh] = K.hoehengleich(bm.width, bm.height, mb.width, mb.height, [rx, ry, rw, rh]);
        const cm = new OffscreenCanvas(cw, ch), gm = cm.getContext("2d", { willReadFrequently: true }); // prettier-ignore
        gm.drawImage(mb, qx, qy, qw, qh, 0, 0, cw, ch);
        const pm = gm.getImageData(0, 0, cw, ch).data;
        m0 = new Uint8Array(cw * ch);
        for (let i = 0; i < m0.length; i++) m0[i] = pm[i * 4] + pm[i * 4 + 1] + pm[i * 4 + 2] > 381 ? 1 : 0;
    }
    // RAHMEN = MOTIV (entwurf-saug rahmenMotiv): eine Bühne, deren Werk den Rahmen füllt (Shader jeden Pixel), hat den Rahmen zum Umriss
    if (!m0 && a.buehne && a.buehne.rahmen) m0 = new Uint8Array(cw * ch).fill(1);
    const umrissVon = m0 ? (a.buehne && a.buehne.rahmen ? "rahmen" : "maske.png") : "GrabCut";
    if (!m0) m0 = K.segmentiere(g0.getImageData(0, 0, cw, ch).data, cw, ch, innen);
    const F0 = K.flaeche(m0, cw, ch);
    // A89 DER GRUND DER GESCHLOSSENEN BÜHNE (Leser: STUDIO_POSE `buehne`): trägt der Entwurf statt des Himmels einen Grund aus Textur
    // oder Würfel (entwurf-saug buehneGlieder), steht hinter dem Werk das Foto selbst — das Raster der Zellen rechnet STUDIO_POSE aus der
    // Referenz im Ausschnitt (`__studioRef[nr]`: bild, ref, rahmen) mit der Zellgröße aus dem Zerstreuungskreis; die Kugel des Werks setzt
    // die Ferne der Bühne
    let grundBuehne = null;
    if (a.buehne && a.buehne.glieder && a.buehne.glieder.grund === "geschlossen" && m0.some((v) => !v)) {
        const kugel = new T.Box3().setFromObject(W0.obj).getBoundingSphere(new T.Sphere());
        grundBuehne = { nr: a.nr, mitte: kugel.center.toArray(), r: kugel.radius };
    }
    if (F0.n < 30) return { fehlt: `die Referenz zeigt im Rahmen keinen Umriss (${F0.n} Pixel) — \`--rahmen x0,y0,x1,y1\` um das Motiv legen` };
    const box0 = [rx + (F0.x0 / cw) * rw, ry + (F0.y0 / ch) * rh, rx + ((F0.x1 + 1) / cw) * rw, ry + ((F0.y1 + 1) / ch) * rh]; // prettier-ignore
    let aus = K.ausschnitt(bm.width, bm.height, asp, box0, false); // der Ausschnitt der Referenz in Pixeln des Bilds
    const gitter = (gw) => K.gitter(m0, cw, ch, [rx, ry, rw, rh], aus, gw, asp);
    const SW = 128, FW = 256; // Vielfache von 64: eine Zeile des Lesens = 256 Byte (WebGPU bytesPerRow)
    let RS = gitter(SW), RF = gitter(FW); // prettier-ignore
    // das Werk: ein Klon in eigener Szene (die Knochen bleiben die des Studios), weiß und beidseitig, auf schwarzem Grund
    const obj = W0.obj;
    obj.updateMatrixWorld(true);
    const klon = obj.clone(true);
    obj.matrixWorld.decompose(klon.position, klon.quaternion, klon.scale);
    const weiss = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
    // der Grund einer Bühne (`userData.grund`, entwurf-saug buehne: Boden, Krümel, Streu) ist nicht das Ding — er fällt aus dem Umriss
    const grund = [];
    klon.traverse((o) => (o.userData && o.userData.grund ? grund.push(o) : o.isMesh && (o.material = weiss)));
    for (const o of grund) o.removeFromParent();
    const szene = new T.Scene();
    szene.background = new T.Color(0x000000);
    szene.add(klon);
    szene.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(klon);
    const C = box.getCenter(new T.Vector3()), rad = Math.max(1e-3, box.getSize(new T.Vector3()).length() / 2); // prettier-ignore
    const kam = new T.PerspectiveCamera(30, asp, rad * 0.01, rad * 400);
    // VORN UND HINTEN (werk30, Fund bf5dc9783e: der weiße Umriss des Wolfs von hinten deckte die Referenz schräg von vorn zu 60 % — ein
    // Umriss aus der Gegenrichtung ist fast sein Spiegelbild): die Schauseite des Werks ist +z in seinem Rahmen (huelle `studio`: `schau`
    // ab +z, Vorgabe 0 — der Gang läuft nach +z), sein Kopf der vorderste Punkt auf einem Viertel der Höhe über der Mitte. Nennt die Reihe
    // den Kopf im Foto (`--kopf x,y`), muss der Kopf des Werks auf derselben Seite seines Umrisses liegen; sonst gilt die Vorgabe der
    // Fotografen und der Hülle: die Kamera sieht die Schauseite oder die Flanke (≤ 105° aus der Schauseite), nie den Rücken
    // (pose1: ein Werk, dessen Schauseite nicht +z ist, nennt sie als `userData.schau` — Azimut ab +z wie huelle `studio` o.schau;
    // der Wagen der Garage fährt nach +x, sein Blick der Referenz stand sonst um 90° verdreht: das Heck statt der Flanke)
    const schau = Number((obj.userData || {}).schau) || 0;
    const vorn = new T.Vector3(Math.sin(schau), 0, Math.cos(schau)).applyQuaternion(klon.quaternion).setY(0);
    if (vorn.lengthSq() < 1e-6) vorn.set(0, 0, 1);
    vorn.normalize();
    const gr = box.getSize(new T.Vector3());
    const kopfPunkt = C.clone().addScaledVector(vorn, (Math.abs(vorn.x) * gr.x + Math.abs(vorn.z) * gr.z) / 2).add(new T.Vector3(0, gr.y * 0.25, 0)); // prettier-ignore
    const seiteVon = (az) => Math.sin((az * Math.PI) / 180) * vorn.x + Math.cos((az * Math.PI) / 180) * vorn.z; // 1 = von vorn, −1 = von hinten
    const kopfWerk = () => kopfPunkt.clone().project(kam).x - C.clone().project(kam).x; // der Kopf links (−) oder rechts (+) der Mitte, im Bild
    const ziele = {};
    const Ziel = R.isWebGPURenderer || R.backend ? T.RenderTarget : T.WebGLRenderTarget || T.RenderTarget;
    const ziel = (w, h) => ziele[w] || (ziele[w] = new Ziel(w, h));
    const stelle = (az, el, fov, d, sx = 0, sy = 0) => {
        const A = (az * Math.PI) / 180, E = (Math.min(90, el) * Math.PI) / 180; // prettier-ignore
        kam.fov = fov;
        // (C34) das Luftbild: senkrecht von oben ist die Lotrechte kein Oben des Bilds mehr — oben ist die Richtung vom Werk weg (az 0 = Norden −z),
        // stetig mit dem Schrägblick; sonst entartet lookAt bei el 90 (Meteor Crater, Orthofoto National Map)
        if (el > 85) kam.up.set(-Math.sin(A), 0, -Math.cos(A));
        else kam.up.set(0, 1, 0);
        kam.position.set(C.x + d * Math.cos(E) * Math.sin(A), C.y + d * Math.sin(E), C.z + d * Math.cos(E) * Math.cos(A));
        kam.lookAt(C);
        kam.updateMatrixWorld(true);
        const re = new T.Vector3(1, 0, 0).applyQuaternion(kam.quaternion), ob = new T.Vector3(0, 1, 0).applyQuaternion(kam.quaternion); // prettier-ignore
        const v = re.multiplyScalar(sx).add(ob.multiplyScalar(sy));
        kam.position.add(v);
        kam.updateProjectionMatrix();
        kam.updateMatrixWorld(true);
        return { ort: kam.position.toArray(), ziel: C.clone().add(v).toArray(), fov };
    };
    let kippen = null; // liest das Render-Ziel von unten (WebGL) oder von oben (WebGPU)? — einmal geeicht
    const maske = async (w, schwelle = 96) => {
        const h = Math.max(8, Math.round(w / asp)), rt = ziel(w, h); // prettier-ignore
        if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
        const vor = R.getRenderTarget();
        R.setRenderTarget(rt);
        R.render(szene, kam);
        R.setRenderTarget(vor);
        const px = R.readRenderTargetPixelsAsync ? await R.readRenderTargetPixelsAsync(rt, 0, 0, w, h) : (() => { const b = new Uint8Array(w * h * 4); R.readRenderTargetPixels(rt, 0, 0, w, h, b); return b; })(); // prettier-ignore
        const zeile = Math.round(px.length / h / 4); // die Zeile des Lesens (WebGPU rundet sie auf 256 Byte)
        const m = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[(kippen ? h - 1 - y : y) * w + x] = px[4 * (y * zeile + x)] > schwelle ? 1 : 0; // prettier-ignore
        return { m, w, h };
    };
    const abstand = (fov) => (rad / Math.sin(((fov / 2) * Math.PI) / 180)) * 1.05;
    // die Eichung: das Werk oben im Bild (Ziel unter die Mitte) — liegt sein Schwerpunkt im Feld unten, liest das Ziel von unten
    {
        stelle(0, 10, 30, abstand(30), 0, -rad * 0.5);
        kippen = false;
        const e = await maske(64);
        kippen = K.flaeche(e.m, e.w, e.h).cy > e.h / 2;
    }
    const note = async (az, el, fov) => {
        stelle(az, el, fov, abstand(fov));
        const kw = kopfWerk();
        return { d: K.deckungGestalt(RS.m, RS.w, RS.h, (await maske(SW)).m, SW, RS.h), ok: passt(az, kw), kw };
    };
    // DIE GEMERKTE SICHT (werk30): reicht der Halter die Sicht aus dem Gedächtnis (`a.sicht`: Richtung, Höhe, Brennweite, Abstand und
    // Lage in Metern um die Mitte des Werks), steht die Kamera dort — keine Suche, kein Einpassen von Maßstab und Lage: zwei Züge
    // vergleichen gleich mit gleich (fell2 8.12.: die Suche sprang zwischen zwei Zügen 210° → 75°, ΔE00 und Umriss verloren den Sinn)
    const buFehlt = a.buehne ? K.buehneSichtFehlt(a.buehne) : [];
    if (buFehlt.length) return { fehlt: `SICHT DER BÜHNE fehlt: ${buFehlt.join(" · ")} — die Bühne des Entwurfs trägt die Kamera des Fotos nicht, der Bogen hält statt eine Sicht zu raten (\`werkbank.cjs entwurf bild <g>\` legt Foto, Maske und Bühne in einem Zug)` }; // prettier-ignore
    // die Bühne des Entwurfs schlägt jede gemerkte Sicht (sie merkt sich nie — sie steht in seinem Quelltext)
    const buSteht = !!a.buehne && !K.buehneSichtFehlt({ ...a.buehne, rahmen: null }).length;
    let G = !buSteht && a.sicht && [a.sicht.az, a.sicht.el, a.sicht.fov, a.sicht.d, a.sicht.sx, a.sicht.sy].every(Number.isFinite) ? a.sicht : null; // prettier-ignore
    // die Suche nimmt nur Sichten, die die Seite der Referenz zeigen; findet sie keine, nimmt sie die beste und sagt es (`seite.ok` false)
    // je Seite des Kopfs im Bild (links · rechts der Mitte) die beste Note: ohne `--kopf` ist die Seite nur entschieden, wenn der Umriss
    // eine Seite um SEITE_ABSTAND vorzieht — sonst ist sie ein Spiegel-Raten (der Wolf schräg von vorn: Kopf rechts 0,60 ↔ links ≈ gleich)
    let best = { d: -1 }, alle = { d: -1 }; // prettier-ignore
    const jeSeite = { links: -1, rechts: -1 };
    const nimm = (r, neu) => {
        if (r.d > alle.d) alle = { ...neu, d: r.d, ok: r.ok };
        if (r.ok) jeSeite[r.kw < 0 ? "links" : "rechts"] = Math.max(jeSeite[r.kw < 0 ? "links" : "rechts"], r.d);
        if (r.ok && r.d > best.d) best = { ...neu, d: r.d, ok: true };
    };
    // DER BLICK DER REFERENZ (pose1 8.12., die Spalte `blick` ihres INDEX, scripts/lib/referenz.cjs `poseLesen`): trägt die Referenz,
    // aus welcher Richtung (um die Schauseite des Werks, 0 = vorn, 270 = Schauseite im Bild rechts) und Höhe sie aufgenommen ist, sucht
    // der Umriss nur im Band BLICK_BAND um sie (±20° Richtung, ±4° Höhe: ein Blick, von Hand aus Fluchten und Horizont gelesen) — die Seite ist entschieden, der Rücken und die Vogelschau fallen (Rostwagen vorher 330°/25°,
    // die Torscheune 7,5°/49°: Umriss-Treffer von oben und hinten, die das Foto nie zeigte)
    const vornAz = (Math.atan2(vorn.x, vorn.z) * 180) / Math.PI;
    // (pose2) ein geschätzter Blick trägt die Höhe aus dem Horizont, die Seite um das Motiv nicht (az ?): er engt nur die Höhe ein
    const BL = a.blick && Number.isFinite(a.blick.el) ? a.blick : null;
    const BLaz = BL && Number.isFinite(BL.az);
    const BLICK_BAND = { az: 20, el: 4 };
    const imBand = (az, el) => !BL || ((!BLaz || Math.abs(((((az - vornAz - BL.az) % 360) + 540) % 360) - 180) <= BLICK_BAND.az + 1e-6) && Math.abs(el - BL.el) <= BLICK_BAND.el + 1e-6); // prettier-ignore
    if (G && !imBand(G.az, G.el)) G = null; // eine gemerkte Sicht außerhalb des Blicks der Referenz gilt nicht — gesucht wird neu
    // DIE BÜHNE DES ENTWURFS (platz3 A71; Hartley & Zisserman 2004: die Kamera hat 11 Freiheitsgrade — Richtung, Höhe und Brennweite stehen
    // im Quelltext des Entwurfs, es bleiben Abstand und Lage): reicht der Halter `a.buehne` (entwurf-saug.cjs buehneSicht), steht die
    // Richtung ohne Suche, eingepasst werden nur Abstand und Lage (3 Bilder statt ≈ 100)
    // die Richtung des Entwurfs zählt ab SEINER Schauseite +z (huelle `studio`), die des Werks ab `vornAz` — der Wagen der Garage fährt
    // nach +x: ohne die Drehung stand das Motorrad gespiegelt, die rechte Flanke statt der linken (A71, Zug 2: Umriss 61 %)
    const BU = buSteht ? { ...a.buehne, az: vornAz + a.buehne.az } : null; // prettier-ignore
    // steht die Kamera 1 m = 1 m in der Bühne (`abstand`), liegt die Referenz höhengleich im Feld des Werks (K.ausschnitt)
    if (BU && BU.abstand > 0) {
        aus = K.ausschnitt(bm.width, bm.height, asp, box0, true);
        RS = gitter(SW);
        RF = gitter(FW);
    }
    // der Kopf im Foto (`a.kopf` in Bruchteilen des Bilds) → links (−) oder rechts (+) der Mitte des Umrisses der Referenz, im Maß der Breite
    const RSF = K.flaeche(RS.m, RS.w, RS.h);
    const kopfRef = a.kopf ? (((a.kopf[0] * bm.width - aus[0]) / aus[2]) * RS.w - RSF.cx) / (RS.w / 2) : null;
    const passt = (az, kw) => (kopfRef == null ? seiteVon(az) >= -0.26 : (Math.abs(kopfRef) < 0.08 && Math.abs(kw) < 0.08) || Math.sign(kopfRef) === Math.sign(kw)); // prettier-ignore
    // DER BODEN AUS AUGENHÖHE (platz6 C51): ein flaches Werk (Höhe < 2 % seiner Weite: ein Beet, ein Teppich) hat keinen Umriss — die
    // Suche stellte das Moos-Beet aus 17 m UNTER seiner Fläche. Die Referenz eines Bodens ist aus Augenhöhe aufgenommen: die Kamera
    // steht AUGE_M über der Mitte, geneigt um die Höhe des Blicks der Referenz (DIN 33402-2 2005: Augenhöhe stehend P50 1,51–1,63 m)
    const AUGE_M = 1.6;
    if (!G && !BU && gr.y < 0.02 * Math.max(gr.x, gr.z)) { const el = Math.max(6, BL ? BL.el : 12); G = { az: vornAz + (BLaz ? BL.az : 0), el, fov: (BL && BL.fov) || 60, d: AUGE_M / Math.sin((el * Math.PI) / 180), sx: 0, sy: 0 }; } // prettier-ignore
    const fest = G || BU;
    if (fest) best = { ...(await note(fest.az, fest.el, fest.fov)), az: fest.az, el: fest.el, fov: fest.fov };
    if (!fest && BL && !BLaz) for (const del of [-BLICK_BAND.el, 0, BLICK_BAND.el]) for (let az = 0; az < 360; az += 15) { const el = Math.max(-10, BL.el + del); nimm(await note(az, el, BL.fov || 30), { az, el, fov: BL.fov || 30 }); } // prettier-ignore
    if (!fest && BLaz) for (const del of [-BLICK_BAND.el, 0, BLICK_BAND.el]) for (let daz = -BLICK_BAND.az; daz <= BLICK_BAND.az; daz += 5) { const az = vornAz + BL.az + daz, el = Math.max(-10, BL.el + del), r = await note(az, el, BL.fov || 30); nimm({ ...r, ok: true }, { az, el, fov: BL.fov || 30 }); } // prettier-ignore
    if (!fest && !BL) for (const el of [0, 12, 25, 40]) for (let az = 0; az < 360; az += 15) nimm(await note(az, el, 30), { az, el, fov: 30 }); // prettier-ignore
    if (!fest && best.d < 0) best = alle;
    if (!fest && !(BL && BL.fov)) for (const fov of [12, 20, 45, 60]) { const r = await note(best.az, best.el, fov); if (r.d > best.d && r.ok >= best.ok) best = { ...best, d: r.d, fov }; } // prettier-ignore
    if (!fest) for (const daz of [-10, -5, -2.5, 2.5, 5, 10]) { if (!imBand(best.az + daz, best.el)) continue; const r = await note(best.az + daz, best.el, best.fov); if (r.d > best.d && r.ok >= best.ok) best = { ...best, d: r.d, az: best.az + daz }; } // prettier-ignore
    if (!fest) for (const del of [-6, -3, 3, 6]) { if (!imBand(best.az, best.el + del)) continue; const r = await note(best.az, best.el + del, best.fov); if (r.d > best.d && r.ok >= best.ok) best = { ...best, d: r.d, el: best.el + del }; } // prettier-ignore
    const SEITE_ABSTAND = 0.05; // so viel Note trennt die Seiten, bevor der Umriss allein entscheidet (Rauschen zweier gleicher Züge ≤ 0,01)
    const entschieden = !!fest || !!BLaz || kopfRef != null || Math.abs(jeSeite.links - jeSeite.rechts) >= SEITE_ABSTAND;
    const seite = { vorn: +seiteVon(best.az).toFixed(2), kopf: kopfRef == null ? null : +kopfRef.toFixed(2), ok: !!best.ok, entschieden, jeSeite: { links: +jeSeite.links.toFixed(2), rechts: +jeSeite.rechts.toFixed(2) }, besterUmriss: alle.d > best.d + 0.005 ? { az: alle.az, d: +alle.d.toFixed(2) } : null }; // prettier-ignore
    // Maßstab und Lage: der Abstand nach der Wurzel des Flächenverhältnisses, die Verschiebung nach dem Abstand der Schwerpunkte
    const ref = K.flaeche(RF.m, RF.w, RF.h);
    let d = G ? G.d : abstand(best.fov), sx = G ? G.sx : 0, sy = G ? G.sy : 0, pose = null; // prettier-ignore
    // DIE BÜHNE IN METERN (Koordinator 12.12., A71): trägt die Bühne des Entwurfs Abstand und Ziel, steht die Kamera 1 m = 1 m dort, wo
    // sie im Entwurf steht — um den Fuß des Werks, nie nach dem Flächenverhältnis der Masken eingepasst. Die Maske von bild.jpg nahm den
    // hellen Boden der Bühne als Gestalt (Motorrad: „1 m Entwurf = 0,29 m Werk“, das Vorderrad füllte das Bild und trug 65 % Umriss);
    // was jetzt neben dem Entwurf anders steht, IST der Unterschied der Gestalt
    // A86: 1 m = 1 m gilt nur, wo der Entwurf in Metern steht — K.buehneMass liest die Kiste des Motivs gegen die des Werks, Abstand und
    // Ziel gehen mit k (die Kiste des Werks in der Bildebene: Box3 auf die Achsen der Kamera gelegt)
    const BM = !!BU && BU.abstand > 0;
    // B15d DIE KAMERA DER SEITE IN METERN (Hartley & Zisserman 2004: 11 Freiheitsgrade, der Maßstab steht, wo die Seite ihre Einheit nennt):
    // trägt die Bühne `kamera.ort`/`ziel` in Metern (`einheit` der Seite), steht das Auge dort im Rahmen des Werks — Abstand und Ziel
    // der Bühne zielen auf die Mitte der GANZEN Szene (moos: Stamm 3,2 m, Mitte z −0,96 m), eine vom Rahmen beschnittene Maske ist nie
    // ein Anker des Maßstabs (moos: das Auge stand 37 statt 21 cm vor dem Fels, Sand und Horizont im Bild)
    const KS = BM && BU.einheit > 0 && BU.kamera && [BU.kamera.ort, BU.kamera.ziel].every((p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)) ? BU.kamera : null; // prettier-ignore
    let BK = null;
    if (KS) {
        // DIE KISTE DES WERKS IST DER ANKER (platz5 C8, Koordinator 15.12.: die Sicht der Lava zielte auf den Ursprung, dort stand das
        // Lagerfeuer — ΔE00 14 mit, 24 ohne): die Mitte der Kiste des Entwurfs (`mitte`) liegt auf der Mitte C der Kiste des Werks, Auge
        // und Ziel gehen mit — ein Werk, dessen Netz in Weltkoordinaten steht (Gruppe am Ursprung, Zehe bei x = 3), trägt die Sicht mit;
        // nennt die Bühne keine Mitte, bleibt der Rahmen der Gruppe, und der Nerv buehneZielHaelt nennt ein Ziel neben dem Werk. Die Mitte
        // ankert nur, wo die Seite ihr Werk nennt (`werk`): sonst ist sie die der GANZEN Szene (moos: Stamm und Fels, Mitte z −0,96 m) —
        // ihr Anker schob das Auge 30 cm vom Polster, UMRISS 73 → 8 % (platz4 Zug 46–49, Koordinator 15.12.)
        const mA = K.buehneAnker(BU), mE = mA && new T.Vector3(...mA); // prettier-ignore
        const dW = mE ? C.clone().sub(mE.applyMatrix4(klon.matrixWorld)) : new T.Vector3();
        const o = new T.Vector3(...KS.ort).applyMatrix4(klon.matrixWorld).add(dW), zp = new T.Vector3(...KS.ziel).applyMatrix4(klon.matrixWorld).add(dW); // prettier-ignore
        const ks = K.kameraSeite(o.toArray(), zp.toArray(), C.toArray());
        [best.az, best.el, d, sx, sy] = [ks.az, ks.el, ks.d, ks.sx, ks.sy];
        stelle(best.az, best.el, best.fov, d, sx, sy);
        const ob = new T.Vector3(0, 1, 0).applyQuaternion(kam.quaternion), quer = (v) => Math.abs(v.x) * gr.x + Math.abs(v.y) * gr.y + Math.abs(v.z) * gr.z; // prettier-ignore
        const um = Array.isArray(BU.umriss) && BU.umriss.length === 4 ? BU.umriss : null, hw = quer(ob), aw = d > 0 ? hw / (2 * d * Math.tan((best.fov * Math.PI) / 360)) : null; // prettier-ignore
        // die beschnittene Maske und das Werk enden beide am Rahmen: der Anteil der Bildhöhe ist dort höchstens 1
        BK = { k: 1, einheit: false, von: "Kamera der Seite in Metern", r: 1, entwurf: null, werk: null, kamera: true, hoeheWerk: hw, anteilWerk: aw == null ? null : BU.maskeGanz ? aw : Math.min(1, aw), anteilEntwurf: um ? um[3] - um[1] : null }; // prettier-ignore
    } else if (BM) {
        stelle(best.az, best.el, best.fov, BU.abstand, 0, 0);
        const re = new T.Vector3(1, 0, 0).applyQuaternion(kam.quaternion), ob = new T.Vector3(0, 1, 0).applyQuaternion(kam.quaternion), vor = new T.Vector3(0, 0, -1).applyQuaternion(kam.quaternion); // prettier-ignore
        const quer = (v) => Math.abs(v.x) * gr.x + Math.abs(v.y) * gr.y + Math.abs(v.z) * gr.z;
        BK = K.buehneMass({ werk: BU.werk, groesse: BU.groesse, umriss: BU.umriss, abstand: BU.abstand, fov: BU.fov, aspect: BU.aspect }, { raum: [gr.x, gr.y, gr.z], bild: [quer(re), quer(ob)] }); // prettier-ignore
        const k = BK.k, zl = (Array.isArray(BU.ziel) ? BU.ziel : [0, 0, 0]).map((v) => v * k), vz = (vornAz * Math.PI) / 180; // prettier-ignore
        const dv = new T.Vector3(zl[0] * Math.cos(vz) + zl[2] * Math.sin(vz), box.min.y + zl[1] - C.y, -zl[0] * Math.sin(vz) + zl[2] * Math.cos(vz));
        sx = dv.dot(re);
        sy = dv.dot(ob);
        d = BU.abstand * k - dv.dot(vor);
        const u = Array.isArray(BU.umriss) && BU.umriss.length === 4 ? BU.umriss : null;
        BK.hoeheWerk = quer(ob);
        Object.assign(BK, { anteilWerk: d > 0 ? BK.hoeheWerk / (2 * d * Math.tan((best.fov * Math.PI) / 360)) : null, anteilEntwurf: u ? u[3] - u[1] : null }); // prettier-ignore
    }
    const d0 = d, einpassen = K.buehneEinpassen(G, BM, BK);
    for (let n = 0; n < (einpassen ? 3 : 0); n++) {
        pose = stelle(best.az, best.el, best.fov, d, sx, sy);
        const W = K.flaeche((await maske(FW)).m, FW, RF.h);
        if (!W.n) break;
        d /= Math.sqrt(ref.n / W.n);
        const proPx = (2 * d * Math.tan(((best.fov / 2) * Math.PI) / 180)) / RF.h;
        const k = Math.sqrt(ref.n / W.n);
        sx -= (ref.cx - (FW / 2 + (W.cx - FW / 2) * k)) * proPx;
        sy += (ref.cy - (RF.h / 2 + (W.cy - RF.h / 2) * k)) * proPx;
    }
    // der eingepasste Abstand trägt das Maß der Einheit: k wächst mit d (Bildgröße ∝ Größe / Abstand), der Nerv liest den neuen Anteil
    if (BM && einpassen && d0 > 0 && d > 0) {
        BK.eingepasst = d / d0;
        BK.k *= BK.eingepasst;
        BK.anteilWerk = BK.hoeheWerk / (2 * d * Math.tan((best.fov * Math.PI) / 360));
    }
    pose = stelle(best.az, best.el, best.fov, d, sx, sy);
    const WF = await maske(FW);
    // DER STOFF GEGEN DEN STOFF (platz7 C51, `--stoff x0,y0,x1,y1`): ein Teppich im Foto ist kein Umriss — die Farbe misst das Rechteck
    // auf dem Stoff im Foto gegen die Pixel des Werks, deren Stoff-Gewicht je Vertex (`aStoff`, 0 … 1) die Schwelle 0,9 trägt (geschlossen
    // wie `__bodenMoos.stand().geschlossen`); die Erde zwischen den Flecken fällt aus beiden Mitteln (geograph 3694361: ΔE00 21,6 Bild gegen
    // Bild mischte Erde und Moos)
    let stoff = null;
    if (a.stoff) {
        const st = a.stoff, sw = Math.max(8, Math.round((st[2] - st[0]) * bm.width)), sh = Math.max(8, Math.round((st[3] - st[1]) * bm.height)); // prettier-ignore
        const k = Math.min(1, 256 / Math.max(sw, sh)), cw2 = Math.max(4, Math.round(sw * k)), ch2 = Math.max(4, Math.round(sh * k)); // prettier-ignore
        const g2 = new OffscreenCanvas(cw2, ch2).getContext("2d", { willReadFrequently: true });
        g2.drawImage(bm, st[0] * bm.width, st[1] * bm.height, sw, sh, 0, 0, cw2, ch2);
        const px = g2.getImageData(0, 0, cw2, ch2).data, s = [0, 0, 0], foto = new Float32Array(3 * cw2 * ch2); // prettier-ignore
        for (let i = 0; i < cw2 * ch2; i++) K.lab(px[4 * i], px[4 * i + 1], px[4 * i + 2]).forEach((v, c) => ((s[c] += v), (foto[3 * i + c] = v))); // prettier-ignore
        const schwarz = new T.MeshBasicMaterial({ color: 0x000000, side: T.DoubleSide }), mats = [], alt = []; // prettier-ignore
        let traeger = 0;
        klon.traverse((o) => {
            if (!o.isMesh) return;
            alt.push([o, o.geometry, o.material]);
            const ga = o.geometry && o.geometry.attributes.aStoff;
            if (!ga) return void (o.material = schwarz);
            const g = new T.BufferGeometry();
            g.setAttribute("position", o.geometry.attributes.position);
            if (o.geometry.index) g.setIndex(o.geometry.index);
            const c = new Float32Array(3 * ga.count);
            for (let i = 0; i < ga.count; i++) c.fill(Math.min(1, Math.max(0, ga.getX(i))), 3 * i, 3 * i + 3);
            g.setAttribute("color", new T.BufferAttribute(c, 3));
            const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
            mats.push(m, g);
            (o.geometry = g), (o.material = m), traeger++;
        });
        const SM = traeger ? await maske(FW, 230) : null;
        alt.forEach(([o, g, m]) => ((o.geometry = g), (o.material = m)));
        mats.forEach((m) => m.dispose());
        schwarz.dispose();
        stoff = { ref: s.map((v) => v / (cw2 * ch2)), maske: SM && SM.m, traeger, foto, fw: cw2, fh: ch2 };
    }
    // vorher: die Kamera des Studios, Gestalt gegen Gestalt (Maßstab und Lage angeglichen) — so liest der Macher, wie weit seine Sicht trägt
    q.kamera.updateMatrixWorld(true);
    q.kamera.matrixWorld.decompose(kam.position, kam.quaternion, kam.scale);
    Object.assign(kam, { fov: q.kamera.fov || 35, near: q.kamera.near, far: q.kamera.far, aspect: asp });
    kam.updateProjectionMatrix();
    kam.updateMatrixWorld(true);
    const WS = await maske(SW);
    const deckungStudio = K.deckungGestalt(RS.m, RS.w, RS.h, WS.m, SW, RS.h);
    const deckung = K.deckung(RF.m, WF.m);
    const feld = K.feld(RF.m, WF.m, FW, RF.h);
    const masse = K.vergleich(K.masse(WF.m, FW, RF.h), K.masse(RF.m, FW, RF.h));
    for (const k of Object.keys(ziele)) ziele[k].dispose();
    weiss.dispose();
    // die Referenz im Ausschnitt, in voller Größe der Leinwand des Studios (für den Bogen)
    const L = R.domElement, rc = new OffscreenCanvas(L.width || 960, L.height || Math.round(960 / asp)); // prettier-ignore
    const rg = rc.getContext("2d");
    rg.fillStyle = "#000";
    rg.fillRect(0, 0, rc.width, rc.height);
    rg.drawImage(bm, aus[0], aus[1], aus[2], aus[3], 0, 0, rc.width, rc.height);
    // A78 DAS FOTO IM LICHT DER WELT (`<foto>-welt.png`, dieselbe Kamera, Fenster der Maske): derselbe Ausschnitt, höhengleich wie die Maske
    // — gegen dieses Bild misst ZEICHNEN Farbe und L*, das Foto der Seite bleibt die Stütze der Glieder (fotoL)
    let rw_ = null;
    if (a.buehne && a.buehne.weltB64) {
        const sw = atob(a.buehne.weltB64), uw = new Uint8Array(sw.length); // prettier-ignore
        for (let i = 0; i < sw.length; i++) uw[i] = sw.charCodeAt(i);
        const wb = await createImageBitmap(new Blob([uw], { type: "image/png" }));
        const [wx, wy, ww, wh] = K.hoehengleich(bm.width, bm.height, wb.width, wb.height, aus);
        rw_ = new OffscreenCanvas(rc.width, rc.height);
        const wg = rw_.getContext("2d");
        wg.fillStyle = "#000";
        wg.fillRect(0, 0, rc.width, rc.height);
        wg.drawImage(wb, wx, wy, ww, wh, 0, 0, rc.width, rc.height);
    }
    // A89 der Rahmen des Fotos im Ausschnitt (Bruchteile der Leinwand): ausserhalb steht das Schwarz der Fuellung, nie der Grund
    const rahmen = [Math.max(0, -aus[0] / aus[2]), Math.max(0, -aus[1] / aus[3]), Math.min(1, (bm.width - aus[0]) / aus[2]), Math.min(1, (bm.height - aus[1]) / aus[3])]; // prettier-ignore
    (window.__studioRef = window.__studioRef || {})[a.nr] = { ref: RF.m, werk: WF.m, w: FW, h: RF.h, bild: rc, bildWelt: rw_, feld, stoff, rahmen }; // prettier-ignore
    const r2 = (v) => +v.toFixed(2);
    return {
        pose: { ...pose, az: r2(((best.az % 360) + 360) % 360), el: r2(best.el), fov: best.fov, ort: pose.ort.map(r2), ziel: pose.ziel.map(r2), zumWerk: r2((((best.az - vornAz) % 360) + 360) % 360) }, // prettier-ignore
        blick: BL ? { az: BL.az, el: BL.el, fov: BL.fov == null ? null : BL.fov } : null,
        sicht: { az: best.az, el: best.el, fov: best.fov, d: +d.toFixed(4), sx: +sx.toFixed(4), sy: +sy.toFixed(4) },
        gemerkt: !!G,
        // die Bühne des Entwurfs trug die Sicht: ihr Name und das Maß (1 m des Entwurfs = d / Abstand der Bühne m im Werk)
        ausEntwurf: BU ? { gegenstand: BU.gegenstand || null, mass: BK ? +BK.k.toPrecision(3) : null, kiste: BK && { k: +BK.k.toPrecision(3), einheit: BK.einheit, von: BK.von, kamera: !!BK.kamera, eingepasst: BK.eingepasst > 0 ? +BK.eingepasst.toFixed(2) : null, r: BK.r == null ? null : +BK.r.toPrecision(3), entwurf: BK.entwurf && BK.entwurf.map((v) => +v.toPrecision(3)), werk: BK.werk && BK.werk.map((v) => +v.toPrecision(3)), anteilWerk: BK.anteilWerk == null ? null : +BK.anteilWerk.toFixed(4), anteilEntwurf: BK.anteilEntwurf == null ? null : +BK.anteilEntwurf.toFixed(4), ziel: BK.kamera ? pose.ziel.map((v) => +v.toFixed(3)) : null, werkMitte: C.toArray().map((v) => +v.toFixed(3)), werkHalb: +(gr.length() / 2).toFixed(3) }, luecken: BU.luecken || [], anteil: BU.lichtAnteil || null, welt: rw_ ? String(BU.welt || "").replace(/\\/g, "/").split("/").pop() : null, weltAus: BU.weltAus || [] } : null, // prettier-ignore
        seite,
        // ins Gedächtnis nur eine Sicht der richtigen Seite mit tragender Deckung (die Note der Gestalt ≥ SICHT_DECKUNG_MIN); die Bühne
        // eines Entwurfs merkt sich nie — sie steht in seinem Quelltext
        merkbar: !BU && seite.ok && seite.entschieden && best.d >= a.deckungMin,
        deckung: r2(deckung),
        deckungStudio: r2(deckungStudio),
        deckungGestalt: r2(best.d),
        feld: feld && { name: feld.name, anteil: r2(feld.anteil), fehlt: feld.fehlt, zuviel: feld.zuviel, kasten: feld.kasten.map(r2) },
        masse: masse && { streckung: masse.streckung.map(r2), ober: { d: r2(masse.ober.d), bei: masse.ober.bei }, fuell: { d: r2(masse.fuell.d), bei: masse.fuell.bei } }, // prettier-ignore
        werkVon: W0.von,
        umrissRef: ref.n,
        umrissVon,
        ...(grundBuehne ? { grundBuehne } : {}),
        ms: Math.round(performance.now() - t0),
    };
}

// ── ZEICHNEN (läuft im Rahmen, nach STUDIO_POSE `merke: eingepasst-<nr>`): die Farbe (ΔE00 im Umriss, gesamt und je Drittel) und die
// zwei Zellen des Bogens — das Werk in der eingepassten Sicht mit dem Umriss der Referenz (türkis), die Referenz im selben Ausschnitt
// mit dem Umriss des Werks (orange), in beiden das Feld der größten Abweichung rot ──
function ZEICHNEN(a, K) {
    // `unter`: die Zelle desselben Werks unter einem anderen Licht (`eingepasst-<nr>-<unter>`, BUEHNE_LICHT) — die Referenz-Zelle steht schon
    const schl = `eingepasst-${a.nr}${a.unter ? "-" + a.unter : ""}`;
    const Z = (window.__studioRef || {})[a.nr], sicht = (window.__studioSicht || {})[schl]; // prettier-ignore
    if (!Z || !sicht) return { fehlt: "die eingepasste Sicht fehlt in der Seite" };
    const { w, h } = Z;
    const lies = (bild) => {
        const c = new OffscreenCanvas(w, h), g = c.getContext("2d", { willReadFrequently: true }); // prettier-ignore
        g.imageSmoothingQuality = "high";
        g.drawImage(bild, 0, 0, w, h);
        return g.getImageData(0, 0, w, h).data;
    };
    const mittel = (px, m, x0, x1) => {
        const s = [0, 0, 0];
        let n = 0;
        for (let y = 0; y < h; y++)
            for (let x = x0; x < x1; x++) {
                const i = y * w + x;
                if (!m[i]) continue;
                const l = K.lab(px[4 * i], px[4 * i + 1], px[4 * i + 2]);
                (s[0] += l[0]), (s[1] += l[1]), (s[2] += l[2]), n++;
            }
        return n ? s.map((v) => v / n) : null;
    };
    // A78 Farbe und L* gegen das Foto im Licht der Welt, wo es liegt; das L* des Fotos der Seite bleibt (`fotoL`, die Stütze der Glieder)
    const pw = lies(sicht), pf = lies(Z.bild), pr = Z.bildWelt ? lies(Z.bildWelt) : pf; // prettier-ignore
    const de = (a_, b_) => (a_ && b_ ? +K.de00(a_, b_).toFixed(1) : null);
    // A239 die Farbe je Bildpunkt (KERN farbeJePunkt): Median ΔE00 nach Glättung und Kontrast σL* Werk ÷ Foto, gesamt und je Drittel —
    // das ΔE00 zweier Flächen-Mittel fiel (es fraß die Struktur)
    const jp = K.farbeJePunkt(pw, pr, Z.werk, Z.ref, w, h);
    const farbe = {
        gesamt: jp.gesamt,
        drittel: jp.drittel,
        kontrast: jp.kontrast,
        kontrastDrittel: jp.kontrastDrittel,
        glatt: jp.r,
        werkL: +(mittel(pw, Z.werk, 0, w) || [0])[0].toFixed(1),
        refL: +(mittel(pr, Z.ref, 0, w) || [0])[0].toFixed(1),
        fotoL: +(mittel(pf, Z.ref, 0, w) || [0])[0].toFixed(1),
        gegen: Z.bildWelt ? "welt" : "foto",
    };
    // A89 der Grund über dem Werk: das obere Bild-Drittel AUSSERHALB beider Umrisse und INNERHALB des Foto-Rahmens, dieselben Pixel in
    // Werk und Foto (die Bänder der Grund-Tafel stammen aus dem Foto der Seite, darum gegen pf) — dort steht die Bühne, nie das Werk
    const ra = Z.rahmen || [0, 0, 1, 1], gx0 = Math.ceil(ra[0] * w), gx1 = Math.floor(ra[2] * w), gy0 = Math.ceil(ra[1] * h); // prettier-ignore
    const gy1 = Math.min(Math.floor(ra[3] * h), gy0 + Math.floor((Math.floor(ra[3] * h) - gy0) / 3));
    const grundOben = (px) => {
        const s = [0, 0, 0];
        let n = 0;
        for (let y = gy0; y < gy1; y++)
            for (let x = gx0; x < gx1; x++) {
                const i = y * w + x;
                if (Z.werk[i] || Z.ref[i]) continue;
                const l = K.lab(px[4 * i], px[4 * i + 1], px[4 * i + 2]);
                (s[0] += l[0]), (s[1] += l[1]), (s[2] += l[2]), n++;
            }
        return n ? s.map((v) => v / n) : null;
    };
    farbe.oben = de(grundOben(pw), grundOben(pf));
    // A129 DAS KORN DES GRUNDS: dieselben Pixel, die Streuung des L* gegen das Mittel seiner vier Nachbarn im Abstand r (das Band der
    // Krümel und Schollen, nicht der Verlauf des Lichts) — Werk ↔ Foto; ein glatter Grund trägt ≈ 0
    const kornOben = (px, r = 6) => {
        const L = (x, y) => K.lab(px[4 * (y * w + x)], px[4 * (y * w + x) + 1], px[4 * (y * w + x) + 2])[0];
        let [s, n] = [0, 0];
        for (let y = Math.max(gy0, r); y < Math.min(gy1, h - r); y += 2)
            for (let x = Math.max(gx0, r); x < Math.min(gx1, w - r); x += 2) {
                const i = y * w + x;
                if (Z.werk[i] || Z.ref[i] || Z.werk[i - r] || Z.werk[i + r] || Z.ref[i - r] || Z.ref[i + r]) continue;
                const d = L(x, y) - (L(x - r, y) + L(x + r, y) + L(x, y - r) + L(x, y + r)) / 4;
                (s += d * d), n++;
            }
        return n ? +Math.sqrt(s / n).toFixed(2) : null;
    };
    farbe.korn = [kornOben(pw), kornOben(pf)];
    // A126 der Grund des Fotos als Zahl (L*a*b*): die Stütze, aus der die Wahl der Seite ihren Grund nimmt (`entwurfWahl` grund)
    farbe.obenFoto = grundOben(pf);
    // der Stoff gegen den Stoff (EINPASSEN `stoff`): die Pixel des Werks mit Stoff-Gewicht ≥ 0,9 gegen das Rechteck im Foto, Kanal für Kanal
    if (Z.stoff) {
        const sm = Z.stoff.maske, wl = sm && mittel(pw, sm, 0, w), r1 = (v) => +v.toFixed(1); // prettier-ignore
        const wlab = [];
        if (sm) for (let i = 0; i < sm.length; i++) if (sm[i]) wlab.push(...K.lab(pw[4 * i], pw[4 * i + 1], pw[4 * i + 2]));
        const n = wlab.length / 3;
        // das Blindpaar (KERN `zweiwahl`): Farbe und Korn des Werk-Stoffs gegen die Streuung der Kacheln im Foto-Stoff
        // und die Gestalt (A49): Umriss und L* beider Bilder in der eingepassten Sicht
        const Lr = new Float32Array(w * h), Lw = new Float32Array(w * h); // prettier-ignore
        for (let i = 0; i < w * h; i++) (Lr[i] = K.lab(pr[4 * i], pr[4 * i + 1], pr[4 * i + 2])[0]), (Lw[i] = K.lab(pw[4 * i], pw[4 * i + 1], pw[4 * i + 2])[0]); // prettier-ignore
        const zw = n && Z.stoff.foto ? K.zweiwahl(wlab, Z.stoff.foto, Z.stoff.fw, Z.stoff.fh, 4, { r: Z.ref, m: Z.werk, Lr, Lw, w, h }) : null;
        const zg = zw && zw.gestalt, r2 = (v) => +v.toFixed(2); // prettier-ignore
        farbe.stoff = { dE00: de(wl, Z.stoff.ref), werk: wl && wl.map(r1), ref: Z.stoff.ref.map(r1), n, traeger: Z.stoff.traeger, zweiwahl: zw && { pc: r1(zw.pc), d: r2(zw.d), dFarbe: r2(zw.dFarbe), dKorn: r2(zw.dKorn), sigFarbe: r1(zw.sigFarbe), sigKorn: r1(zw.sigKorn), korn: zw.korn.map(r1), gestalt: zg && { dUmriss: r2(zg.dUmriss), dRelief: r2(zg.dRelief), csUmriss: r2(zg.csUmriss), csRelief: r2(zg.csRelief), anteil: r2(zg.anteil) } } }; // prettier-ignore
    }
    // die Zellen: der Umriss des anderen als Linie (Rand des Felds), das Feld der größten Abweichung als roter Rahmen
    const zelle = (bild, m, farbe_) => {
        const c = new OffscreenCanvas(bild.width, bild.height), g = c.getContext("2d"); // prettier-ignore
        g.drawImage(bild, 0, 0);
        const sx = c.width / w, sy = c.height / h; // prettier-ignore
        g.fillStyle = farbe_;
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                if (m[i] && (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !m[i - 1] || !m[i + 1] || !m[i - w] || !m[i + w])) g.fillRect(x * sx, y * sy, Math.max(2, sx * 0.7), Math.max(2, sy * 0.7)); // prettier-ignore
            }
        if (Z.feld) {
            const k = Z.feld.kasten;
            g.strokeStyle = "#ff3b3b";
            g.lineWidth = Math.max(3, c.width / 300);
            g.strokeRect(k[0] * c.width, k[1] * c.height, (k[2] - k[0]) * c.width, (k[3] - k[1]) * c.height);
            g.font = `${Math.round(c.height / 22)}px monospace`;
            g.fillStyle = "#ff3b3b";
            g.fillText(`${Z.feld.fehlt >= Z.feld.zuviel ? "FEHLT" : "ZU VIEL"} · ${Z.feld.name}`, k[0] * c.width + 6, k[1] * c.height + c.height / 20);
        }
        return c;
    };
    window.__studioSicht[schl] = zelle(sicht, Z.ref, "#3ee0e0");
    if (!a.unter) window.__studioSicht[`referenz-eingepasst-${a.nr}`] = zelle(Z.bild, Z.werk, "#ffa23b");
    return { farbe };
}

// die Uhr einer Sonnenhöhe (rein, im Rahmen): die Stunden des hellen Tags, an denen die Bahn `bahn` der Bühne die Höhe `el` kreuzt,
// die nächste an `nahe`; über dem Mittag der Bahn ihr Mittag — EIN Gesetz für den Licht-Zug und die Stunde der Reihe (stundeDerReihe)
function UHR_DER_SONNE(el, nahe, bahn, L) {
    const hoehe = (u) => (Math.asin(Math.max(-1, Math.min(1, L.sonnenRichtung(L.sonnenWinkel(u), bahn)[1]))) * 180) / Math.PI;
    const kand = [];
    let uMax = 0.5, hMax = -90; // prettier-ignore
    for (let i = 0, h0 = hoehe(0); i < 1440; i++) {
        const u1 = (i + 1) / 1440, h1 = hoehe(u1); // prettier-ignore
        if (h1 > hMax) (hMax = h1), (uMax = u1);
        if ((h0 - el) * (h1 - el) <= 0 && h0 !== h1) kand.push(i / 1440 + (el - h0) / (h1 - h0) / 1440);
        h0 = h1;
    }
    return { uhr: kand.length ? kand.sort((x, y) => Math.abs(x - nahe) - Math.abs(y - nahe))[0] : uMax, mittagHoehe: hMax, ueberMittag: !kand.length }; // prettier-ignore
}
// ── DAS LICHT DER REFERENZ AUF DER BÜHNE (pose1 8.12.; Schöpfer 8.12. ≈ 14:30: „der macher hätte für bessere ergebnisse das objekt
// besser im raum gedreht“): die Spalte `licht` der Referenz (Sonne relativ zur Kamera: az 0 im Rücken des Fotografen, +90 rechts, ±180
// Gegenlicht; el über dem Horizont; die Art) wird die Bühne der Hülle — wie ein Fotograf: die Höhe der Sonne gibt die Uhr ihrer Bahn
// (die Stunde des hellen Tags, deren Sonne in el steht, die nähere an der Uhr davor; über dem Mittag der Bahn ihr Mittag, beim
// Namen), die Art das Wetter der Welt (sonne → sunny, bedeckt → cloudy, nebel → foggy, regen → rainy), und die Richtung stellt nicht
// die Sonne, sondern Werk UND Kamera gemeinsam um die Hochachse durch das Ziel — Himmel, Sonne, Schatten und Luft bleiben EIN Gesetz
// der Bühne, der Umriss des Werks im Bild bleibt derselbe (dieselbe Sicht, gedreht). Band: Debevec 1998 (das Licht der Aufnahme als
// Datum, das Objekt darunter); Lookdev-Bühnen in Unreal/Unity: Kamera und Sonne der Referenz, dann das Werk. BUEHNE_ZURUECK stellt
// Werk, Uhr und Wetter zurück, bevor der Zug weiterläuft — nichts bleibt. → { ort, ziel, sonne { az, el } zur Kamera, uhr, dreh, wetter }
async function BUEHNE_LICHT(a, finde, uhrDerSonne) {
    const S = window.__studio || {}, br = S.bruecke; // prettier-ignore
    const q = br && br.panorama ? await br.panorama() : null;
    const T = (q && q.THREE) || window.THREE;
    const B = (S.buehnen || []).find((x) => x.renderer && q && x.renderer.domElement === (q.renderer || {}).domElement) || (S.buehnen || [])[0] || null; // prettier-ignore
    const L = window.__weltLicht;
    if (!B || !B.welt || !B.uhr || !B.uhrIst || !L || !T) return { fehlt: "die Seite trägt keine Bühne der Hülle mit Uhr (B.uhr, B.welt, __weltLicht) — die Sonne lässt sich nicht nach der Referenz stellen" }; // prettier-ignore
    const W0 = finde(B.szene || (q && q.scene), T);
    if (!W0.obj) return { fehlt: W0.grund };
    const G = 180 / Math.PI;
    const alt = { uhr: B.uhrIst(), wetter: B.wetterIst ? B.wetterIst() : null };
    // die Art → das Wetter der Welt (nur mit Wirt, nur wenn es anders ist)
    const wort = { sonne: "sunny", bedeckt: "cloudy", nebel: "foggy", regen: "rainy", daemmerung: "sunny", nacht: "sunny" }[a.licht.art];
    let wetter = null;
    if (wort && B.wetter && alt.wetter && alt.wetter !== wort) (await B.wetter(wort), (wetter = wort));
    // (pose2) ein Licht ohne Höhe (bedeckt, Nebel: „el ?“) lässt die Uhr stehen, eines ohne Richtung („az ?“) dreht nichts
    const ohneEl = !Number.isFinite(a.licht.el);
    const US = ohneEl ? { uhr: alt.uhr, mittagHoehe: NaN, ueberMittag: false } : uhrDerSonne(a.licht.el, alt.uhr, B.welt.bahn, L);
    const uhr = US.uhr;
    await B.uhr(+uhr.toFixed(5));
    // die Sonne, wie sie steht (die Richtung der Bühne, nach ihrer Drehung der Bahn), und die Kamera der eingepassten Sicht
    const d = B.welt.richtung;
    const sAz = Math.atan2(d.x, d.z) * G, sEl = Math.asin(Math.max(-1, Math.min(1, d.y / (d.length() || 1)))) * G; // prettier-ignore
    const [o, z] = [a.ort, a.ziel];
    const kAz = Math.atan2(o[0] - z[0], o[2] - z[2]) * G;
    // die Drehung: die Kamera muss bei sAz − az stehen, damit die Sonne az zur Kamera steht (Werk und Kamera drehen gemeinsam)
    const dreh = Number.isFinite(a.licht.az) ? ((((sAz - a.licht.az - kAz) % 360) + 540) % 360) - 180 : 0;
    const th = dreh / G, c = Math.cos(th), s = Math.sin(th); // prettier-ignore
    const rx = o[0] - z[0], rz = o[2] - z[2]; // prettier-ignore
    const ort = [z[0] + rx * c + rz * s, o[1], z[2] - rx * s + rz * c];
    // das Werk um dieselbe Achse (x, z des Ziels): M' = T(A) · R(θ) · T(−A) · M, zurück in den Rahmen seines Elternteils
    const w = W0.obj;
    w.updateMatrixWorld(true);
    window.__studioLichtAlt = { w, pos: w.position.clone(), quat: w.quaternion.clone(), skala: w.scale.clone(), uhr: alt.uhr, wetter: wetter ? alt.wetter : null }; // prettier-ignore
    const A = new T.Vector3(z[0], 0, z[2]);
    const M = new T.Matrix4().makeTranslation(A.x, 0, A.z).multiply(new T.Matrix4().makeRotationY(th)).multiply(new T.Matrix4().makeTranslation(-A.x, 0, -A.z)).multiply(w.matrixWorld); // prettier-ignore
    if (w.parent) (w.parent.updateMatrixWorld(true), M.premultiply(new T.Matrix4().copy(w.parent.matrixWorld).invert()));
    M.decompose(w.position, w.quaternion, w.scale);
    w.updateMatrixWorld(true);
    const r1 = (v) => +v.toFixed(1);
    const kAz2 = Math.atan2(ort[0] - z[0], ort[2] - z[2]) * G;
    // A78 DIE LICHT-SEITE AM WERK: das Licht, das den Schatten wirft (DirectionalLight mit castShadow, Ort − Ziel in Welt), und welcher
    // Anteil der Ecken, die zur gedrehten Kamera zeigen, von ihm beschienen ist (N·L > 0), mit mittlerem N·L — gemessen, nicht gestellt
    let sl = null;
    (B.szene || (q && q.scene)).traverse((x) => {
        if (!sl && x.isDirectionalLight && x.castShadow && x.visible && x.intensity > 0) sl = x;
    });
    const sd = sl ? (sl.updateMatrixWorld(true), sl.target.updateMatrixWorld(true), new T.Vector3().setFromMatrixPosition(sl.matrixWorld).sub(new T.Vector3().setFromMatrixPosition(sl.target.matrixWorld)).normalize()) : d.clone().normalize(); // prettier-ignore
    const kam = new T.Vector3(...ort), pv = new T.Vector3(), nv = new T.Vector3(), vv = new T.Vector3(); // prettier-ignore
    let zu = 0, hell = 0, nl = 0; // prettier-ignore
    w.traverse((m) => {
        const P = m.isMesh && m.visible && m.geometry && m.geometry.attributes.position, N = P && m.geometry.attributes.normal; // prettier-ignore
        if (!N) return;
        const nm = new T.Matrix3().getNormalMatrix(m.matrixWorld), schritt = Math.max(1, Math.floor(P.count / 4000)); // prettier-ignore
        for (let i = 0; i < P.count; i += schritt) {
            pv.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
            nv.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
            if (nv.dot(vv.copy(kam).sub(pv).normalize()) <= 0.2) continue;
            const k = nv.dot(sd);
            (zu++, (nl += k), k > 0 && hell++);
        }
    });
    const lAz = Math.atan2(sd.x, sd.z) * G;
    const seite = { von: sl ? `Schatten-Licht ${sl.name || sl.type} ${r1(sl.intensity)}` : "B.welt.richtung (kein Schatten-Licht)", az: r1(((((lAz - kAz2) % 360) + 540) % 360) - 180), el: r1(Math.asin(Math.max(-1, Math.min(1, sd.y))) * G), n: zu, anteil: zu ? +(hell / zu).toFixed(3) : null, nl: zu ? +(nl / zu).toFixed(2) : null }; // prettier-ignore
    return { ort: ort.map((v) => +v.toFixed(3)), ziel: z, fov: a.fov, uhr: +uhr.toFixed(4), uhrVor: alt.uhr, mittagHoehe: Number.isFinite(US.mittagHoehe) ? r1(US.mittagHoehe) : null, ueberMittag: US.ueberMittag, dreh: r1(dreh), wetter, werkVon: W0.von, sonne: { az: r1(((((sAz - kAz2) % 360) + 540) % 360) - 180), el: r1(sEl) }, seite }; // prettier-ignore
}
// die Bühne wie vor BUEHNE_LICHT: Werk, Uhr, Wetter
async function BUEHNE_ZURUECK() {
    const S = window.__studio || {}, x = window.__studioLichtAlt; // prettier-ignore
    if (!x) return { zurueck: false };
    x.w.position.copy(x.pos);
    x.w.quaternion.copy(x.quat);
    x.w.scale.copy(x.skala);
    x.w.updateMatrixWorld(true);
    const B = (S.buehnen || []).find((b) => b && b.uhr) || null;
    if (B && x.wetter) await B.wetter(x.wetter);
    if (B && Number.isFinite(x.uhr)) await B.uhr(x.uhr);
    window.__studioLichtAlt = null;
    return { zurueck: true, uhr: B ? B.uhrIst() : null };
}

// die Seiten-Funktionen als Text für `ruf` des Halters (der Kern reist mit, kein zweiter Ort)
const EINPASSEN_CODE = `(async (a) => (${EINPASSEN})(a, (${KERN})(), ${WERK_FINDEN}))`;
const ZEICHNEN_CODE = `((a) => (${ZEICHNEN})(a, (${KERN})()))`;
const LICHT_CODE = `(async (a) => (${BUEHNE_LICHT})(a, ${WERK_FINDEN}, ${UHR_DER_SONNE}))`;
// die Stunde der Reihe aus der Sonne der Referenz (stundeDerReihe): { el } → die Uhr der Bahn der Bühne, die nähere am Morgen-Mittag
// | null ohne Bühne — nur gerechnet, nichts gestellt
const SONNEN_UHR_CODE = `(async (a) => { const S = window.__studio || {}, B = (S.buehnen || [])[0], L = window.__weltLicht; return B && B.welt && L && Number.isFinite(a.el) ? (${UHR_DER_SONNE})(a.el, a.nahe, B.welt.bahn, L).uhr : null; })`; // prettier-ignore
const ZURUECK_CODE = `(async () => (${BUEHNE_ZURUECK})())`;

// DER RAHMEN DER REFERENZ (`--rahmen x0,y0,x1,y1` in Bruchteilen des Bilds, GrabCut): eine Referenz mit mehreren Motiven (die Tafel
// Muybridges, ein Gespann mit Führer) zeigt dem Bogen, welches gilt
function rahmen(text) {
    if (text == null || text === "") return null;
    const v = String(text).split(",").map(Number);
    if (v.length !== 4 || v.some((x) => !(x >= 0 && x <= 1)) || !(v[2] > v[0] && v[3] > v[1])) throw new Error(`studio reihe --rahmen: „${text}“ — erwartet x0,y0,x1,y1 in 0 … 1 (x1 > x0, y1 > y0), der Rahmen um das Motiv in der Referenz`); // prettier-ignore
    return v;
}

// die Seite der Sicht in der Zeile (rein): von vorn · Flanke · von hinten, nach dem Kopf im Foto, und warum sie NICHT ins Gedächtnis ging
function sichtSeite(r) {
    const s = r.seite;
    if (!s) return "";
    const z = (v) => String(v).replace(".", ",");
    const wo = s.vorn >= 0.5 ? "von vorn" : s.vorn > -0.26 ? "Flanke" : "von hinten";
    const kopf_ = s.kopf == null ? "" : `, Kopf im Foto ${s.kopf < 0 ? "links" : "rechts"}`;
    const nicht = r.gemerkt || r.ausEntwurf ? "" : !s.ok ? ` · NICHT GEMERKT: keine Sicht zeigt die Seite der Referenz${s.kopf == null ? " (der Rücken gilt nur mit --kopf)" : ""}` : s.entschieden === false ? ` · NICHT GEMERKT: der Umriss entscheidet die Seite nicht (Kopf links ${z(s.jeSeite.links)} ↔ rechts ${z(s.jeSeite.rechts)}) — \`--kopf x,y\` nennt den Kopf im Foto` : r.merkbar === false ? ` · NICHT GEMERKT: Gestalt ${z(r.deckungGestalt)} unter ${z(SICHT_DECKUNG_MIN)}` : ""; // prettier-ignore
    const umriss = s.besterUmriss ? ` · der Umriss allein wählte ${z(s.besterUmriss.az)}° (${z(s.besterUmriss.d)})` : "";
    return ` (${wo}${kopf_}${umriss}${nicht})`;
}
// A78 DIE GLIEDER DER LÜCKE (rein): je Lücke ihr Anteil am L* der Referenz (entwurf-saug entwurfLichtAnteile, das Foto als Stütze)
// gegen den Abstand Referenz − Werk; der Nerv lichtAnteilHaelt steht in der Zeile, wenn er reißt
function glieder(r) {
    const f = r.farbe || {};
    const lF = f.gegen === "welt" ? f.fotoL : f.refL;
    if (!r.ausEntwurf || !r.ausEntwurf.anteil || !Number.isFinite(lF) || !Number.isFinite(f.werkL)) return "";
    const E = require("./entwurf-saug.cjs");
    const g = E.entwurfLichtAnteile(r.ausEntwurf.anteil, lF);
    if (!g || g.fehler) return g ? ` · GLIEDER ${g.fehler}` : "";
    const z = (v) => String(v).replace(".", ",");
    const nerv = E.lichtAnteilHaelt(g, lF);
    // A78 liegt das Foto im Licht der Welt, sind die Glieder sein Zeuge: gerechnetes Ende ↔ gemessenes L* (Nerv weltFotoHaelt)
    const zeuge = f.gegen === "welt" ? E.weltFotoHaelt(f.refL, g.ende) : null;
    return ` · GLIEDER am L* ${z(lF)} des Fotos der Seite (${r.ausEntwurf.anteil.stoff}): ${g.stufen.map((s) => `${s.glied} ${z(s.dL)}`).join(" · ")} = ${z(g.summe)} → gerechnet ${z(g.ende)}${f.gegen === "welt" ? `, gemessen im Licht der Welt ${z(f.refL)}` : ` von ${z(Math.round((f.refL - f.werkL) * 10) / 10)} (Rest ${z(Math.round((f.refL - f.werkL - g.summe) * 10) / 10)} trägt das Licht der Welt)`}${nerv ? " · " + nerv : ""}${zeuge ? " · " + zeuge : ""}`; // prettier-ignore
}
// A78 wogegen Zeile 4 misst: das Foto im Licht der Welt (gemessen) oder — wo die Seite ihr Licht nicht hergibt — das gerechnete L*
function gegenWelt(r) {
    const f = r.farbe || {}, z = (v) => String(v).replace(".", ","); // prettier-ignore
    if (f.gegen === "welt") return ` gegen die Referenz im Licht der Welt (${r.ausEntwurf.welt}; aus: ${(r.ausEntwurf.weltAus || []).join(", ") || "nichts"}; Foto der Seite L* ${z(f.fotoL)})`; // prettier-ignore
    if (!r.ausEntwurf || !r.ausEntwurf.anteil || !Number.isFinite(f.refL)) return "";
    const g = require("./entwurf-saug.cjs").entwurfLichtAnteile(r.ausEntwurf.anteil, f.refL);
    return g && !g.fehler ? ` gegen das Foto der Seite · L* im Licht der Welt GERECHNET ${z(g.ende)} (Abstand ${z(Math.round(Math.abs(f.werkL - g.ende) * 10) / 10)})` : ""; // prettier-ignore
}
// DIE ZEILE DES BOGENS (rein): vier Werte, immer in derselben Reihenfolge
function zeile(r) {
    const p = (v) => `${Math.round(v * 100)} %`;
    const z = (v) => String(v).replace(".", ",");
    const zehntel = (k) => `${k * 10}–${k * 10 + 10} %`;
    const m = r.masse;
    const f = r.farbe || {};
    return [
        `REFERENZ ${r.datei}${r.rahmen ? ` [${r.rahmen.join(",")}]` : ""}`,
        `1 SICHT ${r.ausEntwurf ? `aus dem Entwurf ${r.ausEntwurf.gegenstand}` : r.gemerkt ? "gemerkt" : "gesucht"}${sichtSeite(r)} Richtung ${z(r.pose.az)}° · Höhe ${z(r.pose.el)}° · Brennweite ${r.pose.fov}° (Ort ${r.pose.ort.join(",")} → Ziel ${r.pose.ziel.join(",")})${r.ausEntwurf && r.ausEntwurf.mass ? ` · ${massZeile(r.ausEntwurf.kiste)}` : ""}`, // prettier-ignore
        ...(r.ausEntwurf && r.ausEntwurf.luecken && r.ausEntwurf.luecken.length ? [`  BÜHNE-LÜCKE ${r.ausEntwurf.luecken.join(" · ")} — das Studio trägt sie nicht (Leser: worlds/huelle/huelle.js buehne)${glieder(r)}`] : []), // prettier-ignore
        `2 UMRISS ${p(r.deckung)} gedeckt${r.umrissVon ? ` gegen ${r.umrissVon}` : ""}${r.geschwisterAus ? ` · ${r.geschwisterAus} Geschwister ausgeblendet` : ""} (Gestalt aus der Sicht des Studios ${p(r.deckungStudio)})${r.feld ? ` · am meisten ${r.feld.fehlt >= r.feld.zuviel ? "FEHLT" : "ZU VIEL"} ${r.feld.name} (${p(r.feld.anteil)} des Felds)` : ""}`, // prettier-ignore
        m ? `3 MASSE L/H ${z(m.streckung[0])} ↔ ${z(m.streckung[1])} · Oberlinie Δ ${z(m.ober.d)} H bei ${zehntel(m.ober.bei)} · Füllung Δ ${z(m.fuell.d)} bei ${zehntel(m.fuell.bei)} (Werk − Referenz, von links)` : "3 MASSE —", // prettier-ignore
        `4 FARBE ΔE00 je Punkt ${f.gesamt == null ? "—" : z(f.gesamt)} (Median, geglättet ${f.glatt == null ? "—" : f.glatt} px; Drittel ${(f.drittel || []).map((v) => (v == null ? "—" : z(v))).join(" · ")}) · KONTRAST σL* Werk÷Foto ${f.kontrast == null ? "—" : z(f.kontrast)} (Drittel ${(f.kontrastDrittel || []).map((v) => (v == null ? "—" : z(v))).join(" · ")}; L*${z(f.werkL)} ↔ ${z(f.refL)}${f.oben == null ? "" : `; Grund oben ${z(f.oben)}${f.obenFoto ? ` (Foto L*a*b* ${f.obenFoto.map((v) => Math.round(v)).join("/")})` : ""}`}${f.korn && f.korn[0] != null ? `; Korn σL* ${z(f.korn[0])} ↔ ${z(f.korn[1])}` : ""})${gegenWelt(r)}`, // prettier-ignore
        f.stoff ? `4b STOFF ΔE00 ${f.stoff.dE00 == null ? "—" : z(f.stoff.dE00)} (Lab ${f.stoff.werk ? f.stoff.werk.map(z).join("/") : "—"} ↔ ${f.stoff.ref.map(z).join("/")}; ${f.stoff.n} Px, ${f.stoff.traeger} Träger)${f.stoff.zweiwahl ? ` · 2AFC ${z(f.stoff.zweiwahl.pc)} % (Soll ≤ 85; d′ ${f.stoff.zweiwahl.d} = Farbe ${f.stoff.zweiwahl.dFarbe} ⊕ Korn ${f.stoff.zweiwahl.dKorn}${f.stoff.zweiwahl.gestalt ? ` ⊕ Umriss ${f.stoff.zweiwahl.gestalt.dUmriss} ⊕ Relief ${f.stoff.zweiwahl.gestalt.dRelief} · Gestalt ${Math.round(100 * f.stoff.zweiwahl.gestalt.anteil)} % von d′² (cs ${f.stoff.zweiwahl.gestalt.csUmriss}/${f.stoff.zweiwahl.gestalt.csRelief})` : ""}, σ ${f.stoff.zweiwahl.sigFarbe}/${f.stoff.zweiwahl.sigKorn}, σL* ${f.stoff.zweiwahl.korn.join("/")})` : ""}` : "", // prettier-ignore
        lichtZeile(r),
    ]
        .filter(Boolean)
        .join(" · ");
}
// DIE ZEILE DER POSE (rein): der Blick der Referenz gegen die Sicht, ihr Licht gegen die Bühne, und ΔE00 unter beiden Lichtern —
// der Unterschied ist der Anteil des Lichts am Abstand, gemessen am selben Stoff im selben Zug
function lichtZeile(r) {
    const z = (v) => (v == null ? "?" : String(v).replace(".", ","));
    const p = r.poseRef ? { ...r.poseRef } : null;
    if (!p) return "";
    // (pose2) die Herkunft: von Hand oder geschätzt mit Sicherheit — eine unsichere Schätzung steht beim Namen und stellt nichts
    const her = (k) => (p.geschaetzt && p.geschaetzt[k] ? ` (geschätzt s ${z(p[k].s)})` : "");
    if (p.blick && p.blick.unsicher) p.blick = { fehler: `unsicher (s ${z(p.blick.s)}): ${String(p.blick.grund || "").slice(0, 120)}` };
    if (p.licht && p.licht.unsicher) p.licht = { fehler: `unsicher (s ${z(p.licht.s)}): ${String(p.licht.grund || "").slice(0, 160)}` };
    const blick = p.blick && !p.blick.fehler ? `BLICK der Referenz${her("blick")} ${z(p.blick.az)}°/${z(p.blick.el)}°${p.blick.fov != null ? ` fov ${z(p.blick.fov)}` : ""} → Sicht zum Werk ${z(r.pose.zumWerk)}°/${z(r.pose.el)}°` : `BLICK der Referenz ${p.blick && p.blick.fehler ? "FEHLER " + p.blick.fehler : "fehlt"}`; // prettier-ignore
    if (!p.licht || p.licht.fehler) return `${blick} · LICHT der Referenz ${p.licht && p.licht.fehler ? (/^unsicher/.test(p.licht.fehler) ? "" : "FEHLER ") + p.licht.fehler : `fehlt — die Bühne steht in IHREM Licht (\`referenz pose ${p.name} --licht "az … el … sonne — Grund"\`)`}`; // prettier-ignore
    const L = r.licht;
    if (!L || L.fehlt) return `${blick} · LICHT der Referenz${her("licht")} az ${z(p.licht.az)}° el ${z(p.licht.el)}° ${p.licht.art} — die Bühne stellte es nicht: ${L ? L.fehlt : "kein Licht-Zug"}`; // prettier-ignore
    const fb = r.farbeBuehne || {};
    const d = fb.gesamt != null && r.farbe && r.farbe.gesamt != null ? +(fb.gesamt - r.farbe.gesamt).toFixed(1) : null;
    const wer = p.licht.quelle ? `LICHT aus dem ${p.licht.quelle}` : `LICHT der Referenz${her("licht")}`;
    const S = L.seite;
    const seite = S ? ` · LICHT-SEITE ${S.anteil == null ? "—" : `${Math.round(S.anteil * 100)} %`} der ${S.n} Ecken zur Kamera beschienen (N·L ${z(S.nl)}; ${S.von} ${z(S.az)}°/${z(S.el)}° zur Kamera, Soll |Δaz| ≤ ${LICHT_AZ_TOL}°)` : ""; // prettier-ignore
    return `${blick} · ${wer} az ${z(p.licht.az)}° el ${z(p.licht.el)}° ${p.licht.art} → Bühne Sonne ${z(L.sonne.az)}°/${z(L.sonne.el)}° zur Kamera (Uhr ${z(L.uhr)}${L.ueberMittag ? `, ÜBER dem Mittag der Bahn ${z(L.mittagHoehe)}°` : ""}${L.wetter ? `, Wetter ${L.wetter}` : ""}), Werk und Kamera um ${z(L.dreh)}° gedreht · ΔE00 unter dem Licht der Bühne ${fb.gesamt == null ? "—" : z(fb.gesamt)} (L* ${z(fb.werkL)}) → unter dem der Referenz ${z(r.farbe.gesamt)} (L* ${z(r.farbe.werkL)})${d == null ? "" : ` — das Licht trug ${z(d)}`}${seite}`; // prettier-ignore
}
// A86 (rein) die Zeile des Maßes: Kiste gegen Kiste, nie Abstand gegen Abstand — K.buehneMass → „Maß Kiste Entwurf … gegen Werk …“
function massZeile(s) {
    const z = (v) => String(v).replace(".", ","), k3 = (a) => a.map(z).join(" × "); // prettier-ignore
    if (!s || !s.von) return "Maß ohne Kiste des Motivs (keine Maske, kein Werk der Seite): 1 m Entwurf = 1 m Werk";
    if (s.kamera) return `Maß aus der Kamera der Seite in Metern: das Auge steht im Rahmen des Werks dort, wo der Entwurf es hat (Werk ${s.anteilWerk == null ? "—" : z(Math.round(s.anteilWerk * 1000) / 10)} % ↔ Motiv ${s.anteilEntwurf == null ? "—" : z(Math.round(s.anteilEntwurf * 1000) / 10)} % der Bildhöhe)`; // prettier-ignore
    const kiste = `Maß Kiste ${s.von === "Umriss der Maske" ? "der Maske" : "des Werks der Seite"} ${k3(s.entwurf)} E gegen Werk ${k3(s.werk)} m`;
    const ein = s.eingepasst > 0 ? ` (der Abstand am Umriss eingepasst, mal ${z(s.eingepasst)})` : "";
    return s.einheit ? `${kiste}: der Entwurf steht in Einheiten: 1 E = ${z(s.k)} m${ein}` :`${kiste} (Faktor ${z(s.r)}, innerhalb 2): 1 m Entwurf = 1 m Werk`;
}
// DER NERV DER LICHT-SEITE (rein, O(1) auf Werten, die BUEHNE_LICHT ohnehin rechnet): das Licht, das den Schatten wirft, steht zur
// Kamera, wie das Soll (Entwurf oder Pose der Referenz) es nennt — Koenderink, van Doorn & Pont 2003 (JOSA A 20:987): der Mensch liest
// die Licht-Richtung auf ≈ 15° genau; zeigt das Soll die Kamera-Seite (|az| < 90°), muss mindestens die Hälfte der Ecken zur Kamera im
// Licht stehen. → null (still) | Text mit Ort, Wert Soll → Ist, Schwelle, Täter
const LICHT_AZ_TOL = 15;
function lichtSeiteHaelt(soll, ist) {
    const S = ist && ist.seite;
    if (!soll || !Number.isFinite(soll.az) || !S || !Number.isFinite(S.az)) return null;
    const da = Math.abs(((((S.az - soll.az) % 360) + 540) % 360) - 180);
    const z = (v) => String(+(+v).toFixed(1)).replace(".", ",");
    if (da > LICHT_AZ_TOL) return `NERV lichtSeiteHaelt: Licht zur Kamera Soll az ${z(soll.az)}° → Ist ${z(S.az)}° (${S.von}), Δ ${z(da)}° über ${LICHT_AZ_TOL}° (Koenderink 2003) — Täter BUEHNE_LICHT, scripts/lib/referenz-bogen.cjs`; // prettier-ignore
    if (Math.abs(soll.az) < 90 && S.anteil != null && S.anteil < 0.5) return `NERV lichtSeiteHaelt: Soll az ${z(soll.az)}° zeigt die Kamera-Seite im Licht, Ist ${Math.round(S.anteil * 100)} % der ${S.n} Ecken zur Kamera beschienen, unter 50 % — Täter BUEHNE_LICHT, scripts/lib/referenz-bogen.cjs`; // prettier-ignore
    return null;
}

// ── GLEICH MIT GLEICH (werk30, 8.12.; Brief Punkt 5: „vorher und nachher an GLEICHER Pose (Kamera, Ziel, Wahl)“ — fell2: die Sicht der
// Referenz sprang 210° → 75°, die Wahl Wolf ↔ Fuchs; kleid2: Vorher nachts, Nachher mittags). Profis: Golden-Image-Tests (feste Kamera,
// feste Frame-Nummer, feste Saat je Vergleich); Epic Games, Unreal AutomationScreenshotOptions (2022): je Aufnahme fester Shot,
// Toleranz global 0,02 und lokal 0,1 der Pixel — ein Vergleich gilt nur unter gleicher Bedingung. Hier: die Sicht EINMAL je Referenz
// (Gedächtnis, Schlüssel = Inhalt der Referenz × Rahmen × Art × Preset), die Reihe hält Stunde und Takt-Uhr, jeder Zug trägt seine
// Bedingung; weicht sie vom Vorher ab, nennt die Fußzeile sie beim Namen und druckt keine Zahl gegen das Vorher ──
// steigt, wenn EINPASSEN anders sucht — eine gemerkte Sicht eines alten Suchers fällt beim nächsten Schreiben des Gedächtnisses
// (2: vorn und hinten, Fund bf5dc9783e — der Wolf von hinten, 202,5°, stand unter Stand 1; 3: die Seite des Kopfs muss entschieden
// sein — der Wolf von vorn mit dem Kopf rechts, 332,5°, stand unter Stand 2, die Referenz trägt ihn links; 4: die Schauseite aus
// `userData.schau` und der Blick der Referenz — der Rostwagen stand unter Stand 3 bei 330°/25°, von hinten oben)
const SICHT_STAND = 4;
// die Note der Gestalt, unter der eine Sicht nicht ins Gedächtnis geht: „Back to the Feature“ (arXiv 2609.06726, 2026) verwirft
// Kandidaten unter IoU 0,2 — gemerkt wird erst das Doppelte, eine Sicht, die das Werk von der Seite der Referenz trägt
const SICHT_DECKUNG_MIN = 0.4;
// (der Blick der Referenz, `blick` ihres INDEX, geht in den Schlüssel: ein nachgetragener oder geänderter Blick sucht neu)
function sichtSchluessel({ ref, rahmen = null, kopf = null, art = null, preset = null, blick = null }) {
    return [String(ref || "-").slice(0, 16), rahmen ? rahmen.join(",") : "-", kopf ? `kopf ${kopf.join(",")}` : "-", art || "-", preset || "-", ...(blick ? [`blick ${blick.az},${blick.el},${blick.fov == null ? "-" : blick.fov}`] : []), `v${SICHT_STAND}`].join("|"); // prettier-ignore
}
// gilt ein Schlüssel des Gedächtnisses dem Sucher dieses Stands? (die anderen fallen beim Schreiben)
const sichtGilt = (k) => String(k).endsWith(`|v${SICHT_STAND}`);
// DER KOPF IM FOTO (`--kopf x,y` in Bruchteilen des Bilds): sagt der Suche, wohin das Werk schaut — auch für eine Referenz von hinten
function kopf(text) {
    if (text == null || text === "") return null;
    const v = String(text).split(",").map(Number);
    if (v.length !== 2 || v.some((x) => !(x >= 0 && x <= 1))) throw new Error(`studio reihe --kopf: „${text}“ — erwartet x,y in 0 … 1, der Kopf des Motivs in der Referenz`); // prettier-ignore
    return v;
}
// die Stunde der Adresse (huelle `uhrDerAdresse`): nennt die Adresse keine, trägt die Reihe ihre — die Heimat nimmt sie ihr dann nicht
function uhrInAdresse(query, uhr) {
    const q = String(query || "");
    if (typeof uhr !== "number" || !(uhr >= 0 && uhr <= 1) || /(^|&)uhr=/.test(q)) return q;
    return `${q ? q + "&" : ""}uhr=${+uhr.toFixed(4)}`;
}
// die Bedingungen zweier Züge (rein) → [{ was, vor, nach }]: Stunde (Tag 0 … 1, Δ > 0,002 ≈ 3 min), Takt-Uhr der Bewegung (Δ > 1/120 s),
// Wahl (Werk, Parameter ohne Uhr, Worte), Sicht je Referenz (gemerkt oder gesucht, Richtung und Ort)
function bedingungVergleich(vor, nach) {
    if (!vor || !nach) return [];
    const ab = [];
    const zahl = (was, a, b, tol) => {
        if (a == null && b == null) return;
        if (a == null || b == null || Math.abs(a - b) > tol) ab.push({ was, vor: a, nach: b });
    };
    zahl("STUNDE", vor.stunde, nach.stunde, 0.002);
    zahl("PHASE", vor.phase, nach.phase, 1 / 120);
    if (JSON.stringify(vor.wahl || null) !== JSON.stringify(nach.wahl || null)) ab.push({ was: "WAHL", vor: vor.wahl, nach: nach.wahl });
    for (const k of new Set([...Object.keys(vor.sicht || {}), ...Object.keys(nach.sicht || {})]))
        if (JSON.stringify((vor.sicht || {})[k] || null) !== JSON.stringify((nach.sicht || {})[k] || null)) ab.push({ was: `SICHT ${k}`, vor: (vor.sicht || {})[k], nach: (nach.sicht || {})[k] }); // prettier-ignore
    // (platz6, A21a; FUND e237b2d4cd) das LICHT je Referenz: die Sonne der Bühne auf 0,5° (Unreal AutomationScreenshotOptions 2022: fester
    // Shot je Vergleich) und das Wetter — ein Vorher ohne Licht-Zug gegen ein Nachher unter dem Licht der Referenz ist nie gleich
    for (const k of new Set([...Object.keys(vor.licht || {}), ...Object.keys(nach.licht || {})])) {
        const a = (vor.licht || {})[k] || null;
        const b = (nach.licht || {})[k] || null;
        if (!a && !b) continue;
        if (!a || !b || Math.abs(a.az - b.az) > 0.5 || Math.abs(a.el - b.el) > 0.5 || (a.wetter || null) !== (b.wetter || null)) ab.push({ was: `LICHT ${k}`, vor: a, nach: b }); // prettier-ignore
    }
    return ab;
}
// das Licht eines Zugs als Bedingung (rein): der Licht-Zug der Referenz (`LICHT_CODE`) → { az, el, wetter } der Sonne zur Kamera | null
const lichtBedingung = (L) => (L && !L.fehlt && L.sonne ? { az: +Number(L.sonne.az).toFixed(1), el: +Number(L.sonne.el).toFixed(1), wetter: L.wetter || null } : null); // prettier-ignore
// die Fußzeile der Bedingung: gleich → was gleich gehalten ist; verschieden → jede Abweichung beim Namen, ohne Zahl gegen das Vorher
function bedingungZeile(b, ab, vorZug) {
    const z = (v) => String(v).replace(".", ",");
    const wert = (was, v) => {
        if (v == null) return was === "LICHT" ? "ohne Licht der Referenz" : "—";
        if (was === "LICHT") return `Sonne ${z(v.az)}°/${z(v.el)}°${v.wetter ? " " + v.wetter : ""}`;
        if (was === "STUNDE") return z(+v.toFixed(3));
        if (was === "PHASE") return `${z(+v.toFixed(2))} s`;
        if (was === "WAHL") return [v.werk, v.query, (v.worte || []).join("+"), v.gereicht && `gereicht ${v.gereicht.preset || JSON.stringify(v.gereicht).slice(0, 40)}`, v.nach && `--nach ${JSON.stringify(v.nach).slice(0, 40)}`].filter(Boolean).join(" ") || "Vorgabe"; // prettier-ignore
        return `${z(v.az)}°/${z(v.el)}° fov ${v.fov}`;
    };
    if (!b) return { text: "", rot: false };
    if (ab.length) return { text: `VORHER ≠ NACHHER (Vorher Zug ${vorZug}): ${ab.map((x) => `${x.was.split(" ")[0] === "SICHT" ? x.was : x.was + " VERSCHIEDEN"} ${wert(x.was.split(" ")[0], x.vor)} ↔ ${wert(x.was.split(" ")[0], x.nach)}`).join(" · ")} — keine Zahl gegen das Vorher`, rot: true }; // prettier-ignore
    const s = Object.entries(b.sicht || {}).map(([k, v]) => `Sicht ${k.split("|")[0]} ${wert("SICHT", v)}`);
    for (const [k, v] of Object.entries(b.licht || {})) if (v) s.push(`Licht ${k.split("|")[0]} ${wert("LICHT", v)}`);
    return { text: `GLEICH MIT GLEICH${vorZug ? ` (Vorher Zug ${vorZug})` : " (dieser Zug ist das Vorher)"}: Stunde ${wert("STUNDE", b.stunde)} · Takt ${wert("PHASE", b.phase)} · Wahl ${wert("WAHL", b.wahl)}${s.length ? " · " + s.join(" · ") : ""}`, rot: false }; // prettier-ignore
}

// ── DAS BENANNTE MASS (`--mass @name[,@name]` oder `--mass "name=<code>"`): ein Maß, das einen Macher besser machte, liegt HIER mit
// Namen und steht jedem Studio offen; der Bogen nennt, welche Maße der Zug nutzte. Code läuft im Rahmen mit `w` (das Werk, wie
// EINPASSEN es findet), `T` (THREE) und gibt { name: zahl | { wert, band: [lo, hi] } } — wer ein freies Maß hebt, trägt es hier ein ──
// läuft IN der Seite (`@spiegel`): je Pose Uhr und Wetter über die Schreiber der Welt, acht Bilder Ruhe, dann das Bild der Leinwand
// (192 × 108) und die Tiefe des scenePass; Wasser = Welt-Punkt binnen 0,12 m am Pegel des Sees der Bühne. Der Wirt ist die Bühne
// (`__boden.studio.buehne.wirt`, worlds/gelaende), nie `window.anazhRealm` — im Studio steht keine Welt, das Maß las null
async function spiegelMassSeite() {
    const B = window.__boden, R = B && B.studio && B.studio.buehne && B.studio.buehne.wirt, S = R && R.state; // prettier-ignore
    const see = B && B.studio.szene.getObjectByName("boden-see");
    if (see) see.geometry.computeBoundingBox();
    const pegel = see ? see.geometry.boundingBox.max.y : null, bb = see && see.geometry.boundingBox; // prettier-ignore
    if (!S || !S.scenePass || typeof pegel !== "number") return { spiegel_min: null, grund: "ohne Bühne, scenePass oder See (boden-see)" }; // prettier-ignore
    // (B16 platz7) DER STOFF VON VORHER: `studio sieh` tauscht das Wasser-Buch heiß, der See behält den Stoff, mit dem er gelegt
    // wurde — das Buch boden baut ihn neu (`__boden.stoff`, derselbe Weg vor dem Bild der Reihe); hängt der See danach nicht am
    // neuen Stoff, misst das Maß nie den alten unter dem neuen Namen, es sagt ab (≤ 1 s)
    if (typeof B.stoff !== "function") return { spiegel_min: null, grund: "das Buch boden trägt den Stoff nach dem Tausch nicht (__boden.stoff)" }; // prettier-ignore
    const seeStoff = B.stoff(see);
    if (!seeStoff) return { spiegel_min: null, see_stoff: "von vorher", grund: "ABSAGE: ein Buch des Wasser-Stoffs wurde heiß getauscht, der See trägt den Stoff von vorher — er lädt kalt (studio gelaende reihe … --mass @spiegel)" }; // prettier-ignore
    // (B16 platz7) DIE EINE SICHT: das Maß sieht, was die Reihe zeigt — die Sicht des Buchs aus der Hülle des Sees (worlds/gelaende/
    // boden.js `seeSicht`); eigene Zahlen hier standen neben der Reihe, die aus 20,2,−22 keinen See sah (das Maß 40,5 % Wasser)
    const sv = typeof B.sicht === "function" ? B.sicht("see") : null;
    if (!sv) return { spiegel_min: null, grund: "das Buch boden trägt keine Sicht see (__boden.sicht) — das Maß hat keine eigene Kamera" }; // prettier-ignore
    globalThis.aufsteigend = globalThis.aufsteigend || ((a, b) => a - b);
    globalThis.rang = globalThis.rang || ((s, q = 0.5) => s[Math.min(s.length - 1, Math.floor(q * s.length))]);
    // die Bühne zeichnet nur, wenn man sie weckt (huelle `S.wecke`): ohne Wecken stand an 10 Posen dasselbe Bild (r 0,607, Zug 35)
    // — und sie zeichnet nur mit einem Werk (huelle `wach > 0 && S.wurzel`): die Reihe ohne Werk (Wahl Vorgabe, f17725824a) hielt
    // ein Bild über 12 Posen (r 0,363 bei Sonne, Nebel und Regen, Zug 56); das Maß zeichnet darum selbst (`buehne.bild(K)`)
    // DAS STEHENDE BILD: `buehne.bild` gibt false, solange ein Bau oder eine Pipeline wartet (huelle `B.bild`), die Leinwand bleibt dann
    // beim Bild der Pose davor — 12 Posen trugen paarweise denselben Wert (0,6/foggy = 0,6/rainy = 0,75/sunny r 0,866, C61 platz6
    // 11.12.); gemessen wird erst nach DREI stehenden Bildern in Folge, sonst heißt die Pose „steht nicht“ und trägt keinen Wert (8 s)
    // (B16 platz7) DIE BILD-UHR STEHT je Pose (JCGM 100:2008, Wiederholbarkeit: gleiche Bedingung je Wiederholung): Wellen, Regen
    // und Böe lesen `_bildZeit` und `hydroSurfaceUniforms.time` — liefen sie mit der Wanduhr, sprang spiegel_min zwischen zwei
    // kalten Läufen um 0,551 (Zug 32 → 33, an 0,75/rainy); das Maß hält sie auf dem Bild, das die Reihe zeigt (die Gezeit
    // liest dieselbe Uhr: eine feste 12,5 s senkte den Pegel, Wasser im Bild 41 → 31 %)
    // die Bild-Uhr hält, wo die Welt steht: eine feste Sekunde (12,5 · 600) entkoppelt sie vom See (Wasser 41 → 31 · 8 %)
    const GANZ_N = 4; // ganze Bilder in Folge im gehaltenen Zustand je Lesung (`lies`): Spiegel und Geschichte tragen ihn
    const T_HALT = Number.isFinite(R._bildZeit) ? R._bildZeit : 12.5, bz = Object.getOwnPropertyDescriptor(R, "_bildZeit"); // prettier-ignore
    // (B16 werkzeug1) DIE POSE MISST EIN FENSTER, NIE EINEN AUGENBLICK (JCGM 100:2008 4.2.3: das Mittel aus N Beobachtungen streut
    // um s/√N): die Kräuselung des Sees ist Rauschen, das mit 0,02 Zellen/s treibt (bild-sicht `kraeuselLage`) — ein Bild je Pose
    // an der Ladezeit war eine Stichprobe ihrer Phase, r derselben Pose sprang zwischen zwei Läufen um 0,27 (0,6/rainy 0,737 ↔
    // 0,469). Die Pose zählt ihre Blöcke über PHASEN Bilder im Abstand PHASE_S (100 s = zwei Zellen des Rauschens)
    const [PHASEN, PHASE_S] = [8, 12.5];
    let tJetzt = T_HALT;
    Object.defineProperty(R, "_bildZeit", { configurable: true, enumerable: true, get: () => tJetzt, set() {} });
    // (B16 werkzeug1) DER HIMMEL IST EINE FUNKTION DER POSE (JCGM 200:2012 VIM 2.20: Wiederholbedingung heißt jede Eingabe gleich):
    // der Spiegel zeigt die Wolken, und ihr Feld lief mit der Wolken-Uhr `_wolkenZeit` (Spielzeit + Saat, der Loop schreibt sie je
    // Takt in die Tafel der Bühne, bild-kosten `_buehneKette`) und dem Zug der Heimat — bei Deckung 0,9 im Regen trug dieselbe Pose
    // zwischen zwei kalten Läufen r 0,17 auseinander. Das Maß hält beide: die Wolken-Uhr auf 12,5 s + Saat der Welt (wie die
    // Aufnahme, ausgabe-aufnahme `_wolkenZeit`), den Zug auf der stehenden Bühne [0, 0]; die Bedingung steht im Ergebnis
    const W_HALT = 12.5 + (typeof R._wolkenSaat === "function" ? R._wolkenSaat() : 0), wz = Object.getOwnPropertyDescriptor(R, "_wolkenZeit"); // prettier-ignore
    Object.defineProperty(R, "_wolkenZeit", { configurable: true, enumerable: true, get: () => W_HALT, set() {} });
    const uhrFrei = () => (delete R._bildZeit, Object.defineProperty(R, "_bildZeit", bz || { configurable: true, enumerable: true, writable: true, value: T_HALT }), delete R._wolkenZeit, Object.defineProperty(R, "_wolkenZeit", wz || { configurable: true, enumerable: true, writable: true, value: W_HALT })); // prettier-ignore
    const himmelHalt = (H = S.skyboxUniforms) => H && (H.time && (H.time.value = W_HALT), H.zug && H.zug.value.set(0, 0));
    const wortSteht = (z = S.weatherTransition && S.weatherTransition.to) => z && ((S.weatherTransition = null), R.requestWeatherTransition(z, 0, z)); // prettier-ignore
    const zeichne = () => (wortSteht(), himmelHalt(), S.hydroSurfaceUniforms && (S.hydroSurfaceUniforms.time.value = tJetzt), B.studio.buehne.bild(B.studio.kamera) === true); // prettier-ignore
    const ruhe = () => (B.studio.wecke && B.studio.wecke(), new Promise((ok) => { let [n, aus] = [0, false]; const ende = (v) => aus || ((aus = true), ok(v)); const t = () => { if (aus) return; n = zeichne() ? n + 1 : 0; if (n >= 3) ende(true); else requestAnimationFrame(t); }; requestAnimationFrame(t); setTimeout(() => ende(false), 8000); })); // prettier-ignore
    const [W, H] = [192, 108], cv = Object.assign(document.createElement("canvas"), { width: W, height: H }); // prettier-ignore
    const g = cv.getContext("2d", { willReadFrequently: true }), TSL = window.THREE.TSL, T3 = window.THREE; // prettier-ignore
    const scheibe = window.__scheibe || (() => new Promise((ok) => setTimeout(ok, 0))); // das Studio trägt den Griff der Tür nicht
    let lese = null;
    const pose = async () => {
        // gelesen wird die Leinwand im Bild, das `bild` als GANZ_N-tes ganzes in Folge im gehaltenen Zustand meldete (die Bühne darf
        // ein Bild verweigern, wenn ihr Takt es schon zeichnete oder die Leine hält: dann das nächste, ≤ 60 Bilder). EIN ganzes Bild
        // las den Spiegel des Bilds davor (`_spiegelPassZeichne` rechnet nach dem Bild für das nächste) und die zeitliche Geschichte
        // der Phase oder Pose davor: dieselbe Pose trug zwischen zwei kalten Läufen r bis 0,52 auseinander (B16 platz1, 12.12.).
        // Wiederholbedingung (JCGM 200:2012 VIM 2.20): jede Eingabe des gelesenen Bilds steht im Zustand der Lesung. Der Spiegel liest
        // das gezeichnete Bild und rechnet im Stand nur je 500 ms UND 24 Bildern neu (dirigent-kern `_spiegelPassWach`, die Wand-Uhr):
        // seine Signatur trägt die Phase des Wassers nicht, das Wasser jeder Lesung spiegelte das Bild einer früheren Phase, wann
        // immer die Uhr zuletzt schlug. Je Bild der Lesung rechnet er neu (`sig.da`): ab dem zweiten trägt er den gehaltenen Zustand
        const lies = async () => {
            let ganz = 0;
            const sig = () => S.spiegelLeser && S.spiegelLeser.sig && (S.spiegelLeser.sig.da = false);
            for (let i = 0; i < 60 && ganz < GANZ_N; i++) (await new Promise((ok) => requestAnimationFrame(ok))), sig(), (ganz = zeichne() ? ganz + 1 : 0); // prettier-ignore
            if (ganz < GANZ_N) return null;
            g.drawImage(S.renderer.domElement, 0, 0, W, H);
            const px = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H); // prettier-ignore
            for (let p = 0; p < W * H; p++) L[p] = 0.2126 * px[p * 4] + 0.7152 * px[p * 4 + 1] + 0.0722 * px[p * 4 + 2];
            return L;
        };
        tJetzt = T_HALT;
        const L = await lies();
        if (!L) return { r: null, wasser: 0, bloecke: 0, fresnel: null, steht: false, zeuge: String(((B.studio.buehne.luecke || {}).zeuge || "darf nicht")).slice(0, 60) }; // prettier-ignore
        await scheibe();
        const q = S.scenePass.getTextureNode("depth").value, [tw, th] = [q.image.width, q.image.height]; // prettier-ignore
        // EIN Rechen-Knoten für alle Posen: je Pose ein neuer kompilierte die Pipeline am Haupt-Faden neu (1,8 s, Zug 31)
        if (!lese || lese.tw !== tw || lese.th !== th) {
            const a = TSL.instancedArray(tw * th, "float"), i = TSL.instanceIndex; // prettier-ignore
            lese = { tw, th, a, k: TSL.Fn(() => a.element(i).assign(TSL.texture(q).load(TSL.ivec2(TSL.int(i.mod(tw)), TSL.int(i.div(tw)))).r))().compute(tw * th) }; // prettier-ignore
        }
        S.renderer.compute(lese.k);
        await scheibe();
        const tiefe = new Float32Array(await S.renderer.getArrayBufferAsync(lese.a.value));
        const cam = S.camera;
        cam.updateMatrixWorld(true);
        const vp = new T3.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), ivp = vp.clone().invert(); // prettier-ignore
        const auge = new T3.Vector3().setFromMatrixPosition(cam.matrixWorld).toArray(), I = ivp.elements, M = vp.elements; // prettier-ignore
        // Wasser ist, wo der Sehstrahl die Ebene des Pegels über dem See trifft, bevor er auf Festes stößt: der Tiefen-Puffer des
        // scenePass trägt nur das Feste (den Grund 3 m tiefer, das Gras 0,1 m unter dem Glas) — binnen 0,12 m am Pegel zählte das
        // Gras am Feld als Wasser (70 % des Bilds, Zug 28), im Becken fand das Maß kein Wasser (0 %, Zug 37). Der Wasser-Pixel
        // trägt darum die Tiefe seines Punkts auf der Ebene, so spiegelt `spiegelPartner` an der Fläche statt am Grund.
        const tiefeW = new Float32Array(W * H), m = new Uint8Array(W * H); // prettier-ignore
        let nw = 0;
        for (let p = 0; p < W * H; p++) {
            const x = p % W, y = (p - x) / W, z = tiefe[((((y + 0.5) * th) / H) | 0) * tw + ((((x + 0.5) * tw) / W) | 0)]; // prettier-ignore
            tiefeW[p] = z;
            const v = [((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, Math.min(z, 0.99999)];
            const ww = I[3] * v[0] + I[7] * v[1] + I[11] * v[2] + I[15];
            const d = [0, 1, 2].map((k) => (I[k] * v[0] + I[k + 4] * v[1] + I[k + 8] * v[2] + I[k + 12]) / ww - auge[k]);
            const t = (pegel - auge[1]) / d[1];
            if (!(d[1] < 0 && t <= 1.0001)) continue;
            const q = [auge[0] + t * d[0], pegel, auge[2] + t * d[2]];
            if (q[0] < bb.min.x || q[0] > bb.max.x || q[2] < bb.min.z || q[2] > bb.max.z) continue;
            tiefeW[p] = (M[2] * q[0] + M[6] * q[1] + M[10] * q[2] + M[14]) / (M[3] * q[0] + M[7] * q[1] + M[11] * q[2] + M[15]); // prettier-ignore
            ((m[p] = 1), nw++);
        }
        const s = { tiefe: tiefeW, tw: W, th: H, vp: M, ivp: I, auge };
        await scheibe(); // je Stück ≤ 40 ms am Haupt-Faden (der Griff der Tür): 12 Posen am Stück hielten ihn 1,8 s (Zug 30)
        const pa = nw ? window.spiegelPartner(m, W, H, s).partner : null, sp = [0, 0, 0, 0, 0, 0]; // prettier-ignore
        await scheibe();
        const lin = (v) => (v / 255) ** 2.2;
        let [fw, fh, Lk, phasen] = [0, 0, L, 0];
        // die Ebene und ihre Partner stehen (aWave 0: die Kräuselung neigt nur die Normale), je Phase liest die Pose nur die Leuchte
        for (let k = 0; pa && k < PHASEN; k++) {
            if (k) {
                tJetzt = T_HALT + k * PHASE_S;
                Lk = await lies();
                if (!Lk) break;
            }
            phasen++;
            zaehle(Lk);
            // DIE FRESNEL-ZEILE (Schlick 1994, n 1,333: R(θ) = 0,02 + 0,98·(1 − cos θ)^5, R(80°) ≈ 0,40): das Wasser trägt linear
            // den Anteil R des Himmels, den es spiegelt — Wasser-Pixel, deren Partner Himmel ist (Tiefe am fernen Rand)
            for (let p = 0; p < W * H; p++) if (m[p] === 1 && pa[p] >= 0 && m[pa[p]] !== 1 && tiefeW[pa[p]] >= 0.9999) [fw, fh] = [fw + lin(Lk[p]), fh + lin(Lk[pa[p]])]; // prettier-ignore
            await scheibe();
        }
        tJetzt = T_HALT;
        return { r: window.spiegelPearson(sp), wasser: nw / (W * H), bloecke: sp[0], fresnel: fh > 0 ? fw / fh : null, steht: true, L, phasen }; // prettier-ignore
        function zaehle(L) {
        for (let y0 = 0; y0 + 8 <= H; y0 += 8) {
            const zz = [0, 0, 0, 0, 0, 0];
            bloecke: for (let x0 = 0; x0 + 8 <= W; x0 += 8) {
                let [sa, sb, k] = [0, 0, 0];
                for (let j = 0; j < 8; j++)
                    for (let i2 = 0, p = (y0 + j) * W + x0; i2 < 8; i2++, p++) {
                        if (m[p] !== 1) continue bloecke;
                        if (pa[p] >= 0) [sa, sb, k] = [sa + L[p], sb + L[pa[p]], k + 1];
                    }
                if (k >= 32) [1, sa / k, sb / k, (sa / k) ** 2, (sb / k) ** 2, (sa * sb) / (k * k)].forEach((v, i3) => (zz[i3] += v)); // prettier-ignore
            }
            const [xx, yy, xy] = [zz[3] - (zz[1] * zz[1]) / zz[0], zz[4] - (zz[2] * zz[2]) / zz[0], zz[5] - (zz[1] * zz[2]) / zz[0]]; // prettier-ignore
            if (!(zz[0] >= 2 && yy > 1e-6)) continue;
            [sp[0], sp[3], sp[4]] = [sp[0] + zz[0], sp[3] + yy, sp[4] + yy];
            if (xx > 1e-6) sp[5] += yy * (xy / Math.sqrt(xx * yy));
        }
        }
    };
    // DER EINE SCHREIBER DES WETTERS DER BÜHNE (huelle `B.wetter`): er hält das Wort gegen die Heimat (die laufende Welt reicht
    // ihr Wetter je Takt, `B.heimat` → `state.weather`) — `_setWeather` am Wirt allein stand dagegen: 12 Posen im Regen der
    // Heimat bei 5,9 m/s (C61); der Wind der Bühne ist das Feld des Worts (`_windAt` → `_wetterFeldAm`), er folgt dem Wort
    const U = B.studio.buehne, see0 = see.geometry.boundingBox.getCenter(new T3.Vector3()); // prettier-ignore
    // (B16 platz7) DAS WORT STEHT, NIE SEIN ÜBERGANG: das Wort startet einen Übergang von 8–120 s auf der Welt-Uhr
    // (`requestWeatherTransition`, stamm/bild-himmel.js); drei stehende Bilder später stand die Pose irgendwo darin — 0,75/sunny
    // nach 0,6/rainy trug F 0,12 und F 1,27, spiegel_min sprang zwischen zwei kalten Läufen 0,265 ↔ −0,463 (JCGM 100:2008:
    // Wiederholbarkeit heißt gleiche Bedingung). Die Pose misst das Wort, wie es kalt stünde: der Übergang fällt, der Regen
    // steht ab jetzt im Wort (derselbe Weg wie „schon dort, kein Übergang nötig“) — in `zeichne`, vor jedem Bild der Ruhe
    const wetterSetzen = (w) => (U && typeof U.wetter === "function" ? U.wetter(w) : R._setWeather(w, "human"));
    const ist = () => ({ wetter: S.weather, ms: R._windAt(see0.x, see0.z, R._bildZeit || 0).ms });
    // DER EINE SCHREIBER DER UHR DER BÜHNE (huelle `B.uhr`): er hält die Stunde gegen die Adresse — `setTimeOfDay` am Wirt allein
    // stand dagegen: die Reihe hielt `uhr=0.8699` in der Adresse, 12 Posen in der Nacht, spiegel_min 0,378 → −0,114 (C61 platz6 11.12.)
    const uhrSetzen = (u) => U.uhr(u);
    let folgt = 0, uhrFolgt = 0; // prettier-ignore
    const zeilen = [], rs = [], ws = []; // prettier-ignore
    // der Blick über den See ist die Sicht des Buchs (`sv`). Die Pose lebte im Orbit des Werks der Reihe (huelle `S.rahmen`:
    // maxDistance = 14 × Radius, am Lagerfeuer 13,96 m) — die Kamera 40 m vor dem Ziel stand 14 m davor, im Bild 5 % Wasser (C61
    // platz6 11.12.); das Maß gibt den Orbit für seine Posen frei und dann zurück
    const K = B.studio.kamera, ku = B.studio.kugel, alt = [K.position.clone(), ku.target.clone(), ku.minDistance, ku.maxDistance]; // prettier-ignore
    [ku.minDistance, ku.maxDistance] = [0, Infinity];
    K.position.set(sv.ort[0], sv.ort[1], sv.ort[2]);
    ku.target.set(sv.ziel[0], sv.ziel[1], sv.ziel[2]);
    if (ku.update) ku.update();
    let steht = 0;
    // (B16 werkzeug1) DIE HEIMAT SCHWEIGT, SOLANGE DAS MASS MISST: ohne `uhr` in der Adresse setzt jeder Stoß der laufenden Welt
    // (huelle `B.heimat`, `stundeDerWelt`) Stunde, Himmel, Luft und Leuchten der Bühne auf die der Heimat — zwei kalte Läufe trafen
    // die Stunde der Pose 9 und 10 von 12 Mal, 0,3/sunny trug r 0,156 ↔ 0,791; der Stoß geht nach der letzten Pose wieder durch
    const heimatAlt = U.heimat;
    let heimatStumm = 0;
    U.heimat = () => (heimatStumm++, Promise.resolve(U));
    // das Jahr der Pose: ohne Hand trug die Bahn der Sonne das Datum der Heimat beim Laden (huelle `mitWetter` → `bahnImJahr`) —
    // um 0,3 (7:12) stand die Sonne je Lauf über oder unter dem Grat, r 0,410 ↔ 0,877; das Maß misst im Sommer der Bühne (0,375)
    const JAHR = 0.375, jahrAlt = typeof U.jahrIst === "function" ? U.jahrIst() : null; // prettier-ignore
    if (typeof U.jahr === "function") await U.jahr(JAHR);
    // (B16 platz5) DIE GESCHICHTE DES WETTERS STEHT IM WORT: die Nässe der Welt (`_naesseTakt`, stamm/bild-himmel.js) läuft
    // auf der Welt-Uhr zu ihrem Fixpunkt, die Regen-Stempel des Pegels (`_regenWeg`, stamm/wasser-hydro.js) und `nassTage`
    // wachsen mit jedem Wort — die Pose 0,45/sunny nach 0,3/rainy stand auf der Nässe ihres Vorgängers, foggy/rainy streuten
    // r 0,177 je Pose zwischen zwei kalten Läufen (JCGM 100:2008: Wiederholbarkeit heißt jede Eingabe gleich). Die Pose steht
    // auf dem Fixpunkt ihres Worts (Nässe 1 im Regen, 0 sonst), der Pegel und die Tage auf dem Stand vor der ersten Pose.
    const K0 = R.constructor, wm0 = S.worldMeta, nass0 = wm0 ? wm0.nassTage : undefined, naesse0 = S.naesse; // prettier-ignore
    const stempel0 = Array.isArray(S.regenStempel) ? S.regenStempel.slice() : null, nVor = []; // prettier-ignore
    const naesseNimm = (wt) => {
        const vor = Number.isFinite(S.naesse) ? S.naesse : 0, wf = R._weatherFieldFor(wt), ziel = wf.rain > K0.NAESSE.regenAb ? 1 : 0; // prettier-ignore
        [S.naesse, R._naesseUhr, R._naesseWeg] = [ziel, S.spielZeit, ziel ? 0 : 1 / K0._trockenAnteil(wf) + 1];
        if (wm0) wm0.nassTage = nass0;
        if (stempel0) [S.regenStempel, R._regenGen] = [stempel0.slice(), (R._regenGen | 0) + 1];
        return vor;
    };
    await ruhe(); // die erste Pose nach dem Tausch fand den scenePass ohne Tiefe (0 Blöcke, Zug 27)
    // DAS BILD DER REIHE GEGEN DAS BILD DES MASSES (B16 platz7): bei Uhr und Wetter der Reihe, vor dem ersten Umstellen — die Sicht
    // `see` der Reihe (STUDIO_POSE `merke`, `__studioSicht.see`) und der erste Abzug des Maßes, Luma im Mittel in Punkten (0–100)
    const e0 = await pose(), bildR = (window.__studioSicht || {}).see; // prettier-ignore
    let dL = null;
    if (bildR && e0.steht) {
        g.drawImage(bildR, 0, 0, W, H);
        const px = g.getImageData(0, 0, W, H).data;
        let s = 0;
        for (let p = 0; p < W * H; p++) s += Math.abs(0.2126 * px[p * 4] + 0.7152 * px[p * 4 + 1] + 0.0722 * px[p * 4 + 2] - e0.L[p]);
        dL = s / (W * H) / 2.55;
    }
    for (const u of [0.3, 0.45, 0.6, 0.75])
        for (const wt of ["sunny", "foggy", "rainy"]) {
            window.__spiegelSchritt = `${u}/${wt} Uhr`;
            await uhrSetzen(u);
            await scheibe();
            window.__spiegelSchritt = `${u}/${wt} Wetter`;
            await wetterSetzen(wt);
            const nv = naesseNimm(wt);
            nVor.push(nv);
            await scheibe();
            window.__spiegelSchritt = `${u}/${wt} Ruhe`;
            const st = await ruhe();
            window.__spiegelSchritt = `${u}/${wt} Pose`;
            const e = await pose(), w = ist(); // prettier-ignore
            if (w.wetter === wt) folgt++;
            if (Math.abs(U.uhrIst() - u) < 0.01) uhrFolgt++;
            if (e.r != null) rs.push(e.r);
            if (e.steht) steht++;
            if (e.steht) ws.push(e.wasser);
            zeilen.push(`${u}/${wt}:${e.steht ? (st ? "" : "Ruhe>8s ") : `steht nicht (${e.zeuge || "Ruhe 8 s"}) `}${e.r == null ? "-" : e.r.toFixed(3)}/${Math.round(e.wasser * 100)}%/${e.bloecke}/${w.wetter}@${w.ms.toFixed(1)}ms/F${e.fresnel == null ? "-" : e.fresnel.toFixed(2)}${e.steht && e.phasen < PHASEN ? `/Phasen ${e.phasen} von ${PHASEN}` : ""}/N${nv.toFixed(2)}>${S.naesse}`); // prettier-ignore
        }
    // DER ENTSCHEID-ZUG: Mittag, klar (Wind des Worts klar ≈ 1 m/s, Cox-Munk σ² 0,008) — spiegelt das Wasser hier, trägt das
    // Kräuseln aus dem Wind; Fresnel null heißt: kein Himmel im Spiegel (ROT)
    await uhrSetzen(0.5);
    await wetterSetzen("sunny");
    naesseNimm("sunny");
    await ruhe();
    const ent = await pose(), wEnt = ist(); // prettier-ignore
    [S.naesse, R._naesseUhr] = [naesse0, S.spielZeit];
    if (wm0) wm0.nassTage = nass0;
    if (stempel0) [S.regenStempel, R._regenGen] = [stempel0, (R._regenGen | 0) + 1];
    K.position.copy(alt[0]);
    ku.target.copy(alt[1]);
    [ku.minDistance, ku.maxDistance] = [alt[2], alt[3]];
    if (ku.update) ku.update();
    U.heimat = heimatAlt;
    if (Number.isFinite(jahrAlt) && jahrAlt !== JAHR) await U.jahr(jahrAlt);
    uhrFrei();
    // das Ergebnis bleibt an der Seite (`__spiegelMass`): schneidet die Frist des Rufers (120 s) den Lauf, liest `eval` es nach
    return (window.__spiegelMass = {
        spiegel_min: { wert: rs.length ? +Math.min(...rs).toFixed(3) : null, band: [0.6, 1] },
        spiegel_mittel: rs.length ? +(rs.reduce((a, b) => a + b, 0) / rs.length).toFixed(3) : null,
        posen_gemessen: { wert: rs.length, band: [12, 12] },
        phasen_je_pose: `${PHASEN} je ${PHASE_S} s ab Bild-Uhr ${T_HALT.toFixed(1)} s`,
        bedingung: `Wolken-Uhr ${W_HALT.toFixed(1)} s · Zug 0,0 · Bild-Uhr ${T_HALT.toFixed(1)} s · Sicht see · Jahr ${JAHR} · Heimat stumm (${heimatStumm} Stöße gehalten) · Nässe des Worts (vorher ${nVor.length ? `${Math.min(...nVor).toFixed(2)}–${Math.max(...nVor).toFixed(2)}` : "-"}) · Pegel-Stempel ${stempel0 ? stempel0.length : "keine"} gehalten · ${GANZ_N} ganze Bilder je Lesung, Spiegel je Bild neu${S.spiegelLeser ? "" : " (kein Spiegel-Leser)"}`,
        posen_steht: { wert: steht, band: [12, 12] },
        wasser_min_pct: { wert: ws.length ? +(100 * Math.min(...ws)).toFixed(1) : null, band: [40, 100] },
        wasser_bild_pct: e0.steht ? +(100 * e0.wasser).toFixed(1) : null,
        wasser_mass_gegen_bild: { wert: e0.steht && ws.length ? +(100 * Math.abs(Math.min(...ws) - e0.wasser)).toFixed(1) : null, band: [0, 5] },
        bild_gegen_mass_dL: { wert: dL == null ? (bildR ? null : "die Reihe zeigt keine Sicht see") : +dL.toFixed(1), band: [0, 5] },
        sicht: `see=${sv.ort.join(",")}>${sv.ziel.join(",")}`,
        see_stoff: seeStoff,
        wetter_folgt: { wert: folgt, band: [12, 12] },
        uhr_folgt: { wert: uhrFolgt, band: [12, 12] },
        spiegel_mittag_klar: { wert: ent.r == null ? null : +ent.r.toFixed(3), band: [0.6, 1] },
        wind_mittag_klar_ms: +wEnt.ms.toFixed(2),
        mittag_steht: ent.steht ? "ja" : `nein (${ent.zeuge})`,
        fresnel_80: { wert: ent.fresnel == null ? null : +ent.fresnel.toFixed(3), band: [0.3, 1] },
        posen: zeilen.join(" "),
    });
}
// DER OPTISCHE FLUSS (LSPIV, Fujita, Muste & Kruger 1998: zwei Bilder auf die Ebene des Wassers entzerrt, je Block der Versatz mit
// der kleinsten Summe der Abstands-Beträge, Subzelle per Parabel) — rein: zwei Gitter n × n (NaN = nicht gesehen) → je Block der
// Versatz in Zellen und seine Güte (1 − bester ÷ mittlerer Abstand); ein Block ohne Textur (σ < 0,5 Luma) oder am Rand der Suche
// trägt keinen Vektor. Jedes Studio und jede Welt misst damit Bewegung im Bild
function optischerFluss(a, b, n, o = {}) {
    const [blk, such, schritt] = [o.block || 16, o.such || 20, o.schritt || 12], sw = 2 * such + 1, aus = []; // prettier-ignore
    // `vor` = der Weg des groben Durchgangs (Fenster-Versatz, Westerweel 1997): gesucht wird ±such UM ihn, der Rand hält ihn mit
    const [vx, vy] = o.vor || [0, 0], rand = such + Math.max(Math.abs(vx), Math.abs(vy)); // prettier-ignore
    // `zeile` rechnet nur die k-te Block-Zeile (die Seite rechnet je Zeile eine Scheibe, ≤ 40 ms am Haupt-Faden)
    for (let y0 = rand, zk = 0; y0 + blk + rand <= n; y0 += schritt, zk++) {
        if (o.zeile != null && zk !== o.zeile) continue;
        for (let x0 = rand; x0 + blk + rand <= n; x0 += schritt) {
            let [m, m2] = [0, 0];
            for (let j = 0; j < blk; j++) for (let i = 0; i < blk; i++) [m, m2] = [m + a[(y0 + j) * n + x0 + i], m2 + a[(y0 + j) * n + x0 + i] ** 2]; // prettier-ignore
            if (!(m === m) || Math.sqrt(Math.max(0, m2 / (blk * blk) - (m / (blk * blk)) ** 2)) < 0.5) continue;
            const C = new Float64Array(sw * sw).fill(NaN);
            let [best, bx, by, summe, k] = [Infinity, 0, 0, 0, 0];
            for (let dy = -such; dy <= such; dy++)
                for (let dx = -such; dx <= such; dx++) {
                    let s = 0;
                    for (let j = 0; j < blk; j++) for (let i = 0, ra = (y0 + j) * n + x0, rb = (y0 + j + dy + vy) * n + x0 + dx + vx; i < blk; i++) s += Math.abs(a[ra + i] - b[rb + i]); // prettier-ignore
                    if (!(s === s)) continue;
                    [C[(dy + such) * sw + dx + such], summe, k] = [s, summe + s, k + 1];
                    if (s < best) [best, bx, by] = [s, dx, dy];
                }
            if (!k || Math.abs(bx) === such || Math.abs(by) === such) continue;
            const c = (dx, dy) => C[(by + dy + such) * sw + bx + dx + such], sub = (l, r) => { const d = l - 2 * best + r; return d > 0 ? (l - r) / (2 * d) : 0; }; // prettier-ignore
            const [sx, sy] = [sub(c(-1, 0), c(1, 0)), sub(c(0, -1), c(0, 1))];
            if (!(sx === sx && sy === sy)) continue;
            aus.push({ x: x0 + blk / 2, y: y0 + blk / 2, dx: vx + bx + sx, dy: vy + by + sy, guete: 1 - best / (summe / k) });
        }
    }
    return aus;
}
// läuft IN der Seite (`@stroemung`, Schlange C76, planet.wasser.stroemung#2): der Bach der Bühne (boden-bach, worlds/gelaende, aFlow
// aus seinem Gefälle) an 12 Posen (Blick k·30°, Höhe 6 · 9 · 12 m), die Uhr der Wasserfläche steht bei t und t + 0,5 s; beide Bilder
// werden auf die Ebene des Pegels entzerrt (Zelle 0,625 % der Höhe), `optischerFluss` nennt je Block den Weg in Metern. Längs ÷ quer =
// mittlerer Weg längs der Strömung ÷ Effektivwert quer; Richtung = Winkel des Median-Vektors gegen die Richtung des Betts
async function stroemungMassSeite(optischerFluss) {
    const B = window.__boden, R = B && B.studio && B.studio.buehne && B.studio.buehne.wirt, S = R && R.state; // prettier-ignore
    const see = B && B.studio.szene.getObjectByName("boden-bach"), HU = S && S.hydroSurfaceUniforms; // prettier-ignore
    if (!S || !see || !HU || !HU.time) return { laengs_quer: null, grund: "ohne Bühne, Bach (boden-bach) oder Uhr des Wassers" };
    // die Hülle in der WELT (Box3.setFromObject): als Werk der Reihe steht der Bach im Rahmen der Hülle, nicht an seiner Geometrie —
    // die Hülle der Geometrie allein legte das Gitter neben das Wasser (12 von 12 Posen 0 Blöcke)
    const T3 = window.THREE, bb = new T3.Box3().setFromObject(see), pegel = bb.max.y, mitte = bb.getCenter(new T3.Vector3()); // prettier-ignore
    const scheibe = window.__scheibe || (() => new Promise((ok) => setTimeout(ok, 0)));
    const zeichne = () => B.studio.buehne.bild(B.studio.kamera) === true;
    const bildGanz = async () => { for (let i = 0; i < 30; i++) { await new Promise((ok) => requestAnimationFrame(ok)); if (zeichne()) return true; } return false; }; // prettier-ignore
    const ruhe = async () => { B.studio.wecke && B.studio.wecke(); let n = 0; for (let i = 0; i < 30 && n < 2; i++) { await new Promise((ok) => requestAnimationFrame(ok)); n = zeichne() ? n + 1 : 0; } return n >= 2; }; // prettier-ignore
    // die Ruhe je Pose: zwei ganze Bilder in Folge, höchstens 30 — an der geteilten OMEN (Laden 24 s) hielten drei aus 120 das Mass über die Frist der Tür (120 s, platz5 14.12.)
    // der Selbsttest der reinen Funktion: Rauschen um (3,4 · −2,1) Zellen verschoben muss binnen 0,25 Zellen zurückkommen
    const N0 = 96, rz = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }; // prettier-ignore
    const glatt = (x, y) => { const [ix, iy] = [Math.floor(x), Math.floor(y)], [fx, fy] = [x - ix, y - iy]; return 255 * ((1 - fy) * ((1 - fx) * rz(ix, iy) + fx * rz(ix + 1, iy)) + fy * ((1 - fx) * rz(ix, iy + 1) + fx * rz(ix + 1, iy + 1))); }; // prettier-ignore
    const ta = new Float32Array(N0 * N0), tb = new Float32Array(N0 * N0); // prettier-ignore
    for (let p = 0; p < N0 * N0; p++) [ta[p], tb[p]] = [glatt((p % N0) / 3, Math.floor(p / N0) / 3), glatt((p % N0 - 3.4) / 3, (Math.floor(p / N0) + 2.1) / 3)]; // prettier-ignore
    const tv = optischerFluss(ta, tb, N0, { such: 8 }), tmed = (k) => tv.map((v) => v[k]).sort((x, y) => x - y)[tv.length >> 1]; // prettier-ignore
    const selbst = tv.length ? Math.hypot(tmed("dx") - 3.4, tmed("dy") + 2.1) : 99;
    const [W, H] = [640, 360], cv = Object.assign(document.createElement("canvas"), { width: W, height: H }); // prettier-ignore
    const g = cv.getContext("2d", { willReadFrequently: true }), n = 128; // prettier-ignore
    // das Bild der Leinwand → das Gitter auf der Ebene des Pegels (bilinear, NaN außerhalb des Bilds oder des Sees)
    const entzerrt = (P, z) => {
        g.drawImage(S.renderer.domElement, 0, 0, W, H);
        const px = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H), out = new Float32Array(n * n).fill(NaN); // prettier-ignore
        for (let p = 0; p < W * H; p++) L[p] = 0.2126 * px[p * 4] + 0.7152 * px[p * 4 + 1] + 0.0722 * px[p * 4 + 2];
        // die Kamera, mit der `bild` zeichnet (B.studio.kamera): mit einem Werk der Reihe stand S.camera anderswo, das Gitter fiel neben das Bild
        const cam = B.studio.kamera;
        cam.updateMatrixWorld(true);
        const M = new T3.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const [x, y, zz] = [P.x + (i - n / 2) * z, pegel, P.z + (j - n / 2) * z];
                if (x < bb.min.x + 0.5 || x > bb.max.x - 0.5 || zz < bb.min.z + 0.5 || zz > bb.max.z - 0.5) continue;
                const w = M[3] * x + M[7] * y + M[11] * zz + M[15];
                if (!(w > 0)) continue;
                const u = (((M[0] * x + M[4] * y + M[8] * zz + M[12]) / w) * 0.5 + 0.5) * W - 0.5, v = ((1 - ((M[1] * x + M[5] * y + M[9] * zz + M[13]) / w)) * 0.5) * H - 0.5; // prettier-ignore
                if (!(u >= 0 && v >= 0 && u < W - 1 && v < H - 1)) continue;
                const [iu, iv] = [Math.floor(u), Math.floor(v)], [fu, fv] = [u - iu, v - iv], q = iv * W + iu; // prettier-ignore
                out[j * n + i] = (1 - fv) * ((1 - fu) * L[q] + fu * L[q + 1]) + fv * ((1 - fu) * L[q + W] + fu * L[q + W + 1]);
            }
        return out;
    };
    const K = B.studio.kamera, ku = B.studio.kugel, alt = [K.position.clone(), ku.target.clone(), ku.minDistance, ku.maxDistance]; // prettier-ignore
    // die Richtung des Betts: der stärkste aFlow des Bachs (die Mitte, centerness 1) — das Gesetz als Soll, gemessen wird das Bild
    const fl = see.geometry.attributes.aFlow, uhr0 = HU.time.value, adv = HU.flowSpeed ? HU.flowSpeed.value : null; // prettier-ignore
    let [fx, fz] = [0, 0];
    for (let p = 0; p < fl.count; p++) if (Math.hypot(fl.getX(p), fl.getY(p)) > Math.hypot(fx, fz)) [fx, fz] = [fl.getX(p), fl.getY(p)]; // prettier-ignore
    const fm = Math.hypot(fx, fz), f = fm > 0 ? [fx / fm, fz / fm] : null; // prettier-ignore
    if (!f) return { laengs_quer: null, grund: "der Bach trägt keine Strömung (aFlow 0)" };
    // die Breite des Wassers quer zur Strömung (die Ecken der Fläche in der Welt gegen f gedreht) — Soll die Bachklasse der Køge Å
    // 9–10 m (referenz fluss-breite/001, Wikipedia: „10 metres wide at its mouth“); bis platz5 14.12. ein Quadrat von 30 m
    const pq = see.geometry.attributes.position, qs = []; // prettier-ignore
    for (let p = 0; p < pq.count; p++) qs.push(-f[1] * pq.getX(p) + f[0] * pq.getZ(p));
    const breite = Math.max(...qs) - Math.min(...qs);
    [ku.minDistance, ku.maxDistance] = [0, Infinity];
    // die Brennweite des Masses ist die der ersten Person (boden.js fov 75): die Sicht einer Referenz (fluss-breite.jpg fov 30) legte
    // das Gitter von 6 m Höhe über den Rand des Bilds, 10 von 12 Posen ohne einen ganzen 64er-Block (platz5 14.12.)
    const fov0 = K.fov;
    if (typeof fov0 === "number") K.fov = 75;
    if (K.updateProjectionMatrix) K.updateProjectionMatrix();
    // die Stunde des Masses (wie @spiegel, huelle `B.uhr`): der Mittag — in der Nacht trug die Fläche keine Textur, 11 von 12 Posen 0 Blöcke
    if (B.studio.buehne && typeof B.studio.buehne.uhr === "function") await B.studio.buehne.uhr(0.5);
    const zeilen = [], lq = [], ab = [], tempo = []; // prettier-ignore
    let paare = 0, uhrHaelt = 0;
    for (let k = 0; k < 12; k++) {
        const h = [6, 9, 12][k % 3], phi = (k * 30 * Math.PI) / 180; // prettier-ignore
        // die Mitte der Pose liegt auf der Achse des Betts (±2 m längs f): im Gerinne von 9,85 m legte ein Versatz quer das Gitter von
        // 12 m Höhe auf das Ufer (330°/12m: 0,23, quer −0,52 m/s)
        const P = new T3.Vector3(mitte.x + 2 * Math.cos(phi + 1) * f[0], pegel, mitte.z + 2 * Math.cos(phi + 1) * f[1]); // prettier-ignore
        K.position.set(P.x - Math.cos(phi) * 0.35 * h, pegel + h, P.z - Math.sin(phi) * 0.35 * h);
        ku.target.copy(P);
        if (ku.update) ku.update();
        const steht = await ruhe(), z = 0.00625 * h, t0 = 40 + k * 7.3; // prettier-ignore
        // der Grund ab (LSPIV, Fujita 1998: das zeitliche Mittel fällt vor der Suche): je Bild die Differenz t+0,1 − t — die Sohle
        // unter klarem Wasser steht und fällt ganz, die Fläche wandert mit, und D(t + 0,5) ist D(t) um den Weg von 0,5 s verschoben
        const auf = async (t) => { HU.time.value = t; const ok = await bildGanz(), u = HU.time.value, a = entzerrt(P, z); await scheibe(); return [ok && u === t, a]; }; // prettier-ignore
        const differenz = async (t) => { const [o1, a1] = await auf(t), [o2, a2] = await auf(t + 0.1); for (let p = 0; p < a1.length; p++) a1[p] = a2[p] - a1[p]; return [o1 && o2, a1]; }; // prettier-ignore
        const [g1, A] = await differenz(t0), [g2, Bb] = await differenz(t0 + 0.5); // prettier-ignore
        const [u1, u2] = [g1 ? t0 : NaN, g2 ? t0 + 0.5 : NaN]; // prettier-ignore
        if (u1 === t0 && u2 === t0 + 0.5) uhrHaelt++;
        await scheibe();
        // die Viertel-Regel (Keane & Adrian 1990: Weg ≤ ¼ Fenster): 1,2 m/s · 0,5 s = 0,6 m sind 16 · 10,7 · 8 px bei 6 · 9 · 12 m Höhe,
        // ¼ des 16er-Fensters 4 px — der Block sprang auf das Nachbar-Korn (210°/9 m: −1,11 m/s). Erst der grobe Durchgang (64 px,
        // ¼ = 16 px) nennt den Weg, dann sucht das 16er-Fenster ±4 px um ihn (Fenster-Versatz, Westerweel 1997)
        const grob = [];
        for (let zk = 0; g1 && g2 && zk < 3; zk++) grob.push(...optischerFluss(A, Bb, n, { block: 64, such: 24, zeile: zk }), await scheibe()); // prettier-ignore
        const gm = (c) => grob.filter((v) => v && typeof v[c] === "number").map((v) => v[c]).sort((x, y) => x - y); // prettier-ignore
        const [gx, gy] = [gm("dx"), gm("dy")], vor = gx.length ? [Math.round(gx[gx.length >> 1]), Math.round(gy[gy.length >> 1])] : null; // prettier-ignore
        const vs = [];
        for (let zk = 0; vor && zk < 11; zk++) vs.push(...optischerFluss(A, Bb, n, { such: 4, vor, zeile: zk }), await scheibe()); // prettier-ignore
        vs.splice(0, vs.length, ...vs.filter((v) => v && typeof v.dx === "number"));
        // die Prüfung jedes Vektors an seinen Nachbarn (Westerweel & Scarano 2005, der normierte Median-Test: ε 0,1 Zellen, Schwelle 2;
        // in LSPIV Standard, Muste 2008) — ein Block, der auf ein falsches Korrelations-Maximum sprang, fällt vor dem Mittel
        const med0 = (s) => s.slice().sort((x, y) => x - y)[s.length >> 1];
        const roh = vs.length, gilt = vs.filter((v) => {
            const nb = vs.filter((w) => w !== v && Math.abs(w.x - v.x) <= 13 && Math.abs(w.y - v.y) <= 13);
            if (nb.length < 2) return false;
            return ["dx", "dy"].every((c) => { const m = med0(nb.map((w) => w[c])), r = med0(nb.map((w) => Math.abs(w[c] - m))); return Math.abs(v[c] - m) / (r + 0.1) <= 2; }); // prettier-ignore
        });
        vs.splice(0, vs.length, ...gilt);
        if (vs.length < 6) {
            const voll = A.filter((v) => v === v), rms = voll.length ? Math.sqrt(voll.reduce((s, v) => s + v * v, 0) / voll.length) : 0; // prettier-ignore
            zeilen.push(`${k * 30}°/${h}m: ${steht ? "" : "Ruhe>2s "}${g1 && g2 ? "" : "kein Bild "}grob ${grob.length} ${vor ? vor.join(",") : "-"}px ${vs.length}/${roh} Blöcke · Gitter ${((100 * voll.length) / A.length).toFixed(0)} % · ΔL ${rms.toFixed(1)}`); // prettier-ignore
            continue;
        }
        paare++;
        // Weg je Block in Metern (Gitter-x = Welt-x, Gitter-y = Welt-z), längs = Weg·f, quer = Weg×f
        const wl = vs.map((v) => (v.dx * f[0] + v.dy * f[1]) * z), wq = vs.map((v) => (v.dy * f[0] - v.dx * f[1]) * z); // prettier-ignore
        const med = (s) => s.slice().sort((x, y) => x - y)[s.length >> 1];
        const L = wl.reduce((s, v) => s + v, 0) / wl.length, Q = Math.sqrt(wq.reduce((s, v) => s + v * v, 0) / wq.length); // prettier-ignore
        const [ml, mq] = [med(wl), med(wq)], wink = (Math.atan2(Math.abs(mq), ml) * 180) / Math.PI; // prettier-ignore
        lq.push(L / Math.max(Q, 1e-4));
        ab.push(wink);
        tempo.push(ml / 0.5);
        zeilen.push(`${k * 30}°/${h}m: ${(L / Math.max(Q, 1e-4)).toFixed(2)} ${wink.toFixed(1)}° ${(ml / 0.5).toFixed(2)}m/s quer ${(mq / 0.5).toFixed(2)} ${vs.length}/${roh}B weg ${Math.hypot(...vor).toFixed(0)}px/4`); // prettier-ignore
    }
    HU.time.value = uhr0;
    if (typeof fov0 === "number") K.fov = fov0;
    if (K.updateProjectionMatrix) K.updateProjectionMatrix();
    K.position.copy(alt[0]);
    ku.target.copy(alt[1]);
    [ku.minDistance, ku.maxDistance] = [alt[2], alt[3]];
    if (ku.update) ku.update();
    const r = (v, d = 2) => (v == null ? null : +v.toFixed(d));
    return {
        laengs_quer: { wert: lq.length ? r(Math.min(...lq)) : null, band: [1.5, 1e9] },
        richtung_abw_grad: { wert: ab.length ? r(Math.max(...ab), 1) : null, band: [0, 20] },
        bild_posen: { wert: paare, band: [12, 12] },
        bach_breite_m: { wert: r(breite), band: [9, 10] },
        tempo_ms_median: tempo.length ? r(tempo.slice().sort((x, y) => x - y)[tempo.length >> 1]) : null,
        fluss_gesetz_ms: adv == null ? null : r(adv),
        uhr_haelt: { wert: uhrHaelt, band: [12, 12] },
        selbsttest_zellen: { wert: r(selbst, 3), band: [0, 0.25] },
        posen: zeilen.join(" · "),
    };
}
const MASSE = {
    // die Kosten der geteilten Gruppen am Renderer der Welt (worlds/bild, `buehne({ stamm: true })`): je gezeichnetem Bild der Bühne
    // die geladenen geteilten Gruppen (bild-diaet `_diaetGruppeLaden`), die Abschnitte der Ansicht und ihre Glieder — Band: EIN
    // Puffer der Ansicht je Bild (Chrome for Developers 2025, „Rendering scenes with thousands of objects“: die Kamera in Gruppe 0,
    // ein writeBuffer je Bild)
    ladungen: {
        wozu: "geteilte Ladungen und Abschnitte je Bild über sechs Bilder der Bühne (höchstens 1,4 s), Glieder der Ansicht (nur mit dem Renderer der Welt)",
        code: "const A = typeof AnazhRealm === 'function' ? AnazhRealm._ansicht : null; const B = (window.__studio && window.__studio.buehnen || [])[0]; if (!A || !B) return { ladungen: null }; const [l0, a0, b0] = [A.ladungen | 0, A.abschnitte | 0, B.bildN]; await new Promise((ok) => { const t = () => (B.bildN - b0 >= 6 ? ok() : requestAnimationFrame(t)); requestAnimationFrame(t); setTimeout(ok, 1400); }); const n = B.bildN - b0; return { ladungen: n ? +((A.ladungen - l0) / n).toFixed(1) : null, abschnitte: n ? +((A.abschnitte - a0) / n).toFixed(1) : null, glieder: A.glieder.length, bilder: n };", // prettier-ignore
    },
    // DAS BAND DER GALAXIE am Himmel der Bühne (worlds/bild `?nacht`, welt-licht `kosmosBandLicht`: Scheibe + Bauch, der glatte Teil
    // ohne Wolken und Risse): der Anteil seines Lichts binnen ±10° um die Ebene (gleichverteilt 0,17; die Milchstraße trägt ihr diffuses
    // Licht zu mehr als der Hälfte dort — ESO/Brunier 2009 eso0932a), die größte Breite seines Firsts je 10° Länge (Band ±5°) und das
    // Zentrum gegen den Rand (l 0 gegen l 90, |b| < 2°). 2° in der Breite, 4° in der Länge über die Kugel, rein, eine Scheibe je Zeile
    band: {
        wozu: "Anteil des Band-Lichts in ±10° um die Ebene (Soll ≥ 0,3), größte Breite des Firsts je 10° Länge (Soll ≤ 5°), Zentrum ÷ Rand",
        code: "const S = (window.__studio && window.__studio.buehnen || [])[0]; const L = window.__weltLicht; if (!S || !S.wirt || !L) return { band_anteil: null }; const B = L.kosmosBand(S.wirt._kosmosJetzt().K); const c0 = -B.aussen[0], s0 = -B.aussen[1]; const rad = Math.PI / 180; let alles = 0, innen = 0, first = 0; const licht = (l, b) => { const cl = Math.cos(l * rad), sl = Math.sin(l * rad), cb = Math.cos(b * rad); const gx = cb * cl, gy = cb * sl; return L.kosmosBandLicht(B, [gx * c0 - gy * s0, gx * s0 + gy * c0, Math.sin(b * rad)]); }; const kamm = {}; const scheibe = window.__scheibe || (() => new Promise((ok) => setTimeout(ok, 0))); for (let b = -89; b < 90; b += 2) { await scheibe(); const w = Math.cos(b * rad); for (let l = -178; l < 180; l += 4) { const I = licht(l, b); alles += I * w; if (Math.abs(b) < 10) innen += I * w; const j = Math.floor((l + 180) / 10); if (!kamm[j] || I > kamm[j][0]) kamm[j] = [I, b]; } } for (const j in kamm) first = Math.max(first, Math.abs(kamm[j][1])); const zr = licht(0, 1) / Math.max(licht(90, 1), 1e-30); return { band_anteil: { wert: +(innen / alles).toFixed(3), band: [0.3, 1] }, first_grad: { wert: first, band: [0, 5] }, zentrum_rand: +zr.toFixed(2), bauch_anteil: B.bauch ? +B.bauch.anteil.toFixed(3) : null };", // prettier-ignore
    },
    // DAS MOOS JE FEUCHTE-DRITTEL auf dem Beet des Waldbodens (worlds/gelaende/boden-moos.js, C51): der Flächen-Anteil je Drittel gegen
    // Bartels et al. 2018 (Front. Plant Sci. 9:858, Tab. 1: Nadel 30,99 · Misch 19,79 · Laub 2,83 % je 2 × 2 m), Band ± 20 %, und
    // der geschlossene Anteil (Gewicht ≥ 0,9) — im Teppich deckt das Moos ganz, nicht als blasser Schleier
    moosAnteile: {
        wozu: "Moos % nass · feucht · trocken (Soll 31,0 / 19,8 / 2,8 ± 20 %), Abweichung der Anteile (Soll ≤ 10 %), geschlossen % je Drittel (Soll nass ≥ 20)",
        code: "const B = globalThis.__bodenMoos; if (!B) return { fehlt: 'kein Beet (__bodenMoos)' }; let s = B.stand(); for (let i = 0; i < 80 && !s.moos && !s.fehler; i++) { await new Promise((ok) => setTimeout(ok, 100)); s = B.stand(); } if (!s.moos) return { fehlt: s.fehler || 'das Beet legte sich nicht' }; const m = s.moos; return { moos_nass: { wert: m.moos[0], band: [24.8, 37.2] }, moos_feucht: { wert: m.moos[1], band: [15.8, 23.8] }, moos_trocken: { wert: m.moos[2], band: [0, 5] }, anteile_abw_pct: { wert: m.anteileAbwPct, band: [0, 10] }, geschlossen_nass: { wert: m.geschlossen ? m.geschlossen[0] : null, band: [20, 100] }, geschlossen_feucht: m.geschlossen ? m.geschlossen[1] : null, bruch: m.bruch ? 1 : 0 };", // prettier-ignore
    },
    // DIE DECKE (B15a platz5 11.12., Tesky 1992 USDA FEIS: der Federmoos-Teppich 3–10 cm deckt Fuge und Kante): am Rand der Teppiche
    // springt der Faktor des Bilds nicht mehr auf der Zellkante des Schutts, unter geschlossenem Moos bleibt keine Fuge dunkel —
    // gerechnet mit dem Gesetz selbst (`schuttKorn`, `moosDecke` über ZAHL, worlds/gelaende/boden-moos.js `decke`), dazu der Nerv
    moosDecke: {
        wozu: "Grenze auf Zellfuge % (Soll ≤ 40) · Fuge unter geschlossenem Moos sichtbar % (Soll ≤ 20) · je alt (Korn × Polster) und neu · Nerv moosDeckeHaelt",
        code: "const B = globalThis.__bodenMoos; if (!B) return { fehlt: 'kein Beet (__bodenMoos)' }; let s = B.stand(); for (let i = 0; i < 80 && !s.moos && !s.fehler; i++) { await new Promise((ok) => setTimeout(ok, 100)); s = B.stand(); } const d = s.moos && s.moos.decke; if (!d) return { fehlt: s.fehler || 'das Beet trägt keine Decke' }; return { grenze_auf_fuge_pct: { wert: d.grenzeAufFuge[1], band: [0, 40] }, grenze_alt_pct: d.grenzeAufFuge[0], fuge_unter_decke_pct: { wert: d.fugeUnterDecke[1], band: [0, 20] }, fuge_alt_pct: d.fugeUnterDecke[0], punkte: d.punkte, nerv_probe: d.nerv ? 1 : 0, bruch: d.bruch ? 1 : 0 };", // prettier-ignore
    },
    // DIE FERNE AUS β UND s (luft1 9.12., erleben.bild.ferne#1; Koschmieder 1924, Hansen & Travis 1974): der Wirt der Bühne trägt die
    // Luft der Welt (`_luftBeta`, `_luftSpektrum`) — je Wetter der Welt an V/4, V/2, V der Restkontrast je Kanal, den das Bild trägt,
    // gegen e^{−β(λ)s} des Kerns (wolken-core `LUFT_GLIED.ferneTafel`), die Sicht des Bilds gegen die des Gesetzes, der Selbsttest des Nervs
    ferne: {
        wozu: "T/T_soll je Kanal an 12 Posen (4 Wetter × 3 Wege, Soll 0,8–1,2), Sicht Bild ÷ Gesetz (Soll ≥ 0,8), Fehler des Nerv-Selbsttests (Soll 0)",
        code: "const S = (window.__studio && window.__studio.buehnen || [])[0]; const x = S && S.wirt; if (!x || !x._luftBeta) return { tt_min: null }; if (!x._luftGlied) return { tt_min: null, kern: 'ohne LUFT_GLIED' }; const W = AnazhRealm.WEATHER_FIELD, G = x._atmoGesetz(), R = x._luftGlied(), E = x._luftErde(); const F = { sunny: W.sunny, foggy: W.foggy, rainy: W.rainy, stormy: W.stormy }; const t = R.ferneTafel(G, F, W.sunny, W.stormy, (k) => { const b = x._luftBeta(F[k]); return { beta: b, spektrum: x._luftSpektrum(b, null, new T.Vector3()).toArray() }; }, E); return { tt_min: { wert: +t.lo.toFixed(3), band: [0.8, 1.2] }, tt_max: { wert: +t.hi.toFixed(3), band: [0.8, 1.2] }, ferne: { wert: +t.ferne.toFixed(3), band: [0.8, 1] }, posen: t.posen, nerv_fehler: { wert: R.ferneProbe(G, W.sunny, W.stormy).length + R.ferneMonotonProbe(G, W.sunny, W.stormy).length + R.teilungProbe(G, W.sunny, W.stormy).length, band: [0, 0] } };", // prettier-ignore
    },
    lavaSchnee: {
        wozu: "Schnee auf der Lava der Bühne (B13a, Edwards 2015: über 0 °C liegt keine Decke): Haut °C, Texel der Decke in den Kronen-Karten, Anteil warm (Byte A ≥ 1), je Texel die Haut SEINER Dicke (der dünne Rand kühlt früher): Schnee auf warmer Haut (Soll 0 %), kalte Haut bedeckt (Soll 100 %); das Vorher am selben Bild: das Byte bis B13a endete am Draper-Punkt mit 0 (heute A ≤ 1), dort lag Schnee auf warmer Haut",
        code: "const e = globalThis.__boden && __boden.studio.buehne.wirt; const st = (globalThis.__boden && __boden.stand().lava) || null; if (!e || !st) return { fehlt: 'keine Lava auf der Bühne (__boden.lava)' }; const G = globalThis.__gelaendeCore, sto = { stein: e._stoff('stein') }, H = new Map(); const haut = (b) => { let T = H.get(b); if (T === undefined) H.set(b, (T = G.lava(st.s, false, st.ort[2], sto, (b / 255) * G.LAVA.dicke).temperatur)); return T; }; let d = 0, m = 0, nw = 0, sw = 0, al = 0, kb = 0; for (const s of (e.state.wegeKarte || { stufen: [] }).stufen) { const [B, A] = [s.kronen.lava, s.kronen.glut]; for (let k = 0; k < B.length; k++) if (B[k] > 0) { d++; if (A[k] > 0) m++; if (haut(B[k]) > 0) { nw++; if (A[k] === 0) sw++; if (A[k] <= 1) al++; } else if (A[k] === 0) kb++; } } return { hautC: st.haut, krusteM: st.kruste, glutEndeS: st.glutEndeS, lavaTexel: d, warmTexel: nw, warmPct: d ? +((100 * m) / d).toFixed(1) : 0, schneeAufWarmPct: nw ? +((100 * sw) / nw).toFixed(1) : 0, schneeAufWarmVorherPct: nw ? +((100 * al) / nw).toFixed(1) : 0, kaltBedecktPct: d > nw ? +((100 * kb) / (d - nw)).toFixed(1) : null };", // prettier-ignore
    },
    // DIE SPIEGEL-TREUE IM STUDIO (platz6 10.12., Schlange C61): die Welt der Bühne (`window.anazhRealm`, worlds/gelaende) mit
    // Wasser und Spiegel-Pass an 12 Posen (4 Uhren × 3 Wetter) — Block-Luma des Wassers gegen den idealen Spiegel-Partner aus der
    // Tiefe der Aufnahme, Pearson je Block-Zeile (die EINE Achse `spiegelPartner`/`spiegelPearson` der Abnahme); Soll ≥ 0,6
    // (Llyn Padarn r 0,922 als Bild der Realität)
    spiegel: {
        wozu: "spiegelTreue des Wassers an 12 Posen (4 Uhren × 3 Wetter, Soll ≥ 0,6), kleinste und Mittel, Wasser-Anteil des Bilds",
        get code() {
            const { ABNAHME_INSTALL } = require("./abnahme-urteil.cjs");
            return `if (!window.__klassenMasse) { ${ABNAHME_INSTALL} } return await (${spiegelMassSeite})();`;
        },
    },
    // DIE STRÖMUNG IM BILD (werkzeug1 11.12., Schlange C76, planet.wasser.stroemung#2): optischer Fluss zweier Bilder 0,5 s auseinander
    // auf dem See der Bühne an 12 Posen (12 Richtungen der Strömung, Höhe 6 · 9 · 12 m) — längs ÷ quer Soll ≥ 1,5 und Richtung ≤ 20°
    // (LSPIV, Fujita, Muste & Kruger 1998; echte gerade Gerinne quer 1–3 % von längs, Nezu & Nakagawa 1993)
    stroemung: {
        wozu: "längs ÷ quer des Bild-Flusses auf dem Wasser (Soll ≥ 1,5), Richtung gegen die Strömung (Soll ≤ 20°), 12 Bildpaare 0,5 s, Tempo m/s",
        code: `return await (${stroemungMassSeite})(${optischerFluss});`,
    },
    kasten: {
        wozu: "Länge × Breite × Höhe des Werks in Metern, im eigenen Rahmen (ohne seine Drehung in der Szene) — die Elle der Blaupause",
        code: "const s = kasten(w); return { laenge: +Math.max(s.x, s.z).toFixed(3), breite: +Math.min(s.x, s.z).toFixed(3), hoehe: +s.y.toFixed(3) };", // prettier-ignore
    },
    streckung: {
        wozu: "Länge durch Höhe des Werks (Rind ≈ 2,5 Kopflängen am Widerrist liest sich als L/H; ein GT ≈ 3,5)",
        code: "const s = kasten(w); return { streckung: +(Math.max(s.x, s.z) / s.y).toFixed(3) };",
    },
    schwebe: {
        wozu: "der tiefste Punkt des Werks über dem Grund der Szene (y = 0) in Metern — Hufe und Räder stehen bei 0",
        code: "const b = new T.Box3().setFromObject(w); return { schwebe: +b.min.y.toFixed(3) };",
    },
    dreiecke: {
        wozu: "Dreiecke des Werks (sichtbare Meshes, Instanzen gezählt)",
        code: "let n = 0; w.traverse((m) => { if (!m.isMesh || !m.visible || !m.geometry) return; const g = m.geometry; n += ((m.isInstancedMesh ? m.count : 1) * (g.index ? g.index.count : g.attributes.position.count)) / 3; }); return { dreiecke: Math.round(n) };", // prettier-ignore
    },
};
// `--mass` → { code (für die Seite), namen: [„@kasten“, „kopf (frei)“] } — ein freier Code ohne Namen fällt (er starb mit dem Fenster
// seines Machers): `@name[,@name]` aus MASSE oder `name=<code>`
// DER NERV DER CSP (rein, O(Länge)): die Seite des Studios trägt `script-src 'self' blob:` ohne 'unsafe-eval' (CSP Level 3, W3C 2023);
// der Inspektor erlaubt den Bau von Code aus Text nur bis zum ersten `await` seines Ausdrucks — jeder Bau danach warf (A239: das Paar
// des Entwurfs verlor seine untere Reihe, 1 von 3) · Täter ist der genannte Code
function seiteBautCode(code, name) {
    const m = /\bnew\s+Function\b|(?:^|[^.\w$])Function\s*\(|\(\s*0\s*,\s*eval\s*\)|(?:^|[^.\w$'"`])eval\s*\(/.exec(String(code || ""));
    return m ? `NERV seiteBautCode: ${name} baut Code aus Text in der Seite („${m[0].trim()}“) — unter der CSP des Studios wirft das nach dem ersten await (EvalError 'unsafe-eval'); Rechner reisen als Quelltext im Ausdruck — Täter ${name}` : null; // prettier-ignore
}
// DAS TOR DER SEITE (rein, O(Länge)): jeder Ausdruck (`Runtime.evaluate`) und jedes Skript vor dem ersten Dokument, das der Halter
// reicht, geht durch diese Ratsche — nur ein Code mit `await` kann nach dem Ruf bauen; der Name ist seine `sourceURL`, sonst die Methode
function torDerSeite(methode, p, name) {
    const code = String((p && (p.expression || p.source)) || "");
    if (!/\bawait\b/.test(code)) return null;
    const q = /\/\/# sourceURL=(\S+)/.exec(code);
    return seiteBautCode(code, name || (q ? q[1] : `${methode} „${code.slice(0, 60).replace(/\s+/g, " ")}…“`));
}

function massPlan(text) {
    const t = String(text || "").trim();
    if (!t) return null;
    const teile = [];
    if (/^@[\w-]+(\s*[, ]\s*@[\w-]+)*$/.test(t)) {
        for (const n of t.split(/[\s,]+/).map((x) => x.slice(1))) {
            if (!MASSE[n]) throw new Error(`studio reihe --mass: das Maß „@${n}“ liegt nicht in scripts/lib/referenz-bogen.cjs MASSE — ${Object.keys(MASSE).map((k) => "@" + k).join(" · ")}`); // prettier-ignore
            teile.push({ name: n, code: MASSE[n].code, von: "@" + n });
        }
    } else {
        const m = /^([\w-]+)\s*=\s*([\s\S]+)$/.exec(t);
        if (!m || /^(return|const|let|var|await)$/.test(m[1])) throw new Error(`studio reihe --mass: ein Maß trägt einen Namen — \`--mass @name[,@name]\` (${Object.keys(MASSE).map((k) => "@" + k).join(" · ")}) oder \`--mass "name=<code>"\`; ein Maß, das dich besser machte, gehört mit Namen in scripts/lib/referenz-bogen.cjs MASSE`); // prettier-ignore
        teile.push({ name: m[1], code: m[2], von: `${m[1]} (frei)` });
    }
    const code = `const __s = window.__studio || {}, __b = __s.bruecke, __q = __b && __b.panorama ? await __b.panorama() : null; const T = (__q && __q.THREE) || window.THREE; const __B = (__s.buehnen || [])[0]; const w = (${WERK_FINDEN})((__B && __B.szene) || (__q && __q.scene), T).obj; const __r = {};
const kasten = (o) => { const q = o.quaternion.clone(); o.quaternion.identity(); o.updateMatrixWorld(true); const s = new T.Box3().setFromObject(o).getSize(new T.Vector3()); o.quaternion.copy(q); o.updateMatrixWorld(true); return s; };
${teile.map((p) => `{ const v = await (async (w, T) => { ${p.code}\n})(w, T); if (v && typeof v === "object" && !("wert" in v)) Object.assign(__r, v); else __r[${JSON.stringify(p.name)}] = v; }`).join("\n")}
return __r;`; // prettier-ignore
    return { code, namen: teile.map((p) => p.von) };
}

// DER SELBSTTEST (rein, Millisekunden): CIEDE2000 am Paar 1 der Tafel von Sharma u. a. (2005: 2,0425), der Umriss einer dunklen Ellipse
// vor hellem Grund mit dunklem Wald im Ring (Fläche π·35·22 = 2 419 px ± 2 %), die Deckung zweier versetzter Rechtecke (0,6), das
// Maß ohne Namen fällt
function selbsttest() {
    const K = KERN(), f = []; // prettier-ignore
    // A86 das Maß der Bühne an den Zahlen von moos (Maske 0,453 × 0,113 des Bilds bei 4,96 E, fov 34°) und motorrad (Werk der Seite):
    // die Mutante „immer Meter“ reißt an Faktor 30, die Mutante „immer einpassen“ am Motorrad von halber Größe
    const mE = { werk: false, umriss: [0.216, 0.445, 0.669, 0.558], abstand: 4.9644, fov: 34, aspect: 1.0526 }, mK = K.buehneMass(mE, { bild: [1, 1] }).entwurf; // prettier-ignore
    const bm = (r) => K.buehneMass(mE, { bild: mK.map((v) => v * r) }), mo = K.buehneMass({ werk: true, groesse: [2.13, 1.3, 0.54] }, { raum: [1.065, 0.65, 0.27] }); // prettier-ignore
    if (!mK || Math.abs(mK[0] - 1.447) > 0.01 || Math.abs(mK[1] - 0.343) > 0.01) f.push(`A86 die Kiste der Maske von moos ${mK} statt 1,447 × 0,343 E`);
    if (bm(1).k !== 1 || bm(1).einheit) f.push("A86 gleich groß: das Maß ist nicht 1 m = 1 m");
    if (!bm(1 / 30).einheit || Math.abs(bm(1 / 30).k - 1 / 30) > 1e-6) f.push(`A86 Faktor 30 kleiner: k ${bm(1 / 30).k} statt 0,0333 (die Mutante „immer Meter“)`);
    if (!bm(30).einheit || Math.abs(bm(30).k - 30) > 1e-6) f.push(`A86 Faktor 30 größer: k ${bm(30).k} statt 30`);
    if (K.buehneMass({ werk: false, abstand: 5, fov: 34 }, { bild: [1, 1] }).von !== null || K.buehneMass(null, null).k !== 1) f.push("A86 ohne Kiste: das Maß erfindet eine Kiste");
    if (mo.k !== 1 || mo.von !== "Werk der Seite") f.push(`A86 Motorrad halber Größe: k ${mo.k} statt 1 (die Mutante „immer einpassen“)`);
    // A86 das Einpassen am Umriss: nur im Einheiten-Pfad und ohne Bühne, nie bei 1 m = 1 m (Mutante „immer Meter“ reißt an moos,
    // „immer einpassen“ am Motorrad halber Größe), nie gegen die feste Kamera G
    if (!K.buehneEinpassen(null, true, bm(1 / 30))) f.push("A86 moos in Einheiten: der Abstand wird nicht am Umriss eingepasst (die Mutante „immer Meter“)");
    if (K.buehneEinpassen(null, true, mo)) f.push("A86 Motorrad halber Größe: der Abstand wird eingepasst statt 1 m = 1 m (die Mutante „immer einpassen“)");
    if (!K.buehneEinpassen(null, false, null)) f.push("A86 ohne Bühne: das Einpassen am Umriss fällt aus");
    // C294 die Bühne schlägt jede Sicht: zerfall (az 7,6 · el 64,7 · fov 27) steht, eine Bühne ohne Kamera nennt ihre Felder, der Rahmen braucht keine
    if (K.buehneSichtFehlt({ az: 7.6, el: 64.7, fov: 27 }).length || K.buehneSichtFehlt({ fov: 30 }).join() !== "az,el" || K.buehneSichtFehlt({}).join() !== "az,el,fov" || K.buehneSichtFehlt({ rahmen: { flaeche: 1 } }).length) f.push("C294 buehneSichtFehlt nennt die fehlenden Felder der Bühne nicht (Mutante „eine Bühne ohne Kamera wird gesucht“)"); // prettier-ignore
    if (!/let G = !buSteht &&/.test(String(EINPASSEN)) || !/if \(buFehlt\.length\) return \{ fehlt:/.test(String(EINPASSEN))) f.push("C294 eine gemerkte Sicht schlägt die Bühne des Entwurfs, oder die Bühne ohne Kamera rät (Mutante „gemerkte Rate-Sicht 285°/0° statt 7,6°/64,7°“)"); // prettier-ignore
    if (K.buehneEinpassen({ d: 3 }, true, bm(1 / 30)) || K.buehneEinpassen({ d: 3 }, false, null)) f.push("A86 feste Kamera: das Einpassen überschreibt sie");
    if (K.buehneMassHaelt({ kiste: { k: 1, anteilWerk: 0.11, anteilEntwurf: 0.113 } }) !== null) f.push("A86 der Nerv buehneMassHaelt feuert im Band");
    // A239 die Mutante „der Wald fällt aus der Maske“ (fluss Zug 6: Kiste der Maske 121 × 3,32 × 131 E gegen Werk 167 × 34,5 × 148 m) feuert in
    // der Höhe; dieselbe Kiste im Maß (mo, alle Achsen ½) schweigt
    const fl = K.buehneMass({ werk: true, groesse: [121.05, 3.32, 130.99] }, { raum: [167, 34.5, 148] });
    if (!/ragt in der Höhe 4,1\d?-fach/.test(K.maskeTraegtWerk({ kiste: fl }) || "")) f.push(`A239 der Nerv maskeTraegtWerk schweigt, wo der Wald aus der Maske fiel (${K.maskeTraegtWerk({ kiste: fl })})`); // prettier-ignore
    if (K.maskeTraegtWerk({ kiste: mo }) !== null || K.maskeTraegtWerk({ kiste: K.buehneMass(null, null) }) !== null) f.push("A239 der Nerv maskeTraegtWerk feuert bei der Kiste im Maß oder ohne Kiste"); // prettier-ignore
    // A239 die Farbe je Punkt sieht die Struktur, die das Flächen-Mittel frisst: links ein flaches Grau gegen Streifen gleichen Mittels
    // (Mittel-ΔE00 ≈ 1,6), rechts dasselbe Bild — links Median > 5 (gemessen 20,9) und Kontrast ≈ 0, rechts 0 und 1
    {
        const W = 200, H = 20, gr = (v) => [v, v, v, 255]; // prettier-ignore
        const fo = new Uint8ClampedArray(W * H * 4), wk = new Uint8ClampedArray(W * H * 4), mk = new Uint8Array(W * H).fill(1); // prettier-ignore
        for (let i = 0; i < W * H; i++) fo.set(gr((i % W) >> 2 & 1 ? 200 : 60), 4 * i), wk.set(i % W < 67 ? gr(130) : gr((i % W) >> 2 & 1 ? 200 : 60), 4 * i); // prettier-ignore
        const jp = K.farbeJePunkt(wk, fo, mk, mk, W, H);
        if (!(jp.drittel[0] > 5 && jp.drittel[2] === 0 && jp.kontrastDrittel[0] < 0.2 && Math.abs(jp.kontrastDrittel[2] - 1) < 0.05 && jp.r === 1)) f.push(`A239 farbeJePunkt sieht die Struktur nicht (Drittel ${jp.drittel.join("/")}, Kontrast ${jp.kontrastDrittel.join("/")}, r ${jp.r})`); // prettier-ignore
    }
    // B15d die Kamera der Seite in Metern an den Zahlen von moos (CAM_BASE 4,12.2,14 → CAM_LOOK 0,8.6,−6 cm um die Mitte des Felsens):
    // Az 11,31°, El 10,01°, Auge 20,7 cm; die Mitte liegt unter dem Blick, das Auge steht über ihr (sy > 0)
    const ks = K.kameraSeite([0.04, 0.122, 0.14], [0, 0.086, -0.06], [0, 0.03, -0.05]);
    if (!ks || Math.abs(ks.az - 11.31) > 0.05 || Math.abs(ks.el - 10.01) > 0.05 || Math.abs(ks.d - 0.2072) > 0.002) f.push(`B15d die Kamera der Seite: Az ${ks && ks.az} · El ${ks && ks.el} · d ${ks && ks.d} statt 11,31° · 10,01° · 0,207 m`); // prettier-ignore
    if (ks && (Math.abs(ks.sx) > 0.003 || !(ks.sy > 0.04))) f.push(`B15d die Kamera der Seite: Versatz ${ks.sx} · ${ks.sy} — die Mitte unter dem Blick hebt das Auge nicht`); // prettier-ignore
    if (K.kameraSeite([1, 1, 1], [1, 1, 1], [0, 0, 0]) !== null) f.push("B15d die Kamera der Seite: Auge auf dem Ziel erfindet eine Richtung");
    if (!/Faktor 0,27 jenseits 2/.test(K.buehneMassHaelt({ kiste: { k: 1, anteilWerk: 0.03, anteilEntwurf: 0.113 } }) || "")) f.push("A86 der Nerv buehneMassHaelt schweigt bei 3 % gegen 11,3 % der Bildhöhe");
    // C8 die Mutante „Ziel am Ursprung, Werk bei x = 3“ (Kiste der Zehe 1 × 0,3 × 1,2 m) feuert, das Ziel in der Kiste schweigt
    if (!/liegt 3 m neben/.test(K.buehneZielHaelt({ kiste: { ziel: [0, 0.15, 0], werkMitte: [3, 0.15, 0], werkHalb: 0.81 } }) || "")) f.push("C8 der Nerv buehneZielHaelt schweigt beim Ziel am Ursprung, Werk bei x = 3");
    if (K.buehneZielHaelt({ kiste: { ziel: [3.04, 0.1, 0.05], werkMitte: [3, 0.15, 0], werkHalb: 0.81 } }) !== null) f.push("C8 der Nerv buehneZielHaelt feuert beim Ziel in der Kiste des Werks");
    // C8 die Mutante „die Mitte der ganzen Szene ankert“ (moos werk false: UMRISS 73 → 8 %) — ohne Werk kein Anker, mit Werk die Mitte
    if (K.buehneAnker({ werk: false, mitte: [0.0143, 0.1081, -0.9621] }) !== null || String(K.buehneAnker({ werk: true, mitte: [-0.04, -0.15, -0.2] })) !== "-0.04,-0.15,-0.2") f.push("C8 der Anker der Sicht nimmt die Mitte der ganzen Szene (Seite ohne Werk) oder verliert die des Werks"); // prettier-ignore
    const gz = { grund: "geschlossen" };
    if (geschlossenHaelt(gz, { himmelSichtbar: 0, grund: true, far: 0.6, motiv: 0.21, r: 0.2 }) !== null || geschlossenHaelt({ grund: "farbe" }, null) !== null) f.push("A89 der Nerv geschlossenHaelt feuert an einer geschlossenen Bühne oder ohne Glied"); // prettier-ignore
    if (!/2 Himmel/.test(geschlossenHaelt(gz, { himmelSichtbar: 2, grund: true, far: 0.6, motiv: 0.21, r: 0.2 }) || "") || !/schneidet das Werk/.test(geschlossenHaelt(gz, { himmelSichtbar: 0, grund: true, far: 0.3, motiv: 0.21, r: 0.2 }) || "") || !/kein Grund/.test(geschlossenHaelt(gz, null) || "")) f.push("A89 der Nerv geschlossenHaelt schweigt bei sichtbarem Himmel, einer Ferne im Werk oder ohne Grund"); // prettier-ignore
    if (!/Kiste der Maske 1,45 × 0,343 E gegen Werk .*1 E = 0,0333 m/.test(massZeile({ ...bm(1 / 30), k: 0.0333, entwurf: [1.45, 0.343], werk: [0.0482, 0.0114] }))) f.push("A86 die Zeile des Maßes nennt nicht Kiste gegen Kiste");
    const d = K.de00([50, 2.6772, -79.7751], [50, 0, -82.7485]);
    if (Math.abs(d - 2.0425) > 1e-3) f.push(`ΔE00 Paar 1: ${d.toFixed(4)} statt 2,0425`);
    const w = 120, h = 90, px = new Uint8ClampedArray(w * h * 4); // prettier-ignore
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const v = (((x - 60) / 35) ** 2 + ((y - 50) / 22) ** 2 < 1 ? 50 : y < 15 ? 45 : 200) + ((x * 7 + y * 13) % 11) - 5;
            px.set([v, v, v, 255], 4 * (y * w + x));
        }
    const n = K.flaeche(K.segmentiere(px, w, h, [10, 10, 110, 85]), w, h).n;
    if (Math.abs(n / 2419 - 1) > 0.02) f.push(`Umriss der Ellipse: ${n} px statt 2 419`);
    const a = new Uint8Array(800), b = new Uint8Array(800); // prettier-ignore
    for (let y = 5; y < 15; y++) for (let x = 5; x < 25; x++) (a[y * 40 + x] = 1), (b[y * 40 + x + 5] = 1);
    if (Math.abs(K.deckung(a, b) - 0.6) > 1e-9) f.push(`Deckung der Rechtecke ${K.deckung(a, b)} statt 0,6`);
    // das Spektrum: eine Welle mit 10 Zyklen je Breite liegt unter der Schwelle 20, eine mit 40 darüber, 1/f-Amplitude (Field 1987) dazwischen
    const welle = (z) => Float64Array.from({ length: 192 * 128 }, (_, i) => Math.sin((2 * Math.PI * z * (i % 192)) / 192));
    const [s10, s40] = [K.spektrumUeber(welle(10), 192, 128), K.spektrumUeber(welle(40), 192, 128)];
    if (!(s10 < 0.02 && s40 > 0.98)) f.push(`Spektrum über 1/20 der Breite: 10 Zyklen ${s10.toFixed(3)} (Soll < 0,02), 40 Zyklen ${s40.toFixed(3)} (Soll > 0,98)`); // prettier-ignore
    const rosa = new Float64Array(256 * 256);
    for (let k = 1; k < 128; k++) for (let i = 0; i < rosa.length; i++) rosa[i] += Math.sin((2 * Math.PI * k * (i % 256)) / 256 + k * 2.3) / k;
    const sr = K.spektrumUeber(rosa, 256, 256);
    if (!(sr > 0.01 && sr < 0.06)) f.push(`Spektrum 1/f längs der Breite: ${sr.toFixed(3)} (Soll 0,01 … 0,06: Σ 1/k² über 20 ÷ Σ 1/k²)`);
    // das Blindpaar: gleiche Seiten → 50 %; ein graues Foto (σ fällt auf 1 ΔE00) gegen ein Werk 1,466 L* heller → d′ 1,466 → 85 %; 10 L* → ≥ 99,9 %
    const grau = (n, L) => Float32Array.from({ length: 3 * n }, (_, i) => (i % 3 ? 0 : L));
    const zg = K.zweiwahl(grau(256, 50), grau(256, 50), 16, 16), z85 = K.zweiwahl(grau(64, 51.466), grau(256, 50), 16, 16), z10 = K.zweiwahl(grau(64, 60), grau(256, 50), 16, 16); // prettier-ignore
    if (!(Math.abs(zg.pc - 50) < 0.1 && Math.abs(z85.pc - 85) < 0.1 && z10.pc > 99.9)) f.push(`Blindpaar 2AFC: gleich ${zg.pc.toFixed(2)} (Soll 50), d′ 1,466 ${z85.pc.toFixed(2)} (Soll 85), 10 L* ${z10.pc.toFixed(2)} (Soll > 99,9)`); // prettier-ignore
    // (A49) die Gestalt im Blindpaar: eine gewölbte Zehe (Ellipse, L* der Kuppel im Licht von oben, Korn) gegen vier Werke — dasselbe Foto
    // → 50 %; ein zweiter Ausschnitt (1 px versetzt) ≤ 60 %; die flache Platte in Farbe und Korn der Referenz > 97 %, Gestalt ganz in d′;
    // der rechte Umriss ohne Wölbung > 85 %, das Relief trägt
    const GW = 96, GH = 72, korn = (x, y) => (((x * 7 + y * 13) % 11) - 5) * 0.6; // prettier-ignore
    const zehe = (dx) => {
        const r = new Uint8Array(GW * GH), L = new Float32Array(GW * GH); // prettier-ignore
        for (let y = 0; y < GH; y++)
            for (let x = 0; x < GW; x++) {
                const q = ((x - 48 - dx) / 30) ** 2 + ((y - 40) / 18) ** 2, o = (y - 22) / 36; // prettier-ignore
                (r[y * GW + x] = q < 1 ? 1 : 0), (L[y * GW + x] = q < 1 ? 25 + 30 * Math.sqrt(1 - q) * (1 - 0.5 * o) + korn(x, y) : 70);
            }
        return { r, L };
    };
    const stoffVon = (L, dx) => Float32Array.from({ length: 3 * 200 }, (_, i) => (i % 3 ? 0 : L[(35 + Math.floor(i / 3 / 20)) * GW + 38 + dx + ((i / 3) % 20 | 0)])); // prettier-ignore
    const Z0 = zehe(0), Z1 = zehe(1), F0 = stoffVon(Z0.L, 0); // prettier-ignore
    const platte = { m: new Uint8Array(GW * GH), L: new Float32Array(GW * GH) };
    for (let y = 50; y < 59; y++) for (let x = 10; x < 87; x++) (platte.m[y * GW + x] = 1), (platte.L[y * GW + x] = 40 + korn(x, y));
    const flach = Float32Array.from(Z0.L, (v, i) => (Z0.r[i] ? 40 + korn(i % GW, (i / GW) | 0) : v));
    const zwG = (W, m, Lw) => K.zweiwahl(W, F0, 20, 10, 4, { r: Z0.r, m, Lr: Z0.L, Lw, w: GW, h: GH });
    const [gGleich, gAus, gPlatte, gFlach] = [zwG(F0, Z0.r, Z0.L), zwG(stoffVon(Z1.L, 1), Z1.r, Z1.L), zwG(F0, platte.m, platte.L), zwG(F0, Z0.r, flach)]; // prettier-ignore
    if (!(Math.abs(gGleich.pc - 50) < 0.1)) f.push(`Gestalt: dasselbe Foto ${gGleich.pc.toFixed(1)} % (Soll 50)`);
    if (!(gAus.pc <= 60)) f.push(`Gestalt: ein zweiter Ausschnitt desselben Fotos ${gAus.pc.toFixed(1)} % (Soll ≤ 60)`);
    if (!(gPlatte.pc > 97 && gPlatte.gestalt.anteil > 0.99)) f.push(`Gestalt: die flache Platte in Farbe und Korn der Referenz ${gPlatte.pc.toFixed(1)} %, Anteil ${gPlatte.gestalt.anteil.toFixed(2)} (Soll > 97 %, 1)`); // prettier-ignore
    if (!(gFlach.pc > 85 && gFlach.gestalt.dRelief > gFlach.gestalt.dUmriss)) f.push(`Gestalt: der rechte Umriss ohne Wölbung ${gFlach.pc.toFixed(1)} %, Relief ${gFlach.gestalt.dRelief.toFixed(2)} ↔ Umriss ${gFlach.gestalt.dUmriss.toFixed(2)} (Soll > 85 %, das Relief trägt)`); // prettier-ignore
    try {
        massPlan("return { a: 1 }");
        f.push("ein Maß ohne Namen ging durch");
    } catch {}
    // gleich mit gleich: zwei Reihen ohne Änderung → keine Abweichung; Stunde, Takt, Wahl, Sicht je beim Namen; die Uhr in der Adresse
    const b0 = { stunde: 0.31, phase: 8.5, wahl: { werk: "kreatur wolf Same 1", query: "", worte: [] }, sicht: { "w.jpg": { az: 330, el: 22, fov: 30, d: 2.1, sx: 0, sy: 0 } } }; // prettier-ignore
    if (bedingungVergleich(b0, JSON.parse(JSON.stringify(b0))).length) f.push("zwei gleiche Bedingungen gelten als verschieden");
    const ab = bedingungVergleich(b0, { ...b0, stunde: 0.92, phase: 9, wahl: { ...b0.wahl, werk: "kreatur fuchs Same 1" }, sicht: { "w.jpg": { ...b0.sicht["w.jpg"], az: 75 } } }); // prettier-ignore
    if (ab.map((x) => x.was).join(",") !== "STUNDE,PHASE,WAHL,SICHT w.jpg") f.push(`Abweichungen ${ab.map((x) => x.was).join(",")} statt STUNDE,PHASE,WAHL,SICHT w.jpg`); // prettier-ignore
    if (!/keine Zahl/.test(bedingungZeile(b0, ab, 1).text) || bedingungZeile(b0, [], 1).rot) f.push("die Fußzeile der Bedingung nennt die Abweichung nicht");
    // (platz6, A21a; FUND e237b2d4cd) das Licht: Vorher ohne Licht-Zug ↔ Nachher unter der Sonne der Referenz ist verschieden; 0,3° Rauschen gleich
    const L0 = lichtBedingung({ sonne: { az: 120, el: 35 }, wetter: "klar" });
    const bL = { ...b0, licht: { "w.jpg": L0 } };
    const abL = bedingungVergleich({ ...b0, licht: { "w.jpg": null } }, bL).map((x) => x.was).join(",");
    if (abL !== "LICHT w.jpg" || bedingungVergleich(bL, { ...b0, licht: { "w.jpg": { ...L0, az: 120.3 } } }).length || lichtBedingung({ fehlt: "kein Licht-Zug" }) !== null) f.push(`GLEICH MIT GLEICH prüft das Licht nicht: ${abL || "keine Abweichung"} (Soll LICHT w.jpg, 0,3° gleich)`); // prettier-ignore
    if (!/Licht w\.jpg Sonne 120°\/35° klar/.test(bedingungZeile(bL, [], 1).text)) f.push(`die Zeile GLEICH MIT GLEICH nennt das Licht nicht: ${bedingungZeile(bL, [], 1).text}`);
    if (sichtSchluessel({ ref: "ab", art: "kreatur", preset: "wolf" }) === sichtSchluessel({ ref: "ab", art: "kreatur", preset: "fuchs" })) f.push("der Schlüssel der Sicht trennt die Presets nicht"); // prettier-ignore
    // vorn und hinten: ein Eintrag des alten Suchers gilt nicht, der Kopf im Foto trennt die Schlüssel, die Zeile nennt den Rücken
    if (sichtGilt("abc|-|-|kreatur|wolf|v1") || !sichtGilt(sichtSchluessel({ ref: "ab" }))) f.push("ein Eintrag des alten Suchers gilt noch");
    if (sichtSchluessel({ ref: "ab", kopf: [0.3, 0.4] }) === sichtSchluessel({ ref: "ab" })) f.push("der Kopf im Foto trennt die Schlüssel nicht");
    if (!/von hinten.*NICHT GEMERKT/.test(sichtSeite({ gemerkt: false, merkbar: false, deckungGestalt: 0.6, seite: { vorn: -0.92, kopf: null, ok: false } }))) f.push("die Zeile nennt die Sicht von hinten nicht"); // prettier-ignore
    if (!/unter 0,4/.test(sichtSeite({ gemerkt: false, merkbar: false, deckungGestalt: 0.31, seite: { vorn: 0.8, kopf: null, ok: true } }))) f.push("die Zeile nennt die zu kleine Deckung nicht"); // prettier-ignore
    if (!/entscheidet die Seite nicht/.test(sichtSeite({ gemerkt: false, merkbar: false, deckungGestalt: 0.6, seite: { vorn: 0.8, kopf: null, ok: true, entschieden: false, jeSeite: { links: 0.58, rechts: 0.6 } } }))) f.push("die Zeile nennt die unentschiedene Seite nicht"); // prettier-ignore
    if (JSON.stringify(kopf("0.3,0.25")) !== "[0.3,0.25]") f.push("--kopf liest sich nicht");
    if (uhrInAdresse("art=wolf", 0.31) !== "art=wolf&uhr=0.31" || uhrInAdresse("uhr=mittag", 0.31) !== "uhr=mittag" || uhrInAdresse("a=1", null) !== "a=1") f.push("die Uhr in der Adresse"); // prettier-ignore
    // die Pose der Referenz: der Blick trennt die Schlüssel, die Zeile nennt den Anteil des Lichts, ein fehlendes Licht nennt den Griff
    if (sichtSchluessel({ ref: "ab", blick: { az: 280, el: 5 } }) === sichtSchluessel({ ref: "ab" }) || !sichtGilt(sichtSchluessel({ ref: "ab", blick: { az: 280, el: 5 } }))) f.push("der Blick der Referenz trennt die Schlüssel nicht"); // prettier-ignore
    const pr = { name: "o/r.jpg", licht: { az: 15, el: 50, art: "sonne" }, blick: { az: 280, el: 5, fov: null } };
    const lz = lichtZeile({ pose: { zumWerk: 282.5, el: 5 }, poseRef: pr, farbe: { gesamt: 18.4, werkL: 40 }, farbeBuehne: { gesamt: 26.9, werkL: 16 }, licht: { sonne: { az: 15, el: 49.8 }, uhr: 0.41, dreh: 120, ueberMittag: false } }); // prettier-ignore
    if (!/das Licht trug 8,5/.test(lz) || !/Sicht zum Werk 282,5°/.test(lz)) f.push(`die Zeile der Pose: ${lz}`);
    if (!/referenz pose o\/r\.jpg --licht/.test(lichtZeile({ pose: { zumWerk: 0, el: 0 }, poseRef: { name: "o/r.jpg", licht: null, blick: null } }))) f.push("ein fehlendes Licht nennt den Griff nicht"); // prettier-ignore
    // A78 das Licht des Entwurfs steht beim Namen, die Licht-Seite mit Anteil; der Nerv: provoziert → feuert, im Band → still
    const se = { von: "Schatten-Licht s 6,5", az: 12, el: 55, n: 1220, anteil: 1, nl: 0.47 };
    const lze = lichtZeile({ pose: { zumWerk: 39, el: 20 }, poseRef: { name: "e", licht: { az: 10, el: 55, art: "sonne", quelle: "Entwurf aufzug" }, blick: null }, farbe: { gesamt: 40, werkL: 14 }, farbeBuehne: { gesamt: 41, werkL: 14 }, licht: { sonne: { az: 10, el: 55 }, uhr: 0.5, dreh: -30, seite: se } }); // prettier-ignore
    if (!/LICHT aus dem Entwurf aufzug az 10°/.test(lze) || !/LICHT-SEITE 100 % der 1220 Ecken/.test(lze)) f.push(`die Zeile des Entwurf-Lichts: ${lze}`);
    if (lichtSeiteHaelt({ az: 10 }, { seite: se }) !== null) f.push("der Nerv der Licht-Seite feuert im Band (Soll 10° ↔ Ist 12°)");
    if (!/Δ 170° über 15°/.test(lichtSeiteHaelt({ az: 10 }, { seite: { ...se, az: -180 } }) || "")) f.push("der Nerv der Licht-Seite schweigt bei 180° Umkehr");
    if (!/unter 50 %/.test(lichtSeiteHaelt({ az: 10 }, { seite: { ...se, anteil: 0.2 } }) || "")) f.push("der Nerv der Licht-Seite schweigt bei 20 % beschienen");
    for (const c of [EINPASSEN_CODE, ZEICHNEN_CODE, LICHT_CODE, SONNEN_UHR_CODE, ZURUECK_CODE, massPlan("@kasten,@streckung,@schwebe,@dreiecke").code]) {
        try {
            new Function(`return (async () => { return ${c.startsWith("(") ? c : "(async () => {" + c + "\n})"} })`);
        } catch (e) {
            f.push(`ein Code der Seite lässt sich nicht lesen: ${e.message}`);
        }
    }
    // die Ratsche der CSP sitzt am EINEN Tor in die Seite (`cdp` des Halters, torDerSeite) — hier ihr Vorrat ohne Liste beim Namen: jeder
    // Code dieses Buchs (`*_CODE`), jedes Maß aus MASSE und jeder Rechner der Werkbank (`STUDIO_*`, der Code ist die Funktion selbst)
    const NAMEN = require("./werkbank-namen.cjs");
    const vorrat = [...Object.entries(module.exports).filter(([k, v]) => /_CODE$/.test(k) && typeof v === "string"), ...Object.keys(MASSE).map((k) => [`@${k}`, massPlan(`@${k}`).code]), ...Object.entries(NAMEN).filter(([k, v]) => /^STUDIO_[A-Z_]+$/.test(k) && (typeof v === "function" || typeof v === "string")).map(([k, v]) => [k, /_CODE$/.test(k) && typeof v === "function" ? v() : String(v)])]; // prettier-ignore
    if (vorrat.length < 12) f.push(`die Ratsche der CSP fasst nur ${vorrat.length} Codes (Buch, MASSE, STUDIO_* der Werkbank)`);
    for (const [n, c] of vorrat) { const z = torDerSeite("Runtime.evaluate", { expression: c }, n); if (z) f.push(z); } // prettier-ignore
    if (!/STUDIO_POSE/.test(seiteBautCode("async (a) => { await a.b(); const k = new Function(`return (${a.kiste})`)(); }", "STUDIO_POSE") || "")) f.push("die Ratsche der CSP schweigt bei new Function nach await"); // prettier-ignore
    if (!/spiegel/.test(seiteBautCode("if (!x) (0, eval)(s);", "spiegel") || "")) f.push("die Ratsche der CSP schweigt bei (0, eval)");
    // Mutante „ein Ausdruck mit await baut Code aus Text am Tor“ feuert mit seinem Quell-Namen, derselbe Bau ohne await und ein Ping schweigen
    if (!/Täter werkbank\/studio\/mutante-nach\.js/.test(torDerSeite("Runtime.evaluate", { expression: "(async () => { await 0; return new Function('return 1')(); })()\n//# sourceURL=werkbank/studio/mutante-nach.js" }) || "")) f.push("die Ratsche am Tor schweigt bei einem Bau nach await"); // prettier-ignore
    if (torDerSeite("Runtime.evaluate", { expression: "(() => new Function('return 1')())()" }) || torDerSeite("Runtime.evaluate", { expression: "0" })) f.push("die Ratsche am Tor feuert ohne await"); // prettier-ignore
    if (!/Page\.addScriptToEvaluateOnNewDocument/.test(torDerSeite("Page.addScriptToEvaluateOnNewDocument", { source: "addEventListener('load', async () => { await 0; eval(s); })" }) || "")) f.push("die Ratsche am Tor schweigt am Haken vor dem ersten Skript"); // prettier-ignore
    // A71 Lauf 6: ein Kreis von 1 m, 4 m vor der Kamera (fov 36° vertikal, 0,3 m rechts, 0,3 m unten), im Bild des Entwurfs und im Feld
    // des Werks gleicher Kamera — höhengleich eingepasst deckt die Maske das Werk bei JEDEM Seitenverhältnis ≥ 95 %, die Referenz hochkant
    // (0,75: Ränder links und rechts) wie breiter als das Feld (1,78 gegen 1: links und rechts fällt weg); der Rahmen um den Umriss mal 1,3
    // zoomt und fällt darunter (Lochkamera, Hartley & Zisserman 2004)
    const kreis = (w, h, ox, oy) => {
        const fp = h / 2 / Math.tan((18 * Math.PI) / 180), cx = w / 2 + (fp * ox) / 4, cy = h / 2 - (fp * oy) / 4, r = (fp * 0.5) / 4, m = new Uint8Array(w * h); // prettier-ignore
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r ? 1 : 0; // prettier-ignore
        return { m, box: [cx - r, cy - r, cx + r, cy + r] };
    };
    let altKlein = 1;
    for (const ab of [0.75, 1, 1.42, 1.78])
        for (const asp of [1, 1.42, 1.97]) {
            const bh = 600, bw = Math.round(bh * ab), B = kreis(bw, bh, 0.3, -0.3); // prettier-ignore
            const gh = Math.max(8, Math.round(256 / asp)), W = kreis(256, gh, 0.3, -0.3); // prettier-ignore
            const lies = (hg) => K.gitter(B.m, bw, bh, [0, 0, bw, bh], K.ausschnitt(bw, bh, asp, B.box, hg), 256, asp).m;
            const dn = K.deckung(lies(true), W.m);
            if (dn < 0.95) f.push(`Kreis 1 m höhengleich, Bild ${ab} · Werk ${asp}: Deckung ${dn.toFixed(3)} < 0,95`);
            altKlein = Math.min(altKlein, K.deckung(lies(false), W.m));
        }
    const hq = K.hoehengleich(830, 420, 1280, 900, [0, 0, 830, 420]); // bild.jpg des Aufzugs → seine maske.png: volle Höhe, Mitte auf Mitte
    if (Math.abs(hq[1]) > 1e-9 || Math.abs(hq[3] - 900) > 1e-9 || Math.abs(hq[0] + hq[2] / 2 - 640) > 1e-9) f.push(`höhengleich 830 × 420 → 1280 × 900: ${hq.map((v) => v.toFixed(1)).join(", ")}`); // prettier-ignore
    if (altKlein >= 0.95) f.push(`Kreis 1 m: der Rahmen mal 1,3 deckte ${altKlein.toFixed(3)} — der Fall misst den Maßstab nicht`);
    return f;
}

// (rein) A89 der Nerv der geschlossenen Bühne, an den Werten, die STUDIO_POSE ohnehin setzt: trägt der Entwurf einen geschlossenen Grund,
// steht im eingepassten Bild kein Himmel (0 sichtbare `userData.himmel`), der Grund ist gesetzt, und die Ferne liegt hinter dem Werk
// (far ≥ Abstand zur Mitte + Radius) — sonst schnitte die Bühne das Moos. Ohne Glied still
function geschlossenHaelt(glieder, g) {
    if (!glieder || glieder.grund !== "geschlossen") return null;
    if (!g || !g.grund) return "NERV geschlossenHaelt: der Entwurf trägt einen geschlossenen Grund, das Bild kein Grund (STUDIO_POSE `buehne` fehlt) — Täter scripts/lib/werkbank-studio-halter.cjs eingepasst"; // prettier-ignore
    if (g.himmelSichtbar > 0) return `NERV geschlossenHaelt: ${g.himmelSichtbar} Himmel-Flächen stehen vor dem geschlossenen Grund (userData.himmel) — Täter scripts/lib/werkbank-studio-ruhe.cjs STUDIO_POSE`; // prettier-ignore
    if (!(g.far >= g.motiv + g.r)) return `NERV geschlossenHaelt: die Ferne ${g.far} schneidet das Werk (Abstand ${g.motiv} + Radius ${g.r}) — Täter scripts/lib/werkbank-studio-halter.cjs eingepasst`; // prettier-ignore
    return null;
}
module.exports = { selbsttest, seiteBautCode, torDerSeite,geschlossenHaelt, KERN, WERK_FINDEN, EINPASSEN_CODE, ZEICHNEN_CODE, LICHT_CODE, SONNEN_UHR_CODE, ZURUECK_CODE, lichtZeile, lichtSeiteHaelt, buehneMassHaelt: (a) => KERN().buehneMassHaelt(a), maskeTraegtWerk: (a) => KERN().maskeTraegtWerk(a), buehneZielHaelt: (a) => KERN().buehneZielHaelt(a), massZeile,LICHT_AZ_TOL, rahmen, kopf, zeile, MASSE, massPlan, sichtSchluessel, sichtGilt, SICHT_DECKUNG_MIN, uhrInAdresse, bedingungVergleich, bedingungZeile, lichtBedingung }; // prettier-ignore
