// AnazhRealm — phyto-wetter.js: DAS WETTER des Pflanzen-Kerns — eine Familie von phyto-core.js (dort der Namensraum
// `__phytoCore` und die Naht der Familien). Die Wetter-Tafeln (WX_GESETZ, WX_LICHT), der Wind am Ort und seine Richtung,
// die Lagen und Fronten, die Fernwirkung des Meers, das Wetter und das Feld am Ort, der Weg und das Profil des Winds.
(function (root) {
    // DIE NAHT DER FAMILIEN (phyto-core.js schließt sie): diese Familie liest keine andere, sie legt nur ihre Namen ab.
    const N = root.__phytoNaht || (root.__phytoNaht = { binde: [] });

    // V18.491.264 Lab weather preset table; der Host liest klar · regen · sturm als WEATHER_FIELD (K2, WX_VIS).
    // klar.wind 0.06 is WX (die Atmosphaere ist foundry-core ATMO_GESETZ, D3).
    var WX_GESETZ = {
        klar: { fog: 0.15, sun: 1.0, grey: 0.0, wind: 0.06, rain: 0.0 },
        // die Decke ohne Front regnet nicht (Altostratus, Warmsektor): bis A160 trug sie 1,2 mm/h — jede Decke regnete, das Feld
        // an 53,9 % der Orte und Zeiten. Den Regen der Natur rechnet `nassRegen` (die Zeilen regen · sturm tragen ihn als Wort)
        bewoelkt: { fog: 0.4, sun: 0.32, grey: 0.74, wind: 0.3, rain: 0.0 },
        nebel: { fog: 1.0, sun: 0.48, grey: 0.46, wind: 0.1, rain: 0.0 },
        sturm: { fog: 0.7, sun: 0.15, grey: 0.88, wind: 1.0, rain: 1.0 },
        // K2 (rein additiv): der Regen der Welt — die Welt liest klar · regen · sturm aus DIESER Tafel (WEATHER_FIELD)
        regen: { fog: 0.4, sun: 0.55, grey: 0.6, wind: 0.35, rain: 0.6 },
    };
    var WX_VIS = { lab: "wx-4", host: "WEATHER_FIELD" };
    // K2 (rein additiv): das LICHT des Wetters — die Sonne der Zeile dimmt das Richtlicht auf sockel + sonne·sun (Labor:
    // keyLight und Spiegel-Farbe, Welt: WEATHER_TINTS.lightMul); den Himmel der Welt dimmt die Sonne der Zeile selbst (skyMul).
    // w28-licht-regen (rein additiv): sockel + sonne·sun ist das GESAMTE Licht der Zeile. Die Decke (grey) teilt es: von der
    // direkten Sonne bleibt (1 − grey)^direktHoch (unter Regen 6 %, unter Sturm 0,2 % — der harte Schatten weicht), der Himmel
    // traegt den Rest als diffuses Licht (× 1 + himmelHub·grey, wie das Hemi-Licht des Labors) und ergraut mit himmelGrau·grey
    // (wie der Himmel des Labors zur Decke lerpt).
    var WX_LICHT = { sockel: 0.35, sonne: 0.65, direktHoch: 3, himmelHub: 0.35, himmelGrau: 0.82 };

    // DER EINE WIND UND DIE FRONT (wetter.K5 · wetter.K1, rein additiv — kein bestehender Wert bewegt sich). Die RICHTUNG des
    // Winds ist eine Funktion der Saat und der Zeit: θ(t) = θ0 + 0,5·sin(0,009·t + φ1) + 0,22·sin(0,0257·t + φ2), ±41° Mäander
    // um die Grundrichtung θ0; θ0 · φ1 · φ2 aus FNV-1a über saat + "-wind-dir" (ein eigener Strom der Saat). Der Vektor
    // (sin θ, cos θ) zeigt, wohin der Wind weht. Bis wetter.K5 rechnete der Stamm sie selbst (`_windDirAt`, dieselben Bytes).
    // DIE FRONT: das Wetter am Ort zur Zeit ist EINE Funktion wetterAt(saat, x, z, t) — Bänder der Saat (drei Wellen längs
    // der Grundrichtung θ0, die Front-Linie quer gebogen), die mit dem Höhenwind `zugMS` windab ziehen: was an A regnet,
    // regnet am Ort d windab nach d / zugMS. Die Front-Stärke (0…1) wählt die Zeile der Tafel WX_GESETZ — sturm · regen ·
    // bewoelkt über den `stufen`, darunter nebel, wo die Feuchte (eine Welle von `feuchteM`) über `stufen.nebel` steht, sonst
    // klar. Die Front-Stärke ist der Durchzug der Lage (`WETTER_LAGE`), die drei Wellen ihre Textur. Gerechnet über 300 Saaten
    // × 40 Orte: nass 4,8 % in der Heimat (547,5 mm), 0,9 % in der Wüste (100 mm), das Feld trägt 1,0 der Jahressumme (A160;
    // vorher 53,9 % überall, 40-fach); Regen dekorreliert über 50–110 km. zugMS: der Zug der Fronten im Höhenwind (850 hPa, 30–50 km/h). `sturmMS` ist der Wind am Ort in m/s bei U = 1
    // (der Wind-Kanal der Sturm-Zeile, Böe 1): Beaufort 9–10 (20,8–28,4 m/s). Leser: die Welt (`_windAt`, `_wetterAmOrt`,
    // der Wetter-Zug) und das Labor (worlds/terrain, das Wetterspiel).
    var WIND_FELD = Object.freeze({
        sturmMS: 24,
        front: Object.freeze({
            zugMS: 11,
            // die erste Welle trägt 8,61 je Lage (λ = 52,8 km), der goldene Rest: die Regen-Kerne wandern von Lage zu Lage
            // (6 600 m = genau 8 hielt jeder Saat die Kerne an denselben Phasen, ihr Jahr am Ort 49 bis 1 196 mm)
            wellen: Object.freeze([Object.freeze([6130, 1]), Object.freeze([4100, 0.45]), Object.freeze([2500, 0.25])]),
            biegeM: 600,
            querM: 21000,
            feuchteM: 31000,
            // regen und sturm sind die Stufen der Heimat aus der nassen Zeit (`nassHeimat`, das Quantil der Front), keine Zahl der Hand
            stufen: Object.freeze({
                get sturm() {
                    return nassHeimat().sturm;
                },
                get regen() {
                    return nassHeimat().regen;
                },
                bewoelkt: 0.43,
                nebel: 0.72,
            }),
        }),
    });
    // DIE NASSE ZEIT (A160; Trenberth & Zhang 2018, BAMS 99: Niederschlag ≥ 0,1 mm je 3 h fällt über Land 7,4 %, über See
    // 14,3 %, im Mittel der Erde 12,2 % der Zeit; Dai 2001, J. Climate 14: Schauer 5–20 % über See, < 10 % über Land). Der
    // Anteil der nassen Zeit folgt aus der Jahresmenge N des Orts: p = N / (N + `mm`), `mm` so, dass das Mittel der Erde
    // (≈ 990 mm, GPCP 2,7 mm/d) 12,2 % trägt — die Heimat (gelaende-core NIEDERSCHLAG, 547,5 mm) 7,1 %, die Wüste (100 mm)
    // 1,4 %, der Regenwald (2 500 mm) 25,8 %. N liest das Δ des Planeten (`regenQuote` = N / (N + `quoteMm`), planet-core
    // `ortRoh`, bis `quoteMax`). Die Stufe des Regens ist das Quantil 1 − p der Front (`frontVerteilung`): die Kerne der Front
    // (Textur `textur[2]`) reichen über sie, seltener heißt kleinere und kürzere Kerne in derselben Lage. Die Kaltfront trägt
    // `sturmTeil` der nassen Zeit (2 der 15 nassen Takte der `folge`). DIE STÄRKE (`nassRegen`): Dauer × Stärke über das Jahr =
    // N — die mittlere Stärke der nassen Zeit μ = N / (8 760 h · p), verteilt nach Weibull mit der Form `form` 0,6 (Kaczmarska,
    // Isham & Onof 2014, Hydrol. Sci. J. 59: die Stärke der nassen Stunden, Form ≈ 0,6 statt 1 der Exponential-Verteilung) über
    // dem Rang der Front in ihrer nassen Zeit: der höchste Kern regnet am stärksten, der Rand nieselt. Bis A160 stand die
    // Heimat auf 37,8 % (die Quote N / (N + 900) als Anteil der Zeit gelesen), die Decke regnete mit: das Feld regnete an 53,9 %
    // der Orte und Zeiten, in der Wüste wie in der Heimat, und trug 40-mal die Jahresmenge des Orts.
    var NASSE_ZEIT = Object.freeze({
        mm: 7200,
        quoteMm: 900,
        heimatMm: 547.5,
        quoteMax: 0.99,
        sturmTeil: 2 / 15,
        stundenJahr: 8760,
        form: 0.6,
        mmVoll: 10,
    });
    function nassMm(q) {
        var Z = NASSE_ZEIT,
            qq = Math.min(Z.quoteMax, Math.max(0, q));
        return (Z.quoteMm * qq) / (1 - qq);
    }
    function nassAnteil(q) {
        var N = nassMm(q);
        return N / (N + NASSE_ZEIT.mm);
    }
    // Γ(1 + 1/form): das Mittel von (−ln u)^(1/form) über u ∈ (0, 1) (Mittelpunkte, einmal) — der Nenner, mit dem die
    // Weibull-Stärke im Mittel μ trägt
    var _nassGamma = 0;
    function nassGamma() {
        if (_nassGamma) return _nassGamma;
        var n = 1 << 16,
            s = 0,
            e = 1 / NASSE_ZEIT.form;
        for (var i = 0; i < n; i++) s += Math.pow(-Math.log((i + 0.5) / n), e);
        return (_nassGamma = s / n);
    }
    // die Heimat: ihre Quote q, ihr Anteil p, ihre Stärke μ (mm/h) und die Stufen von Regen und Sturm (einmal). DER NERV: die
    // Heimat der Tafel ist die von gelaende-core (die Quote des Orts ist ein Δ zu ihr), und jeder Kern-Abschnitt der `folge`
    // trägt seine Decke geschlossen (g − textur ≥ bewoelkt + kante: der Regen fällt in Kernen UNTER dem Nimbostratus, Houze
    // 2014, nie aus Löchern der Decke) — sonst bricht die Rechnung laut mit Ort, Wert und Schwelle
    var _nassH = null;
    function nassHeimat() {
        if (_nassH) return _nassH;
        var Z = NASSE_ZEIT,
            G = root.__gelaendeCore,
            L = WETTER_LAGE,
            dicht = 0.43 + WETTER_ORT.kante;
        if (G && G.NIEDERSCHLAG && root.__planetCore && Math.abs(G.NIEDERSCHLAG.heimatMm - Z.heimatMm) > 0.5)
            throw new Error(
                "nassHeimat: die Heimat der nassen Zeit (" + Z.heimatMm + " mm) ist nicht die von gelaende-core NIEDERSCHLAG (" +
                    G.NIEDERSCHLAG.heimatMm + " mm) — die Quote des Orts zählte gegen einen anderen Anker"
            ); // prettier-ignore
        for (var i = 0; i < L.folge.length; i++)
            if (L.folge[i][2] === 2 && !(L.folge[i][1] - L.textur[2] >= dicht - 1e-9))
                throw new Error(
                    "nassHeimat: der Kern-Abschnitt " + i + " der Lage öffnet seine Decke (Stärke " + L.folge[i][1] + " − Textur " +
                        L.textur[2] + " < bewoelkt + kante " + dicht + ") — WETTER_LAGE.folge/textur"
                ); // prettier-ignore
        var V = frontVerteilung(),
            q = Z.heimatMm / (Z.heimatMm + Z.quoteMm),
            p = nassAnteil(q);
        _nassH = {
            q: q,
            p: p,
            mmH: Z.heimatMm / (Z.stundenJahr * p),
            regen: frontQuantil(V, 1 - p),
            sturm: frontQuantil(V, 1 - p * Z.sturmTeil),
        };
        return _nassH;
    }
    // DIE STÄRKE DES REGENS am Ort (mm/h): 0 unter der Stufe, darüber μ · (ln(p / a))^(1/form) / Γ(1 + 1/form) — a der Anteil
    // der Zeit, in der die Front höher steht (`frontAnteil`): über der Stufe ist a gleichverteilt in (0, p), ln(p / a) also
    // exponentiell, die Stärke Weibull mit Mittel μ. `S` die Stufen des Orts (`wetterStufen`: regen, nass, mmH)
    function nassRegen(f, S) {
        if (!(f >= S.regen)) return 0;
        var V = frontVerteilung(),
            a = Math.max(0.5 / V.length, Math.min(S.nass, frontAnteil(V, f)));
        return (S.mmH * Math.pow(Math.log(S.nass / a), 1 / NASSE_ZEIT.form)) / nassGamma();
    }
    // DIE LAGE (planet.wetter.lagen#2): das Wetter am Ort ist ein DURCHZUG — die Zyklonen-Familie der Polarfront (Bjerknes &
    // Solberg 1922) zieht mit `zugMS` längs der Grundrichtung, ein Zyklus dauert `zyklusS` (40 Takte des Zugs à 120 s = 1⅓ Spieltage;
    // die Großwetterlage hält ≥ 3 Tage, am häufigsten 3: Hess & Brezowsky 1952, Gerstengarbe & Werner 2010, PIK-Report 119 — in der
    // Raffung der Welt ein Durchzug je Lage). EINE Phase ζ ∈ [0, 1) des Durchzugs am Ort (in der Zeit-Folge am Ort) trägt alles:
    //   die Front-Stärke g(ζ) ist die `folge` der Abschnitte [Beginn ζ, Stärke, Textur]: Hoch (Schönwetter-Cumulus) · Aufzug —
    //     die Decke steigt aus dem Cirrus (klar) zum Altostratus (bewoelkt), Regen < 6 h nach dem Altostratus (PSU Meteo 3) · der
    //     Nimbostratus an der Warmfront mit kurzen Regen-Kernen (Textur 2, Houze 1976: Regenbänder im Frontband) · Warmsektor
    //     (die Decke ohne Regen) · Kaltfront mit Kernen · zwei Nebentröge (der Schauer der Rückseite) · die Rückseite klart auf
    //     → Hoch; die Kanten `kante` glatt. Nass ist das oberste Quantil p = N / (N + `NASSE_ZEIT.mm`) dieser Verteilung (A160,
    //     Trenberth & Zhang 2018: Land 7,4 % der Stunden ≥ 0,1 mm; die Heimat 547,5 mm → 7,1 %, die Wüste 100 mm → 1,4 %);
    //   der Druck p(ζ) = `druck.p0` − `druck.hub` · cos 2π(ζ − `druck.tief`) − `druck.trog` je Nebentrog (hPa): er fällt durch
    //     Aufzug, Landregen und Warmsektor, das Tief liegt an der Kaltfront, dahinter steigt er, jeder Trog ist eine Senke (ein
    //     Durchzug 15–30 hPa; vor jeder Front und jedem Trog fällt er — Bjerknes & Solberg);
    //   die Drehung ψ(ζ) = `drehGrad` · sin 2π(ζ − `drehMitte`) um die Grundrichtung: der Wind krimpt (dreht links) im Hoch vor
    //     der Warmfront und dreht RECHTS durch Warmfront, Kaltfront und Trog (Nordhalbkugel, Süd → Nordwest ≈ 135–160°; eine
    //     Kaltfront dreht z. B. 225° → 290°) — die Richtung der Welt (`windRichtung`) liest ψ an ihrem Anker (0, 0): die Welt
    //     trägt EINE Wind-Richtung (der Wind-Satz der Shader), die Lage ist größer als ihr Nahfeld (λ = zugMS · zyklusS = 52,8 km).
    // Die drei Wellen der Front (`wellen`) sind die Textur IN der Lage (Regen-Bänder, Schauer-Zellen; Houze et al. 1976), mit dem
    // Gewicht `textur` je Abschnitt (0 im Hoch: die Cumulus-Felder, 1 in der Front: stratiform glatt). Leser: `wetterAt`,
    // `windRichtung`, `windWeg`, `frontVerteilung`; die Linse: gate:wetter-wache (D) DURCHZUG.
    var WETTER_LAGE = Object.freeze({
        zyklusS: 4800,
        folge: Object.freeze([
            Object.freeze([0, 0.3, 0]), // Hoch
            Object.freeze([0.225, 0.36, 1]), // Aufzug: Cirrus, Cirrostratus (dünn, die Sonne scheint durch)
            Object.freeze([0.4, 0.55, 1]), // Altostratus: die Decke schließt, Regen < 6 h danach
            Object.freeze([0.45, 0.76, 2]), // Nimbostratus: Landregen (Kerne)
            Object.freeze([0.5, 0.95, 1]), // Warmfront: das Band des Landregens
            Object.freeze([0.525, 0.52, 1]), // Warmsektor
            Object.freeze([0.575, 0.97, 1]), // Kaltfront: Sturm (das Band der Kaltfront)
            Object.freeze([0.6, 0.7, 2]), // Kaltfront: Regen (Kerne)
            Object.freeze([0.65, 0.52, 1]), // Rückseite
            Object.freeze([0.675, 0.7, 2]), // Nebentrog (Kerne)
            Object.freeze([0.7, 0.52, 1]), // Rückseite
            Object.freeze([0.725, 0.7, 2]), // Nebentrog (Kerne)
            Object.freeze([0.75, 0.4, 0]), // Rückseite: Cumulus, es klart auf
            Object.freeze([0.8, 0.3, 0]), // Hoch
        ]),
        // die halbe kürzeste Spanne der Folge (0,025): der Wechsel zweier Abschnitte läuft über ±660 m statt ±211 m (bis 16.12.
        // 0,004 — die Kuppel trug eine gerade Kante, Sprung 0,617 zwischen zwei Richtungen 0,1° bei 5° Höhe)
        kante: 0.0125,
        textur: Object.freeze([0.18, 0.04, 0.23]),
        druck: Object.freeze({ p0: 1013, hub: 12, tief: 0.62, trog: 3, trogBreite: 0.03, trogVersatz: 0.0125 }),
        drehGrad: 80,
        drehMitte: 0.4875,
        drehGlieder: 9,
        taktS: 120,
        stau: Object.freeze({ abschnitt: 4, staerke: 1.2, mu: -9, beta: 2.5, bis: 16 }),
        block: Object.freeze({
            start: 0.05,
            halt: 0.6,
            bis: 5,
            trocken: 0.5,
            waerme: Object.freeze({ kelvin: 8, aufS: 7200, abS: 3600, lagen: 10 }),
        }),
    });
    function lageGlatt(a, b, v) {
        if (v <= a) return 0;
        if (v >= b) return 1;
        var u = (v - a) / (b - a);
        return u * u * (3 - 2 * u);
    }
    function lageBuckel(m, b, v) {
        var d = Math.abs(v - m) / b;
        return d >= 1 ? 0 : (1 - d * d) * (1 - d * d);
    }
    // DIE FORM DER FRONT (das Wetter als Blase, Gesetz des Schöpfers 7.12. 00:52: fern ist das Wetter eine reine Funktion
    // f(saat, t) auf der Karte, die CPU kennt nur, was am Spieler wirkt). Die Front-Stärke steht EINMAL da, geschrieben in den
    // Grundrechenarten `M`: hier rechnet `RECHNUNG_ZAHL` sie mit Zahlen (`wetterAt`, Byte für Byte die Rechnung davor, dieselbe
    // Reihenfolge jeder Operation), die Kuppel der Welt (welt-licht `frontRechnung`) mit Knoten der Karte — dieselben Tafeln
    // (WIND_FELD, WETTER_LAGE), dieselben Zahlen der Saat (`windSaat`), dieselbe Formel. Zwei Formeln für dasselbe Wetter wären
    // ein Zwilling, der auseinanderläuft. `M` trägt: add · sub · mul · div · sin · floor · lt · le · gt · ge · und · wenn(c,
    // dann(), sonst()) · glatt(a, b, v) (die Hermite-Kante, `lageGlatt`) · abschnitt(v, starts) (der Index des Abschnitts, in dem
    // v liegt) · pick(i, liste). `K` (der Zugriff auf die Saat): { w: die Zahlen der Saat, stau(n), blockiert(n) } je Lage n.
    var RECHNUNG_ZAHL = Object.freeze({
        add: function (a, b) {
            return a + b;
        },
        sub: function (a, b) {
            return a - b;
        },
        mul: function (a, b) {
            return a * b;
        },
        div: function (a, b) {
            return a / b;
        },
        sin: Math.sin,
        floor: Math.floor,
        lt: function (a, b) {
            return a < b;
        },
        le: function (a, b) {
            return a <= b;
        },
        gt: function (a, b) {
            return a > b;
        },
        ge: function (a, b) {
            return a >= b;
        },
        und: function (a, b) {
            return a && b;
        },
        wenn: function (c, dann, sonst) {
            return c ? dann() : sonst();
        },
        glatt: lageGlatt,
        abschnitt: function (v, S) {
            var n = S.length,
                i = n - 1;
            for (var j = 1; j < n; j++)
                if (v < S[j]) {
                    i = j - 1;
                    break;
                }
            return i;
        },
        pick: function (i, liste) {
            return liste[i];
        },
    });
    // die `folge` der Lage als Spalten je Abschnitt i (Leser: `lageProfilForm`): Beginn, Stärke, Textur, der vorige (zyklisch) und
    // der nächste — hinter dem letzten Abschnitt beginnt keiner mehr (Beginn 2: ζ < 1 erreicht ihn nie)
    var LAGE_SPALTEN = (function () {
        var L = WETTER_LAGE,
            F = L.folge,
            n = F.length,
            S = { start: [], g: [], a: [], vorG: [], vorA: [], nachS: [], nachG: [], nachA: [] };
        for (var i = 0; i < n; i++) {
            var vor = F[(i + n - 1) % n],
                nach = i + 1 < n ? F[i + 1] : null;
            S.start.push(F[i][0]);
            S.g.push(F[i][1]);
            S.a.push(L.textur[F[i][2]]);
            S.vorG.push(vor[1]);
            S.vorA.push(L.textur[vor[2]]);
            S.nachS.push(nach ? nach[0] : 2);
            S.nachG.push(nach ? nach[1] : F[i][1]);
            S.nachA.push(nach ? L.textur[nach[2]] : L.textur[F[i][2]]);
        }
        for (var k in S) Object.freeze(S[k]);
        return Object.freeze(S);
    })();
    // die Lage-Stärke g(ζ) und die Textur A(ζ) als [g, a] (die Rechnung von `lageProfil`)
    function lageProfilForm(M, ze) {
        var S = LAGE_SPALTEN,
            k = WETTER_LAGE.kante,
            i = M.abschnitt(ze, S.start),
            g = M.pick(i, S.g),
            a = M.pick(i, S.a),
            s = M.pick(i, S.start),
            ns = M.pick(i, S.nachS);
        return M.wenn(
            M.und(M.lt(ze, M.add(s, k)), M.gt(i, 0)),
            function () {
                var u = M.glatt(M.sub(s, k), M.add(s, k), ze),
                    vg = M.pick(i, S.vorG),
                    va = M.pick(i, S.vorA);
                return [M.add(vg, M.mul(M.sub(g, vg), u)), M.add(va, M.mul(M.sub(a, va), u))];
            },
            function () {
                return M.wenn(
                    M.gt(ze, M.sub(ns, k)),
                    function () {
                        var u = M.glatt(M.sub(ns, k), M.add(ns, k), ze);
                        return [
                            M.add(g, M.mul(M.sub(M.pick(i, S.nachG), g), u)),
                            M.add(a, M.mul(M.sub(M.pick(i, S.nachA), a), u)),
                        ];
                    },
                    function () {
                        return [g, a];
                    }
                );
            }
        );
    }
    // der Stau der Lage an der Phase zr mit E Takten: [ζ gestaut, Gewicht des Kerns] (die Rechnung von `lageStau`)
    function lageStauForm(M, zr, e) {
        var L = WETTER_LAGE,
            F = L.folge,
            A = F[1][0],
            uL = F[L.stau.abschnitt][0] - A,
            uH = F[F.length - 1][0] - A,
            k = L.kante,
            d = M.div(M.mul(e, L.taktS), L.zyklusS),
            u0 = M.sub(zr, A),
            u = M.sub(u0, M.floor(u0));
        var v = M.wenn(
            M.lt(u, uL),
            function () {
                return u;
            },
            function () {
                return M.wenn(
                    M.lt(u, M.add(uL, d)),
                    function () {
                        return uL;
                    },
                    function () {
                        return M.wenn(
                            M.lt(u, M.add(uH, d)),
                            function () {
                                return M.sub(u, d);
                            },
                            function () {
                                return M.add(uH, M.div(M.mul(M.sub(M.sub(u, uH), d), 1 - uH), M.sub(1 - uH, d)));
                            }
                        );
                    }
                );
            }
        );
        var av = M.add(A, v);
        var kern = M.wenn(
            M.gt(d, 0),
            function () {
                return M.sub(M.glatt(uL - k, uL + k, u), M.glatt(M.sub(M.add(uL, d), k), M.add(M.add(uL, d), k), u));
            },
            function () {
                return 0;
            }
        );
        return [M.sub(av, M.floor(av)), kern];
    }
    // das Gewicht des Blocks an der Phase zr (die Rechnung von `lageBlock`)
    function lageBlockForm(M, K, zr) {
        var A = WETTER_LAGE.folge[1][0],
            k = WETTER_LAGE.kante,
            n = M.floor(M.sub(zr, A)),
            u = M.sub(M.sub(zr, A), n),
            b = K.blockiert(n);
        return M.wenn(
            M.lt(u, k),
            function () {
                return M.add(b, M.mul(M.sub(K.blockiert(M.sub(n, 1)), b), M.sub(1, M.glatt(-k, k, u))));
            },
            function () {
                return M.wenn(
                    M.gt(u, 1 - k),
                    function () {
                        return M.add(b, M.mul(M.sub(K.blockiert(M.add(n, 1)), b), M.glatt(1 - k, 1 + k, u)));
                    },
                    function () {
                        return b;
                    }
                );
            }
        );
    }
    // der Weg der Front: `basis` = x·dx + z·dz − zugMS·t (der Ort längs der Grundrichtung, gezogen), `q` = x·dz − z·dx (quer)
    function frontWegForm(M, w, basis, q) {
        var F = WIND_FELD.front;
        return M.add(basis, M.mul(F.biegeM, M.sin(M.add(M.div(M.mul(2 * Math.PI, q), F.querM), w.biege))));
    }
    // DIE FRONT am Ort: { front, feuchte, ze, block } — die Rechnung von `wetterAt` bis vor die Stufen
    function frontForm(M, K, basis, q) {
        var F = WIND_FELD.front,
            L = WETTER_LAGE,
            w = K.w,
            s = frontWegForm(M, w, basis, q),
            b = 0,
            sw = 0;
        for (var i = 0; i < F.wellen.length; i++) {
            b = M.add(
                b,
                M.mul(F.wellen[i][1], M.sin(M.add(M.div(M.mul(2 * Math.PI, s), F.wellen[i][0]), w.wellen[i])))
            );
            sw += F.wellen[i][1];
        }
        var zr = M.sub(M.div(w.lage, 2 * Math.PI), M.div(s, F.zugMS * L.zyklusS));
        var st0 = lageStauForm(M, zr, K.stau(M.floor(M.sub(zr, L.folge[1][0]))));
        var pr = lageProfilForm(M, st0[0]);
        var g = M.add(pr[0], M.mul(st0[1], M.sub(L.stau.staerke, pr[0])));
        var bl = lageBlockForm(M, K, zr);
        g = M.add(g, M.mul(bl, M.sub(L.folge[0][1], g)));
        var a = M.mul(pr[1], M.sub(1, bl));
        return {
            front: M.add(g, M.div(M.mul(a, b), sw)),
            feuchte: M.mul(
                M.add(0.5, M.mul(0.5, M.sin(M.add(M.div(M.mul(2 * Math.PI, s), F.feuchteM), w.feuchte)))),
                M.sub(1, M.mul(bl, L.block.trocken))
            ),
            ze: st0[0],
            block: bl,
        };
    }
    // DIE GEWICHTE DER STUFEN (die EINE Rechnung von `wetterNatur` und der Kuppel): klar ↔ nebel über der Feuchte, dann
    // bewoelkt · regen · sturm über der Front-Stärke, je Schwelle ±`WETTER_ORT.kante` weich; die Decke (bewoelkt) wächst über
    // 2 · `decke` und ist ab bewoelkt + kante zu wie zuvor (der Kern der Lage bleibt bedeckt, `nassHeimat`); `st` die Stufen
    // des Orts { sturm, regen, nebel } (`wetterStufen`) → [n, s1, s2, s3]
    function stufenGewichte(M, front, feuchte, st) {
        var k = WETTER_ORT.kante,
            bw = WIND_FELD.front.stufen.bewoelkt;
        return [
            M.glatt(M.sub(st.nebel, k), M.add(st.nebel, k), feuchte),
            M.glatt(bw + k - 2 * WETTER_ORT.decke, bw + k, front),
            M.glatt(M.sub(st.regen, k), M.add(st.regen, k), front),
            M.glatt(M.sub(st.sturm, k), M.add(st.sturm, k), front),
        ];
    }
    // DER NERV DER KANTE (A160, O(1) auf den Deckungen `dk` [klar, nebel, bewoelkt, regen, sturm], die der Takt der Kuppel ohnehin
    // setzt): die steilste Rampe der Deckung über der Front-Stärke — Sprung einer Stufe durch ihre Breite (2 · Halbbreite) — bleibt
    // ≤ `KANTE_STEIL`. Steiler stand der Himmel mit geraden Kanten: Decke ±0,04 gab 7,8 je Einheit Front, die Kuppel sprang
    // zwischen zwei Nachbar-Richtungen (0,1°) über 5° Höhe um 0,617; mit ±0,1 sind es 3,1 und 0,156, über 15° 0,026 (Zeuge
    // meister-1612/wetter/platz5-kante.cjs, 20 Orte × Zeiten). → null | Meldung mit Wert, Schwelle, Täter
    var KANTE_STEIL = 4;
    function kuppelKanteHaelt(dk) {
        var r = [
            ["bewoelkt", Math.abs(dk[2] - dk[0]) / (2 * WETTER_ORT.decke)],
            ["regen", Math.abs(dk[3] - dk[2]) / (2 * WETTER_ORT.kante)],
            ["sturm", Math.abs(dk[4] - dk[3]) / (2 * WETTER_ORT.kante)],
        ];
        for (var i = 0; i < r.length; i++)
            if (!(r[i][1] <= KANTE_STEIL))
                return "KUPPEL-KANTE: Rampe " + r[i][0] + " " + r[i][1].toFixed(2) + " je Einheit Front > " + KANTE_STEIL +
                    " (Deckungen " + dk.map(function (v) { return Number(v).toFixed(2); }).join("/") +
                    ") — gerade Kante am Himmel · Täter phyto-wetter.js WETTER_ORT.decke/kante oder das Wetter-Gesetz der Welt"; // prettier-ignore
        return null;
    }
    // der Selbsttest: die Deckungen der Erde (klar 0,12 · bewoelkt 0,744 · regen 0,9 · sturm 1) still; die Decke über ±kante
    // (wie bis 16.12.) feuert; ein Gesetz, das bewoelkt klar und regen stürmisch spricht, feuert
    function kuppelKanteSelbsttest() {
        var v = [],
            erde = [0.12, 0.471, 0.744, 0.9, 1];
        if (kuppelKanteHaelt(erde)) v.push("die Deckungen der Erde feuern: " + kuppelKanteHaelt(erde));
        var alt = (erde[2] - erde[0]) / (2 * WETTER_ORT.kante);
        if (!(alt > KANTE_STEIL)) v.push("die alte Decke ±kante (" + alt.toFixed(2) + ") läge im Band");
        if (!kuppelKanteHaelt([0.12, 0.471, 0.12, 1, 1])) v.push("klar → stürmisch über ±kante feuert nicht");
        return v;
    }
    // ein Kanal der Natur aus seinen fünf Zeilen (klar, nebel, bewoelkt, regen, sturm) über die Gewichte `gw`
    function naturMisch(M, zk, zn, zb, zr, zs, gw) {
        var v = M.add(zk, M.mul(M.sub(zn, zk), gw[0]));
        v = M.add(v, M.mul(M.sub(zb, v), gw[1]));
        v = M.add(v, M.mul(M.sub(zr, v), gw[2]));
        return M.add(v, M.mul(M.sub(zs, v), gw[3]));
    }
    // der Zugriff der Zahlen-Rechnung auf die Saat (je Saat einmal)
    var _frontK = { saat: null, K: null };
    function frontZugriff(saat) {
        if (_frontK.saat === saat && _frontK.K) return _frontK.K;
        var K = {
            w: windSaat(saat),
            stau: function (n) {
                return lageStauTakte(saat, n);
            },
            blockiert: function (n) {
                return lageBlockiert(saat, n);
            },
        };
        _frontK.saat = saat;
        _frontK.K = K;
        return K;
    }
    // die Front-Stärke der Lage g(ζ) und das Gewicht der Textur A(ζ) in `o`: der Abschnitt, in dem ζ liegt, an seinem Beginn
    // glatt (±`kante`) aus dem vorigen (Leser: `wetterAt`, `frontVerteilung`)
    function lageProfil(ze, o) {
        var r = lageProfilForm(RECHNUNG_ZAHL, ze);
        o.g = r[0];
        o.a = r[1];
        return o;
    }
    // DER STARKREGEN DER LAGE (planet.wetter.extreme#1): die quasi-stationäre Front — je Lage n kommt die Warmfront pünktlich
    // und steht dann E_n Takte am Ort: sie regnet in der Stärke `stau.staerke` (die Zeile sturm: 10 mm je Stunde der Welt-Uhr,
    // gelaende-core PEGEL), Warmsektor, Kaltfront und Rückseite folgen um E_n Takte später, das Hoch danach ist um sie kürzer (der
    // Takt der Lagen bleibt: die Phase ist eine Funktion von Saat, Ort und Zeit, kein Kalender). E_n = ⌊μ + β · G_n⌋ Takte,
    // 0 ≤ E_n ≤ `bis` (das Hoch trägt 17 Takte), G_n = −ln(−ln u_n) gumbelverteilt, u_n aus der Saat und n (FNV-1a über saat +
    // "-stau", mit n · φ·2³² gemischt, der Avalanche von MurmurHash3): die Extremwert-Verteilung der Maxima (Gumbel 1958). Band:
    // KOSTRA-DWD 2020 (Dauerstufe 24 h: Wiederkehr 1 a 30–50 mm, 100 a 87–105 mm in Mitteleuropa) — das gewöhnliche Jahr trägt
    // seinen Guss aus einer gestauten Lage (A160: Median der 24 h 11,8 → 37,6 mm), eine Strecke ≥ 100 mm im Mittel einmal in rund
    // 100 Jahren (1,7 % von 1 000 Jahren der Physik zu 8 760 h, max 118 mm); μ −9, β 2,5, sein Kern zieht g auf `stau.staerke`. `o.ze` die
    // gestaute Phase, `o.kern` das Gewicht des Kerns (glatt über ±`kante`). Die Drehung am Anker (`windRichtung`, `windWeg`
    // geschlossen) läuft an ihrer Uhr weiter und kennt den Stau nicht. Leser: `wetterAt` (Zeile, Front, Druck), `frontVerteilung`;
    // die Linse: gate:wetter-wache (X) STARKREGEN.
    // der Zufall der Lage n im Strom `strom` der Saat, gleichverteilt in (0, 1): FNV-1a über saat + strom, mit n · φ·2³² gemischt,
    // der Avalanche von MurmurHash3 (Leser: `lageStauTakte`, `lageBlockLaenge`). Der Hash von saat + strom steht je Strom fest
    // (`_zufallMerk`, je Saat neu): bis fall-waechter-zeit baute jeder Ruf die Zeichenkette und ihren Hash neu — das Wetter am Ort
    // (`lageBlock`: je Ruf bis 3 · `block.bis` Längen) trug ihn je Rauch-Teilchen, Tuch und Schritt des Hangs, 13,4 s von 485 s
    // des Fall-Wächters (Profil, Null-Renderer, 2 Kerne)
    var _zufallMerk = {};
    function lageZufall(saat, strom, n) {
        var m = _zufallMerk[strom];
        if (!m || m.saat !== saat) m = _zufallMerk[strom] = { saat: saat, h: saatFnv(saat + strom) };
        var h = m.h ^ Math.imul(n, 0x9e3779b9);
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return (((h ^ (h >>> 16)) >>> 0) + 0.5) / 4294967296;
    }
    var _stauMerk = { saat: null, n: 0, e: 0 };
    function lageStauTakte(saat, n) {
        if (_stauMerk.saat === saat && _stauMerk.n === n) return _stauMerk.e;
        var S = WETTER_LAGE.stau,
            u = lageZufall(saat, "-stau", n),
            e = Math.max(0, Math.min(S.bis, Math.floor(S.mu + S.beta * -Math.log(-Math.log(u)))));
        _stauMerk.saat = saat;
        _stauMerk.n = n;
        _stauMerk.e = e;
        return e;
    }
    function lageStau(zr, e, o) {
        var r = lageStauForm(RECHNUNG_ZAHL, zr, e);
        o.ze = r[0];
        o.kern = r[1];
        return o;
    }
    // die Lage n eines Orts (der Aufzug der `folge` zählt sie: mit ihm beginnt die nächste)
    function lageNummer(zr) {
        return Math.floor(zr - WETTER_LAGE.folge[1][0]);
    }
    // DIE BLOCKIERLAGE (planet.wetter.extreme#2): das Hoch, das steht — je Lage n beginnt mit `block.start` ein Block, der die
    // Zyklonen-Familie um sich lenkt; er hält L_n Lagen (L_n = 1 + ⌊ln u′ / ln `halt`⌋, geometrisch: jede Lage hält er weiter mit
    // `halt`, höchstens `bis`), u′ = u_n ÷ start aus dem Strom "-block" der Saat (`lageZufall`). In jeder blockierten Lage steht
    // am Ort das Hoch der `folge` statt Aufzug, Front und Rückseite (kein Stau), ohne die Cumulus-Textur (die Absinkung der
    // Luftmasse), und die Luft trocknet: die Feuchte fällt auf 1 − `trocken` (die absinkende Luft erwärmt sich, ihr
    // Sättigungsdruck verdoppelt sich je ~10 K — Clausius-Clapeyron —, die relative Feuchte halbiert sich: kein Nebel im Block).
    // Band: ein Block ist ein quasi-stationäres Hoch von ≥ 5 Tagen, er hält bis zu einem Monat (Tibaldi & Molteni 1990;
    // Barriopedro et al. 2006); die Hitzewelle des Sommers hält 4–5 Tage (kurz) bis 12–26 Tage (beständig; ERA5, Weather Clim.
    // Dyn. 6, 769, 2025), ihr Maß ist die Dauer ≥ 6 Tage (WSDI, Zhang et al. 2011). Ein Block deckt mit Hoch davor bis zu
    // `bis` · 40 + 17 Takte (7,2 Spieltage). Leser: `wetterAt` (Zeile, Front, Feuchte, Druck), `frontVerteilung`; die Linse:
    // gate:wetter-wache (H) HITZE.
    function lageBlockLaenge(saat, n) {
        var B = WETTER_LAGE.block,
            u = lageZufall(saat, "-block", n);
        return u >= B.start ? 0 : Math.min(B.bis, 1 + Math.floor(Math.log(u / B.start) / Math.log(B.halt)));
    }
    // ob die Lage n blockiert ist (0 · 1): ein Block, der in einer der `bis` Lagen davor begann, hält noch
    function lageBlockiert(saat, n) {
        for (var m = n; m > n - WETTER_LAGE.block.bis; m--) if (lageBlockLaenge(saat, m) > n - m) return 1;
        return 0;
    }
    // DIE WÄRME DES BLOCKS (planet.wetter.extreme#2, K über dem Wetter des Worts): die Luftmasse unter dem Block sammelt Wärme
    // über Tage — die Advektion, die absinkende Luft, der trocknende Boden, die Restschicht der Nacht trägt sie in den nächsten
    // Tag (Miralles et al. 2014, Nature Geoscience 7, 345: „progressive accumulation of heat over several days“): W(τ) =
    // `kelvin` · (1 − e^(−τ / `aufS`)), τ die Zeit seit dem Beginn des Blocks; nach seinem Ende räumt die Front die Luftmasse
    // aus, W klingt mit e^(−τ′ / `abS`) ab. Gerechnet als Relaxation über die `lagen` Lagen davor (dW/dt = (K·Block − W) / τ, je Lage
    // geschlossen; was vor ihnen lag, trägt höchstens e^(−lagen · zyklusS / aufS) = 0,13 % von K). Band: die Hitzewelle steht ≥ 5 K über dem Normal (HWDI,
    // Frich et al. 2002); 2003 trugen Frankreich, die Schweiz, Norditalien und Süddeutschland in allen drei Sommermonaten
    // Anomalien über 5 K (STARDEX), Auxerre acht Tage in Folge über 40 °C. `aufS` 2 Spieltage, `abS` 1 Spieltag (die Kaltfront
    // nach dem Block). Leser: gelaende-core `temperaturAus` über die Welt (`_temperaturAt`, `_bewohnerTracht`).
    var _waermeL = [];
    function lageWaerme(saat, x, z, t) {
        var ws = windSaat(saat),
            zr = lageZr(ws, frontWeg(ws, x, z, t)),
            L = WETTER_LAGE,
            B = L.block,
            W = B.waerme,
            n = lageNummer(zr),
            u = zr - L.folge[1][0] - n,
            m0 = n - W.lagen,
            l = _waermeL;
        // die Längen der Blöcke, die in den `lagen` davor (und `bis` dahinter) begannen — EIN Zug durch den Strom
        for (var m = m0 - B.bis + 1; m <= n; m++) l[m - m0 + B.bis - 1] = lageBlockLaenge(saat, m);
        var w = 0;
        for (m = m0; m <= n; m++) {
            var blockiert = 0;
            for (var d = 0; d < B.bis && !blockiert; d++) if (l[m - d - m0 + B.bis - 1] > d) blockiert = 1;
            var dt = (m === n ? u : 1) * L.zyklusS;
            w = blockiert ? W.kelvin + (w - W.kelvin) * Math.exp(-dt / W.aufS) : w * Math.exp(-dt / W.abS);
        }
        return w;
    }
    // das Gewicht des Blocks an der Phase zr (0…1), an den Grenzen der Lage glatt (±`kante`) zur Nachbar-Lage
    function lageBlock(saat, zr) {
        return lageBlockForm(RECHNUNG_ZAHL, frontZugriff(saat), zr);
    }
    // der Druck der Lage an ihrer Phase (hPa): jeder Anstieg der `folge` hinter dem Tief ist ein Nebentrog, seine Senke liegt
    // `trogVersatz` hinter seinem Beginn (Leser: `wetterAt`)
    function lageDruck(ze) {
        var D = WETTER_LAGE.druck,
            F = WETTER_LAGE.folge,
            p = D.p0 - D.hub * Math.cos(2 * Math.PI * (ze - D.tief));
        for (var i = 0; i < F.length; i++)
            if (i >= 1 && F[i][1] > F[i - 1][1] && F[i][0] > D.tief)
                p -= D.trog * lageBuckel(F[i][0] + D.trogVersatz, D.trogBreite, ze);
        return p;
    }
    function saatFnv(s) {
        var h = 2166136261 >>> 0;
        for (var i = 0; i < s.length; i++) h = ((h ^ s.charCodeAt(i)) * 16777619) >>> 0;
        return h;
    }
    var _windSaatMerk = { saat: null, w: null };
    function windSaat(saat) {
        if (_windSaatMerk.saat === saat) return _windSaatMerk.w;
        var h = saatFnv(saat + "-wind-dir");
        var g = saatFnv(saat + "-front") || 1;
        var lcg = function () {
            g = (Math.imul(g, 1664525) + 1013904223) >>> 0;
            return (g / 4294967296) * Math.PI * 2;
        };
        var w = {
            t0: (h / 4294967296) * Math.PI * 2,
            p1: (((h >>> 5) & 1023) / 1023) * Math.PI * 2,
            p2: (((h >>> 15) & 1023) / 1023) * Math.PI * 2,
            wellen: WIND_FELD.front.wellen.map(lcg),
            biege: lcg(),
            feuchte: lcg(),
            lage: lcg(),
        };
        // die Drehung der Lage an der Uhr: ψ(t) = drehGrad · sin(ω·t + phase), ζ am Anker (0, 0) wächst mit t ÷ zyklusS
        // rechts dreht der Wind, wenn θ fällt (Spiel: x Ost, z Süd — von Süd nach Ost ist links herum): ψ trägt das Minus
        w.dreh = (-WETTER_LAGE.drehGrad * Math.PI) / 180;
        w.drehW = (2 * Math.PI) / WETTER_LAGE.zyklusS;
        w.drehPh =
            w.lage -
            2 * Math.PI * WETTER_LAGE.drehMitte -
            (2 * Math.PI * WIND_FELD.front.biegeM * Math.sin(w.biege)) / (WIND_FELD.front.zugMS * WETTER_LAGE.zyklusS);
        _windSaatMerk.saat = saat;
        _windSaatMerk.w = w;
        return w;
    }
    function windRichtung(saat, t) {
        var w = windSaat(saat);
        var tt = Number.isFinite(t) ? t : 0;
        var theta =
            w.t0 +
            0.5 * Math.sin(tt * 0.009 + w.p1) +
            0.22 * Math.sin(tt * 0.0257 + w.p2) +
            w.dreh * Math.sin(w.drehW * tt + w.drehPh); // die Drehung der Lage (WETTER_LAGE) an ihrem Anker
        return { x: Math.sin(theta), z: Math.cos(theta) };
    }
    // Die Grundrichtung θ0 als Vektor: wohin die Fronten ziehen (das Zeit-Mittel des Mäanders)
    function windGrund(saat) {
        var w = windSaat(saat);
        return { x: Math.sin(w.t0), z: Math.cos(w.t0) };
    }
    // DIE VERTEILUNG DES WETTERS AM ORT (Reise, rein additiv — ohne `ort` bewegt sich kein Wert): `ort` ist das Δ des Planeten
    // zum Anker (gelaende-core `ortGesetz(teil).wetter`: `regenQuote` der Anteil der nassen Zeit, `sturmQuote` der des Sturms).
    // Die Stufe am Ort ist die Stufe der Heimat plus der Weg des Quantils der Front: Q(1 − Anteil − Δ) − Q(1 − Anteil), der Anteil
    // aus derselben Verteilung gelesen (die Lage über 240 Phasen, sechs je Takt, × die drei Wellen ihrer Textur, je 12 Phasen, einmal je Faden) — am Anker ist der
    // Weg Q(x) − Q(x) = 0. Gemerkt je Δ-Objekt. Leser: `wetterAt`.
    var _frontV = null;
    function frontVerteilung() {
        if (_frontV) return _frontV;
        // die Verteilung der Front-Stärke der Lage: Phase ζ (NZ Schritte) × die drei Wellen der Textur (je N Phasen) — dieselbe
        // Rechnung wie `wetterAt` (lageProfil + Textur)
        var W = WIND_FELD.front.wellen,
            N = 12,
            NZ = 240,
            sw = 0;
        for (var i = 0; i < W.length; i++) sw += W[i][1];
        var tex = new Float64Array(N * N * N),
            k = 0;
        for (var a = 0; a < N; a++)
            for (var b = 0; b < N; b++)
                for (var c = 0; c < N; c++)
                    tex[k++] =
                        (W[0][1] * Math.sin((2 * Math.PI * (a + 0.5)) / N) +
                            W[1][1] * Math.sin((2 * Math.PI * (b + 0.5)) / N) +
                            W[2][1] * Math.sin((2 * Math.PI * (c + 0.5)) / N)) /
                        sw;
        // der Stau der Front (`lageStau`): jeder Textur-Probe ihr E aus der Gumbel-Regel am Quantil (j + ½)·φ mod 1 (φ der
        // goldene Schnitt: Textur und Stau unabhängig)
        var S = WETTER_LAGE.stau,
            E = new Uint8Array(tex.length);
        for (var j = 0; j < tex.length; j++) {
            var uq = ((j + 0.5) * 0.6180339887498949) % 1;
            E[j] = Math.max(0, Math.min(S.bis, Math.floor(S.mu + S.beta * -Math.log(-Math.log(uq)))));
        }
        var v = new Float64Array(NZ * tex.length),
            pr = { g: 0, a: 0 },
            so = { ze: 0, kern: 0 },
            gE = new Float64Array(S.bis + 1),
            aE = new Float64Array(S.bis + 1);
        k = 0;
        for (var z = 0; z < NZ; z++) {
            for (var e = 0; e <= S.bis; e++) {
                lageStau((z + 0.5) / NZ, e, so);
                lageProfil(so.ze, pr);
                gE[e] = pr.g + so.kern * (S.staerke - pr.g);
                aE[e] = pr.a;
            }
            for (j = 0; j < tex.length; j++) v[k++] = gE[E[j]] + aE[E[j]] * tex[j];
        }
        // der Block (`lageBlock`): die Lage n ist blockiert, wenn einer der `bis` Starts davor noch hält — P = 1 − Π (1 − start ·
        // haltᵈ), d < bis; seine Front ist das Hoch der `folge` ohne Textur (der Anteil P der Proben)
        var B = WETTER_LAGE.block,
            frei = 1;
        for (var d = 0; d < B.bis; d++) frei *= 1 - B.start * Math.pow(B.halt, d);
        var nB = Math.round(((1 - frei) / frei) * v.length),
            vb = new Float64Array(v.length + nB);
        vb.set(v);
        vb.fill(WETTER_LAGE.folge[0][1], v.length);
        v = vb;
        v.sort();
        return (_frontV = v);
    }
    function frontAnteil(V, stufe) {
        var lo = 0,
            hi = V.length;
        while (lo < hi) {
            var m = (lo + hi) >> 1;
            if (V[m] < stufe) lo = m + 1;
            else hi = m;
        }
        return (V.length - lo) / V.length;
    }
    function frontQuantil(V, p) {
        if (p >= 1) return 1.01;
        if (p <= 0) return -0.01;
        return V[Math.min(V.length - 1, Math.floor(p * V.length))];
    }
    // DER NEBEL AM ORT (klima-kontinent, rein additiv — ohne `ort` bewegt sich kein Wert): `nebelQuote` ist das Δ des Anteils der
    // regenfreien Zeit mit Nebel (planet-core `planetKlimaR` o.nebel: Küstenluft, kalter Auftrieb, feuchte Luft). Die Feuchte ist EINE
    // Welle (gleichverteilte Phase): ihr Anteil über der Stufe s ist 1/2 − asin(2s − 1)/π, die Stufe zum Anteil p ist 1/2 + cos(π·p)/2;
    // der Weg der Nebel-Stufe ist Stufe(Anteil + Δ) − Stufe(Anteil), am Anker 0.
    function nebelStufe(p) {
        if (p >= 1) return -0.01;
        if (p <= 0) return 1.01;
        return 0.5 + 0.5 * Math.cos(Math.PI * p);
    }
    // DIE FERNWIRKUNG DES MEERS (planet.wetter.extreme#4, Telekonnektion: warmes Meer hier → Dürre dort): die Wärme des größten
    // Beckens (planet-core `planetMeerWaerme`, ONI-artig, Streuung 0,8 K, Wiederkehr 2–7 a) verschiebt den Anteil der nassen Zeit
    // um `quoteJeK` je K, gewogen mit cos(2π·q / `wellenM`) quer zum Zug der Fronten (q die Quer-Koordinate zur Grundrichtung der
    // Saat): die Walker-Zelle steigt über dem warmen Wasser und sinkt eine halbe Welle (5 000 km) weiter — dort fehlt der Regen,
    // den die Zunge hier bringt (Bjerknes 1969; Peru nass, Australien trocken). Band: ENSO trägt 50 % der Varianz des Regens im
    // Kern (Hendon 2003: Niño-3.4 ↔ Indonesien, nach Aldrian & Susanto 2003), ein Viertel am Rand (McBride & Nicholls 1983, Ost-
    // Australien im Frühling); starke Jahre verschieben den Regen im Kern um ± 50 % (Indonesien 1997). Die Quote steht am
    // Varianz-Band des Kerns: mit 0,2 je K trug der Index im Bauch der Welle r 0,53 (28 % der Jahres-Varianz, unter dem Band),
    // mit 0,3 r 0,69 (47 %; 100 Saaten × 60 Jahre, je Jahr 20 Takte des Wetter-Zugs, schlechteste Saat 0,33). Das Jahr der Welt
    // ist eine halbe Lage (`zyklusS` = 2 Jahre): sein Regen streut mit der Hälfte des Durchzugs, die es trifft — die zehn wärmsten
    // Jahre von 100 regnen im Bauch 0,19 ×, die zehn kältesten 2,05 × so viel wie ohne Meer (über dem ± 50 % der starken Jahre).
    // Der Index ist der der Woche (das ONI ist ein Monats-Mittel); gemerkt je Saat und Woche. Leser: `wetterStufen`.
    var MEER_FERNE = Object.freeze({ wellenM: 10000000, quoteJeK: 0.3, wochen: 52 });
    var _meerMerk = { saat: null, woche: NaN, indexK: 0 };
    function meerIndexK(saat, jahr) {
        var wo = Math.floor(jahr * MEER_FERNE.wochen);
        if (_meerMerk.saat === saat && _meerMerk.woche === wo) return _meerMerk.indexK;
        var P = globalThis.__planetCore;
        if (!P || typeof P.planetMeerWaerme !== "function")
            throw new Error(
                "wetterAt: das Jahr der Welt ohne planet-core (`planetMeerWaerme`) — der Wirt lädt planet-core.js vor dem Stamm"
            );
        var i = P.planetMeerWaerme(String(saat), (wo + 0.5) / MEER_FERNE.wochen, 0, 0).indexK;
        _meerMerk.saat = saat;
        _meerMerk.woche = wo;
        _meerMerk.indexK = i;
        return i;
    }
    function meerQuote(saat, x, z, jahr) {
        if (!Number.isFinite(jahr)) throw new Error("wetterAt: das Jahr der Welt ist keine Zahl (" + jahr + ")");
        var w = windSaat(saat),
            q = x * Math.cos(w.t0) - z * Math.sin(w.t0);
        return MEER_FERNE.quoteJeK * meerIndexK(saat, jahr) * Math.cos((2 * Math.PI * q) / MEER_FERNE.wellenM);
    }
    // DIE STUFEN DER FRONT AM ORT (die EINE Rechnung für `wetterAt` und `wetterNatur`): die Stufen der Heimat, das Δ des Orts
    // (`wetterVersatz`) und — mit dem Jahr der Welt — die Fernwirkung des Meers auf den Regen (`meerQuote`: der Weg des Quantils
    // der Front um das Δ des Anteils, wie `wetterVersatz`). Ohne `jahr` (das Labor, die Wache ohne Welt-Uhr) steht kein Meer.
    function wetterStufen(saat, x, z, ort, jahr, o) {
        // der Regen: die Quote der Heimat + das Δ des Orts + das Meer → die nasse Zeit (`nassAnteil`) → ihr Quantil der Front
        var H = nassHeimat(),
            q = H.q;
        o.sturm = H.sturm;
        o.nebel = WIND_FELD.front.stufen.nebel;
        if (ort) {
            var vs = wetterVersatz(ort);
            o.sturm += vs.sturm;
            o.nebel += vs.nebel;
            q += ort.regenQuote;
        }
        if (jahr !== undefined) q += meerQuote(saat, x, z, jahr);
        if (q === H.q) {
            o.regen = H.regen;
            o.nass = H.p;
            o.mmH = H.mmH;
        } else {
            o.nass = nassAnteil(q);
            o.regen = frontQuantil(frontVerteilung(), 1 - o.nass);
            o.mmH = o.nass > 0 ? nassMm(q) / (NASSE_ZEIT.stundenJahr * o.nass) : 0;
        }
        return o;
    }
    var _stufenAt = { sturm: 0, regen: 0, nebel: 0, nass: 0, mmH: 0 };
    // DER STURM DES KLIMAS: der Anteil der Zeit, in der die Front am Ort über der Sturm-Stufe steht (die Verteilung der Front,
    // `frontVerteilung`; mit dem Δ des Orts `ort`). Leser: das Riff (`riffReihe`: der Nenner des Sturms eines Jahrs).
    function wetterSturmKlima(ort) {
        var st = nassHeimat().sturm + (ort ? wetterVersatz(ort).sturm : 0);
        return frontAnteil(frontVerteilung(), st);
    }
    // DER STURM EINES JAHRS gegen das Klima: `n` Sturm-Worte unter `schritte` Wetter-Zügen des Jahrs, geteilt durch den Sturm des
    // Klimas `klima` (`wetterSturmKlima`; 1 = ein Jahr wie das Klima). Ein Ort ohne Sturm-Klima (die Front erreicht die Sturm-Stufe
    // dort nie, Anteil 0) und ein Jahr ohne gezählten Zug tragen keinen Sturm: 0 — bis hier rechnete der Wirt n/schritte/klima = 0/0
    // = NaN, und `riffReihe` warf in jedem Bild (vegetation-streu `sturmVon`). Leser: das Riff.
    function wetterSturmJahr(n, schritte, klima) {
        if (!(n >= 0 && schritte >= 0 && klima >= 0)) {
            throw new Error(
                "wetterSturmJahr: Zählung oder Klima ist keine Zahl ≥ 0 (" + n + ", " + schritte + ", " + klima + ")"
            );
        }
        if (klima === 0 || schritte === 0) return 0;
        return n / schritte / klima;
    }
    var _wetterVersatzJe = new WeakMap();
    function wetterVersatz(ort) {
        var vs = _wetterVersatzJe.get(ort);
        if (vs) return vs;
        if (!(Number.isFinite(ort.regenQuote) && Number.isFinite(ort.sturmQuote)))
            throw new Error("wetterAt: das Δ des Orts trägt regenQuote oder sturmQuote nicht");
        if (!Number.isFinite(ort.nebelQuote))
            throw new Error(
                "wetterAt: das Δ des Orts trägt nebelQuote nicht (der Nebel liest Meer und Auftrieb des Planeten)"
            );
        var V = frontVerteilung(),
            st = WIND_FELD.front.stufen;
        var weg = function (stufe, d) {
            var a = frontAnteil(V, stufe);
            var z = Math.min(1, Math.max(0, a + d));
            return frontQuantil(V, 1 - z) - frontQuantil(V, 1 - a);
        };
        var aN = 0.5 - Math.asin(2 * st.nebel - 1) / Math.PI;
        var zN = Math.min(1, Math.max(0, aN + ort.nebelQuote));
        vs = {
            sturm: weg(nassHeimat().sturm, ort.sturmQuote),
            nebel: nebelStufe(zN) - nebelStufe(aN),
        };
        _wetterVersatzJe.set(ort, vs);
        return vs;
    }
    // der Weg der Front am Ort (m längs der Grundrichtung, die Front-Linie quer gebogen, mit `zugMS` windab gezogen) und die Phase
    // der Lage dort in Zyklen (Leser: `wetterAt`, `lageWaerme`)
    function frontWeg(w, x, z, t) {
        var dx = Math.sin(w.t0),
            dz = Math.cos(w.t0);
        return frontWegForm(RECHNUNG_ZAHL, w, x * dx + z * dz - WIND_FELD.front.zugMS * t, x * dz - z * dx);
    }
    // die beiden Eingänge der Form am Ort: `basis` längs der Grundrichtung (gezogen mit `zugMS` zur Uhr t), `quer` quer zu ihr
    // — die Kuppel rechnet die Basis als die des Spielers (hier, mit doppelter Genauigkeit) plus ihren Weg dorthin
    function frontBasis(saat, x, z, t) {
        var w = windSaat(saat);
        return x * Math.sin(w.t0) + z * Math.cos(w.t0) - WIND_FELD.front.zugMS * t;
    }
    function frontQuer(saat, x, z) {
        var w = windSaat(saat);
        return x * Math.cos(w.t0) - z * Math.sin(w.t0);
    }
    // DIE DAUER EINES WORTS (A160, Satz 8: ein Wetter-Wort ist GESCHICHTE — Zeit, Ort, Dauer —, danach gilt wieder die Funktion):
    // die gedeckte Spanne der Lage am Ort, vom ersten Abschnitt mit Decke ≥ 0,7 (Nimbostratus) bis zum Aufklaren nach dem letzten
    // (Rückseite) = 0,30 · zyklusS = 1 440 s; eine Front liegt „mehrere Stunden bis wenige Tage“ über einem Ort (NAV CANADA, Warm Front).
    function wortDauer() {
        var F = WETTER_LAGE.folge,
            a = -1,
            e = -1;
        for (var i = 0; i < F.length; i++) {
            if (F[i][1] < 0.7) continue;
            if (a < 0) a = i;
            e = i;
        }
        return a < 0 ? 0 : ((e + 1 < F.length ? F[e + 1][0] : 1) - F[a][0]) * WETTER_LAGE.zyklusS;
    }

    // DIE TAFEL DER FRONT FÜR DIE KARTE (die Kuppel der Welt, welt-licht `frontRechnung`): am Ort (x, z) zur Uhr t, was die Form
    // auf der Karte liest — die Zahlen der Saat, die Basis am Ort, das Fenster der Lagen um ihn (`LAGE_FENSTER` davor,
    // 2·`LAGE_FENSTER` Plätze: Stau-Takte und Block je Lage n0 − F … n0 + F − 1) und die Stufen des Orts (`wetterStufen` — das Meer
    // wandert über 10⁴ km, die Stufen eines Himmels von 50 km sind die des Orts). Dazu die Front am Ort selbst (`front`), mit
    // derselben Form gerechnet.
    var LAGE_FENSTER = 4;
    function frontTafel(saat, x, z, t, ort, jahr) {
        var w = windSaat(saat),
            K = frontZugriff(saat),
            basis = frontBasis(saat, x, z, t),
            quer = frontQuer(saat, x, z),
            fr = frontForm(RECHNUNG_ZAHL, K, basis, quer),
            s = frontWeg(w, x, z, t),
            n0 = lageNummer(lageZr(w, s)),
            stau = [],
            block = [];
        for (var i = -LAGE_FENSTER; i < LAGE_FENSTER; i++) {
            stau.push(lageStauTakte(saat, n0 + i));
            block.push(lageBlockiert(saat, n0 + i));
        }
        var st = wetterStufen(saat, x, z, ort, jahr, { sturm: 0, regen: 0, nebel: 0 });
        return {
            richtung: [Math.sin(w.t0), Math.cos(w.t0)],
            biege: w.biege,
            wellen: w.wellen.slice(),
            feuchte: w.feuchte,
            lage: w.lage,
            basis: basis,
            n0: n0,
            stau: stau,
            block: block,
            stufen: st,
            front: fr,
        };
    }
    function lageZr(w, s) {
        return w.lage / (2 * Math.PI) - s / (WIND_FELD.front.zugMS * WETTER_LAGE.zyklusS);
    }
    function wetterAt(saat, x, z, t, ort, jahr) {
        if (!(Number.isFinite(x) && Number.isFinite(z) && Number.isFinite(t)))
            throw new Error("wetterAt: Ort und Zeit sind endlich (" + x + ", " + z + ", " + t + ")");
        var F = WIND_FELD.front;
        // die Front in ihrer EINEN Form (`frontForm`, mit Zahlen): die Wellen der Saat längs des Wegs, die Lage am Ort (Phase ζ,
        // gestaut, wo ihre Front steht — `lageStau`), ihr Profil, der Block (das Hoch der `folge` ohne Textur, die Luft trocknet)
        var fr = frontForm(RECHNUNG_ZAHL, frontZugriff(saat), frontBasis(saat, x, z, t), frontQuer(saat, x, z));
        var f = fr.front,
            feuchte = fr.feuchte,
            ze = fr.ze,
            bl = fr.block,
            hoch = WETTER_LAGE.folge[0];
        var S = wetterStufen(saat, x, z, ort, jahr, _stufenAt);
        var zeile = "klar";
        if (f >= S.sturm) zeile = "sturm";
        else if (f >= S.regen) zeile = "regen";
        else if (f >= F.stufen.bewoelkt) zeile = "bewoelkt";
        else if (feuchte >= S.nebel) zeile = "nebel";
        var p = lageDruck(ze);
        return {
            zeile: zeile,
            front: f,
            feuchte: feuchte,
            druck: p + bl * (lageDruck(hoch[0]) - p),
            lage: ze,
            block: bl,
            regen: nassRegen(f, S),
        };
    }
    var _lageAus = { g: 0, a: 0 },
        _stauAus = { ze: 0, kern: 0 };

    // DAS WETTER-FELD AM ORT (wetter-am-ort, rein additiv — `wetterAt`, WIND_FELD und jede Zahl davor stehen byte-gleich). Das
    // Wetter ist kein Wort der Welt, es ist ein FELD: je Ort (x, z) zur Zeit t die fünf Kanäle {fog, sun, grey, wind, rain} der
    // Front über ihm (`wetterAt`: Saat, Ort, Uhr und das Δ des Planeten `ort` — Lage und Neigung der Achse, planet-core) —
    // stetig über die Stufen der Front (die Zeile wechselt über ±`kante` der Front-Stärke, in der Mitte jeder Stufe steht ihre
    // Zeile), der Regen geformt vom Relief (`relief`: der Hang, den der Grundwind hinaufsteigt — Δh über `schrittM` windauf —
    // hebt ihn um `hub` × Steigung, im Lee sinkt er: Steigungsregen) und gelenkt vom EINGRIFF `ein.hier` {x, z, feld}: das Feld,
    // das die Region um (x, z) trägt (in der Welt das Wort am Spieler: sein Übergang, sein Wort, ein Wunsch der Welt), gilt voll
    // bis `hierM[0]` und läuft bis `hierM[1]` in die Natur aus. DIE VERLAGERUNG (same.kopplung.terraform#1): der Regen, den der
    // Eingriff an p zieht, fehlt an seinem Lee-Partner q = p + `leeM` windab (die Grundrichtung der Saat, `windGrund`, mit der die
    // Fronten ziehen) zur selben Uhr — Ort für Ort (`wetterZug`): Δ = g(p)·(T − R(p)), T das Wort vom Hang geformt (min(1, ρ·Wort)),
    // R der Regen der Natur, beide mit dem Relief ρ desselben Orts. Das Wort hält am Ziel an JEDER Uhr (im Kern Regen = T); das Lee
    // zahlt davon, was es trägt (min(Δ, R(q)); nimmt der Eingriff Regen weg, fällt er im Lee, bis es voll ist: max(Δ, R(q) − 1)) —
    // den Rest bringt die Front des Worts aus dem Dampf der Säule (Regen ist das Kondensat, nicht das Wasser der Luft: die Säule
    // trägt auch unter klarem Himmel 10–50 mm niederschlagbares Wasser, AMS Glossary „precipitable water“; WMO 2017, Weather
    // Modification: ein Eingriff wandelt Dampf, er verlagert Niederschlag). So hält jedes Paar R(p) + R(q) mit = ohne, wo das Lee
    // den Zug trägt, also jede Stichprobe, die das Lee um leeM windab verschiebt. Am Kern von main 64fcf12e kappte Δ ≤ R(q) das
    // Ziel selbst: unter trockenem Lee regnete das Wort nicht (die Schale der Werkstatt unter „rainy“ 0, gate:werkstatt-weg).
    // Bis hier war der Ausgleich EIN Faktor einer Region (c = Σ g·(Wort − Natur) ÷ Σ gL·Natur über 96 Punkte bis 6 600 m, ohne
    // Relief): der Kern der Region ist eine andere Stichprobe als ihre Summe (die Wellen der Front 6 600 · 4 100 · 2 500 m) — die
    // Bilanz der Station hielt an 12 von 200 Uhren (Mess-Wiese), und im Kern stand das Wort ohne Relief: kein Hang, den der Spieler
    // hebt, änderte dort den Regen. Das Relief formt jeden Ort, auch den Eingriff.
    // `ein.zeilen`: die Zeilen der Welt je Zeile der Front (die Welt spricht aus IHRER Tafel), ohne sie WX_GESETZ.
    // `ein.hoehe(x, z)`: die Höhe des Gesetzes (ohne sie kein Relief). `aus`: ein Leser, der je Bild hunderte Male fragt, gibt
    // sein Objekt mit. `profil`: der Wind über der Höhe (Hellmann, neutral geschichtet über offenem Land: u(h) = u(bezugM) ·
    // (h / bezugM)^alpha, unter `minM` steht der Wert von minM). `maeander`: die Zahlen des Mäanders von `windRichtung` (dort
    // stehen sie als Literale, byte-treu; gate:wetter-wache prüft d/dt `windWeg` = `windRichtung`). Leser: die Welt
    // (`_wetterFeldAm`: Wind, Wolke, Rauch, Tracht, Plan) und gate:wetter-wache (O: gleiche Saat → gleiches Feld, Bilanz, Relief).
    var WETTER_ORT = Object.freeze({
        kante: 0.04,
        // die Decke (bewoelkt) wächst über 0,2 Front-Stärke, nicht ±kante: der Rand eines Wolkenfelds ist eine Zone von
        // Kilometern, keine Linie (Koren et al. 2007, GRL 34 L08805: die Übergangszone reicht zehn km, e-Faltung ≈ 10 km)
        decke: 0.1,
        hierM: Object.freeze([3300, 6600]),
        leeM: 13200,
        relief: Object.freeze({ schrittM: 600, hub: 6, min: 0.4, max: 1.8 }),
        profil: Object.freeze({ bezugM: 10, alpha: 1 / 7, minM: 1 }),
        maeander: Object.freeze({ a: 0.5, w1: 0.009, b: 0.22, w2: 0.0257, n: 7, m: 5 }),
    });
    var WX_KANAELE = Object.freeze(["fog", "sun", "grey", "wind", "rain"]);
    function wxGlatt(a, b, v) {
        if (v <= a) return 0;
        if (v >= b) return 1;
        var u = (v - a) / (b - a);
        return u * u * (3 - 2 * u);
    }
    // (eine eingefrorene Tafel prüft der Kern einmal — der Wirt reicht je Welt EINE, je Ruf des Felds; eine offene je Ruf)
    var _wxGeprueft = null;
    function wxZeilen(Z) {
        if (Z === _wxGeprueft) return Z;
        for (var z in WX_GESETZ)
            for (var i = 0; i < WX_KANAELE.length; i++)
                if (!(Z[z] && Number.isFinite(Z[z][WX_KANAELE[i]])))
                    throw new Error("wetterFeldAm: die Zeile " + z + " trägt " + WX_KANAELE[i] + " nicht");
        var fest = Object.isFrozen(Z);
        for (var k in WX_GESETZ) fest = fest && Object.isFrozen(Z[k]);
        if (fest) _wxGeprueft = Z;
        return Z;
    }
    // Die Natur am Ort: die Front (`wetterAt`) stetig über ihre Stufen — klar ↔ nebel über der Feuchte, dann bewoelkt · regen ·
    // sturm über der Front-Stärke, je Schwelle ±kante weich (die Schwellen des Orts und des Meers: `wetterStufen`, eben in
    // `wetterAt` gerechnet).
    function wetterNatur(saat, x, z, t, ort, Z, o, jahr) {
        var w = wetterAt(saat, x, z, t, ort, jahr);
        // die Gewichte der Stufen und die Mischung der Zeilen in ihrer EINEN Form (die Kuppel mischt mit ihr die Deckung)
        var gw = stufenGewichte(RECHNUNG_ZAHL, w.front, w.feuchte, _stufenAt);
        for (var i = 0; i < WX_KANAELE.length; i++) {
            var c = WX_KANAELE[i];
            o[c] = naturMisch(RECHNUNG_ZAHL, Z.klar[c], Z.nebel[c], Z.bewoelkt[c], Z.regen[c], Z.sturm[c], gw);
        }
        // der Regen der Natur ist die Stärke der nassen Zeit (`nassRegen`, mm/h; Kanal 1 = `mmVoll`), nie die Zeile des Worts
        o.rain = Math.min(1, w.regen / NASSE_ZEIT.mmVoll);
        o.front = w.front;
        o.feuchte = w.feuchte;
        o.zeile = w.zeile;
        return o;
    }
    // Der Steigungsregen am Ort: der Faktor des Regens aus dem Hang windauf (Grundrichtung der Saat)
    function wetterRelief(saat, x, z, hoehe) {
        var R = WETTER_ORT.relief,
            g = windGrund(saat);
        var h0 = hoehe(x, z),
            h1 = hoehe(x - g.x * R.schrittM, z - g.z * R.schrittM);
        if (!(Number.isFinite(h0) && Number.isFinite(h1)))
            throw new Error("wetterFeldAm: die Höhe am Ort ist endlich (" + h0 + ", " + h1 + ")");
        var f = 1 + (R.hub * (h0 - h1)) / R.schrittM;
        return f < R.min ? R.min : f > R.max ? R.max : f;
    }
    // DER ZUG DES EINGRIFFS an p (Gewicht g > 0) und sein Lee-Partner q = p + leeM windab: `d` der Zug an p (das Wort hält dort,
    // g·(T − R(p)), was immer das Lee trägt), `zahlt` der Teil, den das Lee hergibt (sein Regen bleibt in [0, 1]), `rp`/`rq` der
    // Regen der Natur an p und q (mit Relief, wenn `E.hoehe`), die Kanäle der Natur an p in `_wxP` (Leser: `wetterFeldAm`)
    var _wxP = {},
        _wxQ = {},
        _wxZug = { d: 0, zahlt: 0, rp: 0, rq: 0 };
    function wetterZug(saat, px, pz, t, ort, Z, E, H, g, jahr) {
        var W = WETTER_ORT,
            gw = windGrund(saat),
            qx = px + gw.x * W.leeM,
            qz = pz + gw.z * W.leeM;
        var rp = wetterNatur(saat, px, pz, t, ort, Z, _wxP, jahr).rain,
            rq = wetterNatur(saat, qx, qz, t, ort, Z, _wxQ, jahr).rain,
            T = H.feld.rain;
        if (E.hoehe) {
            var fp = wetterRelief(saat, px, pz, E.hoehe);
            rp = Math.min(1, rp * fp);
            rq = Math.min(1, rq * wetterRelief(saat, qx, qz, E.hoehe));
            T = Math.min(1, T * fp);
        }
        var d = g * (T - rp);
        _wxZug.d = d;
        _wxZug.zahlt = d > 0 ? Math.min(d, rq) : Math.max(d, rq - 1);
        _wxZug.rp = rp;
        _wxZug.rq = rq;
        return _wxZug;
    }
    // `jahr`: das Jahr der Welt-Uhr (wie `wetterAt`) — mit ihm trägt der Regen des Felds die Fernwirkung des Meers (`wetterStufen`)
    function wetterFeldAm(saat, x, z, t, ort, ein, aus, jahr) {
        if (!(Number.isFinite(x) && Number.isFinite(z) && Number.isFinite(t)))
            throw new Error("wetterFeldAm: Ort und Zeit sind endlich (" + x + ", " + z + ", " + t + ")");
        var E = ein || {},
            Z = E.zeilen || WX_GESETZ,
            o = aus || {},
            H = E.hier,
            W = WETTER_ORT,
            g = 0,
            i,
            V;
        if (Z !== WX_GESETZ) wxZeilen(Z);
        if (H) {
            if (!(Number.isFinite(H.x) && Number.isFinite(H.z) && H.feld))
                throw new Error("wetterFeldAm: der Eingriff trägt x, z, feld");
            for (i = 0; i < WX_KANAELE.length; i++)
                if (!Number.isFinite(H.feld[WX_KANAELE[i]]))
                    throw new Error("wetterFeldAm: das Feld des Eingriffs trägt " + WX_KANAELE[i] + " nicht");
            g = 1 - wxGlatt(W.hierM[0], W.hierM[1], Math.hypot(x - H.x, z - H.z));
        }
        o.hier = 0;
        o.lee = 0;
        // IM EINGRIFF (g > 0; bis hierM[0] voll): die Kanäle laufen ins Feld des Eingriffs, der Regen ist die Natur am Hang plus der
        // Zug — im Kern das Wort am Hang, an jeder Uhr (das Lee zahlt, was es trägt, den Rest bringt die Front des Worts)
        if (g > 0) {
            V = wetterZug(saat, x, z, t, ort, Z, E, H, g, jahr);
            for (i = 0; i < WX_KANAELE.length; i++) {
                var c = WX_KANAELE[i];
                o[c] = _wxP[c] + (H.feld[c] - _wxP[c]) * g;
            }
            o.rain = V.rp + V.d;
            o.front = _wxP.front;
            o.feuchte = _wxP.feuchte;
            o.zeile = _wxP.zeile;
            o.hier = g;
            return o;
        }
        wetterNatur(saat, x, z, t, ort, Z, o, jahr);
        if (E.hoehe) o.rain = Math.min(1, o.rain * wetterRelief(saat, x, z, E.hoehe));
        if (!H) return o;
        // IM LEE: der Partner p = (x, z) − leeM windab liegt im Eingriff — hier fehlt, was er zog
        var gw = windGrund(saat),
            px = x - gw.x * W.leeM,
            pz = z - gw.z * W.leeM;
        var gp = 1 - wxGlatt(W.hierM[0], W.hierM[1], Math.hypot(px - H.x, pz - H.z));
        if (gp > 0) {
            V = wetterZug(saat, px, pz, t, ort, Z, E, H, gp, jahr);
            o.lee = o.rain > 0 ? V.zahlt / o.rain : 0;
            o.rain = V.rq - V.zahlt;
        }
        return o;
    }
    // DER WEG DES WINDS (wetter-am-ort): ∫ windRichtung(saat, τ) dτ von t0 bis t1 in Metern je m/s — geschlossen (Jacobi–Anger:
    // e^{i·a·sin φ} = Σ J_n(a)·e^{i·n·φ}, je Glied ein Integral der Uhr, n < maeander.n, m < maeander.m: der Rest < 1e-7 m/s).
    // Eine reine Funktion von Saat und Uhr, keine Summe über Bilder: die Wolken-Schicht zieht mit dem EINEN Wind (dieselbe
    // Richtung wie Gras, Krone und Rauch), auf jeder Seite einer Uhr am selben Ort. Leser: die Welt (`_wolkenWeg`).
    function wxBessel(n, x) {
        var k = n < 0 ? -n : n,
            s = 0,
            f = 1;
        for (var j = 1; j <= k; j++) f *= j;
        var term = Math.pow(x / 2, k) / f;
        for (var i = 0; i < 12; i++) {
            s += term;
            term *= -(x * x) / 4 / ((i + 1) * (i + 1 + k));
        }
        return n < 0 && k % 2 ? -s : s;
    }
    function windWeg(saat, t0, t1) {
        if (!(Number.isFinite(t0) && Number.isFinite(t1)))
            throw new Error("windWeg: die Uhr ist endlich (" + t0 + ", " + t1 + ")");
        var w = windSaat(saat),
            Mq = WETTER_ORT.maeander,
            K = WETTER_LAGE.drehGlieder;
        var re = 0,
            im = 0,
            jk = [];
        for (var q = 1 - K; q < K; q++) jk.push(wxBessel(q, w.dreh));
        // je Glied n · m · k: der Mäander (a, b) und die Drehung der Lage (w.dreh, w.drehW, w.drehPh), k < drehGlieder
        // (J_9(80°) < 2e-7: der Rest liegt unter der Wache 1e-5)
        for (var n = 1 - Mq.n; n < Mq.n; n++) {
            var jn = wxBessel(n, Mq.a);
            for (var m = 1 - Mq.m; m < Mq.m; m++) {
                var jm = jn * wxBessel(m, Mq.b);
                for (var k = 1 - K; k < K; k++) {
                    var j = jm * jk[k + K - 1],
                        om = n * Mq.w1 + m * Mq.w2 + k * w.drehW,
                        ph = n * w.p1 + m * w.p2 + k * w.drehPh;
                    if (Math.abs(om) < 1e-12) {
                        re += j * Math.cos(ph) * (t1 - t0);
                        im += j * Math.sin(ph) * (t1 - t0);
                    } else {
                        re += (j * (Math.sin(om * t1 + ph) - Math.sin(om * t0 + ph))) / om;
                        im -= (j * (Math.cos(om * t1 + ph) - Math.cos(om * t0 + ph))) / om;
                    }
                }
            }
        }
        var c = Math.cos(w.t0),
            s = Math.sin(w.t0);
        return { x: s * re + c * im, z: c * re - s * im };
    }
    // Der Wind über der Höhe h (m über Grund) als Faktor des Winds am Ort (Hellmann, `profil`)
    function windProfil(h) {
        var Pf = WETTER_ORT.profil;
        if (!Number.isFinite(h)) throw new Error("windProfil: die Höhe ist endlich (" + h + ")");
        return Math.pow(Math.max(h, Pf.minM) / Pf.bezugM, Pf.alpha);
    }

    Object.assign(N, {
        WX_GESETZ,
        WX_VIS,
        WX_LICHT,
        WIND_FELD,
        WETTER_LAGE,
        lageGlatt,
        lageWaerme,
        saatFnv,
        windRichtung,
        windGrund,
        MEER_FERNE,
        meerIndexK,
        wetterSturmKlima,
        wetterSturmJahr,
        wetterAt,
        RECHNUNG_ZAHL,
        frontForm,
        stufenGewichte,
        kuppelKanteHaelt,
        kuppelKanteSelbsttest,
        naturMisch,
        frontTafel,
        wortDauer,
        LAGE_FENSTER,
        WETTER_ORT,
        wetterFeldAm,
        windWeg,
        windProfil,
    });
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
