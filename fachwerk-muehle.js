// AnazhRealm — fachwerk-muehle.js: die Mühle (energie#2: Gesetz, Trieb, Teich, Bedarf, Form und Substanz) — eine Familie von fachwerk-core.js (dort der Namensraum und die Naht der
// Familien). Wörtlich umgezogen aus fachwerk-core.js (MUEHLE_GESETZ … muehleForm; scripts/kern-umzug.cjs --naht):
// kein Name ist geändert — was sie vom Buch und den anderen Familien liest, bindet die Naht. Lädt VOR fachwerk-core.js (Manifest `scripts`).
(function (root) {
    "use strict";
    // DIE NAHT DER FAMILIEN (fachwerk-core.js schließt sie): die Namen des Buchs und der anderen Familien, gebunden beim Laden und noch
    // einmal, wenn fachwerk-core.js als letzte Datei steht.
    const N = root.__fachwerkNaht || (root.__fachwerkNaht = { binde: [] });

    // ════════════ DIE MÜHLE (Meisterkarte 2 mensch.wirtschaft.energie#2, rein additiv) ════════════
    // Die Kraft des Orts aus Wind und Wasser — EINE Maschine in zwei Formen: das Flügelkreuz der Bockwindmühle (der Kasten auf dem Bock,
    // das Kreuz vor seiner Stirn) und das unterschlächtige Rad am Ufer. Je Form der TRIEB aus der Welt (`muehleTrieb`): die Drehung des
    // Kreuzes oder Rads, die Leistung an der Welle und das Mehl, das der Mahlgang aus ihr mahlt. Der Wirt reicht den Wind am Ort (m/s, der
    // EINE Wind der Welt) bzw. den Abfluss des Laufs (Q/Q̄, die Hydrosphäre); er rechnet nichts nach.
    //   WIND  P = ½·ρ·π·R²·c_P·v³ (Betz); das Kreuz läuft mit der Schnelllaufzahl λ = ωR/v — der vierflügelige Holländer 2,5, die
    //         Vielblatt-Rose 1 (IRC 1984, „Rotor design for horizontal axis windmills“, 232.3-84DE); c_P der Tuch-Segel 0,10–0,20. Unter
    //         Windstärke 3 (Beaufort 3: 3,4–5,4 m/s) steht das Kreuz; ideal mahlt es bei 15 mph (6,7 m/s), am besten bei 20–30 mph
    //         (9–13 m/s; ASME „The Old Mill Grinds On“) — darüber refft der Müller das Tuch: Drehzahl und Leistung halten das Nenn-Maß.
    //         Band der Drehzahl 15–20 U/min: bei 6,7 m/s hier 16,8 U/min.
    //   WASSER P = η·ρ·g·Q·h am Wehr des Mühlgrabens; unterschlächtig η 0,2–0,35 (oberschlächtig 0,6–0,8). Das Gerinne nimmt bis zu
    //         seinem Mittelwasser (Q/Q̄ ≥ 1: das Wehr wirft den Rest ab), darunter sinken Durchfluss und Kranz mit dem Abfluss; unter
    //         `qMin` steht das Rad (Niedrigwasser). Band der Drehzahl unterschlächtiger Räder 4–8 U/min: hier 5,7.
    //   MAHL  die Arbeit des Mahlgangs je kg Mehl: ein Kreuz von 7,8 kW (6,7 m/s) mahlt 157 kg/h — Band 150–250 kg/h (Kansas 1877:
    //         6–10 Bushel je Stunde, im starken Wind bis 30). Das Mehl selbst ist eine Ware des Bestands (koerper `MEHL_GESETZ`,
    //         der Mehlboden `mehlbodenHalter`): hier steht nur die Maschine.
    // prettier-ignore
    var MUEHLE_GESETZ = Object.freeze({
        wind: Object.freeze({ rotorM: 9.5, nabeM: 10.5, turmNabeM: 22.5, lambda: 2.5, cp: 0.15, anlaufMS: 4, nennMS: 9, luftRho: 1.225 }),
        wasser: Object.freeze({ radM: 2.5, randMS: 1.5, eta: 0.3, gefaelleM: 1.5, qM3S: 0.5, qMin: 0.3, wasserRho: 1000 }),
        mahl: Object.freeze({ kwhJeKg: 0.05, mahlStunden: 8, idealMS: 6.7, hoechstens: 3 }),
    });
    // DER MÜHLTEICH UND SEIN DAMM (Meisterkarte 2 mensch.nahrung.erdbau S3 · mensch.wirtschaft.energie#2, rein additiv): unter
    // Mittelwasser (Q/Q̄ < 1) staut der Teich den Zufluss des Tags und gibt ihn in den Mahlstunden an das Rad — der Durchfluss des
    // Rads (`MUEHLE_GESETZ.wasser.qM3S`) für t = min(mahlStunden, 24·q) Stunden; der Teich hält, was das Rad in ihnen mehr nimmt, als
    // zufließt: V = (Q_Rad − q·Q_Rad)·t. Der Damm hebt den Spiegel um das Gefälle des Rads (`gefaelleM`); der Teich liegt als Keil im
    // Tal (die Tiefe fällt vom Damm bis zur Stauwurzel auf 0, die mittlere Tiefe ist die halbe Stauhöhe): A = 2·V / Stau.
    //   DAMM  homogener Erddamm: die Böschungen 1 : 3 wasserseitig, 1 : 2 luftseitig (FAO 2010, Manual on small earth dams, 6.x
    //         „relatively flat slopes (1:3 upstream and 1:2 downstream)“); der Freibord über dem Stau mindestens 0,5 m (Practical
    //         Action TB 48, „0.5 m (minimum) safety margin“); die Krone W = H/5 + 3 m (Waikato Regional Council TR 1987/24).
    // Rückgabe { q, laufH, volumenM3, flaecheM2, stauM, damm: { hoeheM, kroneM, wasserseite, luftseite, fussM } }; ohne q der Teich für
    // das Niedrigwasser, bei dem das Rad noch läuft (`qMin`) — dort 9 072 m³ auf 1,21 ha (Band der Mühlteiche englischer Denkmal-
    // Register 0,13–1,4 ha), der Damm 2,0 m hoch, die Krone 3,4 m, der Fuß 13,4 m. Leser: der Wirt am Ort der Wassermühle (`_muehlenSetzen`, OMEN A).
    var MUEHL_TEICH = Object.freeze({ freibordM: 0.5, kroneM: 3, kroneJeH: 0.2, wasserseite: 3, luftseite: 2 });
    function muehlTeich(q) {
        var W = MUEHLE_GESETZ.wasser,
            T = MUEHL_TEICH,
            h = MUEHLE_GESETZ.mahl.mahlStunden;
        var qq = q == null ? W.qMin : +q;
        if (!(qq >= 0)) throw new Error("fachwerk muehlTeich: der Abfluss ohne Zahl (" + q + ")");
        var zu = W.qM3S * Math.min(1, qq),
            laufH = Math.min(h, 24 * Math.min(1, qq)),
            V = Math.max(0, W.qM3S - zu) * laufH * 3600,
            stau = W.gefaelleM,
            H = stau + T.freibordM,
            krone = T.kroneM + T.kroneJeH * H;
        return {
            q: qq,
            laufH: laufH,
            volumenM3: V,
            flaecheM2: (2 * V) / stau,
            stauM: stau,
            damm: { hoeheM: H, kroneM: krone, wasserseite: T.wasserseite, luftseite: T.luftseite, fussM: krone + (T.wasserseite + T.luftseite) * H },
        };
    }
    // DIE BAUPLÄNE DER MÜHLE (B8, der Stammbaum): je Bauplan des Wirts (bau-vorlagen, eingebaut) seine Form dieses Gesetzes — der
    // Wirt hängt sie unter Fachwerk › Mühlen (`_stammbaum`, die Art `muehle` der Tafel STAMMBAUM), nie als Werk ohne Gesetzbuch
    var MUEHLE_BAUPLAENE = Object.freeze({
        muehle_wind: { form: "wind" },
        muehle_turm: { form: "turm" },
        muehle_wasser: { form: "wasser" },
    });
    // DER TRIEB: form "wind" mit dem Wind v (m/s) am Kreuz, form "wasser" mit dem Abfluss q (Q/Q̄) am Rad und der Schwere g der
    // Welt (m/s², der Wirt reicht sie) → { omega rad/s, leistungW, mehlKgH }. Eine unbekannte Form bricht laut.
    function muehleTrieb(form, x, g) {
        var G = MUEHLE_GESETZ, om, P, w;
        var still = { omega: 0, leistungW: 0, mehlKgH: 0 };
        if (form === "wind") {
            w = G.wind;
            var v = Math.max(0, +x || 0);
            if (!(v >= w.anlaufMS)) return still;
            var vn = Math.min(v, w.nennMS);
            om = (w.lambda * vn) / w.rotorM;
            P = 0.5 * w.luftRho * Math.PI * w.rotorM * w.rotorM * w.cp * vn * vn * vn;
        } else if (form === "wasser") {
            w = G.wasser;
            var q = Math.min(1, Math.max(0, +x || 0));
            if (!(q >= w.qMin)) return still;
            om = (w.randMS * q) / w.radM;
            if (!(g >= 0)) throw new Error("fachwerk muehleTrieb: das Wasser braucht die Schwere der Welt (g " + g + ")");
            P = w.eta * w.wasserRho * g * w.qM3S * q * w.gefaelleM;
        } else throw new Error("fachwerk muehleTrieb: unbekannte Form „" + form + "“ (wind | wasser)");
        return { omega: om, leistungW: P, mehlKgH: P / 1000 / G.mahl.kwhJeKg };
    }
    // WIE VIELE MÜHLEN EIN ORT BRAUCHT: sein Bedarf an Mehl je Tag (`bedarfKgTag`, kg: die Köpfe des Orts × koerper
    // `MEHL_GESETZ.kgJeKopfTag`, der Wirt reicht ihn) gegen das, was eine Windmühle in `mahlStunden` beim Idealwind mahlt —
    // mindestens eine je Ort mit Bedarf, höchstens `hoechstens`
    function muehlenFuer(bedarfKgTag) {
        var M = MUEHLE_GESETZ.mahl;
        if (!(bedarfKgTag > 0)) return 0;
        var tag = muehleTrieb("wind", M.idealMS).mehlKgH * M.mahlStunden;
        return Math.max(1, Math.min(M.hoechstens, Math.ceil(bedarfKgTag / tag)));
    }
    // DIE SUBSTANZ DER MÜHLE (der Bauplan des Wirts, in Metern; der Ursprung im Grund unter dem Kasten): die Teile und die EINE Gelenk-
    // Verbindung — das Kreuz (Teil 0: ein Speichen-Rad mit Segeln statt Felge, vier Ruten) an der Stirn des Kastens, die Welle längs +x;
    // das Rad (Teil 0: Speichen-Rad mit Schaufeln) an der Seite des Mühlhauses, längs +x im Strom. Das Gelenk erkennt der Wirt aus der
    // Verbindung (das kleinere Teil dreht um seine Zylinder-Achse); die Form trägt der Bauplan (`muehle`), den Grund `fuss` (lokal,
    // halbe Maße um die Mitte ox/oz: was am Boden steht oder in Mannshöhe kreist) und `bodenM` (der Halbmesser des Sockels: so weit
    // bleibt die Gasse). Drei Gestalten: "wind" die Bockwindmühle des offenen Lands (das Kreuz streicht 1 m über den Grund), "turm" der
    // Galerieholländer des dichten Orts — der gemauerte Turm hebt die Nabe auf `turmNabeM`, das Kreuz kreist über den Dächern (Band:
    // die Stellingmolen der Städte, Nabe 20–30 m, die Galerie in 8–12 m), "wasser" die Wassermühle am Lauf.
    // DAS FUNDAMENT (`grund`, lokal wie `fuss`): die Teile, die auf dem Grund stehen (Unterkante 0–0,6 m: die Pfeiler und der Sterz
    // des Bocks, der Turm, das Mühlhaus) — sie fragt die Wasser-Wand jedes Werks (der Wirt `_grundrissVon` → `_fundamentLand`). Was
    // tiefer reicht als der Grund, steht nach dem Gesetz im Bett des Laufs (das Rad und das Gerinne der Wassermühle), nie am Land.
    function muehleSubstanz(form) {
        var S = muehleForm(form),
            x0 = Infinity,
            x1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        S.parts.forEach(function (p) {
            var r = p.rotation || { x: 0, y: 0, z: 0 },
                cx = Math.cos(r.x), sx = Math.sin(r.x), cy = Math.cos(r.y), sy = Math.sin(r.y), cz = Math.cos(r.z), sz = Math.sin(r.z), // prettier-ignore
                ecken = [],
                i,
                v;
            for (i = 0; i < 8; i++) {
                v = [((i & 1) * 2 - 1) * p.size.x * 0.5, (((i >> 1) & 1) * 2 - 1) * p.size.y * 0.5, (((i >> 2) & 1) * 2 - 1) * p.size.z * 0.5]; // prettier-ignore
                v = [v[0] * cz - v[1] * sz, v[0] * sz + v[1] * cz, v[2]]; // Rz, dann Ry, dann Rx (die Euler-Reihe XYZ)
                v = [v[0] * cy + v[2] * sy, v[1], -v[0] * sy + v[2] * cy];
                ecken.push([v[0], v[1] * cx - v[2] * sx, v[1] * sx + v[2] * cx]);
            }
            var unten = Math.min.apply(null, ecken.map(function (e) { return e[1]; })) + p.position.y; // prettier-ignore
            if (unten < -0.05 || unten > 0.6) return;
            ecken.forEach(function (e) {
                x0 = Math.min(x0, e[0] + p.position.x);
                x1 = Math.max(x1, e[0] + p.position.x);
                z0 = Math.min(z0, e[2] + p.position.z);
                z1 = Math.max(z1, e[2] + p.position.z);
            });
        });
        if (!(x1 > x0 && z1 > z0)) throw new Error("fachwerk muehleSubstanz: die Form „" + form + "“ steht auf keinem Teil am Grund");
        S.grund = { ex: (x1 - x0) / 2, ez: (z1 - z0) / 2, ox: (x0 + x1) / 2, oz: (z0 + z1) / 2 };
        return S;
    }
    // DIE GESTALT (haus-rolle-1, das Bild im Dorf: die Mühle las von hinten als brauner Kasten auf Stelzen — jedes Teil im EINEN Ton
    // der Rolle holz, das Dach vom Kasten nicht zu trennen, keine Öffnung): je Teil sein Ton (`farbe`, MUEHLE_TON), am Kasten die Tür
    // mit dem Podest, die Treppe über dem Sterz, die Luken. Band: die Bockwindmühle Hotteln 1812 (Europäisches Brotmuseum,
    // museum-digital): Kasten 5,5 × 7,3 m, 18 m hoch auf dem Bock, Flügel 12,2 × 2,1 m, Bock 8,4 m — hier 4,6 × 6 m, First 12,9 m,
    // Rute 9,5 m, das Gatter 1,9 m, die Kreuzschwellen 7 m. Die Töne am Bild gestellt, OHNE Messung: das verwitterte Brett grau-braun,
    // die Schindel dunkel, das Gatter hell (es steht vor dem Himmel), die Öffnung fast schwarz.
    var MUEHLE_TON = Object.freeze({ brett: 0x84705a, schindel: 0x3d3632, gatter: 0xa08a68, bock: 0x4f3d2b, oeffnung: 0x1c1712, stein: 0x8d857a });
    function muehleForm(form) {
        var G = MUEHLE_GESETZ,
            F = MUEHLE_TON,
            Z = Math.PI / 2,
            t = function (shape, material, p, s, r, extra) {
                var o = { shape: shape, material: material, position: { x: p[0], y: p[1], z: p[2] }, size: { x: s[0], y: s[1], z: s[2] } };
                if (r) o.rotation = { x: r[0], y: r[1], z: r[2] };
                return extra ? Object.assign(o, extra) : o;
            },
            f = function (teil, farbe) { teil.color = farbe; return teil; }; // prettier-ignore
        if (form === "wind") {
            var W = G.wind,
                d = 2 * W.rotorM,
                stufen = [],
                si;
            // DIE STUFEN DER TREPPE (haus-huelle-1: sie stand als EIN Brett): 14 Tritte zwischen zwei Wangen, vom Grund am Ende des
            // Sterzes (x −7,0 · y 0,34) zum Podest (x −3,9 · y 4,26) — die Steigung 0,28 m, der Auftritt 0,22 m (die steile Mühlentreppe, 51°)
            for (si = 0; si < 14; si++) stufen.push(f(t("box", "holz", [-7.0 + ((si + 0.5) * 3.1) / 14, 0.34 + ((si + 0.5) * 3.92) / 14, 0], [0.26, 0.05, 0.9]), F.brett));
            return {
                muehle: "wind",
                parts: [
                    f(t("spokeWheel", "holz", [5.4, W.nabeM, 0], [d, 0.35, d], [0, 0, Z], { spokes: 4, segel: true }), F.gatter), // das Kreuz
                    f(t("cylinder", "holz", [4.1, W.nabeM, 0], [0.6, 2.6, 0.6], [0, 0, Z], { segments: 10 }), F.bock), // die Flügelwelle
                    f(t("box", "holz", [0, 7.55, 0], [6, 6.5, 4.6]), F.brett), // der Kasten
                    f(t("gableTriangle", "holz", [0, 11.8 - 0.01, 0], [5.0, 2.1, 6.6], [0, Z, 0]), F.schindel), // das Dach (First längs der Welle)
                    f(t("cylinder", "holz", [0, 2.6, 0], [0.75, 3.4, 0.75], null, { segments: 10 }), F.bock), // der Hausbaum
                    f(t("box", "holz", [0, 0.95, 0], [7, 0.4, 0.45]), F.bock), // die Kreuzschwellen
                    f(t("box", "holz", [0, 0.95, 0], [0.45, 0.4, 7]), F.bock),
                    t("box", "stein", [3.1, 0.38, 0], [0.9, 0.76, 0.9]), // die Steinsockel unter ihren Enden
                    t("box", "stein", [-3.1, 0.38, 0], [0.9, 0.76, 0.9]),
                    t("box", "stein", [0, 0.38, 3.1], [0.9, 0.76, 0.9]),
                    t("box", "stein", [0, 0.38, -3.1], [0.9, 0.76, 0.9]),
                    f(t("box", "holz", [-4.5, 2.55, 0], [7.2, 0.28, 0.28], [0, 0, 0.576]), F.bock), // der Sterz vom Kasten zum Grund (mit ihm dreht der Müller den Kasten)
                    // die Öffnungen und der Aufgang (hinter den Teilen des Gelenks: Teil 0 das Kreuz, Teil 2 der Kasten bleiben)
                    f(t("box", "holz", [-3.02, 5.3, 0], [0.1, 2.0, 1.0]), F.oeffnung), // die Tür in der Rückwand (ihre Schwelle am Boden des Kastens, 4,3 m)
                    f(t("box", "holz", [-3.5, 4.24, 0], [1.1, 0.12, 1.6]), F.bock), // das Podest vor ihr
                    f(t("box", "holz", [-5.45, 2.3, 0.48], [5.0, 0.22, 0.06], [0, 0, 0.9]), F.bock), // die Treppe: zwei Wangen vom Grund am Ende des Sterzes zum Podest (51°), über dem Sterz — zwischen ihnen die Stufen (`stufen`)
                    f(t("box", "holz", [-5.45, 2.3, -0.48], [5.0, 0.22, 0.06], [0, 0, 0.9]), F.bock),
                    f(t("box", "holz", [-5.45, 3.2, 0.52], [5.0, 0.08, 0.08], [0, 0, 0.9]), F.bock), // ihre Handläufe
                    f(t("box", "holz", [-5.45, 3.2, -0.52], [5.0, 0.08, 0.08], [0, 0, 0.9]), F.bock),
                    f(t("box", "holz", [-3.02, 9.2, 0], [0.1, 0.7, 0.7]), F.oeffnung), // die Luke des Steinbodens über der Tür
                    f(t("box", "holz", [-0.6, 8.4, 2.31], [0.8, 0.8, 0.1]), F.oeffnung), // die Luken der Flanken
                    f(t("box", "holz", [-0.6, 8.4, -2.31], [0.8, 0.8, 0.1]), F.oeffnung),
                    f(t("box", "holz", [0, 4.42, 0], [6.3, 0.26, 4.9]), F.bock), // der Schwellenkranz unter dem Kasten und das Gesims unter dem Dach: die Kanten des Körpers
                    f(t("box", "holz", [0, 10.72, 0], [6.3, 0.2, 4.9]), F.bock),
                    f(t("box", "holz", [2.95, 7.55, 2.25], [0.24, 6.5, 0.24]), F.bock), // die vier Eckständer des Kastens
                    f(t("box", "holz", [2.95, 7.55, -2.25], [0.24, 6.5, 0.24]), F.bock),
                    f(t("box", "holz", [-2.95, 7.55, 2.25], [0.24, 6.5, 0.24]), F.bock),
                    f(t("box", "holz", [-2.95, 7.55, -2.25], [0.24, 6.5, 0.24]), F.bock),
                ].concat(stufen),
                connections: [{ partA: 0, partB: 2, type: "pinning" }],
                // der Fuß im Grund (lokal, halbe Maße um die Mitte ox/oz): vom Ende des Sterzes bis vor das Kreuz, quer die Spanne der Flügel
                fuss: { ex: 6.8, ez: W.rotorM + 0.1, ox: -1.0, oz: 0 },
                bodenM: 3.6,
            };
        }
        if (form === "turm") {
            var U = G.wind,
                N = U.turmNabeM,
                dU = 2 * U.rotorM,
                galerie = function (x, z, sx, sz) {
                    return t("box", "holz", [x, 10.5, z], [sx, 0.45, sz]);
                };
            return {
                muehle: "wind",
                parts: [
                    f(t("spokeWheel", "holz", [4.3, N, 0], [dU, 0.35, dU], [0, 0, Z], { spokes: 4, segel: true }), F.gatter), // das Kreuz
                    f(t("cylinder", "holz", [3.5, N, 0], [0.6, 1.8, 0.6], [0, 0, Z], { segments: 10 }), F.bock), // die Flügelwelle
                    f(t("box", "holz", [0, N - 0.8, 0], [6.2, 3.4, 6.2]), F.brett), // die Kappe (sie trägt das Kreuz)
                    f(t("sphere", "holz", [0, N + 0.9, 0], [6.4, 6.4, 6.4], null, { segments: 14 }), F.schindel), // die Haube (ihre untere Hälfte steckt in der Kappe)
                    t("cylinder", "stein", [0, (N - 2.5) / 2, 0], [7.6, N - 2.5, 7.6], null, { segments: 12 }), // der gemauerte Turm
                    galerie(0, 4.6, 10.6, 0.5), // die Galerie: ein Kranz aus Balken um den Turm
                    galerie(0, -4.6, 10.6, 0.5),
                    galerie(4.6, 0, 0.5, 10.6),
                    galerie(-4.6, 0, 0.5, 10.6),
                    galerie(3.95, 0, 1.3, 0.4), // die Kragbalken aus der Mauer
                    galerie(-3.95, 0, 1.3, 0.4),
                    galerie(0, 3.95, 0.4, 1.3),
                    galerie(0, -3.95, 0.4, 1.3),
                    f(t("box", "holz", [-3.72, 1.1, 0], [0.3, 2.4, 1.3]), F.oeffnung), // das Tor am Grund (dem Kreuz abgewandt; es reicht 0,1 m IN den Grund — so steht es am Hang dicht, und `muehleSubstanz` zählt es nicht zur Sohle: das Fundament bleibt das des Turms) und die Tür zur Galerie
                    f(t("box", "holz", [-3.72, 11.75, 0], [0.3, 2.0, 1.0]), F.oeffnung),
                    f(t("box", "holz", [0, 6.2, 3.72], [0.8, 1.0, 0.3]), F.oeffnung), // die Luken des Schafts
                    f(t("box", "holz", [0, 6.2, -3.72], [0.8, 1.0, 0.3]), F.oeffnung),
                    f(t("box", "holz", [0, 15.5, 3.72], [0.8, 1.0, 0.3]), F.oeffnung),
                    f(t("box", "holz", [0, 15.5, -3.72], [0.8, 1.0, 0.3]), F.oeffnung),
                ],
                connections: [{ partA: 0, partB: 2, type: "pinning" }],
                fuss: { ex: 4.0, ez: 4.0, ox: 0, oz: 0 },
                bodenM: 3.9,
            };
        }
        if (form === "wasser") {
            var A = G.wasser,
                D = 2 * A.radM;
            return {
                muehle: "wasser",
                parts: [
                    f(t("spokeWheel", "holz", [4.3, 1.0, 0], [D, 1.2, D], [0, 0, Z], { spokes: 8, schaufeln: 16 }), F.gatter), // das Rad
                    f(t("cylinder", "holz", [3.3, 1.0, 0], [0.45, 2.2, 0.45], [0, 0, Z], { segments: 10 }), F.bock), // die Welle
                    t("box", "stein", [0, 2.2, 0], [6, 4.4, 5.2]), // das Mühlhaus
                    f(t("gableTriangle", "holz", [0, 5.6, 0], [5.8, 2.4, 6.8], [0, Z, 0]), F.schindel), // sein Dach
                    t("box", "stein", [4.3, -0.4, 1.0], [2.2, 1.2, 0.4]), // die Wangen des Gerinnes
                    t("box", "stein", [4.3, -0.4, -1.0], [2.2, 1.2, 0.4]),
                    f(t("box", "holz", [-3.02, 1.0, 0], [0.12, 2.2, 1.1]), F.oeffnung), // die Tür an der Landseite (dem Rad abgewandt; 0,1 m in den Grund wie das Tor des Turms — die Sohle bleibt die des Hauses), die Luken des Mahlbodens
                    f(t("box", "holz", [-0.8, 2.9, 2.62], [0.8, 0.9, 0.12]), F.oeffnung),
                    f(t("box", "holz", [-0.8, 2.9, -2.62], [0.8, 0.9, 0.12]), F.oeffnung),
                ],
                connections: [{ partA: 0, partB: 2, type: "pinning" }],
                fuss: { ex: 4.0, ez: 3.4, ox: 1.4, oz: 0 },
                bodenM: 3.0,
            };
        }
        throw new Error("fachwerk muehleSubstanz: unbekannte Form „" + form + "“ (wind | turm | wasser)");
    }

    Object.assign(N, {
        MUEHLE_GESETZ, MUEHL_TEICH, muehlTeich, MUEHLE_BAUPLAENE, muehleTrieb, muehlenFuer, muehleSubstanz, MUEHLE_TON,
        muehleForm,
    });
})(typeof self !== "undefined" ? self : globalThis);
