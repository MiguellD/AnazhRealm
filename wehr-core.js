// AnazhRealm — wehr-core.js: DIE GESTALT DER WEHR IM STOFF (mauer-im-stoff) (kern-umzug, Teilung von fachwerk-core.js).
//
// Bis zum Umzug standen diese Zeilen im Haus-Buch (fachwerk-core.js, MAUER_GESTALT … zaunNetz) — wörtlich umgezogen (scripts/kern-umzug.cjs),
// geändert ist nur jede Referenz über die Kante: was die Familie aus dem Haus-Buch liest, liest sie je Ruf am Namensraum
// (`fachwerkKern()`); das Haus-Buch liest sie je Ruf (`wehrKern()`) und trägt ihre Namen als Getter weiter. Lädt VOR fachwerk-core.js.
(function (root) {
    "use strict";

    var VERSION = "1.0.0";
    // DAS HAUS-BUCH beim Namen (je Ruf am globalen Namen): fehlt es, bricht der Ruf beim Namen
    function fachwerkKern() {
        var F = root.__fachwerkCore;
        if (!F) throw new Error("wehr-core.js: das Haus-Buch fehlt (fachwerk-core.js)");
        return F;
    }
    // ════════════ DIE GESTALT DER WEHR IM STOFF (mauer-im-stoff; additiv — MAUER_FORM, mauerGestalt und der Export bleiben byte-gleich) ════════════
    // Bis hier stand die Wehr als Kiste: je Segment EIN Quader von 37 m in einer Farbe, der Turm ein Quader mit einem Quader als Dach
    // (Labor: BoxGeometry; Welt: der Kisten-Pool mit Instanz-Farbe, ohne Verband und Fuge). Ab hier liefert das Gesetzbuch die GESTALT
    // jedes Stuecks als Netz: die Welt legt es in den Satz ihres Bau-Stoffs (`_stlMauerBuild` — Verband, Fuge und Gefuege webt der Stoff
    // aus Lage und Nummer der Ecke), das Labor zeichnet dasselbe Netz (buildDorf). Ein Stueck ist eine Liste von TEILEN: je Teil eine
    // Einheits-Form (`mauerEinheit`, im Wuerfel [-0,5; 0,5]^3) und EINE affine Matrix `m` (Spalten wie three) — seine Ecken sind
    // m * Form, nichts sonst (der Leser der Welt `_mauerGebaut` nennt dieselbe Matrix, die Linse rechnet den Puffer daraus nach).
    // DER RAHMEN des Stuecks: x quer (`aussen` +1: +x zeigt vom Ort weg), y ueber der Sehne (0 = der Boden an ihrer Mitte), z laengs.
    // DER HANG (`steig` = Hoehe je Meter laengs): die Teile der Wand scheren (y += steig * z) — Stoss, Pfahl und Zinne stehen lotrecht,
    // die Krone folgt dem Hang, zwei Stuecke treffen sich an ihrer Ecke in EINER Hoehe (die starre Kiste kippte mit dem Hang: an 11 Grad
    // stand ihre obere Ecke 1,4 m neben dem Stoss).
    // DIE ZINNE: Piper, Burgenkunde (Nachdruck 1994, S. 329): Zinnen 0,76-2,35 m breit, 1-2 m hoch; de Caboga, Die Burg im Mittelalter
    // (1982): 0,70-2 m breit, 1-1,40 m hoch; die Scharte anfangs so breit wie die Zinne, spaeter enger. Daraus: breit 1,2 * hoch 1,0 ueber
    // der Brustwehr 0,9 (die Brustwehr ohne Quelle, am Mann gestellt: Zinne und Brustwehr decken ihn stehend, 1,9 m) * Scharte ab 0,8.
    var MAUER_GESTALT = {
        zinne: { breit: 1.2, luecke: 0.8, hoch: 1.0, brust: 0.9, dick: 0.45 },
        // die Untersicht des Wehrgangs (sein Ueberstand vor der Wand): der Anteil des Bodenlichts, den sie sieht. Formfaktor zweier Flaechen
        // im rechten Winkel an EINER Kante, F = (1 + H - sqrt(1 + H * H)) / 2 mit H = Wand / Ueberstand (Incropera, DeWitt: Fundamentals of
        // Heat and Mass Transfer, 4. Aufl. 1996, Tab. 13.1): 5,6 m Wand vor 0,2 m Ueberstand -> die Wand deckt 0,49 ihrer Halbkugel. Der Ton der Untersicht
        // traegt diesen Anteil (die Licht-Kette der Welt kennt die Wand daneben nicht: die Untersicht las heller als die Wand im Schatten)
        untersicht: 0.5,
        // der Pfahl der Palisade: seine Spitze (m) und um wie viel die Koepfe einer Reihe schwanken (m, mittelfrei um wand.hoch) — am Bild gestellt
        stamm: { spitze: 0.45, wechsel: 0.3 },
        // der Zaun: die Masse des Labors bis hier (Pfosten 0,09 * 1,0 alle ~1,6 m, zwei Riegel 0,07 * 0,06 auf 0,55 und 0,9 m); `fuss`: so tief steht der Pfosten im Boden
        zaun: { pfosten: 0.09, hoch: 1.0, feld: 1.6, fuss: 0.3, riegel: [0.55, 0.9], riegelHoch: 0.07, riegelDick: 0.06 },
        // die Toene ohne Zeile in DEFCOL und die Rauheit je Rolle: die Zahlen von `materials()` (M.lattung, M.gras; `roughness` der Rolle)
        ton: { lattung: 0x967852, gras: 0x5b7a3a },
        rau: { stein: 0.96, ziegel: 0.82, holz: 0.88, stamm: 0.95, lattung: 0.9, gras: 1 },
        // ════ DIE GEBAUTE MAUER (wehr: Stein, Sockel, Turm, Tor — Form folgt Funktion; die Masse der Wand bleiben die des Gesetzes STADTMAUER) ════
        // Bis hier stand die Wand des Steinrings als EIN Kasten im Ton stein: der Verband des Stoffs (naturstein 0,46 * 0,28 m, Fuge
        // 1,6 cm) faellt unter zwei Pixel ab ~ 60 m (1080 Zeilen, 60 Grad: 0,1 m je Pixel in 100 m) und blendet in sein Mittel — aus der
        // Ferne las die Wand als graue, glatte Platte. Was eine Mauer aus Stein in 100-200 m traegt, ist nicht der Stein, sondern das
        // Gefuege der GROSSEN Massstaebe: die Lagen (Ausgleichsschichten des Bruchsteins), die Flicken der Bauabschnitte und
        // Ausbesserungen, der dunkle, feuchte Fuss und die verwitterte Krone, der Sockel mit seiner Schattenkante, die Tuerme im Takt
        // und die Torbauten. Die Masse (Zahlen am Abgleich, nie als Quelle der Form):
        //   Hoehe: der Wehrgang muss ueber der Sturmleiter stehen, die ein Trupp unter Beschuss traegt und stellt — eine Leiter
        //   von 6-7 m (zwei Mann, Steigung 75 Grad) reicht 5,8-6,8 m hoch; das Gesetz stellt den Wehrgang auf 6,25 m (STADTMAUER
        //   krone y 5,9 + 0,35), die Zinne auf 8,15 m. Abgleich: Tallinn (Margarethenmauer 1265) < 5 m, 1,5 m stark am Fuss;
        //   Avila 12 m, 3 m (en.wikipedia „Walls of Avila"); der Steinring 5,6 + Krone in 1,6 m Staerke liegt in diesem Band.
        //   Zinne und Scharte: oben (Piper; de Caboga) — die Zinne „ungefaehr mannshoch" (de.wikipedia „Zinne"): Brustwehr 0,9 m (bis
        //   zur Huefte des stehenden Schuetzen von 1,7 m: er schiesst durch die Scharte) + Zinne 1,0 m decken ihn ganz (1,9 m).
        //   Sockel: der Fuss am Hang wird geboescht — die Boeschung leitet den Schub der Wand und des Hangs in einen breiteren Grund,
        //   wirft herabfallende Steine ins Vorfeld und haelt den Rammbock vom Fuss der Wand; Anzug 1 : 3 (0,55 m auf 1,6 m).
        //   Tuerme: der Turm flankiert die Kurtine — ein Schuetze im Turm bestreicht den Fuss der Wand bis zum naechsten Turm; der
        //   Abstand bleibt unter der wirksamen Schussweite von Bogen und Armbrust (gezielt 30-60 m), dazu springt der Turm vor die
        //   Flucht (de.wikipedia „Mauerturm": der Flankierungsturm springt feldseitig vor). Abgleich: Avila 88 Tuerme auf 2 516 m = 29 m;
        //   Rothenburg 3,4 km Ring mit ~ 40 Tuermen und Toren ~ 80 m; Noerdlingen 2,6 km mit 11 Tuermen, 5 Toren, 2 Bastionen ~ 160 m.
        //   Das Gesetz waehlt 50 m (die Mitte des Bands der Schussweite); dazu steht an jedem Ende eines Laufs ein Turm (die Wand
        //   endet an ihrem naechsten festen Punkt, Lehre KURTINE_MIN_M).
        //   Tor: der Torbau steht, wo eine Strasse den Ring kreuzt; die Durchfahrt nimmt die Fahrbahn der Strasse samt 0,3 m Spiel je
        //   Seite (ein Wagen 2,3 m, mindestens 4 m: Wagen mit Ladung und Begleiter), die lichte Hoehe den beladenen Heuwagen 4,0 m + 0,5;
        //   der Bau ragt zwei Geschosse (je 3,4 m) ueber den Wehrgang — von dort deckt er die Bruecke der Strasse.
        //   Das Mauerwerk: Bruchstein in Lagen (Hoehe der Lage 0,8-1,3 m, je Lage eine Ausgleichsschicht), je Lage Felder von
        //   1,4-3,6 m (der Tagwerk-Abschnitt, die Flicken der Ausbesserung) im Ton +-12 % um den Stein (das Mittel bleibt das des Stoffs),
        //   die Lage +-6 %, der Farbton +-5 % gegen Ocker und Grau (Muschelkalk, Sandstein, Granit: der Bruch traegt Lager-Farben);
        //   der Fuss bis 1,1 m im Ton 0,78 (Spritzwasser, Feuchte und Moos), die oberste Lage 0,92 (die Krone verwittert zuerst).
        bau: {
            mosaik: { lageM: [0.8, 1.3], feldM: [1.4, 3.6], ton: 0.12, lageTon: 0.06, farbe: 0.05, fussM: 1.1, fussTon: 0.78, kroneM: 0.8, kroneTon: 0.92, grundM: 0.15 },
            sockel: { hoch: 1.6, vor: 0.55, ton: 0.88, lageM: [0.45, 0.7], feldM: [0.9, 2.2] },
            turm: { abstandM: 50, endeM: 12, breit: 5.6, tief: 5.0, vor: 2.2, ueber: 4.2, dachHoch: 3.4, dachUeber: 0.3 },
            // die Escarpe der Bastion: die Feldseite des Walls boescht 1 : 5 (die Mauer vor der Erde haelt ihren Schub, der Schuss gleitet ab)
            bastion: { anzug: 0.2 },
            tor: { durchfahrt: 4.0, spiel: 0.3, licht: 4.5, wange: 2.0, tief: 7.0, geschoss: 3.4, geschosse: 2, dachHoch: 4.4, dachUeber: 0.3, strasseM: 15 },
        },
    };
    // ein Wurf 0..1 aus Saat und Nummer (ganze Zahlen: jedes Geraet wuerfelt dieselben Pfaehle)
    function _mgWurf(saat, k) {
        var h = (Math.imul((saat | 0) ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(k + 1, 0xc2b2ae35)) | 0;
        h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
        return (h >>> 0) / 4294967296;
    }
    // eine ebene Flaeche (3 oder 4 Ecken) in ein Netz: die Normale aus ihren Ecken, zur Seite `aus` gewandt, gegen den Uhrzeiger von dort
    function _mgFlaeche(G, P, aus) {
        var a = P[0], b = P[1], c = P[2];
        var nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        var l = Math.hypot(nx, ny, nz) || 1, vor = nx * aus[0] + ny * aus[1] + nz * aus[2] >= 0, s = vor ? 1 / l : -1 / l, v0 = G.pos.length / 3, i;
        for (i = 0; i < P.length; i++) { G.pos.push(P[i][0], P[i][1], P[i][2]); G.nrm.push(nx * s, ny * s, nz * s); }
        if (vor) G.idx.push(v0, v0 + 1, v0 + 2); else G.idx.push(v0, v0 + 2, v0 + 1);
        if (P.length === 4) { if (vor) G.idx.push(v0, v0 + 2, v0 + 3); else G.idx.push(v0, v0 + 3, v0 + 2); }
    }
    // DAS RASTER DES MAUERWERKS (MAUER_GESTALT.bau.mosaik): die Form `mosaik` im Wuerfel [-0,5; 0,5]^3 — je Seite (xp xn zp zn, `yp`
    // der Deckel) Lagen und darin Felder, jedes Feld ein Viereck mit eigenen Ecken und EINEM Ton (r, g, b als Faktor auf den Ton der
    // Rolle) in `G.ton`. `arg`: { saat, lang, dick, hoch (m: die Masse des Kastens), boden (m vom Fuss bis zum Grund), oben [xn, xp] (die
    // Lage der Oberkante der Seiten -x und +x im Wuerfel: die Boeschung, sonst [-0,5; 0,5]), art (wand · sockel · turm · tor), seiten }.
    // Alles aus Saat und Nummer: die Linse rechnet dieselben Ecken und Toene nach (gate:settlement, `mauerEinheit`).
    function _mgMosaik(G, arg) {
        var B = MAUER_GESTALT.bau, M = B.mosaik, S = arg.art === "sockel" ? B.sockel : null, h = 0.5;
        var lageM = S ? S.lageM : M.lageM, feldM = S ? S.feldM : M.feldM, saat = arg.saat | 0, H = arg.hoch, boden = arg.boden || 0;
        var oben = arg.oben || [-h, h], seiten = arg.seiten || ["xp", "xn", "zp", "zn"], i, j;
        if (!(H > 0) || !(arg.lang > 0) || !(arg.dick > 0)) throw new Error("wehr mauerEinheit: das Mosaik braucht { lang, dick, hoch }");
        var xAn = function (y, s) { return s > 0 ? h + (oben[1] - h) * (y + h) : -h + (oben[0] + h) * (y + h); };
        // die Lagen in Metern ueber dem Grund (-boden … H - boden): der Grund-Streifen, dann Lagen aus der Saat
        var Y = [-boden], ym = Math.min(M.grundM, H - boden);
        if (ym > -boden + 1e-3) Y.push(ym);
        for (j = 0; Y[Y.length - 1] < H - boden - 1e-3; j++) Y.push(Math.min(H - boden, Y[Y.length - 1] + lageM[0] + (lageM[1] - lageM[0]) * _mgWurf(saat ^ 0x2f1b, j)));
        var tonVon = function (seite, lage, feld, y0, y1) {
            var w = _mgWurf(saat ^ (0x9e37 + seite * 7919), lage * 1024 + feld), wl = _mgWurf(saat ^ 0x51ed, lage), wf = _mgWurf(saat ^ (0x3c6e + seite * 31), lage * 1024 + feld + 512);
            var f = (1 + M.ton * (2 * w - 1)) * (1 + M.lageTon * (2 * wl - 1)), mitte = (y0 + y1) / 2, oberM = H - boden;
            if (mitte < M.fussM) f *= M.fussTon + (1 - M.fussTon) * Math.max(0, mitte) / M.fussM;
            if (!S && mitte > oberM - M.kroneM) f *= M.kroneTon;
            if (S) f *= S.ton;
            var t = M.farbe * (2 * wf - 1);
            return [f * (1 + t), f, f * (1 - t)];
        };
        var flaeche = function (P, aus, c) { _mgFlaeche(G, P, aus); for (var q = 0; q < P.length; q++) G.ton.push(c[0], c[1], c[2]); };
        for (var si = 0; si < seiten.length; si++) {
            var sd = seiten[si], nr = ["xp", "xn", "zp", "zn", "yp"].indexOf(sd);
            if (sd === "yp") { flaeche([[xAn(h, -1), h, -h], [xAn(h, -1), h, h], [xAn(h, 1), h, h], [xAn(h, 1), h, -h]], [0, 1, 0], tonVon(nr, 0, 0, H, H)); continue; }
            var breitM = sd[0] === "x" ? arg.lang : arg.dick, aus = { xp: [1, 0, 0], xn: [-1, 0, 0], zp: [0, 0, 1], zn: [0, 0, -1] }[sd];
            var P = function (s, y) {   // s, y im Wuerfel -> die Ecke auf der Seite
                if (sd === "xp") return [xAn(y, 1), y, s];
                if (sd === "xn") return [xAn(y, -1), y, s];
                var xa = xAn(y, -1), xb = xAn(y, 1), u = s + h;
                return [xa + (xb - xa) * u, y, sd === "zp" ? h : -h];
            };
            for (j = 0; j + 1 < Y.length; j++) {
                var y0 = -h + (Y[j] + boden) / H, y1 = -h + (Y[j + 1] + boden) / H, s0 = -h, k = 0;
                // der erste Stoss der Lage liegt versetzt (die Felder zweier Lagen stossen nie in einer Linie)
                var erst = (feldM[0] + (feldM[1] - feldM[0]) * _mgWurf(saat ^ (0x7a3d + nr), j)) * (0.3 + 0.7 * _mgWurf(saat ^ 0x1b87, j * 8 + nr));
                while (s0 < h - 1e-6) {
                    var bm = k === 0 ? erst : feldM[0] + (feldM[1] - feldM[0]) * _mgWurf(saat ^ (0x6d2b + nr * 131), j * 1024 + k);
                    var s1 = Math.min(h, s0 + bm / breitM);
                    if (h - s1 < (feldM[0] * 0.5) / breitM) s1 = h;   // kein Splitter am Ende der Seite
                    flaeche([P(s0, y0), P(s1, y0), P(s1, y1), P(s0, y1)], aus, tonVon(nr, j, k, Y[j], Y[j + 1]));
                    s0 = s1; k++;
                }
            }
        }
        return G;
    }
    // DIE EINHEITS-FORMEN im Wuerfel [-0,5; 0,5]^3 -> { pos, nrm, idx }: `kasten` (sechs Flaechen) * `rumpf` (ohne Boden) * `mantel` (die
    // vier Seiten) * `platte` (nur der Deckel) * `boden` (nur die Untersicht) * `zelt` (das Zeltdach: vier Flaechen zur Spitze und der Boden, sein Ueberstand zeigt ihn) *
    // `mosaik` (arg wie `_mgMosaik`: das Mauerwerk in Lagen und Feldern, je Ecke ein Ton in `ton`) *
    // `pfahlreihe` (arg { n, saat, spitze, wechsel }: n Pfaehle laengs z, je ein Sechskant-Schaft mit runden Normalen und gespitztem Kopf,
    // 24 Ecken und 18 Dreiecke; `spitze` und `wechsel` als Anteil der Hoehe, der Kopf des Pfahls k steht wechsel * Wurf(saat, k) unter dem Deckel)
    function mauerEinheit(form, arg) {
        var G = { pos: [], nrm: [], idx: [] }, h = 0.5, i, j, k;
        if (form === "mosaik") { G.ton = []; return _mgMosaik(G, arg || {}); }
        var Q = {
            xp: [[h, -h, -h], [h, h, -h], [h, h, h], [h, -h, h]], xn: [[-h, -h, -h], [-h, -h, h], [-h, h, h], [-h, h, -h]],
            yp: [[-h, h, -h], [-h, h, h], [h, h, h], [h, h, -h]], yn: [[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h]],
            zp: [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]], zn: [[-h, -h, -h], [-h, h, -h], [h, h, -h], [h, -h, -h]],
        };
        var N = { xp: [1, 0, 0], xn: [-1, 0, 0], yp: [0, 1, 0], yn: [0, -1, 0], zp: [0, 0, 1], zn: [0, 0, -1] };
        var F = { kasten: ["xp", "xn", "yp", "yn", "zp", "zn"], rumpf: ["xp", "xn", "yp", "zp", "zn"], mantel: ["xp", "xn", "zp", "zn"], platte: ["yp"], boden: ["yn"] }[form];
        if (F) { for (i = 0; i < F.length; i++) _mgFlaeche(G, Q[F[i]], N[F[i]]); return G; }
        if (form === "zelt") {
            var A = [0, h, 0], B = Q.yn;
            _mgFlaeche(G, [B[0], B[1], A], [0, 0.5, -1]); _mgFlaeche(G, [B[1], B[2], A], [1, 0.5, 0]);
            _mgFlaeche(G, [B[2], B[3], A], [0, 0.5, 1]); _mgFlaeche(G, [B[3], B[0], A], [-1, 0.5, 0]);
            _mgFlaeche(G, B, N.yn);
            return G;
        }
        if (form === "pfahlreihe") {
            var n = arg && arg.n | 0, sp = arg && arg.spitze, we = arg && arg.wechsel;
            if (!(n > 0) || !(sp > 0) || !(we >= 0) || !(sp + we < 1)) throw new Error("fachwerk mauerEinheit: die Pfahlreihe braucht { n, saat, spitze, wechsel }");
            var w3 = 0.8660254037844386, rz = h / n;
            var C = [[w3, 0.5], [0, 1], [-w3, 0.5], [-w3, -0.5], [0, -1], [w3, -0.5]];                 // die sechs Mantellinien (30 Grad + 60 Grad * j, von +x nach +z)
            var Mi = [[0.5, w3], [-0.5, w3], [-1, 0], [-0.5, -w3], [0.5, -w3], [1, 0]];                // die Mitten der sechs Flaechen des Kopfs
            for (k = 0; k < n; k++) {
                var zc = -h + (k + 0.5) / n, top = h - we * _mgWurf(arg.saat, k), sch = top - sp, v0 = G.pos.length / 3;
                for (j = 0; j < 6; j++) {                                                               // der Schaft: je Mantellinie unten und oben, die Normale des Ovals
                    var gx = C[j][0] / h, gz = C[j][1] / rz, gl = Math.hypot(gx, gz);
                    G.pos.push(h * C[j][0], -h, zc + rz * C[j][1], h * C[j][0], sch, zc + rz * C[j][1]);
                    G.nrm.push(gx / gl, 0, gz / gl, gx / gl, 0, gz / gl);
                }
                for (j = 0; j < 6; j++) { var a = v0 + 2 * j, b = v0 + 2 * ((j + 1) % 6); G.idx.push(a, a + 1, b + 1, a, b + 1, b); }
                for (j = 0; j < 6; j++) {                                                               // der Kopf: sechs Flaechen vom Rand zur Spitze, die Normale des Kegels
                    var kx = C[j][0] / h, kz = C[j][1] / rz, kl = Math.hypot(kx, 1 / sp, kz);
                    G.pos.push(h * C[j][0], sch, zc + rz * C[j][1]); G.nrm.push(kx / kl, 1 / sp / kl, kz / kl);
                }
                for (j = 0; j < 6; j++) {
                    var mx = Mi[j][0] / h, mz = Mi[j][1] / rz, ml = Math.hypot(mx, 1 / sp, mz);
                    G.pos.push(0, top, zc); G.nrm.push(mx / ml, 1 / sp / ml, mz / ml);
                }
                for (j = 0; j < 6; j++) G.idx.push(v0 + 12 + j, v0 + 18 + j, v0 + 12 + ((j + 1) % 6));
            }
            return G;
        }
        throw new Error("fachwerk mauerEinheit: unbekannte Form " + form);
    }
    // die Matrix eines Kastens im Rahmen des Stuecks: Mitte (cx, cy, cz), Masse (sx quer, sy hoch, sz laengs), geschert um `steig`
    function _mgKasten(steig, cx, cy, cz, sx, sy, sz) { return [sx, 0, 0, 0, 0, sy, 0, 0, 0, steig * sz, sz, 0, cx, cy + steig * cz, cz, 1]; }
    // EIN TEIL in das Netz seines Stoffs: die Lage m * Form, die Normale ueber die Kofaktoren von m (normiert), der Ton der Rolle (linear),
    // die Nummer ihres Verbands oder Gefueges (Holz: die Faser laengs `achse` — der Pfahl lotrecht —, mit der Ton-Klasse je Pfahl), die
    // Hoehe der Ecke ueber der Sehne (`lage`, 1 + m: der Stoff liest daraus den Fuss, wie am Haus `_eckLage`) und das uv des Labors (die
    // Karte misst 2 m, VERBAND_GESETZ.pxJeM); `ton` (0..1, sonst 1): der Anteil des Tons, den das Teil traegt (die Untersicht)
    function _mgTeil(S, art, form, stoff, m, arg, achse, ton) {
        var E = mauerEinheit(form, arg), T = MAUER_GESTALT, q = ton > 0 && ton < 1 ? ton : 1;
        var N = S.netz[stoff] || (S.netz[stoff] = { stoff: stoff, rau: T.rau[stoff], pos: [], nrm: [], farbe: [], nr: [], lage: [], uv: [], idx: [], teile: [] });
        if (!(N.rau > 0)) throw new Error("fachwerk mauerNetz: die Rolle " + stoff + " traegt keine Rauheit (MAUER_GESTALT.rau)");
        var v0 = N.pos.length / 3, n = E.pos.length / 3, i, c = T.ton[stoff] != null ? fachwerkKern()._linHex(T.ton[stoff]) : fachwerkKern()._colFor(stoff);
        var reihe = fachwerkKern().gefuegeReihe(stoff), FA = fachwerkKern().GEFUEGE_GESETZ.faser, faser = reihe === fachwerkKern().GEFUEGE_GESETZ.rolle.holz, ax = achse || [0, 1, 0];
        var jeEcke = form === "pfahlreihe" ? 24 : n, nrTeil = S.zahl++;
        var a = m[0], b = m[4], cc = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], k = m[10];
        var K = [e * k - f * h, f * g - d * k, d * h - e * g, cc * h - b * k, a * k - cc * g, b * g - a * h, b * f - cc * e, cc * d - a * f, a * e - b * d];
        for (i = 0; i < n; i++) {
            var x = E.pos[i * 3], y = E.pos[i * 3 + 1], z = E.pos[i * 3 + 2], ux = E.nrm[i * 3], uy = E.nrm[i * 3 + 1], uz = E.nrm[i * 3 + 2];
            var px = a * x + b * y + cc * z + m[12], py = d * x + e * y + f * z + m[13], pz = g * x + h * y + k * z + m[14];
            var nx = K[0] * ux + K[1] * uy + K[2] * uz, ny = K[3] * ux + K[4] * uy + K[5] * uz, nz = K[6] * ux + K[7] * uy + K[8] * uz, nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            N.pos.push(px, py, pz); N.nrm.push(nx, ny, nz); var et = E.ton ? 3 * i : -1;
            N.farbe.push(c[0] * q * (et < 0 ? 1 : E.ton[et]), c[1] * q * (et < 0 ? 1 : E.ton[et + 1]), c[2] * q * (et < 0 ? 1 : E.ton[et + 2]));
            N.nr.push(faser ? fachwerkKern().faserNummer(ax[0], ax[1], ax[2], nx, ny, nz, Math.floor(_mgWurf(S.saat ^ 0x51f15e, nrTeil * 4096 + Math.floor(i / jeEcke)) * FA.toene)) : reihe);
            N.lage.push(1 + py - S.steig * pz, 0);
            var liegt = Math.abs(ny) > 0.7;
            N.uv.push((liegt || Math.abs(nz) > Math.abs(nx) ? px : pz) / 2, (liegt ? pz : py) / 2);
        }
        for (i = 0; i < E.idx.length; i++) N.idx.push(E.idx[i] + v0);
        N.teile.push({ art: art, form: form, arg: arg || null, stoff: stoff, m: m, v0: v0, n: n, ton: q });
    }
    function _mgAus(S) {
        var aus = [], s, N;
        for (s in S.netz) { N = S.netz[s]; aus.push({ stoff: N.stoff, rau: N.rau, pos: new Float32Array(N.pos), nrm: new Float32Array(N.nrm), farbe: new Float32Array(N.farbe), nr: new Float32Array(N.nr), lage: new Float32Array(N.lage), uv: new Float32Array(N.uv), idx: new Uint32Array(N.idx), teile: N.teile }); }
        return aus;
    }
    // DAS NETZ EINES STUECKS DER WEHR -> je Stoff { stoff, rau, pos, nrm, farbe (linear), nr (Verband/Gefuege je Ecke), lage, uv, idx, teile }.
    // `M` = die Gestalt des Rings (`mauerGestalt`), `stueck` = { art: "wand", lang, fuss, steig, aussen, saat } oder { art: "turm", fuss, saat }.
    // Die WAND: der Steinring traegt den Wehrgang (die Krone des Gesetzes, seine Untersicht im Ton `untersicht`), aussen darauf Brustwehr und Zinnen; die Palisade ist eine Reihe
    // von Pfaehlen (einer je `wand.dick`); die Bastion ist der Wall mit begruenter Krone und der Brustwehr aussen (`krone.aussen`).
    // Der TURM: der Rumpf mit dem Zeltdach im Kasten des Gesetzes (`dach`); das Bollwerk der Bastion die Raute mit der Brustwehr auf den
    // zwei Flanken vor dem Ring (-x und +z: der Wirt dreht sie um atan2(x, z) + 45 Grad, diese Ecke zeigt vom Ort weg).
    function mauerNetz(M, stueck) {
        if (!M || !M.wand || !M.art || !stueck) throw new Error("fachwerk mauerNetz: die Mauer traegt keine Form (mauerGestalt) oder das Stueck fehlt");
        var G = MAUER_GESTALT, W = M.wand, K = M.krone, T = M.turm, D = M.dach, BW = M.bollwerk, Z = G.zinne, i;
        var fuss = stueck.fuss > 0 ? stueck.fuss : 0, au = stueck.aussen < 0 ? -1 : 1;
        var S = { netz: {}, steig: stueck.art === "wand" ? stueck.steig || 0 : 0, saat: stueck.saat | 0, zahl: 0 }, st = S.steig;
        if (stueck.art === "wand") {
            if (!(stueck.lang > 0)) throw new Error("fachwerk mauerNetz: die Wand braucht ihre Laenge");
            var L = stueck.lang + W.ueber, H = W.hoch + fuss, yM = (W.hoch - fuss) / 2;
            if (fachwerkKern().gefuegeReihe(M.stoff) === fachwerkKern().GEFUEGE_GESETZ.rolle.holz) {
                var oben = W.hoch + G.stamm.wechsel / 2, Hs = oben + fuss;
                _mgTeil(S, "wand", "pfahlreihe", M.stoff, _mgKasten(st, 0, (oben - fuss) / 2, 0, W.dick, Hs, L), { n: Math.max(1, Math.round(L / W.dick)), saat: S.saat, spitze: G.stamm.spitze / Hs, wechsel: G.stamm.wechsel / Hs });
            } else {
                // DAS MAUERWERK (MAUER_GESTALT.bau): die Wand in Lagen und Feldern; die Bastion boescht ihre Feldseite (die Escarpe,
                // Anzug `bau.bastion`: die Krone schmaler um den Anzug), der Steinring steht lotrecht auf seinem Sockel
                var bA = K && K.aussen ? Math.min(W.dick / 3, W.hoch * G.bau.bastion.anzug) : 0, obenX = (0.5 - bA / W.dick) * au;
                var mos = { saat: S.saat, lang: L, dick: W.dick, hoch: H, boden: fuss, art: "wand", oben: au > 0 ? [-0.5, obenX] : [obenX, 0.5] };
                _mgTeil(S, "wand", "mosaik", M.stoff, _mgKasten(st, 0, yM, 0, W.dick, H, L), mos);
                if (!(K && K.aussen)) {
                    // der Sockel: die Boeschung vor der Feldseite, 0,3 m in die Wand gebunden (nie eine Flaeche auf der Wand)
                    var SO = G.bau.sockel, xa = W.dick / 2 - 0.3, xb = W.dick / 2 + SO.vor, sx = xb - xa, oS = (W.dick / 2 - (xa + xb) / 2) / sx;
                    _mgTeil(S, "sockel", "mosaik", M.stoff, _mgKasten(st, (au * (xa + xb)) / 2, (SO.hoch - fuss) / 2, 0, sx, SO.hoch + fuss, L),
                        { saat: S.saat ^ 0x50c, lang: L, dick: sx, hoch: SO.hoch + fuss, boden: fuss, art: "sockel", oben: au > 0 ? [-0.5, oS] : [-oS, 0.5], seiten: [au > 0 ? "xp" : "xn", "zp", "zn"] });
                }
                if (K && K.aussen) {
                    var dO = W.dick - bA, xO = au * (W.dick / 2 - bA);   // die Krone ueber der Boeschung: ihre Feldkante (xO) um den Anzug zurueck
                    _mgTeil(S, "wallkrone", "platte", "gras", _mgKasten(st, (-au * bA) / 2, yM, 0, dO, H, L));
                    _mgTeil(S, "krone", "rumpf", M.stoff, _mgKasten(st, xO - (au * K.dick) / 2, K.y, 0, K.dick, K.hoch, L));
                } else if (K) {
                    var y0 = K.y + K.hoch / 2, xb = (au * (K.dick - Z.dick)) / 2, nz = Math.max(1, Math.floor(L / (Z.breit + Z.luecke))), p = L / nz;
                    _mgTeil(S, "krone", "rumpf", M.stoff, _mgKasten(st, 0, K.y, 0, K.dick, K.hoch, L));
                    _mgTeil(S, "untersicht", "boden", M.stoff, _mgKasten(st, 0, K.y, 0, K.dick, K.hoch, L), null, null, G.untersicht);
                    _mgTeil(S, "brustwehr", "rumpf", M.stoff, _mgKasten(st, xb, y0 + Z.brust / 2, 0, Z.dick, Z.brust, L));
                    for (i = 0; i < nz; i++) _mgTeil(S, "zinne", "rumpf", M.stoff, _mgKasten(st, xb, y0 + Z.brust + Z.hoch / 2, -L / 2 + (i + 0.5) * p, Z.dick, Z.hoch, Z.breit));
                } else _mgTeil(S, "wandkopf", "platte", M.stoff, _mgKasten(st, 0, yM, 0, W.dick, H, L));
            }
        } else if (stueck.art === "turm" && BW) {
            var bb = BW.vor * Math.SQRT2, Hb = BW.hoch + fuss, yb = (BW.hoch - fuss) / 2;
            _mgTeil(S, "turm", "mosaik", M.stoff, _mgKasten(0, 0, yb, 0, bb, Hb, bb), { saat: S.saat, lang: bb, dick: bb, hoch: Hb, boden: fuss, art: "turm" });
            _mgTeil(S, "wallkrone", "platte", "gras", _mgKasten(0, 0, yb, 0, bb, Hb, bb));
            if (K) {
                _mgTeil(S, "krone", "rumpf", M.stoff, _mgKasten(0, -(bb - K.dick) / 2, BW.hoch + K.hoch / 2, 0, K.dick, K.hoch, bb));
                _mgTeil(S, "krone", "rumpf", M.stoff, _mgKasten(0, K.dick / 2, BW.hoch + K.hoch / 2, (bb - K.dick) / 2, bb - K.dick, K.hoch, K.dick));
            }
        } else if (stueck.art === "turm" && T && fachwerkKern().gefuegeReihe(M.stoff) !== fachwerkKern().GEFUEGE_GESETZ.rolle.holz) {
            // DER MAUERTURM (bau.turm): x zeigt ins Feld (der Wirt setzt die Mitte vor die Flucht, `mauerTuerme`), z laengs der Wand;
            // er ragt `ueber` ueber den Wehrgang, das Zeltdach im Stoff des Dachs
            var BT = G.bau.turm, gang = K ? K.y + K.hoch / 2 : W.hoch, Ht = gang + BT.ueber, dS = M.dachStoff || null;
            _mgTeil(S, "turm", "mosaik", M.stoff, _mgKasten(0, 0, (Ht - fuss) / 2, 0, BT.tief, Ht + fuss, BT.breit),
                { saat: S.saat, lang: BT.breit, dick: BT.tief, hoch: Ht + fuss, boden: fuss, art: "turm", seiten: dS ? ["xp", "xn", "zp", "zn"] : ["xp", "xn", "zp", "zn", "yp"] });
            if (dS) _mgTeil(S, "dach", "zelt", dS, _mgKasten(0, 0, Ht + BT.dachHoch / 2, 0, BT.tief + 2 * BT.dachUeber, BT.dachHoch, BT.breit + 2 * BT.dachUeber), null, [1, 0, 0]);
        } else if (stueck.art === "tor") {
            // DER TORBAU (bau.tor) ueber der Strasse: z laengs der Strasse, x quer; zwei Wangen, die Durchfahrt (`stueck.breit`, lichte
            // Hoehe `licht`) mit ihrer Untersicht, darueber die Geschosse und das Zeltdach (ohne Dach-Stoff: der Deckel)
            if (fachwerkKern().gefuegeReihe(M.stoff) === fachwerkKern().GEFUEGE_GESETZ.rolle.holz) throw new Error("wehr mauerNetz: die Palisade traegt keinen Torbau aus Stein");
            var TB = G.bau.tor, b = stueck.breit > 0 ? stueck.breit : TB.durchfahrt, gT = K ? K.y + K.hoch / 2 : W.hoch, HT = gT + TB.geschoss * TB.geschosse, WT = b + 2 * TB.wange, dT = M.dachStoff || null;
            for (i = -1; i <= 1; i += 2)
                _mgTeil(S, "torwange", "mosaik", M.stoff, _mgKasten(0, i * (b / 2 + TB.wange / 2), (TB.licht - fuss) / 2, 0, TB.wange, TB.licht + fuss, TB.tief),
                    { saat: S.saat ^ (i + 7), lang: TB.tief, dick: TB.wange, hoch: TB.licht + fuss, boden: fuss, art: "tor" });
            _mgTeil(S, "torbau", "mosaik", M.stoff, _mgKasten(0, 0, (TB.licht + HT) / 2, 0, WT, HT - TB.licht, TB.tief),
                { saat: S.saat ^ 0x70b, lang: TB.tief, dick: WT, hoch: HT - TB.licht, boden: -TB.licht, art: "tor", seiten: dT ? ["xp", "xn", "zp", "zn"] : ["xp", "xn", "zp", "zn", "yp"] });
            _mgTeil(S, "untersicht", "boden", M.stoff, _mgKasten(0, 0, (TB.licht + HT) / 2, 0, b, HT - TB.licht, TB.tief), null, null, G.untersicht);
            if (dT) _mgTeil(S, "dach", "zelt", dT, _mgKasten(0, 0, HT + TB.dachHoch / 2, 0, WT + 2 * TB.dachUeber, TB.dachHoch, TB.tief + 2 * TB.dachUeber), null, [1, 0, 0]);
        } else if (stueck.art === "turm" && T) {
            var dach = D && M.dachStoff ? M.dachStoff : null;
            _mgTeil(S, "turm", dach ? "mantel" : "rumpf", M.stoff, _mgKasten(0, 0, (T.hoch - fuss) / 2, 0, T.breit, T.hoch + fuss, T.breit));
            if (dach) _mgTeil(S, "dach", "zelt", dach, _mgKasten(0, 0, D.y, 0, D.breit, D.hoch, D.breit), null, [1, 0, 0]);   // das Holzdach: die Faser liegt (nie Hirnholz auf der flachen Dachseite)
        } else throw new Error("fachwerk mauerNetz: das Stueck " + stueck.art + " traegt diese Form nicht (" + M.art + ")");
        return _mgAus(S);
    }
    // DAS NETZ EINES ZAUNS der Laenge `lang` am Hang `steig`: Pfosten (holz) alle ~`feld` Meter und zwei Riegel (lattung, die Faser laengs)
    // — im Rahmen des Stuecks wie die Wand; Welt (`_stlWegeRaten`) und Labor (buildDorf) zeichnen dieses Netz.
    function zaunNetz(lang, steig, saat) {
        if (!(lang > 0)) throw new Error("fachwerk zaunNetz: der Zaun braucht seine Laenge");
        var Zn = MAUER_GESTALT.zaun, S = { netz: {}, steig: steig || 0, saat: saat | 0, zahl: 0 }, np = Math.max(2, Math.round(lang / Zn.feld) + 1), q;
        for (q = 0; q < np; q++) _mgTeil(S, "pfosten", "rumpf", "holz", _mgKasten(S.steig, 0, (Zn.hoch - Zn.fuss) / 2, -lang / 2 + (lang * q) / (np - 1), Zn.pfosten, Zn.hoch + Zn.fuss, Zn.pfosten));
        for (q = 0; q < Zn.riegel.length; q++) _mgTeil(S, "riegel", "kasten", "lattung", _mgKasten(S.steig, 0, Zn.riegel[q], 0, Zn.riegelDick, Zn.riegelHoch, lang), null, [0, S.steig, 1]);
        return _mgAus(S);
    }

    // DIE TUERME DES RINGS (bau.turm) im Rahmen der Mauer (um die Mitte des Orts) -> [{ x, z, gier, halb, plan }]: die Mitte des Turms,
    // seine Gier (Welt und Labor: rotationY; der Steinturm: +x zeigt ins Feld), der halbe Kasten, den der Fuss liest, und ob der Plan
    // ihn nennt. Der Steinring: je Lauf der Wand (die Stuecke, die sich an ihren Enden treffen) ein Turm an jedem Ende, an jedem Turm
    // des Plans und dazwischen gleich verteilt, bis kein Abstand `abstandM` uebersteigt; zwei naeher als `endeM` sind einer. Die
    // Palisade und die Bastion tragen die Tuerme (Bollwerke) des Plans, wie bis hier.
    function mauerTuerme(M) {
        if (!M || !Array.isArray(M.segs)) return [];
        var T = M.turm, BW = M.bollwerk, F = fachwerkKern(), holz = F.gefuegeReihe(M.stoff) === F.GEFUEGE_GESETZ.rolle.holz, tw = M.towers || [];
        if (BW || (T && holz))
            return tw.map(function (t) { return { x: t.x, z: t.z, gier: BW ? Math.atan2(t.x, t.z) + Math.PI / 4 : 0, halb: BW ? BW.vor : T.breit / 2, plan: true }; });
        if (!T) return [];
        var BT = MAUER_GESTALT.bau.turm, W = M.wand, laeufe = [], lauf = null, i, j;
        for (i = 0; i < M.segs.length; i++) {
            var s = M.segs[i], v = lauf && lauf[lauf.length - 1];
            if (v && Math.hypot(s.x0 - v.x1, s.z0 - v.z1) < 0.5) lauf.push(s);
            else laeufe.push((lauf = [s]));
        }
        var zu = false;
        if (laeufe.length) {
            var A = laeufe[0][0], Zl = laeufe[laeufe.length - 1], Z = Zl[Zl.length - 1];
            if (Math.hypot(A.x0 - Z.x1, A.z0 - Z.z1) < 0.5) {
                if (laeufe.length > 1) laeufe[0] = laeufe.pop().concat(laeufe[0]);
                else zu = true;
            }
        }
        var aus = [], off = W.dick / 2 + BT.vor - BT.tief / 2;
        laeufe.forEach(function (R) {
            var a = [0];
            for (i = 0; i < R.length; i++) a.push(a[i] + Math.hypot(R[i].x1 - R[i].x0, R[i].z1 - R[i].z0));
            var Lr = a[R.length], fest = zu ? [] : [0, Lr];
            for (j = 0; j <= R.length; j++) {
                var px = j < R.length ? R[j].x0 : R[j - 1].x1, pz = j < R.length ? R[j].z0 : R[j - 1].z1;
                if (tw.some(function (t) { return Math.hypot(t.x - px, t.z - pz) < 0.6; })) fest.push(a[j]);
            }
            if (zu && !fest.length) fest.push(0);
            fest.sort(function (p, q) { return p - q; });
            var st = [];
            fest.forEach(function (x) { if (!st.length || x - st[st.length - 1] >= BT.endeM) st.push(x); });
            if (zu && st.length > 1 && st[0] + Lr - st[st.length - 1] < BT.endeM) st.pop();
            var alle = [];
            for (i = 0; i < st.length; i++) {
                var x0 = st[i], x1 = i + 1 < st.length ? st[i + 1] : zu ? st[0] + Lr : x0, n = Math.ceil((x1 - x0) / BT.abstandM - 1e-9);
                alle.push(x0);
                for (j = 1; j < n; j++) alle.push(x0 + ((x1 - x0) * j) / n);
            }
            alle.forEach(function (x) {
                x = zu ? ((x % Lr) + Lr) % Lr : x;
                for (j = 0; j < R.length - 1 && a[j + 1] < x; ) j++;
                var g = R[j], l = a[j + 1] - a[j] || 1, f = Math.min(1, Math.max(0, (x - a[j]) / l)), tx = (g.x1 - g.x0) / l, tz = (g.z1 - g.z0) / l;
                var px = g.x0 + (g.x1 - g.x0) * f, pz = g.z0 + (g.z1 - g.z0) * f, nx = tz, nz = -tx;
                if (nx * px + nz * pz < 0) (nx = -nx), (nz = -nz);
                aus.push({ x: px + nx * off, z: pz + nz * off, gier: Math.atan2(-nz, nx), halb: Math.hypot(BT.breit, BT.tief) / 2, plan: fest.indexOf(x) >= 0 && x !== 0 && x !== Lr });
            });
        });
        return aus;
    }
    // DIE TORBAUTEN (bau.tor) im Rahmen der Mauer -> [{ x, z, gier, breit, halb }]: je Tor des Plans die Strasse, die den Ring dort
    // kreuzt (ihr naechster Punkt binnen `strasseM`, ihr Lauf hoechstens 60 Grad gegen den Strahl aus der Mitte — die Gasse laengs der
    // Mauer ist kein Tor); der Bau steht auf ihrer Achse, die Durchfahrt nimmt ihre Fahrbahn samt Spiel. Ohne Strasse kein Torbau
    // (das Tor ist der Durchlass der Strasse); die Palisade traegt keinen aus Stein.
    function mauerTore(M, roads) {
        if (!M || !Array.isArray(M.gates) || !Array.isArray(M.segs) || !M.segs.length) return [];
        var F = fachwerkKern(), TB = MAUER_GESTALT.bau.tor, aus = [];
        if (F.gefuegeReihe(M.stoff) === F.GEFUEGE_GESETZ.rolle.holz) return [];
        M.gates.forEach(function (g) {
            var r = Math.hypot(g.x, g.z) || 1, best = null;
            (roads || []).forEach(function (rd) {
                var P = rd && rd.pts;
                for (var k = 1; P && k < P.length; k++) {
                    var A = P[k - 1], B = P[k], dx = B.x - A.x, dz = B.z - A.z, l2 = dx * dx + dz * dz;
                    if (!(l2 > 1e-6)) continue;
                    var l = Math.sqrt(l2), u = Math.max(0, Math.min(1, ((g.x - A.x) * dx + (g.z - A.z) * dz) / l2)), x = A.x + dx * u, z = A.z + dz * u, d = Math.hypot(g.x - x, g.z - z);
                    if (Math.abs((dx * g.x + dz * g.z) / (l * r)) < 0.5) continue;
                    if (!best || d < best.d) best = { d: d, x: x, z: z, gier: Math.atan2(dx, dz), w: rd.w || 0 };
                }
            });
            if (!best || best.d > TB.strasseM) return;
            if (aus.some(function (q) { return Math.hypot(q.x - best.x, q.z - best.z) < TB.tief + 2; })) return;
            var b = Math.max(TB.durchfahrt, best.w + 2 * TB.spiel);
            aus.push({ x: best.x, z: best.z, gier: best.gier, breit: b, halb: Math.max(b / 2 + TB.wange, TB.tief / 2) });
        });
        return aus;
    }

    root.__wehrCore = Object.freeze({
        MAUER_GESTALT: MAUER_GESTALT,
        _mgWurf: _mgWurf,
        _mgFlaeche: _mgFlaeche,
        mauerEinheit: mauerEinheit,
        _mgKasten: _mgKasten,
        _mgTeil: _mgTeil,
        _mgAus: _mgAus,
        mauerNetz: mauerNetz,
        zaunNetz: zaunNetz,
        mauerTuerme: mauerTuerme,
        mauerTore: mauerTore,
        VERSION: VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
