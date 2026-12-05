// AnazhRealm — flur-core.js: DAS GESETZ DER FLUR (Leiter mensch.nahrung.flur) (kern-umzug, Teilung von fachwerk-core.js).
//
// Bis zum Umzug standen diese Zeilen im Haus-Buch (fachwerk-core.js, FLUR_GESETZ … flurArbeit) — wörtlich umgezogen (scripts/kern-umzug.cjs),
// geändert ist nur jede Referenz über die Kante: was die Familie aus dem Haus-Buch liest, liest sie je Ruf am Namensraum
// (`fachwerkKern()`); das Haus-Buch liest sie je Ruf (`flurKern()`) und trägt ihre Namen als Getter weiter. Lädt VOR fachwerk-core.js.
(function (root) {
    "use strict";

    var VERSION = "1.0.0";
    // DAS HAUS-BUCH beim Namen (je Ruf am globalen Namen): fehlt es, bricht der Ruf beim Namen
    function fachwerkKern() {
        var F = root.__fachwerkCore;
        if (!F) throw new Error("flur-core.js: das Haus-Buch fehlt (fachwerk-core.js)");
        return F;
    }
    // DIE FLUR EINES ORTS (Meisterkarte 2 mensch.nahrung.flur S2 · erdbau S3 · frucht; `ortPlan` Schritt 5, rein): das Ackerland,
    // das ein Ort um sich legt — eine GEWANNFLUR. Bis hier malte das Layout 1–2 Äcker je Ende eines Feldwegs (12–21 × 8–15 m):
    // das Dorf trug 0,00034 km² Feld (flur S2 „Umfang nicht erzeugbar“). Das Gesetz:
    //   SOLL     so viel Acker, wie die Höfe brauchen (je Hof die Hufe `hufeM2`), höchstens der Anteil des Ackers am Land, das
    //            das Siedlungs-Gesetz dem Ort lässt (stadt-core `siedlungsLand`: das Feld eines Dorfs, 40 Menschen/km²) — das
    //            Land als Funktion der Dichte der Orte; seine GRENZE zum Nachbarn ist die Mittelsenkrechte (`plan.gemarkung`, GEMARKUNG)
    //   GEWANN   das Land um den Ort liegt in Blöcken (Gewannen) eines gedrehten Rasters, je Spalte und Zeile die Länge eines
    //            Streifens (lognormal, `laengeM`); im Gewann liegen die Streifen parallel, je Gewann in seiner Richtung (ab
    //            `konturHang` längs der Höhenlinie, im Flachen aus seinem Strom), je Streifen seine Breite (lognormal, `breiteM`)
    //   HANG     unter der Pflug-Grenze (gelaende-core ACKER_LAND über `ctx.ackerLand`) trägt der Grund den Acker; ein Gewann,
    //            dessen Gefälle darüber und bis `terrasse.hangMax` liegt, wird TERRASSIERT: die Streifen laufen längs der
    //            Höhenlinie, je Bank so breit, dass die Stufe ≤ `stufeMaxM` bleibt; steiler bleibt das Land Allmend (Wald, Weide)
    //   LAUF     je Streifen der längste Lauf von Schritten (`schrittM`), die frei (Haus, Platz, Weg, Zaun, Brunnen, Stand,
    //            Hof-Baum, Mauer), trocken (`ctx.grundNass`) und tragend (das Gefälle der Rasterzelle) liegen — beides auf der Lage
    //            vor jedem Ort (`ctx.grundAt`: gelaende-core `ortCtx`), nie auf dem Erdbau früherer Orte (Studio = Welt)
    //   THÜNEN   das Nächste zuerst (die Lagerente: J. H. von Thünen, Der isolierte Staat 1826 — der Acker innen, Weide und Wald
    //            außen): Gewanne nach ihrem Abstand zum Ort, im Gewann die Streifen nach ihrem, bis das Soll liegt
    //   ZELGE    drei Zelgen (Dreifelderwirtschaft: Winterfrucht · Sommerfrucht · Brache) als Sektoren um den Ort
    // Rückgabe { parzellen [{cx, cz, phi, ex, ez, zelge, terrasse?}] plan-lokal wie jeder Acker (ex längs des Streifens), mass }.
    // Die Kosten tragen das Soll und die Änderung des Orts, nie die Welt: das Raster der Höhen wird nur gelesen, wo ein Streifen
    // im Soll geprüft wird (`mass.hoehen`). Leser: `ortPlan` (v2.felder · v2.flur), über ihn der Wirt (der Boden malt die Äcker,
    // der Körper des Ackers, die Orte der Bewohner, der Rand des Walds `_ortRandSetzen`) und gate:settlement Teil AH.
    var FLUR_GESETZ = Object.freeze({
        // DIE HUFE: das Ackerland eines Hofs, das eine Bauernfamilie trägt — 30 Morgen ≈ 7,5 ha (genealogy.net „Hube“: regional
        // 30–80 Morgen = 7,5–20 ha; Westfalen fest ≈ 30 Morgen). Höfe sind die Häuser dieser Rollen.
        hufeM2: 75000,
        hofRollen: Object.freeze(["wohnhaus", "hofhaus", "hofhaus_pastas"]),
        // DER ANTEIL DES ACKERS am Land: England 1086 (Domesday, Schätzung) Acker 35 %, Weide und Wiese 25 %, Wald 15 %
        anteilAcker: 0.35,
        // DER STREIFEN (Ridge and furrow: ein furlong ≈ 200 m lang, 4,6–20 m breit, 0,1–0,4 ha; Bedfordshire im Mittel 206 × 8 yd,
        // Länge 15–400 yd): Länge und Breite lognormal, das Band als 5.–95. Perzentil (σ = ln(hoch/tief) / 3,29)
        laengeM: 188,
        laengeSigma: 0.405,
        laengeMinM: 20,
        laengeMaxM: 400,
        breiteM: 9.6,
        breiteSigma: 0.447,
        breiteMinM: 4.6,
        breiteMaxM: 20,
        // DIE PARZELLE DES VORBILDS (das Maß der Feldgrößen, flur S2 KS ≤ 0,25): 0,1–0,4 ha als 5.–95. Perzentil
        parzelleM2: 2000,
        parzelleSigma: 0.421,
        // DER RAIN (Grenze zweier Streifen): „two or three furrows left unploughed“ (Gray, English Field Systems 1915) — der Rain
        // ist so breit wie 2–3 Furchen des Pflugs (die Furche: phyto-core ACKER_GESETZ.furche.abstandM), das Gras bleibt stehen
        rainFurchen: Object.freeze([2, 3]),
        // DIE ANWAND (flur13, der Weg folgt der Flur): der Streifen reicht „von einem Anwandel zum andern“ (de.wikipedia „Gewann“),
        // der Pflug wendet auf dem Kopf des Streifens (Ridge and furrow: ein furlong ≈ 200 m, das Gespann wendet „along the headland“)
        // — zwischen zwei Gewannen, an der Grenze der Gemarkung und am Rand des Orts liegt ein ungepflügter Streifen, und er ist der
        // Weg der Flur: so breit, dass der Feldweg des Netzes (3,4 m) samt dem Raster seiner Suche (4 m) in ihm läuft (8 m, je
        // Gewann die Hälfte). Bis flur13 hielt das Gewann nur den halben Rain (2 Furchen): kein Weg fand eine Grenze, der Feldweg
        // zwischen den Orten lief quer durch die Streifen (Meister-Welt: 40 m Weg-Achse im Acker)
        anwandM: 8,
        // DER ERSTE STREIFEN AM WEG (flur21): trägt die Lage eines Streifens keinen Lauf (Weg, Mauer, Hof, Rand des Reichs), rückt der
        // nächste nur `rueckM` weiter, nie eine ganze Teilung — so beginnt die Flur am Rand des Hindernisses (Anwand am Weg), nicht
        // bis zu einer Streifenbreite (≤ 20 m) dahinter
        rueckM: 2,
        zelgen: 3,
        // DAS JAHR DER ZELGEN (Dreifelderwirtschaft, `flurZelge`): Brache → Winterfrucht → Sommerfrucht, je Jahr rückt jede Zelge
        // eine Rolle weiter. Die Tage zählen ab der Sommersaat (Georgi 26.4.): die Brache ist Viehweide bis Johanni (24.6., +59) und
        // wird dann umgebrochen (Univ. Münster, Wirtschafts- und Sozialgeschichte, Skript „Traditionelle Nutzungssysteme“), die
        // nächste Winterfrucht wird zu Michaeli gesät (29.9., +156); sie fällt ab Jakobi (25.7.) — ihr eigener Stand (phyto
        // `ACKER_GESETZ.winter`, `ernteTag` nach ihrer Saat). DIE STOPPELWEIDE (`stoppelGruen`, `flurZelge` gruen): nach der Ernte
        // geht das Vieh des Dorfs auf die Stoppel, Ausfallkorn und Kraut laufen auf und begrünen sie bis zum Umbruch — nach
        // 15–30 Tagen steht der Aufwuchs (Univ. Nebraska CropWatch 2019: Stoppel 15–30 Tage nach der Ernte spritzen, wenn Ausfall-
        // weizen und Kraut aufgelaufen sind), nach 6–8 Wochen ist die Saat am Boden aufgelaufen oder tot (top agrar: > 90 % der
        // Samen nicht mehr keimfähig); das Band [15, 56] Tage trägt den Anteil 0 → 1 des Grüns zwischen den Halmen der Stoppel,
        // ebenso auf der Brache nach ihrem Umbruch (der gewendete Grund lässt Kraut und Ausfallkorn auflaufen).
        // DER GRAD DES GRÜNS (`gruenDeckung`, flur7): der Aufwuchs deckt nie den ganzen Grund — die selbstbegrünte Brache nach der
        // Ernte trägt 32 % Deckung an Kraut (Moreby & Southway 2000, 30 Höfe Südengland, Quadrate 0,25 m²: 32 % gegen 3 % im
        // Weizen), das Ausfallkorn bis 40 % im ersten Jahr (Garden Organic, Volunteer cereals) — das Band [0,32; 0,40], seine Mitte
        // 0,36 trägt die Stoppelweide, die Brache nach dem Umbruch und die Weide der Brache (die Brache ist die Stoppel des Vorjahrs,
        // über den Winter beweidet). Bis hier sprang das Grün auf volle Deckung: die Weide lag als satter Teppich
        zelgenJahr: Object.freeze({ weideBis: 59, winterSaat: 156, stoppelGruen: Object.freeze([15, 56]), gruenDeckung: 0.36 }),
        // DER PFLUG QUER ZUM HANG (USDA NRCS, Conservation Practice Standard 330 „Contour Farming“, 2017: wirksam auf 2–10 %
        // Gefälle): ab 2 % liegt der Streifen längs der Höhenlinie
        konturHang: 0.02,
        rasterM: 10, // das Raster der Höhen (das Gefälle je Zelle, bilinear)
        schrittM: 10, // so fein liest ein Streifen seinen Grund längs
        freiM: 1, // so weit steht ein Streifen frei von Haus, Platz, Weg, Zaun, Brunnen, Stand, Hof-Baum und Mauer
        eimerM: 20, // die Zelle des Hindernis-Rasters (die Probe je Schritt liest nur die Eimer um ihn)
        // DIE TERRASSE IST DIE ACKERTERRASSE MITTELEUROPAS (flur2, erdbau S3): die Bank ist ein Streifen des Pflugs (dieselbe Breite
        // wie der Streifen des Gewanns, `breiteM` lognormal, 4,6–20 m), ihre Böschung ein bewachsener Rain — das Thurgauer Inventar
        // (Stiftung Landschaftsschutz Schweiz 2009/10): 84 % der Böschungen Grashang, 14 % Hecke, 0,5–8 m hoch (`stufeMaxM`). Der
        // Grashang trägt den Schüttwinkel loser Erde, U = 1/0,6 (31°, gelaende-core ERDBAU.boeschung); die Stufe VI = S·Wb / (100 −
        // S·U) (S in %). Über 35 % Neigung ist das Land Steillage (Schweizer Direktzahlungs-Verordnung: Hang-Stufen 18–35 % · > 35 %),
        // Wiese, Weide oder Wald, kein Acker (`hangMax`). Quer ist die Bank eben bis 5 % Gegengefälle (`querMax`, FAO Watershed
        // Management Field Manual Kap. 7, der Richter von erdbau S3). Bis flur2 trug die Flur die Handterrasse der FAO (Bank 2,5–5 m,
        // Stufe ≤ 2 m, Böschung 0,75 : 1): am Hang von 25–40 % lagen 100 % der Bänke unter dem 1,8-m-Netz des Bodens (Bank < 2 Zellen
        // oder Böschung < 1 Zelle) — das Netz zeichnete sie als Sägezahn, die Böschung als Fels
        // DIE ARBEIT (hand S3): ein Gespann pflügt am Tag einen Morgen — 1 acre = 0,405 ha, „das Land, das ein Joch Ochsen an einem Tag
        // pflügt“ (Definition des acre); ein Schnitter schneidet mit der Sichel ½–⅔ acre am Tag = 0,20–0,27 ha, hier die Mitte (Collins,
        // Tools & Tillage 3, 1976–79: Lincoln 1841, „heavy“ ½, „light“ ⅔ acre)
        arbeit: Object.freeze({ pflugHaTag: 0.405, ernteHaTag: 0.235 }),
        // DIE BÖSCHUNG DER ACKERTERRASSE (die Hang-Form, ihr eigenes Band): das Inventar der Ackerterrassen des Kantons Thurgau
        // (Stiftung Landschaftsschutz Schweiz 2009/10, Begleitheft) zählt 2 275 Böschungen auf gegen 250 km, je Böschung rund 10 m
        // bis über 500 m lang, 0,5–8 m hoch — die Länge der Bank (ihr Lauf längs der Höhenlinie trägt EINE Böschung) lognormal:
        // das Mittel 250 km / 2 275 = 110 m, die Spanne 10–500 m die Extreme von 2 275 (σ = ln(500/10) / 2·Φ⁻¹(1 − 1/2 275)).
        // `warte`: so viele Bänke warten auf ihren Lauf (flur12, `flurBankLaenge`) — an 280 Hang-Bühnen (7 Samen × Neigung 20–34 % ×
        // Hangbreite 60–960 m) hält 80 die Flur bei 95,4 % des Solls (6: 71 %, der Rest der Läufe bliebe Gras) und ksHang ≤ 0,11
        terrasse: Object.freeze({ hangMax: 0.35, bankM: Object.freeze([4.6, 20]), U: 1 / 0.6, stufeMaxM: 8, querMax: 0.05, warte: 80,
            boeschung: Object.freeze({ n: 2275, summeM: 250000, minM: 10, maxM: 500 }) }), // prettier-ignore
    });
    // die Normalverteilung Φ(z) (Abramowitz & Stegun 7.1.26, |Fehler| < 1,5·10⁻⁷)
    function flurPhi(z) {
        var x = Math.abs(z) / Math.SQRT2,
            t = 1 / (1 + 0.3275911 * x),
            y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
        return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
    }
    // DAS MASS DER FELDGRÖSSEN (flur S2): der Abstand nach Kolmogorow–Smirnow zwischen den Flächen `m2` (m²) und der Parzelle des
    // Vorbilds (lognormal, `parzelleM2` · `parzelleSigma`) — 0 gleich, 1 fremd; ohne Fläche 1. Leser: der Wirt (die Sprosse
    // mensch.nahrung.flur S2), gate:settlement Teil AH.
    function flurKS(m2, median, sigma) {
        var med = median > 0 ? median : FLUR_GESETZ.parzelleM2,
            sig = sigma > 0 ? sigma : FLUR_GESETZ.parzelleSigma;
        var a = (m2 || []).filter(function (v) {
            return v > 0;
        });
        if (!a.length) return 1;
        a.sort(function (p, q) {
            return p - q;
        });
        var n = a.length,
            D = 0;
        for (var i = 0; i < n; i++) {
            var f = flurPhi(Math.log(a[i] / med) / sig);
            D = Math.max(D, f - i / n, (i + 1) / n - f);
        }
        return D;
    }
    // DIE FORM DER FLUR UND IHR MASS (flur S2, der Hang wählt die Form): trägt die Bank der Terrasse mehr Fläche als der Pflug,
    // ist die Flur eine HANG-Flur, gemessen an ihrem Band (die Länge jeder Bank gegen die Böschungen des Thurgauer Inventars,
    // `terrasse.boeschung`); sonst eine Gewannflur, gemessen an der Parzelle des Vorbilds (`flurKS`). `felder`: die Äcker
    // {ex, ez, terrasse?}. → { form "hang" | "gewann", ks, ksGewann, ksHang }. Leser: `flurPlan` (mass), der Wirt (`_flurSprosse`).
    function flurBoeschung() {
        var B = FLUR_GESETZ.terrasse.boeschung,
            z0 = 0,
            z1 = 8;
        while (z1 - z0 > 1e-6) flurPhi((z0 + z1) / 2) < 1 - 1 / B.n ? (z0 = (z0 + z1) / 2) : (z1 = (z0 + z1) / 2);
        var s = Math.log(B.maxM / B.minM) / (2 * z0);
        return { median: (B.summeM / B.n) * Math.exp((-s * s) / 2), sigma: s, minM: B.minM, maxM: B.maxM };
    }
    // DIE LÄNGE DER BANK k (flur12, die Hang-Form, rein): das Quantil u der Böschungen des Inventars (`flurBoeschung`) an der
    // Folge von van der Corput (Basis 2), um `dreh` (0 … 1, der Strom des Orts) gedreht (Cranley–Patterson) — jede Folge der
    // ersten n Bänke deckt das Vorbild bis auf ≈ log₂ n / n, wo n Würfe des Zufalls um 1 / √n streuen (an 6 Bänken KS ≈ 0,3, das
    // Band 0,25 fiel am Zufall). Leser: `flurPlan` (die Bänke längs des Laufs), gemessen von `flurMass` am selben Vorbild.
    function flurBankLaenge(k, dreh) {
        var Bb = flurBoeschung(),
            u = 0,
            f = 0.5;
        for (var n = k + 1; n > 0; n >>= 1, f /= 2) if (n & 1) u += f;
        u = (u + (dreh || 0)) % 1;
        var z0 = -8,
            z1 = 8;
        while (z1 - z0 > 1e-9) flurPhi((z0 + z1) / 2) < u ? (z0 = (z0 + z1) / 2) : (z1 = (z0 + z1) / 2);
        return Math.max(Bb.minM, Math.min(Bb.maxM, Bb.median * Math.exp(Bb.sigma * z0)));
    }
    // DIE ROLLE EINER ZELGE (rein, `FLUR_GESETZ.zelgenJahr`): die Zelge `zelge` (0 … zelgen − 1, `flurPlan`) im Jahr `jahr` der Welt,
    // `t` Tage nach der Sommersaat (phyto `ackerTage`), das Jahr `jahrTage` Tage lang. → { rolle: "brache" | "winter" | "sommer",
    // frucht: "sommer" | "winter" (die Zeile des Stands, phyto `ACKER_GESETZ.frucht` | `.winter`), weide (die Brache trägt Gras),
    // tage (die Tage des Stands nach der Saat seiner Frucht, phyto `ackerStand`; 0 der umgebrochene Acker; null die Weide) }. Die
    // Winterfrucht steht die Tage seit ihrer Saat zu Michaeli (`winterSaat`): auf der Brache ab Michaeli t − winterSaat, im Jahr
    // ihrer Rolle jahrTage − winterSaat + t (stetig über den Wechsel der Rolle; ihr eigener Stand trägt die Winterruhe und fällt
    // zu Jakobi). `ernte` (optional, phyto `ACKER_GESETZ` ernteTag je Frucht: { sommer, winter }) trägt `gruen` 0 … `gruenDeckung`:
    // der Anteil des Grunds, den das Grün der Stoppelweide nach der Ernte ihrer Frucht und der Brache nach dem Umbruch deckt
    // (`zelgenJahr.stoppelGruen` die Zeit, `gruenDeckung` der Grad; die Weide der Brache `gruenDeckung`, der bestellte Acker 0) —
    // dort trägt der Grund Halm (der Wirt: die Wiese weicht nur dem Rest, `_ackerGrund`).
    // Leser: der Wirt (der Boden-Stoff der Flur und der Körper des Ackers, `_zelgenTakt`).
    function flurZelge(zelge, jahr, t, jahrTage, ernte) {
        var Z = FLUR_GESETZ.zelgenJahr,
            n = FLUR_GESETZ.zelgen,
            rolle = ["brache", "winter", "sommer"][((((zelge + jahr) % n) + n) % n) % 3];
        // der Aufwuchs `d` Tage nach dem Öffnen des Bodens (die Ernte, der Umbruch der Brache): 0 … `gruenDeckung` im Band
        // `stoppelGruen`
        var auf = function (d) {
            var G = Z.stoppelGruen;
            return Z.gruenDeckung * Math.max(0, Math.min(1, (d - G[0]) / (G[1] - G[0])));
        };
        var aus = function (frucht, weide, tage, gruen) {
            return { rolle: rolle, frucht: frucht, weide: weide, tage: tage, gruen: gruen };
        };
        var stoppel = function (frucht, tage) {
            var e = ernte && ernte[frucht];
            return aus(frucht, false, tage, e > 0 ? auf(tage - e) : 0);
        };
        if (rolle === "sommer") return stoppel("sommer", t);
        if (rolle === "winter") return stoppel("winter", jahrTage - Z.winterSaat + t);
        if (t < Z.weideBis) return aus("winter", true, null, Z.gruenDeckung);
        // die Brache nach dem Umbruch zu Johanni: das Kraut läuft auf dem gewendeten Grund auf (dasselbe Band), bis die
        // Saatfurche zu Michaeli ihn für die Winterfrucht wendet
        if (t < Z.winterSaat) return aus("winter", false, 0, ernte ? auf(t - Z.weideBis) : 0);
        return aus("winter", false, t - Z.winterSaat, 0);
    }
    // DER GARTEN DES ORTS (Karte 2 mensch.nahrung.jenseits S1 „Gewächshaus und Garten im Ort … nur in passendem Klima“, rein): je
    // Frucht des Gartens ihre Zeile im FAO-EcoCrop (Temperatur absolut `tmin`–`tmax`, Niederschlag des Jahrs `rmin`–`rmax` mm, die
    // kürzeste Zeit vom Säen bis zur Ernte `tage`): Saubohne (Vicia faba, EcoCrop 2146: 5–32 °C, 250–2 600 mm, 100–150 d) und
    // Grünkohl (Brassica oleracea var. acephala, EcoCrop 3867: 7–30 °C, 300–2 800 mm, 60–85 d). DAS GLAS (das ungeheizte Haus): am
    // Tag 1–6 K, in der Nacht 0,5–1 K über der Luft draußen (Glashäuser in den Niederlanden und Japan, gemessen 1986) — das Mittel
    // des Tags (3,5 + 0,75) / 2 = 2,1 K; unter Glas gießt der Gärtner (der Regen zählt dort nicht).
    var GARTEN_GESETZ = Object.freeze({
        frucht: Object.freeze({
            saubohne: Object.freeze({ tmin: 5, tmax: 32, rmin: 250, rmax: 2600, tage: 100 }),
            gruenkohl: Object.freeze({ tmin: 7, tmax: 30, rmin: 300, rmax: 2800, tage: 60 }),
        }),
        glasK: 2.1,
    });
    // DAS KLIMA DES GARTENS (rein, EcoCrop wie Hijmans' ECOCROP: eine Frucht wächst, wo eine Folge von Monaten, so lang wie ihre
    // Zeit bis zur Ernte, jeden Monat im Band ihrer Temperatur liegt und das Jahr ihren Regen trägt): `mittelC` das Mittel des Jahrs
    // am Ort, `ampK` die halbe Spanne Sommer − Winter, `regenMm` der Regen des Jahrs. → { freiland: [Früchte], glas: [Früchte, die
    // erst unter Glas wachsen], keine: [Früchte, die nicht einmal unter Glas wachsen] }. Leser: der Wirt (`_gartenSprosse`).
    function gartenKlima(mittelC, ampK, regenMm) {
        var G = GARTEN_GESETZ,
            aus = { freiland: [], glas: [], keine: [] };
        var monat = [];
        for (var k = 0; k < 12; k++) monat.push(mittelC + ampK * Math.cos((2 * Math.PI * (k + 0.5)) / 12));
        var waechst = function (f, dK) {
            var n = Math.ceil(f.tage / (365.25 / 12));
            for (var a = 0; a < 12; a++) {
                var ok = true;
                for (var j = 0; j < n && ok; j++) {
                    var t = monat[(a + j) % 12] + dK;
                    ok = t >= f.tmin && t <= f.tmax;
                }
                if (ok) return true;
            }
            return false;
        };
        Object.keys(G.frucht).forEach(function (name) {
            var f = G.frucht[name];
            if (regenMm >= f.rmin && regenMm <= f.rmax && waechst(f, 0)) aus.freiland.push(name);
            else if (waechst(f, G.glasK)) aus.glas.push(name);
            else aus.keine.push(name);
        });
        return aus;
    }
    function flurMass(felder) {
        var gew = [],
            bank = [],
            aG = 0,
            aB = 0;
        (felder || []).forEach(function (q) {
            var a = 4 * q.ex * q.ez;
            if (q.terrasse) {
                bank.push(2 * q.ex);
                aB += a;
            } else {
                gew.push(a);
                aG += a;
            }
        });
        var Bb = flurBoeschung(),
            ksG = flurKS(gew),
            ksH = flurKS(bank, Bb.median, Bb.sigma);
        return { form: aB > aG ? "hang" : "gewann", ks: aB > aG ? ksH : ksG, ksGewann: ksG, ksHang: ksH };
    }
    // DER WEILER TEILT DIE GEMARKUNG (flur10, Karte 2 mensch.nahrung.flur S2, rein): Orte, die enger liegen als der Radius des Lands
    // EINES Dorfs (√(siedlungsLand/π), 722 m), sind EIN Ackerland — der kleinere (weniger Häuser, bei gleicher Zahl der höhere Same)
    // ist ein Weiler ohne eigene Gemarkung, seine Höfe pflügen in der Flur des größeren. „Ein Dorf – eine Gemarkung“ seit dem
    // Hochmittelalter, davor teilten weilerartige Kleinsiedlungen eine (de.wikipedia „Gemarkung“: Deutschland 44 528 Gemarkungen auf
    // 357 600 km² ≈ 8,0 km², Bayern 7 859 auf 70 542 km² ≈ 9,0 km² je Gemarkung). Bis hier schnitt die Mittelsenkrechte jeden
    // Nachbarn gleich: Orte 341 m auseinander hielten je eine halbe Gemarkung, der eine Ort lag bei 0,25 km² Flur von 0,53 km² Soll.
    // `orte` [{seed, x, z, nH}] absolut — alle Orte, die der Wirt um den Ort kennt (so weit, dass jeder Nachbar seine eigenen
    // Nachbarn im Radius trägt); `seed` der eigene Same, `o` {x, z} der Wunsch, `R` die Reichweite der Ausgabe, `landM2` das Land
    // eines Dorfs. → `plan.gemarkung` {anker, nachbarn [{x, z}] (die Hauptorte: die Mittelsenkrechte), weiler [{x, z, nH, mein}] (die
    // Weiler im Land: ihr Reich bleibt frei, `mein` — ihr nächster Hauptort ist der Ort, ihre Höfe zählen in sein Soll), hauptort
    // {x, z} (nur am Weiler: er legt keine Flur)}. Leser: der Wirt (`_gemarkungAnker`) → `flurPlan`.
    function flurGemarkung(orte, seed, o, R, landM2) {
        var D = Math.sqrt(landM2 / Math.PI),
            eigen = seed >>> 0,
            je = new Map(),
            selbst = null;
        (orte || []).forEach(function (q) {
            var s = q.seed >>> 0;
            if (!isFinite(q.x) || !isFinite(q.z)) return;
            var k = s + "@" + Math.round(q.x) + "," + Math.round(q.z);
            if (!je.has(k)) je.set(k, { seed: s, x: q.x, z: q.z, nH: q.nH > 0 ? q.nH : 0 });
        });
        var L = Array.from(je.values());
        // der eigene Anker: der nächste Ort mit dem eigenen Samen in der Reichweite
        L.forEach(function (a) {
            if (a.seed === eigen && Math.hypot(a.x - o.x, a.z - o.z) <= R && (!selbst || Math.hypot(a.x - o.x, a.z - o.z) < Math.hypot(selbst.x - o.x, selbst.z - o.z))) selbst = a; // prettier-ignore
        });
        var groesser = function (a, b) {
            return a.nH > b.nH || (a.nH === b.nH && a.seed < b.seed);
        };
        L.forEach(function (a) {
            a.haupt = !L.some(function (b) {
                return b !== a && Math.hypot(b.x - a.x, b.z - a.z) < D && groesser(b, a);
            });
        });
        var naechsterHaupt = function (a) {
            var best = null,
                bd = Infinity;
            L.forEach(function (b) {
                var d = Math.hypot(b.x - a.x, b.z - a.z);
                if (b.haupt && b !== a && (d < bd || (d === bd && best && b.seed < best.seed))) (best = b), (bd = d);
            });
            return best;
        };
        var aus = { anker: selbst && { x: selbst.x, z: selbst.z }, nachbarn: [], weiler: [] };
        if (selbst && !selbst.haupt) {
            var h = naechsterHaupt(selbst);
            if (h) aus.hauptort = { x: h.x, z: h.z };
        }
        L.forEach(function (b) {
            if (b === selbst || b.seed === eigen || Math.hypot(b.x - o.x, b.z - o.z) > R) return;
            if (b.haupt) aus.nachbarn.push({ x: b.x, z: b.z });
            else aus.weiler.push({ x: b.x, z: b.z, nH: b.nH, mein: !!selbst && naechsterHaupt(b) === selbst });
        });
        return aus;
    }
    function flurPlan(plan, ox, oz, ctx) {
        var F = FLUR_GESETZ,
            T = F.terrasse;
        var r6 = function (v) {
            return Math.round(v * 1e6) / 1e6;
        };
        var slots = plan.slots || [];
        var hoefe = 0;
        for (var si = 0; si < slots.length; si++) if (slots[si] && F.hofRollen.indexOf(slots[si].rolle) >= 0) hoefe++;
        var SG = fachwerkKern().stadtKern().SIEDLUNG;
        // das Land je Ort ist das EINE Gesetz des Siedlungs-Kerns (`siedlungsLand`: das Feld eines Dorfs bei 40 Menschen/km²,
        // McEvedy & Jones 1978) — bis hier `cellM`² · `rarity` (0,13 km², 7,6 Orte/km²): die Flur je Ort 0,046 km² für 6–7 Höfe
        var landM2 = fachwerkKern().stadtKern().siedlungsLand(SG);
        // DER WEILER (flur10, `flurGemarkung`): trägt die Gemarkung einen Hauptort, pflügen die Höfe des Orts in dessen Flur — der Ort
        // legt keine; der Hauptort trägt die Höfe seiner Weiler (`mein`) im Soll, nach dem Anteil der Höfe an seinen eigenen Häusern
        var GM = plan.gemarkung || {};
        var weiler = Array.isArray(GM.weiler) ? GM.weiler : [];
        var weilerHoefe = 0;
        weiler.forEach(function (w) {
            if (w.mein && slots.length) weilerHoefe += ((w.nH > 0 ? w.nH : 0) * hoefe) / slots.length;
        });
        var sollM2 = GM.hauptort ? 0 : Math.min((hoefe + weilerHoefe) * F.hufeM2, F.anteilAcker * landM2);
        var mass = {
            hoefe: hoefe,
            weilerHoefe: r6(weilerHoefe),
            weiler: GM.hauptort ? 1 : 0,
            bedarfM2: (hoefe + weilerHoefe) * F.hufeM2,
            landM2: landM2,
            sollM2: r6(sollM2),
            flaecheM2: 0,
            randM: 0,
            terrassen: 0,
            terrasseM2: 0,
            steileGewanne: 0,
            hoehen: 0,
            raine: 0,
            rainM2: 0,
            ks: 1,
        };
        if (!(sollM2 > 0)) return { parzellen: [], mass: mass };
        if (typeof ctx.grundAt !== "function" || typeof ctx.grundNass !== "function" || !ctx.ackerLand || !(ctx.ackerLand.hangMax > 0))
            throw new Error("fachwerk flurPlan: der Plan trägt Höfe, ctx.grundAt, ctx.grundNass oder ctx.ackerLand fehlt (gelaende-core ortCtx)"); // prettier-ignore
        var hangAcker = ctx.ackerLand.hangMax;
        var furcheM = fachwerkKern().phytoKern().ACKER_GESETZ.furche.abstandM;
        // DER RAIN AM GEWANN: auch zwei Gewanne stoßen nie aneinander — jedes hält am Rand den halben Rain der kleinsten Zahl Furchen,
        // jeder Streifen liegt ganz in seinem Gewann (bis hier ragte er quer bis zur halben Breite hinaus, längs bis an die Kante:
        // an der Bühne AH lagen 2 von 784 Nachbar-Streifen ohne Rain, Stoß an Stoß über die Grenze zweier Gewanne)
        // DIE ANWAND AM GEWANN (flur13): die Grenze trägt den Weg der Flur — je Gewann die halbe Anwand (`anwandM`)
        var grenzM = F.anwandM / 2;
        // DIE GEMARKUNG liegt UM den gebauten Ort: das Land des Orts (`landM2`) ist der Ring zwischen dem Rand seiner Häuser
        // (`rOrt`, die äußerste Ecke eines Grundrisses) und rLand — π(rLand² − rOrt²) = landM2. Bis hier stand der Kreis um die
        // Mitte: die Metropole (dorf 7 300, Häuser bis 408 m) trug in ihm keinen Acker, ihre Bauern banden fremde Werke.
        var rOrt = 0;
        for (var ri = 0; ri < slots.length; ri++) {
            var so = slots[ri] && (slots[ri].obb || slots[ri]);
            if (so && isFinite(so.cx != null ? so.cx : so.x))
                rOrt = Math.max(rOrt, Math.hypot(so.cx != null ? so.cx : so.x, so.cz != null ? so.cz : so.z) + Math.hypot(so.ex || 0, so.ez || 0));
        }
        var rLand = Math.sqrt(rOrt * rOrt + landM2 / Math.PI);
        var S = fachwerkKern().samenKern().samenBaum(String(plan.seed >>> 0 || 1) + ":flur");
        var lognormal = function (z, median, sigma, lo, hi) {
            return Math.max(lo, Math.min(hi, median * Math.exp(sigma * z)));
        };
        var gauss = function (rnd) {
            var u = Math.max(1e-12, rnd());
            return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
        };
        // DIE HÖHEN AUF DEM RASTER (Welt-Raster `rasterM`, gemerkt) und das Gefälle (tan) an (x, z) plan-lokal: die Ebene der Zelle
        var R = F.rasterM,
            Hm = new Map();
        var knoten = function (i, j) {
            var k = (i + 1048576) * 2097152 + (j + 1048576);
            var h = Hm.get(k);
            if (h === undefined) {
                h = ctx.grundAt(i * R, j * R);
                Hm.set(k, h);
            }
            return h;
        };
        var gefaelle = function (x, z, aus) {
            var wx = (ox + x) / R,
                wz = (oz + z) / R,
                i = Math.floor(wx),
                j = Math.floor(wz),
                fx = wx - i,
                fz = wz - j;
            var h00 = knoten(i, j),
                h10 = knoten(i + 1, j),
                h01 = knoten(i, j + 1),
                h11 = knoten(i + 1, j + 1);
            var gx = ((h10 - h00) * (1 - fz) + (h11 - h01) * fz) / R,
                gz = ((h01 - h00) * (1 - fx) + (h11 - h10) * fx) / R;
            if (aus) {
                aus.gx = gx;
                aus.gz = gz;
            }
            return Math.hypot(gx, gz);
        };
        // DER KERN DES ORTS: die konvexe Hülle seiner Grundrisse und seines Platzes — kein Streifen liegt in ihr
        var punkte = [];
        var ecken = function (o) {
            var c = Math.cos(o.phi || 0),
                s = Math.sin(o.phi || 0);
            return [
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1],
            ].map(function (e) {
                var u = e[0] * o.ex,
                    v = e[1] * o.ez;
                return { x: o.cx + u * c + v * s, z: o.cz - u * s + v * c };
            });
        };
        slots.forEach(function (s) {
            if (s && s.obb) punkte.push.apply(punkte, ecken(s.obb));
        });
        if (plan.platz && isFinite(plan.platz.ex)) punkte.push.apply(punkte, ecken(plan.platz));
        punkte.sort(function (a, b) {
            return a.x - b.x || a.z - b.z;
        });
        var kreuz = function (o, a, b) {
            return (a.x - o.x) * (b.z - o.z) - (a.z - o.z) * (b.x - o.x);
        };
        var huelle = [];
        if (punkte.length >= 3) {
            var unten = [],
                oben = [];
            punkte.forEach(function (p) {
                while (unten.length >= 2 && kreuz(unten[unten.length - 2], unten[unten.length - 1], p) <= 0) unten.pop();
                unten.push(p);
            });
            for (var pi = punkte.length - 1; pi >= 0; pi--) {
                var p = punkte[pi];
                while (oben.length >= 2 && kreuz(oben[oben.length - 2], oben[oben.length - 1], p) <= 0) oben.pop();
                oben.push(p);
            }
            huelle = unten.slice(0, -1).concat(oben.slice(0, -1));
        }
        var huellAchsen = huelle.map(function (a, k) {
            var b = huelle[(k + 1) % huelle.length],
                l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
            return [(b.z - a.z) / l, -(b.x - a.x) / l];
        });
        // steht die Box o ≥ d außerhalb der Hülle? (Trennachsen: die Kanten der Hülle und die Achsen der Box)
        var huelleFern = function (o, d) {
            if (huelle.length < 3) return true;
            var E = ecken(o),
                c = Math.cos(o.phi || 0),
                s = Math.sin(o.phi || 0);
            var achsen = [[c, -s], [s, c]].concat(huellAchsen);
            for (var k = 0; k < achsen.length; k++) {
                var A = achsen[k],
                    h0 = Infinity,
                    h1 = -Infinity,
                    e0 = Infinity,
                    e1 = -Infinity,
                    q;
                for (q = 0; q < huelle.length; q++) {
                    var ph = huelle[q].x * A[0] + huelle[q].z * A[1];
                    h0 = Math.min(h0, ph);
                    h1 = Math.max(h1, ph);
                }
                for (q = 0; q < 4; q++) {
                    var pe = E[q].x * A[0] + E[q].z * A[1];
                    e0 = Math.min(e0, pe);
                    e1 = Math.max(e1, pe);
                }
                if (e0 - h1 >= d || h0 - e1 >= d) return true;
            }
            return false;
        };
        // DIE HINDERNISSE als Punkte mit Radius in Eimern: Wege und Feldwege und Zäune je Meter, Brunnen, Stände, Hof-Bäume
        var eimer = new Map(),
            rMax = 0;
        var legen = function (x, z, r) {
            var k = Math.floor(x / F.eimerM) * 65536 + Math.floor(z / F.eimerM);
            var L = eimer.get(k);
            if (!L) eimer.set(k, (L = []));
            L.push(x, z, r);
            if (r > rMax) rMax = r;
        };
        var strecke = function (a, b, r) {
            var n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z)));
            for (var t = 0; t <= n; t++) legen(a.x + ((b.x - a.x) * t) / n, a.z + ((b.z - a.z) * t) / n, r);
        };
        // die Stücke der Wege [ax, az, bx, bz, Weg, …] plan-lokal: die Grenze des Gewanns, das sie quert (flur13)
        var wegStuecke = [],
            wegNr = 0;
        // DER WEG EINES FREMDEN PLANS (flur17, `plan.gemarkung.wege` [{w, pts}] absolut, der Wirt `_gemarkungWege`): die Gassen,
        // Feldwege und Weg-Bänder jedes anderen Plans, der im Land des Orts malt — der Acker weicht ihnen wie den eigenen, und sie
        // teilen das Gewann wie die eigenen. Bis hier kannte die Flur nur die Wege ihres Plans: an der Meister-Welt lagen 865 m²
        // gemalter Erde der Wege des Genesis-Orts auf den Streifen von Daetert (Abnahme-Blick, 874 m² im Ganzen)
        var fremd = (Array.isArray(GM.wege) ? GM.wege : []).map(function (w) {
            return {
                w: w.w,
                pts: (w.pts || []).map(function (q) {
                    return { x: q.x - ox, z: q.z - oz };
                }),
            };
        });
        [plan.roads, plan.feldwege, fremd].forEach(function (L) {
            (L || []).forEach(function (w) {
                var P = w.pts || [];
                for (var i = 0; i + 1 < P.length; i++) {
                    strecke(P[i], P[i + 1], (w.w || 0) / 2 + F.freiM);
                    if (Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z) > 1e-6) wegStuecke.push(P[i].x, P[i].z, P[i + 1].x, P[i + 1].z, wegNr); // prettier-ignore
                }
                wegNr++;
            });
        });
        [plan.brunnen, plan.staende, plan.trees].forEach(function (L) {
            (L || []).forEach(function (p) {
                if (p && isFinite(p.x) && isFinite(p.z)) legen(p.x, p.z, 1.5 + F.freiM);
            });
        });
        (plan.fences || []).forEach(function (q) {
            strecke({ x: q.x0, z: q.z0 }, { x: q.x1, z: q.z1 }, F.freiM);
        });
        var mauerR = plan.mauer && plan.mauer.R > 0 ? plan.mauer.R + F.freiM : 0;
        // DIE GEMARKUNG (flur3, erdbau S3): das Land eines Orts endet an der Mittelsenkrechten zu jedem Nachbarn (`plan.gemarkung.nachbarn`
        // [{x, z}] absolut, die Orte, deren Land an seines stößt) — das Thiessen-Polygon, das Modell der Dorf-Territorien
        // (Haggett, Locational Analysis in Human Geography 1965); an der Grenze hält jeder Streifen den halben Rain (`grenzM`),
        // ganz mit allen vier Ecken. Ohne Nachbarn bleibt das Land der Ring um den Ort. Bis flur3 legte jeder Ort seine Flur bis
        // `rLand` (≈ 720 m) ohne Grenze: am Dorf -1168/-652 lagen 772 von 785 schiefen Bänken unter der Bank eines Nachbarn
        // (drei Fluren auf demselben Hang, je Platte die Höhe des Letzten im Erdbau — erdbau S3 25,7 % am wachen Ort)
        // DIE GRENZE ZWISCHEN ZWEI ANKERN DES GESETZES (flur4): `plan.gemarkung.anker` {x, z} absolut ist der Ort, für den der Wirt die
        // Nachbarn nennt (die Stelle seiner Zelle, `_gemarkungAnker`) — die Mittelsenkrechte steht zwischen IHM und dem Nachbarn, nie
        // zwischen dem Kandidaten der Ort-Wahl (ox, oz) und ihm: so ziehen beide Orte DIESELBE Linie, wohin die Wahl sie auch rückt.
        // Ohne `anker` misst die Grenze ab (ox, oz) wie bis flur4.
        // DIE GEMARKUNG IST EIN EINGANG DES PLANS (flur9, ein Plan-Hash Studio = Welt): `plan.gemarkung` {anker, nachbarn} trägt der
        // Auftrag wie Klima und Trassen (der Wirt `_ortGemarkung` legt sie in den Export am Ort und in jede Wahl), nie der ctx eines
        // Rufers — wer den Plan mit demselben Export nachrechnet, legt dieselbe Flur. Bis hier las nur der Ort-Faden der Welt die
        // Nachbarn (ctx.nachbarn): das Studio legte an fünf Orten der Siedlungs-Wand 345 Streifen, die Welt 175.
        var ax = GM.anker && isFinite(GM.anker.x) ? GM.anker.x : ox,
            az = GM.anker && isFinite(GM.anker.z) ? GM.anker.z : oz;
        var nachbarn = [];
        (Array.isArray(GM.nachbarn) ? GM.nachbarn : []).forEach(function (n) {
            var nx = n.x - ax,
                nz = n.z - az,
                l = Math.hypot(nx, nz);
            if (l > 1e-6 && l < 2 * rLand)
                nachbarn.push(nx / l, nz / l, l / 2 - grenzM - ((ox - ax) * nx + (oz - az) * nz) / l);
        });
        // DAS REICH DER WEILER (flur10): ihre Häuser stehen in der Gemarkung — kein Streifen liegt in ihrem Reich (stadt-core
        // `siedlungsReich` ihrer Häuser) samt dem freien Rand
        var enklaven = [];
        weiler.forEach(function (w) {
            var r = fachwerkKern().stadtKern().siedlungsReich(SG, Math.max(1, w.nH || SG.nHMin)) + F.freiM;
            if (Math.hypot(w.x - ox, w.z - oz) < rLand + r) enklaven.push(w.x - ox, w.z - oz, r);
        });
        var gemarkung = function (o) {
            for (var k = 0; k < enklaven.length; k += 3)
                if (fachwerkKern().distPunktOBB(enklaven[k], enklaven[k + 1], o) < enklaven[k + 2]) return false;
            if (!nachbarn.length) return true;
            var E = ecken(o);
            for (var k = 0; k < nachbarn.length; k += 3)
                for (var q = 0; q < 4; q++) if (E[q].x * nachbarn[k] + E[q].z * nachbarn[k + 1] > nachbarn[k + 2]) return false;
            return true;
        };
        var frei = function (o) {
            if (!gemarkung(o)) return false;
            if (mauerR && fachwerkKern().distPunktOBB(0, 0, o) < mauerR) return false;
            if (!huelleFern(o, grenzM)) return false; // am Rand des Orts die halbe Anwand: der Weg um den Ort (flur13)
            var w = Math.hypot(o.ex, o.ez) + rMax,
                i0 = Math.floor((o.cx - w) / F.eimerM),
                i1 = Math.floor((o.cx + w) / F.eimerM),
                j0 = Math.floor((o.cz - w) / F.eimerM),
                j1 = Math.floor((o.cz + w) / F.eimerM);
            for (var i = i0; i <= i1; i++)
                for (var j = j0; j <= j1; j++) {
                    var L = eimer.get(i * 65536 + j);
                    if (!L) continue;
                    for (var k = 0; k < L.length; k += 3) if (!fachwerkKern().fernOBB(L[k], L[k + 1], o, L[k + 2]) && fachwerkKern().distPunktOBB(L[k], L[k + 1], o) < L[k + 2]) return false;
                }
            return true;
        };
        var nass = ctx.grundNass;
        // DAS RASTER DER GEWANNE (gedreht um th, plan-lokal u = x·c + z·s, v = −x·s + z·c): je Spalte und Zeile die Länge eines
        // Streifens aus ihrem eigenen Strom — die Kanten bis jenseits des Lands
        var th = 2 * Math.PI * S("dreh")(),
            cT = Math.cos(th),
            sT = Math.sin(th);
        var kanten = function (achse) {
            var K = [0],
                k = 0,
                x = 0;
            var r0 = S(achse + ":versatz");
            x = -r0() * F.laengeM;
            K[0] = x;
            var hoch = [x],
                tief = [x];
            for (k = 0; x < rLand; k++) {
                var g = S(achse + ":+" + k);
                x += lognormal(gauss(g), F.laengeM, F.laengeSigma, F.laengeMinM * 2, F.laengeMaxM);
                hoch.push(x);
            }
            x = K[0];
            for (k = 0; x > -rLand; k++) {
                var g2 = S(achse + ":-" + k);
                x -= lognormal(gauss(g2), F.laengeM, F.laengeSigma, F.laengeMinM * 2, F.laengeMaxM);
                tief.push(x);
            }
            return tief.slice(1).reverse().concat(hoch);
        };
        var Uk = kanten("u"),
            Vk = kanten("v");
        // DIE NÄHE ZUM HOF (Thünen 1826: die Intensität fällt mit dem Weg vom Hof): Gewann und Streifen werden nach dem Weg vom
        // nächsten Hof gelegt, nie nach der Mitte des Orts — der Hof am Rand der Stadt hat seinen Acker vor dem Tor, nicht hinter
        // ihr (bis hier lag die Flur der Metropole dorf 7 300 jenseits der Mitte, der Hof #277 band ein Werk 180 m Weg entfernt)
        var hofU = [];
        for (var hi = 0; hi < slots.length; hi++)
            if (slots[hi] && F.hofRollen.indexOf(slots[hi].rolle) >= 0 && isFinite(slots[hi].x))
                hofU.push(slots[hi].x * cT + slots[hi].z * sT, -slots[hi].x * sT + slots[hi].z * cT);
        // die Höfe der eigenen Weiler (flur10): ihr Acker liegt vor ihrem Ort, nicht hinter dem Hauptort
        weiler.forEach(function (w) {
            if (w.mein) hofU.push((w.x - ox) * cT + (w.z - oz) * sT, -(w.x - ox) * sT + (w.z - oz) * cT);
        });
        var hofWeit = function (u0, u1, v0, v1) {
            var m = Infinity;
            for (var k = 0; k < hofU.length; k += 2)
                m = Math.min(m, Math.hypot(Math.max(u0 - hofU[k], 0, hofU[k] - u1), Math.max(v0 - hofU[k + 1], 0, hofU[k + 1] - v1)));
            return m;
        };
        var gewanne = [];
        for (var gi = 0; gi + 1 < Uk.length; gi++)
            for (var gj = 0; gj + 1 < Vk.length; gj++) {
                var u0 = Uk[gi],
                    u1 = Uk[gi + 1],
                    v0 = Vk[gj],
                    v1 = Vk[gj + 1];
                var du = Math.max(u0, 0, -u1),
                    dv = Math.max(v0, 0, -v1),
                    d = Math.hypot(du, dv);
                if (d < rLand) gewanne.push({ i: gi, j: gj, u0: u0, u1: u1, v0: v0, v1: v1, d: hofWeit(u0, u1, v0, v1) });
            }
        gewanne.sort(function (a, b) {
            return a.d - b.d || a.i - b.i || a.j - b.j;
        });
        var welt = function (u, v) {
            return { x: u * cT - v * sT, z: u * sT + v * cT };
        };
        // DIE BÄNKE, DIE IHREN LAUF SUCHEN (die Hang-Form, `flurBankLaenge`): je Bank die Länge ihres Quantils `bankNr`, gedreht
        // um den Strom des Orts; wer im Rest des Laufs nicht liegt, wartet (höchstens `terrasse.warte`) auf den nächsten Lauf
        var warte = [],
            bankNr = 0,
            bankDreh = S("bank")(),
            parzellen = [],
            summe = 0,
            G2 = {};
        for (var gk = 0; gk < gewanne.length && summe < sollM2; gk++) {
            var W = gewanne[gk];
            var mu = (W.u0 + W.u1) / 2,
                mv = (W.v0 + W.v1) / 2;
            // das Gefälle des Gewanns: das Mittel aus der Mitte und den vier Vierteln
            var gx = 0,
                gz = 0,
                gm = 0;
            [
                [0, 0],
                [-0.25, -0.25],
                [0.25, -0.25],
                [-0.25, 0.25],
                [0.25, 0.25],
            ].forEach(function (e) {
                var p = welt(mu + e[0] * (W.u1 - W.u0), mv + e[1] * (W.v1 - W.v0));
                gm += gefaelle(p.x, p.z, G2) / 5;
                gx += G2.gx / 5;
                gz += G2.gz / 5;
            });
            var terr = gm > hangAcker;
            if (gm > T.hangMax) {
                mass.steileGewanne++;
                continue; // zu steil für jede Bank: das Land bleibt Allmend
            }
            // DIE RICHTUNG DES GEWANNS (plan-lokal): ab `konturHang` quer zum Hang, längs der Höhenlinie (die Bank und der Pflug-Acker);
            // im Flachen trägt jedes Gewann seine eigene Richtung aus seinem Strom (bis hier zwei Richtungen im Schachbrett: die
            // Dorf-Flur las als Strichcode)
            var dx, dz;
            if (terr || gm > F.konturHang) {
                var gl = Math.hypot(gx, gz) || 1;
                dx = -gz / gl;
                dz = gx / gl;
                // DER PFLUG-ACKER AM HANG LIEGT IM GEWANN (flur13): liegt eine Achse des Gewanns so nah an der Höhenlinie, dass ihr
                // Gefälle längs ≤ der Hälfte des Hangs und ≤ 4 % bleibt (USDA NRCS Conservation Practice Standard 330 „Contour
                // Farming“ 2017: „maximum row grade … one-half of the up-and-down-hill slope … maximum 4-percent“), läuft der Streifen
                // längs ihr — von Anwand zu Anwand, der Kopf rechtwinklig am Weg; die Bank der Terrasse bleibt auf der Höhenlinie
                var au = dx * cT + dz * sT,
                    av = -dx * sT + dz * cT,
                    sa = Math.min(Math.abs(au), Math.abs(av));
                if (!terr && sa <= 0.5 && gm * sa <= 0.04) {
                    if (Math.abs(au) >= Math.abs(av)) (dx = cT), (dz = sT);
                    else (dx = -sT), (dz = cT);
                }
            } else {
                // im Flachen läuft der Streifen von Anwand zu Anwand: längs einer Achse des Gewanns (aus seinem Strom), sein Kopf stößt
                // rechtwinklig an den Weg der Flur (flur13; bis hier lag er in jeder Richtung, der Kopf schräg an der Grenze)
                var wR = th + (S("richtung:" + W.i + ":" + W.j)() < 0.5 ? 0 : Math.PI / 2);
                dx = Math.cos(wR);
                dz = Math.sin(wR);
            }
            // DER WEG WIRD ZUR GRENZE DES GEWANNS (flur13): läuft ein Weg des Plans (Gasse, Feldweg) durch das Gewann, teilen sich
            // die Streifen an ihm — sie stoßen rechtwinklig an ihn (der Weg ist ihre Anwand) oder laufen längs (er ist ihr Rain),
            // am Hang nur, was die Regel der Höhenlinie trägt (NRCS 330, oben); die Bank der Terrasse bleibt auf der Höhenlinie.
            // Bis hier lagen die Streifen in der Richtung des Gewanns, und die Landstraße durch den Ort schnitt sie schräg
            var wegAmGewann = false;
            if (!terr) {
                var wLen = {},
                    wVx = {},
                    wVz = {},
                    wBest = 0,
                    wx = 0,
                    wz = 0;
                for (var ws = 0; ws < wegStuecke.length; ws += 5) {
                    var a0 = wegStuecke[ws] * cT + wegStuecke[ws + 1] * sT,
                        b0 = -wegStuecke[ws] * sT + wegStuecke[ws + 1] * cT,
                        a1 = wegStuecke[ws + 2] * cT + wegStuecke[ws + 3] * sT,
                        b1 = -wegStuecke[ws + 2] * sT + wegStuecke[ws + 3] * cT;
                    var q0 = 0,
                        q1 = 1;
                    [
                        [a1 - a0, a0, W.u0, W.u1],
                        [b1 - b0, b0, W.v0, W.v1],
                    ].forEach(function (Q) {
                        if (Math.abs(Q[0]) < 1e-12) {
                            if (Q[1] < Q[2] || Q[1] > Q[3]) q1 = -1;
                            return;
                        }
                        var e0 = (Q[2] - Q[1]) / Q[0],
                            e1 = (Q[3] - Q[1]) / Q[0];
                        q0 = Math.max(q0, Math.min(e0, e1));
                        q1 = Math.min(q1, Math.max(e0, e1));
                    });
                    if (!(q1 > q0)) continue;
                    // je Weg (sein Zug aus Stücken) die Länge im Gewann und seine Richtung dort (die Summe seiner Stücke)
                    var wi = wegStuecke[ws + 4];
                    wLen[wi] = (wLen[wi] || 0) + (q1 - q0) * Math.hypot(wegStuecke[ws + 2] - wegStuecke[ws], wegStuecke[ws + 3] - wegStuecke[ws + 1]); // prettier-ignore
                    wVx[wi] = (wVx[wi] || 0) + (q1 - q0) * (wegStuecke[ws + 2] - wegStuecke[ws]);
                    wVz[wi] = (wVz[wi] || 0) + (q1 - q0) * (wegStuecke[ws + 3] - wegStuecke[ws + 1]);
                    if (wLen[wi] > wBest) {
                        wBest = wLen[wi];
                        var vl = Math.hypot(wVx[wi], wVz[wi]) || 1;
                        wx = wVx[wi] / vl;
                        wz = wVz[wi] / vl;
                    }
                }
                var richtungen = [];
                if (wBest >= F.laengeMinM) {
                    var gk2 = Math.hypot(gx, gz) || 1,
                        kx = -gz / gk2,
                        kz = gx / gk2;
                    richtungen = [
                        [-wz, wx],
                        [wx, wz],
                    ].filter(function (c) {
                        var sa2 = Math.abs(c[0] * kz - c[1] * kx);
                        return !(gm > F.konturHang && !(sa2 <= 0.5 && gm * sa2 <= 0.04));
                    });
                    if (richtungen.length) {
                        dx = richtungen[0][0];
                        dz = richtungen[0][1];
                        wegAmGewann = true;
                    }
                }
            }
            // DER WEG TEILT DAS GEWANN (flur17, das Bild flur16-nachher: der Weg lag quer über vier Streifen, die ober- und unterhalb
            // in derselben Flucht weiterliefen): jeder Weg, der das Gewann auf `laengeMinM` quert, ist eine Anwand — jedes Stück
            // zwischen ihnen ist ein eigenes Gewann mit eigener Teilung (eigener Strom der Breiten), und die Richtung wechselt von
            // Stück zu Stück zwischen „Kopf am Weg“ und „längs am Weg“, soweit der Hang sie trägt. Die Seite eines Punkts zu einem Weg
            // ist das Vorzeichen zu seinem nächsten Stück; die Signatur aller Seiten nennt das Stück des Gewanns. Vorbild: der Streifen
            // läuft eine Furchenlänge (furlong, 220 yd ≈ 200 m, 4,6–20 m breit), das Gespann wendet „along the headland“ am ENDE des
            // Streifens (Wikipedia „Ridge and furrow“), die Anwand ist 2–4 Breiten des Geräts (Wikipedia „Headland (agriculture)“) —
            // jenseits des Wegs beginnt ein anderes Gewann, kein Streifen setzt in derselben Flucht fort.
            var teiler = [];
            if (wegAmGewann)
                for (var tw in wLen)
                    if (wLen[tw] >= F.laengeMinM) {
                        var st = [];
                        for (var ts = 0; ts < wegStuecke.length; ts += 5) if (wegStuecke[ts + 4] === +tw) st.push(ts);
                        teiler.push(st);
                    }
            var seite = function (x, z) {
                var sig = "";
                for (var ti = 0; ti < teiler.length; ti++) {
                    var bd = Infinity,
                        sg = 0;
                    for (var tk = 0; tk < teiler[ti].length; tk++) {
                        var o = teiler[ti][tk],
                            ax2 = wegStuecke[o],
                            az2 = wegStuecke[o + 1],
                            ux = wegStuecke[o + 2] - ax2,
                            uz = wegStuecke[o + 3] - az2,
                            L2 = ux * ux + uz * uz,
                            t2 = Math.max(0, Math.min(1, ((x - ax2) * ux + (z - az2) * uz) / L2)),
                            d2 = Math.hypot(x - ax2 - t2 * ux, z - az2 - t2 * uz);
                        if (d2 < bd) (bd = d2), (sg = ux * (z - az2) - uz * (x - ax2));
                    }
                    sig += sg >= 0 ? "+" : "-";
                }
                return sig;
            };
            // die Stücke des Gewanns (ihre Signaturen), das größte zuerst: je 10 m ein Punkt im Inneren
            var stueckeDesGewanns = [""];
            if (teiler.length) {
                var zahl = {};
                for (var pu2 = W.u0 + grenzM; pu2 < W.u1 - grenzM; pu2 += F.schrittM)
                    for (var pv2 = W.v0 + grenzM; pv2 < W.v1 - grenzM; pv2 += F.schrittM) {
                        var pw = welt(pu2, pv2);
                        if (Math.hypot(pw.x, pw.z) > rLand) continue;
                        var sg2 = seite(pw.x, pw.z);
                        zahl[sg2] = (zahl[sg2] || 0) + 1;
                    }
                stueckeDesGewanns = Object.keys(zahl).sort(function (a, b) {
                    return zahl[b] - zahl[a] || (a < b ? -1 : 1);
                });
            }
            var imGewann = [];
            for (var gs = 0; gs < stueckeDesGewanns.length; gs++) {
                var sig = stueckeDesGewanns[gs];
                if (gs > 0) {
                    var rq = richtungen[gs % richtungen.length];
                    dx = rq[0];
                    dz = rq[1];
                }
                streifenLegen(W, dx, dz, gs ? S("gewann:" + W.i + ":" + W.j + ":" + sig) : S("gewann:" + W.i + ":" + W.j), teiler.length ? sig : null); // prettier-ignore
            }
            var hofNah = new Map();
            imGewann.forEach(function (p) {
                var u = p.cx * cT + p.cz * sT,
                    v = -p.cx * sT + p.cz * cT;
                hofNah.set(p, hofWeit(u, u, v, v));
            });
            imGewann.sort(function (a, b) {
                return hofNah.get(a) - hofNah.get(b) || a.cx - b.cx || a.cz - b.cz;
            });
            for (var pk = 0; pk < imGewann.length && summe < sollM2; pk++) {
                var q = imGewann[pk],
                    fl = 4 * q.ex * q.ez;
                parzellen.push(q);
                summe += fl;
                if (q.rainM) {
                    mass.raine++;
                    mass.rainM2 += q.rainM * 2 * q.ex;
                }
                if (q.terrasse) {
                    mass.terrassen++;
                    mass.terrasseM2 += fl;
                }
                ecken(q).forEach(function (e) {
                    mass.randM = Math.max(mass.randM, Math.hypot(e.x, e.z));
                });
            }
        }
        // DIE STREIFEN EINES STÜCKS DES GEWANNS `W` in der Richtung (dx, dz) aus dem Strom `B` → `imGewann`; `nurSig`: nur die Läufe,
        // deren Mitte in diesem Stück liegt (`seite`), null für das ganze Gewann
        function streifenLegen(W, dx, dz, B, nurSig) {
            // die Richtung im gedrehten Rahmen und ihre Normale; die Streifen quer über das Gewann, je einer seine Breite
            var ru = dx * cT + dz * sT,
                rv = -dx * sT + dz * cT,
                nu = -rv,
                nv = ru;
            var ecke = [
                [W.u0, W.v0],
                [W.u1, W.v0],
                [W.u0, W.v1],
                [W.u1, W.v1],
            ];
            var n0 = Infinity,
                n1 = -Infinity;
            ecke.forEach(function (e) {
                var pn = e[0] * nu + e[1] * nv;
                n0 = Math.min(n0, pn);
                n1 = Math.max(n1, pn);
            });
            // die Sehne der Linie mitte·n + t·r: beschnitten auf das Gewann (Liang–Barsky) und das Land des Orts (der Kreis rLand)
            var sehne = function (mitte) {
                var t0 = -Infinity,
                    t1 = Infinity,
                    pu = mitte * nu,
                    pv = mitte * nv;
                [
                    [ru, pu, W.u0 + grenzM, W.u1 - grenzM],
                    [rv, pv, W.v0 + grenzM, W.v1 - grenzM],
                ].forEach(function (L) {
                    if (Math.abs(L[0]) < 1e-12) {
                        if (L[1] < L[2] || L[1] > L[3]) t1 = -Infinity;
                        return;
                    }
                    var a = (L[2] - L[1]) / L[0],
                        b = (L[3] - L[1]) / L[0];
                    t0 = Math.max(t0, Math.min(a, b));
                    t1 = Math.min(t1, Math.max(a, b));
                });
                var h = rLand * rLand - mitte * mitte; // |p|² = mitte² + t² (r ⟂ n)
                if (!(h > 0)) return [0, -1];
                return [Math.max(t0, -Math.sqrt(h)), Math.min(t1, Math.sqrt(h))];
            };
            var phi = Math.atan2(-dz, dx);
            // der Lauf des Streifens mitte·n + t·r der Breite w: je Schritt frei · trocken · tragend, der längste Lauf → [ta, tb] oder null
            var lauf = function (mitte, w) {
                // der ganze Streifen liegt im Gewann: beide langen Kanten (mitte ± w/2), nicht nur die Achse — schräg zum Raster ragte
                // sonst die Ecke über den Grenzrain
                var sA = sehne(mitte - w / 2),
                    sB = sehne(mitte + w / 2),
                    t0 = Math.max(sA[0], sB[0]),
                    t1 = Math.min(sA[1], sB[1]),
                    pu = mitte * nu,
                    pv = mitte * nv;
                if (!(t1 - t0 >= F.laengeMinM)) return null;
                var nS = Math.max(1, Math.round((t1 - t0) / F.schrittM)),
                    sL = (t1 - t0) / nS;
                var n = 0,
                    best = 0,
                    bestEnde = -1,
                    alle = []; // jeder Lauf ≥ laengeMinM (das Gewann am Weg trägt die Streifen zu beiden Seiten)
                for (var k = 0; k < nS; k++) {
                    var tm = t0 + (k + 0.5) * sL,
                        P = welt(pu + tm * ru, pv + tm * rv);
                    var o = { cx: P.x, cz: P.z, phi: phi, ex: sL / 2, ez: w / 2 };
                    // (der Hang trägt den Schritt über seine ganze Fläche: die Mitte und die vier Ecken — die Bank am Knick des Hangs
                    // ragte sonst mit dem Rand ins Steilere, der Acker mit dem Ende seines Schritts: am Knick 2 % → 30 % der Bühne AH
                    // lagen 3 von 367 Äckern bis 2 m im Steilen)
                    var gMax = terr ? T.hangMax : hangAcker,
                        ecke4 = [-1, 1].every(function (a) {
                            return [-1, 1].every(function (b) {
                                var e = welt(pu + (tm + (a * sL) / 2) * ru + ((b * w) / 2) * nu, pv + (tm + (a * sL) / 2) * rv + ((b * w) / 2) * nv);
                                return gefaelle(e.x, e.z) <= gMax;
                            });
                        });
                    var ok =
                        Math.hypot(P.x, P.z) + sL / 2 <= rLand &&
                        frei(o) &&
                        !nass(ox + P.x, oz + P.z) &&
                        gefaelle(P.x, P.z) <= gMax &&
                        ecke4;
                    if (!ok && n * sL >= F.laengeMinM) alle.push([t0 + (k - n) * sL, t0 + k * sL]);
                    n = ok ? n + 1 : 0;
                    if (n > best) {
                        best = n;
                        bestEnde = k;
                    }
                }
                if (n * sL >= F.laengeMinM) alle.push([t0 + (nS - n) * sL, t0 + nS * sL]);
                if (best * sL < F.laengeMinM) return null;
                return { ta: t0 + (bestEnde + 1 - best) * sL, tb: t0 + (bestEnde + 1) * sL, pu: pu, pv: pv, alle: alle };
            };
            // DIE STUFE LIEST DEN HANG UNTER DER BANK (flur21): die Höhe der Böschung VI = S·Wb / (100 − S·U) gilt dem Hang, auf dem die
            // Bank liegt — das Mittel der Schritte ihres Probe-Laufs, nie das Mittel des Gewanns. Bis hier trug die Ebene in einem
            // Gewann mit steilem Rest die Stufe des Mittels: am Ort Daetert vor der Mauer (3–4 % Grund, 34 % Mittel des Gewanns, das
            // den Ort, die Ebene und den Steilhang trägt) je 10 m Bank 12 m Böschung — die Ebene lag zur Hälfte als Gras
            var hangLauf = function (L) {
                var s = 0,
                    n = 0;
                L.alle.forEach(function (q) {
                    for (var tt = q[0] + F.schrittM / 2; tt < q[1]; tt += F.schrittM) {
                        var pp = welt(L.pu + tt * ru, L.pv + tt * rv);
                        s += gefaelle(pp.x, pp.z);
                        n++;
                    }
                });
                return n ? s / n : gm;
            };
            for (var off = n0 + grenzM; off < n1 - grenzM; ) {
                var w, teilung, L,
                    rain = 0,
                    gB = gm;
                if (terr) {
                    if (off + T.bankM[0] > n1 - grenzM) break;
                    var LP = lauf(off + F.breiteM / 2, F.breiteM);
                    if (LP) gB = Math.min(T.hangMax, hangLauf(LP));
                    // die Bank: ein Streifen des Pflugs (lognormal wie der Streifen des Gewanns), so schmal, dass die Stufe ≤ stufeMaxM
                    // bleibt (VI = S·Wb/(100 − S·U), S in %)
                    var Sp = Math.max(gB, 0.005) * 100,
                        wbMax = Math.min(T.bankM[1], (T.stufeMaxM * (100 - Sp * T.U)) / Sp);
                    w = Math.min(Math.max(T.bankM[0], wbMax), lognormal(gauss(B), F.breiteM, F.breiteSigma, T.bankM[0], T.bankM[1]));
                    var vi = (Sp * w) / (100 - Sp * T.U);
                    teilung = w + vi * T.U; // die Bank und ihre Böschung
                    if (off + w > n1 - grenzM) break; // die Bank liegt ganz im Gewann
                    L = lauf(off + w / 2, w);
                } else {
                    // DER ANTEIL (Flurzwang): jeder Hof hält im Gewann einen Streifen seines Anteils — die Fläche des Streifens ist das
                    // Maß (das Vorbild 0,1–0,4 ha), seine Breite folgt der Länge, die Gewann, Land und Hindernis ihm lassen (der
                    // kurze Lauf trägt den breiten Streifen: ein Anteil aus mehreren Beeten von je 4,6–20 m, nie breiter als lang);
                    // gelegt wird in der Breite des Anteils
                    var flaeche = lognormal(gauss(B), F.parzelleM2, F.parzelleSigma, 0, Infinity);
                    if (off + F.breiteM / 2 > n1 - grenzM) break;
                    var L0 = lauf(off + F.breiteM / 2, F.breiteM);
                    w = L0 ? Math.max(F.breiteMinM, Math.min(L0.tb - L0.ta, flaeche / (L0.tb - L0.ta))) : F.breiteM;
                    if (off + w > n1 - grenzM) break; // der Streifen liegt ganz im Gewann
                    // der Rain zum nächsten Streifen: 2–3 Furchen ungepflügt (am Hang ist die Böschung der Stufe die Grenze)
                    rain = furcheM * (F.rainFurchen[0] + Math.floor(B() * (F.rainFurchen[1] - F.rainFurchen[0] + 1)));
                    teilung = w + rain;
                    L = L0 && lauf(off + w / 2, w);
                }
                if (!L) {
                    off += F.rueckM;
                    continue;
                }
                off += teilung;
                // DIE BANK IN IHREN BÖSCHUNGEN (die Hang-Form): längs der Bank je Besitz eine Böschung ihres Bands (`flurBankLaenge`
                // aus `flurBoeschung`, dasselbe Vorbild, an dem `flurMass` sie misst), je zwei getrennt vom Rain (2–3 Furchen); den Rest
                // des Laufs trägt die erste wartende Bank, die in ihm liegt — trägt ihn keine, bleibt er Rain (Gras am Ende der Bank).
                // Bis flur12 wurde ein Lauf, der die eine wartende Länge nicht trug, GANZ zur Bank: die Läufe des Gewanns (um 188 m)
                // lagen als Bänke statt der Böschungen (Median 130 statt 92 m) — die Hang-Bühne ksHang im Median 0,274, schlechtester
                // Ort 0,81 gegen das Band 0,25. Der Streifen des Gewanns ist EIN Stück.
                // DER STREIFEN REICHT BIS AN WEG UND RAIN, AUF JEDER SEITE (flur21): jeder Lauf ≥ `laengeMinM` des Streifens wird Acker,
                // auch auf der Bank — bis hier nur der längste, wenn kein Weg das Gewann teilte: quert ein fremder Weg, ein Baum, ein
                // Zaun den Streifen, lag der kürzere Teil als Gras (de.wikipedia „Gewann“: der Streifen reicht „von einem Anwandel zum
                // andern“; der Weg ist die Anwand, an der er endet)
                var stuecke = L.alle;
                if (terr) {
                    stuecke = [];
                    for (var la = 0; la < L.alle.length; la++)
                    for (var tq = L.alle[la][0]; ; ) {
                        var rest = L.alle[la][1] - tq,
                            wi2 = -1;
                        for (;;) {
                            for (var qw = 0; qw < warte.length && wi2 < 0; qw++) if (warte[qw] <= rest) wi2 = qw;
                            if (wi2 >= 0 || warte.length >= T.warte) break;
                            warte.push(flurBankLaenge(bankNr++, bankDreh));
                        }
                        if (wi2 < 0) break;
                        var lang = warte.splice(wi2, 1)[0];
                        stuecke.push([tq, tq + lang]);
                        tq += lang + furcheM * (F.rainFurchen[0] + Math.floor(B() * (F.rainFurchen[1] - F.rainFurchen[0] + 1)));
                    }
                }
                for (var sq = 0; sq < stuecke.length; sq++) {
                    var ta = stuecke[sq][0],
                        tb = stuecke[sq][1],
                        M = welt(L.pu + ((ta + tb) / 2) * ru, L.pv + ((ta + tb) / 2) * rv);
                    if (nurSig !== null && seite(M.x, M.z) !== nurSig) continue; // der Lauf liegt in einem anderen Stück des Gewanns
                    var parz ={ cx: r6(M.x), cz: r6(M.z), phi: r6(phi), ex: r6((tb - ta) / 2), ez: r6(w / 2) };
                    var wi = ((Math.atan2(M.z, M.x) - th) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
                    parz.zelge = Math.min(F.zelgen - 1, Math.floor((wi / (2 * Math.PI)) * F.zelgen));
                    if (rain) parz.rainM = r6(rain);
                    if (terr) parz.terrasse = { bankM: r6(w), stufeM: r6((gB * 100 * w) / (100 - gB * 100 * T.U)), hang: r6(gB) };
                    imGewann.push(parz);
                }
            }
        }
        mass.flaecheM2 = r6(summe);
        // DER ANTEIL DER GEMARKUNG UNTER DEM PFLUG (flur21): die Fläche der Flur am Land des Orts — das Gesetz begrenzt ihn auf
        // `anteilAcker` (Domesday 1086: 35 %)
        mass.pflugAnteil = r6(summe / landM2);
        mass.terrasseM2 = r6(mass.terrasseM2);
        mass.rainM2 = r6(mass.rainM2);
        mass.randM = r6(mass.randM);
        mass.hoehen = Hm.size;
        // das Maß der Feldgrößen an der Form der Flur (`flurMass`: die Gewannflur an der Parzelle des Vorbilds, die Hang-Flur an
        // den Böschungen ihres Inventars)
        var fm = flurMass(parzellen);
        mass.form = fm.form;
        mass.ks = r6(fm.ks);
        mass.ksGewann = r6(fm.ksGewann);
        mass.ksHang = r6(fm.ksHang);
        return { parzellen: parzellen, mass: mass };
    }
    // DER ACKER STEHT DEM WEG IM WEG (flur13, rein): die Parzellen `felder` eines Orts (`flurPlan`, plan-lokal) als gedrehte Boxen
    // {cx, cz, phi, ex, ez} um (dx, dz) verschoben und um `halbM` (die halbe Breite des Wegs) gewachsen — nur die, die das Raster
    // `r` {x0, z0, d, n} berühren. Der Feldweg zwischen den Orten (fachwerk `wegZwischen`) läuft so auf der Anwand, nie quer durch
    // die Streifen. Leser: der Wirt (`_wegenetzLegen`).
    // DIE LÜCKE ZWISCHEN WEG UND ERSTEM STREIFEN (flur21, rein): je 10 m eines Wegs `wege` [{w, pts}] (plan-lokal wie `felder`) und je
    // Seite, deren Land 6 m neben dem Rand den Pflug trägt (`traegt(x, z)`, der Rufer: Hang, Nässe, Gemarkung), der Abstand vom
    // Rand des Wegs bis zum ersten Acker längs der Normalen (≤ `bisM`). Der Streifen reicht bis an die Anwand am Weg (4 m, die
    // halbe `anwandM`) — eine Seite ohne Acker bis `bisM` zählt `bisM`. Rückgabe { seiten, p50, p90, max } in m.
    function flurWegLuecke(felder, wege, traegt, bisM) {
        var B = bisM || 60,
            E = new Map(),
            L = [];
        (felder || []).forEach(function (f) {
            var r = Math.hypot(f.ex, f.ez);
            for (var i = Math.floor((f.cx - r) / 20); i <= Math.floor((f.cx + r) / 20); i++)
                for (var j = Math.floor((f.cz - r) / 20); j <= Math.floor((f.cz + r) / 20); j++) {
                    var k = i * 65536 + j;
                    if (!E.has(k)) E.set(k, []);
                    E.get(k).push(f);
                }
        });
        var acker = function (x, z) {
            var A = E.get(Math.floor(x / 20) * 65536 + Math.floor(z / 20)) || [];
            for (var a = 0; a < A.length; a++) {
                var f = A[a],
                    c = Math.cos(f.phi),
                    s = Math.sin(f.phi),
                    dx = x - f.cx,
                    dz = z - f.cz;
                if (Math.abs(dx * c - dz * s) <= f.ex && Math.abs(dx * s + dz * c) <= f.ez) return true;
            }
            return false;
        };
        (wege || []).forEach(function (w) {
            var P = w.pts || [],
                h = (w.w || 3) / 2;
            for (var i = 0; i + 1 < P.length; i++) {
                var ux = P[i + 1].x - P[i].x,
                    uz = P[i + 1].z - P[i].z,
                    l = Math.hypot(ux, uz);
                if (!(l > 1e-6)) continue;
                for (var t = 0; t < l; t += 10)
                    [-1, 1].forEach(function (sg) {
                        var x0 = P[i].x + (ux * t) / l,
                            z0 = P[i].z + (uz * t) / l,
                            nx = (-uz / l) * sg,
                            nz = (ux / l) * sg;
                        if (!traegt(x0 + nx * (h + 6), z0 + nz * (h + 6))) return;
                        var d = 0;
                        while (d < B && !acker(x0 + nx * (h + d), z0 + nz * (h + d))) d += 1;
                        L.push(d);
                    });
            }
        });
        L.sort(function (a, b) {
            return a - b;
        });
        var q = function (p) {
            return L.length ? L[Math.min(L.length - 1, Math.floor(p * L.length))] : 0;
        };
        return { seiten: L.length, p50: q(0.5), p90: q(0.9), max: L.length ? L[L.length - 1] : 0 };
    }
    function flurSperren(felder, dx, dz, halbM, r) {
        var aus = [],
            lo = r ? r.x0 : -Infinity,
            hiX = r ? r.x0 + (r.n - 1) * r.d : Infinity,
            loZ = r ? r.z0 : -Infinity,
            hiZ = r ? r.z0 + (r.n - 1) * r.d : Infinity;
        (felder || []).forEach(function (f) {
            if (!f || !isFinite(f.cx) || !isFinite(f.cz)) return;
            var cx = f.cx + dx,
                cz = f.cz + dz,
                R = Math.hypot(f.ex, f.ez) + halbM;
            if (cx + R < lo || cx - R > hiX || cz + R < loZ || cz - R > hiZ) return;
            aus.push({ cx: cx, cz: cz, phi: f.phi || 0, ex: f.ex + halbM, ez: f.ez + halbM });
        });
        return aus;
    }
    // DER ERDBAU DER FLUR (Karte 2 mensch.nahrung.erdbau S3, rein): je Bank einer Terrasse (`flurPlan`, `terrasse`) ihre ebenen
    // Platten längs der Höhenlinie, je Schritt des Laufs (`FLUR_GESETZ.schrittM`) eine — die Höhe der Platte die Natur an ihrer
    // Mitte (oben Abtrag, unten Auftrag, gleich viel), die Stufe zur nächsten Bank trägt die Böschung des Geländes (gelaende-core
    // `ERDBAU`). Band: die Bank eben, quer höchstens 5 % (FAO Watershed Management Field Manual Kap. 7: Gegengefälle 5 %, nach
    // außen 3 %). `H(x, z)` die Natur plan-lokal; die Platten absolut (`ox`, `oz`) im Rahmen des Erdbaus (welt = mitte +
    // (lx·c + lz·s, −lx·s + lz·c)). Leser: `ortPlan` (die Platten der Flur liegen VOR allen Flächen des Orts — Haus, Weg und
    // Platz gewinnen, wo sie sich decken).
    function flurErdbau(parzellen, ox, oz, H) {
        var F = FLUR_GESETZ,
            liste = [];
        var r6 = function (v) {
            return Math.round(v * 1e6) / 1e6;
        };
        for (var i = 0; i < parzellen.length; i++) {
            var q = parzellen[i];
            if (!q.terrasse) continue;
            var n = Math.max(1, Math.round((2 * q.ex) / F.schrittM)),
                l = (2 * q.ex) / n,
                c = Math.cos(q.phi),
                s = Math.sin(q.phi);
            var hs = [];
            for (var k = 0; k < n; k++) {
                var lk = -q.ex + (k + 0.5) * l;
                hs.push(H(q.cx + lk * c, q.cz - lk * s));
            }
            // die Schritte einer Platte: solange Abtrag und Auftrag längs der Bank die halbe Stufe nicht übersteigen (die Bank
            // gräbt nie in die obere, schwebt nie über der unteren), sonst beginnt die nächste — so viele Platten, wie die
            // Höhenlinie sich gegen die Richtung des Gewanns biegt
            for (var a = 0; a < n; ) {
                var lo = hs[a],
                    hi = hs[a],
                    b = a + 1;
                while (b < n && Math.max(hi, hs[b]) - Math.min(lo, hs[b]) <= q.terrasse.stufeM) {
                    lo = Math.min(lo, hs[b]);
                    hi = Math.max(hi, hs[b]);
                    b++;
                }
                var lm = -q.ex + ((a + b) / 2) * l,
                    x = q.cx + lm * c,
                    z = q.cz - lm * s;
                // DIE BANK FÜLLT IHRE TEILUNG BIS AN DEN RAIN (flur15, erdbau S3 Blind „Böschung liest als Stufe“): die Bankterrasse
                // verwandelt den GANZEN Hang in ebene Bänke und steile Raine (FAO Watershed Management Field Manual 1998 Kap. 7:
                // „level strips … supported by steep banks or risers“, der Rain ≤ 2 m, 0,75 : 1 von Hand). Die Teilung des Plans
                // (Bank + Rain, `flurPlan`) steht am Gefälle des Gewanns; liegt die Bank flacher (die Natur fällt über die Teilung
                // um h), bleibt der Rain h · U breit (der Grashang im Schüttwinkel, `terrasse.U`) und die Bank reicht talwärts über
                // den Acker hinaus bis an ihn. Bis hier lag nur der Acker als Platte, zwischen zwei Bänken lief die Natur weiter: an
                // Daetert (Gewann 33,8 %, Teilung 12,5 m, die Natur dort 9,8 %) fielen 1,25 m über 7 m Gras (18 %) — im Bild ein
                // glatter Hang mit Farbstreifen, keine Stufe.
                var T = q.terrasse.bankM + q.terrasse.stufeM * F.terrasse.U,
                    hO = H(x - (T / 2) * s, z - (T / 2) * c),
                    hU = H(x + (T / 2) * s, z + (T / 2) * c),
                    tal = hU <= hO ? 1 : -1,
                    rainM = Math.abs(hO - hU) * F.terrasse.U,
                    e = Math.max(0, T - q.terrasse.bankM - rainM) / 2;
                x += tal * e * s;
                z += tal * e * c;
                // die Böschung zur nächsten Bank aus Erde von Hand: U : 1 (FAO 0,75 : 1), als Neigung ihres Kegels (tan = 1 / U); die Bank
                // ist ACKER, nie der reservierte Grund des Orts (gelaende-core `acker`: der Wirt `_ortFrei` zählt sie nicht als Bau-Grund)
                liste.push({ art: "platte", cx: r6(ox + x), cz: r6(oz + z), phi: q.phi, ex: r6(((b - a) * l) / 2), ez: r6(q.ez + e), y: r6((lo + hi) / 2), boeschung: r6(1 / F.terrasse.U), acker: true }); // prettier-ignore
                a = b;
            }
        }
        return liste;
    }
    // DIE ARBEIT DER FLUR AM TAG (Karte 2 mensch.nahrung.hand S3 „50 Bewohner arbeiten sichtbar“, rein): wer an welchem Acker
    // arbeitet, am Tag `tage` seit der Saat des Dorfs (phyto `ackerTage`). Die Fenster folgen der Arbeit, nie einer Liste: DER
    // PFLUG endet mit der Saat — so viele Tage davor, wie die Gespanne des Dorfs (`kal.gespanne`) brauchen, je Gespann und Tag
    // `arbeit.pflugHaTag`; DIE ERNTE beginnt mit der Vollreife (`kal.reifTag`, phyto `ACKER_GESETZ.frucht`) und dauert, bis
    // die Leute (`kal.leute`) die Flur geschnitten haben, je Kopf und Tag `arbeit.ernteHaTag`. Die Arbeit läuft vom Nächsten
    // zum Fernsten (die Reihe von `flurPlan`): am Tag k des Fensters liegen die Äcker, deren Fläche in seinen Abschnitt fällt.
    // → { tat: "pflug" | "ernte" | null, tag (im Fenster), fenster (Tage), je: [{ feld, personen }], personen }. Leser: der Tag
    // der Bewohner (koerper `tagesOrte` / siedlung-bewohner), gate:settlement AH9.
    function flurArbeit(parzellen, tage, kal) {
        var A = FLUR_GESETZ.arbeit,
            leer = { tat: null, tag: 0, fenster: 0, je: [], personen: 0 };
        if (!parzellen || !parzellen.length || !kal || !(kal.jahrTage > 0)) return leer;
        var ha = parzellen.map(function (q) {
            return (4 * q.ex * q.ez) / 1e4;
        });
        var summe = ha.reduce(function (s, v) {
            return s + v;
        }, 0);
        var tat, je, k, fenster;
        var t = (((tage % kal.jahrTage) + kal.jahrTage) % kal.jahrTage) | 0;
        var g = Math.max(0, kal.gespanne | 0),
            l = Math.max(0, kal.leute | 0);
        var dp = g ? Math.ceil(summe / (g * A.pflugHaTag)) : 0,
            de = l ? Math.ceil(summe / (l * A.ernteHaTag)) : 0;
        if (dp && t >= kal.jahrTage - dp) {
            tat = "pflug";
            k = t - (kal.jahrTage - dp);
            fenster = dp;
            je = A.pflugHaTag;
        } else if (de && t >= kal.reifTag && t < kal.reifTag + de) {
            tat = "ernte";
            k = t - kal.reifTag;
            fenster = de;
            je = A.ernteHaTag;
        } else return leer;
        // der Abschnitt des Tags k: die Fläche, die die Leute (die Gespanne) an ihm schaffen — jeder Kopf h sein Stück
        // [a0 + h·je, a0 + (h+1)·je), er steht am Acker der Mitte seines Stücks; die Äcker des Abschnitts ohne Kopf in ihrer Mitte
        // (kleiner als ein Tagwerk) bestellt ein Nachbar mit (personen 0)
        var kopf = tat === "pflug" ? g : l,
            a0 = k * kopf * je,
            a1 = Math.min(summe, a0 + kopf * je),
            lauf = 0,
            aus = [],
            n = 0,
            h = 0;
        for (var i = 0; i < ha.length && lauf < a1; i++) {
            var u = Math.max(a0, lauf),
                v = Math.min(a1, lauf + ha[i]);
            lauf += ha[i];
            if (!(v > u)) continue;
            var p = 0;
            while (h < kopf && a0 + (h + 0.5) * je < v) {
                if (a0 + (h + 0.5) * je >= u) p++;
                h++;
            }
            aus.push({ feld: i, personen: p });
            n += p;
        }
        return { tat: tat, tag: k, fenster: fenster, je: aus, personen: n };
    }

    root.__flurCore = Object.freeze({
        FLUR_GESETZ: FLUR_GESETZ,
        flurPhi: flurPhi,
        flurKS: flurKS,
        flurBoeschung: flurBoeschung,
        flurBankLaenge: flurBankLaenge,
        flurZelge: flurZelge,
        GARTEN_GESETZ: GARTEN_GESETZ,
        gartenKlima: gartenKlima,
        flurMass: flurMass,
        flurGemarkung: flurGemarkung,
        flurPlan: flurPlan,
        flurSperren: flurSperren,
        flurWegLuecke: flurWegLuecke,
        flurErdbau: flurErdbau,
        flurArbeit: flurArbeit,
        VERSION: VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
