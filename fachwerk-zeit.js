// AnazhRealm — fachwerk-zeit.js: die Zeit (Region und Tracht, Epochen, Technik der Zeit, Leuchte der Zeit) — eine Familie von fachwerk-core.js (dort der Namensraum und die Naht der
// Familien). Wörtlich umgezogen aus fachwerk-core.js (REGION_HIST … leuchteDesPlans; scripts/kern-umzug.cjs --naht):
// kein Name ist geändert — was sie vom Buch und den anderen Familien liest, bindet die Naht. Lädt VOR fachwerk-core.js (Manifest `scripts`).
(function (root) {
    "use strict";
    // DIE NAHT DER FAMILIEN (fachwerk-core.js schließt sie): die Namen des Buchs und der anderen Familien, gebunden beim Laden und noch
    // einmal, wenn fachwerk-core.js als letzte Datei steht.
    const N = root.__fachwerkNaht || (root.__fachwerkNaht = { binde: [] });
    let KULTUR, bauRezept, zeitachse;
    const binde = () => {
        ({ KULTUR, bauRezept, zeitachse } = N);
    };
    binde();
    N.binde.push(binde);
    // der Zugriff beim Namen, kopiert aus fachwerk-core.js (er liest den globalen Namen je Ruf, auch beim Laden)
    function samenKern() {
        var S = root.__samenCore;
        if (!S) throw new Error("fachwerk-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        return S;
    }
    // der Zugriff beim Namen, kopiert aus fachwerk-core.js (er liest den globalen Namen je Ruf, auch beim Laden)
    function stadtKern() {
        var S = root.__stadtCore;
        if (!S) throw new Error("fachwerk-core: der Stadt-Kern fehlt (stadt-core.js lädt vor fachwerk-core.js)");
        return S;
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  DIE DORF-QUELLE (W-A5b, N5.7 settlement) — byte-treu aus der Lab-Shell
    //  verschoben (worlds/fachwerk/index.html, Marker DORF-QUELLE-START/ENDE;
    //  sha256-Paritäts-Beleg im Wellen-Bericht). REIN: kein DOM, kein THREE —
    //  DORF (Region·Epoche·Rollen·Jahresringe) · dorfLayout (Straßengraph ·
    //  SAT-Parzellen · Mauer/Fluss/Laternen) · lodPlan · PROXYHAUS · die
    //  OBB-Fundamentalgesetze. Die Shell LIEST diese eine Quelle (Aliasse),
    //  exportSettlement (unten) exportiert sie als reine Slot-DATEN an den
    //  Host (das exportDrive-Muster, N6.2). LOD1SKIP wanderte als Teil des
    //  Blocks mit (ruhende Saat, 0 Leser — der Kopf-Kommentar oben gilt).
    // ═══════════════════════════════════════════════════════════════════════
    // ════════════ DORF v2 — GEWACHSEN, nicht platziert ════════════
    // GRÜNDUNGS-GESETZ: Siedlung entsteht an einem GRUND (Brunnen/Kreuzung/Anger/Markt).
    // REGION-GESETZ: ein Ort = eine Region; ihre Kulturen lösen sich über die HISTORIE ab (Zeitbänder).
    // ZEIT-GESETZ: jedes Gebäude trägt ein Baujahr; Kern=alt, Rand=jung — der Gradient EMERGIERT aus dem Wachstum.
    // WOHLSTANDS-GESETZ: Nähe zum Kern = Wohlstand → Breite/Geschosse/Balkon. SONDERBAU-GESETZ: ab Schwellen
    // weiß das Dorf, was es braucht (Kirche·Gasthaus·Schmiede·Brunnen). HOF-GESETZ: Agrarparzellen tragen Scheunen.
    // DIE ZEILEN NENNEN IHRE UNTER-EPOCHE (B12 platz2 9.12., zweiter Lauf): das Jahr jeder Zeile ist das der Unter-Epoche in der
    // Region (samen-core ZEIT_GESETZ.phasen, `zeitTafel`) — bis hier trug die Tafel eigene Jahre, dieselben, die jetzt das Gesetz trägt
    // (bit-gleich); die erste Zeile gilt von Anfang an (`steinzeit`).
    // prettier-ignore
    const REGION_HIST=samenKern().zeitTafel({
  mitteleuropa:[['steinzeit',['mittelalterlich']],['spaetmittelalter',['mittelalterlich','tudor','alemannisch','fraenkisch']],['renaissance',['alemannisch','fraenkisch','niedersaechsisch','tudor']],['barock',['barock','renaissance','franzoesisch']],['klassizismus',['hanseatisch','georgian','viktorianisch','hollaendisch']],['jahrhundertwende',['modern']],['spaetmoderne',['modern','volle_moderne']]],
  alpin:       [['steinzeit',['holzhuette']],['spaetmittelalter',['holzhuette','russisch']],['renaissance',['alpenchalet','schwarzwald']],['klassizismus',['schwarzwald','alpenchalet','skandinavisch']],['zwischenkrieg',['modern']]],
  mediterran:  [['steinzeit',['griechisch','roemisch']],['fruehmittelalter',['provenzalisch','italienisch']],['renaissance',['italienisch','spanisch','provenzalisch']],['barock',['barock','andalusisch','spanisch']],['jahrhundertwende',['modern']]],
  nordisch:    [['steinzeit',['russisch','norwegisch']],['renaissance',['skandinavisch','norwegisch']],['gruenderzeit',['skandinavisch','modern']],['nachkrieg',['modern']]],
  fernost:     [['steinzeit',['japanisch','chinesisch']],['jahrhundertwende',['japanisch','chinesisch','modern']],['nachkrieg',['modern','volle_moderne']]],
  antik:       [['steinzeit',['griechisch','roemisch']],['kaiserzeit',['roemisch','griechisch']]],
},0);
    // DIE TRACHT DER REGION IM JAHR (siedlung.K4, `trachtBei`): je Region die Zeilen ab ihrem Jahr — der Schnitt (top · bottom ·
    // shoes, die Wahlen des Mensch-Gesetzes koerper-core `kleidZonen`), `warm` (die Lage, die die Kälte dazu nimmt, koerper
    // `trachtDesTags`; ohne: der Schnitt trägt sich selbst), die Farben (`CLOTH_COLORS`) mit ihrem `anteil` (koerper `trachtFarbe`: der
    // Wurf des Bewohners fällt in sie, nie frei über die Palette; ohne anteil gleich) und das Leder der Schuhe (`schuhe`). Der Export trägt sie als `kleidung`, der Leser ist der Wirt (`_bewohnerGestalten`). Bis leib-ruhe-1 12 hing sie an
    // der Epoche (EPOCHEN): eine Region ohne Epoche (nordisch) las die Achse aller — Fresnid, nordisch 904, trug die Tracht der
    // Antike (Poncho, kurze Hose, barfuß), und jede Epoche trug im Sommer das T-Shirt.
    // prettier-ignore
    const TRACHT=samenKern().zeitTafel({
  // die Tunika bis ans Knie, Hose oder Beinlinge, der Wendeschuh aus Leder, in der Kälte der Umhang aus Wolle darüber (`warm`: umhang):
  // Wikingerzeit (Hurstwic, „Clothing in the Viking Age“; Haithabu-Funde)
  // und Frühmittelalter; das Wams mit langem Ärmel über der Hose, Stiefel ab dem 16. Jh.; der Anzug ab 1900; die Jeans ab 1965
  // DIE FARBE DER WIKINGERZEIT: von 220 Textil-Proben (Dublin, Jorvík, 19 Fundorte in Norwegen und Dänemark) trugen 90 einen
  // Farbstoff, 41 % (Walton, nach Priest-Dorman „Blue Ribbon: Viking Age Dyes“) — die Mehrheit 59 % ist die Wolle des Schafs, meist
  // dunkel (Braun vor Grau vor Weiß, ANGENOMMEN in der Teilung); gefärbt in Skandinavien vor allem Blau und Grün (Waid, Waid über
  // Gelb), Rot (Krapp) seltener; Wau nur an eingeführter Seide, nie an Wolle — kein Gelb
  // DIE HOSE VOR DER JEANS IST WOLLE (`hose`, koerper KLEID.hose): bis bewohner9 trug jedes Bein jeder Epoche Denim, und die Frau der
  // Neuzeit trug Hose — sie trägt das Kleid (`frau`) bis zum Anzug, die warme Lage ist der Mantel (`mantel`).
  // DER ANZUG (ab 1900 bis 1965): Sakko, Stoffhose, Halbschuh aus Leder, die Frau im Kleid, dessen Saum L-85 (1942) auf 43 cm über
  // dem Boden setzte und der New Look (1947) senkte (koerper KLEID.rock). Die Farben des Anzugs: der Verband der Konfektion der USA
  // (Clothing Manufacturers' Association, Herbst 1961) reiht Oliv, Schwarz, Anthrazit, Navy, Blau, Mittelgrau, Braun; in den späten
  // 1950ern war Anthrazit-Flanell der Spitzenreiter (FIT, „Ivy Style“) — die Teilung ANGENOMMEN in dieser Reihe, Anthrazit vorn.
  // Das Kleid der Frau trägt eigene Farben (`frauFarben`, `frauAnteil`, ANGENOMMEN): in der Farbe des Anzugs las jede zweite Frau
  // in der Reihe der Tracht als Zwilling der anderen (zwölf nebeneinander, 50 Reihen: 68 Zwillings-Paare von 3 300).
  // Bis bewohner9 trug ab 1930 jeder das T-Shirt über der Jeans im Turnschuh: Daetert (1949) las wie eine Straße von heute.
  nordisch:    [{ab:'steinzeit', top:'tunika',  frau:'kleid', warm:'umhang', bottom:'hose', shoes:'wendeschuh', farben:['schafbraun','schafgrau','natur','waid','waidgruen','krapp'], anteil:[24,21,14,18,11,12], schuhe:['leder','lederdunkel']},
                {ab:'renaissance',      top:'pullover',frau:'kleid', warm:'mantel', bottom:'hose', shoes:'boot',       farben:['grey','navy','black','white','burgundy'], schuhe:['leder','lederdunkel','black']},
                {ab:'jahrhundertwende',      top:'sakko',   frau:'rock',  warm:'mantel', bottom:'hose', shoes:'halbschuh',  farben:['charcoal','navy','grey','schafbraun','black','olive','burgundy'], anteil:[22,18,18,14,12,8,8], schuhe:['black','lederdunkel','leder']},
                {ab:'spaetmoderne',      top:'tshirt',  warm:'pullover', bottom:'pants', shoes:'sneaker', farben:['navy','blue','grey','white','charcoal','red']}],
  // (die Farben vor 1500 je Region wie im Norden die Wolle des Schafs als Mehrheit, die Pflanzenfarben der Region gedämpft — die
  // Teilung ANGENOMMEN, die Zahl des Nordens als Anker: 59 % ungefärbt)
  mitteleuropa:[{ab:'steinzeit', top:'tunika',  frau:'kleid', warm:'umhang', bottom:'hose', shoes:'wendeschuh', farben:['schafbraun','schafgrau','natur','krapp','waid','wau'], anteil:[22,19,18,17,14,10], schuhe:['leder','lederdunkel']},
                {ab:'renaissance',      top:'pullover',frau:'kleid', warm:'mantel', bottom:'hose', shoes:'boot',       farben:['black','navy','burgundy','sand','white'], schuhe:['leder','lederdunkel','black']},
                {ab:'barock',      top:'pullover',frau:'kleid', warm:'mantel', bottom:'hose', shoes:'boot',       farben:['burgundy','navy','red','mustard','white'], schuhe:['leder','lederdunkel','black']},
                {ab:'klassizismus',      top:'pullover',frau:'kleid', warm:'mantel', bottom:'hose', shoes:'boot',       farben:['black','charcoal','grey','navy','white'], schuhe:['leder','lederdunkel','black']},
                {ab:'jahrhundertwende',      top:'sakko',   frau:'rock',  warm:'mantel', bottom:'hose', shoes:'halbschuh',  farben:['charcoal','grey','navy','schafbraun','black','olive','sand','burgundy'], anteil:[22,18,16,14,10,8,6,6], frauFarben:['navy','burgundy','green','schafbraun','blue','grey','red','mustard','sand','teal'], frauAnteil:[16,14,12,12,10,10,8,6,6,6], schuhe:['black','lederdunkel','leder']},
                {ab:'spaetmoderne',      top:'tshirt',  warm:'pullover', bottom:'pants', shoes:'sneaker', farben:['navy','blue','grey','white','charcoal','teal','red','black']}],
  // die Lederhose der Alpen ab dem 16. Jh. (kurz, mit Stiefel)
  alpin:       [{ab:'steinzeit', top:'tunika',  frau:'kleid', warm:'umhang', bottom:'hose', shoes:'wendeschuh', farben:['schafbraun','schafgrau','natur','waidgruen','krapp'], anteil:[25,20,14,22,19], schuhe:['leder','lederdunkel']},
                {ab:'renaissance',      top:'pullover',frau:'kleid', warm:'mantel', bottom:'shorts',shoes:'boot',       farben:['green','olive','grey','white','red'], schuhe:['leder','lederdunkel','black']},
                {ab:'jahrhundertwende',      top:'sakko',   frau:'rock',  warm:'mantel', bottom:'hose', shoes:'halbschuh',  farben:['charcoal','olive','grey','green','schafbraun','navy'], anteil:[20,18,18,16,16,12], schuhe:['black','lederdunkel','leder']},
                {ab:'spaetmoderne',      top:'tshirt',  warm:'pullover', bottom:'pants', shoes:'sneaker', farben:['navy','blue','grey','white','green','red']}],
  // die Tunika der Antike bis ans Knie über nackten Beinen, der Lederschuh (calceus); Beinkleid ab dem Frühmittelalter
  mediterran:  [{ab:'steinzeit', top:'tunika',  frau:'kleid', warm:'umhang', bottom:'none',  shoes:'wendeschuh', farben:['natur','schafgrau','krapp','wau','waid'], anteil:[34,25,18,13,10], schuhe:['leder','lederdunkel']},
                {ab:'fruehmittelalter',       top:'tunika',  frau:'kleid', warm:'umhang', bottom:'hose', shoes:'wendeschuh', farben:['natur','schafgrau','krapp','wau','waid'], anteil:[34,25,18,13,10], schuhe:['leder','lederdunkel']},
                {ab:'renaissance',      top:'pullover',frau:'kleid', warm:'mantel', bottom:'hose', shoes:'boot',       farben:['white','sand','teal','red','black'], schuhe:['leder','lederdunkel','black']},
                {ab:'jahrhundertwende',      top:'sakko',   frau:'rock',  warm:'mantel', bottom:'hose', shoes:'halbschuh',  farben:['sand','charcoal','navy','white','grey','schafbraun'], anteil:[20,18,16,16,16,14], schuhe:['black','lederdunkel','leder']},
                {ab:'spaetmoderne',      top:'tshirt',  warm:'pullover', bottom:'pants', shoes:'sneaker', farben:['white','sand','teal','red','navy']}],
  antik:       [{ab:'steinzeit', top:'tunika',  frau:'kleid', warm:'umhang', bottom:'none',  shoes:'wendeschuh', farben:['natur','schafgrau','krapp','wau','waid'], anteil:[34,25,18,13,10], schuhe:['leder','lederdunkel']}],
  // das gegürtete Gewand über der Hose, der flache Schuh; der Anzug ab 1900 in den Städten, die Moderne ab 1965
  fernost:     [{ab:'steinzeit', top:'tunika',  frau:'kleid', warm:'umhang', bottom:'hose', shoes:'wendeschuh', farben:['natur','waid','schafgrau','krapp','schafbraun'], anteil:[28,26,18,14,14], schuhe:['leder','lederdunkel']},
                {ab:'jahrhundertwende',      top:'sakko',   frau:'rock',  warm:'mantel', bottom:'hose', shoes:'halbschuh',  farben:['charcoal','navy','grey','black','schafbraun'], anteil:[24,22,20,18,16], schuhe:['black','lederdunkel','leder']},
                {ab:'spaetmoderne',      top:'tshirt',  warm:'pullover', bottom:'pants', shoes:'sneaker', farben:['navy','teal','red','white','black']}],
},'ab');
    // DAS KLEID DES PLANS (`kleidung`, der Export der Tracht einer Zeile — Leser: der Wirt `_bewohnerGestalten`, gate:settlement J):
    // jedes Feld der Zeile außer `ab`, die Reihen als Kopie
    function kleidungVon(tr) {
        const o = {};
        for (const k of ["top", "frau", "warm", "bottom", "shoes", "farben", "anteil", "frauFarben", "frauAnteil", "schuhe"])
            if (tr[k] != null) o[k] = Array.isArray(tr[k]) ? tr[k].slice() : tr[k];
        return o;
    }
    // die Tracht der Region `region` im Jahr t: die letzte ihrer Zeilen ab t (eine Region ohne Zeilen bricht laut) — die Stufe liest
    // die EINE Zeit-Achse der Welt (samen-core `zeitStufe`, B12 platz2 9.12.; bis hier eine eigene Schleife, bit-gleich)
    // DIE ANTWORT DES HAUSES AUF DEN STAND (B12 platz2 9.12., zweiter Lauf): der Rang s eines Haushalts im Jahr → sein Wohlstand `wohl`
    // (das Raumprogramm des Wohnhauses, `bauRezept` haushalt.wohl: 1 = der Median) — eine Dekade des Vermögens ist eine Stufe des
    // Hauses: wohl = 1 + log₁₀(Vermögen / Median) (samen-core `standVermoegen`), geklemmt auf [0, 2]. Der Median baut wie bis hier der
    // Regler „Wohlstand 50“; das reichste Zehntel um 1500 (× 5,2) baut 1,72, um 1800 (× 12,3) 2 — die Spreizung wächst mit der Zeit
    function wohlVomStand(s, jahr) {
        const v = samenKern().standVermoegen(s, jahr);
        return Math.min(2, Math.max(0, 1 + Math.log10(v)));
    }
    function trachtBei(region, t) {
        const Z = TRACHT[region];
        if (!Z) throw new Error("fachwerk trachtBei: die Region „" + region + "“ trägt keine Tracht (TRACHT) — fail-closed");
        return samenKern().zeitStufe(Z, t);
    }
    // prettier-ignore
    // DIE LEGENDEN UND DIE ZEIT DER WELT (B12 platz2 9.12., zweiter Lauf): jede Legende nennt ihre (Unter-)Epoche beim Namen (`zeit`,
    // samen-core ZEIT_GESETZ) — ihr Platz auf der Zeitachse ihrer Region ist deren Beginn (`zeitachse`, `epocheImJahr`: „dorf 7 300
    // 1560“ liest die Legende der Epoche des Jahrs, nie eine eigene Schwelle). `jahr` und `spanne` sind die GESCHICHTE der Legende
    // (der Ort wächst in diesem Fenster), kein Knoten der Zeit: ihre Mitte liegt in ihrer Epoche, sonst bricht die Tafel beim Laden.
    const EPOCHEN={   // Legacy-Wahl → fixiert Region+Zeit (Pool-Override); 'gewuerfelt' überlässt ALLES dem Samen. `technik`: was der Stand der Saat tragen muss, damit die Epoche steht (TECHNIK unten)
  antike:      {region:'antik',        zeit:'kaiserzeit',       jahr:80,   spanne:70,  groesse:'markt', technik:['kalkmoertel','eisen']},
  mittelalter: {region:'mitteleuropa', zeit:'spaetmittelalter', jahr:1320, spanne:90,  groesse:'dorf',  technik:['zimmerei','eisen']},
  hanse:       {region:'mitteleuropa', zeit:'renaissance',      jahr:1560, spanne:140, groesse:'markt', technik:['ziegelei','eisen'], pool:['hanseatisch','hollaendisch','niedersaechsisch'], mark:{k:'hanseatisch',set:{turm:1,storeys:4}}},
  barock:      {region:'mitteleuropa', zeit:'barock',           jahr:1700, spanne:80,  groesse:'markt', technik:['kalkmoertel','glas','kupfer'], pool:['barock','renaissance','franzoesisch'], mark:{k:'barock',set:{kuppel:1,W:14,D:11}}},
  gruenderzeit:{region:'mitteleuropa', zeit:'industrie',        jahr:1860, spanne:60,  groesse:'markt', technik:['ziegelei','glas','stahl'], pool:['viktorianisch','georgian','hanseatisch'], mark:{k:'viktorianisch',set:{turm:1,storeys:3}}},
  alpin:       {region:'alpin',        zeit:'neuzeit',          jahr:1620, spanne:220, groesse:'dorf',  technik:['zimmerei']},
  mediterran:  {region:'mediterran',   zeit:'neuzeit',          jahr:1520, spanne:260, groesse:'dorf',  technik:['kalkmoertel']},
  fernost:     {region:'fernost',      zeit:'mittelalter',      jahr:1250, spanne:300, groesse:'dorf',  technik:['zimmerei']},
  moderne:     {region:'mitteleuropa', zeit:'moderne',          jahr:1935, spanne:70,  groesse:'stadt', technik:['stahlbeton','stahlbau'], pool:['modern','volle_moderne'], mark:{k:'hochhaus',set:{}}},
};
    // der Beginn der Epoche einer Legende in ihrer Region (die EINE Zeit, samen-core `zeitJahr`) — und die Probe beim Laden: die Mitte
    // ihres Fensters liegt in ihrer Epoche (eine Legende, die eine andere Zeit erzählt als ihr Name, bricht laut)
    function legendeAb(k) {
        return samenKern().zeitJahr(EPOCHEN[k].zeit, EPOCHEN[k].region);
    }
    for (const k of Object.keys(EPOCHEN)) {
        const E = EPOCHEN[k], m = E.jahr + E.spanne / 2, S = samenKern(), P = S.ZEIT_GESETZ.phasen.some((p) => p.id === E.zeit);
        const z = P ? S.zeitPhase(m, E.region) : S.epocheVon(m, E.region);
        if (z.id !== E.zeit) throw new Error("fachwerk EPOCHEN: die Legende " + k + " erzählt " + m + " (" + z.id + "), nennt aber „" + E.zeit + "“ (samen-core ZEIT_GESETZ)"); // prettier-ignore
    }
    // ════ DAS TECHNIK-GESETZ (mensch.wirtschaft.technik, additiv) — die Technik WÄCHST aus Voraussetzungen, sie ist keine Liste ════
    //   Eine Technik steht im Stand einer Saat genau dann, wenn
    //     (a) ihre Stoffe am Ort der Saat vorkommen (`technikVorkommen`),
    //     (b) die Temperatur ihres Prozesses — T_schmelz des Stoffs, der in ihm schmilzt, gelesen beim Namen aus der EINEN
    //         Stoff-Zeile (schmiede-core `STOFF_GESETZ`) — UNTER der Grenze des Ofens ihrer Vorgänger liegt: die Wand eines Ofens
    //         hält bis T_schmelz ihres Futter-Stoffs (`ofen`), die Grenze erbt jeder Nachfolger (die heißeste seiner Vorgänger),
    //     (c) jeder ihrer Vorgänger steht.
    //   Eine Technik ohne Vorgänger und ohne Schmelze ist eine Wurzel (Feuer, Lehm, Holz): sie braucht nur ihre Stoffe.
    //   DAS VORKOMMEN am Ort: ein Erz liegt in Reichweite einer Siedlung mit p = 1 − exp(−λ), λ = Häufigkeit seines Elements in
    //     der oberen Kruste (ppm, Rudnick & Gao 2003) × MCKELVEY_K — die Zahl der Lagerstätten folgt der Krustenhäufigkeit
    //     (McKelvey 1960), geeicht an EINER Zahl: jede zweite Siedlung erreicht Kupfer (Cu 28 ppm → p ½; Zinn 2,1 ppm → 5 %,
    //     Eisen 39 200 ppm → 1). Ein Gestein steht mit p = 1 − (1 − f)^GESTEIN_EINHEITEN, f sein Anteil an der Landfläche der
    //     Region des Orts, GESTEIN_EINHEITEN die geologischen Einheiten im Einzugsgebiet einer Siedlung (Kalk: am Mittelmeer 97 %,
    //     in Mitteleuropa 64 %, im Norden 15 %).
    //     Holz, Erde, Feldstein und Quarzsand trägt jeder Ort. Je Stoff ein eigener Wurf aus der Saat (der Strom des Plans zieht
    //     nichts davon).
    //   DAS BILD fragt den Graphen (`bauTechnik`): die Bauweise eines Hauses (sein Stil, Lehm für die Lehmbauten), seine Kuppel
    //   aus Kupfer, die Esse der Schmiede, die Halle aus Stahl. DORF legt jeden Bau, den der Stand nicht trägt, am Schreiber-Ende
    //   auf die jüngste getragene Bauweise seiner Region um (`technikBau`); die Epoche einer Siedlung ist die jüngste ihrer
    //   Zeitachse, deren `technik` der Stand trägt (`epocheDerSaat`). Leser: DORF, der Export (`technik` des Plans), die Linse
    //   gate:settlement T (Mutanten: Bronze ohne Zinn, Technik ohne Vorgänger im Bild, jede Saat derselbe Stand).
    // prettier-ignore
    const TECHNIK={
      // je Technik: stoffe am Ort · prozess (die Stoff-Zeile, die schmilzt; null: keine Schmelze) · vor · ofen (das Futter, das sie baut)
      graph:{
        feuer:      { stoffe:['holz','stein'],  prozess:null,        vor:[],                          ofen:'stein' },   // der Herd aus Feldstein
        lehmbau:    { stoffe:['erde'],          prozess:null,        vor:[],                          ofen:null },
        zimmerei:   { stoffe:['holz'],          prozess:null,        vor:[],                          ofen:null },
        ziegelei:   { stoffe:['erde'],          prozess:'glas',      vor:['feuer'],                   ofen:null },      // der Scherben sintert über seine Glasphase
        kalkmoertel:{ stoffe:['kalk'],          prozess:null,        vor:['feuer'],                   ofen:null },      // Kalk brennen: Zersetzung, keine Schmelze
        zinn:       { stoffe:['zinn'],          prozess:'zinn',      vor:['feuer'],                   ofen:null },
        kupfer:     { stoffe:['kupfer'],        prozess:'kupfer',    vor:['feuer'],                   ofen:null },
        bronze:     { stoffe:['kupfer','zinn'], prozess:'bronze',    vor:['kupfer','zinn'],           ofen:null },      // ohne Zinn keine Bronze
        glas:       { stoffe:['quarz','holz'],  prozess:'glas',      vor:['ziegelei'],                ofen:null },      // Waldglas: Quarz + Holzasche im Hafen aus Ton
        schachtofen:{ stoffe:['quarz','erde'],  prozess:'glas',      vor:['ziegelei'],                ofen:'quarz' },   // das Silika-Futter
        eisen:      { stoffe:['eisen','holz'],  prozess:'zementit',  vor:['schachtofen'],             ofen:null },      // die Luppe: der Zementit des aufgekohlten Eisens schmilzt
        stahl:      { stoffe:['eisen','holz'],  prozess:'stahl',     vor:['eisen'],                   ofen:null },
        stahlbeton: { stoffe:['kalk'],          prozess:null,        vor:['stahl','kalkmoertel'],     ofen:null },
        stahlbau:   { stoffe:[],                prozess:null,        vor:['stahl','glas'],            ofen:null },
      },
      // die Stoffe am Ort: ppm (Erz, McKelvey) · flaeche (Gestein) · immer
      vorkommen:{ holz:{immer:1}, erde:{immer:1}, stein:{immer:1}, quarz:{immer:1}, eisen:{ppm:39200}, kupfer:{ppm:28}, zinn:{ppm:2.1},
        // der Karbonat-Anteil der Landfläche je Region (GLiM, Hartmann & Moosdorf 2012: im Mittel 10 %; der Karst des Mittelmeers, die
        // Kalkalpen, der Granit-Schild des Nordens)
        kalk:{flaeche:{ mediterran:0.35, antik:0.35, alpin:0.25, mitteleuropa:0.12, fernost:0.10, nordisch:0.02 }} },
      MCKELVEY_K: Math.LN2/28,
      GESTEIN_EINHEITEN: 8,
      // die Bauweise im Bild: der Stil (Lehm-Kulturen beim Namen), die Kuppel, die Rolle
      stil:{ alt:'zimmerei', huette:'zimmerei', stroh:'zimmerei', stein:'kalkmoertel', klinker:'ziegelei', modern:'stahlbeton', glas:'stahlbau' },
      kultur:{ pueblo:'lehmbau', marokkanisch:'lehmbau' },
      rolle:{ schmiede:'eisen', halle:'stahl' },
      // der Bau jeder Region, den ihre Wurzeln tragen (Holz oder Lehm): dort endet die Umlegung, wenn ihre Historie nichts trägt
      notbau:{ mitteleuropa:'mittelalterlich', alpin:'holzhuette', mediterran:'marokkanisch', nordisch:'russisch', fernost:'japanisch', antik:'pueblo' },
      // DIE ERFINDUNG IN DER ZEIT (S2): je Technik das Jahr der Erde (die erste gesicherte Spur: Jericho-Lehmziegel −9000, Kalkputz PPNB
      // −7000, Langhaus der Bandkeramik −5500, Kupfer-Verhüttung Belovode −5000 (Radivojević et al. 2010), Brandziegel −3500, Bronze
      // −3300, Glas −2500, Rennofen −1400, Eisenzeit −1200, Bessemer 1856, Monier 1867, Home Insurance Building 1885), gezählt ab dem
      // `ursprung` (Beginn des Holozäns, PPNA ≈ 11 600 BP). Je Saat läuft jede Kante des Graphen in ihrem eigenen Tempo: die Zeit von der
      // jüngsten Voraussetzung bis zur Erfindung × k, k gleichverteilt in `tempo` — die Streuung des Beginns über die unabhängigen
      // Zentren der Domestikation (Larson et al. 2014, PNAS 111:6139: ≥ 11 Zentren, 12 000 … 4 200 BP, ± 48 % um ihre Mitte)
      erfunden:{ feuer:-9600, lehmbau:-9000, zimmerei:-5500, ziegelei:-3500, kalkmoertel:-7000, zinn:-3500, kupfer:-5000, bronze:-3300, glas:-2500, schachtofen:-1400, eisen:-1200, stahl:1856, stahlbeton:1867, stahlbau:1885 },
      ursprung:-9600,
      tempo:[0.52, 1.48],
    };
    // die Temperatur eines Prozesses: T_schmelz der Stoff-Zeile beim Namen (schmiede-core) — ohne den Kern bricht das Gesetz laut
    function technikT(stoff){
      var S=globalThis.__schmiedeCore;
      if(!S||!S.STOFF_GESETZ) throw new Error('fachwerk: das Technik-Gesetz liest T_schmelz aus der Stoff-Zeile (schmiede-core STOFF_GESETZ) — der Kern ist nicht geladen');
      var t=S.STOFF_GESETZ.zeile(stoff).tSchmelz;
      if(!(t>0)) throw new Error('fachwerk: die Stoff-Zeile '+stoff+' trägt kein T_schmelz');
      return t; }
    // die Stoffe am Ort einer Saat in ihrer Region (je Stoff ein eigener Wurf; `p` die Wahrscheinlichkeit des Gesetzes)
    // OFFEN (planet.geologie.unterwelt#1): das Gestein (Kalk) würfelt aus dem GLiM-Anteil der Region, nicht aus dem Gestein des Orts —
    // die Schichtfolge der Welt (gelaende-core `schichtfolgeAus`) kommt aus dem Planet-Faden erst nach 55 Scheiben (≈ 25 s in node), der
    // Plan des Genesis-Orts entsteht davor (`_worldgenComputeAndBuildHydrosphere`).
    function technikVorkommen(samen, region){
      var s=Math.round(Number(samen)*1000)|0, V={}, k=Object.keys(TECHNIK.vorkommen);
      for(var i=0;i<k.length;i++){ var q=TECHNIK.vorkommen[k[i]], f=q.flaeche&&q.flaeche[region];
        if(q.flaeche&&!(f>=0)) throw new Error('fachwerk: die Region „'+region+'“ trägt keinen Gesteins-Anteil für '+k[i]+' (TECHNIK.vorkommen)');
        var p=q.immer?1: q.ppm?1-Math.exp(-q.ppm*TECHNIK.MCKELVEY_K): 1-Math.pow(1-f, TECHNIK.GESTEIN_EINHEITEN);
        var u=stadtKern().rangSchluessel(samenKern().samenOrt.vormischung(s, 0x2c1b3c6d, i, 0x9e3779b9))/4294967296;
        V[k[i]]=u<p; }
      return V; }
    // DAS JAHR JEDER ERFINDUNG einer Saat (S2): in der Folge der Tafel — die Wurzel ab dem `ursprung`, jede andere ab ihrer jüngsten
    // Voraussetzung, je Kante ihre Zeit der Erde × das Tempo der Saat (ein eigener Wurf je Technik). Keine Technik steht vor ihrer
    // Voraussetzung (die Pfadfolge), und die Zweige ohne gemeinsame Voraussetzung (Kalk, Kupfer, Ziegel, Holz) ordnen sich je Saat neu.
    function technikJahre(samen){
      var s=Math.round(Number(samen)*1000)|0, G=TECHNIK.graph, E=TECHNIK.erfunden, K=TECHNIK.tempo, ids=Object.keys(G), J={};
      for(var i=0;i<ids.length;i++){ var id=ids[i], t=G[id], j0=TECHNIK.ursprung, e0=TECHNIK.ursprung;
        if(!isFinite(E[id])) throw new Error('fachwerk: die Technik '+id+' trägt kein Jahr der Erde (TECHNIK.erfunden)');
        for(var v=0;v<t.vor.length;v++){ if(J[t.vor[v]]>j0) j0=J[t.vor[v]]; if(E[t.vor[v]]>e0) e0=E[t.vor[v]]; }
        var u=stadtKern().rangSchluessel(samenKern().samenOrt.vormischung(s, 0x5eed7ec4, i, 0x85ebca6b))/4294967296;
        J[id]=Math.round(j0+Math.max(0, E[id]-e0)*(K[0]+(K[1]-K[0])*u)); }
      return J; }
    // DIE PFADE ÜBER SAATEN (S2, der Zähler der Sprosse): je Saat die Folge ihrer Erfindungen nach dem Jahr (gleich alte in der Folge der
    // Tafel) — plausibel, wenn keine vor einer ihrer Voraussetzungen steht; die Streuung je Technik σ/Mittel ihres Abstands vom
    // `ursprung` über die Saaten, der Median über die Techniken. → { saaten, plausibel, pfade, streuungPct }
    function technikPfade(saaten){
      var G=TECHNIK.graph, ids=Object.keys(G), U=TECHNIK.ursprung, folgen={}, plaus=0, je=ids.map(function(){ return []; }), i, k, v, q;
      for(i=0;i<saaten.length;i++){ var J=technikJahre(saaten[i]), ok=true;
        for(k=0;k<ids.length;k++){ je[k].push(J[ids[k]]-U); for(v=0;v<G[ids[k]].vor.length;v++) if(!(J[G[ids[k]].vor[v]]<=J[ids[k]])) ok=false; }
        if(ok){ plaus++; folgen[ids.slice().sort(function(a,b){ return J[a]-J[b]||ids.indexOf(a)-ids.indexOf(b); }).join('>')]=1; } }
      var cv=je.map(function(d){ var m=0, s=0; for(q=0;q<d.length;q++) m+=d[q]; m/=d.length; for(q=0;q<d.length;q++) s+=(d[q]-m)*(d[q]-m); return m>0?100*Math.sqrt(s/d.length)/m:0; })
        .sort(function(a,b){ return a-b; }), h=cv.length>>1;
      return {saaten:saaten.length, plausibel:plaus, pfade:Object.keys(folgen).length, streuungPct:cv.length%2?cv[h]:(cv[h-1]+cv[h])/2}; }
    // DER STAND einer Saat: die Techniken in der Folge der Tafel (jeder Vorgänger steht vor seinem Nachfolger), je fehlender ihr
    // Grund — die Stoffe, die am Ort fehlen, die Vorgänger, die nicht stehen, die Temperatur über der Grenze des Ofens. `vorkommen`
    // (optional) setzt die Stoffe am Ort (die Linse, der Spike), `graph` (optional) einen anderen Graphen derselben Form (der Spike:
    // Eisen am Herd statt am Schachtofen); `grenze` je stehender Technik die Grenze ihres Ofens in K
    function technikStand(samen, region, vorkommen, graph){
      var V=vorkommen||technikVorkommen(samen, region), G=graph||TECHNIK.graph, ids=Object.keys(G), steht={}, grenze={}, fehlt={};
      for(var i=0;i<ids.length;i++){ var id=ids[i], t=G[id], g=0, j;
        for(j=0;j<t.vor.length;j++){ if(ids.indexOf(t.vor[j])<0||ids.indexOf(t.vor[j])>=i) throw new Error('fachwerk: der Vorgänger '+t.vor[j]+' von '+id+' steht nicht vor ihr in TECHNIK.graph'); if(grenze[t.vor[j]]>g) g=grenze[t.vor[j]]; }
        var T=t.prozess?technikT(t.prozess):0;
        var ohneStoff=t.stoffe.filter(function(x){ return !V[x]; }), ohneVor=t.vor.filter(function(v){ return !steht[v]; }), zuHeiss=T>0&&!(T<g);
        if(ohneStoff.length||ohneVor.length||zuHeiss){ fehlt[id]={stoffe:ohneStoff, vor:ohneVor, T:T, grenze:g}; continue; }
        steht[id]=true; grenze[id]=Math.max(g, t.ofen?technikT(t.ofen):0); }
      return {samen:samen, region:region, vorkommen:V, stand:Object.keys(steht), fehlt:fehlt, grenze:grenze, jahre:technikJahre(samen)}; }
    // die Techniken eines Baus im Bild (ov oder hp: stil · kultur · kuppel · dachTyp · rolle); ein unbekannter Stil bricht laut
    function bauTechnik(b){
      var t=TECHNIK.kultur[b.kultur]||TECHNIK.stil[b.stil];
      if(!t) throw new Error('fachwerk: der Stil „'+b.stil+'“ ('+b.kultur+') trägt keine Technik in TECHNIK.stil');
      var n=[t];
      // die Bauweise selbst (S2): ein Bau der Moderne in Klinker trägt die Moderne — vor dem Stahlbeton der Saat steht er nicht
      var K=!TECHNIK.kultur[b.kultur]&&KULTUR[b.kultur], tk=K&&TECHNIK.stil[K.stil]; if(tk&&n.indexOf(tk)<0) n.push(tk);
      if(b.kuppel||b.dachTyp==='zwiebel') n.push('kupfer');
      if(TECHNIK.rolle[b.rolle]) n.push(TECHNIK.rolle[b.rolle]);
      return n; }
    // trägt der Stand die Techniken `n`? Mit den Jahren der Saat (`jahre`, `technikJahre`) im Jahr `y`: keine vor ihrer Erfindung
    function traegt(stand, n, jahre, y){ for(var i=0;i<n.length;i++) if(stand.indexOf(n[i])<0||(jahre&&!(jahre[n[i]]<=y))) return false; return true; }
    // die Techniken einer Bauweise, wie ihr Wurf sie plant (die Kuppel des Barock ist Kupfer: ohne Kupfer kein Barock)
    function kulturTechnik(k){ var K=KULTUR[k]; return bauTechnik({kultur:k, stil:K.stil, kuppel:K.kuppel, dachTyp:K.dachTyp}); }
    // DIE UMLEGUNG am Schreiber-Ende, vor dem Rezept: eine Rolle ohne ihre Technik wird Wohnhaus; ein Bau, dessen Bauweise der Stand
    // nicht trägt, wird NEU GEPLANT wie jedes Haus einer Bauweise (`bauRezept` mit `bauweise`, derselbe Wurf über seinem Samen wie die
    // Kultur einer Viertel-Zeile) — die jüngste Bauweise der Historie seiner Region bis zu seinem Baujahr, die der Stand ganz trägt (je
    // Band die Kulturen seines Pools, gewählt nach seinem Samen), sonst der Notbau der Region. Kein Teil des alten Plans bleibt halb
    // stehen (bis 22.11. tauschte die Umlegung nur das Dach: die Barock-Kirche ohne Kuppel trug den Speicherlauf unter dem Sattel,
    // gate:studio-begehen B3 Kopfraum 1,57 m). Ein Bau, den der Stand trägt, bleibt byte-gleich. DAS JAHR (S2): der Stand trägt eine
    // Technik erst ab ihrem Jahr der Saat (`jahre`) — ein Bau vor der Erfindung seiner Bauweise wird umgelegt wie ein Bau ohne sie.
    function technikBau(b, stand, region, jahre){
      var y=isFinite(b.baujahr)?b.baujahr:Infinity, n=bauTechnik(b); if(traegt(stand,n,jahre,y)) return b;
      if(TECHNIK.rolle[b.rolle]&&!traegt(stand,[TECHNIK.rolle[b.rolle]],jahre,y)) b.rolle='wohnhaus';
      if(!traegt(stand,bauTechnik(b),jahre,y)){
        var H=REGION_HIST[region]||REGION_HIST.mitteleuropa, j=H.indexOf(samenKern().zeitStufe(H,y,0)), k=null;   // die Zeile der Region im Baujahr (die EINE Zeit, B12)
        for(;j>=0&&!k;j--){ var c=H[j][1].filter(function(x){ return KULTUR[x]&&traegt(stand,kulturTechnik(x),jahre,y); }); if(c.length) k=c[(b.seed>>>0)%c.length]; }
        if(!k) k=TECHNIK.notbau[region]||TECHNIK.notbau.mitteleuropa;
        Object.assign(b, bauRezept({bauweise:k}, null, b.seed), {kultur:k}); }
      if(!traegt(stand,bauTechnik(b),jahre,y)) throw new Error('fachwerk: die Umlegung trägt den Bau ('+b.rolle+', '+b.kultur+', '+y+') nicht — der Notbau der Region '+region+' steht nicht im Stand');
      return b; }
    // DIE EPOCHE DER SAAT: die jüngste Epoche der Zeitachse der verlangten, nicht jünger als sie, deren Technik der Stand in ihrem Jahr
    // trägt (`jahre`: keine Epoche vor der Erfindung ihrer Technik; null: keine)
    function epocheDerSaat(name, stand, jahre){
      var E=EPOCHEN[name]; if(!E) return null;
      var a=zeitachse(E.region), e=null;
      for(var i=0;i<a.length;i++) if(legendeAb(a[i])<=legendeAb(name)&&traegt(stand,EPOCHEN[a[i]].technik,jahre,EPOCHEN[a[i]].jahr)) e=a[i];
      return e; }
    // OFFEN (mensch.wirtschaft.technik#4): der Handel als Weg zum Stoff (Kalk aus dem Nachbar-Gau) schließt die Lücke erst mit der
    // Ausbreitung über die Handelsdichte — bis dahin steht der Rückfall benannt am Plan.
    // DER BENANNTE RÜCKFALL: die verlangte Epoche `name`, die der Stand nicht trägt, und warum — je fehlender Technik ihre Wurzel im
    // Stand (die Stoffe am Ort, die ihr oder einem Vorgänger fehlen; das Jahr ihrer Erfindung, wenn sie erst später steht). Leser: der
    // Export (`technik.rueckfall`), die Welt (`_ortTechnik`). null, wenn die Epoche steht oder keine verlangt ist.
    function technikRueckfall(name, gebaut, TS){
      var E=EPOCHEN[name]; if(!E||gebaut===name) return null;
      var fehlt=[], stoffe=[], spaet={};
      var wurzel=function(id){ var f=TS.fehlt[id]; if(!f) return;
        for(var i=0;i<f.stoffe.length;i++) if(stoffe.indexOf(f.stoffe[i])<0) stoffe.push(f.stoffe[i]);
        for(var j=0;j<f.vor.length;j++) wurzel(f.vor[j]); };
      for(var i=0;i<E.technik.length;i++){ var t=E.technik[i];
        if(TS.stand.indexOf(t)<0){ fehlt.push(t); wurzel(t); }
        else if(!(TS.jahre[t]<=E.jahr)){ fehlt.push(t); spaet[t]=TS.jahre[t]; } }
      return {bestellt:name, gebaut:gebaut, fehlt:fehlt, stoffe:stoffe, erfunden:spaet}; }
    // DAS BILD EINES PLANS vor dem Graphen (der Leser der Station und der Linse): je Slot seine Techniken, gezählt, welche der Stand
    // des Plans nicht trägt (`ohneVor`: Techniken im Bild ohne Voraussetzung) und welche stehende Technik einen Vorgänger nicht im Stand hat
    function technikImBild(plan){
      var st=plan&&plan.technik&&plan.technik.stand; if(!Array.isArray(st)) throw new Error('fachwerk: der Plan trägt keinen Technik-Stand');
      var imBild={}, ohne={}, n=0, J=plan.technik.jahre, vorJahr=0;
      if(!J) throw new Error('fachwerk: der Plan trägt keine Jahre der Erfindung (technik.jahre)');
      for(var i=0;i<(plan.slots||[]).length;i++){ var o=plan.slots[i].ov||plan.slots[i], t=bauTechnik(o);
        if(isFinite(o.baujahr)&&t.some(function(x){ return J[x]>o.baujahr; })) vorJahr++;
        for(var j=0;j<t.length;j++){ imBild[t[j]]=(imBild[t[j]]||0)+1; if(st.indexOf(t[j])<0){ ohne[t[j]]=(ohne[t[j]]||0)+1; n++; } } }
      var lose=[]; for(var k in imBild){ var G=TECHNIK.graph[k]; if(G) for(var v=0;v<G.vor.length;v++) if(st.indexOf(G.vor[v])<0) lose.push(k+'←'+G.vor[v]); }
      return {imBild:imBild, ohneVor:n, ohne:ohne, vorgaengerFehlt:lose, vorJahr:vorJahr}; }
    // DIE ERFINDUNGEN DER ZEIT (haus-technik-1, additiv): was der Graph trägt, ist das MÖGLICHE eines Orts; eine Erfindung steht
    // erst ab dem Jahr, in dem die Welt sie trug, und nur, wo ihr Stand sie trägt (`vor`) — die öffentliche Laterne aus Glas
    // (La Reynie, Paris 2. 9. 1667: 2 736 Kerzen-Laternen in 912 Straßen, drei je Straße, an den Kreuzungen und in der Mitte;
    // davor trug keine Stadt Europas ein öffentliches Licht), das Gaslicht (Winsor, Pall Mall London 1807; die Retorte und das
    // Rohr aus Eisen), das Licht aus Strom (die Jablotschkow-Kerze, Avenue de l'Opéra Paris 1878; Kupfer und Glas), der Motor
    // (Benz, Patent-Motorwagen 1886; Stahl). Leser: `technikDerZeit` (die Leuchte des Plans, der Wagen des Plans).
    // die Erfindungen am Weg (Paris: La Reynie 1667 die Kerzen-Laterne, Bourgeois de Châteaublanc 1766 der Öl-Reverbère; London 1807
    // Pall Mall das Gas; Auer von Welsbach 1891 der Glühstrumpf; Edison/Swan 1878 das Glühlicht; Benz 1886 der Motorwagen)
    TECHNIK.zeit={ strassenlicht:{vor:['glas'], ab:1667}, oellampe:{vor:['glas'], ab:1766}, gaslicht:{vor:['eisen'], ab:1807}, gluehstrumpf:{vor:['eisen'], ab:1891}, strom:{vor:['kupfer','glas'], ab:1878}, motor:{vor:['stahl'], ab:1886} };
    // der Stand eines Plans im Jahr seines Schnitts: der Stand der Saat samt den Erfindungen, die er in seinem Jahr trägt — ohne Stand
    // oder Jahr bricht er laut (kein Plan fährt ohne Technik)
    function technikDerZeit(plan){
      var st=plan&&plan.technik&&plan.technik.stand, z=plan&&(plan.schnitt||plan), j=z&&z.jahr;
      if(!Array.isArray(st)) throw new Error('fachwerk: der Plan trägt keinen Technik-Stand (technikDerZeit)');
      if(!isFinite(j)) throw new Error('fachwerk: der Plan trägt kein Jahr (technikDerZeit)');
      var J=plan.technik.jahre; if(!J) throw new Error('fachwerk: der Plan trägt keine Jahre der Erfindung (technikDerZeit)');
      // der Stand im Jahr des Schnitts: nur, was in der Saat bis dahin erfunden ist (S2), samt den Erfindungen der Zeit auf ihm
      var aus=st.filter(function(t){ return J[t]<=j; }); for(var k in TECHNIK.zeit){ var Z=TECHNIK.zeit[k]; if(j>=Z.ab&&traegt(st,Z.vor,J,j)) aus.push(k); }
      return aus; }
    // DIE LEUCHTE DER ZEIT (haus-technik-1): die Sorte des Lichts am Weg folgt dem Stand des Plans in seinem Jahr — EINE Tafel, EIN
    // Leser (`leuchteDesPlans`). `gestalt` die Form im Gesetzbuch (AUSSTATTUNG), `ort` wo sie steht: `feuer` nur am Platz (eine),
    // am Tor, am Knoten des Wegs und an der Tür der Schenke (vor dem öffentlichen Licht trägt die Nacht nur, wo ein Feuer brennt
    // und Leute sind) · `strasse` an jedem Knoten und in der Mitte jedes Wegs (La Reynie 1667) · `klasse` das Raster der
    // Beleuchtungsklasse (EN 13201-2, `lichtFlaecheM2`, die Marken der Wandlaterne) — Gas und Strom. Ohne Gas kein gusseiserner
    // Kandelaber: vor 1807 steht die Pfahllaterne (Holzpfosten, Kopfbänder, der Kopf aus Eisen).
    // `kopf` der Kopf auf Pfosten und Arm: ohne Zeile die Laterne (Glas, Haube); der Kienspan brennt offen im Feuerkorb (Kienspan und
    // Pechpfanne im eisernen Korb auf dem Pfahl — Glas trägt die Straße erst mit der Kerze in der Laterne, La Reynie 1667)
    // Der Schlüssel ist die SORTE der Laterne (`laternen[i].sorte`, Leser: LEUCHTE_FORM und die Welt `_laterneBauplan`, das Licht der Nacht je Sorte über leuchteDatum).
    var LEUCHTE_DER_ZEIT={
      kienspan:     { gestalt:'pfahllaterne', ort:'feuer', kopf:'korb' },
      talglicht:    { gestalt:'pfahllaterne', ort:'strasse' },
      oellampe:     { gestalt:'pfahllaterne', ort:'strasse' },
      gaslicht:     { gestalt:'laterne',      ort:'klasse' },
      gluehstrumpf: { gestalt:'laterne',      ort:'klasse' },
      elektrisch:   { gestalt:'laterne',      ort:'klasse' },
    };
    // die Stände vor dem Gas: EIN Licht je Knoten (der Knoten sucht seinen Stand bis 8 m in jeden Weg — zwei Wege eines Knotens
    // bis 16 m auseinander), das Licht des Tors 4–14 m innen am Weg durch das Tor
    var LEUCHTE_ORT={ knotenFreiM:16, torM:[4,14] };
    // die Leuchte eines Plans: die jüngste Sorte seines Stands — trägt er Gas UND Strom, ist `sorte` die des Gases, und welche
    // Laterne elektrisch brennt, liest der Ring (`gasAm`, `strom`)
    function leuchteDesPlans(plan){
      var t=technikDerZeit(plan), hat=function(k){ return t.indexOf(k)>=0; },
          sorte=hat('gluehstrumpf')?'gluehstrumpf': hat('gaslicht')?'gaslicht': hat('strom')?'elektrisch': hat('oellampe')?'oellampe': hat('strassenlicht')?'talglicht':'kienspan';
      return {sorte:sorte, strom:hat('strom'), ort:LEUCHTE_DER_ZEIT[sorte].ort, gestalt:LEUCHTE_DER_ZEIT[sorte].gestalt}; }

    Object.assign(N, {
        REGION_HIST, TRACHT, kleidungVon, trachtBei, wohlVomStand, EPOCHEN, legendeAb, TECHNIK, technikT, technikVorkommen, technikJahre, technikPfade,
        technikStand, bauTechnik, traegt, kulturTechnik, technikBau, epocheDerSaat, technikRueckfall, technikImBild,
        technikDerZeit, LEUCHTE_DER_ZEIT, LEUCHTE_ORT, leuchteDesPlans,
    });
})(typeof self !== "undefined" ? self : globalThis);
