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
    //   GEWANN   das Land um den Ort liegt in Blöcken eines gedrehten Rasters; im Block ist jedes Stück Pflugland zwischen Wegen
    //            und Geländekanten ein Gewann, der Kopf seiner Streifen am Weg (flur22); je Spalte und Zeile die Länge eines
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
        // die breiteste ist eine chain (22 yd = 4 Ruten = 20,117 m, ridge and furrow „up to a chain wide“, 4,6–20 m; Seebohm 1883:
        // der Acre 40 × 4 Ruten): der Anteil wird schmaler oder länger, nie breiter (flur27, `streifenLegen`)
        breiteMaxM: 20.1168,
        // DIE PARZELLE DES VORBILDS (das Maß der Feldgrößen, flur S2 KS ≤ 0,25): 0,1–0,4 ha als 5.–95. Perzentil
        parzelleM2: 2000,
        parzelleSigma: 0.421,
        // DIE KLEINSTE PARZELLE (flur22): kein Lauf unter 500 m² wird Acker — die Spanne des Vorbilds (0,1 : 0,4 ha) unter seiner Mitte;
        // der Zwickel am Weg bleibt Gras (die Gehre). Gewählt am Maß (Daetert, 43 fremde Wege im Land: ohne Grenze KS 0,37, bei 400 m²
        // 0,245, bei 500 m² 0,20 gegen das Band 0,25). flur28 mit dem Los der Anteile: bei 500 m² 0,183, bei 600 m² 0,140 (Soll ganz,
        // Lücke p50 5 m), bei 700 m² fehlt Daetert das Land (99 % des Solls), bei 1 000 m² (das 5. Perzentil) fällt die Flur. Die Streifen des Vorbilds: Braunton Great Field, Devon — der Viertel-Acre 5–6 m,
        // der halbe Acre 11–12 m breit (also ≈ 180 m lang), 448 Streifen in 1841 (Devon County Council, Historic Environment)
        parzelleMinM2: 600,
        // DER RAIN (Grenze zweier Streifen): „two or three furrows left unploughed“ (Gray, English Field Systems 1915) — der Rain
        // ist so breit wie 2–3 Furchen des Pflugs (die Furche: phyto-core ACKER_GESETZ.furche.abstandM), das Gras bleibt stehen
        rainFurchen: Object.freeze([2, 3]),
        // DER WÖLBACKER (flur28, `flurFurche`): der Beetpflug ohne Wendung legt jede Scholle zur Mitte des Streifens — der Streifen
        // wölbt sich, Scheitel in seiner Mitte, die Grenzfurche an seinem Rand. Die Höhe Furche → Scheitel 0,2–1 m bei 8–33 m
        // Breite (Stadt Wolfsburg, Wölbäcker; Thurgau 12/18/24 m), in England „generally between 0.2 m – 0.4 m“ (West-Cambridgeshire),
        // bis 1 m auf den Tonen der Midlands; „the difference in height … is a function of the strip width“ (Hall, Bedfordshire
        // Archaeology 7) — Coflein (Wales): Rücken im Mittel 7 m breit, Furchen 0,3 m tief → die Höhe je Meter Breite 0,3 / 7,
        // geklemmt ins Band [0,2; 1] m. Das Profil: (1 + cos π·s) / 2 über die Lage s ∈ [−1, 1] quer zum Streifen (0 der Scheitel).
        woelbung: Object.freeze({ jeBreite: 0.3 / 7, minM: 0.2, maxM: 1 }),
        // DAS BILD DES ACKERS (flur30 aus dem Stamm `ACKER_FURCHE`; das Gesetz `flurAckerTon`, sein Leser im Boden-Stoff `_ackerFurche`):
        // die Naht zweier Streifen ab |∇s| in `naht` (m⁻¹), der Grund ohne Lage unter 1 / `breitMaxM`; die Sohle der Furche dunkelt um
        // `tonFurche` (der Schatten der Scholle und ihre Feuchte), die Grenzfurche des Wölbackers um `tonScheitel` gegen den Scheitel
        // (Luftbilder der Wölbäcker lesen die Beete an der Feuchte ihrer Furchen) — so stark, wie das Profil selbst bei tiefer Sonne
        // schattiert (Lambert: Neigung H·π/Breite = 0,6·π/14 = 0,13 bei Sonne 30° → ±23 %, bei 45° → ±13 %). DER RAIN (flur29): am Rand
        // des Gewanns ein Saum aus altem Gras (der „meist grasbewachsene Grenzstreifen zwischen zwei Äckern“, Feldrain), dunkler und
        // fahl um `rainTon`, mit `rainDeck` auf der Rampe der Kante
        bild: Object.freeze({
            naht: Object.freeze([0.6, 1]),
            breitMaxM: 40,
            tonFurche: 0.3,
            tonScheitel: 0.15,
            rainTon: Object.freeze([0.74, 0.78, 0.52]),
            rainDeck: 0.85,
        }),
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
        // DER KOPF AM WEG (flur22): so fein wächst der Lauf eines Streifens an seinen Enden bis an die Anwand
        kopfM: 1,
        // DIE GEHRE (flur26, der Keil am Weg, `streifenLegen`): wo ein Weg den Streifen schräg schneidet, endet er spitz — die Treppe
        // seiner Bänder je halbe Rute (Seebohm 1883: der Acre 4 Ruten breit, die Rute 16½ Fuß = 5,03 m; „gores … tapering strips
        // pointed at one end“), ihr Stück ab der halben Anwand
        gehre: Object.freeze({ stufeM: 2.5146, minM: 4 }),
        // DIE ZELLE DES GEWANNS (flur22): so fein liest ein Block sein Land (Pflug · Bank · Allmend) und seine Wege
        zelleM: 5,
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
        // DER TAG DES ANTEILS (flur29, `flurStreifenZelge`): die Zelge folgt dem Flurzwang, ihre Streifen nicht am selben Tag — jeder
        // Inhaber schneidet, bricht um und sät seinen Streifen selbst; die Rechnungen der Güter zählen die Ernte vom 1. August bis
        // Michaeli (29.9.: 59 Tage für Winter- und Sommerfrucht, Pribyl 2017, „Farming, Famine and Plague“, Norwich Cathedral Priory)
        // — die Hälfte je Frucht ≈ 30 Tage, der Streifen ± `versatzTage` um den Tag seiner Zelge, in `versatzStufen` Stufen (das Los
        // des Anteils, gerundet: Boden-Stoff und Körper des Ackers lesen dieselbe Stufe). So liest die Zelge als Streifen: reif neben
        // grün neben Stoppel, umgebrochen neben Weide — bis hier lag jede Zelge am selben Tag, ein Gewann als EINE Fläche.
        zelgenJahr: Object.freeze({ weideBis: 59, winterSaat: 156, stoppelGruen: Object.freeze([15, 56]), gruenDeckung: 0.36, versatzTage: 15, versatzStufen: 5 }), // prettier-ignore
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
    // DIE ZELGE EINES STREIFENS (flur29, rein, `zelgenJahr.versatzTage`): das Los des Anteils `los` ∈ [0, 1) (je Streifen fest, der
    // Wirt aus der Lage seines Streifens) wählt seine Stufe j = round(los · (versatzStufen − 1)) und den Versatz seiner Arbeit
    // δ = versatzTage · (2j / (versatzStufen − 1) − 1) Tage; die Rolle seiner Zelge `flurZelge` am Tag t + δ (über die Sommersaat ins
    // Nachbarjahr). → das Maß von `flurZelge` samt { stufe: j, versatz: δ }. Leser: der Wirt (`_zelgenTakt` je Stufe die Farbe des
    // Boden-Stoffs, der Körper des Ackers je Streifen seinen Stand).
    // DAS LOS DES ANTEILS (flur29, rein): je Streifen eine feste Zahl in [0, 1) aus der Lage seiner Mitte im Plan (cx, cz auf den
    // Dezimeter, ein ganzzahliges Mischen — derselbe Streifen trägt in jedem Bau, in der Welt wie im Studio, dasselbe Los). Die
    // Gehre trägt das Los ihres Streifens (der Rufer reicht dessen Mitte). Leser: der Wirt (`_zelgeCode`, der Körper des Ackers)
    // und das Studio der Flur.
    function flurLos(cx, cz) {
        var h = (Math.imul(Math.round(cx * 10), 73856093) ^ Math.imul(Math.round(cz * 10), 19349663)) >>> 0;
        h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
        h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    function flurStreifenZelge(zelge, jahr, t, jahrTage, ernte, los) {
        var Z = FLUR_GESETZ.zelgenJahr,
            n = Z.versatzStufen - 1,
            j = Math.max(0, Math.min(n, Math.round((los >= 0 && los < 1 ? los : 0.5) * n))),
            d = Z.versatzTage * ((2 * j) / n - 1),
            tt = t + d,
            jj = jahr;
        if (tt < 0) (tt += jahrTage), jj--;
        else if (tt >= jahrTage) (tt -= jahrTage), jj++;
        var r = flurZelge(zelge, jj, tt, jahrTage, ernte);
        r.stufe = j;
        r.versatz = d;
        return r;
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
    // DAS STÜCK DER FLUR (flur27, rein): die Box {cx, cz, phi, ex, ez} plan-lokal (x = cx + u·cos φ + v·sin φ, z = cz − u·sin φ +
    // v·cos φ), die Gehre beschnitten von ihrem Keil (`keil` [ku, kv, kd]: drinnen ku·u + kv·v ≤ kd). `flurImStueck` trägt der Punkt
    // (x, z)?, `flurStueckM2` die Fläche (das Rechteck an EINER Kante geschnitten, Sutherland–Hodgman). Leser: `flurMass`, `flurPlan`,
    // `flurWegLuecke`, `flurKeil`, das Studio der Flur; der Maler der Welt liest denselben Keil (`_wegeFormAbstand`).
    // der Abstand eines Punkts zu einem konvexen Vieleck [{x, z}, …] (0 drinnen) — Leser: der Keil der Gehre (`keilFrei`)
function punktVieleck(x, z, P) {
    var d = Infinity,
        vz = 0,
        innen = P.length > 2;
    for (var i = 0; i < P.length; i++) {
        var p = P[i],
            n = P[(i + 1) % P.length],
            ex = n.x - p.x,
            ez = n.z - p.z,
            l2 = ex * ex + ez * ez || 1,
            t = Math.max(0, Math.min(1, ((x - p.x) * ex + (z - p.z) * ez) / l2)),
            kr = Math.sign(ex * (z - p.z) - ez * (x - p.x));
        d = Math.min(d, Math.hypot(x - p.x - t * ex, z - p.z - t * ez));
        if (kr && vz && kr !== vz) innen = false;
        if (kr) vz = kr;
    }
    return innen ? 0 : d;
}
function flurImStueck(q, x, z) {
        var c = Math.cos(q.phi || 0),
            s = Math.sin(q.phi || 0),
            dx = x - q.cx,
            dz = z - q.cz,
            u = dx * c - dz * s,
            v = dx * s + dz * c;
        if (Math.abs(u) > q.ex || Math.abs(v) > q.ez) return false;
        return !q.keil || q.keil[0] * u + q.keil[1] * v <= q.keil[2];
    }
    function flurStueckM2(q) {
        if (!q.keil) return 4 * q.ex * q.ez;
        var k = q.keil,
            P = [
                [-q.ex, -q.ez],
                [q.ex, -q.ez],
                [q.ex, q.ez],
                [-q.ex, q.ez],
            ],
            A = [],
            f = function (p) {
                return k[0] * p[0] + k[1] * p[1] - k[2];
            };
        for (var i = 0; i < 4; i++) {
            var a = P[i],
                b = P[(i + 1) % 4],
                fa = f(a),
                fb = f(b);
            if (fa <= 0) A.push(a);
            if (fa <= 0 !== fb <= 0) A.push([a[0] + (fa / (fa - fb)) * (b[0] - a[0]), a[1] + (fa / (fa - fb)) * (b[1] - a[1])]);
        }
        var m2 = 0;
        for (var j = 0; j < A.length; j++) m2 += A[j][0] * A[(j + 1) % A.length][1] - A[(j + 1) % A.length][0] * A[j][1];
        return Math.abs(m2) / 2;
    }
    // DIE FURCHE IM STÜCK (flur28, rein — das Gesetz, das der Boden-Stoff der Welt malt, `_ackerFurche`): an (x, z) plan-lokal im
    // Stück `q` die Lage quer zum Streifen s = v / ez ∈ [−1, 1] (0 die Mitte: der Scheitel des Wölbackers, ±1 die Grenzfurche), der
    // Abstand zur Mitte `querM`, die Breite des Streifens, der Scheitel `scheitelM` (`woelbung`), die Höhe des Grunds über der
    // Grenzfurche `hoeheM`, die Richtung der Furchen (längs des Streifens, `phi` und in Grad von +x gegen den Uhrzeiger der Karte)
    // und die Furche des Pflugs: ihr Abstand (phyto ACKER_GESETZ.furche.abstandM) und die Lage in ihr `furchePhase` ∈ [0, 1) (0 der
    // Kamm). → das Maß oder null außerhalb. Ein Stück der Gehre trägt die Lage seines Streifens (dieselbe Mitte, dieselbe Breite).
    function flurFurche(q, x, z) {
        if (!q || !flurImStueck(q, x, z)) return null;
        var F = FLUR_GESETZ,
            Wb = F.woelbung,
            c = Math.cos(q.phi || 0),
            si = Math.sin(q.phi || 0),
            v = (x - q.cx) * si + (z - q.cz) * c,
            s = Math.max(-1, Math.min(1, v / q.ez)),
            breit = 2 * q.ez,
            H = Math.max(Wb.minM, Math.min(Wb.maxM, Wb.jeBreite * breit)),
            fa = fachwerkKern().phytoKern().ACKER_GESETZ.furche.abstandM,
            ph = (((v / fa) % 1) + 1) % 1;
        return {
            s: Math.round(s * 1e4) / 1e4,
            querM: Math.round(v * 1e3) / 1e3,
            breiteM: Math.round(breit * 1e3) / 1e3,
            scheitelM: Math.round(H * 1e3) / 1e3,
            hoeheM: Math.round(((H * (1 + Math.cos(Math.PI * s))) / 2) * 1e3) / 1e3,
            phi: q.phi || 0,
            richtungGrad: Math.round((((-(q.phi || 0) * 180) / Math.PI) % 180 + 180) % 180 * 10) / 10,
            furcheM: fa,
            furchePhase: Math.round(ph * 1e3) / 1e3,
        };
    }
    // DER TON UND DER KIPP DES ACKERS (flur30, rein — das Gesetz, das der Boden-Stoff der Welt je Pixel rechnet, `_ackerFurche`; das
    // Studio der Flur rechnet damit sein Auge, worlds/flur/auge.js): an der Lage `s` ∈ [−1, 1] eines Streifens der Breite `breiteM`,
    // dem Anteil `offen` des nackten Grunds (1 − die Decke der Stufe) und der Spanne `spanneM` eines Pixels QUER zur Furche (m) →
    //   ton   der Faktor der Farbe: der Wölbacker (1 + tonScheitel·cos πs) mal die Furche des Pflugs (die Sohle um tonFurche dunkler,
    //         ihr Mittel 1 − offen·tonFurche/2, ihr Wechsel nur, solange der Pixel unter einer halben Furche liegt — Nyquist)
    //   kipp  −∂h/∂v quer zum Streifen (v längs der Lage): der Wölbacker h = H·(1 + cos πs)/2 und die Kämme des Pflugs
    //   nf    der Anteil der sichtbaren Furche (0 jenseits Nyquist)
    //   reihe die Phase des Kamms, soweit der Pixel ihn trägt (cos des Pflugs · Nyquist, −1 … 1): DIE FRUCHT STEHT AUF DEN KÄMMEN
    //         (flur31; phyto ACKER_GESETZ „gedrillt in Reihen auf den Kämmen“) — die Decke d der Stufe liegt nicht gleichmäßig, sondern
    //         auf dem Kamm dichter, in der Sohle dünner: `flurDeckeReihe(d, reihe)`, ihr Mittel bleibt d. So stehen die Reihen der
    //         Frucht im Bild, solange zwischen ihnen Erde liegt (Auflaufen, Bestockung, Stoppel), und verschwinden, wo die Decke sich
    //         schließt. Bis flur31 trug nur der nackte Grund die Furche (nf · offen): unter jeder Decke lag der Acker als Fläche.
    function flurAckerTon(s, breiteM, offen, spanneM) {
        var B = FLUR_GESETZ.bild,
            Wb = FLUR_GESETZ.woelbung,
            Fu = fachwerkKern().phytoKern().ACKER_GESETZ.furche,
            o = Math.max(0, Math.min(1, offen)),
            H = Math.max(Wb.minM, Math.min(Wb.maxM, Wb.jeBreite * breiteM)),
            ps = Math.PI * s,
            pf = ((s * breiteM) / 2) * ((2 * Math.PI) / Fu.abstandM),
            t = Math.max(0, Math.min(1, (spanneM - Fu.abstandM / 4) / (Fu.abstandM / 4))),
            ny = 1 - t * t * (3 - 2 * t),
            nf = ny * o,
            tonF = 1 - (o * B.tonFurche) / 2 + (nf * Math.cos(pf) * B.tonFurche) / 2;
        return {
            ton: (1 + Math.cos(ps) * B.tonScheitel) * tonF,
            kipp: ((H * Math.sin(ps) * Math.PI) / 2) * (2 / breiteM) + Math.sin(pf) * ((Fu.hoeheM * Math.PI) / Fu.abstandM) * nf,
            nf: nf,
            reihe: ny * Math.cos(pf),
        };
    }
    // DIE DECKE IN IHREN REIHEN (flur31, rein — der Leser im Boden-Stoff `_wegeBodenFarbe`, das Studio worlds/flur/auge.js): die Decke
    // `d` (0 … 1) einer Stufe an der Phase `reihe` des Kamms (`flurAckerTon`) → die Decke dieses Pixels. Die Frucht rückt aus der Sohle
    // auf den Kamm, so weit es geht, ohne über 1 oder unter 0 zu fallen (Hub min(d, 1 − d)): bei d = ½ liegt die Sohle nackt und der
    // Kamm ganz grün, bei geschlossener Decke (d → 1) bleibt kein Unterschied. Das Mittel über einen Kamm bleibt d (∫cos = 0).
    function flurDeckeReihe(d, reihe) {
        var dd = Math.max(0, Math.min(1, d));
        return dd + Math.min(dd, 1 - dd) * Math.max(-1, Math.min(1, reihe));
    }
    // DER LESER DER FLUR (flur28, rein — das Werkzeug für jeden Macher an der stehenden Welt): `felder` die Äcker eines Plans
    // (plan.felder, plan-lokal), `mass` sein Maß (plan.flur), (x, z) plan-lokal → { stueck (Index in felder), gehre (ist es die
    // Gehre eines Streifens), zelge, furche (`flurFurche`), flaecheM2 (das Stück samt seiner Gehre, wie `flurMass` sie zählt),
    // ks (der KS der Flur gegen das Vorbild, `mass.ks`), form } oder { stueck: -1, ks, form } auf Gras.
    function flurAn(felder, mass, x, z) {
        var L = felder || [],
            ks = mass && mass.ks != null ? mass.ks : flurMass(L).ks,
            form = mass && mass.form ? mass.form : flurMass(L).form;
        for (var i = 0; i < L.length; i++) {
            var f = flurFurche(L[i], x, z);
            if (!f) continue;
            var q = L[i],
                k = (q.gehre || q).cx + "," + (q.gehre || q).cz,
                m2 = 0;
            for (var j = 0; j < L.length; j++) {
                var p = L[j];
                if ((p.gehre && p.gehre.cx + "," + p.gehre.cz === k) || (!p.gehre && p.cx + "," + p.cz === k)) m2 += flurStueckM2(p);
            }
            return { stueck: i, gehre: !!q.gehre, terrasse: !!q.terrasse, zelge: q.zelge, furche: f, flaecheM2: Math.round(m2), ks: ks, form: form }; // prettier-ignore
        }
        return { stueck: -1, ks: ks, form: form };
    }
    // DER WEG ALS PROBE (flur28, rein): die Wege [{w, pts}] plan-lokal in Eimern von 20 m → weg(x, z): liegt der Punkt auf einem Weg
    // (Abstand zur Achse ≤ halbe Breite)? Leser: `flurKeil` und `flurPlan` (der Stoß der Gehre) — EIN Urteil, wo der Weg liegt.
    function flurWegProbe(wege) {
        var W = new Map();
        (wege || []).forEach(function (w) {
            var P = w.pts || [],
                h = (w.w || 3) / 2;
            for (var i = 0; i + 1 < P.length; i++) {
                var S = [P[i].x, P[i].z, P[i + 1].x, P[i + 1].z, h];
                for (var a = Math.floor((Math.min(S[0], S[2]) - h) / 20); a <= Math.floor((Math.max(S[0], S[2]) + h) / 20); a++)
                    for (var b = Math.floor((Math.min(S[1], S[3]) - h) / 20); b <= Math.floor((Math.max(S[1], S[3]) + h) / 20); b++) {
                        var k = a * 65536 + b;
                        if (!W.has(k)) W.set(k, []);
                        W.get(k).push(S);
                    }
            }
        });
        return function (x, z) {
            var A = W.get(Math.floor(x / 20) * 65536 + Math.floor(z / 20)) || [];
            for (var a = 0; a < A.length; a++) {
                var S = A[a],
                    ux = S[2] - S[0],
                    uz = S[3] - S[1],
                    l2 = ux * ux + uz * uz,
                    t = l2 > 0 ? Math.max(0, Math.min(1, ((x - S[0]) * ux + (z - S[1]) * uz) / l2)) : 0;
                if (Math.hypot(x - S[0] - t * ux, z - S[1] - t * uz) <= S[4]) return true;
            }
            return false;
        };
    }
    // DIE GRENZE ALS PROBE (flur28, rein): `grenzen` {ebenen [nx, nz, d, …], kreise [x, z, r, …]} plan-lokal → draussen(x, z): jenseits
    // einer Mittelsenkrechten oder im Reich eines Weilers? Leser: `flurKeil`, `flurPlan`.
    function flurGrenzProbe(grenzen) {
        var GE = (grenzen && grenzen.ebenen) || [],
            GK = (grenzen && grenzen.kreise) || [];
        return function (x, z) {
            for (var k = 0; k + 2 < GE.length; k += 3) if (x * GE[k] + z * GE[k + 1] > GE[k + 2]) return true;
            for (var k2 = 0; k2 + 2 < GK.length; k2 += 3) if (Math.hypot(x - GK[k2], z - GK[k2 + 1]) < GK[k2 + 2]) return true;
            return false;
        };
    }
    // DIE GEHRE AM STOSS (flur28, rein — EIN Urteil für Plan und Maß): je Gehre `g` drei Linien längs ihres Streifens (¼ · ½ · ¾ ihrer
    // Breite), ab der äußersten Stelle im Stück nach außen bis `breit` (die Breite ihres Streifens) — trifft eine den Weg (`weg`) oder
    // die Grenze (`draussen`), steht die Gehre am Stoß. Bis flur28 urteilte der Plan mit den 5-m-Zellen der Wege (`stossAm`), das Maß
    // mit ihrer Breite: an 3 von 4 Orten lag je 1 Gehre, die der Plan am Stoß sah und das Maß mitten im Feld.
    function flurGehreStoss(g, breit, weg, draussen) {
        var c = Math.cos(g.phi),
            s = Math.sin(g.phi),
            sg = (g.cx - g.gehre.cx) * c - (g.cz - g.gehre.cz) * s >= 0 ? 1 : -1;
        for (var b = 1; b <= 3; b++) {
            var v = -g.ez + (b * 2 * g.ez) / 4,
                u = sg * g.ex;
            while (sg * u > -g.ex && !flurImStueck(g, g.cx + u * c + v * s, g.cz - u * s + v * c)) u -= sg * 0.5;
            for (var d = 0.5; d <= breit; d += 1) {
                var x = g.cx + (u + sg * d) * c + v * s,
                    z = g.cz - (u + sg * d) * s + v * c;
                if (weg(x, z) || draussen(x, z)) return true;
            }
        }
        return false;
    }
    // DIE GEHRE IST TEIL IHRES STREIFENS (flur26): ein Stück mit `gehre` {cx, cz} zählt in die Fläche des Streifens an dieser Stelle —
    // EIN Besitz, EINE Parzelle (Seebohm 1883: der „gored acre“ ist ein Acre); fehlt der Streifen in `felder` (der Wirt ließ ihn nicht
    // liegen), ist das Stück kein Besitz und zählt nicht (gemessen an der Meister-Welt: 120 Gehren ohne Streifen hoben Daetert 0,18 → 0,41).
    function flurMass(felder) {
        var gew = [],
            bank = [],
            aG = 0,
            aB = 0,
            je = new Map();
        (felder || []).forEach(function (q) {
            if (!q.gehre && !q.terrasse) je.set(q.cx + "," + q.cz, 0);
        });
        (felder || []).forEach(function (q) {
            var k = q.gehre && q.gehre.cx + "," + q.gehre.cz;
            if (k && je.has(k)) je.set(k, je.get(k) + flurStueckM2(q));
        });
        (felder || []).forEach(function (q) {
            var a = 4 * q.ex * q.ez;
            if (q.gehre) return; // die Fläche trägt ihr Streifen (oder es ist keiner da)
            if (!q.terrasse) a += je.get(q.cx + "," + q.cz);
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
            gehren: 0, // die Stücke der Gehre an den gelegten Streifen (flur26)
            gehreM2: 0,
            schritte: 0, // DER PREIS des Plans (flur26): so viele Schritte las die Flur auf ihrem Grund — je Gerät gleich, die ms nennt das Studio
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
        // DER PREIS FOLGT DEM LAND DES ORTS (flur26, Gebot 7): die Knoten im Land liegen in EINEM Feld (Float64Array, NaN = ungelesen)
        // statt in einer Map mit Schlüsseln über 2³¹ (an Daetert 12 % der Zeit von `flurPlan` im Nachschlagen); ein Knoten jenseits
        // des Felds (die Probe der Lücke am Rand) liest die Map wie bis hier. `mass.hoehen` zählt beide.
        var R = F.rasterM,
            Hm = new Map(),
            hN = 0,
            hI0 = Math.floor((ox - rLand) / R) - 2,
            hJ0 = Math.floor((oz - rLand) / R) - 2,
            hW = Math.ceil((2 * rLand) / R) + 6,
            Hf = new Float64Array(hW * hW).fill(NaN);
        var knoten = function (i, j) {
            var a = i - hI0,
                b = j - hJ0,
                h;
            if (a >= 0 && b >= 0 && a < hW && b < hW) {
                h = Hf[a * hW + b];
                if (h !== h) {
                    h = Hf[a * hW + b] = ctx.grundAt(i * R, j * R);
                    hN++;
                }
                return h;
            }
            var k = (i + 1048576) * 2097152 + (j + 1048576);
            h = Hm.get(k);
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
        // steht die Box o ≥ d außerhalb der Hülle? (Trennachsen: die Kanten der Hülle und die Achsen der Box) — der Schatten der Hülle
        // je Achse steht einmal (flur26: die Kanten der Hülle fest, die Achsen der Box je Richtung des Gewanns gemerkt; bis hier je
        // Schritt neu, an Daetert 8 % der Zeit von `flurPlan`), dieselben Ausdrücke, dasselbe Urteil
        var schatten = function (A) {
            var h0 = Infinity,
                h1 = -Infinity;
            for (var q = 0; q < huelle.length; q++) {
                var ph = huelle[q].x * A[0] + huelle[q].z * A[1];
                h0 = Math.min(h0, ph);
                h1 = Math.max(h1, ph);
            }
            return [A, h0, h1];
        };
        var huellSchatten = huellAchsen.map(schatten),
            boxSchatten = new Map();
        var huelleFern = function (o, d) {
            if (huelle.length < 3) return true;
            var E = ecken(o),
                pk = o.phi || 0,
                achsen = boxSchatten.get(pk);
            if (!achsen) {
                var c = Math.cos(pk),
                    s = Math.sin(pk);
                boxSchatten.set(pk, (achsen = [schatten([c, -s]), schatten([s, c])].concat(huellSchatten)));
            }
            for (var k = 0; k < achsen.length; k++) {
                var A = achsen[k][0],
                    h0 = achsen[k][1],
                    h1 = achsen[k][2],
                    e0 = Infinity,
                    e1 = -Infinity,
                    q;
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
        // DER STOSS DER GEHRE (flur28): dasselbe Urteil wie das Maß (`flurGehreStoss` an den Wegen der Gemarkung und ihrer Grenze)
        var stossWeg = flurWegProbe([].concat(plan.roads || [], plan.feldwege || [], fremd)),
            stossGrenze = flurGrenzProbe({ ebenen: nachbarn, kreise: enklaven });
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
        // DER WEG IST DIE KANTE DES BLOCKS (flur24): die Flur liest ihr Land auf EINEM Raster der Zellen (`zelleM`, im Rahmen des
        // Orts gedreht um th) — was den Pflug trägt (Gefälle ≤ ACKER_LAND), was nur die Bank trägt (bis `terrasse.hangMax`), was
        // Allmend bleibt — und jeden Weg der Gemarkung als Kante (die Zellen an seiner Achse). Jedes zusammenhängende Stück Pflugland
        // zwischen Wegen und Geländekanten ist EIN Block, und er ist das Gewann des Pflugs: mit dem Gefälle SEINER Zellen, eigener
        // Teilung und eigener Richtung; seine Streifen stoßen mit dem Kopf an den Weg, der ihn am längsten säumt, oder laufen längs
        // an ihm (Braunton Great Field, Devon: „public rights of way are sited along the medieval headlands of the stripfields“,
        // Devon County Council, Historic Environment — die Wege liegen auf den Anwanden; Parish & Müller, Procedural Modeling of
        // Cities 2001: die Blöcke sind die Flächen, die die Straßen umschließen, jede Parzelle teilt den Block mit Zugang zur
        // Straße). Wo kein Weg den Block auf die Länge eines Streifens schließt (`laengeMaxM` 400 m), teilt ihn die Anwand quer in
        // Furlongs (`streifenLegen`); das feste Raster der Gewanne (`Uk`, `Vk`) trägt nur noch die Folge der Nähe zum Hof und das
        // Gewann der Terrasse (was nur die Bank trägt, längs der Höhenlinie — der Steilhang trägt keinen Weg).
        // Bis flur24 war das feste Raster der Entscheider jedes Blocks und der Weg nur eine Zellen-Grenze in ihm: der Rand des
        // Rasters schnitt das Land neben dem Weg in Zwickel unter 1 000 m² (Gras), in Läufe unter 500 m² und in Stücke, deren
        // Streifen im Nachbar-Stück endeten — an Daetert lag der erste Acker p50 35 m vom Rand des Wegs (Soll: die halbe Anwand 4 m).
        // DIE KOSTEN FOLGEN DEM SOLL: die Blöcke wachsen aus den Zellen der Gewanne in der Folge ihrer Nähe zum Hof (Thünen, unten),
        // die Zelle liest ihren Grund erst, wenn eine Flutung sie erreicht; liegt das Soll und ist das nächste Gewann weiter vom Hof
        // als der letzte Acker des Solls, endet die Suche (der Acker dahinter fiele ohnehin)
        var Z = F.zelleM,
            gN = 2 * Math.ceil(rLand / Z) + 2,
            g0 = -(gN / 2) * Z,
            nG = gN * gN,
            kl = new Int8Array(nG).fill(-1), // 0 Pflug · 1 Bank · 2 Allmend, −1 ungelesen
            gmZ = new Float32Array(nG),
            gxZ = new Float32Array(nG),
            gzZ = new Float32Array(nG),
            wegZ = new Int32Array(nG), // der Weg an der Zelle (Nr. + 1) und seine Richtung dort
            wegX = new Float32Array(nG),
            wegY = new Float32Array(nG),
            zone = new Int32Array(nG), // der Block der Flutung (Nr. + 1)
            st = new Int32Array(nG); // das Gewann der Zelle (Nr. + 1)
        var klVon = function (c) {
            if (kl[c] < 0) {
                var zp = welt(g0 + (Math.floor(c / gN) + 0.5) * Z, g0 + ((c % gN) + 0.5) * Z),
                    zg = Math.hypot(zp.x, zp.z) > rLand ? Infinity : gefaelle(zp.x, zp.z, G2);
                kl[c] = zg <= hangAcker ? 0 : zg <= T.hangMax ? 1 : 2;
                // DIE ZELLE TRÄGT DIE NÄSSE (A209): Meer, Kanal, Damm und Bank (`ctx.grundNass`) sind Allmend — Gewann und
                // Streifen enden am Bach wie am Steilhang, kein Streifen quert ihn ungefragt
                if (kl[c] < 2 && zg < Infinity && nass(ox + zp.x, oz + zp.z)) kl[c] = 2;
                if (zg < Infinity) {
                    gmZ[c] = zg;
                    gxZ[c] = G2.gx;
                    gzZ[c] = G2.gz;
                }
            }
            return kl[c];
        };
        // die Zellen am Weg: je Meter seiner Achse die Zellen, deren Mitte ≤ ¾ Zelle neben ihr liegt (dicht gegen die Flutung)
        for (var ws = 0; ws < wegStuecke.length; ws += 5) {
            var a0 = wegStuecke[ws] * cT + wegStuecke[ws + 1] * sT,
                b0 = -wegStuecke[ws] * sT + wegStuecke[ws + 1] * cT,
                a1 = wegStuecke[ws + 2] * cT + wegStuecke[ws + 3] * sT,
                b1 = -wegStuecke[ws + 2] * sT + wegStuecke[ws + 3] * cT;
            var wl = Math.hypot(a1 - a0, b1 - b0),
                wn = Math.max(1, Math.ceil(wl));
            for (var wt = 0; wt <= wn; wt++) {
                var wu = a0 + ((a1 - a0) * wt) / wn,
                    wv = b0 + ((b1 - b0) * wt) / wn,
                    wi0 = Math.floor((wu - g0) / Z),
                    wj0 = Math.floor((wv - g0) / Z);
                for (var wi = wi0 - 1; wi <= wi0 + 1; wi++)
                    for (var wj = wj0 - 1; wj <= wj0 + 1; wj++) {
                        if (wi < 0 || wj < 0 || wi >= gN || wj >= gN) continue;
                        if (Math.hypot(g0 + (wi + 0.5) * Z - wu, g0 + (wj + 0.5) * Z - wv) > 0.75 * Z) continue;
                        wegZ[wi * gN + wj] = wegStuecke[ws + 4] + 1;
                        wegX[wi * gN + wj] = (wegStuecke[ws + 2] - wegStuecke[ws]) / wl;
                        wegY[wi * gN + wj] = (wegStuecke[ws + 3] - wegStuecke[ws + 1]) / wl;
                    }
            }
        }
        // die Flutung ab z0 über die Pflug-Zellen ohne Weg (vier Nachbarn), deren Marke `mk` 0 ist → die Zellen
        var fluten = function (z0, mk, nr) {
            var Q = [z0];
            mk[z0] = nr;
            for (var zq = 0; zq < Q.length; zq++) {
                var ci = Math.floor(Q[zq] / gN),
                    cj = Q[zq] % gN;
                for (var zn = 0; zn < 4; zn++) {
                    var ni = ci + (zn === 0 ? 1 : zn === 1 ? -1 : 0),
                        nj = cj + (zn === 2 ? 1 : zn === 3 ? -1 : 0),
                        nz = ni * gN + nj;
                    if (ni < 0 || nj < 0 || ni >= gN || nj >= gN || mk[nz] || wegZ[nz] || klVon(nz) !== 0) continue;
                    mk[nz] = nr;
                    Q.push(nz);
                }
            }
            return Q;
        };
        var minStueck = F.parzelleM2 * Math.exp(-1.645 * F.parzelleSigma),
            stuecke = [],
            zonen = 0;
        // DER BLOCK TEILT SICH AN SEINEN SCHRÄGEN WEGEN (flur26, der Keil am Weg): säumen den Block Wege, die zueinander schräg
        // stehen — weder parallel noch rechtwinklig, mehr als der Winkel, unter dem der Zwickel am Streifen des Vorbilds
        // (`breiteM`) eine Rute (2 · `gehre.stufeM`) lang wird: atan(5,03 / 9,6) ≈ 28° —, gehört jede Zelle dem Weg, der ihr am
        // nächsten liegt (der Abstand im Block, die Quelle je Zelle gemerkt), und jede Schar gleich gerichteter Wege trägt ihr
        // eigenes Gewann: seine Streifen laufen ihrem Weg nach (der Kopf am Weg oder längs), wo zwei Gewanne schräg stoßen, endet der
        // Streifen in der Gehre. Das Vorbild: die Furlongs einer Flur liegen je in ihrer Richtung, ihre Streifen „abut upon a
        // boundary at right angles“ (Gray 1915), der Rest der Ecke wird „gores“ (Seebohm 1883). Bis hier trug der Block EINE Richtung:
        // an Daetert lag der Stern der Wege am Hof (vier Wege, offen an ihren Enden) als EIN Block von 13,6 ha, die Streifen schnitten
        // drei der Wege schräg, je Dreieck EIN Acker.
        var marke = new Int32Array(nG),
            quelle = new Int32Array(nG),
            abst = new Float64Array(nG);
        var teilen = function (L, nz0) {
            var saum = new Map(),
                q0 = [];
            for (var a = 0; a < L.length; a++) {
                var ci = Math.floor(L[a] / gN),
                    cj = L[a] % gN;
                for (var zn = 0; zn < 4; zn++) {
                    var ni = ci + (zn === 0 ? 1 : zn === 1 ? -1 : 0),
                        nj = cj + (zn === 2 ? 1 : zn === 3 ? -1 : 0),
                        nz = ni * gN + nj;
                    if (ni < 0 || nj < 0 || ni >= gN || nj >= gN || !wegZ[nz]) continue;
                    var sm = saum.get(wegZ[nz]) || { n: 0, x: 0, z: 0 },
                        sv = sm.x * wegX[nz] + sm.z * wegY[nz] < 0 ? -1 : 1;
                    if (!sm.n) saum.set(wegZ[nz], sm);
                    sm.n++;
                    sm.x += sv * wegX[nz];
                    sm.z += sv * wegY[nz];
                    if (marke[L[a]] !== -nz0) q0.push(L[a], wegZ[nz]);
                    marke[L[a]] = -nz0;
                }
            }
            // die Scharen: der längste Saum zuerst, jeder Weg in die erste Schar, deren Führer er parallel oder rechtwinklig folgt
            var tol = Math.atan((2 * F.gehre.stufeM) / F.breiteM),
                wege = Array.from(saum.keys()).sort(function (a, b) {
                    return saum.get(b).n - saum.get(a).n || a - b;
                }),
                fuehrer = [],
                schar = new Map();
            wege.forEach(function (k) {
                var s = saum.get(k),
                    w = Math.atan2(s.z, s.x);
                if (s.n * Z < F.laengeMinM) return; // ein Saum unter dem kürzesten Streifen führt keine Schar
                for (var f = 0; f < fuehrer.length; f++) {
                    var d = Math.abs(((((w - fuehrer[f]) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2)));
                    if (Math.min(d, Math.PI / 2 - d) <= tol) return schar.set(k, f + 1);
                }
                fuehrer.push(w);
                schar.set(k, fuehrer.length);
            });
            if (fuehrer.length < 2) return [L];
            // je Zelle die nächste Quelle am Weg einer Schar (die Flutung mit gemerktem Ursprung, nur im Block)
            var Q = [];
            for (var b = 0; b < L.length; b++) (abst[L[b]] = Infinity), (marke[L[b]] = nz0), (quelle[L[b]] = -1);
            for (var c = 0; c < q0.length; c += 2)
                if (schar.has(q0[c + 1]) && quelle[q0[c]] < 0) {
                    quelle[q0[c]] = q0[c];
                    abst[q0[c]] = 0;
                    Q.push(q0[c]);
                }
            var scharVon = new Map();
            for (var c2 = 0; c2 < q0.length; c2 += 2) if (schar.has(q0[c2 + 1]) && !scharVon.has(q0[c2])) scharVon.set(q0[c2], schar.get(q0[c2 + 1]));
            if (!Q.length) return [L];
            for (var h = 0; h < Q.length; h++) {
                var zc = Q[h],
                    src = quelle[zc],
                    si = Math.floor(src / gN),
                    sj = src % gN,
                    ki = Math.floor(zc / gN),
                    kj = zc % gN;
                for (var zm = 0; zm < 4; zm++) {
                    var mi = ki + (zm === 0 ? 1 : zm === 1 ? -1 : 0),
                        mj = kj + (zm === 2 ? 1 : zm === 3 ? -1 : 0),
                        mz = mi * gN + mj;
                    if (mi < 0 || mj < 0 || mi >= gN || mj >= gN || marke[mz] !== nz0) continue;
                    var d2 = (mi - si) * (mi - si) + (mj - sj) * (mj - sj);
                    if (d2 >= abst[mz]) continue;
                    abst[mz] = d2;
                    quelle[mz] = src;
                    Q.push(mz);
                }
            }
            // die Gewanne: zusammenhängende Zellen derselben Schar
            var aus = [],
                gesehen = new Map();
            for (var e = 0; e < L.length; e++) {
                if (gesehen.has(L[e]) || quelle[L[e]] < 0) continue;
                var sc = scharVon.get(quelle[L[e]]),
                    T = [L[e]];
                gesehen.set(L[e], 1);
                for (var t = 0; t < T.length; t++) {
                    var ti = Math.floor(T[t] / gN),
                        tj = T[t] % gN;
                    for (var zt = 0; zt < 4; zt++) {
                        var ui = ti + (zt === 0 ? 1 : zt === 1 ? -1 : 0),
                            uj = tj + (zt === 2 ? 1 : zt === 3 ? -1 : 0),
                            uz = ui * gN + uj;
                        if (ui < 0 || uj < 0 || ui >= gN || uj >= gN || marke[uz] !== nz0 || gesehen.has(uz) || quelle[uz] < 0 || scharVon.get(quelle[uz]) !== sc) continue;
                        gesehen.set(uz, 1);
                        T.push(uz);
                    }
                }
                aus.push(T);
            }
            return aus;
        };
        // DER BLOCK AUS DER ZELLE z0 → seine Gewanne (ab der kleinsten Parzelle des Vorbilds, mit Gefälle, Saum und Rahmen)
        var blockAus = function (z0) {
            var nz0 = ++zonen,
                T2 = teilen(fluten(z0, zone, nz0), nz0);
            T2.forEach(function (L) {
                if (L.length * Z * Z < minStueck) return;
                L.sort(function (a, b) {
                    return a - b;
                });
                var G = { zellen: L, zone: nz0, nr: stuecke.length + 1, gm: 0, gx: 0, gz: 0, saum: {}, box: { u0: Infinity, u1: -Infinity, v0: Infinity, v1: -Infinity } }; // prettier-ignore
                stuecke.push(G);
                for (var q2 = 0; q2 < L.length; q2++) {
                    var zc = L[q2],
                        ci = Math.floor(zc / gN),
                        cj = zc % gN;
                    st[zc] = G.nr;
                    G.gm += gmZ[zc];
                    G.gx += gxZ[zc];
                    G.gz += gzZ[zc];
                    G.box.u0 = Math.min(G.box.u0, g0 + ci * Z);
                    G.box.u1 = Math.max(G.box.u1, g0 + (ci + 1) * Z);
                    G.box.v0 = Math.min(G.box.v0, g0 + cj * Z);
                    G.box.v1 = Math.max(G.box.v1, g0 + (cj + 1) * Z);
                    for (var zn = 0; zn < 4; zn++) {
                        var ni = ci + (zn === 0 ? 1 : zn === 1 ? -1 : 0),
                            nj = cj + (zn === 2 ? 1 : zn === 3 ? -1 : 0),
                            nz = ni * gN + nj;
                        if (ni < 0 || nj < 0 || ni >= gN || nj >= gN || !wegZ[nz]) continue;
                        var sm = G.saum[wegZ[nz]] || (G.saum[wegZ[nz]] = { n: 0, x: 0, z: 0 }),
                            sv2 = sm.x * wegX[nz] + sm.z * wegY[nz] < 0 ? -1 : 1;
                        sm.n++;
                        sm.x += sv2 * wegX[nz];
                        sm.z += sv2 * wegY[nz];
                    }
                }
                gewannLegen(G);
            });
        };
        // DAS LOS DER ANTEILE (flur28, flur S2 KS ≤ 0,25): jeder Streifen zieht seine Fläche aus dem Vorbild (lognormal `parzelleM2` ·
        // `parzelleSigma`), aber aus dem Zwanzigstel seiner Quantile, das in der Flur bis hier am wenigsten liegt und das sein Lauf
        // tragen kann (`breiteMinM` … `breiteMaxM` × Lauf) — so trägt die Flur das Vorbild auch dort, wo ein Weg den Streifen in
        // kürzere Stücke teilt oder die chain den kurzen Lauf deckelt (die Stücke liegen gelegt im Los, `losLegen`). Die Lose der
        // Gewannflur waren gleichwertig, nie gleich groß: „the strips were allotted … so that each had his share of good and bad“
        // (Seebohm 1883) — das Vorbild ist die Verteilung, das Los gleicht sie aus wie die Bänke der Terrasse (`flurBankLaenge`).
        // Bis flur28 zog jeder Streifen frei: an Daetert lagen alle Quantile 20–35 % unter dem Vorbild (p50 1 621 statt 2 000 m²), KS 0,239.
        var losN = 20,
            los = new Float64Array(losN),
            losSumme = 0;
        var losU = function (m2) {
            return flurPhi(Math.log(Math.max(1e-9, m2) / F.parzelleM2) / F.parzelleSigma);
        };
        var losFlaeche = function (rnd, aMin, aMax) {
            var uMin = losU(aMin),
                uMax = losU(aMax),
                best = -1,
                bestD = -Infinity,
                k0 = Math.floor(rnd() * losN);
            for (var kk = 0; kk < losN; kk++) {
                var k = (k0 + kk) % losN;
                if ((k + 1) / losN <= uMin || k / losN >= uMax) continue;
                var d = (losSumme + 1) / losN - los[k];
                if (d > bestD + 1e-9) (bestD = d), (best = k);
            }
            var u = best < 0 ? (uMin + uMax) / 2 : Math.max(uMin, Math.min(uMax, (best + rnd()) / losN)),
                z0 = -8,
                z1 = 8;
            u = Math.max(1e-6, Math.min(1 - 1e-6, u));
            while (z1 - z0 > 1e-6) flurPhi((z0 + z1) / 2) < u ? (z0 = (z0 + z1) / 2) : (z1 = (z0 + z1) / 2);
            return F.parzelleM2 * Math.exp(F.parzelleSigma * z0);
        };
        var losLegen = function (m2) {
            los[Math.min(losN - 1, Math.floor(losU(m2) * losN))]++;
            losSumme++;
        };
        var kandidaten = [],
            gehrenVon = new Map(), // der Streifen → die Stücke seiner Gehre
            pflugEimer = new Map();
        // die Äcker jedes gelegten Gewanns in Eimern: jedes spätere Gewann und die Bank weichen ihnen um den Rain (zwei Gewanne
        // stoßen nie aneinander, auch wo ihr Pflugland Zelle an Zelle liegt)
        var eimerLegen = function (p) {
            var r = Math.hypot(p.ex, p.ez);
            for (var i = Math.floor((p.cx - r) / F.eimerM); i <= Math.floor((p.cx + r) / F.eimerM); i++)
                for (var j = Math.floor((p.cz - r) / F.eimerM); j <= Math.floor((p.cz + r) / F.eimerM); j++) {
                    var L = pflugEimer.get(i * 65536 + j);
                    if (!L) pflugEimer.set(i * 65536 + j, (L = []));
                    L.push(p);
                }
        };
        var eimerFrei = function (o) {
            var ro = Math.hypot(o.ex, o.ez) + furcheM * F.rainFurchen[0];
            for (var ei = Math.floor((o.cx - ro) / F.eimerM); ei <= Math.floor((o.cx + ro) / F.eimerM); ei++)
                for (var ej = Math.floor((o.cz - ro) / F.eimerM); ej <= Math.floor((o.cz + ro) / F.eimerM); ej++) {
                    var EL = pflugEimer.get(ei * 65536 + ej) || [];
                    for (var k = 0; k < EL.length; k++) if (fachwerkKern().obbSep(o, EL[k]) < furcheM * F.rainFurchen[0]) return false;
                }
            return true;
        };
        // DAS GEWANN DES PFLUGS: Richtung und Streifen eines Blocks
        var gewannLegen = function (stueck) {
            var zN = stueck.zellen.length,
                gm = stueck.gm / zN,
                gx = stueck.gx / zN,
                gz = stueck.gz / zN,
                name = ":" + stueck.zellen[0];
            // DIE RICHTUNG DES GEWANNS (plan-lokal): ab `konturHang` quer zum Hang, längs der Höhenlinie; im Flachen trägt jedes
            // Gewann seine eigene Richtung aus seinem Strom (bis hier zwei Richtungen im Schachbrett: die Dorf-Flur las als Strichcode)
            var dx, dz;
            if (gm > F.konturHang) {
                var gl = Math.hypot(gx, gz) || 1;
                dx = -gz / gl;
                dz = gx / gl;
                // DER PFLUG-ACKER AM HANG LIEGT IM GEWANN (flur13): liegt eine Achse des Rasters so nah an der Höhenlinie, dass ihr
                // Gefälle längs ≤ der Hälfte des Hangs und ≤ 4 % bleibt (USDA NRCS Conservation Practice Standard 330 „Contour
                // Farming“ 2017: „maximum row grade … one-half of the up-and-down-hill slope … maximum 4-percent“), läuft der Streifen
                // längs ihr
                var au = dx * cT + dz * sT,
                    av = -dx * sT + dz * cT,
                    sa = Math.min(Math.abs(au), Math.abs(av));
                if (sa <= 0.5 && gm * sa <= 0.04) {
                    if (Math.abs(au) >= Math.abs(av)) (dx = cT), (dz = sT);
                    else (dx = -sT), (dz = cT);
                }
            } else {
                var wR = th + (S("richtung" + name)() < 0.5 ? 0 : Math.PI / 2);
                dx = Math.cos(wR);
                dz = Math.sin(wR);
            }
            // DER WEG IST DIE ANWAND DES GEWANNS (flur13, flur22): säumt ein Weg den Block auf `laengeMinM`, stoßen seine Streifen
            // rechtwinklig an den längsten (der Weg ist ihre Anwand) oder laufen längs an ihm (er ist ihr Rain) — am Hang nur, was
            // die Regel der Höhenlinie trägt (NRCS 330, oben)
            var wBest = null;
            for (var sk in stueck.saum) if (!wBest || stueck.saum[sk].n > wBest.n) wBest = stueck.saum[sk];
            if (wBest && wBest.n * Z >= F.laengeMinM) {
                var vl = Math.hypot(wBest.x, wBest.z) || 1,
                    wx = wBest.x / vl,
                    wz2 = wBest.z / vl,
                    gk2 = Math.hypot(gx, gz) || 1,
                    kx = -gz / gk2,
                    kz = gx / gk2;
                var richtungen = [
                    [-wz2, wx],
                    [wx, wz2],
                ].map(function (c) {
                    // die Länge des Blocks längs der Richtung, und ob der Hang sie trägt
                    var lo = Infinity,
                        hi = -Infinity,
                        cu2 = c[0] * cT + c[1] * sT,
                        cv2 = -c[0] * sT + c[1] * cT;
                    for (var q = 0; q < stueck.zellen.length; q++) {
                        var p = (Math.floor(stueck.zellen[q] / gN) + 0.5) * Z * cu2 + ((stueck.zellen[q] % gN) + 0.5) * Z * cv2;
                        if (p < lo) lo = p;
                        if (p > hi) hi = p;
                    }
                    var sa2 = Math.abs(c[0] * kz - c[1] * kx);
                    return { c: c, lang: hi - lo, traegt: gm * sa2 <= 0.04 };
                });
                // DER KOPF AM WEG TRÄGT NUR, WAS EINE PARZELLE TRÄGT (flur23): stößt der Streifen rechtwinklig an den Weg, ist der
                // Block so tief, wie er lang ist — trägt diese Tiefe samt Anwand keine kleinste Parzelle (`parzelleMinM2` bei der
                // Breite des Vorbilds, 500 / 9,6 ≈ 52 m), läuft er längs am Weg (der Weg ist sein Rain, der erste Streifen liegt an
                // ihm). Das Vorbild: die Streifen eines Furlongs laufen alle in EINER Richtung, sie „abut upon a boundary at right
                // angles“ (Gray, English Field Systems 1915: die butts) — der Streifen liegt an der Grenze, 4,6–20 m breit, ≈ 200 m lang
                var kurz = richtungen[0].lang < F.parzelleMinM2 / F.breiteM + F.anwandM;
                var kopfAmWeg = richtungen[0],
                    laengs = richtungen[1],
                    wahl = kopfAmWeg.traegt && !kurz && !(laengs.traegt && laengs.lang > 2 * kopfAmWeg.lang) ? kopfAmWeg : laengs.traegt ? laengs : kopfAmWeg.traegt ? kopfAmWeg : null; // prettier-ignore
                if (wahl) {
                    dx = wahl.c[0];
                    dz = wahl.c[1];
                }
            }
            var vor = kandidaten.length;
            streifenLegen(stueck.box, dx, dz, S("gewann" + name), stueck, gm);
            for (var kv = vor; kv < kandidaten.length; kv++) {
                eimerLegen(kandidaten[kv]);
                (gehrenVon.get(kandidaten[kv]) || []).forEach(eimerLegen);
            }
        };
        // die Weite zum Hof, bis zu der die Äcker das Soll tragen (Infinity, solange es nicht liegt) — gemerkt, bis ein Acker dazukommt
        // (flur26: je Gewann des Rasters las sie alle Kandidaten neu)
        var weiteBei = -1,
            weite = Infinity;
        var sollWeite = function () {
            if (weiteBei === kandidaten.length) return weite;
            weiteBei = kandidaten.length;
            var d = kandidaten.map(function (p) {
                var u = p.cx * cT + p.cz * sT,
                    v = -p.cx * sT + p.cz * cT;
                return [hofWeit(u, u, v, v), 4 * p.ex * p.ez];
            });
            d.sort(function (a, b) {
                return a[0] - b[0];
            });
            for (var k = 0, s = 0; k < d.length; k++) if ((s += d[k][1]) >= sollM2) return (weite = d[k][0]);
            return (weite = Infinity);
        };
        // DIE BLÖCKE DES PFLUGS: aus den Zellen der Gewanne des Rasters, das nächste zuerst
        for (var gk = 0; gk < gewanne.length; gk++) {
            var W = gewanne[gk];
            if (W.d > sollWeite()) break;
            for (var bi = Math.max(0, Math.ceil((W.u0 - g0) / Z - 0.5)); bi <= Math.min(gN - 1, Math.floor((W.u1 - g0) / Z - 0.5)); bi++)
                for (var bj = Math.max(0, Math.ceil((W.v0 - g0) / Z - 0.5)); bj <= Math.min(gN - 1, Math.floor((W.v1 - g0) / Z - 0.5)); bj++) {
                    var bc = bi * gN + bj;
                    if (!zone[bc] && !wegZ[bc] && klVon(bc) === 0) blockAus(bc);
                }
        }
        // DAS GEWANN DER TERRASSE (flur22): was im Block des festen Rasters nur die Bank trägt, mit dem Gefälle seiner Zellen, längs
        // der Höhenlinie — das Raster ist hier der Fall ohne Weg (der Steilhang trägt keinen)
        for (var tk = 0; tk < gewanne.length; tk++) {
            var WT = gewanne[tk];
            if (WT.d > sollWeite()) break;
            var bank = { n: 0, gm: 0, gx: 0, gz: 0 },
                pflug = 0;
            for (var ti = Math.max(0, Math.ceil((WT.u0 - g0) / Z - 0.5)); ti <= Math.min(gN - 1, Math.floor((WT.u1 - g0) / Z - 0.5)); ti++)
                for (var tj = Math.max(0, Math.ceil((WT.v0 - g0) / Z - 0.5)); tj <= Math.min(gN - 1, Math.floor((WT.v1 - g0) / Z - 0.5)); tj++) {
                    var tc = ti * gN + tj,
                        tkl = klVon(tc);
                    if (tkl === 0) pflug++;
                    if (tkl !== 1) continue;
                    bank.n++;
                    bank.gm += gmZ[tc];
                    bank.gx += gxZ[tc];
                    bank.gz += gzZ[tc];
                }
            if (bank.n * Z * Z < F.parzelleM2) {
                if (!pflug) mass.steileGewanne++; // zu steil für jede Bank: das Land bleibt Allmend
                continue;
            }
            var tl = Math.hypot(bank.gx, bank.gz) || 1;
            streifenLegen(WT, -bank.gz / tl, bank.gx / tl, S("gewann:" + WT.i + ":" + WT.j + ":bank"), null, bank.gm / bank.n);
        }
        // DIE NÄHE ZUM HOF (Thünen 1826) wählt die Äcker bis zum Soll: der nächste zuerst, Pflug und Bank in EINER Folge
        var hofNah = new Map();
        kandidaten.forEach(function (p) {
            var u = p.cx * cT + p.cz * sT,
                v = -p.cx * sT + p.cz * cT;
            hofNah.set(p, hofWeit(u, u, v, v));
        });
        kandidaten.sort(function (a, b) {
            return hofNah.get(a) - hofNah.get(b) || a.cx - b.cx || a.cz - b.cz;
        });
        for (var pk = 0; pk < kandidaten.length && summe < sollM2; pk++) {
            var q = kandidaten[pk],
                fl = 4 * q.ex * q.ez;
            parzellen.push(q);
            summe += fl;
            (gehrenVon.get(q) || []).forEach(function (g) {
                var gm2 = flurStueckM2(g);
                parzellen.push(g);
                summe += gm2;
                mass.gehren++;
                mass.gehreM2 += gm2;
            });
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
        // DIE STREIFEN EINES GEWANNS im Rahmen `W` {u0, u1, v0, v1} in der Richtung (dx, dz) aus dem Strom `B` beim Gefälle `gm` →
        // `kandidaten`; `stueck`: der Block Pflugland zwischen den Wegen (seine Zellen `st` im Raster der Flur, kein Schritt liegt in
        // einem anderen Block; sein Rand ist der Weg, nie der Rahmen), null für das Gewann
        // der Terrasse im Block des festen Rasters (um die halbe Anwand in ihm)
        function streifenLegen(W, dx, dz, B, stueck, gm) {
            var terr = !stueck,
                rand = terr ? grenzM : -Z;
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
            // die Streifen liegen quer über das Stück: von seiner ersten bis zu seiner letzten Zelle, im Block um die halbe Anwand
            // DER FURLONG (flur24): trägt der Block längs der Streifen mehr als den längsten Streifen des Vorbilds (`laengeMaxM`), teilt
            // ihn die Anwand quer in gleiche Furlongs (je ≈ `laengeM`), an denselben Stellen für jeden Streifen des Gewanns
            var fT0 = Infinity,
                fT1 = -Infinity;
            if (stueck)
                for (var fz = 0; fz < stueck.zellen.length; fz++) {
                    var fp = (g0 + (Math.floor(stueck.zellen[fz] / gN) + 0.5) * Z) * ru + (g0 + ((stueck.zellen[fz] % gN) + 0.5) * Z) * rv;
                    fT0 = Math.min(fT0, fp - Z);
                    fT1 = Math.max(fT1, fp + Z);
                }
            var fN = stueck && fT1 - fT0 > F.laengeMaxM ? Math.round((fT1 - fT0) / F.laengeM) : 1,
                fL = (fT1 - fT0) / fN;
            var furlong = function (L, w) {
                if (fN < 2) return L;
                var aus = [];
                L.forEach(function (q) {
                    var a = q[0];
                    for (var k = 1; k < fN; k++) {
                        var c = fT0 + k * fL;
                        if (c - a < fL / 2 || q[1] - c < fL / 2) continue; // kein Furlong unter seiner halben Länge: der Rest bleibt am Lauf
                        aus.push([a, c - F.anwandM / 2]);
                        a = c + F.anwandM / 2;
                    }
                    aus.push([a, q[1]]);
                });
                return aus.filter(function (q) {
                    return q[1] - q[0] >= F.laengeMinM && (q[1] - q[0]) * w >= F.parzelleMinM2;
                });
            };
            var quer0 = n0 + rand,
                quer1 = n1 - rand;
            if (stueck) {
                var s0 = Infinity,
                    s1 = -Infinity;
                for (var sz = 0; sz < stueck.zellen.length; sz++) {
                    var sp = (g0 + (Math.floor(stueck.zellen[sz] / gN) + 0.5) * Z) * nu + (g0 + ((stueck.zellen[sz] % gN) + 0.5) * Z) * nv;
                    if (sp < s0) s0 = sp;
                    if (sp > s1) s1 = sp;
                }
                quer0 = Math.max(quer0, s0 - F.zelleM);
                quer1 = Math.min(quer1, s1 + F.zelleM);
            }
            // die Sehne der Linie mitte·n + t·r: beschnitten auf das Gewann (Liang–Barsky) und das Land des Orts (der Kreis rLand)
            var sehne = function (mitte) {
                var t0 = -Infinity,
                    t1 = Infinity,
                    pu = mitte * nu,
                    pv = mitte * nv;
                [
                    [ru, pu, W.u0 + rand, W.u1 - rand],
                    [rv, pv, W.v0 + rand, W.v1 - rand],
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
            var gMax = terr ? T.hangMax : hangAcker,
                phi = Math.atan2(-dz, dx);
            // DER SCHRITT des Streifens mitte·n + t·r (pu, pv = mitte·n) der Breite w an tm, sl lang: frei · trocken · tragend → 0 nein,
            // 1 an Weg und Kante, 2 im eigenen Block (Leser: der Lauf und die Gehre)
            // (der Hang trägt den Schritt über seine ganze Fläche: die Mitte und die vier Ecken — die Bank am Knick des Hangs
            // ragte sonst mit dem Rand ins Steilere, der Acker mit dem Ende seines Schritts: am Knick 2 % → 30 % der Bühne AH
            // lagen 3 von 367 Äckern bis 2 m im Steilen)
            var schrittIn = function (pu, pv, w, tm, sl) {
                mass.schritte++;
                // im eigenen Block 2, an Weg und Kante 1 — nie im Block eines anderen Gewanns, nie auf der Anwand eines Schnitts
                var art = 2;
                if (stueck) {
                    var si = Math.floor((pu + tm * ru - g0) / Z),
                        sj = Math.floor((pv + tm * rv - g0) / Z);
                    if (si < 0 || sj < 0 || si >= gN || sj >= gN) return 0;
                    var sc = si * gN + sj;
                    if (st[sc] && st[sc] !== stueck.nr) return 0;
                    if (!st[sc] && !wegZ[sc] && zone[sc] !== stueck.zone && klVon(sc) === 0) return 0; // das Pflugland eines anderen Blocks
                    art = st[sc] ? 2 : 1;
                }
                var P = welt(pu + tm * ru, pv + tm * rv);
                var o = { cx: P.x, cz: P.z, phi: phi, ex: sl / 2, ez: w / 2 };
                if (!(Math.hypot(P.x, P.z) + sl / 2 <= rLand)) return 0;
                // die Bank fragt zuerst den Acker des Pflugs (flur26): ihr Gewann ist die Zelle des festen Rasters, ihr Lauf liest
                // das Pflugland darin, das die Äcker schon decken (an Daetert 4 830 von 5 857 Läufen ohne Acker) — dasselbe Urteil
                if (terr && !eimerFrei(o)) return 0;
                if (!frei(o) || nass(ox + P.x, oz + P.z) || !(gefaelle(P.x, P.z) <= gMax)) return 0;
                // die Nässe trägt der Schritt wie den Hang über seine ganze Fläche (A209): die Mitte allein ließ einen Streifen
                // über den Bach, dessen Mitte am Ufer lag; die Mitten der Kanten fragen die Nässe dazu (der Rand der Bank ist
                // gekrümmt: an den Ecken allein ragten 58 von 6 386 Äckern bis 11 m² hinein)
                for (var a = -1; a <= 1; a++)
                    for (var b = -1; b <= 1; b++) {
                        if (!a && !b) continue;
                        var e = welt(pu + (tm + (a * sl) / 2) * ru + ((b * w) / 2) * nu, pv + (tm + (a * sl) / 2) * rv + ((b * w) / 2) * nv);
                        if ((a && b && !(gefaelle(e.x, e.z) <= gMax)) || nass(ox + e.x, oz + e.z)) return 0;
                    }
                // das Gewann des Pflugs weicht jedem Acker eines früheren um den Rain (die Bank fragte oben)
                if (!terr && !eimerFrei(o)) return 0;
                return art;
            };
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
                var schritt = function (tm, sl) {
                    return schrittIn(pu, pv, w, tm, sl);
                };
                // DER KOPF DES STREIFENS LIEGT AN DER ANWAND (flur22): der Lauf wächst an beiden Enden in Schritten von `kopfM` bis an
                // Weg, Rain und Kante. Bis hier endete er am Raster seiner Schritte (`schrittM`): bis zu 10 m Gras vor jedem Weg
                var kopf = function (t, r) {
                    for (var i = 1; i < F.schrittM / F.kopfM; i++) {
                        if (r > 0 ? t + F.kopfM > t1 : t - F.kopfM < t0) break;
                        if (!schritt(t + (r * F.kopfM) / 2, F.kopfM)) break;
                        t += r * F.kopfM;
                    }
                    return t;
                };
                var n = 0,
                    eigen = 0, // so viele Schritte des Laufs liegen im eigenen Stück: mindestens die Hälfte
                    alle = [], // jeder Lauf ≥ laengeMinM (das Gewann am Weg trägt die Streifen zu beiden Seiten)
                    best = null,
                    // DER LAUF ENDET, WO KEIN ACKER MEHR WERDEN KANN (flur26, Gebot 7): ohne offenen Lauf trägt der Rest der Sehne
                    // samt dem Kopf rückwärts (≤ schrittM − kopfM) keinen Lauf ab `laengeMinM` und `parzelleMinM2` mehr — die Schritte
                    // dahinter fallen (an Daetert endeten 5 857 von 8 381 Läufen ohne Acker, je Lauf die ganze Sehne gelesen);
                    // dieselben Läufe, derselbe Acker
                    muss = Math.max(F.laengeMinM, terr ? 0 : F.parzelleMinM2 / w);
                for (var k = 0; k <= nS; k++) {
                    if (!n && (nS - k) * sL + F.schrittM - F.kopfM < muss) break;
                    var ok = k < nS ? schritt(t0 + (k + 0.5) * sL, sL) : 0;
                    if (!ok && n && 2 * eigen >= n) {
                        var q = [kopf(t0 + (k - n) * sL, -1), kopf(t0 + k * sL, 1)];
                        if (q[1] - q[0] >= F.laengeMinM && (terr || (q[1] - q[0]) * w >= F.parzelleMinM2)) {
                            alle.push(q);
                            if (!best || q[1] - q[0] > best[1] - best[0]) best = q;
                        }
                    }
                    n = ok ? n + 1 : 0;
                    eigen = ok ? eigen + (ok === 2 ? 1 : 0) : 0;
                }
                if (!best) return null;
                return { ta: best[0], tb: best[1], pu: pu, pv: pv, alle: alle };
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
            for (var off = quer0; off < quer1; ) {
                var w, teilung, L,
                    rain = 0,
                    gB = gm;
                if (terr) {
                    if (off + T.bankM[0] > quer1) break;
                    var LP = lauf(off + F.breiteM / 2, F.breiteM);
                    if (LP) gB = Math.min(T.hangMax, hangLauf(LP));
                    // die Bank liegt nur am Hang über der Pflug-Grenze (flur26): liest ihr Lauf flaches Land (der Rest eines Gewanns des
                    // Pflugs, den kein Streifen deckt — seit die schrägen Wege den Block teilen), ist sie keine Bank
                    if (!(gB > hangAcker)) {
                        off += F.rueckM;
                        continue;
                    }
                    // die Bank: ein Streifen des Pflugs (lognormal wie der Streifen des Gewanns), so schmal, dass die Stufe ≤ stufeMaxM
                    // bleibt (VI = S·Wb/(100 − S·U), S in %)
                    var Sp = Math.max(gB, 0.005) * 100,
                        wbMax = Math.min(T.bankM[1], (T.stufeMaxM * (100 - Sp * T.U)) / Sp);
                    w = Math.min(Math.max(T.bankM[0], wbMax), lognormal(gauss(B), F.breiteM, F.breiteSigma, T.bankM[0], T.bankM[1]));
                    var vi = (Sp * w) / (100 - Sp * T.U);
                    teilung = w + vi * T.U; // die Bank und ihre Böschung
                    if (off + w > quer1) break; // die Bank liegt ganz im Gewann
                    L = lauf(off + w / 2, w);
                } else {
                    // DER ANTEIL IM BAND DER QUELLE (flur27): jeder Hof hält im Gewann einen Streifen seines Anteils — die Fläche ist das
                    // Maß (das Vorbild 0,1–0,4 ha), die Breite folgt ihr durch den Lauf, im Band 4,6 m bis eine chain (20,1 m; ridge and
                    // furrow, Seebohm 1883: der Acre 4 Ruten breit): der kurze Lauf trägt den breitesten Streifen, nie einen breiteren —
                    // bis flur27 ohne Deckel, Daetert 58 von 248 Streifen außerhalb 4,6–20 m (p90 26 m; Ruten-Stufen statt stetig: KS 0,229)
                    if (off + F.breiteM / 2 > quer1) break;
                    var L0 = lauf(off + F.breiteM / 2, F.breiteM);
                    var lang0 = L0 ? Math.min(L0.tb - L0.ta, fN > 1 ? fL - F.anwandM : Infinity) : 0; // der Lauf im Furlong
                    var flaeche = L0 ? losFlaeche(B, Math.max(F.parzelleMinM2, F.breiteMinM * lang0), F.breiteMaxM * lang0) : 0;
                    w = Math.max(F.breiteMinM, Math.min(F.breiteMaxM, flaeche / Math.max(1, lang0)));
                    // der Rain zum nächsten Streifen: 2–3 Furchen ungepflügt (am Hang ist die Böschung der Stufe die Grenze)
                    rain = furcheM * (F.rainFurchen[0] + Math.floor(B() * (F.rainFurchen[1] - F.rainFurchen[0] + 1)));
                    // der Streifen liegt ganz im Gewann; trägt das Stück die Breite des Anteils nicht (der Zwickel am Weg), liegt der Anteil
                    // dort in halber Breite, bis zur mittleren
                    L = null;
                    for (; L0; w = Math.max(F.breiteM, w / 2)) {
                        if (off + w <= quer1) L = lauf(off + w / 2, w);
                        if (L || w <= F.breiteM) break;
                    }
                    teilung = w + rain;
                }
                if (!L) {
                    off += F.rueckM;
                    continue;
                }
                var mitte = off + w / 2;
                off += teilung;
                // DIE BANK IN IHREN BÖSCHUNGEN (die Hang-Form): längs der Bank je Besitz eine Böschung ihres Bands (`flurBankLaenge`
                // aus `flurBoeschung`, dasselbe Vorbild, an dem `flurMass` sie misst), je zwei getrennt vom Rain (2–3 Furchen); den Rest
                // des Laufs trägt die erste wartende Bank, die in ihm liegt — trägt ihn keine, bleibt er Rain (Gras am Ende der Bank).
                // Bis flur12 wurde ein Lauf, der die eine wartende Länge nicht trug, GANZ zur Bank: die Läufe des Gewanns (um 188 m)
                // lagen als Bänke statt der Böschungen (Median 130 statt 92 m) — die Hang-Bühne ksHang im Median 0,274, schlechtester
                // Ort 0,81 gegen das Band 0,25. Der Streifen des Gewanns ist EIN Stück.
                // DER STREIFEN REICHT BIS AN WEG UND RAIN, AUF JEDER SEITE (flur21): jeder Lauf ≥ `laengeMinM` des Streifens wird Acker (im
                // Gewann des Pflugs ab `parzelleMinM2`, flur22),
                // auch auf der Bank — bis hier nur der längste, wenn kein Weg das Gewann teilte: quert ein fremder Weg, ein Baum, ein
                // Zaun den Streifen, lag der kürzere Teil als Gras (de.wikipedia „Gewann“: der Streifen reicht „von einem Anwandel zum
                // andern“; der Weg ist die Anwand, an der er endet)
                var stuecke = furlong(L.alle, w);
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
                // DIE GEHRE IST EIN KEIL AM STOSS (flur27; flur26 legte sie als Treppe der Bänder an JEDEM Ende): endet der Lauf an
                // einem Weg oder an der Grenze der Gemarkung (der Stoß liegt höchstens eine Streifenbreite hinter dem Ende, `stossAm`),
                // läuft jedes Band des Streifens (`gehre.stufeM` breit) für sich weiter, so weit sein Grund trägt, und die Gehre ist EIN
                // Stück: die Gerade unter den Läufen der Bänder (die kleinsten Quadrate über die Bänder am Stoß, so verschoben, dass sie
                // kein Band überragt) schließt den Streifen schräg — Box und Halbebene (`keil` [ku, kv, kd] im Rahmen des Stücks: drinnen
                // ku·u + kv·v ≤ kd). Am Hang, am Rand des Lands, am Rain eines anderen Gewanns endet der Streifen gerade (dort ist kein
                // Stoß, die Gehre wäre mitten im Feld). Das Band: „corners of the fields which … could not be cut up into the usual acre
                // or half-acre strips, were sometimes divided into tapering strips pointed at one end, and called gores“ (Seebohm, The
                // English Village Community 1883, Kap. I; der Acre 40 × 4 Ruten ≈ 201 × 20 m, die Rute 5,03 m) — EIN spitzes Stück je
                // Streifen und Stoß, nie länger als sein Streifen, nie kürzer als die halbe Anwand. Bis flur27 lag die Gehre als Treppe
                // halber Ruten an jedem Ende (Daetert 1 224 Stücke, auch an Hang und Kreis): im Bild ein Kamm. Die Gehre gehört dem Besitz
                // des Streifens (`gehre` {cx, cz} des Streifens): `flurMass` zählt sie in seine Fläche, Thünen legt sie mit ihm.
                var front = null;
                var schnitte = [];
                for (var fk = 1; fk < fN; fk++) schnitte.push(fT0 + fk * fL);
                var laufEnde = function (t, r) {
                    for (var a = 0; a < L.alle.length; a++) if (L.alle[a][r > 0 ? 1 : 0] === t) return true;
                    return false;
                };
                var gehreBand = function (pu, pv, wj, t, r, grenze, lang) {
                    // der Lauf des Bands ab t in Richtung r bis `grenze`, höchstens `lang`: grob in `schrittM`, dann fein in halbierten
                    // Stücken 8 · 4 · 2 · 1 m (`kopfM`) — vier Fragen statt neun bis an die Anwand
                    var e = t,
                        weit = function (sl) {
                            var n2 = e + r * sl;
                            if ((r > 0 ? n2 > grenze : n2 < grenze) || Math.abs(n2 - t) > lang) return false;
                            if (!schrittIn(pu, pv, wj, e + (r * sl) / 2, sl)) return false;
                            e = n2;
                            return true;
                        };
                    while (weit(F.schrittM));
                    for (var sl = 8 * F.kopfM; sl >= F.kopfM; sl /= 2) weit(sl);
                    return e;
                };
                // DER STOSS hinter dem Lauf des Bands (Mitte mj, Ende e, Richtung r): ein Weg der Gemarkung (seine Zellen) oder die Grenze
                // (Mittelsenkrechte, Reich eines Weilers) höchstens `bisM` hinter dem Ende
                var stossProbe = { cx: 0, cz: 0, phi: 0, ex: 0.5, ez: 0.5 };
                var stossAm = function (mj, e, r, bisM) {
                    for (var d = 0.5; d <= bisM; d += 1) {
                        var su = mj * nu + (e + r * d) * ru,
                            sv = mj * nv + (e + r * d) * rv,
                            ci = Math.floor((su - g0) / Z),
                            cj = Math.floor((sv - g0) / Z);
                        if (ci >= 0 && cj >= 0 && ci < gN && cj < gN && wegZ[ci * gN + cj]) return true;
                        var Ps = welt(su, sv);
                        stossProbe.cx = Ps.x;
                        stossProbe.cz = Ps.z;
                        if (!gemarkung(stossProbe)) return true;
                    }
                    return false;
                };
                // DER KEIL STEHT FREI: das Vieleck (das Rechteck [−w/2, w/2] × [t, Ende], geschnitten an r·(T − α − β·x) ≤ 0) hält von
                // jedem Hindernis der Eimer (Weg, Zaun, Brunnen, Stand, Hof-Baum: Halbbreite + `freiM`) seinen Abstand — die Bänder
                // allein prüfen nur ihre Rechtecke, die Gerade über sie schnitt am Stern 6 von 118 Keilen in den Weg (4 Orte)
                var keilFrei = function (mi, wk, t, al, be, r) {
                    var tA = al + r * Math.abs(be) * (wk / 2),
                        R = [[-wk / 2, t], [wk / 2, t], [wk / 2, tA], [-wk / 2, tA]], // prettier-ignore
                        V = [];
                    for (var i = 0; i < 4; i++) {
                        var p = R[i], n = R[(i + 1) % 4], a = r * (p[1] - al - be * p[0]), b = r * (n[1] - al - be * n[0]); // prettier-ignore
                        if (a <= 0) V.push(welt((mi + p[0]) * nu + p[1] * ru, (mi + p[0]) * nv + p[1] * rv));
                        if (a <= 0 !== b <= 0) {
                            var k = a / (a - b), x = p[0] + (n[0] - p[0]) * k, y = p[1] + (n[1] - p[1]) * k; // prettier-ignore
                            V.push(welt((mi + x) * nu + y * ru, (mi + x) * nv + y * rv));
                        }
                    }
                    var x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; // prettier-ignore
                    for (var q = 0; q < V.length; q++) (x0 = Math.min(x0, V[q].x)), (x1 = Math.max(x1, V[q].x)), (z0 = Math.min(z0, V[q].z)), (z1 = Math.max(z1, V[q].z)); // prettier-ignore
                    for (var i2 = Math.floor((x0 - rMax) / F.eimerM); i2 <= Math.floor((x1 + rMax) / F.eimerM); i2++)
                        for (var j2 = Math.floor((z0 - rMax) / F.eimerM); j2 <= Math.floor((z1 + rMax) / F.eimerM); j2++) {
                            var Le = eimer.get(i2 * 65536 + j2);
                            if (Le) for (var k2 = 0; k2 < Le.length; k2 += 3) if (punktVieleck(Le[k2], Le[k2 + 1], V) < Le[k2 + 2]) return false; // prettier-ignore
                        }
                    return true;
                };
                for (var sq = 0; sq < stuecke.length; sq++) {
                    var ta = stuecke[sq][0],
                        tb = stuecke[sq][1],
                        M = welt(L.pu + ((ta + tb) / 2) * ru, L.pv + ((ta + tb) / 2) * rv);
                    var parz ={ cx: r6(M.x), cz: r6(M.z), phi: r6(phi), ex: r6((tb - ta) / 2), ez: r6(w / 2) };
                    var wi = ((Math.atan2(M.z, M.x) - th) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
                    parz.zelge = Math.min(F.zelgen - 1, Math.floor((wi / (2 * Math.PI)) * F.zelgen));
                    if (rain) parz.rainM = r6(rain);
                    if (terr) parz.terrasse = { bankM: r6(w), stufeM: r6((gB * 100 * w) / (100 - gB * 100 * T.U)), hang: r6(gB) };
                    kandidaten.push(parz);
                    if (terr) continue;
                    var kB = Math.max(2, Math.round(w / F.gehre.stufeM)),
                        wj = w / kB,
                        weiter = sq + 1 < stuecke.length ? stuecke[sq + 1][0] : Infinity,
                        gl = [];
                    // die Gehre des Stücks davor reicht in die Lücke so weit wie ihr weitestes Band — die Gehre dieses Stücks beginnt
                    // erst dahinter (zwei Besitze greifen nie ineinander, ohne Rain)
                    var vorne = front ? Math.max.apply(null, front) : -Infinity;
                    if (!front) front = new Float64Array(kB).fill(-Infinity);
                    var reicht = new Float64Array(kB).fill(tb);
                    for (var r = -1; r <= 1; r += 2) {
                        var t = r < 0 ? ta : tb;
                        if (!laufEnde(t, r)) continue;
                        var ej = [],
                            xj = [],
                            stoss = [];
                        for (var j = 0; j < kB; j++) {
                            var mj = mitte - w / 2 + (j + 0.5) * wj,
                                gA = sehne(mj - wj / 2),
                                gZ = sehne(mj + wj / 2),
                                lo = Math.max(gA[0], gZ[0], vorne),
                                hi = Math.min(gA[1], gZ[1], weiter);
                            for (var sk = 0; sk < schnitte.length; sk++) {
                                if (schnitte[sk] <= ta) lo = Math.max(lo, schnitte[sk] + F.anwandM / 2);
                                if (schnitte[sk] >= tb) hi = Math.min(hi, schnitte[sk] - F.anwandM / 2);
                            }
                            ej.push(gehreBand(mj * nu, mj * nv, wj, t, r, r < 0 ? lo : hi, tb - ta));
                            xj.push(mj - mitte);
                        }
                        // die Gerade t = α + β·x über die Bänder: β aus den kleinsten Quadraten, α durch die Ecke, die ihr Band begrenzt
                        // (das Band endet, wo seine dem Stoß nächste Ecke ihn erreicht — die Gerade des Stoßes läuft durch diese Ecken;
                        // die engste zählt)
                        var sx = 0, sy = 0, sxx = 0, sxy = 0; // prettier-ignore
                        for (var q2 = 0; q2 < kB; q2++) (sx += xj[q2]), (sy += ej[q2]), (sxx += xj[q2] * xj[q2]), (sxy += xj[q2] * ej[q2]);
                        var nen = kB * sxx - sx * sx,
                            beta = nen > 1e-9 ? (kB * sxy - sx * sy) / nen : 0,
                            alpha = r > 0 ? Infinity : -Infinity;
                        for (var q3 = 0; q3 < kB; q3++) {
                            var am = ej[q3] - beta * xj[q3] + r * Math.abs(beta) * (wj / 2);
                            alpha = r > 0 ? Math.min(alpha, am) : Math.max(alpha, am);
                        }
                        // der Keil als Ganzes steht frei von Weg, Haus und Zaun (`keilFrei`, dieselben Hindernisse wie `frei`): die
                        // Gerade weicht um je einen Meter zum Streifen zurück, bis er frei steht
                        var tAus = alpha + r * Math.abs(beta) * (w / 2);
                        while (r * (tAus - t) >= F.gehre.stufeM / 2 && !keilFrei(mitte, w, t, alpha, beta, r)) (alpha -= r), (tAus -= r);
                        if (r * (tAus - t) < F.gehre.stufeM / 2) continue;
                        // der Stoß: die Bänder an der weiten Seite des Keils enden an Weg oder Grenze (mindestens die Hälfte der Bänder)
                        var amStoss = 0;
                        for (var q4 = 0; q4 < kB; q4++) if (stossAm(mitte + xj[q4], ej[q4], r, w)) amStoss++;
                        if (2 * amStoss < kB) continue;
                        var t0g = Math.min(t, tAus),
                            t1g = Math.max(t, tAus),
                            tc = (t0g + t1g) / 2,
                            Ng = Math.hypot(1, beta),
                            Mg = welt(mitte * nu + tc * ru, mitte * nv + tc * rv);
                        // drinnen: r·(t − α − β·x) ≤ 0 mit t = u + tc, x = v (die Mitte des Stücks liegt auf der Mitte des Streifens)
                        var gs = { cx: r6(Mg.x), cz: r6(Mg.z), phi: parz.phi, ex: r6((t1g - t0g) / 2), ez: r6(w / 2), zelge: parz.zelge, gehre: { cx: parz.cx, cz: parz.cz }, keil: [r6(r / Ng), r6((-r * beta) / Ng), r6((r * (alpha - tc)) / Ng)] }; // prettier-ignore
                        if (!flurGehreStoss(gs, w, stossWeg, stossGrenze)) continue; // die Bänder sahen den Stoß in der Zelle, das Stück trägt ihn nicht
                        gl.push(gs);
                        if (r > 0) for (var q5 = 0; q5 < kB; q5++) reicht[q5] = Math.max(tb, alpha + beta * xj[q5] + Math.abs(beta) * (wj / 2));
                    }
                    for (var q6 = 0; q6 < kB; q6++) front[q6] = Math.max(front[q6], reicht[q6]);
                    if (gl.length) gehrenVon.set(parz, gl);
                    var losM2 = 4 * parz.ex * parz.ez;
                    for (var q7 = 0; q7 < gl.length; q7++) losM2 += flurStueckM2(gl[q7]);
                    losLegen(losM2);
                }
            }
        }
        mass.flaecheM2 = r6(summe);
        // DER ANTEIL DER GEMARKUNG UNTER DEM PFLUG (flur21): die Fläche der Flur am Land des Orts — das Gesetz begrenzt ihn auf
        // `anteilAcker` (Domesday 1086: 35 %)
        mass.pflugAnteil = r6(summe / landM2);
        mass.terrasseM2 = r6(mass.terrasseM2);
        mass.rainM2 = r6(mass.rainM2);
        mass.gehreM2 = r6(mass.gehreM2);
        mass.randM = r6(mass.randM);
        mass.hoehen = Hm.size + hN;
        // das Maß der Feldgrößen an der Form der Flur (`flurMass`: die Gewannflur an der Parzelle des Vorbilds, die Hang-Flur an
        // den Böschungen ihres Inventars)
        var fm = flurMass(parzellen);
        mass.form = fm.form;
        mass.ks = r6(fm.ks);
        mass.ksGewann = r6(fm.ksGewann);
        mass.ksHang = r6(fm.ksHang);
        // DIE LÜCKE AM WEG IM PLAN (flur23, `flurWegLuecke`): je Seite eines Wegs der Gemarkung (eigene und fremde), deren Land 6 m
        // neben dem Rand den Pflug trägt — im Land des Orts, außer Mauer, Hülle, Weiler und Nässe, flach genug —, der Abstand bis
        // zum ersten Streifen. Soll: die halbe Anwand (`anwandM` / 2 = 4 m). Leser: der Plan (`plan.flur.wegLuecke`) an der Welt.
        var probe = { cx: 0, cz: 0, phi: 0, ex: 0.5, ez: 0.5 };
        var lu = flurWegLuecke(parzellen, [].concat(plan.roads || [], plan.feldwege || [], fremd), function (x, z) {
            probe.cx = x;
            probe.cz = z;
            if (Math.hypot(x, z) > rLand || !gemarkung(probe) || (mauerR && Math.hypot(x, z) < mauerR) || !huelleFern(probe, grenzM)) return false; // prettier-ignore
            return !nass(ox + x, oz + z) && gefaelle(x, z) <= hangAcker;
        }, 60);
        mass.wegLuecke = { seiten: lu.seiten, p50: lu.p50, p90: lu.p90 };
        // DER KEIL AM WEG (flur26, `flurKeil`): wie viele Streifen ein schräger Weg ohne Gehre zerschneidet (Soll 0), die Gehren je
        // 100 m Weg-Rand mit Acker und das Gras der Zwickel; die Gehren ohne Weg und Grenze (Soll 0) und der Sägezahn der Kante am
        // Weg (Soll ≤ 1 je 100 m, flur27) an der Grenze der Gemarkung. Leser: der Plan (`plan.flur.keil`), das Studio der Flur.
        mass.keil = flurKeil(parzellen, [].concat(plan.roads || [], plan.feldwege || [], fremd), 0, { ebenen: nachbarn, kreise: enklaven });
        return { parzellen: parzellen, mass: mass };
    }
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
            for (var a = 0; a < A.length; a++) if (flurImStueck(A[a], x, z)) return true;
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
    // DER KEIL AM WEG (flur26, rein, der Kennwert der Gehre): je Ende eines Streifens des Pflugs (`felder` plan-lokal, ohne Bank und
    // Gehre) je Band der Gehre (`gehre.stufeM`) der Lauf ab dem Ende längs des Streifens bis an den Rand eines Wegs `wege` [{w, pts}]
    // (≤ `bisM`, Vorgabe 40 m) — Meter für Meter, Acker (der Streifen samt Gehre, jeder Acker) oder Gras. Ein Ende liegt AM WEG, wenn
    // jedes Band den Weg erreicht und eines bis auf die Anwand (`anwandM`) im Acker; es ist SCHRÄG, wenn der Weg zwischen den Bändern
    // um mehr als eine Rute (5,03 m, Seebohm 1883) weiter weg liegt. → { kanteM (die Meter Weg-Rand mit Acker bis zur Anwand, je
    // Seite), enden, schraeg, keile (schräge Enden mit Gehre), ohneKeil (schräge Enden ohne Gehre: der Weg zerschneidet den
    // Streifen, Soll 0), ohneKeilAnteil, keileJe100m, zwickelM2 (Gras zwischen Streifen-Ende und Weg jenseits der halben Anwand an
    // den Enden am Weg), zwickelJe100m,
    //   gehren, gehrenOhneStoss (flur27: die Gehren, hinter deren äußerer Kante binnen einer Breite ihres Streifens kein Weg und keine
    //            Grenze `grenzen` {ebenen [nx, nz, d, …] (draußen x·nx + z·nz > d), kreise [x, z, r, …] (draußen im Kreis)} liegt — die
    //            Gehre mitten im Feld, Soll 0),
    //   saegeJe100m (flur27, DER SÄGEZAHN: je Seite eines Wegs, Meter für Meter, der Abstand vom Rand bis zum ersten Acker —
    //            das Kleinste über ±1 m längs, so schließt sich der Rain von 2–3 Furchen; quert der Strahl zuerst einen anderen Weg,
    //            liegt dort keine Kante dieses Wegs —, und auf jedem Saum mit Acker bis
    //            `anwandM` + `breiteMaxM` die Wechsel der Richtung dieser Kante über eine halbe Rute (`gehre.stufeM`): EIN Keil je
    //            Stoß hält die Kante ruhig, die Treppe der Bänder und der gerade Kopf am schrägen Weg sind Zähne; je 100 m Saum, Soll ≤ 1),
    //   saumM, zaehne [x, z, …] (die Stellen der Wechsel) }. Leser: `flurPlan` (`mass.keil`), das Studio der Flur.
    function flurKeil(felder, wege, bisM, grenzen) {
        var F = FLUR_GESETZ,
            B = bisM || 40,
            rute = 2 * F.gehre.stufeM,
            E = new Map();
        var r6 = function (v) {
            return Math.round(v * 1e6) / 1e6;
        };
        var eimer = function (M, x0, z0, x1, z1, v) {
            for (var i = Math.floor(x0 / 20); i <= Math.floor(x1 / 20); i++)
                for (var j = Math.floor(z0 / 20); j <= Math.floor(z1 / 20); j++) {
                    var k = i * 65536 + j;
                    if (!M.has(k)) M.set(k, []);
                    M.get(k).push(v);
                }
        };
        (felder || []).forEach(function (f) {
            var r = Math.hypot(f.ex, f.ez);
            eimer(E, f.cx - r, f.cz - r, f.cx + r, f.cz + r, f);
        });
        var acker = function (x, z) {
            var A = E.get(Math.floor(x / 20) * 65536 + Math.floor(z / 20)) || [];
            for (var a = 0; a < A.length; a++) if (flurImStueck(A[a], x, z)) return true;
            return false;
        };
        var weg = flurWegProbe(wege);
        var aus = { kanteM: 0, enden: 0, schraeg: 0, keile: 0, ohneKeil: 0, zwickelM2: 0 };
        // die Gehren je Streifen und Seite (am Mittelpunkt des Streifens, wie `flurMass`)
        var gehren = new Map();
        (felder || []).forEach(function (g) {
            if (!g.gehre) return;
            var k = g.gehre.cx + "," + g.gehre.cz;
            if (!gehren.has(k)) gehren.set(k, []);
            gehren.get(k).push(g);
        });
        (felder || []).forEach(function (f) {
            if (f.gehre || f.terrasse) return;
            var c = Math.cos(f.phi),
                s = Math.sin(f.phi),
                nB = Math.max(2, Math.round((2 * f.ez) / F.gehre.stufeM)),
                G = gehren.get(f.cx + "," + f.cz) || [];
            for (var sg = -1; sg <= 1; sg += 2) {
                var dMin = Infinity,
                    dMax = -Infinity,
                    gMin = Infinity,
                    zw = 0,
                    alle = true;
                for (var b = 0; b < nB && alle; b++) {
                    var v = -f.ez + ((b + 0.5) * 2 * f.ez) / nB,
                        d = 0,
                        gras = 0;
                    for (; d < B; d += 1) {
                        var u = sg * (f.ex + d + 0.5),
                            x = f.cx + u * c + v * s,
                            z = f.cz - u * s + v * c;
                        if (weg(x, z)) break;
                        if (!acker(x, z)) gras += 1;
                    }
                    if (d >= B) alle = false;
                    dMin = Math.min(dMin, d);
                    dMax = Math.max(dMax, d);
                    gMin = Math.min(gMin, gras);
                    zw += Math.max(0, gras - F.anwandM / 2) * ((2 * f.ez) / nB);
                }
                if (!alle || gMin > F.anwandM) continue;
                aus.enden++;
                aus.zwickelM2 += zw;
                if (dMax - dMin < rute) continue;
                aus.schraeg++;
                var mitKeil = G.some(function (g) {
                    return sg * ((g.cx - f.cx) * c - (g.cz - f.cz) * s) > f.ex;
                });
                if (mitKeil) aus.keile++;
                else aus.ohneKeil++;
            }
        });
        // die Kante: je Meter eines Wegs und Seite ein Acker zwischen dem Rand und der Anwand
        (wege || []).forEach(function (w) {
            var P = w.pts || [],
                h = (w.w || 3) / 2;
            for (var i = 0; i + 1 < P.length; i++) {
                var ux = P[i + 1].x - P[i].x,
                    uz = P[i + 1].z - P[i].z,
                    l = Math.hypot(ux, uz);
                if (!(l > 1e-6)) continue;
                for (var t = 0.5; t < l; t += 1)
                    for (var sg2 = -1; sg2 <= 1; sg2 += 2) {
                        var nx = (-uz / l) * sg2,
                            nz = (ux / l) * sg2;
                        for (var e = h + 1; e <= h + F.anwandM + 1; e += 2)
                            if (acker(P[i].x + (ux * t) / l + nx * e, P[i].z + (uz * t) / l + nz * e)) {
                                aus.kanteM += 1;
                                break;
                            }
                    }
            }
        });
        aus.ohneKeilAnteil = aus.schraeg ? r6(aus.ohneKeil / aus.schraeg) : 0;
        aus.keileJe100m = aus.kanteM ? r6((100 * aus.keile) / aus.kanteM) : 0;
        aus.zwickelJe100m = aus.kanteM ? r6((100 * aus.zwickelM2) / aus.kanteM) : 0;
        aus.zwickelM2 = r6(aus.zwickelM2);
        // DIE GEHRE AM STOSS (`flurGehreStoss`, dasselbe Urteil, mit dem der Plan sie legt): trifft keine ihrer drei Linien einen Weg
        // oder die Grenze, steht die Gehre mitten im Feld
        var draussen = flurGrenzProbe(grenzen);
        var streifen = new Map();
        (felder || []).forEach(function (f) {
            if (!f.gehre && !f.terrasse) streifen.set(f.cx + "," + f.cz, f);
        });
        aus.gehren = 0;
        aus.gehrenOhneStoss = 0;
        (felder || []).forEach(function (g) {
            if (!g.gehre) return;
            aus.gehren++;
            var own = streifen.get(g.gehre.cx + "," + g.gehre.cz);
            if (!flurGehreStoss(g, 2 * (own ? own.ez : g.ez), weg, draussen)) aus.gehrenOhneStoss++;
        });
        // DER SÄGEZAHN: je Weg und Seite die Kante d(t) im Meter, ihre Wechsel über eine halbe Rute auf jedem Saum mit Acker
        var bisS = F.anwandM + F.breiteMaxM,
            zahn = F.gehre.stufeM / 2,
            wechsel = 0,
            saum = 0,
            zaehne = [];
        (wege || []).forEach(function (w) {
            var P = w.pts || [],
                h = (w.w || 3) / 2;
            for (var sg3 = -1; sg3 <= 1; sg3 += 2) {
                var Dl = [],
                    Dx = [];
                for (var i = 0; i + 1 < P.length; i++) {
                    var ux = P[i + 1].x - P[i].x,
                        uz = P[i + 1].z - P[i].z,
                        l = Math.hypot(ux, uz);
                    if (!(l > 1e-6)) continue;
                    var nx = (-uz / l) * sg3,
                        nz = (ux / l) * sg3;
                    for (var t = 0.5; t < l; t += 1) {
                        var dm = bisS;
                        for (var o = -1; o <= 1; o++) {
                            var tt = Math.max(0, Math.min(l, t + o)),
                                x0 = P[i].x + (ux * tt) / l,
                                z0 = P[i].z + (uz * tt) / l;
                            // die Kante am Weg ist die, die IHM zugewandt liegt: quert der Strahl vorher einen anderen Weg, ist dort keine
                            for (var e = 0.5; e < dm; e += 0.5) {
                                if (acker(x0 + nx * (h + e), z0 + nz * (h + e))) {
                                    dm = e;
                                    break;
                                }
                                if (e > 1 && weg(x0 + nx * (h + e), z0 + nz * (h + e))) break;
                            }
                        }
                        Dl.push(dm);
                        Dx.push(P[i].x + (ux * t) / l + nx * (h + dm), P[i].z + (uz * t) / l + nz * (h + dm));
                    }
                }
                // die Säume: Folgen mit Acker bis bisS; je Saum die Wechsel der Richtung (Hysterese eine halbe Rute)
                var richt = 0,
                    ext = 0,
                    lo = 0,
                    hi = 0;
                for (var q = 0; q < Dl.length; q++) {
                    var dq = Dl[q];
                    if (dq >= bisS) continue;
                    saum++;
                    if (q === 0 || Dl[q - 1] >= bisS) {
                        richt = 0;
                        lo = hi = ext = dq;
                    } else if (!richt) {
                        lo = Math.min(lo, dq);
                        hi = Math.max(hi, dq);
                        if (dq - lo >= zahn) (richt = 1), (ext = dq);
                        else if (hi - dq >= zahn) (richt = -1), (ext = dq);
                    } else if (richt * (dq - ext) > 0) ext = dq;
                    else if (richt * (ext - dq) >= zahn) {
                        wechsel++;
                        zaehne.push(r6(Dx[2 * q]), r6(Dx[2 * q + 1]));
                        richt = -richt;
                        ext = dq;
                    }
                }
            }
        });
        aus.saumM = saum;
        aus.saegeWechsel = wechsel;
        aus.zaehne = zaehne;
        aus.saegeJe100m = saum ? r6((100 * wechsel) / saum) : 0;
        return aus;
    }
    // DER ACKER STEHT DEM WEG IM WEG (flur13, rein): die Parzellen `felder` eines Orts (`flurPlan`, plan-lokal) als gedrehte Boxen
    // {cx, cz, phi, ex, ez} um (dx, dz) verschoben und um `halbM` (die halbe Breite des Wegs) gewachsen — nur die, die das Raster
    // `r` {x0, z0, d, n} berühren. Der Feldweg zwischen den Orten (fachwerk `wegZwischen`) läuft so auf der Anwand, nie quer durch
    // die Streifen. Leser: der Wirt (`_wegenetzLegen`).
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
        flurStreifenZelge: flurStreifenZelge,
        flurLos: flurLos,
        GARTEN_GESETZ: GARTEN_GESETZ,
        gartenKlima: gartenKlima,
        flurImStueck: flurImStueck,
        flurStueckM2: flurStueckM2,
        flurFurche: flurFurche,
        flurAckerTon: flurAckerTon,
        flurDeckeReihe: flurDeckeReihe,
        flurAn: flurAn,
        flurMass: flurMass,
        flurGemarkung: flurGemarkung,
        flurPlan: flurPlan,
        flurSperren: flurSperren,
        flurWegLuecke: flurWegLuecke,
        flurKeil: flurKeil,
        flurErdbau: flurErdbau,
        flurArbeit: flurArbeit,
        VERSION: VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
