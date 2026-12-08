// worlds/flur/flur.js — DAS STUDIO DER FLUR (flur26): der Werktisch der Gewannflur als Reiter der Werkstatt (werkbank `studio flur`).
// Es rechnet den Plan eines Orts der Meister-Welt (daetert.json, die Eingänge von flur-core `flurPlan`) mit DEMSELBEN Gesetz wie der
// Ort-Faden der Welt (gelaende-core `lageGrund` + `ortCtx`, die Saat der Welt) und zeichnet ihn von oben. Das Studio prüft das Werk
// (Gestalt, Maß, Gesetz), die Welt prüft das Bild. Kein eigener Zufall, kein Asset: alles aus Saat und Gesetz.
(function () {
    "use strict";
    var POSE = { x0: -320, z0: -480, x1: -60, z1: -240, s: 2.5 }; // die Pose der Stände (flur29, staende.json): die Gewanne im Süd-Westen von Daetert, die der Stand `fern` sieht, und der Acker des Stands `auge` — Welt-Meter
    var GANZ = { x0: -550, z0: -650, x1: 450, z1: 300, s: 0.65 }; // die ganze Flur
    var FARBE = { zelge: ["#d6be6e", "#beaa50", "#968446"], gehre: "#eb7828", bank: "#c88c5a", weg: "#6e4628", haus: "#3c3c3c", gras: "#46703c", zahn: "#e0201c", erde: "#5a4630", stand: "#38c8f0" }; // prettier-ignore
    // DER TAG DER FLUR (flur29): Tage nach der Sommersaat (`?tag=`, sonst 138 — der Herbst der Meister-Welt am 6.12.); je Streifen die
    // Decke seiner Stufe (flur-core `flurStreifenZelge` am Los `flurLos`, phyto `ackerStand`), gemischt über der Erde wie der Boden
    // der Welt (`_zelgenTakt`): reif neben grün neben Stoppel, umgebrochen neben Weide
    // DIE ERKLÄRUNG DER FLUR (huelle3 7.12., Schöpfer: „heben wir alle aufs selbe niveau“): der Tag steht als Regler aus dem Kasten
    // (`AnazhHuelle.studio`, unten in `start`) statt nur in der Adresse; ein Zug rechnet die Flur neu (`rechne`), die Seite lädt nicht
    var FLUR = { tag: Number(new URLSearchParams(location.search).get("tag") || 138) };
    // DAS WETTER DER ZEILE (huelle10): der Stand des Worts aus der Zeile der Bühne (`zeileFach`: phyto-core WX_GESETZ + WX_LICHT)
    var LUFT = null,
        STUDIO_FLUR = null;
    // DAS LICHT DES WETTERS ÜBER DER KARTE: erst ergraut das Bild um himmelGrau·grey (die Sättigung zum Grau), dann trägt es das ganze
    // Licht der Zeile sockel + sonne·sun (multipliziert) — dieselben Zahlen, mit denen die Welt ihr Richtlicht dimmt (WX_LICHT);
    // die Maße des Auges sind vorher genommen (die Gestalt, nie das Wetter)
    function luftLegen(c) {
        if (!LUFT) return;
        var g = c.getContext("2d"),
            v = Math.round(255 * Math.min(1, LUFT.licht));
        g.save();
        if (LUFT.grau > 0) {
            g.globalCompositeOperation = "saturation";
            g.globalAlpha = Math.min(1, LUFT.grau);
            g.fillStyle = "#808080";
            g.fillRect(0, 0, c.width, c.height);
        }
        g.globalAlpha = 1;
        g.globalCompositeOperation = "multiply";
        g.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
        g.fillRect(0, 0, c.width, c.height);
        g.restore();
    }
    function streifenFarbe(q) {
        var FL = window.__flurCore,
            P = window.__phytoCore,
            AG = P.ACKER_GESETZ,
            m = q.gehre || q,
            r = FL.flurStreifenZelge(q.zelge || 0, 0, FLUR.tag, 365, { sommer: AG.frucht.ernteTag, winter: AG.winter.ernteTag }, FL.flurLos(m.cx, m.cz)),
            s = r.weide ? null : P.ackerStand(r.tage, r.frucht === "winter" ? AG.winter : undefined),
            hex = function (h) { return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }, // prettier-ignore
            e = hex(parseInt(FARBE.erde.slice(1), 16)),
            w = hex(0x55732e),
            c = s ? hex(s.farbe) : w,
            d = s ? s.deckung : 0,
            g = r.gruen || 0,
            dg = d + (1 - d) * g;
        return "rgb(" + [0, 1, 2].map(function (i) { var f = dg > 0 ? (c[i] * d + w[i] * (dg - d)) / dg : 0; return Math.round(e[i] + (f - e[i]) * dg); }).join(",") + ")"; // prettier-ignore
    }

    function zeichne(g, ox, oz, R, fl, P, dx, ST) {
        var w = Math.round((R.x1 - R.x0) * R.s),
            h = Math.round((R.z1 - R.z0) * R.s);
        g.save();
        g.beginPath();
        g.rect(dx, 0, w, h);
        g.clip();
        g.fillStyle = FARBE.gras;
        g.fillRect(dx, 0, w, h);
        var px = function (x) {
                return dx + (x - R.x0) * R.s;
            },
            pz = function (z) {
                return (z - R.z0) * R.s;
            };
        // die Box {cx, cz, phi, ex, ez} plan-lokal (flur-core `ecken`: x = cx + u·cos + v·sin, z = cz − u·sin + v·cos); die Gehre am
        // Stoß trägt ihren Keil [ku, kv, kd] (flur27, `flurImStueck`): das Rechteck geschnitten an ku·u + kv·v ≤ kd
        var box = function (q, farbe) {
            var c = Math.cos(q.phi || 0),
                s = Math.sin(q.phi || 0),
                E = [[-q.ex, -q.ez], [q.ex, -q.ez], [q.ex, q.ez], [-q.ex, q.ez]]; // prettier-ignore
            if (q.keil) {
                var K = q.keil,
                    an = function (p) { return K[0] * p[0] + K[1] * p[1] - K[2]; }, // prettier-ignore
                    S = [];
                E.forEach(function (p, i) {
                    var n = E[(i + 1) % 4], a = an(p), b = an(n); // prettier-ignore
                    if (a <= 0) S.push(p);
                    if ((a <= 0) !== (b <= 0)) S.push([p[0] + (n[0] - p[0]) * a / (a - b), p[1] + (n[1] - p[1]) * a / (a - b)]); // prettier-ignore
                });
                E = S;
            }
            g.fillStyle = farbe;
            g.beginPath();
            E.forEach(function (e, i) {
                var u = e[0],
                    v = e[1],
                    x = px(ox + q.cx + u * c + v * s),
                    z = pz(oz + q.cz - u * s + v * c);
                if (i) g.lineTo(x, z);
                else g.moveTo(x, z);
            });
            g.closePath();
            g.fill();
        };
        fl.parzellen.forEach(function (q) {
            box(q, q.terrasse ? FARBE.bank : q.gehre ? FARBE.gehre : streifenFarbe(q));
        });
        g.strokeStyle = FARBE.weg;
        g.lineCap = "round";
        var fremd = ((P.gemarkung || {}).wege || []).map(function (w) {
            return { w: w.w, pts: w.pts.map(function (q) { return { x: q.x - ox, z: q.z - oz }; }) }; // prettier-ignore
        });
        [].concat(P.roads || [], P.feldwege || [], fremd).forEach(function (w) {
            g.lineWidth = Math.max(1, (w.w || 3) * R.s);
            g.beginPath();
            (w.pts || []).forEach(function (q, i) {
                if (i) g.lineTo(px(ox + q.x), pz(oz + q.z));
                else g.moveTo(px(ox + q.x), pz(oz + q.z));
            });
            g.stroke();
        });
        (P.slots || []).forEach(function (s) {
            if (s && s.obb) box(s.obb, FARBE.haus);
        });
        // die Zähne der Gewann-Kante am Weg (flur-core `flurKeil` zaehne, flur27): ein rotes Kreuz je Richtungs-Wechsel
        var Z = (fl.mass.keil || {}).zaehne || [];
        g.strokeStyle = FARBE.zahn;
        g.lineWidth = 2;
        for (var i = 0; i < Z.length; i += 2) {
            var zx = px(ox + Z[i]), zz = pz(oz + Z[i + 1]); // prettier-ignore
            g.beginPath();
            g.moveTo(zx - 5, zz - 5);
            g.lineTo(zx + 5, zz + 5);
            g.moveTo(zx + 5, zz - 5);
            g.lineTo(zx - 5, zz + 5);
            g.stroke();
        }
        // DIE STÄNDE DES BLICKS (flur29, staende.json): je Stand die Kamera (Kreis) und ihr Blick zum Ziel (Linie) — die Welt-Bilder
        // `worlds/flur/blick.cjs fern|auge` stehen hier
        g.strokeStyle = g.fillStyle = FARBE.stand;
        g.lineWidth = 2;
        Object.keys(ST || {}).forEach(function (k) {
            var s = ST[k];
            if (!s || !s.kamera) return;
            g.beginPath();
            g.arc(px(s.kamera[0]), pz(s.kamera[2]), 5, 0, 2 * Math.PI);
            g.fill();
            g.beginPath();
            g.moveTo(px(s.kamera[0]), pz(s.kamera[2]));
            g.lineTo(px(s.ziel[0]), pz(s.ziel[2]));
            g.stroke();
            g.fillText(k, px(s.kamera[0]) + 7, pz(s.kamera[2]) - 7);
        });
        g.restore();
        return w;
    }

    // EIN GEWANN, WIE DAS AUGE ES SIEHT (flur30, auge.js): die Stände `nah` und `weit` nebeneinander, je Bild sein Maß IM Bild —
    // die Reihen aus der Nähe (Band ≥ 15) und der Scheitel gegen den Rand aus 60 m (Band ≥ 1,11); jeder Macher iteriert den Acker
    // hier in Sekunden statt an der Welt (die Welt nimmt das Bild ab: `node worlds/flur/blick.cjs nah --mass`)
    var AUGE_H = 374; // die Zeile des Auges über dem Plan
    function augeZeichnen(fl, P, ST, ctx) {
        var A = window.__flurAuge,
            g = document.getElementById("flur").getContext("2d"),
            W = 640,
            H = 360,
            aus = { ms: 0 };
        g.fillStyle = "#1d2118";
        g.fillRect(0, 0, g.canvas.width, AUGE_H);
        ["nah", "weit"].forEach(function (k, i) {
            var t0 = performance.now(),
                v = A.sicht(fl, P, ST[k], W, H, { tag: FLUR.tag, hoehe: ctx.hoeheAt }),
                m = A.mass(v.lum, v.s, v.q, W, H, v.ziel);
            // die Reihen im Bildspektrum (flur31, das Wort der Sprosse frucht S1): z des Kamms in σ, dieselbe Rechnung wie `blick.cjs --mass`
            m.spektrum = A.spektrum(v.lum, v.quer, v.q, W, H);
            aus.ms += performance.now() - t0;
            g.putImageData(new ImageData(v.rgba, W, H), i * (W + 10), 0);
            var gut = (k === "nah" ? m.reihen >= 15 : m.scheitel >= 1.11) && m.spektrum.kamm >= 3;
            g.font = "bold 18px Courier New, monospace";
            g.fillStyle = "rgba(0,0,0,0.6)";
            g.fillRect(i * (W + 10), 0, W, 52);
            g.fillStyle = gut ? "#9be07a" : "#ff6a50";
            g.fillText(
                k === "nah" ? "NAH 1,7 m · Reihen " + m.reihen + " (≥ 15)" : "WEIT 60 m · Scheitel/Rand " + m.scheitel + " (≥ 1,11)",
                i * (W + 10) + 10,
                22
            );
            g.font = "13px Courier New, monospace";
            g.fillStyle = "#d8dccb";
            g.fillText(
                "Spektrum Kamm " + m.spektrum.kamm + "σ (≥ 3) · " + (k === "nah" ? "Scheitel/Rand " + m.scheitel : "Reihen " + m.reihen) + " · Tag " + FLUR.tag + " · " + ST[k].kamera.join("/") + " fov " + ST[k].fov,
                i * (W + 10) + 10,
                42
            );
            aus[k] = m;
        });
        aus.ms = +aus.ms.toFixed(0);
        return aus;
    }

    function laufen(P, saat) {
        var GK = window.__gelaendeCore,
            FL = window.__flurCore;
        if (!GK || !FL || !window.SimplexNoise) throw new Error("Studio der Flur: gelaende-core, flur-core oder simplex-noise fehlt");
        var ctx = GK.ortCtx(Object.assign(GK.lageGrund(saat, window.SimplexNoise), { ort: GK.ortGesetz(null) }));
        // DER PREIS EINES RUFS: die kleinste Zeit aus drei Rufen (der erste wärmt die Kerne), dazu die Schritte des Plans (je Gerät gleich)
        var fl = null,
            ms = Infinity;
        for (var i = 0; i < 3; i++) {
            var t0 = performance.now();
            fl = FL.flurPlan(P, P.ort.x, P.ort.z, ctx);
            ms = Math.min(ms, performance.now() - t0);
        }
        return { fl: fl, ms: ms, ctx: ctx };
    }

    function start() {
        // DIE BRÜCKE ZUERST (flur29): das Studio meldet sich beim Halter, bevor der Plan rechnet — am Ende des Versprechens rief sie
        // nicht (Zug 2: „die Brücke rief nicht (30 s) — kein Werk im Studio“, von Hand gerufen stand sie)
        // DER TAUSCH (studio 6, 6.12., huelle `tausch`): die Seite liest jeden Kern beim Rechnen am Namensraum (`window.__flurCore` …),
        // nie gebunden — ein neuer Kern rechnet und zeichnet die Flur neu, die Seite lädt nicht; die Bühne der Karte trägt die neue Zusage
        var buehne = { steht: null };
        window.AnazhHuelle.bruecke({
            welt: "flur",
            label: "Flur",
            tausch: function () {
                return (buehne.steht = rechne());
            },
        });
        // der Kasten: der eigene Zeichner ist die 2D-Leinwand der Karte (`buehne`), der Tag ein Regler; ruht der Zug, rechnet die Flur neu
        STUDIO_FLUR = window.AnazhHuelle.studio({
            welt: "flur",
            buehne: { leinwand: document.getElementById("flur") },
            // DIE ZEILE DER BÜHNE (huelle10, `zeileFach`): Wetter und Jahr der Welt über der Karte — das Jahr stellt den Tag der Flur aus
            // DEMSELBEN Gesetz wie die Welt (phyto-core `ackerTage`: die Tage seit der Saat des Dorfs zur Phase des Jahrs, stamm
            // siedlung-wege), das Wetter legt sein Licht über Auge und Plan (`luftLegen`)
            zeile: {
                liest: ["wetter", "jahr"],
                ohne: { uhr: "die Karte von oben zeigt den Plan der Flur, keine Bahn der Sonne" },
                bei: function (s) {
                    LUFT = s.wetter;
                    if (!STUDIO_FLUR) return; // der erste Stand kommt mit der Erklärung: der Tag der Adresse gilt
                    var tag = Math.floor(window.__phytoCore.ackerTage(s.jahr.phase, 365));
                    if (tag !== FLUR.tag) {
                        FLUR.tag = tag;
                        STUDIO_FLUR.regler.setzen({ tag: tag }, true);
                    }
                    buehne.steht = rechne();
                },
            },
            parameter: [{ id: "tag", lab: "Tag nach der Sommersaat", min: 0, max: 364, step: 1, def: 138, grp: "JAHR DER FLUR", law: "je Streifen die Stufe seiner Zelge (flur-core flurStreifenZelge, phyto ackerStand)" }],
            regler: {
                ort: document.getElementById("regler"),
                werte: FLUR,
                ruheMs: 250,
                nachRuhe: function () {
                    buehne.steht = rechne();
                },
            },
        });
        buehne.steht = rechne();
        // die Bühne der Karte: der Halter wartet auf ihre Zusage (`__studio.buehnen[].steht`), dann nimmt er das Bild
        if (window.__studio && window.__studio.buehnen) window.__studio.buehnen.push(buehne);
    }
    function rechne() {
        document.getElementById("zeile").textContent = "rechnet …";
        var werk = Promise.all(["daetert.json", "staende.json"].map(function (u) { return fetch(u).then(function (r) { return r.json(); }); })) // prettier-ignore
            .then(function (L) {
                var E = L[0],
                    ST = L[1];
                var P = Object.assign({}, E);
                delete P.quelle;
                delete P.saat;
                var r = laufen(P, E.saat),
                    m = r.fl.mass,
                    k = m.keil;
                var g = document.getElementById("flur").getContext("2d");
                g.clearRect(0, 0, g.canvas.width, g.canvas.height); // jeder Zug zeichnet die ganze Leinwand neu (das Licht des Wetters liegt einmal)
                g.save();
                g.translate(0, AUGE_H); // der Plan unter dem Auge (EINE Leinwand: das Bild des Halters nimmt sie ganz)
                var w = zeichne(g, P.ort.x, P.ort.z, POSE, r.fl, P, 0, ST);
                zeichne(g, P.ort.x, P.ort.z, GANZ, r.fl, P, w + 10, ST);
                g.restore();
                var auge = augeZeichnen(r.fl, P, ST, r.ctx);
                luftLegen(g.canvas);
                var FG = window.__flurCore.FLUR_GESETZ,
                    streifen = r.fl.parzellen.filter(function (q) { return !q.gehre && !q.terrasse; }), // prettier-ignore
                    imBand = streifen.filter(function (q) { return 2 * q.ez >= FG.breiteMinM - 0.01 && 2 * q.ez <= FG.breiteMaxM + 0.01; }).length; // prettier-ignore
                var mass = {
                    gehren_ohne_stoss: { wert: k.gehrenOhneStoss, band: [0, 0] },
                    saege_je_100m: { wert: k.saegeJe100m, band: [0, 1] },
                    breite_im_band: { wert: streifen.length ? +(imBand / streifen.length).toFixed(3) : 1, band: [1, 1] },
                    ohne_keil: { wert: k.ohneKeil, band: [0, 0] },
                    schraeg: k.schraeg,
                    keile_je_100m: k.keileJe100m,
                    zwickel_m2_je_100m: k.zwickelJe100m,
                    luecke_p50_m: { wert: m.wegLuecke.p50, band: [0, 4] },
                    ks: { wert: m.ks, band: [0, 0.25] },
                    gehren: m.gehren,
                    stuecke: r.fl.parzellen.length,
                    schritte: m.schritte,
                    flurPlan_ms: +r.ms.toFixed(1),
                    reihen_nah: { wert: auge.nah.reihen, band: [15, 40] },
                    scheitel_weit: { wert: auge.weit.scheitel, band: [1.11, 1.4] },
                    reihen_bildspektrum_nah: { wert: auge.nah.spektrum.kamm, band: [3, 1e3] },
                    reihen_bildspektrum_weit: { wert: auge.weit.spektrum.kamm, band: [3, 1e3] },
                    auge_ms: auge.ms,
                };
                window.__flurStudio = { mass: mass, mass_flur: m };
                document.getElementById("zeile").textContent =
                    P.name + " · " + Object.keys(mass).map(function (n) {
                        var v = mass[n];
                        return n + " " + (v && typeof v === "object" ? v.wert : v);
                    }).join(" · "); // prettier-ignore
            })
            .catch(function (e) {
                document.getElementById("zeile").textContent = "FEHLER " + (e && e.message);
                throw e;
            });
        return werk;
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
