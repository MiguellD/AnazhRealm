// worlds/flur/flur.js — DAS STUDIO DER FLUR (flur26): der Werktisch der Gewannflur als Reiter der Werkstatt (werkbank `studio flur`).
// Es rechnet den Plan eines Orts der Meister-Welt (daetert.json, die Eingänge von flur-core `flurPlan`) mit DEMSELBEN Gesetz wie der
// Ort-Faden der Welt (gelaende-core `lageGrund` + `ortCtx`, die Saat der Welt) und zeichnet ihn von oben. Das Studio prüft das Werk
// (Gestalt, Maß, Gesetz), die Welt prüft das Bild. Kein eigener Zufall, kein Asset: alles aus Saat und Gesetz.
(function () {
    "use strict";
    var POSE = { x0: -130, z0: -200, x1: 130, z1: 40, s: 2.5 }; // die Pose am Stern der Wege von Daetert (flur 25), Welt-Meter
    var GANZ = { x0: -550, z0: -650, x1: 450, z1: 300, s: 0.65 }; // die ganze Flur
    var FARBE = { zelge: ["#d6be6e", "#beaa50", "#968446"], gehre: "#eb7828", bank: "#c88c5a", weg: "#6e4628", haus: "#3c3c3c", gras: "#46703c" };

    function zeichne(g, ox, oz, R, fl, P, dx) {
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
        // die Box {cx, cz, phi, ex, ez} plan-lokal (flur-core `ecken`: x = cx + u·cos + v·sin, z = cz − u·sin + v·cos)
        var box = function (q, farbe) {
            var c = Math.cos(q.phi || 0),
                s = Math.sin(q.phi || 0);
            g.fillStyle = farbe;
            g.beginPath();
            [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e, i) {
                var u = e[0] * q.ex,
                    v = e[1] * q.ez,
                    x = px(ox + q.cx + u * c + v * s),
                    z = pz(oz + q.cz - u * s + v * c);
                if (i) g.lineTo(x, z);
                else g.moveTo(x, z);
            });
            g.closePath();
            g.fill();
        };
        fl.parzellen.forEach(function (q) {
            box(q, q.terrasse ? FARBE.bank : q.gehre ? FARBE.gehre : FARBE.zelge[q.zelge || 0]);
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
        g.restore();
        return w;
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
        return { fl: fl, ms: ms };
    }

    function start() {
        fetch("daetert.json")
            .then(function (r) {
                return r.json();
            })
            .then(function (E) {
                var P = Object.assign({}, E);
                delete P.quelle;
                delete P.saat;
                var r = laufen(P, E.saat),
                    m = r.fl.mass,
                    k = m.keil;
                var g = document.getElementById("flur").getContext("2d");
                var w = zeichne(g, P.ort.x, P.ort.z, POSE, r.fl, P, 0);
                zeichne(g, P.ort.x, P.ort.z, GANZ, r.fl, P, w + 10);
                var mass = {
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
                };
                window.__flurStudio = { mass: mass, mass_flur: m };
                document.getElementById("zeile").textContent =
                    P.name + " · " + Object.keys(mass).map(function (n) {
                        var v = mass[n];
                        return n + " " + (v && typeof v === "object" ? v.wert : v);
                    }).join(" · "); // prettier-ignore
                if (window.AnazhHuelle && window.AnazhHuelle.bruecke) window.AnazhHuelle.bruecke({ welt: "flur", label: "Flur" });
            })
            .catch(function (e) {
                document.getElementById("zeile").textContent = "FEHLER " + (e && e.message);
                throw e;
            });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
