// welt-licht.js — DAS LICHT DES ORTS: die EINE Atmosphäre der Welt als Tafeln (Hillaire 2020), die Sonne, die Umgebung und die
// Belichtung — EIN Baustein der Engine, den die Welt (stamm/bild-himmel.js ruft ihn je Tafel, je Anker, je Belichtung) UND die
// Bühne der Studios laden (`buehne`, studios.K4: Studio = Modus der Welt-Engine — ein Studio zeichnet sein Werk im Licht der
// Welt, nie unter eigenen Studio-Lichtern). Bis w12-studio-buehne lebten Tafeln, Anker und Belichtung nur im Stamm, den eine
// Studio-Seite nie lädt (gate:studio-huelle H6) — darum zeichnete jede Bühne unter eigenem Licht (garage: Key 2,93π Bernstein,
// Fill, Rim, schwarze Bühne mit Nebel, Belichtung 1,04; die Welt am Mittag: Sonne 6,97 und Himmel, Belichtung 0,511).
// Das Gesetz der Luft selbst (Medium, Durchlass, Sonne) bleibt Kern: foundry-core `ATMO_GESETZ` · `ATMO_RECHNUNG` (VOR diesem
// Skript geladen). THREE ist erst beim Ruf nötig (die Tafeln sind TSL, r184), nie beim Laden.
// eslint-disable-next-line no-unused-vars
var __weltLicht = (function () {
    "use strict";
    const KERN = globalThis.__terrainCore;
    if (!KERN || !KERN.ATMO_GESETZ || !KERN.ATMO_RECHNUNG)
        throw new Error(
            "welt-licht.js: die Atmosphäre fehlt — foundry-core.js (__terrainCore.ATMO_GESETZ) lädt vor dem Licht"
        );
    // DAS GLIED LUFT LIEST KOSCHMIEDER AUS DEM KERN (licht7 9.12.): β der klaren Luft ist `ATMO_RECHNUNG.betaKlar` (Koschmieder 1924:
    // β = −ln(kontrast) ÷ V, kontrast 0,02 → 3,912 ÷ V) — die eine Zahl, die auch das Medium der Tafeln trägt. Bis hier rechnete das
    // Licht sie sechsmal selbst (Glocke, Luft-Tiefe, ihr Knoten, der Nerv der Luft, sein Selbsttest, der Regen-Vorhang). Der Dunst
    // ist ihr Überschuss über dem Rayleigh; jede andere Sicht V steht im selben Gesetz bei β_klar · V_klar ÷ V.
    const dunstKlar = (G) => Math.max(0, KERN.ATMO_RECHNUNG.betaKlar(G) - G.luft.betaRayleigh);
    const betaBeiSicht = (G, V) => (KERN.ATMO_RECHNUNG.betaKlar(G) * G.luft.sichtKlarM) / V;
    const sichtVon = (G, beta) => (KERN.ATMO_RECHNUNG.betaKlar(G) * G.luft.sichtKlarM) / beta;
    // DAS OZON DER LUFT IST DAS DES PLANETEN (himmel1 9.12., Glied Licht/Luft): das Gesetz der Luft, das jedes Medium trägt (Welt,
    // Bühne, Anker), nimmt die Absorption des Ozons je Kanal aus planet-core `ozonKanal` (σ(λ) Serdyuchenko 2014 über die Antwort
    // der Kanäle, Säule 300 DU) im Zelt des Kerns (`G.ozon.mitteM` · `halbM`). Die Hand-Zahl des Kerns (ATMO_GESETZ.ozon.absorption,
    // Hillaire am Punkt 680/550/440 nm) hat damit keinen Leser mehr. Gemerkt je Gesetz (ein neues G — ein Welt-Wechsel, ein Tausch
    // dieses Buchs — rechnet neu). KERN-PFLICHT: ohne planet-core bricht der Ruf beim Namen.
    const LUFT_MEMO = new WeakMap();
    function luftGesetz(G = KERN.ATMO_GESETZ) {
        const alt = LUFT_MEMO.get(G);
        if (alt) return alt;
        const P = globalThis.__planetCore;
        if (!P || typeof P.ozonKanal !== "function")
            throw new Error("welt-licht: das Ozon des Planeten fehlt (planet-core.js `ozonKanal`) — die Luft trägt kein Ozon ohne ihn");
        const absorption = P.ozonKanal(G.ozon.halbM);
        const neu = Object.freeze({ ...G, ozon: Object.freeze({ ...G.ozon, absorption }) });
        LUFT_MEMO.set(G, neu);
        return neu;
    }
    // DER NERV „HIMMEL OHNE KETTE“ (O(1), an der Stelle, wo die Welt das Medium in die Tafeln legt): das Ozon des Mediums ist das des
    // Planeten (je Kanal ±1 % gegen `ozonKanal` im Zelt des Gesetzes, `M.ozon` in 1/km) und das Chappuis-Band liegt unter dem
    // Rot-Kanal (Rot ≥ Grün, Serdyuchenko 2014 über die Antwort: 1,3 ×; die Hand-Zahl am Punkt 680 nm 0,35 ×) — sonst färbt ein Ton
    // ohne Ursache in der Kette den Himmel → null | der Grund
    function ozonHaelt(M, G = KERN.ATMO_GESETZ) {
        const P = globalThis.__planetCore;
        if (!P || typeof P.ozonKanal !== "function") return "planet-core `ozonKanal` fehlt";
        const soll = P.ozonKanal(G.ozon.halbM);
        const ist = M.ozon.map((x) => x / 1000);
        if (ist.some((x, k) => !(Math.abs(x - soll[k]) <= 0.01 * soll[k])))
            return `Ozon je Kanal ${ist.map((x) => x.toExponential(2)).join(" / ")} 1/m, das Gesetz des Planeten ${soll.map((x) => x.toExponential(2)).join(" / ")} (±1 %)`; // prettier-ignore
        if (ist[0] < ist[1]) return `Ozon Rot ${ist[0].toExponential(2)} < Grün ${ist[1].toExponential(2)} — das Chappuis-Band liegt unter dem Rot-Kanal`; // prettier-ignore
        return null;
    }
    // die Probe des Nervs: das Medium aus der Hand-Zahl des Kerns (Hillaire am Punkt) → feuert; aus `luftGesetz` → still
    function ozonHaeltProbe() {
        const R = KERN.ATMO_RECHNUNG;
        const roh = Object.freeze({ ...KERN.ATMO_GESETZ, ozon: Object.freeze({ ...KERN.ATMO_GESETZ.ozon, absorption: [0.65e-6, 1.881e-6, 0.085e-6] }) }); // prettier-ignore
        const feuert = !!ozonHaelt(R.medium(roh, R.betaKlar(roh), null));
        const G = luftGesetz();
        const still = !ozonHaelt(R.medium(G, R.betaKlar(G), null));
        return { feuert, still, ok: feuert && still };
    }
    // DER NERV „ABDRUCK ALT“ (himmel1 9.12., DENKWEISE Satz 8: nach einem SPRUNG der Uhr steht die Welt im ersten Bild, wie sie kalt
    // geladen stünde): die Himmels-Sicht ist ein GEDÄCHTNIS der Sonne, mit der sie gezeichnet wurde (`lage`, Einheitsvektor) — nach dem
    // Sprung trägt sie die Sonne der neuen Stunde (`sonne`) bis auf eine Teilung ihrer Spalte (Hillaire 2020: `breite` 192 Spalten über
    // den Azimut, 1,875° je Spalte, `teilung`-tel davon), sonst zeichnet eine Kachel das Licht von vorher → null | der Grund
    function abdruckHaelt(lage, sonne, breite = ATMO_LUT.himmel[0], teilung = 16) {
        if (!lage) return "die Himmels-Sicht trägt nach dem Sprung keine Sonne (nie gezeichnet)";
        const c = (2 * Math.PI) / breite / teilung;
        const d = Math.min(1, Math.max(-1, lage.x * sonne.x + lage.y * sonne.y + lage.z * sonne.z));
        const w = Math.acos(d);
        return w > c ? `die Himmels-Sicht trägt die Sonne von ${((w * 180) / Math.PI).toFixed(3)}° vorher (Schwelle eine Teilung der Spalte ${((c * 180) / Math.PI).toFixed(3)}°)` : null; // prettier-ignore
    }
    // die Probe des Nervs: eine Sicht der Sonne von 2 Stunden vorher (30°) → feuert; dieselbe Sonne → still
    function abdruckHaeltProbe() {
        const s = { x: 0, y: 0.5, z: Math.sqrt(0.75) };
        const feuert = !!abdruckHaelt({ x: 0, y: 0, z: 1 }, s);
        const still = !abdruckHaelt({ ...s }, s);
        return { feuert, still, ok: feuert && still };
    }

    // DIE TAFELN DER EINEN ATMOSPHÄRE (D3, Hillaire 2020; `atmoTafeln`): Größen (Texel) und Marsch-Schritte. Transmittance
    // 256×64 und Ψ_ms 64×32 je Medium (cos Sonnen-Zenit quadratisch dicht um den Horizont wie die Bestrahlungs-Tafel: bei −5°
    // ein Texel 1,15° statt 3,6° — die Dämmerung knickt nirgends, licht-stetig), die Himmels-Sicht 192×108 je Stufe der Sonne,
    // die Umgebung 128×64 (Equirekt, PMREM).
    // mediumStufe: die Stufe des Mediums im Logarithmus der Extinktion (`_atmoMediumJetzt`) — 2 % halten den Zenit-Durchlass
    // der klaren Luft (Aerosol-Tiefe 0,18) unter einer 8-bit-Stufe; ein Übergang klar → Sturm (Faktor 13) sind 130 Stufen.
    const ATMO_LUT = Object.freeze({
        mediumStufe: 0.02,
        // flug: kein Leser mehr (licht1 8.12.: die Tafel im Flug trägt jede Stunde, `_lichtDerKarte`) — die Zahl bleibt, bis welt-licht
        // das nächste Mal kalt landet (ein geänderter Wert der Tafel lädt jede Welt neu); offen an planet.kosmos.himmelsmechanik#1
        flug: 8,
        durchlass: Object.freeze([256, 64]),
        mehrfach: Object.freeze([64, 32]),
        himmel: Object.freeze([192, 108]),
        umgebung: Object.freeze([128, 64]),
        bestrahlung: Object.freeze([65, 1]),
        richtungen: Object.freeze([12, 24]),
        schritte: Object.freeze({ durchlass: KERN.ATMO_GESETZ.durchlassSchritte, mehrfach: 20, himmel: 32 }),
    });
    // DER BODEN DER ATMOSPHÄRE (D3): die gemessene Welt-Albedo (linear) — das Mittel aus Laub und Wald-Boden der Albedo-Tafel
    // (spec/farbe/albedo-tafel.json, ist.welt; `werkbank albedo --tafel`), nie ein Grau 0,3. Er trägt die untere Hälfte der EINEN
    // Umgebung — den Boden, den jeder nahe Stoff spiegelt (Geschichte: stamm/bild-himmel.js) — und die Erde der Mehrfachstreuung.
    const ATMO_BODEN = Object.freeze([0.1003, 0.1385, 0.0449]);
    // DIE ERDE DER MEHRFACHSTREUUNG (w25-ferne-licht): Ψ_ms sieht den Boden über Dutzende Kilometer — seine Leuchtdichte (Y 0,1236
    // von `ATMO_BODEN`) ohne die Buntheit des Laubs. Mit G/B 3,1 trug die Mehrfachstreuung den Horizont grün (Ton 101–125° statt
    // 222°, Duv +0,0074 … +0,0096, Radeon 77265b04): jedes gemessene Himmelslicht liegt auf der Tageslicht-Ortskurve (Judd, MacAdam,
    // Wyszecki 1964), die Rechnung der Referenz trägt eine graue Erde (Bruneton 2017, Hillaire 2020; Nachbau der Tafeln: 215–217°).
    const ATMO_ERDE = Object.freeze(
        Array(3).fill(0.2126 * ATMO_BODEN[0] + 0.7152 * ATMO_BODEN[1] + 0.0722 * ATMO_BODEN[2])
    );
    // Licht-Rig: KEY_BASE skaliert die Rayleigh-Lichtmenge aufs Schlüssellicht (Mittag ≈ 2.6·0.913). Ziel key-dominant (Vorlage
    // dir/(amb+hemi) ≈ 15:1); die Schattenseite trägt der Himmel.
    const KEY_BASE = 2.6;
    // r128→r184-Licht-Übersetzung (three.js r155, useLegacyLights → physisch): Legacy-Licht hatte keine 1/π-BRDF-Normierung —
    // physikalische Lichter sind bei gleicher Zahl ~π-fach dunkler. Die aus dem r128-Studio kopierten Rig-Werte (Key · Hemi-Tag)
    // laufen durch diesen EINEN Faktor; die Nacht bleibt unberührt. Kein Tuning-Knopf.
    const LEGACY_LICHT = Math.PI;
    // DIE BELICHTUNG (licht.K1) — EINE Eichung mit der Tonkurve (F1): `kurve` ist die Tonkurve des Renderers (three r184: Khronos
    // PBR Neutral), `zielKarte` das k·L der 18-%-Karte, das DIESE Kurve auf Mittelgrau legt (sRGB 118; `kartenEichung(kurve, 0)`
    // in scripts/lib/licht-linsen.cjs rechnet es nach). `min` ist nur die Wand gegen ein entartetes Licht. Die Stufen der Kamera
    // sind EINE Funktion der Leuchtdichte, die das Auge sieht (`belichtungVon`, `schluessel`); die Tag-Achse über die Sonnenhöhe
    // (Knoten −0,87 bei 10° und −2,17 bei −20°, Steigung 0,75, Gleitung 12°–8°) fiel mit licht7 9.12.: ein Zwilling der Kette, nach
    // der Sonne nachgestellt, und ihre REF (spec/farbe/tag-ref.json, Spalte stufen) war die Kamera selbst.
    // DER BODEN DES MESSERS (`nachtRefE`, stern-ring): die weiteste Blende der Kamera — ihr Lichtmesser liest nie weniger als die
    // Nacht der REF (`belichtung`); darunter steht die Belichtung, und das Bild fällt mit dem Licht (UE: die Untergrenze der
    // Auto-Belichtung, Min EV100) — Wald, Wolke, Gasse ohne Laterne, die Nacht ohne Mond. Über ihm folgt die Kamera dem Mond, wie die REF es misst (spec/farbe/tag-ref.json, USNO Circular 171: −20° 0,096 lx und −90° 0,397 lx stehen beide auf
    // −2,17 Stufen), und Laterne, Fenster und Feuer tragen die Nacht (der Messer liest ihren Pool am Bild, `_poolAmBild`). Bis licht-stetig
    // war der Boden der Mond im Zenit, ab −6° fest (0,26 lx): die Dämmerung der Tafeln (0,43–0,52 Dekaden je Grad, wie Brown 1952)
    // fiel um −8,6° unter ihn, und das Bild der Wiese fiel mit dem Licht — gerechnet 3 EV in 2,5° (GTX 1feab29c: Tafeln + Mond
    // 0,37 lx bei −8,6°, 0,03 lx bei −12°); um 05 Uhr (Mond 18°, 0,056 lx) stand das Bild 2,2 EV unter Mitternacht.
    // DIE EINE SKALA (licht-eine-skala): 1 Welt-Einheit Licht = `EINHEIT_LX` lx Beleuchtungsstärke bzw. cd/m² Leuchtdichte —
    // der Maßstab, in dem die Sonne geeicht steht (spec/farbe/tag-ref.json: 117 970 lx bei 75° Sonnenhöhe; die Welt trägt dort
    // waagrecht 7,33 Einheiten — Sonne 6,01 + Himmel 1,41 bei 74,2° gerechnet 7,42). JEDE Quelle trägt ihren physikalischen
    // Wert ÷ `EINHEIT_LX`; bis hierher stand die Nacht in einem zweiten Maßstab (1 Einheit = 1,16 lx, das 13 862-Fache). Den
    // Unterschied trägt die Belichtung (die Vor-Belichtung des Szenen-Ziels, `_vorBelichtung` im Stamm: der Puffer hält L × k).
    const EINHEIT_LX = 16090;
    // DER VOLLMOND IM ZENIT: 0,26 lx (Kyba u. a. 2017, „How bright is moonlight?“: typisch 0,05–0,2 lx, höchstens 0,3 lx)
    const MOND_LX = 0.26;
    const lumaVon = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    // die Stärke des Mond-Richtlichts: E im Zenit = Stärke × die Luma seines Tons = `MOND_LX` ÷ `EINHEIT_LX`
    const MOND_STAERKE = MOND_LX / EINHEIT_LX / lumaVon(KERN.ATMO_GESETZ.nacht.mond);
    // E DES VOLLMONDS IM ZENIT (Welt-Einheiten, wie `_waagrechtIrradianz`): seine Stärke × die Luma seines Tons
    const MOND_E = MOND_STAERKE * lumaVon(KERN.ATMO_GESETZ.nacht.mond);
    // DAS LICHT DES MONDS FOLGT SEINER PHASE (Krisciunas & Schaefer 1991, PASP 103:1033, Gl. 20): gegen den Vollmond fällt seine
    // Beleuchtungsstärke mit dem Phasenwinkel α (0° voll, 180° neu; cos α = −Sonne·Mond, die Sonne fern) um
    // m(α) = 0,026·|α| + 4·10⁻⁹·α⁴ Größenklassen — der Anteil 10^(−0,4·m): 30° 0,49 · Viertel (90°) 0,091 · 120° 0,026 · 150° 0,0043.
    // Der Anteil des Vollmonds trägt die Stoß-Spitze an der Opposition (der Regolith wirft das Licht dorthin zurück, woher es
    // kommt): der Viertelmond ist ein Zehntel, nie die Hälfte. Leser: das Richtlicht des Monds, das Mondlicht der Himmels-Tafeln
    // (Welt und Bühne). Bis hier trug der Mond in jeder Phase die Vollmond-Konstante `MOND_LX` — der Halbmond leuchtete die Welt
    // wie der volle; die Phase färbte nur die Scheibe (`_mondPhase`). Der Boden des Messers (`nachtKnotenE`, die Nacht der REF)
    // und das Maß der Ablage der Tafeln (`tafelEinheit`) bleiben am Vollmond: sie sind Maße der Kamera und des Speichers, kein Licht.
    const MOND_PHASE = Object.freeze({ linear: 0.026, quartisch: 4e-9 });
    function mondPhasenLicht(sonne, mond) {
        const [sx, sy, sz] = Array.isArray(sonne) ? sonne : [sonne.x, sonne.y, sonne.z];
        const [mx, my, mz] = Array.isArray(mond) ? mond : [mond.x, mond.y, mond.z];
        const c = -(sx * mx + sy * my + sz * mz) / (Math.hypot(sx, sy, sz) * Math.hypot(mx, my, mz) || 1);
        const a = (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
        return 10 ** (-0.4 * (MOND_PHASE.linear * a + MOND_PHASE.quartisch * a ** 4));
    }
    const BELICHTUNG = Object.freeze({
        kurve: "CustomToneMapping",
        schulter: 0.76,
        zielKarte: 0.22,
        min: 0.05,
        // DER SCHLÜSSEL DES AUGES (licht7 9.12., `belichtungVon`): `ankerLx` die Karte unter der Zenit-Sonne der klaren Luft, an der
        // die Stufen 0 sind (USNO Circular 171: 123 790 lx bei 90°); `iso` und `kalibrierung` die Eichung des Lichtmessers (ISO 2720,
        // Lagarde & de Rousiers 2014 §4.4: EV100 = log2(L · S ÷ K), K = 12,5); `mesopisch` das Band der Leuchtdichte (cd/m²), in
        // dem die Stäbchen die Zapfen ablösen (CIE 191:2010: 0,005 … 5)
        schluessel: Object.freeze({ ankerLx: 123790, iso: 100, kalibrierung: 12.5 }),
        mesopisch: Object.freeze([0.005, 5]),
        nachtKnotenE: MOND_E,
        // DIE NACHT DER REF: E der waagrechten Fläche bei der Sonne −20° (der Vollmond gegenüber), der Bezug, gegen den der Messer
        // die Leuchten des Orts wiegt (`_poolAmBild`). Quelle: USNO Circular 171 (Janiczek & DeYoung 1987, nach Brown 1952) — 0,0963 lx bei −20°, der Vollmond gegenüber
        nachtRefE: 0.0963 / EINHEIT_LX,
        // DIE SCHWELLE DER STÄBCHEN (`staebchenSchwelle`, Ferwerda 1996): [log La der absoluten Schwelle, log La des Weber-Bereichs,
        // a, b, Exponent, log t der absoluten Schwelle]
        staebchenTvi: Object.freeze([-3.94, -1.44, 0.405, 1.6, 2.18, -2.86]),
        // DER WEG ZU WEISS (nacht-lichter): über Bild-Weiß zieht die Kurve den Ton zu seinem größten Kanal — `kappe` ist der höchste
        // Anteil (weit über Weiß), `stufen` die Stufen über Weiß, nach denen die Hälfte erreicht ist — im QUADRAT der Stufen: am Knie
        // (Weiß) steigt der Weg ohne Knick (gate:post-kette KNIE). Gebunden an das Feuer: der KERN (3 000 K bei k 20 000) hält mit 0,14
        // Sättigung 0,44 über dem Band 0,42.
        weiss: Object.freeze({ kappe: 0.14, stufen: 2 }),
        // DER DECKEL DES SZENEN-ZIELS (Halb-Float): am GRÖSSTEN Kanal, das Verhältnis der Kanäle bleibt (`deckeln`)
        deckel: 32768,
    });
    // DIE TONKURVE DER AUSGABE (licht-eine-skala) — die EINE Funktion, die jedes Bild der Welt und der Bühne an den Schirm legt
    // (`tonKurveSetzen`: der Platz `BELICHTUNG.kurve` in der Tafel des Renderers). Ihre Form ist Khronos PBR Neutral: Fuß
    // 6,25·x² unter 0,08, bis zur Schulter (`schulter`) geht die Farbe unverändert ins Bild, darüber wird der GRÖSSTE Kanal
    // gestaucht — das Verhältnis der Kanäle bleibt, über Bild-Weiß behält jede Quelle Farbton und Sättigung. Neutral selbst
    // zieht darüber zu Weiß: 1 − 1 ÷ (0,15·(Spitze − gestaucht) + 1) steht bei 10 × Weiß auf 0,57, bei den 47 000 × Weiß einer
    // Flamme unter der Blende der Nacht auf 1 — die Flamme, das Glutbett, das wache Fenster und die Rauch-Unterseite brannten
    // weiß (gate:post-kette (j2), GTX 1050). Dieser Zug FIEL ganz (am Bild entschieden: eine Grenze 0,012 statt 0 änderte
    // Herd, Dorf-Nacht und Sonnen-Scheibe nicht sichtbar). Ein grauer Eingang bleibt grau: die Eichung der Karte und jede
    // Rückrechnung am Grau gelten weiter; der Tag steht zahlengleich (Wiese Mittag Luma 89,88 = 89,88).
    // DER FUSS AM SCHLÜSSEL (sonnenbahn 3, Entscheid des Koordinators 25.11.): der Fuß liest die Farbe an der Belichtung des
    // Schlüssels (k ÷ 2^n, die Karte auf `zielKarte` ohne die Stufen der Tag-Achse), die Stufen n (`belichtungVon(la).nachFuss`, die Uniform
    // `tonStufen`) kommen HINTER ihm, die Schulter danach — der Fuß gehört zum Schlüssel, die Schulter zum Schirm. Am Tag (n = 0)
    // dieselbe Funktion Zahl für Zahl (× 1). Bis hier legte die Kurve den Fuß an das ganze k: die Nacht (n −2,17) stand mit ihrem
    // Median im Eingang 0,035 ganz im Fuß, jede Blende des Bodens wurde zwei — S0, GTX 1050, Mond 22°: Luma 4 lag 1,31 Blenden unter
    // dem Median, abgesoffen im Licht 5,6 % (die Kurve aus dem Licht der Lampen 7,5 %, die Gerade durch den Median 0,0 %).
    // DER FUSS IST DER SCHWARZPUNKT DES TAGES (stern-ring 4): sein Abzug geht × `fuss` (`tonFuss`: 1 am Tag, 0 am letzten Knoten
    // der Tag-Achse) — die Nacht zeigt linear (Ferwerda 1996: das skotopische Bild ist L_d = m·L_w, kein photopischer Schwarzpunkt).
    // Bis hier quetschte das Quadrat alles unter dem Median der Nacht: der Sternhimmel fern der Laternen stand auf sRGB 1,5 statt
    // 11, die Milchstraße fiel in Schwarz, der Neumond-Boden auf Luma 1,1 (GTX 1050, Paar fern vom Platz).
    // DIE KURVE RÜCKWÄRTS (platz6 A126): das k·L, das am Tag (Stufen 0, Fuß 1) die Anzeige D gibt — für ein graues D die Umkehr
    // von `tonKurve` Zahl für Zahl (Khronos PBR Neutral 2024: Fuß 6,25·x² unter 0,08 bzw. Versatz 0,04, Schulter `schulter`); der
    // Leser ist ein Bild einer Seite, das die Bühne unter der Kurve der Welt wieder tragen soll (das Auge und die Ferne der Wahl)
    function tonKurveZurueck(D, B = BELICHTUNG) {
        const d = 1 - B.schulter;
        if (!(D > 0)) return 0;
        if (D < 0.04) return Math.sqrt(D / 6.25);
        return D < B.schulter ? D + 0.04 : (d * d) / (1 - Math.min(D, 0.999)) - d + B.schulter + 0.04;
    }
    function tonKurve(THREE, B = BELICHTUNG) {
        const T = THREE.TSL;
        const S = B.schulter;
        const d = 1 - S;
        const F = tonStufen(THREE);
        return T.Fn(([farbe, k]) => {
            const c = farbe.mul(k).toVar();
            const x = T.min(c.r, T.min(c.g, c.b)).mul(F.teil);
            c.subAssign(T.select(x.lessThan(0.08), x.sub(x.mul(x).mul(6.25)), 0.04).mul(F.mal).mul(F.fuss));
            const spitze = T.max(c.r, T.max(c.g, c.b));
            const ueber = spitze.greaterThanEqual(S);
            const p = spitze.max(S);
            const neu = T.float(1).sub(T.float(d * d).div(p.add(d - S)));
            const aus = c.mul(T.select(ueber, neu.div(p), 1)).toVar();
            // DER WEG ZU WEISS (nacht-lichter, `BELICHTUNG.weiss`): Stufen über Weiß ziehen den Ton begrenzt zu seinem größten
            // Kanal — genau 0 bis Weiß (der Tag, jedes Grau, jede Fläche unter Weiß bleibt Zahl für Zahl), die Kappe weit darüber.
            // Bis hier blieb über Weiß jeder Ton in Farbton UND Sättigung: das Glas der Laterne unter der Blende der Nacht (18 ×
            // Weiß) stand als flaches Orange, kein Licht trug je eine helle Mitte.
            const s = T.log2(spitze.max(1)).div(B.weiss.stufen);
            const w = T.float(B.weiss.kappe).mul(T.float(1).sub(T.exp2(s.mul(s).negate())));
            return T.mix(aus, T.vec3(T.max(aus.r, T.max(aus.g, aus.b))), w);
        });
    }
    // DER DECKEL DES SZENEN-ZIELS (`BELICHTUNG.deckel`): der größte Kanal höchstens am Deckel, das Verhältnis der Kanäle bleibt — je
    // Kanal gedeckelt stand die Flamme unter der Blende der Nacht auf (32 768, 32 768, B), gelb-weiß statt orange. Leser: das Ende
    // der Post-Kette (`_vorBelichtung`), gate:post-kette.
    function deckeln(T, rgb, B = BELICHTUNG) {
        return rgb.mul(T.float(B.deckel).div(T.max(rgb.r, T.max(rgb.g, rgb.b)).max(B.deckel)));
    }
    // DIE STUFEN HINTER DEM FUSS als Uniform der EINEN Kurve (EINE je Seite: jeder Renderer und jeder Leser der Kurve liest sie):
    // `n` die Zahl, `mal` = 2^n und `teil` = 2^−n ihre Uniformen — gebaut mit der ersten Kurve (`tonKurve` reicht THREE; ein Leser
    // ohne Kurve, der Wirt einer Linse im Rechen-Raum, trägt nur die Zahl). Geschrieben NUR von den Schreibern der Belichtung
    // (`tonStufenSetzen`: die Welt in `_dayNightApplyBelichtung`, die Bühne in `buehne`), mit der Belichtung im selben Zug.
    const _tonStufen = { n: 0, f: 1, mal: null, teil: null, fuss: null };
    function tonStufen(THREE) {
        const F = _tonStufen;
        if (THREE && !F.mal) [F.mal, F.teil, F.fuss] = [2 ** F.n, 2 ** -F.n, F.f].map((v) => THREE.TSL.uniform(v));
        return F;
    }
    // das Gewicht des Fußes bei den Stufen n: 1 bei n = 0 (der Tag Zahl für Zahl), 0 an den Stufen des ganz dunkel-adaptierten Auges
    // (`belichtungVon(0)`, der Schlüssel am Boden 0,03: −3,81), dazwischen linear in n
    function tonFuss(n, B = BELICHTUNG) {
        return Math.max(0, Math.min(1, 1 - n / belichtungVon(0, B).stufen));
    }
    // die Stufen hinter dem Fuß bei der Leuchtdichte `la` (cd/m²), an die das Auge angepasst ist (`augeLeuchtdichte` des Messers,
    // `belichtungVon(la).nachFuss`) — am Tag genau 0 (die Uniformen 1 und 1); ohne Lesung (null) der Tag. Bis licht7 9.12. las die
    // Kurve die Sonnenhöhe der Uhr (die Tag-Achse): unter der Laterne stand die Nacht der Sonne, nicht die des Auges
    function tonStufenSetzen(la, B = BELICHTUNG) {
        const F = _tonStufen;
        F.n = la > 0 ? belichtungVon(la, B).nachFuss : 0;
        F.f = tonFuss(F.n, B);
        if (F.mal) [F.mal.value, F.teil.value, F.fuss.value] = [2 ** F.n, 2 ** -F.n, F.f];
        return F.n;
    }
    // der Stand der Stufen für die Wache der Strömung (werk20, scripts/lib/strom-wache.cjs): folgt die Stufe der Uhr, und liest ein
    // Bild ihre Uniformen (`gebunden`)
    function tonStand() {
        const F = _tonStufen;
        return { n: F.n, f: F.f, gebunden: !!F.mal, mal: F.mal ? F.mal.value : null, fuss: F.fuss ? F.fuss.value : null };
    }
    // DER EINE SETZER, gerufen in JEDEM Bild aus der Uhr (bild-himmel `_dayNightApplyBelichtung`, die Ankunft des Renderers): die
    // Kurve DIESES Texts in die Tafel des Renderers (einmal je Renderer und Text) und auf seinen Platz. Die Kurve ist eine Funktion von
    // Uhr und Licht, kein Zustand: nach einem Tausch von welt-licht (ein neuer Abschluss, neue Uniformen der Stufen) setzt der neue
    // Text im ersten Bild SEINE Kurve an die Stelle der alten — three `addToneMapping` weist eine zweite Kurve am selben Platz ab
    // („Redefinition of node“), die alte las dann Uniformen, die kein Schreiber mehr kannte (sterne5 7.12.: die Kurve fror nach jedem
    // Tausch). Die Ausgabe des Renderers baut neu (`_quadCache`: sein Schlüssel ist nur Platz und Farbraum); was die Kurve sonst
    // goss, baut ihr Leser (→ true: die Kette der Welt, das Feld der Sterne). Nichts reist über den Tausch. Band: Hot Module
    // Replacement (webpack/Vite) — der neue Text baut aus seinen Eingaben neu, nur `hot.data` trägt Zustand
    const _tonKurveAn = new WeakSet();
    function tonKurveSetzen(R, THREE) {
        let neu = false;
        if (R.library && !_tonKurveAn.has(R)) {
            const alt = R.library.toneMappingNodes.has(THREE[BELICHTUNG.kurve]);
            R.library.toneMappingNodes.set(THREE[BELICHTUNG.kurve], tonKurve(THREE));
            if (alt && R._quadCache) for (const q of R._quadCache.values()) q.cacheKey = null;
            _tonKurveAn.add(R);
            neu = true;
        }
        R.toneMapping = THREE[BELICHTUNG.kurve];
        return neu;
    }
    // DIE GRENZGRÖSSE DER STERNE je Sonnenhöhe [Grad, Größe] (V18.530, `HIMMEL.grenzgroesse` der Welt): im hellen Tag (≥ 10°) ist
    // nichts zu sehen, am Ende der bürgerlichen Dämmerung (−6°) +1,5, der nautischen (−12°) +4, astronomische Nacht (−18°) +6 —
    // die Anker der EINEN Tag-Achse (`tagAchse`).
    const GRENZGROESSE = Object.freeze(
        [
            [10, -5],
            [2, -4.5],
            [0, -3],
            [-6, 1.5],
            [-12, 4],
            [-18, 6],
        ].map((a) => Object.freeze(a))
    );
    // MONDLICHT: nachts wird das Haupt-Richtlicht zur Mondquelle — `r/g/b` der Purkinje-Hue aus dem Gesetz
    // (`ATMO_GESETZ.nacht.mond`), `intensity` die Helligkeit; das Wetter dimmt ihn. DER MOND TRÄGT DIE NACHT (w28-nacht-licht):
    // 0,22 → 0,65, das Ambient der Nacht fiel 0,23 → 0,04 (in licht-eine-skala ganz) — Schlüssel und Füllung der Mondnacht: der
    // Boden und jede Wand zum Mond stehen im Licht mit Schatten, die Wand ohne Mond und Laterne fällt zurück. Der Wert ist das
    // gemessene Maß des lesbaren Bodens (S0 Nacht ohne das Feuer, Radeon, Luma ≥ 22: main 24,1 · Ambient 0,04 mit Mond 0,22
    // 14,4 · 0,5 20,4 · 0,65 23,7); das Ambient allein ließ kein Fenster (Boden ≥ 22 verlangte ≥ 0,18, die Wand 3 : 1 ≤ 0,22).
    const MOONLIGHT = Object.freeze({
        r: KERN.ATMO_GESETZ.nacht.mond[0],
        g: KERN.ATMO_GESETZ.nacht.mond[1],
        b: KERN.ATMO_GESETZ.nacht.mond[2],
        intensity: MOND_STAERKE,
    });
    // DAS STERNEN-LICHT (w28-nacht-bilanz) — der Nachthimmel ohne Mond (Luftleuchten und Sterne) im Maß der REF der Kamera
    // (spec/farbe/tag-ref.json, USNO Circular 171: der Nachthimmel 0,0005 lx neben dem Vollmond, zusammen 0,397 lx): `r/g/b` der
    // Ton des Gesetzes (`ATMO_GESETZ.nacht.himmel`, auf Luma 1), `leuchtdichte` seine Zenit-Leuchtdichte in Welt-Einheiten —
    // 0,0005 lx ÷ `EINHEIT_LX`, durch π (die Halbkugel). Bis licht-eine-skala stand es als Anteil des Mondes im Maßstab der Nacht. Bis hier trug der Himmel die Zahl des
    // Gesetzes als Leuchtdichte (Luma 0,095, E 0,30 neben dem Mond 0,43 — das 510-Fache dieses Maßes): GEMESSEN (Radeon, Dorf,
    // 00 Uhr, main 3552f058, Ausgabe-Y) trug es die Wand ohne Quelle zu 72 % (0,0279 → 0,0078 ohne es; ohne die ganze Umgebung
    // 0,0011, ohne Ambient 0,0161, ohne Himmel-Boden 0,0222, ohne Mond 0,0199) und den Himmel zu 90 % (0,0860 → 0,0082: grau
    // statt nachtblau) — die Nacht war ein abgedunkelter Tag, den das Ambient (w28-nacht-licht, 0,23 → 0,04) nie trug. Jetzt
    // streut im Himmel der Nacht der Mond durch das EINE Medium (blau, Rayleigh), und die Fläche ohne Quelle fällt ins Dunkel.
    const STERNENLICHT = Object.freeze(
        ((n) => {
            const y = lumaVon(n);
            return {
                r: n[0] / y,
                g: n[1] / y,
                b: n[2] / y,
                leuchtdichte: 0.0005 / EINHEIT_LX / Math.PI,
            };
        })(KERN.ATMO_GESETZ.nacht.himmel)
    );
    // DER HIMMEL DER NACHTSEITE OHNE MOND je Sonnenhöhe (Zenit-Leuchtdichte, Welt-Einheiten; `achse` die EINE Tag-Achse): das
    // Sternen-Licht, wie die Sterne erscheinen (1 − Dämmerung). DIE DÄMMERUNG TRAGEN DIE TAFELN (licht-stetig): ihr Himmel unter
    // dem Horizont fällt 0,43–0,52 Dekaden je Grad (gemessen am Messer, GTX 1feab29c, Wiese: 96 lx bei −3,6°, 11 lx −5,8°, 2,1 lx
    // −7,2°, 0,37 lx −8,6°) — wie die Natur (Brown 1952 in USNO Circular 171: 3 lx bei −6°, 0,008 lx bei −12°, rund 0,4 Dekaden je
    // Grad). Bis licht-stetig lag darauf ein zweites Dämmerlicht (3 lx bei −6°, linear in der Dämmerung der Tag-Achse bis −18° auf
    // 0): bei −12° trug es 1,3 lx statt 0,008 und fiel im letzten Schritt der Uhr vor −18° ganz — das Bild sprang dort bis
    // 1,89 EV (GTX 1feab29c, Wiese 0,2 → 0,202 +1,75 EV). Die tiefe Nacht trägt der Mond.
    function nachtHimmel(achse) {
        return STERNENLICHT.leuchtdichte * (1 - Math.max(0, Math.min(1, achse.daemmerung)));
    }
    // DIE LICHTGLOCKE (nacht-gasse-licht) — DER NACHT-SOCKEL DES HIMMELS ÜBER DEM ORT, ein eigener Term neben dem Sternen-Licht:
    // was die Leuchten des Orts nach oben werfen, streut in DERSELBEN Luft zum Auge zurück (Einfach-Streuung wie Garstang 1986,
    // PASP 98:364, „Model for artificial night-sky illumination“). Je Quelle `[I, s]` — ihre Lichtstärke in cd (die Leuchte des
    // Gesetzes, isotrop; ihre Haube unten, `oben`) und ihr waagrechter Abstand zum Auge in m — die Zenit-Leuchtdichte
    // L = I · ∫ β(z) p(Θ) T(z) a(ψ) ÷ (s² + z²) dz über die Höhe z (a die Abstrahlung der Haube, unten): β die Streuung der Luft des Gesetzes (foundry-core
    // `ATMO_GESETZ`: Rayleigh `luft.betaRayleigh` mit `rayleighH`; der Dunst der klaren Luft — Koschmieder −ln(`kontrast`) ÷
    // `sichtKlarM` über dem Rayleigh — × `mieAlbedo` mit `luft.skalenHoeheM`), p die Phase (Rayleigh 3 ÷ 16π · (1 + cos² Θ),
    // Henyey-Greenstein `mieG`; cos Θ = −z ÷ √(s² + z²): das Licht geht hinauf, der Blick hinab), T der Durchlass hinauf und
    // zurück, ρ der Boden der Atmosphäre (`ATMO_BODEN`: was der Boden unter der Leuchte nach oben zurückwirft, Lambert, cos ψ =
    // z ÷ √(s² + z²)). Gerechnet im Logarithmus der Höhe (`GLOCKE.schritte` Mittelpunkte von s ÷ 100 bis 60 km) → cd/m², EINMAL
    // je Luft als Tafel über den Abstand (`GLOCKE.s`, `GLOCKE.stufen` Stufen im Logarithmus; dazwischen log-log, J ~ 1/s) — die
    // Wahl der Leuchten (40 Quellen) kostet so ein Nachschlagen je Quelle statt 6 ms Integral. Nicht gerechnet: das Fenster
    // (sein Licht geht waagrecht hinaus) und die Wolke (unter der Decke wirft sie die Glocke vielfach zurück). Bezug: der klare
    // Stadthimmel 1,1·10⁻² cd/m² (Jechow u. a. 2020), der Himmel ohne Leuchten das Sternen-Licht oben (1,6·10⁻⁴).
    // `stufe`: die Glocke der Welt steht in Viertel-Stufen (EV) — die Himmels-Sicht zeichnet nur, wenn sie eine Stufe wandert.
    // DIE LEUCHTE TRÄGT EINE HAUBE (nacht7 8.12.; Garstang 1986, PASP 98:364, Gl. 2: die Abstrahlung einer Siedlung je Lumen
    // I(ψ) = [2 G (1 − F) cos ψ + 0,554 F ψ⁴] ÷ 2π, ψ der Zenitwinkel des Strahls, F = 0,10 der Anteil, der unmittelbar nach oben
    // geht — und der nahe der Waagrechten, ψ⁴ —, G die Albedo des Bodens unter ihr): `oben` = F. Das Licht der Leuchte des
    // Gesetzes (isotrop, Φ = 4π I) geht so zu 1 − F nach unten und kehrt nur über den Boden zum Himmel zurück, der Kern trägt
    // 2 · [0,554 F ψ⁴ + 2 ρ (1 − F) cos ψ] statt 1 + 2 ρ cos ψ. Bis hier strahlte sie senkrecht hinauf, wie sie nach unten strahlt:
    // jede Leuchte nah dem Auge goss ihre volle Stärke in die Säule über ihm (J ~ 1/s), die Glocke des Studios bild stand bei
    // 4,8·10⁻⁴ cd/m² (das Dreifache des Himmels ohne Leuchten, der Markt der Welt 6,0·10⁻⁵) und färbte die Nacht kupfern, wo
    // keine Laterne stand. Band: das Dorf trägt 0,1–1 × den natürlichen Himmel (Falchi u. a. 2016, Science Advances 2:e1600377).
    const GLOCKE = Object.freeze({ schritte: 48, s: Object.freeze([1, 20000]), stufen: 64, stufe: 0.25, oben: 0.1 });
    // DIE LUFT STREUT DIE LEUCHTE JE KANAL (himmel1 9.12., Glied Licht/Luft): Rayleigh mit der Tiefe des Kanals (`rayleighTiefe[k]`
    // ÷ `rayleighTiefe[1]`, blau 2,3 × grün, rot 0,44 ×) und der Dunst nach Ångström (`mieAngstroem`) — die Glocke trägt den Ton der
    // Leuchte MAL dem, was die Luft von ihm zum Auge streut. Bis hier rechnete sie EINE Streuung bei 550 nm und färbte den Himmel in
    // der Farbe der Leuchten: über dem Sternen-Licht (blau) stand die kupferne Glocke, die Nacht des Studios bild lag violett
    // (Zenit-Farbton 264° bei Sonne −12°). → J je Kanal k (0 rot, 1 grün = die Glocke bei 550 nm, 2 blau)
    function glockeKern(s, G, k = 1) {
        const L = G.luft;
        const bR = (L.betaRayleigh * G.rayleighTiefe[k]) / G.rayleighTiefe[1];
        const bD = dunstKlar(G) * (G.wellenNm[k] / 550) ** -G.mieAngstroem;
        const [hR, hD, g] = [G.rayleighH, L.skalenHoeheM, G.mieG];
        const rho = lumaVon(ATMO_BODEN);
        const F = GLOCKE.oben;
        // die optische Tiefe von 0 bis z (senkrecht)
        const tau = (z) => bR * hR * (1 - Math.exp(-z / hR)) + bD * hD * (1 - Math.exp(-z / hD));
        const [a, b] = [Math.log(s / 100), Math.log(60000)];
        const du = (b - a) / GLOCKE.schritte;
        let J = 0;
        for (let i = 0; i < GLOCKE.schritte; i++) {
            const z = Math.exp(a + (i + 0.5) * du);
            const d = Math.hypot(s, z);
            const c = -z / d; // cos Θ
            const pR = (3 / (16 * Math.PI)) * (1 + c * c);
            const pD = (1 - g * g) / (4 * Math.PI * (1 + g * g - 2 * g * c) ** 1.5);
            const streu = bR * Math.exp(-z / hR) * pR + bD * G.mieAlbedo * Math.exp(-z / hD) * pD;
            const T = Math.exp(-tau(z) * (1 + d / z));
            // dz = z · du (der Logarithmus der Höhe)
            // die Haube (`GLOCKE.oben`, Garstang Gl. 2): ψ = atan(s ÷ z), unmittelbar hinauf nur nahe der Waagrechten, sonst der Boden
            const psi = Math.atan2(s, z);
            const ab = 2 * (0.554 * F * psi ** 4 + 2 * rho * (1 - F) * (z / d));
            J += (streu * T * ab * z * du) / (d * d);
        }
        return J;
    }
    const glockeTafeln = new WeakMap();
    // → [J rot, J grün, J blau] in cd/m² je Kanal (grün: die Glocke bei 550 nm, wie bis hier die eine Zahl)
    function lichtGlocke(quellen, G = KERN.ATMO_GESETZ) {
        let t = glockeTafeln.get(G);
        if (!t) {
            const [a, b] = GLOCKE.s.map(Math.log);
            t = { a, du: (b - a) / GLOCKE.stufen, lnJ: [0, 1, 2].map(() => new Float64Array(GLOCKE.stufen + 1)) };
            for (let k = 0; k < 3; k++)
                for (let i = 0; i <= GLOCKE.stufen; i++) t.lnJ[k][i] = Math.log(glockeKern(Math.exp(a + i * t.du), G, k));
            glockeTafeln.set(G, t);
        }
        const summe = [0, 0, 0];
        for (const [I, s] of quellen) {
            if (!(I > 0)) continue;
            const x = Math.max(0, Math.min(GLOCKE.stufen, (Math.log(Math.max(GLOCKE.s[0], s)) - t.a) / t.du));
            const i = Math.min(GLOCKE.stufen - 1, Math.floor(x));
            for (let k = 0; k < 3; k++) summe[k] += I * Math.exp(t.lnJ[k][i] + (x - i) * (t.lnJ[k][i + 1] - t.lnJ[k][i]));
        }
        return summe;
    }
    // DIE GPU-LEINE (Welt `_gpuLeineFrei`, Bühne `buehneZeichnet`): höchstens so viele Bilder zugleich auf der GPU unterwegs — mehr
    // ist nur Eingabe-Verzug (gemessen 04.10.: 600 ms bei ≈ 10 Frames in der Schlange), nie mehr Durchsatz.
    const GPU_FRAMES_IM_FLUG = 2;

    // DAS SCHIRM-DREIECK: EIN Dreieck über den ganzen Schirm in der Form von r184 `QuadMesh` (Lage [-1,3 · -1,-1 · 3,-1], uv
    // [0,-1 · 0,1 · 2,1], Ortho-Kamera ±1 in `userData.kamera`), sein Fragment aus `fn()` — die Pässe der Atmosphäre und das
    // Ausgabe-Dreieck jeder Bühne (`_buehneRender`) teilen Geometrie und Kamera.
    let schirmForm = null;
    function schirmDreieck(fn, name) {
        const THREE = globalThis.THREE;
        const D =
            schirmForm ||
            (schirmForm = {
                g: new THREE.BufferGeometry()
                    .setAttribute("position", new THREE.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3))
                    .setAttribute("uv", new THREE.Float32BufferAttribute([0, -1, 0, 1, 2, 1], 2)),
                kamera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
            });
        const m = new THREE.MeshBasicNodeMaterial();
        m.name = name;
        m.fragmentNode = fn();
        m.depthTest = false;
        m.depthWrite = false;
        m.toneMapped = false;
        m.fog = false;
        const q = new THREE.Mesh(D.g, m);
        q.name = name;
        q.frustumCulled = false;
        q.userData.kamera = D.kamera;
        return q;
    }

    // DIE RICHTUNG DER EQUIREKT-LAGE (die Umkehr von r184 `equirectUV`): uv → Einheits-Richtung, φ = (u − ½)·2π, Höhe = (v − ½)·π
    // — so malt die Umgebung (`passUmgebung`), so tastet die Himmels-Sonde des Lichts der Welt ab (`_weltLichtHimmel`).
    function umgebungRichtung(q) {
        const phi = q.x.sub(0.5).mul(2 * Math.PI);
        const el = q.y.sub(0.5).mul(Math.PI);
        return globalThis.THREE.TSL.vec3(el.cos().mul(phi.cos()), el.sin(), el.cos().mul(phi.sin()));
    }

    // DIE TAFELN (EINMAL je Szene): Fragment-Pässe in RenderTargets — EIN Pfad für WebGPU und WebGL (Compute hätte unter
    // WebGL keinen Himmel). Transmittance 256×64 (Bruneton-Parametrisierung) und Mehrfachstreuung Ψ_ms 32×32 (Hillaire Gl.
    // 5–9) je Medium, die Himmels-Sicht 192×108 (Azimut absolut, Breite quadratisch um den Horizont) je Stufe der Sonne,
    // die Umgebung 128×64 (Equirekt, die Vorlage von PMREM) im groben Takt der Umgebung. Die Leser: die Kuppel und die Luft
    // (`himmelFarbe`), der Spiegel des Wassers, die Umgebung (PMREM, der Film des Tors). `o.G` das Gesetz der Luft (die Welt: ihr
    // Himmel, `_atmoGesetz`), `o.M` das Medium (`_atmoMediumJetzt`), `o.teilen` legt die Uniforms in ihre Gruppe (die Welt: die
    // renderGroup, `_uniformHeimatTeilen` — Kuppel und Luft sind Stoffe der Szene). → die Tafeln (Uniforms, Ziele, Pässe).
    function atmoTafeln(o) {
        const THREE = globalThis.THREE;
        const teilen = o.teilen || ((u) => u);
        if (typeof THREE === "undefined" || !THREE.TSL || !THREE.MeshBasicNodeMaterial || !THREE.RenderTarget)
            throw new Error("Die Atmosphäre: THREE trägt TSL/MeshBasicNodeMaterial/RenderTarget nicht (Vendor)");
        const T = THREE.TSL;
        const { Fn, float, vec2, vec3, vec4, uv, texture, exp, sqrt, max, clamp, select, Loop, If, dot, length } = T;
        const G = o.G;
        const Z = ATMO_LUT;
        // DER BODEN DER LUFT IST DER RADIUS DES PLANETEN (horizont1 9.12., Karte 2 planet.geologie.platten#3): RG ist eine Uniform (`U.RG`, km),
        // die Welt setzt sie aus ihrem Gesetz (`_atmoGesetz`: erdeM aus `_sonnenAnker.koerper.radiusKm`); die Dicke der Luft `DK` bleibt die
        // des Gesetzes. Bis hier stand RG als Zahl im Graphen (6 360 km, Bruneton) — der Horizont jeder Tafel war die Tangente dieser Zahl
        const DK = (G.randM - G.erdeM) / 1000;
        const PI = Math.PI;
        const M = o.M;
        const U = teilen({
            betaR: T.uniform(new THREE.Vector3().fromArray(M.betaR)),
            HR: T.uniform(M.HR),
            HM: T.uniform(M.HM),
            mieExt: T.uniform(new THREE.Vector3().fromArray(M.mieExt)),
            mieSca: T.uniform(new THREE.Vector3().fromArray(M.mieSca)),
            g: T.uniform(M.g),
            ozon: T.uniform(new THREE.Vector3().fromArray(M.ozon)),
            albedo: T.uniform(new THREE.Vector3().fromArray(M.albedo)),
            erde: T.uniform(new THREE.Vector3().fromArray(ATMO_ERDE)),
            hKm: T.uniform(0.002),
            RG: T.uniform(G.erdeM / 1000), // der Boden der Luft (km): der Radius des Planeten der Welt
            sonne: T.uniform(new THREE.Vector3(0, 1, 0)),
            mond: T.uniform(new THREE.Vector3(0, -1, 0)),
            // DAS LICHT JETZT — DIE EINHEIT DER TAFELN (`tafelEinheit`): die Tafeln tragen den Himmel je Einheit des Lichts der
            // Stunde, der Leser (`himmelFarbe`, die Wolke) multipliziert sie. Am Tag ist sie E0 (`_atmoE0`: die Tages-Intensität
            // ist linear und zeichnet keine Tafel neu), unter dem Horizont fällt sie mit der Dämmerung bis auf das Licht der
            // Nacht: die Tafeln sind Halb-Float (kleinste volle Zahl 6·10⁻⁵) — der Mond in der EINEN Skala je Einheit E0 stand bei
            // 10⁻⁷, der Himmel um ihn in Stufen-Ringen (licht-eine-skala, GTX 1050)
            licht: T.uniform(1),
            // die Sonne, der Mond (Purkinje-Hue × MOONLIGHT × Wetter) und das Sternen-Licht (die Zenit-Leuchtdichte des Gesetzes ×
            // der Anteil der Nacht, `_atmoSternenLicht`) in Einheiten von `licht`
            sonneE: T.uniform(1),
            mondE: T.uniform(new THREE.Vector3(0, 0, 0)),
            nachtE: T.uniform(new THREE.Vector3(0, 0, 0)),
            toenung: T.uniform(new THREE.Vector3(1, 1, 1)),
            // das Ergrauen des Himmels unter der Decke des Wetters (0 klar … 1 grau, `himmelGrau`; die Bühne trägt 0)
            grau: T.uniform(0),
        });
        const RG = U.RG, RT = U.RG.add(DK), RG2 = U.RG.mul(U.RG);
        const H2 = RT.mul(RT).sub(RG2), H = sqrt(H2);
        // DAS ERBE DER PUFFER (studio20 7.12.; Band: Unreal Live Coding und Unity Shader Reload binden die LEBENDEN Puffer — Ziele und
        // Uniform-Objekte überleben den Reload, nur der Code dahinter wechselt): baut ein neuer Text das Licht einer stehenden Bühne
        // (`o.erbe`, das alte A), zeichnen die neuen Pässe in DIESELBEN Ziele (nach Name und Größe) und binden DIESELBEN Uniform-Objekte
        // (je Schlüssel; ein neuer Schlüssel bleibt neu) — kein Leser der Tafeln wechselt seinen Schlüssel, kein Programm baut neu.
        // Bis hier legte jeder Licht-Tausch neue Tafeln an: `environmentNode` und `fogNode` wechselten, jedes Programm baute neu, im
        // ersten Bild fehlten Grund, Himmel, Haus und Leiber (studio19 Zug 338, Tag: dunkel 15 → 78 %)
        const erbe = o.erbe || null;
        if (erbe) erbeUniformen(U, erbe.U);
        const geerbt = erbe ? [erbe.rtT, erbe.rtMS, erbe.rtSV, erbe.rtEq, erbe.rtBS].filter(Boolean) : [];
        const angelegt = []; // der Nerv des Erbes: die Ziele, die dieser Bau NEU anlegte (im Erbe leer)
        const ziel = (w, h, wrapS, name) => {
            const alt = geerbt.find((rt) => rt.name === name && rt.width === w && rt.height === h);
            if (alt) return alt;
            angelegt.push(name);
            const rt = new THREE.RenderTarget(w, h, {
                type: THREE.HalfFloatType,
                depthBuffer: false,
                generateMipmaps: false,
                minFilter: THREE.LinearFilter,
                magFilter: THREE.LinearFilter,
            });
            rt.name = name;
            rt.texture.name = name;
            rt.texture.wrapS = wrapS || THREE.ClampToEdgeWrapping;
            rt.texture.wrapT = THREE.ClampToEdgeWrapping;
            return rt;
        };
        const rtT = ziel(Z.durchlass[0], Z.durchlass[1], null, "atmo-durchlass");
        const rtMS = ziel(Z.mehrfach[0], Z.mehrfach[1], null, "atmo-mehrfach");
        const rtSV = ziel(Z.himmel[0], Z.himmel[1], THREE.RepeatWrapping, "atmo-himmel");
        const rtEq = ziel(Z.umgebung[0], Z.umgebung[1], THREE.RepeatWrapping, "himmel-umgebung");
        const rtBS = ziel(Z.bestrahlung[0], Z.bestrahlung[1], null, "atmo-bestrahlung");
        rtEq.texture.mapping = THREE.EquirectangularReflectionMapping;
        // ── das Medium als Knoten (h in km über dem Bezug) ──
        const dichteO = (h) =>
            max(
                float(1).sub(
                    h
                        .sub(G.ozon.mitteM / 1000)
                        .abs()
                        .div(G.ozon.halbM / 1000)
                ),
                0
            );
        const streuR = (h) => U.betaR.mul(exp(h.negate().div(U.HR)));
        const streuM = (h) => U.mieSca.mul(exp(h.negate().div(U.HM)));
        const ext = (h) =>
            streuR(h)
                .add(U.mieExt.mul(exp(h.negate().div(U.HM))))
                .add(U.ozon.mul(dichteO(h)));
        const subUv = (x, n) =>
            clamp(x, 0, 1)
                .mul(1 - 1 / n)
                .add(0.5 / n);
        const ausUv = (u, n) => clamp(u.sub(0.5 / n).div(1 - 1 / n), 0, 1);
        const amBoden = (r, mu) =>
            T.and(
                mu.lessThan(0),
                r
                    .mul(r)
                    .mul(mu.mul(mu).sub(1))
                    .add(RG2)
                    .greaterThanEqual(0)
            );
        const zumRand = (r, mu) =>
            r
                .negate()
                .mul(mu)
                .add(
                    sqrt(
                        max(
                            r
                                .mul(r)
                                .mul(mu.mul(mu).sub(1))
                                .add(RT.mul(RT)),
                            0
                        )
                    )
                );
        const zumBoden = (r, mu) =>
            r
                .negate()
                .mul(mu)
                .sub(
                    sqrt(
                        max(
                            r
                                .mul(r)
                                .mul(mu.mul(mu).sub(1))
                                .add(RG2),
                            0
                        )
                    )
                );
        const durchlass = (r, mu) => {
            const rho = sqrt(max(r.mul(r).sub(RG2), 0));
            const d = max(zumRand(r, mu), 0);
            const dMin = RT.sub(r);
            const dMax = rho.add(H);
            const xmu = d.sub(dMin).div(max(dMax.sub(dMin), 1e-4));
            const tau = texture(rtT.texture, vec2(subUv(xmu, Z.durchlass[0]), subUv(rho.div(H), Z.durchlass[1]))).level(
                float(0)
            ).rgb;
            return select(amBoden(r, mu), vec3(0), exp(tau.negate()));
        };
        // DIE TAFELN MISCHEN IM LOGARITHMUS (licht-stetig): das Licht der Dämmerung fällt exponentiell mit der Sonnenhöhe (0,4–0,5
        // Dekaden je Grad, Brown 1952 / USNO Circular 171), der Filter der GPU mischt zwei Texel linear. Ψ_ms trug 32 Texel linear
        // über cos Sonnen-Zenit — um den Horizont 3,6° weit, die Luft unten im Schatten der Erde lebt dort allein von ihm: linear im
        // Licht gemischt, knickte das Himmelslicht an jedem Texel (Sonne −5,38°: das Bild stieg je 0,002 der Uhr 0,82, dann 1,67 EV,
        // Radeon 7ef6fb25 — Täter-Pass „Himmel“ +0,49 → +1,05; im Logarithmus gemischt blieb der Knick der Steigung, wiese Uhr 0,766
        // −0,10 EV, GTX f53f05ea — darum liegt Ψ_ms quadratisch dicht um den Horizont, `msLage`). Die Durchlass-Tafel trägt die
        // optische Tiefe τ (der Filter mischt sie linear, exakt für das exponentielle Gesetz) und Ψ_ms den Logarithmus über dem Boden
        // ihrer Ablage (`MS_LOG`, bei der kleinsten Stufe des Halb-Floats); ihr EINER Leser (`durchlass`, `mehrfach`) kehrt die Ablage um.
        // Dasselbe Gesetz mischt die Bestrahlungs-Tafel auf der CPU (`bestrahlung`).
        // DER BODEN DER ABLAGE IST EINE ZAHL DES HALB-FLOATS (nachthimmel-einig): ln 2^−24 = −16,6355 liegt zwischen zwei Stufen der
        // Tafel (−16,640625 und −16,625); D3D schneidet zur Null (−16,625), der Leser las e^−16,625 − 2^−24 = 6,24e-10 statt 0 —
        // Licht jeder Quelle im Erdschatten. Nachts ohne Mond wiegt die Sonne E0 ÷ Sternen-Licht = 2,63e8 (`tafelEinheit`): die
        // Himmels-Sicht trug 5,6e-9 Welt-Einheiten Dämmerung bei −22,08°, 20 % über dem Sternen-Licht des Orts (Radeon 12029279:
        // Umgebung 3,288e-8 gegen 2,740e-8; ohne die Sonne 2,728e-8). Der Boden ist darum −16,625 selbst: Ψ = 0 liegt GENAU auf
        // ihm (der Schreiber klemmt, sein Boden einen Hauch darunter), und der Leser zieht einen Hauch mehr ab — 2^−14 deckt den
        // Fehler von exp und log der GPU (≤ 36 ULP, WGSL) in beiden Rundungen.
        // Quelle: USNO Circular 171 (Brown 1952) — unter −18° trägt die Sonne kein Licht mehr zum Himmel, die astronomische Nacht
        const MS_LOG = -16.625;
        const MS_BODEN = Math.exp(MS_LOG);
        const MS_HAUCH = 2 ** -14;
        // die Lage von cos Sonnen-Zenit in Ψ_ms (u ∈ [0, 1]): quadratisch um den Horizont, μ = c·|c| mit c = 2u − 1 — dieselbe Lage
        // wie die Bestrahlungs-Tafel (`bestrahlung`); `passMehrfach` legt jeden Texel an ihre Umkehr
        const msLage = (mus) => mus.sign().mul(mus.abs().min(1).sqrt()).add(1).mul(0.5);
        // Ψ_ms in Zeilen LINEAR in der Höhe (Hillaire): die zweite Zeile liegt bei 3,2 km. Quadratisch (w = √(h/H), Zeilen bei 0,
        // 0,10, 0,42, 0,94 km — w4-ferne-blau, Duv −0,001 am Horizont) löste die Grenzschicht des Dunsts auf und hob im dichten
        // Dunst des Regens das Licht des Himmels: das Regenbild stieg über das der Sonne (werkbank licht --naesse, Radeon: Wiese
        // 0,966 → 1,012, Dorf 0,951 → 1,050; gate:naesse:echt ROT) — heil-w4-ferne-blau.
        const mehrfach = (h, mus) =>
            max(
                exp(
                    texture(
                        rtMS.texture,
                        vec2(subUv(msLage(mus), Z.mehrfach[0]), subUv(h.div(DK), Z.mehrfach[1]))
                    ).level(float(0)).rgb
                ).sub(MS_BODEN * (1 + MS_HAUCH)),
                vec3(0)
            );
        const phaseR = (nu) =>
            nu
                .mul(nu)
                .add(1)
                .mul(3 / (16 * PI));
        const phaseM = (nu) => {
            const g2 = U.g.mul(U.g);
            return g2.oneMinus().div(
                g2
                    .add(1)
                    .sub(U.g.mul(nu).mul(2))
                    .pow(1.5)
                    .mul(4 * PI)
            );
        };
        // ── Transmittance: je Texel der Durchlass (r, mu) bis zum Rand ──
        const passDurchlass = Fn(() => {
            const q = uv();
            const xmu = ausUv(q.x, Z.durchlass[0]);
            const rho = ausUv(q.y, Z.durchlass[1]).mul(H).toVar();
            const r = sqrt(rho.mul(rho).add(RG2)).toVar();
            const dMin = RT.sub(r);
            const d = dMin.add(xmu.mul(rho.add(H).sub(dMin))).toVar();
            const mu = clamp(
                select(
                    d.lessThan(1e-4),
                    float(1),
                    H2
                        .sub(rho.mul(rho))
                        .sub(d.mul(d))
                        .div(r.mul(d).mul(2))
                ),
                -1,
                1
            ).toVar();
            const tau = vec3(0).toVar();
            const N = Z.schritte.durchlass;
            const dt = d.div(N).toVar();
            Loop({ start: 0, end: N, type: "float", name: "s" }, ({ s }) => {
                const t = s.add(0.5).mul(dt);
                const hi = max(sqrt(t.mul(t).add(r.mul(mu).mul(t).mul(2)).add(r.mul(r))).sub(RG), 0);
                tau.addAssign(ext(hi).mul(dt));
            });
            return vec4(tau, 1); // die optische Tiefe: `durchlass` liest exp(−τ)
        });
        // ── Ψ_ms: je (cos Sonnen-Zenit, Höhe) die Mehrfachstreuung (Hillaire Gl. 5–9), 8 × 8 Richtungen, Boden = die Erde (`ATMO_ERDE`) ──
        const passMehrfach = Fn(() => {
            const q = uv();
            const cMs = ausUv(q.x, Z.mehrfach[0]).mul(2).sub(1).toVar();
            const mus = cMs.mul(cMs.abs()).toVar();
            const h = max(ausUv(q.y, Z.mehrfach[1]).mul(DK), 0.001).toVar();
            const r = h.add(RG).toVar();
            const sun = vec3(sqrt(max(float(1).sub(mus.mul(mus)), 0)), mus, 0).toVar();
            const Lsum = vec3(0).toVar();
            const Fsum = vec3(0).toVar();
            const N = Z.schritte.mehrfach;
            Loop({ start: 0, end: 64, type: "float", name: "k" }, ({ k }) => {
                const a = k.div(8).floor();
                const b = k.sub(a.mul(8));
                const mu = a
                    .add(0.5)
                    .mul(2 / 8)
                    .sub(1)
                    .toVar();
                const sv = sqrt(max(float(1).sub(mu.mul(mu)), 0));
                const phi = b.add(0.5).mul((2 * PI) / 8);
                const v = vec3(sv.mul(phi.cos()), mu, sv.mul(phi.sin())).toVar();
                const boden = amBoden(r, mu).toVar();
                const tMax = select(boden, zumBoden(r, mu), zumRand(r, mu)).toVar();
                const thr = vec3(1).toVar();
                const L = vec3(0).toVar();
                const F = vec3(0).toVar();
                const tAlt = float(0).toVar();
                Loop({ start: 0, end: N, type: "float", name: "s" }, ({ s }) => {
                    const tE = tMax.mul(s.add(1).div(N).pow(2)).toVar();
                    const tM = tMax.mul(s.add(0.5).div(N).pow(2));
                    const dt = tE.sub(tAlt).toVar();
                    tAlt.assign(tE);
                    const p = vec3(v.x.mul(tM), r.add(v.y.mul(tM)), v.z.mul(tM)).toVar();
                    const ri = length(p).toVar();
                    const hi = max(ri.sub(RG), 0).toVar();
                    const sca = streuR(hi).add(streuM(hi)).toVar();
                    const e = max(ext(hi), vec3(1e-7)).toVar();
                    const tr = exp(e.negate().mul(dt)).toVar();
                    const integ = tr.oneMinus().div(e).toVar();
                    L.addAssign(
                        thr
                            .mul(sca)
                            .mul(durchlass(ri, dot(p, sun).div(ri)))
                            .mul(integ)
                            .mul(1 / (4 * PI))
                    );
                    F.addAssign(thr.mul(sca).mul(integ));
                    thr.mulAssign(tr);
                });
                If(boden, () => {
                    const gp = vec3(v.x.mul(tMax), r.add(v.y.mul(tMax)), v.z.mul(tMax)).toVar();
                    const gr = length(gp).toVar();
                    const nl = max(dot(gp, sun).div(gr), 0).toVar();
                    L.addAssign(
                        thr
                            .mul(durchlass(gr, nl))
                            .mul(nl)
                            .mul(U.erde)
                            .mul(1 / PI)
                    );
                });
                Lsum.addAssign(L);
                Fsum.addAssign(F);
            });
            const fms = Fsum.div(64);
            // DIE SONNEN-SICHT DES STREUPUNKTS (licht2 8.12., erleben.bild.himmel#2): Hillaire 2020 (§5.5, Gl. 7–9) nimmt an, die Luft um
            // den Punkt stehe im selben Licht wie er — die Reihe 1/(1 − f_ms) baut die höheren Ordnungen aus der Nachbarschaft. Am Rand
            // des Erdschattens fällt die Annahme: tief im Schatten ist die Nachbarschaft dunkel, die Reihe trug das Licht der fernen
            // besonnten Schichten trotzdem hinein (Sonne −6°: 4,60 lx gegen USNO 3,01, die Einfachstreuung allein 3,04). Ψ_ms gilt darum
            // mit der Sicht der Sonne am Punkt: die Höhe des Strahls zur Sonne über dem Boden (z = r·√(1 − μs²) − R, für μs < 0), weich
            // über eine Skalenhöhe der Luft (`HR`, die Weite der Nachbarschaft) — besonnt und am Tag 1, ab einer Skalenhöhe im Schatten 0.
            // Quelle: Hulburt 1953, JOSA 43:113 — Einfachstreuung mit Chappuis-Ozon trägt die Dämmerung 0° … −6°
            const zSonne = r.mul(sqrt(max(float(1).sub(mus.mul(mus)), 0))).sub(RG);
            const sicht = select(mus.lessThan(0), T.smoothstep(U.HR.negate(), U.HR, zSonne), float(1));
            // der Logarithmus über dem Boden der Ablage (`MS_LOG`, nie darunter): `mehrfach` liest exp(x) − Boden
            return vec4(
                max(T.log(max(Lsum.div(64).div(max(fms.oneMinus(), vec3(1e-4))).mul(sicht), vec3(0)).add(MS_BODEN * (1 - MS_HAUCH))), vec3(MS_LOG)),
                1
            );
        });
        // ── die Himmels-Sicht: Richtung ↔ Texel (Azimut absolut, Breite quadratisch um den Horizont des Auges) ──
        const horizontEl = () => T.acos(RG.div(U.hKm.add(RG))).negate();
        // die Breite der Tafel zur Höhe `el` (rad) — Richtungen gleicher Höhe teilen sie (das Band des Grats, `_horizontHimmel`)
        const himmelBreite = (el) => {
            const hz = horizontEl().toVar();
            const oben = sqrt(max(el.sub(hz).div(float(PI / 2).sub(hz)), 0))
                .mul(0.5)
                .add(0.5);
            const unten = float(0.5).sub(sqrt(max(hz.sub(el).div(float(PI / 2).add(hz)), 0)).mul(0.5));
            return subUv(select(el.greaterThanEqual(hz), oben, unten), Z.himmel[1]);
        };
        const himmelUv = (dir) => {
            const el = T.asin(clamp(dir.y, -1, 1)).toVar();
            const v = himmelBreite(el);
            const u = T.atan(dir.z, dir.x)
                .div(2 * PI)
                .add(1)
                .fract();
            return vec2(u, v);
        };
        // DER MARSCH längs v: die Quellen (Richtung, Gewicht in Einheiten von E0 — die Sonne 1, der Mond `mondE`) und das
        // Sternen-Licht (`nacht`, in E0). Die Himmels-Sicht ruft ihn mit Sonne, Mond und Sternen, die Bestrahlungs-Tafel mit
        // EINER Quelle je Sonnenhöhe — derselbe Marsch, dieselbe Streuung, dieselben Tafeln. `einfach` (ein vec3-Var, wenn der
        // Rufer ihn reicht) sammelt die EINFACHE Streuung der ersten Quelle (die Sonne) — den Teil, den ein Schatten aus der Luft
        // nimmt (der Luftschatten der Welt, `_luftEnsure`); die Mehrfachstreuung Ψ_ms bleibt im Schatten.
        const marsch = (v, quellen, nacht, einfach = null) => {
            const r0 = U.hKm.add(RG).toVar();
            const mu = v.y;
            const boden = amBoden(r0, mu).toVar();
            const tMax = select(boden, zumBoden(r0, mu), zumRand(r0, mu)).toVar();
            const ph = quellen.map((q) => {
                const nu = dot(v, q.dir);
                return vec2(phaseR(nu), phaseM(nu)).toVar();
            });
            const thr = vec3(1).toVar();
            const L = vec3(0).toVar();
            const tAlt = float(0).toVar();
            let erste = null;
            const N = Z.schritte.himmel;
            Loop({ start: 0, end: N, type: "float", name: "s" }, ({ s }) => {
                const tE = tMax.mul(s.add(1).div(N).pow(2)).toVar();
                const tM = tMax.mul(s.add(0.5).div(N).pow(2));
                const dt = tE.sub(tAlt).toVar();
                tAlt.assign(tE);
                const p = vec3(v.x.mul(tM), r0.add(v.y.mul(tM)), v.z.mul(tM)).toVar();
                const ri = length(p).toVar();
                const hi = max(ri.sub(RG), 0).toVar();
                const sR = streuR(hi).toVar();
                const sM = streuM(hi).toVar();
                const sca = sR.add(sM).toVar();
                const S = quellen
                    .map((q, i) => {
                        const muQ = dot(p, q.dir).div(ri).toVar();
                        const ein = durchlass(ri, muQ)
                            .mul(sR.mul(ph[i].x).add(sM.mul(ph[i].y)))
                            .toVar();
                        if (i === 0) erste = q.gewicht ? q.gewicht.mul(ein) : ein;
                        const s = ein.add(mehrfach(hi, muQ).mul(sca));
                        return q.gewicht ? q.gewicht.mul(s) : s;
                    })
                    .reduce((a, b) => a.add(b))
                    .toVar();
                const e = max(ext(hi), vec3(1e-7)).toVar();
                const tr = exp(e.negate().mul(dt)).toVar();
                L.addAssign(thr.mul(S).mul(tr.oneMinus().div(e)));
                if (einfach) einfach.addAssign(thr.mul(erste).mul(tr.oneMinus().div(e)));
                thr.mulAssign(tr);
            });
            // DAS STERNEN-LICHT (D3-2, `ATMO_GESETZ.nacht`): über dem Horizont leuchtet der Nachthimmel selbst — schräg durch die
            // leuchtende Schicht gesehen länger (van Rhijn: X = 1 ÷ √(1 − q² sin² z), q das Verhältnis der Radien von Auge und Schicht),
            // und die Luft nimmt davon nur, was sie NICHT zurückstreut (silhouette-land): eine leuchtende Schicht über der ganzen Luft
            // erhellt sie von allen Seiten — was ein Strahl aus der Schicht verliert, streuen die Nachbarn in ihn hinein. Das Gesetz
            // des dunklen Himmels (Krisciunas & Schaefer 1991, PASP 103:1033, Gl. 2): B(z) = B_zen · X · 10^(−0,4 k (X − 1)) — die
            // Dämpfung k ist die des Zenits (hier der Durchlass der EINEN Luft vom Auge senkrecht hinauf, je Kanal), sie wirkt mit
            // X − 1, und `nacht` bleibt, was sein Gesetz sagt: die Zenit-Leuchtdichte am Auge. Der Horizont steht so 2,6–3,6 × heller als
            // der Zenit (die Natur: der Ring des Luftleuchtens um 10° über dem Horizont, K&S Abb. 2), die Silhouette des Lands steht
            // davor. Bis hier dämpfte der Durchlass des GANZEN Strahls (`thr`, am Horizont ~38 Luftmassen bis zum Rand) das Leuchten:
            // GTX 1050, Dorf 00 Uhr, Blick nach Westen aus 40 m — der Himmel fiel von Luma 14–16 auf 1 unter 5° Höhe, das Land davor
            // war Schwarz auf Schwarz. Der Boden unter dem Horizont: Lambert mit der Welt-Albedo im Licht von Sonne und Mond.
            If(boden.not(), () => {
                const q = r0.div(RG.add(G.nacht.glutHoeheM / 1000));
                const vanRhijn = float(1).div(sqrt(max(float(1).sub(q.mul(q).mul(float(1).sub(mu.mul(mu)))), 1e-4))).toVar();
                const zenit = max(durchlass(r0, float(1)), vec3(1e-6));
                L.addAssign(nacht.mul(vanRhijn).mul(exp(T.log(zenit).mul(vanRhijn.sub(1)))));
            });
            If(boden, () => {
                const gp = vec3(v.x.mul(tMax), r0.add(v.y.mul(tMax)), v.z.mul(tMax)).toVar();
                const n = gp.div(length(gp)).toVar();
                const gr = length(gp).toVar();
                const E = quellen
                    .map((q) => {
                        const l = max(dot(n, q.dir), 0).toVar();
                        const e = durchlass(gr, l).mul(l);
                        return q.gewicht ? q.gewicht.mul(e) : e;
                    })
                    .reduce((a, b) => a.add(b));
                L.addAssign(
                    thr
                        .mul(E)
                        .mul(U.albedo)
                        .mul(1 / PI)
                );
            });
            return L;
        };
        const passHimmel = Fn(() => {
            const q = uv();
            const phi = q.x.mul(2 * PI).toVar();
            const w = ausUv(q.y, Z.himmel[1]);
            const hz = horizontEl().toVar();
            const c = w.sub(0.5).mul(2).toVar();
            const el = select(
                c.greaterThanEqual(0),
                hz.add(c.mul(c).mul(float(PI / 2).sub(hz))),
                hz.sub(c.mul(c).mul(float(PI / 2).add(hz)))
            ).toVar();
            const ce = el.cos().toVar();
            const v = vec3(ce.mul(phi.cos()), el.sin(), ce.mul(phi.sin())).toVar();
            // Alpha: der Anteil der einfachen Streuung der Sonne an der Leuchtdichte (der Luftschatten, `himmelEinfach`)
            const einfach = vec3(0).toVar();
            const L = marsch(
                v,
                [
                    { dir: U.sonne, gewicht: U.sonneE },
                    { dir: U.mond, gewicht: U.mondE },
                ],
                U.nachtE,
                einfach
            ).toVar();
            const Y = vec3(0.2126, 0.7152, 0.0722);
            return vec4(L, clamp(dot(einfach, Y).div(max(dot(L, Y), 1e-12)), 0, 1));
        });
        // DIE FARBE DES HIMMELS in Richtung `dir` (Welt): die Himmels-Sicht (je Einheit E0) × das Licht jetzt (E0) × die Tönung
        // (Wetter, Feld, Gefühl, DSL — relativ zum Himmel des Studios, `_dayNightApplySkybox`). Leser: die Kuppel, die Luft.
        // Der Texel der Himmels-Sicht in Richtung `dir` (rgb je Einheit E0, Alpha der Anteil der Sonne): ein Leser beider Kanäle
        // reicht ihn `himmelFarbe` und `himmelEinfach` (EINE Abtastung, die Luft der Welt).
        // `himmelTexelUv` an einer Lage der Tafel (u Azimut, v `himmelBreite`): wer die Lage schon kennt, rechnet sie nicht neu
        const himmelTexelUv = (uv) => texture(rtSV.texture, uv).level(float(0));
        const himmelTexel = (dir) => himmelTexelUv(himmelUv(dir));
        const himmelJeLicht = (dir) => himmelTexel(dir).rgb;
        const himmelFarbe = (dir, tx = null) => umgebungLicht(U, tx ? tx.rgb : himmelJeLicht(dir));
        // DER ANTEIL DER SONNE (0 … 1) an der Himmels-Sicht in Richtung `dir`: ihre einfache Streuung (Alpha der Tafel) — was ein
        // Grat der Luft hinter ihm nimmt (der Luftschatten der Welt); die Mehrfachstreuung und der Mond bleiben.
        const himmelEinfach = (dir, tx = null) => (tx || himmelTexel(dir)).a;
        // ── die Umgebung: Equirekt (three `equirectUV`: u = atan(z, x)/2π + ½, v = asin(y)/π + ½) aus der Himmels-Sicht, JE
        // EINHEIT DES LICHTS wie die Tafeln: das Licht jetzt (E0 · Tönung) trägt jeder ihrer Leser je Bild (`_umgebungLicht`) ──
        const passUmgebung = Fn(() => vec4(himmelJeLicht(umgebungRichtung(uv()).toVar()), 1));
        // ── DIE BESTRAHLUNGS-TAFEL (S7): je Texel eine Sonnenhöhe e (quadratisch dicht um den Horizont, e = c·|c|) und die
        // Bestrahlung einer waagrechten Fläche durch den Himmel dieser Sonne, je Einheit E0 — unter dem Horizont im Maß der
        // Dämmerung (`tafelMass`) —, derselbe Marsch wie die Himmels-
        // Sicht über die obere Halbkugel (kosinus-gewichtet, `ATMO_LUT.richtungen`); der letzte Texel trägt das Sternen-Licht je
        // Einheit `nachtE`. Gezeichnet je Medium und Höhe des Auges, EINMAL zurückgelesen (`_himmelsTafelLesen`): die CPU kennt
        // den Himmel jeder Stunde synchron (`_himmelsBestrahlung`), nie eine Lesung nach der Malung.
        const BW = Z.bestrahlung[0];
        const [NT, NP] = Z.richtungen;
        const passBestrahlung = Fn(() => {
            const i = uv().x.mul(BW).floor().toVar();
            const stern = i.greaterThanEqual(BW - 1).toVar();
            const c = i
                .div(BW - 2)
                .mul(2)
                .sub(1)
                .toVar();
            const mus = clamp(c.mul(c.abs()), -1, 1).toVar();
            const sonne = select(stern, vec3(0, -1, 0), vec3(sqrt(max(float(1).sub(mus.mul(mus)), 0)), mus, 0)).toVar();
            const nacht = select(stern, float(1), float(0)).toVar();
            // DAS MASS DER DÄMMERUNG (`tafelMass`, unten): unter dem Horizont wiegt die Quelle ihr Maß — der Marsch ist linear in ihr,
            // der Texel liegt im Maß ab; über dem Horizont und im Sternen-Texel 1
            const mass = select(mus.lessThan(0), T.exp2(clamp(mus, -TAFEL_MASS.tiefe, 0).mul(-TAFEL_MASS.stufenJeSinus)), float(1)).toVar();
            const E = vec3(0).toVar();
            Loop({ start: 0, end: NT * NP, type: "float", name: "k" }, ({ k }) => {
                const a = k.div(NP).floor();
                // DIE RINGE DER DÄMMERUNG: steht die Sonne unter dem Horizont, liegt das Licht des Himmels in einem Band über ihm —
                // die Ringe dort gleich im Raumwinkel (cos θ linear, Gewicht 2 · cos θ: 2,4° · 7,2° · 12° …) statt gleich in der
                // Bestrahlung (der unterste bei 11,8°); über dem Horizont und im Sternen-Texel wie bisher (Gewicht 1)
                const q = a.add(0.5).div(NT).toVar();
                const ct = select(mus.lessThan(0), q, sqrt(float(1).sub(q))).toVar();
                const ring = select(mus.lessThan(0), ct.mul(2), float(1));
                const sv = sqrt(max(float(1).sub(ct.mul(ct)), 0)).toVar();
                const phi = k
                    .sub(a.mul(NP))
                    .add(0.5)
                    .mul((2 * PI) / NP)
                    .toVar();
                E.addAssign(marsch(vec3(sv.mul(phi.cos()), ct, sv.mul(phi.sin())).toVar(), [{ dir: sonne, gewicht: mass }], nacht).mul(ring));
            });
            return vec4(E.mul(PI / (NT * NP)), 1);
        });
        // DER PASS: das Schirm-Dreieck (`_schirmDreieck`) — dieselbe uv-Lage, in der jeder Leser die Tafel abtastet.
        const quad = schirmDreieck;
        const neu = {
            U,
            rtT,
            rtMS,
            rtSV,
            rtEq,
            qT: quad(passDurchlass, "atmo-durchlass"),
            qMS: quad(passMehrfach, "atmo-mehrfach"),
            qSV: quad(passHimmel, "atmo-himmel"),
            qEq: quad(passUmgebung, "atmo-umgebung"),
            rtBS,
            qBS: quad(passBestrahlung, "atmo-bestrahlung"),
            tafelSchluessel: null,
            // DIE LESUNG LEBT MIT DER TAFEL (`_himmelsTafelLesen`): die Bestrahlung auf der CPU, ihre Lese-Nummer, der Anker des Himmels
            // und der Belichtung — sie teilen die Lebenszeit der Tafel, die sie lasen. Als Felder am Wirt fielen sie beim Tausch am
            // Ort (`_weltAbschied`), die Tafel blieb mit ihrem Schlüssel und las nie neu: die Belichtung stand nie mehr, das erste
            // Weltbild jeder Ziel-Welt erst am Deckel (60 s, Radeon 30.10.)
            tafel: null,
            tafelFlug: null,
            tafelNr: 0,
            anker: null,
            belichtung: null,
            himmelFarbe,
            himmelEinfach,
            himmelTexel,
            himmelTexelUv,
            himmelBreite,
            horizontEl,
            durchlass,
            RG,
            mediumBeta: null,
            himmelSchluessel: null,
            himmelVersion: 0,
            tafelnFrisch: false,
            angelegt,
        };
        if (!erbe) return neu;
        // zurück kommt DAS ALTE A (die Luft der Stoffe hält es, `atmoLut === tafeln`: keine neue Luft); die Lesung der Tafel, ihr Anker
        // und die Belichtung bleiben, bis die neue Lesung sie ersetzt — die Belichtung ist ein Zustand der Kamera
        return Object.assign(erbe, neu, { tafel: erbe.tafel, tafelFlug: erbe.tafelFlug, anker: erbe.anker, belichtung: erbe.belichtung });
    }
    // die Uniform-Objekte des Erbes je Schlüssel in den neuen Satz (gleiche Art des Werts, sonst bleibt der neue) → der Satz
    function erbeUniformen(neu, alt) {
        if (!alt) return neu;
        for (const k of Object.keys(neu)) {
            const [a, n] = [alt[k], neu[k]];
            if (!a || !n || a.isNode !== true || n.isNode !== true) continue;
            const art = (u) => (u.value !== null && typeof u.value === "object" ? u.value.constructor : typeof u.value);
            if (art(a) === art(n)) neu[k] = a;
        }
        return neu;
    }

    // DIE BELICHTUNG IST EINE FUNKTION DER LEUCHTDICHTE (licht7 9.12., Wort des Schöpfers: „Das Licht ist EINE physikalische Kette …
    // Belichtung (EV) als Funktion der Himmelsleuchtdichte, nicht nachgeregelt … Die Farbe folgt dem Purkinje-Übergang aus der
    // Leuchtdichte“). Rein, O(1): `la` die Leuchtdichte (cd/m²), an die das Auge angepasst ist — die 18-%-Karte unter dem Licht des
    // Messers (`augeLeuchtdichte`: 0,18 · E ÷ π, das log-Mittel einer Szene). → { la, ev100, schluessel, stufen, photopisch, nachFuss }:
    // ev100 = log2(L · S ÷ K) (ISO 2720, Lagarde & de Rousiers 2014 §4.4: K = 12,5); der SCHLÜSSEL des Auges α(L) = 1,03 − 2 ÷ (2 +
    // log10(L + 1)) und die Abbildung der Karte α ÷ (1 + α) (Krawczyk, Myszkowski, Seidel 2005, „Perceptual Effects in Real-time Tone
    // Mapping“, SCCG: der Schlüssel und Y_r ÷ (1 + Y_r)) — die Stufen sind die Abbildung der Karte bei `la` gegen die unter der
    // Zenit-Sonne (USNO 123 790 lx: 0); `photopisch` der Anteil der Zapfen (CIE 191:2010, log-linear über das mesopische Band 0,005 …
    // 5 cd/m²), `nachFuss` die Stufen, die die Tonkurve hinter ihren Fuß legt (die Stäbchen sehen linear, Ferwerda 1996). Gemessen:
    // die Sonne 10° (11 080 lx) −0,10 · 0° (760 lx) −0,33 · −6° (3,01 lx) −2,77 · −20° (0,0963 lx) −3,75 Stufen; das ganz dunkel-
    // adaptierte Auge (α → 0,03) −3,81. Bis hier stand eine Tag-Achse über die Sonnenhöhe: 10° −0,87 · −6° −1,56 · −20° −2,17.
    function schluesselVon(la) {
        return 1.03 - 2 / (2 + Math.log10(Math.max(0, la) + 1));
    }
    function belichtungVon(la, B = BELICHTUNG) {
        const S = B.schluessel;
        const karte = (x) => {
            const a = schluesselVon(x);
            return a / (1 + a);
        };
        const stufen = Math.log2(karte(la) / karte((0.18 / Math.PI) * S.ankerLx));
        const [lo, hi] = B.mesopisch;
        const photopisch = Math.max(0, Math.min(1, Math.log(Math.max(la, lo) / lo) / Math.log(hi / lo)));
        const ev100 = Math.log2((Math.max(la, 1e-12) * S.iso) / S.kalibrierung);
        return { la, ev100, schluessel: schluesselVon(la), stufen, photopisch, nachFuss: (1 - photopisch) * stufen };
    }
    // DAS AUGE DER NACHT (`nightFactor` der Post-Kette) ist der Anteil der Stäbchen bei der Leuchtdichte des Auges (himmel1 9.12.):
    // EINE Funktion für Welt (bild-himmel) und Bühne (bild-kosten `_buehneKette`) — nie 1 − tag der Sonnenhöhe; ohne Lesung 0
    function nachtAnteil(la, B = BELICHTUNG) {
        return la > 0 ? 1 - belichtungVon(la, B).photopisch : 0;
    }
    // DIE LEUCHTDICHTE DES AUGES am Messer (rein): `w` die Beleuchtungsstärke der waagrechten Karte (rgb, Welt-Einheiten) → die
    // Leuchtdichte der 18-%-Karte in cd/m², nie unter der Nacht der REF (`nachtRefE`, der Boden des Messers wie in `belichtung`)
    function augeLeuchtdichte(w, B = BELICHTUNG) {
        return (0.18 / Math.PI) * Math.max(lumaVon(w), B.nachtRefE) * EINHEIT_LX;
    }
    // DIE STUFEN DER KAMERA (rein): die Blenden-Stufen der 18-%-Karte gegen den Anker beim Licht q (E gegen den Anker, die Zenit-Sonne
    // `schluessel.ankerLx`) — das Gesetz der Leuchtdichte (`belichtungVon`); `h` (Grad) liest es nicht mehr, die Rufer reichen ihn
    // weiter. `B` die Eichung (die Welt reicht ihre, `AnazhRealm.BELICHTUNG`).
    function belichtungStufen(h, q, B = BELICHTUNG) {
        return belichtungVon((0.18 / Math.PI) * Math.max(0, q) * B.schluessel.ankerLx, B).stufen;
    }
    // DER NERV DER KETTE (licht7 9.12., champion „die Ratsche“; Karte 2 planet.kosmos.himmelsmechanik#1): die Stufen, mit denen die
    // Welt ihre Blende SETZT (`stufen`, das Glied der Kamera), sind die des Gesetzes der Leuchtdichte — eine nachgestellte Kurve (die
    // Tag-Achse über die Sonne, ein Regler, eine gehaltene Blende) weicht ab. Rein, O(1): `stufen` das Glied (h, q), `h` die
    // Sonnenhöhe (Grad), `q` E gegen den Anker → null oder { soll, ist, ev }. Schwelle `ev`: 0,13 EV, die Blende nach dem Uhrsprung,
    // die die Schlange B6 als Bruch maß (eine Drittel-Blende der Kamera ist 0,33 EV — darunter sieht das Auge keinen Schritt).
    const KETTE_HAELT = Object.freeze({ ev: 0.13 });
    function belichtungKetteHaelt(stufen, h, q, B = BELICHTUNG, S = KETTE_HAELT) {
        if (typeof stufen !== "function" || !(q > 0)) return null;
        const [soll, ist] = [belichtungStufen(h, q, B), stufen(h, q)];
        return Math.abs(ist - soll) > S.ev || !Number.isFinite(ist) ? { soll, ist, ev: ist - soll } : null;
    }
    // DER SELBSTTEST (rein): provoziert — die gefallene Tag-Achse (Knoten −0,87 bei 10°, Steigung 0,75; −2,17 bei −20°) an der Sonne
    // 10° und in der Nacht der REF → feuert; still — das Gesetz selbst über die Zeilen der USNO und die Stufen von Mittag bis Nacht
    // monoton → { feuert, still, ok }
    function belichtungKetteProbe(B = BELICHTUNG) {
        const A = B.schluessel.ankerLx;
        const achse = (h, q) => (h >= 12 ? 0.25 * Math.log2(q) : h <= -20 ? -2.17 : -0.87 + ((-2.17 + 0.87) * (10 - h)) / 30);
        const feuert = !!belichtungKetteHaelt(achse, 10, 11080 / A, B) && !!belichtungKetteHaelt(achse, -20, 0.0963 / A, B);
        const usno = [[90, 123790], [10, 11080], [0, 760], [-6, 3.01], [-20, 0.0963]]; // prettier-ignore
        const gesetz = (h, q) => belichtungStufen(h, q, B);
        const st = usno.map(([, lx]) => belichtungStufen(0, lx / A, B));
        const still = usno.every(([h, lx]) => !belichtungKetteHaelt(gesetz, h, lx / A, B)) && st.every((s, i) => !i || s <= st[i - 1]);
        return { feuert, still, ok: feuert && still && Math.abs(st[0]) < 1e-9 };
    }

    // DIE BELICHTUNG AUS DEM LICHT (licht.K1, H1): `w` die Beleuchtungsstärke einer waagrechten Fläche des Orts (rgb), `EA` der
    // Anker (`belichtungAnker`), `e` der Sinus der Sonnenhöhe, `stufen` die Stufen der Kamera (die Welt reicht ihr Glied
    // `AnazhRealm._belichtungStufen`, an dem die Linsen den Schein der Kamera prüfen). → die Belichtung k: die 18-%-Karte unter
    // dem Anker auf `zielKarte` und die Stufen der Kamera gegen ihn; `B` die Eichung (wie `belichtungStufen`). Der Lichtmesser
    // liest nie unter seinem BODEN (UE: Min EV100): die Nacht der REF (`nachtRefE`, USNO −20° mit dem Vollmond gegenüber) — eine
    // Eigenschaft des Auges, nie des Monds. Darunter öffnet nur noch die Schwelle der Stäbchen (`staebchenSchwelle`), das Bild fällt mit dem
    // Licht: der halbe Mond steht dunkler als der volle, die Nacht ohne Mond dunkel, ihre Sterne tragen sie. Bis stern-ring war der
    // Boden `nachtKnotenE` × der Mond der Stunde: ohne Mond fiel er auf 0, die Kamera öffnete bis zum Licht der Sterne, und die
    // Neumond-Nacht stand als Mittelgrau (der Himmel Luma 124, die Milchstraße darin unsichtbar; GTX, Mitternacht, 2.12.). Bis w28-licht-stetig zog ein
    // geometrisches Mittel E^(1−t) · Knoten^t mit t linear ab dem Horizont jede Uhr der Dämmerung zum Knoten (Wiese, Radeon
    // 71839b1e: 0,50 EV je 0,002 der Uhr bei Sonne −0,72° → 0°).
    function belichtung(w, EA, e, stufen, B = BELICHTUNG) {
        const h = (Math.asin(Math.max(-1, Math.min(1, e))) * 180) / Math.PI;
        const lesung = 0.2126 * w[0] + 0.7152 * w[1] + 0.0722 * w[2];
        const E = Math.max(lesung, B.nachtRefE);
        const k = Math.max(B.min, (B.zielKarte * 2 ** (stufen || belichtungStufen)(h, E / EA)) / ((0.18 / Math.PI) * E));
        // UNTER DER NACHT DER REF passen sich die Stäbchen weiter an (stern-ring 3): die Blende wächst mit dem Verhältnis ihrer
        // Schwellen (TVI) an der Karte der REF und an der Karte jetzt — stetig an `nachtRefE` (Verhältnis 1), still unter der absoluten
        // Schwelle (das Plateau der Kurve). Bis stern-ring 3 stand die Blende darunter fest: die Neumond-Nacht trug den Himmel bei
        // sRGB 5 und das Band der Galaxie bei 14 (der Fuß der Tonkurve), die Stäbchen ein Auge der Mondnacht.
        if (!(lesung < B.nachtRefE)) return k;
        const karte = (x) => (0.18 / Math.PI) * Math.max(x, 1e-12) * EINHEIT_LX;
        return (k * staebchenSchwelle(karte(B.nachtRefE), B)) / staebchenSchwelle(karte(lesung), B);
    }
    // DIE ÖRTLICHE ADAPTION (sehen-dunkel): das Auge passt sich an den Fleck an, den es ansieht — Larson, Rushmeier, Piatko 1997
    // („A Visibility Matching Tone Reproduction Operator for High Dynamic Range Scenes“, IEEE TVCG 3(4), §3 und §4.2): „the eye
    // rapidly adapts to the level of a relatively small angle in the visual field (i.e., about 1°)“ (Moon & Spencer 1945). Der
    // Messer der Kamera liest den Ort MIT seinen Leuchten (`wp`, `_poolAmBild`: unter Feuer und Laterne schließt die Blende); ein
    // Fleck, der heller ist als der Himmel des Orts und dunkler als die Lesung mit den Leuchten, sieht das Auge mit der Blende
    // seiner EIGENEN Lesung — DASSELBE Gesetz (`gesetz`, die Welt reicht `belichtung` mit ihren Stufen) an der Karte des Flecks
    // (E = L × π ÷ 0,18). Nie weiter als die Nacht des Orts OHNE seine Leuchten (`w`): kein Fleck ist dunkel-adaptierter, als das
    // Auge es ohne das Feuer wäre; nie enger als die Blende des Messers (der Korb brennt nicht aus, er bleibt bei der Blende des Orts).
    // → die Stützstellen `n` des Gesetzes über log2 E zwischen beiden Lesungen: `v[i]` = log2(k(E_i) ÷ k(wp)) ≥ 0, die Kette liest
    // sie log-linear (`_ortAdaption`); null, wenn die Leuchten den Messer nicht heben (dann bleibt jedes Pixel bei der Blende).
    function belichtungOrt(w, wp, gesetz, n = 8) {
        const lu = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        const [eo, ep] = [lu(w), lu(wp)];
        if (!(eo > 0) || !(ep > eo)) return null;
        const kp = gesetz(wp);
        if (!(kp > 0)) return null;
        const lo = Math.log2(eo),
            schritt = (Math.log2(ep) - lo) / (n - 1);
        const v = [];
        for (let i = 0; i < n; i++) {
            const e = 2 ** (lo + i * schritt);
            v.push(i === n - 1 ? 0 : Math.max(0, Math.log2(gesetz([e, e, e]) / kp)));
        }
        return { lo, schritt, v };
    }
    // DIE SCHWELLE DER STÄBCHEN (TVI, cd/m²) bei der Anpassungs-Leuchtdichte La (cd/m²): log t = −2,86 bis log La −3,94 (die absolute
    // Schwelle), log La − 0,395 ab −1,44, dazwischen (0,405 · log La + 1,6)^2,18 − 2,86.
    // Quelle: Ferwerda, Pattanaik, Shirley, Greenberg 1996 („A Model of Visual Adaptation for Realistic Image Synthesis“, SIGGRAPH), Gl. 2
    function staebchenSchwelle(La, B = BELICHTUNG) {
        const [unten, oben, a, b, n, t0] = B.staebchenTvi;
        const l = Math.log10(La);
        return 10 ** (l <= unten ? t0 : l >= oben ? l - 0.395 : (a * l + b) ** n + t0);
    }

    // DIE BELICHTUNG IM RAUM (rein, w28-haus-innen-lesbar): `k` und `E` die Belichtung und die Lesung des Messers am Ort OHNE
    // das Richtlicht (im Raum erreicht es ihn nicht; Luma, Welt-Einheiten), `ER` das Licht des Raums auf derselben Karte, `feld`
    // der Anteil der Öffnungen im Feld des Auges. Das Auge steht auf dem Raum: die Kamera gleicht die fehlenden Stufen ganz aus
    // (E ÷ r) und legt die Karte auf den Schlüssel der Leuchtdichte des Raums gegen den des Lichts davor — der Raum mit 300 lx
    // (EN 17037: das Ziel des Tageslichts, Quotient 2,2 % unter 13 900 lx) steht 0,6 Stufen unter der Karte im Schatten vor
    // der Tür, der mit 100 lx 1,0, der mit 10 lx 2,4: ein Raum liest als Raum, ein dunkler als dunkel. Das Feld mittelt
    // logarithmisch (das geometrische Mittel der Leuchtdichten): die Öffnung zählt mit ihrem Flächen-Anteil, sie darf ausbrennen.
    // Der Messer liest nie unter seinem BODEN (`nachtKnotenE`, der Vollmond im Zenit — und nie über dem Licht davor): darunter
    // steht die Blende, der Raum fällt mit seinem Licht. Der Raum ohne Öffnung bleibt dunkel, nachts trägt ihn nur die Lampe.
    // Bis hier trug der Raum die Steigung des Tags über seine fehlenden Stufen (w28-innenlicht: 1 − `steigung` blieb unausgeglichen,
    // die Öffnungen zählten linear): 300 lx standen 1,5 Stufen unter der Karte davor und im Fuß der Tonkurve — Radeon b1f0de0e,
    // Start-Dorf, Mittag: Median des dunkelsten Innen-Blicks 0,003–0,031 in 12 von 15 Häusern mit Blick.
    // Quelle: Krawczyk, Myszkowski, Seidel 2005 („Perceptual Effects in Real-time Tone Mapping“): α(L) = 1,03 − 2 ÷ (2 + log10(L + 1)), L in cd/m²
    function belichtungRaum(k, E, ER, feld = 0, B = BELICHTUNG) {
        if (!(E > 0) || !(ER < E)) return k;
        const f = Math.max(0, Math.min(1, feld));
        const r = Math.max(E ** f * Math.max(ER, 1e-12) ** (1 - f), Math.min(E, B.nachtKnotenE));
        const a = (x) => 1.03 - 2 / (2 + Math.log10((0.18 / Math.PI) * x * EINHEIT_LX + 1));
        return (k * (E / r) * a(r)) / a(E);
    }

    // DER ANKER DER KAMERA (S7, H1): E der waagrechten Karte unter der Zenit-Sonne der klaren Luft — E0 (`KEY_BASE` ·
    // `LEGACY_LICHT`) × (ihr Durchlass, `ATMO_RECHNUNG.sonne`, e = 1, Bezug der Luft, + `himmel`: der Himmel der Bestrahlungs-
    // Tafel derselben Luft, ihr Anker `tafelAnker`). `G` das Gesetz der Luft, `R` seine Rechnung.
    function belichtungAnker(G, R, himmel) {
        const M = R.medium(G, R.betaKlar(G), ATMO_BODEN);
        const s = R.sonne(G, M, 0.001, 1, ATMO_LUT.schritte.durchlass, [0, 0, 0]);
        const l = 0.2126 * s.col.r + 0.7152 * s.col.g + 0.0722 * s.col.b;
        return KEY_BASE * LEGACY_LICHT * (s.lum * l + himmel);
    }

    // E0 — DIE SONNE ÜBER DER ATMOSPHÄRE in Welt-Einheiten: das Schlüssellicht (KEY_BASE, r128 → r184 über LEGACY_LICHT) × die
    // Tages-Intensität `staerke` (der Tint der Welt: Wetter, Aura). Das Richtlicht trägt E0 · Durchlass, die Tafeln den Himmel in E0.
    function e0(staerke) {
        return Math.max(0, KEY_BASE * LEGACY_LICHT * staerke);
    }
    // DIE EINHEIT DER TAFELN bei der Sonne über der Atmosphäre E0, ihrer Höhe e (sin) und der des Mondes: über dem Horizont E0;
    // darunter fällt sie mit der Dämmerung (0,4 Dekaden je Grad — das Himmelslicht fällt von 0° bis −12° um rund sieben), nie
    // unter das Licht der Nacht (der Vollmond, steht er am Himmel, sonst das Sternen-Licht). Nur ein Maßstab der Ablage: jeder
    // Leser multipliziert sie zurück (`U.licht`), `anwenden` schreibt Sonne, Mond und Sterne in ihr.
    function tafelEinheit(E0, e, mondY) {
        const h = (Math.asin(Math.max(-1, Math.min(1, e))) * 180) / Math.PI;
        const nacht = Math.max(mondY > 0 ? MOND_E : 0, STERNENLICHT.leuchtdichte * Math.PI);
        return Math.max(E0 * 10 ** (DAEMMER_DEKADEN_JE_GRAD * Math.min(0, h)), nacht);
    }
    // DER FALL DER DÄMMERUNG — EINE Zahl, zwei Leser (die Einheit der Himmels-Tafeln oben, das Maß der Bestrahlungs-Tafel unten).
    // Quelle: Brown 1952 / USNO Circular 171 — das Licht des Himmels fällt unter dem Horizont um 0,4–0,5 Dekaden je Grad
    const DAEMMER_DEKADEN_JE_GRAD = 0.4;
    // DAS MASS DER BESTRAHLUNGS-TAFEL (belichtung-daemmerung): ihre Texel unter dem Horizont liegen × `tafelMass(mu)` ab — der
    // Fall der Dämmerung, aufgehoben: 2 hoch (`stufenJeSinus` × der Sinus der Tiefe der Sonne), gehalten ab −18° (`tiefe`: die
    // astronomische Nacht, darunter streut keine Sonne mehr in den Himmel). Der Leser (`bestrahlung`) teilt nach seiner Mischung
    // zurück; über dem Horizont ist das Maß 1 (dieselben Bits). Im Sinus statt im Winkel: EIN Ausdruck auf GPU und CPU, ohne
    // Arkussinus (bis 18° weicht der Sinus 1,7 % vom Winkel ab — ein Maß der Ablage wie `tafelEinheit`, kein Gesetz des Lichts).
    // Bis hier lag die Tafel je Einheit E0 im Halb-Float: unter −10° fiel das Licht der Sonne im Himmel unter seine kleinste
    // Stufe (5,96e-8), der Messer las dort das Sternen-Licht allein, die Umgebung (ihre Einheit fällt mit der Dämmerung) trug die
    // Sonne weiter — genesis, Radeon, a7b7a4b1: Umgebung ÷ Himmel des Orts 1,14 bei −9,9° · 2,14 bei −11,9° · 5,12 bei −12,5° ·
    // 1,39 bei −15°, die Belichtung stand bis 1,2 Stufen zu hoch und sprang mit der letzten Stufe der Tafel 0,9 Stufen in 6 s.
    const TAFEL_MASS = Object.freeze({
        stufenJeSinus: DAEMMER_DEKADEN_JE_GRAD * Math.log2(10) * (180 / Math.PI),
        tiefe: Math.sin((18 * Math.PI) / 180),
    });
    function tafelMass(mu) {
        return 2 ** (-TAFEL_MASS.stufenJeSinus * Math.max(-TAFEL_MASS.tiefe, Math.min(0, mu)));
    }
    // die Quellen der Tafeln in ihrer Einheit: `U.licht`, `U.sonneE`, `U.mondE` (mond = rgb in Welt-Einheiten), `U.nachtE`
    function tafelLicht(U, E0, mond, nacht) {
        const u = tafelEinheit(E0, U.sonne.value.y, U.mond.value.y);
        U.licht.value = u;
        U.sonneE.value = E0 / u;
        U.mondE.value.set(mond[0] / u, mond[1] / u, mond[2] / u);
        U.nachtE.value.set(nacht[0] / u, nacht[1] / u, nacht[2] / u);
    }

    // DER WINKEL DER SONNE zur Tageszeit t (0 Mitternacht · 0,5 Mittag) — ohne die Stufen der Schatten-Karten (`_sonnenWinkel`
    // der Welt hält ihn über sie) — und die Richtung zu ihr (Einheitsvektor [x, y, z]; y ≤ 0 unter dem Horizont).
    function sonnenWinkel(t) {
        return t * Math.PI * 2 - Math.PI / 2;
    }
    // DIE SONNENBAHN — die EINE Formel der Welt (Licht, Schatten, Himmelskörper, Bühne der Studios). OFFEN (w28-nacht-licht): die Bahn
    // aus Jahr × Breite (Meeus Kap. 13, sin h = sin φ sin δ + cos φ cos δ cos H) stand gebaut und gemessen — Mittag 74,2° → 74,6°,
    // 05 Uhr im Sommer die Dämmerung (Dorf Luma 70 → 88) — und fiel an gate:tag-achse:echt: die Sonne des Sommers geht im
    // Nordosten auf, hinter dem Grat der Mess-Wiese (Azimut 76°) tritt sie bei 10° hervor, der Lichtmesser (seine eigene Messung im Bild)
    // springt 0,55 EV, das Bild 0,34 EV je Schritt der Uhr (Radeon). GEMESSEN (w28-nacht-bilanz, Radeon, Wiese): die nahen Kronen
    // stehen im Messer (2 627 von 2 632 Werfern), der Grat nimmt dort nichts (Sicht 0,199 bei L.y 0,168) — es sprang die binäre
    // Krone (der Karten-Wurf des Messers: Sicht 0,07 → 0,79 über Uhr 0,254 → 0,26, während die Waldkante das Bild über fünf Schritte
    // freigibt). Mit dem Dichte-Profil der Krone fiel der Sprung auf 0,15–0,18 EV (Soll 0,1): die Bahn bleibt draußen, bis der
    // Messer den Wurf der Waldkante so stetig liest, wie das Bild ihn zeigt (32 Strahlen kippen gemeinsam). Seit laub-messer liest
    // er die Sicht des Bildes selbst (`_bildSonnenSicht`, 18 432 Proben der unteren Bildhälfte); seine eigenen Gestalten sind gefallen.
    // DIE BAHN (Meeus Kap. 13): am Stundenwinkel H — 0 am Mittag, westwärts, `winkel` der Uhr − π/2 im Drehsinn des Körpers —,
    // der Breite φ des Ankers und der Deklination δ (`sonnenBahn`): sin h = sin φ sin δ + cos φ cos δ cos H, Osten = −cos δ sin H,
    // Norden = cos φ sin δ − sin φ cos δ cos H. Die Achsen der Welt: x Osten, y oben, −z Norden (die Mittagssonne der Nordhalbkugel
    // steht über +z, wie bis hier).
    // DER ORT DER BÜHNE (die Studios, die Hülle `B.stunden`: sie tragen keinen Ort der Welt): die Gleiche (δ = 0) an der Breite, an der
    // die Mittagssonne der Bühne steht, wo sie bis sonnenbahn stand — 74,21° (die alte Bahn, Neigung 0,4 × sin ½w: tan(90° − h) = 0,4 √½),
    // im Süden, Aufgang im Osten zur Uhr 0,25. Die Welt reicht ihre Bahn (`_sonnenBahn`), die Bühne der Welt dieselbe: sie reist
    // mit dem Himmel der Welt (`himmelBahn`).
    // Ihr Mond (die Bühne trägt keinen Kosmos): der volle, der Sonne gegenüber, ohne Parallaxe.
    const BUEHNE_BAHN = Object.freeze({
        breite: Math.atan(0.4 * Math.SQRT1_2),
        dekl: 0,
        zeit: 0,
        drehsinn: 1,
        schiefe: 0,
        mond: Object.freeze({ dekl: 0, stunde: Math.PI, nah: 0 }),
    });
    // DIE BAHN IM HIMMEL DER WELT (sonnenbahn 2): der Zustand des Himmels, den die Welt am Tor reicht (stamm `_portalSendEnter`,
    // `msg.himmel.bahn` = `_sonnenBahn()`), trägt die Bahn ihrer Sonne — die Bühne, die Stunden der Hülle (`B.stunden`) und jede
    // Sonde lesen sie hier; ohne Himmel der Welt (ein Studio für sich) der Ort der Bühne. Fail-closed: eine Bahn, die nicht ganz
    // aus Zahlen ist, bricht laut. Bis hier las die Bühne ein Argument `o.bahn`, das kein Rufer reichte — jede Studio-Bühne stand
    // bei 74,21° im Süden, die Welt (Anker −50,5°, Sommer) bei 55,82° im Norden.
    function himmelBahn(himmel) {
        const b = himmel && himmel.bahn;
        if (b == null) return BUEHNE_BAHN;
        const m = b.mond;
        if (![b.breite, b.dekl, b.zeit, b.drehsinn].every(Number.isFinite) || !m || ![m.dekl, m.stunde, m.nah].every(Number.isFinite))
            throw new Error(
                "DIE BÜHNE DER WELT: die Bahn { breite, dekl, zeit, drehsinn, mond { dekl, stunde, nah } } aus Zahlen, nie " + JSON.stringify(b)
            );
        return Object.freeze({
            breite: b.breite,
            dekl: b.dekl,
            zeit: b.zeit,
            drehsinn: b.drehsinn < 0 ? -1 : 1,
            // die Schiefe des Körpers (`sonnenBahn`): die Lage des Felds und des Bands der Galaxie in der Nacht einer Bühne (`feldLage`)
            schiefe: Number.isFinite(b.schiefe) ? b.schiefe : 0,
            mond: Object.freeze({ dekl: m.dekl, stunde: m.stunde, nah: m.nah }),
        });
    }
    // DAS LICHT DES WETTERS DER WELT (studio6 7.12., Schöpfer 13:15: „tragen den selben himmel und licht wie die welt?“): was die Welt
    // aus Wetter, Feld und Gefühl am Spieler rechnet (bild-himmel `_dayNightComputeTint`, `_atmoMediumJetzt`, `_atmoE0`), reicht ihre
    // Heimat als Zahlen (netz-portal `_studioHeimat`, `himmel.licht`): β das gestufte Medium der Luft (1/m), e0 die Sonne über der
    // Atmosphäre in Welt-Einheiten (× L der Epoche), lichtMul das Licht des Mondes, direkt der Anteil der Sonne durch die Decke,
    // grau und toenung den Himmel der Tafeln (`U.grau`, `U.toenung`), farbe das Richtlicht (Aura, Gefühl). Die Bühne rechnet
    // dieselben Glieder mit denselben Funktionen — EIN Weg des Lichts (UE5: die Lookdev-Ebene erbt Sky Atmosphere und Wetter der
    // Ebene, kein Vorschau-Licht). Ohne Wort steht sie in der klaren Luft (eine Seite ohne Welt); ein Wort, das nicht ganz aus
    // Zahlen ist, bricht laut. Bis hier trug die Bühne bei jedem Wetter die klare Luft: unter „bewölkt“ (Welt β 1,24·10⁻³, E0 5,41,
    // direkt 0,157) stand das Studio unter voller Sonne mit hartem Schatten (β 1,96·10⁻⁴, E0 8,17, direkt 1).
    function himmelLicht(himmel, G = KERN.ATMO_GESETZ) {
        const l = himmel && himmel.licht;
        if (l == null)
            return Object.freeze({ beta: KERN.ATMO_RECHNUNG.betaKlar(G), e0: e0(1), lichtMul: 1, direkt: 1, grau: 0, toenung: [1, 1, 1], farbe: [1, 1, 1], wetter: null }); // prettier-ignore
        const drei = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
        if (![l.beta, l.e0, l.lichtMul, l.direkt, l.grau].every(Number.isFinite) || !(l.beta > 0) || !drei(l.toenung) || !drei(l.farbe))
            throw new Error(
                "DIE BÜHNE DER WELT: das Licht { beta, e0, lichtMul, direkt, grau, toenung [3], farbe [3] } aus Zahlen, nie " + JSON.stringify(l)
            );
        return Object.freeze({
            beta: l.beta,
            e0: l.e0,
            lichtMul: l.lichtMul,
            direkt: l.direkt,
            grau: l.grau,
            toenung: [...l.toenung],
            farbe: [...l.farbe],
            wetter: typeof l.wetter === "string" ? l.wetter : null,
        });
    }
    const gleichesLicht = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const gleicheBahn = (a, b) =>
        a.breite === b.breite &&
        a.dekl === b.dekl &&
        a.zeit === b.zeit &&
        a.drehsinn === b.drehsinn &&
        a.mond.dekl === b.mond.dekl &&
        a.mond.stunde === b.mond.stunde &&
        a.mond.nah === b.mond.nah;
    // der Ort am Himmel des Orts zum Stundenwinkel H, an der Breite φ, zur Deklination δ (die Achsen oben)
    function himmelsOrt(H, breite, dekl) {
        const sp = Math.sin(breite),
            cp = Math.cos(breite),
            sd = Math.sin(dekl),
            cd = Math.cos(dekl),
            cH = Math.cos(H);
        return [-cd * Math.sin(H), sp * sd + cp * cd * cH, sp * cd * cH - cp * sd];
    }
    // DER STUNDENWINKEL DER WAHREN SONNE: die Uhr der Welt geht nach der MITTLEREN Sonne (der Winkel `winkel` − π/2), die wahre steht
    // um die Zeitgleichung `bahn.zeit` (rad, `sonnenLauf`) weiter — bis ±16 min der Uhr, der Mittag der Sonne wandert übers Jahr.
    function sonnenStunde(winkel, bahn) {
        if (!bahn || ![bahn.breite, bahn.dekl, bahn.zeit].every(Number.isFinite))
            throw new Error(
                "DIE SONNENBAHN: ohne Breite, Deklination und Zeitgleichung steht keine Sonne (`sonnenBahn`), nie " + JSON.stringify(bahn)
            );
        return (winkel - Math.PI / 2 + bahn.zeit) * (bahn.drehsinn < 0 ? -1 : 1);
    }
    function sonnenRichtung(winkel, bahn = BUEHNE_BAHN) {
        return himmelsOrt(sonnenStunde(winkel, bahn), bahn.breite, bahn.dekl);
    }
    // DER LAUF DER SONNE ÜBER DAS JAHR liest den Planeten (E5, planet-core `sonnenLauf` · `SONNE_LAUF`: Kepler-Ellipse der Heimat,
    // Meeus Kap. 25 und 28 — δ, Zeitgleichung, wahre Länge): Licht, Schatten, Himmelskörper und der Kosmos tragen DIESELBE Bahn wie
    // Plankton und Streuschicht des Gelände-Kerns. Bis E5 stand der Lauf hier (Math.*), gelaende-core rechnete daneben den Kreis.
    // KERN-PFLICHT: ohne planet-core bricht der Ruf beim Namen (die Bühne der Studios liest `BUEHNE_BAHN`, nie den Lauf).
    function planetKern() {
        const P = globalThis.__planetCore;
        if (!P || typeof P.sonnenLauf !== "function")
            throw new Error("welt-licht: der Planet fehlt (planet-core.js `sonnenLauf`) — der Lauf der Sonne ist ein Gesetz des Planeten");
        return P;
    }
    // DIE PROBE GEGEN MEEUS (der Selbsttest des Laufs, Millisekunden): Meeus' eigene Reihen als Richter — Kap. 25 (die scheinbare Länge
    // aus L0, M, C, Nutation und Aberration; δ mit der scheinbaren Schiefe) und Kap. 28 (die Zeitgleichung nach Smart, 28.3) —, Tag
    // für Tag über das Jahr `jahr` (JD des 1. Januar 0 h TT); die Phase p der Welt aus dem Abstand zur Gleiche (die Gleiche aus Meeus:
    // λ = 0 im März, λ = 180° im September für die Südhalbkugel; das tropische Jahr 365,2422 d). Die Höhe der Sonne (die Länge des
    // Schattens ist ihr Kotangens) aus DERSELBEN Formel, die Licht und Schatten der Welt lesen (`sonnenBahn` → `sonnenRichtung`), an
    // drei Breiten × vier Daten (die Extreme der Zeitgleichung) zu 8 · 10 · 12 · 14 · 16 Uhr der mittleren Ortszeit, und der Polartag
    // bei 80° N am 21. Juni (die kleinste Höhe über den Tag). → { deklAbwGrad, zeitAbwMin, hoeheAbwGrad, polartagMinHoeheGrad }.
    function sonnenLaufProbe(neigung = planetKern().PLANET_ERDE.neigungRad, jahr = 2461041.5) {
        const G = Math.PI / 180;
        const meeus = (jd) => {
            const T = (jd - 2451545) / 36525;
            const L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) * G,
                M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * G,
                e = 0.016708634 - 0.000042037 * T,
                Om = (125.04 - 1934.136 * T) * G;
            const C = ((1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M)) * G;
            const lam = L0 + C - (0.00569 + 0.00478 * Math.sin(Om)) * G,
                eps = (23.439291 - 0.0130042 * T + 0.00256 * Math.cos(Om)) * G,
                y = Math.tan(eps / 2) ** 2;
            const E =
                y * Math.sin(2 * L0) -
                2 * e * Math.sin(M) +
                4 * e * y * Math.sin(M) * Math.cos(2 * L0) -
                0.5 * y * y * Math.sin(4 * L0) -
                1.25 * e * e * Math.sin(2 * M);
            return { lam, dekl: Math.asin(Math.sin(eps) * Math.sin(lam)), zeit: E };
        };
        const gleiche = (ziel, ab) => {
            let jd = ab;
            for (let k = 0; k < 8; k++) {
                let d = meeus(jd).lam - ziel;
                d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
                jd -= d / ((2 * Math.PI) / 365.2422);
            }
            return jd;
        };
        const fruehling = gleiche(0, jahr + 79),
            herbst = gleiche(Math.PI, jahr + 265),
            J = 365.2422;
        const phase = (jd, sued) => ((((jd - (sued ? herbst : fruehling)) / J) % 1) + 1) % 1;
        let dA = 0,
            zA = 0;
        for (let d = 0; d < 365; d++) {
            const jd = jahr + d + 0.5,
                m = meeus(jd),
                w = planetKern().sonnenLauf(phase(jd, false), neigung, false);
            dA = Math.max(dA, Math.abs(w.dekl - m.dekl) / G);
            let z = w.zeit - m.zeit;
            z -= 2 * Math.PI * Math.round(z / (2 * Math.PI));
            zA = Math.max(zA, (Math.abs(z) * 1440) / (2 * Math.PI));
        }
        const koerper = { neigungRad: neigung, drehsinn: 1, radiusKm: KOSMOS_ERDRADIUS_KM },
            mond = { dLaenge: Math.PI, breite: 0, abstandKm: 384400 };
        const hoehe = (breiteGrad, jd, uhr) => {
            const b = sonnenBahn(breiteGrad * G, phase(jd, breiteGrad < 0), koerper, mond);
            return Math.asin(sonnenRichtung(sonnenWinkel(uhr / 24), b)[1]) / G;
        };
        const hoeheMeeus = (breiteGrad, jd, uhr) => {
            const m = meeus(jd),
                H = (uhr / 24 - 0.5) * 2 * Math.PI + m.zeit,
                p = breiteGrad * G;
            return Math.asin(Math.sin(p) * Math.sin(m.dekl) + Math.cos(p) * Math.cos(m.dekl) * Math.cos(H)) / G;
        };
        let hA = 0;
        for (const br of [0, 45, -50.5])
            for (const tag of [41, 134, 237, 306])
                for (const uhr of [8, 10, 12, 14, 16]) {
                    const jd = jahr + tag + uhr / 24;
                    hA = Math.max(hA, Math.abs(hoehe(br, jd, uhr) - hoeheMeeus(br, jd, uhr)));
                }
        let polar = Infinity;
        for (let uhr = 0; uhr < 24; uhr += 0.25) polar = Math.min(polar, hoehe(80, jahr + 171 + uhr / 24, uhr));
        return { deklAbwGrad: dA, zeitAbwMin: zA, hoeheAbwGrad: hA, polartagMinHoeheGrad: polar };
    }
    // DIE BAHN DER SONNE aus dem Ort und dem Jahr: die Breite φ des Ankers (rad), die Saison-Phase p (0 die Gleiche des Frühlings ·
    // 0,25 die Sonnwende des Sommers · 0,5 · 0,75 — die Phasen der Saison-Worte 0,125 · 0,375 · 0,625 · 0,875) und der Körper
    // (Schiefe ε `neigungRad`, `drehsinn`, planet-core `planetPlan(...).koerper`): δ und die Zeitgleichung aus dem Lauf auf der
    // Ellipse (`sonnenLauf`), auf der Südhalbkugel gespiegelt — das Saison-Wort ist das des Orts, sein Sommer steht über seinem Pol.
    // DER MOND AUF DERSELBEN BAHN DES HIMMELS (Karte 2 planet.kosmos.systeme#1): `mond` ist seine Lage gegen die Sonne aus der Zeit
    // des Kosmos (`kosmosZeit(...).mond`: der Abstand der Längen, die Breite zur Ekliptik, der Abstand in km). Die Sonne steht an der
    // wahren Länge λ☉ (`sonnenLauf`; auf der Südhalbkugel + π: ihr Sommer ist der des Südpols), der Mond an λ☉ + Δλ und β; beide in
    // den Äquator gedreht (Schiefe ε, Meeus Kap. 13: α, δ) → seine Deklination und sein Stundenwinkel gegen den der Sonne (H☾ = H☉ + α☉ − α☾,
    // `stunde`) und `nah` = R/d, der Sinus seiner Parallaxe (der Radius des Körpers `radiusKm`). Bis kosmos-bahn stand der Mond
    // stets der Sonne gegenüber (−Sonne, der ewige Vollmond: keine Phase, kein eigener Lauf).
    function sonnenBahn(breite, phase, koerper, mond) {
        const hem = breite < 0 ? -1 : 1;
        if (!mond || ![mond.dLaenge, mond.breite, mond.abstandKm, koerper.radiusKm].every(Number.isFinite))
            throw new Error(
                "DIE BAHN DES HIMMELS: ohne den Mond der Zeit (`kosmosZeit(...).mond`) und den Radius des Körpers steht kein Mond, nie " +
                    JSON.stringify({ mond, radiusKm: koerper.radiusKm })
            );
        const ce = Math.cos(koerper.neigungRad),
            se = Math.sin(koerper.neigungRad);
        const lauf = planetKern().sonnenLauf(phase, koerper.neigungRad, hem < 0);
        const lS = lauf.laenge,
            lM = lS + mond.dLaenge,
            cb = Math.cos(mond.breite),
            sb = Math.sin(mond.breite);
        const xm = cb * Math.cos(lM),
            ym = cb * Math.sin(lM) * ce - sb * se,
            zm = cb * Math.sin(lM) * se + sb * ce;
        let stunde = Math.atan2(ce * Math.sin(lS), Math.cos(lS)) - Math.atan2(ym, xm);
        stunde -= 2 * Math.PI * Math.round(stunde / (2 * Math.PI));
        return {
            breite,
            dekl: lauf.dekl,
            zeit: lauf.zeit,
            drehsinn: koerper.drehsinn < 0 ? -1 : 1,
            schiefe: koerper.neigungRad,
            mond: { dekl: Math.asin(Math.max(-1, Math.min(1, zm))), stunde, nah: koerper.radiusKm / mond.abstandKm },
        };
    }
    // DIE BAHN IM JAHR DER BÜHNE: ein Ort trägt seine Breite, das Jahr der Bühne (`?jahr=`, die Reihe nach dem Tag ihrer Aufnahme)
    // trägt Deklination und Zeitgleichung — vorher lief die Sonne einer Reihe unter dem Jahr der Heimat (13.8. bei −50,5°: Mittag
    // 16,2° statt 54°, die el 40 der Referenz nie erreicht). Cooper 1969: δ = 23,45°·sin(360°·(284+n)/365), 13.8. → +14,4° ± 0,5°.
    function bahnImJahr(bahn, phase) {
        if (!bahn || !Number.isFinite(phase)) return bahn;
        const schiefe = Number.isFinite(bahn.schiefe) ? bahn.schiefe : (23.44 * Math.PI) / 180;
        const lauf = planetKern().sonnenLauf(phase, schiefe, bahn.breite < 0);
        const neu = Object.assign({}, bahn, { dekl: lauf.dekl, zeit: lauf.zeit, schiefe });
        bahnImJahrHaelt(neu);
        return neu;
    }
    // DER NERV DER BAHN IM JAHR: die Deklination liegt im Band der Schiefe (|δ| ≤ ε, Cooper 1969) — sonst trug die Bühne ein
    // fremdes Jahr oder einen fremden Körper; O(1) auf dem Wert, den die Bahn ohnehin trägt.
    function bahnImJahrHaelt(bahn) {
        if (Math.abs(bahn.dekl) <= Math.abs(bahn.schiefe) + 1e-9) return true;
        const msg = `bahnImJahr: |δ| ${((bahn.dekl * 180) / Math.PI).toFixed(2)}° > Schiefe ${((bahn.schiefe * 180) / Math.PI).toFixed(2)}° (Cooper 1969) · Täter welt-licht bahnImJahr`;
        const melde = typeof globalThis !== "undefined" && globalThis._bruchMelden;
        if (typeof melde === "function") melde("welt-licht.bahnImJahr", msg);
        else console.warn("[BRUCH] " + msg);
        return false;
    }
    // DER MOND AM HIMMEL DES ORTS: EINE Formel für sein Licht und seinen Körper — der Ort zu seinem Stundenwinkel (der der Sonne +
    // `stunde`) und seiner Deklination, gesehen vom Boden (topozentrisch: der Beobachter steht R über der Mitte, die Richtung
    // verschiebt sich um `nah` zum Horizont, Meeus Kap. 40 — bis 0,95° beim Mond der Erde). Fail-closed: eine Bahn ohne Mond bricht.
    function mondRichtung(winkel, bahn = BUEHNE_BAHN) {
        const m = bahn && bahn.mond;
        if (!m || ![m.dekl, m.stunde, m.nah].every(Number.isFinite))
            throw new Error("DER MOND: ohne seine Bahn { dekl, stunde, nah } steht kein Mond (`sonnenBahn` mit `kosmosZeit(...).mond`)");
        const g = himmelsOrt(sonnenStunde(winkel, bahn) + m.stunde, bahn.breite, m.dekl);
        const y = g[1] - m.nah,
            n = Math.hypot(g[0], y, g[2]);
        return [g[0] / n, y / n, g[2] / n];
    }

    // DAS FELD AM HIMMEL DES ORTS (stern-lage): die Sterne, das Band und die Planeten stehen auf DERSELBEN Bahn des Himmels wie
    // Sonne und Mond — jede Richtung d des Felds (die Ekliptik des Heim-Systems, ŷ … −Pol, Längen im Sinn der Bahnen x → z) trägt
    // ihre Länge vom Frühlingspunkt des Felds (`FELD_FRUEHLING`, die x-Achse: der Kosmos trägt kein Azimut der Achse des Planeten —
    // eine Konstante, damit die Fixsterne FEST stehen) und ihre Breite −d.y; in den Äquator gedreht (Schiefe ε `bahn.schiefe`, Meeus
    // Kap. 13: α, δ) und an ihren Stundenwinkel H = H☉ + α☉ − α gesetzt, α☉ die der Sonne des Felds (`sonneFeld` = −r der Heimat,
    // `kosmosZeit(...).sonne`) — die Sternzeit geht auf der Uhr des Kosmos, die auch Planeten und Mond trägt: ein Umlauf mehr je Jahr
    // des Kosmos (`jahrTage` Tage der Welt), die Mitternacht wandert ≈ 1° je Tag. Die Uhr der Saison (`bahn.dekl`, gerafft
    // `jahreJeTag` Jahre je Spieltag) dreht die Sterne NICHT: an ihr hingen sie bis stern-lage 2 (λ = λ☉ + Δλ zur Sonne des Felds) —
    // die Deklination eines Fixsterns lief mit dem Jahr der Saison (das Zentrum der Galaxie −15,7° · +7,3° · +31,2° · +6,9°), es
    // kulminierte in jeder Saison zur selben Uhr 0,63. Die Sonne des Felds steht so auf dem Stundenkreis der Sonne (H☉), ihre Höhe
    // trägt die Deklination des Kosmos, nicht die der gerafften Saison. → die Drehung Feld → Welt, Zeilen (`out`, 9 Zahlen).
    // Fail-closed: eine Bahn ohne Breite und Schiefe bricht. Bis stern-lage drehte das Feld um eine feste Neigung (Euler 0,4 ·
    // 2π·Uhr · 0,15), neben jeder Bahn des Himmels.
    const FELD_FRUEHLING = 0;
    function feldLage(winkel, bahn, sonneFeld, out = new Array(9)) {
        if (!bahn || ![bahn.breite, bahn.schiefe].every(Number.isFinite) || !sonneFeld || !sonneFeld.every(Number.isFinite))
            throw new Error(
                "DAS FELD AM HIMMEL: ohne Breite und Schiefe der Bahn (`sonnenBahn`) und die Sonne des Felds (`kosmosZeit(...).sonne`) steht kein Stern, nie " +
                    JSON.stringify({ bahn, sonneFeld })
            );
        const ce = Math.cos(bahn.schiefe),
            se = Math.sin(bahn.schiefe);
        const lS = Math.atan2(sonneFeld[2], sonneFeld[0]) - FELD_FRUEHLING;
        const h0 = (winkel - Math.PI / 2) * (bahn.drehsinn < 0 ? -1 : 1) + Math.atan2(ce * Math.sin(lS), Math.cos(lS));
        for (let c = 0; c < 3; c++) {
            const sb = c === 1 ? -1 : 0,
                cb = c === 1 ? 0 : 1,
                l = (c === 2 ? Math.PI / 2 : 0) - FELD_FRUEHLING;
            const x = cb * Math.cos(l),
                y = cb * Math.sin(l) * ce - sb * se,
                z = cb * Math.sin(l) * se + sb * ce;
            const g = himmelsOrt(h0 - Math.atan2(y, x), bahn.breite, Math.asin(Math.max(-1, Math.min(1, z))));
            out[c] = g[0];
            out[3 + c] = g[1];
            out[6 + c] = g[2];
        }
        return out;
    }

    // DIE EINE TAG-ACHSE (S7, W7): jede Größe des Lichts über den Tag ist EINE Funktion der Sonnenhöhe e = sin(Höhe) — die Kanäle
    // grenze (die Grenzgröße der Sterne), daemmerung (1 im hellen Tag … 0 in astronomischer Nacht), tag (das Nacht-Auge der
    // Post-Kette), nacht (die Nacht der Zeitpläne: 0 über dem Horizont, 1 am Ende der bürgerlichen Dämmerung) und hell (die
    // Leuchtdichte des Tageshimmels relativ zum Mittag). Die Geschichte der Kanäle steht am Leser der Welt (`_tagAchse`).
    function tagAchse(e) {
        const A = GRENZGROESSE;
        const s = Math.max(-1, Math.min(1, e));
        const h = (Math.asin(s) * 180) / Math.PI;
        let grenze = A[A.length - 1][1];
        if (h >= A[0][0]) grenze = A[0][1];
        else
            for (let i = 1; i < A.length; i++)
                if (h >= A[i][0]) {
                    const t = (h - A[i - 1][0]) / (A[i][0] - A[i - 1][0]);
                    grenze = A[i - 1][1] + (A[i][1] - A[i - 1][1]) * t;
                    break;
                }
        const mTag = A[0][1],
            mNacht = A[A.length - 1][1];
        const q = Math.max(0, Math.min(1, (s + 0.18) / 0.6));
        // DER KANAL `nacht` lebt in der Dämmerung (bürgerlich: die Sonne 0° … −6°): über dem Horizont tragen Sonne und Himmel
        // allein. Bis ferne.K4 begann er bei 14,5° (sin 0,25) — bei Sonne +5° lag ein Ambient 0,149 auf jedem Schatten; die
        // Ersatz-Lichter, die er blendete (Ambient, Hemisphäre), fielen in licht-eine-skala.
        const nachtE = Math.sin((-6 * Math.PI) / 180);
        const hN = 0;
        const nG = A[A.length - 1][0];
        return {
            e,
            grenze,
            daemmerung: (mNacht - grenze) / (mNacht - mTag),
            tag: Math.max(0, Math.min(1, (h - nG) / (hN - nG))),
            // stetig in der Sonnenhöhe (C¹ an beiden Enden der Dämmerung): der Einsatz ist keine Stufe der Belichtung
            nacht: ((x) => x * x * (3 - 2 * x))(Math.max(0, Math.min(1, s / nachtE))),
            hell: 0.045 + 0.955 * q * q * (3 - 2 * q),
        };
    }

    // Halb-Float (IEEE 754 binary16, die Lesung eines HalfFloat-Ziels) → Zahl
    function halbZuFloat(h) {
        const s = h & 0x8000 ? -1 : 1;
        const e = (h & 0x7c00) >> 10;
        const f = h & 0x03ff;
        if (e === 0) return s * Math.pow(2, -14) * (f / 1024);
        if (e === 31) return f ? NaN : s * Infinity;
        return s * Math.pow(2, e - 15) * (1 + f / 1024);
    }

    // DER ZEILEN-SCHRITT EINER LESUNG (`readRenderTargetPixelsAsync` eines rgba-Ziels w × h, Elemente je Zeile): r184 kopiert auf
    // WebGPU jede Zeile auf 256 Byte ausgerichtet (bytesPerRow) und lässt der LETZTEN das Polster weg — (h − 1) · Schritt + w · Texel
    // (gelesen am Vendor, `copyTextureToBuffer`), WebGL liest dicht. `Länge / h` traf nur, wo die Zeile schon ausgerichtet lag (die
    // Umgebung: 128 Texel × 8 Byte): die Kacheln des Rückstrahls (33 Texel × 8 Byte) lasen ihre Zeilen 249 statt 256 Elemente lang
    // und mischten Mittel, Zahl und Atmosphäre zu einem blauen Boden (w21-laub-unten). Leser: jede Lesung eines Ziels der Welt.
    function zeilenSchritt(px, w, h) {
        const dicht = w * 4;
        return px.length > dicht * h
            ? Math.ceil((dicht * px.BYTES_PER_ELEMENT) / 256) * (256 / px.BYTES_PER_ELEMENT)
            : dicht;
    }

    // DIE BESTRAHLUNGS-TAFEL AUS IHRER LESUNG (`readRenderTargetPixelsAsync` der Zeile W × 1, Halb- oder Voll-Float rgba): je
    // Sonnenhöhe die Bestrahlung einer waagrechten Fläche durch den Himmel je Einheit E0 (rgb), der letzte Texel das Sternen-Licht
    // je Einheit `nachtE` → Float32Array W × 3. Ihr ANKER (`tafelAnker`): die Luma des Himmels unter der Zenit-Sonne (Texel W − 2).
    function tafelAusPixeln(px, W) {
        const halb = px instanceof Uint16Array;
        const w = new Float32Array(W * 3);
        for (let i = 0; i < W; i++)
            for (let c = 0; c < 3; c++) w[i * 3 + c] = halb ? halbZuFloat(px[i * 4 + c]) : px[i * 4 + c];
        return w;
    }
    function tafelAnker(w, W) {
        return 0.2126 * w[(W - 2) * 3] + 0.7152 * w[(W - 2) * 3 + 1] + 0.0722 * w[(W - 2) * 3 + 2];
    }

    // DER HIMMEL ÜBER DEM ORT, SYNCHRON (S7; rgb, E einer waagrechten Fläche): die Bestrahlungs-Tafel `T` ({W, werte}) an der Sonne
    // und am Mond der Uniforms `U` der Tafeln, das Sternen-Licht — in derselben Zusammensetzung wie die Farbe des Himmels
    // (`himmelFarbe`: E0 × Tönung, der Mond in `mondE`, die Sterne in `nachtE`) → `out`.
    // ZWISCHEN ZWEI TEXELN mischt sie GEOMETRISCH (licht-stetig): das Licht der Dämmerung fällt exponentiell mit der Sonnenhöhe
    // (0,4–0,5 Dekaden je Grad, Brown 1952 / USNO Circular 171; die Tafel selbst trägt 0,43–0,52), ein Texel liegt am Ende der
    // bürgerlichen Dämmerung 1,2° weit — das Licht fällt dort je Texel um das 3,4-Fache. Linear im Licht gemischt, stieg der
    // Messer am Anfang jedes Texels doppelt, an seinem Ende halb so steil wie das Licht: die Belichtung fiel 1,52 und 1,09 EV,
    // wo das Bild 1,1 und 1,4 stieg (genesis Uhr 0,232 → 0,236, GTX, Täter-Pass „Belichtung“). Im Logarithmus gemischt, über dem
    // Boden der Auflösung der Tafel (2^−24, die kleinste Stufe ihres Halb-Floats), folgt er der Steigung des Lichts in jedem Texel.
    // IM MASS DER TAFEL (belichtung-daemmerung): gemischt wird, was abliegt — unter dem Horizont die Bestrahlung × `tafelMass`,
    // dort ändert sie sich bis −18° je Texel höchstens um das 1,7-Fache (je Einheit E0 um das 6- bis 7-Fache; Radeon, genesis:
    // abgelegt 1,4e-2 bei −3° · 1,7e-3 bei −10,6° · 8,6e-4 bei −15,9°) —, danach teilt der Leser das Maß an SEINER Sonnenhöhe zurück.
    const TAFEL_BODEN = 2 ** -24;
    function bestrahlung(T, U, out) {
        const [m, n, t] = [U.mondE.value, U.nachtE.value, U.toenung.value];
        const q = { sonneY: U.sonne.value.y, mondY: U.mond.value.y, licht: U.licht.value, sonneE: U.sonneE.value, mondE: [m.x, m.y, m.z], nachtE: [n.x, n.y, n.z], toenung: [t.x, t.y, t.z], grau: U.grau.value }; // prettier-ignore
        return bestrahlungWerte(T, q, out);
    }
    // DIESELBE BESTRAHLUNG AUS ZAHLEN (licht1 8.12.): die Quellen `q` der Stunde ({ sonneY, mondY, licht, sonneE, mondE [3], nachtE [3],
    // toenung [3], grau } — `tafelQuellen` rechnet sie aus Uhr und Himmel) statt aus den Uniforms; die Uniform-Gestalt oben reicht sie
    // durch, Bit für Bit dieselbe Rechnung
    function bestrahlungWerte(T, q, out) {
        const W = T.W,
            w = T.werte;
        // DIE STÜTZEN LIEGEN IM SINUS (platz7 9.12., Schlange B6a): die Tafel legt ihre Texel in √μ ab (dicht am Horizont), gemischt
        // wird zwischen ihnen linear im Sinus μ selbst — der Fall des Lichts je Grad ist am Horizont endlich (0,4–0,5 Dekaden je
        // Grad, USNO Circular 171). In √μ gemischt war seine Steigung dort unendlich: der Messer sprang beim Aufgang 0,0235 EV in
        // einem Uhrschritt (0,8 s der Uhr), wo die Sonne 0,0033° geht und das Licht 0,005 EV. An den Texeln dieselben Werte
        const muVon = (j) => {
            const s = (2 * j) / (W - 2) - 1;
            return s * Math.abs(s);
        };
        const lies = (mu, c) => {
            const x = ((Math.sign(mu) * Math.sqrt(Math.min(1, Math.abs(mu))) + 1) / 2) * (W - 2);
            const i = Math.max(0, Math.min(W - 3, Math.floor(x)));
            const [m0, m1] = [muVon(i), muVon(i + 1)];
            const f = Math.max(0, Math.min(1, (Math.max(-1, Math.min(1, mu)) - m0) / (m1 - m0)));
            const a = Math.max(0, w[i * 3 + c]) + TAFEL_BODEN;
            const b = Math.max(0, w[(i + 1) * 3 + c]) + TAFEL_BODEN;
            return Math.max(0, a * (b / a) ** f - TAFEL_BODEN) / tafelMass(mu);
        };
        const [ms, mm, m, n, t] = [q.sonneY, q.mondY, q.mondE, q.nachtE, q.toenung];
        for (let c = 0; c < 3; c++)
            out[c] = q.licht * t[c] * (q.sonneE * lies(ms, c) + m[c] * lies(mm, c) + n[c] * w[(W - 1) * 3 + c]);
        return bestrahlungTon(himmelGrau(out, q.grau));
    }

    // DIE UMGEBUNG DER STOFFE (material.K4) — EIN Gesetz der Welt und der Bühne: der Himmel, den jeder Standard- und Physical-Stoff
    // spiegelt und aus dem er Licht empfängt, ist die PMREM-Lage der Equirekt-Tafel (`rtEq`, der Himmel JE EINHEIT DES LICHTS)
    // × das Licht jetzt (`umgebungLicht`: E0 · Tönung aus den Uniforms `U` der Tafeln, je Bild gelesen, nie eingebacken).
    // `umgebungZeichnen` filtert die Tafel (PMREM per `fromEquirectangular`, WebGPU-tauglich, in das BESTEHENDE Ziel `ziel`:
    // stabile Textur-Identität über jede Neuzeichnung), `himmelDerStoffe` ist der Knoten jedes Lesers — `richtung`/`stufe` fest
    // für eine Sonde (der Boden der Atmosphäre im Rückstrahl), sonst reicht r184 sie je Stoff (Spiegelung: die Rauheit als Stufe,
    // Bestrahlung: Stufe 1). Die Welt legt darüber ihren Spiegel-Pass und den Rückstrahl des gezeichneten Bodens
    // (`_spiegelUmgebung`, stamm/bild-sicht.js), die Bühne trägt ihn bloß (kein Feld; ihr Boden ist der Boden der Atmosphäre).
    // Bis w12-studio-buehne schrieben Welt und Bühne diesen Knoten je eigen (`_umgebungLicht` im Stamm, `buehne` hier).
    // DAS LICHT JETZT AUF EINER FARBE DES HIMMELS (je Einheit E0): × E0 × Tönung, dann das Ergrauen unter der Decke des Wetters
    // (`U.grau`: zur eigenen Leuchtdichte, die Helligkeit bleibt) — EIN Gesetz für die Kuppel (`himmelFarbe`), die Umgebung der
    // Stoffe, die Sonde der Welt und den Spiegel des Tors; `himmelGrau` dasselbe auf Zahlen (die Bestrahlung, die Irradianz).
    // Bis w28-licht-regen ein Faktor (`toenung · licht`): unter Sturm blieb der Himmel so satt wie klar.
    function umgebungLicht(U, farbe) {
        const TSL = globalThis.THREE.TSL;
        const c = farbe.mul(U.licht).mul(U.toenung);
        return TSL.mix(c, TSL.vec3(TSL.dot(c, TSL.vec3(0.2126, 0.7152, 0.0722))), U.grau);
    }
    function himmelGrau(rgb, grau) {
        const y = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
        for (let c = 0; c < 3; c++) rgb[c] += (y - rgb[c]) * grau;
        return rgb;
    }
    // DER HIMMEL ALS FÜLL-LICHT DES SCHATTENS (Bestrahlung, nie die Kuppel): die Bestrahlung des freien Himmels trägt das Blau der
    // Rayleigh-Luft ganz (Radeon, ort-zeichen, Mittag: x 0,274 · y 0,291, ≈ 10 460 K, (B − R)/Y 0,66) — der Schatten auf grauem
    // Stein las tief blau neben neutraler Sonnenfläche (Δb* ≈ 7,5–10,5). Am Boden sieht ein Schatten nie nur Himmel: die Wände und
    // der Grund in der Sonne ringsum füllen warm mit. Das Band ist CIE D75 („nördliches Himmelslicht“, 7 500 K, x 0,2990 · y 0,3149;
    // Tageslicht in Granada 5 700–7 760 K im Quartilband, Hernández-Andrés u. a. 2001 / Peyvandi u. a. 2016): der Blau-Überschuss
    // der Bestrahlung (B − R)/Y steht höchstens bei dem von D75 im linearen sRGB (0,216), die Leuchtdichte bleibt — gemischt zur
    // eigenen Leuchtdichte wie das Ergrauen des Wetters. Warmes Licht (Dämmerung, B < R) bleibt ganz.
    const HIMMEL_BESTRAHLUNG_BLAU = 0.216;
    function bestrahlungTon(rgb) {
        const y = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
        const s = (rgb[2] - rgb[0]) / Math.max(y, 1e-30);
        if (!(s > HIMMEL_BESTRAHLUNG_BLAU)) return rgb;
        const k = HIMMEL_BESTRAHLUNG_BLAU / s;
        for (let c = 0; c < 3; c++) rgb[c] = y + (rgb[c] - y) * k;
        return rgb;
    }
    // DAS BAND GILT DEM HIMMEL, NIE DEM BODEN (schatten-band): `boden` (optional, TSL vec3) ist der Teil der Bestrahlung `c`, den
    // der Boden der Atmosphäre trägt — genau der Teil, den der Rückstrahl danach durch den gezeichneten Boden ersetzt
    // (`_rueckstrahlHalbraum`: + (Boden − Atmosphäre) · (1 − n.y)/2). Das Band trifft nur den Himmel (c − boden), der Boden kommt
    // ungetönt zurück. Bis hier stand das Band über Himmel UND Boden der Atmosphäre (dessen Gelb hielt den Himmel unter D75),
    // danach zog der Rückstrahl das Gelb ab: die Schattenwand trug mehr Blau als das Band erlaubt — Torwand in Nami, Mittag,
    // (B − R)/Y 0,31 gegen 0,216 (Himmel mitte 0,249/0,291/0,295, Boden der Atmosphäre 0,136/0,154/0,079, gezeichnet 0,031/0,037/0,020).
    function bestrahlungTonKnoten(c, boden) {
        const T = globalThis.THREE.TSL;
        const h = boden ? T.max(c.sub(boden), T.vec3(0)) : c;
        const y = T.dot(h, T.vec3(0.2126, 0.7152, 0.0722));
        const s = h.z.sub(h.x).div(T.max(y, 1e-30));
        const k = T.min(T.float(1), T.float(HIMMEL_BESTRAHLUNG_BLAU).div(T.max(s, 1e-6)));
        const t = T.mix(T.vec3(y), h, k);
        return boden ? t.add(boden) : t;
    }
    function umgebungZeichnen(gen, A, ziel) {
        return gen.fromEquirectangular(A.rtEq.texture, ziel || null);
    }
    function himmelDerStoffe(quelle, U, richtung, stufe) {
        return umgebungLicht(U, globalThis.THREE.TSL.pmremTexture(quelle, richtung, stufe));
    }
    // DIE BESTRAHLUNG ERKANNT: r184 reicht der Umgebung die Stufe der Bestrahlung als Variable über der Konstanten 1 (`float(1)`
    // in einer VarNode, gelesen am Vendor 03.11.), die der Spiegelung als Rauheit des Stoffs — der Spiegel (Welt
    // `_spiegelUmgebung`, Bühne `buehne`) trägt nur die Spiegelung.
    const stufeKonstant = (n) => !!n && (n.isConstNode === true || (n.isVarNode === true && stufeKonstant(n.node)));

    // DIE WOLKEN-SCHICHT (licht.K4, `wolkenFeld` · Stamm `_wolkenKarte` · `_wolkenSchatten`): die Höhe der Wolke `hoeheM` — über dem
    // Auge für die Kuppel, über dem Meeresspiegel für den Wurf — die Basis des Schönwetter-Kumulus (0,6–1,5 km); 1 Einheit des groben
    // fbm ≈ 0,73 · hoeheM (580 m). Dieselbe Schicht trägt das Licht der Wolke (`himmelSicht`). Die Karte des Wurfs: `karte`² Texel
    // à `zelleM` (±4,1 km), neu nach `zugS` Sekunden der Bild-Uhr; die Mip-Stufe steigt ab `rand` (Anteil des halben Rands) bis
    // zum Mittel. `steilMin` klemmt den Sonnen-Strahl über dem Horizont (sin der Sonnenhöhe). `deckung` die Achse des Wetters [klar,
    // Regen]: die Deckung, die `_dayNightApplySkybox` schreibt, und der Nullpunkt des Wurfs (`_wolkenGewicht`). `mittelMin` der Boden
    // des mittleren Durchlasses, gegen den der Wurf misst (im Regen ist die Karte fast ganz Wolke).
    const WOLKEN_SCHICHT = Object.freeze({
        hoeheM: 800,
        dickeM: 580, // die Dicke der Decke: 1 Einheit des groben fbm ≈ 0,73 · hoeheM — das Auge darüber sieht sie nicht mehr von unten (`himmelSicht`)
        steilMin: 0.05,
        karte: 512,
        zelleM: 16,
        zugS: 0.1,
        rand: 0.8,
        mittelMin: 0.05,
        deckung: Object.freeze([0.12, 0.9]),
        // DAS LICHT DER WOLKE VON UNTEN (w28-wolke-licht, `himmelSicht`): die optische Dicke τ = `tauJeMenge` · Menge (die volle
        // Menge 0,92 → τ ≈ 92, Schönwetter-Kumulus 20–100), die Asymmetrie `g` der Tröpfchen (Mie, 0,85)
        tauJeMenge: 100,
        g: 0.85,
        // DIE DICKE DER DECKE (das Wetter als Blase, die sichtbare Front 7.12.): die Regen-Decke ist geometrisch dicker als der
        // Schönwetter-Kumulus — Nimbostratus τ 100–300 und mehr (Stephens 1978, J. Atmos. Sci. 35:2123) gegen Kumulus 20–100. Ihre
        // optische Dicke wächst mit der Stärke des Regens am Ort (die Zeile Regen der Front, `wolkenDicke`) bis zum `dickeRegen`-
        // fachen: τ = σ · Dicke, der Durchlass fällt mit ihr (Regen 0,6 → τ ≈ 200, Sturm 1 → τ ≈ 276, die Unterseite ~4 % des
        // Lichts oben statt ~18 %). Am Kandidaten 7.12. hing sie an der Deckung: der Kumulus des sonnigen Tags (halber Himmel)
        // wurde schon doppelt so dick, das obere Drittel an Nami Nord (sunny) fiel 122,6 → 98,3
        dickeRegen: 3,
        // DER REGEN UNTER DER DECKE (`himmelSicht`, nur wo der Himmel seine Deckung am Ort kennt, `H.amOrt`): der Strahl unter
        // der Schicht in `proben` Stücken; ihre Schwächung ist die der Sicht im Starkregen (`ATMO_GESETZ.luft.sichtSturmM`,
        // Koschmieder) × die Stärke des Regens am Ort (die EINE Form der Front, phyto-wetter `stufenGewichte`, die Zeile Regen).
        // `schraeg`: der Regen fällt durch ziehende Luft — je Meter Fall `schraeg` Meter mit dem Wind (Wind der Grenzschicht
        // ~5 m/s ÷ Fallgeschwindigkeit der Tropfen 4–9 m/s, Gunn & Kinzer 1949): der Vorhang neigt sich in Windrichtung.
        // `reichweite`: der Anteil der Höhe der Basis, den der Regen je Einheit seiner Stärke fällt, bevor er verdunstet — ab
        // 1 ÷ `reichweite` erreicht er den Boden, am Rand der Front hängt er als Virga
        // `stueckM`: die Länge eines Stücks des Vorhangs (`vorhangStuecke`) — die halbe kürzeste Welle der Front (phyto-wetter
        // `WIND_FELD.front.wellen` 2 500 m; Nyquist), unter der halben Zelle des Schauers (JDR 8(1):57, 179 Gewitter um Tokio: ein
        // Drittel der Zellen unter 3,5 km, Mittel 5,5 km). Bis hier drei Stücke bis 11 km lang, je an EINEM Punkt gelesen (A156)
        regen: Object.freeze({ stueckM: 1250, schraeg: 0.8, reichweite: 1.6 }),
    });
    // DIE LUFT ZWISCHEN DEM AUGE UND DER HÖHE `y` (m über ihm), senkrecht gezählt — je Kanal die optische Tiefe der EINEN Luft
    // (foundry-core `ATMO_GESETZ`): Rayleigh (`rayleighTiefe` mit `rayleighH`, das Blau streut fünfmal das Rot) und der Dunst der
    // klaren Luft (Koschmieder −ln(`kontrast`) ÷ `sichtKlarM` über dem Rayleigh, in der Grenzschicht `skalenHoeheM`). Schräg gesehen
    // ÷ sin(Höhe des Blicks): die Wolke in 50 km taucht in die Farbe des Himmels, heller und blauer (Luftperspektive)
    function luftTiefe(y) {
        const G = KERN.ATMO_GESETZ,
            L = G.luft;
        const bD = dunstKlar(G);
        const d = bD * L.skalenHoeheM * (1 - Math.exp(-y / L.skalenHoeheM));
        return G.rayleighTiefe.map((t) => t * (1 - Math.exp(-y / G.rayleighH)) + d);
    }
    // dieselbe Tiefe mit einer Höhe als Knoten (der Vorhang liest sie in der Mitte seines Stücks, `himmelSicht`)
    function luftTiefeKnoten(y) {
        const T = globalThis.THREE.TSL;
        const G = KERN.ATMO_GESETZ,
            L = G.luft;
        const bD = dunstKlar(G);
        const d = T.float(1).sub(T.exp(y.div(-L.skalenHoeheM))).mul(bD * L.skalenHoeheM);
        return T.vec3(...G.rayleighTiefe).mul(T.float(1).sub(T.exp(y.div(-G.rayleighH)))).add(d);
    }
    // DIE STÜCKE DES VORHANGS (ferne2 8.12.): `n` GLEICH LANGE Stücke des Wegs vom Auge bis zur Sichtweite `V` in FESTER Entfernung —
    // der Ort eines Stücks hängt nur am Azimut des Blicks, nie an seiner Höhe: der Rand einer Front wird ein lotrechter Rand des
    // Vorhangs (die Regenwand), nie ein Streifen fester Höhe. Jedes Stück liest die Front in seiner Mitte, also tastet es sie im Abstand
    // seiner Länge ab — die Front gilt nur, wo das Stück kürzer ist als ihre halbe kürzeste Welle (Nyquist; `WOLKEN_SCHICHT.regen.stueckM`).
    // Bis A156 nah fein, fern grob (V·(k/n)², 0 · 2,2 · 8,9 · 20 km): das ferne Stück trug den Regen EINES Punkts über 11 km, die Zellen
    // der Front (~1,3 km je 5° bei 14 km) wurden lotrechte Wände und jedes Stück ein waagerechter Balken. Koschmieder 1924: jenseits
    // von V = 3,912/σ trägt die Luft weniger als 2 % des Kontrasts — dort endet der Vorhang
    function vorhangStuecke(V, n) {
        if (!(V > 0) || !(n >= 1)) throw new Error(`vorhangStuecke: Sichtweite ${V} m und ${n} Stücke`);
        return Array.from({ length: n }, (_, k) => [(V * k) / n, (V * (k + 1)) / n]);
    }
    // DIE FRONT DER LUFT ALS KARTE (A160; Hillaire 2020, EGSR „A Scalable and Production Ready Sky and Atmosphere Rendering
    // Technique“: das Aerial-Perspective-Volumen 32×32×32 rechnet die Luft EINMAL je Bild über Richtung und Tiefe, jeder Stoff liest
    // sie mit einem Griff). Je Azimut (`richtungen` Spalten) und waagrechtem Weg D (`wege` Zeilen, D = V·u², dicht am Auge, V die
    // klare Sichtweite) trägt ein Texel das gewogene Mittel der Front längs des Wegs: die Luft streut je Meter σ·e^(−σd)
    // (Koschmieder 1924, σ = 3,912/V, 20 km klar → 1/σ ≈ 5,1 km) — das k-te von n gleichen Stücken [a, b] über min(D, V) trägt
    // w = e^(−σa) − e^(−σb), gelesen in seiner Mitte; kein Stück ist länger als `regen.stueckM` (Nyquist der Front, wie der
    // Vorhang). Bis A160 las jeder Stoff die Front an EINEM Punkt (dem Schwerpunkt, ≈ 5 km): stand dort eine Decke, war die ganze
    // Luft des Blicks grau; 2e81195def las sie stückweise in JEDEM Stoff (16 Rufe der Front je Ecke) und brach die GPU.
    const LUFT_KARTE = Object.freeze({ richtungen: 64, wege: 32 });
    const LUFT_ZAHL = Object.freeze({ exp: Math.exp, add: (a, b) => a + b, sub: (a, b) => a - b, mul: (a, b) => a * b });
    function luftKarteStuecke() {
        return Math.ceil(KERN.ATMO_GESETZ.luft.sichtKlarM / WOLKEN_SCHICHT.regen.stueckM);
    }
    // die Gewichte des Wegs D (≤ V) bei σ, `M` rechnet (Zahlen: LUFT_ZAHL, Knoten: TSL) → [{ w, mitte }]
    function luftKarteGewichte(M, D, sigma, n) {
        return Array.from({ length: n }, (_, k) => {
            const a = M.mul(D, k / n);
            const b = M.mul(D, (k + 1) / n);
            const w = M.sub(M.exp(M.mul(M.mul(a, sigma), -1)), M.exp(M.mul(M.mul(b, sigma), -1)));
            return { w, mitte: M.mul(M.add(a, b), 0.5) };
        });
    }
    // DER NERV DER KARTE (die Ratsche): sie gilt um den Ort, an dem sie gemalt wurde — wandert das Auge weiter als ein halbes Stück
    // (Nyquist, Shannon 1949: die Karte tastet die Front im Abstand eines Stücks), liest jeder Stoff die Front am falschen Ort.
    // → null oder der Grund
    function luftKarteHaelt(ursprungX, ursprungZ, augeX, augeZ) {
        const d = Math.hypot(augeX - ursprungX, augeZ - ursprungZ);
        const halb = WOLKEN_SCHICHT.regen.stueckM / 2;
        if (!(d <= halb)) return `die Karte der Luft steht ${Math.round(d)} m neben dem Auge (Schwelle ${halb} m)`;
        return null;
    }
    // DIE FRONT-KARTE (A173, Stamm `_luftKarte` → `rtF`; Hillaire 2020: die Sky-View-Tafel 192 × 108 trägt, was am Himmel glatt ist,
    // je Pixel bleibt nur das Feine): die Front AM Punkt, Azimut × √(Weg ÷ Reichweite), [Spalten, Zeilen]. Ihre Reichweite deckt
    // beide Leser der Kuppel — die Wolke am Rand `hoeheM ÷ hor[0]` und den letzten Vorhang (Sicht V plus sein Versatz gegen den
    // Wind `hoeheM · schraeg`)
    const FRONT_KARTE = Object.freeze([256, 128]);
    function frontKarteReichweite(hoeheM, hor0, sichtM, schraeg) {
        return Math.max(hoeheM / hor0, sichtM + hoeheM * schraeg);
    }
    // DER NERV DER FRONT-KARTE (die Ratsche, gelesen, wo der Stamm die Karte baut, O(1)): bis zum letzten Vorhang tastet sie die
    // Front mindestens so dicht wie die Stücke des Regens (Abstand der Texel ≤ `stueckM` ÷ 2, Nyquist, Shannon 1949), und ihre
    // Reichweite deckt beide Leser → null oder der Grund
    function frontKarteHaelt(RF, groesse = FRONT_KARTE) {
        const HG = KERN.HIMMEL_GESETZ;
        const L = KERN.ATMO_GESETZ.luft;
        const R = WOLKEN_SCHICHT.regen;
        const vor = L.sichtKlarM + WOLKEN_SCHICHT.hoeheM * R.schraeg;
        const rand = WOLKEN_SCHICHT.hoeheM / HG.hor[0];
        if (!(RF >= Math.max(vor, rand) * 0.999)) return `Reichweite ${Math.round(RF)} m unter dem Rand ${Math.round(Math.max(vor, rand))} m`; // prettier-ignore
        const quer = (2 * Math.PI * vor) / groesse[0];
        const laengs = (2 * Math.sqrt(vor / RF) * RF) / groesse[1];
        const halb = R.stueckM / 2;
        if (!(Math.max(quer, laengs) <= halb))
            return `ein Texel der Front-Karte misst ${Math.round(Math.max(quer, laengs))} m am letzten Vorhang (Schwelle ${halb} m)`;
        return null;
    }
    // DER NERV DER LUFT (ferne2 8.12., die Ratsche der Luftperspektive): wo die Welt die Dichte β ihrer Luft und ihr Spektrum SETZT
    // (Stamm `_dayNightApplyLuft`), hält die Luft zwei Gesetze — sie ist nie klarer als die reine Luft (β ≥ β Rayleigh, Bucholtz
    // 1995: Sicht ≤ 3,912/β_R ≈ 337 km) und löscht Blau vor Grün vor Rot (Rayleigh λ⁻⁴, Ångström: die Ferne wird blau, nie rot).
    // → null oder der Grund. Unter Wasser gilt das Spektrum des Wassers (Rot zuerst) — der Rufer fragt nur in der Luft
    function luftHaelt(beta, spektrum) {
        const L = KERN.ATMO_GESETZ.luft;
        if (!Number.isFinite(beta) || !(beta >= L.betaRayleigh * 0.999))
            return `β ${beta} unter der reinen Luft ${L.betaRayleigh} (Sicht ${Math.round(sichtVon(KERN.ATMO_GESETZ, beta))} m)`;
        const [r, g, b] = spektrum;
        if (!(r <= g && g <= b)) return `Spektrum rot ${r} · grün ${g} · blau ${b} löscht Blau nicht zuerst`;
        return null;
    }
    // der Selbsttest des Nervs und der Stücke: provoziert feuert er, die Luft des klaren Tags (β = 3,912/20 km, Spektrum 0,74/1/1,40)
    // lässt ihn still; die Stücke schließen lückenlos an und enden an V → die Liste der Fehler (leer = grün)
    function luftHaeltProbe() {
        const L = KERN.ATMO_GESETZ.luft;
        const klar = KERN.ATMO_RECHNUNG.betaKlar(KERN.ATMO_GESETZ);
        const f = [];
        if (luftHaelt(klar, [0.74, 1, 1.4]) !== null) f.push("klare Luft feuert");
        if (luftHaelt(L.betaRayleigh / 10, [0.74, 1, 1.4]) === null) f.push("Luft klarer als Rayleigh still");
        if (luftHaelt(klar, [1.4, 1, 0.74]) === null) f.push("rote Ferne still");
        if (luftHaelt(NaN, [0.74, 1, 1.4]) === null) f.push("β NaN still");
        const lang = WOLKEN_SCHICHT.regen.stueckM;
        const S = vorhangStuecke(L.sichtKlarM, Math.ceil(L.sichtKlarM / lang));
        if (S[0][0] !== 0 || S[S.length - 1][1] !== L.sichtKlarM || S.some((s, i) => i && s[0] !== S[i - 1][1])) f.push("Stücke mit Lücke");
        if (S.some(([a, b]) => b - a > lang)) f.push(`ein Stück länger als ${lang} m tastet die Front unter ihrer halben Welle`);
        // die Gewichte der Karte: am Weg V tragen sie 1 − e^(−σV) (98 %), am Weg 0 nichts, nie negativ, die Mitte nie hinter D;
        // der Nerv der Karte schweigt am Auge und feuert ein Stück daneben
        const n = luftKarteStuecke();
        if (L.sichtKlarM / n > lang) f.push(`ein Stück der Karte länger als ${lang} m`);
        const voll = luftKarteGewichte(LUFT_ZAHL, L.sichtKlarM, klar, n).reduce((s, x) => s + x.w, 0);
        if (Math.abs(voll - (1 - Math.exp(-klar * L.sichtKlarM))) > 1e-9) f.push(`Gewichte der Karte ${voll} statt 1 − e^(−σV)`);
        if (luftKarteGewichte(LUFT_ZAHL, 0, klar, n).some((x) => x.w !== 0)) f.push("der Weg 0 trägt Luft");
        if (luftKarteGewichte(LUFT_ZAHL, 3000, klar, n).some((x) => x.w < 0 || x.mitte > 3000))
            f.push("ein Gewicht negativ oder seine Mitte hinter dem Weg");
        if (luftKarteHaelt(0, 0, 10, 10) !== null) f.push("Karte am Auge feuert");
        if (luftKarteHaelt(0, 0, lang, 0) === null) f.push("Karte ein Stück neben dem Auge still");
        // die Front-Karte (A173): ihre Reichweite und ihre Größe still, eine zu kurze Reichweite und ein Viertel der Größe feuern
        const RF = frontKarteReichweite(WOLKEN_SCHICHT.hoeheM, KERN.HIMMEL_GESETZ.hor[0], L.sichtKlarM, WOLKEN_SCHICHT.regen.schraeg);
        const fk = frontKarteHaelt(RF);
        if (fk !== null) f.push("Front-Karte feuert: " + fk);
        if (frontKarteHaelt(L.sichtKlarM / 2) === null) f.push("Front-Karte halber Sicht still");
        if (frontKarteHaelt(RF, [FRONT_KARTE[0] / 4, FRONT_KARTE[1] / 4]) === null) f.push("Front-Karte ein Viertel groß still");
        return f;
    }
    // DER GLANZ, DER SPIEGELT (material.K4): ganz bis zur Rauheit [0], nicht mehr ab [1] — dieselbe Kurve wiegt den Spiegel-Pass der
    // Welt (Stamm `SPIEGEL.glanzRauheit`, `_glanzKnoten`, `_spiegelUmgebung`) und den Himmels-Spiegel der Bühne (`buehne`).
    const GLANZ_RAUHEIT = Object.freeze([0.25, 0.45]);
    // DIE PROBEN DES WURFS DER BÜHNE (`buehne`, der Wurf der Wolke am Ort): je Seite über der Karte des Wurfs der Welt (`karte` ·
    // `zelleM`, 8,2 km) — die mittlere ist der Ort, das Mittel aller das Mittel der Karte (256 m je Probe, das grobe fbm 580 m).
    const WURF_PROBEN = 33;
    // DIE HIMMELS-TAFEL DER BÜHNE (`himmelTafel`): Equirekt [Breite, Höhe] — 0,18° je Texel, 16 MB Halb-Float (das Band der Galaxie
    // mit seinen Lücken: Staubbahnen von 1° auf mehr als fünf Texeln). Tag und Nacht in DERSELBEN Tafel (studio9 7.12.: die Nacht ist
    // ein Wert, keine Klasse): sie trägt den Logarithmus der Strahldichte, log2 L — die EINE Skala reicht vom Nachthimmel bei 10⁻⁹
    // (2·10⁻⁴ cd/m² ÷ EINHEIT_LX) bis zur Sonnen-Aureole bei 10², Halb-Float trug linear nichts unter 6·10⁻⁸ (sterne2: die Nacht
    // schwarz) und nichts über 65 504 (der Tag × 2²⁰ der Nacht). log2 in [−40, 8] steht in Halb-Float auf 2⁻⁶ genau: ±1,1 % der
    // Strahldichte (das Auge unterscheidet ≈ 1 %, Weber-Fechner). Die Leser (Kuppel, Spiegel) nehmen exp2 zurück; `TAFEL_LOG_BODEN`
    // ist das Schwarz (2⁻⁴⁰ ≈ 10⁻¹²).
    const HIMMEL_TAFEL = Object.freeze([2048, 1024]);
    const TAFEL_LOG_BODEN = -40;
    // der Takt des Lichts der Bühne (`B.takt`) malt die Tafel in so vielen Streifen, je Bild einen (64 Zeilen, 131 072 Texel)
    const HIMMEL_STREIFEN = 16;

    // DER EINE HIMMEL MIT SEINEN WOLKEN (w27-studio-mesh, studios.K4) — Feld, Menge und Sicht, wörtlich aus dem Stamm
    // (bild-himmel.js `_wolkenFeld` · `_wolkenMenge` · `_himmelSicht`, die sie jetzt rufen): die Welt zeichnet mit ihnen Kuppel,
    // Spiegel und Wurf, die Bühne der Studios ihren Grund und den Spiegel jedes glatten Stoffs. Bis hier lebten sie nur im Stamm,
    // den eine Studio-Seite nie lädt: die Bühne stand unter der Atmosphäre OHNE Wolken, die Welt spiegelt sie in Lack, Scheibe und
    // Klinge (Radeon da0e790f, Station studios.K4: garage 23,5 %, schmiede 24,4 % der Gestalt-Pixel über ΔLuma 18 — Scheibe, Dach
    // und Haube; auf der kahlen Prüfbühne unter freiem Himmel dasselbe Muster). `HG` das HIMMEL_GESETZ des Rufers (foundry-core),
    // `H` die Uniforms seines Himmels { time, cloudCover, zug, auge, sunDir, sunCol }.
    // DAS WOLKEN-FELD (licht.K4): die Menge der Wolke (0 … 1) am Punkt `sp` der Schicht (ein TSL-vec2, in Einheiten
    // (1 + projY) · hoeheM) — EINE Funktion für die Kuppel (`wolkenMenge`) und die Karte des Wurfs (Stamm `_wolkenKarte`). Sie folgt
    // HIMMEL_GESETZ (foundry-core — dieselben Zahlen injiziert das Studio in sein GLSL): zwei fbm-Abtastungen (h21/vn verbatim),
    // Deckungs-smoothstep aus uCloudCover, weiche Ränder. DIE BEWEGUNG hat EINE Quelle, den Wind (`zug`, `_dayNightApplySkybox`):
    // die Fronten ziehen mit `WIND_FELD.front.zugMS` (850 hPa) längs der Grundrichtung der Saat (phyto-core `windGrund`), die
    // Luft trägt beide Felder — das Muster wandert in der Welt über den Boden, zur Bild-Uhr (`time`). `drift`/`drift2` des
    // Gesetzes bewegen den Himmel des Studios, der keinen Wind kennt; in der Welt zogen sie das feine Feld 24 m/s gegen das
    // grobe, das Muster verformte sich statt zu wandern (licht.K4: der Wurf stand bei r0 0,90). Die Bausteine (h21 · vn2 · fbm2)
    // entstehen einmal je Gesetz.
    let wolkenBau = null;
    function wolkenFeld(HG, H, sp, spur) {
        const TSL = globalThis.THREE.TSL;
        const { vec2, float, dot, floor, fract, mix, smoothstep, clamp, Fn } = TSL;
        if (!wolkenBau || wolkenBau.HG !== HG) {
            const h21 = Fn(([q]) => {
                const p = fract(q.mul(vec2(123.34, 345.45)));
                const p2 = p.add(dot(p, p.add(34.345)));
                return fract(p2.x.mul(p2.y));
            });
            const vn2 = Fn(([q]) => {
                const i = floor(q);
                const f0 = fract(q);
                const f = f0.mul(f0).mul(float(3.0).sub(f0.mul(2.0)));
                return mix(
                    mix(h21(i), h21(i.add(vec2(1.0, 0.0))), f.x),
                    mix(h21(i.add(vec2(0.0, 1.0))), h21(i.add(vec2(1.0, 1.0))), f.x),
                    f.y
                );
            });
            const fbm2 = Fn(([q]) => {
                let s = float(0.0);
                let p = q;
                let a = 0.5;
                for (let o = 0; o < HG.fbm.okt; o++) {
                    s = s.add(vn2(p).mul(a));
                    p = p.mul(HG.fbm.lac).add(HG.fbm.off);
                    a *= 0.5;
                }
                return s;
            });
            // DAS BAND DES TEXELS (A210, Glied Licht/Luft): dieselbe Summe, jede Oktave über der Grenze des Fußabdrucks `w` (in
            // Einheiten von q, je Texel) fällt auf ihr Mittel 0,5, ihre Streuung (σ ≈ 0,2 · a) geht als Varianz in .y an die Kante
            // Norton, Rockwood & Skolmoski 1982 (SIGGRAPH, „Clamping“): eine Oktave über Nyquist, w · f > 0,5, wird ihr Mittel
            const fbm2W = Fn(([q, w]) => {
                let s = float(0.0);
                let v = float(0.0);
                let p = q;
                let a = 0.5;
                let f = 1;
                for (let o = 0; o < HG.fbm.okt; o++) {
                    const g = float(1).sub(smoothstep(float(0.25), float(0.5), w.mul(f)));
                    s = s.add(mix(float(0.5), vn2(p), g).mul(a));
                    v = v.add(float(1).sub(g).mul(a * 0.2).pow(2));
                    p = p.mul(HG.fbm.lac).add(HG.fbm.off);
                    a *= 0.5;
                    f *= HG.fbm.lac;
                }
                return TSL.vec2(s, v);
            });
            wolkenBau = { HG, fbm2, fbm2W };
        }
        const { fbm2, fbm2W } = wolkenBau;
        const { time: uTime, zug } = H;
        // die Deckung EINMAL (beide Kanten der Dichte lesen sie): am Ort ist sie die Front (bild-himmel `_frontAm`, ~2500 Zeilen
        // WGSL), die ein Ausdruck ohne Variable je Leser neu rief — Sonne, Mond, Sterne, Karte des Wurfs je zweimal am selben Ort
        const cov = H.cloudCover.toVar();
        const luft = sp.add(zug.mul(uTime));
        let nA, nB;
        // ohne Fußabdruck (der Leser je Pixel, unter TRAA): das volle Feld; mit ihm (die Karte der Sicht, je Texel ~2,7 px ohne
        // Zittern): das Feld bis zur Grenze des Texels, die verlorene Streuung weitet die Kante — die mittlere Deckung bleibt
        let breit = float(0);
        if (spur) {
            const a = fbm2W(luft.mul(HG.s1), spur.mul(HG.s1)).toVar();
            const b = fbm2W(luft.mul(HG.s2), spur.mul(HG.s2)).toVar();
            nA = a.x;
            nB = b.x;
            breit = a.y
                .mul(HG.mixN[0] * HG.mixN[0])
                .add(b.y.mul(HG.mixN[1] * HG.mixN[1]))
                .sqrt()
                .mul(1.7);
        } else {
            nA = fbm2(luft.mul(HG.s1));
            nB = fbm2(luft.mul(HG.s2));
        }
        const dens = smoothstep(
            float(HG.dens[0]).sub(cov.mul(HG.dens[1])).sub(breit),
            float(HG.dens[2]).sub(cov.mul(HG.dens[3])).add(breit),
            nA.mul(HG.mixN[0]).add(nB.mul(HG.mixN[1]))
        );
        const edgeW = smoothstep(float(0.0), float(HG.edge[0]), nB).mul(HG.edge[1]).add(HG.edge[2]);
        return clamp(dens.mul(edgeW).mul(HG.deck), float(0.0), float(1.0));
    }
    // DER WOLKENLOSE HIMMEL auf der Achse der Deckung (rein): das Feld (`wolkenFeld`) trägt Wolke, wo das Rauschen über der unteren
    // Kante dens₀ − cov · dens₁ liegt; das Rauschen (Wertrauschen in [0, 1], `okt` Oktaven halber Amplitude, gemischt mit mixN)
    // erreicht höchstens (mixN₀ + mixN₁)(1 − 2^−okt) = 0,969. Die Deckung, deren Kante dort steht, ist die erste ohne jede Wolke:
    // (0,54 − 0,969) ÷ 0,42 = −1,02. Deckung 0 („klarer“ als das Wetter `deckung[0]` 0,12) ließ das Rauschen über 0,54 Wolke sein — gut
    // ein Viertel des Himmels (sterne3 7.12.: Wolken vor dem Band der Nacht der Bühne). Jeder andere Leser der Deckung klemmt sie auf
    // [0, 1] (Unterseite, Luft unter der Decke, Wurf): unter 0 ändert sich nur das Feld
    function deckungWolkenlos(HG = KERN.HIMMEL_GESETZ) {
        const max = (HG.mixN[0] + HG.mixN[1]) * (1 - 0.5 ** HG.fbm.okt);
        return (HG.dens[0] - max) / HG.dens[1];
    }
    // DER WEG DES BLICKS BIS ZUR SCHICHT (werkzeug2 12.12., Glied Licht/Luft, C105): der Strahl vom Auge mit dem Höhen-Sinus `y`
    // trifft die Schale der Wolken `ueberM` über der Kugel R — |(0, R) + s·dir| = R + h ⇒ s = (2Rh + h²) ÷ (√((Ry)² + 2Rh + h²) + Ry)
    // (die stabile Wurzel, ohne Auslöschung), in Einheiten von h: im Zenit genau 1, am Horizont √(2R/h + 1) ≈ 126 (800 m: 101 km).
    // Fung et al. 2014 (AMT 7, 1693): der Zug des Schattens am Boden ist der der Wolke, RMSD 1,9 m/s gegen die Himmelskamera.
    function wolkenWeg(y, ueberM = WOLKEN_SCHICHT.hoeheM, erdM = KOSMOS_ERDRADIUS_KM * 1000) {
        const r = erdM / ueberM;
        return (2 * r + 1) / (Math.sqrt(r * y * (r * y) + 2 * r + 1) + r * y);
    }
    // der Versatz der Kuppel gegen den Wurf (rein): die alte Himmelsebene dir.xz/(y + projY) zeigte die Wolke um 1 − y(1+p)/(y+p)
    // zu nah (11,5°: 36 %) — die Schale trifft die flache Karte des Wurfs bis auf die Krümmung (11,5°: 0,5 %)
    function wolkenVersatz(y, HG = KERN.HIMMEL_GESETZ, kugel = true) {
        const flach = 1 / (y * (1 + HG.projY));
        const kuppel = kugel ? wolkenWeg(y) / (1 + HG.projY) : 1 / (y + HG.projY);
        return Math.abs(1 - kuppel / flach);
    }
    // DER NERV DER SCHALE (die Ratsche): der Punkt des Wegs liegt auf der Schale (±1 % von h) und der Weg wächst nie unter h — fällt
    // er heraus, zeigt die Kuppel die Wolke woanders als ihren Schatten. Gelesen, wo `wolkenMenge` ihren Knoten baut (O(1)).
    function wolkeTrifftSchicht(y, ueberM = WOLKEN_SCHICHT.hoeheM, erdM = KOSMOS_ERDRADIUS_KM * 1000) {
        const s = wolkenWeg(y, ueberM, erdM) * ueberM;
        const c = Math.sqrt(Math.max(0, 1 - y * y));
        const fehl = Math.hypot(s * c, erdM + s * y) - erdM - ueberM;
        if (Number.isFinite(s) && s >= ueberM * 0.99 && Math.abs(fehl) <= ueberM * 0.01) return true;
        const msg = `welt-licht.wolkeTrifftSchicht: Weg ${s} m bei y ${y} trifft die Schale ${ueberM} m um ${fehl} m (Schwelle 1 % von h, Fung 2014) · Täter welt-licht.js wolkenWeg (werkzeug2)`;
        const melde = typeof globalThis !== "undefined" && globalThis._bruchMelden;
        if (typeof melde === "function") melde("welt-licht.wolkeTrifftSchicht", msg);
        else console.warn("[BRUCH] " + msg);
        return false;
    }
    // der Selbsttest: die Schale am Horizont, bei 11,5° und im Zenit still, eine Schicht ohne Höhe (NaN) und ein Höhen-Sinus über 1
    // (kein Einheitsvektor: der Weg fällt unter h) feuern
    function wolkenWegProbe() {
        const f = [];
        const melde = globalThis._bruchMelden;
        globalThis._bruchMelden = () => {};
        try {
            for (const y of [0.015, 0.2, 1]) if (!wolkeTrifftSchicht(y)) f.push(`Schale bei y ${y} feuert`);
            if (wolkeTrifftSchicht(0.2, NaN)) f.push("Schicht NaN still");
            if (wolkeTrifftSchicht(2)) f.push("Höhen-Sinus 2 still");
            if (Math.abs(wolkenWeg(1) - 1) > 1e-9) f.push(`Zenit ${wolkenWeg(1)} statt 1`);
            if (!(wolkenVersatz(0.2) <= 0.05)) f.push(`Versatz bei 11,5° ${wolkenVersatz(0.2)} über 5 %`);
        } finally {
            globalThis._bruchMelden = melde;
        }
        return f;
    }
    // DIE WOLKE DER KUPPEL in Richtung `dir` (normiert) vom Auge: der Strahl trifft die Schale der Schicht (`wolkenWeg`, in h), der
    // Ort auf der flachen Karte des Wurfs ist dir.xz · s ÷ ((1 + projY) · h) plus der Ort des Auges (`auge.xz / ((1 + projY) · hoeheM)`)
    // — die Kuppel zeigt die Wolke dort, wo ihr Schatten fällt, und ihr Zug ist in jeder Höhe der des Schattens (bis 12.12. die
    // Himmelsebene dir.xz/(y + projY): bei 11,5° 36 % zu nah und 29,8 statt 11 m/s). max(y, hor0) klemmt unter dem Horizont.
    function wolkenMenge(HG, H, dir) {
        const T = globalThis.THREE.TSL;
        wolkeTrifftSchicht(HG.hor[0]);
        const r = (KOSMOS_ERDRADIUS_KM * 1000) / WOLKEN_SCHICHT.hoeheM;
        const ry = T.max(dir.y, T.float(HG.hor[0])).mul(r);
        const weg = T.float(2 * r + 1).div(T.sqrt(ry.mul(ry).add(2 * r + 1)).add(ry));
        const anker = H.auge.xz.mul(1 / ((1 + HG.projY) * WOLKEN_SCHICHT.hoeheM));
        const sp = dir.xz.mul(weg.mul(1 / (1 + HG.projY))).add(anker);
        // der Fußabdruck eines Texels der Sicht (`H.spurRad`, rad je Texel; nur die Karte trägt ihn) auf der Karte der Wolke: quer
        // ρ · dφ, längs |ρ(y + dy) − ρ(y)| mit ρ = cos · Weg ÷ (1 + projY) — am Horizont wächst der Weg wie 1/y, sein Schritt wie 1/y²
        let spur;
        if (H.spurRad) {
            const y2 = T.max(dir.y, T.float(HG.hor[0])).add(H.spurRad).min(1);
            const ry2 = y2.mul(r);
            const weg2 = T.float(2 * r + 1).div(T.sqrt(ry2.mul(ry2).add(2 * r + 1)).add(ry2));
            const rho = T.length(dir.xz).mul(weg);
            const rho2 = T.sqrt(T.float(1).sub(y2.mul(y2))).mul(weg2);
            spur = T.max(rho.sub(rho2).abs(), rho.mul(H.spurRad)).mul(1 / (1 + HG.projY));
        }
        return wolkenFeld(HG, H, sp, spur).mul(T.smoothstep(T.float(HG.hor[0]), T.float(HG.hor[1]), dir.y));
    }
    // DIE HIMMELS-SICHT in Richtung `vDir` (normiert, ein TSL-Knoten): die EINE Atmosphäre (`A`, die Tafeln) und die Wolken des
    // HIMMEL_GESETZ — die Kuppel der Welt zeichnet sie (vDir = normalize(positionLocal), V8.26), ihr Wasser und jeder glatte Stoff
    // spiegeln sie (`_wasserBlick`, `_spiegelPass`), die Bühne der Studios malt sie in ihre Himmels-Tafel (`buehne`).
    // DER HIMMEL IST DIE ATMOSPHÄRE (D3): die Himmels-Sicht der EINEN Atmosphäre (Hillaire) — Rayleigh-Blau, Mie-Hof um die Sonne,
    // Dämmerung und Mondnacht aus dem Medium; bis D3 eine Nebel-Kuppel (Indigo-Noise × Tint-Farbe, Horizont-Dunst, drei
    // Halo-Schichten), getunt statt gerechnet. Die Scheibe der Sonne trägt ihr Körper (`sunMesh`), den Hof die Mie-Phase der Tafel.
    // DIE HIMMELS-TAFEL (w27-studio-mesh): die Himmels-Sicht mit ihren Wolken als Equirekt-Lage (`HIMMEL_TAFEL`, das Bild von
    // three `equirectUV`) — der Himmel, den eine glatte Fläche spiegelt, BAND-BEGRENZT: EIN bilinearer Abgriff in Richtung des
    // Spiegels statt zweier Rausch-Summen je Pixel. Leser: der Spiegel-Pass der Welt für Glas, Lack und Metall (`_spiegelPass`)
    // und die Bühne der Studios (`buehne`: ihr Grund und der Spiegel ihrer Stoffe). GEMESSEN (swiftshader, Prüfbühne, der GT in
    // 5,7 m): die Normale aus der Tiefe springt von Pixel zu Pixel um p90 0,22° (p99 0,89°, depth24 auf 5 mm Texel) — das feine
    // Feld (5 Oktaven, steile Deckungs-Schwelle) kippte darunter je ¼-Texel des Passes zwischen Wolke und Blau (eine Zeile über
    // das Dach: 0,18 · 1,15 · 0,71 · 0,30 · 0,17 · 0,45 · 0,26 · 1,19), der Lack der Welt las gesprenkelt. → { rt, q, lies }: das
    // Ziel, sein Schirm-Pass (log2 der Sicht, `TAFEL_LOG_BODEN`) und sein Leser (`lies(uv)` → die Strahldichte, exp2); gemalt vom
    // Halter, wenn der Himmel wechselt (Kosten an Änderung).
    // `erbe`: die Tafel einer stehenden Bühne (`buehne`, das Erbe der Puffer) — der neue Pass zeichnet in dasselbe Ziel, wenn die Größe stimmt
    function himmelTafel(A, HG, H, groesse = HIMMEL_TAFEL, erbe = null) {
        const THREE = globalThis.THREE;
        const T = THREE.TSL;
        const rt =
            erbe && erbe.width === groesse[0] && erbe.height === groesse[1]
                ? erbe
                : new THREE.RenderTarget(groesse[0], groesse[1], {
            type: THREE.HalfFloatType,
            depthBuffer: false,
            generateMipmaps: false,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
        });
        rt.name = rt.texture.name = "himmel-tafel";
        rt.texture.wrapS = THREE.RepeatWrapping;
        rt.texture.mapping = THREE.EquirectangularReflectionMapping;
        const q = schirmDreieck(
            T.Fn(() =>
                T.vec4(T.log2(T.max(himmelSicht(A, HG, H, umgebungRichtung(T.uv()).toVar()), T.vec3(2 ** TAFEL_LOG_BODEN))), 1)
            ),
            "himmel-tafel"
        );
        const lies = (uv) => T.exp2(T.texture(rt.texture, uv).level(T.float(0)).rgb);
        return { rt, q, lies };
    }
    function himmelSicht(A, HG, H, vDir) {
        const TSL = globalThis.THREE.TSL;
        const { vec3, float, normalize, dot, mix, max, Fn } = TSL;
        // DIE WOLKE NUR, WO SIE IST (A1-n1, Gebot 7): unter `hor[0]` klingt sie auf null aus — dort rechnet die Sicht die
        // Atmosphäre und die Luft vor ihr (exakt dasselbe Bild wie an der Kante darüber); der Spiegel des fernen Wassers liegt ganz
        // darunter (2,6 m Auge, 170 m weit).
        return Fn(() => {
            const sicht = A.himmelFarbe(vDir).toVar();
            // DAS BAND DER GALAXIE (stern-bild, `kosmosBandKnoten`): das ungelöste Sternlicht hinter der Luft — durch ihren Durchlass
            // in Blickrichtung, unter den Wolken (die Wolke mischt über ihm); die Bühne eines Studios trägt keine Galaxie (`H.band`)
            if (H.band) sicht.addAssign(kosmosBandKnoten(H.band, vDir).mul(A.durchlass(A.U.hKm.add(A.RG), vDir.y)));
            // DIE LUFT VOR DEM HIMMEL GILT ÜBER UND UNTER `hor[0]` (ferne1 8.12.): sie streut das Licht unter der Front LÄNGS ihres
            // Wegs, gewogen mit ihrer Streuung (`H.frontLuft`, die Karte der Luft aus `luftKarteGewichte`, A160), nie am
            // Ort der Wolke. Bis hier las sie das Licht unter der Decke der Front dort, wo der Strahl die Schicht quert (bis 53 km), und
            // unter `hor[0]` gar nicht: über jedem Horizont stand ein dunkler Balken in den Streifen der fernen Fronten, darunter ein
            // heller Saum klaren Himmels (Markt Daetert, Meister-Ansicht beider Türen 8.12.). Ohne `frontLuft` (die Bühne eines
            // Studios) die Deckung des Himmels.
            const tSonne = wolkeSonne(A).toVar();
            const lichtWolke = wolkeLicht(A, tSonne);
            const boden = wolkeBoden(A);
            const unten = (t, cov) => wolkeUnten(boden, t, cov);
            const himmel = sicht.toVar();
            const luftHier = H.frontLuft ? H.frontLuft.toVar() : TSL.vec2(H.cloudCover, 0);
            const luftLicht = luftUnterDecke(A, HG, luftHier, himmel, lichtWolke, boden).toVar();
            const steil = max(vDir.y, HG.hor[0]);
            const luft = (y) => TSL.exp(vec3(...luftTiefe(y)).negate().div(steil));
            const hW = WOLKEN_SCHICHT.hoeheM;
            // DAS AUGE ÜBER DER DECKE (horizont1 9.12., Karte 2 planet.geologie.platten#3): die Decke hängt `hoeheM` über dem Auge, solange
            // das Auge unter ihr steht, wo ihr Wurf sie hält (über dem Meer, `_wolkenKarteTakt`); steigt es durch sie (Dicke `dickeM`),
            // tragen Wolke, Vorhang und die Luft unter der Decke nichts mehr — darüber zeichnet die Atmosphäre allein, und ihr Horizont
            // ist die Tangente acos(RG/(RG + h)) der Tafeln. Bis hier hing die Decke bei 10 km Augenhöhe 800 m über der Kamera, die
            // Vorhänge standen vor ihr, der Horizont im Bild lag bei +1,08° statt −3,21° (Streuung 1 064 px über 16 Bänder). Am Boden
            // (Auge unter `hoeheM` über dem Meer) ist `unter` genau 1
            const unter = float(1)
                .sub(TSL.smoothstep(hW, hW + WOLKEN_SCHICHT.dickeM, A.U.hKm.mul(1000)))
                .toVar();
            const vorDecke = luft(hW).sub(1).mul(unter).add(1).toVar();
            sicht.assign(mix(luftLicht, himmel, vorDecke));
            TSL.If(vDir.y.greaterThan(HG.hor[0]).and(unter.greaterThan(0)), () => {
                // DIE FRONT AM ORT DER WOLKE, EINMAL (`H.frontHier` → vec2(Deckung, Regen), bild-himmel `_himmelSicht`): Muster,
                // Dicke und Licht der Wolke lesen DENSELBEN Wert — bis hier entrollte die Kuppel `frontAm` je Leser neu, fünfmal je
                // Pixel am selben Ort (gelesen mit `werkbank shader --nur himmel`). Ohne die Front (die Bühne eines Studios) die
                // Deckung des Himmels, kein Regen. Nie `H.front`: das ist im Prototyp der Satz der Uniforms der Front
                // (`_frontUniformen`) — ein Träger dieses Namens schwärzte die Kuppel (oberes Drittel sunny 15,1)
                const hier = H.frontHier ? H.frontHier.toVar() : TSL.vec2(H.cloudCover, 0);
                const Hw = Object.assign(Object.create(H), { cloudCover: hier.x });
                const cloudAmt = wolkenMenge(HG, Hw, vDir).mul(unter);
                // DAS LICHT DER WOLKE aus den Tafeln: Sonne und Mond durch die Atmosphäre bis zur Wolken-Ebene (`WOLKEN_SCHICHT`
                // über dem Auge — dieselbe Schicht, die ihren Schatten wirft) auf ihre Oberseite, dazu der Himmel von oben (der
                // Zenit der Himmels-Sicht, E/π) — Lambert. So ist die Mittags-Wolke weiß über dem Blau und die Nacht-Wolke dunkler
                // als die 18-%-Karte im Mondlicht.
                const U = A.U;
                // DIE WOLKE VON UNTEN (w28-wolke-licht): der Spieler sieht ihre Unterseite — sie leuchtet mit dem DURCHGELASSENEN
                // Licht ihrer Oberseite, nie mit dem zurückgeworfenen. τ = `tauJeMenge` · Menge; der diffuse Durchlass des Zwei-
                // Strom-Gesetzes für erhaltende Streuung T = 1 / (1 + ¾(1 − g)τ); was sie nicht durchlässt, wirft sie zurück — auch
                // das Licht des Bodens (Albedo der Welt) zurück nach unten. Dünne Ränder tragen den Vorwärts-Schein zur Sonne
                // (Henyey-Greenstein, einfache Streuung τ·e^−τ): der helle Saum; dicke Kerne werden grau. Bis hier trug sie
                // die Oberseite (Lambert, Albedo 1): die volle Wolke 5,8× die 18-%-Karte, 11,5–20 % der Wolken-Pixel in der
                // Schulter der Tonkurve — flache weiße Kerne, der Tonumfang nur am Rand (Radeon, Genesis Mittag).
                // DIE WOLKE HAT KEINE EIGENE FARBE (erleben.bild.himmel, auge 14): ihre Tröpfchen (r ≈ 10 µm ≫ λ) streuen spektral
                // neutral (Mie, Single-Scattering-Albedo ≈ 1 im Sichtbaren; Bohren & Huffman 1983) — ihr Ton ist allein der des
                // Lichts, das hier schon die Farbe der Sonne (Durchlass) und des Himmels trägt. Bis hier färbte der Studio-Ton
                // (`HIMMEL_GESETZ.litGrau`/`litSonne`/`bedeckt`, die Sonnenfarbe × 1,15 + 0,15) das Licht ein zweites Mal: die
                // Sonne zweimal warm, die dicken Unterseiten lasen rost-braun (Daetert, Sonne 56°: R/B der Unterseite 1,21 statt
                // 1,04 gerechnet; im Bild warme Himmels-Pixel R/B 1,75).
                // DIE DICKE (`dickeRegen`): τ = σ · Dicke — die Decke der Front wird dicker, ihre Unterseite dunkler.
                // DER BODEN UNTER DER WOLKE (Zwei-Strom, Wolke über dem Boden): was die Unterseite zurückwirft, kam vom Boden — und
                // der Boden empfängt durch die Lücken der Decke das volle Licht, unter ihr nur, was sie DURCHLÄSST. Bei der Deckung
                // c (Anteil des Himmels): Boden E·((1 − c) + c·T), hinauf mit der Albedo A, die Wolke wirft (1 − T) zurück, unter der
                // geschlossenen Decke vielfach (Reihe Σ (A(1 − T)c)ⁿ; Bohren 1987, Am. J. Phys. 55:524):
                // T + (1 − T)·A·((1 − c) + c·T) ÷ (1 − A(1 − T)c). Locker bewölkt (c → 0) ist das T + (1 − T)·A wie bis hier, unter
                // der geschlossenen Regen-Decke (c → 1) T ÷ (1 − A(1 − T)) — bis hier lieh die Unterseite dem Boden auch dort das
                // volle Licht, und keine Wolke wurde dunkler als ein Fünftel ihres Lichts
                const g = WOLKEN_SCHICHT.g;
                const tau = cloudAmt.mul(WOLKEN_SCHICHT.tauJeMenge).mul(wolkenDicke(hier.y)).toVar();
                const diffus = lichtWolke.mul(unten(tau, Hw.cloudCover));
                const nu = dot(vDir, normalize(U.sonne));
                const hg = float((1 - g * g) / (4 * Math.PI)).div(
                    max(float(1 + g * g).sub(nu.mul(2 * g)), 1e-4).pow(1.5)
                );
                const saum = tSonne.mul(U.licht).mul(U.sonneE).mul(hg).mul(tau.mul(tau.negate().exp())).mul(max(U.sonne.y, 0).sign());
                // DIE LUFT VOR DER WOLKE (`luftTiefe`): was zwischen Auge und Schicht streut, legt ihr Licht über die Wolke —
                // fern ist sie heller, am Horizont geht die Wolke in ihr auf. DIE LUFT UNTER DER DECKE (Fund 0cb2d0355b, 7.12.):
                // sie streut nur das Licht, das sie trifft — durch die Lücken der Decke (1 − c) das des klaren Himmels, unter ihr
                // (c) das, was die Decke durchlässt, ihre Unterseite (`unten`, Zwei-Strom mit dem Boden, Bohren 1987); ein langer
                // Weg durch diffus beleuchtete Luft strebt zur Leuchtdichte ihrer Quelle (Koschmieder 1924: der Horizont im Nebel
                // hat die Helligkeit des Himmels darüber). Bis hier mischte die Sicht vor der Wolke und vor dem Vorhang den KLAREN
                // Himmel, die Decke am Horizont las hell (Nami, Sicht der Referenz Foggdam, oberes Drittel 197,2). Die Decke der
                // Luft ist die volle Schicht (`HG.deck`) am Schwerpunkt ihrer Streuung (`luftHier`, oben) mit der Dicke ihres Regens;
                // hinter den Lücken des Musters (1 − Menge) bleibt der klare Himmel jenseits der Schicht
                sicht.assign(mix(luftLicht, mix(himmel, diffus.add(saum), cloudAmt), vorDecke));
            });
            // DER REGEN UNTER DER DECKE (`WOLKEN_SCHICHT.regen`): der Strahl läuft unter der Schicht durch die Vorhänge der
            // Front — je Stück die Stärke des Regens dort, wo er aus der Decke fiel (gegen den Wind versetzt, `schraeg`), und
            // nur so tief, wie er fällt (`reichweite`: am Rand Virga). Der Vorhang leuchtet mit dem Licht, das die Decke über ihm
            // durchlässt: unter der dicken Mitte grau, am dünnen Rand hell — der helle Saum vor der Front. Nah vor fern
            // gemischt, jedes Stück durch seine Luft. Ohne die Deckung am Ort (die Bühne eines Studios) fällt kein Regen. Der Vorhang hängt
            // auch vor dem Blick unter `hor[0]` (ferne1 8.12., `steil` dort geklemmt wie an der Kante): bis hier fiel er an ihr weg (die
            // Luft davor ist dieselbe Luft, der Vorhang in ihr auch)
            if (typeof H.amOrt === "function" && H.auge) {
                const R = WOLKEN_SCHICHT.regen;
                const Lf = KERN.ATMO_GESETZ.luft;
                const sigma = betaBeiSicht(KERN.ATMO_GESETZ, Lf.sichtSturmM);
                const zug = H.zug || TSL.vec2(0, 0);
                const wind = zug.negate().div(max(TSL.length(zug), 1e-3)); // 1e-9 liegt unter der Auflösung von f16/denormal im Shader
                // DIE STÜCKE IN FESTER ENTFERNUNG (ferne2 8.12., `vorhangStuecke`): das Stück [d0, d1] des Wegs liest die Front in seiner
                // Mitte — ein Ort je Azimut, gleich für jede Höhe des Blicks — und trägt Regen genau auf dem Teil, den der Strahl zwischen
                // der Grenze des Regens (`reicht`) und der Decke (`hW`) durchläuft (Steigung `steig` je Meter Weg, unter `hor[0]` wie an
                // ihr). Bis hier lagen die Proben in fester HÖHE: je Höhe des Blicks an einem anderen Ort, der Rand einer Front sprang
                // zwischen ihnen von Zeile zu Zeile — drei Streifen fester Höhe über dem Horizont, scharf begrenzt (Markt Daetert, beide
                // Türen 8.12.; ferne1 band sie an die Sichtweite, darüber standen sie weiter)
                const steig = max(vDir.y, HG.hor[0]);
                const fern = sicht.toVar();
                const farbe = vec3(0).toVar();
                const durchR = float(1).toVar();
                for (const [d0, d1] of vorhangStuecke(Lf.sichtKlarM, Math.ceil(Lf.sichtKlarM / R.stueckM))) {
                    const dm = (d0 + d1) / 2;
                    const ym = TSL.min(steig.mul(dm), hW);
                    const ort = H.auge.xz.add(vDir.xz.mul(dm));
                    const fr = H.amOrt(ort.sub(wind.mul(float(hW).sub(ym).mul(R.schraeg))));
                    const reicht = float(hW).mul(TSL.clamp(fr.y.mul(R.reichweite), 0, 1).oneMinus());
                    const weg = max(TSL.clamp(float(hW).div(steig), d0, d1).sub(TSL.clamp(reicht.div(steig), d0, d1)), 0);
                    const a = float(1).sub(TSL.exp(weg.mul(-sigma).mul(fr.y))).mul(unter);
                    const tR = float(WOLKEN_SCHICHT.tauJeMenge * HG.deck).mul(wolkenDicke(fr.y));
                    const durchLuft = TSL.exp(luftTiefeKnoten(ym).negate().div(steig));
                    const vorhang = mix(luftLicht, lichtWolke.mul(unten(tR, fr.x)), durchLuft);
                    farbe.addAssign(vorhang.mul(a).mul(durchR));
                    durchR.mulAssign(a.oneMinus());
                }
                sicht.assign(farbe.add(fern.mul(durchR)));
            }
            return sicht;
        })();
    }
    // die Dicke der Decke bei der Stärke des Regens `regen` (ein Knoten, die Zeile Regen der Front) in Einheiten des Schönwetter-
    // Kumulus (`WOLKEN_SCHICHT.dickeRegen`): dick ist die Wolke, die REGNET (Nimbostratus), nie die Deckung — der Kumulus des
    // sonnigen Tags deckt den halben Himmel und bleibt dünn
    function wolkenDicke(regen) {
        const T = globalThis.THREE.TSL;
        return T.clamp(regen, 0, 1).mul(WOLKEN_SCHICHT.dickeRegen - 1).add(1);
    }
    // DER DURCHLASS DER LUFT ZUR SONNE AN DER WOLKE (`WOLKEN_SCHICHT.hoeheM` über dem Auge der Tafel): wie viel Sonne ihre Oberseite trifft
    function wolkeSonne(A) {
        return A.durchlass(A.U.hKm.add(A.RG.add(WOLKEN_SCHICHT.hoeheM / 1000)), A.U.sonne.y);
    }
    // DAS LICHT AUF DER WOLKE aus den Tafeln (`himmelSicht`): Sonne (Durchlass `tSonne`, `wolkeSonne`) und Mond durch die Atmosphäre bis
    // zur Wolken-Ebene auf ihre Oberseite, dazu der Himmel von oben (der Zenit der Himmels-Sicht, E/π) — Lambert
    // Es hängt an keinem Ort der Welt: ein Stoff rechnet es an seinen Ecken (Stamm `_luftEnsure`, Varying) — im Fragment bänden seine
    // Tafeln (Durchlass, Himmels-Sicht) Texturen, die der Ring-Stoff nicht mehr trägt (16 von 16)
    function wolkeLicht(A, tSonne) {
        const T = globalThis.THREE.TSL;
        const U = A.U;
        const rW = U.hKm.add(A.RG.add(WOLKEN_SCHICHT.hoeheM / 1000));
        return (tSonne || wolkeSonne(A))
            .mul(T.max(U.sonne.y, 0))
            .mul(U.sonneE)
            .add(U.mondE.mul(A.durchlass(rW, U.mond.y)).mul(T.max(U.mond.y, 0)))
            .mul(U.licht.div(Math.PI))
            .add(A.himmelFarbe(T.vec3(0, 1, 0)));
    }
    // die Albedo des Bodens unter der Wolke (Leuchtdichte der Albedo der Welt), die `wolkeUnten` zurückwirft
    function wolkeBoden(A) {
        const T = globalThis.THREE.TSL;
        return T.dot(A.U.albedo, T.vec3(0.2126, 0.7152, 0.0722));
    }
    // DIE UNTERSEITE DER WOLKE (Zwei-Strom mit dem Boden, Bohren 1987, Am. J. Phys. 55:524; die Geschichte in `himmelSicht`): der Anteil
    // des Lichts auf ihr, den die Wolke der optischen Dicke `t` bei der Deckung `cov` über dem Boden der Albedo `boden` (`wolkeBoden`)
    // unten hergibt — T + (1 − T)·A·((1 − c) + c·T) ÷ (1 − A(1 − T)c), T = 1 / (1 + ¾(1 − g)τ)
    function wolkeUnten(boden, t, cov) {
        const T = globalThis.THREE.TSL;
        const g = WOLKEN_SCHICHT.g;
        const d = T.float(1).div(t.mul(0.75 * (1 - g)).add(1));
        const c = T.clamp(cov, 0, 1);
        const rueck = d.oneMinus().mul(boden);
        return d.add(rueck.mul(c.oneMinus().add(c.mul(d))).div(T.max(T.float(1).sub(rueck.mul(c)), 1e-3))); // der Nenner nie 0 (unter 1e-3 liegt f16)
    }
    // DAS LICHT DER LUFT UNTER DER DECKE — die EINE Größe für Kuppel und Stoffe (Fund 0cb2d0355b, 7.12.): die Luft streut nur das Licht,
    // das sie trifft — durch die Lücken der Decke (1 − c) das des klaren Himmels `himmel`, unter ihr (c) das, was die Decke durchlässt,
    // ihre Unterseite (`wolkeUnten`; Bohren 1987: unter der geschlossenen Regen-Decke T ÷ (1 − A(1 − T))); ein langer Weg durch diffus
    // beleuchtete Luft strebt zur Leuchtdichte ihrer Quelle (Koschmieder 1924: der Horizont im Nebel hat die Helligkeit des Himmels
    // darüber). Die Decke ist die volle Schicht (`HG.deck`) mit der Dicke ihres Regens (`wolkenDicke`, Stephens 1978: Nimbostratus
    // τ 100–300); `hier` die Front über der Luft → vec2(Deckung, Regen). Leser: die Kuppel vor Wolke und Vorhang (`himmelSicht`) und
    // die Luft der Stoffe (Stamm `_luftEnsure`: Gelände, Bäume, Häuser, Feld, Panorama und Spiegel). `licht` (`wolkeLicht`) und `boden`
    // (`wolkeBoden`) reicht, wer sie schon hält
    function luftUnterDecke(A, HG, hier, himmel, licht, boden) {
        const T = globalThis.THREE.TSL;
        const c = T.clamp(hier.x, 0, 1);
        const tau = T.float(WOLKEN_SCHICHT.tauJeMenge * HG.deck).mul(wolkenDicke(hier.y));
        return T.mix(himmel, (licht || wolkeLicht(A)).mul(wolkeUnten(boden || wolkeBoden(A), tau, c)), c);
    }

    // DAS WURF-RECHT EINES TEILS (studios.K4 — EIN Gesetz für Welt und Bühne): die Fell-Schalen werfen keinen Schatten (die Haut
    // darunter wirft ihn — sechs Schalen wären sechs Ränder), eine LICHTQUELLE nie (Seh-Klasse glut: Glutbett, Flamme, die Lichter
    // des Wagens, die Leucht-Linien der Tore), ein DURCHSICHTIGER Stoff (Scheibe, Fenster, Brunnen-Wasser; Deckkraft < 1 aus dem
    // Gesetzbuch) auch keinen: das Licht geht durch ihn. Das Teil in der Gestalt, wie die Brücke es reicht (foundry-bruecke
    // `__extractAssetMesh`: `kind`, `mat.seh`, `mat.opacity`) — die Welt fragt je geliefertem Teil (`_teilWirft`), die Bühne je
    // Mesh in jedem Bild (`stoffRecht` in `buehneZeichnet`). Bis w27-studio-mesh lebte das Gesetz nur in der
    // Welt, die Bühne warf mit jedem Teil: Scheibe und Lichter beschatteten den Innenraum des Wagens, die Welt zeigte ihn hell.
    function teilWirft(t) {
        const m = t && t.mat;
        return (
            !!t &&
            t.kind !== "fellSchale" &&
            !(m && m.seh === "glut") &&
            !(m && typeof m.opacity === "number" && m.opacity < 1)
        );
    }
    // das Teil eines Meshes der Bühne in der Gestalt der Brücke (die Deckkraft reist nur am durchsichtigen Stoff)
    function meshTeil(o) {
        const m = o.material,
            u = (m && m.userData) || {};
        return {
            kind: u.__klasse,
            mat: { seh: u.__seh, opacity: m && m.transparent && m.opacity < 1 ? m.opacity : undefined },
        };
    }
    // DIE DURCHSICHT EINES STOFFS (EIN Gesetz für Welt und Bühne): ein durchsichtiger Stoff (Scheibe, Fenster, Glimm-Scheibe)
    // zeichnet transparent mit der Deckkraft seines Gesetzbuchs und beide Seiten in EINEM Zug — r184 zieht einen doppelseitig-
    // durchsichtigen Stoff sonst zweimal (Rück-, dann Vorderseite), jede Scheibe tönte doppelt (Durchlass 0,58² statt 0,58 bei
    // Deckkraft 0,42). Die Welt baut ihn so (`_foundryBuildMaterial`), die Bühne jedes Studios zeichnet ihn so (`stoffRecht`).
    // `f0` (ein Knoten, der Glanz EINER Fläche aus der Zeile des Stoffs): der Stoff ist eine SCHEIBE und zeichnet nach ihrem Gesetz.
    function durchsicht(mat, op, f0) {
        mat.transparent = true;
        mat.opacity = op;
        mat.forceSinglePass = true;
        if (f0) scheibe(mat, f0);
        return mat;
    }
    // DAS GESETZ DER SCHEIBE (fahrzeug-gestalt, das EINE Glas der Welt: Fenster der Häuser, Scheiben der Wagen, der Kopf der
    // Laterne). Eine Scheibe hat zwei Flächen; jede spiegelt nach Fresnel F(θ) = F₀ + (1 − F₀)(1 − n·v)⁵ (Schlick), F₀ der Fläche
    // aus der Zeile glas des Stoff-Gesetzes (n 1,49 → 0,039, der Wirt `_glasOptik`); beide zusammen F₀ der Scheibe = 2F₀/(1 + F₀)
    // ≈ 0,075 (Stokes, ohne Absorption — gemessen: Floatglas 8 % bei senkrechtem Blick). Im Bild steht:
    //   der Glanz der Scheibe (die Umgebung, die das Spiel jedem Stoff rechnet, `_spiegelUmgebung`, × F) und ihr Leuchten GANZ,
    //   der Körper des Gesetzbuchs (Tönung, Staub) mit seiner Deckkraft a, das Dahinter mit (1 − F)(1 − a):
    //   Bild = Glanz + Leuchten + a·Körper + (1 − F)(1 − a)·Dahinter — die Blende α = 1 − (1 − F)(1 − a), das Fragment ÷ α vor der
    //   Luft (der Nebel der Mischung steht so mit α im Bild, das Dahinter trägt seinen eigenen).
    // Bis hier mischte r184 die ganze Scheibe mit ihrer Deckkraft: der Glanz stand mit 0,42 im Bild (das Fenster des Hauses
    // spiegelte 1,7 % statt 8 %, der Himmel fehlte ihm), der Wagen glich es mit eigenen Zahlen aus (Umgebung × 3, ein Klarlack auf
    // dem Glas — ein zweiter Glanz neben dem der Welt), das Leuchten der Fenster teilte sich durch die Deckkraft (`_leuchtStoff`), und
    // das Dahinter blieb bei streifendem Blick so hell wie von vorn. Der Glanz einer Fläche ist F₀ der Zeile, nie r184s 0,04.
    function scheibe(mat, f0) {
        const T = globalThis.THREE.TSL;
        if (mat.isNodeMaterial !== true) throw new Error("welt-licht scheibe: kein Knoten-Stoff — die Scheibe zeichnet nach TSL");
        const eins = T.float(1);
        const F0 = f0.mul(2).div(f0.add(1));
        const nv = T.normalView.dot(T.positionViewDirection).abs().min(1);
        const F = F0.add(eins.sub(F0).mul(eins.sub(nv).pow(5)));
        const art = Object.getPrototypeOf(mat);
        mat.setupVariants = function (b) {
            art.setupVariants.call(this, b);
            T.specularColor.assign(T.vec3(F0));
            T.specularColorBlended.assign(T.mix(T.vec3(F0), T.diffuseColor.rgb, T.metalness));
            T.diffuseContribution.assign(T.diffuseContribution.mul(T.diffuseColor.a));
        };
        mat.setupOutput = function (b, aus) {
            const a = eins.sub(eins.sub(F).mul(eins.sub(aus.a)));
            return art.setupOutput.call(this, b, T.vec4(aus.rgb.div(a), a));
        };
        // das Gesetz ist Teil der Identität des Programms: r184 schlüsselt nur die Knoten des Stoffs, nie seine Bau-Schritte
        mat.customProgramCacheKey = function () {
            return art.customProgramCacheKey.call(this) + "|scheibe";
        };
        mat.userData.scheibe = f0;
        return mat;
    }
    // DAS RECHT DER WELT AN EINEM MESH DER BÜHNE: es wirft nach dem Wurf-Recht (`teilWirft`), sein durchsichtiger Stoff zeichnet in
    // EINEM Zug (`durchsicht`) — angewandt am EINEN Engpass jedes Bilds jeder Bühne (`buehneZeichnet`), auch an einem Teil, das ein
    // Studio nach seinem Bau einhängt (die Spur der Arena, ein Hilfs-Ring)
    function stoffRecht(o) {
        if (!o.isMesh || !o.material) return;
        if (o.castShadow && !teilWirft(meshTeil(o))) o.castShadow = false;
        const m = o.material;
        if (m.transparent && m.opacity < 1 && !m.forceSinglePass) durchsicht(m, m.opacity);
    }

    // DIE BELICHTUNG IST EINE FUNKTION DER UHR (licht1 8.12., Schöpfer 7.12.: „jeder ort, eine funktion aus zeit, universum der aktuellen
    // welt, und durchgeführte änderungen durch spieler … eine rechnung, nicht hunderte parallele“; Prüfstein: nach einem Sprung der Uhr
    // steht das erste Bild wie kalt geladen). Welt und Bühne rechnen den Stand des Lichts, die Quellen der Tafeln und die Blende der
    // Kamera mit DENSELBEN drei reinen Funktionen — Eingänge sind nur Uhr, Himmel (Bahn und Licht des Wetters), die Bestrahlungs-Tafel
    // (ein Gedächtnis je Medium, ihr Schlüssel trägt Luft und Höhe) und der Ort (die Leuchten am Auge, der Raum). Der Messer ist ein
    // Lichtmesser mit Kalotte im Freien, wie die REF misst (spec/farbe/tag-ref.json: USNO Circular 171, waagrechte Fläche unter klarem
    // Himmel) und wie die Profis eichen (Lagarde, de Rousiers 2014, „Moving Frostbite to PBR“ §4.4: Sonne 100 000 lx + Himmel
    // 20 000 lx bei f/16 1/125 s ISO 100 — EV100 15). Bis hier las die Welt die Sicht der Sonne aus dem Bild davor (`_bildSonnenSicht`)
    // und die Leuchten über die Punkte der letzten Lesung: nach jedem Sprung trug das erste Bild die Blende des Bilds davor.
    // DER STAND DES LICHTS der Stunde `uhr` (0 Mitternacht · 0,5 Mittag) unter dem Himmel `himmel` ({ bahn, licht } der Welt, ohne ihn
    // der Ort der Bühne in klarer Luft) in der Höhe `hKm` des Auges: Licht des Wetters, Bahn, Sonne, Mond, Tag-Achse, Medium, Durchlass
    // und das Richtlicht (über dem Horizont die Sonne, darunter der Mond) — rein, ohne THREE.
    function lichtDerStunde(uhr, himmel, hKm = 0.001) {
        const [G, AR] = [luftGesetz(), KERN.ATMO_RECHNUNG];
        const L = himmelLicht(himmel, G);
        const bahn = himmelBahn(himmel);
        const winkel = sonnenWinkel(uhr);
        const s = sonnenRichtung(winkel, bahn);
        const m = mondRichtung(winkel, bahn);
        const achse = tagAchse(s[1]);
        const M = AR.medium(G, L.beta, ATMO_BODEN);
        const N = ATMO_LUT.schritte.durchlass;
        const a = AR.sonne(G, M, hKm, s[1], N, [0, 0, 0]);
        // DAS RICHTLICHT wie das der Welt (bild-himmel `_dayNightApplyDirectionalLight`): über dem Horizont die Sonne — E0 · Durchlass
        // · der Anteil durch die Decke, × die Farbe des Tints —, darunter der MOND: seine Richtung, sein Licht (`MOONLIGHT`) × Licht
        // und Decke des Wetters × sein Durchlass relativ zum Zenit (`_mondDurchlass`) × seine Phase. Bis hier trug die Bühne nur die
        // Sonne: in der Nacht stand ihr Richtlicht unter dem Horizont, unter der Belichtung der Nacht strahlte das Werk weiß
        const lum = (t) => 0.2126 * t[0] + 0.7152 * t[1] + 0.0722 * t[2];
        const zenit = lum(AR.durchlass(M, hKm, 1, N, [0, 0, 0]));
        const richt =
            s[1] >= 0
                ? { dir: s, col: [a.col.r * L.farbe[0], a.col.g * L.farbe[1], a.col.b * L.farbe[2]], staerke: L.e0 * a.lum * L.direkt }
                : {
                      dir: m,
                      col: [a.col.r, a.col.g, a.col.b],
                      staerke:
                          MOONLIGHT.intensity *
                          L.lichtMul *
                          L.direkt *
                          (zenit > 0 ? lum(AR.durchlass(M, hKm, m[1], N, [0, 0, 0])) / zenit : 0) *
                          mondPhasenLicht(s, m),
                  };
        return { uhr, himmel, L, M, bahn, s, m, achse, a, richt, nacht: !(achse.nacht === 0 && achse.daemmerung === 1) };
    }
    // DIE QUELLEN DER TAFELN der Stunde (`J` aus `lichtDerStunde`) in der Einheit der Tafeln, wie `tafelLicht` sie in die Uniforms legt:
    // E0, der Mond (`MOONLIGHT` × Licht des Wetters × Phase), das Sternen-Licht (`nachtHimmel`) + die Lichtglocke `glocke` (rgb) —
    // → `q` für `bestrahlungWerte`
    function tafelQuellen(J, glocke = [0, 0, 0]) {
        const mi = MOONLIGHT.intensity * J.L.lichtMul * mondPhasenLicht(J.s, J.m);
        const sw = nachtHimmel(J.achse);
        const u = tafelEinheit(J.L.e0, J.s[1], J.m[1]);
        const mond = [MOONLIGHT.r * mi, MOONLIGHT.g * mi, MOONLIGHT.b * mi];
        const nacht = [STERNENLICHT.r * sw + glocke[0], STERNENLICHT.g * sw + glocke[1], STERNENLICHT.b * sw + glocke[2]];
        return { sonneY: J.s[1], mondY: J.m[1], licht: u, sonneE: J.L.e0 / u, mondE: mond.map((x) => x / u), nachtE: nacht.map((x) => x / u), toenung: [...J.L.toenung], grau: J.L.grau }; // prettier-ignore
    }
    // DIE HELLSTE LUFT IM RING (A185, rein): die Leuchtdichte der Luft um das Auge aus der EINEN Luft der Stunde (`J.M`, Rayleigh +
    // Henyey-Greenstein-Mie, einfache Streuung) — je Strahl eines Rings der Weg bis zum Rand der Luft oder zum Boden (dort trägt er
    // die Albedo × `bodenE` ÷ π), die Sonne an jedem Schritt durch ihren eigenen Durchlass. Der Ring steht in der Welt, nie am Kopf:
    // acht Richtungen ab dem Azimut der Sonne, Höhen über dem Horizont von −30° bis +30° (dicht am Horizont, wo der besonnte Dunst
    // unter einem Auge in 2 600 m liegt, den die waagrechte Karte nie sah). Das Mittel verlor die helle Seite (15,62 → 15,62); die
    // HELLSTE Richtung ist das Motiv, das `motivAdaption` in die Zone VIII legt. → { hell (rgb der hellsten Richtung, Welt-Einheiten
    // je sr), mittel (rgb) } oder null, solange die Sonne unter dem Horizont steht (die Nacht bleibt die Karte). Eine Funktion aus
    // Uhr, Ort und Höhe: kein Pumpen beim Kopfdrehen, das erste Bild nach einem Sprung steht kalt.
    // Gesetz: Adams 1981 (Zone VIII = +3 EV über der 18-%-Karte); Henyey & Greenstein 1941, g aus dem Gesetz der Luft.
    // Das Gedächtnis (`blickG`) trägt jede Eingabe gerundet im Schlüssel (Stunde, Luft, Höhe, Boden): gleicher Schlüssel, kein Ruf.
    const BLICK = Object.freeze({ schritte: 12, sonne: 4, kranzCos: Math.cos((10 * Math.PI) / 180), a: [0, 45, 90, 135, 180, 225, 270, 315], b: [-30, -15, -8, -4, -2, -1, 0, 1, 2, 4, 8, 15, 30], raster: 100 }); // prettier-ignore
    const blickT = [0, 0, 0];
    const blickG = { sch: null, G: null, L: null };
    function blickLeuchtdichte(J, hKm, bodenE, S = BLICK) {
        const s = J.s;
        if (!(s[1] > 0)) return null;
        // das Raster des Schlüssels: Sonne 0,01 (≈ 0,6°, ≤ 0,03 EV je Stufe am Abend, node), Höhe 50 m, Licht und Boden 1/16 EV —
        // eine Neurechnung kostet ≈ 6 ms (node); der volle Float im Schlüssel rechnete sie in jedem Bild (bild-himmel 2 → 26 ms, OMEN)
        const q = (x) => Math.round(x * S.raster);
        const ev = (x) => Math.round(Math.log2(Math.max(1e-9, x)) * 16);
        const sch = [q(s[0]), q(s[1]), q(s[2]), Math.round((hKm || 0) * 20), ev(lumaVon(bodenE)), ev(J.L.e0 * J.L.direkt), ev(J.L.beta), J.L.farbe.map(q).join(",")].join("|"); // prettier-ignore
        if (S === BLICK && blickG.sch === sch && blickG.G === luftGesetz()) return blickG.L;
        const L = blickRechnen(J, hKm, bodenE, S);
        if (S !== BLICK) return L;
        blickG.L = L;
        blickG.sch = sch;
        blickG.G = luftGesetz();
        return blickG.L;
    }
    function blickRechnen(J, hKm, bodenE, S) {
        const s = J.s;
        const M = J.M;
        const AR = KERN.ATMO_RECHNUNG;
        const L = J.L;
        const phi0 = Math.atan2(s[2], s[0]);
        const the0 = 0;
        const grad = Math.PI / 180;
        const sun = [L.farbe[0] * L.e0 * L.direkt, L.farbe[1] * L.e0 * L.direkt, L.farbe[2] * L.e0 * L.direkt];
        const alb = M.albedo || [0, 0, 0];
        const g = M.g;
        const h0 = Math.max(0, hKm || 0);
        const r = M.RG + h0;
        const out = [0, 0, 0];
        const hell = [0, 0, 0];
        let [n, hellL] = [0, -1];
        for (const ai of S.a) {
            for (const bi of S.b) {
                const phi = phi0 + ai * grad;
                const the = Math.max(-89 * grad, Math.min(89 * grad, the0 + bi * grad));
                const vx = Math.cos(the) * Math.cos(phi);
                const vy = Math.sin(the);
                const vz = Math.cos(the) * Math.sin(phi);
                const mu = vy;
                const c = vx * s[0] + vy * s[1] + vz * s[2];
                if (c > S.kranzCos) continue;
                const pR = (3 / (16 * Math.PI)) * (1 + c * c);
                const pM = (1 - g * g) / (4 * Math.PI * Math.pow(Math.max(1e-6, 1 + g * g - 2 * g * c), 1.5));
                const dB = r * r * (mu * mu - 1) + M.RG * M.RG;
                const boden = mu < 0 && dB >= 0;
                const d = boden ? -r * mu - Math.sqrt(dB) : -r * mu + Math.sqrt(Math.max(0, r * r * (mu * mu - 1) + M.RT * M.RT));
                let t0 = 0, t1 = 0, t2 = 0; // prettier-ignore
                let l0 = 0, l1 = 0, l2 = 0; // prettier-ignore
                for (let i = 0; i < S.schritte; i++) {
                    const u0 = (i / S.schritte) ** 2;
                    const u1 = ((i + 1) / S.schritte) ** 2;
                    const t = d * 0.5 * (u0 + u1);
                    const dt = d * (u1 - u0);
                    const ri = Math.sqrt(t * t + 2 * r * mu * t + r * r);
                    const hi = Math.max(0, ri - M.RG);
                    const dR = Math.exp(-hi / M.HR);
                    const dM = Math.exp(-hi / M.HM);
                    const dO = Math.max(0, 1 - Math.abs(hi - M.ozonMitte) / M.ozonHalb);
                    const muS = (r * s[1] + t * c) / ri;
                    AR.durchlass(M, hi, muS, S.sonne, blickT);
                    // der halbe Schritt: die Luft bis zur Mitte des Schritts dämpft das Licht, das dort gestreut wird
                    const e0 = M.betaR[0] * dR + M.mieExt[0] * dM + M.ozon[0] * dO;
                    const e1 = M.betaR[1] * dR + M.mieExt[1] * dM + M.ozon[1] * dO;
                    const e2 = M.betaR[2] * dR + M.mieExt[2] * dM + M.ozon[2] * dO;
                    l0 += Math.exp(-(t0 + 0.5 * e0 * dt)) * (M.betaR[0] * dR * pR + M.mieSca[0] * dM * pM) * sun[0] * blickT[0] * dt;
                    l1 += Math.exp(-(t1 + 0.5 * e1 * dt)) * (M.betaR[1] * dR * pR + M.mieSca[1] * dM * pM) * sun[1] * blickT[1] * dt;
                    l2 += Math.exp(-(t2 + 0.5 * e2 * dt)) * (M.betaR[2] * dR * pR + M.mieSca[2] * dM * pM) * sun[2] * blickT[2] * dt;
                    t0 += e0 * dt;
                    t1 += e1 * dt;
                    t2 += e2 * dt;
                }
                if (boden) {
                    l0 += (Math.exp(-t0) * alb[0] * bodenE[0]) / Math.PI;
                    l1 += (Math.exp(-t1) * alb[1] * bodenE[1]) / Math.PI;
                    l2 += (Math.exp(-t2) * alb[2] * bodenE[2]) / Math.PI;
                }
                out[0] += l0;
                out[1] += l1;
                out[2] += l2;
                n++;
                const lu = 0.2126 * l0 + 0.7152 * l1 + 0.0722 * l2;
                if (lu > hellL) (hellL = lu), (hell[0] = l0), (hell[1] = l1), (hell[2] = l2);
            }
        }
        return { hell, mittel: [out[0] / n, out[1] / n, out[2] / n] };
    }
    // DIE BLENDE DER STUNDE (rein): `o` = { uhr, himmel, hKm, tafel ({ W, werte }, die Bestrahlungs-Tafel des Mediums), anker (E der Karte
    // unter der Zenit-Sonne, `belichtungAnker`), glocke, leuchten (rgb der Leuchten am Ort auf der waagrechten Karte, oder null), raum
    // ({ D, feld } unter einer Decke, sonst null), stufen (das Glied der Kamera, sonst `belichtungStufen`), licht (ein schon gerechnetes
    // `lichtDerStunde`) } → { J, himmelE, sonneE, E (rgb, Welt-Einheiten), k (die Belichtung) }. Die Sonne zählt mit dem Sinus ihrer
    // Höhe auf der waagrechten Karte, ganz (die Kalotte steht im Freien); im Raum liest der Messer den Himmel allein und die Blende
    // öffnet um das Gesetz des Raums (`belichtungRaum`).
    function belichtungDerStunde(o) {
        const J = o.licht || lichtDerStunde(o.uhr, o.himmel, o.hKm);
        const himmelE = bestrahlungWerte(o.tafel, tafelQuellen(J, o.glocke), [0, 0, 0]);
        const I = J.richt.staerke * Math.max(0, J.richt.dir[1]);
        const sonneE = J.richt.col.map((c) => c * I);
        const E = himmelE.map((x, c) => x + sonneE[c]);
        const l = o.leuchten;
        const mit = (x) => (l ? x.map((v, c) => v + l[c]) : x);
        const D = o.raum ? o.raum.D : null;
        const hi = lumaVon(himmelE);
        const raum = D == null ? 1 : Math.max(1, belichtungRaum(1, hi, D * hi, o.raum.feld || 0, BELICHTUNG));
        // das hellste Motiv im Blick (`motivAdaption`, o.motiv { lMax, lOmega } oder null) hebt die Karte des Messers auf seine
        // Leuchtdichte — dieselbe Blende, dieselbe Kette, das Auge steht auf dem Guss
        const ort = mit(D == null ? E : himmelE);
        const eMotiv = o.motiv ? (motivAdaption(o.motiv.lMax, o.motiv.lOmega) * Math.PI) / (0.18 * EINHEIT_LX) : 0;
        // die HELLSTE LUFT IM RING (A185, `blickLeuchtdichte`) ist im Freien ein Motiv wie der Guss: der Dunst zur tiefen Sonne steht
        // höchstens in der Zone VIII (`motivAdaption`; die Luft füllt die Fovea, Σ L·Ω = L · Ω der Fovea); o.blick wahr oder falsch
        const Lb = o.blick && D == null ? blickLeuchtdichte(J, o.hKm, E) : null;
        const lb = Lb ? lumaVon(Lb.hell) * EINHEIT_LX : 0;
        const eBlick = lb > 0 ? (motivAdaption(lb, lb * MOTIV.foveaSr) * Math.PI) / (0.18 * EINHEIT_LX) : 0;
        const eMax = Math.max(eMotiv, eBlick);
        const messer = lumaVon(ort) < eMax ? [eMax, eMax, eMax] : ort;
        const k = belichtung(messer, o.anker, J.s[1], o.stufen) * raum;
        return { J, himmelE, sonneE, E, k, la: augeLeuchtdichte(messer), lb };
    }
    // DER NERV DER WIRKUNG (licht6 9.12., champion „die Ratsche“; Karte 2 erleben.bild.nacht#2: Bodenfleck ≥ 1 EV über der Umgebung):
    // eine Quelle, deren Gesetz an ihrem Fuß einen Fleck trägt, trägt ihn im Bild. Rein, O(1): `lm` der Lichtstrom der Quelle (die
    // isotrope Kugel, cd = lm ÷ 4π), `abstand` vom Licht zum Fuß (m), `evFleck` log₂ der Beleuchtungsstärke, die das Bild dort trägt
    // (lx, alle Quellen der Karte), `evUmgebung` log₂ des Lichts ohne die Leuchten (lx, Himmel und Mond) → null, solange die Quelle
    // wirkt oder ihr Gesetz keinen Fleck trägt (`evGesetz`: das Talglicht in 3,6 m unter dem Vollmond trägt keinen), sonst { gesetz,
    // ist } in EV über der Umgebung. Die Schwelle `evFleck` ist das Wort der Sprosse (1 EV); `evGesetz` = sie + 1 EV: nur eine Quelle,
    // deren Fleck das Gesetz klar trägt, gilt als ohne Wirkung, wenn das Bild ihn nicht trägt (der Kern des Abfalls, die Zelle der
    // Karte nehmen nie eine Blende). Band: EN 13201-2 (2015, Tab. 3: P6 Ē 2 lx … P1 15 lx) — die Laterne in 3,6 m trägt 12,3 lx.
    const QUELLE_WIRKT = Object.freeze({ evFleck: 1, evGesetz: 2 });
    function quelleWirkt(lm, abstand, evFleck, evUmgebung, S = QUELLE_WIRKT) {
        if (!(lm > 0) || !(abstand > 0) || !Number.isFinite(evUmgebung)) return null;
        const eu = 2 ** evUmgebung;
        const gesetz = Math.log2((lm / (4 * Math.PI * abstand * abstand) + eu) / eu);
        if (!(gesetz >= S.evGesetz)) return null;
        const ist = evFleck > -Infinity ? Math.log2((2 ** evFleck + eu) / eu) : 0;
        return ist >= S.evFleck ? null : { gesetz, ist: Number.isFinite(ist) ? ist : 0 };
    }
    // DER SELBSTTEST (rein): provoziert — die Laterne ohne Licht (2 000 lm in 3,6 m, das Bild trägt 0) → feuert; still — dieselbe
    // Laterne mit ihrem Fleck (12,3 lx) und das Talglicht (13 lm) unter dem Vollmond → { feuert, still, ok }
    function quelleWirktProbe() {
        const feuert = !!quelleWirkt(2000, 3.6, -Infinity, Math.log2(0.1)) && !!quelleWirkt(2000, 3.6, NaN, Math.log2(0.1));
        const still = [
            [2000, 3.6, Math.log2(12.3), Math.log2(0.1)],
            [13, 3.6, -Infinity, Math.log2(0.26)],
        ].every((a) => !quelleWirkt(...a));
        return { feuert, still, ok: feuert && still };
    }
    // DAS HELLSTE MOTIV (vulkan C8, platz5): eine selbstleuchtende Fläche im Blick (Glut, Lava) schließt das Auge — ihre Leuchtdichte,
    // gemittelt über das Feld der Fovea (2°, ihr Raumwinkel `foveaSr`), steht höchstens in der Zone VIII über der Mitte (Adams 1981,
    // „The Negative“: Zone VIII = +3 Blenden über der 18-%-Karte, die hellste Fläche mit Zeichnung). Rein: `lMax` die Leuchtdichte des
    // hellsten Motivs (cd/m²), `lOmega` Σ L·Ω über das Motiv (cd/m² · sr) → die Leuchtdichte der 18-%-Karte, auf die das Auge mindestens
    // adaptiert (cd/m²). Bis hier las der Messer nur die Bestrahlung AM Auge: 35 m vor einem frischen Guss (2 370 cd/m²) stand die Nacht
    // dunkeladaptiert, Hang und Tannen im Schein brannten orange aus, der Guss stand blassrosa ohne Zeichnung (OMEN, vulkan5-glut-15s).
    const MOTIV = Object.freeze({ zoneEv: 3, foveaSr: 2 * Math.PI * (1 - Math.cos(Math.PI / 180)) });
    function motivAdaption(lMax, lOmega, M = MOTIV) {
        if (!(lMax > 0) || !(lOmega > 0)) return 0;
        return Math.min(lMax, lOmega / M.foveaSr) / 2 ** M.zoneEv;
    }
    // DER NERV DES MOTIVS (rein, O(1)): die Leuchtdichte, auf die das Auge steht (`la`, cd/m²), liegt nicht unter der des hellsten
    // Motivs (`motivAdaption`) — sonst stünde der Guss über der Zone VIII und brennte aus; → null oder der Bruch als Satz
    function motivHaelt(la, lMax, lOmega, M = MOTIV) {
        const soll = motivAdaption(lMax, lOmega, M);
        return !(soll > 0) || la >= soll * (1 - 1e-9) ? null : "das Auge steht bei " + la.toExponential(2) + " cd/m², das hellste Motiv fordert " + soll.toExponential(2) + " (Zone VIII, +" + M.zoneEv + " EV)"; // prettier-ignore
    }
    // DER SELBSTTEST (rein): provoziert — der Guss (2 370 cd/m², Ω 0,004 sr) vor dem nachtadaptierten Auge (0,003 cd/m²) → feuert;
    // still — dasselbe Auge, das die Blende der Stunde mit dem Motiv rechnet, und ein Funke (Ω 1e-7 sr) über der Nacht → { feuert, still, ok }.
    // Mutante: der Motiv-Nerv feuert, wenn die Blende der Stunde das Motiv nicht liest (o.motiv fällt → la 0,003 gegen 296 cd/m²)
    function motivProbe() {
        const feuert = !!motivHaelt(0.003, 2370, 2370 * 0.004);
        const still = !motivHaelt(motivAdaption(2370, 2370 * 0.004), 2370, 2370 * 0.004) && !motivHaelt(0.003 + 2370 * 1e-7 / MOTIV.foveaSr / 8, 2370, 2370 * 1e-7); // prettier-ignore
        return { feuert, still, ok: feuert && still };
    }
    // DER NERV DER BLENDE (licht3 8.12., champion „die Ratsche“; Karte 2 planet.kosmos.himmelsmechanik#1: Sprung ≤ 0,1 EV je Uhrschritt):
    // die Blende ist eine Funktion der Uhr — zwischen zwei Bildern darf sie nur so weit gehen, wie die Uhr zwischen ihnen ging. Der Gang
    // der Funktion ist durch das Licht gedeckelt: in der Dämmerung fällt die waagrechte Beleuchtungsstärke 760 lx (0°) → 3,01 lx (−6°),
    // 8 EV in 6° (USNO Circular 171, Brown 1952), die Sonne steigt höchstens 360° je Tag → `gangEVJeTag` 480 EV je Tag der Uhr. Rein, O(1):
    // `kVorher`, `kJetzt` die Blenden zweier Bilder, `dtUhr` der Weg der Uhr zwischen ihnen (Bruchteil des Tags, über Mitternacht kurz
    // gemessen) → null, solange der Sprung im Erlaubten steht, sonst { ev, erlaubt, dtUhr } — ein Nachzieher (die Blende geht, die Uhr
    // nicht) reißt die Schwelle `sprungEV`, ein Sprung der Uhr trägt seine eigene Erlaubnis (das erste Bild darf die neue Stunde zeigen).
    const BELICHTUNG_STETIG = Object.freeze({ sprungEV: 0.1, gangEVJeTag: 480 });
    function uhrWeg(dtUhr) {
        return Math.abs(((((dtUhr % 1) + 1.5) % 1) - 0.5));
    }
    function belichtungStetig(kVorher, kJetzt, dtUhr, S = BELICHTUNG_STETIG) {
        if (!(kVorher > 0) || !(kJetzt > 0)) return null;
        const ev = Math.log2(kJetzt / kVorher);
        const d = uhrWeg(dtUhr);
        const erlaubt = S.sprungEV + S.gangEVJeTag * d;
        return Math.abs(ev) > erlaubt ? { ev, erlaubt, dtUhr: d } : null;
    }
    // DER SPRUNG DER UHR (rein): ging die Uhr zwischen zwei Bildern weiter, als die Blende in `sprungEV` folgen dürfte — ein Akt, der
    // Regler, eine Reise in die Zeit —, ist das erste Bild danach ein kaltes Bild der neuen Stunde: wer über die Zeit glättet (die Blende
    // des Raums), nimmt dort sein Ziel, statt nachzuziehen (DENKWEISE Satz 8)
    function uhrSprung(dtUhr, S = BELICHTUNG_STETIG) {
        return S.gangEVJeTag * uhrWeg(dtUhr) > S.sprungEV;
    }
    // DER SPRUNG DES JAHRS (platz7 9.12., Schlange B6a): das Jahr ist eine Eingabe der Blende wie die Uhr — die Phase stellt Deklination
    // und Zeitgleichung der Bahn (`sonnenBahn`), in der Dämmerung 1,5 EV je Grad der Sonne. Sein Gang ist der Drift der Kalender-Uhr; ein
    // Sprung ist, was der Gang nie in einem Takt geht — über eine Sekunde des Kalenders (dasselbe Maß wie der Sprung der Uhr, `dz > 1`
    // im Gang des Tags): das Wort der Jahreszeit, die Rückgabe des Jahrs nach einem Blick mit `--saison`, das Laden, der Drift nach der
    // Bühne. Bis hier kannte nur der Uhr-Schreiber den Sprung: die Tür stellte nach jedem Blick erst die Uhr (das Licht der Stunde mit
    // dem Jahr des Blicks), dann das Jahr — das nächste Bild sprang um 0,22–5,1 EV ohne erklärten Sprung (:4496 9.12., der Nerv
    // `belichtungStetig`: Uhr 4,532 h k 524,5 → 72,44 · 19,587 h k 79,33 → 2 781). Rein: `phaseVor`, `phaseJetzt` die Phase des Jahrs
    // (0 … 1, ein Ring) zweier Anwendungen des Lichts, `jahrS` die Sekunden der Kalender-Uhr je Jahr → true, wenn das Jahr sprang
    function jahrSprung(phaseVor, phaseJetzt, jahrS) {
        if (!Number.isFinite(phaseVor) || !Number.isFinite(phaseJetzt) || !(jahrS > 0)) return false;
        return uhrWeg(phaseJetzt - phaseVor) * jahrS > 1;
    }
    // DER SELBSTTEST DES NERVS (rein, Mikrosekunden): provoziert — der Nachzieher, der um 6 h nach der Reise 0,13 EV in einem Bild
    // nachholt (die Uhr ging 1/60 s × 0,4 min/s) → feuert; still — dasselbe Bild mit der Funktion der Dämmerung (0,078 EV je s, 20 h),
    // ein Uhrsprung von 7 h mit 9 EV, die Mitternacht (0,9999 → 0,0001) → { feuert, still, ok }
    function belichtungStetigProbe() {
        const bild = 0.4 / 1440 / 60;
        const feuert = !!belichtungStetig(2.712, 2.712 * 2 ** 0.13, bild);
        const still = [
            [564.6, 564.6 * 2 ** (0.078 / 60), bild],
            [0.6, 0.6 * 2 ** 9, 7 / 24],
            [1e5, 1e5 * 1.001, 0.0001 - 0.9999],
        ].every(([a, b, d]) => !belichtungStetig(a, b, d));
        // DAS JAHR (platz7 9.12.): der Fall der Welt — die Tür stellt das Jahr nach dem Blick zurück, das Licht stand mit dem Jahr des
        // Blicks (Uhr 4,532 → 4,533 h, k 524,5 → 72,44) → der Nerv reißt; das Jahr der Rückgabe (Sommer 0,375 → 0,103) ist ein Sprung
        // (`jahrSprung`), sein Drift über ein Bild (Jahr 2 400 s, 1/30 s) und der Ring über den Jahreswechsel nicht
        const jahr = 2400;
        const jahrFeuert = !!belichtungStetig(524.5, 72.44, 0.001 / 24 / 1.5) && !!belichtungStetig(79.33, 2781, 0.001 / 24); // 4,532 h · 19,587 h
        const jahrRecht = jahrSprung(0.375, 0.103, jahr) && !jahrSprung(0.375, 0.375 + 1 / 30 / jahr, jahr) && !jahrSprung(0.99999, 0.00001, jahr) && !jahrSprung(NaN, 0.1, jahr); // prettier-ignore
        return { feuert, still, jahrFeuert, jahrRecht, ok: feuert && still && jahrFeuert && jahrRecht && uhrSprung(7 / 24) && !uhrSprung(bild) }; // prettier-ignore
    }
    // DER SPRUNG JE UHRSCHRITT ÜBER DIE GANZE BAHN (platz3 9.12., Karte 2 planet.kosmos.himmelsmechanik#1 „Sprung ≤ 0,1 EV je
    // Uhrschritt über die ganze Bahn“): der Nerv `belichtungStetig` sieht nur die Bilder, die die Uhr gerade zeigt — ob die Blende als
    // Funktion der Uhr irgendwo zwischen Mitternacht und Mitternacht springt, ist selbst eine reine Funktion. Der Uhrschritt ist der
    // Gang der Uhr in EINEM Bild (`uhrschritt`: das Budget des Bilds `bildS` 33,3 ms, die Ziellinie p95, am Tag des Spielers; am Tag
    // der Vorgabe 60 min 0,8 s der Uhr). Das Licht selbst geht dort höchstens um die Dämmerung der Quelle: USNO Circular 171 (1987) /
    // Brown 1952, 0,4–0,5 Dekaden je Grad, die Sonne sinkt ≤ 0,25°/min → ≤ 0,42 EV/min, 0,006 EV je Bild — was darüber liegt, ist
    // ein Sprung. Raster `raster` Felder über den Tag; ein Feld, dessen Gang über `ruhig` × `sprungEV` liegt, halbiert sich zur Hälfte
    // mit dem größeren Gang, bis es einen Uhrschritt breit ist (ein Sprung bleibt in seiner Hälfte, ein glatter Gang schrumpft mit dem
    // Feld); ein ruhiges Feld zählt mit seinem Gang je Uhrschritt. Rein: `kVon(uhr)` eine positive Funktion der Uhr (die Blende
    // `belichtungDerStunde(…).k`, ein Ton, ein Nebel), `schritt` der Uhrschritt (Tag) → { ev (der größte Gang je Uhrschritt in EV; ein
    // Wert ohne Zahl: Infinity), uhr (Beginn des Schritts), schritt, auswertungen } — ≈ 500 Auswertungen statt 108 000 im Raster
    // der Bilder.
    const BLENDE_SPRUNG = Object.freeze({ raster: 96, ruhig: 0.5, bildS: 1 / 30, tagMinuten: 60, budgetMs: 1 });
    function uhrschritt(tagMinuten = BLENDE_SPRUNG.tagMinuten, R = BLENDE_SPRUNG) {
        return R.bildS / (tagMinuten * 60);
    }
    // DERSELBE GANG IN TEILEN (die Welt, Kosten an den Schirm gebunden): ein Generator, der nach jedem Feld abgibt — der Wirt treibt
    // ihn je Bild, solange sein Budget reicht; sein Ende ist das Ergebnis von `blendeSprung`, Bit für Bit
    function* blendeSprungGang(kVon, schritt, S = BELICHTUNG_STETIG, R = BLENDE_SPRUNG) {
        let n = 0;
        const ev = (u) => (n++, Math.log2(kVon(((u % 1) + 1) % 1)));
        const h = 1 / R.raster;
        const e = [];
        for (let i = 0; i <= R.raster; i++) {
            e.push(ev(i * h));
            if (i % 8 === 7) yield n;
        }
        yield n;
        let [max, wo] = [0, 0];
        for (let i = 0; i < R.raster; i++) {
            let [a, b, ea, eb] = [i * h, (i + 1) * h, e[i], e[i + 1]];
            if (!Number.isFinite(ea) || !Number.isFinite(eb)) return { ev: Infinity, uhr: a, schritt, auswertungen: n };
            if (Math.abs(eb - ea) <= S.sprungEV * R.ruhig) {
                const g = (Math.abs(eb - ea) * schritt) / h;
                if (g > max) [max, wo] = [g, a];
                continue;
            }
            while (b - a > schritt) {
                const m = (a + b) / 2;
                const em = ev(m);
                if (!Number.isFinite(em)) return { ev: Infinity, uhr: m, schritt, auswertungen: n };
                if (Math.abs(em - ea) >= Math.abs(eb - em)) [b, eb] = [m, em];
                else [a, ea] = [m, em];
            }
            // das Fenster eines ganzen Uhrschritts, das das letzte Feld trägt
            const g = Math.abs(eb - ev(b - schritt));
            if (g > max) [max, wo] = [g, b - schritt];
            yield n;
        }
        return { ev: max, uhr: wo, schritt, auswertungen: n };
    }
    function blendeSprung(kVon, schritt, S = BELICHTUNG_STETIG, R = BLENDE_SPRUNG) {
        const g = blendeSprungGang(kVon, schritt, S, R);
        for (;;) {
            const r = g.next();
            if (r.done) return r.value;
        }
    }
    // DER SELBSTTEST (rein, ≈ 1 ms, Uhrschritt des Tags der Vorgabe): Tag und Nacht nach USNO (8 EV, steilster Gang 0,27 EV/min um 5 h
    // und 19 h wie die Welt) → still; dieselbe
    // mit einer Stufe von 0,2 EV in der Nacht (2,1 h), einer von 0,15 EV mitten in der Dämmerung (19,1 h) oder einer Blende ohne Zahl
    // → feuert → { feuert, still, ok }
    function blendeSprungProbe() {
        const glatt = (u) => 2 ** (4 * (Math.tanh((u - 19 / 24) / (15 / 1440)) - Math.tanh((u - 5 / 24) / (15 / 1440))));
        const still = blendeSprung(glatt, uhrschritt()).ev <= BELICHTUNG_STETIG.sprungEV;
        const feuert = [
            (u) => glatt(u) * (u > 2.1 / 24 ? 2 ** 0.2 : 1),
            (u) => glatt(u) * (u > 19.1 / 24 ? 2 ** 0.15 : 1),
            (u) => (u > 0.5 ? NaN : glatt(u)),
        ].every((f) => blendeSprung(f, uhrschritt()).ev > BELICHTUNG_STETIG.sprungEV);
        return { feuert, still, ok: feuert && still };
    }
    // DAS AUGE DER NACHT IM GEGENFARB-RAUM (licht4 8.12., erleben.bild.nacht): die Stäbchen treten an der GEGENFARB-Stufe ein (Shin,
    // Matsuki, Yaguchi, Shioiri 2004, Optical Review 11(4) 272–278), im mesopischen Band laufen die Farben zum neutralen Grau (Shin,
    // Yaguchi, Shioiri 2004, ebd. 265–271), ihr Ton zieht zum Blau oder Grün, nie zum Rot. Bis hier mischte das Auge Zapfen-Farbe und
    // Stäbchen-Ton linear in RGB: das Orange der Laterne (1900 K) und das Blau der Nacht gaben LACHS und dann VIOLETT (Markt 23 h). Die
    // Gegenfarb-Stufe ist Oklab (Ottosson 2020, Farbton-linear): die Leuchtdichte bleibt die des CIE-191-Gemischs (`L_mes`), die Buntheit
    // je Helligkeit geht ÜBER DAS GRAU — die der Quelle schwindet mit dem Anteil der Zapfen an der Leuchtdichte `c` bis zur Mitte
    // (`NACHT_TON.grau`: Zapfen und Stäbchen tragen gleich), darunter wächst der Ton der Stäbchen. Ein gerades Gemisch der beiden
    // Buntheiten ginge auch in Oklab am Grau vorbei durch Rot und Violett (1900 K gegen das Blau der Nacht: 0,037 je Helligkeit
    // bei 20°). Rein, O(1); linear sRGB (D65) ↔ Oklab.
    const OKLAB = Object.freeze({
        m1: [0.4122214708, 0.5363325363, 0.0514459929, 0.2119034982, 0.6806995451, 0.1073969566, 0.0883024619, 0.2817188376, 0.6299787005], // prettier-ignore
        m2: [0.2104542553, 0.793617785, -0.0040720468, 1.9779984951, -2.428592205, 0.4505937099, 0.0259040371, 0.7827717662, -0.808675766], // prettier-ignore
        m2i: [1, 0.3963377774, 0.2158037573, 1, -0.1055613458, -0.0638541728, 1, -0.0894841775, -1.291485548],
        m1i: [4.0767416621, -3.3077115913, 0.2309699292, -1.2684380046, 2.6097574011, -0.3413193965, -0.0041960863, -0.7034186147, 1.707614701], // prettier-ignore
    });
    const mal3 = (m, v) => [0, 3, 6].map((i) => m[i] * v[0] + m[i + 1] * v[1] + m[i + 2] * v[2]);
    function oklab(c) {
        return mal3(OKLAB.m2, mal3(OKLAB.m1, c).map((x) => Math.cbrt(Math.max(0, x))));
    }
    function oklabLinear(L) {
        return mal3(OKLAB.m1i, mal3(OKLAB.m2i, L).map((x) => x * x * x));
    }
    // `f` die Farbe der Zapfen (linear), `s` der Stäbchen-Anteil (0 … 1), `w` die skotopischen Gewichte × Stärke, `ton` der Ton der Nacht
    // (Leuchtdichte 1) → die gesehene Farbe (linear)
    function nachtAugeTon(f, s, w, ton) {
        const skot = w[0] * f[0] + w[1] * f[1] + w[2] * f[2];
        const g = f.map((x, i) => x * (1 - s) + ton[i] * skot * s);
        const yc = (0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]) * (1 - s);
        const yr = (0.2126 * ton[0] + 0.7152 * ton[1] + 0.0722 * ton[2]) * skot * s;
        if (!(yc + yr > 0)) return g;
        const [wF, wT] = nachtTonGewichte(yc / (yc + yr));
        const [F, T, G] = [oklab(f), oklab(ton), oklab(g)];
        const je = (X, i) => (X[0] > 1e-9 ? X[i] / X[0] : 0);
        return oklabLinear([G[0], (wF * je(F, 1) + wT * je(T, 1)) * G[0], (wF * je(F, 2) + wT * je(T, 2)) * G[0]]);
    }
    // DIESELBE STUFE ALS KNOTEN (TSL, das Auge der Post-Kette `_nachtAuge`): `T` = THREE.TSL; `f` die Zapfen-Farbe, `g` das CIE-191-Gemisch,
    // `c` der Zapfen-Anteil der Leuchtdichte (Knoten), `ton` der Ton der Nacht (Zahlen) → die gesehene Farbe. Umkehr (`aus` = gesehen,
    // `f` = das lineare Urbild): die Buntheit der Quelle aus der gesehenen, wo die Zapfen sie zeigen (`wF` ≥ 0,1 wie die Umkehr der Kette)
    function nachtTonKnoten(T, f, g, c, ton, aus) {
        const M = (m, i) => T.vec3(m[i], m[i + 1], m[i + 2]);
        const mal = (m, v) => T.vec3(T.dot(M(m, 0), v), T.dot(M(m, 3), v), T.dot(M(m, 6), v));
        const lab = (v) => mal(OKLAB.m2, T.pow(mal(OKLAB.m1, v).max(0), T.vec3(1 / 3)));
        const lin = (L) => {
            const l = mal(OKLAB.m2i, L);
            return mal(OKLAB.m1i, l.mul(l).mul(l)).max(0);
        };
        const tL = oklab(ton);
        const abT = T.vec2(tL[1] / tL[0], tL[2] / tL[0]);
        const g0 = NACHT_TON.grau;
        const wF = c.sub(g0).div(1 - g0).max(0);
        const wT = T.float(g0).sub(c).div(g0).max(0);
        const je = (X) => X.yz.div(X.x.max(1e-6));
        if (!aus) {
            const G = lab(g);
            return lin(T.vec3(G.x, je(lab(f)).mul(wF).add(abT.mul(wT)).mul(G.x)));
        }
        const F = lab(f);
        return lin(T.vec3(F.x, je(lab(aus)).sub(abT.mul(wT)).div(wF.max(0.1)).mul(F.x)));
    }
    // die Gewichte der Buntheit von Quelle und Ton beim Zapfen-Anteil `c` der Leuchtdichte (rein): über `grau` die Quelle, darunter der Ton
    function nachtTonGewichte(c, g = NACHT_TON.grau) {
        return [Math.max(0, (c - g) / (1 - g)), Math.max(0, (g - c) / g)];
    }
    // DER NERV DES TONS DER NACHT (rein, O(1) je Quelle): die Buntheit je Helligkeit, die das Auge einer Quelle `f` über das ganze Band
    // (s 0 … 1 in `NACHT_TON.schritte`) im Sektor Violett–Rosa (Oklab-Farbton `NACHT_TON.rosa` Grad) gibt — die Schwelle ist die
    // eben merkliche Differenz von Oklab (W3C CSS Color 4, Gamut-Abbildung: JND 0,02). → { rosa, s } (größte Buntheit, ihr Anteil)
    const NACHT_TON = Object.freeze({ schritte: 20, rosa: Object.freeze([280, 380]), jnd: 0.02, grau: 0.5 });
    function nachtTonRosa(f, w, ton, auge = nachtAugeTon) {
        let [rosa, beiS] = [0, null];
        for (let i = 0; i <= NACHT_TON.schritte; i++) {
            const s = i / NACHT_TON.schritte;
            const L = oklab(auge(f, s, w, ton));
            if (!(L[0] > 1e-9)) continue;
            const h = ((Math.atan2(L[2], L[1]) * 180) / Math.PI + 360) % 360;
            const hr = h < NACHT_TON.rosa[0] ? h + 360 : h;
            const C = Math.hypot(L[1], L[2]) / L[0];
            if (hr <= NACHT_TON.rosa[1] && C > rosa) [rosa, beiS] = [C, s];
        }
        return { rosa, s: beiS };
    }
    // DER SELBSTTEST (rein): provoziert — das lineare Gemisch der alten Kette (f·(1 − s) + Ton·skot·s) an der Laterne 1900 K → feuert;
    // still — das Auge der Gegenfarb-Stufe an derselben Laterne, an der elektrischen (2700 K) und am Grau → { feuert, still, rosa, ok }
    function nachtTonProbe(w, ton) {
        const linear = (f, s, ww, t) => {
            const skot = ww[0] * f[0] + ww[1] * f[1] + ww[2] * f[2];
            return f.map((x, i) => x * (1 - s) + t[i] * skot * s);
        };
        const [k1900, k2700, grau] = [[1, 0.2269, 0], [1, 0.4179, 0.0953], [0.18, 0.18, 0.18]];
        const alt = nachtTonRosa(k1900, w, ton, linear).rosa;
        const neu = [k1900, k2700, grau].map((f) => nachtTonRosa(f, w, ton).rosa);
        const feuert = alt > NACHT_TON.jnd;
        const still = neu.every((r) => r <= NACHT_TON.jnd);
        return { feuert, still, rosa: { alt, neu }, ok: feuert && still };
    }
    // DIE FAHRT DER UHR GEGEN DIE REF (rein; das Studio bild zeigt sie als Zeile): `n` Stunden der Uhr unter `o` (wie `belichtungDerStunde`),
    // je Stunde die Sonnenhöhe, E in lx und die Belichtung k neben der Belichtung, die DASSELBE Gesetz der Kamera an der gemessenen
    // Beleuchtungsstärke der REF bei derselben Sonnenhöhe stellt (`ref.zeilen` [Grad, lx, …], log-linear in der Höhe) — die Abweichung
    // in EV (log2 k ÷ k_REF, + = die Kamera offener als unter der REF) und der Gang je Schritt. → { zeilen [[uhr, h°, lx, k, ev, evRef, Δ]],
    // maxAbw (an den gemessenen Zeilen der REF, `punkte` [[Grad, lx REF, lx, Δ]]), maxStunde (an den Stunden), maxGang, sprung (`blendeSprung`) }
    function belichtungFahrt(o, ref, n = 24) {
        const R = [...ref.zeilen].sort((a, b) => b[0] - a[0]);
        const luxBei = (h) => {
            if (h >= R[0][0]) return R[0][1];
            for (let i = 1; i < R.length; i++)
                if (h >= R[i][0]) {
                    const t = (h - R[i][0]) / (R[i - 1][0] - R[i][0]);
                    return 10 ** (Math.log10(R[i][1]) + t * (Math.log10(R[i - 1][1]) - Math.log10(R[i][1])));
                }
            return R[R.length - 1][1];
        };
        const zeilen = [];
        let [maxAbw, maxGang, vor] = [0, 0, null];
        for (let i = 0; i < n; i++) {
            const uhr = i / n;
            const r = belichtungDerStunde(Object.assign({}, o, { uhr, licht: null }));
            const e = r.J.s[1];
            const h = (Math.asin(Math.max(-1, Math.min(1, e))) * 180) / Math.PI;
            const eRef = luxBei(h) / EINHEIT_LX;
            const kRef = belichtung([eRef, eRef, eRef], o.anker, e, o.stufen);
            const [ev, evRef] = [Math.log2(r.k), Math.log2(kRef)];
            const d = ev - evRef;
            maxAbw = Math.max(maxAbw, Math.abs(d));
            if (vor != null) maxGang = Math.max(maxGang, Math.abs(ev - vor));
            vor = ev;
            zeilen.push([uhr, h, lumaVon(r.E) * EINHEIT_LX, r.k, ev, evRef, d]);
        }
        // DAS URTEIL AN DEN GEMESSENEN PUNKTEN DER REF (nie an ihrer Zwischenrechnung: zwischen −20° und −90° trägt sie nur zwei Zeilen,
        // der Mond dazwischen folgt dem Sinus seiner Höhe, nicht dem Logarithmus): je Zeile, deren Höhe die Bahn erreicht, die Uhr dieser
        // Höhe zwischen Mitternacht und Mittag (halbiert, die Sonne steigt dort) — die Belichtung dort gegen die der Zeile
        const bahn = himmelBahn(o.himmel);
        const hBei = (uhr) => (Math.asin(Math.max(-1, Math.min(1, sonnenRichtung(sonnenWinkel(uhr), bahn)[1]))) * 180) / Math.PI;
        const [hu, ho] = [hBei(0), hBei(0.5)];
        const punkte = [];
        let maxPunkt = 0;
        for (const [g, lx] of R) {
            if (!(g > hu && g < ho)) continue;
            let [a, b] = [0, 0.5];
            for (let i = 0; i < 40; i++) {
                const m = (a + b) / 2;
                if (hBei(m) < g) a = m;
                else b = m;
            }
            const r = belichtungDerStunde(Object.assign({}, o, { uhr: (a + b) / 2, licht: null }));
            const eRef = lx / EINHEIT_LX;
            const d = Math.log2(r.k) - Math.log2(belichtung([eRef, eRef, eRef], o.anker, r.J.s[1], o.stufen));
            maxPunkt = Math.max(maxPunkt, Math.abs(d));
            punkte.push([g, lx, lumaVon(r.E) * EINHEIT_LX, d]);
        }
        // DER SPRUNG JE UHRSCHRITT (platz3 9.12., `blendeSprung`): dieselbe Blende über die ganze Bahn bis zum Uhrschritt des Nervs
        const sprung = blendeSprung((uhr) => belichtungDerStunde(Object.assign({}, o, { uhr, licht: null })).k, uhrschritt());
        return { zeilen, maxAbw: maxPunkt, maxStunde: maxAbw, maxGang, punkte, sprung };
    }

    // DIE BÜHNE DER WELT (studios.K4, w12-studio-buehne — Studio = Modus der Welt-Engine): ein Studio zeichnet sein Werk im Licht
    // der Welt. Dieselbe Luft (der Kern: `ATMO_GESETZ`, klares Medium über dem Boden `ATMO_BODEN`), dieselben Tafeln
    // (`atmoTafeln`), dieselbe Sonne (E0 · Durchlass, `ATMO_RECHNUNG.sonne`), dieselbe Umgebung (`umgebungZeichnen` und
    // `himmelDerStoffe` — die Knoten, die `_spiegelUmgebung` der Welt jedem Stoff reicht; den Spiegel des Schirms trägt die Bühne
    // nicht, sie hat kein Feld), derselbe Himmel als Grund (die Equirekt-Tafel), dieselbe Belichtung (Anker und Stufen
    // der Kamera aus der Bestrahlungs-Tafel, `belichtung`) und dieselbe Tonkurve (`BELICHTUNG.kurve`). Die Bühne steht in der Stunde der
    // Welt (`o.uhr`, Vorgabe Mittag — das Wort jeder Sonde: Mittag · Sonne · Sommer), Tag wie Nacht (der Mond als Richtlicht,
    // das Band der Galaxie, die Leuchten der Welt im Messer: `leuchtenSetzen`). Das Auge steht am
    // Bezug der Luft (1 m, die Höhe des Ankers). Gezeichnet werden die Tafeln einmal beim Ruf (der Renderer steht: nach
    // `init()`); die Belichtung liegt, sobald die Bestrahlungs-Tafel zurückkam (`steht`, ein Versprechen) — bis dahin zeichnet
    // die Bühne kein Bild (`belichtung` null).
    // → { sonne (DirectionalLight, Richtung `richtung`), staerke, tafeln, umgebung (das PMREM-Ziel), knoten, achse, steht, belichtung }.
    function buehne(o) {
        const THREE = globalThis.THREE;
        const T = THREE && THREE.TSL;
        const R = o && o.renderer;
        const szene = o && o.szene;
        if (!T || !R || R.isWebGPURenderer !== true || !szene)
            throw new Error(
                "DIE BÜHNE DER WELT: sie zeichnet auf der Engine der Welt (three r184 WebGPURenderer) in eine Szene"
            );
        const tBau = performance.now(); // der Nerv des kalten Baus (`B.kalt`, unten)
        // DAS ERBE DER PUFFER (studio20 7.12., `buehneZeichnet` entscheidet es an der Gestalt): der neue Text zeichnet in DIESELBEN
        // lebenden Puffer der stehenden Bühne (`o.ziel`) — Ziele der Tafeln, Uniform-Objekte, PMREM-Generator und -Ziel, Himmels-Tafel,
        // Wurf, Knoten der Umgebung und Kuppel; nur die Pässe tragen das neue Gesetz. `szene.environmentNode` bleibt dasselbe Objekt,
        // kein Stoff baut sein Programm neu. Gelesen, bevor der Satz `ziel` geleert wird
        const Z0 = o && o.erben && o.ziel && o.ziel.erbe ? o.ziel : null;
        const erbe = Z0
            ? Object.assign({}, Z0.erbe, {
                  A: Z0.tafeln,
                  umgebung: Z0.umgebung,
                  knoten: Z0.knoten,
                  kuppel: Z0.kuppel,
                  rtH: Z0.himmelTafel,
                  H: Z0.himmelUniformen,
                  RS: Z0.rueckstrahl,
                  belichtung: Z0.belichtung,
                  bestrahlung: Z0.bestrahlung,
                  raumAmAuge: Z0.raumAmAuge,
                  raumFeld: Z0.raumFeld,
              })
            : null;
        const G = luftGesetz();
        const AR = KERN.ATMO_RECHNUNG;
        const klarBeta = AR.betaKlar(G);
        // DIE AUGENHÖHE DER BÜHNE (platz7 11.12., Karte 2 planet.geologie.platten#3): ein Eingang (`o.hKm`, km über dem Meer; ohne ihn das
        // Auge 1 m über dem Grund) und ein Setzer (`B.hoeheSetzen`) — das Studio kimm zeichnet DASSELBE Luft-Gesetz wie die Welt aus jeder
        // Höhe, ohne die Welt; die Kimm ist acos(R/(R+h)) (Bowditch 2002, Tafel 22: 10 km → 3,209°)
        let hKm = o.hKm > 0 ? o.hKm : 0.001;
        // DER STAND DES LICHTS IST EINE FUNKTION VON UHR UND HIMMEL DER WELT (studio7 7.12., Wort des Schöpfers 13:15: „tragen den
        // selben himmel und licht wie die welt?“): das Licht des Wetters (`himmelLicht`: die Luft der Tafeln, die Sonne über der
        // Atmosphäre, die Decke), die Bahn (`himmelBahn`, sie reist mit dem Himmel), Sonne, Mond und Tag-Achse der Stunde. Die Bühne
        // rechnet ihn beim Bau und bei JEDEM Wechsel der Welt neu (`lichtSetzen`, unten) in DENSELBEN Tafeln, Zielen und Knoten —
        // bis hier war er ein Abdruck des Betretens, und jede neue Stunde baute die ganze Bühne neu (jedes Programm im Vorbau).
        // DIE NACHT DER BÜHNE (sterne1, Karte 2 planet.kosmos.sternhimmel S3): in der Nacht der Stunde zeichnet die Bühne den
        // Himmel der Nacht — dieselben Tafeln mit Mond und Nachthimmel (`tafelLicht`), dieselbe Belichtung der Nacht (`belichtung`:
        // der Boden der REF, darunter die Stäbchen), und DAS BAND DER GALAXIE (`o.band`, die Uniforms aus `kosmosBandUniformen`,
        // gefüllt vom Wirt wie in der Welt) in der Himmels-Sicht.
        // DIE NACHT IST EIN WERT (studio9 7.12., Wort des Schöpfers 13:15; Band: Unreal Engine 5 — die Tageszeit ist ein Parameter
        // derselben Materialien und LUTs, nie ein Wechsel des Shaders): EINE Bühne für Tag, Dämmerung und Nacht — dieselbe Tafel
        // (log2, `HIMMEL_TAFEL`), dasselbe Band (sein `an` legt die Hülle mit der Grenzgröße der Stunde), dieselben Programme. Bis
        // hier trug die Klasse (Tag · Nacht) ihre eigene Tafel: jeder Wechsel über die Dämmerung (ab Sonne −2,2°) baute die Bühne
        // und jedes Programm neu, auf DERSELBEN GPU wie die Welt (an 4851 dreimal 5–7 s still, studio8), und die Nacht-Bühne stand
        // schwarz.
        // der Stand des Lichts der Stunde ist die reine Funktion des Kerns (`lichtDerStunde`): die Welt liest dieselbe
        const rechnen = (uhr, himmel) => lichtDerStunde(uhr, himmel, hKm);
        let J = rechnen(o.uhr == null ? 0.5 : o.uhr, o.himmel);
        // DER ANKER DER KAMERA IN DER KLAREN LUFT (wie die Welt, bild-himmel `_atmoTakt` `anker`): die Bestrahlungs-Tafel der klaren
        // Luft einmal in ihr eigenes Ziel (`rtAnker`), dann das Medium des Wetters in dieselben Uniforms — die Belichtung misst wie
        // die Welt gegen den klaren Mittag, die Bestrahlung des Orts trägt das Wetter
        const anderesWetter = J.L.beta !== klarBeta;
        const klarM = anderesWetter ? AR.medium(G, klarBeta, ATMO_BODEN) : null; // das Medium des Ankers (die klare Luft)
        const A = atmoTafeln({ G, M: klarM || J.M, erbe: erbe ? erbe.A : null });
        const U = A.U;
        U.hKm.value = hKm;
        // DAS EINMAL-TOR (studio18 7.12.): jede Tafel der Bühne zeichnet EINMAL je Auftrag — ob jeder ihrer Draws zeichnete, weiß
        // nur die Erst-Zeichnung des Renderers der Welt (stamm bild-kosten `__anazhEinmal` → `_einmalRender`); ein Renderer ohne
        // sie baut jede Pipeline synchron, dort zeichnet jeder Draw. → true, wenn der Teil ganz in seinem Ziel steht
        const einmal = (schluessel, fn) => (typeof R.__anazhEinmal === "function" ? R.__anazhEinmal(schluessel, fn) : (fn(), true));
        // DAS LICHT IST GANZ ODER HALB (`B.halb`): die Teile, deren letzter Zug nicht ganz zeichnete (anker · medium · sicht ·
        // umgebung · tafel<Streifen> · wurf) — der Takt zeichnet sie im nächsten Bild neu, die Bühne zeichnet erst, wenn keiner
        // fehlt (`buehneZeichnet`). Bis hier galt jeder Einmal-Draw als gemalt: nach dem heißen Tausch von welt-licht zeichnete das
        // Studio bild nur das Bündel vor Schwarz (Zug 328, Luma 9, dunkel 93 %, einmalVerpasst +32), erst Minuten später ganz.
        // Band: Unreal Engine 5 Sky Light „Real Time Capture“ — eine Erfassung gilt erst, wenn jede Seite des Würfels gezeichnet ist.
        // Der Nerv je Teil (`B.kalt.einmal`): wie oft er zeichnete und wie oft er nicht ganz stand
        const ganzNerv = { anker: [0, 0], medium: [0, 0], sicht: [0, 0], umgebung: [0, 0], tafel: [0, 0], wurf: [0, 0] };
        const halb = new Set();
        const gezaehlt = (teil, ganz, schluessel = [teil]) => {
            ganzNerv[teil][0]++;
            if (!ganz) ganzNerv[teil][1]++;
            for (const s of schluessel) ganz ? halb.delete(s) : halb.add(s);
            return ganz;
        };
        const zeichne = (paare) => {
            const vor = R.getRenderTarget();
            let ganz = true;
            try {
                for (const [q, rt] of paare)
                    ganz =
                        einmal(q, () => {
                            R.setRenderTarget(rt);
                            R.render(q, q.userData.kamera);
                        }) && ganz;
            } finally {
                R.setRenderTarget(vor);
            }
            return ganz;
        };
        // DIE LICHTGLOCKE DES WIRTS (nacht7 8.12., rgb in Welt-Einheiten, stamm `_atmoGlockeJetzt` über `B.glockeSetzen`): der Nacht-
        // Sockel über den Leuchten, derselbe Term wie im Himmel der Welt (`_atmoSternenLicht`: Sternen-Licht + Glocke in `nachtE`);
        // das Wort trägt ihn über einen Tausch dieses Texts
        let glocke = (o.glocke || [0, 0, 0]).slice();
        // die Quellen der Stunde in die Uniforms der Tafeln (Sonne, Mond, Tönung, Ergrauen, E0, Mond- und Sternen-Licht)
        const lichtUniformen = () => {
            U.sonne.value.set(J.s[0], J.s[1], J.s[2]);
            U.mond.value.set(J.m[0], J.m[1], J.m[2]);
            const mi = MOONLIGHT.intensity * J.L.lichtMul * mondPhasenLicht(J.s, J.m);
            U.toenung.value.fromArray(J.L.toenung);
            U.grau.value = J.L.grau;
            const sw = nachtHimmel(J.achse);
            tafelLicht(
                U,
                J.L.e0,
                [MOONLIGHT.r * mi, MOONLIGHT.g * mi, MOONLIGHT.b * mi],
                [STERNENLICHT.r * sw + glocke[0], STERNENLICHT.g * sw + glocke[1], STERNENLICHT.b * sw + glocke[2]]
            );
        };
        lichtUniformen();
        // das Medium in die Uniforms der Tafeln
        const mediumSetzen = (M) => {
            for (const k of ["betaR", "mieExt", "mieSca", "ozon", "albedo"]) U[k].value.fromArray(M[k]);
            for (const k of ["HR", "HM", "g"]) U[k].value = M[k];
        };
        // die Lesungen (Anker, Bestrahlung) warten auf ihre GANZE Tafel: eine Lesung eines halben Zugs gösse die Belichtung aus Leere
        let [ankerJa, mediumJa] = [null, null];
        let rtAnker = null;
        const ankerZeichnen = () => {
            mediumSetzen(klarM);
            const ganz = gezaehlt(
                "anker",
                zeichne([
                    [A.qT, A.rtT],
                    [A.qMS, A.rtMS],
                    [A.qBS, rtAnker],
                ])
            );
            if (ganz && ankerJa) (ankerJa(), (ankerJa = null));
            return ganz;
        };
        const ankerGanz = anderesWetter ? new Promise((ja) => (ankerJa = ja)) : null;
        const mediumGanz = new Promise((ja) => (mediumJa = ja));
        if (anderesWetter) {
            rtAnker = A.rtBS.clone();
            rtAnker.name = rtAnker.texture.name = "atmo-anker";
            ankerZeichnen();
        }
        // DIE TAFELN DER STUNDE in ihre Ziele (Kosten an Änderung, wie `_atmoTakt` der Welt): Durchlass, Ψ_ms und Bestrahlung nur mit
        // einem neuen Medium (die Bestrahlungs-Tafel hängt nicht an der Sonne), die Himmels-Sicht, ihr Equirekt und die Umgebung
        // (PMREM in DASSELBE Ziel: der Knoten jedes Stoffs bleibt, kein Programm baut neu) mit jeder Stunde → true, wenn die
        // Bestrahlungs-Tafel neu gezeichnet ist (sie wird gelesen)
        // im Erbe der alte Generator in das alte Ziel: seine Programme stehen, der Knoten jedes Stoffs liest dieselbe Textur
        const pmrem = erbe && erbe.pmrem ? erbe.pmrem : new THREE.PMREMGenerator(R);
        let umgebung = erbe && erbe.umgebung ? erbe.umgebung : null;
        // je Schritt EIN Teil (der Takt des Lichts, `B.takt` unten): das Medium (Durchlass, Ψ_ms, Bestrahlung), die Sicht (Himmels-
        // Sicht und ihr Equirekt), die Umgebung (PMREM in DASSELBE Ziel: der Knoten jedes Stoffs bleibt, kein Programm baut neu)
        const mediumZeichnen = () => {
            mediumSetzen(J.M);
            const ganz = gezaehlt(
                "medium",
                zeichne([
                    [A.qT, A.rtT],
                    [A.qMS, A.rtMS],
                    [A.qBS, A.rtBS],
                ])
            );
            A.mediumBeta = J.L.beta;
            if (ganz && mediumJa) (mediumJa(), (mediumJa = null));
            return ganz;
        };
        const sichtZeichnen = () => {
            const ganz = gezaehlt(
                "sicht",
                zeichne([
                    [A.qSV, A.rtSV],
                    [A.qEq, A.rtEq],
                ])
            );
            A.tafelnFrisch = true;
            return ganz;
        };
        const umgebungNeu = () => gezaehlt("umgebung", einmal(pmrem, () => (umgebung = umgebungZeichnen(pmrem, A, umgebung))));
        // der Bau: alle Teile in einem Zug (die Bühne zeichnet erst, wenn ihre Belichtung liegt, `steht`, und kein Teil halb ist)
        mediumZeichnen();
        sichtZeichnen();
        umgebungNeu();
        szene.environment = umgebung.texture;
        // DER HIMMEL DER BÜHNE IST DER HIMMEL DER WELT (w27-studio-mesh): die Himmels-Sicht mit ihren Wolken (`himmelSicht`, dieselbe
        // Funktion wie die Kuppel der Welt) in der EINEN Himmels-Tafel (`himmelTafel`, dieselbe wie der Spiegel-Pass der Welt) — der
        // Grund der Bühne und der Spiegel jedes glatten Stoffs.
        // Ihr Zustand `himmel` { ort [x, z] · zeit · zug [x, y] · deckung · gier } ist der Himmel der Welt an einem Ort zu einer
        // Bild-Uhr, gesehen aus dem Rahmen eines Werks, das die Welt um `gier` gedreht trägt (`himmelSetzen`: der Wirt der Seite
        // reicht ihn); ohne Wort: über dem Ursprung zur Bild-Uhr 0 bei klarem Wetter (`WOLKEN_SCHICHT.deckung[0]`, „Sonne“ —
        // verstreute Wolken, kein wolkenloser Himmel), ungedreht. Bis hier war der Grund die Tafel der Atmosphäre ohne Wolken und
        // die Umgebung ihr PMREM allein.
        const HG = KERN.HIMMEL_GESETZ;
        const H = {
            time: T.uniform(0),
            cloudCover: T.uniform(WOLKEN_SCHICHT.deckung[0]),
            zug: T.uniform(new THREE.Vector2()),
            auge: T.uniform(new THREE.Vector3()),
            sunDir: T.uniform(new THREE.Vector3(J.s[0], J.s[1], J.s[2])),
            sunCol: T.uniform(new THREE.Color(J.a.col.r, J.a.col.g, J.a.col.b)),
            // die klare Sonne gegen die Sonne des Wetters (1 / lightMul): der Wolken-Wurf des Wirts (stamm `_wolkenSchatten`) liest
            // sie aus DIESER Heimat, sobald die Bühne sie trägt (`st.skyboxUniforms = L.himmelUniformen`) — ohne sie baute er
            // `min(x)` mit EINEM Argument, und kein Programm der Bühne unter dem Wurf kompilierte (Studio gelaende: Bild 0)
            sonneKlar: T.uniform(1),
        };
        if (erbe) erbeUniformen(H, erbe.H);
        // das Band der Galaxie (`o.band`, der Wirt füllt es; am Tag steht sein `an` auf 0 und es kostet kein Rauschen)
        if (o.band) H.band = o.band;
        // die Gier des Werks in der Welt [cos, sin]: eine Richtung der Bühne, in die Welt gedreht (um die Senkrechte)
        const dreh = erbe && erbe.dreh ? erbe.dreh : T.uniform(new THREE.Vector2(1, 0));
        const inWelt = (d) => T.vec3(dreh.x.mul(d.x).add(dreh.y.mul(d.z)), d.y, dreh.x.mul(d.z).sub(dreh.y.mul(d.x)));
        const { rt: rtH, q: qH, lies: liesH } = himmelTafel(A, HG, H, HIMMEL_TAFEL, erbe ? erbe.rtH : null);
        // DER WURF DER WOLKE AM ORT (E2, das Gesetz der Welt `_wolkenSchatten`, stamm/bild-himmel.js): die Sonne der Bühne quert die
        // Schicht (`WOLKEN_SCHICHT.hoeheM` über dem Werk) über dem Ort ihres Himmels — dort liegt die Menge der Wolke, die die Welt
        // in ihre Karte des Wurfs malt (`wolkenFeld` × das Gewicht des Wetters aus der Deckung), und das Mittel der Karte (± ihre
        // halbe Breite, `WURF_PROBEN`² Proben). Der Durchlass der Sonne: (1 − Menge) / max(1 − Mittel, `mittelMin`), höchstens die
        // klare Sonne (die Bühne trägt das Wetter „Sonne“: lightMul 1). Bis hier stand die Sonne der Bühne immer frei — die Welt im
        // Schatten einer Wolke zeigte dieselbe Wand diffus und hell (Markt Daetert: Putz im Schatten 52–56, Bühne 40,6).
        const WS = WOLKEN_SCHICHT;
        const wurfMitte = erbe && erbe.wurfMitte ? erbe.wurfMitte : T.uniform(new THREE.Vector2());
        const rtW = erbe && erbe.rtW ? erbe.rtW : new THREE.RenderTarget(WURF_PROBEN, WURF_PROBEN, {
            type: THREE.HalfFloatType,
            depthBuffer: false,
            generateMipmaps: false,
            minFilter: THREE.NearestFilter,
            magFilter: THREE.NearestFilter,
        });
        rtW.name = rtW.texture.name = "wolken-wurf";
        const qW = schirmDreieck(
            T.Fn(() => {
                const schritt = (WS.karte * WS.zelleM) / (WURF_PROBEN - 1);
                const u = wurfMitte.add(T.floor(T.uv().mul(WURF_PROBEN)).sub((WURF_PROBEN - 1) / 2).mul(schritt));
                const sp = u.mul(1 / ((1 + HG.projY) * WS.hoeheM));
                const [klar, regen] = WS.deckung;
                const gewicht = T.clamp(H.cloudCover.sub(klar).mul(1 / (regen - klar)), 0, 1);
                return T.vec4(wolkenFeld(HG, H, sp).mul(gewicht), 0, 0, 1);
            }),
            "wolken-wurf"
        );
        // DIE UMGEBUNG DER STOFFE wie in der Welt (`_spiegelUmgebung`): die Bestrahlung und die raue Spiegelung lesen den Himmel der
        // EINEN Atmosphäre (PMREM), die glatte Fläche spiegelt die Himmels-Sicht in ihrer Richtung — mit dem Gewicht des Glanzes
        // (`GLANZ_RAUHEIT`), das auch der Spiegel-Pass der Welt trägt. Die Bühne hat kein Bild, das sich spiegelt: ihr Spiegel ist
        // der Himmel (was der Pass der Welt reicht, wo sein Strahl nichts trifft).
        // DER RÜCKSTRAHL DES EIGENEN BODENS (E2, das Gesetz der Welt `_rueckstrahlHalbraum`, stamm/bild-schatten.js): in der
        // Bestrahlung ersetzt der Boden, den die Bühne zeichnet (`boden`, die Albedo ihres Grunds, linear — Vorgabe der Boden der
        // Atmosphäre `ATMO_BODEN`), den Boden der Atmosphäre, gewichtet mit dem Anteil des Halbraums unter dem Horizont, den die
        // Fläche sieht, (1 − n.y)/2. Seine Strahldichte: die Albedo unter der Bestrahlung der waagrechten Fläche (Sonne und Himmel
        // der Tafel, `steht` unten) durch π — die Welt misst sie am gezeichneten Boden ihres Bilds. Bis hier trug die Bühne nur den
        // Boden der Atmosphäre: auf einem Pflaster-Grund stand die Schattenwand eines Hauses (Putz 0xE9E4D6) bei L* 36,6, dieselbe
        // Wand in der Welt (Markt Daetert, Mittag) bei 52–56.
        // DER BODEN DES ORTS (Weltwerke im Studio): zeigt die Bühne ein Werk einer Stelle der Welt, legt die Hülle den Grund dieser
        // Stelle unter es (`B.bodenSetzen`, unten) — der Rückstrahl färbt die Schattenwand mit ihm, wie in der Welt
        const bodenPruefen = (ton) => {
            const t = ton == null ? ATMO_BODEN : ton;
            if (!(Array.isArray(t) && t.length === 3 && t.every((v) => v >= 0 && v <= 1)))
                throw new Error("DIE BÜHNE DER WELT: der Boden ist eine lineare Albedo [r, g, b] in 0..1, nie " + JSON.stringify(ton));
            return t;
        };
        let bodenTon = bodenPruefen(o.boden);
        const RS = erbeUniformen({ an: T.uniform(0), boden: T.uniform(new THREE.Vector3()) }, erbe ? erbe.RS : null);
        const atmo = himmelDerStoffe(umgebung.texture, U, T.vec3(0, -1, 0), T.float(1)).mul(RS.an);
        const unten = RS.boden.mul(RS.an).sub(atmo);
        class BuehnenUmgebung extends Object.getPrototypeOf(THREE.InstanceNode) {
            constructor() {
                super("vec3");
            }
            setup(builder) {
                const stufe = builder.context.getTextureLevel ? builder.context.getTextureLevel(this, builder) : null;
                if (!stufe) return himmelDerStoffe(umgebung.texture, U);
                const dir = inWelt(builder.context.getUV(this, builder)).toVar();
                const himmel = himmelDerStoffe(umgebung.texture, U, dir, stufe);
                // DER BAU NIMMT DEN HIMMEL (w28-innenlicht, der Weg der Welt `_raumHimmel`): unter einer Decke des Werks trägt
                // Bestrahlung UND Spiegel das Raum-Licht ihres Körpers — der Knoten des Wirts, wenn der Rufer ihn reicht (`raumHimmel`)
                const raum = o.raumHimmel ? o.raumHimmel(T) : null;
                const imRaum = (c) => (raum ? c.mul(raum) : c);
                if (stufeKonstant(stufe)) {
                    const w = T.float(1).sub(dir.y).mul(0.5);
                    // DER RÜCKSTRAHL UNTER DER DECKE (der Weg der Welt `_raumUnten`): der gezeichnete Boden trägt seinen eigenen
                    // Faktor — die Untersicht unter dem Dach sieht den Boden des Raums, nicht den besonnten (`raumUnten`)
                    const ru = o.raumUnten ? o.raumUnten(T) : null;
                    // (der ganze Boden, Atmosphäre und Rückstrahl: `boden` × `an`)
                    if (ru)
                        return T.max(
                            imRaum(bestrahlungTonKnoten(himmel, atmo.mul(w)).add(unten.mul(w))).add(
                                RS.boden.mul(RS.an).mul(w).mul(raum ? ru.sub(raum) : ru.sub(1))
                            ),
                            T.vec3(0)
                        );
                    return imRaum(T.max(bestrahlungTonKnoten(himmel, atmo.mul(w)).add(unten.mul(w)), T.vec3(0)));
                }
                const sp = liesH(T.equirectUV(dir));
                return imRaum(
                    T.mix(himmel, sp,T.float(1).sub(T.smoothstep(GLANZ_RAUHEIT[0], GLANZ_RAUHEIT[1], stufe)))
                );
            }
        }
        // im Erbe bleibt der Knoten der stehenden Bühne in der Szene: seine Gestalt ist dieselbe (`buehneGestalt`), er liest dieselben
        // Puffer — kein Schlüssel eines Stoffs wechselt
        const knoten = erbe && erbe.knoten ? erbe.knoten : (szene.environmentNode = T.nodeObject(new BuehnenUmgebung()));
        // DER HIMMEL DER BÜHNE IST DER HIMMEL DER WELT (studio2 7.12., Schöpfer 13:15: „tragen den selben himmel und licht wie die welt?“):
        // je Pixel der Abgriff der EINEN Himmels-Tafel in Blickrichtung, in die Welt gedreht — derselbe Abgriff wie der Spiegel (`sp`).
        // Bis hier stand die Tafel als Equirekt-`background`: r184 wandelt sie dafür EINMAL in einen Würfel (CubeMapNode
        // `fromEquirectangularTexture`, im Cache je Textur, nie neu) — unter dem Renderer der Welt (`stamm`, worlds/bild) fiel dieser
        // Einmal-Render aus (Erst-Zeichnung `einmalVerpasst` 125), der Würfel blieb schwarz, der Taghimmel des Studios SCHWARZ
        // (Studio bild Zug 92, Uhr 0,32, die Tafel selbst trug Blau); jede andere Bühne fror den Grund an seinem ersten Himmel ein
        // (`himmelSetzen` malt die Tafel neu, der Würfel blieb). Die Sonden schwärzen für ihre Masken `background` UND `backgroundNode`
        // DER HIMMEL IST DIE KUPPEL DER WELT, nie ein Grund (studio5 7.12., der Befund studio4): r184 zeichnet einen `backgroundNode`
        // als Mesh OHNE Tiefentest nach jedem Bündel (`Background.update` → `unshift` in die direkte Liste, die Bündel spielen
        // vorher ab) — jeder gebündelte Leib, Baum und Bau stand als flache Silhouette in der Farbe des Himmels. Die Welt hat keinen
        // Grund: ihre Kuppel (`createGalaxySkybox` + `_himmelImUnendlichen`, stamm/bild-himmel.js) liegt auf Tiefe 1 MIT Tiefentest
        // und ohne Tiefe zu schreiben, sie zeichnet nur, wo nichts steht. Die Kuppel der Bühne ist dieselbe Form: um das Auge
        // (`cameraPosition`, im Stoff — die CPU schreibt nichts je Bild), auf Tiefe 1, die Tafel `rtH` in Blickrichtung.
        // im Erbe bleibt die Kuppel (ihr Stoff liest dieselbe Tafel `rtH` mit derselben Gier `dreh`)
        const kuppelBauen = () => {
            const kp = T.cameraProjectionMatrix.mul(T.cameraViewMatrix).mul(T.vec4(T.positionLocal.add(T.cameraPosition), 1));
            const stoff = new THREE.MeshBasicNodeMaterial();
            // DIE FERNE DER SEITE (platz6 A126, `B.ferneSetzen`): eine Seite ohne Himmel (ein Studio-Raum, three `scene.background`
            // unter FogExp2 — im Unendlichen trägt sie nur ihre Ferne) zeigt hinter dem Grund ihre Ferne, nie den Himmel der Welt;
            // ohne Wahl der Anteil 0, die Kuppel ist der Himmel Zahl für Zahl
            const ferne = T.uniform(new THREE.Color(0, 0, 0)),
                ferneAn = T.uniform(0);
            stoff.colorNode = T.mix(liesH(T.equirectUV(inWelt(T.positionLocal.normalize()))), ferne, ferneAn);
            stoff.vertexNode = T.vec4(kp.xy, kp.w, kp.w);
            stoff.side = THREE.BackSide;
            stoff.depthWrite = false;
            stoff.fog = false;
            stoff.name = "himmel";
            const k = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), stoff);
            k.name = "himmel";
            k.frustumCulled = false;
            k.castShadow = k.receiveShadow = false;
            k.userData.zeichenSchicht = "himmel"; // nach allem Opaken (`_zeichenRang`), wie die Kuppel der Welt
            k.userData.himmel = true; // die Hülle kleidet sie nie (`nackt`)
            k.userData.ferne = { ferne, ferneAn };
            return k;
        };
        // eine Kuppel aus einem Text ohne Ferne erbt nicht (ein Tausch dieses Buchs): sie geht, die neue trägt dieselbe Tafel
        if (erbe && erbe.kuppel && !erbe.kuppel.userData.ferne && erbe.kuppel.parent) erbe.kuppel.parent.remove(erbe.kuppel);
        const kuppel = erbe && erbe.kuppel && erbe.kuppel.userData.ferne ? erbe.kuppel : kuppelBauen();
        const kuppelStoff = kuppel.material;
        if (kuppel.parent !== szene) szene.add(kuppel);
        szene.background = null;
        szene.backgroundNode = null;
        szene.backgroundIntensity = 1;
        szene.fog = null;
        const sonne = o.sonne || new THREE.DirectionalLight();
        // wie das Richtlicht der Welt (`_dayNightApplyDirectionalLight`): E0 · Durchlass · der Anteil durch die Decke, × die Farbe
        // des Tints — je Stunde (`sonneSetzen`); `staerkeKlar` die Sonne ohne Wolke über dem Ort (`lichtNachWurf` nimmt den Wurf)
        let staerkeKlar = 0;
        const sonneSetzen = () => {
            const { a, richt } = J;
            sonne.color.setRGB(...richt.col);
            sonne.intensity = staerkeKlar = richt.staerke;
            H.sunDir.value.set(J.s[0], J.s[1], J.s[2]);
            H.sunCol.value.setRGB(a.col.r, a.col.g, a.col.b);
        };
        sonneSetzen();
        // die Kurve DIESES Texts (ein Tausch bringt eine neue): der Wirt der Bühne liest `kurveNeu` wie in `buehneZeichnet` — bis hier
        // fiel die Meldung des Baus still, nur ein Bild danach meldete sie (und nach dem Tausch nie, die Kurve stand schon)
        const kurveNeu = tonKurveSetzen(R, THREE);
        R.outputColorSpace = THREE.SRGBColorSpace;
        // `knoten` (die Umgebung jedes Stoffs) und `staerke` (die Sonne des Gesetzes) liest die Treue der Bühne (`buehneZeichnet`):
        // die Bühne zeichnet unter diesem Licht allein — Identität, nie ein Nachbau.
        // DAS LICHT NACH DEM TAUSCH (`o.ziel`, `buehneZeichnet`): baut ein neuer Text von welt-licht das Licht einer stehenden Bühne,
        // entsteht es in DEMSELBEN Satz, den die Hülle hält (`B.welt`) — sein Gesetz (`gesetz`, die Funktion, die baute) und sein
        // Wort (`wort`, die Eingaben dieses Baus, der Himmel des letzten `himmelSetzen`) tragen es; die Bilder im Flug bleiben gezählt
        const ziel = o.ziel || null;
        const imFlug = ziel ? ziel.imFlug | 0 : 0;
        if (ziel) for (const k of Object.keys(ziel)) delete ziel[k];
        const B = Object.assign(ziel || {}, {
            gesetz: buehne,
            wort: Object.assign({}, o, { ziel: null, erben: false, erbeGrund: null, sonne }),
            // DAS ERBE für den nächsten Text (`buehneZeichnet` → `o.erben`): was die Felder unten nicht tragen, und die Gestalt der
            // Programm-Knoten dieses Texts
            erbe: { dreh, wurfMitte, rtW, pmrem, gestalt: buehneGestalt() },
            sonne,
            staerke: sonne.intensity,
            richtung: new THREE.Vector3(...J.richt.dir),
            // die Höhe der SONNE der Stunde (Sinus): die Stufen der Kurve in jedem Bild (`buehneZeichnet`) — nie die des Richtlichts, das
            // nachts der Mond ist (studio8: die Kurve stand nachts auf der Höhe des Monds, die Belichtung auf der der Sonne)
            sonneY: J.s[1],
            bahn: J.bahn, // die Bahn ihrer Sonne (`himmelBahn`): die Linse der Studios liest sie gegen die der Welt
            licht: J.L, // das Licht des Wetters der Welt (`himmelLicht`), je Stunde neu (`lichtSetzen`)
            uhr: J.uhr, // die Stunde des Lichts (0..1)
            nacht: J.nacht, // die Stunde trägt die Nacht (ein Wert der Tag-Achse, keine Klasse der Bühne)
            tafeln: A,
            // die Uniforms ihres Himmels (Deckung, Ort, Zug, Zeit, Sonne, Band): der Wirt einer Nacht liest sie, damit das Feld der
            // Sterne hinter DERSELBEN Wolke steht wie die Kuppel (worlds/huelle `sterneAn`)
            himmelUniformen: H,
            umgebung,
            knoten,
            kuppel, // die Kuppel des Himmels (Tiefe 1, mit Tiefentest): die Tafel `rtH` (log2) in Blickrichtung
            himmelTafel: rtH, // die Himmels-Tafel (log2 der Strahldichte, `HIMMEL_TAFEL`): die Werkbank liest sie
            boden: bodenTon, // die Albedo des gezeichneten Grunds (der Rückstrahl oben; die Hülle legt ihn unter das Werk)
            rueckstrahl: RS,
            himmel: null,
            achse: J.achse,
            // die Belichtung ist ein Zustand der Kamera: im Erbe reist sie (und mit ihr die Bestrahlung und der Raum am Auge), bis die
            // Lesung der neuen Tafel sie neu setzt — die Bühne zeichnet im ersten Bild nach dem Tausch
            belichtung: erbe ? erbe.belichtung : null,
            bestrahlung: erbe ? erbe.bestrahlung : undefined,
            raumAmAuge: erbe ? erbe.raumAmAuge : undefined,
            raumFeld: erbe ? erbe.raumFeld : undefined,
            erbt: !!erbe,
            kurveNeu: kurveNeu || undefined,
            imFlug,
            // DER LEBENDE ZUSTAND REIST IM WORT (studio19 7.12.; Band: Unreal und Unity binden nach einem Shader-Reload die Puffer aus
            // dem LEBENDEN Zustand der Szene, nie aus dem Bau-Rezept): der Wurf der Wolke am Ort — bis hier fiel er mit dem Satz, das
            // erste Licht nach dem Tausch stand unter der klaren Sonne, bis die Karte des Wurfs zurückkam
            wurf: o.wurf || undefined,
        });
        // DER WURF GELESEN (`himmelSetzen`): Menge am Ort und Mittel der Karte → der Durchlass der Sonne; die Sonne der Bühne und
        // der Boden des Rückstrahls (der Grund liegt im selben Schatten) nehmen ihn, sobald die Bestrahlung steht. Nur die
        // jüngste Lesung gilt.
        let wurfNr = 0;
        const wurfLesen = (nr) =>
            R.readRenderTargetPixelsAsync(rtW, 0, 0, WURF_PROBEN, WURF_PROBEN).then((px) => {
                if (nr !== wurfNr) return B;
                const schritt = zeilenSchritt(px, WURF_PROBEN, WURF_PROBEN);
                const halb = px instanceof Uint16Array;
                const lies = (i, j) => (halb ? halbZuFloat(px[j * schritt + i * 4]) : px[j * schritt + i * 4]);
                let summe = 0;
                for (let j = 0; j < WURF_PROBEN; j++) for (let i = 0; i < WURF_PROBEN; i++) summe += lies(i, j);
                const m = (WURF_PROBEN - 1) / 2;
                const menge = lies(m, m);
                const mittel = summe / (WURF_PROBEN * WURF_PROBEN);
                B.wurf = B.wort.wurf = { menge, mittel, durch: Math.min((1 - menge) / Math.max(1 - mittel, WS.mittelMin), 1) };
                lichtNachWurf();
                return B;
            });
        // der Grund der Bühne neu (eine lineare Albedo, null = der Boden der Atmosphäre): der Rückstrahl folgt im selben Bild
        B.bodenSetzen = (ton) => {
            B.boden = B.wort.boden = bodenTon = bodenPruefen(ton);
            lichtNachWurf();
            return bodenTon;
        };
        // die Sonne und der Boden unter dem Wurf (vor der ersten Lesung frei; der Boden erst, wenn die Bestrahlung steht)
        const lichtNachWurf = () => {
            const d = B.wurf ? B.wurf.durch : 1;
            sonne.intensity = B.staerke = staerkeKlar * d;
            if (!B.bestrahlung) return;
            const [Eh, Es] = B.bestrahlung;
            RS.boden.value.set(...bodenTon.map((v, c) => (v * (Eh[c] + Es[c] * d)) / Math.PI));
            RS.an.value = 1;
        };
        // DER HIMMEL AN SEINEM ORT: der Zustand in die Uniforms, die Tafel neu gemalt (EIN Schirm-Pass, nur bei Wechsel — die
        // Bühne steht, ihre Wolken ziehen nicht; der Ort des Auges auf der Schicht ist der der Bühne, das Werk wenige Meter daneben
        // verschiebt das Feld um Tausendstel seiner Zelle). DIE GIER dreht den Himmel der Welt in den Rahmen des Werks: der Grund,
        // jede Abtastung der Umgebung (`inWelt`) und die Sonne (ihre Richtung, das Richtlicht an seinem Ziel) — die Tafeln selbst
        // stehen in der Welt. Fail-closed: ein Zustand, der nicht ganz aus Zahlen ist, bricht laut.
        // DER HIMMEL AN SEINEM ORT: seine Werte (der Schreiber hinter `himmelSetzen` und `lichtSetzen`); gemalt werden Tafel und
        // Wurf vom Takt des Lichts (`himmelZeichnen` beim Bau, die Streifen in `B.takt`)
        const himmelWerte = (z) => {
            const h = z || {};
            const [ort, zug, zeit, gier] = [h.ort || [0, 0], h.zug || [0, 0], h.zeit || 0, h.gier || 0];
            const deckung = h.deckung ?? WOLKEN_SCHICHT.deckung[0];
            if (![...ort, ...zug, zeit, deckung, gier].every(Number.isFinite) || ort.length !== 2 || zug.length !== 2)
                throw new Error(
                    "DIE BÜHNE DER WELT: der Himmel { ort [x, z], zug [x, y], zeit, deckung, gier } aus Zahlen, nie " +
                        JSON.stringify(z)
                );
            const s = J.s;
            H.auge.value.set(ort[0], 0, ort[1]);
            H.zug.value.set(zug[0], zug[1]);
            H.time.value = zeit;
            H.cloudCover.value = deckung;
            const [c, sn] = [Math.cos(gier), Math.sin(gier)];
            dreh.value.set(c, sn); // Grund, Umgebung und Spiegel drehen mit `inWelt`
            const d = J.richt.dir; // das Richtlicht: die Sonne, in der Nacht der Mond
            B.richtung.set(c * d[0] - sn * d[2], d[1], sn * d[0] + c * d[2]);
            const weit = sonne.position.distanceTo(sonne.target.position);
            if (weit > 0) sonne.position.copy(sonne.target.position).addScaledVector(B.richtung, weit);
            B.himmel = { ort: [...ort], zug: [...zug], zeit, deckung, gier };
            B.wort.himmel = z;
            // der Wurf: der Punkt, an dem die Sonne über dem Ort die Schicht quert (der Strahl unter `steilMin` geklemmt)
            const weg = WS.hoeheM / Math.max(s[1], WS.steilMin);
            wurfMitte.value.set(ort[0] + s[0] * weg, ort[1] + s[2] * weg);
        };
        // die Tafel (ganz, oder der Streifen `i` von `HIMMEL_STREIFEN`: die Schere am Ziel, ohne Löschen — die anderen Streifen
        // bleiben) und der Wurf mit seiner Lesung
        const [hW, hH] = [rtH.width, rtH.height];
        const tafelZeichnen = (i) => {
            const [ziel, klar] = [R.getRenderTarget(), R.autoClear];
            if (i != null) {
                const h = hH / HIMMEL_STREIFEN;
                rtH.scissor.set(0, i * h, hW, h);
                rtH.scissorTest = true;
                R.autoClear = false;
            }
            // ganz gezeichnet steht jeder Streifen, ein Streifen nur sich selbst
            const streifen = i != null ? ["tafel" + i] : Array.from({ length: HIMMEL_STREIFEN }, (_, s) => "tafel" + s);
            try {
                return gezaehlt(
                    "tafel",
                    einmal(qH, () => {
                        R.setRenderTarget(rtH);
                        R.render(qH, qH.userData.kamera);
                    }),
                    streifen
                );
            } finally {
                rtH.scissorTest = false;
                R.autoClear = klar;
                R.setRenderTarget(ziel);
            }
        };
        const wurfZeichnen = () => {
            const ziel = R.getRenderTarget();
            try {
                gezaehlt(
                    "wurf",
                    einmal(qW, () => {
                        R.setRenderTarget(rtW);
                        R.render(qW, qW.userData.kamera);
                    })
                );
            } finally {
                R.setRenderTarget(ziel);
            }
            return (B.wurfSteht = wurfLesen(++wurfNr));
        };
        const himmelMalen = (z) => (himmelWerte(z), tafelZeichnen(null), wurfZeichnen());
        // DER HIMMEL AN SEINEM ORT unter dem Licht, das steht: ein Himmel mit anderem Licht des Wetters oder anderer Bahn bricht laut
        // — er geht an `lichtSetzen`, nie still unter die alte Sonne
        B.himmelSetzen = (z) => {
            const h = z || {};
            if (!gleichesLicht(himmelLicht(h, G), J.L))
                throw new Error(
                    "DIE BÜHNE DER WELT: der Himmel trägt ein anderes Licht des Wetters als das, das steht (" +
                        JSON.stringify(h.licht) +
                        ") — ein neues Wetter geht an `lichtSetzen`"
                );
            if (!gleicheBahn(himmelBahn(h), J.bahn))
                throw new Error(
                    "DIE BÜHNE DER WELT: der Himmel trägt eine andere Bahn als das Licht, das steht (" +
                        JSON.stringify(h.bahn) +
                        ") — eine neue Bahn geht an `lichtSetzen`"
                );
            himmelWerte((zJetzt = z));
            return lichtAuftrag(3);
        };
        himmelMalen(o.himmel);
        // DER ABSCHIED (w28-studio-welt): wechselt die Klasse der Tafel (Tag · Nacht), entsteht die Bühne neu (die EINE Bühne der
        // Hülle) — die Ziele der Tafeln, des Himmels und der Umgebung gehen
        // `erbt`: der nächste Text erbt die Puffer (`buehneZeichnet`) — nur der Auftrag geht, kein Ziel, kein Generator, keine Kuppel
        B.abschied = (erbt = false) => {
            // ein offener Auftrag des Takts geht an das Licht, das folgt (es zeichnet alle Tafeln beim Bau): seine Wartenden stehen
            if (auftrag) auftrag.warten.forEach(([ja]) => ja(B)), (auftrag = null);
            if (erbt) return;
            for (const rt of [A.rtT, A.rtMS, A.rtSV, A.rtEq, A.rtBS, rtH, rtW, umgebung]) rt.dispose();
            pmrem.dispose();
            if (kuppel.parent) kuppel.parent.remove(kuppel);
            kuppel.geometry.dispose();
            kuppelStoff.dispose();
        };
        const W = A.rtBS.width;
        // die Bestrahlungs-Tafel zurück (je Medium): die Werte, die Belichtung und Rückstrahl lesen
        const tafelLesen = () =>
            R.readRenderTargetPixelsAsync(A.rtBS, 0, 0, W, 1).then((px) => {
                const werte = tafelAusPixeln(px, W);
                A.tafel = A.tafelFlug = { W, werte, medium: A.mediumBeta, stufe: Math.round(hKm * 10) };
                return werte;
            });
        const ankerSteht = rtAnker
            ? ankerGanz.then(() => R.readRenderTargetPixelsAsync(rtAnker, 0, 0, W, 1)).then((px) => (rtAnker.dispose(), tafelAnker(tafelAusPixeln(px, W), W)))
            : null;
        // DIE BELICHTUNG DER STUNDE (je `lichtSetzen`, auf der Tafel, die steht): die waagrechte Fläche des Orts — die Sonne mit dem
        // Sinus ihrer Höhe und der Himmel der Tafel; Hemi und Ambient trägt der Tag nicht (die Tag-Achse oben: nacht 0)
        let [E, himmelE, hi] = [null, null, 0];
        // DIE BLENDE DER STUNDE (licht1 8.12.): Himmel und Sonne der Karte und die Belichtung aus der reinen Funktion des Kerns
        // (`belichtungDerStunde`) — dieselbe Rechnung, die die Welt liest; die Bühne reicht ihren Stand, ihre Tafel und ihren Anker,
        // und wie die Welt (stamm/bild-himmel.js `blick: true`) die hellste Luft im Ring in der Höhe ihres Auges (A185, Adams 1981:
        // Zone VIII = +3 EV über der Karte) — ohne sie stand das Paar zur tiefen Sonne 2 EV heller als die Welt und das Foto (A246)
        const derStunde = (zusatz) => belichtungDerStunde(Object.assign({ licht: J, tafel: A.tafel, anker: A.belichtung, glocke, hKm, blick: true }, zusatz)); // prettier-ignore
        const belichten = () => {
            const r = derStunde();
            E = r.E;
            // der Boden der Bühne unter derselben Bestrahlung (Himmel, Sonne ohne Wolke): seine Strahldichte für den Rückstrahl
            // (Lambert, E · Albedo / π), die Sonne darin unter dem Wurf (`lichtNachWurf`)
            B.bestrahlung = [[...r.himmelE], [...r.sonneE]];
            lichtNachWurf();
            B.la = r.la; // die Leuchtdichte des Auges (`augeLeuchtdichte`): die Stufen hinter dem Fuß der Kurve (`tonKurve`) folgen ihr
            B.tonStufen = tonStufenSetzen(B.la);
            himmelE = B.bestrahlung[0];
            hi = lumaVon(himmelE);
            B.raum(B.raumAmAuge == null ? null : B.raumAmAuge, B.raumFeld || 0);
        };
        // DIE BELICHTUNG IM RAUM (der Weg der Welt, bild-himmel `_belichtungDerWelt` + `_raumBlendeTakt`): unter einer Decke
        // erreicht das Richtlicht den Messer nicht — er liest den Himmel allein, und die Blende des Raums öffnet die Kamera um
        // die Stufen des Gesetzes (`belichtungRaum`: E der Himmel, das Licht des Raums D · E, das Feld der Öffnungen). Draußen
        // (D null) gilt die Belichtung mit der Sonne bitgleich. EIN SCHREIBER DER BLENDE (die Ein-Schreiber-Wand, Kanon
        // `R.toneMappingExposure = belichtung(`): draußen und im Raum setzt sie dieselbe Zeile — bis hier schrieb der Raum seine
        // Zahl als zweiter Schreiber neben dem Gesetz (35852dbb86, 6.12.), die Wand stand rot an ihm.
        // DIE BÜHNE BELICHTET WIE DIE WELT, auch in der Nacht (Schöpfer 7.12. 13:30: „das Studio trägt denselben Himmel und dasselbe
        // Licht wie die Welt“): bis sterne4 öffnete eine Kamera des Fotos (`blende`, 2ⁿ nur in der Nacht der Bühne) um Stufen, die
        // die Welt nicht kennt — ×64 hob den Nachthimmel in die Schulter der Tonkurve, das Bildpaar stand hellblau
        // DER MESSER LIEST DIE LEUCHTEN DER WELT (studio9 7.12., der Weg der Welt `_belichtungAusLicht`: zum Himmel der Licht-Pool am
        // Boden, `_poolAmBild`): die Heimat reicht den Pool der Laternen, Fenster und Feuer am Ort des Spielers (`leuchten`, rgb auf der
        // waagrechten Karte, Welt-Einheiten) — dasselbe Gesetz der Kamera liest Himmel, Sonne UND sie. Band: Unreal Engine 5 Auto
        // Exposure, Min EV100 als Boden des Messers. Bis hier las die Bühne nur Himmel und Sonne: in der Dämmerung öffnete die Kamera
        // unter `nachtRefE` die Stäbchen ohne Boden, k 12,7 → 244 760 (Sonne −2,2° → −9,3°), die Welt am Markt stand bei k ≈ 13.
        let leuchten = null;
        const mitLeuchten = (x) => (leuchten ? [x[0] + leuchten[0], x[1] + leuchten[1], x[2] + leuchten[2]] : x);
        B.leuchtenSetzen = (l) => {
            if (l != null && !(Array.isArray(l) && l.length === 3 && l.every((v) => Number.isFinite(v) && v >= 0)))
                throw new Error("DIE BÜHNE DER WELT: die Leuchten der Welt sind rgb ≥ 0 auf der waagrechten Karte, nie " + JSON.stringify(l));
            leuchten = l ? [...l] : null;
            B.leuchten = B.wort.leuchten = leuchten;
            if (E) B.raum(B.raumAmAuge == null ? null : B.raumAmAuge, B.raumFeld || 0);
        };
        // DAS HELLSTE MOTIV DER BÜHNE ({ lMax, lOmega } oder null): dieselbe Blende wie in der Welt (`motivAdaption`, Zone VIII) —
        // ohne sie stand die Glut eines Vulkans nachts im Studio weiß, in der Welt glutrot. → true, wenn die Belichtung sich ändert
        let motiv = null;
        B.motivSetzen = (m) => {
            motiv = m && m.lMax > 0 && m.lOmega > 0 ? { lMax: m.lMax, lOmega: m.lOmega } : null;
            const vorher = B.belichtung;
            if (E) B.raum(B.raumAmAuge == null ? null : B.raumAmAuge, B.raumFeld || 0);
            return vorher > 0 && Math.abs(B.belichtung / vorher - 1) > 0.01;
        };
        // DIE LEUCHTEN NACH DEM TAUSCH (studio19 7.12.): das Licht, das aus seinem Wort neu entsteht, misst ab seiner ersten
        // Belichtung mit dem Pool der Welt — bis hier fielen die Leuchten mit dem Satz (`ziel` geleert), die Kamera der Bühne
        // öffnete bis zur nächsten Heimat ohne ihn (Studio bild Zug 328: Belichtung 52 272 statt 38 693)
        if (o.leuchten !== undefined) B.leuchtenSetzen(o.leuchten);
        // DAS AUGE DER SEITE (platz6 A126): eine Bühne, die das Foto einer Seite nachstellt, belichtet wie deren Kamera — ein Faktor
        // über dem Gesetz (die 18-%-Karte der Seite auf ihrem Bild statt auf `zielKarte`), gesetzt von der Wahl, 1 ohne sie; derselbe
        // Schreiber, keine zweite Zeile (three.js r128 Seite: ACESFilmic, Belichtung 1,04, Karte 2,67 → Bild 0,557 ≈ +1,4 EV)
        B.augeMal = 1;
        B.augeSetzen = (mal) => {
            const m = mal > 0 && Number.isFinite(mal) ? mal : 1;
            if (m === B.augeMal) return false;
            B.augeMal = m;
            return B.raum(B.raumAmAuge == null ? null : B.raumAmAuge, B.raumFeld || 0);
        };
        // DIE FERNE DER SEITE: ihr Bild (linear, je Kanal) steht hinter dem Grund unter der Belichtung von jetzt wieder als dasselbe Bild
        // — die Leuchtdichte ist die Kurve rückwärts ÷ k (`tonKurveZurueck`), nachgeführt vom EINEN Schreiber der Belichtung; null nimmt sie
        B.ferneBild = null;
        const ferneTragen = () => {
            const U = kuppel.userData.ferne;
            U.ferneAn.value = B.ferneBild && B.belichtung > 0 ? 1 : 0;
            if (U.ferneAn.value) U.ferne.value.setRGB(...B.ferneBild.map((v) => tonKurveZurueck(v) / B.belichtung));
        };
        B.ferneSetzen = (bild) => {
            B.ferneBild = Array.isArray(bild) && bild.length === 3 && bild.every((v) => v >= 0 && v <= 1) ? bild.slice() : null;
            ferneTragen();
        };
        B.raum = (D, feld = 0) => {
            const vorher = B.belichtung;
            // VOR DER ERSTEN LESUNG DER TAFEL (der Bau, das Erbe der Puffer) misst der Messer nichts: die Belichtung der Kamera bleibt
            // (im Erbe die des Texts davor, sonst keine), nur der Raum am Auge reist zur Lesung
            if (E == null) return (B.raumAmAuge = D == null ? null : D), (B.raumFeld = feld), false;
            const r = derStunde({ leuchten, motiv, raum: D == null ? null : { D, feld } });
            B.belichtung = R.toneMappingExposure = r.k * B.augeMal;
            ferneTragen();
            B.la = r.la;
            B.raumAmAuge = D == null ? null : D;
            B.raumFeld = feld;
            return B.belichtung !== vorher;
        };
        // DIE ÖRTLICHE ADAPTION DER BÜHNE (studio11 7.12., der Weg der Welt `_belichtungAusLicht` → `_ortLesung`): dasselbe Gesetz an
        // der Lesung ohne und mit den Leuchten der Welt (`belichtungOrt`, `n` Stützstellen) — die Kette des Wirts sieht jeden Fleck
        // mit der Blende seiner eigenen Lesung dazwischen; ohne Leuchten null (jedes Pixel bei der Blende des Messers)
        B.ort = (n) => (leuchten && E ? belichtungOrt(E, mitLeuchten(E), (x) => belichtung(x, A.belichtung, J.s[1]), n) : null);
        // DIE SONNE IM RAUM (die Zahlen des Wirts `_raumSonneTakt(q, s, g)`): q das Licht der Sonne senkrecht zu ihr gegen den
        // Himmel auf der waagrechten Karte, s die Richtung zu ihr (im Rahmen des Werks), g der Boden der Atmosphäre vor der
        // Öffnung gegen den Himmel (seine Bestrahlung: die Albedo `ATMO_BODEN` unter Himmel und Sonne der Tafel)
        B.raumSonne = () => {
            const [Eh, Es] = B.bestrahlung;
            const q = hi > 0 ? (lumaVon([sonne.color.r, sonne.color.g, sonne.color.b]) * sonne.intensity) / hi : 0;
            const g = hi > 0 ? Math.min(2, lumaVon(ATMO_BODEN.map((a, c) => a * (Eh[c] + Es[c]))) / hi) : 0;
            return { q, s: B.richtung, g };
        };
        const tafelSteht = Promise.all([mediumGanz.then(tafelLesen), ankerSteht]).then(([werte, ankerKlar]) => {
            A.anker = ankerKlar == null ? tafelAnker(werte, W) : ankerKlar;
            A.belichtung = belichtungAnker(G, AR, A.anker);
            belichten();
            return B;
        });
        // DAS LICHT FOLGT DER WELT (studio7 7.12., Schöpfer: „das Studio liest das Licht der Welt LAUFEND als f(Uhr, Ort, Wetter)“;
        // Band: Unreal Engine 5 Sky Atmosphere rechnet Himmel, Sky Light und Belichtung jedes Bild aus Sonnenstand und Medium,
        // Hillaire 2020 — die Himmels-Sicht 192 × 108 je Bild unter 1 ms): eine neue Stunde, ein neues Wetter, eine neue Bahn oder
        // ein neuer Himmel der Welt gehen in DIESELBEN Tafeln, Ziele, Knoten und Programme — die Uniforms der Stunde, die Himmels-
        // Sicht, ihr Equirekt, die Umgebung (PMREM in ihr Ziel), die Himmels-Tafel und der Wurf; Durchlass, Ψ_ms und Bestrahlung nur
        // mit einem neuen Medium (zurückgelesen, die Belichtung folgt ihr). Die Bühne zeichnet weiter, kein Programm baut neu.
        // DIE HEIMAT SETZT WERTE, DER TAKT ZEICHNET (studio9 7.12.; Band: Unreal Engine 5 Sky Light „Real Time Capture“ verteilt
        // die Erfassung über mehrere Bilder, Time Slicing): `lichtSetzen` und `himmelSetzen` schreiben nur die Uniforms der Stunde
        // und des Himmels und legen einen Auftrag; der Takt der Bühne (`B.takt`, je Bild des Renderers, auch wenn sie nicht zeichnet)
        // zieht ihn in Schritten nach — je Bild EIN Teil: das Medium (nur bei neuem Wetter, mit seiner Lesung), die Sicht, die
        // Umgebung, die Tafel in `HIMMEL_STREIFEN` Streifen, zuletzt der Wurf mit seiner Lesung; dann die Belichtung. Bis hier zeichnete
        // jede Heimat (≈ 19 s) Sicht, Equirekt, PMREM, die ganze Tafel und den Wurf in EINEM Zug auf DERSELBEN GPU wie die Welt.
        // Ein neuer Auftrag vor dem Ende nimmt die Wartenden mit und beginnt beim frühesten Teil, den er ändert.
        // → die Zusage des Lichts (Belichtung und Wurf liegen)
        let zJetzt = o.himmel;
        B.hKm = hKm;
        // → die Zusage des Lichts in der Höhe `h` (km): Uniform, Licht der Stunde (Sonne und Durchlass am Auge) und alle Tafeln neu
        B.hoeheSetzen = (h) => {
            if (!(h > 0 && h < 1000)) throw new Error("DIE BÜHNE DER WELT: Augenhöhe " + h + " km trägt keinen Himmel (0 < h < 1000)");
            hKm = B.hKm = h;
            U.hKm.value = h;
            return B.lichtSetzen(J.uhr, zJetzt);
        };
        B.lichtSetzen = (uhr, z) => {
            zJetzt = z;
            J = rechnen(uhr, z);
            lichtUniformen();
            sonneSetzen();
            lichtNachWurf();
            B.bahn = J.bahn;
            B.licht = J.L;
            B.uhr = B.wort.uhr = J.uhr;
            B.achse = J.achse;
            B.nacht = J.nacht;
            B.sonneY = J.s[1];
            himmelWerte(z);
            // DIE BLENDE GILT IM ERSTEN BILD DER STUNDE (licht1 8.12.): sie ist eine Funktion der Uhr auf der Tafel des Mediums, die
            // steht — bis hier setzte erst das Ende des Auftrags sie (nach Sicht, Umgebung, Tafel-Streifen und Wurf): die Fahrt der Uhr im
            // Studio bild zeigte die Dämmerung um 4 h und 22 h unter der Blende der Stunde davor rosa ausgebrannt
            if (A.tafel) belichten();
            return lichtAuftrag(0);
        };
        // → die Zusage des Lichts mit der Glocke `rgb` (nur ein Wechsel der Stufe legt einen Auftrag ab der Sicht; sonst null)
        B.glockeSetzen = (rgb) => {
            if (rgb[0] === glocke[0] && rgb[1] === glocke[1] && rgb[2] === glocke[2]) return null;
            glocke = [rgb[0], rgb[1], rgb[2]];
            B.wort.glocke = glocke;
            lichtUniformen();
            return lichtAuftrag(1);
        };
        const SCHRITT_TAFEL = 3; // die Schritte vor den Streifen: Medium · Sicht · Umgebung
        // der Schritt, der einen halben Teil neu zeichnet (der Anker vor allem: er schreibt Durchlass und Ψ_ms mit klarer Luft)
        const schrittVon = (teil) =>
            teil === "anker" ? -1 : teil === "medium" ? 0 : teil === "sicht" ? 1 : teil === "umgebung" ? 2 : teil === "wurf" ? SCHRITT_TAFEL + HIMMEL_STREIFEN : SCHRITT_TAFEL + +teil.slice(5); // prettier-ignore
        let auftrag = null;
        const lichtAuftrag = (ab) => {
            const alt = auftrag;
            auftrag = {
                schritt: alt ? Math.min(ab, alt.schritt) : ab,
                medium: !!(alt && alt.medium) || A.mediumBeta !== J.L.beta || halb.has("medium"),
                lesung: alt ? alt.lesung : null,
                warten: alt ? alt.warten : [],
            };
            return new Promise((ja, nein) => auftrag.warten.push([ja, nein]));
        };
        // → true, wenn der Takt einen Teil zeichnete (das Bild trägt ihn: der Rufer weckt die Bühne); "halb", wenn er nicht ganz
        // zeichnete — derselbe Schritt kommt im nächsten Bild wieder (seine Pipeline steht dann)
        B.takt = () => {
            const a = auftrag;
            if (!a) return false;
            try {
                if (a.schritt === -1 && !halb.has("anker")) a.schritt = 0;
                if (a.schritt === 0 && !a.medium) a.schritt = 1;
                const s = a.schritt++;
                let ganz = true;
                if (s === -1) (ganz = ankerZeichnen()), (a.medium = true); // der Anker schrieb Durchlass und Ψ_ms der klaren Luft
                else if (s === 0) (ganz = mediumZeichnen()) && (a.lesung = tafelLesen());
                else if (s === 1) ganz = sichtZeichnen();
                else if (s === 2) ganz = umgebungNeu();
                else if (s < SCHRITT_TAFEL + HIMMEL_STREIFEN) ganz = tafelZeichnen(s - SCHRITT_TAFEL);
                else {
                    const wurf = wurfZeichnen();
                    if (!(ganz = !halb.has("wurf"))) a.schritt = s;
                    else {
                        auftrag = null;
                        Promise.all([tafelSteht, a.lesung, wurf]).then(
                            () => (belichten(), a.warten.forEach(([ja]) => ja(B))),
                            (e) => a.warten.forEach(([, nein]) => nein(e))
                        );
                    }
                }
                if (!ganz) a.schritt = s;
                return ganz || "halb";
            } catch (e) {
                if (auftrag === a) auftrag = null;
                a.warten.forEach(([, nein]) => nein(e));
                throw e;
            }
        };
        // EIN WERKZEUG GREIFT EIN (der Knopf der Stunde, die Sonde mit `uhr`): der Auftrag ganz in diesem Zug — die laufende Welt
        // (die Heimat) geht nie hier durch; ein halber Teil wartet auf seine Pipeline, nie in einer Schleife (der Takt holt ihn nach)
        B.lichtJetzt = () => {
            while (auftrag && B.takt() !== "halb");
        };
        // DER BAU MIT HALBEN TEILEN: der Takt zeichnet sie ab dem frühesten nach, die Bühne zeichnet bis dahin nicht
        B.halb = halb;
        if (halb.size) lichtAuftrag(Math.min(...[...halb].map(schrittVon)));
        // die Bühne steht mit der Bestrahlung und dem ersten Wurf ihres Himmels — DER NERV DES KALTEN BAUS (studio10 7.12.): die ms des
        // Baus am Stück und bis Tafel und Wurf zurückkamen (`B.kalt`); die Hülle liest ihn neben ihren Stufen
        const kalt = (k) => (x) => ((B.kalt[k] = Math.round(performance.now() - tBau)), x);
        // erbe: „geerbt“ (dieselben Puffer, Knoten und Kuppel), „voll“ (ein Tausch ohne Erbe: der alte Text trug keins, oder die
        // Gestalt der Programm-Knoten wechselte — jedes Programm baut neu, laut), „kalt“ (der erste Bau)
        B.kalt = {
            bau: Math.round(performance.now() - tBau),
            einmal: ganzNerv, // je Teil [gezeichnet, nicht ganz]
            erbe: erbe ? "geerbt" : o.ziel ? "voll: " + (o.erbeGrund || "der alte Text trug kein Erbe") : "kalt",
            // die Puffer, die dieser Bau NEU anlegte (Ziele der Tafeln, Himmels-Tafel, Wurf, PMREM, Knoten, Kuppel) — im Erbe leer
            neu: [
                ...A.angelegt,
                ...[
                    ["himmel-tafel", rtH, erbe && erbe.rtH],
                    ["wolken-wurf", rtW, erbe && erbe.rtW],
                    ["pmrem", pmrem, erbe && erbe.pmrem],
                    ["umgebung", umgebung, erbe && erbe.umgebung],
                    ["knoten", knoten, erbe && erbe.knoten],
                    ["kuppel", kuppel, erbe && erbe.kuppel],
                ]
                    .filter(([, jetzt, alt]) => jetzt !== alt)
                    .map(([n]) => n),
            ],
        };
        B.steht = Promise.all([tafelSteht.then(kalt("tafel")), B.wurfSteht.then(kalt("wurf"))]).then(() => B);
        return B;
    }

    // DIE TREUE DER BÜHNE (studios.K4, w13-buehne-lack): jedes Bild der Bühne fragt vor dem Zeichnen, ob es unter dem Licht der Welt
    // ALLEIN steht — false, solange die Belichtung nicht liegt; ein Licht neben ihrer Sonne, die Sonne oder die Belichtung (samt
    // Tonkurve) neben dem Gesetz, ein Himmel neben ihrem Knoten (Stärke 1, der Himmel als Grund in E0), ein Stoff mit eigener
    // Umgebung (envNode/envMap) bricht LAUT beim Namen, nie still; jedes Mesh zeichnet dabei nach dem Recht der Welt (`stoffRecht`:
    // Wurf-Recht und Durchsicht) (der Sammler jeder Linse, die die Seite fährt, nennt ihn).
    // Bis w12-studio-buehne zeichnete die garage unter drei Lichtern am Blick bei Belichtung 1,04: ihr Lack „glänzte" (iso, Lack-Pixel
    // Luma 92,5, p95/p50 2,11). GEMESSEN 06.11. (swiftshader, garage iso, Lack-Pixel): im Licht der Welt 46,0 / p95/p50 1,14 — ohne
    // die Sonne 30,9 / 1,55 (der Himmels-Spiegel steht, das Licht der Sonne auf Dach und Haube deckt ihn), bei Belichtung 1,04
    // 66,5 / 1,15, ein Chrom-Wagen (Spiegel 1) 80,9: unter dem Licht der Welt erreicht KEIN Stoff am Lack-Blick den Glanz von main —
    // der war das Studio-Licht. Die Welt zeigt denselben Lack (Lack-Kugel 35°/7 m: Welt 45,3, Bühne 48,2, w12-studio-buehne).
    // DIE LEINE DER BÜHNE (wie die Welt, stamm/dirigent-takt.js `_gpuLeineFrei`): jedes gezeichnete Bild meldet die Arbeit davor an die
    // Queue; sind GPU_FRAMES_IM_FLUG Meldungen offen, zeichnet die Bühne nicht (der Aufrufer fragt im nächsten Takt wieder). Ohne sie
    // lief die Garage ihrer GPU beliebig voraus — auf dem CPU-Raster der CI (z259, Linux-swiftshader) stand ihre Schlange 25 s lang,
    // jeder Pipeline-Bau und jedes Lesen wartete dahinter, die Labor-Linse riss in G8 nach 120 s. GEMESSEN (06.11., derselbe Läufer,
    // ubuntu-latest swiftshader): mit der Leine läuft die Labor-Linse in 32 s GRÜN (ohne: Riss nach 120 s), die Portal-Konformanz GRÜN.
    // DIE GESTALT DER PROGRAMM-KNOTEN DER BÜHNE (studio20 7.12., das Erbe der Puffer): der Text dessen, was die Programme der Stoffe
    // und der Kuppel bauen — die Umgebung jedes Stoffs (`BuehnenUmgebung` bis zur Kuppel, in `buehne`), ihr Licht
    // (`umgebungLicht`, `himmelDerStoffe`, `bestrahlungTonKnoten`), der Abgriff der Himmels-Tafel (`himmelTafel`) und die Luft unter
    // der Decke (`luftUnterDecke`). Gleich → der neue Text erbt die Puffer, kein Programm baut neu; anders → voll neu, laut im Nerv
    // (`B.kalt.erbe`). Ehrlich offen: die Leser der Tafeln in `atmoTafeln` (`himmelFarbe` …), die die Luft der Stoffe beim Bau nahm,
    // stehen nicht in ihr — ein Tausch, der nur ihre Abtastung ändert, liest in der Luft bis zum nächsten Neubau die alte
    let _gestalt = null;
    function buehneGestalt() {
        if (_gestalt) return _gestalt;
        const s = String(buehne);
        const [a, b] = [s.indexOf("class BuehnenUmgebung"), s.indexOf("const kuppel = erbe")];
        if (a < 0 || b < a) throw new Error("DIE GESTALT DER BÜHNE: der Knoten der Umgebung und die Kuppel stehen nicht im Text von `buehne`");
        return (_gestalt = [umgebungLicht, himmelDerStoffe, bestrahlungTonKnoten, himmelTafel, luftUnterDecke].map(String).join("\n") + s.slice(a, b));
    }
    function buehneZeichnet(B, szene, R) {
        // DAS LICHT NACH DEM TAUSCH (studio2 7.12., Betrieb 1: „was nicht heiß tauscht, ist eine fehlende Fähigkeit“): das Licht der
        // Bühne goss ein anderer Text von welt-licht — es entsteht aus seinem Wort im Gesetz von jetzt neu, im selben Satz (`ziel`),
        // die Bühne zeichnet, sobald seine Belichtung liegt. Bis hier zeichnete eine Bühne nach dem Tausch weiter unter dem Licht
        // des alten Texts, die neue Treue prüfte es (Studio bild Zug 95: „ein Himmel neben dem Knoten des Gesetzes“). Band: Hot
        // Module Replacement (webpack/Vite) — der Zustand reist über `hot.data` (hier: das Wort), das Gebaute baut der neue Text
        // (webpack Doku „Hot Module Replacement“, `module.hot.dispose(data)` → `module.hot.data`: 1 Satz Zustand je Modul, 0 Neu-Laden)
        if (B && B.gesetz !== buehne) {
            if (!B.wort)
                throw new Error(
                    "DIE BÜHNE DER WELT: ihr Licht goss ein Text von welt-licht vor dem Licht nach dem Tausch (ohne `wort`) — die Seite lädt einmal neu"
                );
            // DAS ERBE DER PUFFER (studio20 7.12.): trägt der alte Text sein Erbe und ist die Gestalt der Programm-Knoten dieselbe,
            // zeichnet der neue in DIESELBEN Puffer (`buehne` → `o.erben`); sonst baut er voll neu, und der Grund steht im Nerv
            const gestalt = B.erbe ? B.erbe.gestalt === buehneGestalt() : false;
            const erben = !!B.erbe && gestalt;
            const erbeGrund = erben ? null : B.erbe ? "die Gestalt der Programm-Knoten wechselte" : "der alte Text trug kein Erbe";
            // FAIL-CLOSED (studio20 7.12.: ein Bau, der warf, NACHDEM `buehne` den Satz geleert hatte, ließ das Studio bild ohne Tafeln
            // und ohne Wort zurück — jedes Bild brach an der Luft, kein Tausch erreichte es mehr): wirft der neue Bau, steht der alte
            // Satz wieder, und der Abschied des alten Lichts fällt erst nach dem gelungenen Bau
            const [vorher, abschied] = [Object.assign({}, B), B.abschied];
            try {
                buehne(Object.assign({}, B.wort, { ziel: B, erben, erbeGrund }));
            } catch (e) {
                for (const k of Object.keys(B)) delete B[k];
                Object.assign(B, vorher);
                if (vorher.knoten) szene.environmentNode = vorher.knoten;
                throw e;
            }
            if (abschied) abschied(erben);
            // im Erbe steht das Licht schon: die Bühne zeichnet in DIESEM Bild weiter (die Belichtung reist, die Tafeln tragen den
            // Inhalt von eben, bis die neuen Pässe ganz zeichnen)
            if (!erben) return false;
        }
        // EIN HALBES LICHT ZEICHNET NICHT (studio18 7.12., `B.halb`): ein Teil, dessen Tafel an einer Pipeline im Bau vorbeizeichnete,
        // zeichnet hier neu — auch das erste Bild eines Baus fragt nur dieses Tor (der verdeckte Reiter gibt keinen Takt). IM ERBE
        // trägt das Ziel eines halben Teils den ganzen Inhalt des Texts davor (dieselben Puffer): die Bühne zeichnet weiter
        if (B && B.halb && B.halb.size) {
            B.takt();
            if (!B.erbt) return false;
        }
        if (!B || B.belichtung == null) return false;
        const q = R.backend && R.backend.device ? R.backend.device.queue : null;
        if (q && B.imFlug >= GPU_FRAMES_IM_FLUG) return false;
        const fremd = new Set();
        let sonne = false;
        szene.traverse((o) => {
            // A126: ein Nebenlicht der WAHL ist ein Bruchteil der Sonne (ASC Lighting ratio, Führung:Füllung ≥ 1:1), nie ein eigenes Licht —
            // seine Stärke schreibt HIER die Sonne des Bilds (platz6 A138: die Hülle schrieb sie vor dem Wurf aus der klaren Sonne, aufzug
            // „wahl fill" 2,375 über der Sonne 0,05 unter der Wolke — die Bühne zeichnete kein Bild)
            const anteil = o.isLight && o.userData.wahl ? o.userData.wahl.anteil : NaN;
            if (B.sonne && anteil >= 0 && anteil <= 1) o.intensity = B.sonne.intensity * anteil;
            const wahlLicht = o.isLight && o.userData.wahl && B.sonne && o.intensity <= B.sonne.intensity;
            if (o === B.sonne) sonne = true;
            else if (o.isLight && !wahlLicht)
                fremd.add(`ein Licht ${o.type} „${o.name}"${o.userData.wahl ? ` ${+o.intensity.toFixed(3)} über der Sonne ${B.sonne ? +B.sonne.intensity.toFixed(3) : "-"} (Anteil ${o.userData.wahl.anteil})` : ""}`);
            for (const m of [o.material].flat())
                if (m && (m.envNode || m.envMap)) fremd.add(`eine eigene Umgebung am Stoff „${m.name || m.type}"`);
            stoffRecht(o);
        });
        if (!sonne || B.sonne.intensity !== B.staerke) fremd.add(`die Sonne ${B.sonne.intensity} statt ${B.staerke}`);
        if (R.toneMappingExposure !== B.belichtung || R.toneMapping !== globalThis.THREE[BELICHTUNG.kurve])
            fremd.add(`die Belichtung ${R.toneMappingExposure} statt ${B.belichtung}`);
        if (
            szene.environmentNode !== B.knoten ||
            szene.environmentIntensity !== 1 ||
            szene.backgroundNode !== null ||
            szene.background !== null ||
            !B.kuppel ||
            B.kuppel.parent !== szene
        )
            fremd.add("ein Himmel neben dem Knoten des Gesetzes");
        // DIE KURVE IM BILD, DAS SIE BRAUCHT (studio1 7.12.): die Bühne setzt in jedem Bild die Kurve des Texts, der sie zeichnet, und
        // die Stufen aus der Leuchtdichte ihres Auges (`B.la`, licht7: nicht mehr aus der Sonnenhöhe) — nach einem Tausch von welt-licht stand der neue Abschluss bei 0 Stufen, die Bühne
        // brach (Studio bild Zug 78: „die Stufen hinter dem Fuß 0 statt −2,15“) oder trug die Kurve des alten Texts
        // eine neue Kurve gießt die Ausgabe der Post-Kette neu (`kurveNeu`: der Wirt der Bühne liest es, wie die Welt `_dayNightApplyBelichtung`)
        if (tonKurveSetzen(R, globalThis.THREE)) B.kurveNeu = true;
        B.tonStufen = tonStufenSetzen(B.la);
        if (fremd.size)
            throw new Error(`DIE BÜHNE DER WELT zeichnet unter dem Licht der Welt allein: ${[...fremd].join(" · ")}`);
        if (q) {
            B.imFlug++;
            const los = () => B.imFlug--;
            q.onSubmittedWorkDone().then(los, los);
        }
        return true;
    }

    // ═══════════════════════════════════════ DER KOSMOS (kosmos-umfang) ═══════════════════════════════════════
    // DIE WELT IST EINE FUNKTION IHRER SAAT — auch über dem Himmel. `kosmos(saat, heim)` → die Heim-Galaxie, eine Scheibe aus Sternen
    // nach den Raumdichten der Sonnenumgebung (`KOSMOS.klassen`); `kosmosStern(K, i)` → der Stern i (Ort in der Galaxie in pc,
    // Klasse, absolute Größe, Lichtwechsel); `kosmosSystem(K, i)` → sein System (Planeten auf Kepler-Bahnen, Monde, Ringe);
    // `kosmosHimmel(K)` → was das bloße Auge vom Heim-Planeten aus sieht; `kosmosZeit(K, t)` → Lichtwechsel und Planeten am Tag t.
    // NICHTS ist gespeichert: die Zahl der Sterne ist der Bereich des Index. Je Klasse teilt EIN Binomial-Baum die Sterne über die
    // Galaxie — jeder Knoten teilt seine Zahl auf zwei Hälften nach dem Gewicht der Dichte, gewürfelt aus Saat und Pfad —, und der
    // Stern i der Index-Sicht ist DERSELBE wie der Punkt am Himmel (die Orts-Sicht steigt nur in die Knoten in Sichtweite).
    // Bis kosmos-umfang würfelte der Himmel 2 800 Punkte gleichverteilt auf eine Kuppel von 480 m (Mulberry32 aus der Saat) und drei
    // feste Wandelsterne: kein Stern hatte einen Ort, kein Planet eine Bahn, keine Galaxie eine Ebene.
    // Determinismus: Zufall nur über Ganzzahl-Hashes (Math.imul), die Gleitkomma-Funktionen sind die der Engine (V8: dieselben Bits
    // auf jedem Gerät derselben Version) — dieselbe Saat gibt byte-gleich denselben Kosmos.
    // `KM` = Math als Bindung des Moduls: im Faden-Kontext (node vm, `fadenScope`) ist jeder Griff an den globalen `Math` ein Abfang
    // des Kontexts — der Himmel kostete so 233 statt 63 ms (spike kosmos-umfang, anazh-realm-seed).
    const KM = Math;
    const KOSMOS = Object.freeze({
        // die schwächste Größe im Feld: die Grenzgröße der tiefen Nacht (`GRENZGROESSE`, −18° → +6) plus die halbe Klasse, um die
        // der Stern-Knoten der Welt unter seiner Grenze noch leuchtet (`_buildStarField`: die Schwelle ½ Klasse unter der Grenze)
        feldGrenze: GRENZGROESSE[GRENZGROESSE.length - 1][1] + 0.5,
        // die Beleuchtungsstärke eines Sterns der Größenklasse 0 am Auge in lx (die photometrische Skala der visuellen Größenklasse:
        // m = −2,5 · log10(E) − 13,98) — das Licht jedes Punkts des Felds UND des Bands (bis stern-bild `HIMMEL.sternLx0` im Stamm)
        sternLx0: 2.54e-6,
        blatt: 8, // ein Knoten mit höchstens so vielen Sternen ist ein Blatt (die Sterne liegen gleichverteilt in seiner Zelle)
        // DIE STUFE DER GRÖSSE: je Klasse teilt sich der Bereich in Stufen von höchstens so viel mag, jede ein eigener Baum mit eigener
        // Sichtweite (die schwache Stufe einer Klasse sieht man nur nah — der Himmel steigt nie in Kästen, deren hellster möglicher
        // Stern unter der Grenze bleibt)
        stufeMag: 0.5,
        // die Scheibe: Skalenlänge (pc) und Sternzahl (log10) aus der Saat; die Dichte am Heim-Ort relativ zur Tafel
        scheibe: Object.freeze({ hR: [2000, 3500], log10N: [10.5, 11.5], heimDichte: [0.7, 1.4], heimZ: 20 }),
        // DER STAUB: Auslöschung in der Ebene je pc und seine Skalenhöhe (V-Band; 1 mag/kpc, 100 pc — gesetzt, Lehrbuch-Wert)
        staub: Object.freeze({ magJePc: 0.001, hoehePc: 100 }),
        // DAS BAND HAT EINEN BAUCH, WOLKEN UND RISSE (sterne1, Karte 2 planet.kosmos.sternhimmel S3 — Form folgt Funktion: das Band ist
        // die Scheibe von innen, ihr Zentrum ist hell, der Staub vor ihr schneidet Lücken). Gesetzt, aus dem Gedächtnis, ungeprüft:
        // DER BAUCH der Galaxie — ein gaußsches Ellipsoid um die Mitte: Anteil am Licht B/T (Sb–Sc 0,15–0,35; Milchstraße ≈ 0,3,
        // Bland-Hawthorn & Gerhard 2016, ARA&A 54, 529), Breite σ in Skalenlängen der Scheibe (Milchstraße ≈ 0,7 kpc ÷ 2,6 kpc), die
        // Senkrechte gestaucht (der kastenförmige Bauch, q ≈ 0,5–0,7), das Licht alter Riesen (K III, 4 500 K).
        bauch: Object.freeze({ anteil: [0.15, 0.35], sigmaHR: [0.22, 0.3], q: [0.5, 0.7], kelvin: 4500 }),
        // DIE NAHEN DUNKELWOLKEN (der Große Riss: Aquila-Riss ≈ 200–250 pc, Ophiuchus ≈ 130 pc, Kohlensack ≈ 180 pc; Zucker u. a. 2019,
        // ApJ 879, 125): eine Schicht im Abstand D mit der Höhe des Staubs (`staub.hoehePc`), ihre Fäden aus Rauschen der Saat in der
        // Richtung (Fäden längs der Ebene gestreckt), die dichtesten mit τ0 (V: 1,6–3,3 mag). Sie liegen vor fast allem ungelösten Licht
        // (die hellen Klassen beginnen erst jenseits `s0` ≈ 0,5–1 kpc) — ihr Durchlass e^(−τ) dämpft Scheibe und Bauch.
        risse: Object.freeze({ tau0: [1.5, 3.0], abstandPc: [300, 700], frequenz: 7, streckung: 2.2, schwelle: 0.05 }),
        // DIE STERNWOLKEN (Scutum, Sagittarius, Cygnus): das Licht der Scheibe klumpt in Armen und Assoziationen — ein milder Faktor
        // 1 ± amp aus Rauschen der Saat (größer als die Risse)
        sternwolken: Object.freeze({ amp: 0.35, frequenz: 3.5 }),
        // DIE KLASSEN: Raumdichte am Heim-Ort (pc⁻³), Skalenhöhe (pc), absolute Größe M_V von–bis, T_eff (K), Masse (M☉), Lichtwechsel
        // [Art, Anteil, Periode d von–bis, Amplitude mag von–bis]. Gesetzt nach den Raumdichten der Sonnenumgebung (Allen,
        // Astrophysical Quantities, aus dem Gedächtnis, ungeprüft); die Bedeckung (`bedeckung`) trägt jede Klasse.
        klassen: Object.freeze(
            [
                ["O V", 2e-8, 50, -6, -4.5, 35000, 30, []],
                ["B V früh", 1.5e-5, 60, -4.5, -1.5, 20000, 9, []],
                ["B V spät", 8.5e-5, 70, -1.5, 0.5, 13000, 3.5, []],
                ["A V", 5e-4, 120, 0.5, 2.5, 8500, 2, []],
                ["F V", 2.5e-3, 190, 2.5, 4.2, 6600, 1.3, []],
                ["G V", 6.3e-3, 300, 4.2, 5.8, 5700, 0.95, []],
                ["K V", 1e-2, 330, 5.8, 8.8, 4400, 0.7, []],
                ["M V", 5e-2, 350, 8.8, 16, 3200, 0.3, []],
                ["G/K III", 2.4e-4, 300, -0.5, 1.5, 4700, 1.5, []],
                [
                    "M III",
                    1.2e-5,
                    300,
                    -2,
                    -0.5,
                    3500,
                    1.4,
                    [
                    ["halbregelmaessig", 0.4, 40, 200, 0.2, 1.2],
                    ["mira", 0.06, 150, 500, 2.5, 6],
                ],
                ],
                ["Überriesen", 1e-7, 60, -8, -5, 9000, 15, [["cepheide", 0.15, 3, 45, 0.4, 1.2]]],
                ["Weiße Zwerge", 5e-3, 300, 11, 16, 10000, 0.6, []],
            ].map(([name, n, hz, Mlo, Mhi, T, masse, wechsel]) =>
                Object.freeze({ name, n, hz, M: Object.freeze([Mlo, Mhi]), T, masse, wechsel: Object.freeze(wechsel) })
            )
        ),
        bedeckung: Object.freeze(["bedeckung", 0.01, 1, 12, 0.2, 1.5]),
        // DAS SYSTEM: Planeten innen/außen um den Anker, Abstand der Bahnen als Perioden-Verhältnis, die Schneegrenze (AE · √L)
        // DIE STABILITÄT (saaten-sitzung, Karte 2 planet.kosmos.systeme#2): Nachbarn stehen mindestens `hillMin` gegenseitige Hill-Radien
        // auseinander — darunter streuen sie einander binnen 10⁹ Umläufen (Chambers, Wetherill & Boss 1996, Icarus 119:261: log t wächst
        // linear mit Δ, Δ ≈ 10 für ≈ 10⁹ Umläufe; Kepler-Mehrfachsysteme liegen bei Δ ≳ 10, Pu & Wu 2015, ApJ 807:44). `erdeMasse` die
        // Masse der Erde in Sonnenmassen (die Massen der Planeten stehen in Erdmassen).
        system: Object.freeze({ innen: [0, 3], aussen: [2, 7], verhaeltnis: [1.35, 2.65], schnee: 2.7, aMin: 0.03, aMax: 60, hillMin: 10, erdeMasse: 3.003e-6 }), // prettier-ignore
        // DER MOND DER HEIMAT (Karte 2 planet.kosmos.systeme#1): der Körper der Heimat ist der der Erde (planet-core `PLANET_ERDE`),
        // sein Mond der der Erde — die Halbachse 384 400 km und die siderische Periode 27,3217 d (NASA NSSDC, Moon Fact Sheet; die
        // synodische folgt aus dem Jahr: 1/(1/27,3217 − 1/365) = 29,53 d); Exzentrizität und Neigung zur Ekliptik aus dem Samen in
        // der Spanne, in der die Störung der Sonne die wahre Bahn schwingen lässt (e 0,026 … 0,077 um 0,0549, i 4,99° … 5,30° um
        // 5,145°, Orbit of the Moon); Knoten, Perizentrum und mittlere Anomalie gleichverteilt. Kepler, ohne den Lauf der Knoten.
        mond: Object.freeze({ aKm: 384400, P: 27.3217, e: Object.freeze([0.026, 0.077]), inklGrad: Object.freeze([4.99, 5.3]) }),
        // DER RING EINES RIESEN (stern-ring): sein Licht nach dem Gesetz des Saturn (Meeus, Astronomical Algorithms, 2. Aufl., Kap. 41:
        // m = … − 2,60·sin|B| + 1,25·sin²B, B die Breite des Betrachters über der Ebene des Rings) — der offene Ring hebt den Saturn um bis
        // zu 0,9 Größenklassen, auf der Kante (B = 0) trägt er nichts. Der Pol der Ebene steht um `neigungGrad` gegen den Pol der Bahn
        // (Jupiter 3,1°, Saturn 26,7°, Neptun 28,3°; NASA NSSDC, Planetary Fact Sheet); sein Anteil am Licht des Saturn-Rings (`licht`,
        // 1 = Saturn) quadratisch zum Schwachen gewürfelt — die schmalen dunklen Ringe Jupiters und der Eisriesen tragen fast nichts.
        // Bis stern-ring war `ring` ein gewürfeltes Wort ohne Leser: kein Licht, kein Bild.
        ring: Object.freeze({ neigungGrad: Object.freeze([0, 30]), licht: Object.freeze([0.02, 1]), sinB: 2.6, sin2B: 1.25 }),
        // DER TON EINES PLANETEN am Himmel (die Farben der drei Wandelsterne bis kosmos-umfang): Fels zwischen rostig (Albedo 0,1,
        // nackter Stein) und weißgelb (Albedo 0,5, Wolkendecke), Gasriese cremeweiß, Eisriese blassblau
        planetTon: Object.freeze({
            fels: Object.freeze([Object.freeze([1.0, 0.66, 0.46]), Object.freeze([1.0, 0.97, 0.88])]),
            gasriese: Object.freeze([1.0, 0.94, 0.82]),
            eisriese: Object.freeze([0.8, 0.9, 1.0]),
        }),
        // der Heim-Stern ist der sonnengleiche Stern der Funktion (G V, M_V 4,83 ± 0,1) nächst dem Heim-Ort der Saat
        heimStern: Object.freeze({ klasse: 5, M: 4.83, toleranz: 0.1 }),
    });
    const KOSMOS_ERDRADIUS_KM = 6371;
    const KOSMOS_AE_KM = 149597870.7; // die astronomische Einheit (IAU 2012, Resolution B2)
    // ganzzahliger Hash (32 bit) aus vier Zahlen, und der gleichverteilte Wurf in (0, 1)
    function kHash(a, b, c, d) {
        let h = KM.imul((a ^ 0x9e3779b9) >>> 0, 0x85ebca6b);
        h = KM.imul(h ^ (h >>> 13) ^ b, 0xc2b2ae35);
        h = KM.imul(h ^ (h >>> 16) ^ c, 0x27d4eb2f);
        h = KM.imul(h ^ (h >>> 15) ^ d, 0x165667b1);
        h ^= h >>> 16;
        h = KM.imul(h, 0x85ebca6b);
        h ^= h >>> 13;
        h = KM.imul(h, 0xc2b2ae35);
        h ^= h >>> 16;
        return h >>> 0;
    }
    const kU = (a, b, c, d) => (kHash(a, b, c, d) + 0.5) / 4294967296;
    function kSaat(saat) {
        let h = 0x811c9dc5;
        const s = String(saat);
        for (let i = 0; i < s.length; i++) h = KM.imul(h ^ s.charCodeAt(i), 0x01000193);
        return h >>> 0;
    }
    // ∫ exp(−|z|/h) dz von z0 bis z1
    function kIz(z0, z1, h) {
        const F = (z) => (z >= 0 ? h * (1 - KM.exp(-z / h)) : -h * (1 - KM.exp(z / h)));
        return F(z1) - F(z0);
    }
    // ∫∫ exp(−√(x² + y²)/hR) dx dy über das Rechteck: Gauß 2×2 je Zelle ≤ hR (größere Zellen teilen sich)
    const KG = 0.5 / KM.sqrt(3);
    function kIxy(x0, x1, y0, y1, hR) {
        const dx = x1 - x0,
            dy = y1 - y0;
        if (dx > hR || dy > hR) {
            const xm = dx > hR ? (x0 + x1) / 2 : x1,
                ym = dy > hR ? (y0 + y1) / 2 : y1;
            let s = kIxy(x0, xm, y0, ym, hR);
            if (xm < x1) s += kIxy(xm, x1, y0, ym, hR);
            if (ym < y1) s += kIxy(x0, xm, ym, y1, hR);
            if (xm < x1 && ym < y1) s += kIxy(xm, x1, ym, y1, hR);
            return s;
        }
        const cx = (x0 + x1) / 2,
            cy = (y0 + y1) / 2,
            ax = dx * KG,
            ay = dy * KG;
        const xa = (cx - ax) * (cx - ax),
            xb = (cx + ax) * (cx + ax),
            ya = (cy - ay) * (cy - ay),
            yb = (cy + ay) * (cy + ay);
        const s =
            KM.exp(-KM.sqrt(xa + ya) / hR) + KM.exp(-KM.sqrt(xa + yb) / hR) + KM.exp(-KM.sqrt(xb + ya) / hR) + KM.exp(-KM.sqrt(xb + yb) / hR);
        return (s * dx * dy) / 4;
    }
    // DER BINOMIAL-WURF (n Sterne, Anteil p der linken Hälfte, zwei Würfe): klein exakt über die Verteilung, groß über die Normale,
    // dünn (Erwartung < 20 auf einer Seite) über Poisson — immer in [0, n]
    function kBinom(n, p, u1, u2) {
        if (n <= 0 || !(p > 0)) return 0;
        if (p >= 1) return n;
        if (n < 40) {
            const q = 1 - p;
            let pk = KM.pow(q, n),
                c = pk,
                k = 0;
            while (u1 > c && k < n) {
                k++;
                pk *= ((n - k + 1) / k) * (p / q);
                c += pk;
            }
            return k;
        }
        const m = n * p;
        if (m < 20 || n - m < 20) {
            const links = m < 20,
                lam = links ? m : n - m;
            let pk = KM.exp(-lam),
                c = pk,
                k = 0;
            while (u1 > c && k < n) {
                k++;
                pk *= lam / k;
                c += pk;
            }
            return links ? k : n - k;
        }
        const z = KM.sqrt(-2 * KM.log(u1)) * KM.cos(2 * KM.PI * u2);
        return KM.max(0, KM.min(n, KM.round(m + KM.sqrt(m * (1 - p)) * z)));
    }
    // die Drehung aus drei Würfen (Shoemake: gleichverteilt über alle Drehungen) als 3×3-Matrix (Zeilen)
    function kDrehung(u1, u2, u3) {
        const a = KM.sqrt(1 - u1),
            b = KM.sqrt(u1);
        const x = a * KM.sin(2 * KM.PI * u2),
            y = a * KM.cos(2 * KM.PI * u2),
            z = b * KM.sin(2 * KM.PI * u3),
            w = b * KM.cos(2 * KM.PI * u3);
        return [
            1 - 2 * (y * y + z * z),
            2 * (x * y - z * w),
            2 * (x * z + y * w),
            2 * (x * y + z * w),
            1 - 2 * (x * x + z * z),
            2 * (y * z - x * w),
            2 * (x * z - y * w),
            2 * (y * z + x * w),
            1 - 2 * (x * x + y * y),
        ];
    }
    const KOSMOS_MEMO = new Map();
    // DIE GALAXIE DER SAAT: Skalenlänge, Sternzahl, Dichte am Heim-Ort → der Heim-Radius R0 (die Scheibe trägt dort genau die
    // gewürfelte Dichte: N = Σ_c n_c · 2h_z,c · 2π hR² · e^(R0/hR)); je Stufe (Klasse × Größen-Stufe, `stufeMag`) ihre Zahl (größter
    // Rest, Σ = N) und ihr Index-Bereich. `heim` = der Körper des Heim-Planeten, den die Welt trägt ({ jahrTage }, das Jahr des
    // Ort-Gesetzes).
    function kosmos(saat, heim) {
        if (typeof saat !== "string" || !saat) throw new Error("kosmos: die Saat fehlt");
        if (!heim || !(heim.jahrTage > 0)) throw new Error("kosmos: der Körper des Heim-Planeten fehlt (jahrTage)");
        const schluessel = saat + "|" + heim.jahrTage;
        if (KOSMOS_MEMO.has(schluessel)) return KOSMOS_MEMO.get(schluessel);
        const s = kSaat(saat),
            S = KOSMOS.scheibe,
            KL = KOSMOS.klassen;
        const u = (k) => kU(s, 0x6a1a, k, 0);
        const hR = S.hR[0] + (S.hR[1] - S.hR[0]) * u(1);
        const N = KM.round(KM.pow(10, S.log10N[0] + (S.log10N[1] - S.log10N[0]) * u(2)));
        const f = S.heimDichte[0] + (S.heimDichte[1] - S.heimDichte[0]) * u(3);
        const flaeche = KL.reduce((a, c) => a + c.n * f * 2 * c.hz, 0);
        const R0 = hR * KM.log(N / (flaeche * 2 * KM.PI * hR * hR));
        const zHeim = (u(4) - 0.5) * 2 * S.heimZ;
        // die Stufen: je Klasse gleich breite Größen-Stufen (≤ stufeMag), die Zahl der Klasse gleich über ihre Stufen (M gleichverteilt)
        const stufen = [];
        KL.forEach((c, k) => {
            const z = KM.max(1, KM.ceil((c.M[1] - c.M[0]) / KOSMOS.stufeMag - 1e-9));
            for (let q = 0; q < z; q++)
                stufen.push({ k, q, M: [c.M[0] + ((c.M[1] - c.M[0]) * q) / z, c.M[0] + ((c.M[1] - c.M[0]) * (q + 1)) / z], teil: z });
        });
        const roh = stufen.map((S) => (N * KL[S.k].n * 2 * KL[S.k].hz) / (flaeche / f) / S.teil);
        const zahl = roh.map(KM.floor);
        let rest = N - zahl.reduce((a, b) => a + b, 0);
        for (const e of roh.map((r, si) => [r - KM.floor(r), si]).sort((a, b) => b[0] - a[0] || a[1] - b[1]))
            if (rest-- > 0) zahl[e[1]]++;
        let ab = 0;
        for (let si = 0; si < stufen.length; si++) {
            const S = stufen[si];
            Object.assign(S, { zahl: zahl[si], ab, zMax: 12 * KL[S.k].hz });
            ab += zahl[si];
            Object.freeze(S.M);
            Object.freeze(S);
        }
        const B = R0 + 5 * hR;
        const K = {
            saat,
            s,
            heim: { jahrTage: heim.jahrTage },
            galaxie: { hR, R0, zHeim, N, heimDichte: f, kasten: B },
            stufen: Object.freeze(stufen),
            klassen: KL.map((c, k) => {
                const eigen = stufen.filter((S) => S.k === k);
                return { k, zahl: eigen.reduce((a, S) => a + S.zahl, 0), stufen: eigen.map((S) => stufen.indexOf(S)) };
            }),
            zahl: { sterne: N, systeme: N },
            _gewicht: new Map(),
        };
        // der Heim-Stern: der sonnengleiche Stern nächst dem Heim-Ort (wachsender Suchradius; nur die Stufen, die M ± Toleranz tragen)
        const HS = KOSMOS.heimStern;
        let bester = null;
        for (let r = 16; !bester && r <= 4096; r *= 2)
            for (const si of K.klassen[HS.klasse].stufen) {
                const S = stufen[si];
                if (S.M[1] < HS.M - HS.toleranz || S.M[0] > HS.M + HS.toleranz) continue;
                kOrtsSicht(K, si, R0, 0, zHeim, r, (st) => {
                    if (KM.abs(st.M - HS.M) > HS.toleranz) return;
                    const d = KM.hypot(st.x - R0, st.y, st.z - zHeim);
                    if (!bester || d < bester.d || (d === bester.d && st.i < bester.st.i)) bester = { st, d };
                });
            }
        if (!bester) throw new Error("kosmos: kein sonnengleicher Stern binnen 4 kpc um den Heim-Ort (Saat " + saat + ")");
        K.heim.stern = bester.st;
        K.heim.i = bester.st.i;
        // die Ebene des Heim-Systems in der Galaxie (seine Drehung, `kosmosSystem`) — der Rahmen des Felds ist die Ekliptik
        K.heim.system = kosmosSystem(K, bester.st.i);
        if (KOSMOS_MEMO.size >= 4) KOSMOS_MEMO.delete(KOSMOS_MEMO.keys().next().value);
        KOSMOS_MEMO.set(schluessel, K);
        return K;
    }
    // das Gewicht der Fläche eines Kastens (das xy-Integral der Scheibe); Kästen über hR gemerkt je Kosmos an ihren Kanten — die
    // Teilung ist dyadisch aus demselben Kasten, dieselbe Fläche hat in jeder Stufe dieselben Bits
    function kGewichtXY(K, x0, x1, y0, y1) {
        const hR = K.galaxie.hR;
        if (x1 - x0 <= hR && y1 - y0 <= hR) return kIxy(x0, x1, y0, y1, hR);
        const key = x0 + "," + x1 + "," + y0 + "," + y1;
        let w = K._gewicht.get(key);
        if (w === undefined) K._gewicht.set(key, (w = kIxy(x0, x1, y0, y1, hR)));
        return w;
    }
    // DER KNOTEN-SCHRITT der Stufe si: teilt den Kasten an seiner längsten Achse und würfelt die Zahl der linken Hälfte → [nL, Kasten L,
    // Kasten R]. Die Dichte ist ein Produkt (Scheibe × Höhe): beide Hälften teilen das Integral der Achsen, die nicht geteilt werden
    // — der Anteil der linken Hälfte ist das Verhältnis der geteilten Achse allein (z: geschlossen, xy: das Flächen-Integral).
    function kTeile(K, si, b, n, tiefe, lo, hi) {
        const k = K.stufen[si].k;
        const ex = b[1] - b[0],
            ey = b[3] - b[2],
            ez = b[5] - b[4];
        const achse = ex >= ey && ex >= ez ? 0 : ey >= ez ? 2 : 4;
        const m = (b[achse] + b[achse + 1]) / 2;
        const L = b.slice(),
            R = b.slice();
        L[achse + 1] = m;
        R[achse] = m;
        const loR = tiefe < 32 ? (lo | (1 << tiefe)) >>> 0 : lo,
            hiR = tiefe < 32 ? hi : (hi | (1 << (tiefe - 32))) >>> 0;
        let wL, wR;
        if (achse === 4) {
            const h = KOSMOS.klassen[k].hz;
            wL = kIz(L[4], L[5], h);
            wR = kIz(R[4], R[5], h);
        } else {
            wL = kGewichtXY(K, L[0], L[1], L[2], L[3]);
            wR = kGewichtXY(K, R[0], R[1], R[2], R[3]);
        }
        const a = (K.s ^ KM.imul(si + 1, 0x632be5ab) ^ KM.imul(tiefe + 1, 0x9e3779b1)) >>> 0;
        const nL = kBinom(n, wL + wR > 0 ? wL / (wL + wR) : 0.5, kU(a, 1, lo, hi), kU(a, 2, lo, hi));
        return [nL, L, R, loR, hiR];
    }
    // je Klasse die Lichtwechsel samt der Bedeckung, die jede trägt (einmal gebaut statt je Stern)
    const KOSMOS_WECHSEL = KOSMOS.klassen.map((c) => Object.freeze([...c.wechsel, KOSMOS.bedeckung]));
    // DER STERN eines Blatts der Stufe si: Ort gleichverteilt in der Zelle, absolute Größe in der Spanne der Stufe, Lichtwechsel nach
    // Anteil. `sieb(x, y, z, M)` (die Orts-Sicht des Himmels): erst Ort und Größe — fällt der Stern durch, wird der Rest nie gewürfelt
    // (dieselben Würfe, dieselben Bits: der Stern, der das Sieb besteht, ist byte-gleich der der Index-Sicht).
    function kBlattStern(K, si, b, tiefe, lo, hi, j, i, sieb) {
        const S = K.stufen[si],
            k = S.k,
            c = KOSMOS.klassen[k];
        const a = (K.s ^ KM.imul(si + 1, 0x632be5ab) ^ KM.imul(tiefe + 1, 0x9e3779b1) ^ 0x5a5a5a5a) >>> 0;
        const jj = j << 4;
        const x = b[0] + (b[1] - b[0]) * kU(a, jj | 1, lo, hi),
            y = b[2] + (b[3] - b[2]) * kU(a, jj | 2, lo, hi),
            z = b[4] + (b[5] - b[4]) * kU(a, jj | 3, lo, hi),
            M = S.M[0] + (S.M[1] - S.M[0]) * kU(a, jj | 4, lo, hi);
        if (sieb && !sieb(x, y, z, M)) return null;
        const st = {
            klasse: k,
            i,
            x,
            y,
            z,
            M,
            T: c.T * (0.9 + 0.2 * kU(a, jj | 5, lo, hi)),
            masse: c.masse * (0.8 + 0.4 * kU(a, jj | 6, lo, hi)),
            wechsel: null,
        };
        let r = kU(a, jj | 7, lo, hi);
        for (const v of KOSMOS_WECHSEL[k]) {
            if (r < v[1]) {
                st.wechsel = {
                    art: v[0],
                    P: v[2] + (v[3] - v[2]) * kU(a, jj | 8, lo, hi),
                    amp: v[4] + (v[5] - v[4]) * kU(a, jj | 9, lo, hi),
                    phase: kU(a, jj | 10, lo, hi),
                };
                break;
            }
            r -= v[1];
        }
        return st;
    }
    // DIE ORTS-SICHT: jeder Stern der Stufe si binnen r pc um (x, y, z) → fn(stern); steigt nur in Knoten, deren Kasten die Kugel
    // trifft. `sieb` (optional) urteilt am Blatt vor dem vollen Stern (`kBlattStern`).
    function kOrtsSicht(K, si, x, y, z, r, fn, sieb) {
        const KK = K.stufen[si],
            B = K.galaxie.kasten;
        const stapel = [[[-B, B, -B, B, -KK.zMax, KK.zMax], KK.zahl, 0, 0, 0, KK.ab]];
        while (stapel.length) {
            const [b, n, tiefe, lo, hi, ab] = stapel.pop();
            if (n <= 0) continue;
            const dx = KM.max(b[0] - x, 0, x - b[1]),
                dy = KM.max(b[2] - y, 0, y - b[3]),
                dz = KM.max(b[4] - z, 0, z - b[5]);
            if (dx * dx + dy * dy + dz * dz > r * r) continue;
            if (n <= KOSMOS.blatt || tiefe >= 63) {
                for (let j = 0; j < n; j++) {
                    const st = kBlattStern(K, si, b, tiefe, lo, hi, j, ab + j, sieb);
                    if (st) fn(st);
                }
                continue;
            }
            const [nL, L, R, loR, hiR] = kTeile(K, si, b, n, tiefe, lo, hi);
            stapel.push([R, n - nL, tiefe + 1, loR, hiR, ab + nL]);
            stapel.push([L, nL, tiefe + 1, lo, hi, ab]);
        }
    }
    // DIE INDEX-SICHT: der Stern i ∈ [0, K.zahl.sterne) — derselbe Baum, derselbe Wurf, derselbe Stern wie am Himmel
    function kosmosStern(K, i) {
        if (!(i >= 0 && i < K.zahl.sterne) || i !== KM.floor(i))
            throw new Error("kosmosStern: Index " + i + " außerhalb [0, " + K.zahl.sterne + ")");
        // die Stufe: die letzte, deren Bereich bei oder vor i beginnt (eine leere Stufe teilt ihren Anfang mit der nächsten)
        let u = 0,
            o = K.stufen.length - 1;
        while (u < o) {
            const mi = (u + o + 1) >> 1;
            if (K.stufen[mi].ab <= i) u = mi;
            else o = mi - 1;
        }
        const si = u,
            KK = K.stufen[si],
            B = K.galaxie.kasten;
        let b = [-B, B, -B, B, -KK.zMax, KK.zMax],
            n = KK.zahl,
            j = i - KK.ab,
            tiefe = 0,
            lo = 0,
            hi = 0;
        while (n > KOSMOS.blatt && tiefe < 63) {
            const [nL, L, R, loR, hiR] = kTeile(K, si, b, n, tiefe, lo, hi);
            if (j < nL) (b = L), (n = nL);
            else (b = R), (n = n - nL), (j -= nL), (lo = loR), (hi = hiR);
            tiefe++;
        }
        return kBlattStern(K, si, b, tiefe, lo, hi, j, i);
    }
    // die Auslöschung (mag) auf d pc unter der galaktischen Breite mit sin b = sb (Staub-Scheibe am Heim-Ort)
    function kStaub(d, sb) {
        const D = KOSMOS.staub,
            a = KM.abs(sb);
        return a * d < 1e-3 * D.hoehePc ? D.magJePc * d : (D.magJePc * D.hoehePc * (1 - KM.exp((-d * a) / D.hoehePc))) / a;
    }
    // DIE HELLIGKEIT DES LICHTWECHSELS am Tag t (mag über dem Maximum)
    function kWechsel(v, t) {
        let p = t / v.P + v.phase;
        p -= KM.floor(p);
        if (v.art === "bedeckung") {
            const d = KM.abs(p - 0.5),
                w = 0.06;
            return d < w ? v.amp * (1 - (d / w) * (d / w)) : 0;
        }
        // Mira und Cepheide steigen rasch und fallen langsam (40 % der Periode Anstieg), halbregelmäßig als Sinus
        const q = v.art === "halbregelmaessig" ? p : p < 0.6 ? (p / 0.6) * 0.5 : 0.5 + ((p - 0.6) / 0.4) * 0.5;
        return v.amp * 0.5 * (1 - KM.cos(2 * KM.PI * q));
    }
    // DAS SYSTEM DES STERNS i: Planeten um einen Anker (am Heim-Stern der Heim-Planet mit dem Jahr des Ort-Gesetzes), innen und außen
    // im gewürfelten Perioden-Verhältnis; Fels innerhalb der Schneegrenze, außerhalb Gas- und Eisriesen mit Monden und Ringen; die Ebene
    // des Systems in der Galaxie (`ebene`, Zeilen: galaktisch → Ekliptik). Bahnen in AE, Perioden in Tagen, Winkel rad.
    function kosmosSystem(K, i) {
        const st = kosmosStern(K, i),
            SY = KOSMOS.system;
        const lo = i % 4294967296 >>> 0,
            hi = KM.floor(i / 4294967296) >>> 0;
        const a0 = (K.s ^ 0x51ed270b) >>> 0;
        let z = 0;
        const w = () => kU(a0, z++, lo, hi);
        const L = KM.pow(10, -0.4 * (st.M - 4.83));
        const heimat = i === K.heim.i;
        const jahrE = 365.256; // das siderische Jahr der Erde um die Sonne (1 AE, 1 M☉): Kepler P² ∝ a³/M
        const aAnker = heimat ? KM.cbrt(KM.pow(K.heim.jahrTage / jahrE, 2) * st.masse) : (0.5 + 2 * w()) * KM.sqrt(L);
        const nIn = SY.innen[0] + KM.floor(w() * (SY.innen[1] - SY.innen[0] + 1));
        const nAus = SY.aussen[0] + KM.floor(w() * (SY.aussen[1] - SY.aussen[0] + 1));
        const halbachsen = [aAnker];
        for (let k = 0, a = aAnker; k < nIn; k++) {
            a /= KM.pow(SY.verhaeltnis[0] + (SY.verhaeltnis[1] - SY.verhaeltnis[0]) * w(), 2 / 3);
            if (a < SY.aMin) break;
            halbachsen.unshift(a);
        }
        for (let k = 0, a = aAnker; k < nAus; k++) {
            a *= KM.pow(SY.verhaeltnis[0] + (SY.verhaeltnis[1] - SY.verhaeltnis[0]) * w(), 2 / 3);
            if (a > SY.aMax) break;
            halbachsen.push(a);
        }
        const schnee = SY.schnee * KM.sqrt(L);
        const planeten = halbachsen.map((a, j) => {
            const anker = a === aAnker;
            const r = w();
            let art, radius, albedo, masse, monde, ring;
            if (a < schnee || r >= 0.85) {
                art = "fels";
                radius = a < schnee ? 0.35 + 1.4 * w() : 0.2 + 0.8 * w();
                albedo = 0.1 + 0.4 * w();
                masse = KM.pow(radius, 3.7);
                monde = KM.floor(3 * w() * w());
                ring = false;
            } else if (r < 0.55) {
                art = "gasriese";
                radius = 6 + 6 * w();
                albedo = 0.35 + 0.2 * w();
                masse = 30 + 1500 * w() * w();
                monde = 8 + KM.floor(140 * w() * w());
                ring = w() < 0.6;
            } else {
                art = "eisriese";
                radius = 3 + 1.5 * w();
                albedo = 0.3 + 0.2 * w();
                masse = 10 + 10 * w();
                monde = 5 + KM.floor(25 * w());
                ring = w() < 0.6;
            }
            const heimPlanet = heimat && anker;
            return {
                j,
                art,
                heim: heimPlanet,
                a,
                P: K.heim.jahrTage * KM.pow(a / halbachsen[halbachsen.indexOf(aAnker)], 1.5),
                e: (heimPlanet ? 0.03 : 0.12) * w() * w(),
                inkl: heimPlanet ? 0 : ((4 * KM.PI) / 180) * w(),
                knoten: 2 * KM.PI * w(),
                peri: 2 * KM.PI * w(),
                M0: 2 * KM.PI * w(),
                radius,
                albedo,
                masse,
                // die Heimat trägt ihren Mond (`mond` unten) — der Wurf der Zahl bleibt, damit jeder Wurf danach seine Zahl hält
                monde: heimPlanet ? KM.max(1, monde) : monde,
                ring,
            };
        });
        // DIE BAHN DER HEIMAT ist die der Erde (`SONNE_LAUF`, Meeus Kap. 25): ihre Exzentrizität und ihr Perihel (heliozentrisch ϖ☉ − π,
        // die Länge im Rahmen des Felds: Knoten + Perizentrum) — dieselbe Ellipse, auf der die Sonne der Saison läuft (`sonnenLauf`).
        // Die Würfe oben bleiben (jede Zahl danach hält ihren Wurf); bis sonnenlauf trug die Heimat e = 0,03·u² und ein freies Perihel.
        for (const p of planeten)
            if (p.heim) {
                const SL = planetKern().SONNE_LAUF;
                p.e = SL.e;
                p.peri = SL.perigaeum - KM.PI - p.knoten;
            }
        const ebene = kDrehung(w(), w(), w());
        // DER MOND DER HEIMAT auf seiner Bahn um sie (`KOSMOS.mond`), gewürfelt NACH der Ebene: jede Zahl davor bleibt bitgleich
        const mond = heimat ? kMond(w) : null;
        // DER RING (`KOSMOS.ring`), gewürfelt NACH dem Mond: jede Zahl davor bleibt bitgleich — der Pol seiner Ebene im Rahmen des Felds
        // (der Pol der Bahnen ist −ŷ, die Länge seines Knotens frei) und sein Anteil am Licht
        const RI = KOSMOS.ring;
        for (const p of planeten) {
            if (!p.ring) continue;
            const th = (RI.neigungGrad[0] + (RI.neigungGrad[1] - RI.neigungGrad[0]) * w()) * (KM.PI / 180);
            const ph = 2 * KM.PI * w();
            p.ringPol = Object.freeze([KM.sin(th) * KM.cos(ph), -KM.cos(th), KM.sin(th) * KM.sin(ph)]);
            p.ringLicht = RI.licht[0] + (RI.licht[1] - RI.licht[0]) * w() * w();
        }
        // DIE STABILITÄT DER BAHNEN (`SY.hillMin`): vom Anker aus (seine Bahn bleibt — die Heimat trägt das Jahr des Ort-Gesetzes)
        // rückt jeder Nachbar so weit, dass er `hillMin` gegenseitige Hill-Radien entfernt steht, außen nach außen, innen nach innen;
        // wer dabei unter `aMin` fiele, ist in den Stern gestürzt und fehlt; ein äußerer Nachbar, den kein Abstand hält (Δ·μ ≥ 2: die
        // Massen zu groß für den Stern), ist ausgeworfen und mit ihm jeder weitere. Kein Wurf ändert sich (die Würfe oben bleiben, die Lage
        // folgt ihnen). Bis hier stand das Gesetz der Abstände allein im Perioden-Verhältnis: 1 000 Saaten, Heim-System stabil 29,7 %,
        // das kleinste Δ 1,64 (zwei Riesen im Verhältnis 1,35).
        // Δ = (a₂ − a₁) / R_H, R_H = ∛((m₁ + m₂) / 3M) · (a₁ + a₂)/2 → a₂ = a₁ · (2 + Δμ) / (2 − Δμ)
        const dmu = (p, q) => SY.hillMin * KM.cbrt(((p.masse + q.masse) * SY.erdeMasse) / (3 * st.masse));
        const ia = planeten.findIndex((p) => p.a === aAnker);
        let aussen = planeten.length;
        for (let j = ia + 1; j < aussen; j++) {
            const x = dmu(planeten[j - 1], planeten[j]);
            if (x >= 2) aussen = j;
            else planeten[j].a = KM.max(planeten[j].a, (planeten[j - 1].a * (2 + x)) / (2 - x));
        }
        let innen = 0;
        for (let j = ia - 1; j >= 0 && !innen; j--) {
            const x = dmu(planeten[j], planeten[j + 1]);
            const aMax = (planeten[j + 1].a * (2 - x)) / (2 + x);
            if (aMax < SY.aMin) innen = j + 1;
            else planeten[j].a = KM.min(planeten[j].a, aMax);
        }
        const stabil = planeten.slice(innen, aussen);
        for (let j = 0; j < stabil.length; j++) {
            stabil[j].j = j;
            stabil[j].P = K.heim.jahrTage * KM.pow(stabil[j].a / aAnker, 1.5);
        }
        return { stern: st, L, masse: st.masse, schnee, planeten: stabil, heim: stabil.findIndex((p) => p.heim), ebene, mond };
    }
    // die Kepler-Elemente des Monds der Heimat (Halbachse in AE, Periode in Tagen, Winkel rad; dieselbe Gestalt wie ein Planet: `kBahn`
    // legt ihn um die Heimat in denselben Rahmen der Ekliptik)
    function kMond(w) {
        const MO = KOSMOS.mond,
            G = KM.PI / 180;
        return Object.freeze({
            a: MO.aKm / KOSMOS_AE_KM,
            P: MO.P,
            e: MO.e[0] + (MO.e[1] - MO.e[0]) * w(),
            inkl: (MO.inklGrad[0] + (MO.inklGrad[1] - MO.inklGrad[0]) * w()) * G,
            knoten: 2 * KM.PI * w(),
            peri: 2 * KM.PI * w(),
            M0: 2 * KM.PI * w(),
        });
    }
    // galaktisch → Rahmen des Felds (die Ekliptik des Heim-Systems, ŷ ihr Pol): die Zeilen der Ebene
    function kInsFeld(E, x, y, z, out, o) {
        out[o] = E[0] * x + E[1] * y + E[2] * z;
        out[o + 1] = E[3] * x + E[4] * y + E[5] * z;
        out[o + 2] = E[6] * x + E[7] * y + E[8] * z;
    }
    // DER HIMMEL DES HEIM-PLANETEN: jeder Stern der Funktion, der im Maximum seines Lichts heller als `feldGrenze` steht — Richtung im
    // Rahmen des Felds, Größe im Maximum (`mag`), Temperatur (`kelvin`, T_eff — seine Farbe ist die des EINEN Planck-Orts, fachwerk
    // `lichtFarbe` über `_lichtLinear`; bis stern-bild trug er einen eigenen milden Ton `kTon`, 3 500 K Luma-normiert (1,06 · 0,98 ·
    // 0,80): 4–8 von 1 000 Punkten getönt), Index; je Stufe nur die Knoten in ihrer Sichtweite (der hellste Stern der
    // Stufe ohne Staub). Gemerkt im Kosmos.
    function kosmosHimmel(K) {
        if (K._himmel) return K._himmel;
        const H = K.heim.stern,
            E = K.heim.system.ebene,
            G = KOSMOS.feldGrenze;
        const dir = [],
            mag = [],
            kelvin = [],
            index = [],
            wechsel = [];
        const t = [0, 0, 0];
        let hell6 = 0;
        // das Sieb am Blatt: Entfernung und Größe aus Ort und M allein (der volle Stern nur für die Punkte des Felds)
        let d = 0,
            m = 0;
        K.stufen.forEach((S, si) => {
            const r = KM.pow(10, (G - S.M[0] + 5) / 5);
            const sieb = (x, y, z, M) => {
                const dx = x - H.x,
                    dy = y - H.y,
                    dz = z - H.z;
                const d2 = dx * dx + dy * dy + dz * dz;
                if (!(d2 > 0) || d2 > r * r) return false;
                const mu = M + 2.5 * KM.log10(d2) - 5; // M + Entfernungsmodul (5 log10(d/10)) — der Staub legt nur zu
                if (mu > G) return false;
                d = KM.sqrt(d2);
                m = mu + kStaub(d, dz / d);
                return m <= G;
            };
            kOrtsSicht(
                K,
                si,
                H.x,
                H.y,
                H.z,
                r,
                (st) => {
                    if (st.i === H.i) return;
                    kInsFeld(E, (st.x - H.x) / d, (st.y - H.y) / d, (st.z - H.z) / d, t, 0);
                    dir.push(t[0], t[1], t[2]);
                    mag.push(m);
                    kelvin.push(st.T);
                    index.push(st.i);
                    if (st.wechsel) wechsel.push([mag.length - 1, st.wechsel]);
                    if (m <= 6) hell6++;
                },
                sieb
            );
        });
        // die Folge des Felds: nach Index (die Orts-Sicht steigt je Klasse in Stapel-Folge — die Folge des Felds ist die des Index)
        const ord = index.map((_, n) => n).sort((a, b) => index[a] - index[b]);
        const um = new Int32Array(ord.length);
        ord.forEach((alt, neu) => (um[alt] = neu));
        const n = ord.length;
        const R = { n, hell6, richtung: new Float32Array(3 * n), mag: new Float32Array(n), kelvin: new Float32Array(n), index: new Float64Array(n) };
        ord.forEach((alt, neu) => {
            for (let q = 0; q < 3; q++) {
                R.richtung[3 * neu + q] = dir[3 * alt + q];
            }
            R.kelvin[neu] = kelvin[alt];
            R.mag[neu] = mag[alt];
            R.index[neu] = index[alt];
        });
        R.wechsel = wechsel.map(([alt, v]) => [um[alt], v]).sort((a, b) => a[0] - b[0]);
        R.hellste = n ? KM.min(...R.mag) : Infinity;
        K._himmel = R;
        return R;
    }
    // die Lage eines Planeten im Heim-System am Tag t (AE, Rahmen der Ekliptik des Heim-Planeten: x Richtung des Knotens 0, ŷ Pol)
    function kBahn(p, t, out) {
        const M = p.M0 + (2 * KM.PI * t) / p.P;
        let E = M;
        for (let k = 0; k < 8; k++) E -= (E - p.e * KM.sin(E) - M) / (1 - p.e * KM.cos(E));
        const xb = p.a * (KM.cos(E) - p.e),
            yb = p.a * KM.sqrt(1 - p.e * p.e) * KM.sin(E);
        const cw = KM.cos(p.peri),
            sw = KM.sin(p.peri),
            cO = KM.cos(p.knoten),
            sO = KM.sin(p.knoten),
            ci = KM.cos(p.inkl),
            si = KM.sin(p.inkl);
        const x1 = xb * cw - yb * sw,
            y1 = xb * sw + yb * cw;
        // in der Ebene der Ekliptik (x, z), der Pol ŷ: um den Knoten geneigt
        out[0] = x1 * cO - y1 * ci * sO;
        out[2] = x1 * sO + y1 * ci * cO;
        out[1] = y1 * si;
    }
    // DIE ZEIT DES HIMMELS am Tag t (Tage seit der Epoche der Saat): die Größe jedes Wechselsterns (`wechselMag`, in der Folge von
    // `himmel.wechsel`) und jeder Planet des Heim-Systems außer der Heimat — Richtung im Rahmen des Felds und scheinbare Größe
    // (H aus Durchmesser und Albedo, Lambert-Phase). `hellste` = der hellste Punkt des Himmels an diesem Tag.
    function kosmosZeit(K, t) {
        const H = kosmosHimmel(K),
            SY = K.heim.system;
        const wechselMag = new Float32Array(H.wechsel.length);
        H.wechsel.forEach(([n, v], q) => (wechselMag[q] = H.mag[n] + kWechsel(v, t)));
        const rH = [0, 0, 0],
            rP = [0, 0, 0];
        kBahn(SY.planeten[SY.heim], t, rH);
        const planeten = [];
        let hellste = H.hellste;
        for (const p of SY.planeten) {
            if (p.heim) continue;
            kBahn(p, t, rP);
            const dx = rP[0] - rH[0],
                dy = rP[1] - rH[1],
                dz = rP[2] - rH[2];
            const D = KM.hypot(dx, dy, dz),
                r = KM.hypot(rP[0], rP[1], rP[2]);
            const cosA = (rP[0] * dx + rP[1] * dy + rP[2] * dz) / (r * D);
            const alpha = KM.acos(KM.max(-1, KM.min(1, cosA)));
            const phase = (KM.sin(alpha) + (KM.PI - alpha) * KM.cos(alpha)) / KM.PI;
            const Hmag = 5 * KM.log10(1329 / (2 * p.radius * KOSMOS_ERDRADIUS_KM * KM.sqrt(p.albedo)));
            const m0 = Hmag + 5 * KM.log10(r * D) - 2.5 * KM.log10(KM.max(phase, 1e-6));
            // DER RING (`KOSMOS.ring`): B die Breite der Heimat über seiner Ebene — sein Licht kommt zur Scheibe hinzu (Saturn-Gesetz, mit
            // seinem Anteil `ringLicht`); ohne Ring bleibt die Größe der Scheibe
            let m = m0,
                ringB = null;
            if (p.ringPol) {
                const s = KM.abs(p.ringPol[0] * dx + p.ringPol[1] * dy + p.ringPol[2] * dz) / D;
                const RI = KOSMOS.ring;
                ringB = KM.asin(s);
                m = m0 - 2.5 * KM.log10(1 + p.ringLicht * (KM.pow(10, 0.4 * (RI.sinB * s - RI.sin2B * s * s)) - 1));
            }
            const PT = KOSMOS.planetTon;
            const q = KM.max(0, KM.min(1, (p.albedo - 0.1) / 0.4));
            const ton = p.art === "fels" ? PT.fels[0].map((v, c) => v + (PT.fels[1][c] - v) * q) : PT[p.art].slice();
            planeten.push({ j: p.j, art: p.art, richtung: [dx / D, dy / D, dz / D], mag: m, ton, abstandAE: D, ringB });
            hellste = KM.min(hellste, m);
        }
        for (let q = 0; q < wechselMag.length; q++) hellste = KM.min(hellste, wechselMag[q]);
        // DER MOND (Karte 2 planet.kosmos.systeme#1): seine Lage um die Heimat (`kBahn`, dieselbe Ekliptik) gegen die Sonne, wie die
        // Heimat sie sieht (−rH) — die Länge im Sinn der Bahnen (x → z) als Abstand zur Sonne (`dLaenge`, −π … π), die Breite zum Pol
        // der Bahnen (ihr Drehimpuls, −ŷ) und der Abstand (km). Der Himmel des Orts stellt ihn an die Sonne, die er zeigt
        // (`sonnenBahn` → `mondRichtung`): die Elongation, also die Phase, ist die der Bahn.
        let mond = null;
        if (SY.mond) {
            const rM = [0, 0, 0];
            kBahn(SY.mond, t, rM);
            const d = KM.hypot(rM[0], rM[1], rM[2]);
            let dl = KM.atan2(rM[2], rM[0]) - KM.atan2(-rH[2], -rH[0]);
            dl -= 2 * KM.PI * KM.round(dl / (2 * KM.PI));
            mond = { dLaenge: dl, breite: KM.asin(-rM[1] / d), abstandKm: d * KOSMOS_AE_KM };
        }
        // DIE SONNE DES FELDS (stern-lage): die Richtung zur Sonne, wie die Heimat sie sieht (−r der Heimat) — der Anker des Felds an der
        // Bahn des Himmels (`feldLage`)
        const rh = KM.hypot(rH[0], rH[1], rH[2]);
        return { t, wechselMag, planeten, hellste, mond, sonne: [-rH[0] / rh, -rH[1] / rh, -rH[2] / rh] };
    }
    // DIE STERNSCHNUPPEN DER NACHT (Karte 2 planet.kosmos.ereignisse#1): der sporadische Staub der Bahn trifft die Luft der Heimat —
    // EIN Gesetz für Zahl, Helligkeit, Höhe und Spur. Bis hier fiel kein Meteor: der Himmel der Nacht stand still.
    // DIE ZAHL: die Stundenrate an der Grenzgröße 6,5 (die ZHR des Hintergrunds) `zhr` ≈ 10 (Ortiz u. a. 2000, ApJ 545:L89; IMO), im
    // Gang des Apex — die Morgenseite der Heimat (6 Uhr) fegt doppelt so viel Staub wie die Abendseite: 10·(1 + ⅓·cos(2π(h − 6)/24)),
    // 6,7 um 18 Uhr · 13,3 um 6 Uhr. Die Helligkeit folgt dem Populationsindex r: je Klasse heller r-mal weniger, N(≤ m) ∝ r^m, r = 3,2
    // (GMN, sporadisch 1.–6.11.2026, n = 13 682: N(≤ −1) ÷ N(≤ −2) = 3,2; Ortiz u. a. 3,4) — an der Grenzgröße G sieht das Auge
    // zhr · r^(G − 6,5) je Stunde (die dunkle Nacht der Tag-Achse, G = 6: × 0,56).
    // DIE SPUR (Global Meteor Network, Vida u. a. 2021, MNRAS 506:5046 — die Bahnen der Daten CC BY 4.0, gezählt, nie kopiert): die Mitte
    // der leuchtenden Bahn steht 75,2 + 0,435·v km hoch (v die Eintritts-Geschwindigkeit, km/s; GMN 18 km/s 83,0 · 65 km/s 103,4), ihr
    // Höhen-Hub Δh = (9,0 + 0,045·v) · e^(0,435·z) km (Median 11,0, p10 6,0, p90 18,3), v aus den vier Bändern der Daten (11–25 · 25–40 ·
    // 40–55 · 55–72 km/s zu 24 · 23 · 12 · 41 %), die Höhe des Radianten sin²e gleichverteilt (der Fluss durch die Fläche ∝ sin e:
    // Median 45°, GMN 46,5°) → die Spur L = Δh ÷ sin e (GMN Median 16,08 km, p25 12,2, p75 22,2 — das Band `spurKm`), die Dauer L ÷ v
    // (GMN Median 0,41 s). Die Mitte der Spur steht im Raumwinkel über 10° gleichverteilt. Die Farbe: das Hauptspektrum der Meteore,
    // 4 000–5 000 K (Borovička 1994) → `kelvin`.
    const METEOR = Object.freeze({
        zhr: 10,
        gang: 1 / 3,
        gipfelStunde: 6,
        r: 3.2,
        grenze0: 6.5,
        hellste: -10,
        vBaender: Object.freeze([
            Object.freeze([11, 25, 0.24]),
            Object.freeze([25, 40, 0.23]),
            Object.freeze([40, 55, 0.12]),
            Object.freeze([55, 72, 0.41]),
        ]),
        mitteKm: Object.freeze([75.2, 0.435]),
        hubKm: Object.freeze([9.0, 0.045]),
        hubStreuung: 0.435,
        sinMitteMin: KM.sin((10 * KM.PI) / 180),
        // das Band der Spur (GMN, sporadisch, n = 13 682): der Median der Bahn-Länge in km, ±30 % (Karte 2 ereignisse#1)
        spurKm: 16.08,
        kelvin: 4500,
        // die Nachwirkung des Auges (Bloch-Gesetz, kritische Dauer ≈ 0,1 s): so lang zieht der Kopf seine Spur im Bild nach
        nachS: 0.1,
        // der Kennwert der Lichtkurve (`meteorLicht`): der Ort des Maximums längs der Bahn, das Mittel der schwachen Meteore (CAMO)
        F: 0.49,
    });
    // die Stundenrate an der Grenzgröße G zur Stunde h des Tags (0–24)
    function meteorRate(h, G) {
        const M = METEOR;
        const zhr = M.zhr * (1 + M.gang * KM.cos((2 * KM.PI * (h - M.gipfelStunde)) / 24));
        return zhr * KM.pow(M.r, G - M.grenze0);
    }
    // DIE LICHTKURVE (Karte 2 planet.kosmos.ereignisse#1, die Spur am Himmel): das Licht über die Bahn x ∈ [0, 1] (Beginn → Ende) als
    // Kurve mit dem Kennwert F (Fleming u. a. 1993: der Ort des Maximums zwischen Beginn und Ende; 0,5 symmetrisch, > 0,5 spät) —
    // I(x) = x^(2F)·(1 − x)^(2(1 − F)), auf das Maximum bei x = F geeicht. Das Band: die schwachen Meteore der Video-Netze sind im
    // Mittel symmetrisch, F = 0,49 (Subasinghe, Campbell-Brown & Stokan 2016, MNRAS 457:1289, CAMO) — der klassische Einzelkörper
    // der Ablation stünde spät bei F ≈ 0,7 (Murray u. a. 1999); die Meteore des Auges bleiben im Mittel der Daten. Bis hier stand
    // 4x(1 − x) von Hand im Zeichner (F = 0,5, ohne Quelle).
    function meteorLicht(x, F = METEOR.F) {
        if (!(x > 0 && x < 1)) return 0;
        const a = 2 * F,
            b = 2 * (1 - F);
        return KM.pow(x / F, a) * KM.pow((1 - x) / (1 - F), b);
    }
    // DIE STRÖME DER SAAT (Karte 2 planet.kosmos.ereignisse#2): ein Strom ist der Staub EINES Kometen, längs seiner Bahn verteilt — die
    // Heimat kreuzt ihn, wo die Bahn des Kometen ihre schneidet (am Knoten). DIE KOMETEN (`kosmosStroeme`): die Mutter-Körper der
    // Ströme, die die Heimat trifft — ihre Zahl Poisson um `zahl` = 9 (IMO Meteor Shower Calendar, die Ströme mit ZHR ≥ 10: Quadrantiden,
    // Lyriden, η-Aquariiden, Südl. δ-Aquariiden, Perseiden, Orioniden, Leoniden, Geminiden, Ursiden), ihre Bahn: e in `e` (Quadrantiden
    // 2003 EH1 0,62 … Halley 0,967, Swift–Tuttle 0,963), cos i gleichverteilt (Halley-Typ und lange Perioden, Perseiden 113°), der Knoten Ω
    // frei, auf- oder absteigend, das Perihel q so, dass der Knoten AUF der Bahn der Heimat liegt (r(ν_Knoten) = r der Heimat dort).
    // Daraus, nie aus einer Tabelle: DAS DATUM — die Sonne steht zum Maximum bei λ☉ = Länge des Knotens + 180° (jedes Jahr derselbe Tag
    // der Bahn), DER RADIANT — die Richtung, aus der der Staub kommt: −(v_Komet − v_Heimat) am Knoten (die Heimat läuft weiter, der
    // Radiant wandert ≈ 1° je Tag mit), die Geschwindigkeit v_g und am Rand der Luft v∞ = √(v_g² + 11,19²) km/s. Gegen den Profi: die Bahn
    // von 109P/Swift–Tuttle (q 0,9595 · e 0,9632 · i 113,45° · ω 152,98° · Ω 139,38°, JPL) gibt die Perseiden der IMO (α 48°, δ +58°,
    // v∞ 59 km/s, λ☉ 140,0°) — `stromProbe`.
    // DIE STÄRKE: die ZHR im Maximum gleichverteilt im Logarithmus zwischen 10 und 200, N(> Z) ∝ ln(200/Z) (die neun der IMO: > 100
    // drei, > 50 vier, > 20 sechs, > 15 acht — das Gesetz 2,1 · 4,2 · 6,9 · 7,8), das Profil nach Jenniskens 1994 (A&A 287:990, Meteor stream activity I): ZHR(λ☉) = ZHR_max · 10^(−B·|λ☉ −
    // λ_max|), B je Grad Sonnenlänge im Aufstieg 0,08 … 0,40 (η-Aquariiden 0,08, Perseiden 0,20, Geminiden 0,39), im Abstieg das 1–2-Fache
    // (Geminiden 0,72); der Populationsindex r 2,0 … 3,1 (Jenniskens 1994: Perseiden 2,5, Geminiden 2,6, Orioniden 3,1); die Streuung
    // der Radianten, der Median des Abstands eines Meteors vom Radianten, 0,32° … 1,41° (Moorhead, Clements & Vida 2022, GMN, zwölf Ströme).
    // Die Rate am Auge: ZHR · sin h_R · r^(G − 6,5) (IMO: die ZHR gilt für den Radianten im Zenit) — unter dem Horizont fällt keiner.
    const STROM = Object.freeze({
        zahl: 9,
        zhr: Object.freeze([10, 200]),
        e: Object.freeze([0.6, 0.995]),
        qMin: 0.1,
        bAuf: Object.freeze([0.08, 0.4]),
        bAbFaktor: Object.freeze([1, 2]),
        r: Object.freeze([2.0, 3.1]),
        streuGrad: Object.freeze([0.32, 1.41]),
        vFlucht: 11.19,
        gauss: 0.01720209895, // die Gaußsche Gravitationskonstante (AE^1,5 / d je Sonnenmasse^0,5)
        sinRadiantMin: KM.sin((2 * KM.PI) / 180),
    });
    const KM_JE_AE_TAG = KOSMOS_AE_KM / 86400;
    // die Ekliptik (X zum Frühlingspunkt, Z zum Nordpol) → der Rahmen des Felds (x Frühlingspunkt, ŷ = −Pol, z die Länge 90°)
    const kInsFeldEkl = (v) => [v[0], -v[2], v[1]];
    // Lage und Geschwindigkeit (AE, AE/d) auf einer Kepler-Bahn { a oder q, e, i, w (ω), O (Ω) } zur wahren Anomalie ν, μ in AE³/d²
    function kKepler(b, nu, mu) {
        const p = b.q * (1 + b.e);
        const cw = KM.cos(b.w),
            sw = KM.sin(b.w),
            cO = KM.cos(b.O),
            sO = KM.sin(b.O),
            ci = KM.cos(b.i),
            si = KM.sin(b.i);
        const P = [cw * cO - sw * sO * ci, cw * sO + sw * cO * ci, sw * si],
            Q = [-sw * cO - cw * sO * ci, -sw * sO + cw * cO * ci, cw * si];
        const r = p / (1 + b.e * KM.cos(nu)),
            k = KM.sqrt(mu / p),
            c = KM.cos(nu),
            s = KM.sin(nu);
        return {
            r: [0, 1, 2].map((j) => r * (c * P[j] + s * Q[j])),
            v: [0, 1, 2].map((j) => k * (-s * P[j] + (b.e + c) * Q[j])),
        };
    }
    // die Bahn der Heimat als Kepler-Bahn derselben Gestalt (heliozentrisch, die Länge des Perihels = Knoten + Perizentrum im Feld)
    function kHeimKepler(K) {
        const SY = K.heim.system,
            H = SY.planeten[SY.heim];
        return { q: H.a * (1 - H.e), e: H.e, i: 0, w: H.knoten + H.peri, O: 0, mu: STROM.gauss * STROM.gauss * SY.masse };
    }
    // die Sonne des Felds am Tag t (Einheit, Rahmen des Felds) — dieselbe wie `kosmosZeit(...).sonne`
    function kSonneFeld(K, t) {
        const rH = [0, 0, 0];
        kBahn(K.heim.system.planeten[K.heim.system.heim], t, rH);
        const n = KM.hypot(rH[0], rH[1], rH[2]);
        return [-rH[0] / n, -rH[1] / n, -rH[2] / n];
    }
    // DER RADIANT eines Kometen-Stroms zur Sonnenlänge λ☉ (rad, im Feld: die Länge der Sonne des Felds), die Heimat auf ihrer Bahn
    // `heim` → { feld (Einheit, Rahmen des Felds), vg, vInf (km/s) }
    function stromRadiant(komet, heim, lamSonne) {
        const nuK = komet.knotenNu;
        const kv = kKepler(komet, nuK, heim.mu).v;
        const L = lamSonne + KM.PI,
            hv = kKepler(heim, L - heim.w, heim.mu).v;
        const g = [kv[0] - hv[0], kv[1] - hv[1], kv[2] - hv[2]],
            n = KM.hypot(g[0], g[1], g[2]);
        const vg = n * KM_JE_AE_TAG;
        return { feld: kInsFeldEkl([-g[0] / n, -g[1] / n, -g[2] / n]), vg, vInf: KM.sqrt(vg * vg + STROM.vFlucht * STROM.vFlucht) };
    }
    // DER KOMET AM KNOTEN: ω so, dass die Bahn die der Heimat am Knoten Ω (aufsteigend) bzw. Ω + π (absteigend) schneidet
    function kKometAmKnoten(q, e, i, O, ab, aussen, heim) {
        const Ln = O + (ab ? KM.PI : 0);
        const rH = (heim.q * (1 + heim.e)) / (1 + heim.e * KM.cos(Ln - heim.w));
        const c = KM.max(-1, KM.min(1, (q * (1 + e)) / rH - 1) / e);
        const nu = (aussen ? 1 : -1) * KM.acos(KM.max(-1, KM.min(1, c)));
        // aufsteigend: ν = −ω; absteigend: ν = π − ω
        const w = ab ? KM.PI - nu : -nu;
        return { q, e, i, w, O, knotenNu: nu, knotenLaenge: Ln, rKnoten: rH };
    }
    function kosmosStroeme(K) {
        if (K._stroeme) return K._stroeme;
        const S = STROM,
            heim = kHeimKepler(K);
        let z = 0;
        const w = () => kU((K.s ^ 0x5d3a11c7) >>> 0, z++, 0, 0);
        // die Zahl: Poisson um `zahl`
        let n = 0,
            p = KM.exp(-S.zahl),
            F = p;
        const u0 = w();
        while (u0 > F && n < 40) {
            n++;
            p *= S.zahl / n;
            F += p;
        }
        const aus = [];
        for (let j = 0; j < n; j++) {
            const e = S.e[0] + (S.e[1] - S.e[0]) * w(),
                i = KM.acos(1 - 2 * w()),
                O = 2 * KM.PI * w(),
                ab = w() < 0.5,
                aussen = w() < 0.5;
            const Ln = O + (ab ? KM.PI : 0);
            const rH = (heim.q * (1 + heim.e)) / (1 + heim.e * KM.cos(Ln - heim.w));
            // q zwischen der Grenze, an der die Bahn die Heimat noch erreicht (q(1 + e) ≥ r(1 − e)), und knapp innerhalb ihrer Bahn
            const qLo = KM.max(S.qMin, (1 - e) / (1 + e)) * rH,
                q = qLo + (0.98 * rH - qLo) * w();
            const komet = kKometAmKnoten(q, e, i, O, ab, aussen, heim);
            const zhr = S.zhr[0] * KM.pow(S.zhr[1] / S.zhr[0], w());
            const bAuf = S.bAuf[0] + (S.bAuf[1] - S.bAuf[0]) * w();
            const bAb = bAuf * (S.bAbFaktor[0] + (S.bAbFaktor[1] - S.bAbFaktor[0]) * w());
            const r = S.r[0] + (S.r[1] - S.r[0]) * w();
            const streu = ((S.streuGrad[0] + (S.streuGrad[1] - S.streuGrad[0]) * w()) * KM.PI) / 180;
            let lamMax = Ln + KM.PI;
            lamMax -= 2 * KM.PI * KM.floor(lamMax / (2 * KM.PI));
            const R = stromRadiant(komet, heim, lamMax);
            aus.push(Object.freeze({ j, komet: Object.freeze(komet), lamMax, zhr, bAuf, bAb, r, streu, vg: R.vg, vInf: R.vInf, radiant: R.feld }));
        }
        // die Folge: nach der Stärke (der erste ist der stärkste Strom der Saat)
        aus.sort((a, b) => b.zhr - a.zhr);
        K._stroeme = Object.freeze({ heim, liste: Object.freeze(aus) });
        return K._stroeme;
    }
    // die ZHR des Stroms zur Sonnenlänge λ☉ (Jenniskens 1994, das doppelt-exponentielle Profil; B je Grad)
    function stromZhr(S, lamSonne) {
        let d = ((lamSonne - S.lamMax) * 180) / KM.PI;
        d -= 360 * KM.round(d / 360);
        return S.zhr * KM.pow(10, -(d < 0 ? S.bAuf : S.bAb) * KM.abs(d));
    }
    // DAS DATUM DES MAXIMUMS je Jahr (Tage seit dem Anfang des Jahrs der Saat, `jahrTage`): der Tag, an dem die Sonne des Felds die Länge
    // des Maximums kreuzt — über `jahre` Jahre; → { tage: [...], abwD: die größte Abweichung vom Mittel }
    function stromDatum(K, S, jahre = 10) {
        const P = K.heim.jahrTage,
            tage = [];
        const lam = (t) => {
            const s = kSonneFeld(K, t);
            return KM.atan2(s[2], s[0]);
        };
        const ab = (t) => {
            let d = lam(t) - S.lamMax;
            return d - 2 * KM.PI * KM.round(d / (2 * KM.PI));
        };
        for (let y = 0; y < jahre; y++) {
            let lo = y * P,
                hi = lo;
            // die Sonne läuft ≈ 1° je Tag: der Tag, an dem die Abweichung das Zeichen wechselt, dann halbiert
            for (let t = y * P; t < (y + 1) * P; t += 1)
                if (ab(t) < 0 && ab(t + 1) >= 0) {
                    lo = t;
                    hi = t + 1;
                    break;
                }
            for (let k = 0; k < 30; k++) {
                const m = (lo + hi) / 2;
                if (ab(m) < 0) lo = m;
                else hi = m;
            }
            tage.push(lo - y * P);
        }
        const mittel = tage.reduce((a, b) => a + b, 0) / tage.length;
        return { tage, abwD: KM.max(...tage.map((t) => KM.abs(t - mittel))) };
    }
    // DIE PROBE GEGEN DEN PROFI: die Bahn von 109P/Swift–Tuttle (JPL, J2000) um die Sonne der Erde → der Radiant der Perseiden gegen die
    // IMO (α 48°, δ +58°, v∞ 59 km/s, λ☉ 140,0°) → { radiantAbwGrad, lamMaxGrad, vInf }
    function stromProbe() {
        const G = KM.PI / 180,
            mu = STROM.gauss * STROM.gauss;
        const SL = planetKern().SONNE_LAUF;
        const heim = { q: 1 - SL.e, e: SL.e, i: 0, w: SL.perigaeum - KM.PI, O: 0, mu };
        const b = { q: 0.9595, e: 0.9632, i: 113.45 * G, w: 152.98 * G, O: 139.38 * G };
        // der absteigende Knoten der wirklichen Bahn (ν = π − ω, r 1,014 AE — der aufsteigende liegt bei 13 AE): die Heimat steht bei Ω + π
        const komet = Object.assign({}, b, { knotenNu: KM.PI - b.w });
        const lamMax = b.O;
        const R = stromRadiant(komet, heim, lamMax % (2 * KM.PI));
        // Feld → Ekliptik → Äquator (ε J2000)
        const f = R.feld,
            X = f[0],
            Y = f[2],
            Z = -f[1],
            eps = 23.4393 * G;
        const ya = Y * KM.cos(eps) - Z * KM.sin(eps),
            za = Y * KM.sin(eps) + Z * KM.cos(eps);
        const ra = KM.atan2(ya, X),
            de = KM.asin(za);
        const a0 = 48 * G,
            d0 = 58 * G;
        const cosD = KM.sin(de) * KM.sin(d0) + KM.cos(de) * KM.cos(d0) * KM.cos(ra - a0);
        return {
            radiantAbwGrad: KM.acos(KM.min(1, cosD)) / G,
            alphaGrad: (((ra / G) % 360) + 360) % 360,
            deltaGrad: de / G,
            lamMaxGrad: ((lamMax / G) % 360 + 360) % 360,
            vInf: R.vInf,
        };
    }
    // `meteorStunde(K, stunde, bahn)` → die Meteore der Welt-Stunde `stunde` (ganze Stunden der Welt-Uhr seit ihrem Anfang; dieselbe
    // Stunde derselben Saat am selben Ort trägt dieselben Meteore auf jedem Gerät): je einer { t (Anteil der Stunde), m (die Größe im
    // Maximum, am Auge), v (km/s), beginn, ende (km, Achsen der Welt: x Osten, y oben, −z Norden, vom Auge), spurKm, dauerS, F (die
    // Lichtkurve), strom (der Index in `kosmosStroeme(K).liste`, sporadisch null), radiant (die Welt-Richtung seines Stroms zu seiner
    // Zeit) }. Der sporadische Staub fällt überall gleich; die Ströme tragen den Ort: `bahn` (`sonnenBahn`: Breite, Schiefe, Drehsinn)
    // stellt ihren Radianten an den Himmel des Orts (`feldLage`, dieselbe Drehung wie jeder Stern).
    function meteorStunde(K, stunde, bahn) {
        if (!K || !Number.isFinite(K.s) || !Number.isInteger(stunde))
            throw new Error("meteorStunde: der Kosmos (`kosmos`) und die ganze Stunde der Welt-Uhr, nie " + stunde);
        if (!bahn || ![bahn.breite, bahn.schiefe].every(Number.isFinite))
            throw new Error("meteorStunde: die Bahn des Orts (`sonnenBahn`: Breite und Schiefe) — der Radiant eines Stroms steht nur an einem Ort, nie " + JSON.stringify(bahn)); // prettier-ignore
        const M = METEOR,
            RE = KOSMOS_ERDRADIUS_KM;
        const lo = stunde >>> 0,
            hi = KM.floor(stunde / 4294967296) >>> 0;
        let z = 0;
        const w = () => kU((K.s ^ 0x3e7e0a2b) >>> 0, z++, lo, hi);
        const poisson = (lam, u) => {
            let n = 0,
                p = KM.exp(-lam),
                F = p;
            while (u > F && n < 400) {
                n++;
                p *= lam / n;
                F += p;
            }
            return n;
        };
        // die Spur eines Meteors: Mitte im Raumwinkel über 10°, Hub und Höhe aus v (GMN), Richtung d (Welt, AUS dem Radianten)
        const spur = (wurf, t, m, v, d, extra) => {
            const zN = KM.sqrt(-2 * KM.log(wurf())) * KM.cos(2 * KM.PI * wurf());
            const dh = (M.hubKm[0] + M.hubKm[1] * v) * KM.exp(M.hubStreuung * zN);
            const hM = M.mitteKm[0] + M.mitteKm[1] * v;
            const se = M.sinMitteMin + (1 - M.sinMitteMin) * wurf(),
                ce = KM.sqrt(1 - se * se),
                A = 2 * KM.PI * wurf();
            const s = -RE * se + KM.sqrt(RE * RE * se * se + hM * hM + 2 * RE * hM);
            const P = [s * ce * KM.sin(A), s * se, -s * ce * KM.cos(A)];
            const sr = d ? KM.max(STROM.sinRadiantMin, d[1]) : KM.sqrt(wurf());
            if (!d) {
                const cr = KM.sqrt(1 - sr * sr),
                    Ar = 2 * KM.PI * wurf();
                d = [cr * KM.sin(Ar), sr, -cr * KM.cos(Ar)];
            }
            const L = dh / sr;
            return Object.assign(
                {
                    t,
                    m,
                    v,
                    beginn: [P[0] + (d[0] * L) / 2, P[1] + (d[1] * L) / 2, P[2] + (d[2] * L) / 2],
                    ende: [P[0] - (d[0] * L) / 2, P[1] - (d[1] * L) / 2, P[2] - (d[2] * L) / 2],
                    spurKm: L,
                    dauerS: L / v,
                    F: M.F,
                    strom: null,
                    radiant: null,
                },
                extra
            );
        };
        // DER SPORADISCHE STAUB: die Zahl der Stunde Poisson um die Rate an der Grenze 6,5 (die schwächeren zählt das Auge nicht; die
        // Grenze der Nacht liest der Zeichner) — die Würfe in der Folge bis ereignisse#2 (dieselben Meteore)
        const h = (((stunde % 24) + 24) % 24) + 0.5;
        const n = poisson(meteorRate(h, M.grenze0), w());
        const aus = [];
        for (let i = 0; i < n; i++) {
            const t = w();
            const m = KM.max(M.hellste, M.grenze0 + KM.log(w()) / KM.log(M.r));
            let b = w(),
                v = 0;
            for (const [a0, a1, anteil] of M.vBaender) {
                if (b < anteil) {
                    v = a0 + ((a1 - a0) * b) / anteil;
                    break;
                }
                b -= anteil;
            }
            if (!(v > 0)) v = M.vBaender[M.vBaender.length - 1][1];
            aus.push(spur(w, t, m, v, null, null));
        }
        // DIE STRÖME: die Sonnenlänge des Felds zur Mitte der Stunde (die Tage der Welt-Uhr sind die Tage des Kosmos), je Strom seine
        // ZHR dort, der Radiant am Himmel des Orts (`feldLage` zur Uhr der Mitte) → die Zahl; je Meteor der Radiant zu SEINER Zeit,
        // gestreut um `streu` (zwei Normal-Würfe quer zur Richtung, der Median des Abstands = streu)
        const ST = kosmosStroeme(K);
        if (ST.liste.length) {
            const tag = (stunde + 0.5) / 24;
            const sMitte = kSonneFeld(K, tag),
                lamS = KM.atan2(sMitte[2], sMitte[0]);
            const Lm = new Array(9);
            const welt = (L, f) => [
                L[0] * f[0] + L[1] * f[1] + L[2] * f[2],
                L[3] * f[0] + L[4] * f[1] + L[5] * f[2],
                L[6] * f[0] + L[7] * f[1] + L[8] * f[2],
            ];
            feldLage(sonnenWinkel(tag - KM.floor(tag)), bahn, sMitte, Lm);
            for (const S of ST.liste) {
                const zhr = stromZhr(S, lamS);
                if (zhr < 0.01) continue;
                const R = stromRadiant(S.komet, ST.heim, lamS);
                const sinH = welt(Lm, R.feld)[1];
                if (!(sinH > 0)) continue;
                let zs = 0;
                const ws = () => kU((K.s ^ 0x2b51c0de) >>> 0, zs++, lo ^ (S.j * 0x9e3779b1), hi);
                const ns = poisson(zhr * sinH, ws());
                // zwei Achsen quer zum Radianten (im Feld) für die Streuung
                const f = R.feld,
                    ax = KM.abs(f[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
                let e1 = [f[1] * ax[2] - f[2] * ax[1], f[2] * ax[0] - f[0] * ax[2], f[0] * ax[1] - f[1] * ax[0]];
                const n1 = KM.hypot(e1[0], e1[1], e1[2]);
                e1 = e1.map((c) => c / n1);
                const e2 = [f[1] * e1[2] - f[2] * e1[1], f[2] * e1[0] - f[0] * e1[2], f[0] * e1[1] - f[1] * e1[0]];
                const sig = S.streu / KM.sqrt(2 * KM.LN2);
                const L = new Array(9);
                for (let i = 0; i < ns; i++) {
                    const t = ws();
                    const m = KM.max(M.hellste, M.grenze0 + KM.log(ws()) / KM.log(S.r));
                    const ta = (stunde + t) / 24;
                    feldLage(sonnenWinkel(ta - KM.floor(ta)), bahn, sMitte, L);
                    const rW = welt(L, f);
                    if (!(rW[1] > 0)) continue;
                    const g1 = KM.sqrt(-2 * KM.log(ws())),
                        g2 = 2 * KM.PI * ws();
                    const a = sig * g1 * KM.cos(g2),
                        c = sig * g1 * KM.sin(g2);
                    const fs = [0, 1, 2].map((q) => f[q] + a * e1[q] + c * e2[q]);
                    const nf = KM.hypot(fs[0], fs[1], fs[2]);
                    const d = welt(L, [fs[0] / nf, fs[1] / nf, fs[2] / nf]);
                    if (!(d[1] > 0)) continue;
                    aus.push(spur(ws, t, m, S.vInf, d, { strom: S.j, radiant: rW }));
                }
            }
        }
        return aus.sort((a, b) => a.t - b.t);
    }
    // DAS BAND DER GALAXIE (stern-bild): das ungelöste Licht der Scheibe — die Sterne der Funktion, die schwächer als `feldGrenze`
    // stehen (10¹¹ gegen die 9 000 Punkte des Felds), als Flächen-Helligkeit je Richtung. KEINE Textur: das Integral derselben
    // Dichte, die den Baum der Sterne teilt (je Klasse n · heimDichte · e^(−(R−R0)/hR) · e^(−|z|/hz)), über den Sehstrahl, gedämpft
    // vom Staub der Funktion (`KOSMOS.staub`, derselbe wie `kStaub`), je Klasse ab der Weite `s0`, in der ihr mittlerer Stern
    // (Licht-Mittel über ihre Spanne M) unter die Feldgrenze fällt — davor steht er als Punkt im Feld. Geschlossen: R(s) ≈ R0 + s·c
    // (c der Anteil des Strahls nach außen), der Staub e^(−κ·min(s, hd/|sin b|)). Gegen das Integral in 5-pc-Schritten (Saat
    // anazh-realm-seed, 56 Richtungen): höchstens Faktor 1,18. `kosmosBand(K)` → die Zahlen; `kosmosBandLicht(B, g)` → cd/m² in der
    // galaktischen Richtung g (Einheit); `kosmosBandKnoten(U, d)` → derselbe Ausdruck als TSL (Welt-Einheiten, U aus
    // `kosmosBandUniformen`, d die Welt-Richtung; `U.lage` dreht sie in die Galaxie).
    function kosmosBand(K) {
        if (K._band) return K._band;
        const H = K.heim.stern,
            S = KOSMOS.staub,
            G = KOSMOS.feldGrenze,
            f = K.galaxie.heimDichte,
            l = 0.4 * KM.LN10;
        const R0 = KM.hypot(H.x, H.y);
        const klassen = KOSMOS.klassen.map((c) => {
            const L = (KM.exp(-l * c.M[0]) - KM.exp(-l * c.M[1])) / l / (c.M[1] - c.M[0]); // ⟨10^(−0,4 M)⟩ der Klasse
            return Object.freeze({
                // cd/m² je pc Sehstrahl: n · f Sterne je pc³ × ihr Licht in 10 pc (lx) × (10 pc)² je sr
                a: c.n * f * KOSMOS.sternLx0 * L * 100,
                hz: c.hz,
                s0: KM.pow(10, (G + 2.5 * KM.log10(L) + 5) / 5),
                kelvin: c.T,
            });
        });
        // DER BAUCH (sterne1, `KOSMOS.bauch`): sein Licht je pc Sehstrahl im Maximum der Gauß-Säule — ρ0 · σ · √(2π) mit ρ0 aus dem
        // Anteil am Licht: L_Scheibe = 2π hR² · Σ0, Σ0 = Σ_k a_k · 2 hz_k · e^(R0/hR) (die Säule der Scheibe in der Mitte), L_Bauch =
        // B/T ÷ (1 − B/T) · L_Scheibe, ρ0 = L_Bauch ÷ ((2π)^(3/2) σ³ q). Die Zahlen der Saat aus ihrem eigenen Strom (0xba2d).
        const u = (j) => kU(K.s, 0xba2d, j, 0);
        const zw = (r, j) => r[0] + (r[1] - r[0]) * u(j);
        const BG = KOSMOS.bauch,
            RG = KOSMOS.risse,
            hR = K.galaxie.hR;
        const anteil = zw(BG.anteil, 1),
            sigma = zw(BG.sigmaHR, 2) * hR,
            q = zw(BG.q, 3);
        const sigma0 = klassen.reduce((s, k) => s + k.a * 2 * k.hz, 0) * KM.exp(R0 / hR);
        const rho0 = ((anteil / (1 - anteil)) * 2 * KM.PI * hR * hR * sigma0) / (KM.pow(2 * KM.PI, 1.5) * sigma * sigma * sigma * q);
        K._band = Object.freeze({
            klassen: Object.freeze(klassen),
            R0,
            hR,
            kappa: l * S.magJePc,
            hd: S.hoehePc,
            aussen: Object.freeze([H.x / R0, H.y / R0]),
            bauch: Object.freeze({ a: rho0 * sigma * KM.sqrt(2 * KM.PI), sigma, q, mitte: Object.freeze([-H.x, -H.y, -(H.z || 0)]), kelvin: BG.kelvin, anteil }), // prettier-ignore
            // die Risse: τ0, D ÷ hd (die Hülle e^(−|sin b| · D/hd)), die Frequenz je Radiant, die Streckung längs der Ebene, die Schwelle
            risse: Object.freeze({ tau0: zw(RG.tau0, 4), dhd: zw(RG.abstandPc, 5) / S.hoehePc, frequenz: RG.frequenz, streckung: RG.streckung, schwelle: RG.schwelle }), // prettier-ignore
            wolken: Object.freeze({ amp: KOSMOS.sternwolken.amp, frequenz: KOSMOS.sternwolken.frequenz }),
            // der Versatz des Rauschens: die Saat legt Wolken und Risse an ihren Ort
            saat: Object.freeze([u(6) * 997, u(7) * 991, u(8) * 983]),
        });
        return K._band;
    }
    const kBandF = (a, s0, s1) =>
        s1 <= s0 ? 0 : KM.abs(a) * (s1 - s0) < 1e-6 ? s1 - s0 : (KM.exp(-a * s0) - KM.exp(-a * s1)) / a;
    // DER BAUCH IN DER RICHTUNG g (rein; CPU und Knoten rechnen DIESELBE Form): die Säule durch das Ellipsoid ist geschlossen — in den
    // gestauchten Achsen v = (gx, gy, gz ÷ q), C = die Mitte ÷ q: ∫₀^∞ e^(−|s·v − C|² ÷ 2σ²) ds = e^(−d² ÷ 2σ²) · σ√(2π) ÷ |v| · Φ(s*·|v| ÷ σ),
    // s* = v·C ÷ |v|² (der nächste Punkt), d² = |C|² − (v·C)² ÷ |v|²; Φ logistisch (1 ÷ (1 + e^(−1,702 z)), ±0,01). Der Staub bis zur
    // Mitte wie der der Scheibe: e^(−κ · min(s*, hd ÷ |sin b|)) — in der Ebene ist der Bauch erloschen, darüber und darunter steht er.
    // → der Faktor zu `bauch.a` (Licht je pc × pc)
    function kBauch(B, g) {
        const b = B.bauch,
            m = b.mitte;
        const v = [g[0], g[1], g[2] / b.q],
            C = [m[0], m[1], m[2] / b.q];
        const vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2],
            vC = v[0] * C[0] + v[1] * C[1] + v[2] * C[2],
            CC = C[0] * C[0] + C[1] * C[1] + C[2] * C[2];
        const sS = vC / vv,
            d2 = KM.max(CC - (vC * vC) / vv, 0),
            iv = 1 / KM.sqrt(vv);
        const phi = 1 / (1 + KM.exp((-1.702 * sS) / (b.sigma * iv)));
        const sd = B.hd / KM.max(KM.abs(g[2]), 1e-4);
        return KM.exp(-d2 / (2 * b.sigma * b.sigma)) * iv * phi * KM.exp(-B.kappa * KM.min(KM.max(sS, 0), sd));
    }
    // DAS LICHT DES BANDS in der galaktischen Richtung g (cd/m² in der EINEN Skala × EINHEIT_LX): die Scheibe je Klasse und der Bauch —
    // der glatte Teil. Die Sternwolken (Mittel 1) und die Risse der nahen Wolken trägt nur der Knoten (`kosmosBandKnoten`, Rauschen der
    // Saat auf der GPU); die Linse am Mittel liest sie nicht
    function kosmosBandLicht(B, g) {
        const c = g[0] * B.aussen[0] + g[1] * B.aussen[1],
            az = KM.max(KM.abs(g[2]), 1e-4),
            sd = B.hd / az;
        let I = 0;
        for (const k of B.klassen) {
            const a = az / k.hz + c / B.hR;
            I +=
                k.a *
                (kBandF(a + B.kappa, k.s0, KM.min(sd, B.R0)) + KM.exp(-B.kappa * sd) * kBandF(a, KM.max(k.s0, sd), B.R0));
        }
        return B.bauch ? I + B.bauch.a * kBauch(B, g) : I;
    }
    // die Uniforms des Bands: `lage` (Welt → Galaxie, mat3), `galaxie` (1/hR, R0, κ, hd), `aussen` (xy), je Klasse `farbe`
    // (Ton × a ÷ EINHEIT_LX, rgb) und `form` (1/hz, s0) — vor dem ersten Kosmos trägt jede farbe 0. Dazu (sterne1) `bauch` (1/σ, 1/q,
    // die Mitte z ÷ q, 0), `bauchFarbe` (Ton × bauch.a ÷ EINHEIT_LX), `risse` (τ0, D/hd, Frequenz, Schwelle), `wolken` (amp, Frequenz,
    // Streckung der Risse, 0), `saat` (der Versatz des Rauschens) und `an` (1: das Band zeichnet; der Himmel der Welt legt es mit den
    // Sternen nieder, am Tag kostet es kein Rauschen)
    function kosmosBandUniformen() {
        const T = globalThis.THREE.TSL,
            THREE = globalThis.THREE;
        return {
            lage: T.uniform(new THREE.Matrix3()),
            galaxie: T.uniform(new THREE.Vector4(1, 1, 0, 1)),
            aussen: T.uniform(new THREE.Vector2(1, 0)),
            farbe: KOSMOS.klassen.map(() => T.uniform(new THREE.Vector3())),
            form: KOSMOS.klassen.map(() => T.uniform(new THREE.Vector2(1, 0))),
            bauch: T.uniform(new THREE.Vector4(1, 1, 0, 0)),
            bauchFarbe: T.uniform(new THREE.Vector3()),
            risse: T.uniform(new THREE.Vector4(0, 5, 7, 0.05)),
            wolken: T.uniform(new THREE.Vector4(0, 3.5, 2.2, 0)),
            saat: T.uniform(new THREE.Vector3()),
            an: T.uniform(1),
        };
    }
    // DAS BAND ALS KNOTEN (TSL, Welt-Einheiten; U aus `kosmosBandUniformen`, d die Welt-Richtung): Scheibe × Sternwolken + Bauch, beide
    // hinter den Rissen der nahen Wolken. Nur in einem Fn (die Himmels-Sicht): das Rauschen steht hinter `an` (EIN Zweig je Bild).
    // Ein Satz ohne `bauch` (ein Himmel, der vor sterne1 entstand, bis sein Wirt den Satz ergänzt) zeichnet die Scheibe allein.
    function kosmosBandKnoten(U, d) {
        const T = globalThis.THREE.TSL;
        const scheibe = (g) => {
            const Gx = U.galaxie;
            const c = g.x.mul(U.aussen.x).add(g.y.mul(U.aussen.y));
            const az = T.max(T.abs(g.z), 1e-4);
            const sd = Gx.w.div(az);
            const sdR = T.min(sd, Gx.y);
            const durch = T.exp(Gx.z.negate().mul(sd));
            // ∫ e^(−a s) ds von s0 bis s1 (a nie 0: ±1e-7 trägt auf 10 kpc weniger als 10⁻³)
            const F = (a, s0, s1) => {
                const a1 = T.select(T.abs(a).lessThan(1e-7), T.float(1e-7), a);
                return T.max(T.exp(a1.negate().mul(s0)).sub(T.exp(a1.negate().mul(s1))).div(a1), 0).mul(T.step(s0, s1));
            };
            let summe = null;
            U.form.forEach((form, k) => {
                const a = az.mul(form.x).add(c.mul(Gx.x));
                const s0 = form.y;
                const I = F(a.add(Gx.z), s0, sdR).add(durch.mul(F(a, T.max(s0, sd), Gx.y)));
                summe = summe ? summe.add(U.farbe[k].mul(I)) : U.farbe[k].mul(I);
            });
            return { summe, sd };
        };
        if (!U.bauch) return scheibe(U.lage.mul(d)).summe;
        const aus = T.vec3(0).toVar();
        T.If(U.an.greaterThan(0.5), () => {
            const g = U.lage.mul(d).toVar();
            const { summe, sd } = scheibe(g);
            // die Sternwolken: 1 ± amp, zwei Oktaven
            const pw = g.mul(U.wolken.y).add(U.saat);
            const wolke = T.mx_noise_float(pw).mul(0.65).add(T.mx_noise_float(pw.mul(2.07).add(31.7)).mul(0.35));
            const licht = summe.mul(T.max(wolke.mul(U.wolken.x).add(1), 0)).toVar();
            // der Bauch (`kBauch`, dieselbe Form)
            const Bz = U.bauch,
                R0 = U.galaxie.y;
            const v = T.vec3(g.x, g.y, g.z.mul(Bz.y));
            const C = T.vec3(U.aussen.x.mul(R0).negate(), U.aussen.y.mul(R0).negate(), Bz.z);
            const vv = T.dot(v, v),
                vC = T.dot(v, C);
            const sS = vC.div(vv),
                d2 = T.max(T.dot(C, C).sub(vC.mul(vC).div(vv)), 0),
                iv = T.inverseSqrt(vv);
            const phi = T.float(1).div(T.exp(sS.mul(Bz.x).div(iv).mul(-1.702)).add(1));
            const bauch = T.exp(d2.mul(Bz.x).mul(Bz.x).mul(-0.5))
                .mul(iv)
                .mul(phi)
                .mul(T.exp(U.galaxie.z.negate().mul(T.min(T.max(sS, 0), sd))));
            licht.addAssign(U.bauchFarbe.mul(bauch));
            // die Risse: Fäden der nahen Wolken (drei Oktaven, längs der Ebene gestreckt), über der Schwelle, in der Hülle ihrer Höhe
            const Rs = U.risse;
            const pr = T.vec3(g.x, g.y, g.z.mul(U.wolken.z)).mul(Rs.z).add(U.saat.zxy);
            const n = T.mx_noise_float(pr)
                .mul(0.55)
                .add(T.mx_noise_float(pr.mul(2.11).add(5.3)).mul(0.3))
                .add(T.mx_noise_float(pr.mul(4.37).add(11.9)).mul(0.15));
            const faden = T.max(n.sub(Rs.w), 0).div(T.float(1).sub(Rs.w));
            const tau = Rs.x.mul(faden).mul(T.exp(T.abs(g.z).mul(Rs.y).negate()));
            // der Staub rötet: A_λ ÷ A_V für R · V · B = 0,75 · 1 · 1,32 (Cardelli, Clayton & Mathis 1989, ApJ 345, 245, R_V = 3,1) —
            // der Rand jedes Risses liest braun-gelb wie im Foto, nie grau
            aus.assign(licht.mul(T.exp(T.vec3(0.75, 1, 1.32).mul(tau).negate())));
        });
        return aus;
    }

    return Object.freeze({
        ATMO_LUT,
        ATMO_BODEN,
        KEY_BASE,
        LEGACY_LICHT,
        BELICHTUNG,
        deckeln,
        tonKurve,
        tonKurveZurueck,
        tonKurveSetzen,
        tonStufen,
        tonStufenSetzen,
        tonStand,
        tonFuss,
        GRENZGROESSE,
        GPU_FRAMES_IM_FLUG,
        EINHEIT_LX,
        MOND_LX,
        MOND_PHASE,
        mondPhasenLicht,
        MOONLIGHT,
        STERNENLICHT,
        nachtHimmel,
        GLOCKE,
        lichtGlocke,
        schirmDreieck,
        umgebungRichtung,
        atmoTafeln,
        belichtungStufen,
        belichtungVon,
        nachtAnteil,
        luftGesetz,
        ozonHaelt,
        ozonHaeltProbe,
        abdruckHaelt,
        abdruckHaeltProbe,
        augeLeuchtdichte,
        belichtungKetteHaelt,
        belichtungKetteProbe,
        KETTE_HAELT,
        belichtung,
        belichtungRaum,
        belichtungOrt,
        belichtungAnker,
        e0,
        sonnenWinkel,
        sonnenRichtung,
        sonnenStunde,
        sonnenLaufProbe,
        sonnenBahn,
        bahnImJahr,
        bahnImJahrHaelt,
        BUEHNE_BAHN,
        himmelBahn,
        himmelLicht,
        gleichesLicht,
        mondRichtung,
        feldLage,
        tafelLicht,
        tagAchse,
        halbZuFloat,
        zeilenSchritt,
        tafelAusPixeln,
        tafelAnker,
        tafelMass,
        bestrahlung,
        bestrahlungWerte,
        lichtDerStunde,
        tafelQuellen,
        belichtungDerStunde,
        belichtungFahrt,
        quelleWirkt,
        quelleWirktProbe,
        QUELLE_WIRKT,
        MOTIV,
        motivAdaption,
        BLICK,
        blickLeuchtdichte,
        motivHaelt,
        motivProbe,
        belichtungStetig,
        belichtungStetigProbe,
        BLENDE_SPRUNG,
        blendeSprung,
        blendeSprungGang,
        uhrschritt,
        blendeSprungProbe,
        oklab,
        oklabLinear,
        nachtAugeTon,
        nachtTonGewichte,
        nachtTonKnoten,
        nachtTonRosa,
        OKLAB,
        nachtTonProbe,
        NACHT_TON,
        uhrSprung,
        jahrSprung,
        BELICHTUNG_STETIG,
        umgebungLicht,
        himmelGrau,
        umgebungZeichnen,
        himmelDerStoffe,
        bestrahlungTon,
        bestrahlungTonKnoten,
        stufeKonstant,
        WOLKEN_SCHICHT,
        LUFT_KARTE,
        luftKarteStuecke,
        luftKarteGewichte,
        luftKarteHaelt,
        FRONT_KARTE,
        frontKarteReichweite,
        frontKarteHaelt,
        wolkenWeg,
        wolkenVersatz,
        wolkeTrifftSchicht,
        wolkenWegProbe,
        GLANZ_RAUHEIT,
        wolkenFeld,
        deckungWolkenlos,
        wolkenMenge,
        himmelSicht,
        vorhangStuecke,
        luftHaelt,
        luftHaeltProbe,
        luftUnterDecke,
        wolkeLicht,
        himmelTafel,
        teilWirft,
        durchsicht,
        buehne,
        buehneZeichnet,
        KOSMOS,
        KOSMOS_ERDRADIUS_KM,
        kosmos,
        kosmosStern,
        kosmosSystem,
        kosmosHimmel,
        kosmosZeit,
        METEOR,
        meteorRate,
        meteorStunde,
        meteorLicht,
        STROM,
        kosmosStroeme,
        stromZhr,
        stromRadiant,
        stromDatum,
        stromProbe,
        kSonneFeld,
        kosmosBand,
        kosmosBandLicht,
        kosmosBandUniformen,
        kosmosBandKnoten,
    });
})();
