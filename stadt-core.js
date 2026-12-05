// AnazhRealm — stadt-core.js: DAS GESETZ DER STADT (stadt-core-1, 2.12.2026; Buch „Siedlung · Stadt · Bewohner-Menge“ der OMEN).
//
// Wo und wie groß die Orte der Welt stehen und wie viele Leute ein Haus trägt — als reine Funktionen der Saat und der Adresse:
// das Siedlungs-Existenz-Gesetz `SIEDLUNG` (Raster, Seltenheit, Dorf-Größe; reist im Buch-Umschlag, Feld `siedlung`), das
// Rang-Gesetz der Orte (Zipf: `rangSchluessel` · `rangWand` · `siedlungsGroesse` · `siedlungsZelle` · `siedlungsStaedte` ·
// `rangWelt`), die Größen-Klassen (`GROESSE_N`, `GROESSE_WAND`), die Stadt über der Wand EINES Plans als Netz von Kacheln
// (`STADT_FUNKTION` · `STADT_NETZ` · `kachelTore` · `kachelNetz` · `stadtRinge` · `STADT_FORM` · `stadtPlan` ·
// `stadtFormAm` · `stadtTon*` · `stadtKachelZahl` · `viertelWort`), der Wiederaufbau eines gefallenen Viertels (`STADT_AUFBAU`,
// `aufbauNetz`) und die Leute eines Hauses (`LEUTE_GESETZ`, `leuteVon`).
// Bis stadt-core-1 standen diese Zeilen im Haus-Buch (fachwerk-core.js 5745–6177, 13880–13901) — byte-treu umgezogen, kein
// Verhalten geändert (der Beweis: 542 Prüfsummen über 60 Saaten vorher ↔ nachher gleich). Das Haus-Buch liest die Stadt je Ruf
// beim Namen (fachwerk `stadtKern()`), die Stadt liest vom Haus-Buch nur, was ein Haus ist (`fachwerkKern()`: die Epochen, die
// Nutzungen, die Dorf-Norm, den Plan der Mitte einer Kachel). Lädt VOR fachwerk-core.js (der Samen-Kern davor).
(function (root) {
    "use strict";

    var VERSION = "1.0.0";
    // DAS HAUS-BUCH beim Namen (je Ruf am globalen Namen, wie fachwerk den Samen-Kern liest): fehlt es, bricht der Ruf beim Namen
    function fachwerkKern() {
        var F = root.__fachwerkCore;
        if (!F) throw new Error("stadt-core: das Haus-Buch fehlt (fachwerk-core.js)");
        return F;
    }

    // ── SPIEGEL-ZENSUS 17.07. — DAS SIEDLUNGS-EXISTENZ-GESETZ (rein additive
    // DATEN-Zeile): WO/WIEVIEL Doerfer die Welt traegt ist Siedlungs-Wissen
    // (Praezedenzfall: die Wald-Dichte lebt in phyto-core forestStandDensity).
    // cellM = Welt-Zellen-Raster (m) · rarity = 1 von N Zellen traegt ein Dorf
    // (~7 Doerfer/km² effektiv) · nHMin/nHSpan = Dorf-Groesse nHMin..nHMin+
    // nHSpan-1 Haeuser (deterministisch aus dem Zell-Hash). Die Klippen-Wand je
    // Haus-Slot fiel mit dem Erdbau des Orts (K10, ortPlan), die Site-Wand slopeMax
    // 0,35 mit dem Hang: die Steil-Wand ist die Boeschung des Erdbaus (gelaende-core
    // ERDBAU.boeschung, siedlung.K3). Reist im Buch-Umschlag (get-book, Feld `siedlung`); der Wirt
    // liest memoisiert + fail-soft byte-gleich (_siedlungGesetz). Seine
    // Streaming-Regler (nearM/perTick/spawnClearM/siteProbeR/startRadiusM)
    // bleiben ehrlich Wirts-Infrastruktur (AUTO_SETTLEMENT). ──
    const SIEDLUNG = { cellM: 256, rarity: 2, nHMin: 8, nHSpan: 10 };
    // ── DAS RANG-GESETZ (siedlung.K2, additiv): die Größen der Welt folgen dem Rang (Zipf, Exponent 1). Die Orte der Stufen stehen
    // im SECHSECK DER ORDNUNGEN (`SIEDLUNG.gitter`, RANG-SCHNITT): ein Gitter im Abstand der untersten Ordnung, die höhere ist sein
    // Teilgitter nach K = 3 (Abstand × √3), jeder Ort höherer Stufe ist zugleich Ort der niederen. Ohne `gitter` (das Gesetz bis
    // zum Schnitt, der Selbst-Test) je Stufe L ein Raster aus `zellen` × `zellen` Welt-Zellen, sein Sieger (die Dorf-Zelle mit dem
    // höchsten Rang-Schlüssel) trägt die Stadt der Stufe. Die Größe der Stufe ist Pareto(α = 1)
    // ab nH bis dorthin, wo die nächste beginnt (`stufeBis`); die oberste trägt den OFFENEN Schwanz bis zur Wand des DORF
    // (`GROESSE_WAND`): mit der Rasterseite × 2 je Stufe (Dichte / 4) gilt N(≥ s) ∝ 1/s über alle Stufen bis zur Wand
    // (`siedlungsGroesse`, gate:settlement Z3 ZIPF). Bis 27.10. endete auch die oberste bei 4·nH — N(≥ s) fiel vor 384 auf 0,
    // ζ 1,337 über 8 × 32 × 32 km.
    // Das Dorf (Stufe 0) bleibt nHMin … nHMin+nHSpan−1, byte-gleich. Ein Ort steht nur, wo kein höherer, der steht, in
    // Reichweite liegt (`reichM`: kern + jeWurzel·√nH m um den Anker — der Rang verdrängt, `siedlungsZelle`); bis K2 würfelte
    // jede Zelle 8–17 Häuser, die Welt trug nur Dörfer. Ohne Zahl nimmt eine Epoche die Größe ihrer Klasse (`GROESSE_N`,
    // EPOCHEN.groesse → nZiel im DORF). ──
    // ── DER RANG-SCHNITT (Christaller statt Hand-Zahl, 4.12.): die Stufen sind die Ordnungen der zentralen Orte nach Christaller
    // 1933 — P. Hall 2003, „Growing the European Urban System“ (ICS WP3), Table 1 S. 4, nach Christaller (1966 [1933]) S. 67 und
    // Dickinson (1967) S. 51: Radius des Ergänzungsgebiets M 4,0 · A 6,9 · K 12,0 · B 20,7 · G 36,0 · P 62,1 · L 108 km, Einwohner
    // des Orts M 1 000 · A 2 000 · K 4 000 · B 10 000 · G 30 000 · P 100 000 · L 500 000. Je Stufe:
    //   `abstandKm`  der Abstand gleichrangiger Orte im Sechseck = √3 × Radius (M 6,9 · A 12,0 km)
    //   `einwohner`  die Untergrenze der Stufe (der Ort ihrer Ordnung), in Häusern ÷ `SIEDLUNG.dorf.haushalt` (Laslett 1972)
    // `nH` (die Untergrenze in Häusern) und `zellen` (der Abstand der Stufe im Gitter, in Zellen) folgen daraus (unten, nach
    // `SIEDLUNG.dorf`). Der offene Schwanz der obersten
    // Stufe trägt K, B, G, P und L über die Rang-Größe: Pareto α = 1 — Christallers Tafel selbst trägt sie, von A bis L fällt die
    // Zahl je Ordnung auf ⅓ (fünf Ordnungen: 1/243) und steigt die Größe 2 000 → 500 000 (× 250): α = ln 243 / ln 250 = 0,995. Er
    // endet an der Landstadt L (`wandEinwohner` 500 000 → 105 263 Häuser, `rangWand`). Bis hier: Raster 8/16 Zellen (2,0/4,1 km,
    // nächster Nachbar 1,5/2,8 km), Untergrenzen 24/96 Häuser, die Wand aus der Fassung des Rasters — ohne Quelle.
    SIEDLUNG.rang = [
        { ordnung: "M", abstandKm: 6.9, einwohner: 1000 },
        { ordnung: "A", abstandKm: 12.0, einwohner: 2000 },
    ];
    // DAS SECHSECK DER ORDNUNGEN (Christaller 1933, K = 3: das Marktprinzip, je Ort höherer Ordnung zwei der nächst niederen in
    // seinem Gebiet): das Gitter steht im Abstand der untersten Ordnung (M 6,9 km = √3 · 4,0 km), jede höhere ist das Teilgitter
    // vom Index 3 (Abstand × √3: A 11,95 km gegen 12,0 der Tafel). Je Gebiet der Ordnung 3^(L−1) Orte ab ihr — kein Würfel legt
    // die Orte, nur die Lage des Gitters je Welt-Same (der Hash der Zelle 0,0); das Gelände verschiebt den Ort in seinem Reich
    // (der Wirt: `_autoSettlementFindSite`, die Wildnis trägt, der Grund nährt — höchstens `siteProbeR` 0,3 Zellen = 77 m, 1,1 % von
    // 6,9 km; die Stadt über der Wand rückt nie). Bis hier ein gewürfeltes Raster mit einem Ort je
    // Block: bei gleichem Nachbar-Abstand nur ≈ ⅓ der Dichte des Sechsecks (gate:settlement Z7b: 3,3 statt 8,2 A-Orte je
    // 1 024 km², Z1 1/8)
    SIEDLUNG.gitter = { k: 3 };
    SIEDLUNG.wandEinwohner = 500000;
    SIEDLUNG.reichM = { kern: 30, jeWurzel: 22 };
    // ── DAS DORF HAT SEIN LAND (DICHTE-Schnitt, Karte 2 siedlung): bis hier trug jede zweite Zelle von `cellM` ein Dorf — 1 Ort
    // je 0,131 km², 7,2 Orte/km², die Dörfer allein ≈ 410 Menschen/km² (3 Gegenden à 1 024 km², Häuser × 4,75). Das BAND der
    // vormodernen Dichte: McEvedy & Jones 1978 (Atlas of World Population History; die Tafel bei Kaplan, Krumhardt & Zimmermann
    // 2009) — Frankreich 1340 ≈ 19 Mio. auf 551 000 km² ≈ 35/km², Frankreich 1850 ≈ 36 Mio. ≈ 65/km²; die Gemarkung eines Dorfs
    // 1–5 km² (Christaller 1933: Dörfer 2–4 km auseinander). Das Gesetz: ein Dorf (Stufe 0) braucht das Land seiner Leute bei
    // `menschenKm2` — seine mittleren Häuser (nHMin … nHMin+nHSpan−1) × `haushalt` 4,75 (Laslett 1972, wie phyto RODUNG_GESETZ)
    // — und steht nur als Sieger (höchster Rang-Schlüssel) seines Felds von `dorfRaster` × `dorfRaster` Zellen (`rangWelt`
    // `steht`): die Rang-Städte und ihre Verdrängung bleiben, wie sie waren (sie fragen kein Dorf). Leser: `siedlungsLand`.
    SIEDLUNG.dorf = { menschenKm2: 40, haushalt: 4.75 };
    // die Stufen aus ihrer Ordnung (DER RANG-SCHNITT): die Rasterseite aus dem Abstand, die Untergrenze aus den Einwohnern
    SIEDLUNG.rang.forEach(function (r, i) {
        r.zellen = Math.round((SIEDLUNG.rang[0].abstandKm * 1000 * Math.pow(Math.sqrt(3), i)) / SIEDLUNG.cellM);
        r.nH = Math.round(r.einwohner / SIEDLUNG.dorf.haushalt);
    });
    // ── DIE TRASSE ZIEHT DEN ORT (w28-trasse-ort, Karte 2 mensch.kopplung.antwort#2): eine gelegte Trasse (der Welt-Akt `trasse`,
    // `worldMeta.trassen`) ist der billige Weg zum Markt — von Thünen (Der isolierte Staat, 1826): die Rente einer Stelle fällt mit
    // der Fracht je km zum Markt, die Straße ist die Linie der kleinsten Fracht. DAS BAND `zugM` 1 000 m: so nah liegt ein Ort, der
    // im Netz der Straßen steht (Lewis 2021, J. Roman Archaeology 34: die kleinen Städte Britanniens gelten ≤ 1 km zur römischen
    // Straße als in ihr Netz eingebunden; Dalgaard, Kaarsen, Olsson & Selaya 2022, J. Comp. Econ. 50(4) 896–916: mehr römische
    // Straße je Fläche → mehr Siedlung 500 n. Chr. und Licht heute). Ein Dorf (Stufe 0) in diesem Band rückt an die Flanke der
    // Trasse: je Los (eine Zellen-Länge `cellM` längs der Trasse) und Seite das ranghöchste, das dort lebt — sein Rand berührt den
    // Straßenrand (`randM` + seine Reichweite), die übrigen bleiben, wo ihre Zelle sie hinlegt (das Straßendorf: eine Zeile Orte je
    // Seite). Städte (Stufe ≥ 1) stehen im Raster ihres Rangs.
    SIEDLUNG.trasse = { zugM: 1000, randM: 4 };
    // je Größen-Klasse des DORF die Häuserzahl, die eine Epoche ohne Zahl verlangt (jede liegt in ihrer Klasse, gate:settlement Z)
    // (die untere Wand jeder Klasse über dem Dorf: fachwerk GROESSE_BAND, die Orte Christallers — M 211 · A 421 · B 2 105 · P 21 053)
    var GROESSE_N = { weiler: 6, dorf: 12, markt: 211, stadt: 421, grossstadt: 2105, metropole: 21053 };
    // die Wand des Ziel-Gesetzes: so viele Häuser verlangt eine Stadt höchstens (DORF nZiel, die oberste Rang-Stufe)
    var GROESSE_WAND = 500;

// ════ (Grenze des Umzugs) ════

    // DER SAMEN-KERN beim Namen (E1): die Mischer und der Zufall am Ort liegen in samen-core.js (`__samenCore`), gelesen je Ruf
    // am globalen Namen; fehlt er, bricht der Ruf beim Namen.
    function samenKern() {
        var S = root.__samenCore;
        if (!S || !S.samenOrt) throw new Error("stadt-core: der Samen-Kern fehlt (samen-core.js lädt vor stadt-core.js)");
        return S;
    }
    // der Rang-Schlüssel einer Zelle aus ihrem Hash (fmix32, eine Bijektion: zwei Hashes tragen nie denselben Schlüssel) —
    // der Mischer `mischeMurmur` des Samen-Kerns
    function rangSchluessel(h) {
        return samenKern().mischeMurmur(h);
    }
    // DIE FASSUNG DER OBERSTEN STUFE (stadt-groesse-1, Karte 2 Klasse „Stadt-Größe“): ihr Schwanz endet nicht an der Wand des
    // Plans (`GROESSE_WAND`) — eine Stadt darüber ist ein Netz von Kacheln (`viertelWort`, die Kosten je Kachel am Schirm, nie an
    // ihrer Zahl) und steht bis dorthin, wo ihre Ringe (`stadtRinge`) die Seite des obersten Rasters erreichen: so liegt jede ihrer
    // Kacheln in den 3 × 3 Blöcken um den Block ihrer Mitte (`siedlungsStaedte`). Bis hier stand jede Stadt der Welt an der Wand
    // (Rang-Gesetz in node, 64 × 64 km je Saat: 36–57 Städte AN ihr, keine darüber) — 10³ … 10⁴ Häuser trug nur ein Wort.
    var RANG_WAND = {};
    // DIE WAND DER LANDSTADT (DER RANG-SCHNITT): höchstens so viele Häuser wie die Einwohner des Orts der obersten Ordnung
    // Christallers (`SIEDLUNG.wandEinwohner`, L 500 000) ÷ `haushalt` — die Fassung des Rasters (unten) ist die zweite Wand
    // — liegen die Ringe der Landstadt unter der Seite des Rasters, ist sie die kleinere (`stadtRinge` steigt mit der Zahl): die
    // Suche der Fassung (kalt 1,3 s bei 70 Zellen) entfällt
    function rangWand(S) {
        var w = S.wandEinwohner && S.dorf ? Math.round(S.wandEinwohner / S.dorf.haushalt) : 0;
        if (!w) return rangFassung(S);
        var n = S.rang[S.rang.length - 1].zellen,
            k = "w" + n + ":" + w;
        if (!RANG_WAND[k]) RANG_WAND[k] = stadtRinge(w) < n ? w : Math.min(w, rangFassung(S));
        return RANG_WAND[k];
    }
    function rangFassung(S) {
        var n = S.rang[S.rang.length - 1].zellen;
        if (RANG_WAND[n]) return RANG_WAND[n];
        var lo = GROESSE_WAND,
            hi = 2 * GROESSE_WAND;
        while (stadtRinge(hi) < n) (lo = hi), (hi *= 2);
        while (hi - lo > 1) {
            var m = (lo + hi) >> 1;
            if (stadtRinge(m) < n) lo = m;
            else hi = m;
        }
        return (RANG_WAND[n] = lo);
    }
    // DIE EINE GRÖSSE einer Siedlung aus ihrem Zell-Hash h und ihrer Stufe (die Auto-Zelle, das Start-Dorf, der Akt ohne Zahl)
    function siedlungsGroesse(S, h, stufe) {
        var L = stufe | 0;
        if (L <= 0) return S.nHMin + ((h >>> 24) % S.nHSpan);
        var u = (rangSchluessel((h ^ 0x9e3779b9) >>> 0) >>> 8) / 16777216;
        var a = S.rang[L - 1].nH;
        var k = L < S.rang.length ? 1 - a / S.rang[L].nH : 1; // die oberste ist offen bis zur Fassung ihres Rasters
        return Math.min(rangWand(S), Math.floor(a / (1 - k * u)));
    }
    // die größte Größe der Stufe L: wo die nächste beginnt, über der obersten die Fassung ihres Rasters
    function stufeBis(S, L) {
        return L < S.rang.length ? S.rang[L].nH : rangWand(S);
    }
    // die Reichweite eines Orts mit nH Häusern um seinen Anker (m)
    function siedlungsReich(S, nH) {
        return S.reichM.kern + S.reichM.jeWurzel * Math.sqrt(nH);
    }
    // die Seite des Felds eines Dorfs in Zellen (`SIEDLUNG.dorf`): das Land seiner mittleren Leute bei `menschenKm2`, gerundet
    // auf ganze Zellen; ohne Zeile 1 (jede Zelle wie bis zum DICHTE-Schnitt)
    function dorfRaster(S) {
        var D = S.dorf;
        if (!D) return 1;
        var landM2 = ((S.nHMin + (S.nHSpan - 1) / 2) * D.haushalt * 1e6) / D.menschenKm2;
        return Math.max(1, Math.round(Math.sqrt(landM2) / S.cellM));
    }
    // das Land je Dorf (m²): sein Feld — Leser: die Flur (fachwerk `flurPlan`, die Gemarkung)
    function siedlungsLand(S) {
        var n = dorfRaster(S);
        return n * n * S.cellM * S.cellM;
    }
    // DIE EPOCHEN-LEGENDE einer Siedlung aus ihrem Samen: jede dritte trägt eine Epoche der Tafel (DP.epoche fixiert Region und
    // Zeit), die übrigen würfelt der Same (undefined). Bis siedlung.K2 rechnete sie der Wirt (`_siedlungEpoche`), byte-gleich.
    function siedlungsEpoche(seed) {
        var namen = Object.keys(fachwerkKern().EPOCHEN);
        var h = (Math.imul(seed >>> 0 || 1, 2654435761) + 0x9e3779b9) >>> 0;
        h = (h ^ (h >>> 16)) >>> 0;
        if (h % 3 !== 0) return undefined;
        return namen[(h >>> 4) % namen.length];
    }
    // DIE ZELLE DER WELT (siedlung.K2): `zellHash(cx, cz)` reicht der Wirt (FNV-1a über „<Welt-Same>:dorf:cx,cz"), der Kern
    // entscheidet Existenz (1 von `rarity`), Anker (die Zell-Mitte ± ¼ Zelle aus den Bits >>>8 und >>>16), Stufe, Größe, Reichweite
    // und die Verdrängung. `memo` (eine Map je Welt-Same und Trassen-Stand) hält Orte, Sieger und Urteile. `T` (die Trassen der
    // Welt): {segs: [[x0, z0, x1, z1] …], lebt(seed)} — das Dorf im Band einer Trasse rückt an ihre Flanke (`SIEDLUNG.trasse`,
    // `trasseLos`). Rückgabe {seed, nH, stufe, x, z, reichM, trasse} oder null (kein Dorf, verdrängt).
    function siedlungsZelle(S, cx, cz, zellHash, memo, T) {
        var M = memo || new Map();
        var R = rangWelt(S, zellHash, M);
        var o = R.ort(cx, cz);
        if (!o || !R.steht(o)) return null;
        var nH = R.groesse(o),
            st = R.stufeVon(o),
            reich = siedlungsReich(S, nH),
            x = o.x,
            z = o.z,
            // DER ORT, DER SCHON STEHT (`T.fest`: ein Spieler sah ihn, bevor die Trasse lag), bleibt, wo er stand — die Trasse ordnet nur,
            // was noch niemand sah; kein Straßenbau löscht fremdes Werk
            a = T && T.segs && T.segs.length && !st && !(T.fest && T.fest(cx, cz)) ? trasseAm(S, T.segs, x, z) : null;
        if (a) {
            var f = trasseFlanke(S, R, M, T, a.i, a.k, a.s, a);
            if (f && f.o === o) {
                x = f.x;
                z = f.z;
            } else {
                // DER ORT AN DER FLANKE VERDRÄNGT (wie der Rang, `steht`): wer sein Los verlor und in der Reichweite eines Dorfs an
                // der Flanke liegt (sein Los und die Nachbarn, beide Seiten), steht nicht — sonst lägen zwei Orte ineinander
                for (var dk = -1; dk <= 1; dk++)
                    for (var s = -1; s <= 1; s += 2) {
                        var w = trasseFlanke(S, R, M, T, a.i, a.k + dk, s, a);
                        if (w && w.o !== o && Math.hypot(w.x - x, w.z - z) < w.reich + reich) return null;
                    }
                a = null;
            }
        }
        return { seed: o.h || 1, nH: nH, stufe: st, x: x, z: z, reichM: reich, trasse: a ? a.i : -1 };
    }
    // DER STEHENDE ORT HÄLT SEINEN GRUND: läge der Kandidat o an der Flanke von Los a in der Reichweite eines Orts, der schon steht
    // (`T.fest`, an seinem eigenen Ort), zieht er nicht — die Zellen um die Flanke, je Zelle ihr Ort ohne Trasse
    function trasseFestNah(S, R, T, a, o) {
        if (!T.fest) return false;
        var g = T.segs[a.i],
            C = S.cellM,
            t = (a.k + 0.5) * C,
            r = siedlungsReich(S, R.groesse(o)),
            d = a.s * (S.trasse.randM + r),
            x = g[0] + a.ux * t - a.uz * d,
            z = g[1] + a.uz * t + a.ux * d;
        for (var cx = Math.floor(x / C) - 1; cx <= Math.floor(x / C) + 1; cx++)
            for (var cz = Math.floor(z / C) - 1; cz <= Math.floor(z / C) + 1; cz++) {
                if (!T.fest(cx, cz)) continue;
                var f = R.ort(cx, cz);
                if (f && R.steht(f) && Math.hypot(f.x - x, f.z - z) < r + siedlungsReich(S, R.groesse(f))) return true;
            }
        return false;
    }
    // DAS DORF AN DER FLANKE von Los k, Seite s der Trasse i: der Sieger des Loses (`trasseLos`) an seinem Ort — die Mitte des
    // Loses auf der Trasse, um `randM` + seine Reichweite zur Seite — {o, x, z, reich} oder null (kein Los dort, kein Sieger)
    function trasseFlanke(S, R, M, T, i, k, s, a) {
        var g = T.segs[i],
            t = (k + 0.5) * S.cellM;
        if (k < 0 || t > Math.hypot(g[2] - g[0], g[3] - g[1])) return null;
        var o = trasseLos(S, R, M, T, { i: i, k: k, s: s, ux: a.ux, uz: a.uz });
        if (!o) return null;
        var reich = siedlungsReich(S, R.groesse(o)),
            d = s * (S.trasse.randM + reich);
        return { o: o, x: g[0] + a.ux * t - a.uz * d, z: g[1] + a.uz * t + a.ux * d, reich: reich };
    }
    // DIE TRASSE AM PUNKT (x, z): die nächste der Trassen `segs`, auf deren Länge er fällt und die näher als `zugM` liegt —
    // {i, k, s, d, ux, uz}: ihr Index, das Los k (Zellen-Längen ab ihrem Anfang, seine Mitte liegt auf ihr), die Seite s (±1 zur
    // Normalen (−uz, ux)), der Abstand und ihre Richtung — oder null
    function trasseAm(S, segs, x, z) {
        var best = null;
        for (var i = 0; i < segs.length; i++) {
            var g = segs[i],
                L = Math.hypot(g[2] - g[0], g[3] - g[1]);
            if (!(L > 0)) continue;
            var ux = (g[2] - g[0]) / L,
                uz = (g[3] - g[1]) / L,
                t = (x - g[0]) * ux + (z - g[1]) * uz,
                d = (z - g[1]) * ux - (x - g[0]) * uz,
                k = Math.floor(t / S.cellM);
            if (t < 0 || (k + 0.5) * S.cellM > L || Math.abs(d) > S.trasse.zugM) continue;
            if (!best || Math.abs(d) < best.d) best = { i: i, k: k, s: d < 0 ? -1 : 1, d: Math.abs(d), ux: ux, uz: uz };
        }
        return best;
    }
    // DIE DÖRFER AN DEN FLANKEN IM RECHTECK [x0, x1] × [z0, z1]: ein Dorf an der Flanke liegt bis `zugM` fern von seiner Zelle —
    // die Ringe der Zellen um den Spieler (der Wirt, `_tickAutoSettlement`) fänden es nie; er fragt hier nach ihren Zellen.
    // Je Trasse die Lose, deren Mitte das Rechteck trifft, je Seite der Sieger (`trasseFlanke`) — [[cx, cz] …]
    function trassenOrte(S, x0, z0, x1, z1, zellHash, memo, T) {
        var aus = [];
        if (!T || !T.segs || !T.segs.length) return aus;
        var M = memo || new Map(),
            R = rangWelt(S, zellHash, M),
            C = S.cellM,
            Rand = S.trasse.randM + C;
        for (var i = 0; i < T.segs.length; i++) {
            var g = T.segs[i],
                L = Math.hypot(g[2] - g[0], g[3] - g[1]);
            if (!(L > 0)) continue;
            var a = { ux: (g[2] - g[0]) / L, uz: (g[3] - g[1]) / L },
                t0 = Infinity,
                t1 = -Infinity,
                d0 = Infinity,
                d1 = -Infinity;
            for (var p = 0; p < 4; p++) {
                var x = p & 1 ? x1 : x0,
                    z = p & 2 ? z1 : z0,
                    t = (x - g[0]) * a.ux + (z - g[1]) * a.uz,
                    d = (z - g[1]) * a.ux - (x - g[0]) * a.uz;
                t0 = Math.min(t0, t);
                t1 = Math.max(t1, t);
                d0 = Math.min(d0, d);
                d1 = Math.max(d1, d);
            }
            if (d0 > Rand || d1 < -Rand) continue; // die Flanken liegen nah an der Trasse (`randM` + eine Reichweite)
            for (var k = Math.max(0, Math.floor(t0 / C) - 1); k <= Math.floor(t1 / C); k++)
                for (var s = -1; s <= 1; s += 2) {
                    var f = trasseFlanke(S, R, M, T, i, k, s, a);
                    if (f && f.x >= x0 && f.x <= x1 && f.z >= z0 && f.z <= z1) aus.push([f.o.cx, f.o.cz]);
                }
        }
        return aus;
    }
    // DAS LOS EINER TRASSE (Trasse a.i, Los a.k, Seite a.s): das ranghöchste Dorf, das steht, lebt (`T.lebt`, der Mensch baut dort)
    // und dessen Anker in diesem Los liegt — es rückt an die Flanke; gemerkt in `M` (Schlüssel w)
    function trasseLos(S, R, M, T, a) {
        var key = "w" + a.i + ":" + a.k + ":" + a.s;
        if (M.has(key)) return M.get(key);
        var g = T.segs[a.i],
            C = S.cellM,
            Z = S.trasse.zugM,
            x0 = Infinity,
            x1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        for (var p = 0; p < 2; p++)
            for (var q = 0; q < 2; q++) {
                var t = (a.k + p) * C,
                    d = a.s * q * Z,
                    px = g[0] + a.ux * t - a.uz * d,
                    pz = g[1] + a.uz * t + a.ux * d;
                x0 = Math.min(x0, px);
                x1 = Math.max(x1, px);
                z0 = Math.min(z0, pz);
                z1 = Math.max(z1, pz);
            }
        // der Anker liegt in seiner Zelle ± ¼ Zelle um die Mitte (`rangWelt` roh): die Zellen, deren Anker das Rechteck trifft
        var best = null;
        for (var cx = Math.floor((x0 + C / 4) / C) - 1; cx <= Math.floor((x1 - C / 4) / C); cx++)
            for (var cz = Math.floor((z0 + C / 4) / C) - 1; cz <= Math.floor((z1 - C / 4) / C); cz++) {
                var o = R.ort(cx, cz);
                if (!o || (best && o.rang <= best.rang) || R.stufeVon(o) || !T.lebt(o.h || 1) || !R.steht(o)) continue;
                if (T.fest && T.fest(cx, cz)) continue; // der Ort, der schon steht, zieht nicht an die Flanke
                var b = trasseAm(S, T.segs, o.x, o.z);
                if (b && b.i === a.i && b.k === a.k && b.s === a.s && !trasseFestNah(S, R, T, a, o)) best = o;
            }
        M.set(key, best);
        return best;
    }
    // DIE STÄDTE ÜBER DER WAND um die Zelle (cx, cz) (stadt-groesse-1): die Sieger der obersten Stufe in den 3 × 3 Blöcken um
    // ihren Block, die stehen und mehr Häuser tragen, als EIN Plan fasst (`STADT_FUNKTION.voll`) — [{cx, cz, seed, nH, x, z}];
    // die Zelle des Siegers ist die Mitte (Kachel 0, 0) seiner Stadt, ihre Ringe reichen nie über die Nachbar-Blöcke
    // (`rangWand`). `r` (1): so viele Blöcke um den eigenen fragt die Ferne (die Sicht reicht weiter als eine Kachel). Eine reine
    // Funktion der Welt-Saat (`memo` teilt sich mit `siedlungsZelle`). Leser: der Wirt (`_rangStaedte`).
    function siedlungsStaedte(S, cx, cz, zellHash, memo, r) {
        var R = rangWelt(S, zellHash, memo),
            L = S.rang.length,
            n = S.rang[L - 1].zellen,
            bx0 = Math.floor(cx / n),
            bz0 = Math.floor(cz / n),
            b = Math.max(1, r | 0),
            aus = [];
        if (R.gitter) {
            // im Sechseck: die Orte der obersten Stufe im Quadrat von (2b + 1) Abständen um die Zelle
            var C = S.cellM,
                W = (b + 0.5) * R.gitter.abstand(L),
                P = R.gitter.kasten(L, (cx + 0.5) * C - W, (cz + 0.5) * C - W, (cx + 0.5) * C + W, (cz + 0.5) * C + W);
            for (var q = 0; q < P.length; q++) {
                var g = R.gitterOrt(P[q]);
                if (!R.steht(g)) continue;
                var gH = R.groesse(g);
                if (gH > STADT_FUNKTION.voll) aus.push({ cx: g.cx, cz: g.cz, seed: g.h || 1, nH: gH, x: g.x, z: g.z });
            }
            return aus;
        }
        for (var bx = bx0 - b; bx <= bx0 + b; bx++)
            for (var bz = bz0 - b; bz <= bz0 + b; bz++) {
                var o = R.sieger(L, bx, bz);
                if (!o || R.stufeVon(o) !== L || !R.steht(o)) continue;
                var nH = R.groesse(o);
                if (nH > STADT_FUNKTION.voll) aus.push({ cx: o.cx, cz: o.cz, seed: o.h || 1, nH: nH, x: o.x, z: o.z });
            }
        return aus;
    }
    // DAS SECHSECK EINER WELT (`SIEDLUNG.gitter`): Punkte p(i, j) = o + i·a₁ + j·a₂, a₁ = (d, 0), a₂ = (d/2, d·√3/2), d der
    // Abstand der untersten Ordnung; die Lage o aus dem Hash der Zelle 0,0 (je Welt-Same ein Gitter, gemerkt in `M`, Schlüssel g).
    // Die Stufe eines Punkts: das Teilgitter vom Index 3 sind die Punkte mit i ≡ j (mod 3), in seiner Basis (a₁ + a₂, 2a₂ − a₁)
    // wieder ein Sechseck — so oft, wie es Stufen gibt. `zelle(cx, cz)`: der Punkt in der Welt-Zelle oder null (d ≫ Zelle: höchstens
    // einer, eine der vier Ecken der Masche um ihre Mitte); `kasten(L, …)`: die Punkte der Stufe genau L im Rechteck
    function sechseck(S, zellHash, M) {
        var g = M.get("g");
        if (g) return g;
        var d = S.rang[0].abstandKm * 1000,
            h = (d * Math.sqrt(3)) / 2,
            s = zellHash(0, 0) >>> 0,
            ox = ((s & 0xffff) / 65536) * d,
            oz = ((s >>> 16) / 65536) * h,
            C = S.cellM,
            N = S.rang.length;
        var stufe = function (i, j) {
            var st = 1;
            while (st < N && (((j - i) % 3) + 3) % 3 === 0) {
                var q = (j - i) / 3;
                i += q;
                j = q;
                st++;
            }
            return st;
        };
        var punkt = function (i, j) {
            return { x: ox + i * d + (j * d) / 2, z: oz + j * h, st: stufe(i, j) };
        };
        g = {
            abstand: function (L) {
                return d * Math.pow(Math.sqrt(3), L - 1);
            },
            zelle: function (cx, cz) {
                var fj = ((cz + 0.5) * C - oz) / h,
                    fi = ((cx + 0.5) * C - ox - (fj * d) / 2) / d;
                for (var a = 0; a < 2; a++)
                    for (var b = 0; b < 2; b++) {
                        var i = Math.floor(fi) + a,
                            j = Math.floor(fj) + b,
                            x = ox + i * d + (j * d) / 2,
                            z = oz + j * h;
                        if (Math.floor(x / C) === cx && Math.floor(z / C) === cz) return punkt(i, j);
                    }
                return null;
            },
            kasten: function (L, x0, z0, x1, z1) {
                var aus = [];
                for (var j = Math.floor((z0 - oz) / h); j <= Math.ceil((z1 - oz) / h); j++)
                    for (var i = Math.floor((x0 - ox - (j * d) / 2) / d); i <= Math.ceil((x1 - ox - (j * d) / 2) / d); i++) {
                        var p = punkt(i, j);
                        if (p.st === L && p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1) aus.push(p);
                    }
                return aus;
            },
        };
        M.set("g", g);
        return g;
    }
    // DIE RANG-WELT EINER SAAT: Ort, Sieger je Block und Stufe, Stufe, Größe und Stand eines Orts (die Verdrängung) — die
    // Fragen von `siedlungsZelle` und `siedlungsStaedte` an EIN Gedächtnis `memo` (die Schlüssel o/s/t/l wie bisher)
    function rangWelt(S, zellHash, memo) {
        var M = memo || new Map();
        // DER ORT EINER ZELLE OHNE GEDÄCHTNIS (stadt-groesse-2): die Suche der Sieger liest je Block n² Zellen — über der Wand der
        // obersten Stufe reicht die Frage `steht` so weit, dass Tausende ferne Orte je gefragter Zelle im Gedächtnis standen (an der
        // Mess-Wiese 17 383 statt 1 104 Einträge), der Gang des Registers räumte sie und kam nie zu den Gedächtnissen davor
        // (gate:takt T16). Gemerkt wird nur der gefragte Ort (`ort`); der Sieger gleicht ihm über seine Zelle (`gleich`)
        var gleich = function (a, b) {
            return a === b || (!!a && !!b && a.cx === b.cx && a.cz === b.cz);
        };
        var G = S.gitter ? sechseck(S, zellHash, M) : null;
        // der Ort eines Gitterpunkts p (Stufe p.st): seine Zelle, ihr Hash, sein Anker der Punkt selbst
        var gitterOrt = function (p) {
            var cx = Math.floor(p.x / S.cellM),
                cz = Math.floor(p.z / S.cellM),
                k = "o" + cx + "," + cz;
            if (M.has(k)) return M.get(k);
            var h = zellHash(cx, cz) >>> 0;
            var o = { cx: cx, cz: cz, h: h, rang: rangSchluessel(h), x: p.x, z: p.z, g: p.st };
            M.set(k, o);
            return o;
        };
        var roh = function (x, z) {
            var k = "o" + x + "," + z;
            if (M.has(k)) return M.get(k);
            var p = G && G.zelle(x, z);
            if (p) return gitterOrt(p);
            var h = zellHash(x, z) >>> 0;
            var o = null;
            if (h % S.rarity === 0) {
                var jx = (((h >>> 8) & 0xff) / 255 - 0.5) * S.cellM * 0.5;
                var jz = (((h >>> 16) & 0xff) / 255 - 0.5) * S.cellM * 0.5;
                o = { cx: x, cz: z, h: h, rang: rangSchluessel(h), x: (x + 0.5) * S.cellM + jx, z: (z + 0.5) * S.cellM + jz };
            }
            return o;
        };
        var ort = function (x, z) {
            var k = "o" + x + "," + z;
            if (M.has(k)) return M.get(k);
            var o = roh(x, z);
            M.set(k, o);
            return o;
        };
        var sieger = function (L, bx, bz) {
            var k = "s" + L + ":" + bx + "," + bz;
            if (M.has(k)) return M.get(k);
            var n = S.rang[L - 1].zellen;
            var best = null;
            for (var i = 0; i < n; i++)
                for (var j = 0; j < n; j++) {
                    var o = roh(bx * n + i, bz * n + j);
                    if (o && (!best || o.rang > best.rang)) best = o;
                }
            M.set(k, best);
            return best;
        };
        // der Sieger des Felds eines Dorfs (Seite `dN` Zellen): unter seinen Zellen das Dorf (Stufe 0), das vor den Städten steht
        // (`stehtRang`), mit dem höchsten Rang-Schlüssel — ein Feld unter dem Reich einer Stadt trägt keins
        var dN = dorfRaster(S);
        var dorfSieger = function (bx, bz) {
            var k = "d" + bx + "," + bz;
            if (M.has(k)) return M.get(k);
            var best = null;
            for (var i = 0; i < dN; i++)
                for (var j = 0; j < dN; j++) {
                    var o = roh(bx * dN + i, bz * dN + j);
                    if (o && (!best || o.rang > best.rang) && !stufeVon(o) && stehtRang(o)) best = o;
                }
            M.set(k, best);
            return best;
        };
        var stufeVon = function (o) {
            if (G) return o.g || 0;
            var k = "t" + o.cx + "," + o.cz;
            if (M.has(k)) return M.get(k);
            var st = 0;
            for (var L = S.rang.length; L >= 1 && !st; L--) {
                var n = S.rang[L - 1].zellen;
                if (gleich(sieger(L, Math.floor(o.cx / n), Math.floor(o.cz / n)), o)) st = L;
            }
            M.set(k, st);
            return st;
        };
        var groesse = function (o) {
            return siedlungsGroesse(S, o.h, stufeVon(o));
        };
        var hoeher = function (w, o) {
            var a = stufeVon(w);
            var b = stufeVon(o);
            return a > b || (a === b && w.rang > o.rang);
        };
        // der Ort steht, wenn kein höherer, der steht, in Reichweite liegt (der Rang steigt in jeder Frage: die Kette endet) —
        // das Dorf dazu nur als Sieger seines Felds (`dorfRaster`, DAS DORF HAT SEIN LAND)
        var steht = function (o) {
            var k = "l" + o.cx + "," + o.cz;
            if (M.has(k)) return M.get(k);
            var ja = stehtRang(o) && (dN < 2 || stufeVon(o) > 0 || gleich(dorfSieger(Math.floor(o.cx / dN), Math.floor(o.cz / dN)), o));
            M.set(k, ja);
            return ja;
        };
        var stehtRang = function (o) {
            var k = "r" + o.cx + "," + o.cz;
            if (M.has(k)) return M.get(k);
            var so = stufeVon(o);
            var ro = siedlungsReich(S, groesse(o));
            var ja = true;
            for (var L = S.rang.length; L >= Math.max(1, so) && ja; L--) {
                var n = S.rang[L - 1].zellen;
                var B = n * S.cellM;
                var D = ro + siedlungsReich(S, stufeBis(S, L));
                if (G) {
                    var P = G.kasten(L, o.x - D, o.z - D, o.x + D, o.z + D);
                    for (var q = 0; q < P.length && ja; q++) {
                        var v = gitterOrt(P[q]);
                        if (gleich(v, o) || !hoeher(v, o)) continue;
                        if (Math.hypot(v.x - o.x, v.z - o.z) < ro + siedlungsReich(S, groesse(v)) && steht(v)) ja = false;
                    }
                    continue;
                }
                for (var bx = Math.floor((o.x - D) / B); bx <= Math.floor((o.x + D) / B) && ja; bx++)
                    for (var bz = Math.floor((o.z - D) / B); bz <= Math.floor((o.z + D) / B) && ja; bz++) {
                        var w = sieger(L, bx, bz);
                        if (!w || gleich(w, o) || stufeVon(w) !== L || !hoeher(w, o)) continue;
                        if (Math.hypot(w.x - o.x, w.z - o.z) < ro + siedlungsReich(S, groesse(w)) && steht(w)) ja = false;
                    }
            }
            M.set(k, ja);
            return ja;
        };
        return { ort: ort, sieger: sieger, stufeVon: stufeVon, groesse: groesse, steht: steht, gitter: G, gitterOrt: gitterOrt };
    }
    // ── DIE STADT IST EIN NETZ VON KACHELN (w28-stadt-funktion · w28-stadt-netz): ein Wort bis zur Wand `voll` gründet EINEN Plan
    // wie bisher — ein Dorf ist ein Dorf. Eine Stadt über der Wand ist ein Gewebe aus KACHELN im Raster der Welt-Zellen
    // (`SIEDLUNG.cellM`): die Kachel füllt ihre Zelle ganz (kein Radius, kein Kreis), ihre Straßen verlassen sie durch TORE an den
    // Kanten, und die Tore einer Kante kommen aus dem Samen der KANTE (`kachelTore`: Same der Stadt, Achse, Kanten-Id) — beide
    // Nachbarn lesen dieselbe Funktion, keiner kennt den anderen (wie die Naht der Gelände-Chunks): die Straßen treffen sich an
    // jeder Kante von selbst. ZWEI STUFEN EINES PLANS: Stufe 1 (`kachelNetz`: Tore, Straßen, Kreuzungen, Blöcke — unter 1 ms,
    // byte-stabil; die Stadt in der Ferne liest dieselbe Stufe) und Stufe 2 (Lose und Häuser auf diesem Netz: `exportSettlement`
    // mit `dp.kachel`, `dorfLayout` liest das Netz statt des gewachsenen `strassengraph`). Welche Kachel zur Stadt gehört und wie
    // viele Häuser sie verlangt, sagt `viertelWort`: Ringe um die Mitte, Ring ρ trägt 8ρ Kacheln, von innen voll (`jeKachel`: so
    // viele trägt das Netz einer Kachel), der letzte Ring füllt seine Plätze der Reihe nach (die Kanten vor den Ecken) und gibt
    // dem letzten den Rest — die Summe aller Kacheln ist die Zahl des Worts (ein Rest unter `rest` Häusern trägt keine).
    // Zustandslos: die Frage nach einer Kachel kostet gleich viel in einer Stadt von 10³ wie von 10⁶ Häusern. Jede Kachel erbt
    // Region, Jahr und Spanne der Mitte (`erbe`, DORF liest sie). Bis w28-stadt-funktion klemmte der Kern jedes Wort still an
    // die Wand („dorf 7 1000" stand mit 490 Losen); bis w28-stadt-netz war die Stadt über der Wand ein runder Kern von 500 und
    // runde Viertel in 1024 m — im Bild ein ummauertes Dorf und Dörfer auf der Wiese (am echten Grund 357 Lose von 490 auf
    // r 435 m: 6 Häuser je Hektar; die Kachel trägt dort 193–194 auf 6,5 ha: 30 je Hektar, Spike 15.11.).
    var STADT_FUNKTION = { voll: GROESSE_WAND, schritt: 1, rest: 8 };
    var STADT_NETZ = { tore: 5, spiel: 0.4, jeKachel: 190, torLueckeM: 3.5, mauerInnenM: 2.4, turmJeM: 42 };
    // der Hash des Netzes: jede Zahl mischt den Stand (fmix32) — (a, b) und (b, a) tragen verschiedene Werte; die Art
    // `samenOrt.netz` des Samen-Kerns (E1)
    function netzHash() {
        var N = samenKern().samenOrt.netz;
        return N.apply(null, arguments);
    }
    // DIE TORE EINER KANTE: der Schlüssel ist die KANTE — achse 1 die senkrechte bei x = kx · M (zwischen den Kacheln kx − 1 und
    // kx der Reihe kz), achse 2 die waagrechte bei z = kz · M —, je Tor sein Ort längs der Kante (m ab ihrem Anfang), geschichtet
    // mit Spiel. Beide Nachbarn der Kante fragen mit demselben Schlüssel.
    function kachelTore(samen, achse, kx, kz, mass) {
        var S = mass || STADT_NETZ, N = S.tore, M = SIEDLUNG.cellM, t = [];
        for (var j = 0; j < N; j++) t.push(((j + (1 - S.spiel) / 2 + S.spiel * (netzHash(samen, achse, kx, kz, j) / 4294967296)) * M) / N);
        return t;
    }
    // die Straße j einer Reihe (achse 1: Ost–West, die Reihe iz · achse 2: Nord–Süd, die Spalte ix) ist Hauptstraße über ALLE
    // Kacheln ihrer Reihe: eine je Reihe und Spalte
    function kachelHaupt(samen, achse, reihe, j, mass) {
        return netzHash(samen, 7 + achse, reihe) % (mass || STADT_NETZ).tore === j;
    }
    // STUFE 1 — DAS NETZ DER KACHEL (ix, iz), lokal um ihre Mitte: die Straße Ost–West j läuft vom Tor j der West-Kante zum Tor j
    // der Ost-Kante, Nord–Süd ebenso, je als glatte Kurve (an beiden Kanten senkrecht: die Straße läuft im Nachbarn in derselben
    // Richtung weiter); ihre Kreuzungen sind die Knoten, die Maschen die Blöcke. Der Graph hat die Form des `strassengraph`
    // ({nodes, edges[{a, b, pts[{x, z, th}], w, gen, len}], gates}); Knoten 0 ist die Kreuzung der beiden Hauptstraßen.
    // prettier-ignore
    function kachelNetz(samen, ix, iz, mass) {
        const S=mass||STADT_NETZ, N=S.tore, M=SIEDLUNG.cellM, h=M/2, DS=3, glatt=t=>t*t*(3-2*t);
        const zW=kachelTore(samen,1,ix,iz,S), zE=kachelTore(samen,1,ix+1,iz,S), xN=kachelTore(samen,2,ix,iz,S), xS=kachelTore(samen,2,ix,iz+1,S);
        const Z=(j,x)=>zW[j]-h+(zE[j]-zW[j])*glatt((x+h)/M), X=(i,z)=>xN[i]-h+(xS[i]-xN[i])*glatt((z+h)/M);
        const kr=[];
        for(let j=0;j<N;j++){ kr.push([]); for(let i=0;i<N;i++){ let x=xN[i]-h, z=Z(j,x); for(let q=0;q<4;q++){ x=X(i,z); z=Z(j,x); } kr[j].push({x,z}); } }
        let j0=N>>1, i0=N>>1; for(let q=0;q<N;q++){ if(kachelHaupt(samen,1,iz,q,S)) j0=q; if(kachelHaupt(samen,2,ix,q,S)) i0=q; }
        const nodes=[kr[j0][i0]], id=new Map([[j0*N+i0,0]]), edges=[], gates=[];
        const knoten=(j,i)=>{ const k=j*N+i; if(!id.has(k)){ id.set(k,nodes.length); nodes.push(kr[j][i]); } return id.get(k); };
        const rand=p=>{ nodes.push(p); return nodes.length-1; };
        const stueck=(a,b,A,B,f,gen)=>{ const n=Math.max(2,Math.round(Math.hypot(B.x-A.x,B.z-A.z)/DS)), pts=[];
            for(let k=0;k<=n;k++) pts.push(f(k/n));
            for(let k=0;k<=n;k++){ const p=pts[Math.min(n-1,k)], q=pts[Math.min(n-1,k)+1]; pts[k].th=Math.atan2(q.z-p.z,q.x-p.x); }
            edges.push({a,b,pts,w:gen===0?fachwerkKern().DORF_NORM.strasseW:fachwerkKern().DORF_NORM.strasseW*0.78,gen,len:n*DS}); };
        for(let j=0;j<N;j++){ const gen=kachelHaupt(samen,1,iz,j,S)?0:1, P=[{x:-h,z:zW[j]-h}].concat(kr[j],[{x:h,z:zE[j]-h}]), K=[rand(P[0])].concat(kr[j].map((_,i)=>knoten(j,i)),[rand(P[P.length-1])]);
            for(let s=0;s+1<P.length;s++) stueck(K[s],K[s+1],P[s],P[s+1],t=>{ const x=P[s].x+(P[s+1].x-P[s].x)*t; return {x, z:Z(j,x)}; },gen);
            gates.push({th:Math.PI},{th:0}); }
        for(let i=0;i<N;i++){ const gen=kachelHaupt(samen,2,ix,i,S)?0:1, P=[{x:xN[i]-h,z:-h}].concat(kr.map(r=>r[i]),[{x:xS[i]-h,z:h}]), K=[rand(P[0])].concat(kr.map((_,j)=>knoten(j,i)),[rand(P[P.length-1])]);
            for(let s=0;s+1<P.length;s++) stueck(K[s],K[s+1],P[s],P[s+1],t=>{ const z=P[s].z+(P[s+1].z-P[s].z)*t; return {x:X(i,z), z}; },gen);
            gates.push({th:-Math.PI/2},{th:Math.PI/2}); }
        const bloecke=[], ecke=(jj,ii)=>(jj>=0&&jj<N&&ii>=0&&ii<N)?kr[jj][ii]:{x:ii<0?-h:ii>=N?h:kr[Math.max(0,Math.min(N-1,jj))][ii].x, z:jj<0?-h:jj>=N?h:kr[jj][Math.max(0,Math.min(N-1,ii))].z};
        for(let j=-1;j<N;j++) for(let i=-1;i<N;i++) bloecke.push([ecke(j,i),ecke(j,i+1),ecke(j+1,i+1),ecke(j+1,i)].map(p=>[Math.round(p.x*100)/100,Math.round(p.z*100)/100]));
        return {nodes, edges, gates, bloecke, tore:{w:zW, o:zE, n:xN, s:xS}, m:M}; }
    // DER WIEDERAUFBAU (mensch.kopplung.antwort#3): fällt ein Viertel (der Kreis A {x, z, r, jahr}, plan-lokal), plant der Ort es
    // im Jahr des Neubaus nach dem Recht der geplanten Stadt neu — das Raster der Kachel (`STADT_NETZ`: Teilung SIEDLUNG.cellM /
    // tore, die Breiten des Netzes Stufe 1, die Achse durch die Mitte als Hauptstraße, ab `landstrasseQuerschnitt` des Jahrs
    // mit dessen Fahrbahn), gedreht nach der Richtung, die das gefallene Netz trug (`th`), gerade bis an den Kreis; jeder Block
    // trägt in seiner Mitte EINE Gasse (quer zur Achse: die Reihe im Blockinnern); eine Strecke, deren Band einen stehenden
    // Grundriss oder den Platz berührt (`frei`), fällt; jeder Stumpf des alten Netzes am Kreis (`an` {x, z}) schließt an den
    // nächsten Knoten des Rasters an (höchstens eine Teilung weit, frei). Der Graph hat die Form des `strassengraph` ({nodes,
    // edges, gates}), Knoten 0 die Mitte. DAS RECHT DER STADT (`stadt`: der Ort ist städtisch): jede Straße trägt den Querschnitt
    // des Wiederaufbaus in ihrem Jahr (fachwerk `aufbauQuerschnitt`: die Fahrbahn `w`, der Fußweg je Seite `geh`), wo eines
    // galt; das Dorf und die Stadt vor ihm bauen in den Breiten ihres Netzes. Das Band realer Wiederaufbau-Pläne steht EINMAL im
    // Haus-Buch (fachwerk `WEG_GESETZ.aufbau` mit Quelle und Seite) — `STADT_AUFBAU.band` nennt es beim Namen.
    var STADT_AUFBAU = { band: "fachwerk:WEG_GESETZ.aufbau", anWeitT: 2 }; // der Name des Gesetzes (`AnazhRealm.Gesetz("fachwerk:WEG_GESETZ").aufbau`)
    // prettier-ignore
    function aufbauNetz(A, th, frei, an, mass, stadt) {
        const S=mass||STADT_NETZ, DS=3, F=fachwerkKern(), L=F.landstrasseQuerschnitt(A.jahr);
        const qH=stadt?F.aufbauQuerschnitt(A.jahr,'haupt'):null, qN=stadt?F.aufbauQuerschnitt(A.jahr,'gasse'):null;
        const T=SIEDLUNG.cellM/S.tore, wH=qH?Math.max(qH.fahrM, L.art==='landstrasse'?L.fahrM:0):L.art==='landstrasse'?L.fahrM:F.DORF_NORM.strasseW, wN=qN?qN.fahrM:F.DORF_NORM.strasseW*0.78, K=Math.floor(A.r/T);
        const hw=(w,q)=>w/2+(q&&isFinite(q.gehM)?q.gehM:0);   /*die halbe Breite samt Fußweg: so weit hält die Strecke die Grundrisse frei*/
        const ax=[[Math.cos(th),Math.sin(th)],[-Math.sin(th),Math.cos(th)]], schl=(x,z)=>Math.round(x*10)+','+Math.round(z*10), nodes=[{x:A.x,z:A.z}], id=new Map([[schl(A.x,A.z),0]]), edges=[];
        const knoten=(x,z)=>{ const k=schl(x,z); if(!id.has(k)){ id.set(k,nodes.length); nodes.push({x,z}); } return id.get(k); };
        const strecke=(P,Q,w,gen,q,a,b)=>{ const d=Math.hypot(Q.x-P.x,Q.z-P.z), n=Math.max(d<2*DS?1:2,Math.round(d/DS)), t=Math.atan2(Q.z-P.z,Q.x-P.x), pts=[];
            if(d<(a!==undefined||b!==undefined?0.5:2*DS)) return false;   /*ein Anschluss trägt auch den kurzen Schritt an den Knoten*/
            for(let k=0;k<=n;k++) pts.push({x:P.x+(Q.x-P.x)*k/n, z:P.z+(Q.z-P.z)*k/n, th:t});
            if(!pts.every(p=>frei(p.x,p.z,hw(w,q)))){   /*eine Strecke des Rasters, die ein stehender Grundriss sperrt, reicht von ihrem inneren Knoten bis vor ihn (eine Sackgasse); ein Anschluss fällt ganz*/
                if(a!==undefined||b!==undefined) return false;
                const innen=Math.hypot(P.x-A.x,P.z-A.z)<=Math.hypot(Q.x-A.x,Q.z-A.z), lauf=innen?pts:pts.slice().reverse(); let k=0;
                while(k<lauf.length&&frei(lauf[k].x,lauf[k].z,hw(w,q))) k++;
                if(k<3) return false;
                const R=lauf.slice(0,k); if(!innen){ R.reverse(); R.forEach(p=>{ p.th=t; }); }
                pts.length=0; R.forEach(p=>pts.push(p)); P=pts[0]; Q=pts[pts.length-1]; }
            const e={a:a===undefined?knoten(P.x,P.z):a, b:b===undefined?knoten(Q.x,Q.z):b, pts, w, gen, len:(pts.length-1)*DS, aufbau:true}; if(q&&isFinite(q.gehM)) e.geh=q.gehM;
            edges.push(e); return true; };
        for(let e=0;e<2;e++){ const [dx,dz]=ax[e], [nx,nz]=ax[1-e], lagen=[];
            for(let k=-K;k<=K;k++) lagen.push(k===0?[0,wH,0,qH]:[k*T,wN,1,qN]);
            if(e===1) for(let k=-K-1;k<=K;k++) if(Math.abs((k+0.5)*T)<A.r) lagen.push([(k+0.5)*T,wN,2,qN]);   /*die Gasse im Block (Stufe 2: keine Quergasse sucht sie)*/
            for(const [u,w,gen,q] of lagen){ const h=Math.sqrt(Math.max(0,A.r*A.r-u*u)), st=[-h];
                for(let m=-K;m<=K;m++) if(Math.abs(m*T)<h-1e-6) st.push(m*T);
                st.push(h);
                const am=t=>({x:A.x+nx*u+dx*t, z:A.z+nz*u+dz*t});
                for(let s=0;s+1<st.length;s++) strecke(am(st[s]),am(st[s+1]),w,gen,q); } }
        /*DER ANSCHLUSS DER STÜMPFE: je Stumpf (`an` {x, z, w, teil}: seine Breite, der Teil des Netzes, das steht) der nächste freie Knoten
          des Rasters im Kreis, bis eine Teilung weit — in der Breite des Rasters, wo sie frei ist, sonst in der eigenen des Stumpfs (er läuft
          weiter, wie er lag: `stumpf`, er zählt nicht zum Band); je halbe Teilung EIN Anschluss je Teil (die Stümpfe einer Gasse und ihres Abzweigs liefen sonst als Fächer
          in denselben Knoten). JEDER TEIL HÄNGT AM RASTER: ein Teil ohne Anschluss sucht bis `anWeitT` Teilungen. Bis hier fiel ein
          Anschluss, der nicht frei lag oder kürzer als zwei Schritte war, und mit ihm der Weg seines Teils (Fresnid: 64 Zeilen „BEWOHNER:
          kein Weg im Dorf-Plan“, 7/120: vier Stümpfe ohne Anschluss)*/
        const innen=nodes.map((nd,q)=>q).filter(q=>Math.hypot(nodes[q].x-A.x,nodes[q].z-A.z)<A.r-1), hat=new Set(), anK=[];
        const anschluss=(p,bis)=>{ const zu=innen.map(q=>[Math.hypot(nodes[q].x-p.x,nodes[q].z-p.z),q]).filter(z=>z[0]<bis).sort((u,v)=>u[0]-v[0]||u[1]-v[1]);
            for(const [,q] of zu) if(strecke(p,nodes[q],wN,1,qN,undefined,q)||(isFinite(p.w)&&p.w>0&&strecke(p,nodes[q],p.w,1,null,undefined,q)&&(edges[edges.length-1].stumpf=true))) return true;
            return false; };
        for(const p of an||[]){ if(anK.some(q=>q.teil===p.teil&&Math.hypot(q.x-p.x,q.z-p.z)<T/2)) continue;
            if(anschluss(p,T)){ anK.push(p); hat.add(p.teil); } }
        for(const p of an||[]) if(!hat.has(p.teil)&&anschluss(p,STADT_AUFBAU.anWeitT*T)) hat.add(p.teil);
        return {nodes, edges, gates:[], teilungM:T}; }
    // die Ringe einer Stadt mit nH Häusern (0: sie ist EIN Plan — ein Dorf, oder eine Stadt aus einer Kachel): so weit reicht
    // ihr Raster um die Mitte (der Radius ihres Profils, abgerundet — welche Kachel darin steht, sagt `stadtKachelZahl`)
    function stadtRinge(nH) {
        nH = Math.floor(Number(nH)) || 0;
        if (!(nH > STADT_FUNKTION.voll)) return 0;
        return Math.max(1, Math.floor(stadtRadius(stadtLambda(nH))));
    }
    // DIE FORM DER STADT (w28-stadt-netz, mensch.stadt.form): die Dichte fällt mit dem ABSTAND von der Mitte (Euklid, in
    // Kacheln) — voll (`jeKachel`) bis `kern` · λ, dahinter e-fach je λ (Clark), bis sie `randTeil` der Kern-Dichte trägt: dort
    // endet die Stadt (`stadtRadius`), ihr Umriss ist rund. λ folgt aus der Zahl des Worts (die Summe des Profils über die
    // Kacheln im Radius ist die Zahl, `stadtLambda`). Je Kachel teilt ihr Gewicht — das Profil an ihrem Abstand mal dem Spiel
    // ihres Samens (`spiel`) — die Zahl der Stadt: unter dem Deckel `jeKachel` (was darüber läge, fließt an die anderen), ganze
    // Häuser nach den größten Resten, die Summe ist die Zahl des Worts; eine Kachel unter `kleinTeil` der vollen Zahl steht
    // nicht (der Rand franst aus; `stadtPlan`). Die Höhe folgt demselben Profil: der Faktor der Geschosse (`erbe.hoch`, DORF
    // liest ihn) trägt im Kern `hochKern` (in kleinen Städten weniger: λ / `hochAbLam`) und fällt steiler als die Dichte
    // (Profil hoch `hochPot`: ein hoher Kern, ein weiter niedriger Rand) auf `hochRand`. Der GRUNDRISS wächst mit den
    // Geschossen (DORF, die EINE Quelle beider Stufen und des Hauses im Nah-Ring): Breite und Tiefe tragen die Traufe /
    // `schlank`, die Breite bis `breitMax` (das Raster der Plätze), die Tiefe bis `tiefMax` (der Block hinter der Straße);
    // in Stufe 1 steht ein hohes Haus auf einem Platz, dessen Tiefe es trägt (Traufe / Tiefe ≤ `stab`, `kachelMassen`).
    // Jedes Haus trägt den Ton seiner LAGE in der Stadt (`stadtTonAn`: Wand und Dach heller oder dunkler, wärmer oder kälter
    // um höchstens `tonHub`, `stadtTon`; in `tonStufen` Stufen je Richtung — Nachbarn teilen ihre Palette). Die Mauer steht
    // um den Kern: an der Kante einer Kachel ab `mauerTeil` der vollen Zahl zu einem
    // Nachbarn darunter — die Vorstadt liegt vor der Mauer (`kachelRand`). Bis hier trug jede Kachel jeder Stadt `jeKachel`
    // Häuser, der Umriss war das Quadrat der Ringe, jede Kachel stand in der Höhe und im Ton der Mitte (15 × 15, 42 750
    // Häuser: im Bild aus 1 km ein Quadrat mit EINEM Dach-Ton).
    var STADT_FORM = { randTeil: 0.1, kern: 0.6, spiel: 0.5, kleinTeil: 0.065, hochKern: 3.3, hochRand: 0.3, hochAbLam: 2, hochPot: 1.6, mauerTeil: 0.55, tonHub: 0.2, tonWeite: 3, tonStufen: 16, schlank: 1.5, stab: 2, breitMax: 7.5, tiefMax: 11 };
    var stadtFormMemo = { lam: new Map(), plan: new Map() };
    function stadtProfil(lam, r) {
        return Math.min(1, Math.exp(STADT_FORM.kern - r / lam));
    }
    // der Radius der Stadt in Kacheln: dort trägt das Profil `randTeil`
    function stadtRadius(lam) {
        return lam * (STADT_FORM.kern + Math.log(1 / STADT_FORM.randTeil));
    }
    // λ der Stadt in Kacheln: die Summe des Profils über die Kacheln im Radius ist die Zahl (Bisektion, gemerkt je Zahl und
    // `jeKachel`)
    function stadtLambda(nH) {
        var V = STADT_NETZ.jeKachel, key = nH + ":" + V, M = stadtFormMemo.lam;
        if (M.has(key)) return M.get(key);
        var lo = 0.05, hi = 4000;
        for (var q = 0; q < 60; q++) {
            var m = (lo + hi) / 2, R = stadtRadius(m), Rg = Math.floor(R), s = 0;
            for (var i = -Rg; i <= Rg && s * V < nH; i++)
                for (var k = -Rg; k <= Rg; k++) {
                    var d = Math.hypot(i, k);
                    if (d <= R) s += stadtProfil(m, d);
                }
            if (s * V < nH) lo = m;
            else hi = m;
        }
        if (M.size > 256) M.clear();
        M.set(key, hi);
        return hi;
    }
    // DER PLAN DER STADT: { R, g } — je Kachel (i, k) des Rasters −R … R ihre Häuser (g[(k + R) · (2R + 1) + i + R]; 0: dort
    // steht keine). Die Mitte trägt `jeKachel`, den Rest der Zahl teilen die Kacheln im Radius nach Gewicht. Gemerkt je Stadt
    // (die Frage nach einer Kachel kostet den Plan einmal: 42 750 Häuser 2 ms).
    // prettier-ignore
    function stadtPlan(samen, nH) {
        const V = STADT_NETZ.jeKachel, U = STADT_FUNKTION.rest, F = STADT_FORM, key = samen + ":" + nH + ":" + V + ":" + U, M = stadtFormMemo.plan;
        if (M.has(key)) return M.get(key);
        const lam = stadtLambda(nH), Rc = stadtRadius(lam), R = stadtRinge(nH), B = 2 * R + 1, g = new Int32Array(B * B), T = [], w = [], klein = Math.max(U, Math.round(F.kleinTeil * V));
        g[R * B + R] = Math.min(nH, V);
        for (let k = -R; k <= R; k++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, k); if ((!i && !k) || d > Rc) continue;
            T.push((k + R) * B + i + R); w.push(stadtProfil(lam, d) * (1 - F.spiel / 2 + F.spiel * (netzHash(samen, 53, i, k) / 4294967296))); }
        const C = nH - g[R * B + R], P = T.length, ord = Array.from(w.keys()).sort((a, b) => w[b] - w[a] || a - b);
        // so viele Kacheln (die schwersten zuerst), dass die leichteste noch `klein` Häuser trägt — und alle zusammen die Zahl fassen
        let m = 0, W = 0;
        for (let q = 0; q < P; q++) { const W2 = W + w[ord[q]]; if (q && (C * w[ord[q]]) / W2 < klein) break; W = W2; m = q + 1; }
        while (m < P && m * V < C) W += w[ord[m++]];
        if (C > 0 && m) {
            let frei = C, Wf = W, summe = 0; const fest = new Uint8Array(P), aus = new Int32Array(P), br = [];
            for (let lauf = 0; lauf < m; lauf++) { let neu = false;
                for (let q = 0; q < m; q++) { const s = ord[q]; if (!fest[s] && (frei * w[s]) / Wf > V) { aus[s] = V; fest[s] = 1; frei -= V; Wf -= w[s]; neu = true; } }
                if (!neu) break; }
            for (let q = 0; q < m; q++) { const s = ord[q]; if (fest[s]) { summe += V; continue; } const x = Wf > 0 ? (frei * w[s]) / Wf : 0; aus[s] = Math.floor(x); summe += aus[s]; br.push([x - aus[s], s]); }
            br.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
            for (let q = 0, leer = 0; summe < C && br.length && leer < br.length; q = (q + 1) % br.length) { if (aus[br[q][1]] < V) { aus[br[q][1]]++; summe++; leer = 0; } else leer++; }
            for (let s = 0; s < P; s++) g[T[s]] = aus[s];
        }
        const plan = { R, g };
        if (M.size > 16) M.clear();
        M.set(key, plan);
        return plan;
    }
    // die Form an einer Kachel: { hoch } — der Faktor der Geschosse (der Ton hängt an der Lage des Hauses, `stadtTonAn`)
    function stadtFormAm(samen, nH, i, k) {
        var F = STADT_FORM, lam = stadtLambda(nH), mitte = 1 + (F.hochKern - 1) * Math.min(1, lam / F.hochAbLam), e3 = function (v) { return Math.round(v * 1000) / 1000; };
        return { hoch: e3(F.hochRand + (mitte - F.hochRand) * Math.pow(stadtProfil(lam, Math.hypot(i, k)), F.hochPot)) };
    }
    // DER TON DER VIERTEL ALS FELD ÜBER DER STADT: an der Lage (u, v) in Kacheln (stetig; die Mitte der Kachel (i, k) ist (i, k))
    // der Ton in −1 … 1 — ein Viertel reicht über `tonWeite` Kacheln, Nachbarn gehen ineinander über (Wert-Rauschen auf einem
    // Gitter, das gegen die Kacheln versetzt liegt, linear gemischt); in der Kachel der Mitte ist das Feld 0 — sie trägt den Ton
    // ihrer Kultur —, dahinter steigt es über anderthalb Kacheln auf sein Maß. Bis hier trug jede Kachel EINEN Ton: aus 260 m
    // und aus 1 km las sich die Stadt als die Quadrate ihrer Kacheln.
    function stadtTonFeld(samen, kanal, u, v) {
        var q = STADT_FORM.tonWeite, x = (u + 0.37) / q, z = (v + 0.61) / q, x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0;
        var h = function (a, b) { return (netzHash(samen, kanal, a, b) / 4294967296) * 2 - 1; };
        var w = (h(x0, z0) * (1 - fx) + h(x0 + 1, z0) * fx) * (1 - fz) + (h(x0, z0 + 1) * (1 - fx) + h(x0 + 1, z0 + 1) * fx) * fz;
        return Math.max(-1, Math.min(1, w * 1.5)) * Math.max(0, Math.min(1, (Math.hypot(u, v) - 0.75) / 1.5));
    }
    // DER TON AM ORT: für die Kachel (i, k) der Stadt `samen` (Kante `m`) die Frage (col, x, z) → die Palette `col` im Ton der
    // Lage (x, z) (lokal um die Mitte der Kachel, m): das Feld beider Kanäle (Wand 61, Dach 67), gerundet auf `tonStufen` Stufen
    // — gleiche Stufen derselben Palette sind EIN Objekt (gemerkt je Frage); ohne Ton die Palette selbst.
    function stadtTonAn(samen, i, k, m) {
        var Q = STADT_FORM.tonStufen, memo = new Map();
        return function (col, x, z) {
            if (!col) return col;
            var u = i + x / m, v = k + z / m, a = Math.round(stadtTonFeld(samen, 61, u, v) * Q), b = Math.round(stadtTonFeld(samen, 67, u, v) * Q);
            if (!a && !b) return col;
            var M = memo.get(col), key = (a + Q) * (2 * Q + 1) + b + Q;
            if (!M) memo.set(col, (M = new Map()));
            if (!M.has(key)) M.set(key, stadtTon(col, [a / Q, b / Q]));
            return M.get(key);
        };
    }
    // DER TON EINES VIERTELS auf einer Palette (`col` einer Kultur, Hex sRGB) → eine neue Palette: die Rollen der Wand um
    // ton[0], die des Dachs um ton[1] dunkler (bis 1,4 · `tonHub`) oder heller (bis 0,35 ·), dazu um die halbe Weite wärmer oder kälter (die Wand nach
    // dem Dach-Wert, das Dach nach dem Wand-Wert: zwei Zahlen, vier Richtungen); Holz, Fenster und Ware bleiben
    var STADT_TON_ROLLEN = { putz: 0, gefach: 0, backstein: 0, stamm: 0, glas: 0, ziegel: 1, ziegel2: 1, dachmod: 1 };
    function stadtTon(col, ton) {
        var H = STADT_FORM.tonHub, aus = {}, eng = function (v) { return Math.max(0, Math.min(255, Math.round(v))); };
        for (var k in col) {
            var hx = col[k], q = STADT_TON_ROLLEN[k];
            if (q == null || typeof hx !== "number") { aus[k] = hx; continue; }
            var t = ton[q], hell = 1 + H * t * (t < 0 ? 1.4 : 0.35), warm = (H / 2) * ton[1 - q]; // heller nur ein Viertel der Weite: eine helle Palette brennt sonst weiß aus
            aus[k] = (eng(((hx >> 16) & 255) * hell * (1 + warm)) << 16) | (eng(((hx >> 8) & 255) * hell) << 8) | eng((hx & 255) * hell * (1 - warm));
        }
        return aus;
    }
    // die Häuser der Kachel (i, k) einer Stadt über der Wand (0: dort steht keine)
    function stadtKachelZahl(samen, nH, i, k) {
        var p = stadtPlan(samen, nH), R = p.R;
        return Math.abs(i) > R || Math.abs(k) > R ? 0 : p.g[(k + R) * (2 * R + 1) + i + R];
    }
    // DAS WORT EINER KACHEL: Kachel (i, k) der Stadt „<samen> <nH> [<epoche>]" → {seed, nH, epoche, erbe, ring} oder null (dort
    // steht keine). Bis zur Wand ist (0, 0) das Wort selbst und sonst nichts; darüber ist (0, 0) die Mitte (der Same des Worts,
    // `jeKachel` Häuser; ihr Erbe trägt nur die Form — ihre Zeit ist die der Stadt), jede andere trägt die Zahl ihres Platzes
    // im Plan der Stadt (`stadtPlan`) und im Erbe Region, Jahr und Spanne der Mitte samt ihrer Form (`stadtFormAm`: die Höhe).
    function viertelWort(samen, nH, i, k, epoche, klima) {
        samen = isFinite(samen) ? Number(samen) : 1;
        nH = Math.floor(Number(nH)) || 0;
        if (!(nH > STADT_FUNKTION.voll)) return !i && !k ? { seed: samen, nH: nH, epoche: epoche, ring: 0 } : null;
        var n = stadtKachelZahl(samen, nH, i, k);
        if (n < STADT_FUNKTION.rest) return null;
        // DIE KLASSE DER STADT reist im Erbe (`stadt`: ihre Häuser, stadt 3) — die Kachel trägt die Klasse ihrer Stadt (fachwerk DORF
        // `gStadt`), nie die ihrer eigenen Zahl: mit den Wänden Christallers (GROESSE_BAND) wäre ein Viertel von 190 Häusern ein Dorf
        if (!i && !k) return { seed: samen, nH: n, epoche: epoche, erbe: Object.assign({ stadt: nH }, stadtFormAm(samen, nH, 0, 0)), ring: 0 };
        var kern = fachwerkKern().DORF({ seed: samen, nH: 4, epoche: epoche, klima: klima }); // die Mitte im Klima des Orts (REGION_KLIMA)
        return {
            seed: 1 + (netzHash(samen, 31, i, k) % 1000000),
            nH: n,
            epoche: epoche,
            // der Same der Stadt reist im Erbe: jedes Viertel trägt den Technik-Stand ihrer Mitte (TECHNIK, DORF)
            erbe: Object.assign({ region: kern.region, jahr: kern.jahr, spanne: kern.spanne, samen: samen, stadt: nH }, stadtFormAm(samen, nH, i, k)),
            ring: Math.max(Math.abs(i), Math.abs(k)),
        };
    }

// ════ (Grenze des Umzugs) ════

    // ── DIE LEUTE EINES HAUSES (Meisterkarte mensch.K1, additiv) — das BAU-GESETZ von der anderen Seite: dort (`bauProgramm`) folgt die
    //    Größe eines Hauses aus Personen und Wohlstand, und das Haus TRÄGT seinen Haushalt (`hp.leute`) — den liest diese Funktion.
    //    Ein Haus ohne Haushalt (ein Rezept der Kultur, kein Los) bewohnen so viele, wie seine Wohnfläche bei seinem Wohlstand trägt — je Geschoss die Grundfläche W·D, davon `nutz` bewohnbar
    //    (Wände, Stiege), je Person `flaeche` + `wohlFlaeche`·wohl m² (die Kammer der Armen, die Stube der Reichen), ganzzahlig,
    //    mindestens 1, höchstens `max`. Ein Haus ohne Haushalt, dessen Rolle eine Zeile mit Leuten hat, trägt die Zahl seiner
    //    Zeile (BAU_NUTZUNG.personen: die Scheune und die Halle niemanden, die Kirche ihren Pfarrer, die Schmiede Meister und
    //    Gesellen) — die EINE Quelle; bis w28-bau-rezept hielt eine Rollen-Tafel hier ihren Zwilling. REIN: dieselbe Zeile ⇒
    //    dieselbe Zahl. Leser: der Wirt (die Bewohner je Haus) und gate:kreatur-takt bewohner.
    var LEUTE_GESETZ = { nutz: 0.7, flaeche: 20, wohlFlaeche: 20, max: 12 };
    function leuteVon(hp) {
        if (!hp || typeof hp !== "object") return 0;
        var rolle = typeof hp.rolle === "string" ? hp.rolle : "wohnhaus";
        if (isFinite(hp.leute) && hp.leute !== null) return Math.max(0, Math.min(LEUTE_GESETZ.max, Math.round(Number(hp.leute)))); // der Haushalt des Loses (bauProgramm schreibt ihn)
        var N = Object.prototype.hasOwnProperty.call(fachwerkKern().BAU_NUTZUNG, rolle) ? fachwerkKern().BAU_NUTZUNG[rolle] : null;
        if (N && isFinite(N.personen)) return Math.max(0, Math.min(LEUTE_GESETZ.max, N.personen));
        var W = Number(hp.W), D = Number(hp.D), st = Number(hp.storeys);
        var wohl = isFinite(hp.wohl) ? Math.max(0, Number(hp.wohl)) : 1;
        if (!(W > 0 && D > 0)) return 1;
        var fl = W * D * (st >= 1 ? st : 1) * LEUTE_GESETZ.nutz;
        var jeP = LEUTE_GESETZ.flaeche + LEUTE_GESETZ.wohlFlaeche * wohl;
        return Math.max(1, Math.min(LEUTE_GESETZ.max, Math.round(fl / jeP)));
    }

    // DIE LINIE DER TRASSE (w28-trasse-linie, Koordinator 3.12.: „die gerade Linie ist der Täter, nicht das Band“): zwischen zwei
    // Punkten a, b (Welt, m) die Linie der kleinsten Kosten über dem Gelände H(x, z) — je Schritt der Länge L mit dem Gefälle
    // s = |Δh| / L: c = L · (1 + k · max(0, s − s0)²) (die Vorarbeit des Haus-Machers am Netz der Gassen, Koordination 3.12.;
    // s0 das Gefälle der Fahrbahn — kein Wert dieses Kerns: der Leser reicht ihn als `opt.s0` aus der EINEN Zeile, fachwerk
    // `ORT_GESETZ.fahr`; ohne ihn wirft die Suche), über Wasser (`nass(x, z)`) × `nassFaktor` (die Brücke
    // ist teuer, nie verboten). Erst grob (`grobM`, das Rechteck um a–b samt Rand `randAnteil` der Länge, mindestens `randMinM`), dann
    // fein (`feinM`) im Band `feinBandM` um die grobe Linie; die Schritte gehen in 16 Richtungen (je Achse 1 und 2: der Weg lenkt
    // in 26,6°-Stufen, nie nur im Achsen-Kreuz), die Linie danach vereinfacht (Douglas-Peucker, `glattM`). A* mit der Luftlinie als
    // Schätzung (c ≥ L: zulässig). REIN: dieselben a, b, H, nass ⇒ dieselbe Linie. Leser: der Wirt (`_trasseLinie`: der Akt `trasse`
    // nimmt zwei Punkte und legt den Weg dazwischen selbst) und das Wegenetz des Haus-Buchs (Scheibe C) — EINE Linien-Suche.
    // DER KNICK IST DIE KEHRE (k4 der Gasse am Hang): der Schritt über s0 kostet mindestens so viel wie die Kehre, die ihn unter
    // s0 trägt — die Längenentwicklung Δh / s0, je Länge also s / s0 = 1 + u / s0 (Wiebeking 1804: die Kunststraße steigt nie über
    // ihre Zeile, sie wächst in die Länge; Galin u. a. 2010, Eurographics: über der Schwelle der Steigung kostet der Schritt
    // unendlich). Das Quadrat 1 + k · u² holt die Kehre ab `duldU` ein, k = 1 / (s0 · duldU); darunter trägt der Einschnitt des
    // Profils (`TRASSE_BAND.tiefeM`). Bis hier k = 400 (1 % über der Zeile kostete 4 %, die Kehre 18 %): Welt anazh-realm-seed,
    // 64 Trassen zwischen 12 Orten, 4 793 m über der Kappe in 15 Trassen, steilstes Stück 23,7 % — mit k aus s0 (1 786) 0 m,
    // die Länge 67 → 79 km
    var TRASSE_LINIE = Object.freeze({
        duldU: 0.01,
        nassFaktor: 8,
        grobM: 64,
        feinM: 16,
        randAnteil: 0.35,
        randMinM: 384,
        feinBandM: 128,
        glattM: 10, // m: die Treppe des Gitters (16 m, Schritte 1 und 2) fällt, die Kehre bleibt (Probe Kamm 120 m: 43 → 9 Ecken, Gefälle gleich)
    });
    var LINIE_SCHRITTE = [
        [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1],
        [1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1],
    ]; // prettier-ignore
    // der Schritt p → q (Welt) samt seinen Kosten; Zwischenpunkte je `feinM` (ein langer Schritt sieht die Kuppe zwischen seinen Enden)
    function linieSchritt(L, H, nass, px, pz, qx, qz, hp, hq) {
        var d = Math.hypot(qx - px, qz - pz);
        var n = Math.max(1, Math.round(d / L.feinM));
        var c = 0;
        var h0 = hp;
        for (var i = 1; i <= n; i++) {
            var x = px + ((qx - px) * i) / n;
            var z = pz + ((qz - pz) * i) / n;
            var h1 = i === n ? hq : H(x, z);
            var s = Math.abs(h1 - h0) / (d / n);
            var u = Math.max(0, s - L.s0);
            c += (d / n) * (1 + L.k * u * u) * (nass && nass(x, z) ? L.nassFaktor : 1);
            h0 = h1;
        }
        return c;
    }
    // A* auf dem Gitter der Weite m um a (a liegt auf dem Knoten 0, 0); `frei(x, z)` sagt, ob ein Knoten zur Suche gehört
    function linieSuche(L, H, nass, ax, az, bx, bz, m, frei) {
        var bi = Math.round((bx - ax) / m);
        var bk = Math.round((bz - az) / m);
        var schl = function (i, k) {
            return i + "," + k;
        };
        var hm = new Map();
        var hoehe = function (i, k) {
            var key = schl(i, k);
            var v = hm.get(key);
            if (v === undefined) {
                v = H(ax + i * m, az + k * m);
                if (!isFinite(v)) v = 0;
                hm.set(key, v);
            }
            return v;
        };
        var g = new Map();
        var vor = new Map();
        var heap = [];
        var schieb = function (f, i, k) {
            heap.push([f, i, k]);
            var j = heap.length - 1;
            while (j > 0) {
                var p = (j - 1) >> 1;
                if (heap[p][0] <= heap[j][0]) break;
                var t = heap[p];
                heap[p] = heap[j];
                heap[j] = t;
                j = p;
            }
        };
        var nimm = function () {
            var top = heap[0];
            var last = heap.pop();
            if (heap.length) {
                heap[0] = last;
                var j = 0;
                for (;;) {
                    var l = 2 * j + 1;
                    var r = l + 1;
                    var s = j;
                    if (l < heap.length && heap[l][0] < heap[s][0]) s = l;
                    if (r < heap.length && heap[r][0] < heap[s][0]) s = r;
                    if (s === j) break;
                    var t = heap[s];
                    heap[s] = heap[j];
                    heap[j] = t;
                    j = s;
                }
            }
            return top;
        };
        var rest = function (i, k) {
            return Math.hypot(bx - (ax + i * m), bz - (az + k * m));
        };
        g.set(schl(0, 0), 0);
        schieb(rest(0, 0), 0, 0);
        var fertigK = new Set();
        var ziel = schl(bi, bk);
        while (heap.length) {
            var e = nimm();
            var key = schl(e[1], e[2]);
            if (fertigK.has(key)) continue;
            fertigK.add(key);
            if (key === ziel) break;
            var gi = g.get(key);
            for (var s = 0; s < LINIE_SCHRITTE.length; s++) {
                var ni = e[1] + LINIE_SCHRITTE[s][0];
                var nk = e[2] + LINIE_SCHRITTE[s][1];
                var nkey = schl(ni, nk);
                if (fertigK.has(nkey) || !frei(ax + ni * m, az + nk * m)) continue;
                var c = gi + linieSchritt(L, H, nass, ax + e[1] * m, az + e[2] * m, ax + ni * m, az + nk * m, hoehe(e[1], e[2]), hoehe(ni, nk)); // prettier-ignore
                var alt = g.get(nkey);
                if (alt !== undefined && alt <= c) continue;
                g.set(nkey, c);
                vor.set(nkey, key);
                schieb(c + rest(ni, nk), ni, nk);
            }
        }
        if (!g.has(ziel)) return null;
        var pts = [];
        for (var q = ziel; q; q = vor.get(q)) {
            var ik = q.split(",");
            pts.push([ax + Number(ik[0]) * m, az + Number(ik[1]) * m]);
        }
        pts.reverse();
        pts[pts.length - 1] = [bx, bz];
        return { pts: pts, kosten: g.get(ziel), knoten: hm.size };
    }
    // Douglas-Peucker in der Ebene (Toleranz t): die Linie behält ihre Ecken, die Treppen des Gitters fallen
    function linieGlatt(P, t) {
        if (P.length < 3) return P.slice();
        var keep = new Uint8Array(P.length);
        keep[0] = keep[P.length - 1] = 1;
        var stapel = [[0, P.length - 1]];
        while (stapel.length) {
            var ab = stapel.pop();
            var a = P[ab[0]];
            var b = P[ab[1]];
            var dx = b[0] - a[0];
            var dz = b[1] - a[1];
            var l2 = dx * dx + dz * dz || 1;
            var best = -1;
            var bd = t;
            for (var i = ab[0] + 1; i < ab[1]; i++) {
                var u = Math.max(0, Math.min(1, ((P[i][0] - a[0]) * dx + (P[i][1] - a[1]) * dz) / l2));
                var d = Math.hypot(P[i][0] - a[0] - u * dx, P[i][1] - a[1] - u * dz);
                if (d > bd) {
                    bd = d;
                    best = i;
                }
            }
            if (best >= 0) {
                keep[best] = 1;
                stapel.push([ab[0], best], [best, ab[1]]);
            }
        }
        return P.filter(function (_, i) {
            return keep[i];
        });
    }
    // der Abstand des Punkts (x, z) zur Linie P
    function linieAbstand(P, x, z) {
        var best = Infinity;
        for (var i = 0; i + 1 < P.length; i++) {
            var a = P[i];
            var b = P[i + 1];
            var dx = b[0] - a[0];
            var dz = b[1] - a[1];
            var l2 = dx * dx + dz * dz || 1;
            var u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
            best = Math.min(best, Math.hypot(x - a[0] - u * dx, z - a[1] - u * dz));
        }
        return best;
    }
    function trasseLinie(ax, az, bx, bz, H, nass, opt) {
        var L = Object.assign({}, TRASSE_LINIE, opt);
        if (!(L.s0 > 0)) throw new Error("stadt trasseLinie: das Gefälle der Fahrbahn fehlt (opt.s0, fachwerk ORT_GESETZ.fahr)");
        L.k = 1 / (L.s0 * L.duldU);
        var len = Math.hypot(bx - ax, bz - az);
        if (!(len > 2 * L.feinM) || typeof H !== "function") return { pts: [[ax, az], [bx, bz]], kosten: len, knoten: 0 };
        var rand = Math.max(L.randMinM, L.randAnteil * len);
        var x0 = Math.min(ax, bx) - rand;
        var x1 = Math.max(ax, bx) + rand;
        var z0 = Math.min(az, bz) - rand;
        var z1 = Math.max(az, bz) + rand;
        var grob = linieSuche(L, H, nass, ax, az, bx, bz, L.grobM, function (x, z) {
            return x >= x0 && x <= x1 && z >= z0 && z <= z1;
        });
        if (!grob) return { pts: [[ax, az], [bx, bz]], kosten: Infinity, knoten: 0 };
        var fein = linieSuche(L, H, nass, ax, az, bx, bz, L.feinM, function (x, z) {
            return linieAbstand(grob.pts, x, z) <= L.feinBandM;
        });
        var wahl = fein || grob;
        return { pts: linieGlatt(wahl.pts, L.glattM), kosten: wahl.kosten, knoten: grob.knoten + (fein ? fein.knoten : 0) };
    }

    root.__stadtCore = Object.freeze({
        SIEDLUNG,
        GROESSE_N,
        GROESSE_WAND,
        rangSchluessel,
        RANG_WAND,
        rangWand,
        siedlungsGroesse,
        stufeBis,
        siedlungsReich,
        dorfRaster,
        siedlungsLand,
        siedlungsEpoche,
        siedlungsZelle,
        siedlungsStaedte,
        trassenOrte,
        TRASSE_LINIE,
        trasseLinie,
        rangWelt,
        STADT_FUNKTION,
        STADT_NETZ,
        netzHash,
        kachelTore,
        kachelHaupt,
        kachelNetz,
        STADT_AUFBAU,
        aufbauNetz,
        stadtRinge,
        STADT_FORM,
        stadtFormMemo,
        stadtProfil,
        stadtRadius,
        stadtLambda,
        stadtPlan,
        stadtFormAm,
        stadtTonFeld,
        stadtTonAn,
        STADT_TON_ROLLEN,
        stadtTon,
        stadtKachelZahl,
        viertelWort,
        LEUTE_GESETZ,
        leuteVon,
        VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
