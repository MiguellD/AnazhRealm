// worlds/flur/auge.js — EIN GEWANN, WIE DAS AUGE ES SIEHT (flur30): die Sicht des Studios der Flur aus einem Stand (staende.json:
// Kamera, Ziel, fov) auf den Plan von Daetert, gerechnet je Pixel mit DEMSELBEN Gesetz wie der Boden-Stoff der Welt — die Lage im
// Streifen (flur-core `flurFurche`), der Ton und der Kipp des Ackers (flur-core `flurAckerTon`, das Gesetz hinter `_ackerFurche`),
// die Decke der Stufe am Tag (flur-core `flurStreifenZelge`, phyto `ackerStand`, nah die Decke des Grüns, ab `bisM` die ganze wie
// `_zelgenTakt`). Der Grund ist die Lage der Welt (`opt.hoehe`: gelaende-core `ortCtx().hoeheAt`, ohne den Erdbau der Orte), das
// Licht EINE Sonne über Lambert auf seiner Normale samt dem Kipp des Ackers;
// die Halme der Frucht (der Körper des Ackers) stehen hier nicht — nah zeigt die Sicht den Grund unter ihnen.
// DAS MASS DES AUGES (dieselbe Rechnung am Studio-Bild und am Welt-Bild, `node worlds/flur/blick.cjs <stand> --mass`):
//   reihen   die Streuung der Leuchtdichte (sRGB 0–255) gegen ihr 15-px-Mittel längs der Bildzeile, über die Pixel des Ackers in der
//            unteren Hälfte des Bilds — die Reihen des Pflugs und der Frucht aus der Nähe (flur29: 15,5 am Welt-Bild vor dem Scheitel-Ton)
//   scheitel die mittlere Leuchtdichte des Scheitels (|s| < 0,25) durch die des Rands (0,6 < |s| < 0,85 — innen vor dem Rain), je Streifen im Bild gemittelt —
//            der Streifen aus der Ferne (flur29: 1,11 aus 60 m)
// UMD: im Studio `window.__flurAuge`, in Node `require("./auge.js")`.
(function (root) {
    "use strict";
    var SONNE = { hoeheGrad: 35, azimutGrad: 225, licht: 1, himmel: 0.32 }; // das Streiflicht des Nachmittags (die Bühne der Welt am 6.12.)
    var ERDE = [0x5a, 0x46, 0x30],
        WIESE = [0x55, 0x73, 0x2e],
        GRAS = [0x46, 0x70, 0x3c];
    var lin = function (c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; // prettier-ignore
    var srgb = function (l) { l = Math.max(0, Math.min(1, l)); return 255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * Math.pow(l, 1 / 2.4) - 0.055); }; // prettier-ignore
    var hexRgb = function (h) { return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }; // prettier-ignore

    // DER GRUND DER SICHT: die Höhe der Lage (gelaende-core `ortCtx` `hoeheAt`, dieselbe wie der Boden der Welt vor dem Erdbau der
    // Orte) im 2-m-Raster um die Kamera, nur wo ein Strahl ihn berührt; → { h(x, z) bilinear, n(x, z) die Normale }
    function grund(hoehe, kx, kz) {
        var M = 2,
            R = 400,
            G = (2 * R) / M + 1,
            H = new Float32Array(G * G).fill(NaN),
            at = function (i, j) {
                i = Math.max(0, Math.min(G - 1, i));
                j = Math.max(0, Math.min(G - 1, j));
                var k = j * G + i;
                if (H[k] !== H[k]) H[k] = hoehe(kx - R + i * M, kz - R + j * M);
                return H[k];
            },
            h = function (x, z) {
                var fx = (x - kx + R) / M,
                    fz = (z - kz + R) / M,
                    i = Math.floor(fx),
                    j = Math.floor(fz),
                    tx = fx - i,
                    tz = fz - j;
                return (at(i, j) * (1 - tx) + at(i + 1, j) * tx) * (1 - tz) + (at(i, j + 1) * (1 - tx) + at(i + 1, j + 1) * tx) * tz;
            };
        return {
            h: h,
            n: function (x, z) {
                var a = h(x + M, z) - h(x - M, z),
                    b = h(x, z + M) - h(x, z - M),
                    l = Math.hypot(a, 2 * M, b);
                return [-a / l, (2 * M) / l, -b / l];
            },
            R: R,
        };
    }

    // der Strahl des Pixels (px, py) aus der Kamera auf den Grund (Schritte wachsen mit dem Abstand, die Kante halbiert sich auf
    // 1 cm) → [x, z, abstand] oder null (Himmel, jenseits des Rasters). Ein Stand `ueberBoden` trägt seine Höhen über dem Grund.
    function strahl(st, w, h, B) {
        var K = st.kamera.slice(),
            Z = st.ziel.slice();
        if (st.ueberBoden) {
            K[1] += B.h(K[0], K[2]);
            Z[1] += B.h(Z[0], Z[2]);
        }
        var f = [Z[0] - K[0], Z[1] - K[1], Z[2] - K[2]],
            n = Math.hypot(f[0], f[1], f[2]);
        f = f.map(function (v) { return v / n; }); // prettier-ignore
        var r = [-f[2], 0, f[0]],
            rn = Math.hypot(r[0], r[2]);
        r = [r[0] / rn, 0, r[2] / rn];
        var u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]],
            t = Math.tan((st.fov * Math.PI) / 360),
            a = w / h;
        return function (px, py) {
            var sx = ((2 * px) / w - 1) * t * a,
                sy = (1 - (2 * py) / h) * t,
                d = [f[0] + r[0] * sx + u[0] * sy, f[1] + r[1] * sx + u[1] * sy, f[2] + r[2] * sx + u[2] * sy],
                dn = Math.hypot(d[0], d[1], d[2]);
            d = [d[0] / dn, d[1] / dn, d[2] / dn];
            var t0 = 0,
                s = 0.3;
            while (s < B.R * 0.95) {
                var x = K[0] + d[0] * s,
                    z = K[2] + d[2] * s;
                if (K[1] + d[1] * s < B.h(x, z)) {
                    for (var k = 0; k < 10; k++) {
                        var m = (t0 + s) / 2;
                        if (K[1] + d[1] * m < B.h(K[0] + d[0] * m, K[2] + d[2] * m)) s = m;
                        else t0 = m;
                    }
                    return [K[0] + d[0] * s, K[2] + d[2] * s, s];
                }
                t0 = s;
                s += Math.max(0.3, 0.02 * s);
            }
            return null;
        };
    }

    // das Raster der Stücke (10 m) für den Griff je Pixel
    function raster(fl, ox, oz) {
        var R = new Map(),
            M = 10;
        fl.parzellen.forEach(function (q, i) {
            var rr = Math.hypot(q.ex, q.ez),
                x0 = Math.floor((ox + q.cx - rr) / M),
                x1 = Math.floor((ox + q.cx + rr) / M),
                z0 = Math.floor((oz + q.cz - rr) / M),
                z1 = Math.floor((oz + q.cz + rr) / M);
            for (var a = x0; a <= x1; a++)
                for (var b = z0; b <= z1; b++) {
                    var k = a + "," + b;
                    if (!R.has(k)) R.set(k, []);
                    R.get(k).push(i);
                }
        });
        return function (x, z) {
            var L = R.get(Math.floor(x / M) + "," + Math.floor(z / M)) || [];
            for (var j = 0; j < L.length; j++) if (root.__flurCore.flurImStueck(fl.parzellen[L[j]], x - ox, z - oz)) return L[j];
            return -1;
        };
    }

    // DIE GRENZE DES GRÜNS (der Boden der Welt: `_ackerKoerperTakt` setzt `zelgen.bisM` = `_ackerBlick().einsM`): bis dorthin trägt der
    // Körper EINE Drillreihe je Instanz, der Boden nur das Grün; dahinter die ganze Decke. Flacher Grund deckt f²·hA/r³ Bildpunkte je
    // m² (f die Brennweite in Bildpunkten, hA das Auge über dem Grund), die Halme tragen 416 Dreiecke je Strecke reiheM × segM
    // (`ACKER_KOERPER`: segM 1,5 m; phyto `bestand.reiheM`) — EIN Dreieck je Bildpunkt
    function einsM(st, h, B) {
        var f = h / 2 / Math.tan((st.fov * Math.PI) / 360),
            hA = Math.max(0.5, st.ueberBoden ? st.kamera[1] : st.kamera[1] - B.h(st.kamera[0], st.kamera[2])),
            t = 416 / (root.__phytoCore.ACKER_GESETZ.bestand.reiheM * 1.5),
            r = Math.cbrt((f * f * hA) / t);
        return Math.sqrt(Math.max(0, r * r - hA * hA));
    }

    // die Decke der Stufe eines Streifens am Tag (wie `_zelgenTakt`): { farbe sRGB, g (das Grün: nah), dg (die ganze Decke: fern) }
    function decke(q, tag) {
        var FL = root.__flurCore,
            P = root.__phytoCore,
            AG = P.ACKER_GESETZ,
            m = q.gehre || q,
            r = FL.flurStreifenZelge(q.zelge || 0, 0, tag, 365, { sommer: AG.frucht.ernteTag, winter: AG.winter.ernteTag }, FL.flurLos(m.cx, m.cz)),
            s = r.weide ? null : P.ackerStand(r.tage, r.frucht === "winter" ? AG.winter : undefined),
            c = s ? hexRgb(s.farbe) : WIESE,
            d = s ? s.deckung : 0,
            g = r.gruen || 0,
            dg = d + (1 - d) * g;
        return { farbe: [0, 1, 2].map(function (i) { return dg > 0 ? (lin(c[i]) * d + lin(WIESE[i]) * (dg - d)) / dg : 0; }), g: g, dg: dg }; // prettier-ignore
    }

    // DIE LAGE, WIE DIE KARTE DER WELT SIE TRÄGT (`opt.karte` = die Kante eines Texels in m, die nahe Stufe 0,5): die Wege-Karte malt s
    // je Texel in EIN Byte (A, `_wegeKarteMale`), der Sampler mischt die vier Nachbarn linear — die Lage quer in Metern daraus, wie der
    // Boden-Stoff sie für die Furche liest (s / |∇s|). Die Sicht zeigt so, was der Transport der Lage vom Gesetz übrig lässt.
    function karteQuer(q, x, z, tM) {
        var c = Math.cos(q.phi || 0),
            si = Math.sin(q.phi || 0),
            fx = x / tM - 0.5,
            fz = z / tM - 0.5,
            i = Math.floor(fx),
            j = Math.floor(fz),
            tx = fx - i,
            tz = fz - j,
            s8 = function (a, b) {
                var v = ((a + 0.5) * tM - q.cx) * si + ((b + 0.5) * tM - q.cz) * c;
                return Math.round(Math.max(-1, Math.min(1, v / q.ez)) * 127) / 127;
            },
            s = (s8(i, j) * (1 - tx) + s8(i + 1, j) * tx) * (1 - tz) + (s8(i, j + 1) * (1 - tx) + s8(i + 1, j + 1) * tx) * tz;
        return s * q.ez;
    }

    // DIE SICHT: { w, h, rgba (Uint8ClampedArray), lum (sRGB 0–255), s (Lage im Streifen, NaN neben dem Acker), q (Stück, −1) }
    function sicht(fl, P, st, w, h, opt) {
        opt = opt || {};
        var FL = root.__flurCore,
            ox = P.ort.x,
            oz = P.ort.z,
            tag = opt.tag != null ? opt.tag : 138,
            B = grund(opt.hoehe, st.kamera[0], st.kamera[2]),
            ray = strahl(st, w, h, B),
            bisM = opt.bisM || einsM(st, h, B),
            finde = raster(fl, ox, oz),
            D = fl.parzellen.map(function (q) { return q.terrasse ? null : decke(q, tag); }), // prettier-ignore
            sh = (SONNE.hoeheGrad * Math.PI) / 180,
            sa = (SONNE.azimutGrad * Math.PI) / 180,
            L = [Math.cos(sh) * Math.sin(sa), Math.sin(sh), Math.cos(sh) * Math.cos(sa)],
            N = w * h,
            rgba = new Uint8ClampedArray(N * 4),
            lum = new Float32Array(N),
            S = new Float32Array(N).fill(NaN),
            Q = new Int16Array(N).fill(-1),
            V = new Float32Array(N * 2).fill(NaN); // die Lage quer in Metern und der Abstand
        // erster Gang: die Lage je Pixel (die Ableitung der Lage am Schirm braucht die Nachbarn — wie dFdx/dFdy im Stoff)
        var hit = new Array(N);
        for (var py = 0; py < h; py++)
            for (var px = 0; px < w; px++) {
                var p = ray(px + 0.5, py + 0.5),
                    i = py * w + px;
                hit[i] = p;
                if (!p) continue;
                var k = finde(p[0], p[1]);
                if (k < 0 || fl.parzellen[k].terrasse) continue;
                var fu = FL.flurFurche(fl.parzellen[k], p[0] - ox, p[1] - oz);
                if (!fu) continue;
                Q[i] = k;
                S[i] = fu.s;
                V[2 * i] = opt.karte ? karteQuer(fl.parzellen[k], p[0] - ox, p[1] - oz, opt.karte) : fu.querM;
                V[2 * i + 1] = fu.breiteM;
            }
        for (py = 0; py < h; py++)
            for (px = 0; px < w; px++) {
                i = py * w + px;
                p = hit[i];
                var col;
                if (!p) col = [0.55, 0.68, 0.85];
                else if (Q[i] < 0) {
                    var nG = B.n(p[0], p[1]),
                        gl = lin(GRAS[1]) * (SONNE.himmel + SONNE.licht * Math.max(0, nG[0] * L[0] + nG[1] * L[1] + nG[2] * L[2]));
                    col = [lin(GRAS[0]) / lin(GRAS[1]), 1, lin(GRAS[2]) / lin(GRAS[1])].map(function (c) { return c * gl; }); // prettier-ignore
                } else {
                    // die Spanne des Pixels quer zur Furche (m): |Δquer| zum rechten und unteren Nachbarn desselben Stücks (`pa` im Stoff)
                    var qa = V[2 * i],
                        dx = px + 1 < w && Q[i + 1] === Q[i] ? Math.abs(V[2 * i + 2] - qa) : px > 0 && Q[i - 1] === Q[i] ? Math.abs(qa - V[2 * i - 2]) : 1,
                        dy = py + 1 < h && Q[i + w] === Q[i] ? Math.abs(V[2 * (i + w)] - qa) : py > 0 && Q[i - w] === Q[i] ? Math.abs(qa - V[2 * (i - w)]) : 1,
                        d = D[Q[i]],
                        fern = Math.max(0, Math.min(1, (p[2] - 0.8 * bisM) / (0.2 * bisM))),
                        dk = d.g + (d.dg - d.g) * fern * fern * (3 - 2 * fern),
                        at = FL.flurAckerTon(opt.karte ? (2 * qa) / V[2 * i + 1] : S[i], V[2 * i + 1], 1 - dk, dx + dy),
                        // der Kipp liegt quer zum Streifen (phi des Stücks: v = x·sin + z·cos) und addiert sich zur Normale des Grunds
                        // wie im Boden-Stoff (`_baseN.add(_ackerKipp)`)
                        ph = fl.parzellen[Q[i]].phi || 0,
                        nT = B.n(p[0], p[1]),
                        n = [nT[0] + at.kipp * Math.sin(ph), nT[1], nT[2] + at.kipp * Math.cos(ph)],
                        kn = Math.hypot(n[0], n[1], n[2]),
                        li = SONNE.himmel + (SONNE.licht * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2])) / kn;
                    col = [0, 1, 2].map(function (c) { return (lin(ERDE[c]) + (d.farbe[c] - lin(ERDE[c])) * dk) * at.ton * li; }); // prettier-ignore
                }
                var r8 = srgb(col[0]), g8 = srgb(col[1]), b8 = srgb(col[2]); // prettier-ignore
                rgba[4 * i] = r8;
                rgba[4 * i + 1] = g8;
                rgba[4 * i + 2] = b8;
                rgba[4 * i + 3] = 255;
                lum[i] = 0.2126 * r8 + 0.7152 * g8 + 0.0722 * b8;
            }
        return { w: w, h: h, rgba: rgba, lum: lum, s: S, q: Q, ziel: finde(st.ziel[0], st.ziel[2]) };
    }

    // DAS MASS DES AUGES an einem Bild (lum sRGB 0–255) mit der Lage und dem Stück je Pixel aus derselben Pose (`sicht(...).s/.q`);
    // der Scheitel nur am Streifen unter dem Ziel des Stands (`sicht(...).ziel`): EIN Streifen, kein Mittel über Nachbarn, die die
    // Ebene der Sicht schlechter trifft oder deren Halme den Grund decken
    function mass(lum, S, Q, w, h, qZiel) {
        // die Reihen: L − Mittel(15 px längs der Zeile), über die Pixel des Ackers der unteren Hälfte (das Fenster ganz im Acker)
        var n = 0,
            m = 0,
            m2 = 0;
        for (var y = h >> 1; y < h; y++)
            for (var x = 7; x < w - 7; x++) {
                var ok = true,
                    sum = 0;
                for (var k = -7; k <= 7 && ok; k++) {
                    if (S[y * w + x + k] !== S[y * w + x + k]) ok = false;
                    sum += lum[y * w + x + k];
                }
                if (!ok) continue;
                var v = lum[y * w + x] - sum / 15;
                n++;
                m += v;
                m2 += v * v;
            }
        var reihen = n ? Math.sqrt(Math.max(0, m2 / n - (m / n) * (m / n))) : null;
        // der Scheitel gegen den Rand: je Stück die Mittel, das Verhältnis gemittelt über die Stücke mit ≥ 50 Pixeln je Teil (mit
        // `qZiel` nur sein Stück)
        var je = {};
        for (var i = 0; i < w * h; i++) {
            var s = S[i];
            if (s !== s || (qZiel != null && Q[i] !== qZiel)) continue;
            var a = Math.abs(s),
                t = a < 0.25 ? 0 : a > 0.6 && a < 0.85 ? 1 : -1;
            if (t < 0) continue;
            var b = (je[Q[i]] = je[Q[i]] || [0, 0, 0, 0]);
            b[2 * t] += lum[i];
            b[2 * t + 1]++;
        }
        var rs = [];
        Object.keys(je).forEach(function (k) {
            var b = je[k];
            if (b[1] >= 50 && b[3] >= 50) rs.push(b[0] / b[1] / (b[2] / b[3]));
        });
        var scheitel = rs.length ? rs.reduce(function (p, c) { return p + c; }, 0) / rs.length : null; // prettier-ignore
        return { reihen: reihen == null ? null : +reihen.toFixed(2), scheitel: scheitel == null ? null : +scheitel.toFixed(3), pixel: n };
    }

    var API = { SONNE: SONNE, strahl: strahl, sicht: sicht, mass: mass };
    if (typeof module !== "undefined" && module.exports) module.exports = API;
    root.__flurAuge = API;
})(typeof self !== "undefined" ? self : globalThis);
