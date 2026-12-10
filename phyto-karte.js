// AnazhRealm — phyto-karte.js: DIE KARTE des Pflanzen-Kerns — eine Familie von phyto-core.js (dort der Namensraum
// `__phytoCore` und die Naht der Familien). Der Rahmen und die Tiefe der Impostor-Karte, die Blende der Stufen, das
// Karten-Gesetz, Hebungs- und Saum-Ringe, Saum-Schlüssel und -Muster, die Mips der Karte und der BC-Codec.
(function (root) {
    // DIE NAHT DER FAMILIEN (phyto-core.js schließt sie): die Namen der anderen Familien, gebunden beim Laden und
    // noch einmal, wenn phyto-core.js als letzte Familie steht.
    const N = root.__phytoNaht || (root.__phytoNaht = { binde: [] });
    let ZWEIG_BLATT, WIND_ZAHLEN;
    const binde = () => {
        ({ ZWEIG_BLATT, WIND_ZAHLEN } = N);
    };
    binde();
    N.binde.push(binde);

    // DER EINE IMPOSTOR-RAHMEN (Studio v36, phytogenesis bakeImpostorAtlas — „Drähte statt
    // Kopien", 08.07.): Bake-Kamera UND Billboard-Quad ALLER Leser (AnazhRealm-Main ·
    // Foundry · Studio-Portal) lesen DIESELBE Formel — eine Hand-Abschrift kann nie wieder
    // driften. Anker = Stammbasis y=0 (Wurzel-Geometrie unter 0 ist im Boden unsichtbar,
    // sie gehört NICHT in den Rahmen); halfH trägt die 2%-Luft (·0.51 = ·1.02/2); halfW =
    // max(Zell-Proportion 0.5, radiale Kronen-Spanne ·1.04) — rotations-invariant über die
    // 8 Blickwinkel, kein Seiten-Clip in keiner Ansicht.
    function impostorFrame(maxY, maxRadial) {
        const totalH = Math.max(0.5, maxY || 0);
        const halfH = totalH * 0.51;
        const halfW = Math.max(halfH * 0.5, (maxRadial || 0) * 1.04);
        return { totalH: totalH, maxR: maxRadial || 0, halfH: halfH, halfW: halfW };
    }
    // DIE HALBE BILD-HÖHE EINES HEBUNGS-RINGS (lod.K3): der Zylinder des Rahmens (Halbbreite hW, halbe Höhe hH um die Mitte
    // der Stammachse) aus der Hebung e (rad) gesehen — hH·cos e + hW·|sin e|; bei e = 0 die halbe Rahmen-Höhe. EINE Formel
    // über einer Algebra (WIND_ZAHLEN: die Bake-Kamera des Wirts, die TSL-Algebra: die gekippte Karte und ihr Ring im Stoff).
    function karteRingHalbe(A, hH, hW, e) {
        const s = A.sin(e);
        return A.add(A.mul(hH, A.sin(A.add(e, A.k(Math.PI / 2)))), A.mul(hW, A.max(s, A.mul(s, A.k(-1)))));
    }
    // DIE TIEFE DER KARTE (w4-laub-karte): je Texel, wie weit die gezeichnete Fläche der Gestalt vor (+) oder hinter (−) der
    // Ebene durch die Mitte des Rahmens quer zum Blick ihrer Ansicht liegt — w in Metern der Vorlage, gespeichert als
    // t = ½ + w / (2·(hW + hH)) ∈ [0, 1] (kein Punkt des Rahmen-Zylinders liegt weiter als hW + hH von seiner Mitte). Die Bühne
    // schreibt t aus ihrer Kamera (`_karteBuehne`), die Karte liest w daraus (`karteTiefeVersatz`): als Tiefe ihrer Fläche
    // (Pixel-Tiefen-Versatz) und als Ort ihres empfangenen Schattens — eine Blick-Parallaxe trägt EINE Schicht nicht (die zwei
    // Ansichten 45° auseinander suchten einander im Schatten). EINE Formel über einer Algebra (WIND_ZAHLEN: Linse und CPU, die
    // TSL-Algebra: Bühne und Stoff).
    function karteTiefe(A, w, hW, hH) {
        return A.add(A.k(0.5), A.mul(w, A.pow(A.mul(A.k(2), A.add(hW, hH)), A.k(-1))));
    }
    function karteTiefeVersatz(A, t, hW, hH) {
        return A.mul(A.add(A.mul(t, A.k(2)), A.k(-1)), A.add(hW, hH));
    }

    // ===== W5.3 (Paritäts-Vollendung) — DIE GETEILTE LOD-CROSSFADE-MASKEN-QUELLE =====
    // Die EXAKTE Übersetzung der Studio-Dither-Blende (foundry-core.js `injectWind`,
    // Fragment-Maske Z.210–233, FIX v37 + phytogenesis `_impMat`-Fragment „fin") als reine
    // Skalar-Funktionen — DREI Leser (Gesetz #0, kein Re-Derivations-Parallelpfad):
    //   (1) der Studio-GLSL selbst (foundry-core.js — seine Konstanten kommen aus DENSELBEN
    //       Config-Zahlen `PORTAL_RENDER_CONFIG.lod` d0/d1/fade/fade0),
    //   (2) AnazhRealms TSL-Builder (`_lodCrossfadeMaskNode` mappt symbolisch auf DIESE Formeln),
    //   (3) die Node-Linse (`scripts/diag-foundry-crossfade.cjs` evaluiert DIESE Funktion gegen
    //       die per Regex aus foundry-core.js geparsten GLSL-Konstanten — die Drift-Wand).
    // KEINE eigene Konstante: `cfg` trägt d0/d1/fade/fade0 als PARAMETER (dieselben Zahlen, die
    // in AnazhRealm als LOD_DISTANCES.thresh01/thresh12/fade/fade0 leben — beide Schreibweisen
    // werden gelesen).
    //
    // Interleaved-Gradient-Noise (Jimenez) — BYTE-GENAU die foundry-core-`_dh`-Koeffizienten:
    //   _dh = fract(52.9829189 · fract(x·0.06711056 + y·0.00583715) + uDitherT)
    function lodDitherIGN(x, y, t) {
        const fr = (v) => v - Math.floor(v);
        return fr(52.9829189 * fr(x * 0.06711056 + y * 0.00583715) + (t || 0));
    }
    // Die Masken-Entscheidung EINER Stufe an EINEM Fragment (dist, ditherWert → keep/discard).
    //   dist     = Skelett-Wahrnehmungs-Distanz (GLSL vLodD = camDist·min(uLodRef/(aH0·s),1)),
    //   distLeaf = Blatt-Distanz (GLSL vLodDL, aH0L-Metrik; Default = dist — Rinde: aH0L==aH0),
    //   ditherVal = der IGN-Wert des Fragments (lodDitherIGN),
    //   cfg      = { d0, d1, fade, fade0 } (== thresh01/thresh12/fade/fade0),
    //   lod      = 0 (Stufe L0, Studio aLodLevel 1) · 1 (Stufe L1, aLodLevel 2) · 2 (Impostor/fin),
    //   isFoliage = Laub (überlappende Rampen, FIX v37) vs. Rinde (exakte Partition — die L0/L1-
    //               Zylinder liegen deckungsgleich, Union hieße Z-Fighting auf jedem Stamm).
    // Rückgabe { keep, f0, f1, f1o }: keep true = das Fragment bleibt (GLSL: kein discard).
    function lodCrossfadeMask(dist, ditherVal, cfg, lod, isFoliage, distLeaf) {
        const c01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
        const d0 = cfg && cfg.d0 !== undefined ? cfg.d0 : cfg ? cfg.thresh01 : NaN;
        const d1 = cfg && cfg.d1 !== undefined ? cfg.d1 : cfg ? cfg.thresh12 : NaN;
        const fade = cfg ? cfg.fade : NaN;
        const fade0 = cfg ? cfg.fade0 : NaN;
        const dL = typeof distLeaf === "number" ? distLeaf : dist;
        // GLSL: _f1 = clamp((vLodD −(LOD_D1−LOD_FADE))/LOD_FADE, 0, 1)  — das L1→L2-Band,
        //       _f0 = clamp((vLodDL−(LOD_D0−LOD_FADE0))/LOD_FADE0, 0, 1) — das L0→L1-Band,
        //       _f1o = clamp(_f1·2 − 1, 0, 1) — die VERZÖGERTE Fern-Ausblendung (obere Bandhälfte;
        //       das Billboard blendet in der unteren Hälfte ein → Union, fight-frei da tiefen-versetzt).
        const f1 = c01((dist - (d1 - fade)) / fade);
        const f0 = c01((dL - (d0 - fade0)) / fade0);
        const f1o = c01(f1 * 2.0 - 1.0);
        let keep;
        if (lod >= 2) {
            // Impostor-EINblendung (phytogenesis _impMat: fin = clamp((vCD−(uD1−uFade))/uFade,0,1);
            // discard wenn max(min(fin·2,1), vOcc) < _dh — vOcc (Vorbake-Okklusion) hier 0):
            keep = Math.min(f1 * 2.0, 1.0) >= ditherVal;
        } else if (lod <= 0) {
            // Stufe L0 (GLSL vLod<1.5): Laub discard wenn clamp(2f0−1)≥dh (weicht erst in der
            // OBEREN Bandhälfte — FIX v37) · Rinde discard wenn f0≥dh (volle Rampe = Partition).
            keep = isFoliage ? c01(f0 * 2.0 - 1.0) < ditherVal : f0 < ditherVal;
        } else {
            // Stufe L1 (GLSL else): Laub-EINblendung via min(2f0,1) (discard wenn <dh, bei Band-
            // mitte VOLL da) · Rinde exakt komplementär (discard wenn f0<dh → keepL0 XOR keepL1);
            // Fern-Ausblendung beider via f1o (discard wenn f1o≥dh).
            const fadeIn = isFoliage ? Math.min(f0 * 2.0, 1.0) >= ditherVal : f0 >= ditherVal;
            keep = fadeIn && f1o < ditherVal;
        }
        return { keep: keep, f0: f0, f1: f1, f1o: f1o };
    }

    // ===================== DIE KARTE (W6): der Codec des EINEN Karten-Atlas — rein, THREE-frei =====================
    // Die Fernstufe einer Art ist EINE Schicht im Array-Atlas des Hosts: die V Ansichten VERTIKAL gestapelt, wie der
    // Welt-Renderer sie backt (S2, `_karteWeltBacken`: Zeile 0 oben). Die GPU-Ablage des Hosts (`KARTE_RECHNER_WGSL`: Mips,
    // BC1/BC5) rechnet DIESES Gesetz, `impostorMips` ist es auf der CPU (die Linse liest es; die Kodierung der Transport-
    // Schale fiel mit S2 — `karteKodiere` las niemand mehr):
    //   schwelle      Alpha-Schwelle: Binarisierung der Karte, Mip-Deckung und der alphaTest der Welt — dort, wo der Filter der
    //                 Welt (bilinear, zwei Stufen trilinear gemischt) deckt, was Stufe 0 deckt (Castaño 2010, an der Schwelle
    //                 statt an der Alpha gemessen; gate:streu-wahrheit „am Schirm", die Scheibe: 0,34 → 1,20 · 0,42 → 1,01 ·
    //                 0,45 → 0,995 · 0,5 → 0,95). 0,34 dehnte jeden Rand des Saums und vereinte die Muster zweier Stufen: die
    //                 Karte deckte am Schirm 1,06–1,16 ihrer Stufe 0 (CPU-Zwilling, Tafel-Größen, Strauch · Birke · Eiche ·
    //                 Fichte · Tanne 1,13 · 1,16 · 1,16 · 1,13 · 1,06; bei 0,45 1,05 · 1,08 · 1,08 · 1,01 · 0,97; bei 0,5
    //                 1,00 · 0,97 · 0,97 · 0,93 · 0,94, aber an ½ verliert die Mischung ihre Teil-Ränder — Löcher im Kern der
    //                 Birke 3,4 → 9,6 %) — die Wiese stand dunkler, die Lücken zum Licht zu (w24-strauch-saum, Koordinator 08.11.:
    //                 bild:wiese@0.5 Kronen-Mitte 48,7 → 45,5)
    //   normalTeiler  die Welt-Normale liegt auf 1/normalTeiler der Albedo-Auflösung (weiche Licht-Modulation fern):
    //                 die Ablage mittelt die volle Normale der Bühne als Vektor (KARTE_RECHNER_WGSL normalK) und beginnt dort
    //   minSeite      die Mip-Kette endet, bevor eine Ansicht unter 4 px fällt (BC-Block, keine Ansichten-Mischung)
    //   minOpak       die NICHT-LEERE-WAND: eine Karte mit weniger opaken Stufe-0-Texeln ist ein Bäcker-Fehler (Clear-
    //                 Pixel) — sie reist nie auf die Platte und wird nie Schicht
    // Gespeichert wird die Karte VORMULTIPLIZIERT (transparent = 0,0,0,0; BC1 kann es nicht anders), die Welt teilt
    // das gefilterte rgb durch alpha — kein dunkler Saum, auf keiner Mip-Stufe.
    // DER FARBRAUM: der Studio-Bäcker (r128) rendert in ein Render-Target ohne Kodierung — seine Albedo-Bytes sind
    // LINEAR. Die Schicht trägt sRGB (bc1-rgba-unorm-srgb / rgba8unorm-srgb, die GPU dekodiert): der Codec mittelt
    // jede Mip-Stufe LINEAR und kodiert erst beim Schreiben. Befund Blick-Tour 04.10.: der Host las die linearen
    // Bytes als sRGB — Eichen-Laub 0,12 → 0,013 linear, die Fernkrone stand SCHWARZ und im Dunst grau.
    //   lichtTeiler   die Sonnen-Sicht der Krone (A7, das Alpha der Studio-Normale) liegt auf 1/lichtTeiler der Albedo-
    //                 Auflösung als rgba8 (das lineare Feld der Sicht über die Richtung, w14), Stufe 0 (die GPU
    //                 zieht die Mips) — ein weiches Licht-Feld der Krone
    //   saum          die Stärke des Saums im Wahl-Schlüssel JEDER Stufe (`karteSaumSchluessel`): so weit verschiebt das
    //                 Muster die geglättete Deckung eines Texels an der Höhenlinie g = ½ (der Hub fällt mit 4 g (1 − g) zum Kern
    //                 und ins Leere) — 1,8 (w28-laub-deckung; Modell, kante Stufe 0 / 1 bei 1,2 · 1,8 · 2,4 · 3,2: Scheibe Laub
    //                 0,252 / 0,153 · 0,114 / 0,105 · 0,092 / 0,111 · 0,106 / 0,139, Nadel 0,141 / 0,076 · 0,104 / 0,125 · 0,114 /
    //                 0,187 · 0,156 / 0,254; Kegel Laub 0,258 / 0,191 · 0,144 / 0,093 · 0,118 / 0,072 · 0,136 / 0,093). Bis w28 8,4
    //                 am eigenen Ort ohne Bindung: das Muster führte, das Band grenzte
    //                 (Radeon, Tafel-Pose, w24-strauch-saum: strauch bei 2,4 / 3,2 / 4 / 4,8 / 6 / 7,2 / 8,4 / 9,6 0,249 / 0,238 /
    //                 0,234 / 0,229 / 0,216 / 0,212 / 0,211 / 0,212 — sie sättigt; GTX bei 6 ein Raster am Strauch, zweiton 0,0025)
    //   saumZelle     die Zelle des Musters in Schritten der Stufe (`saumWeite`), gemessen an der gröberen Achse des Texels: die
    //                 Lappen und Buchten, die die Stufe tragen kann, ohne zu dithern (Radeon, Tafel-Pose, main 03300ec8: die Zelle aus
    //                 der Blattgröße maß beim Strauch 55, bei Birke und Eiche 21 Stufe-0-Texel — ein Wellen-Hang statt eines
    //                 Saums, laub-kante strauch 0,4023, birke 0,3293)
    //   saumBand      die Glättung des Bands in binomialen 3×3-Gängen (8: der 17 × 17-Kern, Binomial 16 / 65536), der Rand der
    //                 Ansicht leer — der Rahmen ist nie der Umriss (an der Scheibe, Kohärenz 0,944: Zelle 6 / Band 4 / Stärke
    //                 1,6 franste Stufe 0 auf 0,81 — zu zahm; Radeon 9f4459c3 mit 8 / 6 / 2,4 / 0,05: birke 0,2246, strauch
    //                 0,3317; im CPU-Modell der Tafel-Abstände trägt 6 / 8 die Birke von 0,38 auf 0,22, den Strauch nah auf 0,18)
    //   saumMin       die geglättete Deckung, ab der ein Texel im Band wählbar ist (kein Fleck, der ohne Krone schwebt; 0,01
    //                 trug am Strauch ein Raster, zweiton 0,0011)
    //   saumWeite     der Schritt des Saums in Texeln der gröberen Achse (`saumSchritt`): Band UND Zelle messen in ihm. Die Welt
    //                 liest jede verkleinerte Stufe mit einem Texel der gröberen Achse je Pixel (anisotrop), ihr Laub-Versatz
    //                 und die zeitliche Auflösung decken drei Pixel, die Linse glättet mit σ 2 px — ein Saum im Maß EINES
    //                 Texels (Zelle 6, Band σ 2) stand am Schirm als 6-px-Welle und las gerade (w24-strauch-saum: der
    //                 Strauch der Tafel steht 17–25 px hoch, verkleinert auf Stufe 1–3, Bäume vergrößert auf Stufe 0)
    // DIE TAFEL-POSE mit 2,4 / 6 / 8 / 0,05 (laub-kante je Art, main ef667956 → c61e3a9b, Radeon 890M, je zwei Läufe ±0,0007):
    // birke 0,2721 → 0,1889 · eiche 0,2044 → 0,1553 · fichte 0,2122 → 0,1575 · tanne 0,2232 → 0,1770 · strauch 0,3911 → 0,3536
    // (GTX 1060 vorher: birke 0,3324 · eiche 0,2373 · tanne 0,2226 · fichte 0,2122 · strauch 0,4076). Der Strauch steht als
    // Band unter fremdem Laub auf dem Weg: 72 % seines gezählten Rands ist seine Sohle, ohne sie 0,337 (die Flanken).
    // DER STRAUCH (w24-strauch-saum): seine Sohle war Laub im Grund (foundry-core S7 galt nur der Baum-L0: die Karte schnitt
    // Karten bis 27 % seiner Höhe unter y = 0 als Gerade), seine Flanken der Saum im Maß eines Texels (`saumWeite`). Mit 8,4 /
    // 2,5 / 8 / 0,02 / 3 (laub-kante, Tafel-Pose): Radeon c61e3a9b → 9adc557b birke 0,1887 → 0,1688 · eiche 0,1556 → 0,1438 ·
    // fichte 0,1575 → 0,1500 · tanne 0,1775 → 0,1612 · strauch 0,3515 → 0,2109; GTX 41d69a4f (der w23-Saum in derselben Welt
    // → dieser) birke 0,2056 → 0,1753 · eiche 0,1788 → 0,1417 · fichte 0,1474 → 0,1470 · tanne 0,1691 → 0,1636 · strauch
    // 0,3242 → 0,2083.
    //   lappen        DIE LAPPEN DER GLATTEN KETTE (w26-eiche-kante, lod.K1#1): die Zelle des Laub-Musters (`karteSaumMuster`, 1 − F1)
    //                 in Stufe-0-Texeln, dieselbe in jeder Stufe — ab der Stufe, auf der das Blatt des Baum-Zweigs unter zwei
    //                 Texel fällt (`lappenAb`, ZWEIG_BLATT.laenge), bis die Lappen-Zelle unter einen BC-Block fällt (`minSeite`:
    //                 Stufen 3 und 4), trägt die geglättete Deckung des Blatt-Atlas den Faktor 2^(lappenHub · (Muster − ½)) (`impostorMips`
    //                 glatt) — die Wahl folgt dem Muster, die Alpha der Lücke bleibt über 0 (die Farbe liest zwei Oktaven über der
    //                 Deckung, BLATT_FARBE_OKTAVE: ein linearer Faktor mit Lücken bei 0 trug gate:pflanzen-nah Farb-Korn bc 0,0165 →
    //                 0,0370 > 0,0358, die Lappen auf Stufe 5 die BC3-Fracht der Weide auf 16 px 3 % zu dunkel). Bis hier schmolz jede
    //                 Laub-Karte der L1 ab Stufe 3 zu ihrer Hülle (Stufe 4 ein Klecks, das „Riesenblatt" von K58 am Baum-Zweig), die
    //                 Krone aus 147 Klecksen trug runde Bögen: Radeon, Spielgang der Station, f:eiche:L1 0,3261. Kronen-Modell (147
    //                 Karten, Test an ½, kante je λ 2–4, die schlechteste): Zelle 0 · 1 · 2 · 3 main 0,243 · 0,208 · 0,202 · 0,160 →
    //                 0,175 · 0,208 (λ 2, unberührt) · 0,168 · 0,163 (Zelle 48: Zelle 0 0,210; ab Stufe 2: λ 2 0,150 → 0,201)
    //   saumGestalt   DER RAND DER GESTALT (w28-karte-stamm, `karteSaumGestalt`): die Kohärenz des eigenen Umrisses, bis zu der
    //                 die Stufe ihre eigene Deckung wählt (w = 1), und die, ab der sie den Saum erfindet (w = 0)
    //   saumEigen     die Glättung der eigenen Deckung in binomialen 3×3-Gängen (`karteSaumEigen`; 8: σ 2 Texel, das Maß der Linse)
    //   saumTensor    der Schritt des Tensor-Kerns in Texeln der gröberen Achse (`karteSaumGestalt`: der binomiale Kern des Bands,
    //                 σ 2 Schritte — 2,5: σ 5 Texel, das Fenster der Linse)
    var KARTEN_GESETZ = {
        schwelle: 0.45,
        normalTeiler: 2,
        minSeite: 4,
        minOpak: 64,
        glaette: 4,
        glaetteBis: 2,
        lichtTeiler: 4,
        saum: 1.8,
        saumZelle: 2.5,
        saumBand: 8,
        saumMin: 0.02,
        saumWeite: 3,
        lappen: 64,
        lappenHub: 8.4,
        saumGestalt: [0.15, 0.3],
        saumEigen: 8,
        saumTensor: 2.5,
    };
    // linear (0..1) → sRGB-Byte, und die Tabelle der 256 linearen Eingangs-Bytes
    function linZuSrgb8(x) {
        const v = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
        return Math.max(0, Math.min(255, Math.round(v * 255)));
    }
    const SRGB_AUS_LIN8 = new Uint8Array(256);
    for (let i = 0; i < 256; i++) SRGB_AUS_LIN8[i] = linZuSrgb8(i / 255);
    // und zurück: sRGB-Byte → linear (0..1) — die Vormultiplikation der Blatt-Atlas-Fracht (`blattAtlasFracht`)
    const LIN_AUS_SRGB8 = new Float64Array(256);
    for (let i = 0; i < 256; i++) {
        const v = i / 255;
        LIN_AUS_SRGB8[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }

    // Die Mip-Stufen einer Schicht (w × hAnsicht·V): solange Breite UND Ansichts-Höhe ≥ minSeite bleiben.
    function karteMipZahl(w, hAnsicht) {
        let n = 0;
        while (w >> n >= KARTEN_GESETZ.minSeite && hAnsicht >> n >= KARTEN_GESETZ.minSeite) n++;
        return Math.max(1, n);
    }

    // Die Glätte-Gänge der deckungstreuen Mip-Stufe k — die Mips ohne Saum (die glatte Kette des Blatt-Atlas). Die Karte mit
    // Saum liest sie nicht mehr: bis w28-karte-stamm glättete sie damit ihren Stamm, im Kern und in der GPU-Ablage des Hosts
    function karteGlaetteGaenge(k) {
        return k <= KARTEN_GESETZ.glaetteBis ? KARTEN_GESETZ.glaette : 1;
    }

    // DIE HEBUNGS-RINGE EINER SCHICHT (lod.K3, die Atlas-Diät): die Blick-Hebungen des Rezepts (foundry-core
    // PORTAL_RENDER_CONFIG.impostor.hebungen, Grad, aufsteigend, die 0° genau einmal) liegen als Bänder untereinander — der
    // Ring 0° in voller Zelle (cw × ch, eine Ansicht je Zeile), jeder andere in 1/teiler je Achse (bei 2 ¼ der Zellfläche,
    // zwei Ansichten je Zeile). Die Ansicht a des Rings i liegt bei x = (a mod t)·cw/t, y = y_i + ⌊a/t⌋·ch/t. Rückgabe
    // { ringe: [{ hebung, teiler, y, h }], hoehe, zelle: [Breite, Höhe] der kleinsten Ansicht } — null bei Maß-Bruch.
    function karteRinge(V, cw, ch, hebungen, teiler) {
        const hb = Array.isArray(hebungen) && hebungen.length ? hebungen : [0];
        const t = teiler == null ? 1 : teiler;
        if (!(Number.isInteger(t) && t >= 1 && V % t === 0 && cw % t === 0 && ch % t === 0)) return null;
        if (hb.filter((e) => e === 0).length !== 1) return null;
        if (hb.some((e, i) => !(e > -90 && e < 90) || (i > 0 && !(e > hb[i - 1])))) return null;
        const ringe = [];
        let y = 0;
        for (const e of hb) {
            const ti = e === 0 ? 1 : t;
            ringe.push({ hebung: e, teiler: ti, y: y, h: (V / ti) * (ch / ti) });
            y += (V / ti) * (ch / ti);
        }
        return { ringe: ringe, hoehe: y, zelle: hb.length > 1 ? [cw / t, ch / t] : [cw, ch] };
    }

    // DER SAUM DER KARTE (w4-laub-saum, lod.K1): die Stufe wählte ihre deckenden Texel nach der GEGLÄTTETEN Deckung — der
    // Umriss lief als Höhenlinie einer verwischten Krone, eine Hülle statt eines Saums (laub-kante: fimp:atlas:L2 0,2635 > 0,22).
    // DER SAUM AUF JEDER STUFE (w23-karte-l2, lod.K1#1): danach wählte die Stufe über dem Kronen-Fuß nach der Deckung ihres
    // Fußabdrucks, das Muster der Art (Zelle aus ihrer Blattgröße) brach nur den Gleichstand — es verschob den Umriss um kaum ein
    // Texel, die Zelle maß beim Strauch 55, bei Birke und Eiche 21 Stufe-0-Texel (ein Wellen-Hang statt eines Saums), isotrop
    // im Texel, wo das Texel 1,5- bis 3,5-mal so breit wie hoch steht, und die Stufe 0, die nah gelesen wird, trug keinen:
    // Laibe mit glatter Kuppel und gerader Sohle (Radeon, Tafel-Pose, main 03300ec8: strauch 0,4023, birke 0,3293, eiche 0,2264,
    // tanne 0,2219). Jetzt trägt JEDE Stufe den Saum (`karteSaumSchluessel`) in der Zelle der Stufe und die Art nur, was ihr
    // gehört: Laub (runde Lappen 1 − F1) oder Nadel (Grate F2 − F1). Rückgabe { nadel } oder null (keine Krone). Leser:
    // `karteSaumRinge`.
    function karteSaum(P) {
        return P && P.leafSize > 0 ? { nadel: P.conifer === true } : null;
    }
    // DER SAUM JE HEBUNGS-RING (w4-laub-saum, 31.10.): der Saum der Art (`karteSaum`) im Bild JEDES Rings der Schicht
    // (`karteRinge`) — seine Halbhöhe (`karteRingHalbe`, dieselbe Formel liest die Bühne) — mit dem SEITENMASS seiner Texel
    // (Breite durch Höhe im Rahmen: 2·halfW/(cw/τ) gegen 2·hh/(ch/τ); das Muster misst an der gröberen Achse) und seinem
    // Kronen-Fuß: die Stufe-0-Zeile des tiefsten Laubs im Bild der Bühnen-Kamera aus der Hebung e (Zeile 0 oben),
    // v = (y − halfH)·cos e − z·sin e über jede Peilung (|z| bis zum Radius R der Laub-Hülle). Unter dem Fuß steht der Stamm.
    // `laub` { minY, R } im Maß des Rahmens (halfH, halfW); Rückgabe { nadel, ringe: [{ seite, fuss }] } in der Reihe der
    // Ringe, oder null (keine Krone). Leser: der Wirt (`_karteSaumVon` → die GPU-Ablage, `saumK`) und `impostorMips` (opt.saum).
    function karteSaumRinge(P, halfH, halfW, laub, ringe, cw, ch) {
        const s0 = karteSaum(P);
        if (!s0 || !laub || !Array.isArray(ringe)) return null;
        return {
            nadel: s0.nadel,
            ringe: ringe.map((ring) => {
                const e = (ring.hebung * Math.PI) / 180;
                const hh = karteRingHalbe(WIND_ZAHLEN, halfH, halfW, e);
                const chR = ch / ring.teiler;
                const v = (laub.minY - halfH) * Math.cos(e) - laub.R * Math.abs(Math.sin(e));
                return { seite: (halfW * ch) / (hh * cw), fuss: ((hh - v) / (2 * hh)) * chR };
            }),
        };
    }
    // DER SCHLÜSSEL DER WAHL EINER STUFE k (w23-karte-l2) — EIN Gesetz für jede Art und jede Stufe, die GPU-Ablage rechnet es
    // (KARTE_RECHNER_WGSL saumK): `c` die Deckung jedes Texels einer Ansicht (w × h, Stufe 0 binär, sonst der Anteil seines
    // Fußabdrucks), `saum` { seite, fuss, nadel } ihres Rings.
    //   über dem Kronen-Fuß das BAND: g = c im binomialen Kern (`KARTEN_GESETZ.saumBand` Gänge, der Rand der Ansicht leer — der
    //     Rahmen ist nie der Umriss: die Sohle des Strauchs franst wie seine Kuppel); wählbar ab g ≥ saumMin, der Schlüssel
    //     g + saum · (Muster − ½) — ein Texel mit eigener Deckung immer (die Karte verschwindet nie, auch wo das Band über ihre
    //     Ansicht reicht), das Muster in der Zelle saumZelle · 2^k; ganz Gedecktes (g = 1) liegt 2 · saum darüber und
    //     bleibt (Lappen und Buchten nur im Band, nie ein Loch im Kern).
    //     DAS MUSTER AN DER DECKUNG (w28-laub-deckung, lod.K1): bis hier las das Texel das Muster am eigenen Ort, und es führte
    //     (saum 8,4 über einem Band von 0,02 bis 1): gewählt war jede Muster-Kuppe im Band, bis 24 Texel vor der Krone —
    //     Scheiben ohne Ast vor dem Himmel, und die Kante las ihren Zerfall als Saum. Jetzt hängt beides an der Deckung:
    //     (1) DER ORT — das Texel liest das Muster an der Höhenlinie g = ½, zu der die Deckung es zieht: längs ihres Gefälles
    //     (das erste Moment des Bands `karteSaumBand` moment 1 / 2, die Richtung zur Masse) um seinen Abstand σ · probit(g) (σ
    //     des binomialen Kerns √(saumBand / 2) Schritte, probit als ln(g / (1 − g)) / 1,702). Längs des Gefälles steht das
    //     Muster, die Wahl ist dort eine Schwelle der Deckung: wer gewählt ist, hängt über sie an der Krone — Zungen und
    //     Buchten quer zum Umriss an jeder Gestalt (ein Strahl aus der Kronen-Mitte trug die Scheibe, am Kegel der Fichte lief er
    //     längs der Flanke: Radeon, Tafel-Pose / Spielgang, fimp:fichte:L2 0,232 / 0,251, tanne 0,230 / 0,228).
    //     (2) DER HUB — saum · 4 g (1 − g) · (Muster − ½): voll an der Höhenlinie, null im Kern und im Leeren.
    //     Modell 128 × 256, Stufe 0 / 1, freie Inseln mit ihrem Anteil und kante, altes Gesetz → dieses: Scheibe Laub 8 / 4 mit
    //     0,024 / 0,052 → 1 / 0 mit 0,0004 / 0, kante 0,125 / 0,087 → 0,114 / 0,105 · Nadel 48 / 16 mit 0,105 / 0,124 → 2 / 0 mit
    //     0,0004 / 0, kante 0,104 / 0,070 → 0,104 / 0,125 · Kegel (40 breit, 210 hoch) Laub 17 / 29 mit 0,104 / 0,711 → 2 / 0 mit
    //     0,0006 / 0, kante 0,119 / 0,079 → 0,144 / 0,093 · Nadel 68 / 30 mit 0,125 / 0,426 → 7 / 6 mit 0,0047 / 0,088 (der Kegel
    //     der Stufe 1 ist schmaler als das Band: er reiht Büschel). Band und Zelle messen IN DER WELT, in Texeln der gröberen Achse
    //     (`saumSchritt`): beim Strauch (das Texel 3,5-mal so breit wie hoch) schritt das Muster sonst in der feinen Achse, seine
    //     Lappen standen 3,5-mal kleiner als die der Bäume, und die Messung sah sie nicht (Radeon 5c26df02: strauch 0,3909 →
    //     0,3919, die Bäume 0,17–0,21)
    //   unter ihm der STAMM (w28-karte-stamm): JEDE Stufe wählt ihn ZEILENWEISE MASSENTREU — je Zeile der Ansicht so viele
    //     Texel, wie die Deckung der Zeile trägt (round(Σ c)), die deckendsten zuerst, der Gleichstand nach der Lage; ein
    //     gewähltes trägt 3 + c: über jedem Schlüssel des Bands (≤ 1 + saum / 2), unter dem ganz Gedeckten (1 + 2 · saum),
    //     reicht M nicht, fällt zuerst, was am wenigsten deckt. Stufe 0 bleibt, wie sie backt (c = 1: jedes deckende Texel, 4).
    //     Bis hier trug der Stamm ab Stufe 1 seine GEGLÄTTETE Deckung (vier binomiale Gänge: ein Stamm von ein, zwei Texeln
    //     liest ≤ ½) in dieselbe Sortierung wie das Band, dessen Grenze um g = ½ liegt — er unterlag ganz, seine Masse fiel
    //     der Krone zu, die Krone schwebte (Abzug der Bühne, Radeon, Ring 0°, 8 Peilungen — Buche: Stufe 1 / 2 hielt 3 % /
    //     0 % seiner Masse, 321 von 328 Zeilen gerissen; jetzt 124 % / 129 % ohne Riss, bei gleichem M, Stufe 0 Byte für
    //     Byte wie zuvor; Fichte 55 % / 0 % → 104 % / 190 %. Über 100 %: die Zeile rundet auf ganze Texel).
    // Gewählt werden je Ansicht die M größten Schlüssel (M wie Stufe 0 deckt, deckungstreu); 0 heißt nie.
    // Der Schritt je Achse in feinen Texeln für EIN Texel der gröberen Achse (seite = Breite durch Höhe des Texels)
    function saumSchritt(seite) {
        const w = KARTEN_GESETZ.saumWeite;
        return [w * Math.max(1 / seite, 1), w * Math.max(seite, 1)];
    }
    // `moment` 1 / 2: das erste Moment des Kerns längs x / y in Schritten — die Richtung zur Masse, das Gefälle der Deckung
    function karteSaumBand(c, w, h, schritt, moment) {
        const n = 2 * KARTEN_GESETZ.saumBand,
            B = [1];
        for (let j = 0; j < n; j++) B.push((B[j] * (n - j)) / (j + 1));
        const s = B.reduce((a, b) => a + b, 0);
        const lauf = (q, schritt, laenge, wo, weit, arm) => {
            const out = new Float64Array(q.length);
            for (let i = 0; i < q.length; i++) {
                const a = wo(i);
                let v = 0;
                for (let j = 0; j <= n; j++) {
                    const t = a + Math.round((j - n / 2) * weit);
                    if (t >= 0 && t < laenge) v += B[j] * (arm ? j - n / 2 : 1) * q[i + (t - a) * schritt];
                }
                out[i] = v / s;
            }
            return out;
        };
        const zeilen = lauf(c, 1, w, (i) => i % w, schritt[0], moment === 1);
        return lauf(zeilen, w, h, (i) => (i / w) | 0, schritt[1], moment === 2);
    }
    //     (3) DER RAND DER GESTALT (w28-karte-stamm): erfunden wird nur, was die Gestalt im Maß der Karte nicht
    //     trägt. Je Texel die Geradheit des EIGENEN Umrisses im Band — die Kohärenz des Struktur-Tensors der eigenen Deckung im
    //     Maß der Linse (klassenMasse kante: die Maske im Gauß σ 2 px, der Tensor im Fenster 17 px; hier `karteSaumEigen`: c in acht
    //     binomialen 3×3-Gängen, σ 2 Texel, der Tensor im binomialen Kern σ 5 Texel der gröberen Achse) —, daraus das Gewicht der
    //     Gestalt w = 1 bei Kohärenz ≤ saumGestalt[0], 0 ab saumGestalt[1]: der Schlüssel g + w · (c̃ − g) + (1 − w) · Hub ·
    //     (Muster − ½). Wo die Gestalt fransig ist, wählt die Stufe ihre eigene Deckung (keine Verlegung, kein erfundener Lappen);
    //     wo sie gerade ist (die Scheibe, ein glatter Laib), wählt sie wie (1)/(2). Bis hier las der Schlüssel im Band nur das
    //     verwischte g, die eigene Deckung brach den Gleichstand (1e-6 · c): an der echten Fichte verlegte Stufe 0 29 % ihrer
    //     Fläche, obwohl ihr eigener Umriss 0,21 las (Befund im Zweig w28-samen-karten-stufe, Ordner samen/karten-stufe). Die
    //     GPU-Ablage rechnet dasselbe (KARTE_RECHNER_WGSL `eigenK` die Gänge, `gestaltW` das Gewicht in `saumK`; die Zahlen reicht
    //     `_karteSaumVon`): der Rand der Ansicht geklemmt, das Gefälle auf ihrem Rahmen 0, der Abgriff des Kerns bei ⌊d · Schritt + ½⌋.
    function karteSaumEigen(c, w, h) {
        let a = Float64Array.from(c);
        const b = new Float64Array(w * h);
        for (let gang = 0; gang < KARTEN_GESETZ.saumEigen; gang++) {
            mipGlaette(a, b, w, h, 0, w, 0, h);
            a = Float64Array.from(b);
        }
        return a;
    }
    function karteSaumGestalt(e, w, h, seite) {
        const t = KARTEN_GESETZ.saumTensor,
            st = [t * Math.max(1 / seite, 1), t * Math.max(seite, 1)];
        const gx = new Float64Array(w * h),
            gy = new Float64Array(w * h);
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                gx[i] = x > 0 && x < w - 1 ? (e[i + 1] - e[i - 1]) / 2 : 0;
                gy[i] = y > 0 && y < h - 1 ? (e[i + w] - e[i - w]) / 2 : 0;
            }
        const jxx = karteSaumBand(
                gx.map((v) => v * v),
                w,
                h,
                st
            ),
            jyy = karteSaumBand(
                gy.map((v) => v * v),
                w,
                h,
                st
            ),
            jxy = karteSaumBand(
                gx.map((v, i) => v * gy[i]),
                w,
                h,
                st
            ),
            [k0, k1] = KARTEN_GESETZ.saumGestalt,
            out = new Float64Array(w * h);
        for (let i = 0; i < w * h; i++) {
            const tr = jxx[i] + jyy[i],
                koh = tr > 1e-12 ? ((jxx[i] - jyy[i]) ** 2 + 4 * jxy[i] * jxy[i]) / (tr * tr) : 1;
            out[i] = Math.min(1, Math.max(0, (k1 - koh) / (k1 - k0)));
        }
        return out;
    }
    function karteSaumSchluessel(c, w, h, k, saum) {
        const G = KARTEN_GESETZ,
            st = saumSchritt(saum.seite),
            g = karteSaumBand(c, w, h, st),
            f = 1 << k,
            zx = karteSaumBand(c, w, h, st, 1),
            zy = karteSaumBand(c, w, h, st, 2),
            sigma = Math.sqrt(G.saumBand / 2),
            eigen = karteSaumEigen(c, w, h),
            gestalt = karteSaumGestalt(eigen, w, h, saum.seite),
            key = new Float64Array(w * h);
        for (let i = 0; i < w * h; i++) {
            const X = ((i % w) + 0.5) * f,
                Y = (((i / w) | 0) + 0.5) * f;
            if (Y > saum.fuss) {
                // DER STAMM, zeilenweise massentreu: die Deckung der Zeile und der Rang des Texels in ihr
                if (c[i] > 0) {
                    const z0 = i - (i % w);
                    let summe = 0,
                        vor = 0;
                    for (let x = 0; x < w; x++) {
                        const q = c[z0 + x];
                        summe += q;
                        if (q > c[i] || (q === c[i] && z0 + x < i)) vor++;
                    }
                    key[i] = vor < Math.round(summe) ? 3 + c[i] : 0;
                }
            } else if (g[i] >= G.saumMin || c[i] > 0) {
                const gg = Math.min(0.999, Math.max(0.001, g[i])),
                    zug = (-sigma * f * Math.log(gg / (1 - gg))) / 1.702 / Math.max(1e-6, Math.hypot(zx[i], zy[i])),
                    hub = G.saum * 4 * gg * (1 - gg),
                    m = karteSaumMuster(X / st[0] + zx[i] * zug, Y / st[1] + zy[i] * zug, G.saumZelle * f, saum.nadel),
                    wg = gestalt[i];
                key[i] = Math.max(
                    1e-9,
                    g[i] + wg * (eigen[i] - g[i]) + (g[i] >= 1 ? 2 * G.saum : 0) + (1 - wg) * hub * (m - 0.5)
                );
            }
            if (key[i] > 0) key[i] += 1e-6 * c[i];
        }
        return key;
    }
    // Die Wahl: die M größten Schlüssel über 0, der Gleichstand nach der Lage in der Ansicht (die GPU-Ablage, grenzeK)
    function saumWahl(key, M) {
        const wahl = new Uint8Array(key.length),
            s = Float64Array.from(key).sort();
        M = Math.min(M, key.filter((x) => x > 0).length);
        if (M <= 0) return wahl;
        const grenze = s[key.length - M];
        let gleich = M;
        for (const x of key) if (x > grenze) gleich--;
        for (let i = 0; i < key.length; i++) wahl[i] = key[i] > grenze || (key[i] === grenze && gleich-- > 0) ? 1 : 0;
        return wahl;
    }
    // Der Hash des Saums (u32 — die GPU-Ablage rechnet ihn bitgleich)
    function saumHash(ix, iy, s) {
        let h = Math.imul(ix, 0x27d4eb2d) ^ Math.imul(iy, 0x165667b1) ^ Math.imul(s, 0x9e3779b9);
        h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    // Das Muster des Saums an (X, Y) — Stufe-0-Texel der Ansicht, Zelle e — in 0..1: Laub 1 − F1, Nadel (F2 − F1) · 1,5
    function karteSaumMuster(X, Y, e, nadel) {
        const x = X / e,
            y = Y / e,
            x0 = Math.floor(x),
            y0 = Math.floor(y);
        let f1 = 9,
            f2 = 9;
        for (let j = -1; j <= 1; j++)
            for (let i = -1; i <= 1; i++) {
                const d = Math.hypot(
                    x0 + i + saumHash(x0 + i, y0 + j, 1) - x,
                    y0 + j + saumHash(x0 + i, y0 + j, 8) - y
                );
                if (d < f1) {
                    f2 = f1;
                    f1 = d;
                } else if (d < f2) f2 = d;
            }
        return nadel ? Math.min(1, (f2 - f1) * 1.5) : Math.max(0, 1 - f1);
    }

    // Die Maße EINER Schicht je Format — Host (Array-Textur, Offsets) und Schale (Kodierung) rechnen damit:
    //   "bc"    Albedo BC1 (8 B je 4×4) mit voller Mip-Kette · Normale BC5 (16 B je 4×4) auf 1/normalTeiler · die Tiefe je
    //           Texel (`karteTiefe`) BC4 (8 B je 4×4) im Maß und mit der Kette der Normale
    //   "rgba8" Albedo rgba8 Stufe 0 · Normale rg8 Stufe 0 (die GPU zieht die Mips; ohne BC-Feature) — die Tiefe reist dort im
    //           vierten Kanal der Normale (kein eigenes Ziel)
    // `R` (karteRinge): die Schicht trägt die Hebungs-Ringe — ihre Höhe ist die der Bänder, die Mip-Kette endet an der
    // kleinsten Ansicht; ohne R die eine waagrechte Reihe (V Ansichten in voller Zelle).
    // GLIED Ankunft/Schlange — Funkhouser & Séquin 1993 (SIGGRAPH '93, 247–254): der Nutzen wird je Bild neu gerechnet, nur
    // für das potenziell Sichtbare. Der Rang einer Karte in der Back-Schlange ist eine FUNKTION des Schirms: der Abzug
    // zuerst (-1), dann was der Kegel JETZT zeigt (0), dann das Übrige (1), der Jahres-Drift zuletzt (2); innerhalb des Rangs
    // die Bedarfs-Weite d2. Kein gehaltener Wert („einmal im Blick“) — wer sich dreht, ordnet die Schlange im nächsten Bild um.
    function karteRang(abzug, drift, imBlick, d2) {
        if (abzug) return -1;
        const r = drift ? 2 : imBlick ? 0 : 1;
        return r * 1e31 + (Number.isFinite(d2) ? Math.min(d2, 1e30) : 1e30);
    }
    function karteMasse(cw, ch, V, nt, fmt, R) {
        const w = cw | 0,
            h = R ? R.hoehe : (ch | 0) * (V | 0),
            nw = Math.max(1, (cw / nt) | 0),
            nh = Math.max(1, (h / nt) | 0);
        const zb = R ? R.zelle[0] : cw,
            zh = R ? R.zelle[1] : ch;
        const bc = fmt === "bc";
        const ebene = (bw, bh, n, bytesJe) => {
            const out = [];
            let off = 0;
            for (let k = 0; k < n; k++) {
                const lw = Math.max(1, bw >> k),
                    lh = Math.max(1, bh >> k);
                const bytes = bc ? Math.ceil(lw / 4) * Math.ceil(lh / 4) * bytesJe : lw * lh * bytesJe;
                out.push({ w: lw, h: lh, bytes: bytes, off: off });
                off += bytes;
            }
            return { stufen: out, bytes: off };
        };
        const a = ebene(w, h, bc ? karteMipZahl(zb, zh) : 1, bc ? 8 : 4);
        const n = ebene(nw, nh, bc ? karteMipZahl((zb / nt) | 0, (zh / nt) | 0) : 1, bc ? 16 : 2);
        const t = bc ? ebene(nw, nh, n.stufen.length, 8) : { stufen: [], bytes: 0 };
        // die Sonnen-Sicht (A7; w14 ihr lineares Feld über die Richtung): rgba8, eine Stufe, in jedem Format
        const lw = Math.max(1, (cw / KARTEN_GESETZ.lichtTeiler) | 0),
            lh = Math.max(1, (h / KARTEN_GESETZ.lichtTeiler) | 0);
        return {
            fmt: bc ? "bc" : "rgba8",
            w: w,
            h: h,
            nw: nw,
            nh: nh,
            a: a.stufen,
            n: n.stufen,
            t: t.stufen,
            aBytes: a.bytes,
            nBytes: n.bytes,
            tBytes: t.bytes,
            lw: lw,
            lh: lh,
            lBytes: lw * lh * 4,
        };
    }

    // DECKUNGSTREUE MIPS der Albedo: Stufe 0 binarisiert an der Schwelle (opak → rgb, 255 · sonst 0,0,0,0). Jede
    // tiefere Stufe liest den ECHTEN Deckungsanteil ihres Stufe-0-Fußabdrucks und macht je Ansicht genau so viele
    // Texel opak, wie Stufe 0 deckt (Rang nach Anteil, Gleichstand über die Deckung der Nachbarschaft) — eine Box-Mip
    // dünnt die Krone sonst unter dem alphaTest aus. Die Farbe ist das alpha-gewichtete LINEARE Mittel des
    // Fußabdrucks; Eingang linear (der Bäcker), jede Stufe sRGB-kodiert (DER FARBRAUM oben).
    // EIN Mip-Gesetz für jede Karte (S7: auch der EINE Blatt-Atlas, bakeLeafAtlasBild — sein eigener Mip-Weg mit
    // Alpha-Skalierung je Zelle war ein Zwilling): `opt` (ohne = die Schicht des Karten-Atlas, unverändert)
    //   quer     die V Ansichten (Zellen) liegen NEBENEINANDER (Breite w/V), nicht übereinander;
    //   blut     lineares rgb der nicht deckenden Texel — der Atlas BLUTET (Filter und Mips mischen Blattfarbe statt
    //            Schwarz), ein nicht gewählter Texel trägt das Mittel seiner deckenden Kinder bzw. `blut`, Alpha 0;
    //   alphaRoh Stufe 0 behält ihr Eingangs-Alpha (die Kantenglättung des Malers, nah vergrößert), gezählt wird
    //            die Deckung an der Schwelle wie immer.
    //   glatt    die Alpha jeder tieferen Stufe ist die skalierte Deckung (Castaño): genau die gewählten Texel tragen
    //            die Schwelle, der Rest fällt stetig — die Kante liegt zwischen den Texeln (K20; braucht blut).
    //   saum     { seite, nadel, fuss } — der Saum der Art (`karteSaumRinge` je Ring; die Karte, übereinander, nie glatt): JEDE
    //            Stufe, auch Stufe 0, wählt nach `karteSaumSchluessel`; ein gewählter Texel ohne eigene Deckung trägt die
    //            Farbe seines Bands (das Mittel der deckenden im Kern, wie der Schlüssel sie wiegt).
    // Rückgabe: { stufen: [{ w, h, data }], deckung: [Anteil je Stufe], opak: opake Texel der Stufe 0 }.
    // DAS σ DER GLATTEN STUFE (K20): die Skala der Alpha (Deckung des Texels × σ, gerundet, bei 255 gekappt), unter der
    // die Zelle nw × nh, bilinear in S × S Unterproben je Texel gelesen (in der Zelle geklemmt), an der Schwelle `thr`
    // (Byte) den Anteil `ziel` deckt — die Deckung, die der Filter der GPU sieht. Die Deckung steigt monoton mit σ:
    // Klammer um den Startwert, dann Bisektion im Logarithmus.
    function glattSigma(schl, nw, nh, sigma0, thr, ziel) {
        const S = nw >= 128 ? 2 : 4,
            W = nw * S,
            H = nh * S;
        const tafel = (n, m) => {
            const i0 = new Int32Array(n),
                i1 = new Int32Array(n),
                f = new Float32Array(n);
            for (let j = 0; j < n; j++) {
                const x = (j + 0.5) / S - 0.5,
                    x0 = Math.floor(x);
                f[j] = x - x0;
                i0[j] = Math.min(m - 1, Math.max(0, x0));
                i1[j] = Math.min(m - 1, Math.max(0, x0 + 1));
            }
            return { i0, i1, f };
        };
        const tx = tafel(W, nw),
            ty = tafel(H, nh);
        const A = new Float32Array(nw * nh);
        // DIE VIERTEL (w28-blatt-atlas-kalt): die Unterproben zwischen denselben vier Texeln bilden ein Viertel (`laeufe`
        // je Achse: [i0, i1, von, bis] — die Folgen gleicher Nachbarn in der Tafel). Decken seine vier Texel alle, decken
        // alle seine Unterproben; deckt keiner, keine: die Probe liegt zwischen ihren vier Texeln, und die Rechnung ist
        // exakt (S ist 2 oder 4 — die Gewichte sind Achtel, die Alpha ganze Zahlen bis 255). Nur das Viertel auf dem Umriss
        // rechnet seine Unterproben, mit derselben Formel wie zuvor jede — bis dahin jede der S × S Proben je Texel, in
        // bis zu zwanzig Gängen der Bisektion je Zelle und Stufe.
        const laeufe = (t, n) => {
            const out = [];
            for (let j = 0; j < n;) {
                let e = j + 1;
                while (e < n && t.i0[e] === t.i0[j] && t.i1[e] === t.i1[j]) e++;
                out.push(t.i0[j], t.i1[j], j, e);
                j = e;
            }
            return Int32Array.from(out);
        };
        const lx = laeufe(tx, W),
            ly = laeufe(ty, H),
            fxT = tx.f,
            fyT = ty.f;
        const deck = (s) => {
            for (let i = 0; i < A.length; i++) A[i] = schl[i] > 0 ? Math.min(255, Math.round(schl[i] * s * 255)) : 0;
            let k = 0;
            for (let q = 0; q < ly.length; q += 4) {
                const r0 = ly[q] * nw,
                    r1 = ly[q + 1] * nw,
                    ya = ly[q + 2],
                    yb = ly[q + 3];
                for (let p = 0; p < lx.length; p += 4) {
                    const a = A[r0 + lx[p]],
                        b = A[r0 + lx[p + 1]],
                        c = A[r1 + lx[p]],
                        d = A[r1 + lx[p + 1]];
                    if (a >= thr) {
                        if (b >= thr && c >= thr && d >= thr) {
                            k += (yb - ya) * (lx[p + 3] - lx[p + 2]);
                            continue;
                        }
                    } else if (b < thr && c < thr && d < thr) continue;
                    for (let y = ya; y < yb; y++) {
                        const fy = fyT[y];
                        for (let x = lx[p + 2]; x < lx[p + 3]; x++) {
                            const fx = fxT[x];
                            const a0 = a + (b - a) * fx,
                                a1 = c + (d - c) * fx;
                            if (a0 + (a1 - a0) * fy >= thr) k++;
                        }
                    }
                }
            }
            return k / (W * H);
        };
        // Trifft der Startwert die Deckung auf 1 % (die großen Stufen, wo ein Rand-Texel wenig wiegt), bleibt er.
        if (Math.abs(deck(sigma0) - ziel) <= 0.01 * ziel) return sigma0;
        let lo = sigma0,
            hi = sigma0;
        while (deck(hi) < ziel && hi < sigma0 * 64) hi *= 2;
        while (deck(lo) > ziel && lo > sigma0 / 64) lo /= 2;
        if (hi <= lo) return sigma0;
        for (let it = 0; it < 14; it++) {
            const mid = Math.sqrt(lo * hi);
            if (deck(mid) < ziel) lo = mid;
            else hi = mid;
        }
        return Math.abs(deck(lo) - ziel) < Math.abs(deck(hi) - ziel) ? lo : hi;
    }

    // DIE KERNE DER MIP-STUFE (w28-blatt-atlas-kalt): die heißen Schleifen von impostorMips als kleine Funktionen. Der
    // Blatt-Atlas ruft impostorMips EINMAL je Boot, kalt — als eine Funktion von 240 Zeilen lief ihre erste Stufe unoptimiert
    // (gemessen in Node, der ganze Atlas-Auftrag: 1,0 s mit dem optimierenden Compiler, 6,4 s ohne ihn); ein kleiner Kern
    // ist nach dem ersten Ruf optimiert, die Stufe ruft ihn je Kanal, je Ansicht und je Gang. Jeder rechnet dieselbe Folge
    // wie die Schleife, die er ablöst (Byte-Beweis im Commit).
    // Die Box der vier Kinder in der Folge (0,0) (1,0) (0,1) (1,1): das float32-Feld `t` rundet jede Zwischensumme, wie es
    // sie Schritt für Schritt trug.
    function mipBox(s, t, lw, nw, nh) {
        for (let y = 0; y < nh; y++) {
            const z0 = y * 2 * lw,
                z1 = z0 + lw,
                o0 = y * nw;
            for (let x = 0; x < nw; x++) {
                const o = o0 + x,
                    a = z0 + x * 2,
                    b = z1 + x * 2;
                t[o] = s[a] + s[a + 1];
                t[o] = t[o] + s[b];
                t[o] = t[o] + s[b + 1];
            }
        }
    }
    // Der binomiale 3×3-Gang der Deckung einer Ansicht (nwA × nhA): die neun Summanden in ihrer Folge (Zeile oben · Mitte ·
    // unten, je links · Mitte · rechts; am Rand der Ansicht geklemmt), die Gewichte 1·2·1 / 2·4·2 / 1·2·1 — dieselbe Rechnung
    // wie die Schleife über (dy, dx) mit `Math.min/Math.max` je Nachbar, ohne ihre neun Index-Rechnungen je Texel (der größte
    // Posten des Blatt-Atlas: kalt 280 von 970 ms). Gerechnet wird der Ausschnitt [x0, x1) × [y0, y1) der Ansicht.
    function mipGlaette(dicht, weich, nwA, nhA, x0, x1, y0, y1) {
        for (let iy = y0; iy < y1; iy++) {
            const r1 = iy * nwA,
                r0 = iy > 0 ? r1 - nwA : r1,
                r2 = iy < nhA - 1 ? r1 + nwA : r1;
            for (let ix = x0; ix < x1; ix++) {
                const xa = ix > 0 ? ix - 1 : 0,
                    xc = ix < nwA - 1 ? ix + 1 : ix;
                let nb = 0;
                nb += dicht[r0 + xa];
                nb += dicht[r0 + ix] * 2;
                nb += dicht[r0 + xc];
                nb += dicht[r1 + xa] * 2;
                nb += dicht[r1 + ix] * 2 * 2;
                nb += dicht[r1 + xc] * 2;
                nb += dicht[r2 + xa];
                nb += dicht[r2 + ix] * 2;
                nb += dicht[r2 + xc];
                weich[r1 + ix] = nb / 16;
            }
        }
    }
    // Stufe 0 der Texel [von, bis): opak an der Schwelle → die Summen-Felder und das sRGB-Byte, sonst die Blut-Farbe;
    // Rückgabe die Zahl der deckenden.
    function mipStufe0(rgba, d0, sa, sr, sg, sb, von, bis, thr, roh0, blut) {
        let opak = 0;
        for (let i = von, p = von * 4; i < bis; i++, p += 4) {
            const a = rgba[p + 3];
            if (a >= thr) {
                const r = rgba[p],
                    g = rgba[p + 1],
                    b = rgba[p + 2];
                sa[i] = 1;
                sr[i] = r / 255;
                sg[i] = g / 255;
                sb[i] = b / 255;
                d0[p] = SRGB_AUS_LIN8[r];
                d0[p + 1] = SRGB_AUS_LIN8[g];
                d0[p + 2] = SRGB_AUS_LIN8[b];
                d0[p + 3] = roh0 ? a : 255;
                opak++;
            } else if (blut) {
                d0[p] = blut[0];
                d0[p + 1] = blut[1];
                d0[p + 2] = blut[2];
                d0[p + 3] = roh0 ? a : 0;
            }
        }
        return opak;
    }
    // Die Farbe jedes Texels einer Ansicht der blutenden Stufe: das Mittel seiner deckenden Kinder, sonst `blut`.
    function mipBlutFarbe(data, ort, nA, ta, tr, tg, tb, blut) {
        for (let i = 0; i < nA; i++) {
            const o = ort[i],
                p = o * 4,
                a = ta[o];
            if (a > 0) {
                data[p] = linZuSrgb8(tr[o] / a);
                data[p + 1] = linZuSrgb8(tg[o] / a);
                data[p + 2] = linZuSrgb8(tb[o] / a);
            } else {
                data[p] = blut[0];
                data[p + 1] = blut[1];
                data[p + 2] = blut[2];
            }
        }
    }
    // Die Alpha einer Ansicht der glatten Stufe (Deckung × σ); Rückgabe die Zahl der Texel an der Schwelle.
    function mipAlphaGlatt(data, ort, nA, schluessel, sigma, thr) {
        let opak = 0;
        for (let i = 0; i < nA; i++) {
            const p = ort[i] * 4 + 3;
            if (schluessel[i] > 0) data[p] = Math.min(255, Math.round(schluessel[i] * sigma * 255));
            if (data[p] >= thr) opak++;
        }
        return opak;
    }

    function impostorMips(rgba, w, h, V, schwelle, nStufen, opt) {
        const thr = (schwelle == null ? KARTEN_GESETZ.schwelle : schwelle) * 255;
        const quer = !!(opt && opt.quer),
            blut = opt && opt.blut ? opt.blut.map((x) => linZuSrgb8(x)) : null,
            roh0 = !!(opt && opt.alphaRoh),
            glatt = !!(opt && opt.glatt),
            saum = opt && opt.saum && !glatt && !quer ? opt.saum : null;
        if (glatt && !blut) throw new Error("impostorMips: glatt braucht blut (die Farbe jedes deckenden Texels)");
        // die Stufe, auf der das Blatt des Baum-Zweigs unter zwei Texel fällt (14 px → 3): ab ihr trägt die glatte Kette die Lappen
        const lappenAb = Math.ceil(Math.log2(ZWEIG_BLATT.laenge / 2));
        const hA = quer ? h : (h / V) | 0,
            wA = quer ? (w / V) | 0 : w;
        const n0 = w * h;
        let sa = new Float32Array(n0),
            sr = new Float32Array(n0),
            sg = new Float32Array(n0),
            sb = new Float32Array(n0);
        const d0 = new Uint8Array(n0 * 4);
        const cov0 = new Float64Array(V);
        let opak = 0;
        // Stufe 0 je Lauf einer Zeile in EINER Ansicht (`mipStufe0` zählt seine deckenden Texel): nebeneinander die Läufe
        // gleicher Zelle (dieselbe Formel je Spalte wie zuvor je Texel), übereinander die ganze Zeile
        const laufX = [];
        if (quer)
            for (let x = 0; x < w;) {
                const c = Math.min(V - 1, (x / wA) | 0);
                let e = x + 1;
                while (e < w && Math.min(V - 1, (e / wA) | 0) === c) e++;
                laufX.push(x, e, c);
                x = e;
            }
        for (let y = 0; y < h; y++) {
            if (quer)
                for (let q = 0; q < laufX.length; q += 3) {
                    const n = mipStufe0(
                        rgba,
                        d0,
                        sa,
                        sr,
                        sg,
                        sb,
                        y * w + laufX[q],
                        y * w + laufX[q + 1],
                        thr,
                        roh0,
                        blut
                    );
                    opak += n;
                    cov0[laufX[q + 2]] += n;
                }
            else {
                const n = mipStufe0(rgba, d0, sa, sr, sg, sb, y * w, y * w + w, thr, roh0, blut);
                opak += n;
                cov0[Math.min(V - 1, y / hA) | 0] += n;
            }
        }
        for (let v = 0; v < V; v++) cov0[v] /= wA * hA;
        // DER SAUM AUF STUFE 0 (w23-karte-l2): sie wählt wie jede Stufe — so viele, wie der Bäcker deckt
        if (saum)
            for (let v = 0; v < V; v++) {
                const o0 = v * wA * hA;
                const c = Float64Array.from({ length: wA * hA }, (_, i) => sa[o0 + i]);
                const st = saumSchritt(saum.seite);
                const farbe = [sr, sg, sb].map((q) =>
                    karteSaumBand(
                        c.map((x, i) => x * q[o0 + i]),
                        wA,
                        hA,
                        st
                    )
                );
                const g = karteSaumBand(c, wA, hA, st);
                const wahl = saumWahl(karteSaumSchluessel(c, wA, hA, 0, saum), Math.round(cov0[v] * wA * hA));
                for (let i = 0; i < wA * hA; i++) {
                    const o = (o0 + i) * 4;
                    if (!wahl[i]) d0[o] = d0[o + 1] = d0[o + 2] = d0[o + 3] = 0;
                    else if (!c[i]) {
                        for (let q = 0; q < 3; q++) d0[o + q] = linZuSrgb8(farbe[q][i] / g[i]);
                        d0[o + 3] = 255;
                    }
                }
            }
        const stufen = [{ w: w, h: h, data: d0 }];
        const deckung = [opak / n0];
        let lw = w,
            lh = h,
            lhA = hA,
            lwA = wA;
        for (let k = 1; k < nStufen; k++) {
            const nw = lw >> 1,
                nh = lh >> 1,
                nhA = lhA >> 1,
                nwA = lwA >> 1;
            if (nw < 1 || nhA < 1 || nwA < 1) break;
            const n = nw * nh;
            const ta = new Float32Array(n),
                tr = new Float32Array(n),
                tg = new Float32Array(n),
                tb = new Float32Array(n);
            mipBox(sa, ta, lw, nw, nh);
            mipBox(sr, tr, lw, nw, nh);
            mipBox(sg, tg, lw, nw, nh);
            mipBox(sb, tb, lw, nw, nh);
            const data = new Uint8Array(n * 4);
            const nA = nwA * nhA;
            // Texel i der Ansicht v (`ort`): übereinander zusammenhängend, nebeneinander zeilenweise je Zelle — je Ansicht EINMAL
            // als Tafel gerechnet, jede Schleife der Stufe liest sie (bis w28-blatt-atlas-kalt eine Division und ein Rest je Ruf)
            const ort = new Int32Array(nA);
            const schluessel = new Float64Array(nA),
                sortiert = new Float64Array(nA),
                dicht = new Float64Array(nA),
                weich = new Float64Array(nA);
            const fuss = 1 << (2 * k); // Stufe-0-Texel je Texel dieser Stufe
            let opakK = 0;
            for (let v = 0; v < V; v++) {
                let positiv = 0;
                if (quer) {
                    for (let y = 0, i = 0; y < nhA; y++)
                        for (let x = 0, o = y * nw + v * nwA; x < nwA; x++) ort[i++] = o++;
                } else for (let i = 0; i < nA; i++) ort[i] = v * nA + i;
                // DIE DECKUNG DES TEXELS (K20, 12.10.): der Box-Anteil c seines Stufe-0-Fußabdrucks, geglättet über die
                // Nachbarschaft (`KARTEN_GESETZ.glaette` binomiale 3×3-Gänge je Stufe — zwei Texel der Stufe, das Büschel
                // statt des Blatts, wo das Blatt unter wenige Pixel fällt). Die Wahl hält die Büschel zusammen: ein Texel
                // im dichten Zweig gewinnt gegen einen vereinzelten, die Lücke zwischen zwei Blättern füllt sich. Der
                // Gleichstand über einen Orts-Hash (bis 12.10.) säte Einzel-Texel quer über die Krone: das Korn der
                // Mittelsicht, das unter dem ½-Pixel-Versatz flimmerte (gate:pflanzen-nah (Z)).
                for (let i = 0; i < nA; i++) dicht[i] = ta[ort[i]] / fuss;
                // der Saum liest sie nicht mehr (w28-karte-stamm: der Stamm wählt zeilenweise aus seiner eigenen Deckung)
                const gaenge = saum ? 0 : karteGlaetteGaenge(k);
                // DER RAHMEN DER DECKUNG: außerhalb von ihm und seinem Rand ist jede der neun Summen 0 — jeder Gang rechnet
                // nur ihn, um einen Texel je Gang gewachsen; `weich` trägt außerhalb die Nullen, die der Gang schriebe
                let ya = nhA,
                    yb = -1,
                    xa = nwA,
                    xb = -1;
                for (let iy = 0, i = 0; iy < nhA; iy++)
                    for (let ix = 0; ix < nwA; ix++, i++)
                        if (dicht[i] !== 0) {
                            if (iy < ya) ya = iy;
                            yb = iy;
                            if (ix < xa) xa = ix;
                            if (ix > xb) xb = ix;
                        }
                weich.fill(0);
                for (let gang = 0; gang < gaenge; gang++) {
                    const g = gang + 1;
                    if (yb >= 0)
                        mipGlaette(
                            dicht,
                            weich,
                            nwA,
                            nhA,
                            Math.max(0, xa - g),
                            Math.min(nwA, xb + 1 + g),
                            Math.max(0, ya - g),
                            Math.min(nhA, yb + 1 + g)
                        );
                    dicht.set(weich);
                }
                // DER SAUM (`karteSaumSchluessel`): die Wahl jeder Stufe, der Stamm unter dem Kronen-Fuß zeilenweise massentreu
                const c = saum ? Float64Array.from({ length: nA }, (_, i) => ta[ort[i]] / fuss) : null;
                if (saum) schluessel.set(karteSaumSchluessel(c, nwA, nhA, k, saum));
                for (let i = 0; i < nA; i++) {
                    const s = ta[ort[i]];
                    // wählbar: glatt jeder Texel mit Deckung in der Nachbarschaft (er trägt die Blut-Farbe), sonst nur mit
                    // eigener (die Karte trägt die Farbe ihrer Kinder); der Gleichstand über die eigene Deckung
                    if (!saum) schluessel[i] = glatt || s > 0 ? dicht[i] + (1e-6 * s) / fuss : 0;
                    // DIE LAPPEN (KARTEN_GESETZ.lappen): unter dem Blatt trägt die glatte Deckung das Laub-Muster, am selben
                    // Stufe-0-Ort in jeder Stufe — der Filter mischt zwei Stufen, ihre Büschel decken sich
                    if (
                        glatt &&
                        k >= lappenAb &&
                        KARTEN_GESETZ.lappen >> k >= KARTEN_GESETZ.minSeite &&
                        schluessel[i] > 0
                    ) {
                        const o = ort[i];
                        schluessel[i] *= Math.pow(
                            2,
                            KARTEN_GESETZ.lappenHub *
                                (karteSaumMuster(
                                    ((o % nw) + 0.5) * (1 << k),
                                    (((o / nw) | 0) + 0.5) * (1 << k),
                                    KARTEN_GESETZ.lappen,
                                    false
                                ) -
                                    0.5)
                        );
                    }
                    if (schluessel[i] > 0) positiv++;
                }
                // die Farbe des Bands: die Summen der Kinder im Kern des Saums (ein gewählter Texel ohne eigene Deckung)
                const band = saum
                    ? [tr, tg, tb, ta].map((q) =>
                          karteSaumBand(
                              Float64Array.from({ length: nA }, (_, i) => q[ort[i]]),
                              nwA,
                              nhA,
                              saumSchritt(saum.seite)
                          )
                      )
                    : null;
                const M = Math.min(positiv, Math.round(cov0[v] * nA));
                if (blut) mipBlutFarbe(data, ort, nA, ta, tr, tg, tb, blut);
                if (M <= 0) continue;
                sortiert.set(schluessel);
                sortiert.sort();
                const grenze = sortiert[nA - M];
                // GLATT (Castaño 2010, Mip-Wahl mit Erhalt der Deckung): die Alpha ist die Deckung des Texels, skaliert mit
                // σ — der Filter liest eine stetige Kante (der Umriss liegt zwischen den Texeln, nicht auf ihrem Raster).
                // σ hält die Deckung, die der FILTER sieht: bilinear abgetastet (S × S Unterproben je Texel, in der Zelle
                // geklemmt, die Alpha wie geschrieben — gerundet, bei 255 gekappt) deckt die Stufe an der Schwelle, was
                // Stufe 0 deckt. Der Startwert — genau die M gewählten Texel tragen die Schwelle — zählt Texel-Mitten: der
                // Umriss einer stetigen Alpha läuft durch die Mitten der Rand-Texel, die Stufe verlor einen halben Rand-
                // Texel je Büschel (16er-Zelle 0,160 statt 0,182; die Karte der Buche, die der Bäcker aus diesen Stufen
                // rastert, deckte 0,914 ihres Bilds — gate:asset-contract D).
                let sigma = grenze > 0 ? thr / 255 / grenze : 0;
                if (glatt && sigma > 0) sigma = glattSigma(schluessel, nwA, nhA, sigma, thr, cov0[v]);
                // DIE GRENZE IST GENAU (w4-laub-saum): M Texel decken — vom Grenzwert selbst nur so viele, wie über ihm fehlen, in
                // der Reihe ihrer Lage in der Ansicht (die GPU-Ablage wählt dieselben); bis dahin deckte jeder Gleichstand mit (das
                // alte Gesetz an der Buche, Stufe 1: +0,16 %)
                let gleich = M;
                for (let i = 0; i < nA; i++) if (schluessel[i] > grenze) gleich--;
                if (glatt) {
                    opakK += mipAlphaGlatt(data, ort, nA, schluessel, sigma, thr);
                    continue;
                }
                for (let i = 0; i < nA; i++) {
                    const o = ort[i];
                    if (schluessel[i] > 0 && (schluessel[i] > grenze || (schluessel[i] === grenze && gleich-- > 0))) {
                        const eigen = ta[o] > 0;
                        [tr, tg, tb].forEach(
                            (q, j) => (data[o * 4 + j] = linZuSrgb8(eigen ? q[o] / ta[o] : band[j][i] / band[3][i]))
                        );
                        data[o * 4 + 3] = 255;
                        opakK++;
                    }
                }
            }
            stufen.push({ w: nw, h: nh, data: data });
            deckung.push(opakK / n);
            sa = ta;
            sr = tr;
            sg = tg;
            sb = tb;
            lw = nw;
            lh = nh;
            lhA = nhA;
            lwA = nwA;
        }
        return { stufen: stufen, deckung: deckung, opak: opak };
    }

    // BC1 (DXT1) einer vormultiplizierten, binären Karte: je 4×4-Block die Hauptachse der opaken Farben (PCA),
    // die Endpunkte per kleinster Quadrate nachgezogen; ein Block mit Transparenz fährt den 3-Farben-Modus (c0 ≤ c1,
    // Index 3 = transparent schwarz — dieselbe Binarisierung bitgleich zurück). Ausgabe: 8 B je Block, Zeilen-Folge.
    function bc1Kodiere(rgba, w, h) {
        const bw = Math.ceil(w / 4),
            bh = Math.ceil(h / 4);
        const out = new Uint8Array(bw * bh * 8);
        for (let by = 0; by < bh; by++)
            for (let bx = 0; bx < bw; bx++) bcFarbBlock(rgba, w, h, bx, by, out, (by * bw + bx) * 8, false);
        return out;
    }
    // DER EINE FARB-BLOCK (w28-blatt-atlas-kalt): der Farb-Block des 4×4 (bx, by) nach `out` ab `o` — BC1 ruft ihn je Block,
    // BC3 mit `deckend` (jeder Texel opak gelesen; bis dahin kopierte bc3Kodiere das ganze Bild, setzte die Alpha auf 255,
    // kodierte in ein eigenes Feld und trug jeden Block einzeln um). Die Felder des Blocks stehen EINMAL (bis dahin je Bild
    // neu, die Helfer als Funktionen im Rumpf des Kodierers): der Block ist eine kleine Funktion, die nach wenigen Rufen
    // optimiert läuft — der Kodierer als EINE Schleife über das Bild lief im Blatt-Atlas einmal und kalt.
    // DER EINFARBIGE BLOCK ohne Transparenz geht den kurzen Weg: sein Mittel ist die Farbe selbst (16 gleiche Bytes, die
    // Summe exakt), die Kovarianz null, die Potenz-Iteration bricht am Start, beide Endpunkte sind q565 der Farbe, jeder
    // Index 0, und die kleinsten Quadrate brechen an det = 0 — dasselbe Ergebnis ohne die Rechnung (`out` ist frisch).
    const BC_PR = new Float64Array(16),
        BC_PG = new Float64Array(16),
        BC_PB = new Float64Array(16),
        BC_TR = new Uint8Array(16),
        BC_IDX = new Uint8Array(16),
        BC_BEST = new Uint8Array(16),
        BC_E0 = [0, 0, 0],
        BC_E1 = [0, 0, 0];
    function bcQ565(r, g, b) {
        const R = Math.max(0, Math.min(31, Math.round((r * 31) / 255))),
            G = Math.max(0, Math.min(63, Math.round((g * 63) / 255))),
            B = Math.max(0, Math.min(31, Math.round((b * 31) / 255)));
        return (R << 11) | (G << 5) | B;
    }
    function bcEx(c, s) {
        const R = (c >> 11) & 31,
            G = (c >> 5) & 63,
            B = c & 31;
        s[0] = (R << 3) | (R >> 2);
        s[1] = (G << 2) | (G >> 4);
        s[2] = (B << 3) | (B >> 2);
    }
    // Palette + Indizes zu (c0, c1) im gewählten Modus; Rückgabe der Fehler-Quadratsumme (opake Texel).
    function bcBewerte(c0, c1, drei) {
        const pr = BC_PR,
            pg = BC_PG,
            pb = BC_PB,
            tr = BC_TR,
            idx = BC_IDX,
            e0 = BC_E0,
            e1 = BC_E1;
        bcEx(c0, e0);
        bcEx(c1, e1);
        // die Palette: die zwei Endpunkte, dazu die Mitte (3 Farben) oder die zwei Drittel (4 Farben)
        const r0 = e0[0],
            g0 = e0[1],
            b0 = e0[2],
            r1 = e1[0],
            g1 = e1[1],
            b1 = e1[2];
        const r2 = drei ? Math.floor((r0 + r1) / 2) : Math.floor((2 * r0 + r1) / 3),
            g2 = drei ? Math.floor((g0 + g1) / 2) : Math.floor((2 * g0 + g1) / 3),
            b2 = drei ? Math.floor((b0 + b1) / 2) : Math.floor((2 * b0 + b1) / 3),
            r3 = drei ? 0 : Math.floor((r0 + 2 * r1) / 3),
            g3 = drei ? 0 : Math.floor((g0 + 2 * g1) / 3),
            b3 = drei ? 0 : Math.floor((b0 + 2 * b1) / 3);
        let sse = 0;
        for (let j = 0; j < 16; j++) {
            if (tr[j]) {
                idx[j] = 3;
                continue;
            }
            // der nächste Paletten-Eintrag, der erste bei Gleichstand (die Folge 0, 1, 2[, 3])
            const R = pr[j],
                G = pg[j],
                B = pb[j];
            let dr = R - r0,
                dg = G - g0,
                db = B - b0;
            let bi = 0,
                bd = dr * dr + dg * dg + db * db;
            dr = R - r1;
            dg = G - g1;
            db = B - b1;
            let d = dr * dr + dg * dg + db * db;
            if (d < bd) {
                bd = d;
                bi = 1;
            }
            dr = R - r2;
            dg = G - g2;
            db = B - b2;
            d = dr * dr + dg * dg + db * db;
            if (d < bd) {
                bd = d;
                bi = 2;
            }
            if (!drei) {
                dr = R - r3;
                dg = G - g3;
                db = B - b3;
                d = dr * dr + dg * dg + db * db;
                if (d < bd) {
                    bd = d;
                    bi = 3;
                }
            }
            idx[j] = bi;
            sse += bd;
        }
        return sse;
    }
    function bcFarbBlock(rgba, w, h, bx, by, out, o, deckend) {
        const pr = BC_PR,
            pg = BC_PG,
            pb = BC_PB,
            tr = BC_TR,
            idx = BC_IDX,
            best = BC_BEST;
        // der Block liegt ganz im Bild: seine Texel ohne Klemmen (die Klemme am Rand ist dieselbe Adresse)
        const innen = bx * 4 + 3 < w && by * 4 + 3 < h,
            s0 = (by * 4 * w + bx * 4) * 4;
        if (innen) {
            const r0 = rgba[s0],
                g0 = rgba[s0 + 1],
                b0 = rgba[s0 + 2];
            let eine = true;
            for (let jy = 0, z = s0; eine && jy < 4; jy++, z += w * 4)
                for (let t = z; t < z + 16; t += 4)
                    if (rgba[t] !== r0 || rgba[t + 1] !== g0 || rgba[t + 2] !== b0 || (!deckend && rgba[t + 3] < 128)) {
                        eine = false;
                        break;
                    }
            if (eine) {
                const c = bcQ565(r0, g0, b0);
                out[o] = out[o + 2] = c & 0xff;
                out[o + 1] = out[o + 3] = c >> 8;
                out[o + 4] = out[o + 5] = out[o + 6] = out[o + 7] = 0;
                return;
            }
        }
        let nO = 0,
            nT = 0,
            mr = 0,
            mg = 0,
            mb = 0;
        for (let j = 0; j < 16; j++) {
            const s = innen
                ? s0 + ((j >> 2) * w + (j & 3)) * 4
                : (Math.min(h - 1, by * 4 + (j >> 2)) * w + Math.min(w - 1, bx * 4 + (j & 3))) * 4;
            tr[j] = !deckend && rgba[s + 3] < 128 ? 1 : 0;
            pr[j] = rgba[s];
            pg[j] = rgba[s + 1];
            pb[j] = rgba[s + 2];
            if (tr[j]) nT++;
            else {
                nO++;
                mr += pr[j];
                mg += pg[j];
                mb += pb[j];
            }
        }
        if (nO === 0) {
            // ganz transparent: 3-Farben-Modus, jeder Index 3
            out[o] = out[o + 1] = out[o + 2] = out[o + 3] = 0;
            out[o + 4] = out[o + 5] = out[o + 6] = out[o + 7] = 0xff;
            return;
        }
        mr /= nO;
        mg /= nO;
        mb /= nO;
        // Hauptachse (Kovarianz, Potenz-Iteration)
        let c00 = 0,
            c01 = 0,
            c02 = 0,
            c11 = 0,
            c12 = 0,
            c22 = 0;
        for (let j = 0; j < 16; j++) {
            if (tr[j]) continue;
            const dr = pr[j] - mr,
                dg = pg[j] - mg,
                db = pb[j] - mb;
            c00 += dr * dr;
            c01 += dr * dg;
            c02 += dr * db;
            c11 += dg * dg;
            c12 += dg * db;
            c22 += db * db;
        }
        let ax = 0.577,
            ay = 0.577,
            az = 0.577;
        for (let it = 0; it < 8; it++) {
            const qx = c00 * ax + c01 * ay + c02 * az,
                qy = c01 * ax + c11 * ay + c12 * az,
                qz = c02 * ax + c12 * ay + c22 * az;
            const l = Math.sqrt(qx * qx + qy * qy + qz * qz);
            if (l < 1e-9) break;
            ax = qx / l;
            ay = qy / l;
            az = qz / l;
        }
        let tmin = Infinity,
            tmax = -Infinity;
        for (let j = 0; j < 16; j++) {
            if (tr[j]) continue;
            const t = (pr[j] - mr) * ax + (pg[j] - mg) * ay + (pb[j] - mb) * az;
            if (t < tmin) tmin = t;
            if (t > tmax) tmax = t;
        }
        const drei = nT > 0;
        // Modus-Ordnung: 4 Farben c0 > c1 · 3 Farben (Transparenz) c0 ≤ c1
        let p = bcQ565(mr + ax * tmax, mg + ay * tmax, mb + az * tmax),
            q = bcQ565(mr + ax * tmin, mg + ay * tmin, mb + az * tmin);
        let c0 = drei ? Math.min(p, q) : Math.max(p, q),
            c1 = drei ? Math.max(p, q) : Math.min(p, q);
        let bestSse = bcBewerte(c0, c1, drei || c0 === c1);
        best.set(idx);
        let b0 = c0,
            b1 = c1;
        // Kleinste Quadrate: Endpunkte zu den Indizes nachziehen (zwei Runden)
        for (let it = 0; it < 2; it++) {
            const g2 = drei || b0 === b1 ? 0.5 : 2 / 3,
                g3 = drei || b0 === b1 ? 0 : 1 / 3;
            let aa = 0,
                bb = 0,
                ab = 0,
                arR = 0,
                arG = 0,
                arB = 0,
                brR = 0,
                brG = 0,
                brB = 0;
            for (let j = 0; j < 16; j++) {
                if (tr[j]) continue;
                const ix = best[j];
                const al = ix === 0 ? 1 : ix === 1 ? 0 : ix === 2 ? g2 : g3,
                    be = 1 - al;
                aa += al * al;
                bb += be * be;
                ab += al * be;
                arR += al * pr[j];
                arG += al * pg[j];
                arB += al * pb[j];
                brR += be * pr[j];
                brG += be * pg[j];
                brB += be * pb[j];
            }
            const det = aa * bb - ab * ab;
            if (Math.abs(det) < 1e-9) break;
            p = bcQ565((arR * bb - brR * ab) / det, (arG * bb - brG * ab) / det, (arB * bb - brB * ab) / det);
            q = bcQ565((brR * aa - arR * ab) / det, (brG * aa - arG * ab) / det, (brB * aa - arB * ab) / det);
            c0 = drei ? Math.min(p, q) : Math.max(p, q);
            c1 = drei ? Math.max(p, q) : Math.min(p, q);
            const sse = bcBewerte(c0, c1, drei || c0 === c1);
            if (sse < bestSse) {
                bestSse = sse;
                best.set(idx);
                b0 = c0;
                b1 = c1;
            } else break;
        }
        // c0 == c1 ohne Transparenz: der 3-Farben-Modus trägt die eine Farbe (Index 0 überall)
        out[o] = b0 & 0xff;
        out[o + 1] = b0 >> 8;
        out[o + 2] = b1 & 0xff;
        out[o + 3] = b1 >> 8;
        let bits = 0;
        for (let j = 15; j >= 0; j--) bits = (bits << 2) | best[j];
        out[o + 4] = bits & 0xff;
        out[o + 5] = (bits >>> 8) & 0xff;
        out[o + 6] = (bits >>> 16) & 0xff;
        out[o + 7] = (bits >>> 24) & 0xff;
    }

    // BC4 eines Kanals (8-Werte-Modus r0 > r1: Minimum und Maximum des Blocks als Endpunkte) — der Alpha-Block der BC3-Fracht.
    // Die Stufen einer Runde und die besten bisher — EIN Paar Felder für jeden Block (bis w28-blatt-atlas-kalt zwei neue
    // Felder und eine neue Funktion je Block, 175 000-mal je Atlas). `bc4Weise` weist die Stufen zu (a, b) zu und gibt die
    // Fehler-Quadratsumme zurück.
    const BC4_STUFE = new Uint8Array(16),
        BC4_BESTE = new Uint8Array(16);
    function bc4Weise(werte, a, b) {
        let sse = 0;
        for (let j = 0; j < 16; j++) {
            let s = 0;
            if (a > b) s = Math.max(0, Math.min(7, Math.round(((a - werte[j]) * 7) / (a - b))));
            BC4_STUFE[j] = s;
            const d = werte[j] - Math.round(((7 - s) * a + s * b) / 7);
            sse += d * d;
        }
        return sse;
    }
    function bc4Block(werte, out, o) {
        let mn = 255,
            mx = 0;
        for (let j = 0; j < 16; j++) {
            if (werte[j] < mn) mn = werte[j];
            if (werte[j] > mx) mx = werte[j];
        }
        // EIN Wert im ganzen Block: beide Endpunkte sind er, jede Stufe 0 (die Zuweisung trifft ihn ohne Fehler, keine Runde
        // läuft) — der leere und der volle Block des Blatt-Atlas
        if (mn === mx) {
            out[o] = out[o + 1] = mx;
            out[o + 2] = out[o + 3] = out[o + 4] = out[o + 5] = out[o + 6] = out[o + 7] = 0;
            return;
        }
        // Endpunkte: Start Maximum/Minimum, dann je Runde die Stufen zuweisen und (r0, r1) per kleinster Quadrate
        // nachziehen — das Min/Max-Paar allein ließ die Normale im Mittel 2,2° (p95 8°) kippen.
        let r0 = mx,
            r1 = mn;
        const stufe = BC4_STUFE,
            beste = BC4_BESTE;
        let besteSse = bc4Weise(werte, r0, r1);
        beste.set(stufe);
        for (let it = 0; it < 3 && besteSse > 0 && mx > mn; it++) {
            let aa = 0,
                bb = 0,
                ab = 0,
                av = 0,
                bv = 0;
            for (let j = 0; j < 16; j++) {
                const t = beste[j] / 7,
                    al = 1 - t;
                aa += al * al;
                bb += t * t;
                ab += al * t;
                av += al * werte[j];
                bv += t * werte[j];
            }
            const det = aa * bb - ab * ab;
            if (Math.abs(det) < 1e-9) break;
            const a = Math.max(0, Math.min(255, Math.round((av * bb - bv * ab) / det))),
                b = Math.max(0, Math.min(255, Math.round((bv * aa - av * ab) / det)));
            if (!(a > b)) break;
            const sse = bc4Weise(werte, a, b);
            if (sse >= besteSse) break;
            besteSse = sse;
            beste.set(stufe);
            r0 = a;
            r1 = b;
        }
        out[o] = r0;
        out[o + 1] = r1;
        let lo = 0,
            hi = 0;
        for (let j = 0; j < 16; j++) {
            // Stufe s ∈ 0..7 zwischen r0 (s=0) und r1 (s=7); Code-Folge 0=r0, 1=r1, 2..7 = Zwischenwerte
            const s = r0 > r1 ? beste[j] : 0;
            const code = s === 0 ? 0 : s === 7 ? 1 : s + 1;
            const bit = j * 3;
            if (bit < 24) lo |= code << bit;
            else hi |= code << (bit - 24);
            if (bit < 24 && bit + 3 > 24) hi |= code >> (24 - bit);
        }
        out[o + 2] = lo & 0xff;
        out[o + 3] = (lo >> 8) & 0xff;
        out[o + 4] = (lo >> 16) & 0xff;
        out[o + 5] = hi & 0xff;
        out[o + 6] = (hi >> 8) & 0xff;
        out[o + 7] = (hi >> 16) & 0xff;
    }
    // BC3 (K20, 12.10.): die Farbe als BC1-Block im 4-Farben-Modus (jeder Texel deckend kodiert — BC3 liest den
    // Farb-Block immer so), die Alpha als BC4-Block davor (16 B je 4×4). Für die Fracht mit STETIGER Alpha (die glatte
    // Mip-Kette des Blatt-Atlas): BC1 trägt ein Bit und schnitt die Kante zurück auf das Texel-Raster.
    function bc3Kodiere(rgba, w, h) {
        const bw = Math.ceil(w / 4),
            bh = Math.ceil(h / 4);
        const out = new Uint8Array(bw * bh * 16);
        const a = new Uint8Array(16);
        // DER LEERE BLOCK (w28-blatt-atlas-kalt): 16 Texel 0,0,0,0 — die Farbe q565(0) und die Alpha 0 sind die Nullen, die
        // `out` schon trägt; gelesen als 16 Worte (wo das Bild auf vier Bytes ausgerichtet liegt), statt ihn zu kodieren. Im
        // vormultiplizierten Blatt-Atlas ist das die Mehrzahl der Blöcke.
        const u =
            rgba.buffer && rgba.BYTES_PER_ELEMENT === 1 && rgba.byteOffset % 4 === 0 && rgba.length >= w * h * 4
                ? new Uint32Array(rgba.buffer, rgba.byteOffset, rgba.length >> 2)
                : null;
        for (let by = 0; by < bh; by++)
            for (let bx = 0; bx < bw; bx++) {
                const innen = bx * 4 + 3 < w && by * 4 + 3 < h,
                    t0 = by * 4 * w + bx * 4;
                if (u && innen) {
                    let leer = true;
                    for (let jy = 0, z = t0; leer && jy < 4; jy++, z += w)
                        if (u[z] | u[z + 1] | u[z + 2] | u[z + 3]) leer = false;
                    if (leer) continue;
                }
                const o = (by * bw + bx) * 16,
                    s0 = t0 * 4 + 3;
                bcFarbBlock(rgba, w, h, bx, by, out, o + 8, true);
                for (let j = 0; j < 16; j++)
                    a[j] =
                        rgba[
                            innen
                                ? s0 + ((j >> 2) * w + (j & 3)) * 4
                                : (Math.min(h - 1, by * 4 + (j >> 2)) * w + Math.min(w - 1, bx * 4 + (j & 3))) * 4 + 3
                        ];
                bc4Block(a, out, o);
            }
        return out;
    }

    // Der Rückweg für die Linse (gate:asset-contract BC-Rundlauf): "bc1"/"bc3" → rgba · "bc5" → rg (2 B je Texel).
    function bcDekodiere(buf, w, h, fmt) {
        const bw = Math.ceil(w / 4),
            bh = Math.ceil(h / 4);
        if (fmt === "bc3") {
            const n = bw * bh;
            const farbe = new Uint8Array(n * 8),
                alpha = new Uint8Array(n * 16);
            for (let b = 0; b < n; b++) {
                farbe.set(buf.subarray(b * 16 + 8, b * 16 + 16), b * 8);
                // der Alpha-Block als erster Kanal eines BC5-Blocks (der zweite bleibt leer)
                alpha.set(buf.subarray(b * 16, b * 16 + 8), b * 16);
            }
            // Der Farb-Block im 4-Farben-Modus: BC1 dekodiert c0 ≤ c1 als 3-Farben-Modus — BC3 nie. Die Kodierung schreibt
            // ohne Transparenz c0 ≥ c1 (Gleichheit = eine Farbe, beide Lesarten gleich).
            const out = bcDekodiere(farbe, w, h, "bc1");
            const rg = bcDekodiere(alpha, w, h, "bc5");
            for (let i = 0; i < w * h; i++) out[i * 4 + 3] = rg[i * 2];
            return out;
        }
        if (fmt === "bc1") {
            const out = new Uint8Array(w * h * 4);
            const p = new Int32Array(16);
            for (let by = 0; by < bh; by++)
                for (let bx = 0; bx < bw; bx++) {
                    const o = (by * bw + bx) * 8;
                    const c0 = buf[o] | (buf[o + 1] << 8),
                        c1 = buf[o + 2] | (buf[o + 3] << 8);
                    const ex = (c, i) => {
                        const R = (c >> 11) & 31,
                            G = (c >> 5) & 63,
                            B = c & 31;
                        p[i] = (R << 3) | (R >> 2);
                        p[i + 1] = (G << 2) | (G >> 4);
                        p[i + 2] = (B << 3) | (B >> 2);
                        p[i + 3] = 255;
                    };
                    ex(c0, 0);
                    ex(c1, 4);
                    for (let k = 0; k < 3; k++) {
                        if (c0 > c1) {
                            p[8 + k] = Math.floor((2 * p[k] + p[4 + k]) / 3);
                            p[12 + k] = Math.floor((p[k] + 2 * p[4 + k]) / 3);
                        } else {
                            p[8 + k] = Math.floor((p[k] + p[4 + k]) / 2);
                            p[12 + k] = 0;
                        }
                    }
                    p[11] = 255;
                    p[15] = c0 > c1 ? 255 : 0;
                    const bits = (buf[o + 4] | (buf[o + 5] << 8) | (buf[o + 6] << 16) | (buf[o + 7] << 24)) >>> 0;
                    for (let j = 0; j < 16; j++) {
                        const x = bx * 4 + (j & 3),
                            y = by * 4 + (j >> 2);
                        if (x >= w || y >= h) continue;
                        const c = (bits >>> (j * 2)) & 3;
                        const d = (y * w + x) * 4;
                        out[d] = p[c * 4];
                        out[d + 1] = p[c * 4 + 1];
                        out[d + 2] = p[c * 4 + 2];
                        out[d + 3] = p[c * 4 + 3];
                    }
                }
            return out;
        }
        const out = new Uint8Array(w * h * 2);
        const pal = new Int32Array(8);
        for (let by = 0; by < bh; by++)
            for (let bx = 0; bx < bw; bx++)
                for (let ch = 0; ch < 2; ch++) {
                    const o = (by * bw + bx) * 16 + ch * 8;
                    const r0 = buf[o],
                        r1 = buf[o + 1];
                    pal[0] = r0;
                    pal[1] = r1;
                    if (r0 > r1) for (let s = 1; s < 7; s++) pal[s + 1] = Math.round(((7 - s) * r0 + s * r1) / 7);
                    else {
                        for (let s = 1; s < 5; s++) pal[s + 1] = Math.round(((5 - s) * r0 + s * r1) / 5);
                        pal[6] = 0;
                        pal[7] = 255;
                    }
                    const lo = buf[o + 2] | (buf[o + 3] << 8) | (buf[o + 4] << 16),
                        hi = buf[o + 5] | (buf[o + 6] << 8) | (buf[o + 7] << 16);
                    for (let j = 0; j < 16; j++) {
                        const x = bx * 4 + (j & 3),
                            y = by * 4 + (j >> 2);
                        if (x >= w || y >= h) continue;
                        const bit = j * 3;
                        let code;
                        if (bit + 3 <= 24) code = (lo >> bit) & 7;
                        else if (bit >= 24) code = (hi >> (bit - 24)) & 7;
                        else code = ((lo >> bit) | (hi << (24 - bit))) & 7;
                        out[(y * w + x) * 2 + ch] = pal[code];
                    }
                }
        return out;
    }

    Object.assign(N, {
        impostorFrame,
        karteRingHalbe,
        karteTiefe,
        karteTiefeVersatz,
        lodDitherIGN,
        lodCrossfadeMask,
        KARTEN_GESETZ,
        linZuSrgb8,
        LIN_AUS_SRGB8,
        karteGlaetteGaenge,
        karteRinge,
        karteSaumRinge,
        karteSaumSchluessel,
        karteSaumMuster,
        karteMasse,
        karteRang,
        impostorMips,
        bc1Kodiere,
        bc3Kodiere,
        bcDekodiere,
    });
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
