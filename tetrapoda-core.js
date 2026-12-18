// AnazhRealm — tetrapoda-core.js: DER KREATUR-STUDIO-KERN (Katalysator-Bogen W-A6, ε-Checkliste).
// Die GESTALT- + BEWEGUNGS-DATEN des Tetrapoda-Labs (worlds/tetrapoda/index.html —
// Evolution Lab "Aureus": Wolf/Fuchs/Baer/Hirsch aus fuenf allometrischen Dials;
// CPG-Gangnetz + Emotions-Bewegungsprofile). Byte-treu aus dem Schoepfer-Werk
// extrahiert (Literal-Slices, sha256-Beleg im Wellen-Bericht) — die Shell UND
// AnazhRealm lesen DIESE eine Quelle (G2.1), ein Nachbau ist verboten.
//
// FORM (Vertrag v1.1 §7 N7.2 + §8): namespaced IIFE __tetrapodaCore, MESHFREI = 1 —
// DER HOST BLEIBT DER OFEN (W-A6-Gesetz): bake-core-Isosurface + _creatureSkeleton +
// _buildCreatureSkinGeometry bauen die Koerper; dieser Kern liefert GESTALT-PARAMETER
// (die fuenf Dials je Gattung) + das benannte v1.1-Feld fx.motion (die Emotions-
// Gang-Profile + CPG-Kopplung + Stand-Pose als DATEN — der Host-Konsument ist der
// _animateCompoundMotion-/Rig-Bogen, benannter Andock-Punkt im Wellen-Bericht).
// KEIN buildInstance (B2 N/A), kein Mesh-Kanal, kein Parallel-Sim.
//
// DETERMINISMUS (G2.3): reine Daten — kein Math.random/keine Zeit im Manifest-Pfad
// (die Verhaltens-Wuerfe des Labs bleiben Shell-Runtime). THREE-frei, DOM-frei.
(function (root) {
    "use strict";

    var VERSION = "1.0.0";
    var STUDIO_VERTRAG = 1; // G4.3
    var MESHFREI = 1; // v1.1 §8 — components-only-Kern (keine Gestalt, nur Daten)
    // v1.2 §8.5 (V18.478, rein additiv) — DIE OFEN-STUFEN-ZEILE: ein MESHFREI-Kern
    // deklariert hiermit die LOD-Stufen, die der WIRTS-OFEN seiner Gestalt bäckt
    // (bauTier: Stufe 0 = voller Gelenk-Baum · Stufe 1 = gelenkige Grobstufe).
    // B2 bleibt N/A (kein buildInstance) — die Zeile ist die VERTRAGS-Wahrheit der
    // Pipe-Bäckerei (BAKERS_BY_KIND), gemessen von gate:konsum-matrix/gate:tier-fern.
    // B2c-Daten (W8, rein additiv): DAS BUDGET je Ofen-Stufe (docs/studio-vertrag.md B2c) — tris = die gebaute
    // Hülle über alle Gattungen × 16 Gestalten (gate:asset-contract, die Ratsche fällt nur), band = das Profi-Band-
    // Ziel (Haushalt, offen solange tris darüber liegt), draws = Draws je Tier und Pass nach der Wirts-Regel: das
    // Budget-Gesetz am Ausgang (Brücke UND Sync-Guss des Wirts-Ofens, phyto-core budgetErzwingen) faltet die
    // starren Stoffe je Bindungs-Klasse (Haut und Fell-Schale bleiben) und Seh-Klasse (TIER_MATERIAL_KLASSEN.seh:
    // das glimmende Auge · Hornhaut/Pupille · Nase/Ballen · Fell · Klaue/Zahn bleiben getrennt — L1 5 ist das
    // gemessene Minimum); schatten = die werfende Stufe.
    // gestalten = Individuen je Gattung (gefüllt je Rezept unten bei PRESETS): EINE — der Guss ist seed-invariant
    // (Same 1 ≡ 2 byte-gleich, 4/4, L0 und L1), 16 Gestalten waren 16 byte-gleiche Zwillinge. Eine Seed-Achse ist ein
    // Re-Mint-Akt, nie eine Zahl hier (S3 08.10., gate:asset-contract Gestalten-Wand).
    var GESTALTEN_JE_REZEPT = 1;
    var PORTAL_RENDER_CONFIG = {
        lod: {
            kindStages: { kreatur: [0, 1] },
            budget: {
                kreatur: {
                    0: { tris: 62000, band: 20000, draws: 8, schatten: 1 },
                    1: { tris: 7000, band: 3000, draws: 5, schatten: 1, wurf: { seh: ["haar"] } },
                    // S3 (rein additiv, Lehre 19): die Grobstufe trägt jenseits ihrer Grenze das Bild und wirft für beide
                    // Stufen (die feine wirft über `schatten: 1` ihren Zwilling); `wurf.seh` wählt den werfenden Teil
                    // (das Fell: Leib, Ohren, Lider, Pfoten). `hyst` = die Hysterese der Stufen-Grenze (±10 %). Die Grenze selbst
                    // ist DIE STUFE AM AUGE (foundry-core `LOD_AUGE`, Tafel-Zeile `kreatur`: der Fehler der Grobstufe ≤ 1 px am
                    // Schirm, der zeichnet — 31 m am Schirm 1080 in 75°); bis hier stand daneben `ab: 35` m, gelesen nur vom Labor.
                    hyst: 0.1,
                    // fernform (B2c, Pflicht je Budget-Art): jenseits der Nah-Grenze tragen die Glieder-Kapseln im Welt-March
                    fernform: "gesetz",
                },
                gestalten: {},
            },
        },
    };

    // ── Die Gattungen (die vier byte-treu Lab Z.62): fuenf allometrische Dials je Art ──
    // DAS REH UND DAS WILDSCHWEIN (leben.tiere.arten S1, „≈ 10 Leib-Typen“): das Reh traegt die Dials des Hirschs, das Schwein die
    // des Baeren (die Gestalt mischt artGestalt auf deer bzw. bear); die Groesse folgt der Masse (H ∝ m^⅓) vom Hirsch 2,8 aus — DJV,
    // Wildbretaufkommen 2015/16 (Handbuch 2017), kg je Stueck: Rotwild 65, Rehwild 12,5, Schwarzwild 41 → 2,8 × (12,5/65)^⅓ = 1,62,
    // 2,8 × (41/65)^⅓ = 2,40 (der Widerrist ~0,64 bzw. ~0,83 m im MASSSTAB)
    // prettier-ignore
    var GATTUNGEN = {wolf:{size:2.4,neck:0.263,leg:0.22,diet:1.0,build:0.42},fox:{size:1.5,neck:0.290,leg:0.22,diet:1.0,build:0.22},bear:{size:3.2,neck:0.180,leg:0.20,diet:0.5,build:0.70},deer:{size:2.8,neck:0.330,leg:0.28,diet:0.0,build:0.28,geweih:0.72,alter:7},reh:{size:1.62,neck:0.330,leg:0.28,diet:0.0,build:0.28},wildschwein:{size:2.40,neck:0.180,leg:0.20,diet:0.5,build:0.70},
        // DIE ZUGTIERE (Kulturwagen, rein additiv): die Tiere vor dem Wagen — Pferd, Maultier, Esel, Onager, Rind (der Ochse),
        // Wasserbüffel, Rentier. `zug` nennt ihre Art (die Zeile in ART_ZUG.arten, 1 = Pferd …): sie mischen nie über die Dials —
        // die sechs alten Gattungen (ohne `zug`) sehen die neuen Zeilen von ART_GESTALT nie, ihr Guss bleibt Bit für Bit (A/B gegen HEAD:
        // PRESETS, deriveTierParams, artGestalt, Baum und Guss L0/L1 der sechs gleich). DIE GRÖSSE folgt der Masse wie Reh und
        // Wildschwein (H ∝ m^⅓ vom Hirsch 2,8 aus), hier mit der LEBEND-Masse gegen die gegossene Masse des Buch-Hirschs (96 kg: das
        // Volumen seiner Haut × dichteKgM3, ≈ die Hirschkuh): size = 2,8 × (m / 96)^⅓; der Widerrist der Quelle entsteht dann aus der
        // Gestalt (Lauf und Rumpf-Profil der Art), die Masse der Quelle aus ihrem Volumen (je Art geprüft, die Zahlen in ART_GESTALT).
        //   Pferd 550 kg → 5,01 (Wikipedia „Horse“: das größere Reitpferd ab 157 cm, 500–600 kg — der Wagen- und Kutschschlag)
        //   Maultier 415 kg → 4,56 (Wikipedia „Mule“: „median weight range … 370 and 460 kg“)
        //   Esel 181 kg → 3,46 (The Donkey Sanctuary, Gewichts-Schätzer: der Esel von 104 cm Widerrist trägt 181 kg)
        //   Onager 230 kg → 3,75 (Wikipedia „Onager“: „weighs about 200–260 kg“)
        //   Rind 650 kg → 5,30 (der Ochse des Roten Höhenviehs, Wikipedia de „Rotes Höhenvieh“: Kühe 130–140 cm, 500–700 kg, Bullen
        //     135–145 cm, 750–950 kg; „leistete Spanndienste zum Pflügen, Ziehen von Wagen“)
        //   Wasserbüffel 500 kg → 4,85 (Wikipedia „Water buffalo“: „300–550 kg“, der Sumpf-Büffel „heavy-bodied and stockily built“)
        //   Rentier 135 kg → 3,14 (Wikipedia „Reindeer“: Kühe 80–120 kg, Bullen 159–182 kg — das Mittel; „used to pull a pulk“). Beide
        //     Geschlechter tragen das Geweih („Male … and female … reindeer can grow antlers annually“): `kuhGeweih` in ART_GESTALT.kopf.
        //   Japanrind 340 kg → 4,24 (Kulturflotte 6.12.: das Landrind der Meiji-Zeit vor dem 牛車, der Ahn des Wagyu; das Mishima-Rind,
        //     Wikipedia „Mishima cattle“: Bullen 125 cm, Kühe 115 cm; die Kuh mit 60 Monaten 112,8 cm und 261 kg, Ochsen 517 kg mit
        //     36 Monaten (Harada et al. 1996, nach Twinwood TW052) — der Zug-Ochse dazwischen). Kurzläufig und kompakt (leg, build).
        pferd:{size:5.01,neck:0.310,leg:0.222,diet:0.0,build:0.40,zug:1},maultier:{size:4.56,neck:0.300,leg:0.224,diet:0.0,build:0.38,zug:2},esel:{size:3.46,neck:0.280,leg:0.213,diet:0.0,build:0.36,zug:3},onager:{size:3.75,neck:0.290,leg:0.226,diet:0.0,build:0.36,zug:4},rind:{size:5.12,neck:0.200,leg:0.178,diet:0.0,build:0.50,zug:5},wasserbueffel:{size:4.85,neck:0.180,leg:0.165,diet:0.0,build:0.62,zug:6},rentier:{size:3.14,neck:0.300,leg:0.255,diet:0.0,build:0.34,geweih:0.8,alter:7,zug:7},japanrind:{size:4.24,neck:0.190,leg:0.168,diet:0.0,build:0.56,zug:8}};
    // DIE GATTUNG DER WELT (Karte 2 leben.evolution.fremde-physik#1, Koordinator 5.12.: „die Saat wirkt im Guss — das Band der
    // Art, nicht ein Zufallsrauschen ohne Herkunft“): die Population einer Welt ist eine Probe aus dem Band ihrer Art — die vier
    // Gestalt-Dials (size, neck, leg, build: Länge, Hals, Lauf, Bau; nie diet, die Nahrung ist keine Gestalt) weichen je Welt
    // log-normal vom Buch ab, mit dem Variationskoeffizienten linearer Maße der Säuger: „4 bis 10 %“ für Längen einer
    // Population (Simpson, Roe & Lewontin 1960, Quantitative Zoology, S. 91) — hier das untere Mittel, cv 0,05, gestutzt bei
    // ± grenze σ. Der Wurf ist eine Funktion der Saat der Welt und der Gattung (`vogelWurf` über den Hash der Saat): jeder Peer
    // und jeder Reload sieht dieselbe Population; die Masse folgt dem Guss (`_gattungKg` misst seine Gestalt). `mittel` (frei): das lebende
    // Rezept der Art (die Foundry, `recipes[id].s`) über dem Buch — um DIESES Mittel streut die Welt. Ohne Saat das Mittel.
    // DAS GEWEIH (leben.tiere.arten S1, Fund Radeon 5.12.: „es gibt KEIN Geweih“): der Hirsch ♂ trägt Stangen, die jedes Jahr
    // fallen und neu wachsen; die Kuh (Dial `weiblich` 1) trägt keine. Zwei Dials des Buchs: `geweih` = die reife Stange ÷ den
    // Widerrist (Rothirsch: typisch 71 cm, groß bis 115 cm — Wikipedia „Red deer“; 70–90 cm, 1–3 kg je Stange — wildlifeonline
    // „Red Deer Antlers“; das Buch 0,72 W ≈ 0,77 m bei W 1,07 m — die Stange am freien Bild Cervus_elaphus_11 ≈ 0,5 W über dem Kopf) und `alter` in Jahren. DIE ENDEN JE STANGE folgen dem Alter (ebd.:
    // das erste Geweih im zweiten Jahr ein ungegabelter Spieß; der reife Hirsch 12–15 Enden; jenseits ~10 Jahren setzt er
    // zurück) — die Zeile `enden` je vollendetem Jahr, die Länge ÷ die reife Stange in `laenge`. DAS JAHR DES GEWEIHS liest die
    // Phase der EINEN Jahres-Uhr der Welt (stamm `state.seasonPhase`, 0 = Beginn des Frühlings, 1. März; `_seasonName`), nie eine
    // eigene: Abwurf März/April (Rum: „cast … in March and April“, Edinburgh Rum Red Deer Project, The Deer Year; Spitze Mitte März
    // bis Mitte April, wildlifeonline), der Kolben wächst im Bast bis in den Juli, gefegt im August (Rum August/September), blank
    // durch die Brunft (Mitte September bis Mitte November) bis zum Abwurf. Phasen: `abwurf` 0,08 (≈ 1. April), `schiebt` 0,11 (der
    // Rosenstock ruht ≈ 10 Tage), `voll` 0,40 (≈ Ende Juli), `gefegt` 0,46 (≈ Mitte August).
    // prettier-ignore
    var GEWEIH = Object.freeze({
        enden:  Object.freeze([0, 0, 1, 3, 4, 5, 6, 6, 6, 6, 6, 6, 5]),
        laenge: Object.freeze([0, 0, 0.3, 0.55, 0.7, 0.82, 0.92, 1, 1, 1, 1, 1, 0.95]),
        jahr: Object.freeze({ abwurf: 0.08, schiebt: 0.11, voll: 0.4, gefegt: 0.46 }),
        // die Farbe (sRGB): die blanke Stange dunkelbraun (vom Fegen an Rinde und Harz), die Enden poliert elfenbein, der Bast
        // graubraun samtig — die Enden hellen über der halben Höhe der Stange auf (`fellFarbe`, Gelenk geweih · bast)
        farbe: Object.freeze({ stange: Object.freeze([92, 70, 50]), enden: Object.freeze([226, 214, 186]), bast: Object.freeze([126, 104, 86]) }),
    });
    // Die Stange nach Alter (Jahre): Enden je Stange und Länge ÷ reife Stange; jenseits der Zeile ihr letzter Wert.
    function geweihNachAlter(alter) {
        var a = Math.max(0, Math.min(GEWEIH.enden.length - 1, Math.floor(typeof alter === "number" && isFinite(alter) ? alter : 0)));
        return { enden: GEWEIH.enden[a], laenge: GEWEIH.laenge[a] };
    }
    // Das Geweih im Jahr: `laenge` 0 … 1 (der wachsende Kolben, smoothstep über die Wachs-Zeit) und `bast` (der Kolben trägt seine
    // Haut). Ohne Phase (kein Jahr der Welt) das Buch: das blanke, volle Geweih der Brunft.
    function geweihImJahr(phase) {
        if (typeof phase !== "number" || !isFinite(phase)) return { laenge: 1, bast: false };
        var J = GEWEIH.jahr,
            p = ((phase % 1) + 1) % 1;
        if (p >= J.gefegt || p < J.abwurf) return { laenge: 1, bast: false };
        if (p < J.schiebt) return { laenge: 0, bast: false };
        var t = Math.min(1, (p - J.schiebt) / (J.voll - J.schiebt));
        return { laenge: t * t * (3 - 2 * t), bast: true };
    }
    // DAS JUNGTIER (Karte 2 leben.tiere.lebenszyklus#2): das Kalb ist kein verkleinertes Alttier — der Nestflüchter wird mit fast
    // fertigen Läufen und großem Kopf auf kurzem Rumpf geboren, die Läufe reifen zuerst, der Rumpf zuletzt (Huftiere: Hammond 1932,
    // der Wachstums-Gradient vom Kopf und den Läufen zur Lende). Je Teil der Anteil am Alttier X(a) = 1 − (1 − geburt)·e^(−a/tau)
    // über das Alter a in Jahren; der Guss trägt Lauf und Kopf RELATIV zum Rumpf (bein = X_bein ÷ X_rumpf, kopf = X_kopf ÷ X_rumpf),
    // die Größe trägt die Welt über die Masse (`_bestandBs`). Die Zahlen: der Lauf ist mit ½ Jahr fertig (Weißwedel, Ft. Hood: die
    // Hinterfuß-Länge des ½-Jährigen ohne Unterschied zum Alttier, reif mit 1,5 Jahren — UNT 2009), Unterkiefer 90 % und Masse 70 %
    // mit 8–10 Monaten (Reh, De Marinis et al. 2019, PLoS ONE 14:e0222150), ein Rehkitz von 1,7 kg trägt 185 mm Hinterfuß
    // (Präparat, museum-digital rlp 831; das Alttier ~ 31 cm gesetzt: 0,6); der Kopf bei Geburt zwischen Lauf und Rumpf (gesetzt,
    // der Gradient); der Rumpf geht mit der Masse (q = 0,06 → q^⅓ = 0,39, leben-core geburtAnteil) und ihrem τ (Hirsch 0,59 Jahre,
    // leben-core reifeS ÷ jahrS). Ab `bis` Jahren die Gestalt des Alttiers (der
    // Sprung dort < 0,5 %). `stufen`: die Alter, in denen die Welt den Leib gießt (je Stufe EINE Vorlage, `jungStufe`). `soll`: das
    // Band der Natur je Alter (Lauf ÷ Rumpf und Kopf ÷ Rumpf, je ÷ das Alttier; gate:tier-anatomie, die Kalb-Linse).
    // DIE NESTHOCKER (Wolf, Fuchs, Bär): das Junge wird winzig und unfertig geboren — großer Kopf auf kurzen Läufen, die Schnauze
    // kurz (`schnauze` = X_schnauze ÷ X_kopf: die Länge des Fangs relativ zum Kopf, das Alttier 1). Welpen tragen mit 1–2 Monaten
    // „unverhältnismäßig große Pfoten und Kopf“ und sind in weniger als einem Jahr erwachsen groß (Wolf Conservation Center 2023);
    // der Fang des Alttiers trägt ~40 % der Schädellänge (mesocephale Caniden), der des Welpen ist kürzer. Der Rumpf bei Geburt
    // ~ (m0 ÷ M)^⅓: Wolf 0,45 ÷ 40 kg → 0,22, Fuchs 0,1 ÷ 6 kg → 0,26, Bär 0,34–0,68 ÷ ~200 kg → 0,13 (Pasitschniak-Arts 1993,
    // Mammalian Species 439); der Bär ist mit 4–6 Jahren ausgewachsen, das Junge folgt der Mutter 1,5–2,5 Jahre. Die Bänder
    // `soll` der Nesthocker sind gesetzt (Richtung belegt: Lauf < 1, Kopf > 1, Fang < 1), die Stufen dort, wo das Junge sichtbar
    // ist (der Welpe vor dem Bau ab ~3 Wochen, das Bärenjunge ab der Höhle mit 3–4 Monaten).
    // DER FANG DES KALBS (Hirsch `schnauze`): der Kiefer wächst länger als der Schädel — am Reh-Unterkiefer ist die Länge mit
    // 8–10 Monaten zu ~90 % ausgewachsen (De Marinis et al.), die Backenzahn-Reihe bricht erst im ersten Jahr durch; am Seitenbild des
    // USFWS-Kalbs (GESTALT_BAND) misst Auge → Nase 0,53 des Kopfs, am Alttier des Buchs 0,586: das Kalb ~0,9. Mit dem Fang wächst
    // die Ganasche (der Kiefer-Ast hinter den Backenzähnen, kopf.ganasche × der Fang des Alters).
    // DAS FLECKENKLEID (`kleid`, nur der Hirsch): ~300 weiße Flecken auf Rücken und Flanken, je 6–13 mm, zwei Reihen längs des
    // Rückgrats, die übrigen gestreut über die Flanken; die Zahl bleibt, die Flecken verblassen mit dem ersten Haarwechsel im
    // Alter von 3–4 Monaten, im Oktober ist das Kitz fleckenlos (Weißwedel; Northern Woodlands „Fawns' Spots“). `blass`: das
    // Alter in Jahren, ab dem das Kleid verblasst und an dem es fort ist. Der Ton ist der hellste der Art (`muster.spiegel`).
    // DIE LÄNGE DES KALB-RUMPFS (`lang`, nur der Hirsch): `rumpf` ist der Maßstab der Masse (q^⅓), die Länge Bug → Sitzbein geht
    // ihm voraus — das Kalb ist lang und flach, die Tiefe der Brust reift zuletzt (Hammond 1932). Am USFWS-Kalb (GESTALT_BAND) misst
    // der Rumpf 1,05 W bei Lauf 0,63 W; der gleichförmig verkleinerte Rumpf des Alttiers trug 0,78 W bei Lauf 0,62 W, die Tiefe
    // stimmte, die Länge fehlte (× 1,35). `lang` = X_lang ÷ X_rumpf trägt die Lage von Schulter und Hüfte und den Überstand von Bug und
    // Sitzbein; Lauf und Kopf bleiben je ÷ den Maßstab (`soll`). Ohne Zeile `lang` 1 (das Alttier Bit für Bit).
    // prettier-ignore
    var JUNG_GESTALT = Object.freeze({
        deer: Object.freeze({
            bis: 3,
            stufen: Object.freeze([0, 0.5, 1]),
            geburt: Object.freeze({ bein: 0.6, kopf: 0.55, rumpf: 0.4, schnauze: 0.44, lang: 0.54 }),
            tau: Object.freeze({ bein: 0.22, kopf: 0.45, rumpf: 0.6, schnauze: 0.45, lang: 0.6 }),
            soll: Object.freeze({
                0: Object.freeze({ bein: [1.3, 1.7], kopf: [1.2, 1.5], schnauze: [0.82, 0.95] }),
                0.5: Object.freeze({ bein: [1.15, 1.4], kopf: [1.05, 1.25], schnauze: [0.92, 1.0] }),
                1: Object.freeze({ bein: [1.05, 1.2], kopf: [1.0, 1.12], schnauze: [0.96, 1.0] }),
            }),
            kleid: Object.freeze({ zahl: 300, reihen: 1, durchM: 0.0095, band: Object.freeze([0.006, 0.013]), blass: Object.freeze([0.25, 0.42]) }),
        }),
        wolf: Object.freeze({
            bis: 1.5,
            stufen: Object.freeze([0.15, 0.5]),
            geburt: Object.freeze({ bein: 0.2, kopf: 0.4, rumpf: 0.25, schnauze: 0.24 }),
            tau: Object.freeze({ bein: 0.3, kopf: 0.12, rumpf: 0.25, schnauze: 0.3 }),
            soll: Object.freeze({
                0.15: Object.freeze({ bein: [0.75, 0.95], kopf: [1.25, 1.6], schnauze: [0.5, 0.8] }),
                0.5: Object.freeze({ bein: [0.88, 1.0], kopf: [1.03, 1.2], schnauze: [0.78, 0.95] }),
            }),
        }),
        fox: Object.freeze({
            bis: 1,
            stufen: Object.freeze([0.1, 0.35]),
            geburt: Object.freeze({ bein: 0.21, kopf: 0.42, rumpf: 0.26, schnauze: 0.24 }),
            tau: Object.freeze({ bein: 0.2, kopf: 0.08, rumpf: 0.17, schnauze: 0.2 }),
            soll: Object.freeze({
                0.1: Object.freeze({ bein: [0.75, 0.95], kopf: [1.25, 1.6], schnauze: [0.5, 0.8] }),
                0.35: Object.freeze({ bein: [0.88, 1.0], kopf: [1.03, 1.2], schnauze: [0.78, 0.95] }),
            }),
        }),
        bear: Object.freeze({
            bis: 6,
            stufen: Object.freeze([0.4, 1.4]),
            geburt: Object.freeze({ bein: 0.12, kopf: 0.22, rumpf: 0.14, schnauze: 0.12 }),
            tau: Object.freeze({ bein: 1.4, kopf: 0.6, rumpf: 1.2, schnauze: 1.2 }),
            soll: Object.freeze({
                0.4: Object.freeze({ bein: [0.75, 0.95], kopf: [1.3, 1.8], schnauze: [0.5, 0.8] }),
                1.4: Object.freeze({ bein: [0.85, 1.0], kopf: [1.1, 1.4], schnauze: [0.7, 0.92] }),
            }),
        }),
    });
    // Die Gestalt des Jungtiers der Art `art` (ART_GESTALT-Schlüssel) im Alter a (Jahre): { bein, kopf, rumpf, schnauze } — bein
    // und kopf je ÷ den Rumpf, rumpf der Anteil des Rumpfs am Alttier, schnauze der Fang ÷ den Kopf (ohne Zeile `schnauze` 1).
    // Ohne Zeile der Art, ohne Alter oder ab `bis`: das Alttier (1, 1, 1, 1).
    function jungGestalt(art, alter) {
        var J = JUNG_GESTALT[art];
        if (!J || typeof alter !== "number" || !isFinite(alter) || alter >= J.bis) return { bein: 1, kopf: 1, rumpf: 1, schnauze: 1, lang: 1 };
        var a = Math.max(0, alter);
        var X = function (teil) {
            return 1 - (1 - J.geburt[teil]) * Math.exp(-a / J.tau[teil]);
        };
        var r = X("rumpf"),
            k = X("kopf");
        return { bein: X("bein") / r, kopf: k / r, rumpf: r, schnauze: typeof J.geburt.schnauze === "number" ? X("schnauze") / k : 1, lang: typeof J.geburt.lang === "number" ? X("lang") / r : 1 }; // prettier-ignore
    }
    // Das Kleid des Jungtiers im Alter a (Jahre): 1 das volle Fleckenkleid, 0 fort (smoothstep über `kleid.blass`); ohne Zeile 0.
    function jungKleid(art, alter) {
        var J = JUNG_GESTALT[art];
        if (!J || !J.kleid || typeof alter !== "number" || !isFinite(alter)) return 0;
        var q = Math.max(0, Math.min(1, (alter - J.kleid.blass[0]) / (J.kleid.blass[1] - J.kleid.blass[0])));
        return 1 - q * q * (3 - 2 * q);
    }
    // DAS JUGENDKLEID DES FRISCHLINGS (Feral Hogs Extension „Coat Coloration“: ein dunkler Rückenstrich und je Seite 3–4 dunkle
    // Längsbänder im Wechsel mit gelblichen; Animals 2024 14:2109: über Rücken und beide Flanken): v der Umfang vom Rückgrat (0)
    // zur Bauchmitte (1), Periode 0,14, hell und dunkel je die halbe Periode bis zur Bauchkante 0,84 → 0 dunkel … 1 hell.
    // Der lebende Frischling (`fellFarbe`) und sein Kadaver (ZERFALL `fellTon`) lesen dasselbe Gesetz.
    function frischStreif(v) {
        var q = Math.max(0, Math.min(1, (0.5 - 0.5 * Math.cos((2 * Math.PI * v) / 0.14) - 0.3) / 0.4)),
            k = Math.max(0, Math.min(1, (v - 0.76) / 0.08));
        return q * q * (3 - 2 * q) * (1 - k * k * (3 - 2 * k));
    }
    // Das Streifenkleid im Alter w (Wochen): 1 voll, 0 fort — es verblasst mit 10–16 Wochen (Briedermann 1990); nur das Wildschwein.
    function frischKleid(art, w) {
        if (art !== "wildschwein" || typeof w !== "number" || !isFinite(w)) return 0;
        var q = Math.max(0, Math.min(1, (w - 10) / 6));
        return 1 - q * q * (3 - 2 * q);
    }
    // Die Guss-Stufe eines Tiers im Alter a (Jahre): die nächste der `stufen` der Art — null ab der Mitte über der letzten (das
    // Alttier des Buchs) und für Arten ohne Zeile. Die Welt gießt je Stufe EINE Vorlage (stamm `_jungGuss`).
    function jungStufe(art, alter) {
        var J = JUNG_GESTALT[art];
        if (!J || typeof alter !== "number" || !isFinite(alter)) return null;
        var S = J.stufen,
            n = S.length - 1;
        if (alter >= S[n] + (S[n] - S[n - 1]) / 2) return null;
        for (var i = 0; i < n; i++) if (alter < (S[i] + S[i + 1]) / 2) return S[i];
        return S[n];
    }
    // DER WURF (Karte 2 leben.tiere.lebenszyklus#2): die Mutter der Nesthocker wirft EINMAL im Jahr einen Wurf — im EINEN Jahr des
    // Planeten (planet-core RAFFUNG.jahrS, dasselbe, das leben-core refS und `_jungGuss` lesen) —, und das Junge tritt aus dem Bau,
    // wenn es sichtbar wird: im Fenster `eintritt` (Tage nach dem Frühlings-Äquinoktium = Phase 0 des Jahrs) im Alter `alter`
    // (Jahre). Je Art die Kopfzahl des Wurfs (`kopf`: ab `ab` Jungen je Anteil einer mehr). Rotfuchs: Würfe von im Mittel 5 Welpen
    // (4–6), geworfen im März und April nach 52 Tagen Tragzeit, 4–5 Wochen im Bau (FEIS Vulpes vulpes; wildlifeonline „Red Fox
    // Breeding“) → aus dem Bau 1. April bis 30. Mai. Braunbär: im Mittel 2,16 ± 0,74 Junge je Wurf, geboren Ende Januar bis Anfang
    // Februar in der Höhle (Schweden, Friebe et al. 2014, PLoS ONE 9:e101410; hier 1 · 2 · 3 Junge zu 20 · 45 · 35 %: 2,15 ± 0,73),
    // aus der Höhle im April oder Mai (NPS; Kantabrien 1. April bis 16. Mai, im Mittel am 28. April) — mit knapp 3 Monaten. Der Wolf
    // wirft im Gau (leben-core ZEIT_JAGD.anker.welpen, Boertje 1992; sein Tag ZEIT_JAGD.jaeger.wurfTage): er trägt hier keine Zeile.
    // DIE GEBURT IM BAU und DAS ERSCHEINEN sind zwei Fenster derselben Mutter (gtx-wolf-jahr): `geburt` (Tage zum Äquinoktium,
    // negativ = im Winter davor) und `eintritt`, gleich breit; das Alter des Jungen beim Austritt ist ihr Abstand, `alter` =
    // (eintritt − geburt) ÷ die Tage des Jahrs des Planeten — keine eigene Zahl. Braunbär: geboren am 26. Januar ± 12 Tage (Friebe
    // et al. 2014, Mittel ± 1,9 SD: 4. Januar bis 18. Februar = Tag −75 bis −30) → 87 Tage im Bau. Rotfuchs: geworfen 1. März bis
    // 29. April (Tag −19 bis 40, FEIS) → 31 Tage im Bau. Bis hier trug das Gesetz nur das Erscheinen und ein Alter 0,235 · 0,085 a.
    // DAS REH (jung1, lebenszyklus#2) ist ein Nestflüchter, der ABLIEGT: das Kitz liegt in den ersten 2–3 Wochen versteckt im Gras,
    // die Ricke kommt nur zum Säugen (die strenge Ablieger-Phase, Kauffert et al. 2023) — `geburt` ist das Setzen, `eintritt` der Tag,
    // an dem es der Ricke folgt (14 Tage). Gesetzt im Mittel am 22. Mai bzw. 5. Juni, 80 % binnen 24–26 Tagen (Linnell & Andersen
    // 1998, J. Zool. 244:497; Bayern im Mittel am 15. Mai) → 5. Mai bis 4. Juni (Tag 46 bis 76), es folgt ab dem 19. Mai. Der Wurf:
    // 30 % eins, 67 % Zwillinge, 3 % Drillinge (Bayern, Embryonen) → 1,73 Kitze. Ohne Zeile warf die Ricke zu jeder Zeit EIN Kitz.
    // DER HIRSCH (jung1): das Kalb fällt Ende Mai bis Anfang Juni (Rum, Clutton-Brock & Guinness 1975, Behaviour 55; Clutton-
    // Brock et al. 1982) — 20. Mai bis 19. Juni (Tag 61 bis 91: 80 % binnen 24 Tagen, wie das Reh bei Linnell & Andersen) — und
    // liegt die erste Woche ab, dann folgt es dem Tier (Tag 68 bis 98). EIN Kalb (Zwillinge < 1 %). Der Gau liest dieselbe Zeile
    // (stamm `_gauWirt` → leben-core `wirt.beute.setz`); die Kälber je Kuh und Jahr trägt dort die Rate der Beute (Verme 1969).
    function wurfZeile(kopf, geburt, eintritt) {
        if (!(geburt[1] - geburt[0] === eintritt[1] - eintritt[0] && eintritt[0] > geburt[0])) throw new Error("WURF_GESETZ: Geburt " + geburt + " und Eintritt " + eintritt + " sind nicht gleich breit"); // prettier-ignore
        return Object.freeze({
            kopf: kopf,
            geburt: Object.freeze(geburt),
            eintritt: Object.freeze(eintritt),
            get alter() {
                var P = typeof globalThis !== "undefined" ? globalThis.__planetCore : null;
                if (!(P && P.PLANET_ERDE && P.PLANET_ERDE.jahrTage > 0)) throw new Error("tetrapoda WURF_GESETZ: der Planet fehlt (planet-core.js PLANET_ERDE.jahrTage) — das Alter im Bau"); // prettier-ignore
                return (eintritt[0] - geburt[0]) / P.PLANET_ERDE.jahrTage;
            },
        });
    }
    // prettier-ignore
    var WURF_GESETZ = Object.freeze({
        fox: wurfZeile(Object.freeze({ ab: 4, anteil: Object.freeze([1 / 3, 1 / 3, 1 / 3]) }), [-19, 40], [12, 71]),
        bear: wurfZeile(Object.freeze({ ab: 1, anteil: Object.freeze([0.2, 0.45, 0.35]) }), [-75, -30], [12, 57]),
        reh: wurfZeile(Object.freeze({ ab: 1, anteil: Object.freeze([0.3, 0.67, 0.03]) }), [46, 76], [60, 90]),
        deer: wurfZeile(Object.freeze({ ab: 1, anteil: Object.freeze([1]) }), [61, 91], [68, 98]),
    });
    // DAS TEMPO DES LEBENS je Art (lebenszyklus#2): leben-core trägt die Zeit des Lebens allometrisch (lebensdauerS ∝ M^0,2 am
    // Wolf-Anker, reifeS, das Wachstum τ ∝ M^¼) — keiner Gattung gehörend. Die Bären leben langsamer als ihre Masse sagt (Winterruhe):
    // Braunbär frei 20–30 a (ADW Ursus arctos; NPS ältester 35 a) gegen 10,0 a der Allometrie, reif mit 4–6 a (ADW) gegen 2,1 a — EIN
    // Faktor der Zeit 2,5 trägt beide (25,1 a · 5,3 a): Alter, Reife, Tod und Wachstum der Art laufen um ihn langsamer. Ohne Zeile 1.
    var LEBENS_ZEIT = Object.freeze({ bear: 2.5 });
    function lebensZeit(art) {
        return LEBENS_ZEIT[art] || 1;
    }
    // Das Fenster des Wurfs der Art zur Phase `phase` des Jahrs (0 = Frühlings-Äquinoktium) in einem Jahr von `jahrTage` Tagen:
    // { an: steht die Phase im Fenster, anteil: das Fenster ÷ das Jahr } — null ohne Zeile.
    function wurfFenster(art, phase, jahrTage) {
        var W = WURF_GESETZ[art];
        if (!W) return null;
        if (!(jahrTage > 0) || typeof phase !== "number" || !isFinite(phase)) throw new Error("wurfFenster: Phase " + phase + ", Jahr " + jahrTage + " Tage"); // prettier-ignore
        var tag = (((phase % 1) + 1) % 1) * jahrTage;
        return { an: tag >= W.eintritt[0] && tag < W.eintritt[1], anteil: (W.eintritt[1] - W.eintritt[0]) / jahrTage };
    }
    // Die Kopfzahl eines Wurfs der Art aus EINEM Zug des Wirts (`zug` → [0, 1)); ohne Zeile 1, kein Zug.
    function wurfKopf(art, zug) {
        var W = WURF_GESETZ[art];
        if (!W) return 1;
        var u = zug(),
            A = W.kopf.anteil;
        for (var i = 0; i < A.length - 1; i++) if ((u -= A[i]) < 0) return W.kopf.ab + i;
        return W.kopf.ab + A.length - 1;
    }
    // Die mittlere Kopfzahl eines Wurfs der Art (ohne Zeile 1).
    function wurfMittel(art) {
        var W = WURF_GESETZ[art];
        if (!W) return 1;
        var s = 0;
        for (var i = 0; i < W.kopf.anteil.length; i++) s += W.kopf.anteil[i] * (W.kopf.ab + i);
        return s;
    }
    var GATTUNG_STREUUNG = Object.freeze({ cv: 0.05, grenze: 2.5, achsen: Object.freeze(["size", "neck", "leg", "build"]) });
    function gattungDerWelt(recId, saat, mittel) {
        if (!GATTUNGEN[recId]) return null;
        var b = {},
            k;
        for (k in GATTUNGEN[recId]) b[k] = GATTUNGEN[recId][k];
        if (mittel && typeof mittel === "object") for (k in mittel) b[k] = mittel[k]; // das lebende Rezept der Art ist ihr Mittel
        var out = {};
        for (k in b) out[k] = b[k];
        if (saat === undefined || saat === null || saat === "") return out;
        var s = String(saat) + "|" + recId,
            h = 2166136261;
        for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
        var A = GATTUNG_STREUUNG.achsen;
        for (var a = 0; a < A.length; a++) {
            // Box-Muller aus zwei Würfen der Achse; gestutzt bei ± grenze σ, gerastert auf 1e-9 (die Wände der Potenzen)
            var u1 = vogelWurf(h, a, 0, 0) || 1e-12,
                u2 = vogelWurf(h, a, 0, 1);
            var z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(6.283185307179586 * u2);
            z = Math.max(-GATTUNG_STREUUNG.grenze, Math.min(GATTUNG_STREUUNG.grenze, z));
            out[A[a]] = Math.round(b[A[a]] * Math.exp(GATTUNG_STREUUNG.cv * z) * 1e9) / 1e9;
        }
        return out;
    }
    // ── Die Stand-Pose (byte-treu Lab Z.96; das CPG-Kopplungsnetz Z.80 fiel mit dem Pass-Netz, Tiere H3) ──
    // prettier-ignore
    var STAND_POSE = [[0.02,-0.03,0.05,0.02],[0.02,-0.03,0.05,0.02],[-0.02,0.02,0.05,-0.02],[-0.02,0.02,0.05,-0.02]];
    // ── Die Emotions-Bewegungsprofile (byte-treu Lab Z.130–135) — das motion-Feld: die HALTUNG der Stimmung. Die Fußfolge
    //    (phases) fiel mit der Gangart aus dem Tempo (GANG_FOLGE, Meisterkarte Tiere H3): das Muster folgt der Physik ──
    // prettier-ignore
    var MOTION = {
    idle:{freq:0.25,bodyX:0,bodyZ:0,headX:-0.01,headY:0,ear:0.15,tailAmp:0.10,tailRate:0.5,tension:0.9,bob:0.002,sway:0.006,kpMul:1.0},
    joy:{freq:3.2,bodyX:-0.04,bodyZ:0.02,headX:0.04,headY:0,ear:0.05,tailAmp:0.38,tailRate:5.5,tension:1.0,bob:0.020,sway:0.025,kpMul:0.55},
    hunt:{freq:0.9,bodyX:0.10,bodyZ:0,headX:-0.12,headY:0,ear:0.0,tailAmp:0.02,tailRate:0.15,tension:1.6,bob:0.002,sway:0.002,kpMul:1.8},
    flee:{freq:9.0,bodyX:0.05,bodyZ:0,headX:0.01,headY:0,ear:-0.22,tailAmp:0.006,tailRate:11.0,tension:1.5,bob:0.030,sway:0.010,kpMul:1.5},
    alert:{freq:0.08,bodyX:-0.03,bodyZ:0,headX:-0.06,headY:0,ear:0.08,tailAmp:0.04,tailRate:0.6,tension:1.2,bob:0.001,sway:0.001,kpMul:1.3},
    showcase:{freq:0.1,bodyX:0,bodyZ:0,headX:-0.02,headY:0,ear:0.12,tailAmp:0.16,tailRate:0.4,tension:0.9,bob:0.002,sway:0.012,kpMul:1.0},
    // SCHWIMM-HEIMAT (rein additive DATEN-Zeile): der PADDEL-GANG — die Paddel-Folge
    // traegt GANG_FOLGE.paddeln, Nase ueber Wasser (headX +), Schwanz als Ruder (tailAmp/Rate),
    // gedaempftes Bob (das Wasser traegt). Der Wirt schaltet ihn ueber den
    // Koerper-ZUSTAND "schwimmen" (_motionProfileName, nie ueber Emotionen).
    schwimmen:{freq:2.2,bodyX:0.06,bodyZ:0,headX:0.08,headY:0,ear:-0.05,tailAmp:0.28,tailRate:2.4,tension:1.1,bob:0.004,sway:0.02,kpMul:0.9}
    };

    // ── KREATUR-LEBEN (rein additive DATEN-Zeilen): die VERHALTENS-SEELE des
    // Showcase (joy: Spielverbeugung/Bocksprung/Drehen · hunt: Pirschen/
    // Erstarren/Pounce · alert: Scannen/Schnappen · idle: Schuetteln/Gaehnen)
    // als REISENDE Daten — plus die Beduerfnis-Stimmungen tag (Weiden der
    // Pflanzenfresser) und nacht (Ruhen). Jede Aktion ist ein kurzer Profil-
    // Overlay des Baum-Gangs (profil-Felder ueberlagern das MOTION-Preset)
    // plus Sonder-Kanaele: dreh rad (Ganzkoerper-Drehung ueber die Dauer),
    // kopfSweep rad (Kopf-Pendel), rollAmp/rollRate (Schuettel-Rolle), hop true
    // (die Aktion springt: die Hoehe ist das Freude-Gesetz freude.hopHochM/
    // hopBasisM, der Abflug v0 = sqrt(2*g*h) mit GANG_GESETZ.g — VERTRAGS-AKT
    // Welle L 07.10.: der Abflug in m/s fiel, er war der Zwilling der Hoehe), tempo (Bewegungs-Faktor
    // waehrend der Aktion; 0 = innehalten). stimmung waehlt je Gemuetslage
    // die Aktions-Liste + den Takt alle=[min,max] Sekunden (der Wirt jittert
    // deterministisch aus der Kreatur-Identitaet — kein Zufall). Der Wirt
    // waehlt/stempelt (updateCreatures), der Baum-Gang traegt den Overlay
    // (_animateTierBaum). must-ignore: fremde Leser ueberlesen das Feld.
    var VERHALTEN = {
        aktionen: {
            playbow: { dauer: 1.2, profil: { freq: 0.3, bodyX: 0.35, headX: 0.3, tailAmp: 0.5, tailRate: 6 }, tempo: 0 }, // SCHAU-BEFUND 17.07.: Verbeugung senkt die FRONT (bodyX war -0.35 = Heck im Boden)
            bound: { dauer: 0.9, profil: { freq: 5.5, bob: 0.05 }, hop: true, tempo: 1.3 },
            spin: { dauer: 1.1, profil: { freq: 4.0 }, dreh: 6.283, tempo: 0.2 },
            stalk: { dauer: 2.6, profil: { freq: 0.7, bodyX: 0.12, headX: -0.14 }, tempo: 0.45 },
            freeze: { dauer: 1.4, profil: { freq: 0.02, tension: 1.8 }, tempo: 0 },
            pounce: { dauer: 0.7, profil: { freq: 6.0, bodyX: 0.2, bob: 0.06 }, hop: true, tempo: 1.6 },
            scan: { dauer: 1.8, profil: { freq: 0.06, headX: -0.08 }, kopfSweep: 0.5, tempo: 0 },
            snap: { dauer: 0.5, profil: { headX: 0.22, freq: 1.5 } },
            shake: { dauer: 0.8, profil: { freq: 0.2 }, rollAmp: 0.35, rollRate: 14, tempo: 0 },
            yawn: { dauer: 1.3, profil: { headX: -0.3, freq: 0.05 }, tempo: 0 },
            grasen: { dauer: 6.0, profil: { headX: 0.95, freq: 0.12, tailAmp: 0.18, tailRate: 1.2 }, tempo: 0.15 }, // SCHAU-BEFUND 17.07.: 0.4 = Maul 23 Grad ueber dem Boden; 0.95 senkt die Nase ins Gras
            // DER KADAVER WIRD GEFRESSEN (Meisterkarte Tiere H3): der Kopf senkt sich in den Riss, der Leib steht
            fressen: { dauer: 4, profil: { headX: 0.95, freq: 0.1, bodyX: 0.08, tailAmp: 0.12, tailRate: 1.6 }, tempo: 0 },
            ruhen: { dauer: 16, profil: { freq: 0.04, bodyX: 0.05, headX: 0.2, tailAmp: 0.03, tailRate: 0.3 }, tempo: 0 }, // SCHAU-BEFUND 17.07.: -0.08 hob die Brust; Ruhe senkt Rumpf+Kopf leicht
        },
        stimmung: {
            joy: { aktionen: ["playbow", "bound", "spin"], alle: [4, 9] },
            jagd: { aktionen: ["stalk", "freeze", "pounce"], alle: [3, 7] },
            alert: { aktionen: ["scan", "snap"], alle: [2, 5] },
            idle: { aktionen: ["scan", "shake", "yawn"], alle: [7, 16] },
            tag: { aktionen: ["grasen", "scan"], alle: [10, 22] },
            nacht: { aktionen: ["ruhen", "yawn"], alle: [8, 18] },
            fressen: { aktionen: ["fressen"], alle: [0, 0.4] },
            // SCHLUSS-WELLE (Spiegel-Zensus 17.07., rein additive DATEN-Zeile):
            // die SCHWELLEN des Verhaltens-Ticks — ab wann das Gemuet die
            // Stimmung waehlt (chaos→alert, joy→joy), wann Nacht ist (Sonnen-
            // Sinus unter nachtSin: die Lichtphase des ETHOGRAMM_GESETZ, Tiere K4)
            // und wer weidet (diet ≤ weideDiet).
            // KEINE Stimmungs-Zeile (kein aktionen/alle) — die Leser der
            // Stimmungs-Tabelle ueberspringen den Schluessel (must-ignore).
            schwellen: { chaos: 0.5, joy: 0.5, nachtSin: -0.15, weideDiet: 0.5 },
        },
        // KREATUR-SEELE (Spiegel-Zensus 17.07., rein additive DATEN-Zeilen):
        // die VERHALTENS-ZAHLEN der Welt-Wesen wohnen im Evolutions-Gesetzbuch —
        // jagd (Witterung + Biss des Raubtiers) · furcht (Wariness-Gewichte +
        // Flucht) · temperament (Resonanz-Signaturen + Gegenwehr-Profile +
        // Floor) · wandern (Leine/Schlendern + Emotions-Modulation). Der Wirt
        // liest memoisiert + fail-soft (AnazhRealm._verhaltenGesetz); seine
        // Literal-Bloecke (CREATURE_HUNT/CREATURE_NATURE/TEMPERAMENT_*/
        // CREATURE_CHARAKTER) sind der zahlen-gleiche Fallback — die
        // KREATUR-SEELEN-PARITAETS-WAND im Vertrag-Validator erzwingt die
        // Gleichheit. must-ignore: fremde Leser ueberlesen die Bloecke.
        jagd: {
            speedBoost: 1.45, // Jagd ist schneller als Schlendern, langsamer als Flucht (1.6)
            strikeCooldownSec: 1.6, // s — zwischen zwei Bissen
            damageMul: 0.8, // × dem damage-Stat des Wesens
            fearHpFrac: 0.5, // unter dieser HP-Fraktion wird Schaden zur FURCHT (threatened)
            triumphWindowSec: 20, // s — ein Jaeger, so frisch er biss, gebiert beim Fall TRIUMPH
            // DER SPIELER IST BEUTE WIE JEDES TIER (oekologie.K4, VERTRAGS-AKT 26.10.): seine Witterung reicht scentRangeM wie die
            // jedes Leibs, der Wind traegt sie; radius (12 m, eine Spieler-Reichweite ohne Wind und Hunger) fiel.
            scentRangeM: 50, // m — Beute-Wittern ueber das Geruch-Feld (weiter als Sehen), Tier und Spieler
            // DER BISS IST DER ANSPRUNG (Welle LF kampf 09.10., VERTRAGS-AKT): gebissen wird im Ansprung (aktionen.pounce),
            // wenn der Kopf der Gestalt den Leib des Ziels beruehrt — die Reichweite ist der Weg des Ansprungs (pounce.tempo ×
            // tempoEinheit × seine Dauer), die Hetze haelt, wo das Maul den Leib erreicht. strikeRange (2,4 m um die Mitten,
            // jede Gestalt) und pirschStoppM (1,6 m) fielen: Bisse ohne Geste aus 1,36–2,39 m (Leben-Schau 07.10., K-D13).
            // DIE JAGD SCHLIESST SICH (Welle LF 08.10., VERTRAGS-AKT): der Jaeger pirscht (unbemerkt bis pirschSichtM),
            // bezieht im Rudel seinen Platz auf dem Ring hetzM um das Ziel (die Flanke) und hetzt von dort im Sprint der
            // Gestalt (STEUER_GESETZ.sprint); Beute ist, wer nicht wild ist und hoechstens beuteMasse × die eigene Masse
            // traegt (der Baer ist keine Beute des Wolfs). Vorher folgte er einem Gradienten, der vom Ziel fortzeigte,
            // im Schritt-Tempo: 0 Bisse in 3600 Takten, der Sprinter entkam immer (Leben-Schau 07.10.).
            hetzM: 6, // m — von hier hetzt der Jaeger (der Ring, auf dem das Rudel seine Plaetze bezieht)
            pirschSichtM: 5, // m — einen pirschenden Jaeger bemerkt die Beute erst hier (einen hetzenden, sobald ihr Auge ihn sieht)
            // DIE EINE MASSE (V18.536): das Volumen der Gestalt × MASSSTAB.dichteKgM3 (Fuchs 15 · Wolf 64 · Hirsch 94 · Baer
            // 335 kg bei Groesse 1) — ein grosser Fleischfresser schlaegt Beute um seine eigene Masse und darueber (Carbone
            // et al. 2007): der Wolf (64 kg) den Hirsch (94 kg), nie den Baeren (335 kg).
            beuteMasse: 2.0, // × die eigene Masse (kg) — schwerer ist keine Beute
        },
        // DER KREISLAUF SCHLIESST SICH (Meisterkarte Tiere H3, VERTRAGS-AKT 20.10.): ein gefallener Leib ist ein KADAVER mit
        // Zustand — sein Fleisch (kg: fleischAnteil × die EINE Masse des Leibs; Huftiere ~60 % essbar) und sein Alter (die
        // Uhr seines Falls). Jeder Nicht-Pflanzenfresser (diet ueber temperament.gattung.pflanzDiet) wittert ihn ueber das
        // Geruch-Feld (_scentAt, Quelle = das Fleisch, Reichweite jagd.scentRangeM), geht hin und frisst: in fressSec fuellt ein
        // leerer Magen (magenAnteil × die eigene Masse; Mech 2003: ein Wolf frisst bis ~20 % seiner Masse) — ein Kadaver ohne
        // Fleisch sinkt in die Erde. Der Magen leert sich in verdauSec; erst unter hungerAnteil jagt und frisst das Tier
        // wieder (satt jagt keine Beute). Vorher lag der Riss 90 s ohne Zustand und sank, kein Tier sah ihn an.
        aas: {
            fleischAnteil: 0.6, // × die Masse des Leibs (kg) — das Fleisch des Kadavers
            magenAnteil: 0.2, // × die eigene Masse (kg) — so viel frisst ein Tier auf einmal
            fressSec: 60, // s — so lange fuellt ein leerer Magen
            verdauSec: 600, // s — so lange leert sich ein voller
            hungerAnteil: 0.5, // unter diesem Anteil des Magens jagt und frisst das Tier
        },
        furcht: {
            // noticeRadius (22 m für jede Gattung, jede Farbe, jeden Boden) fiel mit dem AUGE DER ART (auge-der-art, VERTRAGS-AKT
            // 24.11.): fern davon ignoriert das Wesen den Spieler, wo sein Auge ihn nicht sieht (SINNES_GESETZ, `_kreaturSiehtM`).
            menaceFromChaos: 1.3, // Aggression/Zorn verschreckt am staerksten
            menaceFromSorrow: 0.5, // Trauer verunsichert etwas
            calmFromPeace: 0.9, // Ruhe laedt ein
            calmFromJoy: 0.5, // Freude lockt
            // DIE NATUR ist das Temperament der Gattung (Welle LF 08.10., VERTRAGS-AKT): der Mut der Art (0 scheu … 1
            // wehrhaft, aus profile.fleeMul) wiegt die Wariness — die Substanz-Gewichte (dichte/haerte/lebendig) fielen,
            // die Tiere sind tag-gleich (Lehre 8: jeder Hirsch stand neugierig bei Wariness −1,0).
            mutGewicht: 0.9, // Natur-Term (2·mut − 1)·mutGewicht: scheu −0,9 … wehrhaft +0,9
            boldFromBond: 0.9, // Bindung macht mutig in Spieler-Naehe
            friedenMenace: 0.3, // frieden daempft die Bedrohung stark
            schoepferMenace: 0.1, // schoepfer: die Welt ist ruhig
            curiousThreshold: -0.2, // Wariness darunter → neugierig (naeher)
            fleeThreshold: 0.3, // Wariness darueber → scheu (fort)
            fleeRadius: 14, // m — innerhalb davon flieht ein verschrecktes Wesen aktiv
            combatFearWariness: 1.5, // ein getroffenes Wesen ist garantiert ueber der Flucht-Schwelle
            fearSec: 5, // s — wie lange die Kampf-Furcht (fearUntil) anhaelt
            // DIE BEUTE WAEHLT IHRE LAGE GEGEN DEN WIND (Karte 2 erleben.kopplung.wahrnehmung#2, wind-wahl, additiv): dieselbe Fahne,
            // die den Jaeger fuehrt (_scentAt am EINEN Wind), liest die Beute — sie aest gegen den Wind (die Nase deckt, was vor ihr
            // liegt, die Fahne ihres Leibs zieht hinter sie); steht ihre Lage (windWahlLageS), wacht ihr Auge, wo die Nase nicht
            // traegt, und sie flieht quer aus ihrer Fahne, wo der Jaeger in ihr steht. windWahl ist das Gewicht der Zuege, getragen
            // von der Schaerfe der Fahne (1 − σ/u: in der Windstille gibt es keine Seite);
            // 0 = die windblinde Beute bis wind-wahl. Mech 1966 (Isle Royale): die Woelfe zogen gegen den Wind auf ihre Beute, die
            // Elche merkten sie in 7 Jagden zuerst ueber den Geruch und verliessen den Ort.
            windWahl: 0.5,
            // DIE RAST DER LAGE (wind-wahl): so lange steht die Beute ohne Flucht im Wind mit Seite, bis ihr Auge die Seite windab
            // bewacht, die ihr die Nase nicht traegt (der Anstieg linear; Flucht und Windstille beginnen sie neu) — die eben
            // angekommene Beute hat keine Lage gewaehlt, ihr bleibt der Jaeger windab ungemerkt (die Witterung #1)
            windWahlLageS: 30,
            // DER FUEHLBARE WIND (Beaufort, WMO: Stufe 1 „leiser Zug" 0,3–1,5 m/s zeigt die Richtung nur im Rauch, keine Windfahne
            // dreht sich; ab Stufe 2 „leichte Brise" 1,6 m/s fuehlt das Gesicht den Wind): darunter hat die Beute keine Seite zu waehlen
            windWahlFuehlMS: 1.6,
        },
        temperament: {
            // DAS TEMPERAMENT DER GATTUNG (Welle LF 08.10., VERTRAGS-AKT): aus der Ernaehrung (Dial diet) und der EINEN
            // Masse des Leibs (kg: das Volumen der Gestalt × MASSSTAB.dichteKgM3, beim Wirt _leibMasse) —
            // temperamentDerGattung. Ein Fleischfresser mit Masse jagt (wild), ohne sie ist er scheu; ein Pflanzenfresser
            // ist ein Fluchttier (scheu), erst als Koloss wehrhaft; dazwischen wehrt sich, wer Masse hat (wehrhaft), sonst
            // sanft. Die Substanz-Signaturen und ihr Floor fielen: die Tiere sind tag-gleich, Hirsch und Fuchs blieben
            // „wehrhaft" (Leben-Schau 07.10., D16/K-D12).
            gattung: {
                fleischDiet: 0.75, // diet ab hier: Fleischfresser
                pflanzDiet: 0.25, // diet bis hier: Pflanzenfresser (Fluchttier)
                jagdKg: 21.5, // kg — ab hier schlaegt ein Fleischfresser grosse Beute (Carbone et al. 2007; Wolf ab Groesse 0,7)
                wehrKg: 200, // kg — ab hier wehrt sich ein Allesfresser (der Baer ab Groesse 0,84, das Jungtier nicht)
                kolossKg: 600, // kg — ab hier wehrt sich auch ein Fluchttier (der Hirsch erst als Gigant, ab Groesse 1,86)
            },
            profile: {
                wehrhaft: { strike: 0.45, strikeChaos: 0.3, strikeCap: 0.8, counterMul: 0.7, fleeMul: 0.5 },
                wild: { strike: 0.3, strikeChaos: 0.5, strikeCap: 0.85, counterMul: 0.85, fleeMul: 0.7 },
                sanft: { strike: 0, strikeChaos: 0, strikeCap: 0, counterMul: 0, fleeMul: 1.0 },
                scheu: { strike: 0, strikeChaos: 0, strikeCap: 0, counterMul: 0, fleeMul: 1.7 },
            },
        },
        wandern: {
            speedMulMin: 0.6, // Klemm-Boden der Charakter-Geschwindigkeit (stats.speed / STAT-Base 7)
            speedMulMax: 1.6, // Klemm-Deckel
            // die Leine um den Anker ist das Streifgebiet der Art (leben-core streifRadiusM: Masse × Kost, Lindstedt et al. 1986);
            // die Grund-Leine 18 m ± 10 m ueber die Mut-Achse × bodySize fiel (wander-spieltag: der Hirsch streifte 17 m am Tag)
            anchorPull: 1.2, // Heim-Zug jenseits der Leine (× speed, geklemmt auf 1×)
            strideSec: 2.5, // s — die Wander-Schritt-Periode (deterministisch aus netId × Slot)
            wanderSpeedMul: 0.45, // Wander-Tempo relativ zur vollen Bewegungs-Geschwindigkeit
            chaosGain: 0.5, // Moment-chaos → fahriger (mehr Amplitude + kuerzere Schritte)
            sorrowDamp: 0.4, // Moment-sorrow → gedaempfter
            ampFloor: 0.3, // Boden der Emotions-Modulation (schlurfen, nie einfrieren)
        },
        // ── DIE SCHLUSS-WELLE (Spiegel-Zensus 17.07., rein additive DATEN-
        // Zeilen): die letzten neun Stamm-Literale mit tetrapoda-Heimat kehren
        // ins Evolutions-Gesetzbuch heim — freude (Joy-Tempo + Huepf-Hoehen) ·
        // separation (Herden-Abstand) ·
        // aufgaben (Gefaehrten-Tempi + Halt-Distanzen) · herde (Schwarm-
        // Kohaesion) · wasser (Ufer-Scheu) — plus
        // stimmung.schwellen oben (furcht.neugierStoppM fiel mit dem persoenlichen Raum, Welle LF). Der Wirt liest
        // fail-closed via AnazhRealm._verhaltenGesetz (Kern-Pflicht); die
        // Werte sind byte-gleich den historischen Stamm-Literalen.
        // must-ignore: fremde Leser ueberlesen die Bloecke. ──
        // DAS SPRUNG-GESETZ (Welle L 07.10.): die Huepf-Hoehe ist die EINE Quelle eines Sprungs — der Wirt
        // (creatureJump) springt froh hopHochM, sonst hopBasisM, mit dem Abflug v0 = sqrt(2*g*h). Der lineare
        // Faktor sprung.impulsProM (Hoehe -> m/s) fiel mit dem Abflug in m/s der Aktionen (VERTRAGS-AKT).
        freude: {
            tempoMul: 2, // ein frohes Wesen bewegt sich doppelt so lebhaft
            hopHochM: 1.2, // m — der frohe Huepfer
            hopBasisM: 0.8, // m — der Grund-Huepfer (ein Wesen, das nicht froh ist)
        },
        // Die Groesse eines Tiers wuerfelt kein Band mehr (die vier Wurf-Baender fielen, leben-erbe): sie ist Physik seines Erbes
        // ueber das Alter (leben-core.js, __lebenCore.masseZurZeit), ihre Grenzen die des Gesetzes (__lebenCore.spanne).
        separation: {
            // DER PERSOENLICHE RAUM (Welle LF 08.10., VERTRAGS-AKT): je Leib die Koerper-Kugel (die waagrechte Spanne der
            // Gestalt um ihre Mitte, beim Wirt halb + Radius des Leibs, in Hueft-Hoehen der Art und Groesse) × raumKugel; der
            // Paar-Raum zweier Tiere ist die Summe, auch zum Spieler (seine Wand-Kapsel × raumKugel). Darin stoesst die
            // Separation, die Herde zieht nicht, die Neugier haelt an. Vorher galt fuer jede Art 1,6 m × bodySize, die
            // neugierige Schar kroch auf 0,7 m zusammen und durchdrang sich und den Spieler (Leben-Schau 07.10.).
            raumKugel: 1.3, // × Koerper-Kugel — der Raum, den ein Leib um sich haelt
            strength: 1.5, // Abstoss-Gewicht (× speed) bei voller Deckung; linear → 0 am Radius-Rand
        },
        aufgaben: {
            followHaltM: 3.5, // m — Standard-Halte-Abstand des Folgens
            followTempo: 4.0, // m/s — Folgen ist sichtbar schneller als Wandern
            gatherHaltM: 1.5, // m — bei dieser Distanz zur Ziel-Architektur erntet die Kreatur
            gatherTempo: 3.0, // m/s — etwas langsamer als Folgen, damit Sammeln sichtbar bleibt
            uebergabeM: 2.0, // m — bei dieser Distanz zum Schoepfer uebergibt die Kreatur die Ernte
            bauAbstandM: 4.0, // m — so weit vom Schoepfer entfernt baut die Kreatur
            bauTempo: 3.0, // m/s — analog Sammeln (sichtbar-aktiv, ohne Hetze)
            trinkHaltM: 1.5, // m — am Wasser-Punkt angekommen beginnt die Pause
            trinkDauerS: 2.5, // s — die sichtbare Trink-Geste am Ufer
            trinkSuchM: 40, // m — max Suchradius zum naechsten Wasser-Punkt
            trinkTempo: 3.0, // m/s — sichtbares Gehen zum Ufer
        },
        herde: {
            // (Welle LF 08.10., VERTRAGS-AKT): im Paar-Raum zieht kein Nachbar, das Fenster und der Zug messen in ihm und im
            // Tempo des Tiers — vorher zog jeder Nachbar ab 1 m mit 0,5 m/s, mehr als die Separation stiess.
            fensterRaum: 2.5, // × Paar-Raum — bis dahin zieht die Schar zusammen
            gewicht: 0.5, // × Tempo des Tiers — der Zug je Nachbar
            maxNachbarn: 6, // Kohaesions-Budget je Wesen (dann bricht der Scan ab)
            wurf: { abstandRaum: 1.3 }, // DIE GEBURT WIRFT GRUPPEN (G4a 16.10.): der Abstand der Geworfenen in Paar-Raeumen (ausserhalb des Raums, im Fenster fensterRaum); die Kopfzahl ist Art × Lebensraum (HERDE_GESETZ, tiere.masse#1)
        },
        wasser: {
            tiefenScheuM: 1.5, // m — tiefer scheut das Wesen die Tiefe und strebt zum Ufer
            schwimmTiefeM: 0.5, // m — ab dieser Tiefe schwimmt der Koerper am Spiegel (statt Grund)
            uferBias: 1.5, // × speed — der Ufer-Zug der Tiefen-Scheu auf die freie Richtung
        },
    };

    // ═══════════════════════════════════════════════════════════════════════
    //  B4 PARAMS — die fuenf Lab-Slider als DATEN (worlds/tetrapoda/index.html
    //  Z.42–51: min/max/step/value + die law-Zeilen woertlich).
    // ═══════════════════════════════════════════════════════════════════════
    var PARAMS = [
        {
            id: "size",
            lab: "Groesse",
            min: 1.0,
            max: 4.0,
            step: 0.1,
            def: 2.4,
            law: "Beinmuskel = 0.42 x (Groesse/2.4)^0.67 -- Allometrie",
            grp: "KOERPER",
        },
        {
            id: "neck",
            lab: "Nacklaenge",
            min: 0.15,
            max: 0.4,
            step: 0.01,
            def: 0.263,
            law: "Nackwinkel = 35 + (Laenge-0.26)x300, 5..72 -- laenger = aufrichtiger",
            grp: "KOERPER",
        },
        {
            id: "leg",
            lab: "Beinlaenge",
            min: 0.15,
            max: 0.35,
            step: 0.01,
            def: 0.22,
            law: "Gangtempo = sqrt(Beinlaenge/0.22) x 1.2 -- Froude",
            grp: "KOERPER",
        },
        {
            id: "diet",
            lab: "Ernaehrung",
            min: 0,
            max: 1,
            step: 0.05,
            def: 1.0,
            law: "Fanglaenge, Augenpos. -- Carnivor kurz+vorne, Herbivor lang+seitlich",
            grp: "KOERPER",
        },
        {
            id: "build",
            lab: "Statur",
            min: 0,
            max: 1,
            step: 0.05,
            def: 0.42,
            law: "Muskel, Bauchtiefe, Beindicke -- schlank bis massiv",
            grp: "KOERPER",
        },
    ];

    // ═══════════════════════════════════════════════════════════════════════
    //  B1 REZEPTE (Vertrags-Form) — die vier klickbaren Gattungen: kind
    //  "kreatur", s = die fuenf Dials, fx.motion = das v1.1-Komponenten-Feld
    //  (Profile + CPG + Stand-Pose, JSON-klonbar), fx.place {mode:"none"}
    //  (Spawn ueber den Hof, nie Worldgen — der Fahrplan-Entscheid).
    // ═══════════════════════════════════════════════════════════════════════
    var PRESETS = (function () {
        var out = {};
        var labels = {
            wolf: "Wolf",
            fox: "Fuchs",
            bear: "Baer",
            deer: "Hirsch",
            reh: "Reh",
            wildschwein: "Wildschwein",
            // die Zugtiere (GATTUNGEN `zug`)
            pferd: "Pferd",
            maultier: "Maultier",
            esel: "Esel",
            onager: "Onager",
            rind: "Rind",
            wasserbueffel: "Wasserbueffel",
            rentier: "Rentier",
            japanrind: "Japanrind",
        };
        for (var id in GATTUNGEN) {
            if (!Object.prototype.hasOwnProperty.call(GATTUNGEN, id)) continue;
            out[id] = {
                kind: "kreatur",
                lab: labels[id] || id,
                s: Object.assign({}, GATTUNGEN[id]),
                fx: {
                    place: { mode: "none" },
                    motion: {
                        presets: JSON.parse(JSON.stringify(MOTION)),
                        standPose: JSON.parse(JSON.stringify(STAND_POSE)),
                    },
                    // KREATUR-LEBEN — die Verhaltens-Seele reist im Rezept (additiv, must-ignore).
                    verhalten: JSON.parse(JSON.stringify(VERHALTEN)),
                },
            };
        }
        return out;
    })();

    // ════════════════════════════════════════════════════════════════════
    // ALTLASTEN-NULL HERZ (V18.449) — DIE EINE ANATOMIE-QUELLE.
    // Das Vierbeiner-Skelett-GESETZ wohnt im Evolutions-Gesetzbuch (diesem
    // Kern), nicht im Stamm: die Archetyp-Proportionen (Referenz-vermessen)
    // + der Skelett-Bauer (reine Daten+Mathe -> Part-Liste; MESHFREI §8 —
    // kein Mesh, der Host/Ofen backt). Der Stamm DELEGIERT hierher; der
    // Worker trägt denselben Kern — EIN Gesetz, alle Leser.
    // (Verbatim aus dem Stamm gewandert — byte-gleicher Guss, Batterie-belegt.)
    // ════════════════════════════════════════════════════════════════════
    var ARCHETYPES = Object.freeze({
        balanced: {
            legFrac: 0.5,
            segRatio: 1.0,
            torsoL: 0.58,
            torsoW: 0.32,
            torsoH: 0.42,
            neckFrac: 0.24,
            neckTilt: 0.55,
            headFrac: 0.24,
            tailFrac: 0.34,
            eyeFront: 0.4,
            kneeFwd: 0.05,
        },
        deer: {
            legFrac: 0.6,
            segRatio: 0.82,
            torsoL: 0.54,
            torsoW: 0.28,
            torsoH: 0.44,
            neckFrac: 0.34,
            neckTilt: 0.5,
            headFrac: 0.21,
            tailFrac: 0.16,
            eyeFront: 0.12,
            kneeFwd: 0.055,
        },
        wolf: {
            legFrac: 0.54,
            segRatio: 1.0,
            torsoL: 0.6,
            torsoW: 0.3,
            torsoH: 0.44,
            neckFrac: 0.22,
            neckTilt: 0.46,
            headFrac: 0.26,
            tailFrac: 0.42,
            eyeFront: 0.5,
            kneeFwd: 0.06,
        },
        bear: {
            legFrac: 0.42,
            segRatio: 1.2,
            torsoL: 0.62,
            torsoW: 0.46,
            torsoH: 0.52,
            neckFrac: 0.16,
            neckTilt: 0.42,
            headFrac: 0.26,
            tailFrac: 0.12,
            eyeFront: 0.35,
            kneeFwd: 0.05,
        },
        bigcat: {
            legFrac: 0.48,
            segRatio: 1.0,
            torsoL: 0.62,
            torsoW: 0.36,
            torsoH: 0.48,
            neckFrac: 0.16,
            neckTilt: 0.38,
            headFrac: 0.27,
            tailFrac: 0.5,
            eyeFront: 0.75,
            kneeFwd: 0.065,
        },
        weasel: {
            legFrac: 0.2,
            segRatio: 1.0,
            torsoL: 0.86,
            torsoW: 0.22,
            torsoH: 0.24,
            neckFrac: 0.16,
            neckTilt: 0.5,
            headFrac: 0.2,
            tailFrac: 0.5,
            eyeFront: 0.35,
            kneeFwd: 0.03,
        },
        horse: {
            legFrac: 0.62,
            segRatio: 0.78,
            torsoL: 0.58,
            torsoW: 0.3,
            torsoH: 0.46,
            neckFrac: 0.32,
            neckTilt: 0.46,
            headFrac: 0.22,
            tailFrac: 0.3,
            eyeFront: 0.12,
            kneeFwd: 0.05,
        },
    });

    function buildSkeleton(g) {
        g = g || {};
        const bodyMat = g.bodyMat || "stein";
        const limbMat = g.limbMat || bodyMat;
        const headMat = g.headMat || limbMat;
        const SH = g.shapes || {};
        const torsoShape = SH.torso || "box";
        const limbShape = SH.limb || "limb";
        const headShape = SH.head || "sphere";
        const snoutShape = SH.snout || "limb";
        const s = g.size || 1;
        const bodyCol = g.bodyColor;
        const limbCol = g.limbColor;
        const parts = [];
        const add = (shape, material, x, y, z, sx, sy, sz, rot, col, extra) => {
            const p = { shape, material, position: { x, y, z }, size: { x: sx, y: sy, z: sz } };
            if (rot && (rot.x || rot.y || rot.z)) p.rotation = rot;
            if (typeof col === "number") p.color = col;
            if (extra) Object.assign(p, extra);
            parts.push(p);
            return p;
        };
        // wahrerguss System B — die BIOMECHANISCHE ARCHETYP-Grammatik (Form folgt Funktion,
        // recherchiert): Wolf/Reh/Bär/Wiesel/Pferd/Großkatze unterscheiden sich in Bein-Anteil,
        // Glied-Gliederung (distal schlanker), Hals/Kopf, Rumpf-Breite/Höhe, Augen-FRONTALITÄT
        // (Jäger vorwärts ~0.7 / Pflanzenfresser seitlich ~0.12), Neigung. EIN Schema, viele
        // Tiere. TAG-NEUTRAL: nur Längen/Positionen/Anzahl variieren (gleiche Shapes+Materialien
        // → der compound-MAX bleibt unverändert; GEMESSEN diag-genom Affinität-Band).
        const A = g.archetype || ARCHETYPES.balanced || {};
        const af = (k, d) => (A && A[k] != null ? A[k] : d);
        const BL = (g.bodyLen != null ? g.bodyLen : 1.0) * s; // Körper-Länge = Referenz
        const torsoLen = BL * af("torsoL", 0.55);
        const torsoW = BL * af("torsoW", 0.3);
        const torsoH = BL * af("torsoH", 0.36);
        const legLen = BL * af("legFrac", 0.5);
        const legR = BL * af("legR", 0.05);
        const neckLen = BL * af("neckFrac", 0.24);
        const neckTilt = af("neckTilt", 0.55); // +y-Ende nach vorn-oben (rotV: (0,cos,sin))
        const headFull = BL * af("headFrac", 0.22);
        const headR = headFull * 0.5;
        const tailLen = BL * af("tailFrac", 0.34);
        const eyeFront = af("eyeFront", 0.4);
        const stanceX = torsoW * 0.42; // Beine leicht INNERHALB der Körper-Kante (Bein überlappt den Leib)

        // (1) RUMPF — die ZWEI LASTTRAGENDEN BLÖCKE (Reh-Referenz, Schöpfer-Tafel; „ein
        //     Tierkörper ist gebaute Topologieoptimierung"): ein tiefer BRUSTKORB (Thorax,
        //     vorn-tief, die dominante Masse) + ein hohes BECKEN (Kruppe, hinten), verbunden
        //     durch eine leichtere Lende mit Bauch-Einzug. Die Topline ist GEKRÜMMT (Widerrist
        //     → Senke → Kruppe), nie gerade (Spore-Lektion: die gerade Oberlinie liest tot).
        //     ALLE Massen sind KONVEX + überlappend → der smin verschmilzt sie zu EINEM Leib
        //     OHNE Front-Mulde (der alte 5-Kugel-Spine erzeugte den konkaven Brust-Krater).
        //     TAG-NEUTRAL: nur torsoShape + bodyMat, allein Längen/Positionen variieren.
        const barrel = g.bodyBarrel !== false;
        const bodyLen = torsoLen * 1.7; // sichtbare Körper-Länge entlang z
        // ── DER KÖRPER ALS REGEL (Schöpfer „schärfe die Regel statt zu brute-forcen — kein fetter
        //    Ball"): ZWEI KURVEN + ein PROFIL, an N Stationen abgetastet — KEINE hand-platzierten
        //    Blobs. · TOPLINE yTop(zf): die Rücken-Kurve (Widerrist hoch · Rücken · Kruppe hoch).
        //    · TIEFE depth(zf): die Brust-Tiefe nach UNTEN (Ribcage tief · Flanke getuckt · Becken).
        //    · BREITE width(zf): die SCHMALE Körper-Breite. Jede Station ist ein ANISOTROPES
        //    Ellipsoid (x schmal, y tief, z = Scheibe) → Rücken = yTop, Bauch = yTop − depth: die
        //    tiefe SCHMALE Brust + der Flanken-Tuck EMERGIEREN aus den Profilen. Reh-Referenz-
        //    Parameter (Archetyp/Genom variieren sie). TAG-NEUTRAL (torsoShape+bodyMat; Maße zählen
        //    nicht in die Compound-Tags).
        const lerpCurve = (cps, zf) => {
            if (zf >= cps[0][0]) return cps[0][1];
            for (let i = 1; i < cps.length; i++)
                if (zf >= cps[i][0]) {
                    const t = (zf - cps[i][0]) / (cps[i - 1][0] - cps[i][0]);
                    return cps[i][1] + (cps[i - 1][1] - cps[i][1]) * t;
                }
            return cps[cps.length - 1][1];
        };
        // ANIMAL-ANATOMIE (Hunde-/ARAP-Referenz): ein Tier ist eine HÄNGEBRÜCKE — ein tiefer SCHMALER
        // Brustkorb + ein hohes Becken, verbunden durch eine LEICHTE Lende mit scharfem Flanken-TUCK
        // (der Bauch zieht sich HOCH). KEIN Barrel. Tiefe ≫ Breite. Widerrist + Kruppe als Anker.
        const toplineCP = af("topline", 0) || [
            [0.5, 0.46], // Brust-Ansatz
            [0.34, 0.52], // WIDERRIST hoch (Schulterblatt)
            [0.08, 0.4], // Rücken
            [-0.16, 0.38], // Lende
            [-0.32, 0.5], // KRUPPE hoch (Becken)
            [-0.5, 0.4], // Schwanz-Ansatz (rund, nicht spitz)
        ];
        const depthCP = af("depthProfile", 0) || [
            [0.5, 0.5], // Brisket rund-blunt vorn (kein Raketen-Prow)
            [0.34, 1.02], // tiefer BRUSTKORB — die dominante Masse, hängt tief
            [0.12, 0.92], // Rippen
            [-0.06, 0.4], // FLANKEN-TUCK — der Bauch zieht sich HOCH (die Taille des Tiers)
            [-0.3, 0.74], // Becken/Schenkel-Masse
            [-0.5, 0.44], // Heck rund (nicht spitz)
        ];
        const widthCP = af("widthProfile", 0) || [
            [0.5, 0.4], // schmale runde Brust vorn
            [0.3, 0.6], // Brustkorb (breiteste Stelle — aber SCHMAL: ein Tier ist tief, nicht breit)
            [0.0, 0.42], // schmale Lende
            [-0.3, 0.6], // Kruppe/Hinterhand (etwas breiter)
            [-0.5, 0.42], // Heck rund
        ];
        // der dichte Kern (verborgen) — trägt die dichte-Tags.
        // kleiner dichte-Kern im BRUSTKORB (trägt die dichte-Tags — Größe geht NICHT in die Tags ein);
        // klein + vorn-oben → er füllt NICHT den Flanken-Tuck (der alte große Mittel-Kern war ein
        // Haupt-Treiber des Barrel-Blobs, GEMESSEN am Render).
        add(
            torsoShape,
            bodyMat,
            0,
            torsoH * 0.12,
            torsoLen * 0.24,
            torsoW * 0.34,
            torsoH * 0.32,
            torsoLen * 0.34,
            null,
            bodyCol
        );
        let bellyShoulder = -torsoH * 0.3,
            bellyHip = -torsoH * 0.3;
        if (barrel) {
            const NS = 13;
            for (let i = 0; i < NS; i++) {
                const zf = 0.5 - (i / (NS - 1)) * 1.0; // +0.5 … −0.5 (Front → Heck)
                const yTop = lerpCurve(toplineCP, zf) * torsoH;
                const depth = Math.max(0.06, lerpCurve(depthCP, zf) * torsoH);
                const width = Math.max(0.06, lerpCurve(widthCP, zf) * torsoW);
                const cy = yTop - depth * 0.5; // Top ≈ Topline (Rücken), Bauch hängt um depth
                const sliceZ = (bodyLen / (NS - 1)) * 1.5; // leichter überlappend (feiner gesampelt) → der Flanken-TUCK überlebt statt verschmiert zu werden
                add(torsoShape, bodyMat, 0, cy, zf * bodyLen, width, depth, sliceZ, null, bodyCol);
                if (Math.abs(zf - 0.34) < 0.07) bellyShoulder = yTop - depth; // Bauch an der Schulter
                if (Math.abs(zf + 0.28) < 0.07) bellyHip = yTop - depth; // Bauch an der Hüfte
            }
        }

        // (2) BEINE — schlanke gegliederte Streben aus dem BAUCH jeder Station (Kragträger): das
        //     obere Glied tief im Bauch verankert (glatte Emergenz, kein Pin-Kneif), das untere
        //     sehnig-dünn, ein flacher HUF-Donor am Boden. Vorderbein fast gerade, Hinterbein
        //     Z-gebogen (Stifle/Sprunggelenk — die Reh-Signatur). Vier Paare → Stützpolygon (Ω-Φ2).
        const shoulderZ = torsoLen * 0.5;
        const hipZ = torsoLen * 0.48;
        const segBetween = (ax, ay, az, bx, by, bz, r) => {
            const dy = by - ay,
                dz = bz - az;
            const len = Math.hypot(bx - ax, dy, dz) || 0.01;
            add(
                limbShape,
                limbMat,
                (ax + bx) / 2,
                (ay + by) / 2,
                (az + bz) / 2,
                r * 2,
                len,
                r * 2,
                { x: Math.atan2(dz, dy), y: 0, z: 0 },
                limbCol
            );
        };
        const hoofCol = typeof limbCol === "number" ? (limbCol >> 1) & 0x7f7f7f : limbCol; // dunkler Huf (tag-neutral)
        const embedY = torsoH * 0.08;
        const groundY = Math.min(bellyShoulder, bellyHip) - legLen; // gemeinsamer Boden → Füße auf einer Ebene
        // WURZEL 2 (lebendiger-koerper §2½ — MUSKEL ALS DYNAMIK): die Hinterhand ist der Gang-MOTOR
        // (Gluteus/Biceps femoris erzeugen das Spitzen-Hüft-Drehmoment beim Abstoß), das Vorderbein
        // die passive STREBE/der Stoßdämpfer. Muskel-Querschnitt ∝ Spitzen-Gang-Drehmoment — das liegt
        // in Ω-CHRONOS (DYNAMIK), nicht Ω-PHYSIS (STATIK: ein Tisch steht ohne einen einzigen Muskel).
        // Darum trägt die Hinterhand eine große PROXIMALE Masse (verdicktes Oberglied + ein Schenkel-
        // Bauch an der Kruppe), das Vorderbein eine kleinere Schulter; DISTAL bleibt sehnig-dünn (die
        // distale Leichtigkeit echter Läufer = niedrige Glied-Trägheit). Die Muskel-Kapsel überlappt
        // Leib + Oberglied → der smin verschmilzt sie zu EINEM muskulösen Massiv (kein aufgeklebter
        // Blob — die Mr.-Potato-Lehre). TAG-NEUTRAL: limb + limbMat (im Compound-MAX schon da, Maße
        // zählen nicht), die Masse bleibt INNERHALB der Körper-AABB (sizeFactor-stabil, V18.208).
        const hindMotor = af("hindMotor", 0.95); // Propulsions-Anteil der Hinterhand (Läufer hoch)
        const foreMotor = af("foreMotor", 0.5); // Vorderbein = Strebe (leichter)
        const muscleScale = af("limbMuscle", 1.0);
        // DIGITIGRADE Z-FALTUNG (Hunde-/ARAP-Referenz, die Schöpfer-Tafel): ein Tier steht auf den
        // ZEHEN — das Bein faltet Hüfte→Stifle(hoch,vorn)→SPRUNGGELENK(mittig, HOCH über dem Boden)→
        // Zehen. Das HOHE Hock/Handwurzel-Gelenk + der lange ~vertikale Mittelfuß ist die Signatur,
        // die das Tier vom plumpen Stelzen-Tisch trennt. fold = {stifleH, stifleZ, hockH, hockZ, toeZ}
        // (H = Höhe als Anteil der Beinhöhe über Boden, Z = Versatz in legLen — aus der Referenz).
        const buildLeg = (sgnX, belly, zPos, fold, motor) => {
            const x = sgnX * stanceX;
            const topY = belly + embedY; // Hüft-/Schulter-Gelenk, tief im Bauch verankert
            const drop = topY - groundY; // ganze Beinhöhe
            const m = Math.max(0, motor || 0) * muscleScale;
            const stifleY = groundY + drop * fold.stifleH,
                stifleZ = zPos + legLen * fold.stifleZ;
            const hockY = groundY + drop * fold.hockH, // das HOHE Sprung-/Handwurzelgelenk
                hockZ = zPos + legLen * fold.hockZ;
            const toeZ = zPos + legLen * fold.toeZ;
            const upperR = legR * (1.15 + m * 0.6); // Femur/Humerus proximal bemuskelt ∝ Motor
            segBetween(x, topY, zPos, x, stifleY, stifleZ, upperR); // Femur/Humerus
            segBetween(x, stifleY, stifleZ, x, hockY, hockZ, legR * 0.74); // Tibia/Radius (sehnig)
            segBetween(x, hockY, hockZ, x, groundY + legR * 0.5, toeZ, legR * 0.56); // Mittelfuß (dünn, ~vertikal)
            // MUSKEL-BAUCH — Kruppe/Schenkel (Heck) bzw. Schulter (vorn) am proximalen Glied.
            if (m > 0.12) {
                const bz = zPos + (zPos < 0 ? -legLen * 0.04 : legLen * 0.03);
                const by2 = topY - drop * 0.16;
                segBetween(
                    x * 0.86,
                    belly + embedY * 1.4,
                    bz,
                    x * 0.95,
                    by2,
                    stifleZ - legLen * 0.02,
                    legR * (0.95 + m * 1.4)
                );
            }
            // PFOTE — flach am Boden, die Zehen vorn (überlappt den Mittelfuß → smin verbindet).
            add(
                "box",
                limbMat,
                x,
                groundY + legR * 0.5,
                toeZ + legR * 0.55,
                legR * 1.2,
                legR * 0.85,
                legR * 2.1,
                null,
                hoofCol
            );
        };
        // Fore = straffer (Stütze), Hind = stärker gefaltet (Motor) — beide digitigrad, Hock HOCH.
        const foreFold = { stifleH: 0.62, stifleZ: -0.03, hockH: 0.3, hockZ: 0.04, toeZ: 0.06 };
        const hindFold = { stifleH: 0.64, stifleZ: 0.13, hockH: 0.33, hockZ: -0.05, toeZ: 0.03 };
        buildLeg(-1, bellyShoulder, shoulderZ, foreFold, foreMotor); // Vorderbein
        buildLeg(1, bellyShoulder, shoulderZ, foreFold, foreMotor);
        buildLeg(-1, bellyHip, -hipZ, hindFold, hindMotor); // Hinterbein
        buildLeg(1, bellyHip, -hipZ, hindFold, hindMotor);

        // (3) HALS + (4) KOPF — Neigung aus der Rolle. Der Hals verbindet die Rumpf-Front mit dem
        //     Kopf; rotV: ein y-Glied mit rotation.x=θ zeigt sein +y-Ende nach (0,cosθ,sinθ) =
        //     vorn-oben. Der Kopf sitzt am Hals-Ende; er trägt den ANKER + die Augen-FRONTALITÄT.
        const neckCY = torsoH * 0.34,
            neckCZ = torsoLen * 0.64; // Hals an der Brust-FRONT des langen Leibs
        const dirY = Math.cos(neckTilt),
            dirZ = Math.sin(neckTilt);
        // THROAT-BRIDGE — eine ~kubische torsoShape-Masse (→ Kugel im Feld) füllt den Hals-Brust-
        // Reentrant; ohne sie liest der dünne Hals auf der großen Brust von VORN als konkaver
        // Kehl-Krater. torsoShape+bodyMat → tag-neutral (Box in beiden Seelen-Sets; Größe geht
        // nicht in die Compound-Tags ein).
        add(
            torsoShape,
            bodyMat,
            0,
            neckCY * 0.5,
            neckCZ * 0.92,
            torsoW * 0.78,
            torsoH * 0.5,
            torsoLen * 0.41,
            null,
            bodyCol
        );
        add(
            limbShape,
            limbMat,
            0,
            neckCY,
            neckCZ,
            legR * 2.3,
            neckLen,
            legR * 1.9,
            { x: neckTilt, y: 0, z: 0 },
            limbCol
        );
        const headCY = neckCY + dirY * (neckLen * 0.5 + headR * 0.55);
        const headCZ = neckCZ + dirZ * (neckLen * 0.5 + headR * 0.55);
        add(headShape, headMat, 0, headCY, headCZ, headFull * 0.92, headFull * 0.86, headFull * 1.12, null, limbCol, {
            bodyRole: "head",
            eyeFront,
        });
        // MAUL/SCHNAUZE — nach vorn (rotation x≈1.5 → fast +z). Länge aus der Rolle: ein
        // Pflanzenfresser (eyeFront niedrig) trägt ein längeres Grasmaul, ein Jäger ein
        // kürzeres, tieferes (höhere Bisskraft). reference-first an den Tier-Fotos.
        const muzzleLen = headR * (1.05 + (1 - eyeFront) * 0.85);
        const muzzleW = headR * (0.95 - eyeFront * 0.1);
        add(
            snoutShape,
            headMat,
            0,
            headCY - headR * 0.16,
            headCZ + headR * 0.82,
            muzzleW,
            muzzleLen,
            muzzleW,
            { x: 1.5, y: 0, z: 0 },
            limbCol
        );

        // (5) SCHWANZ — im HECK VERANKERT (die Wurzel überlappt den Rumpf → kein schwebender
        //     Stummel, der reference-Fix), nach hinten-unten via segBetween (die Metaball-Haut
        //     verschmilzt ihn mit dem Körper).
        const tRootZ = -torsoLen * 0.62,
            tRootY = torsoH * 0.18; // Schwanz-Wurzel am HECK des langen Leibs
        // dicker Schwanz-ANSATZ (torsoH·0.2, tapert zur Spitze) → liest als Schwanz, der aus dem
        // Körper wächst, statt als dünner Stummel, den die Körper-Masse verschluckt. Der Ansatz
        // SITZT im Heck (überlappt die Hüft-Wirbel) → verbindet ohne Kneif.
        segBetween(0, tRootY, tRootZ, 0, tRootY - tailLen * 0.5, tRootZ - tailLen * 0.82, torsoH * 0.2);

        // (6) ACCESSOIRES — Hörner + Rücken-Kamm (symmetrisch/zentral → Template unverbogen).
        if (g.horns) {
            const hornShape = SH.horn || "cone";
            const hl = BL * af("hornFrac", 0.18);
            for (const sgnX of [-1, 1])
                add(
                    hornShape,
                    headMat,
                    sgnX * headR * 0.7,
                    headCY + headR * 1.0,
                    headCZ - headR * 0.2,
                    headR * 0.55,
                    hl,
                    headR * 0.55,
                    { x: -0.3, y: 0, z: sgnX * 0.3 },
                    limbCol
                );
        }
        if (g.crest) {
            const crestShape = SH.crest || "cone";
            for (let i = 0; i < 3; i++)
                add(
                    crestShape,
                    limbMat,
                    0,
                    torsoH * 0.45,
                    torsoLen * (0.2 - i * 0.2),
                    legR * 0.9,
                    legR * 2.4,
                    legR * 0.7,
                    null,
                    limbCol
                );
        }
        return parts;
    }

    // Dial→Archetyp-Achsen (axis = base + mul·dial, aufs deer-Paar geeicht;
    // die Lab-Slider-Semantik als DATEN — verbatim aus dem Stamm gewandert):
    //   neck→neckFrac · leg→legFrac (Einheiten-Brücke) · build→torsoW ·
    //   diet→eyeFront (Carnivor frontal, Herbivor lateral). BEWUSST unmapped:
    //   size (stats-tragende V18.208-Tarierung, kein Render-Dial).
    var DIAL_MAP = Object.freeze([
        Object.freeze({ dial: "neck", axis: "neckFrac", base: 0, mul: 1 }),
        Object.freeze({ dial: "leg", axis: "legFrac", base: 0, mul: 0.6 / 0.28 }),
        Object.freeze({ dial: "build", axis: "torsoW", base: 0, mul: 1 }),
        Object.freeze({ dial: "diet", axis: "eyeFront", base: 0.12, mul: 0.63 }),
    ]);

    // ULTRAGUSS U4 — DIE DIAL→TIER-ALLOMETRIE (verbatim aus dem Lab gewandert;
    // die EINE Quelle für Lab-Anatomie UND jeden künftigen Leser). Reine Mathe:
    // dials {size, neckLen, legLen, diet, build} → ~25 abgeleitete Größen
    // (Muskel-Skalierung ^0.67 · Schädel ^0.25 · Schnauze/Auge aus diet ·
    // Fell-Dichten · Farb-Triade). MESHFREI §8 — Zahlen, keine Meshes.
    // KONVERGENZ III — der CHOKEPOINT versteht BEIDE Wortschätze: das Studio-Buch
    // spricht kurz (neck/leg — GATTUNGEN/DIAL_MAP), die Lab-Slider lang (neckLen/
    // legLen); fehlende Dials fallen auf die Wolf-Referenz (NaN-Wand — nie mit
    // undefined rechnen, sonst kollabiert der Baum zu NaN-Matrizen).
    // DIE WINKEL DER GLIED-ACHSEN gegen die Lotrechte (Grad, die Lab-Formeln): Oberarm, Unterarm, Mittelhand, Oberschenkel,
    // Schienbein, Mittelfuß — die EINE Quelle für Bau, Reichweite, Pfoten und Fell-Zeilen. `gliedWinkel(P, name)` (Radiant) trägt die
    // Haltung der Schwere (`P.beinHaltung`, deriveTierParams): sin θ × beinHaltung (≤ 1: die Achse rückt nur zur Lotrechten).
    var GLIED_WINKEL = Object.freeze({ hum: 25, rad: 10, meta: 15, fem: 35, tib: 45, metaT: 5 });
    // DIE LÄNGEN DER GLIED-ACHSEN des Hinterbeins (× legLen × H): Oberschenkel, Schienbein, Mittelfuß — die Lab-Zahlen, wie oben
    // die EINE Quelle für Bau, Reichweite, Pfoten und Fell-Zeilen (`gliedLaenge(P, name)`).
    var GLIED_LAENGE = Object.freeze({ fem: 1.27, tib: 1.73, metaT: 1.18 });
    // DAS HINTERBEIN DER ZUGTIERE (Kulturwagen, additiv; ART_GESTALT bein.sprung · roehre · knie · glied, Quellen dort): das Bein
    // der Familie statt der Z-Hocke des Hirschs. Die Röhre steht, wie gesetzt (roehre gegen die Lotrechte); das Schienbein =
    // 180° + Röhre − Sprung; der Oberschenkel = 180° − Knie − Schienbein (knie 0: der Oberschenkel des Hirschs, GLIED_WINKEL.fem).
    // Die Längen im Verhältnis `glied` (0: die Lab-Verhältnisse GLIED_LAENGE), so skaliert, dass die Hüfte genau so hoch steht wie
    // mit GLIED_WINKEL und GLIED_LAENGE (die Reichweite des Baus, `hindYReach` in bauTier, samt der Stand-Pose STAND_POSE[2]) —
    // Rumpf, Kruppe, Widerrist und Masse der Art bleiben, das Bein ändert nur seine Gestalt. Nur wer `zug` trägt und ein `sprung`
    // hat, fragt hier; die alten Arten (ohne `zug`) und das Rentier (sprung 0, das Bein des Hirschs) lesen GLIED_WINKEL und
    // GLIED_LAENGE wie zuvor, Bit für Bit.
    var HINTER_BEIN = {};
    function hinterBein(P) {
        if (!P || !P.zug) return null;
        var art = ART_ZUG.arten[Math.round(P.zug) - 1];
        if (!art) return null;
        if (art in HINTER_BEIN) return HINTER_BEIN[art];
        var b = ART_GESTALT[art].bein;
        if (!(b.sprung > 0)) return (HINTER_BEIN[art] = null);
        var r = Math.PI / 180,
            sp = STAND_POSE[2],
            hRH = sp[0] + sp[1],
            hTR = hRH + sp[2],
            hTM = hTR + sp[3];
        var metaT = b.roehre,
            tib = 180 + b.roehre - b.sprung,
            fem = b.knie > 0 ? 180 - b.knie - tib : GLIED_WINKEL.fem;
        var g = b.glied && b.glied[0] > 0 ? b.glied : [GLIED_LAENGE.fem, GLIED_LAENGE.tib, GLIED_LAENGE.metaT];
        var hoeheAlt =
            GLIED_LAENGE.fem * Math.cos(GLIED_WINKEL.fem * r + hRH) +
            GLIED_LAENGE.tib * Math.cos(GLIED_WINKEL.tib * r + hTR) +
            GLIED_LAENGE.metaT * Math.cos(GLIED_WINKEL.metaT * r + hTM);
        var s = hoeheAlt / (g[0] * Math.cos(fem * r + hRH) + g[1] * Math.cos(tib * r + hTR) + g[2] * Math.cos(metaT * r + hTM));
        return (HINTER_BEIN[art] = Object.freeze({
            winkel: Object.freeze({ fem: fem, tib: tib, metaT: metaT }),
            laenge: Object.freeze({ fem: s * g[0], tib: s * g[1], metaT: s * g[2] }),
        }));
    }
    function gliedLaenge(P, name) {
        var hb = hinterBein(P);
        return hb ? hb.laenge[name] : GLIED_LAENGE[name];
    }
    function gliedWinkel(P, name) {
        var grad = GLIED_WINKEL[name];
        if (name === "fem" || name === "tib" || name === "metaT") {
            var hb = hinterBein(P);
            if (hb) grad = hb.winkel[name];
        }
        var a = (grad * Math.PI) / 180,
            h = P && typeof P.beinHaltung === "number" && isFinite(P.beinHaltung) ? P.beinHaltung : 1;
        return h === 1 ? a : Math.asin(Math.sin(a) * h);
    }
    function deriveTierParams(d) {
        d = d || {};
        var fin = function (v, alt) {
            return typeof v === "number" && isFinite(v) ? v : alt;
        };
        var size = fin(d.size, 2.4),
            neckLen = fin(d.neckLen, fin(d.neck, 0.263)),
            legLen = fin(d.legLen, fin(d.leg, 0.22)),
            diet = fin(d.diet, 1),
            build = fin(d.build, 0.42);
        // die Potenz auf 1e-9 gerastert (S1 Wände, das Muster cc26c7d8 — wie skullR unten): die Bein-Muskel-Zahl trägt
        // das letzte Bit von pow sonst bis in die Gelenke des Ofens (Plattform-Probe: 2 Klassen kippten).
        var legMuscle = 0.42 * (Math.round(Math.pow(size / 2.4, 0.67) * 1e9) / 1e9) + (build - 0.5) * 0.3;
        legMuscle = Math.max(0.1, Math.min(0.9, legMuscle));
        // DIE SCHWERE DER WELT IM BEIN (Karte 2 leben.evolution.fremde-physik#1): `schwere` = g/g_Erde, das Wort der Welt (der Wirt
        // reicht es nur, wenn es von der Erde abweicht, stamm/koerper-leib.js `_ofenKreaturDials`). Das Bein trägt das GEWICHT,
        // m·g: Knochen- und Muskel-Fläche der Säuger folgen ihm mit W^0,72–0,80, weil die aufrechte Haltung den Hebel mit W^0,25
        // hebt und die Muskel-Kraft so nur mit W^0,75 wachsen muss — Knochen- und Muskel-Spannung bleiben über 0,04–300 kg fast
        // gleich (Biewener 2005, J. Exp. Biol. 208: 1665, nach Biewener 1989). Das Fleisch des Glieds ist MUSKEL: dessen
        // Querschnitt folgt W^0,80 (Alexander et al. 1979, bei Biewener 2005 der Muskel-Fläche der Kraft W^0,75 gegenüber), der
        // Knochen darin W^0,72–0,80. Bei gleicher Masse folgt der Querschnitt der Glieder der Schwere also mit A ∝ g^0,80: der
        // Radius jedes Glied-Teils × (g/g_Erde)^0,40. Gemessen an der gegossenen Haut (der Schnitt quer zur Achse in der Mitte von
        // Unterarm und Schienbein, die Summe der vier Flächen; der Kern-Lauf diag-tier-anatomie --fremde-physik, derselbe Weg wie
        // die Zeile der Welt), die Steigung je Schwere gegen die Erde — 0,3 g Wolf 0,98, Fuchs 1,03, Hirsch 0,97, Reh 0,97, Bär 0,86,
        // Wildschwein 0,85; 3 g Wolf 0,88, Fuchs 0,90, Hirsch 0,87, Reh 0,88, Bär 0,88, Wildschwein 0,86 — das Glied trägt seine
        // Naht-Verrundung je Segment (`quer` unten), die Spur hält ihre Lücke, die Haltung richtet sich auf (`beinHaltung`); vorher
        // verdünnte die feste Verrundung den Wolf auf 0,77, bei 3 g verschmolzen die Schienbeine von Fuchs, Hirsch und Bär zu EINER
        // Haut, und ohne die Haltung schloss der Schnitt des Bären über die Keule (1,81). An der
        // Erde genau 1 (pow(1, x) = 1): die Gestalt der Erde Bit für Bit. Gerastert wie die Potenzen oben. Unter 0,1 g trägt das
        // Bein nicht mehr das Gewicht, sondern die Trägheit des Laufs (gesetzt, jenseits des Bands der Quelle): der Querschnitt
        // fällt nicht unter den von 0,1 g (die Welt erlaubt 0 … 3,06 g, `_weltGesetz`).
        // DIE HALTUNG UNTER DER SCHWERE (dieselbe Quelle, ihre andere Hälfte): der Querschnitt folgt dem Gewicht nur mit W^0,80, WEIL
        // die Haltung sich aufrichtet — der Hebel der Muskeln gegen den der Boden-Kraft (EMA) steigt mit W^0,25 (Biewener 1989,
        // Science 245: 45; 2005: Hinterbein der Säuger M^0,26), die Glied-Achse rückt an die Lotrechte. Der Hebel der Boden-Kraft um
        // ein Gelenk ist ∝ dem Sinus des Glied-Winkels gegen die Lotrechte: sin θ × (g/g_Erde)^−0,25 (`gliedWinkel`). Ohne diese
        // Hälfte wurde das Bein dicker in der Hocke der Erde — bei 3 g schloss der Schnitt quer zum Schienbein des Bären über die
        // Keule (0,24 → 2,96 je Schienbein, die Steigung 1,81); aufgerichtet 0,24 → 0,67. An der Erde genau 1 (die Winkel Bit für
        // Bit, `gliedWinkel` rechnet dort nicht). Leichter als die Erde trägt das Bein seine Hocke der Erde: die Spannung sinkt dort
        // ohnehin (Kraft ∝ g, Fläche × Hebel ∝ g^0,80), kein Gesetz zwingt den Hebel tiefer — die Hocke sättigte sonst unter 0,25 g
        // (Mond 0,165 g: das Schienbein waagrecht).
        var schwere = fin(d.schwere, 1),
            beinQuer = Math.round(Math.pow(Math.max(0.1, schwere), 0.4) * 1e9) / 1e9,
            beinHaltung = Math.round(Math.pow(Math.max(1, schwere), -0.25) * 1e9) / 1e9;
        // Der Hals-Winkel (Welle 5, Natur-Haltung im Stand): Wolf 35° (Kopf am Widerrist), Fuchs 43°, Hirsch 55°
        // (aufrecht), Bär 10° (tief) — vorher 8° + 55·Δ: der Hals lag waagrecht, der Kopf saß vorn AN der Brust.
        var neckAng = Math.max(5, Math.min(72, 35 + (neckLen - 0.263) * 300)),
            snoutZ = 1.5 + (1 - diet) * 0.35,
            snoutX = 0.92 - (1 - diet) * 0.25,
            eyeFwd = 0.05 + diet * 0.18,
            noseW = 2.0 - diet * 0.4;
        var bWF = 0.35 + build * 0.2,
            bellyD = 0.04 + build * 0.18,
            // die Potenz auf 1e-9 gerastert (S1 Wände, das Muster cc26c7d8): pow mit gebrochenem Exponenten rundet je V8
            // im letzten Bit anders (Node 22 der CI ≠ Node 24), und der Schädel-Radius trägt es bis in die Ohren des
            // Ofens (Plattform-Probe: fell/zahnfleisch an earL/earR von Fuchs und Hirsch kippten).
            skullR = 0.064 * (Math.round(Math.pow(size / 2.4, 0.25) * 1e9) / 1e9);
        // DIE FELL-TÖNE DER ART (Welle 5): Grund = basis, dunkel = Rücken-Sattel, hell = Bauch des Art-Musters
        // (vorher je Ernährung: Wolf und Fuchs trugen dasselbe Braun, der Hirsch das Braun eines Bären).
        // DIE ART DER ZUGTIERE (GATTUNGEN `zug`, ihre Nummer in ART_ZUG.arten): sie reist nur, wo sie gesetzt ist — die alten Gattungen
        // tragen keinen Schlüssel mehr als vorher (ihr P Bit für Bit); `artGewichte` nimmt die genannte Art, nie eine Mischung
        var zug = fin(d.zug, 0);
        var artEin = { size: size, neckLen: neckLen, legLen: legLen, diet: diet, build: build };
        if (zug) artEin.zug = zug;
        var artG = artGestalt(artEin),
            mu = artG.muster;
        // DAS JUNGTIER (JUNG_GESTALT): das genannte Alter der Art trägt Lauf und Kopf relativ zum Rumpf — der Lauf im Bau
        // (`legLen` × bein, jeder Leser der Glieder folgt), der Kopf-Baum in `bauTier` (× kopf); `legArt` hält den Lauf des Buchs
        // für die Mischung der Arten (`artGewichte`: das Kalb bleibt Hirsch). Ohne genanntes Alter das Alttier (1, 1).
        var jung = jungGestalt(artG.art, typeof d.alter === "number" ? d.alter : NaN),
            legArt = legLen;
        legLen = legLen * jung.bein;
        var hx = function (c) {
            return (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);
        };
        var cB = hx(mu.basis),
            cD = hx(mu.ruecken),
            cL = hx(mu.bauch),
            base = "#" + ("000000" + hx(mu.ruecken).toString(16)).slice(-6);
        var guardL = 0.025 + build * 0.02,
            underL = 0.01 + build * 0.01,
            gDens = Math.round(30000 + build * 30000),
            uDens = Math.round(15000 + build * 14000),
            maneCount = Math.round(2000 * diet),
            maneLen = 0.16;
        // das Geweih des Leibs (GEWEIH): die reife Stange ÷ W, das Alter, das Geschlecht — ohne sie kein Geweih (Wolf, Fuchs, Bär, Reh)
        var geweih = fin(d.geweih, 0),
            alter = fin(d.alter, 0),
            weiblich = fin(d.weiblich, 0);
        var aus = {
            size: size,
            neckLen: neckLen,
            neckAng: neckAng,
            legLen: legLen,
            legArt: legArt,
            jungKopf: jung.kopf,
            jungSchnauze: jung.schnauze,
            jungRumpf: jung.rumpf,
            jungLang: jung.lang,
            jungKleid: jungKleid(artG.art, typeof d.alter === "number" ? d.alter : NaN),
            frischKleid: frischKleid(artG.art, typeof d.alter === "number" ? d.alter * 52.18 : NaN),
            legMuscle: legMuscle,
            beinQuer: beinQuer,
            beinHaltung: beinHaltung,
            diet: diet,
            build: build,
            snoutZ: snoutZ,
            snoutX: snoutX,
            eyeFwd: eyeFwd,
            noseW: noseW,
            bWF: bWF,
            bellyD: bellyD,
            skullR: skullR,
            cB: cB,
            cD: cD,
            cL: cL,
            base: base,
            guardL: guardL,
            underL: underL,
            gDens: gDens,
            uDens: uDens,
            maneCount: maneCount,
            maneLen: maneLen,
            throat: 0.15 + diet * 0.1,
            geweih: geweih,
            alter: alter,
            weiblich: weiblich,
        };
        if (zug) aus.zug = zug;
        return aus;
    }

    // ULTRAGUSS U4 — DER CPG-PHASEN-SCHRITT (das Gang-Netz-Gesetz, verbatim aus
    // dem Lab): phases[4] werden über die Kopplungs-Matrix + Gain 0.8 fortgeschrieben — mit der Folge der Gangart
    // (GANG_FOLGE) zieht das Netz sie in deren Muster (cpgStep, unten).
    // ═══════════════════════════════════════════════════════════════════════
    // DIE FELL-STREU (V18.460) — DAS LOOK-GESETZ ALS DATEN: die komplette
    // Körper-Streu des Labs (Bein-Lokale/Tuben · Bauch/Brust/Hüft-Fuzz ·
    // Kehle/Mähne/Nacken-Akzente · Torso-Deckhaar) als ZEILEN-Tabelle.
    // fellStreu(P, M, O) → rows [{teil, c:[x,y,z], r, sc:[3], d:[3], n, l, t, ton}]
    //   O = bauTier(…).fellOrt (Lage und Größe der Körper-Teile: Rumpf-Stationen, Hals, Glied-Dicke der Art,
    //   Kehle/Mähne/Schädel) — die Zeilen sitzen auf der Anatomie der Art, nie auf festen Radien des alten
    //   Lab-Rumpfs (Integration W5-Körper: der Bär-Rumpf und der Hirsch-Hals lagen sonst neben ihren Zeilen).
    //   teil = Gelenk-/Teil-Name (Streu-Wirt) · c = Zentrum (teil-lokal) ·
    //   r = Basis-Radius · sc = Ellipsoid-Skala · d = Legerichtung ·
    //   n = Strähnen-Zahl · l/t = Länge/Dicke · ton = "B"|"D"|"L" (cB/cD/cL).
    // KONSUMENTEN: das Lab (addFurLocal je Zeile — sein Look, seine Materialien)
    // UND der Pipe-Bäcker (deterministische Streu mit Wurzel→Spitze-Farbverlauf
    // als Vertex-Daten). MESHFREI §8: reine Zahlen, kein Mesh. Die Tuben des
    // Labs sind vor-entrollt (Scheiben-Zeilen — dieselbe Mathe wie addFurTube).
    function fellStreu(P, M, O) {
        if (!O || !O.rumpf || !O.hals || !O.glied) throw new Error("fellStreu: der Fell-Ort des Baus fehlt (bauTier.fellOrt)");
        var H = M.H,
            lv = M.lv,
            bt = M.bt;
        // DIE FELL-LÄNGE DER ART (Welle 5): die Haar-Längen waren absolute Lab-Zahlen (Wolf-Maß) — der Fuchs trug
        // relativ zu lange, der Bär zu kurze Haare; jetzt × H/2,4 und × die Fell-Länge der Art (der Bär trägt
        // zottiges Fell, der Hirsch glattes Sommerhaar).
        var k = H / 2.4,
            kl = k * artGestalt(P).fell.lang;
        var rows = [];
        var R = function (teil, cx, cy, cz, r, sx, sy2, sz, dx, dy, dz, n, l, t, ton) {
            rows.push({
                teil: teil,
                c: [cx, cy, cz],
                r: r,
                sc: [sx, sy2, sz],
                d: [dx, dy, dz],
                n: n,
                l: l * kl,
                t: t * k,
                ton: ton || "B",
            });
        };
        var tube = function (teil, vx, vy, vz, rTop, rBot, sx, sy2, sz, dx, dy, dz, total, l, t, ox, oy, oz) {
            var n = Math.max(6, Math.ceil(total / 60));
            var per = Math.ceil(total / n);
            for (var i = 0; i < n; i++) {
                var fr = (i + 0.5) / n;
                var r = rTop * (1 - fr) + rBot * fr;
                R(
                    teil,
                    vx * fr + (ox || 0),
                    vy * fr + (oy || 0),
                    vz * fr + (oz || 0),
                    r,
                    sx,
                    sy2,
                    sz,
                    dx,
                    dy,
                    dz,
                    per,
                    l,
                    t,
                    "B"
                );
            }
        };
        // Die Glied-Dicke der Art (bauTier: proximal × √Dicke, distal × Dicke × distal) — jede Bein-Zeile sitzt auf
        // dem Fleisch, das sie bedeckt (vorher die Wolf-Radien: die Bär-Läufe trugen ihre Zeilen im Inneren).
        var gp = O.glied.p,
            gd = O.glied.d;
        // ── Vorderbein-Achsen (verbatim Lab-Formeln) ──
        var humLen = P.legLen * H,
            humAng = gliedWinkel(P, "hum");
        var humF = [0, -humLen * Math.cos(humAng), -humLen * Math.sin(humAng)];
        var radLen = P.legLen * 1.45 * H,
            radAng = gliedWinkel(P, "rad");
        var radF = [0, -radLen * Math.cos(radAng), radLen * Math.sin(radAng)];
        var metaLen = P.legLen * 0.91 * H,
            metaAng = gliedWinkel(P, "meta");
        var metaF = [0, -metaLen * Math.cos(metaAng), metaLen * Math.sin(metaAng)];
        ["legFL", "legFR"].forEach(function (g) {
            R(g, 0, 0.04 * H, 0, 0.085 * H * gp, 1.1, 1.32, 1.05 * lv, 0, 0.02, -0.8, 1000, 0.032, 0.006);
            R(g, 0, 0.075 * H, 0, 0.035 * H * gp, 1.05, 1.0, 1.0 * lv, 0, 0.02, -0.8, 250, 0.032, 0.006);
        });
        ["flU", "frU"].forEach(function (g) {
            tube(
                g,
                humF[0],
                humF[1],
                humF[2],
                0.1 * H * gp,
                0.055 * H * Math.pow(bt, 0.4) * gp,
                0.9,
                1.0,
                0.65,
                0,
                0.02,
                -0.8,
                1500,
                0.032,
                0.006
            );
            R(
                g,
                humF[0],
                humF[1],
                humF[2],
                0.045 * H * Math.pow(bt, 0.4) * gd,
                1.3,
                0.6,
                1.0,
                0,
                -0.02,
                -0.78,
                250,
                0.028,
                0.006
            );
        });
        ["flL", "frL"].forEach(function (g) {
            tube(
                g,
                radF[0],
                radF[1],
                radF[2],
                0.055 * H * Math.pow(bt, 0.4) * gd,
                0.035 * H * Math.pow(bt, 0.8) * gd,
                0.9,
                1.0,
                0.55,
                0,
                -0.02,
                -0.8,
                1000,
                0.028,
                0.006
            );
        });
        ["flP", "frP"].forEach(function (g) {
            R(
                g,
                metaF[0] * 0.5,
                metaF[1] * 0.5,
                metaF[2] * 0.5,
                0.045 * H * Math.pow(bt, 0.8) * gd,
                1.0,
                1.6,
                0.8,
                0,
                -0.05,
                -0.7,
                400,
                0.024,
                0.005
            );
        });
        // ── Hinterbein-Achsen ──
        var femLen = P.legLen * gliedLaenge(P, "fem") * H,
            femAng = gliedWinkel(P, "fem");
        var femF = [0, -femLen * Math.cos(femAng), femLen * Math.sin(femAng)];
        var tibLen = P.legLen * gliedLaenge(P, "tib") * H,
            tibAng = gliedWinkel(P, "tib");
        var tibF = [0, -tibLen * Math.cos(tibAng), -tibLen * Math.sin(tibAng)];
        var metaTLen = P.legLen * gliedLaenge(P, "metaT") * H,
            metaTAng = gliedWinkel(P, "metaT");
        var metaTF = [0, -metaTLen * Math.cos(metaTAng), metaTLen * Math.sin(metaTAng)];
        ["legHL", "legHR"].forEach(function (g) {
            R(g, 0, 0.03 * H, -0.02 * H, 0.08 * H * 1.35 * gp, 1.1, 1.1 * lv, 1.22 * lv, 0, 0.05, -0.78, 1200, 0.032, 0.006);
            R(g, 0, 0.06 * H, -0.02 * H, 0.05 * H * 1.35 * gp, 1.15, 1.1 * lv, 1.15 * lv, 0, 0.1, -0.75, 700, 0.03, 0.006);
            R(g, 0, 0.06 * H, -0.02 * H, 0.03 * H * 1.35 * gp, 1.05, 1.1 * lv, 1.0 * lv, 0, 0.05, -0.78, 300, 0.032, 0.006);
        });
        ["hlT", "hrT"].forEach(function (g) {
            tube(
                g,
                femF[0],
                femF[1],
                femF[2],
                0.1 * H * gp,
                0.055 * H * Math.pow(bt, 0.4) * gp,
                0.9,
                1.0,
                0.7,
                0,
                -0.05,
                -0.75,
                1800,
                0.032,
                0.006
            );
            R(
                g,
                femF[0],
                femF[1],
                femF[2],
                0.045 * H * Math.pow(bt, 0.4) * gp,
                1.3,
                0.6,
                1.0,
                0,
                -0.05,
                -0.73,
                300,
                0.028,
                0.006
            );
            R(g, 0, 0, 0.045 * H, 0.055 * H * gp, 0.55, 1.1, 0.45, 0, 0.05, -0.75, 500, 0.032, 0.006);
            tube(
                g,
                femF[0],
                femF[1],
                femF[2],
                0.08 * H * gp,
                0.04 * H * gp,
                0.8,
                1.0,
                0.8,
                0,
                -0.05,
                -0.75,
                800,
                0.032,
                0.006,
                0,
                0,
                -0.026 * H
            );
        });
        ["hlC", "hrC"].forEach(function (g) {
            tube(
                g,
                tibF[0],
                tibF[1],
                tibF[2],
                0.055 * H * Math.pow(bt, 0.4) * gd,
                0.035 * H * Math.pow(bt, 0.8) * gd,
                0.9,
                1.0,
                0.5,
                0,
                -0.05,
                -0.75,
                1000,
                0.028,
                0.006
            );
            R(
                g,
                tibF[0],
                tibF[1],
                tibF[2],
                0.04 * H * Math.pow(bt, 0.4) * gd,
                1.3,
                0.6,
                1.0,
                0,
                -0.05,
                -0.72,
                250,
                0.028,
                0.006
            );
        });
        ["hlP", "hrP"].forEach(function (g) {
            R(
                g,
                metaTF[0] * 0.5,
                metaTF[1] * 0.5,
                metaTF[2] * 0.5,
                0.045 * H * Math.pow(bt, 0.8) * gd,
                1.0,
                1.6,
                0.8,
                0,
                -0.05,
                -0.7,
                400,
                0.024,
                0.005
            );
        });
        // ── Rumpf-Fuzz (Wurzel-Koordinaten — teil "wolf") auf den Rumpf-Stationen des Baus: jede Zeile sitzt auf der
        //    Station, die ihren Körper-Ort trägt (Bauch · Unterbauch · Flanke · Becken · Kruppe), mit deren Ellipsoid —
        //    vorher Radien des alten Lab-Rumpf-Sacks (0,28–0,3 H; der Wolf-Rumpf ist heute 0,11–0,15 H breit) und
        //    Seiten-Büschel an Lab-Kugeln, die es nicht mehr gibt (Becken/Kruppe ±0,06 H: hier je ein Paar, gleiche
        //    Strähnen-Zahl auf der Station).
        var fD = [0, -0.5, -0.2],
            fO = [0, 0.04, -0.78];
        var auf = function (ort, d, n, l, t) {
            R("wolf", ort.c[0], ort.c[1], ort.c[2], 1, ort.r[0], ort.r[1], ort.r[2], d[0], d[1], d[2], n, l, t);
        };
        var Ru = O.rumpf;
        auf(Ru.bauch, fD, 800, 0.024, 0.006);
        auf(Ru.unterbauch, fD, 600, 0.022, 0.006);
        auf(Ru.flanke, fD, 300, 0.022, 0.005);
        auf(Ru.becken, fO, 800, 0.028, 0.006);
        auf(Ru.kruppe, fO, 700, 0.028, 0.006);
        auf(Ru.kruppe, fO, 500, 0.03, 0.006);
        auf(Ru.becken, fO, 500, 0.03, 0.006);
        // ── Torso-DECKHAAR als DATEN-Zeile (art "deck"): das GESETZ sind die
        //    Dichten/Längen/Töne (P.uDens/underL · P.gDens/guardL + Akzent-Quoten);
        //    die COVERAGE-Technik ist Leser-Sache — das Lab deckt über seinen
        //    Guide-Mesh-Bäcker (Benchmark unbewegt), der Ofen legt den Mantel
        //    gleichmäßig auf die Haut der Wurzel (Strähnen je Fläche).
        rows.push({
            art: "deck",
            uDens: P.uDens || 3000,
            underL: (P.underL || 0.05) * kl,
            gDens: P.gDens || 2200,
            guardL: (P.guardL || 0.09) * kl,
            dunkelQuote: 0.2,
            hellQuote: 0.1,
            d: fO,
        });
        // ── Kehle/Mähne/Nacken/Schädel-Akzente ──
        R(
            "wolf",
            O.throat[0],
            O.throat[1] - 0.02 * H,
            O.throat[2],
            0.05 * H,
            1.0,
            0.8,
            1.2,
            0,
            -0.3,
            -0.6,
            600,
            0.05,
            0.007,
            "D"
        );
        R(
            "wolf",
            O.throatLower[0],
            O.throatLower[1] - 0.015 * H,
            O.throatLower[2],
            0.045 * H,
            1.0,
            0.8,
            1.2,
            0,
            -0.3,
            -0.6,
            500,
            0.045,
            0.007,
            "D"
        );
        if (P.maneCount > 0)
            R(
                "wolf",
                O.mane[0],
                O.mane[1],
                O.mane[2],
                0.062 * H,
                0.85,
                0.7,
                1.38,
                0,
                0.15,
                -0.65,
                P.maneCount,
                P.maneLen,
                0.011,
                "D"
            );
        // Der Hals-Mantel liegt als Röhre ENTLANG des Halses (Ansatz → Kopf, Radius des Halses an Wurzel und Spitze):
        // vorher EINE Zeile an der Hals-Mitte mit 0,1 H — der Hirsch-Hals (1,7× lang, schmaler) trug sie nur in der Mitte.
        var Hs = O.hals;
        tube(
            "wolf",
            Hs.ende[0] - Hs.start[0],
            Hs.ende[1] - Hs.start[1],
            Hs.ende[2] - Hs.start[2],
            Hs.r[0],
            Hs.r[Hs.r.length - 1],
            0.9,
            0.94,
            0.94,
            fO[0],
            fO[1],
            fO[2],
            800,
            0.1,
            0.009,
            Hs.start[0],
            Hs.start[1],
            Hs.start[2]
        );
        R(
            "headGroup",
            O.cranium[0],
            O.cranium[1],
            O.cranium[2],
            P.skullR * H,
            0.95,
            0.96,
            1.26,
            0,
            0.04,
            -0.78,
            30,
            0.03,
            0.005,
            "D"
        );
        // DIE ZONE (fellZone): jede Zeile am Lauf trägt das kurze, dichte, anliegende Haar der Art — Länge × die Zone, ihre
        // Längen-Streuung `lj` mit (der Ofen legt lj/2 auf l), die Basis auf der Haut; `zone` reicht Länge und Dichte dem Ofen
        for (var zi = 0; zi < rows.length; zi++) {
            var zo = rows[zi].teil ? fellZone(P, rows[zi].teil) : null;
            if (zo) Object.assign(rows[zi], { l: rows[zi].l * zo.lang, lj: 0.015 * zo.lang, anliegend: true, zone: zo });
        }
        return rows;
    }

    // ════════════════════════════════════════════════════════════════════
    // DAS GANG-GESETZ (Welle 5, „Gang ohne Gleiten"): der Fuß im Stand steht still auf dem Boden. Die Schritt-Länge je
    // Zyklus wächst mit der relativen Geschwindigkeit (Froude v̂ = v/√(g·L), L = Hüft-Höhe): Λ = L·(1,2 + 2·v̂), gedeckelt
    // durch den größten Bein-Winkel; der Fuß fegt im Stand (Tastgrad tast) den Fußweg S = tast · Λ, die Frequenz folgt
    // dem Weg (ω = 2π·v/Λ) — vorher lief der Takt aus dem Gefühls-Profil (Freude 3,2 rad/s, Schritt 0,06 rad) bei jeder
    // Geschwindigkeit: die Pfoten glitten mit dem Leib (Schlupf 1,0, gate:tier-gang). gangFuss liest je Bein das ZIEL
    // des Fußes zur Phase: im STAND (π…2π) wandert er am Boden gleichförmig von vorn (+S/2) nach hinten (−S/2), im
    // SCHWUNG (0…π) kehrt er auf einer Hermite-Kurve nach vorn, die an beiden Enden mit der Stand-Rate rückwärts läuft
    // (kein Vorwärts-Rutschen beim Aufsetzen), gehoben um hub·h·sin(Phase)^hubForm. Hüfte und Unterglied stellt der Wirt per
    // ebener Zwei-Knochen-IK auf dieses Ziel (die Pfote bleibt waagrecht) — der Fuß steht, wo das Gesetz ihn hinstellt.
    // DIE SCHWERE DER HEIMAT liest der Planet (E5, planet-core `PLANET_ERDE.g`, 9,81 m/s²; GRS80 nach Somigliana am Anker der Heimat
    // 9,8112): KERN-PFLICHT, ohne planet-core bricht der Ruf beim Namen (cores.manifest.json `liest`) — bis E5 hielt der Kern die Zahl selbst
    function schwereErde() {
        var P = root.__planetCore;
        if (!P || !P.PLANET_ERDE) throw new Error("tetrapoda-core: der Planet fehlt (planet-core.js `PLANET_ERDE.g`) — die Schwere der Heimat");
        return P.PLANET_ERDE.g;
    }
    var GANG_GESETZ = Object.freeze({
        get g() {
            return schwereErde();
        },
        // DIE SCHRITT-LÄNGE DER VIERBEINER (Meisterkarte Tiere H3): λ/L = schrittBasis + schrittFroude · v̂, an Alexander & Jayes
        // 1983 gelegt (λ/L ≈ 2,3 · v̂^0,6 — v̂ 1,2: 2,6 · v̂ 3,5: 4,9): der Wolf galoppiert bei 8,7 m/s mit 2,8 Schritten je
        // Sekunde (Natur ~3). Vorher 1,2 + 2,0 · v̂ (8,2 L im Galopp, 1,7 Schritte je Sekunde, langsamer als sein Trab).
        // DIE TIERE SELBST tragen das Gesetz von Alexander & Jayes unmittelbar (schrittA · v̂^schrittExp, Kopf „Hufe hören“): die Gerade
        // lag an den Punkten v̂ 1,2 und 3,5, darunter schritt sie zu weit — das Pferd des Gespanns (L 1,335 m, der Guss) ging bei
        // 1,37 m/s 2,38 m je Zyklus mit 0,58 Hz, gemessen 1,57 m und 0,86 Hz (Clayton 1995, Am J Vet Res 56:849, der versammelte
        // Schritt; der starke 1,82 m/s: 1,93 m, 0,94 Hz — die Gerade 0,72 Hz). Die Gerade bleibt die Form der Zeile, die sie nennt
        // (der Mensch: koerper fx.bewegung.gang) — ohne eigene schrittBasis gilt die Potenz.
        schrittBasis: 1.4,
        schrittFroude: 1.0,
        schrittA: 2.3,
        schrittExp: 0.6,
        // DER TASTGRAD DER GANGART (K3, Alexander 1984, Hildebrand 1965): im Schritt steht jeder Fuß zwei Drittel des Takts
        // (drei Füße tragen, Schritt 0,6–0,7), im Trab tastgradTrab (die Diagonalen im halben Takt) — der Tastgrad folgt
        // der GANGART (gangArt mit ihrer Hysterese), er springt mit dem Wechsel wie die Fußfolge (nerv-bewegung: vorher lief
        // er über eine eigene Rampe Fr 0,6–1,2, der langsame Trab stand 0,65 und der Satz, im Trab bei Fr 1,5 gebacken, 0,53).
        // Vorher stand der Fuß in Schritt und Trab den halben Takt (gate:tier-gang: Schritt 0,52–0,54).
        tastgrad: 0.65,
        tastgradTrab: 0.5,
        // DER TASTGRAD WEICHT DEM BEIN (Farley, Glasheen & McMahon 1993: die Feder des Beins bleibt, schneller fegt sie einen
        // größeren Winkel; Weyand 2000: die Kontaktzeit fällt): reicht der Fußweg tast · λ über die Reichweite des Beins
        // (2L · tan Winkel), fällt der Tastgrad bis an den Boden seiner Gangart (Schritt 0,6 · Trab 0,4 · Galopp 0,2 —
        // Hildebrand 1965, Alexander 1984), erst dort deckelt das Bein den Schritt. Vorher deckelte der Winkel bei festem
        // Tastgrad: Trab und Galopp schritten 30 % zu kurz (v̂ 1,2: λ/L 1,79 statt 2,57; v̂ 3,5: 3,47 statt 4,88).
        tastgradBoden: Object.freeze([0.6, 0.4, 0.2]),
        maxWinkel: 0.42, // rad — die größte Bein-Auslenkung im Schritt (deckelt den Fußweg)
        hub: 0.12, // × h — die Schwung-Höhe des Fußes
        // die Form des Hubs (Welle LF, Stand-Schlupf): sin(Phase)^hubForm — der Fuß hebt steil ab und setzt steil auf. Mit
        // sin(Phase) hing er ein Drittel des Schwungs in den untersten 3 cm und strich dort mit 0,8–1,1 × Leib-Tempo über
        // den Boden (die Hälfte des Stand-Schlupfs am Querhang, gate:tier-gang mit erreichtem Boden 0,16–0,49)
        hubForm: 0.5,
        falte: 0.6, // rad — die Pfote faltet im Schwung
        stand: 0.05, // m/s — darunter steht das Tier
        vMax: 15, // m/s — Sprünge der Lage (Spawn, Peer-Schnapp) sind kein Lauf
        // DER TASTGRAD DES GALOPPS (Meisterkarte Tiere H3): im Galopp steht jeder Fuß kürzer — der Tastgrad fällt mit der
        // Froude-Zahl über die Schwelle des Galopps (GANG_FOLGE.froudeGalopp) bis tastgradLauf, höchstens bis die Kontaktzeit
        // den Fußweg des Bein-Winkels trägt (Weyand 2000); der Schritt wächst mit der Schwebe. Vorher stand der Fuß in jeder
        // Gangart den halben Takt: der Wolf galoppierte bei v̂ 3,5 mit 7,7 Schritten je Sekunde (Natur ~3), acht Bilder je
        // Schritt, und die Grenze des Beins hob jeden Fuß vor der Zeit. Im Galopp fegt das Bein weiter (Schulterblatt und
        // Rücken strecken den Stand, K3): der größte Winkel wächst mit dem Wechsel bis winkelLauf — vorher deckelte
        // maxWinkel auch den Galopp, der Fuß stand 0,18 des Takts (Natur ~0,3, Walter & Carrier 2007). winkelLauf trägt Trab
        // und Galopp: die Reichweite, bei der die Senke des Rumpfs (der Wirt, `tierPose` SCHRITT 2) im Band der Station bleibt
        // (N5 ≤ 0,25 L, Lee & Farley 1998) — am Hirsch des Studios gemessen Fußweg 1,04 L → Senke 0,23, 1,12 L → 0,26: 2 · tan 0,49
        // = 1,07 L. Vorher trabte das Bein mit maxWinkel 0,42 und galoppierte mit 0,48.
        tastgradLauf: 0.3,
        winkelLauf: 0.49,
    });
    // DIE GANGART AUS DEM TEMPO (Meisterkarte Tiere H3, VERTRAGS-AKT 20.10.): die Fußfolge folgt der Froude-Zahl Fr = v̂² =
    // v²/(g·L), nie der Stimmung — unter froudeTrab der Schritt in lateraler Folge (nach jedem Hinterfuß der Vorderfuß
    // derselben Seite, je ein Viertel-Takt: Hildebrand 1965), bis froudeGalopp der Trab (die Diagonalen gemeinsam), darüber
    // der Dreh-Galopp der Hunde (die Hinterfüße, dann die Vorderfüße, im Paar je 0,15 Takt versetzt — nie genau gegenphasig
    // zum Trab: ein Wechsel aus der Gegenphase bliebe im instabilen Gleichgewicht des Netzes stehen). Säuger jeder
    // Größe wechseln bei Fr ≈ 0,5 in den Trab und bei Fr ≈ 2–3 in den Galopp (Alexander & Jayes 1983, dynamische
    // Ähnlichkeit). folge = die Phasen-Versätze der Beine [VL, VR, HL, HR] (rad; der Stand beginnt bei Phase π, ein größerer
    // Versatz setzt früher auf); paddeln = die Folge im Wasser (das Medium, kein Gemüt: der Paddel-Gang diagonal);
    // kopplung (je rad des Takts) zieht die Beine in das Muster (cpgStep mit folge): der Zug wächst mit dem Takt, ein Wechsel
    // schließt in etwa einem Schritt — stärker (fest 4/s) zog er im Schritt die stehenden Füße mit (Stand-Schlupf am Querhang
    // 0,03 → 0,06), schwächer (fest 1/s) hielt der Fuchs-Galopp sein Muster nicht gegen die Grenze des Beins. Vorher
    // wählte die Stimmung das Muster (MOTION.phases, gesetzt beim Profil-Wechsel), und das Netz zog jedes in den Pass.
    var GANG_FOLGE = Object.freeze({
        froudeTrab: 0.5,
        froudeGalopp: 2.5,
        schritt: Object.freeze([0, Math.PI, 0.5 * Math.PI, 1.5 * Math.PI]),
        trab: Object.freeze([0, Math.PI, Math.PI, 0]),
        galopp: Object.freeze([0, 0.3 * Math.PI, 1.2 * Math.PI, 0.9 * Math.PI]),
        paddeln: Object.freeze([0, Math.PI, Math.PI, 0]),
        kopplung: 0.3,
        // DIE HYSTERESE DES WECHSELS (nerv-bewegung, Tiefe 2 NERV): HINAUF wechselt jedes Tier an der Froude-Zahl der Natur —
        // froudeTrab und froudeGalopp SIND die Wechsel des anlaufenden Tiers (Heglund & Taylor 1988, 16 Arten 30 g–200 kg am
        // beschleunigenden Laufband; der Wechsel am Schnitt der Energie-Kurven, Hoyt & Taylor 1981); HINAB hält es die
        // schnellere Gangart bis unter froudeX × (1 − hysterese) (Lauf → Gehen auf dem bremsenden Band tiefer als Gehen →
        // Lauf auf dem beschleunigenden, Segers 2006) — ein Folger, der um die Schwelle pendelt, wechselt nicht je Takt.
        // Vorher lag die Hysterese beidseits der Natur (hinauf × 1,2): das anlaufende Tier trabte erst bei Fr 0,63 und
        // galoppierte bei 3,15 (leben.tiere.bewegung#1 froudeAbw 26 %, die Station 23.11.)
        hysterese: 0.2,
    });
    // DAS BAND JEDER GANGART (die EINE Quelle der Schwellen — gangArt wählt an ihm, die Proben lesen es): [von, bis) in der
    // Froude-Zahl; von = die Schwelle hinab (die Gangart hält bis dort), bis = die Schwelle hinauf in die nächste
    function gangBand(art) {
        var h = GANG_FOLGE.hysterese,
            fT = GANG_FOLGE.froudeTrab,
            fG = GANG_FOLGE.froudeGalopp;
        return art === "galopp" ? [fG * (1 - h), Infinity] : art === "trab" ? [fT * (1 - h), fG] : [0, fT];
    }
    // die Gangart zur Froude-Wurzel v̂; mit der Gangart des Vor-Takts (vorher) über die Hysterese: hinauf an der Natur
    // (bis des Bands), hinab an ihrem von
    function gangArt(vh, vorher) {
        var fr = vh * vh,
            art = vorher === "galopp" || vorher === "trab" ? vorher : "schritt";
        while (art !== "schritt" && fr < gangBand(art)[0]) art = art === "galopp" ? "trab" : "schritt";
        while (art !== "galopp" && fr >= gangBand(art)[1]) art = art === "schritt" ? "trab" : "galopp";
        return art;
    }
    // DIE ZEILE DES GESETZES (K07, additiv): gangSchritt und gangFuss sind das EINE Gang-Gesetz für Vier- und Zweibeiner —
    // die Zeile Z trägt die Zahlen der Gestalt (der Mensch: koerper-core fx.bewegung.gang), ohne Zeile gilt GANG_GESETZ
    // (die Tiere, byte-gleich). Fehlt der Zeile ein Feld (g, stand, vMax), trägt GANG_GESETZ. Der Tastgrad wandert mit der
    // Froude-Zahl Fr = v̂² vom Gehen (tastgrad) zum Laufen (tastgradLauf), wo die Zeile ihn nennt (laufFroude = die Fr der
    // Mitte des Wechsels; Alexander 2004: Gehen 0,55–0,7, Laufen ≈ 0,39, der Wechsel bei Fr ≈ 0,5). Zurück kommt auch der
    // Tastgrad (tast), den gangFuss als Anteil des Stands am Zyklus liest, und der Hub des Schwungs (× L) — er wandert mit
    // demselben Wechsel zu hubLauf, wo die Zeile ihn nennt (der laufende Fuß schwingt hoch, der gehende knapp). Die Schwere g
    // der Zeile ist die EINE Schwere des Gangs (Schritt und Becken lesen sie; der Wirt setzt die seiner Welt) — ohne Schwere
    // (g ≤ 0) trägt kein Bein: kein Gang, der Leib schwebt. Zurück kommt auch die GANGART (art, folge — GANG_FOLGE): ein
    // stehender Leib trägt die Folge des Schritts, aus der er anläuft; vorher (die Gangart des Vor-Takts) legt die Hysterese an.
    function gangZahl(Z, k) {
        return Z && typeof Z[k] === "number" ? Z[k] : GANG_GESETZ[k];
    }
    function gangSchritt(v, L, Z, vorher) {
        var G = Z || GANG_GESETZ;
        var tast = gangZahl(G, "tastgrad"),
            hub = gangZahl(G, "hub");
        var g = gangZahl(G, "g");
        if (!(v > gangZahl(G, "stand")) || !(L > 0) || !(g > 0))
            return { omega: 0, S: 0, schritt: 0, tast: tast, hub: hub, art: "stand", folge: GANG_FOLGE.schritt, fr: 0, lauf: 0 };
        var vv = Math.min(v, gangZahl(G, "vMax"));
        var vh = vv / Math.sqrt(g * L);
        var mW = gangZahl(G, "maxWinkel");
        var sMax = 2 * L * Math.tan(mW);
        var lamF = L * (Z && typeof Z.schrittBasis === "number" ? Z.schrittBasis + gangZahl(G, "schrittFroude") * vh : GANG_GESETZ.schrittA * Math.pow(vh, GANG_GESETZ.schrittExp)); // prettier-ignore
        // die Zeile ohne eigenen Wechsel (die Tiere) läuft ab der Schwelle des Galopps und trabt mit tastgradTrab
        var tier = !(G.laufFroude > 0);
        var tL = gangZahl(G, "tastgradLauf"),
            fL = tier ? GANG_FOLGE.froudeGalopp : G.laufFroude;
        var art = gangArt(vh, vorher);
        // die Tiere traben und galoppieren mit der Reichweite winkelLauf (der Schritt mit maxWinkel)
        if (tier && art !== "schritt") {
            tast = gangZahl(G, "tastgradTrab");
            sMax = 2 * L * Math.tan(gangZahl(G, "winkelLauf"));
        }
        var w = 0;
        if (tL > 0 && fL > 0) {
            w = Math.max(0, Math.min(1, (vh * vh - 0.7 * fL) / (0.6 * fL)));
            w = w * w * (3 - 2 * w);
            // im Lauf fegt das Bein höchstens seinen Winkel: der Fußweg bleibt bei sMax, der Tastgrad fällt mit dem Tempo
            // (die Kontaktzeit = sMax / v — Weyand 2000), der Schritt wächst weiter mit der Froude-Zahl
            tast += ((tier ? tL : Math.min(tL, sMax / lamF)) - tast) * w;
            if (G.hubLauf > 0) hub += (G.hubLauf - hub) * w;
        }
        // die Tiere: der Tastgrad weicht dem Bein bis an den Boden der Gangart (tastgradBoden der Zeile, sonst GANG_GESETZ), erst
        // dann deckelt sMax
        if (tier) {
            var B = G.tastgradBoden || GANG_GESETZ.tastgradBoden;
            tast = Math.max(art === "schritt" ? B[0] : B[1] + (B[2] - B[1]) * w, Math.min(tast, sMax / lamF));
        }
        var lamMax = sMax / tast;
        var lam = Math.min(lamF, lamMax);
        // fr = die Froude-Zahl des Schritts, lauf = das Gewicht des Wechsels Gehen → Laufen (0 … 1) (nerv-schwung, additiv): die
        // Achse, auf der die Pose des Zweibeiners schwingt (koerper `leibSchwung`) — dieselben Zahlen, an denen hier Tastgrad, Hub
        // und Gangart wechseln
        return { omega: (2 * Math.PI * vv) / lam, S: tast * lam, schritt: lam, tast: tast, hub: hub, art: art, folge: GANG_FOLGE[art], fr: vh * vh, lauf: w };
    }
    // Das Fuß-Ziel EINES Beins zur Phase ph (rad) bei Fußweg S (m): {dz (m, + = vor der Ruhe-Lage), hub (0…1)}. Der
    // Schwung füllt 0 … 2π·(1 − tast), der Stand den Rest; ohne tast (oder 0,5) teilt π.
    // hubForm aus der Zeile Z (sonst GANG_GESETZ).
    // DAS ABROLLEN DES FUSSES (K07, additiv — die Tiere lesen es nicht: ohne rollWinkel der Zeile oder ohne Reichweite R
    // bleibt der Fuß flach, byte-gleich): ab fersenAb des Stands hebt sich die Ferse, der Fuß rollt über den Ballen
    // (ballen × R vor dem Knöchel, der Knöchel knoechel × R über der Sohle) bis rollWinkel beim Abheben, der Winkel wächst
    // quadratisch; im Schwung klingt er bis zur Mitte ab. Der Ballen steht, der Knöchel steigt um dy und rückt um dx vor
    // (gangRolle) — das hintere Bein reicht weiter. Darum setzt der Fuß um den Versatz d hinter der Mitte des Fußwegs auf,
    // so weit, dass die Senke beim Aufsetzen vorn der beim Abheben hinten gleicht (gangVersatz; Saunders 1953, Kerrigan
    // 2001: die Ferse hebt die Senke des Doppel-Stands; Gard 2004: 4–5 cm). Vorher stand der Fuß flach bis zum Abheben,
    // das Becken des Gehens sank um 0,137 L (11 cm), das Knie knickte tief ein.
    // DIE FERSEN-WIPPE (nerv-bewegung, additiv — die Tiere lesen sie nicht: ohne ferse/fersenWinkel/fersenFlach der Zeile setzt
    // der Fuß flach auf, byte-gleich): der Fuß setzt mit der Ferse auf, die Zehen fersenWinkel über dem Boden, und rollt über
    // die Ferse (ferse × R hinter dem Knöchel) bis zum flachen Fuß bei fersenFlach des Stands — der Knöchel steht um dy höher
    // und um dx weiter hinten (phi < 0 in gangRolle). Perry 1992 (Gait Analysis, die drei Wippen: Ferse · Knöchel · Vorfuß;
    // der Fuß flach am Ende der Lastübernahme, ~12 % des Zyklus). Bis hier fehlte die erste Wippe: im Gang der Profis
    // (1,5 m/s, Bohannon 1997) sank das Becken 0,097 L (gate:tier-gang BECKEN, Soll ≤ 0,08).
    function gangFersen(Z) {
        return !!(Z && Z.ferse > 0 && Z.fersenWinkel > 0 && Z.fersenFlach > 0 && Z.fersenFlach <= Z.fersenAb);
    }
    // DIE ART DES AUFSATZES (nerv-schwung, additiv — die Tiere lesen sie nicht: ohne Fersen-Wippe 0, ohne aufsatzWinkel der Zeile
    // die Ferse des Gehens, −fersenWinkel, byte-gleich): der Winkel des Fußes beim Aufsetzen, vorzeichenbehaftet — < 0 die Ferse
    // zuerst (die Zehen gehoben, gangRolle dreht um die Ferse), 0 der flache Mittelfuß, > 0 der Vorfuß zuerst (die Ferse gehoben,
    // gangRolle dreht um den Ballen). Bis fersenFlach des Stands rollt der Fuß aus ihm flach. Der Mensch trägt ihn als Funktion
    // der Froude-Zahl (koerper `leibSchwung`: Gehen Ferse, Laufen Mittelfuß, Sprint Vorfuß — Novacheck 1998, Lieberman 2010).
    function gangAufsatz(Z) {
        if (!gangFersen(Z)) return 0;
        return typeof Z.aufsatzWinkel === "number" && isFinite(Z.aufsatzWinkel) ? Z.aufsatzWinkel : -Z.fersenWinkel;
    }
    function gangRolle(phi, R, Z) {
        var l = (phi < 0 ? Z.ferse : Z.ballen) * R,
            ha = Z.knoechel * R,
            a = Math.abs(phi);
        var d = l * (1 - Math.cos(a)) + ha * Math.sin(a);
        return { dx: phi < 0 ? -d : d, dy: l * Math.sin(a) - ha * (1 - Math.cos(a)) };
    }
    function gangRollt(Z, R) {
        return !!(Z && Z.rollWinkel > 0 && Z.ballen > 0 && Z.knoechel >= 0 && Z.fersenAb >= 0 && Z.fersenAb < 1 && R > 0);
    }
    // Rf = die Reichweite, an der der Fuß gemessen ist (ohne: R) — die gebeugte Kette (geduckt) hat denselben Fuß
    function gangVersatz(S, R, Z, Rf) {
        if (!gangRollt(Z, R) || !(S > 0)) return 0;
        var e = gangRolle(Z.rollWinkel, Rf > 0 ? Rf : R, Z),
            A = gangAufsatz(Z),
            f = A ? gangRolle(A, Rf > 0 ? Rf : R, Z) : { dx: 0, dy: 0 };
        var lo = 0,
            hi = Math.min(S / 2, R);
        for (var i = 0; i < 24; i++) {
            var d = (lo + hi) / 2;
            var a = Math.min(R, Math.abs(S / 2 - d + f.dx)),
                b = Math.min(R, Math.abs(S / 2 + d - e.dx));
            if (R - f.dy - Math.sqrt(R * R - a * a) > R - e.dy - Math.sqrt(R * R - b * b)) lo = d;
            else hi = d;
        }
        return (lo + hi) / 2;
    }
    // der Roll-Winkel zur Phase u (rad, 0 … 2π, der Schwung füllt 0 … sw): im Schwung klingt der Vorfuß bis zur Mitte ab, dann
    // heben sich die Zehen zum Auftritt (die Fersen-Wippe, < 0); im Stand rollt der Fuß über die Ferse bis fersenFlach, ab fersenAb
    // über den Ballen
    function gangRollWinkel(u, sw, Z) {
        var TAU = 2 * Math.PI,
            A = gangAufsatz(Z);
        if (u < sw) {
            var t = Math.max(0, 1 - (2 * u) / sw),
                t2 = A ? Math.max(0, (2 * u) / sw - 1) : 0;
            return Z.rollWinkel * t * t + A * t2 * t2;
        }
        var s = (u - sw) / (TAU - sw);
        if (A && s < Z.fersenFlach) return A * (1 - s / Z.fersenFlach) * (1 - s / Z.fersenFlach);
        var q = s > Z.fersenAb ? (s - Z.fersenAb) / (1 - Z.fersenAb) : 0;
        return Z.rollWinkel * q * q;
    }
    function gangFuss(ph, S, tast, Z, R, Rf) {
        var F = gangFussFlach(ph, S, tast, Z);
        if (!gangRollt(Z, R)) return F;
        var TAU = 2 * Math.PI;
        var u = ((ph % TAU) + TAU) % TAU;
        var sw = tast > 0 && tast < 1 && tast !== 0.5 ? TAU * (1 - tast) : Math.PI;
        var phi = gangRollWinkel(u, sw, Z),
            e = gangRolle(phi, Rf > 0 ? Rf : R, Z);
        F.dz += e.dx - gangVersatz(S, R, Z, Rf);
        F.heb = e.dy;
        F.rollDx = e.dx;
        F.roll = phi;
        return F;
    }
    function gangFussFlach(ph, S, tast, Z) {
        var TAU = 2 * Math.PI;
        var u = ((ph % TAU) + TAU) % TAU;
        var sw = tast > 0 && tast < 1 && tast !== 0.5 ? TAU * (1 - tast) : Math.PI;
        var halb = sw === Math.PI;
        if (u >= sw) return { dz: S / 2 - (S * (u - sw)) / (halb ? Math.PI : TAU - sw), hub: 0 };
        // Hermite von −S/2 (Abheben hinten) nach +S/2 (Aufsetzen vorn), beide Enden mit der Stand-Rate (rückwärts).
        // DER SCHWUNG ÜBERHOLT DIE STAND-STRECKE NICHT (nerv-schwung, additiv — die Tiere lesen es nicht: ohne schwungTangente
        // der Zeile byte-gleich): die Tangente der Enden ist höchstens schwungTangente × S je Schwung — beim Abheben faltet das
        // Knie den Fuß unter das Gesäß, statt ihn mit dem Tempo des Bodens weiter nach hinten zu tragen, und vor dem Aufsetzen
        // zieht er schon zurück. Mit der Stand-Rate wächst die Tangente wie (1 − Tastgrad) / Tastgrad: im Sprint (Tastgrad
        // 0,20) 3,9 S — der Fuß fuhr 0,70 m hinter und 0,58 m vor die Hüfte, beide Knie gestreckt (der Spagat der Flugphase).
        var t = u / sw,
            m = halb ? -S : (-S * sw) / (TAU - sw);
        if (Z && Z.schwungTangente > 0 && -m > Z.schwungTangente * S) m = -Z.schwungTangente * S;
        var h00 = 2 * t * t * t - 3 * t * t + 1,
            h10 = t * t * t - 2 * t * t + t,
            h01 = -2 * t * t * t + 3 * t * t,
            h11 = t * t * t - t * t;
        return {
            dz: (h00 * -S) / 2 + h10 * m + (h01 * S) / 2 + h11 * m,
            hub: Math.pow(Math.sin(halb ? u : (u * Math.PI) / sw), gangZahl(Z, "hubForm")),
        };
    }
    // DIE REICHWEITE DER BEIN-KETTE (K07, additiv — EINE Schwelle für Welt und Studio): knapp unter der gestreckten Kette
    // (das Knie schnappt nie durch); an ihr führt gangBecken das Becken, an ihr hält die Fuß-IK des Wirts den stehenden Fuß.
    function gangReich(kette) {
        return 0.995 * kette;
    }
    // DAS BECKEN DES GESETZES (K07, additiv — die Tiere lesen es nicht): die Senke des Beckens (≥ 0, im Maß von S und R)
    // zur Phase ph des ersten Beins, das zweite um π versetzt. R = die Reichweite der Bein-Kette (dieselbe Schwelle, an der
    // die Fuß-IK des Wirts den stehenden Fuß hält), omega der Takt (rad/s); die Schwere ist die der Zeile Z (dieselbe, die
    // gangSchritt liest), einheit = Meter je Maß-Einheit des Wirts (ohne: Meter) — nie eine zweite Zahl. Nur STEHENDE
    // Füße tragen das Becken — der Schwung-Fuß faltet sich, er zieht es nie hinab. GEHEN (das umgekehrte Pendel): so tief,
    // dass jeder stehende Fuß reicht (tief im Doppel-Stand, R − √(R² − (S/2)²)), über der Mitte des Stands höchstens um
    // beckenHub·R gehoben (das Knie bleibt im Stand leicht gebeugt — Gard 2004: 4–5 cm). LAUFEN (das Feder-Bein, McMahon &
    // Cheng 1990): beim Aufsetzen dieselbe Tiefe, zur Mitte des Stands federt das Bein um Δy = g·tc·(T/2π − tc/8)
    // (Kontaktzeit tc, Schritt-Dauer T, die sinusförmige Stand-Kraft trägt im Mittel das Gewicht), in der Flugphase steigt
    // es ballistisch um g·tf²/8. Der Wechsel folgt dem Tastgrad (tastgrad → tastgradLauf der Zeile Z).
    function gangBecken(ph, S, tast, R, omega, Z, einheit, Rf) {
        var TAU = 2 * Math.PI;
        if (!(S > 0) || !(R > 0)) return 0;
        var g = gangZahl(Z, "g") / (einheit > 0 ? einheit : 1);
        var sw = tast > 0 && tast < 1 ? TAU * (1 - tast) : Math.PI;
        var rollt = gangRollt(Z, R),
            versatz = rollt ? gangVersatz(S, R, Z, Rf) : 0;
        // die Tiefe im Doppel-Stand: das vordere Bein (auf der Ferse, gangRolle(−fersenWinkel); ohne Fersen-Wippe flach) trägt
        var A = rollt ? gangAufsatz(Z) : 0,
            fv = A ? gangRolle(A, Rf > 0 ? Rf : R, Z) : { dx: 0, dy: 0 };
        var halbS = Math.min(Math.abs(S / 2 - versatz + fv.dx), R);
        var oben = R - fv.dy - Math.sqrt(R * R - halbS * halbS);
        var A = Z && Z.beckenHub > 0 ? Z.beckenHub * R : 0;
        var tg = gangZahl(Z, "tastgrad"),
            tl = Z && Z.tastgradLauf > 0 ? Z.tastgradLauf : tg;
        var lauf = tg > tl ? Math.max(0, Math.min(1, (tg - tast) / (tg - tl))) : 0;
        var geh = oben - A,
            lau = -Infinity,
            steht = false;
        var tc = omega > 0 ? (TAU * tast) / omega : 0,
            T = omega > 0 ? Math.PI / omega : 0;
        var dy = g > 0 && tc > 0 ? Math.max(0, g * tc * (T / TAU - tc / 8)) : 0;
        for (var b = 0; b < 2; b++) {
            var u = (((ph + b * Math.PI) % TAU) + TAU) % TAU;
            if (u < sw) continue;
            steht = true;
            var s = (u - sw) / (TAU - sw);
            var dz = Math.min(R, Math.abs(S / 2 - S * s));
            if (rollt) {
                // der rollende Fuß: sein Knöchel steht um dy höher und um dx weiter vorn (gangRolle), der Fußweg um d zurück
                var e = gangRolle(gangRollWinkel(u, sw, Z), Rf > 0 ? Rf : R, Z);
                dz = Math.min(R, Math.abs(S / 2 - S * s - versatz + e.dx));
                geh = Math.max(geh, R - e.dy - Math.sqrt(R * R - dz * dz));
            } else geh = Math.max(geh, R - Math.sqrt(R * R - dz * dz));
            lau = Math.max(lau, oben + dy * Math.sin(Math.PI * s));
        }
        if (!steht) {
            // die Flugphase: zwischen dem Abheben des einen (u = 0) und dem Aufsetzen des anderen (u = sw − π)
            var fl = sw - Math.PI,
                u0 = ((ph % TAU) + TAU) % TAU,
                u1 = (u0 + Math.PI) % TAU;
            var q = fl > 0 ? Math.min(u0, u1) / fl : 0;
            var tf = omega > 0 ? fl / omega : 0;
            lau = oben - (g > 0 ? (g * tf * tf) / 8 : 0) * Math.sin(Math.PI * Math.max(0, Math.min(1, q)));
        }
        return Math.max(0, geh + (lau - geh) * lauf);
    }
    // DER STEHENDE FUSS HÄLT (K07, additiv — die Tiere lesen es nicht): ändert sich die Zeile des Gangs (Tempo, Gangart,
    // Kadenz — Fußweg S0 → S1, Tastgrad t0 → t1), setzt sich die Phase so, dass das stehende Bein (das vordere, wenn zwei
    // stehen) sein Fuß-Ziel dz behält — der Fuß steht in der Welt, das Gesetz folgt ihm, nicht umgekehrt. Vorher lief die
    // Phase weiter: beim Tempo-Sprung 1,15 → 5,16 m/s lag der gelockte Fuß 15 cm hinter dem Ziel des Laufs, das Becken
    // reichte ihn nicht mehr, der Lock löste (gate:tier-gang, Lock-Löser). Der Anlauf aus dem Stand ist derselbe Fall: im
    // Stand (S0 = 0) stehen beide Füße bei dz = 0, das nähere Bein setzt in der Mitte seines Stands ein. Zurück kommt die
    // Phase des ersten Beins, um weniger als π verschoben (die Zählung der Zyklen bleibt).
    function gangPhaseHaelt(ph, S0, t0, S1, t1) {
        var TAU = 2 * Math.PI;
        if (!(S1 > 0) || !isFinite(ph)) return ph;
        var sw0 = t0 > 0 && t0 < 1 ? TAU * (1 - t0) : Math.PI,
            sw1 = t1 > 0 && t1 < 1 ? TAU * (1 - t1) : Math.PI;
        var u = ((ph % TAU) + TAU) % TAU,
            beste = null;
        for (var b = 0; b < 2; b++) {
            var ub = (u + b * Math.PI) % TAU;
            if (S0 > 0 && ub < sw0) continue;
            var dz = S0 > 0 ? S0 / 2 - (S0 * (ub - sw0)) / (TAU - sw0) : 0;
            var s = Math.max(0, Math.min(1, (S1 / 2 - dz) / S1));
            var d = sw1 + s * (TAU - sw1) - b * Math.PI - u;
            d = ((((d + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
            if (!beste || (S0 > 0 ? dz > beste.dz : Math.abs(d) < Math.abs(beste.d))) beste = { dz: dz, d: d };
        }
        return beste ? ph + beste.d : ph;
    }
    // DER GANG IM SATZ (tiere1 8.12., Schöpfer: „Der Gang eines Tiers ist EINE Funktion seiner Größe und seines Tempos“): das
    // ferne Tier spielt EINEN gebackenen Zyklus je Gangart (Schritt lamB, Fußweg Sb = Tastgrad · lamB des Backens) und mischt
    // ihn mit dem Stand. Das Gewicht w ist der Schritt des Gesetzes bei diesem Tempo gegen den des Bands (gs = gangSchritt am
    // Tempo und an der Beinlänge des Tiers; Alexander & Jayes 1983 λ/L = 2,3·v̂^0,6): die Phase rückt um Weg / (w · lamB) = Weg /
    // λ des Gesetzes, der Takt IST der des Gesetzes (ω = 2π·v/λ), und der gemischte Fuß fegt im Stand w · Sb = Tastgrad des Bands
    // · Weg je Zyklus — der Leib geht in der Stütze genau den Weg, den der Fuß fegt, bei JEDEM w. Das Band ist oben in
    // seiner Gangart gebacken (`gangSatzFroude`), so bleibt w ≤ 1. Bis hier las der Satz das Gewicht des MENSCHEN
    // (koerper `leibGangBlend`, Ziel (v − 0,25 m/s) / 0,3 m/s, an keiner Beinlänge) und rückte um Weg / lamB: der Fuchs
    // schlenderte (0,26 m/s) mit Gewicht 0,04 im Stand-Bild über die Weide, jeder Fuß glitt den ganzen Weg; der Hirsch (0,45 m/s,
    // Gewicht 0,68) glitt je Stütze 26 cm. Zurück: { w, schritt (m je Zyklus, 0 = die Phase steht) }.
    function gangSatz(gs, lamB) {
        if (!(gs && gs.schritt > 0) || !(lamB > 0)) return { w: 0, schritt: 0 };
        var w = Math.min(1, gs.schritt / lamB);
        return { w: w, schritt: w * lamB };
    }
    // DIE FROUDE-ZAHL DES BANDS je Gangart (das Tempo, an dem der Satz seinen Zyklus backt): eine halbe Hysterese unter der
    // Schwelle hinauf (GANG_FOLGE) — dort geht jedes Tier diese Gangart, ob es anläuft oder bremst (an der Schwelle selbst trabt
    // es schon, das Band [von, bis) ist oben offen), und der Schritt des Bands fehlt dem Gesetz darüber höchstens (1 − h/2)^−0,3 =
    // 3 % (λ ∝ Fr^0,3); der Galopp im Sprint (STEUER_GESETZ, Fr = sprint²). Darunter mischt `gangSatz` mit w ≤ 1.
    function gangSatzFroude(art) {
        var h = GANG_FOLGE.hysterese;
        if (art === "schritt") return GANG_FOLGE.froudeTrab * (1 - h / 2);
        if (art === "trab") return GANG_FOLGE.froudeGalopp * (1 - h / 2);
        return STEUER_GESETZ.sprint * STEUER_GESETZ.sprint;
    }
    // DER NERV DES FUSSES (champion „der Nerv der Zelle“): wo ein Gang den Fuß in der Stütze SETZT, hält er ihn auf dem Boden.
    // anker = die Lage des Fußes längs seines Wegs beim Aufsetzen (m, null außerhalb der Stütze), jetzt = seine Lage in diesem
    // Bild, stuetz = er trägt. Zurück: { anker (für das nächste Bild), gleit (m seit dem Aufsetzen), bruch (gleit > FUSS_GLEIT_MAX) }.
    // O(1), auf Zahlen, die der Gang ohnehin rechnet. Die Schwelle: Clayton & Hobbs 2019 (Front Vet Sci 6:182): nach Aufsatz und
    // Rutschen (Stoß) steht der Huf in der Stütze still — das Band des Wegs der Stütze ≤ 2 cm (leben.tiere.bewegung, Gleiten).
    var FUSS_GLEIT_MAX = 0.02;
    function fussHaelt(anker, jetzt, stuetz) {
        if (!stuetz || !isFinite(jetzt)) return { anker: null, gleit: 0, bruch: false };
        if (!(anker !== null && isFinite(anker))) return { anker: jetzt, gleit: 0, bruch: false };
        var gleit = Math.abs(jetzt - anker);
        return { anker: anker, gleit: gleit, bruch: gleit > FUSS_GLEIT_MAX };
    }
    // die Lage des Fußes des ersten Beins im Satz längs seines Wegs (m): der Weg des Leibs s plus das Fuß-Ziel des Gesetzes zur
    // Phase ph (rad) im gemischten Fußweg w · Sb bei Tastgrad tast des Bands (gangFussFlach); stuetz = er steht (Phase im Stand)
    function gangSatzFuss(s, ph, w, Sb, tast) {
        var TAU = 2 * Math.PI;
        var u = ((ph % TAU) + TAU) % TAU;
        var sw = tast > 0 && tast < 1 && tast !== 0.5 ? TAU * (1 - tast) : Math.PI;
        return { lage: s + gangFussFlach(ph, w * Sb, tast).dz, stuetz: w > 0 && u >= sw };
    }
    // DER FUSSFALL (tiere1 9.12., leben.tiere.bewegung#2 „Fußfall-Diagramm“; Hildebrand 1965, Science 150:701: im Schritt steht
    // jeder Fuß ≥ 0,5 des Takts, die Füße setzen in der Folge HL VL HR VR je ein Viertel versetzt): die Zeile des Diagramms zur
    // Phase ph (rad) des ersten Beins in der Gangart art beim Tastgrad tast — je Bein [VL, VR, HL, HR] (Versätze GANG_FOLGE[art],
    // der Stand trägt die Folge des Schritts), ob es steht (an) und wo im Stand (f: +½ beim Aufsetzen … −½ beim Abheben, null im
    // Schwung — derselbe Stand wie gangFussFlach). Zurück { an, f, steht (Zahl), fMittel (das Mittel der stehenden f, 0 ohne), streu
    // (die größte Abweichung eines stehenden f von fMittel: im Trab steht EIN Paar gleich, 0; im Schritt 0,2–0,4) }.
    function gangFussfall(art, ph, tast) {
        var TAU = 2 * Math.PI;
        var folge = GANG_FOLGE[art] || GANG_FOLGE.schritt;
        var sw = tast > 0 && tast < 1 && tast !== 0.5 ? TAU * (1 - tast) : Math.PI;
        var an = [],
            f = [],
            n = 0,
            summe = 0;
        for (var i = 0; i < 4; i++) {
            var u = (((ph + folge[i]) % TAU) + TAU) % TAU;
            an.push(u >= sw);
            f.push(u >= sw ? 0.5 - (u - sw) / (TAU - sw) : null);
            if (u >= sw) {
                n++;
                summe += f[i];
            }
        }
        var fm = n ? summe / n : 0,
            streu = 0;
        for (var j = 0; j < 4; j++) if (an[j]) streu = Math.max(streu, Math.abs(f[j] - fm));
        return { an: an, f: f, steht: n, fMittel: fm, streu: streu };
    }
    // DIE PHASE, DIE DEN FUSS HÄLT (tiere1 9.12.): die Zyklen, um die der Satz bei Weg weg (m) rückt. Der gemischte Fuß steht bei
    // s + w · Sb · f (gangSatzFuss) — er hält, wenn w · f um genau weg / Sb fällt: dP = tast · (weg / Sb + Δw · f̄) / w (Δw = w − wVor,
    // f̄ = fMittel der stehenden Füße, gangFussfall; der Stand fällt linear mit df/dP = −1/tast). Bei festem w ist es der Takt des
    // Gesetzes (dP = weg / (w · λ), Sb = tast · λ); wechselt das Tempo in der Stütze, gleicht die Phase den Wechsel des Gewichts
    // aus. Bis hier rückte der Satz nur um Weg / Schritt: wo das Tier beschleunigte oder bremste (das Gewicht folgt dem geglätteten
    // Tempo), fegte der stehende Fuß um Sb · f · Δw über den Boden — in der Welt 2,0–2,7 cm je Stütze bei 0,26–0,74 m/s (der Nerv
    // `fussHaelt`, Bruch-Buch :4496 9.12.). Profi-Band: der Huf rutscht nur beim Aufsetzen 20,3 ms (8–41 ms), danach steht er
    // (PLoS One 2024, 389 Aufsätze an 13 Pferden, 1000 B/s) — der Satz hält ≤ 1 cm. Die Korrektur bleibt unter einem halben Stand.
    function gangSatzPhase(weg, w, wVor, Sb, tast, fMittel) {
        if (!(w > 0) || !(Sb > 0)) return 0;
        var te = tast > 0 && tast < 1 ? tast : 0.5;
        var dw = isFinite(wVor) && wVor >= 0 ? w - wVor : 0;
        var k = (te * dw * (fMittel || 0)) / w;
        return (te * weg) / (w * Sb) + Math.max(-te / 2, Math.min(te / 2, k));
    }
    // DAS GEWICHT, DAS DIE FÜSSE HÄLT (tiere1 9.12.): EIN Gewicht w mischt alle vier Beine — die Phase (gangSatzPhase) hält das Mittel
    // der stehenden Füße, der Rest gleitet um Sb · (f − f̄) · Δw. So folgt w dem Gewicht des Gesetzes wZiel (gangSatz) nur so schnell,
    // dass kein stehender Fuß über einen Stand mehr als FUSS_HALT gleitet: ein Stand dauert die Bilder n = wVor · Sb / weg (die Phase
    // rückt am GELAUFENEN Gewicht, gangSatzPhase — nicht am Gesetz), je Bild gleitet ein Fuß ≤ Sb · streu · |Δw|, also
    // |Δw| ≤ FUSS_HALT / (Sb · streu · max(1, n)) (streu aus gangFussfall). Bis 16.12. schätzte die Grenze den Stand am Gesetz wZiel:
    // wo das Tier bremste oder fast stand (w ≫ wZiel), dauerte der Stand vielmals länger als gerechnet und der Fuß glitt 10–18 cm
    // (platz5-gleit.cjs, 13 Wege × 4 Tiere). Im Trab steht EIN Paar gleich (streu 0), w folgt frei; steht kein Fuß (wVor 0, die
    // Stütze braucht w > 0), gilt das Gesetz sofort. Ohne wVor (der erste Takt, ein Wechsel des Bands) gilt wZiel.
    var FUSS_HALT = 0.01;
    function gangSatzGewicht(wZiel, wVor, weg, Sb, tast, streu) {
        if (!(isFinite(wVor) && wVor > 0) || !(Sb > 0) || !(streu > 0) || !(wZiel > 0)) return wZiel > 0 ? wZiel : 0;
        var n = weg > 0 ? (wVor * Sb) / weg : Infinity;
        var d = FUSS_HALT / (Sb * streu * Math.max(1, n));
        return wVor + Math.max(-d, Math.min(d, wZiel - wVor));
    }
    // DER SELBSTTEST DES NERVS (beim Laden, jeder Leser): ein Hirsch (L 0,92 m) schlendert 0,45 m/s im Band des Schritts
    // (gebacken bei gangSatzFroude, Fr 0,45). Mit dem Gesetz (gangSatz) steht der Fuß; mit halbem Takt bei gleichem Tempo (die Provokation) und
    // mit dem Gewicht des Menschen (vorher) gleitet er über die Schwelle — der Nerv feuert.
    (function () {
        var L = 0.92,
            Zg = { g: 9.81 }, // die Schwere der Heimat als Zahl: beim Laden steht der Planet noch nicht (planet-core)
            vB = Math.sqrt(gangSatzFroude("schritt") * Zg.g * L),
            bB = gangSchritt(vB, L, Zg, "schritt"),
            v = 0.45,
            gs = gangSchritt(v, L, Zg, "schritt"),
            dt = 1 / 60;
        var lauf = function (w, schritt) {
            var s = 0,
                ph = 0,
                anker = null,
                maxG = 0;
            for (var i = 0; i < 600; i++) {
                s += v * dt;
                if (schritt > 0) ph += (2 * Math.PI * v * dt) / schritt;
                var F = gangSatzFuss(s, ph, w, bB.S, bB.tast);
                var N = fussHaelt(anker, F.lage, F.stuetz);
                anker = N.anker;
                maxG = Math.max(maxG, N.gleit);
            }
            return maxG;
        };
        var G = gangSatz(gs, bB.schritt);
        var still = lauf(G.w, G.schritt),
            halb = lauf(G.w, 2 * G.schritt),
            mensch = lauf(Math.min(1, Math.max(0, (v - 0.25) / 0.3)), bB.schritt);
        if (!(still <= FUSS_GLEIT_MAX) || !(halb > FUSS_GLEIT_MAX) || !(mensch > FUSS_GLEIT_MAX) || !(Math.abs(G.schritt / gs.schritt - 1) < 1e-9))
            throw new Error("tetrapoda fussHaelt: der Nerv des Fußes — Gesetz " + still.toFixed(3) + " m (Soll ≤ " + FUSS_GLEIT_MAX + "), halber Takt " + halb.toFixed(3) + " m, Gewicht des Menschen " + mensch.toFixed(3) + " m (Soll > " + FUSS_GLEIT_MAX + "), Takt gegen das Gesetz " + (gs.schritt / G.schritt).toFixed(3) + " (Soll 1)"); // prettier-ignore
        // DER WECHSEL DES TEMPOS (tiere1 9.12.): der Hirsch schlendert 0,26–0,74 m/s (die Tempi des Bruch-Buchs), das Gewicht des Gesetzes
        // folgt dem geglätteten Tempo (gangWahl, 8/s). Mit dem haltenden Gewicht (gangSatzGewicht) und der haltenden Phase (gangSatzPhase am
        // Mittel der stehenden Füße, gangFussfall) gleitet KEIN stehender Fuß über FUSS_HALT; der Mutant (Gewicht und Phase wie bis 9.12.:
        // w = das Gesetz, die Phase um Weg / Schritt) gleitet darüber — der Nerv feuert.
        var wechsel = function (halten) {
            var s = 0,
                P = 0,
                vg = 0,
                wVor = NaN,
                anker = [null, null, null, null],
                maxG = 0;
            for (var i = 0; i < 1800; i++) {
                var vz = 0.5 + 0.24 * Math.sin((2 * Math.PI * i * dt) / 2.3) * Math.sin((2 * Math.PI * i * dt) / 7.1);
                vg += (vz - vg) * (1 - Math.exp(-8 * dt));
                var weg = vz * dt;
                s += weg;
                var Gw = gangSatz(gangSchritt(vg, L, Zg, "schritt"), bB.schritt),
                    vor = gangFussfall("schritt", 2 * Math.PI * P, bB.tast),
                    w = halten ? gangSatzGewicht(Gw.w, wVor, weg, bB.S, bB.tast, vor.streu) : Gw.w;
                P += halten ? gangSatzPhase(weg, w, wVor, bB.S, bB.tast, vor.fMittel) : Gw.schritt > 0 ? weg / Gw.schritt : 0;
                wVor = w;
                var fall = gangFussfall("schritt", 2 * Math.PI * P, bB.tast);
                for (var b = 0; b < 4; b++) {
                    var N = fussHaelt(anker[b], fall.an[b] ? s + w * bB.S * fall.f[b] : NaN, fall.an[b] && w > 0);
                    anker[b] = N.anker;
                    if (i > 120) maxG = Math.max(maxG, N.gleit);
                }
            }
            return maxG;
        };
        var halt = wechsel(true),
            blind = wechsel(false);
        if (!(halt <= FUSS_HALT) || !(blind > FUSS_HALT))
            throw new Error("tetrapoda gangSatzGewicht: der Fuß im Wechsel des Tempos — haltend " + (100 * halt).toFixed(2) + " cm (Soll ≤ " + 100 * FUSS_HALT + "), wie bis 9.12. " + (100 * blind).toFixed(2) + " cm (Soll > " + 100 * FUSS_HALT + ")"); // prettier-ignore
        // DAS FUSSFALL-DIAGRAMM (Hildebrand 1965) und die Wechsel (Alexander & Jayes 1983): im Schritt steht jeder Fuß ≥ 0,5 des
        // Takts, das anlaufende Tier trabt bei Fr 0,5 ± 0,1 und galoppiert bei 2,5 ± 0,3
        var anZ = 0;
        for (var k = 0; k < 360; k++) anZ += gangFussfall("schritt", (2 * Math.PI * k) / 360, bB.tast).steht;
        var art = "schritt",
            frT = NaN,
            frG = NaN;
        for (var j = 1; j <= 400; j++) {
            var A = gangSchritt(j * 0.02, L, Zg, art);
            if (A.art === "trab" && art === "schritt") frT = A.fr;
            if (A.art === "galopp" && art === "trab") frG = A.fr;
            art = A.art;
        }
        if (!(anZ / 1440 >= 0.5) || !(Math.abs(frT - 0.5) <= 0.1) || !(Math.abs(frG - 2.5) <= 0.3))
            throw new Error("tetrapoda gangFussfall: Tastgrad im Schritt " + (anZ / 1440).toFixed(3) + " (Soll ≥ 0,5), Trab bei Fr " + frT.toFixed(2) + " (Soll 0,5 ± 0,1), Galopp bei Fr " + frG.toFixed(2) + " (Soll 2,5 ± 0,3)"); // prettier-ignore
    })();
    // DIE STROUHAL-ZAHL (tiere2 8.12., leben.tiere.bewegung#2, Schöpfer: „St = f·A/U ist eine Funktion des Gang-Gesetzes … sie wird
    // gerechnet und nicht geschätzt“): f der Takt (Hz), A der Ausschlag Spitze–Spitze (m: die Flügel- oder Schwanzspitze), U das
    // Tempo durch Luft oder Wasser (m/s). Zurück St, null ohne Tempo (wer steht, schlägt nicht vorwärts). Jeder Flieger und
    // Schwimmer rechnet sie aus SEINEM Gesetz (`vogelSchlag`, `fischWelle`) — bis hier schätzte der Stamm A je Art neu (2·L·sin
    // des Flügels, die Hülle der Forelle) und f aus den Nulldurchgängen des Bilds.
    // Taylor, Nudds & Thomas 2003 (Nature 425:707): 42 Arten Flieger und Schwimmer reisen bei St 0,2–0,4 (ST_BAND).
    var ST_BAND = Object.freeze([0.2, 0.4]);
    function strouhal(f, A, U) {
        return U > 0 && f >= 0 && A >= 0 ? (f * A) / U : null;
    }
    // DER NERV DES SCHLAGS (champion „der Nerv der Zelle“): wo ein Gesetz Takt und Ausschlag eines Reisenden SETZT, liegt St im
    // Band des Nervs ST_NERV — das Band Taylor, unten um ein Viertel seiner Breite gelockert (die Flucht, das Leittier eilt), oben
    // um die Hälfte (gebremst steigt St, ehe der Reisende landet) — O(1) auf der Zahl, die das Gesetz ohnehin liefert. Zurück
    // { st, bruch } (ohne Tempo still). Der Schauflug (der Singflug, Delius 1963: 5 m/s im Kreis) reist nicht und trägt keinen Nerv.
    var ST_NERV = Object.freeze([0.15, 0.5]);
    function stImBand(st) {
        return { st: st, bruch: st !== null && st !== undefined && !(st >= ST_NERV[0] && st <= ST_NERV[1]) };
    }

    // ════════════════════════════════════════════════════════════════════
    // DAS STEUER-GESETZ (Welle L, additiv): EIN Steuer-Schritt je Tier und Takt. Befund der Leben-Prüfung 06.10.: die
    // Tiere liefen im Krebsgang (Lauf ↔ Blick p50 63–108°, rückwärts 30–59 % der Frames, Stand-Schlupf 1,3–2,6), weil
    // niemand die Gier schrieb, und Folgen war Gas oder Bremse (4 m/s oder 0, Tempo-Sprünge ~290 m/s²). Der Wunsch
    // (Welt-XZ, m/s) dreht die Gier mit der Wendegrenze auf sich zu; der Leib läuft nur VORWÄRTS längs seiner Gier, mit
    // dem Anteil des Wunschs, der vor ihm liegt (dreht er um, bremst er erst); das Tempo folgt mit Anfahr- und Brems-
    // Grenze. Jede Größe ist Froude-dimensionslos über die Hüft-Höhe L (dieselbe L, an der das Gang-Gesetz die Schritt-
    // Länge misst): Wende ω = wende·√(g/L), Anfahren beschl·g, Bremsen brems·g, die Tempo-Einheit des Verhaltens
    // tempo·√(g·L) m/s (VERHALTEN zählt in ihr: Schlendern 0,45, Jagd 1,45, Flucht 1,6) — ein großes Tier läuft schneller
    // und wendet träger, die Art unterscheidet die Gestalt, nie ein Tag (Lehre 8). Rein, THREE-frei; der Welt-Wirt ruft
    // ihn je Tier, die Gier reist im Positions-Strom zum Mitspieler.
    var STEUER_GESETZ = Object.freeze({
        tempo: 0.34, // v̂ — die Tempo-Einheit des Verhaltens als Froude-Zahl (ein Schritt; Hirsch L 0,9 m ≈ 1 m/s)
        // DER SPRINT DER GESTALT (Welle LF 08.10., additiv): der Galopp als Froude-Tempo — Hetze und Flucht laufen
        // sprint·√(g·L) (Wolf L 0,63 m ≈ 7,5 m/s, Hirsch L 0,92 m ≈ 9,0 m/s): der Wolf holt den sprintenden Menschen
        // (5,2–6,0 m/s) ein, der gesunde Hirsch entkommt ihm auf freier Strecke — die Jagd gelingt im Rudel und am Kitz.
        sprint: 3.0,
        wende: 1.1, // × √(g/L) rad/s — die Wendegrenze (Hirsch: ~3,6 rad/s)
        beschl: 0.5, // × g — Anfahren (m/s²)
        brems: 0.8, // × g — Bremsen (m/s²); der Ankunfts-Weg liest dieselbe Zahl
    });
    // Die Tempo-Einheit in m/s für die Hüft-Höhe L (m).
    function tempoEinheit(L) {
        return STEUER_GESETZ.tempo * Math.sqrt(GANG_GESETZ.g * Math.max(0.05, L));
    }
    // Das Tempo des Zugs in m/s für die Hüft-Höhe L (m) — die Herde zieht in der geometrischen Mitte des Trabs (Posen-Gesetz H1,
    // S5: Fr = √(froudeTrab · froudeGalopp)).
    function zugTempo(L) {
        return Math.sqrt(Math.sqrt(GANG_FOLGE.froudeTrab * GANG_FOLGE.froudeGalopp) * GANG_GESETZ.g * Math.max(0.05, L));
    }
    // Der Sprint (Galopp) in m/s für die Hüft-Höhe L (m) — Hetze und Flucht (Welle LF).
    function sprintTempo(L) {
        return STEUER_GESETZ.sprint * Math.sqrt(GANG_GESETZ.g * Math.max(0.05, L));
    }
    // z = {gier (rad, three: Blick längs (sin, cos)), v (m/s, vorwärts)} wird fortgeschrieben; (wx, wz) der Wunsch in m/s.
    function steuerSchritt(z, wx, wz, dt, L) {
        var S = STEUER_GESETZ,
            g = GANG_GESETZ.g,
            TAU = 2 * Math.PI;
        var w = Math.sqrt(wx * wx + wz * wz);
        var rest = 0;
        if (w > 1e-4) {
            var d = Math.atan2(wx, wz) - z.gier;
            d -= TAU * Math.round(d / TAU);
            // DIE WENDE TRÄGT DER BODEN (Posen-Gesetz H1, H4): die Querbeschleunigung v·ω bleibt unter HALTUNG_GESETZ.wendeG × g
            // (das Pferd wendet mit 0,56–0,8 g) — im Sprint wendet der Leib in einem Bogen, nie auf der Stelle (vorher 30 m/s²)
            var maxD = Math.min(S.wende * Math.sqrt(g / Math.max(0.05, L)), (HALTUNG_GESETZ.wendeG * g) / Math.max(1e-3, z.v)) * dt; // prettier-ignore
            var dd = d > maxD ? maxD : d < -maxD ? -maxD : d;
            z.gier += dd;
            z.gier -= TAU * Math.round(z.gier / TAU);
            rest = d - dd;
        }
        var ziel = w * Math.max(0, Math.cos(rest));
        var dv = ziel - z.v,
            auf = S.beschl * g * dt,
            ab = S.brems * g * dt;
        z.v += dv > auf ? auf : dv < -ab ? -ab : dv;
        if (!(z.v > 0)) z.v = 0;
        return z;
    }
    // DAS ANKUNFTS-GESETZ: wer `rest` Meter vor seinem Halt steht, wünscht nur das Tempo, aus dem er mit der Brems-Grenze
    // dort steht (√(2·brems·g·rest)), höchstens vMax — kein 4-oder-0.
    function ankunftTempo(rest, vMax) {
        return Math.min(vMax, Math.sqrt(2 * STEUER_GESETZ.brems * GANG_GESETZ.g * Math.max(0, rest)));
    }
    // DER UMWEG (Oekologie K5, 24.10., additiv): wer ein Ziel hat, eine Wand hielt ihn vor hoechstens haltS (n die Normale aus
    // ihr), und sein Wunsch (ux, uz) steht fast frontal in ihr (|Wunsch · Tangente| <= quer — schraeg laesst ihn die Wand
    // gleiten), geht laengs der Wand zur Seite, auf der er von ihrer Mitte (ox, oz) schon steht (der kuerzere Weg); die Seite
    // alt haelt, solange der Umweg nicht laenger als haltS ruht. Liefert die Seite s (±1, 0 = kein Umweg), die Richtung ist
    // s × (−nz, nx). Vorher stand ein Folger hinter einer Wand, bis der Spieler ihre Linie verliess (folgen: 30 s an 8 m).
    var UMWEG_GESETZ = Object.freeze({ haltS: 0.5, quer: 0.25 });
    function umwegSeite(ux, uz, nx, nz, ox, oz, alt) {
        if (alt) return alt;
        var q = uz * nx - ux * nz;
        if (Math.abs(q) > UMWEG_GESETZ.quer) return 0;
        return oz * nx - ox * nz < 0 ? -1 : 1;
    }
    // ════════════════════════════════════════════════════════════════════
    // DIE ZIEL-KETTE (Breite Leben 10.11., additiv — ZIEL_GESETZ wohnt nicht in VERHALTEN, der v7-Fingerabdruck bleibt): EINE
    // Kette fuer jeden Leib, der etwas will — Mensch, Tier, Kreatur: BEDUERFNIS → ZIEL → PLAN → BEWEGUNGS-WUNSCH. Der Kern
    // entscheidet, der Wirt fuehrt aus (Kontakt, Wand, Gedraenge). Vorher trug der Kern Zahlen und der Wirt die Entscheidung:
    // der Beruf eines Bewohners waehlte seinen Ort in einer Wenn-Kette des Stamms (markt → Platz, feld → Acker, sonst die
    // eigene Tuer), sein Weg rechnete dort (Dijkstra in `_bewohnerBaum`), der Wunsch eines Tiers zu seinem Ziel auch.
    //  (1) DAS ZIEL (zielWahl, die Nutzen-Wahl ueber Angebote — utility AI / smart objects: der Ort traegt sein Angebot als
    //      Daten, das Wesen seinen Drang): jedes Angebot {x, z, bietet: {Art: Guete}} wiegt Drang × Guete × Naehe; die Naehe
    //      halbiert sich je halbM Weg im Quadrat (zielNaehe: 0,5 ^ (d / halbM)²) — nah schlaegt gut, fern nur, was viel besser
    //      ist. Ohne Samen gewinnt der hoechste Nutzen (das Tier: die naechste Traenke), mit Samen waehlt ein Rennen aus dem
    //      Samen im Verhaeltnis des Nutzens (Nutzen / −ln u: die Menge verteilt sich auf die Orte, wie sie wiegen, und jeder
    //      Same waehlt bei jedem Ruf gleich).
    //  (2) DER PLAN (wegBaum · wegKette · wegTeile): der Baum der kuerzesten Wege ueber einen Graphen aus Knoten und Kanten
    //      (Dijkstra 1959, binaerer Haufen), `frei(i, j)` fragt den Wirt nach der Kante (seine Wand); die Kette nennt die
    //      Knoten vom Anfang zum Ziel, die Teile sagen vorab, wohin kein Plan fuehrt (kein Ziel ohne Plan). Wer keinen Graphen
    //      hat (das Tier der Wildnis), dessen Plan ist das Ziel selbst.
    //  (3) DER WUNSCH (zielWunsch): der Wunsch (Welt-XZ, m/s) zum Ziel oder zum naechsten Punkt des Plans im Tempo des
    //      Ankunfts-Gesetzes ueber den Rest bis zum Halt — der Leib bremst vor dem Halt, nie vor einem Punkt unterwegs. Leser:
    //      der Wirt je Tier (`_kreaturZiel`: Folgen, Pirsch, Neugier, Sammeln, Bauen, Trinken, Aas) und je Bewohner
    //      (`_bewohnerGehen`: sein Schritt der Frist, den die Fahrbahn fragt).
    var ZIEL_GESETZ = Object.freeze({ halbM: 60 });
    function zielNaehe(d, halbM) {
        var q = d / halbM;
        return Math.pow(0.5, q * q);
    }
    // die Zahl zu (Same, Wort, Index) in (0, 1): rein — derselbe Same waehlt dasselbe
    function _zielZahl(same, wort, i) {
        var h = ((same >>> 0) ^ 0x9e3779b9 ^ Math.imul(i + 1, 0x85ebca6b)) >>> 0;
        for (var k = 0; k < wort.length; k++) {
            h = Math.imul(h ^ wort.charCodeAt(k), 0x85ebca6b);
            h ^= h >>> 13;
        }
        h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35);
        h ^= h >>> 16;
        return ((h >>> 0) + 0.5) / 4294967296;
    }
    // drang = {Art: Drang ≥ 0}, angebote = [{x, z, bietet}], (x, z) = von wo der Weg zaehlt. opt: halbM (sonst ZIEL_GESETZ),
    // same + wort (die Wahl des Samens), bietet(a, i) (das Angebot aus der Sicht dessen, der waehlt — sonst a.bietet),
    // ohne(a, i) (nicht zu haben), weg(a, i) (der Weg, den der Wählende zu ihm GEHT — wer einen Plan hat, misst die Nähe am Netz;
    // Infinity: kein Weg; ohne: die Luftlinie, das Tier der Wildnis). Bis pendler-anschluss wog jeder die Luftlinie: an stadt-voll
    // nahm der Wohnhaus-Mensch auf der Terrasse das Werk 14 m unter sich am Fuß der Klippe, sein Gang ging 648 m um den Ring.
    // Liefert {i, art, nutzen} oder null: kein Angebot stillt den Drang.
    function zielWahl(drang, angebote, x, z, opt) {
        var o = opt || {};
        var halb = o.halbM > 0 ? o.halbM : ZIEL_GESETZ.halbM;
        var best = -1,
            bestN = 0,
            bestArt = null;
        for (var i = 0; i < angebote.length; i++) {
            var a = angebote[i];
            if (!a || (o.ohne && o.ohne(a, i))) continue;
            var B = o.bietet ? o.bietet(a, i) : a.bietet;
            if (!B) continue;
            var n = 0,
                art = null;
            for (var k in drang) {
                var w = drang[k] * (B[k] || 0);
                if (w > n) {
                    n = w;
                    art = k;
                }
            }
            if (!(n > 0)) continue;
            n *= zielNaehe(o.weg ? o.weg(a, i) : Math.hypot(a.x - x, a.z - z), halb);
            if (o.same != null) n /= -Math.log(_zielZahl(o.same, o.wort || "", i));
            if (n > bestN) {
                best = i;
                bestN = n;
                bestArt = art;
            }
        }
        return best < 0 ? null : { i: best, art: bestArt, nutzen: bestN };
    }
    // n = die Zahl der Knoten, kanten[i] = [j, Laenge, j, Laenge, …], a = der Anfang, frei(i, j) = die Kante traegt (ohne: jede).
    // Liefert vor (Int32Array): je Knoten sein Vorgaenger auf dem kuerzesten Weg von a, −1 = unerreicht (und a selbst);
    // `laengen` (Float64Array der Laenge n, sonst keine): traegt je Knoten die Laenge seines Wegs (Infinity = unerreicht).
    function wegBaum(n, kanten, a, frei, laengen) {
        var dist = (laengen || new Float64Array(n)).fill(Infinity);
        var vor = new Int32Array(n).fill(-1);
        var hd = [0],
            hk = [a];
        dist[a] = 0;
        while (hk.length) {
            var d = hd[0],
                i = hk[0],
                ld = hd.pop(),
                lk = hk.pop();
            if (hk.length) {
                // der letzte an die Wurzel, hinab
                var p = 0;
                for (;;) {
                    var l = 2 * p + 1,
                        r = l + 1,
                        m = p,
                        md = ld;
                    if (l < hk.length && hd[l] < md) {
                        m = l;
                        md = hd[l];
                    }
                    if (r < hk.length && hd[r] < md) m = r;
                    if (m === p) break;
                    hd[p] = hd[m];
                    hk[p] = hk[m];
                    p = m;
                }
                hd[p] = ld;
                hk[p] = lk;
            }
            if (d > dist[i]) continue;
            var K = kanten[i];
            for (var k = 0; k < K.length; k += 2) {
                var j = K[k],
                    dj = d + K[k + 1];
                if (dj < dist[j] && (!frei || frei(i, j))) {
                    dist[j] = dj;
                    vor[j] = i;
                    // hinten an, hinauf
                    var c = hk.length;
                    hd.push(dj);
                    hk.push(j);
                    while (c > 0) {
                        var e = (c - 1) >> 1;
                        if (hd[e] <= dj) break;
                        hd[c] = hd[e];
                        hk[c] = hk[e];
                        c = e;
                    }
                    hd[c] = dj;
                    hk[c] = j;
                }
            }
        }
        return vor;
    }
    // DIE LAENGEN DER WEGE von a (derselbe Baum, `wegBaum`): je Knoten die Laenge seines kuerzesten Wegs, Infinity = unerreicht.
    // Leser: die Naehe einer Wahl am Netz (`zielWahl` `weg`; der Wirt der Bewohner, `_bewohnerListe`).
    function wegLaengen(n, kanten, a, frei) {
        var L = new Float64Array(n);
        wegBaum(n, kanten, a, frei, L);
        return L;
    }
    // DIE TEILE EINES GRAPHEN (kein Ziel ohne Plan: wer waehlt, fragt, ob Ziel und Anfang am selben Teil haengen): je Knoten
    // die Nummer seines Teils (Int32Array, ab 0 in der Reihe der Knoten), `frei(i, j)` wie wegBaum.
    function wegTeile(n, kanten, frei) {
        var teil = new Int32Array(n).fill(-1);
        var t = 0;
        for (var a = 0; a < n; a++) {
            if (teil[a] >= 0) continue;
            var offen = [a];
            teil[a] = t;
            while (offen.length) {
                var i = offen.pop(),
                    K = kanten[i];
                for (var k = 0; k < K.length; k += 2) {
                    var j = K[k];
                    if (teil[j] < 0 && (!frei || frei(i, j))) {
                        teil[j] = t;
                        offen.push(j);
                    }
                }
            }
            t++;
        }
        return teil;
    }
    // Die Knoten von a nach e laengs des Baums vor (wegBaum ab a); null: e ist von a nicht erreicht.
    function wegKette(vor, a, e) {
        if (e !== a && !(vor[e] >= 0)) return null;
        var kette = [];
        for (var k = e; k >= 0 && k !== a; k = vor[k]) kette.push(k);
        kette.push(a);
        return kette.reverse();
    }
    // (dx, dz) = die Richtung zum Ziel (oder zum naechsten Punkt des Plans), rest = die Meter bis zum Halt (Infinity: kein Halt
    // voraus), vMax = das Tempo (m/s). Liefert out {x, z, v}: den Wunsch (m/s) und sein Tempo — ohne Richtung, Rest oder Tempo 0.
    function zielWunsch(dx, dz, rest, vMax, out) {
        var o = out || { x: 0, z: 0, v: 0 };
        var d = Math.hypot(dx, dz);
        if (!(d > 1e-6) || !(rest > 0) || !(vMax > 0)) {
            o.x = o.z = o.v = 0;
            return o;
        }
        var v = ankunftTempo(rest, vMax);
        o.x = (dx / d) * v;
        o.z = (dz / d) * v;
        o.v = v;
        return o;
    }
    // DER VERBAND (S6 18.10.): das Rudel, die Herde — der Wurf, den die Geburt bindet — ist ein DATUM, kein Zufall der
    // Nachbarschaft. Die Form davor (herdeZug) zog nur Nachbarn derselben Gattung im Fenster fensterRaum × Paar-Raum: ein
    // Nachzuegler jenseits des Fensters blieb fuer immer zurueck, zwei fremde Herden derselben Art verschmolzen, und die
    // Flucht lief je Tier strahlenfoermig fort (Linse herde 18.10.: auf der Flucht im Mittel 0,186 der Glieder beisammen).
    // VERBAND_GESETZ: die Zahlen des Verbands, die nicht in VERHALTEN wohnen (VERHALTEN reist in PRESETS, der v7-Fingerabdruck
    // bleibt) — ausrichtung = der Anteil, um den sich der Wunsch eines Glieds zum Mittel der Glieder-Wuensche neigt (die
    // Herde laeuft, wohin sie laeuft; Reynolds 1987 alignment), leitGewicht = das Gewicht des Leittiers im Mittel (die
    // Leitkuh fuehrt das Kahlwild, Clutton-Brock et al. 1982).
    var VERBAND_GESETZ = Object.freeze({ ausrichtung: 0.5, leitGewicht: 3 });
    // verbandZug: der Zug des Verbands auf ein Glied an (x, z) mit dem Wunsch (vx, vz) (Welt-XZ, m/s) im Tempo `tempo` (m/s).
    // glieder: [{x, z, vx, vz, raum, leit}] die ANDEREN Glieder DESSELBEN Verbands (der Wirt waehlt sie nach dem Verband, nie
    // nach Gattung oder Tag — Lehre 8; Fremd-Verbaende verschmelzen nicht), raum = der persoenliche Raum dieses Glieds (m),
    // H = VERHALTEN.herde. AUSRICHTUNG: der Wunsch neigt sich um ausrichtung zum Mittel der Glieder-Wuensche. KOHAESION:
    // jenseits des Paar-Raums (raum + der mittlere Raum der Glieder) zieht das Mittel der Glieder, bis fensterRaum ×
    // Paar-Raum anwachsend auf H.gewicht × tempo, dahinter voll — ein Glied gehoert zum Verband, wie weit es auch steht.
    // Das Leittier (leit) wiegt leitGewicht-fach; gezaehlt werden hoechstens H.maxNachbarn Glieder (das Budget je Wesen).
    // Liefert {x, z, n}: den neuen Wunsch (m/s) und die Zahl der gezaehlten Glieder (n = 0: der Wunsch bleibt).
    function verbandZug(x, z, vx, vz, tempo, raum, glieder, H, out) {
        var o = out || { x: 0, z: 0, n: 0 };
        var V = VERBAND_GESETZ;
        var w = 0,
            mx = 0,
            mz = 0,
            ax = 0,
            az = 0,
            mr = 0,
            n = 0;
        for (var i = 0; i < glieder.length && n < H.maxNachbarn; i++) {
            var g = glieder[i];
            if (!g) continue;
            var gw = g.leit ? V.leitGewicht : 1;
            mx += g.x * gw;
            mz += g.z * gw;
            ax += g.vx * gw;
            az += g.vz * gw;
            mr += (g.raum > 0 ? g.raum : 0) * gw;
            w += gw;
            n++;
        }
        o.x = vx;
        o.z = vz;
        o.n = n;
        if (!n) return o;
        o.x += (ax / w - vx) * V.ausrichtung;
        o.z += (az / w - vz) * V.ausrichtung;
        var dx = mx / w - x,
            dz = mz / w - z;
        var d = Math.sqrt(dx * dx + dz * dz);
        var paar = (raum > 0 ? raum : 0) + mr / w;
        if (d > paar && d > 1e-9) {
            var weit = paar * (H.fensterRaum - 1);
            var zug = H.gewicht * (tempo > 0 ? tempo : 0) * (weit > 0 ? Math.min(1, (d - paar) / weit) : 1);
            o.x += (dx / d) * zug;
            o.z += (dz / d) * zug;
        }
        return o;
    }
    // DER PLATZ IM RUDEL (S6, aus dem Wirt `_kreaturJagdZug` heimgekehrt, Welle LF): eigen = der Winkel des Jaegers um das
    // Ziel (rad, atan2 vom Ziel aus), winkel = die Winkel der uebrigen Jaeger seines Rudels auf dasselbe Ziel (der Wirt
    // reicht sie, die Liste wird um eigen ergaenzt und an Ort sortiert). Das Rudel verteilt sich gleich um das Mittel seiner
    // Winkel, jeder auf dem Platz seines Rangs; umstellt = die groesste Winkel-Luecke ist hoechstens anderthalb Plaetze
    // breit (allein ist man immer umstellt). Liefert {platz, n, umstellt}.
    function rudelPlatz(eigen, winkel, out) {
        var o = out || { platz: 0, n: 1, umstellt: true };
        var TAU = Math.PI * 2;
        var sx = Math.sin(eigen),
            sz = Math.cos(eigen),
            n = 1,
            i;
        for (i = 0; i < winkel.length; i++) {
            sx += Math.sin(winkel[i]);
            sz += Math.cos(winkel[i]);
            n++;
        }
        o.platz = eigen;
        o.n = n;
        o.umstellt = true;
        if (n < 2) return o;
        var mittel = Math.atan2(sx, sz);
        var re = eigen - mittel;
        re -= TAU * Math.round(re / TAU);
        var rang = 0;
        for (i = 0; i < winkel.length; i++) {
            var r = winkel[i] - mittel;
            r -= TAU * Math.round(r / TAU);
            if (r < re) rang++;
        }
        o.platz = mittel + (rang - (n - 1) / 2) * (TAU / n);
        winkel.push(eigen);
        winkel.sort(function (a, b) {
            return a - b;
        });
        var luecke = 0;
        for (i = 0; i < winkel.length; i++) {
            var nx = i + 1 < winkel.length ? winkel[i + 1] : winkel[0] + TAU;
            if (nx - winkel[i] > luecke) luecke = nx - winkel[i];
        }
        o.umstellt = luecke <= 1.5 * (TAU / n);
        return o;
    }

    // DAS TEMPERAMENT DER GATTUNG (Welle LF 08.10., additiv): g = die Dials der Gattung (GATTUNGEN, diet), kg = die Masse
    // des Leibs (das Volumen seiner Gestalt × MASSSTAB.dichteKgM3 — die EINE Masse, die auch das Impuls-Gesetz des Wirts
    // liest), T = VERHALTEN.temperament.gattung. Liefert "wild" · "wehrhaft" · "sanft" · "scheu" — die Art und die Groesse
    // unterscheiden das Gemuet, nie ein Tag (Lehre 8).
    function temperamentDerGattung(g, kg, T) {
        var kost = kostDerGattung(g, T);
        if (kost === "fleisch") return kg >= T.jagdKg ? "wild" : "scheu";
        if (kost === "pflanze") return kg >= T.kolossKg ? "wehrhaft" : "scheu";
        return kg >= T.wehrKg ? "wehrhaft" : "sanft";
    }
    // DIE KOST DER GATTUNG (wander-spieltag, additiv): "fleisch" ab T.fleischDiet, "pflanze" bis T.pflanzDiet, dazwischen "alles" —
    // die EINE Schwelle fuer das Temperament und das Streifgebiet (leben-core streifRadiusM liest die Zeile der Kost)
    function kostDerGattung(g, T) {
        if (g.diet >= T.fleischDiet) return "fleisch";
        if (g.diet <= T.pflanzDiet) return "pflanze";
        return "alles";
    }

    // DAS FURCHT-GESETZ (Oekologie K3, 23.10., additiv — FURCHT_GESETZ wohnt nicht in VERHALTEN, VERHALTEN reist in PRESETS und
    // der v7-Fingerabdruck bleibt): EINE Furcht eines Wesens aus zwei Gedaechtnissen, gewogen nach EINER Bedrohung.
    // DIE BEDROHUNG eines Gefuehls (bedrohung): chaos und sorrow schrecken, peace und joy beruhigen — mit den Gewichten von
    // VERHALTEN.furcht; sie wiegt die Aura des Spielers UND den Abdruck einer Tat am Ort (vorher rechnete der Wirt sie nur fuer
    // den Spieler, der Ort trug Gefuehle, die kein Tier las). DAS WESEN ERINNERT (furchtErinnert): jede Erinnerung an den
    // Spieler traegt ihr Gewicht (geschlagen +, gefuettert −; der Schlag wiegt schwerer als die Gabe: Baumeister et al. 2001,
    // „Bad is stronger than good"; gewalt + = der Schlag des Spielers in der Naehe, gesehen, nicht erlitten — mensch.K5, 27.10.,
    // additiv: der Zeuge erinnert ihn halb so schwer wie das Opfer), die Summe geklemmt auf ±deckel hebt oder senkt die Wariness vor ihm; erinnerte Furcht
    // weitet Witterung und Flucht-Distanz um fluchtJeFurcht je Einheit (bejagte Bestaende fliehen frueher und weiter, beim
    // Wapiti um ein Mehrfaches: Stankowich 2008, Biol. Conserv. 141:2159). Gezaehlt wird, was das Gedaechtnis traegt (die Kappe
    // seiner Eintraege), nie eine Uhr: die Erinnerung reist im Speicherstand. DER ORT ERINNERT (furchtOrt): die Bedrohung des
    // Abdrucks in einer Zelle × ortGewicht; ein Riss praegt riss ein (die Emotion des Schadens, sorrow + chaos, bis zur
    // Saettigung der Zelle). Die Landschaft der Furcht meidet, wer Beute ist (Laundre et al. 2001), im Umkreis
    // ortRadiusZellen Zellen um die Mitte der Zelle, linear zum Rand. DER FLUCHTWEG (Tiere K1, 24.10., additiv): wer flieht,
    // laeuft vom Ort der Bedrohung bis fluchtWegJeRadius Flucht-Radien jenseits des Radius — die Beute flieht eine Strecke, nicht
    // bis zur Kante der Furcht, und wer frueher flieht, flieht weiter (Stankowich 2008, „distance fled"); vorher endete die
    // Flucht am Radius selbst.
    // DIE FLUCHTDISTANZ VOR DEM MENSCHEN (leben.tiere.mensch S1, 16.11., additiv): fluchtDistanzM je Gattung ist das Feldmass
    // der Flucht eines wilden, nicht gewoehnten Tiers vor einem Menschen, der zu Fuss auf es zugeht (flight initiation
    // distance) — der Mensch ist der Super-Raeuber, den jede dieser Arten flieht (Clinchy/Zanette 2023). Rothirsch 120 m (bejagte
    // Bestaende ~100–200 m: Stankowich 2008, Biol. Conserv. 141:2159), Wolf 106 m (Karlsson et al. 2007, Can. J. Zool.
    // 85:1193), Braunbaer 55 m (Moen et al. 2012, PLoS ONE 7:e31699), Rotfuchs 40 m (Feldmass duenn, Band der Kleinraeuber).
    // Sie antwortet der NAEHERUNG: erst wer mit naeherungMS (m/s) oder schneller auf das Tier zugeht, wird geflohen; wer
    // steht oder schleicht, wird beaeugt (Stankowich & Blumstein 2005, Proc. R. Soc. B 272:2627: langsame Naeherung, kuerzere
    // Flucht). Vorher floh jede Gattung bei EINEM fleeRadius von 14 m, Wolf und Baer nie.
    var FURCHT_GESETZ = Object.freeze({
        erinnerung: Object.freeze({ geschlagen: 2, gefuettert: -1.5, gewalt: 1 }),
        deckel: 3,
        fluchtJeFurcht: 1.25,
        fluchtWegJeRadius: 2.2,
        riss: Object.freeze({ chaos: 1.6, sorrow: 1.6 }),
        ortGewicht: 1,
        ortRadiusZellen: 1.5,
        // Reh 140 m (Obleser et al. 2019, Lynx n.s. 50:87–96, S. 92: bejagt, Mittel der Flucht-Distanz), Wildschwein 93 m
        // (Wielgus et al. 2024, Ecol. Solut. Evid. 5(2):e12331: Boehmerwald, Mensch zu Fuss)
        // DIE ZUGTIERE (Kulturwagen, additiv; der Wirt verlangt die Zeile für JEDE Gattung): das Rind des Weidelands, nicht an den
        // Menschen gewöhnt, flieht bis 50 m (Grandin, „Understanding Flight Zone and Point of Balance“, grandin.com: „the flight
        // zone of extensively raised cows may be as much as 50 m“, Mastrinder 2–8 m) — der Wasserbüffel, Pferd, Maultier und Esel
        // tragen dieses Band der Weidetiere (gesetzt, ohne eigene Messung); der wilde Onager und das Rentier das Band des
        // Rothirschs (gesetzt, 120 m: wilde, bejagte Huftiere offener Landschaft).
        fluchtDistanzM: Object.freeze({ deer: 120, wolf: 106, bear: 55, fox: 40, reh: 140, wildschwein: 93, pferd: 50, maultier: 50, esel: 50, onager: 120, rind: 50, wasserbueffel: 50, rentier: 120, japanrind: 50 }), // prettier-ignore
        naeherungMS: 0.5,
    });
    // e = die Emotions-Achsen {chaos, sorrow, peace, joy, …}, NAT = VERHALTEN.furcht. Liefert die Bedrohung (negativ = beruhigt).
    function bedrohung(e, NAT) {
        return (
            (e.chaos || 0) * NAT.menaceFromChaos +
            (e.sorrow || 0) * NAT.menaceFromSorrow -
            (e.peace || 0) * NAT.calmFromPeace -
            (e.joy || 0) * NAT.calmFromJoy
        );
    }
    // memory = die Erinnerungen des Wesens [{type, …}] (die Typen geschlagen · gefuettert; jeder andere wiegt 0).
    function furchtErinnert(memory, F) {
        if (!memory || !memory.length) return 0;
        var s = 0;
        for (var i = 0; i < memory.length; i++) {
            var g = memory[i] && F.erinnerung[memory[i].type];
            if (g) s += g;
        }
        return s > F.deckel ? F.deckel : s < -F.deckel ? -F.deckel : s;
    }
    // gefuehl = der Abdruck einer Zelle (Achsen wie e) oder null. Liefert die Furcht des Orts (≥ 0: ein ruhiger Ort lockt nicht).
    function furchtOrt(gefuehl, NAT, F) {
        if (!gefuehl) return 0;
        var m = bedrohung(gefuehl, NAT) * F.ortGewicht;
        return m > 0 ? m : 0;
    }
    // B = die Bedrohung {x, z, r} (Ort und Flucht-Radius), glieder = die Leiber des Verbands ({position}) oder null, eigen = das
    // Wesen wittert selbst. Liefert den Radius der Flucht um B: wer selbst wittert, flieht, bis er und das fernste Glied seines
    // Verbands fluchtWegJeRadius × B.r jenseits des Radius stehen; aus zweiter Hand traegt B die Flucht, die das Glied uebernimmt.
    function fluchtRadius(B, glieder, eigen) {
        if (!eigen) return B.r;
        var r = B.r;
        for (var i = 0; glieder && i < glieder.length; i++) {
            var p = glieder[i].position;
            r = Math.max(r, Math.sqrt((p.x - B.x) * (p.x - B.x) + (p.z - B.z) * (p.z - B.z)));
        }
        return r + FURCHT_GESETZ.fluchtWegJeRadius * B.r;
    }
    // NAT = VERHALTEN.furcht. Liefert die Reichweite der Aura (m): in ihr steigt die Wariness mit der Naehe (1 − d/R). Die
    // scheueste Natur ((2·0 − 1)·mutGewicht), unbedroht und ohne Erinnerung, erreicht fleeThreshold genau am fleeRadius — kein
    // Wesen fuerchtet die Aura, wo es nicht flieht: R = fleeRadius / (1 − fleeThreshold / mutGewicht) = 14 / ⅔ = 21 m.
    function auraReichM(NAT) {
        return NAT.fleeRadius / (1 - NAT.fleeThreshold / NAT.mutGewicht);
    }
    // d = fluchtDistanzM der Gattung (m), erinnert = furchtErinnert des Wesens, menace = die Bedrohung der Aura (bedrohung),
    // bond = die Bindung ∈ [0, 1]. Liefert die Fluchtdistanz vor dem Menschen JETZT (m; 0 = es flieht ihn nicht): erinnerte
    // Furcht und eine bedrohliche Aura weiten sie um fluchtJeFurcht je Einheit (wer geschlagen wurde und wer einen schnellen,
    // drohenden Naeherer sieht, flieht frueher: Stankowich & Blumstein 2005, Proc. R. Soc. B 272:2627), die Gabe (erinnert < 0)
    // gewoehnt das Tier an ihn bis zur Naehe, die Bindung hebt sie auf.
    function fluchtDistanz(d, erinnert, menace, bond, F) {
        var furcht = 1 + (erinnert + (menace > 0 ? menace : 0)) * F.fluchtJeFurcht;
        var frei = 1 - (bond > 0 ? (bond < 1 ? bond : 1) : 0);
        return furcht > 0 ? d * furcht * frei : 0;
    }

    // DIE JAGD HAT EIN ENDE (Tiere K2, 23.10., additiv — JAGD_GESETZ wohnt nicht in VERHALTEN, der v7-Fingerabdruck bleibt): eine
    // Jagd beginnt mit der ersten Hetze auf ein Ziel und endet mit dem Riss oder nach dauerS; dann ist der Jaeger erschoepft und
    // jagt ruheS nicht (Woelfe brechen die meisten Jagden ab: MacNulty et al. 2007, J. Mammal. 88:595). DIE WUNDE BREMST
    // (wundTempo): der Sprint eines verwundeten Leibs faellt mit dem Anteil seines Lebens hoch wundExp — der Riss folgt, wenn
    // die Bisse eines Rudels die Beute langsamer machen als den Jaeger; darum steigt der Erfolg mit der Zahl der Jaeger
    // (MacNulty et al. 2012, Behav. Ecol. 23:75). DIE WUNDE BREMST UNTER-LINEAR (wundExp 0,9, w27-wagen-spalt-3): bis hier 1,3,
    // geeicht gegen einen Leib von 0,3 Hueft-Hoehen Radius — das Maul des Wolfs verfehlte die gezeichnete Haut der Beute um das
    // Fett dazwischen (an main 39,6 Ansaetze je Jagd, 20 von 60 Rissen). Mit dem Leib der gezeichneten Haut trifft es (24,5
    // Ansaetze, die Beute 6,4 → 4,2 m/s): unter 1,3 rissen vier Woelfe 55 von 60; mit dem Sehen der Tiere (w27-tiere-sicht, main
    // 2d5f4146) unter 1 noch 24 von 60 (an der Kante 0,4), unter 0,9 sind es 17 von 60 (0,8: 6).
    // DIE AUFGABE IST EINE STRECKE (jagd-quote 2): der Jaeger gibt auf, wenn die Jagd so lange waehrt, wie sein Sprint fuer
    // aufgabeM braucht (jagdDauerS) — die Hetze der Woelfe misst in der Schnee-Spur im Mittel 237 m auf das Reh (64 Angriffe),
    // 76 m auf den Elch (252 Angriffe; die Autoren lesen darin Groesse und Wachsamkeit der Beute — Wikenros et al. 2009, Acta
    // Theriol. 54:207); der Hirsch der Welt flieht wie das Reh, er stellt sich nicht.
    // Die Pirsch zwischen den Hetzen zaehlt mit (die Uhr der Jagd, nicht ihr Weg). Fuer den Wolf (Sprint 7,5 m/s) 31,6 s; bis
    // hier galt dauerS 45 s ohne Quelle: das Rudel riss in der Buehne jagdkreis 113 von 240 (0,47, Band 0,2–0,4).
    var JAGD_GESETZ = Object.freeze({ aufgabeM: 237, ruheS: 120, wundExp: 0.9 });
    function wundTempo(hpAnteil, J) {
        var a = hpAnteil > 0 ? (hpAnteil < 1 ? hpAnteil : 1) : 0;
        return Math.pow(a, J.wundExp);
    }
    // sprint = der Sprint des Jaegers (m/s, unverwundet). Liefert die Dauer der Jagd (s), nach der er aufgibt.
    function jagdDauerS(sprint, J) {
        return sprint > 0 ? J.aufgabeM / sprint : 0;
    }

    // DER LEBENSRAUM (Tiere K4, 23.10., additiv — LEBENSRAUM_GESETZ wohnt nicht in VERHALTEN, der v7-Fingerabdruck bleibt): die
    // Boden-Klasse eines Orts kommt aus dem Gelaende (bodenKlasse): am Fluss, wo sein Rand naeher als flussM liegt, am Hang, wo
    // der Hang des Gelaende-Gesetzes ueber hangTan steigt (20°), sonst nach der Bestandsdichte des Walds (phyto
    // forestStandDensity): Wald ab waldSd, Waldrand ab randSd, darunter Wiese. Je Gattung ihr Lebensraum (gattung: Klasse →
    // Eignung) und ihre Haeufigkeit (Beute ist haeufig, der Jaeger selten); lebensraum = Eignung × Haeufigkeit, 0 = die Gattung
    // lebt dort nicht. Das Rotwild aest auf Wiese und Saum (Clutton-Brock et al. 1982), der Wolf jagt aus dem Wald, der Baer
    // sucht Fluss und Hang, der Fuchs den Saum. Die Art waehlt der Ort, nie ein Tag (Lehre 8).
    // DER WALD TRAEGT SIE ALLE (Buch Tier, leben.tiere.arten S1): das Rotwild lebt in Mitteleuropa „heute vorwiegend in
    // Waldgebieten“ (waldwissen.net, Der Rothirsch), der Baer waehlt hohe Walddeckung nahe dem Waldrand (Landscape Ecology 2016,
    // doi 10.1007/s10980-016-0368-8, NO-Karpaten), der Fuchs ist ein Waldrandbewohner, der „tagsueber im Wald Deckung findet“
    // (Wildpark Eekholt, Rotfuchs) — halb, sein Revier ist der Saum. Bis hier trug der Wald nur den Wolf (0,35): an einem
    // Waldort stand das naechste Tier 126 m fern, der Spielgang an Wald, Saum und Hang sah drei bis vier Arten.
    // DAS REH UND DAS WILDSCHWEIN (leben.tiere.arten S1): das Reh steht wie das Rotwild in Wald, Saum und Feldflur, das Schwein
    // im Wald, am Saum und an der Suhle des Flusses. Ihre Haeufigkeit: das Verhaeltnis aus DJV 2015/16 (Wildbretaufkommen,
    // Handbuch 2017: Rohaufkommen t ÷ kg je Stueck, ohne Fallwild — Rehwild 12 330 ÷ 12,5 = 986 000, Schwarzwild 23 909 ÷ 41 =
    // 583 000 Stueck; Strecke als Stellvertreter des Bestands), Summe = Gewicht Rotwild (1) ist Setzung des Massstabs: 0,602 ·
    // 0,356. Das Rotwild (deer 1) traegt den Gau und bleibt. Offen: nach derselben Strecke laege der Fuchs bei ~6 Rotwild.
    var LEBENSRAUM_GESETZ = Object.freeze({
        flussM: 40,
        hangTan: 0.36,
        waldSd: 0.7,
        randSd: 0.5,
        gattung: Object.freeze({
            deer: Object.freeze({ wiese: 1, waldrand: 1, wald: 1 }),
            fox: Object.freeze({ waldrand: 1, wiese: 0.5, wald: 0.5 }),
            wolf: Object.freeze({ wald: 1 }),
            bear: Object.freeze({ fluss: 1, hang: 1, wald: 1 }),
            reh: Object.freeze({ wiese: 1, waldrand: 1, wald: 1 }),
            wildschwein: Object.freeze({ wald: 1, waldrand: 1, fluss: 1 }),
        }),
        haeufigkeit: Object.freeze({ deer: 1, fox: 0.4, wolf: 0.35, bear: 0.25, reh: 0.602, wildschwein: 0.356 }),
    });
    // flussRandM = der Abstand zum Rand des naechsten Flusses (m, Infinity ohne), hangTan = der Hang (tan), sd = die
    // Bestandsdichte (0..1). Liefert "fluss" · "hang" · "wald" · "waldrand" · "wiese".
    function bodenKlasse(flussRandM, hangTan, sd, L) {
        if (flussRandM <= L.flussM) return "fluss";
        if (hangTan >= L.hangTan) return "hang";
        return sd >= L.waldSd ? "wald" : sd >= L.randSd ? "waldrand" : "wiese";
    }
    // DIE BODEN-KLASSE AM ORT (Leben C2a2: EINE Quelle fuer Stamm und Gau-Faden — bis hier setzte jeder der beiden die drei
    // Leser selbst zusammen). `welt` reicht die Leser der Saat: flussRand(x, z) -> { dist, halfW } (der naechste Fluss:
    // Abstand zur Mittellinie und Halbbreite, m), hang(x, z) -> tan des Gelaendes der Saat, bestand(x, z) -> die
    // Bestandsdichte des Walds (0..1). Der Rand des Flusses liegt mindestens 1 m neben seiner Mitte.
    function bodenKlasseAm(welt, x, z, L) {
        var h = welt.flussRand(x, z);
        return bodenKlasse(h.dist - Math.max(1, h.halfW), welt.hang(x, z) || 0, welt.bestand(x, z), L);
    }
    function lebensraum(gattung, klasse, L) {
        var g = L.gattung[gattung];
        return g && g[klasse] ? g[klasse] * (L.haeufigkeit[gattung] || 0) : 0;
    }
    // DER LEBENSRAUM AM ORT (Buch Tier, herde2, additiv): EIN Gesetz für das Heim einer Herde (`heimOrt`), die Kapazität des
    // Gaus je Zelle (voxel-worker `gauFeldBauen`) und den Ort eines Tods — bis hier fragte das Heim Wildnis, Land und das Reich
    // eines Orts, das Feld des Gaus nur die Boden-Klasse: die Zellen einer Siedlung und eines Sees zählten dort als Wiese.
    // Ein Ort trägt die Gattung, wenn die Saat ihn als Wildnis trägt (`welt.wildnis`), keine Hülle eines Orts ihn deckt
    // (`welt.orte`, `ortFeld`) und er Land der Saat ist (`welt.land`, das teuerste zuletzt); dann gilt `lebensraum` an seiner
    // Boden-Klasse (`bodenKlasseAm`, dieselben Leser `welt.flussRand`, `welt.hang`, `welt.bestand`). Das Band: Säuger meiden
    // Infrastruktur, ihre Dichte sinkt mit der Nähe (Benítez-López, Alkemade & Verweij 2010, Biol. Conserv. 143: 1307 —
    // 49 Studien, 234 Arten, Wirkung bei Säugern bis ≈ 5 km), das Reh meidet Häuser auf 100–300 m.
    function lebensraumFrei(welt, x, z) {
        return welt.wildnis(x, z) && !inOrtFeld(welt.orte, x, z) && welt.land(x, z);
    }
    function lebensraumAm(gattung, welt, x, z, L) {
        return lebensraumFrei(welt, x, z) ? lebensraum(gattung, bodenKlasseAm(welt, x, z, L), L) : 0;
    }
    // DIE HÜLLEN DER ORTE als Feld: `orte` = [x, z, r, x, z, r, …] (m; je Ort seine Mitte und der Radius seiner Hülle), je Zelle
    // der Kante `zelleM` die Orte, deren Scheibe sie berührt — die Frage je Punkt kostet die Orte seiner Zelle, nie alle.
    function ortFeld(orte, zelleM) {
        if (!(zelleM > 0) || !orte || orte.length % 3) throw new Error("ortFeld: Orte " + (orte && orte.length) + " · Zelle " + zelleM);
        var je = new Map();
        for (var i = 0; i < orte.length; i += 3) {
            var x = orte[i], z = orte[i + 1], r = orte[i + 2];
            for (var cx = Math.floor((x - r) / zelleM); cx <= Math.floor((x + r) / zelleM); cx++)
                for (var cz = Math.floor((z - r) / zelleM); cz <= Math.floor((z + r) / zelleM); cz++) {
                    var k = cx * 1048576 + cz;
                    var L = je.get(k);
                    if (L) L.push(i);
                    else je.set(k, [i]);
                }
        }
        return { orte: orte, zelleM: zelleM, je: je };
    }
    function inOrtFeld(F, x, z) {
        if (!F) return false;
        var L = F.je.get(Math.floor(x / F.zelleM) * 1048576 + Math.floor(z / F.zelleM));
        if (!L) return false;
        for (var j = 0; j < L.length; j++) {
            var i = L[j], dx = x - F.orte[i], dz = z - F.orte[i + 1];
            if (dx * dx + dz * dz <= F.orte[i + 2] * F.orte[i + 2]) return true;
        }
        return false;
    }
    // DAS HEIM EINES BESTANDS (Buch Tier, herde1, additiv): der Anker eines Tiers im Bestand ist eine Zahl des Gesetzes (der
    // Wurf-Ort des Verzeichnisses, die Zelle des Gaus) — er fragt nur die Saat und kann mitten in einer Siedlung oder am Wasser
    // liegen. Sein HEIM ist der naechste Ort um ihn, an dem die Gattung leben kann: der erste Punkt der Goldwinkel-Spirale
    // (Vogel 1979: Punkt k im Winkel k × 137,5°, Abstand schrittM × √k — gleich dicht ueber die Scheibe) auf freiem Grund im
    // Lebensraum (`gilt`, die Leser des Wirts: Wildnis, kein Reich eines Orts, Land, lebensraum > 0), hoechstens sucheM fern.
    // Das Band: das Reh lebt in einem Aktionsraum von 27,2 ha (σ 11,4, GPS-Halsbaender; Sci. Rep. 2020, 10:11946,
    // doi 10.1038/s41598-020-68046-7) = ein Kreis von r 294 m, und meidet Haeuser auf 100–300 m (Benitez-Lopez et al. 2010) —
    // ein Heim bis 200 m um den Anker liegt im Aktionsraum seines Tiers. Der LEIB wird am Heim geboren, hoechstens geburtM von
    // ihm (die Haelfte des Wegs, ab dem ein Leib als entlaufen gilt: das Revier 113 m × √π ÷ 2 = 100 m), nie 177 m fern.
    // Liefert { x, z, d } (d = Abstand zum Anker, m) oder null: kein Ort im Umkreis traegt die Gattung.
    var HEIM_GESETZ = Object.freeze({ schrittM: 8, sucheM: 200, geburtM: 50 });
    var GOLDWINKEL = Math.PI * (3 - Math.sqrt(5));
    function heimOrt(x, z, gilt, rM, schrittM) {
        if (!Number.isFinite(x) || !Number.isFinite(z) || !(rM >= 0) || !(schrittM > 0))
            throw new Error("heimOrt: Anker " + x + ", " + z + " · Umkreis " + rM + " · Schritt " + schrittM);
        var n = Math.floor((rM / schrittM) * (rM / schrittM)) + 1;
        for (var k = 0; k < n; k++) {
            var r = schrittM * Math.sqrt(k);
            var px = x + Math.cos(k * GOLDWINKEL) * r;
            var pz = z + Math.sin(k * GOLDWINKEL) * r;
            if (gilt(px, pz)) return { x: px, z: pz, d: r };
        }
        return null;
    }
    // DIE GROESSE DER HERDE (leben.tiere.masse#1 · erbe#2, additiv — HERDE_GESETZ wohnt nicht in VERHALTEN; die Kopfzahl
    // [min, max] je Gattung fiel dort aus herde.wurf, dort bleibt nur der Abstand der Geworfenen): die Kopfzahl einer Gruppe ist
    // eine Funktion von ART und LEBENSRAUM, kein Wurf aus einem festen Band. Im offenen Land bilden Pflanzenfresser grosse
    // Herden, im geschlossenen kleine (Jarman 1974, Behaviour 48: 215; phylogenetisch bestaetigt: „Social organization in ungulates:
    // Revisiting Jarman's hypotheses“, J. Evol. Biol. 2021, doi 10.1111/jeb.13782); das Rotwild des Walds steht in kleinen Gruppen, das des offenen Hügellands in Gruppen bis 40 (The Mammal Society,
    // Red Deer). Die OFFENHEIT eines Orts ist die Lücke im Kronendach: o = 1 − sd / waldSd (sd die Bestandsdichte des Walds
    // am Ort, LEBENSRAUM_GESETZ.waldSd ihr Wald), auf [0, 1] geklemmt. Je Gattung zwei Spannen: wald (o = 0) und offen (o = 1),
    // dazwischen linear, ganzzahlig gerundet; EIN Zug u ∈ [0, 1) waehlt die Kopfzahl gleichverteilt in der Spanne des Orts.
    // Rotwild wald [3, 7] ist das Kahlwild-Rudel von Clutton-Brock et al. 1982 (das alte Band von herde.wurf), offen [10, 40]
    // (die untere 10 ist eine Annahme des Gesetzes — „Rudel, Kahlwild“ der Karte, die obere die Mammal Society). Rudel,
    // Fuchs und Baer haengen nicht am Kronendach (der Wolf jagt aus dem Wald, MacNulty et al. 2014: zu viert am besten):
    // ihre beiden Spannen sind gleich. Die Tragfaehigkeit (die mittlere Gruppe waechst mit der Dichte^(2/3), Pépin & Gerard
    // 2008, Anim. Behav. 75: 361) liest dieses Gesetz noch nicht.
    var HERDE_GESETZ = Object.freeze({
        gattung: Object.freeze({
            deer: Object.freeze({ wald: Object.freeze([3, 7]), offen: Object.freeze([10, 40]) }),
            wolf: Object.freeze({ wald: Object.freeze([3, 6]), offen: Object.freeze([3, 6]) }),
            fox: Object.freeze({ wald: Object.freeze([1, 1]), offen: Object.freeze([1, 1]) }),
            bear: Object.freeze({ wald: Object.freeze([1, 1]), offen: Object.freeze([1, 1]) }),
        }),
    });
    // sd = die Bestandsdichte des Walds am Ort (0..1). Liefert die Offenheit o ∈ [0, 1].
    function offenheit(sd, L) {
        if (!Number.isFinite(sd)) throw new Error("offenheit: Bestandsdichte " + sd);
        var o = 1 - sd / L.waldSd;
        return o > 0 ? (o < 1 ? o : 1) : 0;
    }
    // Liefert die Spanne [min, max] der Kopfzahl der Gattung an der Offenheit o, null fuer eine Gattung ohne Zeile.
    function herdeSpanne(gattung, o, H) {
        var g = H.gattung[gattung];
        if (!g) return null;
        var q = o > 0 ? (o < 1 ? o : 1) : 0;
        return [Math.round(g.wald[0] + (g.offen[0] - g.wald[0]) * q), Math.round(g.wald[1] + (g.offen[1] - g.wald[1]) * q)];
    }
    // zug = der Zufall des Wirts (eine Funktion → [0, 1)), gerufen genau einmal, wenn die Gattung eine Zeile traegt (ohne Zeile:
    // ein Tier, kein Zug — der Strom des Wirts bleibt). Liefert die Kopfzahl der Gruppe.
    function herdeKopf(gattung, o, zug, H) {
        var s = herdeSpanne(gattung, o, H);
        return s ? s[0] + Math.floor(zug() * (s[1] - s[0] + 1)) : 1;
    }
    // DIE STOERUNGSZONE DES BAUS (same.kopplung.aufwaerts#1, additiv): ein gebautes Werk senkt das Leben um sich, abklingend mit
    // dem Abstand — die Zone des Einflusses menschlicher Bauten auf das Wild (Benitez-Lopez, Alkemade & Verweij 2010, Biol.
    // Conserv. 143: 1307, Meta-Analyse von 49 Studien: Saeuger weniger bis ~5 km, Voegel bis ~1 km um Bauten und Wege; Rotwild
    // meidet Haeuser auf 100–300 m am staerksten). tiefe ist die Senkung am Werk von der Grundflaeche flaecheRefM2 (ein Haus,
    // ~100 m²), kleinere Werke wiegen nach ihrer Flaeche (ein Stuhl 2,6 m²: 1/40), viele addieren sich bis kappe; lambdaM die
    // Abkling-Laenge (bei 1 km noch e^-2 = 14 % der Senkung am Werk), jenseits reichM nichts — die Frage kostet die Werke im
    // Umkreis, nie die Welt. dM ≥ 0 der Abstand, flaecheM2 die Grundflaeche des Werks; Leser: der Stamm (`_werkStoerungAt`, das
    // Leben `auraAt.lebendig`).
    var STOERUNG_GESETZ = Object.freeze({ tiefe: 0.1, lambdaM: 500, reichM: 2500, flaecheRefM2: 100, kappe: 0.3 });
    function stoerung(dM, flaecheM2, S) {
        if (!(dM >= 0) || !(flaecheM2 > 0)) throw new Error("stoerung: Abstand " + dM + " m, Flaeche " + flaecheM2 + " m²");
        if (dM >= S.reichM) return 0;
        return S.tiefe * Math.min(1, flaecheM2 / S.flaecheRefM2) * Math.exp(-dM / S.lambdaM);
    }
    // DER DURST (Tiere K4, additiv): die Zeit seit dem letzten Trinken auf der Kreatur-Uhr durch durstS; ab 1 sucht das Tier
    // Wasser im Umkreis VERHALTEN.aufgaben.trinkSuchM und trinkt, dann ist er 0; fand es keines, sucht es nach suchPauseS
    // wieder (das Rotwild zieht mehrmals am Tag zur Traenke).
    var DURST_GESETZ = Object.freeze({ durstS: 1200, suchPauseS: 300 });
    function durst(seitS, D) {
        return seitS > 0 ? seitS / D.durstS : 0;
    }
    // DAS ETHOGRAMM (Tiere K4, 24.10., additiv — ETHOGRAMM_GESETZ wohnt nicht in VERHALTEN, der v7-Fingerabdruck bleibt): der
    // Tag eines Tiers ist ein BUDGET aus drei Taetigkeiten — ruhen, nahrung (aesen, nur wer weidet: diet bis
    // VERHALTEN.stimmung.schwellen.weideDiet) und ziehen (der Rest) —, getragen von Beduerfnis-Pegeln, nie von einem Zeitplan.
    // DER HUNGER ist der Magen (VERHALTEN.aas): er leert sich in verdauSec; wer weidet, beginnt unter hungerAnteil zu aesen und
    // aest, bis er voll ist — die Aesung fuellt ihn mit voll / (verdauSec × nahrung) je Sekunde (aesung), darum aest er im Mittel
    // den Anteil nahrung (Gras ist karg: das Rotwild aest ~ 50 % des Tages, Clutton-Brock et al. 1982). DIE RUHE ist ein Pegel
    // (ruhePegel, der Schlafdruck des Zwei-Prozess-Modells, Borbely 1982): wach steigt er in ruheTaktS × (1 − ruhen) auf 1,
    // ruhend faellt er in ruheTaktS × ruhen auf 0 — im Mittel ruht die Gattung den Anteil ruhen. DER RHYTHMUS (lichtPhase: der
    // Zeitgeber ist das Licht, die Hoehe der Sonne): in ihrer aktiven Lichtphase legt sich die Gattung erst bei schwelle.aktiv
    // nieder, sonst schon bei schwelle.ruhig — die Schwelle verschiebt, WANN sie ruht, nie wie lange: das Budget haelt jede
    // Uhr. Wer ruht, ruht, bis der Pegel leer ist; wer aest, aest, bis der Magen voll ist (taetigkeit). Das Rotwild aest in der
    // Daemmerung (Georgii 1981), der Wolf zieht nachts und in der Daemmerung (Theuerkauf et al. 2003: aktiv ~ 40 %), der Fuchs
    // nachts (Doncaster & Macdonald 1997), der Baer am Tag (Munro et al. 2006: aktiv ~ 55 %, das meiste Nahrungssuche). Jede
    // Taetigkeit zeigt sich in einer Stimmung des Buchs und traegt das Tempo ihrer Aktion (zeigt; ziehen wandert).
    var ETHOGRAMM_GESETZ = Object.freeze({
        daemmerSin: 0.25,
        schwelle: Object.freeze({ aktiv: 1.5, ruhig: 0.6 }),
        zeigt: Object.freeze({
            ruhen: Object.freeze({ stimmung: "nacht", aktion: "ruhen" }),
            nahrung: Object.freeze({ stimmung: "tag", aktion: "grasen" }),
            // DER ZUG IM TEMPO DES GESETZES (Posen-Gesetz H1, S5): die Herde zieht in v̂ = √(froudeTrab · froudeGalopp) — die
            // geometrische Mitte des Trabs (Fr 1,12; Wolf L 0,63 m ≈ 2,6 m/s, Mech 1994: 2,42–2,78 m/s); `tempo` zählt in der
            // Tempo der Tätigkeit: `zugTempo` (der Wirt stellt den Wunsch des Wanderns auf es, `_kreaturTaetigkeitZug`).
            ziehen: Object.freeze({ stimmung: "idle", aktion: null, zug: true }),
            // DAS STEHEN (Posen-Gesetz H1): nach der Flucht steht die Herde `stehenS` und sichert (die Stimmung alert: scan) —
            // eine eigene Tätigkeit, im Tempo 0
            stehen: Object.freeze({ stimmung: "alert", aktion: null, tempo: 0 }),
        }),
        stehenS: 8,
        gattung: Object.freeze({
            deer: Object.freeze({ ruhen: 0.4, nahrung: 0.5, ruheTaktS: 360, aktiv: Object.freeze(["daemmerung"]) }),
            bear: Object.freeze({ ruhen: 0.45, nahrung: 0.4, ruheTaktS: 360, aktiv: Object.freeze(["tag", "daemmerung"]) }),
            wolf: Object.freeze({ ruhen: 0.6, nahrung: 0, ruheTaktS: 360, aktiv: Object.freeze(["nacht", "daemmerung"]) }),
            fox: Object.freeze({ ruhen: 0.6, nahrung: 0, ruheTaktS: 360, aktiv: Object.freeze(["nacht"]) }),
            // das Reh, ein Wiederkaeuer wie das Rotwild, aest in seinem Budget (das Schwein traegt noch keine Zeile: es zieht)
            reh: Object.freeze({ ruhen: 0.4, nahrung: 0.5, ruheTaktS: 360, aktiv: Object.freeze(["daemmerung"]) }),
        }),
    });
    // sonneSin = die Hoehe der Sonne (sin), nachtSin = VERHALTEN.stimmung.schwellen.nachtSin. Liefert die Lichtphase.
    function lichtPhase(sonneSin, nachtSin, E) {
        return sonneSin < nachtSin ? "nacht" : sonneSin < E.daemmerSin ? "daemmerung" : "tag";
    }
    // p = der Ruhe-Pegel, ruht = ruhte das Tier in den letzten dtS Sekunden, G = die Zeile der Gattung. Liefert den neuen Pegel.
    function ruhePegel(p, ruht, dtS, G) {
        var q = ruht ? p - dtS / (G.ruheTaktS * G.ruhen) : p + dtS / (G.ruheTaktS * (1 - G.ruhen));
        return q > 0 ? q : 0;
    }
    // voll = der volle Magen (kg), verdauSec = VERHALTEN.aas.verdauSec. Liefert die Aesung (kg je Sekunde).
    function aesung(voll, verdauSec, G) {
        return G.nahrung > 0 ? voll / (verdauSec * G.nahrung) : 0;
    }
    // vorher = die Taetigkeit des Vor-Takts, magenAnteil = der Magen durch den vollen, weidet = diet bis weideDiet,
    // hungerAnteil = VERHALTEN.aas.hungerAnteil. Liefert "ruhen" · "nahrung" · "ziehen".
    // steht = die Herde steht nach einer Flucht (die Kreatur-Uhr vor ihrem Ende, `stehenS`): sie sichert, bevor sie ruht,
    // äst oder zieht.
    function taetigkeit(vorher, ruhe, magenAnteil, phase, weidet, G, E, hungerAnteil, steht) {
        if (steht) return "stehen";
        var aest = weidet && G.nahrung > 0;
        if (vorher === "ruhen" && ruhe > 0) return "ruhen";
        if (vorher === "nahrung" && aest && magenAnteil < 1) return "nahrung";
        if (ruhe >= (G.aktiv.indexOf(phase) >= 0 ? E.schwelle.aktiv : E.schwelle.ruhig)) return "ruhen";
        return aest && magenAnteil < hungerAnteil ? "nahrung" : "ziehen";
    }
    // DIE GEBURT AM ORT: aus dem Wurf u ∈ [0, 1) die Gattung nach ihrem lebensraum in der Klasse; die Luecke bis zur Summe des
    // reichsten Lebensraums traegt keine Geburt (null) — wo nur der Jaeger lebt, wird selten geboren, die Beute ist haeufig.
    var LEBENSRAUM_KLASSEN = ["fluss", "hang", "wald", "waldrand", "wiese"];
    function lebensraumWahl(klasse, u, L) {
        var max = 0,
            g,
            i,
            s;
        for (i = 0; i < LEBENSRAUM_KLASSEN.length; i++) {
            s = 0;
            for (g in L.gattung) s += lebensraum(g, LEBENSRAUM_KLASSEN[i], L);
            if (s > max) max = s;
        }
        var w = u * max;
        for (g in L.gattung) if ((w -= lebensraum(g, klasse, L)) < 0) return g;
        return null;
    }

    // DER BESTAND (Oekologie K2, 23.10., additiv — BESTAND_GESETZ wohnt nicht in VERHALTEN, der v7-Fingerabdruck bleibt): Geburt
    // und Tod einer Gattung folgen ihrer Nahrung im Revier, nie einem Deckel. DIE NAHRUNG eines Orts (bestandNahrung) ist die
    // Kost nach der Ernaehrung der Gattung (GATTUNGEN diet: 0 frisst Aesung, 1 Beute, dazwischen beides): Aesung = das Leben
    // des Felds am Ort (0..1), Beute = der Bestand der Pflanzenfresser im Revier gegen beuteVoll Koepfe (auf 1 geklemmt) — die
    // Zahl der Jaeger folgt der Zahl der Beute (die numerische Antwort: Messier 1994, Ecology 75:478). DIE KAPAZITAET des
    // Reviers (revierM um den Spieler, je Zelle des Rasters rasterM) = kopfJeHa × Σ lebensraum (Eignung × Haeufigkeit) ×
    // Flaeche (ha) × Nahrung — Nahrung × Lebensraum. DIE BILANZ (bestandBilanz) ist logistisch (Verhulst 1838) je taktS der
    // Spiel-Zeit: unter der Kapazitaet K wirft die Gattung mit geburt × (1 − n/K), darueber stirbt mit tod × (n/K − 1)
    // (geklemmt auf tod) einer am Hunger; ohne Nahrung (K = 0) stirbt jeder Bestand. DER FRASS (bestandFrass, Oekologie K1): je
    // Takt nimmt jedes Tier nach seinem Anteil Aesung (1 − diet) fress vom Jungwuchs des Reviers, in den Zellen, die die
    // Kapazitaet liest — negativ ins Feld; das Overlay zerfaellt zum Substrat zurueck, das ist das Nachwachsen (der Verbiss
    // senkt die Aesung, die Aesung den Bestand: die Rueckkopplung ist negativ, wie das Feld sie erlaubt). DER RISS
    // (bestandRiss, Oekologie K1): die Jaeger, deren Beute eine Gattung ist, nehmen je Takt mit riss × jaeger × D² / (rissHalb² + D²)
    // eines ihrer Tiere — jaeger = die Kost (diet) der Jaeger-Koepfe, D = die Dichte ihrer Beute (n / beuteVoll): die Antwort
    // saettigt und laesst seltene Beute liegen (Holling 1959, Typ III; der Jaeger wechselt zur haeufigen, Murdoch 1969). Die
    // Kaskade folgt aus den Lesern: ohne Woelfe waechst das Rotwild bis an seine Aesung und verbeisst den Jungwuchs (Ripple &
    // Beschta 2012).
    // DIE DICHTE (tiere.K5, VERTRAGS-AKT 09.11.): dieselbe Gemeinschaft je Revier auf einem Drittel des Lands — revierM 200 → 113
    // (12,6 → 4,0 ha, 4 × 4 statt 7 × 7 Zellen des Rasters rasterM), kopfJeHa 8 → 25 (K je Revier bleibt: 25 × 16 × 0,25 ha =
    // 8 × 49 × 0,26 ha), fress 0,05 → 0,016 (der Verbiss je Zelle bleibt: derselbe Bestand aest auf 16 statt 49 Zellen). Was je
    // Revier zaehlt (beuteVoll, geburt, tod, riss je Takt), bleibt — die Bilanz, die Kaskade und ihre Baender sind die des
    // Reviers; nur das Land je Kopf faellt. Vorher trug das Gesetz 0,72 Koepfe je ha (16 ferne Reviere, 3 Spielstunden: je
    // Revier Hirsch 4,8 · Wolf 2,5 · Baer 1,0 · Fuchs 0,8): am Weg eines Gehers (683 m in 10 Spielminuten) ankerten 3 von 110
    // Tieren binnen 64 m, die Mess-Wiese zaehlte 1 Sichtung; die Karte verlangt 150 Tiere im 500-m-Ring (1,9 je ha). Ein
    // dreifaches kopfJeHa allein hob den Bestand nur um die Haelfte (1,08 je ha: der Riss haelt das Rotwild je Revier bei ~5).
    // DIE RATEN JE JAHR (lebenszyklus#2, gtx-ein-jahr): Geburt, Hungertod und Riss stehen je Jahr des Planeten (planet-core
    // RAFFUNG.jahrS) und gehen über die Takte des Jahrs (jahrS ÷ taktS) in die Chance je Takt — gemeinsam, so bleibt die Bilanz
    // (Junge je Jahr, der Bestand an K), wenn das Leben im EINEN Jahr steht. Bis hier standen sie je Takt (0,1 · 0,2 · 0,6) in einem
    // Jahr der Uhr des Bestands von 26,25 Takten (262,5 s); dieselben Zahlen je Jahr: 2,625 · 5,25 · 15,75. DER FRASS steht
    // ebenso je Jahr (gtx-wolf-jahr): 0,016 Feld-Einheiten je Takt von 10 s im Jahr von 2 400 s = 3,84 je Jahr — das Feld wächst
    // in derselben Welt-Uhr nach (Zerfall je s des Leben-Felds); bis hier stand er als feste Zahl je Takt, ein längerer Takt
    // hätte das Fressen je Jahr gesenkt. Keine Rate des Gesetzes trägt eine Zahl je Takt (Linse diag-tier-anatomie --bestand, S25).
    var BESTAND_JE_JAHR = Object.freeze({ geburt: 2.625, tod: 5.25, riss: 15.75, fress: 3.84 });
    function bestandJeTakt(k, taktS) {
        var P = typeof globalThis !== "undefined" ? globalThis.__planetCore : null;
        if (!(P && P.RAFFUNG && P.RAFFUNG.jahrS > 0)) throw new Error("tetrapoda BESTAND_GESETZ: der Planet fehlt (planet-core.js RAFFUNG.jahrS) — das Jahr der Raten");
        return (BESTAND_JE_JAHR[k] * taktS) / P.RAFFUNG.jahrS;
    }
    var BESTAND_GESETZ = Object.freeze({
        taktS: 10,
        revierM: 113,
        rasterM: 50,
        kopfJeHa: 25,
        beuteVoll: 30,
        get geburt() {
            return bestandJeTakt("geburt", this.taktS);
        },
        get tod() {
            return bestandJeTakt("tod", this.taktS);
        },
        get fress() {
            return bestandJeTakt("fress", this.taktS);
        },
        get riss() {
            return bestandJeTakt("riss", this.taktS);
        },
        rissHalb: 0.1,
    });
    function bestandFrass(diet, B) {
        var d = diet > 0 ? (diet < 1 ? diet : 1) : 0;
        return B.fress * (1 - d);
    }
    // jaeger = die Kost der Jaeger, deren Beute die Gattung ist (Σ diet), dichte = n / beuteVoll. Liefert die Chance je Takt.
    function bestandRiss(jaeger, dichte, B) {
        var d2 = dichte > 0 ? dichte * dichte : 0;
        var p = jaeger > 0 ? (B.riss * jaeger * d2) / (B.rissHalb * B.rissHalb + d2) : 0;
        return p < 1 ? p : 1;
    }
    function bestandNahrung(diet, aesung, beute) {
        var d = diet > 0 ? (diet < 1 ? diet : 1) : 0;
        return (1 - d) * aesung + d * beute;
    }
    // n = der Bestand der Gattung, K = ihre Kapazitaet im Revier. Liefert die Chancen je Takt {geburt, tod}.
    function bestandBilanz(n, K, B) {
        if (!(K > 0)) return { geburt: 0, tod: n > 0 ? B.tod : 0 };
        if (n < K) return { geburt: B.geburt * (1 - n / K), tod: 0 };
        var u = n / K - 1;
        return { geburt: 0, tod: B.tod * (u < 1 ? u : 1) };
    }

    // DAS GEHEGE (Prüfplatz, der Zoo mit fester Zahl; w28-gehege, additiv — GEHEGE_GESETZ wohnt nicht in VERHALTEN, der
    // v7-Fingerabdruck bleibt): ein Term DES Bestands-Gesetzes, nie ein zweites Register — die Tiere eines Geheges stehen im
    // Verzeichnis ihrer Region wie jedes Tier, mit dem Term. DIE ZEILE (gehegeZeile) bringt der Plan: Gattung und Kopfzahl,
    // das Lager, der Rand (ein konvexes Vieleck, x/z in m) und die Ruhe-Plätze seiner Tiere; der Graben ist Erdbau des Plans, der
    // Term liest ihn nie. Die Art wählt der Plan, nie ein Tag (Lehre 8); eine Zeile ohne Gattung des Buchs, ohne ganze Kopfzahl,
    // ohne Lager im Rand, ohne konvexen Rand oder ohne je Tier einen Ruhe-Platz im Rand wirft laut (fail-closed, kein Ersatz:
    // kein gewürfelter Platz). DER BESTAND (gehegeTiere) ist fest: n Tiere, das k-te an seinem Ruhe-Platz — dem k-ten des
    // Plans, um platzM in den Rand gerückt; ihre Nummern trägt die Zeile, dieselben Tiere in jedem Boot (die deterministische
    // Setzung, Horizon), und ein Tier, das fiel, steht wieder in ihr (der Pfleger hält die Zahl).
    // DIE RATEN des Gehege-Tiers sind 0: geboren wird nie (kein Wurf führt in den festen Bestand, die Zeile IST er), und je
    // Takt der Tod am Hunger, der Durst und das Altern mit raten (hunger, durst, alter — der Pfleger füttert und tränkt);
    // gerissen wird nur unter Tieren DESSELBEN Geheges (die eine Antwort bestandRiss über seine Jäger und seine Beute — die
    // Wölfe haben dort keine). DER RAND (gehegeRand) ist ein Glied der EINEN Hülle des Wirts: der Leib (der Kreis r um x, z)
    // steht nie jenseits einer Kante. Hagenbeck: kein Gitter im Blick, den Gast trennt der Graben, das Tier hält der Rand.
    var GEHEGE_GESETZ = Object.freeze({
        raten: Object.freeze({ hunger: 0, durst: 0, alter: 0 }),
        platzM: 0.8,
    });
    // Liegt (x, z) im Rand (konvex, gegen den Uhrzeigersinn: das Innere links jeder Kante)?
    function gehegeDrin(rand, x, z) {
        for (var i = 0; i < rand.length; i++) {
            var p = rand[i],
                q = rand[(i + 1) % rand.length];
            if ((q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x) < 0) return false;
        }
        return true;
    }
    // Der Abstand von (x, z) zum Rand (m; 0 im Rand) — der Weg des Gasts bis an das Gehege.
    function gehegeAbstand(rand, x, z) {
        if (gehegeDrin(rand, x, z)) return 0;
        var d = Infinity;
        for (var i = 0; i < rand.length; i++) {
            var p = rand[i],
                q = rand[(i + 1) % rand.length];
            var ex = q.x - p.x,
                ez = q.z - p.z;
            var u = ((x - p.x) * ex + (z - p.z) * ez) / (ex * ex + ez * ez);
            u = u < 0 ? 0 : u > 1 ? 1 : u;
            var dx = x - p.x - u * ex,
                dz = z - p.z - u * ez;
            var e = Math.sqrt(dx * dx + dz * dz);
            if (e < d) d = e;
        }
        return d;
    }
    // DER RAND IN DER HÜLLE: der Kreis (x, z, r) gegen jede Kante — wer jenseits ihrer um r eingerückten Linie steht, rückt längs
    // ihrer Innen-Normalen zurück; zwei Gänge, Kante für Kante (in einer spitzen Ecke rückt die zweite Kante, was die erste
    // schob). In aus.x / aus.z die Summe der Rückungen. Liefert, ob er rückte.
    function gehegeRand(rand, x, z, r, aus) {
        var dx = 0,
            dz = 0;
        for (var gang = 0; gang < 2; gang++)
            for (var i = 0; i < rand.length; i++) {
                var p = rand[i],
                    q = rand[(i + 1) % rand.length];
                var ex = q.x - p.x,
                    ez = q.z - p.z,
                    L = Math.sqrt(ex * ex + ez * ez);
                var nx = -ez / L,
                    nz = ex / L;
                var s = (x + dx - p.x) * nx + (z + dz - p.z) * nz - r;
                if (s < 0) {
                    dx -= s * nx;
                    dz -= s * nz;
                }
            }
        aus.x = dx;
        aus.z = dz;
        return dx !== 0 || dz !== 0;
    }
    // Die Zeile des Plans {gattung, n, lager, rand, ruhe, id?} (Punkte als {x, z} oder [x, z]), geprüft und eingefroren:
    // { id, gattung, n, lager: {x, z}, rand: [{x, z} …] gegen den Uhrzeigersinn, ruhe: [{x, z} × n] }; die Nummer ohne id ist
    // das gerundete Lager.
    function gehegeZeile(z) {
        var nein = function (w) {
            throw new Error("tetrapoda gehegeZeile: " + w);
        };
        var punkt = function (p) {
            var x = Array.isArray(p) ? p[0] : p && p.x,
                y = Array.isArray(p) ? p[1] : p && p.z;
            return typeof x === "number" && typeof y === "number" && isFinite(x) && isFinite(y)
                ? Object.freeze({ x: x, z: y })
                : null;
        };
        if (!z || typeof z !== "object") nein("keine Zeile");
        if (!Object.prototype.hasOwnProperty.call(GATTUNGEN, z.gattung))
            nein("die Gattung " + z.gattung + " trägt das Buch nicht");
        if (!(typeof z.n === "number" && z.n >= 1 && z.n % 1 === 0)) nein("die Kopfzahl " + z.n + " ist keine ganze Zahl ≥ 1");
        var lager = punkt(z.lager);
        if (!lager) nein("ohne Lager");
        var rand = (Array.isArray(z.rand) ? z.rand : []).map(punkt);
        if (rand.length < 3 || rand.indexOf(null) >= 0) nein("der Rand trägt keine drei Ecken");
        var flaeche = 0,
            i;
        for (i = 0; i < rand.length; i++) flaeche += rand[i].x * rand[(i + 1) % rand.length].z - rand[(i + 1) % rand.length].x * rand[i].z;
        if (flaeche < 0) rand.reverse();
        for (i = 0; i < rand.length; i++) {
            var a = rand[i],
                b = rand[(i + 1) % rand.length],
                c = rand[(i + 2) % rand.length];
            if ((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x) <= 0) nein("der Rand ist nicht konvex");
        }
        if (!gehegeDrin(rand, lager.x, lager.z)) nein("das Lager liegt nicht im Rand");
        var ruhe = (Array.isArray(z.ruhe) ? z.ruhe : []).map(punkt);
        for (i = 0; i < Math.max(ruhe.length, z.n); i++)
            if (ruhe.length !== z.n || !ruhe[i] || !gehegeDrin(rand, ruhe[i].x, ruhe[i].z))
                nein("die Ruhe-Plätze sind nicht " + z.n + " Punkte im Rand");
        var id = typeof z.id === "string" && z.id ? z.id : Math.round(lager.x) + "/" + Math.round(lager.z);
        return Object.freeze({ id: id, gattung: z.gattung, n: z.n, lager: lager, rand: Object.freeze(rand), ruhe: Object.freeze(ruhe) });
    }
    // DER FESTE BESTAND der Zeile Z (aus gehegeZeile): je Platz k = 1 … n das Tier { id, k, g, x, z } an seinem Ruhe-Platz, ein
    // Platz am Rand um platzM in ihn gerückt.
    function gehegeTiere(Z, G) {
        var aus = { x: 0, z: 0 },
            tiere = [];
        for (var k = 1; k <= Z.n; k++) {
            var x = Z.ruhe[k - 1].x,
                z = Z.ruhe[k - 1].z;
            if (gehegeRand(Z.rand, x, z, G.platzM, aus)) {
                x += aus.x;
                z += aus.z;
            }
            tiere.push({ id: Z.id + "." + k, k: k, g: Z.gattung, x: x, z: z });
        }
        return tiere;
    }

    // DER VOGEL (Klang K1, 25.10., additiv — VOGEL_GESETZ wohnt nicht in VERHALTEN, der v7-Fingerabdruck bleibt): jeder Vogel-Ruf
    // der Welt hat einen Leib (die Vögel sind Tetrapoda). Die Welt ist eine Funktion, kein Sack: kein Vogel wird geboren oder
    // gespeichert, jeder ist der Wurf seines Reviers und eine Bahn über der Zeit — für jeden Peer gleich (Saat × Zelle × Uhr).
    // DAS REVIER (vogelRevier): das Raster zelleM; je Zelle höchstens ein Revier (ein singendes Männchen), mit der Dichte
    // proHa × √lebendig × (habitatBasis + (1 − habitatBasis) × Deckung) Reviere je ha — der Wald trägt die meisten (die Singvogel-
    // Gilde der Laubwälder 10–25 Paare/ha, gedeckelt durch das Raster auf 16/ha), das Offenland habitatBasis davon (Feldlerche,
    // Wiesenpieper, Goldammer am Saum). Mitte, Phase, Höhe, Kreis und Drehsinn sind Würfe der Zelle (vogelWurf: ein ganzzahliger
    // Hash aus Saat, Zelle und Wurf-Nummer). DAS LIED (vogelLied): der Anteil der Zeit, in dem ein Männchen singt — der
    // Morgenchor aus der Sonnenhöhe (chor: Stützstellen sin → Anteil, das Maximum kurz nach Sonnenaufgang, mittags gut die Hälfte,
    // nachts still) × Regen-Ruhe (1 − Regen)² × Wind-Ruhe (1 − windStill × Wind). Gesungen wird im SINGFLUG (Feldlerche,
    // Baumpieper; Delius 1963): der Vogel steigt vom Boden in steigS auf seine Höhe, kreist mit tempoMs und sinkt zurück; am
    // Boden schweigt er. Über Bäumen kreist er über dem Dach: die Höhe hebt sich um kroneM × Deckung der Zelle. DIE BAHN (vogelBahn): je Periode periodeS (die Phase je Revier) singt er den Anteil dutyMax × Lied; Höhe
    // und Kreis sind stetig in der Zeit UND im Anteil (Auf- und Abstieg glätten an beiden Rändern des Fensters) — ein
    // Wetterwechsel holt ihn herunter, er springt nie. DER LEIB (leib): ein Singvogel von 0,22 m Länge und 0,32 m Spannweite
    // (Amsel-Maß) als EINE Gestalt (gestalt, `kleintierGestalt`; x rechts, y oben, z vorn, Meter; Farbe sRGB): Rumpf und Kopf als
    // Drehkörper, der Schwanz als Platte; der Flügel am Schultergelenk (rechts; links gespiegelt) mit der Länge nach außen, sein
    // Schlag schlagHz mit dem Ausschlag ±schlagRad (der Stoff der Welt dreht ihn um die Schulter). Einen Schnabel trägt der
    // Leib nur als Spitze des Kopfs: 8 mm sind ab 2 m unter einem Bildpunkt (die Kosten gehören ins Asset).
    // DER FLÜGEL DES SINGVOGELS (VOGEL_GESETZ.leib.fluegel, die Gestalt unten): Länge nach außen × Dicke × Tiefe um das
    // Schultergelenk, der Umriss als Anteile — vor dem Gesetz, weil sein Takt aus ihm gerechnet wird (`fluegelTaktHz`)
    var VOGEL_FLUEGEL = Object.freeze({
        groesse: [0.14, 0.006, 0.07],
        schulter: [0.02, 0.015, 0.01],
        farbe: 0x22201d,
        farbeW: 0x45352a,
        keil: [0.15, 0.3],
        umriss: [[0, 0.5], [0.55, 0.55], [1, 0.05], [0.8, -0.35], [0.3, -0.5], [0, -0.5]], // prettier-ignore
        umrissMitte: [0.35, 0],
    });
    // DER TAKT DER SCHWINGEN aus dem Leib (tiere2 8.12.; Pennycuick 1990, J Exp Biol 150:171, 32 Arten im Reiseflug:
    // f = 1,08 · m^⅓ · g^½ · b^−1 · S^−¼ · ρ^−⅓): m die Masse (kg), b die Spannweite (2 · (Schulter + Länge), m), S die Fläche der
    // Schwingen samt dem Rumpf zwischen ihnen (der Umriss × Länge × Tiefe je Seite + die Schulter × Tiefe, m²), Luft der Heimat
    // (g 9,81, ρ 1,225). Die Amsel des Gesetzes (0,1 kg — Turdus merula 80–125 g, ADW; b 0,32 m, S 0,019 m²) schlägt 12,4 Hz; bis
    // hier stand dort die Zahl 12.
    function fluegelTaktHz(m, F) {
        var u = F.umriss,
            a = 0;
        for (var i = 0; i < u.length; i++) a += u[i][0] * u[(i + 1) % u.length][1] - u[(i + 1) % u.length][0] * u[i][1];
        var b = 2 * (F.schulter[0] + F.groesse[0]),
            S = 2 * ((Math.abs(a) / 2) * F.groesse[0] * F.groesse[2] + F.schulter[0] * F.groesse[2]);
        return 1.08 * Math.cbrt(m) * Math.sqrt(9.81) * Math.pow(b, -1) * Math.pow(S, -0.25) * Math.pow(1.225, -1 / 3);
    }
    var VOGEL_GESETZ = Object.freeze({
        zelleM: 25,
        proHa: 50,
        habitatBasis: 0.35,
        lied: Object.freeze({
            chor: Object.freeze([[-0.15, 0], [0, 0.7], [0.12, 1], [0.4, 0.6], [1, 0.55]]),
            windStill: 0.8,
        }),
        flug: Object.freeze({ periodeS: 60, dutyMax: 0.8, steigS: 4, hoeheM: [5, 14], kroneM: 22, radiusM: [3, 9], tempoMs: 5 }),
        // DIE GESTALT (leben.tiere.arten S1, 05.12.: der Leib in EINEM Mesh, `kleintierGestalt`; bis hier je Teil ein Oktaeder):
        // Rumpf und Kopf sind Drehkörper ihres Profils (je Stütze [t längs 0 vorn … 1 hinten, Breite, Höhe, Hub der Mitte] als
        // Anteile ihrer groesse), der Schwanz eine Platte, der Flügel die Platte seines Umrisses (umriss: [Anteil der Länge nach
        // außen, Anteil der Tiefe] um die Schulter; die Amsel: Länge 24 cm, Spannweite 36 cm — Wildlife Trusts; das Gesetz trägt
        // 0,22 · 0,32 m, Spannweite ÷ Länge 1,45 im Band 1,4–1,5). Rücken dunkel, Bauch hell (schatten: [Rücken ×, Bauch zum Licht]).
        // DIE ZWEI KLEIDER (Turdus merula: das Männchen ganz schwarz mit orange-gelbem Schnabel und gelbem Augenring, das Weibchen
        // rußbraun mit trüb gelbbraunem Schnabel, heller Kehle und ohne Ring — BTO Birdfacts Blackbird; RSPB; Länge 23,5–29 cm,
        // Spannweite 34–38 cm, ADW): farbe das Männchen, farbeW das Weibchen, je Vogel das Kleid nach weibAnteil (1 : 1). Der
        // Schnabel (2,2 cm) ein Drehkörper vor dem Kopf, das Auge eine Platte je Seite: der Ring am Umriss, die Pupille in der Mitte.
        // Der Flügel trägt den Ton des Leibs; keil: dick an der Vorderkante (6 mm an der Schulter), zur Hinterkante auf 0,15, zur
        // Spitze auf 0,3 der Dicke.
        leib: Object.freeze({
            weibAnteil: 0.5,
            gestalt: Object.freeze({
                rau: 0.9,
                rumpfe: Object.freeze([
                    Object.freeze({
                        groesse: [0.06, 0.06, 0.16],
                        lage: [0, 0, 0],
                        profil: [[0, 0, 0, 0.05], [0.06, 0.55, 0.6, 0.05], [0.18, 0.88, 0.92, 0.03], [0.35, 1, 1, 0], [0.55, 0.95, 0.92, -0.02], [0.75, 0.7, 0.62, 0], [0.9, 0.42, 0.34, 0.05], [1, 0, 0, 0.08]], // prettier-ignore
                        ringe: 8,
                        farbe: 0x1e1c1a,
                        farbeW: 0x4a3a2c,
                        schatten: [0.85, 0.08],
                        bauch: 0x3a3632,
                        bauchW: 0x9a8670,
                    }),
                    Object.freeze({
                        groesse: [0.042, 0.042, 0.05],
                        lage: [0, 0.026, 0.06],
                        profil: [[0, 0, 0, -0.12], [0.14, 0.28, 0.26, -0.1], [0.32, 0.85, 0.85, 0], [0.55, 1, 1, 0.02], [0.8, 0.8, 0.82, 0], [1, 0, 0, 0]], // prettier-ignore
                        ringe: 6,
                        farbe: 0x1c1a18,
                        farbeW: 0x46372a,
                        schatten: [0.85, 0.3],
                        bauch: 0x2e2b28,
                        bauchW: 0xb8a68c,
                    }),
                    // der Schnabel
                    Object.freeze({
                        groesse: [0.009, 0.008, 0.022],
                        lage: [0, 0.021, 0.091],
                        profil: [[0, 0, 0, -0.1], [0.55, 0.65, 0.6, 0], [0.85, 1, 1, 0], [1, 0, 0, 0]], // prettier-ignore
                        ringe: 5,
                        farbe: 0xf0a21c,
                        farbeW: 0x7a6440,
                        schatten: [0.9, 0],
                    }),
                ]),
                platten: Object.freeze([
                    Object.freeze({
                        ebene: "xz",
                        quer: 0.008,
                        dicke: 0.006,
                        ecken: [[-0.012, -0.045], [0.012, -0.045], [0.025, -0.135], [-0.025, -0.135]], // prettier-ignore
                        mitte: [0, -0.09],
                        farbe: 0x181614,
                        farbeW: 0x3e3024,
                    }),
                    // die Augen: der Ring am Umriss (das Weibchen ohne Ring: der Ton des Kopfs), die Pupille in der Mitte
                    Object.freeze({ ebene: "yz", quer: 0.0188, dicke: 0.001, ecken: [[0.0685, 0.03], [0.065, 0.0335], [0.0615, 0.03], [0.065, 0.0265]], mitte: [0.065, 0.03], farbe: 0xf2b42a, farbeW: 0x46372a, auge: 0x080706 }), // prettier-ignore
                    Object.freeze({ ebene: "yz", quer: -0.0188, dicke: 0.001, ecken: [[0.0685, 0.03], [0.065, 0.0335], [0.0615, 0.03], [0.065, 0.0265]], mitte: [0.065, 0.03], farbe: 0xf2b42a, farbeW: 0x46372a, auge: 0x080706 }), // prettier-ignore
                ]),
            }),
            fluegel: VOGEL_FLUEGEL,
            masseKg: 0.1,
            schlagHz: fluegelTaktHz(0.1, VOGEL_FLUEGEL),
            schlagRad: 0.9,
        }),
        // DER SCHWARM (luftwasser.K5, 27.10., additiv): der Starenschwarm über dem Offenland — fern EIN Agent. Kein Glied wird
        // geboren, gespeichert oder je Kopf getaktet: der Schwarm ist der Wurf seines Reviers (Raster zelleM, je Zelle mit dem
        // Anteil anteil ein Schwarm, wo die Kronen-Deckung der Mitte höchstens deckungMax ist — Stare schwärmen über Weide, Feld
        // und Ried), sein ZENTRUM kreist auf der Uhr der Welt (radiusM, tempoMs, hoeheM über der 2D-Höhe; Sturnus vulgaris reist
        // mit 12–20 m/s), und jedes Glied ist eine FUNKTION von (Index, Zeit) um das Zentrum (schwarmGlied): ein quasi-gleich-
        // verteilter Ball (R2-Folge, Radius ∛) mit raumJeGlied Abstand³ je Glied, gestaucht zur flachen Scheibe form = [längs,
        // hoch, quer] (gemessene Starenschwärme sind dünn längs der Schwerkraft, Ballerini et al. 2008; Nächster-Nachbar
        // 0,7–1,5 m), atmend (atmen), eine Dichte-Welle läuft längs durch den Verband (welle; Procaccini et al. 2011), jedes Glied
        // zittert um seinen Platz (zitterM) und wechselt Schlag und Gleiten (gleitHz, der Starenflug). DER VERBAND (luftwasser.K2,
        // 28.10., additiv): NAH (nahM vom Auge) fliegt jedes Glied aus dem Verbands-Gesetz der Herde — das Zentrum ist sein
        // LEITTIER (verbandZug, leitGewicht), jedes Glied liest dazu je fünf Glieder im Schritt n/5 (das Budget maxNachbarn der
        // Herde; Stare richten sich nach 6–7 Nachbarn, Ballerini et al. 2008), sein eigener Wunsch ist der Kurs des Zentrums,
        // gedreht um seine Vorliebe und sein Rauschen (schwarmWunsch: verband.rauschRad, eigen, hz; Couzin et al. 2005); der
        // Ball der Funktion ist sein Wurf, die Höhe bleibt die Scheibe der Funktion. Die Separation hält die Glieder auf ihrem
        // Paar-Raum raumM auseinander (schwarmSeparation, über ein Hash-Gitter der Zelle raumM: Kosten an den Gliedern, nie n²);
        // fern trägt das Zentrum die Formation in seinem Kurs-Rahmen; jenseits von sichtM rechnet nur das Zentrum; das Revier einer Zelle folgt der
        // Deckung je frischeS Sekunden der Welt-Uhr (gepflanzter Wald vertreibt den Schwarm). Bei Tag (sonneMin) und unter
        // regenMax fliegt er, sonst ruht er (kein Glied im Bild). Der Leib ist der des Singvogels (leib). DAS LEITTIER
        // (luftwasser.K2 Staffel 2, 29.10., additiv): das Zentrum trägt Ereignisse (schwarmLeittier) — der Spieler näher als
        // fluchtM (die Flucht-Distanz des Schwarms; Stare im Trupp fliegen auf 15–40 m auf, Fernández-Juricic et al. 2002)
        // scheucht es auf, es flieht im Tempo fluchtMs (Sturnus vulgaris bis 20 m/s), wendet mit wendeRad, steigt mit steigMs
        // und hält bodenM über dem Grund; die Flucht endet fluchtWegJeRadius Flucht-Radien jenseits des Radius (FURCHT_GESETZ,
        // dieselbe Zahl wie die Herde) — dort ist Ruhe, und es landet auf der nächsten Krone der Welt binnen kroneSuchM (die
        // Kronen-Karte des Wirts, ihr Scheitel aus der Sichthöhe des Baums), im Anflug anflugMs, binnen bremsM langsamer, im
        // Gleitpfad gleit (m Höhe je m Weg) und binnen landM senkrecht; es sitzt sitzS (je Schwarm sein Wurf) und kehrt dann im
        // Tempo fluchtMs zum Zentrum der Uhr zurück (fangM). Die Glieder sitzen auf der Kuppel der Krone bis sitzAnteil ×
        // Radius (schwarmSitz). Über dtMax ohne Takt (fern, Pause) gilt wieder die Uhr.
        schwarm: Object.freeze({
            zelleM: 480,
            anteil: 0.5,
            deckungMax: 0.35,
            glieder: [60, 140],
            hoeheM: [24, 46],
            radiusM: [60, 140],
            tempoMs: 13,
            abstandM: 1.1,
            raumJeGlied: 1.6,
            form: [1.6, 0.42, 1],
            atmen: Object.freeze({ hz: 0.05, amp: 0.14 }),
            welle: Object.freeze({ hz: 0.11, amp: 0.35, k: 1.4 }),
            zitterM: 0.22,
            zitterHz: 0.6,
            gleitHz: 0.45,
            raumM: 1.0,
            verband: Object.freeze({ rauschRad: 1.2, eigen: 0.5, hz: [0.13, 0.31], dtMax: 0.25 }),
            leittier: Object.freeze({
                fluchtM: 30,
                fluchtMs: 19,
                wendeRad: 2,
                steigMs: 4,
                bodenM: 3,
                kroneSuchM: 250,
                anflugMs: 9,
                bremsM: 15,
                gleit: 0.5,
                landM: 1,
                sitzS: [40, 90],
                sitzAnteil: 0.7,
                fangM: 8,
                dtMax: 1,
            }),
            nahM: 60,
            sichtM: 320,
            sonneMin: 0.05,
            regenMax: 0.5,
            frischeS: 30,
        }),
    });
    // saat (uint32), die Zelle (ix, iz) und die Wurf-Nummer k → [0, 1).
    function vogelWurf(saat, ix, iz, k) {
        var h = (saat ^ Math.imul(ix, 0x27d4eb2d) ^ Math.imul(iz, 0x165667b1) ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0;
        h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
        h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    // u = vogelWurf(…, 0) der Zelle, lebendig und deckung an ihrer Mitte (0..1). Liefert: wohnt dort ein Revier?
    function vogelRevier(u, lebendig, deckung, V) {
        var l = lebendig > 0 ? (lebendig < 1 ? lebendig : 1) : 0;
        var d = deckung > 0 ? (deckung < 1 ? deckung : 1) : 0;
        return u < ((V.proHa * V.zelleM * V.zelleM) / 10000) * Math.sqrt(l) * (V.habitatBasis + (1 - V.habitatBasis) * d);
    }
    // sonne = sin der Sonnenhöhe, regen und wind 0..1. Liefert den Anteil des Lieds (0..1).
    function vogelLied(sonne, regen, wind, V) {
        var C = V.lied.chor,
            chor = C[C.length - 1][1];
        if (sonne <= C[0][0]) chor = C[0][1];
        else
            for (var i = 1; i < C.length; i++)
                if (sonne <= C[i][0]) {
                    chor = C[i - 1][1] + ((C[i][1] - C[i - 1][1]) * (sonne - C[i - 1][0])) / (C[i][0] - C[i - 1][0]);
                    break;
                }
        var r = regen > 0 ? (regen < 1 ? regen : 1) : 0;
        var w = wind > 0 ? (wind < 1 ? wind : 1) : 0;
        return chor * (1 - r) * (1 - r) * (1 - V.lied.windStill * w);
    }
    // w = die Würfe des Reviers [Phase, Höhe, Kreis, Drehsinn] (0..1), anteil = vogelLied, t = die Uhr der Welt (s), deckung die
    // Kronen-Deckung der Zelle (0..1). Schreibt out {dx, dz (von der Mitte), h (über dem Boden), gier (rad, Blick +z), schlag
    // (rad)}; liefert, ob er singt (und fliegt).
    // DER SCHLAG DES FLIEGERS bei dem Tempo U (m/s) durch die Luft: { hz (der Takt aus dem Leib, `fluegelTaktHz`), A (der Ausschlag
    // Spitze–Spitze der Flügelspitze um die Schulter: 2 · Länge · sin schlagRad, m), st (`strouhal`, null ohne Tempo) }. Der Star
    // im Schwarm reist mit 13 m/s bei St 0,21 im Band; der Singflug kreist mit 5 m/s bei 0,54 — ein Schauflug wie jeder Vogel im
    // Langsamflug (Rosén et al. 2004, J Exp Biol 207:4255: Takt und Ausschlag bleiben von 5 bis 10 m/s, St fällt mit dem Tempo).
    function vogelSchlag(V, U) {
        var L = V.leib,
            A = 2 * L.fluegel.groesse[0] * Math.sin(L.schlagRad);
        return { hz: L.schlagHz, A: A, st: strouhal(L.schlagHz, A, U) };
    }
    function vogelBahn(w, anteil, t, deckung, V, out) {
        var F = V.flug,
            P = F.periodeS;
        var S = P * F.dutyMax * (anteil > 0 ? (anteil < 1 ? anteil : 1) : 0);
        var tp = (((t - w[0] * P) % P) + P) % P;
        // ein Fenster, das seinen Auf- und Abstieg (2 steigS) nicht trägt, fliegt er nicht — am Boden schweigt er (der Regen hält
        // ihn unten, statt ihn in Hüpfern singen zu lassen); bis 3 steigS wächst der Flug stetig im Anteil in Höhe und Kreis
        var k = (S - 2 * F.steigS) / F.steigS;
        if (!(tp < S) || !(k > 0)) return false;
        var a = Math.min(tp, S - tp) / F.steigS;
        var s = (a >= 1 ? 1 : a * a * (3 - 2 * a)) * (k >= 1 ? 1 : k * k * (3 - 2 * k));
        var R = F.radiusM[0] + (F.radiusM[1] - F.radiusM[0]) * w[2];
        var sinn = w[3] < 0.5 ? -1 : 1;
        var phi = w[3] * 12.566370614359172 + (sinn * F.tempoMs * tp) / R;
        out.dx = R * s * Math.cos(phi);
        out.dz = R * s * Math.sin(phi);
        var d = deckung > 0 ? (deckung < 1 ? deckung : 1) : 0;
        out.h = (F.hoeheM[0] + (F.hoeheM[1] - F.hoeheM[0]) * w[1] + F.kroneM * d) * s;
        out.gier = Math.atan2(-sinn * Math.sin(phi), sinn * Math.cos(phi));
        out.schlag = V.leib.schlagRad * Math.sin(6.283185307179586 * V.leib.schlagHz * t + w[0] * 97);
        return true;
    }
    // DER SCHWARM (VOGEL_GESETZ.schwarm). u = vogelWurf(…, 0) der Schwarm-Zelle, deckung die Kronen-Deckung ihrer Mitte (0..1).
    // Liefert: zieht dort ein Schwarm?
    function schwarmRevier(u, deckung, V) {
        var S = V.schwarm;
        return u < S.anteil && !(deckung > S.deckungMax);
    }
    // w = die Würfe des Schwarms [Phase, Kreis, Drehsinn, Höhe, Glieder] (0..1), t = die Uhr der Welt (s), sonne = sin der
    // Sonnenhöhe, regen 0..1. Schreibt out {dx, dz (von der Mitte), h (über dem Boden), gier (rad, Blick +z), n (Glieder)};
    // liefert, ob er fliegt. Das Zentrum ist der EINE Agent: fern rechnet der Schwarm nur dies.
    function schwarmZentrum(w, t, sonne, regen, V, out) {
        var S = V.schwarm;
        out.n = Math.round(S.glieder[0] + (S.glieder[1] - S.glieder[0]) * w[4]);
        if (!(sonne >= S.sonneMin) || regen > S.regenMax) return false;
        var R = S.radiusM[0] + (S.radiusM[1] - S.radiusM[0]) * w[1];
        var sinn = w[2] < 0.5 ? -1 : 1;
        var phi = w[0] * 6.283185307179586 + (sinn * S.tempoMs * t) / R;
        out.dx = R * Math.cos(phi);
        out.dz = R * Math.sin(phi);
        out.h = S.hoeheM[0] + (S.hoeheM[1] - S.hoeheM[0]) * w[3];
        out.gier = Math.atan2(-sinn * Math.sin(phi), sinn * Math.cos(phi));
        return true;
    }
    // Das Glied i von n um das Zentrum zur Zeit t (phase = w[0] des Schwarms, gier = die des Zentrums): die Formation als
    // Funktion — kein Zustand je Kopf; der Verband (schwarmWunsch, verbandZug) wirft seine Glieder in x, z aus ihr und fliegt
    // in y ihre Scheibe. Schreibt out {x, y, z (Welt-Versatz vom Zentrum, m), gier, schlag (rad)}.
    function schwarmGlied(i, n, t, phase, gier, V, out) {
        var S = V.schwarm,
            f = S.form,
            TAU = 6.283185307179586;
        // der Ball der Glieder je n (die Einheits-Lagen, R2-Folge, Radius ∛) und die Größen des Schwarms in diesem Takt (gleich
        // für jedes Glied) — gemerkt im Kratz-Objekt out
        if (out.n !== n) {
            var B = (out.ball = new Float32Array(3 * n));
            for (var b = 0; b < n; b++) {
                var u = (0.5 + b * 0.7548776662466927) % 1,
                    v = (0.5 + b * 0.5698402909980532) % 1;
                var rr = Math.cbrt((b + 0.5) / n),
                    ct = 1 - 2 * u,
                    st = Math.sqrt(1 - ct * ct);
                B[3 * b] = rr * st * Math.sin(TAU * v) * f[0];
                B[3 * b + 1] = rr * ct * f[1];
                B[3 * b + 2] = rr * st * Math.cos(TAU * v) * f[2];
            }
            out.t = null;
        }
        if (out.n !== n || out.t !== t || out.phase !== phase || out.gier0 !== gier) {
            out.n = n;
            out.t = t;
            out.phase = phase;
            out.gier0 = gier;
            out.R0 = S.abstandM * Math.cbrt((n * S.raumJeGlied) / (4.1887902047863905 * f[0] * f[1] * f[2]));
            out.R0 *= 1 + S.atmen.amp * Math.sin(TAU * (S.atmen.hz * t + phase));
            out.c = Math.cos(gier);
            out.s = Math.sin(gier);
        }
        var R0 = out.R0,
            ball = out.ball;
        var L = ball[3 * i] * R0,
            H = ball[3 * i + 1] * R0,
            Q = ball[3 * i + 2] * R0;
        var wp = (S.welle.k * L) / R0 - TAU * S.welle.hz * t;
        H += S.welle.amp * f[1] * R0 * Math.sin(wp);
        L += 0.5 * S.welle.amp * R0 * Math.cos(wp);
        var psi = TAU * ((i * 0.6180339887498949) % 1),
            zt = TAU * S.zitterHz * t;
        Q += S.zitterM * Math.cos(zt + psi);
        H += S.zitterM * Math.sin(1.3 * zt + 2 * psi);
        L += S.zitterM * Math.sin(0.8 * zt + 3 * psi);
        var c = out.c,
            s = out.s;
        out.x = c * Q + s * L;
        out.y = H;
        out.z = -s * Q + c * L;
        out.gier = gier + 0.12 * Math.sin(zt + psi);
        schwarmSchlag(i, t, V, out);
        return out;
    }
    // DER SCHLAG DES GLIEDS i zur Uhr t (die EINE Pose, `schwarmGlied` und der Zeuge des Bilds `schlagZeuge` lesen sie): Schlag und
    // Gleiten — der Ausschlag blendet stetig zwischen dem Schlag des Leibs und der leicht gehobenen Gleit-Lage. Schreibt out {schlag
    // (rad um die Schulter), schlagPhase (rad, ungefaltet: 2π · schlagHz · t + Wurf des Glieds — ihr Lauf IST der Takt),
    // schlagAnteil (0 gleitet … 1 schlägt voll)}.
    function schwarmSchlag(i, t, V, out) {
        var TAU = 6.283185307179586,
            psi = TAU * ((i * 0.6180339887498949) % 1);
        var g = Math.sin(TAU * V.schwarm.gleitHz * t + psi);
        var a = g > 0.6 ? 0 : g < 0.2 ? 1 : (0.6 - g) / 0.4;
        var L0 = V.leib;
        var ph = TAU * L0.schlagHz * t + 97 * psi;
        out.schlag = 0.15 + a * (L0.schlagRad * Math.sin(ph) - 0.15);
        out.schlagPhase = ph;
        out.schlagAnteil = a;
        return out;
    }
    // DER WUNSCH DES GLIEDS i im Verband (VOGEL_GESETZ.schwarm.verband) zur Zeit t: der Kurs gier des Zentrums im Tempo tempoMs,
    // gedreht um rauschRad × (eigen × seine Vorliebe + (1 − eigen) × sein Rauschen) — die Vorliebe ein fester Wurf des Index in
    // [−1, 1], das Rauschen zwei Sinus der Frequenzen hz mit der Phase des Index. Ohne den Verband zerstreut die Vorliebe den
    // Schwarm; Ausrichtung und Zusammenhalt hält allein verbandZug. tempo (optional, additiv) = das Tempo des Leittiers in
    // diesem Takt (die Flucht, der Anflug), ohne es tempoMs. Schreibt out {x, z} (Welt-XZ, m/s).
    function schwarmWunsch(i, t, gier, V, out, tempo) {
        var S = V.schwarm,
            W = S.verband,
            TAU = 6.283185307179586;
        var psi = TAU * ((i * 0.6180339887498949) % 1),
            b = 2 * ((0.5 + i * 0.5698402909980532) % 1) - 1;
        var r = 0.6 * Math.sin(TAU * W.hz[0] * t + psi) + 0.4 * Math.sin(TAU * W.hz[1] * t + 3 * psi);
        var th = gier + W.rauschRad * (W.eigen * b + (1 - W.eigen) * r);
        var v = tempo >= 0 ? tempo : S.tempoMs;
        out.x = v * Math.sin(th);
        out.z = v * Math.cos(th);
        return out;
    }
    // DAS LEITTIER DES SCHWARMS (VOGEL_GESETZ.schwarm.leittier): ein Schritt dt (s) seines Zustands L {modus, x, y, z (Welt),
    // gier (rad, Blick +z), tempo (m/s), bis, krone} zur Uhr t. s = der Spieler {x, y, z}, ziel = das Zentrum der Uhr {x, y, z,
    // gier} (schwarmZentrum, in Welt), boden = die 2D-Höhe unter dem Leittier, w = die Würfe des Schwarms. Die Modi: zieht (es
    // IST das Zentrum der Uhr — jeder Peer sieht denselben Schwarm), flieht, sucht (der Wirt nennt die Krone L.krone {x, y (ihr
    // Scheitel), z, r} und setzt landet, ohne Krone kehrt), landet, sitzt, kehrt. Die Ereignisse: der Spieler näher als fluchtM
    // scheucht es aus jedem Modus auf; die Flucht endet bei L.ruheM = fluchtM × (1 + fluchtWegJeRadius) (die Ruhe); der Anflug
    // endet auf dem Scheitel (sitzt bis t + sitzS, Wurf w[0]); der Sitz endet nach sitzS (kehrt), die Rückkehr am Zentrum
    // (fangM). Liefert L.
    function schwarmLeittier(L, t, dt, s, ziel, boden, w, V) {
        var S = V.schwarm,
            E = S.leittier,
            TAU = 6.283185307179586;
        if (L.modus === "zieht") {
            L.x = ziel.x;
            L.y = ziel.y;
            L.z = ziel.z;
            L.gier = ziel.gier;
            L.tempo = S.tempoMs;
        }
        L.ruheM = E.fluchtM * (1 + FURCHT_GESETZ.fluchtWegJeRadius);
        var d = Math.sqrt((L.x - s.x) * (L.x - s.x) + (L.y - s.y) * (L.y - s.y) + (L.z - s.z) * (L.z - s.z));
        if (d < E.fluchtM && L.modus !== "flieht") {
            L.modus = "flieht";
            L.krone = null;
        }
        if (L.modus === "flieht" && !(d < L.ruheM)) L.modus = "sucht";
        if (L.modus === "sitzt" && t >= L.bis) L.modus = "kehrt";
        if (L.modus === "zieht" || L.modus === "sucht" || L.modus === "sitzt") {
            if (L.modus === "sitzt") L.tempo = 0;
            return L;
        }
        var K = L.krone,
            kurs,
            tempo,
            hoch;
        if (L.modus === "flieht") {
            kurs = Math.atan2(L.x - s.x, L.z - s.z);
            tempo = E.fluchtMs;
            hoch = boden + S.hoeheM[1];
        } else if (L.modus === "landet") {
            var kx = K.x - L.x,
                kz = K.z - L.z,
                k = Math.sqrt(kx * kx + kz * kz);
            if (k <= E.landM) {
                // senkrecht auf den Scheitel
                L.x = K.x;
                L.z = K.z;
                L.tempo = 0;
                var dy = K.y - L.y,
                    m = E.steigMs * dt;
                L.y = Math.abs(dy) <= m ? K.y : L.y + (dy > 0 ? m : -m);
                if (L.y === K.y) {
                    L.modus = "sitzt";
                    L.bis = t + E.sitzS[0] + (E.sitzS[1] - E.sitzS[0]) * w[0];
                }
                return L;
            }
            kurs = Math.atan2(kx, kz);
            tempo = E.anflugMs * Math.min(1, k / E.bremsM);
            hoch = K.y + E.gleit * k;
        } else {
            var zx = ziel.x - L.x,
                zy = ziel.y - L.y,
                zz = ziel.z - L.z;
            if (Math.sqrt(zx * zx + zy * zy + zz * zz) <= E.fangM) {
                L.modus = "zieht";
                L.krone = null;
                L.x = ziel.x;
                L.y = ziel.y;
                L.z = ziel.z;
                L.gier = ziel.gier;
                L.tempo = S.tempoMs;
                return L;
            }
            kurs = Math.atan2(zx, zz);
            tempo = E.fluchtMs;
            hoch = ziel.y;
        }
        var dg = kurs - L.gier;
        dg -= TAU * Math.round(dg / TAU);
        var wende = E.wendeRad * dt;
        L.gier += dg > wende ? wende : dg < -wende ? -wende : dg;
        L.tempo = tempo;
        L.x += Math.sin(L.gier) * tempo * dt;
        L.z += Math.cos(L.gier) * tempo * dt;
        var steig = E.steigMs * dt,
            h = hoch - L.y;
        L.y += h > steig ? steig : h < -steig ? -steig : h;
        if (L.y < boden + E.bodenM) L.y = boden + E.bodenM;
        return L;
    }
    // DER SITZ DES GLIEDS i von n auf der Krone vom Radius r (m, die Kronen-Karte): eine Sonnenblumen-Scheibe (Goldwinkel) bis
    // sitzAnteil × r um die Mitte, auf der Kuppel der Krone (die Kugel ihres Radius unter dem Scheitel), jedes mit seinem Blick.
    // Schreibt out {x, y, z (vom Scheitel, m), gier}.
    function schwarmSitz(i, n, r, V, out) {
        var E = V.schwarm.leittier;
        var d = E.sitzAnteil * r * Math.sqrt((i + 0.5) / n),
            a = i * 2.399963229728653;
        out.x = d * Math.cos(a);
        out.z = d * Math.sin(a);
        out.y = Math.sqrt(Math.max(0, r * r - d * d)) - r;
        out.gier = 6.283185307179586 * ((i * 0.6180339887498949) % 1);
        return out;
    }
    // DIE SEPARATION DES NAHEN SCHWARMS: p = die Lagen der n Glieder (x, y, z je Glied, Welt), raum = der Paar-Raum (m),
    // G = das Gitter (Kratz-Speicher des Wirts, wächst mit n). Ein Hash-Gitter der Zelle raum (27 Nachbar-Zellen tragen jedes
    // Paar in Reichweite): zwei Glieder näher als raum weichen einander je um die Hälfte der Überdeckung (ein Jacobi-Schritt:
    // die Stöße summieren, dann gelten sie); bei exakter Deckung weicht das spätere in die Goldwinkel-Richtung seines Index
    // (deterministisch). Ein Schritt je Takt, auf die Lagen der Funktion — kein Zustand bleibt. Liefert die Zahl der Paare.
    var SCHWARM_NACHBARN = (function () {
        var o = [0, 0, 0];
        for (var x = -1; x <= 1; x++)
            for (var y = -1; y <= 1; y++)
                for (var z = -1; z <= 1; z++) if (x > 0 || (x === 0 && (y > 0 || (y === 0 && z > 0)))) o.push(x, y, z);
        return o;
    })();
    function schwarmSeparation(p, n, raum, G) {
        var m = 16;
        while (m < 2 * n) m <<= 1;
        if (!G.kopf || G.kopf.length < m) G.kopf = new Int32Array(m);
        if (!G.nach || G.nach.length < n) {
            G.nach = new Int32Array(n);
            G.zelle = new Int32Array(3 * n);
            G.d = new Float32Array(3 * n);
        }
        var kopf = G.kopf,
            nach = G.nach,
            zelle = G.zelle,
            d = G.d,
            k = m - 1,
            i,
            j;
        var h = function (x, y, z) {
            return (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & k;
        };
        kopf.fill(-1, 0, m);
        for (i = 0; i < n; i++) {
            var cx = Math.floor(p[3 * i] / raum),
                cy = Math.floor(p[3 * i + 1] / raum),
                cz = Math.floor(p[3 * i + 2] / raum);
            zelle[3 * i] = cx;
            zelle[3 * i + 1] = cy;
            zelle[3 * i + 2] = cz;
            var b = h(cx, cy, cz);
            nach[i] = kopf[b];
            kopf[b] = i;
            d[3 * i] = d[3 * i + 1] = d[3 * i + 2] = 0;
        }
        var paare = 0,
            N = SCHWARM_NACHBARN;
        // je Glied die eigene Zelle (nur spätere Glieder) und die 13 Zellen VOR ihr: jedes Paar genau einmal
        for (i = 0; i < n; i++)
            for (var o = 0; o < N.length; o += 3) {
                var qx = zelle[3 * i] + N[o],
                    qy = zelle[3 * i + 1] + N[o + 1],
                    qz = zelle[3 * i + 2] + N[o + 2];
                for (j = kopf[h(qx, qy, qz)]; j >= 0; j = nach[j]) {
                    if ((o === 0 && j <= i) || zelle[3 * j] !== qx || zelle[3 * j + 1] !== qy || zelle[3 * j + 2] !== qz) continue;
                    var dx = p[3 * j] - p[3 * i],
                        dy = p[3 * j + 1] - p[3 * i + 1],
                        dz = p[3 * j + 2] - p[3 * i + 2];
                    var q = dx * dx + dy * dy + dz * dz;
                    if (q >= raum * raum) continue;
                    var e = Math.sqrt(q),
                        u = e;
                    if (e < 1e-6) {
                        var ang = j * 2.39996;
                        dx = Math.cos(ang);
                        dy = 0;
                        dz = Math.sin(ang);
                        u = 1;
                    }
                    var s = (0.5 * (raum - e)) / u;
                    d[3 * i] -= dx * s;
                    d[3 * i + 1] -= dy * s;
                    d[3 * i + 2] -= dz * s;
                    d[3 * j] += dx * s;
                    d[3 * j + 1] += dy * s;
                    d[3 * j + 2] += dz * s;
                    paare++;
                }
            }
        for (i = 0; i < 3 * n; i++) p[i] += d[i];
        return paare;
    }

    // DER FISCH (luftwasser.K3, 02.11., additiv — die Fische sind keine Tetrapoda; der Kern der Tiere trägt sie wie Vogel und
    // Schwarm: EIN Gesetzbuch der Fauna). Die Welt ist eine Funktion, kein Sack: kein Fisch wird geboren oder gespeichert, jeder
    // STANDPLATZ ist der Wurf seiner Zelle (Raster zelleM, je Zelle mit dem Anteil anteil ein Stand) und liest die EINE Strömung
    // des Wassers (der Wirt fragt `_waterFlowAt`, gate:kopplung F1). DER STAND (fischStand): von standWuerfe Würfen der Zelle,
    // die im fließenden Wasser liegen, die LANGSAMSTE Stelle — der Kolk, der Strömungsschatten am Ufer (Forellen stehen dort, wo
    // sie die Drift sehen und wenig Kraft zahlen; Fausch 1984), nie über haltMs (die Dauer-Schwimmleistung einer Bachforelle
    // ~1,5 m/s), nie im stehenden Wasser unter minMs. Je Stand glieder Fische, je Fisch sein Platz im Trupp (truppM, längs und
    // quer im Rahmen der Strömung). DIE RHEOTAXIS (fischSchritt): der Kopf steht GEGEN die Strömung am Ort des Fischs (positive
    // Rheotaxis, Arnold 1974), gewendet mit wendeRad je s; der Leib pendelt um seinen Platz (pendelM, pendelHz) und schwimmt mit seiner
    // Körperwelle (fischWelle, unten). Ohne Strömung (See, Tümpel) zieht er seine
    // Bahn ohne Richtung (kreisHz). DIE FLUCHT (fischFlucht): kommt der Spieler näher als fluchtM (der Schatten über dem Bach:
    // Forellen fliehen auf 3–6 m), schießt der Fisch mit fluchtMs längs des Laufs fort — stromauf oder stromab, auf der Seite,
    // auf der er steht —, bis wegM vom Spieler, und hält dort, Kopf wieder gegen die Strömung; nach ruheS kehrt er heim, wenn der
    // Spieler fort ist. Die Kosten hängen am Auge: Stände nur binnen nahM, die Ankunft an einem Lauf baut je Takt
    // höchstens zelleJeTakt Zellen. DER LEIB: eine Bachforelle (Salmo trutta, 0,3 m)
    // als EINE Gestalt (leib.gestalt, `kleintierGestalt`; x quer, y hoch, z längs; Farbe sRGB), tiefe = sein Anteil der
    // Wassertiefe über dem Bett. DER FISCH FOLGT DEM PEGEL (front-leben, Karte 2 leben.wasser.netz S1: Fisch-Hub ≥ 0,8 ×
    // Pegel-Hub): steigt der Spiegel um dh, steigt der Stand um tiefe × dh — mit 0,4 stand er in der unteren Säule und hob
    // sich mit 0,38 des Pegels (GTX 5b36f69a); der Rücken bleibt eine Leib-Höhe unter dem Spiegel (stamm `_fischTiefeY`).
    // DIE KÖRPERWELLE (leben.tiere.bewegung#2, 27.11., ersetzt den starren Schlag schlagHz 2,5 / schlagRad 0,1, der St = 0,107
    // trug): der Leib schwimmt, indem eine Welle vom Kopf zum Schwanz läuft — die Auslenkung an der Stelle x (0 Kopf … 1 Schwanz)
    // ist h(x) = L·(c0 + c1·x + c2·x²)·sin(φ − 2π·x/λ) mit der Hülle huelle (Videler 1993, Köhler: 0,02 L am Kopf, 0,01 L
    // bei 0,2, 0,10 L am Schwanz), der Wellenlänge wellenL × L (karangiform λ ≈ L) und der Welle, die schneller läuft als der
    // Fisch: c = U / schlupf (Schlupf 0,6–0,8, Videler 1993; Forellen 0,60 und 0,82). Die Frequenz ist f = c/λ, getragen vom Tempo
    // U des Leibs DURCH das Wasser (der Kolk-Steher schwimmt mit der Strömung am Ort, der Fliehende mit seiner Flucht) —
    // St = f·A/U = 2·h(1)/(schlupf·wellenL) = 0,286, im Band der Tiere 0,2–0,4 (Taylor, Nudds & Thomas 2003), gesetzt wird
    // keine Zahl davon (fischWelle). Der Leib ist EIN Mesh (leib.gestalt); die Welle biegt jede seiner Ecken an ihrer Stelle x
    // quer um h(x) und dreht ihre Normale in die Tangente (fischBiege — der Stoff der Welt rechnet sie je Ecke, die Phase je Fisch).
    var FISCH_GESETZ = Object.freeze({
        zelleM: 6,
        anteil: 0.55,
        standWuerfe: 5,
        minMs: 0.05,
        haltMs: 1.6,
        glieder: [1, 4],
        truppM: [1.6, 0.9],
        tiefe: 0.85,
        tempoMs: 0.7,
        wendeRad: 3,
        pendelM: 0.3,
        pendelHz: 0.07,
        kreisHz: 0.05,
        welle: Object.freeze({ huelle: [0.02, -0.0825, 0.1625], wellenL: 1, schlupf: 0.7 }),
        flucht: Object.freeze({ fluchtM: 4.5, fluchtMs: 2.8, wegM: 10, ruheS: 8 }),
        nahM: 48,
        zelleJeTakt: 48,
        leib: Object.freeze({
            groesse: [0.04, 0.085, 0.3],
            farbe: 0x6f5a30,
            // DIE GESTALT DER BACHFORELLE (leben.tiere.arten S1, 05.12.; `kleintierGestalt`, Anteile der Länge L = groesse[2]):
            // der spindelförmige Rumpf ein Drehkörper seines Profils ([t vom Maul 0 bis zum Ende 1, Breite, Höhe, Hub der Mitte],
            // Anteile seiner groesse), Rücken-, After- und Schwanzflosse Platten in der Mittel-Ebene. Das Band (S. trutta, n = 138,
            // KMAE 2020 Tafel 3, % der Standardlänge SL; TL ≈ 1,18 SL): Körperhöhe 23,9 % SL (0,20 L), Stiel 10,1 % SL (0,42 der
            // Höhe), Schwanz-Lappen 20,4 % SL, mittlerer Strahl 13,4 % SL (die flache Gabel); die Breite so, dass die Masse der
            // Gestalt (Volumen × MASSSTAB.dichteKgM3) Fulton K = 100·W/L³ [g, cm] ≈ 1,0 trägt (Salmoniden 0,9–1,3). Der Rücken
            // dunkel, der Bauch hell aus der EINEN Farbe (schatten: [Rücken ×, Bauch zum Ton bauch] — die Gegenschattierung: der
            // olivbraune Rücken, die goldbraune Flanke, der rahmgelbe Bauch); die Haut glänzt nass (rau). groesse ist die Ausdehnung
            // der Gestalt (quer, hoch mit den Flossen, lang).
            // DIE TUPFEN (`fischTupfen`; Band: Salmo trutta, Munzur, n = 136 — Bachforellen-Tupfen wild gegen besetzt, KTU 2015: je
            // Seite schwarz 31,1 über der Seitenlinie und 24,2 am Leib, rot 12,8 an, 4,1 über und 10,1 unter der Seitenlinie,
            // Durchmesser 2,25 mm; die roten mit hellem, weißlich-bläulichem Hof): je Seite 55 schwarze im Rücken-Band 15–85° vom
            // Rücken (die Seitenlinie bei 90°, auch auf dem Kiemendeckel ab 0,06 L), 27 rote im Band 65–120°. Der Durchmesser als
            // Anteil von L: 2,25 mm an einer Bachforelle um 20 cm (die Länge der Fische dort, gesetzt) → 0,011 L; der Hof 1,5 ×.
            tupfen: Object.freeze({
                karte: [256, 128],
                saat: 1531,
                schwarz: Object.freeze({ zahl: 55, d: 0.011, winkel: [15, 85], laenge: [0.06, 0.8], farbe: 0x1d1612 }),
                rot: Object.freeze({ zahl: 27, d: 0.011, winkel: [65, 120], laenge: [0.18, 0.78], farbe: 0xb5341f, hof: [1.5, 0xcdc8b2] }), // prettier-ignore
            }),
            gestalt: Object.freeze({
                rau: 0.45,
                rumpfe: Object.freeze([
                    Object.freeze({
                        groesse: [0.142, 0.2, 0.87],
                        lage: [0, 0, 0.065],
                        profil: [[0, 0, 0, -0.02], [0.025, 0.2, 0.26, -0.02], [0.07, 0.46, 0.54, 0], [0.14, 0.7, 0.78, 0.02], [0.24, 0.9, 0.94, 0.03], [0.36, 1, 1, 0.03], [0.48, 0.97, 0.95, 0.02], [0.6, 0.84, 0.8, 0.01], [0.72, 0.62, 0.6, 0], [0.83, 0.42, 0.45, 0], [0.93, 0.3, 0.42, 0], [1, 0, 0, 0]], // prettier-ignore
                        ringe: 8,
                        schatten: [0.4, 0.8],
                        bauch: 0xd9c890,
                    }),
                ]),
                platten: Object.freeze([
                    // die Schwanzflosse: Stiel-Ansatz, Lappen, Gabel ([z, y])
                    Object.freeze({ ebene: "yz", quer: 0, dicke: 0.006, ecken: [[-0.33, 0.045], [-0.5, 0.105], [-0.44, 0], [-0.5, -0.105], [-0.33, -0.045]], mitte: [-0.36, 0], ton: 0.8 }), // prettier-ignore
                    // die Rückenflosse und die Afterflosse
                    Object.freeze({ ebene: "yz", quer: 0, dicke: 0.006, ecken: [[0.1, 0.09], [0.075, 0.17], [0.02, 0.15], [-0.02, 0.075]], mitte: [0.04, 0.11], ton: 0.7 }), // prettier-ignore
                    Object.freeze({ ebene: "yz", quer: 0, dicke: 0.006, ecken: [[-0.12, -0.055], [-0.2, -0.045], [-0.2, -0.095], [-0.15, -0.115]], mitte: [-0.165, -0.075], ton: 0.9 }), // prettier-ignore
                ]),
            }),
        }),
        // DAS NETZ IM WASSER (karte2.leben.wasser.netz#3): der Fisch folgt der Primärproduktion (fischNetz). Ryther 1969 (Science
        // 166:72, „Photosynthesis and fish production in the sea“): drei Provinzen [PP gC m⁻² a⁻¹, Stufen vom Plankton zum Fisch,
        // Transfer je Stufe] — der offene Ozean 50 · 5 · 10 %, die Küste 100 · 3 · 15 %, der Auftrieb 300 · 1,5 · 20 %; dazwischen
        // über ln PP, jenseits gehalten (Chassot et al. 2010, Ecol. Lett. 13:495: der Fang folgt der Primärproduktion, die Kette
        // kürzt sich mit ihr). Frischgewicht je Kohlenstoff nassJeC 10 (Ryther 1969); die Biomasse des Schwarms = Produktion ÷
        // Umsatz pb 1/a (Schwarmfische, Sardelle bis Hering, 1–2 1/a; gesetzt am Rand); der Räuber eine Stufe darüber.
        // DER SCHWARM IST GEKLUMPT (stamm `_fischZelle`): dieselbe Biomasse steht in wenigen Schwärmen. Niwa 2003 (J. Theor. Biol.
        // 224:451, Gl. 11–14, Tafel 1): die Größe des Schwarms, in dem ein Fisch steht (⟨N⟩_P), wächst linear mit der Dichte der
        // Fische (⟨N⟩_P ∝ ρ/p, p die Rate des Zerfalls) — geeicht an Sardinella aurita/maderensis im Auftrieb, Fang je Hol der
        // Ringwade ⟨N⟩_P = schwarmT 40,73 t (ebd.: Thunfisch 11,69 t, Hering akustisch 7,2–10,9). Daraus: je m² stehen
        // Biomasse der Auftriebs-Provinz ÷ schwarmT Schwärme, überall gleich viele; ihr Leib trägt die Biomasse des Orts. Die
        // Zelle trägt einen Schwarm mit der Wahrscheinlichkeit Fische je Zelle ÷ Fische je Schwarm (die Biomasse bleibt die des
        // Gesetzes, nie ein Anteil der Provinz); wie viele Fische des Schwarms das Bild trägt, sagt der Schirm (stamm `_fischSchwarm`).
        // DER SCHWARM AM RIFF (karte2.leben.wasser.rhythmen#4, der Leser der Deckung): am Riff hängt der Anteil riffAbhaengig der
        // Fische an lebender Koralle, der Rest nicht — die Dichte = (1 − a) + a · Deckung ÷ volles Riff. Geeicht an Jones, McCormick,
        // Srinivasan & Eagle 2004 (PNAS 101:8251, Kimbe Bay): die Deckung fiel 66 → 7 % (0,106 des Ausgangs), die Hälfte der Arten
        // fiel unter die Hälfte ihrer Zahl (der Median 0,5) → a = 0,5 ÷ 0,894 = 0,56; Gegenprobe ebd.: 65 % der Arten siedeln als
        // Larve bevorzugt auf lebender Koralle; Wilson et al. 2006 (Glob. Change Biol. 12:2220, 17 Studien): nach > 10 % Verlust an
        // Deckung fallen 62 % der Arten in ihrer Zahl.
        netz: Object.freeze({
            provinzen: Object.freeze([Object.freeze([50, 5, 0.1, 2]), Object.freeze([100, 3, 0.15, 10]), Object.freeze([300, 1.5, 0.2, 50])]),
            nassJeC: 10,
            pb: 1,
            schwarmT: 40.73,
            riffAbhaengig: 0.56,
        }),
        // DAS GRÖSSENSPEKTRUM (karte2.leben.wasser.netz#4, fischSpektrum): die vierte Spalte der Provinzen ist der Durchmesser der
        // Zelle, die die Produktion trägt — 2 µm im offenen Ozean (Picoplankton, Chisholm 1992), 10 µm an der Küste, 50 µm im Auftrieb
        // (Diatomeen-Ketten, Malone 1980; Rythers Grund für die kurze Kette); die Zelle mit der Dichte 1 g/cm³. Der Schwarmfisch
        // fischG 15 g (Sardelle bis Hering, 12–20 g), der Wal walG 3·10⁷ g (Buckelwal 30 t, die schwerste Klasse); P/B ∝ m^−0,25
        // (Banse & Mosher 1980, Ecol. Monogr. 50:355; Brown et al. 2004). Das Spektrum folgt daraus — Sheldon et al. 1972 (Limnol.
        // Oceanogr. 17:327): je logarithmischer Klasse etwa gleiche Biomasse, das normalisierte Spektrum fällt mit −1; die Theorie
        // log TE ÷ log PPMR − 0,75 (Jennings & Mackinson 2003, Ecol. Lett. 6:971).
        spektrum: Object.freeze({ fischG: 15, walG: 3e7, pbExp: -0.25, dichte: 1 }),
        // DIE ZÜGE DES JAHRS (karte2.leben.wasser.rhythmen#3): Funktionen der Jahreszeit und des Planeten (fischZug), gelesen über das
        // Temperatur-Feld des Wassers (gelaende-core `temperaturFeld` mit der Trägheit des Wasserkörpers, `wasserKoerper`).
        // DER LACHS (anadrom, Quinn 2005 „The Behavior and Ecology of Pacific Salmon and Trout“): er steigt zum Laichen flussauf, wenn
        // das fallende Wasser des Herbstes in sein Laich-Band tritt — Rotlachs 10,6–12,8 °C (Bjornn & Reiser 1991, AFS Spec. Publ.
        // 19:83, Tafel der Laich-Temperaturen); er steht im Fluss, bis das Wasser unter das Band fällt. Je Stand im Lauf zugGlieder
        // Lachse dazu, ihr Leib leibM (Rotlachs, adult ≈ 0,6 m: Quinn 2005).
        // DER BARTENWAL (Corkeron & Connor 1999, Mar. Mamm. Sci. 15:1228): er frisst im warmen Halbjahr des polaren Meers (die Welle
        // des Meers mit der Trägheit seiner Schicht — der Krill folgt dem Wasser, nicht dem Licht) und zieht im kalten in die Tropen;
        // der Weg von futterGrad nach tropenGrad Breite (Buckelwal: Futtergrund 55–70°, Brut 15–25°) mit kmh (ziehende Buckelwale
        // 4–5 km/h, Noad & Cato 2007, Mar. Mamm. Sci. 23:481).
        zug: Object.freeze({
            lachs: Object.freeze({ laichC: Object.freeze([10.6, 12.8]), zugGlieder: Object.freeze([2, 4]), leibM: 0.6 }),
            wal: Object.freeze({ futterGrad: 60, tropenGrad: 20, kmh: 4.5, kmJeGrad: 111.2 }),
        }),
    });
    // DIE ZÜGE AM ORT (FISCH_GESETZ.zug): fluss = das Temperatur-Feld des Laufs, meer = das des Meers (gelaende-core `temperaturFeld`:
    // { mittel, kuehlung, jahr: { amp, gipfel, spaet } }, die Welle T = mittel − kuehlung + amp·cos(2π(p − gipfel) − spaet) über der
    // Phase p des Jahrs, 0 = das lokale Frühlings-Äquinoktium), jahrTage die Länge des Jahrs → { lachs: { an, bis } | null (das
    // Wasser tritt nie fallend in das Band), walPol, walTropen, reise } — Phasen 0..1 (reise: die Dauer des Wegs in Phase).
    function fischZug(fluss, meer, jahrTage, F) {
        var Z = F.zug,
            TAU = 6.283185307179586,
            frac = function (v) {
                return ((v % 1) + 1) % 1;
            };
        var lachs = null;
        if (fluss && fluss.jahr.amp > 0) {
            var m = fluss.mittel - fluss.kuehlung,
                A = fluss.jahr.amp,
                g = fluss.jahr.gipfel,
                sp = fluss.jahr.spaet,
                lo = Z.lachs.laichC[0],
                hi = Z.lachs.laichC[1];
            // der Gipfel des Wassers liegt bei p = gipfel + spaet/2π; fallend kreuzt es T bei acos((T − m)/A)
            var bei = function (T) {
                var x = (T - m) / A;
                return x >= 1 ? 0 : x <= -1 ? null : Math.acos(x);
            };
            var aHi = bei(hi),
                aLo = bei(lo);
            if (aHi !== null && m + A >= lo && aLo !== null)
                lachs = { an: frac(g + (aHi + sp) / TAU), bis: frac(g + (aLo + sp) / TAU) };
        }
        var W = Z.wal,
            reise = (((W.futterGrad - W.tropenGrad) * W.kmJeGrad) / W.kmh / 24) / jahrTage,
            mg = meer.jahr.gipfel + meer.jahr.spaet / TAU;
        return { lachs: lachs, walPol: frac(mg - 0.25), walTropen: frac(mg + 0.25 + reise), reise: reise };
    }
    // DAS NETZ AN EINEM ORT (FISCH_GESETZ.netz, Ryther 1969): pp = die Primärproduktion der Säule (gC m⁻² a⁻¹, gelaende-core
    // `planktonJahr` .pp) → { stufen, transfer, fischC (gC m⁻² a⁻¹, die Produktion des Schwarms), schwarmG und raeuberG (g Frisch-
    // gewicht m⁻², Biomasse), voll (0..1: der Schwarm gegen die Auftriebs-Provinz), jeM2 (Schwärme je m², netz.schwarmT),
    // schwarmFische (Fische eines Schwarms am Ort, spektrum.fischG) }. Ohne Produktion (0, null) trägt der Ort keinen.
    // DIE PROVINZ DER PRODUKTION (Ryther 1969): je Spalte der Provinz-Zeile [PP, Stufen, Transfer, Zelle µm] ihr Wert bei pp —
    // zwischen zwei Provinzen über ln PP, jenseits gehalten. Der EINE Leser der Provinzen (fischNetz, fischSpektrum).
    // riff (0..1 oder null): die Deckung des Riffs am Ort gegen das volle Riff — der Schwarm trägt (1 − riffAbhaengig) +
    // riffAbhaengig · riff; null = kein Riff am Ort.
    function netzProvinz(pp, P, j) {
        var n = P.length;
        if (pp <= P[0][0]) return P[0][j];
        if (pp >= P[n - 1][0]) return P[n - 1][j];
        for (var i = 1; i < n; i++)
            if (pp <= P[i][0]) {
                var w = Math.log(pp / P[i - 1][0]) / Math.log(P[i][0] / P[i - 1][0]);
                return j === 3 ? Math.exp(Math.log(P[i - 1][3]) * (1 - w) + Math.log(P[i][3]) * w) : P[i - 1][j] + w * (P[i][j] - P[i - 1][j]);
            }
        return P[n - 1][j];
    }
    function fischNetz(pp, F, riff) {
        var N = F.netz,
            P = N.provinzen,
            top = P[P.length - 1],
            vollG = (top[0] * Math.pow(top[2], top[1]) * N.nassJeC) / N.pb;
        var jeM2 = vollG / (N.schwarmT * 1e6);
        if (!(pp > 0)) return { stufen: null, transfer: null, fischC: 0, schwarmG: 0, raeuberG: 0, voll: 0, jeM2: jeM2, schwarmFische: 0 };
        var st = netzProvinz(pp, P, 1),
            tr = netzProvinz(pp, P, 2);
        var fischC = pp * Math.pow(tr, st),
            schwarmG = (fischC * N.nassJeC) / N.pb;
        if (riff != null) {
            if (!(riff >= 0)) throw new Error("fischNetz: die Deckung des Riffs " + riff + " ist keine Zahl ≥ 0");
            var dichte = 1 - N.riffAbhaengig * (1 - Math.min(1, riff));
            fischC *= dichte;
            schwarmG *= dichte;
        }
        return {
            stufen: st,
            transfer: tr,
            fischC: fischC,
            schwarmG: schwarmG,
            raeuberG: schwarmG * tr,
            voll: Math.min(1, schwarmG / vollG),
            jeM2: jeM2,
            schwarmFische: schwarmG / jeM2 / F.spektrum.fischG,
        };
    }
    // DAS GRÖSSENSPEKTRUM AN EINEM ORT (FISCH_GESETZ.spektrum, karte2.leben.wasser.netz#4): pp und phytoC (gelaende-core
    // `planktonJahr` .pp, .phytoC) → { klassen: [[Masse g, Biomasse g Frischgewicht m⁻²], …] vom Produzenten bis zum Wal, ppmr (das
    // Räuber-Beute-Massenverhältnis je Stufe), zelleUm }. Die Klasse 0 ist der Bestand des Phytoplanktons (phytoC × nassJeC, aus
    // dem Chlorophyll-Feld); jede Stufe k darüber trägt die Produktion pp · Transferᵏ, ihre Biomasse die Produktion ÷ P/B(m), P/B des
    // Schwarms pb an seiner Masse und ∝ m^pbExp (Banse & Mosher 1980; Brown et al. 2004) — an der Stufe des Schwarms ist sie schwarmG.
    // Die Masse je Stufe wächst um ppmr = (fischG ÷ Zelle)^(1/Stufen): kleine Zellen im offenen Ozean, lange Ketten im Auftrieb
    // (Ryther 1969), bis zur Klasse des Wals. Ohne Produktion trägt der Ort kein Spektrum (null).
    function fischSpektrum(pp, phytoC, F) {
        var N = F.netz,
            S = F.spektrum;
        if (!(pp > 0) || !(phytoC > 0)) return null;
        var st = netzProvinz(pp, N.provinzen, 1),
            tr = netzProvinz(pp, N.provinzen, 2),
            d = netzProvinz(pp, N.provinzen, 3) * 1e-4;
        var m0 = (Math.PI / 6) * d * d * d * S.dichte,
            ppmr = Math.pow(S.fischG / m0, 1 / st),
            klassen = [[m0, phytoC * N.nassJeC]];
        for (var k = 1; m0 * Math.pow(ppmr, k - 0.5) <= S.walG; k++) {
            var m = m0 * Math.pow(ppmr, k);
            klassen.push([m, (pp * Math.pow(tr, k) * N.nassJeC) / (N.pb * Math.pow(m / S.fischG, S.pbExp))]);
        }
        return { klassen: klassen, ppmr: ppmr, zelleUm: d * 1e4 };
    }
    // DER BEIN-QUERSCHNITT AN DER HAUT (Karte 2 leben.evolution.fremde-physik S1, die Gesetz-Zeile der Welt und ihre Probe): je
    // Unterarm/Schienbein (flL→flP · frL→frP · hlC→hlP · hrC→hrP) der Schnitt der Haut quer zur Glied-Achse in ihrer Mitte, die
    // kleinste geschlossene Schleife um die Achse — derselbe Schnitt wie der Stations-Leser (k2-leben `FP_AN`). P = die Ecken der
    // Haut (x, y, z je Ecke), I = ihr Index (oder null), lage(name) = [x, y, z] des Gelenks im selben Raum. Liefert { A (die
    // Summe der vier Flächen; NaN, wenn ein Glied keine Schleife trägt), beine, ringe }.
    // DER RING DER HAUT (der EINE Schnitt, den beinQuerschnitt und beinProfil lesen): die Ebene durch c mit der Normale n schneidet
    // die Haut, die kleinste geschlossene Schleife um c in der Basis (u, w) der Ebene — { A, n (Ecken), tiefe (Ausdehnung längs u),
    // breite (längs w) } oder null ohne Schleife. Ohne u die Basis aus der x-Achse (der Schnitt des Querschnitts, Bit für Bit).
    function hautRing(P, I, c, n, u) {
        var nT = I ? I.length / 3 : P.length / 9;
        var w;
        if (!u) {
            var u0 = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
            w = [n[1] * u0[2] - n[2] * u0[1], n[2] * u0[0] - n[0] * u0[2], n[0] * u0[1] - n[1] * u0[0]];
            var lw = Math.hypot(w[0], w[1], w[2]);
            w = [w[0] / lw, w[1] / lw, w[2] / lw];
            u = [w[1] * n[2] - w[2] * n[1], w[2] * n[0] - w[0] * n[2], w[0] * n[1] - w[1] * n[0]];
        } else w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
        var d = function (i) {
            return (P[3 * i] - c[0]) * n[0] + (P[3 * i + 1] - c[1]) * n[1] + (P[3 * i + 2] - c[2]) * n[2];
        };
        var pt = {},
            nach = new Map();
        for (var t = 0; t < nT; t++) {
            var id = I ? [I[3 * t], I[3 * t + 1], I[3 * t + 2]] : [3 * t, 3 * t + 1, 3 * t + 2],
                ein = [];
            for (var k = 0; k < 3; k++) {
                var p = id[k],
                    q = id[(k + 1) % 3],
                    dp = d(p),
                    dq = d(q);
                if (dp < 0 === dq < 0) continue;
                var key = p < q ? p + "_" + q : q + "_" + p;
                if (!pt[key]) {
                    var f = dp / (dp - dq),
                        v = [0, 1, 2].map(function (j) {
                            return P[3 * p + j] + f * (P[3 * q + j] - P[3 * p + j]) - c[j];
                        });
                    pt[key] = [v[0] * u[0] + v[1] * u[1] + v[2] * u[2], v[0] * w[0] + v[1] * w[1] + v[2] * w[2]];
                }
                ein.push({ key: key, auf: dp < 0 });
            }
            if (ein.length === 2) nach.set((ein[0].auf ? ein[0] : ein[1]).key, (ein[0].auf ? ein[1] : ein[0]).key);
        }
        var besucht = new Set(),
            best = null;
        nach.forEach(function (_v, k0) {
            if (besucht.has(k0)) return;
            var ring = [],
                kk = k0;
            while (kk && !besucht.has(kk)) besucht.add(kk), ring.push(pt[kk]), (kk = nach.get(kk));
            if (kk !== k0 || ring.length < 3) return;
            var A = 0,
                um = false;
            for (var i = 0; i < ring.length; i++) {
                var a = ring[i],
                    e = ring[(i + 1) % ring.length];
                A += a[0] * e[1] - e[0] * a[1];
                if (a[1] > 0 !== e[1] > 0 && a[0] + ((0 - a[1]) * (e[0] - a[0])) / (e[1] - a[1]) > 0) um = !um;
            }
            A = Math.abs(A) / 2;
            if (um && (!best || A < best.A)) best = { A: A, n: ring.length, ring: ring };
        });
        if (!best) return null;
        var u1 = Infinity,
            u2 = -Infinity,
            w1 = Infinity,
            w2 = -Infinity;
        for (var r = 0; r < best.ring.length; r++) {
            u1 = Math.min(u1, best.ring[r][0]);
            u2 = Math.max(u2, best.ring[r][0]);
            w1 = Math.min(w1, best.ring[r][1]);
            w2 = Math.max(w2, best.ring[r][1]);
        }
        return { A: best.A, n: best.n, tiefe: u2 - u1, breite: w2 - w1 };
    }
    function beinQuerschnitt(P, I, lage) {
        var paare = [["flL", "flP"], ["frL", "frP"], ["hlC", "hlP"], ["hrC", "hrP"]],
            beine = [],
            ringe = [];
        for (var b = 0; b < 4; b++) {
            var po = lage(paare[b][0]),
                pu = lage(paare[b][1]);
            if (!po || !pu) return { A: NaN, beine: beine, ringe: ringe };
            var ax = [pu[0] - po[0], pu[1] - po[1], pu[2] - po[2]],
                la = Math.hypot(ax[0], ax[1], ax[2]);
            var n = [ax[0] / la, ax[1] / la, ax[2] / la],
                c = [po[0] + 0.5 * ax[0], po[1] + 0.5 * ax[1], po[2] + 0.5 * ax[2]];
            var best = hautRing(P, I, c, n, null);
            beine.push(best ? best.A : 0);
            ringe.push(best ? best.n : 0);
        }
        var sum = 0,
            ok = true;
        for (var j = 0; j < 4; j++) (sum += beine[j]), (ok = ok && ringe[j] >= 3);
        return { A: ok ? sum : NaN, beine: beine, ringe: ringe };
    }
    // DAS MASS DER GESTALT (gtx-reh-gestalt; die Ablesung des Werktischs, worlds/tetrapoda „Maß“): das Profil der Läufe an der Haut
    // und der Kopf gegen den Widerrist — dieselbe Haut, die die Welt zeichnet (Bind-Lage, wie `beinQuerschnitt`). Je Lauf die Kette
    // Schulter/Hüfte → Ellbogen/Knie → Vorderfußwurzel/Sprunggelenk → Sohle (unter dem letzten Gelenk die tiefste Ecke der Haut), je
    // Glied fünf Schnitte quer zur Achse und einer an jedem Gelenk; `tiefe` die Ausdehnung des Rings in der Längs-Ebene des Leibs
    // (die Dicke, die das Auge von der Seite sieht), je ÷ W. P, I wie oben, lage(name) → [x, y, z], minY die Sohle, kopf = [z0, z1]
    // die Länge der starren Kopf-Haut (Nase bis Hinterhaupt) oder null. Liefert { W, lauf, kopf, rumpf, beine, zahlen } — `zahlen`
    // die Größen des Bands GESTALT_BAND (je ÷ W, die Verhältnisse rein): lauf (Ellbogen → Sohle), roehre (Tiefe der Röhre ÷ Lauf),
    // roehreFell (dieselbe Röhre MIT Fell — die Fell-Schalen `schale` = { P, I }, ohne Haar die leere Liste; die dickere von
    // vorn und hinten), manschette (der Saum des Fells — Schale weniger Haut — über der Fessel weniger der an der Röhren-Mitte,
    // ÷ der Lauf; der größere Lauf), verjuengung (Unterarm oben ÷ seine Mitte), unterarm · schienbein (Glied-Mitte ÷ Röhre: der Muskel sitzt
    // oben), knolleV · knolleH (Vorderfußwurzel · Sprunggelenk ÷ Röhre), ballon (die dickste freie Stelle des Vorderlaufs ÷ die Unterarm-Mitte), kopf (Kopf ÷ W), rumpf (Bug → Sitzbein in der
    // halben Höhe zwischen Unterlinie und Widerrist ÷ W).
    // DAS BAND DER GESTALT je Art (die Referenz mit Zahl; `gestaltBand` wählt es zum Leib): der HIRSCH (Cervidae) am gemeinfreien
    // Seitenbild eines Weißwedel-Kalbs (Kayt Jonsson/USFWS 2016, Wikimedia Commons „Whitetailed deer fawn (Odocoileus virginianus).jpg“,
    // public domain; gemessen in Pixeln am stehenden rechten Vorder- und Hinterlauf, W 610 px): Lauf Ellbogen → Sohle 0,63 W, die
    // Röhre (Mittelhand) MIT Fell 0,075 des Laufs tief (roehreFell; die Haut darunter, roehre, trägt das kurze Haar weniger),
    // der Unterarm oben 1,29 × seine Mitte (verjuengung: er verjüngt sich stetig, nie Wurst mit Knolle darüber), der Unterarm 1,8 × und das Schienbein 1,7 × die Röhre, Vorderfußwurzel 1,45 × und
    // Sprunggelenk 1,55 × die Röhre, die dickste freie Stelle (Unterarm oben) 1,35 × die Unterarm-Mitte; Kopf (Nase → Hinterhaupt)
    // 0,30 W, die Schnauze (Auge → Nase) 0,53 des Kopfs, Rumpf (Bug → Sitzbein) 1,05 W; das Fell der Röhre läuft glatt in die
    // Fessel, kein Saum steht über dem Huf (manschette ≤ 0,005: ein Pixel Fell-Kante am Bild). Ein Rehkitz von 1,7 kg trägt 185 mm
    // Hinterfuß (oben, JUNG_GESTALT) — am Bild ist der Hinterfuß 0,385 W: W ≈ 0,48 m. Die Läufe (bein) gelten jedem Alter der
    // Hirsche (das Bein der Cervidae ist sehnig ab Vorderfußwurzel und Sprunggelenk, der Muskel sitzt oben), Kopf, Lauf und Rumpf
    // (kitz) dem gefleckten Kalb. Die Toleranz ± 15–25 % (die Pixel-Kante am Fell, ein Bild). Die übrigen Arten tragen noch kein Band.
    // DER KOPF DES KALBS ist ein Keil (dasselbe Bild, Kopf 485 px): Höhe 0,1 L hinter der Nasenspitze ÷ Höhe am Auge 115 ÷ 270 px = 0,43, um
    // die Neigung des Kopfs ≈ 0,40 (keil); die Unterlinie Kinn → Kiefer-Winkel gerade (unterlinie ≤ 0,04), die Wange ohne Überstand über
    // die Sehne Auge → Nase (wange ≤ 0,03) — das Studio misst es an der Kopf-Haut (worlds/tetrapoda `kopfKeil`).
    // prettier-ignore
    var GESTALT_BAND = Object.freeze({
        deer: Object.freeze({
            quelle: "USFWS Weißwedel-Kalb (gemeinfrei)",
            bein: Object.freeze({ roehre: [0.04, 0.07], roehreFell: [0.06, 0.085], manschette: [-0.03, 0.005], verjuengung: [1.1, 1.5], unterarm: [1.4, 2.3], schienbein: [1.35, 2.2], knolleV: [1.2, 1.75], knolleH: [1.2, 1.85], ballon: [1.0, 1.45] }),
            kitz: Object.freeze({ lauf: [0.56, 0.7], kopf: [0.26, 0.34], schnauze: [0.44, 0.6], rumpf: [0.92, 1.18], keil: [0.33, 0.48], wange: [0, 0.03], unterlinie: [0, 0.04] }),
        }),
        // der WOLF (fell2) am Commons-Foto „Wolves of Brookfield“ (CC BY 2.0; der stehende Wolf, linker Vorderlauf von vorn, W ≈ 365 px):
        // Lauf Ellbogen → Sohle 155 px = 0,42 W (von vorn, die Brust verdeckt den Ellbogen: das Band weit), die Mittelhand MIT Fell
        // 30 px = 0,19 des Laufs, der Unterarm 45 px = 1,5 × die Mittelhand, die Vorderfußwurzel 33 px = 1,1 × — der Lauf verjüngt
        // sich zur schlanken Röhre, keine Säule; hinten (rechter Hinterlauf, schräg von hinten) das Sprunggelenk 30 px über dem
        // Mittelfuß 22 px = 1,36 ×. Toleranz ± 15 % (die Kante am Fell, ein Bild, Perspektive von vorn).
        wolf: Object.freeze({
            quelle: "Commons „Wolves of Brookfield“ (CC BY 2.0)",
            bein: Object.freeze({ roehreFell: [0.15, 0.22], unterarm: [1.3, 1.75], knolleV: [0.95, 1.27], knolleH: [1.15, 1.56] }),
            kitz: Object.freeze({}),
        }),
    });
    // DER LAUF DER HUFTIERE (bauTier `hufKette`, die Pfote "huf" · "einhuf"): das Bein der Huftiere ist ab Vorderfußwurzel und
    // Sprunggelenk Knochen und Sehne, der Muskel sitzt oben am Unterarm und am Schienbein (Hammond 1932: der Wachstums-Gradient läuft
    // von der Röhre aufwärts; am Kalb dasselbe Bild, GESTALT_BAND). Je Stütze [t längs des Glieds, Radius ÷ die Länge des Laufs]:
    // vorn ÷ (Unterarm + Röhre), hinten ÷ (Schienbein + Röhre) — am Seitenbild des USFWS-Kalbs (GESTALT_BAND) die halbe Tiefe:
    // Unterarm oben 67 · Mitte 52 · Vorderfußwurzel 42 · Röhre 29 · Fesselkopf 37 px auf 385 px Lauf; Schienbein 55 · Sprunggelenk 45 ·
    // Röhre 28 · Fesselkopf 35 px auf 495 px; der Fesselkopf sitzt über der Fessel, die zum Huf schmal wird. Die Röhre ist ein
    // Stab gleicher Dicke (zwei Stützen), nie ein Ellipsoid, das in der Mitte schwillt und an den Gelenken zur Knolle abschnürt;
    // die Haut der Röhre 0,054 des Laufs, das Haar (die Zone des Fells `fellZone`, ART_GESTALT fell.lauf × die Fell-Länge der Art:
    // kurz, dicht und anliegend — jede Art trägt es, seit fell1 auch das Raubtier) hebt den Umriss auf 0,072. `dicke` die Glied-Dicke der Vorlage (der
    // Hirsch, ART_GESTALT bein.dicke), `quer` die Breite ÷ Tiefe des Laufs, `ellbogen` der Ellbogen am Brustbein (nie dicker
    // als der Unterarm oben: am Bild steht keine Knolle über ihm; das Alttier ballon 1,57 → 1,42), das Sprunggelenk die letzte
    // Stütze des Schienbeins (am Bild 1,58 × die Röhre), die Sehne darüber verjüngt stetig; `ferse` der Fersenhöcker (Tuber
    // calcanei: Radius, nach hinten, nach oben ÷ die Länge des Laufs) — das Sprunggelenk knickt am Bild nach hinten.
    // prettier-ignore
    var HUF_LAUF = Object.freeze({
        dicke: 0.85,
        quer: 0.85,
        ellbogen: 0.05,
        ferse: Object.freeze([0.02, 0.022, 0.026]),
        vorn: Object.freeze([[0.06, 0.085], [0.45, 0.066], [1, 0.04]]),
        roehreV: Object.freeze([[0, 0.035], [0.18, 0.028], [0.66, 0.028], [0.84, 0.034], [1, 0.02]]),
        hinten: Object.freeze([[0.1, 0.062], [0.5, 0.045], [0.8, 0.033], [1, 0.024]]),
        roehreH: Object.freeze([[0, 0.025], [0.18, 0.022], [0.66, 0.022], [0.84, 0.028], [1, 0.016]]),
    });
    // Das Band zum Leib P (deriveTierParams): { quelle, zahlen } — die Läufe der Art, beim gefleckten Jungtier dazu Kopf, Lauf und
    // Rumpf; null, wo die Art kein Band trägt.
    function gestaltBand(P) {
        var B = GESTALT_BAND[artGestalt(P).art];
        if (!B) return null;
        var z = {},
            k;
        for (k in B.bein) z[k] = B.bein[k];
        if (P.jungKleid > 0) for (k in B.kitz) z[k] = B.kitz[k];
        return { quelle: B.quelle, zahlen: z };
    }
    var BEIN_KETTE = Object.freeze({ vorn: Object.freeze(["frU", "frL", "frP"]), hinten: Object.freeze(["hrT", "hrC", "hrP"]) });
    var BEIN_SCHNITT = Object.freeze([0.1, 0.3, 0.5, 0.7, 0.9]);
    // Die Tiefe MIT Fell an einem Schnitt: die Ecken der Fell-Schalen in der Scheibe ±0,02 W um den Schnitt, nahe der Achse (je
    // Richtung höchstens das Doppelte des Haut-Rings r) — ihre Ausdehnung in u. Die Schalen sind gestapelte Lagen, kein Ring. Liest
    // der Schnitt die Haut selbst (S = die Haut), ist der Ring ihr Umriss.
    function fellTiefe(S, c, n, u, r, W) {
        var w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]],
            a = Infinity,
            b = -Infinity;
        for (var i = 0; i < S.length; i += 3) {
            var dx = S[i] - c[0],
                dy = S[i + 1] - c[1],
                dz = S[i + 2] - c[2];
            if (Math.abs(dx * n[0] + dy * n[1] + dz * n[2]) > 0.02 * W) continue;
            var pu = dx * u[0] + dy * u[1] + dz * u[2],
                pw = dx * w[0] + dy * w[1] + dz * w[2];
            if (Math.abs(pu) > r.tiefe || Math.abs(pw) > r.breite) continue;
            (a = Math.min(a, pu)), (b = Math.max(b, pu));
        }
        return { tiefe: b > a ? Math.max(b - a, r.tiefe) : r.tiefe };
    }
    function gestaltMass(P, I, lage, minY, kopf, schale) {
        var nV = P.length / 3;
        var pS = lage("legFL"),
            pH = lage("legHL");
        if (!pS || !pH) return null;
        var zS = pS[2],
            zH = pH[2],
            span = zS - zH,
            xS = Math.abs(pS[0]);
        // DER WIDERRIST (wie die Anatomie-Linse): die höchste Haut im Mittelstreifen hinter dem Schulter-Gelenk
        var W = 0,
            za = Infinity,
            ze = -Infinity;
        for (var i = 0; i < nV; i++) {
            var x = P[3 * i],
                z = P[3 * i + 2];
            if (Math.abs(x) < 0.25 * xS && z > zS - 0.35 * span && z < zS - 0.02 * span) W = Math.max(W, P[3 * i + 1] - minY);
        }
        if (!(W > 0)) return null;
        var beine = {},
            fellRing = {},
            saum = {};
        for (var seite in BEIN_KETTE) {
            var K = BEIN_KETTE[seite].map(lage);
            if (K.some(function (k) { return !k; })) return null; // prettier-ignore
            // die Sohle unter dem letzten Gelenk: die tiefste Ecke der Haut in seinem Umkreis, auf SEINER Seite (der Lauf daneben
            // steht beim Kalb näher als der Umkreis — seine Sohle schnitt den Lauf schräg durch die Luft)
            var g3 = K[2],
                rq = 0.3 * (g3[1] - minY),
                so = null;
            for (var j = 0; j < nV; j++) {
                var dx = P[3 * j] - g3[0],
                    dz = P[3 * j + 2] - g3[2];
                if (P[3 * j] * g3[0] > 0 && dx * dx + dz * dz < rq * rq && (!so || P[3 * j + 1] < so[1])) so = [P[3 * j], P[3 * j + 1], P[3 * j + 2]]; // prettier-ignore
            }
            K.push(so);
            var punkte = [],
                lang = 0;
            for (var gl = 0; gl < 3; gl++) {
                var a = K[gl],
                    b = K[gl + 1],
                    ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
                    la = Math.hypot(ax[0], ax[1], ax[2]);
                var n = [ax[0] / la, ax[1] / la, ax[2] / la],
                    u = [0, n[2], -n[1]],
                    lu = Math.hypot(u[1], u[2]);
                u = [0, u[1] / lu, u[2] / lu];
                var ts = gl ? [0].concat(BEIN_SCHNITT) : BEIN_SCHNITT;
                for (var s = 0; s < ts.length; s++) {
                    var c = [a[0] + ts[s] * ax[0], a[1] + ts[s] * ax[1], a[2] + ts[s] * ax[2]];
                    var r = hautRing(P, I, c, n, u);
                    // die Röhre MIT Fell (der Umriss, den das Auge sieht): der äußerste Ring der Fell-Schalen
                    if (schale && gl === 2 && ts[s] === 0.5 && r) fellRing[seite] = fellTiefe(schale.P, c, n, u, r, W);
                    // der Saum des Fells (Schale − Haut) an der Röhren-Mitte und über der Fessel: die Manschette ist sein Sprung — Schale
                    // und Haut in DERSELBEN Scheibe ±0,02 W (vorher die Schale der Scheibe gegen den Haut-Ring am Schnitt: der Fesselkopf,
                    // Haut 0,034 bei t 0,84 in der Scheibe über der Fessel, am Bild 37 zu 29 px, zählte als Fell-Saum)
                    if (schale && gl === 2 && (ts[s] === 0.5 || ts[s] === 0.9) && r) (saum[seite] = saum[seite] || {})[ts[s]] = fellTiefe(schale.P, c, n, u, r, W).tiefe - fellTiefe(P, c, n, u, r, W).tiefe; // prettier-ignore
                    punkte.push({ glied: gl, t: ts[s], s: lang + ts[s] * la, y: (c[1] - minY) / W, tiefe: r ? r.tiefe / W : NaN, breite: r ? r.breite / W : NaN });
                }
                lang += la;
            }
            beine[seite] = { punkte: punkte, laenge: lang / W, gelenkY: K.map(function (k) { return (k[1] - minY) / W; }) };
        }
        var am = function (sd, gl, t) {
            var p = beine[sd].punkte;
            for (var q = 0; q < p.length; q++) if (p[q].glied === gl && p[q].t === t) return p[q].tiefe;
            return NaN;
        };
        // der Ballon: die dickste Stelle des freien Vorderlaufs (unter der Unterlinie am Ellbogen, Tiefe < 0,4 W — der Rumpf ist kein
        // Glied) gegen die Mitte des Unterarms — das Band misst den Vorderlauf; hinten hängt das Knie in der Flanke
        var ballon = function (sd) {
            var p = beine[sd].punkte,
                m = 0;
            for (var q = 0; q < p.length; q++) if (p[q].glied < 2 && p[q].tiefe < 0.4 && p[q].y < beine[sd].gelenkY[1] + 0.12) m = Math.max(m, p[q].tiefe); // prettier-ignore
            return m / am(sd, 1, 0.5);
        };
        var lauf = beine.vorn.gelenkY[1];
        // die Manschette: der Saum über der Fessel weniger der an der Röhren-Mitte (der größere Lauf), ÷ der Lauf — das Fell
        // dünnt zum Huf, der Sprung fällt gegen 0 (positiv: ein Stiefel über dem Huf)
        var manschette = function (sm, L) {
            var m = -Infinity;
            for (var sd in sm) if (sm[sd][0.5] != null && sm[sd][0.9] != null) m = Math.max(m, (sm[sd][0.9] - sm[sd][0.5]) / L);
            return m > -Infinity ? m : NaN;
        };
        // der Rumpf (Bug → Sitzbein) in der Mitte seiner Höhe: zwischen 0,3 und 0,7 von der Unterlinie (Ellbogen) zum Widerrist
        var y0 = (lauf + 0.3 * (1 - lauf)) * W,
            y1 = (lauf + 0.7 * (1 - lauf)) * W;
        for (var i2 = 0; i2 < nV; i2++) {
            var y2 = P[3 * i2 + 1] - minY;
            if (y2 > y0 && y2 < y1 && Math.abs(P[3 * i2]) < 1.5 * xS) (za = Math.min(za, P[3 * i2 + 2])), (ze = Math.max(ze, P[3 * i2 + 2]));
        }
        var zahlen = {
            lauf: lauf,
            rumpf: (ze - za) / W,
            roehre: am("vorn", 2, 0.5) / lauf,
            roehreFell: schale && fellRing.vorn && fellRing.hinten ? Math.max(fellRing.vorn.tiefe, fellRing.hinten.tiefe) / W / lauf : NaN,
            manschette: schale ? manschette(saum, W * lauf) : NaN,
            verjuengung: am("vorn", 1, 0.1) / am("vorn", 1, 0.5),
            unterarm: am("vorn", 1, 0.5) / am("vorn", 2, 0.5),
            schienbein: am("hinten", 1, 0.5) / am("hinten", 2, 0.5),
            knolleV: am("vorn", 2, 0) / am("vorn", 2, 0.5),
            knolleH: am("hinten", 2, 0) / am("hinten", 2, 0.5),
            ballon: ballon("vorn"),
            kopf: kopf ? (kopf[1] - kopf[0]) / W : NaN,
        };
        // saum je Lauf { 0.5, 0.9 } im Raum der Haut (÷ W · lauf die Manschette): die Manschette nennt ihren Lauf
        return { W: W, beine: beine, zahlen: zahlen, saum: saum };
    }
    // Die Welle bei dem Tempo U (m/s) des Leibs durch das Wasser: { hz, A (Schwanz-Ausschlag Spitze–Spitze, m), lambdaM, cMs, st }
    // (st null ohne Tempo — der stehende Fisch schlägt nicht). s = das Maß des Leibs gegen den des Gesetzes (f.mass, der Lachs 2):
    // Welle und Ausschlag wachsen mit dem GEZEICHNETEN Leib (`fischBiege` biegt L × mass) — mit dem Leib des Gesetzes lief die
    // Welle des Lachses doppelt so schnell, wie sein Leib sie trug, St am Bild 0,57 statt 0,286 (leben.tiere.bewegung S2).
    function fischWelle(U, F, s) {
        var W = F.welle,
            L = F.leib.groesse[2] * (s > 0 ? s : 1),
            h = W.huelle;
        var u = U > 0 ? U : 0,
            lam = W.wellenL * L,
            c = u / W.schlupf,
            A = 2 * L * (h[0] + h[1] + h[2]),
            hz = c / lam;
        return { hz: hz, A: A, lambdaM: lam, cMs: c, st: strouhal(hz, A, u) };
    }
    // DER SELBSTTEST DES NERVS DES SCHLAGS (beim Laden, jeder Leser): die Forelle in ihrem Tempo und der Star im Tempo des Schwarms
    // reisen im Band Taylor (still); mit doppeltem Takt bei gleichem Tempo (die Provokation) feuert der Nerv an der Forelle.
    (function () {
        var Wf = fischWelle(FISCH_GESETZ.tempoMs, FISCH_GESETZ, 1),
            Wv = vogelSchlag(VOGEL_GESETZ, VOGEL_GESETZ.schwarm.tempoMs),
            doppelt = stImBand(strouhal(2 * Wf.hz, Wf.A, FISCH_GESETZ.tempoMs));
        var imBand = function (st) {
            return st >= ST_BAND[0] && st <= ST_BAND[1];
        };
        if (stImBand(Wf.st).bruch || stImBand(Wv.st).bruch || !imBand(Wf.st) || !imBand(Wv.st) || !doppelt.bruch || stImBand(null).bruch)
            throw new Error("tetrapoda stImBand: der Nerv des Schlags — Forelle St " + Wf.st + ", Star St " + Wv.st + " (Soll " + ST_BAND.join("–") + ", still), doppelter Takt St " + doppelt.st + " (Soll außer " + ST_NERV.join("–") + ")"); // prettier-ignore
    })();
    // DER ZEUGE DES SCHLAGS IM BILD (platz7 9.12., leben.tiere.bewegung#2 „St = f·A/U aus dem Ausgabe-Bild“): EIN Leser für die Welt
    // (stamm `_tierStrouhalFlug`) und das Studio tetrapoda (`stRampe`). Der Takt ist eine EINGABE des Gesetzes: f ist der Lauf der
    // Phase seiner Funktion auf der Welt-Uhr (soll.schlagPhase, `schwarmSchlag`) — nie aus Bildern zurückgelesen, darum an jeder
    // Bildzeit gleich (bis 9.12. zählte der Stamm Nulldurchgänge und warf jedes Fenster weg, sobald ein Bild länger war als ein Viertel
    // des Takts, 1/(4 · 12,38 Hz) = 20,2 ms — die OMEN zeichnet 21–36 ms, die Radeon 45–48 ms, über Shannons 1/(2f) = 40,4 ms: dort
    // stand nie ein St aus dem Bild). Vom gezeichneten Leib nimmt der Zeuge, was das Bild trägt: den AUSSCHLAG des Felds der GPU (gez,
    // rad um die Schulter) als Lock-in gegen die Phase, R = Σ gez·sin φ / Σ sin²φ über die Bilder im vollen Schlag (der Fit ist von
    // der Bildzeit frei, solange die Bilder die Phase streuen), und die FAHRT U: die Sehne seines Orts (x, y, zz) vom Anfang bis zum
    // Ende des Fensters durch die Zeit — das Zittern und Atmen des Glieds um seinen Platz in der Formation trägt nicht vorwärts (mit
    // der Bogenlänge las die OMEN am 9.12. St 0,176 statt 0,209: U 15,4 statt 13 m/s).
    // DER NERV (Konsum, TIER-SCHLAG IM BILD): je Bild steht die gezeichnete Pose gleich der Pose des Gesetzes zur Uhr des Bilds,
    // |gez − soll.schlag| ≤ poseTolRad (ein Tausendstel Radiant: die Spitze des 13-cm-Flügels um 0,13 mm, unter jedem Pixel; das Feld
    // trägt Float32, 1e-7) — z.fehler ist der größte Phasenfehler des Fensters, z.jetzt der des Bilds. Nach einem Sprung der Uhr
    // (Lücke über lueckeS) beginnt das Fenster neu, die Pose des ersten Bilds prüft er sofort. Nach fensterS schließt das Fenster:
    // z.fertig = { f (Hz), R (rad), U (m/s), n (Bilder im Schlag), fehler (rad) }, sonst null.
    var SCHLAG_ZEUGE = Object.freeze({ fensterS: 2, lueckeS: 0.25, poseTolRad: 1e-3, bilderMin: 8 });
    function schlagZeuge(z, uhr, gez, soll, x, y, zz) {
        if (!z || !(uhr - z.uhr >= 0 && uhr - z.uhr <= SCHLAG_ZEUGE.lueckeS))
            z = { uhr0: uhr, ph0: soll.schlagPhase, o: [x, y, zz], uhr: uhr, ss: 0, s2: 0, n: 0, fehler: 0, jetzt: 0, fertig: null }; // prettier-ignore
        else if (uhr === z.uhr) return z;
        z.fertig = null;
        z.jetzt = Math.abs(gez - soll.schlag);
        if (!(z.jetzt <= z.fehler)) z.fehler = z.jetzt;
        if (soll.schlagAnteil >= 1) {
            var sn = Math.sin(soll.schlagPhase);
            z.ss += gez * sn;
            z.s2 += sn * sn;
            z.n++;
        }
        z.uhr = uhr;
        var dt = uhr - z.uhr0;
        if (dt < SCHLAG_ZEUGE.fensterS) return z;
        if (z.n >= SCHLAG_ZEUGE.bilderMin && z.s2 > 0)
            z.fertig = { f: (soll.schlagPhase - z.ph0) / (6.283185307179586 * dt), R: z.ss / z.s2, U: Math.hypot(x - z.o[0], y - z.o[1], zz - z.o[2]) / dt, n: z.n, fehler: z.fehler }; // prettier-ignore
        z.uhr0 = uhr;
        z.ph0 = soll.schlagPhase;
        z.o[0] = x;
        z.o[1] = y;
        z.o[2] = zz;
        z.ss = z.s2 = z.n = z.fehler = 0;
        return z;
    }
    // St aus dem Lesen des Zeugen: der Ausschlag Spitze–Spitze aus dem gezeichneten R (2 · Länge · sin R, wie `vogelSchlag`)
    function schlagZeugeSt(V, fertig) {
        return strouhal(fertig.f, 2 * V.leib.fluegel.groesse[0] * Math.sin(Math.abs(fertig.R)), fertig.U);
    }
    // DIE PROBE DES ZEUGEN (rein): das erste Glied eines ziehenden Schwarms im Tempo des Schwarms, abgetastet je dtS ± jitter
    // (Welt-Uhr ab 100 s, 20 s), das Feld der GPU gezeichnet zur Uhr t + versatzS (der Phasenfehler), der Leib im Tempo × uMal;
    // sprungS > 0 springt die Uhr nach 10 s um so viel. Zurück { st: [St je Fenster], fehler: größter Phasenfehler (rad) }.
    function schlagZeugeProbe(dtS, jitter, versatzS, uMal, sprungS) {
        var V = VOGEL_GESETZ,
            U = V.schwarm.tempoMs,
            soll = {},
            bild = {},
            z = null,
            t = 100,
            k = 0,
            aus = { st: [], fehler: 0 };
        while (t < 120) {
            var tw = sprungS > 0 && t >= 110 ? t + sprungS : t;
            schwarmSchlag(0, tw, V, soll);
            schwarmSchlag(0, tw + versatzS, V, bild);
            z = schlagZeuge(z, tw, bild.schlag, soll, U * uMal * tw, 0, 0);
            if (z.jetzt > aus.fehler) aus.fehler = z.jetzt;
            if (z.fertig) aus.st.push(schlagZeugeSt(V, z.fertig));
            k++;
            t += dtS + jitter * Math.sin(k * 2.399963);
        }
        return aus;
    }
    // DER SELBSTTEST DES ZEUGEN (beim Laden, jeder Leser): an 16,7 · 21 ± 3 (OMEN) · 48 (Radeon) · 90 ms je Bild liegt St aus dem
    // Bild binnen 1 % am Gesetz (`vogelSchlag`), der Nerv still; nach einem Sprung der Uhr um eine Stunde ebenso (die Pose des
    // ersten Bilds steht). Provoziert: das Feld 10 ms hinter der Uhr gezeichnet → der Nerv feuert (Phasenfehler über poseTolRad);
    // der Leib zieht im Bild mit 0,4 des Tempos (der Weg trägt nicht, was der Schlag treibt) → St außer ST_NERV, `stImBand` feuert.
    (function () {
        var V = VOGEL_GESETZ,
            soll = vogelSchlag(V, V.schwarm.tempoMs).st,
            rot = [];
        [[1 / 60, 0], [0.021, 0.003], [0.048, 0.004], [0.09, 0]].forEach(function (b) {
            var p = schlagZeugeProbe(b[0], b[1], 0, 1, 0),
                q = schlagZeugeProbe(b[0], b[1], 0, 1, 3600);
            [p, q].forEach(function (r, j) {
                var ab = r.st.reduce(function (m, st) {
                    return Math.max(m, Math.abs(st / soll - 1));
                }, 0);
                if (r.st.length < 8 || ab > 0.01 || r.fehler > SCHLAG_ZEUGE.poseTolRad) rot.push((1000 * b[0]).toFixed(0) + " ms" + (j ? " nach dem Sprung" : "") + ": " + r.st.length + " Fenster, Abw " + ab.toFixed(4) + ", Phasenfehler " + r.fehler.toExponential(1)); // prettier-ignore
            });
        });
        var spaet = schlagZeugeProbe(0.021, 0.003, -0.01, 1, 0),
            weit = schlagZeugeProbe(0.021, 0.003, 0, 0.4, 0);
        if (!(spaet.fehler > SCHLAG_ZEUGE.poseTolRad)) rot.push("10 ms hinter der Uhr: Nerv still (" + spaet.fehler.toExponential(1) + " rad)");
        if (!weit.st.length || !weit.st.every(function (st) { return stImBand(st).bruch; })) rot.push("Leib mit 0,4 des Tempos: stImBand still (" + weit.st.join(", ") + ")"); // prettier-ignore
        if (rot.length) throw new Error("tetrapoda schlagZeuge: " + rot.join(" · "));
    })();
    // DIE BIEGUNG DES LEIBS an der Stelle x (0 Kopf … 1 Schwanz) bei der Phase phi (rad) der Welle: schreibt out[0] = die
    // Auslenkung quer (Anteil von L, nach rechts = +x des Leibs), out[1] = die Neigung der Achse dy/dz dort (z vorn) — die EINE
    // Formel der Körperwelle; der Stoff der Welt rechnet sie je Ecke der Gestalt (stamm `_kleintierStoff`), die Linse
    // (gate:tier-gang FISCH) liest den gezeichneten Fisch durch sie.
    function fischBiege(x, phi, F, out) {
        var W = F.welle,
            h = W.huelle,
            k = 6.283185307179586 / W.wellenL,
            a = h[0] + h[1] * x + h[2] * x * x,
            da = h[1] + 2 * h[2] * x,
            q = phi - k * x;
        out[0] = a * Math.sin(q);
        out[1] = -(da * Math.sin(q) - a * k * Math.cos(q));
        return out;
    }
    // DIE TUPFEN DER BACHFORELLE (FISCH_GESETZ.leib.tupfen) als Karte über dem Leib: u = ½ − z/L längs (0 Maul … 1 Schwanz),
    // v = atan2(x, y)/2π + ½ um die Achse (½ der Rücken, 0 und 1 der Bauch — die Naht liegt, wo keine Tupfen sind). Je Seite die
    // Zahl der schwarzen und der roten Tupfen in ihrem Band des Winkels θ vom Rücken (90° die Seitenlinie) und der Länge, je
    // Tupfen sein Durchmesser in der Haut (der Umfang des Rumpfs an seiner Stelle trägt den Winkel), der rote mit dem hellen Hof.
    // Der Wurf ist die Saat des Gesetzes — jede Forelle trägt dasselbe Kleid. Liefert { breite, hoehe, rgba } (Uint8, sRGB, a die
    // Deckung des Tupfens über der Farbe der Ecke).
    function fischTupfen(F) {
        var T = F.leib.tupfen,
            R = F.leib.gestalt.rumpfe[0],
            W = T.karte[0],
            H = T.karte[1],
            px = new Uint8Array(4 * W * H),
            TAU = 6.283185307179586;
        // der Wurf aus dem EINEN Generator (samen-core `mulberry32`, E1) — bis hier ein eigener LCG (gate:constitution, Samen)
        var S = root.__samenCore;
        if (!S || !S.mulberry32) throw new Error("tetrapoda-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        var zufall = S.mulberry32(T.saat >>> 0);
        // die Halbachsen des Schnitts (Anteile von L) an der Stelle u: das Profil des Rumpfs
        var schnitt = function (u) {
            var t = (u - (0.5 - R.lage[2] - R.groesse[2] / 2)) / R.groesse[2],
                p = R.profil,
                k = 1;
            if (t <= 0 || t >= 1) return null;
            while (k < p.length - 1 && p[k][0] < t) k++;
            var w = (t - p[k - 1][0]) / (p[k][0] - p[k - 1][0]);
            return [((p[k - 1][1] + w * (p[k][1] - p[k - 1][1])) * R.groesse[0]) / 2, ((p[k - 1][2] + w * (p[k][2] - p[k - 1][2])) * R.groesse[1]) / 2]; // prettier-ignore
        };
        var rgb = function (h) {
            return [(h >> 16) & 255, (h >> 8) & 255, h & 255];
        };
        var malen = function (u, th, r, c) {
            var ab = schnitt(u);
            if (!ab) return;
            // der Bogen je Radiant des Winkels an θ (die Ellipse x = a·sin θ, y = b·cos θ)
            var bogen = Math.sqrt(Math.pow(ab[0] * Math.cos(th), 2) + Math.pow(ab[1] * Math.sin(th), 2)),
                ru = r * W,
                rv = (r / bogen / TAU) * H,
                cu = u * W,
                cv = (th / TAU + 0.5) * H;
            for (var y = Math.floor(cv - rv - 1); y <= Math.ceil(cv + rv + 1); y++)
                for (var x = Math.floor(cu - ru - 1); x <= Math.ceil(cu + ru + 1); x++) {
                    if (x < 0 || x >= W || y < 0 || y >= H) continue;
                    var dn = Math.hypot((x + 0.5 - cu) / ru, (y + 0.5 - cv) / rv);
                    if (dn > 1) continue;
                    var o = 4 * (y * W + x);
                    px[o] = c[0];
                    px[o + 1] = c[1];
                    px[o + 2] = c[2];
                    px[o + 3] = 255;
                }
        };
        var arten = [T.schwarz, T.rot];
        for (var a = 0; a < arten.length; a++) {
            var A = arten[a],
                r = A.d / 2;
            for (var sd = -1; sd <= 1; sd += 2)
                for (var i = 0; i < A.zahl; i++) {
                    var u = A.laenge[0] + zufall() * (A.laenge[1] - A.laenge[0]),
                        th = (sd * (A.winkel[0] + zufall() * (A.winkel[1] - A.winkel[0])) * Math.PI) / 180;
                    if (A.hof) malen(u, th, r * A.hof[0], rgb(A.hof[1]));
                    malen(u, th, r, rgb(A.farbe));
                }
        }
        return { breite: W, hoehe: H, rgba: px };
    }
    // DIE GESTALT EINES KLEINTIERS (leben.tiere.arten S1, 05.12.; Fisch, Vogel, Hummel — bis hier je Teil oder Glied ein
    // Oktaeder): G = leib.gestalt, einheit = Meter je Einheit ihrer Zahlen, farbe = die Farbe des Leibs (sRGB), fluegel = der
    // Flügel des Vogels (VOGEL_GESETZ.leib.fluegel, Meter) oder null. Je Rumpf ein geschlossener Drehkörper (je Stütze des
    // Profils ein Ring aus `ringe` Ecken mit elliptischem Schnitt, Pole an beiden Enden), je Platte ein dünnes Prisma ihres Umrisses
    // (Fächer um ihre Mitte, Seiten an jeder Kante) — jede Teil-Hülle geschlossen, nach außen gewickelt (das Volumen misst sie).
    // Die Farbe je Ecke: das Band an ihrer Stelle oder die Farbe des Teils, der Rücken × schatten[0], der Bauch zum Licht um
    // schatten[1] (Gegenschattierung; zum Ton `bauch` des Rumpfs, sonst Weiß). teil je Ecke: 0 der Leib, ±1 der rechte/linke
    // Flügel (der Stoff dreht ihn um die Schulter). DAS ZWEITE KLEID (farbeW, baenderW, augeW je Teil; ohne sie das erste): das
    // Weibchen der Amsel — die Gestalt ist eine, die Farbe je Ecke trägt beide Kleider, die Instanz wählt. deckung je Ecke
    // (Platte `deckung`, sonst 1): die Hummel-Flügel scheinen durch. Liefert { lage, normale, farbe, farbeW (sRGB 0..1), deckung,
    // teil, index, tris }.
    function kleintierGestalt(G, einheit, farbe, fluegel) {
        var P = [],
            N = [],
            C = [],
            CW = [],
            D = [],
            Tl = [],
            I = [];
        var e = einheit > 0 ? einheit : 1;
        // je Farbe beide Kleider: [r, g, b, rW, gW, bW] (sRGB 0..1)
        function rgb(hex, hexW) {
            var w = hexW === undefined ? hex : hexW;
            return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, ((w >> 16) & 255) / 255, ((w >> 8) & 255) / 255, (w & 255) / 255]; // prettier-ignore
        }
        function ecke(x, y, z, nx, ny, nz, c, t, d) {
            P.push(x, y, z);
            N.push(nx, ny, nz);
            C.push(c[0], c[1], c[2]);
            CW.push(c[3], c[4], c[5]);
            D.push(d === undefined ? 1 : d);
            Tl.push(t);
            return P.length / 3 - 1;
        }
        // die Wicklung einer Teil-Hülle nach außen: ihr Volumen (Divergenz-Satz) ist positiv, sonst kehren ihre Dreiecke um
        function aussen(i0) {
            var v = 0,
                j;
            for (j = i0; j < I.length; j += 3) {
                var a = 3 * I[j],
                    b = 3 * I[j + 1],
                    c = 3 * I[j + 2];
                v += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); // prettier-ignore
            }
            if (v < 0)
                for (j = i0; j < I.length; j += 3) {
                    var s = I[j + 1];
                    I[j + 1] = I[j + 2];
                    I[j + 2] = s;
                }
        }
        // die Normalen eines Drehkörpers: die Flächen-Normalen seiner Dreiecke (nach außen), je Ecke gemittelt
        function glatt(v0, i0) {
            var j, k;
            for (j = 3 * v0; j < N.length; j++) N[j] = 0;
            for (j = i0; j < I.length; j += 3) {
                var a = 3 * I[j],
                    b = 3 * I[j + 1],
                    c = 3 * I[j + 2];
                var ux = P[b] - P[a],
                    uy = P[b + 1] - P[a + 1],
                    uz = P[b + 2] - P[a + 2],
                    wx = P[c] - P[a],
                    wy = P[c + 1] - P[a + 1],
                    wz = P[c + 2] - P[a + 2];
                var nx = uy * wz - uz * wy,
                    ny = uz * wx - ux * wz,
                    nz = ux * wy - uy * wx;
                for (k = 0; k < 3; k++) {
                    var q = 3 * I[j + k];
                    N[q] += nx;
                    N[q + 1] += ny;
                    N[q + 2] += nz;
                }
            }
            for (j = 3 * v0; j < N.length; j += 3) {
                var l = Math.sqrt(N[j] * N[j] + N[j + 1] * N[j + 1] + N[j + 2] * N[j + 2]) || 1;
                N[j] /= l;
                N[j + 1] /= l;
                N[j + 2] /= l;
            }
        }
        var weiss = [1, 1, 1, 1, 1, 1];
        function ton(c, u, sch, bauch) {
            // u = die Höhe im Schnitt (1 Rücken … −1 Bauch)
            var d = u > 0 ? 1 - u * (1 - sch[0]) : 1,
                h = u < 0 ? -u * sch[1] : 0,
                o = [];
            for (var q = 0; q < 6; q++) o.push(c[q] * d + (bauch[q] - c[q] * d) * h);
            return o;
        }
        function kleid(L, t) {
            var c = L[0][1];
            for (var b = 0; b < L.length; b++) if (t >= L[b][0]) c = L[b][1];
            return c;
        }
        var r, i, j;
        for (r = 0; r < G.rumpfe.length; r++) {
            var R = G.rumpfe[r],
                S = R.ringe,
                pr = R.profil,
                sch = R.schatten || [1, 0],
                bauch = R.bauch !== undefined ? rgb(R.bauch, R.bauchW) : weiss,
                v0 = P.length / 3,
                i0 = I.length,
                gx = R.groesse[0] * e,
                gy = R.groesse[1] * e,
                gz = R.groesse[2] * e,
                lx = R.lage[0] * e,
                ly = R.lage[1] * e,
                lz = R.lage[2] * e;
            var f0 = R.farbe !== undefined ? R.farbe : farbe;
            var grund = rgb(f0, R.farbeW !== undefined ? R.farbeW : f0);
            var band = function (t) {
                if (!R.baender) return grund;
                return rgb(kleid(R.baender, t), kleid(R.baenderW || R.baender, t));
            };
            var ringe = [];
            for (i = 0; i < pr.length; i++) {
                var p = pr[i],
                    z = lz + gz / 2 - p[0] * gz,
                    ym = ly + p[3] * gy;
                if (!(p[1] > 0 && p[2] > 0)) {
                    ringe.push([ecke(lx, ym, z, 0, 0, 0, ton(band(p[0]), 0, sch, bauch), 0)]);
                    continue;
                }
                var ring = [];
                for (j = 0; j < S; j++) {
                    var th = (6.283185307179586 * j) / S,
                        u = Math.cos(th);
                    ring.push(ecke(lx + (p[1] * gx * Math.sin(th)) / 2, ym + (p[2] * gy * u) / 2, z, 0, 0, 0, ton(band(p[0]), u, sch, bauch), 0)); // prettier-ignore
                }
                ringe.push(ring);
            }
            for (i = 0; i + 1 < ringe.length; i++) {
                var A = ringe[i],
                    B = ringe[i + 1];
                for (j = 0; j < S; j++) {
                    var j1 = (j + 1) % S;
                    if (A.length === 1) I.push(A[0], B[j1], B[j]);
                    else if (B.length === 1) I.push(A[j], A[j1], B[0]);
                    else I.push(A[j], A[j1], B[j1], A[j], B[j1], B[j]);
                }
            }
            aussen(i0);
            glatt(v0, i0);
        }
        // eine Platte: Umriss U ([a, b] in ihrer Ebene), Mitte M des Fächers, quer = die Lage längs ihrer Normale, dicke, Farbe c
        // (die Mitte cm: das Auge im Ring), deckung d; keil (je Ecke des Umrisses und zuletzt die Mitte der Anteil der Dicke, oder
        // null): die Platte wird zum Profil, dick an der Vorderkante, spitz am Ende — ihre Normalen dann gemittelt (`glatt`)
        function platte(ebene, U, M, quer, dicke, c, t, cm, d, keil) {
            var v0 = P.length / 3,
                i0 = I.length,
                n = U.length,
                seiten = [-1, 1],
                o = [],
                s;
            var at = function (ab, s, f) {
                var q = quer * e + (s * dicke * f * e) / 2;
                return ebene === "yz" ? [q, ab[1] * e, ab[0] * e] : [ab[0] * e, q, ab[1] * e];
            };
            for (s = 0; s < 2; s++) {
                var sg = seiten[s],
                    nn = ebene === "yz" ? [sg, 0, 0] : [0, sg, 0],
                    m = at(M, sg, keil ? keil[n] : 1),
                    k = [ecke(m[0], m[1], m[2], nn[0], nn[1], nn[2], cm || c, t, d)];
                for (j = 0; j < n; j++) {
                    var q = at(U[j], sg, keil ? keil[j] : 1);
                    k.push(ecke(q[0], q[1], q[2], nn[0], nn[1], nn[2], c, t, d));
                }
                o.push(k);
            }
            // die zwei Flächen (gegenläufig gewickelt) und die Seiten an jeder Kante des Umrisses
            for (j = 0; j < n; j++) {
                var j1 = (j + 1) % n;
                I.push(o[0][0], o[0][1 + j], o[0][1 + j1]);
                I.push(o[1][0], o[1][1 + j1], o[1][1 + j]);
                I.push(o[0][1 + j], o[1][1 + j], o[1][1 + j1], o[0][1 + j], o[1][1 + j1], o[0][1 + j1]);
            }
            aussen(i0);
            if (keil) glatt(v0, i0);
        }
        var fl = rgb(farbe);
        for (r = 0; r < (G.platten || []).length; r++) {
            var Q = G.platten[r],
                cq = Q.farbe !== undefined ? rgb(Q.farbe, Q.farbeW) : fl.map(function (x) { return x * Q.ton; }), // prettier-ignore
                cm = Q.auge !== undefined ? rgb(Q.auge, Q.augeW) : null;
            platte(Q.ebene, Q.ecken, Q.mitte, Q.quer, Q.dicke, cq, 0, cm, Q.deckung, null);
        }
        // die Flügel: der Umriss um die Schulter (Länge nach außen, Tiefe längs), rechts +1, links gespiegelt −1 (Meter); keil =
        // [Dicke an der Hinterkante, Dicke an der Spitze] als Anteil der Dicke an der Vorderkante der Schulter — das Profil des
        // Flügels läuft nach hinten und nach außen spitz zu
        if (fluegel) {
            var fg = fluegel.groesse,
                sh = fluegel.schulter,
                fc = rgb(fluegel.farbe, fluegel.farbeW),
                kl = fluegel.keil || [1, 1],
                bs = fluegel.umriss.map(function (q) {
                    return q[1];
                }),
                bMin = Math.min.apply(null, bs),
                bMax = Math.max.apply(null, bs);
            var dk = function (q) {
                var vorn = (q[1] - bMin) / (bMax - bMin || 1);
                return (kl[0] + (1 - kl[0]) * vorn) * (1 - (1 - kl[1]) * q[0]);
            };
            var keil = fluegel.umriss.map(dk).concat([dk(fluegel.umrissMitte)]);
            for (var sd = 1; sd >= -1; sd -= 2) {
                var um = [];
                for (j = 0; j < fluegel.umriss.length; j++)
                    um.push([(sd * (sh[0] + fluegel.umriss[j][0] * fg[0])) / e, (sh[2] + fluegel.umriss[j][1] * fg[2]) / e]);
                var mm = [(sd * (sh[0] + fluegel.umrissMitte[0] * fg[0])) / e, (sh[2] + fluegel.umrissMitte[1] * fg[2]) / e];
                platte("xz", um, mm, sh[1] / e, fg[1] / e, fc, sd, null, 1, keil);
            }
        }
        return {
            lage: new Float32Array(P),
            normale: new Float32Array(N),
            farbe: new Float32Array(C),
            farbeW: new Float32Array(CW),
            deckung: new Float32Array(D),
            teil: new Float32Array(Tl),
            index: new Uint16Array(I),
            tris: I.length / 3,
        };
    }
    // proben = je Wurf der Zelle die Strömung dort (m/s) oder null (trocken, ohne Lauf). Liefert den Index des Stands (der Kolk:
    // die langsamste Stelle im haltbaren Band) oder −1.
    function fischStand(proben, F) {
        var best = -1;
        for (var i = 0; i < proben.length; i++) {
            var m = proben[i];
            if (m === null || !(m >= F.minMs) || m > F.haltMs) continue;
            if (best < 0 || m < proben[best]) best = i;
        }
        return best;
    }
    // f = der Fisch {x, y, z, gier, vx, vz}, ziel = {x, y, z} sein Platz (oder das Ziel der Flucht), w = die Strömung am Ort
    // des Fischs {x, z} (m/s) oder null, eilt = er flieht, ph = sein Wurf (0..1), t = die Uhr der Welt, dt (s). Schreibt f —
    // dazu f.tempo, sein Tempo durch das Wasser (der Weg des Leibs gegen die Strömung am Ort), und f.welle, die Phase seiner
    // Körperwelle, die mit f = fischWelle(f.tempo).hz läuft (der erste Takt beginnt beim Wurf ph), und f.st, ihre Strouhal-Zahl;
    // liefert die Gier (Blick +z).
    function fischSchritt(f, ziel, w, eilt, ph, t, dt, F) {
        var dx = ziel.x - f.x,
            dz = ziel.z - f.z,
            d = Math.sqrt(dx * dx + dz * dz);
        var tempo = eilt ? F.flucht.fluchtMs : F.tempoMs;
        var s = d > 1e-6 ? Math.min(d, tempo * dt) / d : 0;
        f.x += dx * s;
        f.z += dz * s;
        f.y += (ziel.y - f.y) * Math.min(1, 2 * dt);
        var ux = dt > 0 ? (dx * s) / dt : 0,
            uz = dt > 0 ? (dz * s) / dt : 0;
        if (w) {
            ux -= w.x;
            uz -= w.z;
        }
        f.tempo = Math.sqrt(ux * ux + uz * uz);
        if (!(typeof f.welle === "number")) f.welle = ph * 6.283185307179586;
        var Wl = fischWelle(f.tempo, F, f.mass);
        f.st = Wl.st; // St seines Schlags (`strouhal`): der Nerv des Lesers liest sie (`stImBand`)
        f.welle = (f.welle + 6.283185307179586 * Wl.hz * dt) % 6.283185307179586;
        var m = w ? Math.sqrt(w.x * w.x + w.z * w.z) : 0;
        var wunsch;
        if (eilt && d > 0.5) wunsch = Math.atan2(dx, dz);
        else if (m >= F.minMs) wunsch = Math.atan2(-w.x, -w.z);
        else wunsch = ph * 6.283185307179586 + 6.283185307179586 * F.kreisHz * t;
        var dg = wunsch - f.gier;
        dg -= 6.283185307179586 * Math.round(dg / 6.283185307179586);
        var max = F.wendeRad * (eilt ? 3 : 1) * dt;
        f.gier += dg > max ? max : dg < -max ? -max : dg;
        return f.gier;
    }
    // Das Ziel der Flucht: der Fisch (fx, fz) vor dem Spieler (px, pz), u = die Richtung des Laufs am Stand {x, z} (normiert)
    // oder null. Schreibt out {x, z}: wegM vom Spieler, längs des Laufs auf der Seite des Fischs (ohne Lauf radial fort).
    function fischFlucht(fx, fz, px, pz, u, F, out) {
        var rx = fx - px,
            rz = fz - pz,
            W = F.flucht.wegM;
        if (u) {
            var l = rx * u.x + rz * u.z,
                q = -rx * u.z + rz * u.x;
            var sl = l < 0 ? -1 : 1;
            out.x = px + sl * W * u.x - q * 0.5 * u.z;
            out.z = pz + sl * W * u.z + q * 0.5 * u.x;
            return out;
        }
        var r = Math.sqrt(rx * rx + rz * rz) || 1;
        out.x = px + (rx / r) * W;
        out.z = pz + (rz / r) * W;
        return out;
    }

    // DER BESTÄUBER (luftwasser.K4, 02.11., additiv): Bienen und Hummeln lesen das Feld. Kein Insekt wird geboren oder
    // gespeichert: jede GEZEICHNETE Blüte der Welt (der Wirt reicht die Blumen der Nah-Streu, Studio-kind flower) trägt je
    // Fenster fensterS je Platz ihren Wurf — besucht oder nicht (bestaeuberBesuch), mit der Wahrscheinlichkeit besuch × Aktivität ×
    // Nektar; ein Blütenkopf (Korb, Dolde) trägt gaeste Plätze. Die Aktivität folgt dem Feld mit der Trägheit traegS: ein
    // Sammelflug dauert Minuten — wer draußen ist, fliegt ihn zu Ende, wer im Nest ist, wartet das Wetter ab. DIE AKTIVITÄT (bestaeuberAktiv): der Tag (sonne: Stützstellen sin der Sonnenhöhe → Anteil; Hummeln fliegen ab der
    // Dämmerung, Bienen erst bei Licht; Heinrich 1979) × die Wind-Ruhe am GRUNDWIND des Orts (ohne die Einzelböe: ein Insekt sucht
    // Deckung vor dem Wetter, nicht vor jedem Stoß — voll bis windMs[0], still ab windMs[1]; die Hummel fliegt noch, wo die
    // Honigbiene längst ruht) × die Regen-Ruhe (voll bis regen[0], still ab regen[1]: Hummeln sammeln im Niesel- und Landregen, erst
    // der Wolkenbruch hält sie im Nest; Peat & Goulson 2005). DER NEKTAR: nektarBasis + (1 − nektarBasis) × Feuchte am Ort (die
    // Nektar-Sekretion fällt mit dem Wasser-Stress der Pflanze; Phillips 2018) × das Leben des Orts (das Feld lebendig: die Pflege
    // hebt es, der Fraß und die Narbe senken es — die Kraft der Pflanze trägt ihren Nektar; luftwasser.K4#2, 03.11.). DIE BAHN (bestaeuberBahn): im Fenster fliegt das
    // Insekt anflugS an — GEGEN den Wind, die Duftfahne hinauf (es kommt von der Lee-Seite, anflugM fort) —, schwebt über der
    // Blüte (schwebM, schwebHz, über ihr hoeheM) und fliegt anflugS vor dem Ende zu seiner nächsten Blüte fort (eine Richtung
    // seines Wurfs). Kosten an den gezeichneten Blüten (der Ring der Nah-Streu am Auge), nie an der Welt. DER LEIB: eine
    // Hummel (Bombus, 0,02 m) als EINE Gestalt der Ausdehnung groesse (leib.gestalt; Farbe sRGB).
    var BESTAEUBER_GESETZ = Object.freeze({
        fensterS: 14,
        anflugS: 1.6,
        anflugM: [1.2, 3.5],
        besuch: 0.6,
        gaeste: 3,
        nektarBasis: 0.4,
        traegS: 90,
        sonne: Object.freeze([[-0.1, 0], [0.05, 0.25], [0.3, 1], [1, 1]]),
        windMs: [3, 10],
        regen: [0.25, 1],
        schwebM: [0.06, 0.2],
        schwebHz: [0.6, 1.4],
        hoeheM: 0.12,
        // DAS SAFTMAL (erleben.kopplung.wahrnehmung#3): eine Blüte ohne Mal, das die Biene sieht (phyto-core `bluetenSaftmal`),
        // findet ihr Gast seltener — der Besuch fällt um saftmalAus (Band: Koski & Ashman 2014 Funct. Ecol. 28:868, Horth et al.
        // 2014 — ohne UV-Mal weniger Besuch; die Zahl nennt „wetter“ in 15d7be3a)
        saftmalAus: 0.35,
        // DIE GESTALT DER HUMMEL (leben.tiere.arten S1, 05.12.; `kleintierGestalt`, Anteile der Länge groesse[2]): Kopf, Brust und
        // Hinterleib EIN Drehkörper mit der Taille, gebändert nach Bombus terrestris (baender: [ab t, Farbe] — der gelbe Kragen,
        // die gelbe Binde am zweiten Ring, die weiße Spitze), zwei Flügel als Platten über der Brust — die Membran durchscheinend
        // (deckung 0,3: die Hautflügel der Hymenoptera sind glasklar mit dunklen Adern; der Stoff streut die Deckung je Pixel).
        leib: Object.freeze({
            groesse: [0.03, 0.01, 0.022],
            farbe: 0x3a2e14,
            gestalt: Object.freeze({
                rau: 0.8,
                rumpfe: Object.freeze([
                    Object.freeze({
                        groesse: [0.5, 0.45, 1],
                        lage: [0, 0, 0],
                        profil: [[0, 0, 0, 0], [0.06, 0.5, 0.5, 0], [0.18, 0.62, 0.62, 0], [0.24, 0.55, 0.55, 0], [0.34, 0.85, 0.85, 0.05], [0.44, 0.78, 0.78, 0.05], [0.5, 0.6, 0.6, 0], [0.6, 0.95, 0.92, -0.03], [0.75, 1, 0.98, -0.04], [0.88, 0.8, 0.78, -0.04], [0.97, 0.38, 0.36, -0.02], [1, 0, 0, 0]], // prettier-ignore
                        ringe: 6,
                        baender: [[0, 0x1c1a16], [0.26, 0xd9a521], [0.36, 0x1c1a16], [0.6, 0xd9a521], [0.7, 0x1c1a16], [0.86, 0xe8e4d8]], // prettier-ignore
                        schatten: [0.8, 0.1],
                    }),
                ]),
                platten: Object.freeze([
                    Object.freeze({ ebene: "xz", quer: 0.22, dicke: 0.02, ecken: [[0.08, 0.12], [0.64, -0.05], [0.68, -0.25], [0.1, -0.05]], mitte: [0.36, -0.05], farbe: 0xd2d6d8, deckung: 0.3 }), // prettier-ignore
                    Object.freeze({ ebene: "xz", quer: 0.22, dicke: 0.02, ecken: [[-0.08, 0.12], [-0.1, -0.05], [-0.68, -0.25], [-0.64, -0.05]], mitte: [-0.36, -0.05], farbe: 0xd2d6d8, deckung: 0.3 }), // prettier-ignore
                ]),
            }),
        }),
    });
    // sonne = sin der Sonnenhöhe, regen 0..1, windMs der Wind am Ort (m/s). Liefert die Aktivität (0..1).
    function bestaeuberAktiv(sonne, regen, windMs, B) {
        var C = B.sonne,
            tag = C[C.length - 1][1];
        if (sonne <= C[0][0]) tag = C[0][1];
        else
            for (var i = 1; i < C.length; i++)
                if (sonne <= C[i][0]) {
                    tag = C[i - 1][1] + ((C[i][1] - C[i - 1][1]) * (sonne - C[i - 1][0])) / (C[i][0] - C[i - 1][0]);
                    break;
                }
        var r = (regen - B.regen[0]) / (B.regen[1] - B.regen[0]);
        r = r > 0 ? (r < 1 ? r : 1) : 0;
        var w = (windMs - B.windMs[0]) / (B.windMs[1] - B.windMs[0]);
        w = w > 0 ? (w < 1 ? w : 1) : 0;
        return tag * (1 - r * r * (3 - 2 * r)) * (1 - w * w * (3 - 2 * w));
    }
    // h = der Wurf der Blüte (uint32), t = die Uhr der Welt (s), aktiv = bestaeuberAktiv, feuchte die Feuchte am Ort (0..1).
    // Liefert die Zahl ihrer Gäste im Fenster (0..gaeste, geschichtet: ⌊gaeste · p + u⌋ mit dem Wurf u des Fensters — der Kopf
    // trägt im Mittel genau gaeste · p, nie drei unabhängige Zufälle) und schreibt out.tp, die Phase im Fenster (s, ≥ 0).
    // leben (optional, 0..1) = das Leben des Orts (`auraAt.lebendig` des Wirts): der Nektar fließt nach der Kraft der Pflanze — ohne es
    // (undefined) gilt 1, byte-alt. saftmal (optional, 0..1) = trägt die Blüte ein Mal, das die Biene sieht: ohne es fällt der
    // Besuch um saftmalAus — ohne Wort (undefined) gilt 1, byte-alt
    function bestaeuberBesuch(h, t, aktiv, feuchte, B, out, leben, saftmal) {
        var F = B.fensterS,
            ph = vogelWurf(h, 0, 0, 0) * F,
            k = Math.floor((t + ph) / F);
        var f = feuchte > 0 ? (feuchte < 1 ? feuchte : 1) : 0;
        var l = leben === undefined ? 1 : leben > 0 ? (leben < 1 ? leben : 1) : 0;
        var s = saftmal === undefined ? 1 : saftmal > 0 ? (saftmal < 1 ? saftmal : 1) : 0;
        var p = B.besuch * aktiv * (B.nektarBasis + (1 - B.nektarBasis) * f) * l * (1 - B.saftmalAus * (1 - s));
        out.tp = t + ph - k * F;
        return Math.min(B.gaeste, Math.floor(B.gaeste * p + vogelWurf(h, k, 1, 1)));
    }
    // h = der Wurf der Blüte, tp = die Phase im Fenster (bestaeuberBesuch), t = die Uhr der Welt, (wx, wz) die Richtung des
    // Winds (wohin er weht, normiert). Schreibt out {dx, dy, dz (von der Blüte), gier (Blick +z)}.
    function bestaeuberBahn(h, tp, t, wx, wz, B, out) {
        var F = B.fensterS,
            A = B.anflugS,
            k = Math.round((t - tp) * 4) | 0; // der Beginn des Fensters (s), im Fenster fest: sein Wurf
        var R = B.schwebM[0] + (B.schwebM[1] - B.schwebM[0]) * vogelWurf(h, 0, 2, 0);
        var om = 6.283185307179586 * (B.schwebHz[0] + (B.schwebHz[1] - B.schwebHz[0]) * vogelWurf(h, 0, 3, 0));
        var phi = om * tp + vogelWurf(h, 0, 4, 0) * 6.283185307179586;
        var sx = R * Math.cos(phi),
            sz = R * Math.sin(phi),
            sy = B.hoeheM + 0.3 * R * Math.sin(2.3 * phi);
        var weg = 0,
            ax = 0,
            az = 0,
            M = B.anflugM[0] + (B.anflugM[1] - B.anflugM[0]) * vogelWurf(h, k, 5, 0);
        if (tp < A) {
            weg = 1 - tp / A;
            ax = wx;
            az = wz; // die Lee-Seite: es kommt die Duftfahne hinauf
        } else if (tp > F - A) {
            weg = (tp - (F - A)) / A;
            var g = vogelWurf(h, k, 6, 0) * 6.283185307179586;
            ax = Math.cos(g);
            az = Math.sin(g);
        }
        var e = weg * weg * (3 - 2 * weg);
        out.dx = sx * (1 - e) + ax * M * e;
        out.dz = sz * (1 - e) + az * M * e;
        out.dy = sy + e * (1 - e) * 2.4 + e * 0.6;
        out.gier = e > 0.02 ? Math.atan2(tp < A ? -ax : ax, tp < A ? -az : az) : phi + 1.5707963267948966;
        return out;
    }

    // Mit folge (GANG_FOLGE, die Gangart aus dem Tempo) zieht das Netz jedes Bein in DIESES Muster: jedes Bein an jedes, die
    // Phasen-Differenz um den Versatz der Folge verschoben, die Stärke GANG_FOLGE.kopplung × Takt — im voll verbundenen Netz ist das
    // verschobene Gleichgewicht der einzige stabile Zustand (Kuramoto 1984; im Ring der vier Kanten blieb der Wechsel Trab →
    // Galopp in einem verdrehten Zustand stecken). Das alte Netz (CPG_COUPLING, sein Gleichgewicht der Pass) fiel ganz.
    function cpgStep(phases, freq, dt, folge) {
        var d = [0, 0, 0, 0];
        for (var i = 0; i < 4; i++) {
            var c = 0;
            for (var j = 0; j < 4; j++) if (j !== i) c += Math.sin(phases[j] - phases[i] - (folge[j] - folge[i]));
            d[i] = freq * (1 + c * GANG_FOLGE.kopplung);
        }
        for (var k = 0; k < 4; k++) phases[k] += d[k] * dt;
        return phases;
    }

    // ── DER LEIB DES VIERBEINERS IN DER POSE (w11-leib, das EINE Bewegungs-Gesetz des Tiers — Welt UND Labor) ──
    // DIE AUDIT-TAFEL (04.11., Quelle gelesen; M = Mensch, T = Tier; „EINS" = beide lesen dasselbe Gesetz):
    //  (a) Skelett + Proportion — M koerper-core `labProportionen`/`bauMensch`/`leibKette` · T `buildSkeleton`/`bauTier`
    //      (hier) + foundry BAKERS_BY_KIND.kreatur; Studio und Welt gießen je denselben Ofen. Zwei Körperbau-Gesetze für
    //      zwei Baupläne (Biped, Quadruped) — Daten, kein Zwilling; EIN gemeinsames Muskel-Skelett-Gesetz gibt es nicht.
    //  (b) Gang + Rhythmus — EINS: `gangSchritt` (Takt, Fußweg, Tastgrad aus der Froude-Zahl) · `gangFuss` · `cpgStep`
    //      (T: stamm `_animateTierBaum` → hier `tierPose`; M: koerper-core `leibGangTakt`/`leibRigPose`, das Becken
    //      `gangBecken`). ZWILLING bis w11-leib: das Labor worlds/tetrapoda ging die Gelenke mit EIGENEN PD-Federn
    //      (`PD`, `updateBodyPhysics`: Rumpf-Feder aus der Zahl stehender Füße, die Pfote gesenkt auf den tiefsten
    //      Punkt), die Welt mit Pfoten-IK, weltfestem Anker und Senke — fiel, beide gehen `tierPose`.
    //  (c) Gleichgewicht + Reflexe — M koerper-core `leibStossLesen`/`leibStossSchritt` (Capture-Point, Ausfallschritt,
    //      Hof 2010) · T stamm kreatur-verhalten `_kreaturStoss`/`_kreaturStossSchritt` (der Stoß gleitet auf μ·g aus,
    //      kein Schritt). ZWILLING (offen): zwei Antworten auf denselben Stoß. Hang: EINS (`_gaitSohlenKipp`, stamm).
    //  (d) Blick + Kopf — M stamm koerper-bewegung `_blickZiel`/`_blickVorn` (Kamera-Blick) · T `tierPose` (MOTION.headX/
    //      headY, das Scan-Pendel, die Haltung des Bisses); getrennt, kein gemeinsames Blick-Gesetz (offen).
    //  (e) Entscheidung + Antrieb — M koerper-core `tagesPlan` (Bewohner) + Eingabe · T stamm `_tickKreaturVerhalten`
    //      (Stimmung) + hier FURCHT_/JAGD_/ETHOGRAMM_GESETZ; die Wahl der Aktion `verhaltenWahl` (hier, Welt UND Labor —
    //      vorher würfelte das Labor `Math.random` über eigene Aktionen `getBeh`). Zwei Seelen, je ihr Gesetzbuch.
    //      DIE ZIEL-KETTE (w28-ziel-plan, hier ZIEL_GESETZ): M EINS in allen drei Gliedern — das Ziel (`zielWahl` über die
    //      Orte seiner Bindung, koerper-core `tagesBindung`), der Plan (`wegBaum` · `wegKette` · `wegTeile` über das Wege-
    //      Netz), der Wunsch (`zielWunsch`). T liest den Wunsch (`zielWunsch` in stamm `_kreaturZiel`); sein Ziel wählt
    //      weiter die Kaskade des Stamms (`updateCreatures`: Flucht · Aas · Jagd · Neugier · Wandern, die Tränke
    //      `_tickCreatureDrink`) — ZWILLING (offen): zwei Wege zum Ziel, das Tier hat keinen Graphen (sein Plan ist das Ziel).
    // DER WIRT W (die Welt: stamm `_tierWirt`; das Labor: tetrapoda.js `wirt`): {M3 die THREE-Mathe des Wirts (Vector3 ·
    // Matrix4 · Quaternion · Euler — der Kern bleibt THREE-frei, er rechnet in den Objekten seines Halters), nowS() die
    // Kreatur-Uhr, boden(group, x, z) der Boden unter der Pfote, kipp(x, z, gier, y, group) die Neigung dort {laengs, quer},
    // zeile() die Gang-Zeile der Welt-Schwere, bruch(name) der laute Bruch, tmp der Zwischenspeicher}.

    // DER SPRUNG DER LAGE IST KEIN LAUF (GANG_GESETZ.vMax, EINE Regel): das Tempo eines Leibs aus der Änderung seiner Lage
    // in dt — über vMax (Spawn, Teleport, Peer-Schnapp, ein Ruf an einen fernen Ort) null.
    function lageTempo(dx, dz, dt) {
        var v = Math.hypot(dx, dz) / dt;
        return v <= GANG_GESETZ.vMax ? v : null;
    }
    // DIE WAHL DES GANGS — EINE für jedes Tier, ob Leib (`tierPose`) oder Satz (stamm `_tierSatzSchritt`): das Tempo des
    // Wegs geglättet (8/s, ein Takt zählt höchstens 0,1 s; ohne neue Lage `vLage` undefined bleibt es) und die Gangart des
    // Gesetzes über die Hysterese der Gangart des Vor-Takts, auch des Stands (wer stand, läuft im Schritt an). `g` trägt
    // beides (v, art); zurück kommt der Schritt des Gesetzes (über den Namensraum: ein Selbsttest tauscht das Gesetz dort).
    function gangWahl(g, vLage, dt, laeuft, L, Z) {
        if (vLage !== undefined)
            g.v = (g.v || 0) + ((vLage || 0) - (g.v || 0)) * (1 - Math.exp(-8 * Math.max(0, Math.min(0.1, dt))));
        var gs = root.__tetrapodaCore.gangSchritt(laeuft ? g.v || 0 : 0, L, Z, g.art);
        g.art = gs.art;
        return gs;
    }
    // DIE BEIN-MASSE DER GESTALT (einmal je Vorlage t0 = {teile, root, minY}; f = Meter je Einheit): je Bein die Hüfte im
    // Rumpf (p0), die Glieder a (Hüfte → Gelenk über der Pfote) und b (→ Pfote) in der Ebene des Beins, die Sohle c unter
    // der Pfote (die tiefste Ecke der Haut, die die Pfote trägt — nie das Fell), der Knick phi0, der Versatz zr und die
    // Hüft-Höhe h.
    function tierBeinMass(M3, t0, f) {
        if (t0._beinMass) return t0._beinMass;
        var T = t0.teile;
        var ketten = [
            [T.legFL, T.flU, T.flL, T.flP],
            [T.legFR, T.frU, T.frL, T.frP],
            [T.legHL, T.hlT, T.hlC, T.hlP],
            [T.legHR, T.hrT, T.hrC, T.hrP],
        ];
        t0.root.updateMatrixWorld(true);
        var lage = function (o) {
            return new M3.Vector3().setFromMatrixPosition(o.matrixWorld);
        };
        var sohle = ketten.map(function () {
            return Infinity;
        });
        var v = new M3.Vector3();
        var ecken = [[], [], [], []];
        t0.root.traverse(function (n) {
            var A = n.isSkinnedMesh && n.geometry.attributes;
            if (!A || A.aSchale) return; // die Haut, nie das Fell (wie minY)
            var bi = ketten.map(function (K) {
                return n.skeleton.bones.indexOf(K[3]);
            });
            // die Bindung je Ecke: über getComponent (die Welt, r184 — gepackt oder nicht); r128 im Labor kennt den Ruf nicht und
            // liest das Feld roh — dort steht die Bindung ungepackt und unnormiert, wie der Bäcker sie schreibt (foundry-core), eine
            // gepackte bricht laut
            var SI = A.skinIndex,
                SW = A.skinWeight;
            var roh = typeof SI.getComponent !== "function";
            if (roh && (SI.normalized || SW.normalized || SI.isInterleavedBufferAttribute || SW.isInterleavedBufferAttribute))
                throw new Error("tierBeinMass: die Bindung der Haut ist gepackt und der Wirt liest keine Komponente (fail-closed)");
            var komp = roh
                ? function (a, i, k) {
                      return a.array[i * a.itemSize + k];
                  }
                : function (a, i, k) {
                      return a.getComponent(i, k);
                  };
            for (var i = 0; i < SI.count; i++)
                for (var k = 0; k < 4; k++) {
                    var j = bi.indexOf(komp(SI, i, k));
                    if (j < 0 || !(komp(SW, i, k) > 0.5)) continue;
                    v.fromBufferAttribute(A.position, i).applyMatrix4(n.matrixWorld);
                    sohle[j] = Math.min(sohle[j], v.y);
                    ecken[j].push(v.x, v.y, v.z);
                }
        });
        var mass = ketten.map(function (K, j) {
            var p0 = lage(K[0]),
                p1 = lage(K[2]),
                p2 = lage(K[3]);
            var ay = (p1.y - p0.y) * f,
                az = (p1.z - p0.z) * f,
                by = (p2.y - p1.y) * f,
                bz = (p2.z - p1.z) * f;
            var p0w = T.wolf.worldToLocal(p0.clone());
            // DIE SOHLE ALS PROFIL (e): die untere Hälfte der Pfoten-Haut als Unterkante, längs (je Fach des Abstands dz zum
            // Pfoten-Gelenk die tiefste Höhe dh über der Sohle) und quer (je Fach des Seitenabstands |dx|) — kippt die Pfote auf der
            // Halbierenden (tierPose, Schritt 3), trägt sie der Punkt des Profils, der am tiefsten taucht (dz·sin − dh·cos)
            var E = ecken[j],
                yS = Number.isFinite(sohle[j]) ? sohle[j] : t0.minY,
                band = yS + 0.5 * Math.max(0, p2.y - yS),
                FL = 8,
                FQ = 4,
                lo = 0,
                hi = 0,
                br = 0;
            for (var ie = 0; ie < E.length; ie += 3) {
                if (E[ie + 1] > band) continue;
                lo = Math.min(lo, E[ie + 2] - p2.z);
                hi = Math.max(hi, E[ie + 2] - p2.z);
                br = Math.max(br, Math.abs(E[ie] - p2.x));
            }
            var eL = [],
                eQ = [];
            for (var fe = 0; fe < FL; fe++) eL.push(0, Infinity);
            for (fe = 0; fe < FQ; fe++) eQ.push(0, Infinity);
            for (ie = 0; ie < E.length; ie += 3) {
                if (E[ie + 1] > band) continue;
                var dzE = E[ie + 2] - p2.z,
                    dxE = Math.abs(E[ie] - p2.x),
                    dhE = E[ie + 1] - yS,
                    iL = Math.min(FL - 1, Math.floor(((dzE - lo) / Math.max(1e-9, hi - lo)) * FL)),
                    iQ = Math.min(FQ - 1, Math.floor((dxE / Math.max(1e-9, br)) * FQ));
                if (dhE < eL[2 * iL + 1]) {
                    eL[2 * iL] = dzE * f;
                    eL[2 * iL + 1] = dhE * f;
                }
                if (dhE < eQ[2 * iQ + 1]) {
                    eQ[2 * iQ] = dxE * f;
                    eQ[2 * iQ + 1] = dhE * f;
                }
            }
            var e = { l: [], q: [] };
            for (fe = 0; fe < eL.length; fe += 2) if (eL[fe + 1] < Infinity) e.l.push(eL[fe], eL[fe + 1]);
            for (fe = 0; fe < eQ.length; fe += 2) if (eQ[fe + 1] < Infinity) e.q.push(eQ[fe], eQ[fe + 1]);
            return {
                e: e,
                p0: [p0w.x * f, p0w.y * f, p0w.z * f],
                a: [ay, az],
                b: [by, bz],
                c: [((Number.isFinite(sohle[j]) ? sohle[j] : t0.minY) - p2.y) * f, 0],
                phi0: Math.atan2(ay * bz - az * by, ay * by + az * bz),
                zr: (p2.z - p0.z) * f,
                h: (p0.y - t0.minY) * f,
            };
        });
        t0._beinMass = mass;
        return mass;
    }
    // DER VERHALTENS-HASH (FNV-1a über zwei Zahlen; kein Math.random — dieselbe Kreatur würfelt reproduzierbar)
    function verhaltenHash(a, b) {
        var S = root.__samenCore;
        if (!S || !S.samenOrt) throw new Error("tetrapoda-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        return S.samenOrt.paar(a, b);
    }
    // DIE WAHL DER AKTION (der Takt des Verhaltens, Welt UND Labor): je Stimmung `mood` im deterministischen Takt
    // (alle = [min, max] s, der Hash aus Index i + Zeit-Bucket) eine AKTION aus dem Buch V an ud._verhaltenAktion; `fort`:
    // eine Tätigkeit mit Aktion (ruhen, äsen) trägt sie ohne Pause. Zurück kommt die neue Aktion (ihre Zeile), sonst null —
    // ihr Sprung (hop) ist Sache des Leibs (der Wirt).
    function verhaltenWahl(V, mood, ud, i, nowS, fort) {
        var A = ud._verhaltenAktion;
        var row = V.stimmung[mood] || V.stimmung.idle;
        // die laufende Aktion spielt zu Ende — außer die Stimmung wechselt und ihre Liste trägt sie nicht (Posen-Gesetz H1: die
        // Tätigkeit der Herde beendet, was der alte Zustand begann; vorher ruhte ein Tier 16 s in den Zug hinein). Die Haltung
        // folgt stetig (`tierPose`, die Kanäle der Haltung), ein Biss fällt nie hier.
        if (A && nowS < A.bis) {
            if (A.biss || ud._verhaltenMood === mood || !row || (row.aktionen || []).indexOf(A.name) >= 0) return null;
            ud._verhaltenAktion = null;
        }
        if (!row || !Array.isArray(row.aktionen) || !row.aktionen.length) return null;
        var alle = Array.isArray(row.alle) && row.alle.length === 2 ? row.alle : [6, 12];
        if (ud._verhaltenMood !== mood || !Number.isFinite(ud._verhaltenNext)) {
            // Stimmungs-Wechsel: neuen Takt würfeln (deterministisch), noch keine Aktion — die einer Tätigkeit beginnt sofort.
            ud._verhaltenMood = mood;
            var h0 = verhaltenHash(i + 1, (nowS * 10) | 0);
            ud._verhaltenNext = nowS + (fort ? 0 : alle[0] + ((h0 % 1000) / 1000) * (alle[1] - alle[0]));
            if (!fort) return null;
        }
        if (nowS < ud._verhaltenNext) return null;
        var h = verhaltenHash((i + 1) * 2654435761, nowS | 0);
        // BEH_PICK.host — Feel .119; picks V.aktionen[name] (aktionen.profil world).
        var name = row.aktionen[h % row.aktionen.length];
        var def = V.aktionen[name];
        if (!def) return null;
        var dauer = Number.isFinite(def.dauer) ? def.dauer : 1;
        ud._verhaltenAktion = { name: name, def: def, start: nowS, bis: nowS + dauer };
        ud._verhaltenNext = nowS + dauer + (fort ? 0 : alle[0] + ((h % 977) / 977) * (alle[1] - alle[0]));
        return def;
    }
    // DIE POSE DES LEIBS je Takt (vorher stamm `_animateTierBaum`, gezogen w11-leib byte-gleich — die Welt-Sonde: 4 Gattungen
    // × 12 Szenen, jedes Glied je Takt): der Baum-GANG konsumiert das EINE Gang-Gesetz — gangWahl + cpgStep + gangFuss +
    // MOTION-Profil P (der Wirt wählt es: Zustand vor Stimmung) treiben die vier Bein-KETTEN des bauTier-Baums tb
    // ({teile, bein, beinL, f, tailSegs}) mit Pfoten-IK auf dem Boden des Wirts. Deterministisch (Stand-Unruhe aus t-Sinus);
    // der CPG-Zustand wohnt an tb._gang, walkPhase ist nur der Phasen-Seed. zust = der Körper-Zustand (schwimmen paddelt).
    // DAS POSEN-GESETZ (Posen-Gesetz H1, 19.11., additiv — HALTUNG_GESETZ wohnt nicht in VERHALTEN, der v7-Fingerabdruck bleibt):
    // jedes Glied jedes Teils bewegt sich als Funktion der PHASE seines Vorderfußes (tb._gang.ph[0], der Takt des Leibs
    // g.leib im doppelten Takt) — keine Wanduhr im Kopf, im Schwanz, in der Stand-Unruhe. Der RHYTHMUS gehört der Gangart
    // (`gang`: Federn bob und Wiegen sway des Rumpfs in rad, der Schwanz in rad, das Nicken als Anteil von `nick`): Federn
    // und Wiegen tragen die Zahlen der gefallenen Profile joy (Schritt) und flee (Galopp), der Trab dazwischen — ihre Herkunft
    // ist ungemessen. DAS NICKEN: die Kopf-Mitte hebt und senkt sich zweimal je Schritt-Zyklus um nick × L (Loscher et al.
    // 2016: das Pferd im Schritt 9,1 cm Spitze-Spitze bei L ≈ 1,6 m — 0,0285 L Amplitude), getragen vom HALS (neckRoot) in der
    // Phase des Federns. DIE HALTUNG (Rumpf, Hals, Kopf, Ohr) folgt ihrem Ziel kritisch gedämpft mit ω = folge · √(g/L) —
    // ein Zustandswechsel springt nie (vorher 0,99 rad Kopf-Sprung je Takt beim Grasen). DER HALS ZUM BODEN: eine Aktion in
    // `boden` (grasen, fressen) senkt den Hals, bis die Kopf-Mitte kopfBoden × L über dem Grund steht (Laundré 2001: der
    // Kopf unten 0,52–0,89 der Äsungszeit) — vorher nickte der Kopf am Hals und das Maul blieb in der Luft. Der Stand trägt
    // seine Phase im Takt standFreq (rad/s) und die Unruhe als Obertöne von ihr (unruhe: rad, Faktor 10 und 5,2). wendeG: die
    // Querbeschleunigung des Steuer-Schritts (× g, H4: das Pferd wendet mit 0,56–0,8 g).
    var HALTUNG_GESETZ = Object.freeze({
        wendeG: 0.8,
        folge: 1,
        nick: 0.0285,
        gang: Object.freeze({
            stand: Object.freeze({ bob: 0, sway: 0, schwanz: 0, nick: 0 }),
            schritt: Object.freeze({ bob: 0.012, sway: 0.025, schwanz: 0.12, nick: 1 }),
            trab: Object.freeze({ bob: 0.02, sway: 0.012, schwanz: 0.16, nick: 0.3 }),
            galopp: Object.freeze({ bob: 0.03, sway: 0.01, schwanz: 0.08, nick: 0.6 }),
        }),
        standFreq: 0.25,
        unruhe: Object.freeze([0.004, 0.003]),
        boden: Object.freeze(["grasen", "fressen"]),
        kopfBoden: 0.3,
    });
    // EIN KANAL DER HALTUNG (kritisch gedämpft, H1): k = {x, v}, das Ziel z, ω, dt — exakt für einen Schritt bei festem Ziel.
    function haltungFolge(k, z, w, dt) {
        if (!(dt > 0)) return k.x;
        var e = k.x - z,
            a = Math.exp(-w * dt),
            c = k.v + w * e;
        k.x = z + (e + c * dt) * a;
        k.v = (c - w * (e + c * dt)) * a;
        return k.x;
    }
    // DER GEHALTENE FUSS ZWISCHEN DEN AUSWERTUNGEN (Raten-Leiter, Probe herde-bild N1): ein ferner Leib wird nur jedes 2.–8. Bild
    // ausgewertet (stamm `_creatureAnimDiv`), sein Ort zieht jedes Bild weiter — die Beine hängen im Raum des Rumpfs, und jeder
    // stehende Fuß glitt mit dem Leib (Hirsch im Trab 0,32 m, im Galopp 0,61 m je Stand, das Bild schnappte bei der nächsten
    // Auswertung zurück; gate:tier-gang maß nur in den Bildern der Auswertung). Je Bild löst dieselbe Kette wie tierPose
    // (Schritt 3: Abspreizen, ebene Zwei-Knochen-IK, die Sohle auf der Linie zur Hüfte) jedes GEHALTENEN Beins neu, am Ziel der
    // letzten Auswertung in der Welt, im Raum des Rumpfs, wie er JETZT steht (der Leib zog weiter, der Rumpf gleitet).
    // Kosten: je stehendem Bein eine Matrix-Inverse je Leib, zwei atan2, ein acos, eine Quaternion.
    function tierFussHalten(group, tb) {
        var g = tb && tb._gang,
            H = g && g.halt,
            T = tb && tb.teile;
        if (!H || !(g.S > 0) || !T || !T.wolf) return 0;
        var dx = group.position.x - H.lage[0],
            dy = group.position.y - H.lage[1],
            dz = group.position.z - H.lage[2];
        if (dx * dx + dy * dy + dz * dz < 1e-8) return 0;
        var w = H.w;
        if (!w) {
            var V3 = group.position.constructor;
            w = H.w = {
                R: new T.wolf.matrixWorld.constructor(),
                v: new V3(),
                n: new V3(),
                auf: new V3(),
                x: new V3(1, 0, 0),
                qA: new group.quaternion.constructor(),
                qN: new group.quaternion.constructor(),
                e: new group.rotation.constructor(),
            };
        }
        T.wolf.updateWorldMatrix(true, false);
        w.R.copy(T.wolf.matrixWorld).invert();
        var k = H.k || 1,
            skala = group.scale.x || 1,
            n = 0;
        var ketten = [
            [T.legFL, T.flU, T.flL, T.flP],
            [T.legFR, T.frU, T.frL, T.frP],
            [T.legHL, T.hlT, T.hlC, T.hlP],
            [T.legHR, T.hrT, T.hrC, T.hrP],
        ];
        for (var i = 0; i < 4; i++) {
            var hb = H.bein[i],
                K = ketten[i],
                B = tb.bein[i];
            if (!hb[6] || !K[0] || !K[2]) continue;
            w.v.set(hb[0], hb[1], hb[2]).applyMatrix4(w.R).multiplyScalar(k);
            w.n.set(hb[3], hb[4], hb[5]).transformDirection(w.R);
            var lx = w.v.x - B.p0[0] * skala,
                ly = w.v.y - B.p0[1] * skala;
            var ab = Math.atan2(lx, -ly);
            var ty = -Math.hypot(lx, ly),
                tz = w.v.z - B.p0[2] * skala;
            var ay = B.a[0] * skala,
                az = B.a[1] * skala,
                by = B.b[0] * skala,
                bz = B.b[1] * skala;
            var la = Math.hypot(ay, az),
                lb = Math.hypot(by, bz);
            var dK = Math.min(la + lb - 1e-4, Math.max(Math.abs(la - lb) + 1e-4, Math.hypot(ty, tz)));
            var gam = Math.acos(Math.max(-1, Math.min(1, (dK * dK - la * la - lb * lb) / (2 * la * lb))));
            var thK = (B.phi0 < 0 ? -gam : gam) - B.phi0;
            var cK = Math.cos(thK),
                sK = Math.sin(thK);
            var thH = Math.atan2(tz, ty) - Math.atan2(az + (by * sK + bz * cK), ay + (by * cK - bz * sK));
            thH -= 2 * Math.PI * Math.round(thH / (2 * Math.PI));
            K[0].rotation.order = "ZXY";
            K[0].rotation.z = ab;
            K[0].rotation.x = thH;
            K[2].rotation.x = thK;
            // die Sohle auf der Linie zur Hüfte, wie tierPose sie legt (die Glieder darüber tragen die Pfote als Rz(ab)·Rx(Σ))
            if (K[3]) {
                w.qA.setFromEuler(w.e.set(thH + (K[1] ? K[1].rotation.x : 0) + thK, 0, ab, "ZXY"));
                w.qN.setFromUnitVectors(w.auf.set(-Math.sin(ab), Math.cos(ab), 0), w.n).multiply(w.qA);
                w.qN.premultiply(w.qA.invert());
                K[3].quaternion.setFromAxisAngle(w.x, -(thH + thK)).premultiply(w.qN);
            }
            n++;
        }
        return n;
    }
    function tierPose(W, group, tb, t, walkPhase, moving, P, zust) {
        var core = root.__tetrapodaCore;
        var M3 = W.M3;
        var tmp = W.tmp || (W.tmp = {});
        var T = tb.teile;
        var nowS = W.nowS();
        // DAS GEWEIH IM JAHR (GEWEIH): die Stangen wachsen im Bast und fallen im Spätwinter — die Phase der EINEN Jahres-Uhr der Welt
        // (`W.jahr`, stamm `state.seasonPhase`); ohne sie das Geweih des Gusses. Ein abgeworfenes Gelenk steht bei 1e-4, nie 0
        // (die Normalen-Matrix des starren Teils bleibt invertierbar).
        if (T.geweih) {
            var gJ = geweihImJahr(W.jahr ? W.jahr() : null);
            T.geweih.scale.setScalar(Math.max(1e-4, gJ.laenge));
            if (T.bast) T.bast.scale.setScalar(gJ.bast ? 1 : 1e-4);
        }
        // Verhaltens-AKTION als transienter Profil-Overlay (VERHALTEN.aktionen, der Wirt stempelt ud._verhaltenAktion):
        // profil-Felder überlagern P, die Sonder-Kanäle dreh/kopfSweep/rollAmp/rollRate wirken an Rumpf/Kopf.
        // Abgelaufene Aktion fällt HIER (EIN Verfalls-Ort für beide Leser).
        var VA = group.userData && group.userData._verhaltenAktion;
        if (VA) {
            // (ein Biss, der noch nicht geschnappt hat, fällt erst im Schnappen — die Landung trägt den Kopf: _kreaturBissTakt)
            if ((nowS >= VA.bis && !VA.biss) || !VA.def) {
                group.userData._verhaltenAktion = null;
                VA = null;
            } else if (VA.def.profil) {
                if (!VA._P || VA._Pbase !== P) {
                    VA._P = Object.assign({}, P, VA.def.profil);
                    VA._Pbase = P;
                }
                P = VA._P;
            }
        }
        // AUSKLINGE-SAUM: vor der Stufen-Grenze (`ab` × Größe) schreibt der Wirt ud._animFade (1→0); Schritt/Sway/
        // Schwanz/Kopf klingen in die Stand-Pose aus, damit der Stufen-Schalter (`_gelenkStufe`) eine STEHENDE Gestalt
        // trifft. Aufrufer ohne _animFade → fadeMul 1.
        var fade = group.userData._animFade;
        var fadeMul = fade !== undefined && fade < 1 ? (fade > 0 ? fade : 0) : 1;
        // DIE FUSSFOLGE AUS DEM TEMPO (Meisterkarte Tiere H3, GANG_FOLGE): der Gang trägt das Muster, das das Gang-Gesetz
        // zum Tempo wählt (gs.folge, unten — Schritt lateral, Trab, Galopp nach der Froude-Zahl; im Wasser die Paddel-Folge)
        // und das Netz zieht die Beine hinein (cpgStep mit folge). Gesetzt wird es beim ersten Takt (der walkPhase-Versatz
        // desynchronisiert die Kreaturen); der Takt des Leibs liest es am Gang (g.off).
        var g = tb._gang || (tb._gang = { ph: [0, 0, 0, 0], lastT: t });
        // dtWeg = die echte Uhr-Spanne seit der letzten Auswertung (die Raten-Leiter wertet ferne Wesen nur jeden 2./4.
        // Takt aus) — der Weg teilt sich durch sie, nie durch den gedeckelten Animations-Schritt. Der TAKT rückt um
        // dieselbe Spanne vor (dtTakt, in Schritten ≤ 0,1 s — die Kopplung bleibt stabil; eine Pause über 1 s ist kein
        // Gang): mit dem gedeckelten Schritt blieb die Phase bei 30 fps und Raten-Leiter 1/4 25 % hinter dem Weg.
        var dtWeg = t - g.lastT;
        var dt = Math.max(0, Math.min(0.1, dtWeg));
        var dtTakt = Math.max(0, Math.min(1, dtWeg));
        g.lastT = t;
        // DAS GANG-GESETZ (Welle 5, gangSchritt): Takt und Hüft-Auslenkung folgen dem WEG des Leibs — die Geschwindigkeit
        // misst der Chokepoint selbst (Lage-Änderung je Uhr-Schritt, geglättet; jeder Halter — Welt, Peer, Werkstatt,
        // Labor — läuft durch ihn), die Bein-Länge trägt der Guss (tb.beinL × Körpergröße). Ein SPRUNG der Lage ist kein
        // Lauf (`lageTempo`): die Pfoten setzen am neuen Ort (gate:koerper-stand K5).
        var lage = group.position;
        var vLage;
        if (dtWeg > 0 && Number.isFinite(g.lageX)) {
            vLage = core.lageTempo(lage.x - g.lageX, lage.z - g.lageZ, dtWeg);
            if (vLage === null) g.fuss = null;
        }
        g.lageX = lage.x;
        g.lageZ = lage.z;
        var skala = group.scale.x || 1;
        var gs = core.gangWahl(g, vLage, dt, moving, tb.beinL * skala, W.zeile());
        // die Länge des Schwungs im Takt (rad): der Stand füllt den Tastgrad des Gesetzes (im Galopp kürzer, gs.tast)
        var sw = 2 * Math.PI * (1 - gs.tast);
        var folge = zust === "schwimmen" ? core.GANG_FOLGE.paddeln : gs.folge;
        if (!Array.isArray(folge) || folge.length !== 4) return W.bruch("tetrapoda:GANG_FOLGE");
        if (!g.off) for (var pi0 = 0; pi0 < 4; pi0++) g.ph[pi0] = walkPhase + folge[pi0];
        g.off = folge;
        g.omega = gs.omega; // der Takt des Gangs — die Raten-Leiter tastet ihn nie gröber als ein Viertel ab
        var st = gs.S * fadeMul;
        // was ein Fenster vom Gang zeigt (das Labor, die Matrix-Tafel): der Fußweg dieses Takts und der Tastgrad
        g.S = st;
        g.tast = gs.tast;
        // der Stand trägt seine Phase im Takt des Gesetzes (H1: keine Wanduhr — die Unruhe des Stands ist ein Oberton von ihr)
        var freq = st > 0 ? gs.omega : HALTUNG_GESETZ.standFreq;
        var HG = HALTUNG_GESETZ;
        var rh = HG.gang[gs.art] || HG.gang.stand;
        var phAlt = g.ph.slice();
        if (dtTakt > 0) {
            // der Schritt des Netzes trägt seinen Zug (GANG_FOLGE.kopplung × Takt, vier Beine): höchstens 1/(4·kopplung·Takt)
            var nT = Math.ceil(dtTakt / Math.min(0.1, 1 / (4 * core.GANG_FOLGE.kopplung * Math.max(1e-6, freq))));
            for (var kT = 0; kT < nT; kT++) core.cpgStep(g.ph, freq, dtTakt / nT, folge);
        }
        // DER LEIB WIEGT SICH IM SCHRITT, NIE IM STAND (Welle LF, die Pfoten-IK): Wiegen (sway) und Federn (bob) sind die
        // Gewichts-Verlagerung von Tritt zu Tritt — ihr Anteil folgt dem Schritt des Gang-Gesetzes (eingeblendet in ~0,25 s).
        g.schritt = (g.schritt || 0) + ((st > 0.002 ? 1 : 0) - (g.schritt || 0)) * (dt > 0 ? 1 - Math.exp(-4 * dt) : 1);
        // DER TAKT DES LEIBS (K07): der Kreis-Mittelwert der vier Bein-Phasen, je um ihren Versatz im Muster (im doppelten
        // Takt: Wiegen und Federn schwingen je Tritt); ein Bein, das an der Grenze seiner Kette abhebt, schüttelt den Rumpf
        // nicht. Der Versatz ist das Muster, mit dem die Beine gesetzt wurden (g.off).
        var offL = g.off;
        var cL = 0,
            sL = 0;
        for (var kL = 0; kL < 4; kL++) {
            cL += Math.cos(2 * (g.ph[kL] - offL[kL]));
            sL += Math.sin(2 * (g.ph[kL] - offL[kL]));
        }
        // DER TAKT ZIEHT NACH (der Wechsel der Gangart): das Muster springt auf die neue Folge, die Beine folgen in etwa
        // einem Schritt — der Takt des Leibs läuft mit dem doppelten Takt der Beine weiter und zieht den Rest binnen eines
        // Schritts nach (sprang er mit, ruckte der Rumpf: Roll je Takt bis 2,9 × des ruhigen Gangs)
        var takt2Roh = Math.atan2(sL, cL) + 2 * offL[0];
        if (!Number.isFinite(g.leib)) g.leib = takt2Roh;
        else {
            var vor0 = g.leib + 2 * freq * dtTakt;
            var dL = takt2Roh - vor0;
            g.leib =
                vor0 + (dL - 2 * Math.PI * Math.round(dL / (2 * Math.PI))) * (1 - Math.exp((-freq * dtTakt) / Math.PI));
        }
        var takt2 = g.leib;
        var roll = Math.sin(takt2) * rh.sway * fadeMul * g.schritt;
        // die Sonder-Kanäle der Aktion: Schüttel-Rolle, Ganzkörper-Drehung (linear über die Dauer — endet bei dreh=2π
        // nahtlos), Kopf-Pendel (Scan). Ohne Aktion alles 0.
        var drehY = 0;
        var sweepY = 0;
        if (VA && VA.def) {
            var d = VA.def;
            // der Fortschritt der Aktion trägt ihre Sonder-Kanäle (H1: keine Wanduhr) — Schütteln und Pendel beginnen bei 0
            var frac = Math.max(0, Math.min(1, (nowS - VA.start) / Math.max(0.001, VA.bis - VA.start)));
            if (Number.isFinite(d.rollAmp))
                roll += Math.sin((nowS - VA.start) * (d.rollRate || 10)) * Math.sin(Math.PI * frac) * d.rollAmp * fadeMul;
            if (Number.isFinite(d.dreh)) drehY = d.dreh * frac;
            if (Number.isFinite(d.kopfSweep)) sweepY = Math.sin(2 * Math.PI * frac) * d.kopfSweep;
        }
        // DIE HALTUNG DES BISSES (Welle LF kampf, Posten 5): im Ansprung neigen sich Rumpf und Kopf auf den Leib des Ziels
        // (VA.rumpfZiel · VA.kopfZiel, _kreaturBissKopf) — mit der Folge-Rate der Glieder (ihr Boden 18/s, legA); endet der
        // Ansprung, löst sich die Haltung ebenso.
        // DER STAND DER HALTUNG wohnt am Baum (tb._halt, H1), nie am Gang: ein neu angesetzter Gang (Satz, Sprung der Lage)
        // springt die Haltung nicht; nur die Ruhe der Gestalt (stamm _tierBaumNeutralStance) setzt sie mit der Pose auf 0
        var H = tb._halt;
        if (!H) {
            H = tb._halt = {};
            var hks = ["rumpf", "hals", "kopf", "kopfY", "ohr", "bissRumpf", "bissKopf"];
            for (var hk = 0; hk < hks.length; hk++) H[hks[hk]] = { x: 0, v: 0 };
        }
        {
            var BZ = VA && VA.bissAkt ? VA : null;
            var haltA = dt > 0 ? 1 - Math.exp(-18 * dt) : 1;
            H.bissRumpf.x += (((BZ && BZ.rumpfZiel) || 0) - H.bissRumpf.x) * haltA;
            H.bissKopf.x += (((BZ && BZ.kopfZiel) || 0) - H.bissKopf.x) * haltA;
            g.bissRumpf = H.bissRumpf.x;
            g.bissKopf = H.bissKopf.x;
        }
        // DIE KANÄLE DER HALTUNG (H1): Rumpf, Hals, Kopf (Nicken und Wenden), Ohr folgen ihrem Ziel kritisch gedämpft
        var Lm = Math.max(0.05, (tb.beinL || 0.5) * skala);
        var wH = HG.folge * Math.sqrt(core.GANG_GESETZ.g / Lm);
        var boden = !!(VA && HG.boden.indexOf(VA.name) >= 0 && T.neckRoot && T.headGroup);
        var halsZiel = 0;
        if (boden) {
            // der Hals senkt die Kopf-Mitte auf kopfBoden × L über den Grund: der Winkel aus der Ruhe des Kopfs im Hals (seine
            // Lage im Raum der Wurzel) und der Höhe der Wurzel über dem Boden des Wirts
            T.neckRoot.updateWorldMatrix(true, false);
            var nE = T.neckRoot.matrixWorld.elements;
            var sW = Math.hypot(nE[0], nE[1], nE[2]);
            var kp0 = T.headGroup.position;
            var dK = Math.hypot(kp0.y, kp0.z) * sW;
            var hW = nE[13] - W.boden(group, nE[12], nE[14]);
            var sinZ = (HG.kopfBoden * Lm - hW) / Math.max(1e-6, dK);
            halsZiel = Math.atan2(kp0.y, kp0.z) - Math.asin(sinZ > 1 ? 1 : sinZ < -1 ? -1 : sinZ);
        }
        var rumpfX = haltungFolge(H.rumpf, Number(P.bodyX) || 0, wH, dt);
        var halsX = haltungFolge(H.hals, halsZiel, wH, dt);
        // der Kopf trägt die Neigung der Stimmung gegen den Hals (im Grasen die Nase ins Gras: headX ist die Neigung im Raum)
        var kopfX = haltungFolge(H.kopf, (Number(P.headX) || 0) - halsZiel, wH, dt);
        var kopfY = haltungFolge(H.kopfY, (Number(P.headY) || 0) + sweepY, wH, dt);
        var ohrZ = haltungFolge(H.ohr, Number(P.ear) || 0, wH, dt);
        // die Haltung RUHT erst an ihrem Ziel (Rumpf, Hals, Kopf): die Raten-Leiter friert einen stehenden Leib erst dann ein
        // (stamm updateCreatures) — vorher fror sie ihn in der Pose, die er vor dem Grasen trug, und der Hals blieb oben
        tb._haltRuht =
            Math.abs(H.rumpf.x - (Number(P.bodyX) || 0)) + Math.abs(H.hals.x - halsZiel) + Math.abs(kopfX - ((Number(P.headX) || 0) - halsZiel)) < 0.01 && // prettier-ignore
            Math.abs(H.rumpf.v) + Math.abs(H.hals.v) + Math.abs(H.kopf.v) < 0.05;
        // der Ausklinge-Saum (fadeMul) nimmt nur den Rhythmus (Federn, Wiegen, Nicken, Schwanz); die Haltung bleibt — der
        // Stufen-Schalter trifft eine stehende Gestalt in ihrer Haltung, die Ruhe dahinter hält sie (stamm
        // _tierBaumNeutralStance mit haltHalten): ein äsender Hirsch an der Grenze senkt den Kopf wie der nahe
        if (T.wolf) {
            T.wolf.rotation.z = roll;
            // die Rumpf-Neigung der Haltung (hunt duckt, playbow verbeugt) und das Federn der Gangart; der Hang-Pitch lebt
            // getrennt am Kreatur-ROOT (creature.rotation.x)
            T.wolf.rotation.x = rumpfX + Math.sin(takt2) * rh.bob * fadeMul * g.schritt + g.bissRumpf;
            T.wolf.rotation.y = drehY;
        }
        // die Kanäle aus dem MOTION-Preset: tension → Stand-Unruhe + Rumpf-Plant-Pitch; kpMul → einpolige Bein-Näherung.
        // Fehlend → 1.0 (idle).
        var tension = Number.isFinite(Number(P.tension)) ? Number(P.tension) : 1.0;
        var kpMul = Number.isFinite(Number(P.kpMul)) ? Number(P.kpMul) : 1.0;
        if (!g.prevSt) g.prevSt = [0, 0, 0, 0];
        if (!Number.isFinite(g.plantX)) g.plantX = 0;
        if (dt > 0) g.plantX *= Math.exp(-14 * dt);
        if (st > 0.002) {
            for (var pi1 = 0; pi1 < 4; pi1++) {
                var ns = Math.max(0, -Math.sin(g.ph[pi1]));
                if (g.prevSt[pi1] < 0.05 && ns > 0.15) g.plantX -= 0.012 * tension;
                g.prevSt[pi1] = ns;
            }
        } else {
            for (var pi2 = 0; pi2 < 4; pi2++) g.prevSt[pi2] = Math.max(0, -Math.sin(g.ph[pi2]));
        }
        if (T.wolf) T.wolf.rotation.x += g.plantX * fadeMul;
        // die Ohren: earL.z = +ear, earR.z = −ear (MOTION.ear)
        var ear = ohrZ;
        if (T.earL) T.earL.rotation.z = ear;
        if (T.earR) T.earR.rotation.z = -ear;
        var ketten = [
            [T.legFL, T.flU, T.flL, T.flP],
            [T.legFR, T.frU, T.frL, T.frP],
            [T.legHL, T.hlT, T.hlC, T.hlP],
            [T.legHR, T.hrT, T.hrC, T.hrP],
        ];
        var seiten = [-1, 1, -1, 1];
        // kpMul: einpolige Ziel-Näherung (höher → knackiger). State an tb._gang; NeutralStance nullt den Gang.
        if (!g.legCur)
            g.legCur = [
                [0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0],
            ];
        // die Glieder folgen ihrem Ziel im Gang ohne Nachlauf (die Ziele sind stetig: der Schwung kam mit dem alten Faktor
        // 2,5 um bis zu 5 cm hinter seinem Ziel auf und strich dabei über den Boden)
        var legA = dt > 0 ? 1 - Math.exp(-Math.max(18, 55 * kpMul) * (st > 0 ? 6 : 1) * dt) : 1;
        // DIE PFOTE STEHT AUF DEM BODEN UNTER IHR, DAS BEIN IM LOT (Welle LF, Leben-Schau 07.10.: am Querhang standen die
        // Beine 20–31° aus dem Lot). Drei Schritte je Takt: das Fuß-Ziel in der WELT (Schritt 1, mit dem Halt des stehenden
        // Fußes), die Senke des Rumpfs auf die Reichweite der Beine (Schritt 2), die Pfote auf ihr Ziel per Abspreizen und
        // ebener Zwei-Knochen-IK im Rumpf-Raum (Schritt 3). Der Boden unter der Pfote ist W.boden (die Welt: der Stand-Leser
        // der Sicht um den Träger des Leibs; wer schwimmt oder springt, hält die Pfote an seiner Ebene; das Labor: sein Boden).
        var GG = core.GANG_GESETZ;
        var LANDUNG = 0.85; // der Anteil seines Wegs, ab dem ein sinkender Fuß den Punkt hält, an dem er aufsetzt
        var fLab = tb.f || 1;
        var vZiel = tmp.gangV || (tmp.gangV = new M3.Vector3());
        var vHuefte = tmp.gangH || (tmp.gangH = new M3.Vector3());
        // der Rumpf in seiner Ruhe-Lage (die Senke dieses Takts folgt aus den Zielen, Schritt 2)
        var ruhe = T.wolf ? tb._rumpfRuhe || (tb._rumpfRuhe = T.wolf.position.clone()) : null;
        if (T.wolf) {
            T.wolf.position.copy(ruhe);
            T.wolf.updateWorldMatrix(true, false);
        }
        // die Hüften im Leib (Gruppen-Raum) in der RUHE des Rumpfs, einmal je Tier: das Federn und Wiegen des Rumpfs dreht
        // die Hüfte um seinen Drehpunkt — folgte das Fuß-Ziel ihm, glitte der Fuß im Stand mit
        if (!tb._huefteLeib && T.wolf && T.wolf.parent) {
            var Mh = new M3.Matrix4().copy(group.matrixWorld).invert();
            Mh.multiply(T.wolf.parent.matrixWorld).multiply(
                new M3.Matrix4().compose(T.wolf.position, new M3.Quaternion(), T.wolf.scale)
            );
            tb._huefteLeib = tb.bein.map(function (B) {
                return new M3.Vector3(B.p0[0] / fLab, B.p0[1] / fLab, B.p0[2] / fLab).applyMatrix4(Mh);
            });
        }
        var gier = group.rotation.y || 0;
        var vorX = Math.sin(gier),
            vorZ = Math.cos(gier);
        var stand = st < 0.002;
        var fl = g.fuss || (g.fuss = [{ an: false }, { an: false }, { an: false }, { an: false }]);
        var ziele =
            g.ziele ||
            (g.ziele = [
                [0, 0, 0, 0],
                [0, 0, 0, 0],
                [0, 0, 0, 0],
                [0, 0, 0, 0],
            ]);
        var glied = function (B) {
            return (Math.hypot(B.a[0], B.a[1]) + Math.hypot(B.b[0], B.b[1])) * skala;
        };
        // wo die Pfote JETZT steht: ihre Sohle (das Ende des Pfoten-Glieds c — der Punkt, den die IK auf den Boden stellt;
        // das Gelenk darüber liegt am Hang um |c|·sin(Neigung) längs der Normale des Bodens versetzt)
        var pfoteHier = function (K, L, fx, fz, BM) {
            if (K[3] && g.legInit) {
                K[3].updateWorldMatrix(true, false);
                vZiel.set(0, BM.c[0] / fLab, BM.c[1] / fLab).applyMatrix4(K[3].matrixWorld);
                L.x = vZiel.x;
                L.z = vZiel.z;
            } else {
                L.x = fx;
                L.z = fz;
            }
            L.an = true;
        };
        // SCHRITT 1 — DAS FUSS-ZIEL IN DER WELT je Bein: unter der Hüfte in der Ruhe des Rumpfs (die Lage des Leibs mit
        // Gier, Nick und Wank — ohne sein Federn und Wiegen), längs der Blickrichtung um die Ruhe-Lage und den Schritt des
        // Gang-Gesetzes versetzt, auf dem Boden dort. Ein Fuß, der steht, GLEITET NIE: im Stand des Beins beim Gehen (Phase
        // π … 2π) bleibt er, wo er aufsetzte; er hebt erst im frühen Schwung ab und führt vom Abhebe-Punkt auf das Ziel des
        // Gesetzes. Ein STEHENDES Tier lässt die Pfoten, wo sie stehen. Wo eine stehende Pfote fern ihrer Lage ist — im
        // Stand fern dem Lot, im Gehen von der Hüfte nicht mehr erreichbar —, TRITT sie dorthin: gehoben, in einer
        // Viertel-Sekunde, eine nach der anderen.
        var tritt = false;
        for (var i0 = 0; i0 < 4; i0++) if (fl[i0].tritt >= 0) tritt = true;
        for (var i = 0; i < 4; i++) {
            var ph = g.ph[i];
            var K = ketten[i];
            var BM = tb.bein[i];
            var L = fl[i];
            // der Fußweg dieses Beins folgt SEINER Phasen-Rate (die Kopplung beschleunigt/bremst einzelne Beine): im Stand
            // wandert der Fuß mit genau der Geschwindigkeit des Leibs zurück
            var rate = dtTakt > 0 ? (g.ph[i] - phAlt[i]) / dtTakt : freq;
            var F = stand ? null : core.gangFuss(ph, st * (freq / Math.max(0.25 * freq, rate)), gs.tast);
            var hub = F ? F.hub : 0;
            if (tb._huefteLeib) vHuefte.copy(tb._huefteLeib[i]).applyMatrix4(group.matrixWorld);
            else vHuefte.copy(group.position);
            var vor = BM.zr * skala + (F ? F.dz : 0);
            var fx = vHuefte.x + vorX * vor,
                fz = vHuefte.z + vorZ * vor;
            var u = ((ph % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
            var imStand = stand || u >= sw;
            // der WELTFESTE ANKER (K07): ein gehender Fuß setzt auf, wo das Gesetz ihn hinstellt — sein Ziel am Ende des
            // Schwungs ist in der Welt stetig. Ein stehendes Tier lässt die Pfote, wo sie steht.
            if (imStand && !L.an && !(L.tritt >= 0)) {
                if (stand || !g.legInit) pfoteHier(K, L, fx, fz, BM);
                else {
                    // die Pfote setzt, wo die Landung in der Welt stand (unten), sonst auf das Ziel des Gesetzes
                    L.x = L.land ? L.lx : fx;
                    L.z = L.land ? L.lz : fz;
                    L.an = true;
                }
                L.land = false;
            }
            if (imStand && L.an && !(L.tritt >= 0) && !tritt) {
                var fern = stand
                    ? Math.hypot(fx - L.x, fz - L.z) > 0.15 * BM.h * skala
                    : Math.hypot(vHuefte.x - L.x, vHuefte.z - L.z) > glied(BM) - BM.c[0] * skala;
                if (fern) {
                    L.tritt = 0;
                    L.ax = L.x;
                    L.az = L.z;
                    tritt = true;
                }
            }
            // der freie Fuß (Tritt oder Schwung) und ob er schon sinkt (DIE LANDUNG, unten)
            var frei = true,
                sinkt = false;
            if (L.tritt >= 0) {
                L.tritt = Math.min(1, L.tritt + dt / 0.25);
                var wT = L.tritt * L.tritt * (3 - 2 * L.tritt);
                fx = L.ax + (fx - L.ax) * wT;
                fz = L.az + (fz - L.az) * wT;
                hub = Math.pow(Math.sin(Math.PI * L.tritt), GG.hubForm);
                sinkt = L.tritt >= LANDUNG;
            } else if (imStand) {
                frei = false;
                fx = L.x;
                fz = L.z;
            } else {
                if (L.an && u < 0.7 * sw) {
                    L.ax = L.x;
                    L.az = L.z;
                    L.au = u;
                    L.an = false;
                }
                if (L.an) {
                    // der Gang beginnt spät im Schwung: der Fuß bleibt stehen bis zum nächsten
                    fx = L.x;
                    fz = L.z;
                    hub = 0;
                } else if (Number.isFinite(L.ax)) {
                    var w0 = Math.max(0, Math.min(1, (u - L.au) / Math.max(0.2 * sw, 0.8 * sw - L.au)));
                    var wS = w0 * w0 * (3 - 2 * w0);
                    fx = L.ax + (fx - L.ax) * wS;
                    fz = L.az + (fz - L.az) * wS;
                }
                sinkt = !L.an && u >= LANDUNG * sw;
            }
            // DIE LANDUNG STEHT IN DER WELT (K07) — EIN Halt für jeden sinkenden Fuß: ab LANDUNG seines Wegs (der Schwung ab
            // 0,85 π, der Tritt ab 0,85 seiner Viertel-Sekunde) hält die Pfote den Punkt, an dem sie aufsetzt.
            if (sinkt) {
                if (!L.land) {
                    L.land = true;
                    L.lx = fx;
                    L.lz = fz;
                }
                fx = L.lx;
                fz = L.lz;
            } else if (frei) L.land = false;
            if (L.tritt >= 0) {
                L.x = fx;
                L.z = fz;
                L.an = true;
                if (L.tritt >= 1) {
                    L.tritt = -1;
                    L.land = false;
                }
            }
            var Z = ziele[i];
            Z[0] = fx;
            Z[1] = W.boden(group, fx, fz);
            Z[2] = fz;
            Z[3] = hub;
            // DIE SOHLE AM HANG (Gelände H5, das Gesetz des Menschen-Fußes): Z[4..6] = die Normale des Bodens unter dem Ziel
            // aus W.kipp — die Pfote legt ihre Sohle darauf, ihr Gelenk steht um c längs dieser Normale über ihr.
            var kp = W.kipp(fx, fz, gier, Z[1], group);
            var tl = Math.tan(kp.laengs),
                tq = Math.tan(kp.quer);
            var nl = Math.sqrt(1 + tl * tl + tq * tq);
            Z[4] = -(tl * vorX + tq * vorZ) / nl;
            Z[5] = 1 / nl;
            Z[6] = (tq * vorX - tl * vorZ) / nl;
        }
        // SCHRITT 2 — DIE SENKE (die Reichweite der Beine): der Rumpf senkt sich LOTRECHT (die Hüften sinken auf ihr Lot,
        // die Fuß-Ziele bleiben), bis jede Pfote ihren Boden erreicht: je Bein die Sohle höchstens
        // √(Kette² − seitlich² − Schritt-Ende²) unter der Hüfte; gedeckelt auf ein Drittel der Hüft-Höhe (ein Rumpf kriecht
        // nicht). DIE KETTE IST DAS GANZE BEIN (Hüfte → Gelenk → Pfoten-Gelenk → Sohle, glied + c): der Fuß dreht im Stand um
        // die Sohle, die auf dem Boden steht (das umgekehrte Pendel des Gangs, Cavagna 1977; der Huf rollt über die Zehe) —
        // vorher stand das Pfoten-Glied c starr längs der Normale und nur glied trug den Schritt: dem Hirsch fehlten 28 % seines
        // Beins, der Rumpf saß im Trab und Galopp an der Decke der Senke (h/3), die Beine standen 42–64° aus dem Lot
        // (Probe herde-bild, N2: Senke je Hüft-Höhe, Bein-Winkel).
        var senke = 0;
        var vHw = tmp.gangHW || (tmp.gangHW = new M3.Vector3());
        if (T.wolf) {
            for (var i2 = 0; i2 < 4; i2++) {
                var B2 = tb.bein[i2],
                    Z2 = ziele[i2];
                // NUR DER STEHENDE FUSS TRÄGT DEN RUMPF MIT SEINER LAGE (wie das Becken des Gesetzes, gangBecken): ein Fuß im
                // Schwung oder im Tritt ist in der Luft — sein Ziel lag am Abheben bis 1,1 m hinter der Hüfte (Galopp 9 m/s), und
                // er zog den Rumpf an die Decke der Senke (h/3). Er zählt nur mit dem Fußweg des Gesetzes (zr + S/2, das Ende
                // seines nächsten Stands): so steht der Rumpf schon tief genug, wenn er aufsetzt.
                var steht2 = fl[i2].an && !(fl[i2].tritt >= 0);
                vHw.set(B2.p0[0] / fLab, B2.p0[1] / fLab, B2.p0[2] / fLab);
                vHw.applyMatrix4(T.wolf.matrixWorld);
                var dx2 = Z2[0] - vHw.x,
                    dz2 = Z2[2] - vHw.z;
                var quer = dx2 * vorZ - dz2 * vorX;
                var weit = Math.max(steht2 ? Math.abs(dx2 * vorX + dz2 * vorZ) : 0, Math.abs(B2.zr) * skala + st / 2);
                if (!steht2) quer = 0;
                // die Reichweite der Kette Hüfte → Sohle, das Pfoten-Glied auf der Halbierenden (SCHRITT 3): bei der Neigung θ
                // der Linie D = c·cos(θ/2) + √(Glied² − c²·sin²(θ/2)), θ aus D selbst (zwei Schritte genügen)
                var gl2 = glied(B2),
                    c2 = Math.hypot(B2.c[0], B2.c[1]) * skala,
                    hor2 = Math.hypot(weit, quer),
                    lg = gl2 + c2;
                for (var it2 = 0; it2 < 2; it2++) {
                    var hw2 = Math.asin(Math.min(1, hor2 / lg)) / 2;
                    lg = c2 * Math.cos(hw2) + Math.sqrt(Math.max(0, gl2 * gl2 - c2 * c2 * Math.sin(hw2) * Math.sin(hw2)));
                }
                lg *= 0.98;
                var ueber = vHw.y - Z2[1]; // die Hüfte über der Sohle auf dem Boden
                var noetig = ueber - Math.sqrt(Math.max(0, lg * lg - quer * quer - weit * weit));
                if (noetig > senke) senke = Math.min(noetig, (B2.h * skala) / 3);
            }
        }
        g.senke = (g.senke || 0) + (senke - (g.senke || 0)) * (dt > 0 ? 1 - Math.exp(-6 * dt) : 1);
        if (T.wolf && T.wolf.parent) {
            // das Lot im Raum des Rumpf-Halters: die Senke wirkt längs der Welt-Senkrechten, nie längs des geneigten Leibs
            var Pinv = (tmp.gangM || (tmp.gangM = new M3.Matrix4())).copy(T.wolf.parent.matrixWorld).invert();
            var vA = vHw.copy(group.position).applyMatrix4(Pinv);
            var ax = vA.x,
                ay0 = vA.y,
                az0 = vA.z;
            vHw.copy(group.position);
            vHw.y -= g.senke;
            vHw.applyMatrix4(Pinv);
            T.wolf.position.set(ruhe.x + vHw.x - ax, ruhe.y + vHw.y - ay0, ruhe.z + vHw.z - az0);
            T.wolf.updateMatrix();
            T.wolf.matrixWorld.multiplyMatrices(T.wolf.parent.matrixWorld, T.wolf.matrix);
        }
        var Rinv = T.wolf ? (tmp.gangR || (tmp.gangR = new M3.Matrix4())).copy(T.wolf.matrixWorld).invert() : null;
        // SCHRITT 3 — DIE PFOTE AUF DEM ZIEL: in den Rumpf-Raum gerechnet (er neigt, rollt, federt) stellt die Hüfte das Bein
        // erst seitlich in die Ebene des Pfoten-Gelenks (Abspreizen um die Längs-Achse: der Leib rollt, das Bein bleibt im
        // Lot), dann die ebene Zwei-Knochen-IK; die Pfote legt ihre Sohle auf die Normale des Bodens (Z[4..6], unten).
        // Dieselbe IK trägt den Stand mit seiner Gewichts-Unruhe.
        var vN = tmp.sohleN || (tmp.sohleN = new M3.Vector3());
        var vZiel2 = tmp.sohleN2 || (tmp.sohleN2 = new M3.Vector3());
        var qA = tmp.sohleQA || (tmp.sohleQA = new M3.Quaternion());
        var qN = tmp.sohleQN || (tmp.sohleQN = new M3.Quaternion());
        var eA = tmp.sohleE || (tmp.sohleE = new M3.Euler());
        for (var i3 = 0; i3 < 4; i3++) {
            var K3 = ketten[i3];
            var BM3 = tb.bein[i3];
            var Z3 = ziele[i3];
            var hub3 = Z3[3];
            var p0x = BM3.p0[0] * skala,
                p0y = BM3.p0[1] * skala,
                p0z = BM3.p0[2] * skala;
            // das Pfoten-Glied c steht auf der HALBIERENDEN zwischen der Normale des Bodens und der Linie Sohle → Hüfte (die
            // Kette dreht um die Sohle, SCHRITT 2): im Lot ist das die Normale, unter dem gestreckten Bein kippt die Pfote um den
            // halben Winkel — ganz auf der Linie tauchte ihre Kante im Stand bis 0,058 m in den Grund (Probe herde-bild Hufe),
            // ganz auf der Normale fehlte dem Bein das Pfoten-Glied (der Rumpf an der Decke der Senke)
            vZiel.set(Z3[0], Z3[1] + hub3 * GG.hub * BM3.h * skala, Z3[2]);
            if (T.wolf) {
                vN.set(BM3.p0[0] / fLab, BM3.p0[1] / fLab, BM3.p0[2] / fLab).applyMatrix4(T.wolf.matrixWorld).sub(vZiel);
                if (!(vN.lengthSq() > 1e-8)) vN.set(Z3[4], Z3[5], Z3[6]);
                else vN.normalize().add(vZiel2.set(Z3[4], Z3[5], Z3[6])).normalize();
                // die gekippte Pfote steht auf ihrem Profil (tierBeinMass e): längs die Zehe (die Pfote hinter dem Lot, sie rollt
                // über sie) oder der Ballen (vor dem Lot), quer der Rand — die Sohle hebt sich um das, was der tiefste Punkt des
                // Profils taucht (dz·sin − dh·cos). Ohne sie tauchte die Kante in den Grund (K8 huf, der Bär an +4σ: p95 4,2 cm
                // auf der Wiese, 6,0 cm am Hang); mit der äußersten Kante allein schwebte er (Median +2,0 cm)
                if (BM3.e) {
                    var kL = (vN.x - Z3[4]) * vorX + (vN.z - Z3[6]) * vorZ,
                        kQ = Math.abs((vN.x - Z3[4]) * vorZ - (vN.z - Z3[6]) * vorX),
                        kC = Math.sqrt(Math.max(0, 1 - kL * kL - kQ * kQ)),
                        hebL = 0,
                        hebQ = 0;
                    for (var iE = 0; iE < BM3.e.l.length; iE += 2)
                        hebL = Math.max(hebL, BM3.e.l[iE] * kL - BM3.e.l[iE + 1] * kC);
                    for (iE = 0; iE < BM3.e.q.length; iE += 2)
                        hebQ = Math.max(hebQ, BM3.e.q[iE] * kQ - BM3.e.q[iE + 1] * kC);
                    vZiel.y += (hebL + hebQ) * skala;
                }
            } else vN.set(Z3[4], Z3[5], Z3[6]);
            vZiel.addScaledVector(vN, Math.hypot(BM3.c[0], BM3.c[1]) * skala);
            var wX = vZiel.x,
                wY = vZiel.y,
                wZ = vZiel.z,
                nX = vN.x,
                nY = vN.y,
                nZ = vN.z;
            if (Rinv) {
                vZiel.applyMatrix4(Rinv).multiplyScalar(fLab * skala);
                vN.transformDirection(Rinv);
            }
            // das Abspreizen: die Hüfte dreht die Bein-Ebene um die Längs-Achse durch das Pfoten-Gelenk
            var lx = vZiel.x - p0x,
                ly = vZiel.y - p0y;
            var ab = Math.atan2(lx, -ly);
            var ty = -Math.hypot(lx, ly),
                tz = vZiel.z - p0z;
            var z0, z1, z2, z3;
            {
                var ay = BM3.a[0] * skala,
                    az = BM3.a[1] * skala,
                    by = BM3.b[0] * skala,
                    bz = BM3.b[1] * skala;
                var la = Math.hypot(ay, az),
                    lb = Math.hypot(by, bz);
                var dZiel = Math.hypot(ty, tz);
                // DIE GRENZE DES BEINS (K07, die hintere Extremlage): ein gehaltener Fuß — im Stand oder spät im Schwung
                // wartend —, den die Kette nicht mehr erreicht, hebt ab: sein Schwung beginnt im nächsten Takt (die Phase
                // springt auf den Schwung-Anfang, die Kopplung führt sie zurück), um den Weg des Leibs in einem Bild (1/60 s)
                // vorausgedacht — um das, was dieser Weg die Kette LÄNGT: seine Projektion auf das Bein (−tz/d, der Fuß hinter
                // der Hüfte; ein Fuß vor ihr kommt näher). w11-leib: vorher galt der volle Weg v·dt als Längung, im Galopp
                // (8,7 m/s, 14,5 cm je Bild) hob jeder Fuß zwei seiner sechs Stand-Bilder zu früh — der Tastgrad des Leibs
                // 0,20 gegen 0,30 des Gesetzes (das Labor zeigt es, seit es den Leib der Welt geht). Endet der Stand des
                // Gesetzes ohnehin in diesem Schritt und steht die Kette noch in der Marge der Senke (0,98 × Glied, Schritt 2),
                // hält er bis dahin — die Vorausschau hob ihn sonst ein Bild davor (im Galopp ein Sechstel des Stands); jenseits
                // der Marge, nahe der Streckung, dreht das Knie singulär schnell (der Satz mischt die Knochen-Matrizen: Bär-Galopp
                // Schlupf 0,062 beim Halten bis zur Streckung). Im STAND tritt er (K8 huf, Schritt 1), ohne auf eine andere Pfote
                // zu warten.
                var laengt = ((g.v || 0) * Math.min(dt, 1 / 60) * Math.max(0, -tz)) / Math.max(1e-6, dZiel);
                if (dZiel > la + lb - laengt && fl[i3].an && !(fl[i3].tritt >= 0)) {
                    var u3 = ((g.ph[i3] % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
                    var rate3 = dtTakt > 0 ? (g.ph[i3] - phAlt[i3]) / dtTakt : freq;
                    var endet = u3 >= sw && u3 + rate3 * dt >= 2 * Math.PI && dZiel <= 0.98 * (la + lb);
                    if (!stand && u3 >= 0.7 * sw && !endet) g.ph[i3] += 2 * Math.PI - u3;
                    else if (stand) {
                        var fx3 = fl[i3].x,
                            fz3 = fl[i3].z;
                        fl[i3].tritt = 0;
                        fl[i3].ax = fx3;
                        fl[i3].az = fz3;
                        tritt = true;
                    }
                }
                // das Ziel dieses Beins für die Bilder zwischen den Auswertungen (tierFussHalten): das Pfoten-Gelenk und die
                // Linie zur Hüfte in der Welt, ob der Fuß gehalten steht
                var hk = g.halt || (g.halt = { bein: [[], [], [], []], lage: [0, 0, 0], k: 1 });
                var hb = hk.bein[i3];
                hb[0] = wX;
                hb[1] = wY;
                hb[2] = wZ;
                hb[3] = nX;
                hb[4] = nY;
                hb[5] = nZ;
                hb[6] = !stand && fl[i3].an && !(fl[i3].tritt >= 0) ? 1 : 0;
                var dK = Math.min(la + lb - 1e-4, Math.max(Math.abs(la - lb) + 1e-4, dZiel));
                var gam = Math.acos(Math.max(-1, Math.min(1, (dK * dK - la * la - lb * lb) / (2 * la * lb))));
                var thK = (BM3.phi0 < 0 ? -gam : gam) - BM3.phi0;
                var cK = Math.cos(thK),
                    sK = Math.sin(thK);
                var sy = ay + (by * cK - bz * sK),
                    sz = az + (by * sK + bz * cK);
                // der Winkel-Unterschied auf (−π, π] (beide Richtungen zeigen nach unten: atan2 springt dort um 2π)
                var thH = Math.atan2(tz, ty) - Math.atan2(sz, sy);
                thH -= 2 * Math.PI * Math.round(thH / (2 * Math.PI));
                z0 = thH;
                z1 = 0;
                z2 = thK;
                // die Pfote faltet im Schwung und streckt sich, bevor sie den Boden erreicht (K07: hub⁴ — mit hub² drehte
                // die Pfote in den untersten 3 cm noch 0,05–0,09 rad je Takt um die Handwurzel)
                var h2 = hub3 * hub3;
                z3 = -(thH + thK) + h2 * h2 * GG.falte;
                if (stand) {
                    // die Gewichts-Unruhe des Stands (Obertöne der Phase des Beins, H1; tension skaliert sie) auf der IK
                    var wn = (Math.sin(10 * g.ph[i3] + i3 * 1.7) * HG.unruhe[0] + Math.sin(5.2 * g.ph[i3] + i3 * 2.3) * HG.unruhe[1]) * tension; // prettier-ignore
                    var wShift = roll * seiten[i3] * 0.025;
                    z0 += wn + wShift;
                    z1 += wn * 0.5 + wShift * 0.3;
                    z2 += wn * 0.3 - wShift * 0.2;
                    z3 += wn * 0.2;
                }
            }
            var cur = g.legCur[i3];
            // DER GEHALTENE FUSS STEHT IN DEN GELENKEN (K16-Q): die einpolige Näherung (legA, kpMul) glättet nur den freien
            // Fuß — Schwung und Tritt. Ein Fuß, den das Gesetz in der Welt hält (an, kein Tritt), steht in der Lösung der IK
            // selbst (am Querhang drehte sonst der stehende Wolf 4,15° je Takt).
            if (!g.legInit || (fl[i3].an && !(fl[i3].tritt >= 0))) {
                cur[0] = z0;
                cur[1] = z1;
                cur[2] = z2;
                cur[3] = z3;
                cur[4] = ab;
            } else {
                cur[0] += (z0 - cur[0]) * legA;
                cur[1] += (z1 - cur[1]) * legA;
                cur[2] += (z2 - cur[2]) * legA;
                cur[3] += (z3 - cur[3]) * legA;
                cur[4] += (ab - cur[4]) * legA;
            }
            if (K3[0]) {
                // erst abspreizen (um die Längs-Achse des Rumpfs), dann schwingen: Rz · Rx
                K3[0].rotation.order = "ZXY";
                K3[0].rotation.z = cur[4];
                K3[0].rotation.x = cur[0];
            }
            if (K3[1]) K3[1].rotation.x = cur[1];
            if (K3[2]) K3[2].rotation.x = cur[2];
            // die Sohle auf dem Boden: die Glieder darüber tragen die Pfote im Rumpf-Raum als Rz(ab)·Rx(Σ), ihre Ruhe-Lage
            // (die Sohle waagrecht zur Bein-Ebene, Rz(ab)) dreht der kürzeste Weg auf die Normale; die Falte des Schwungs bleibt
            if (K3[3] && Rinv) {
                qA.setFromEuler(eA.set(cur[0] + cur[1] + cur[2], 0, cur[4], "ZXY"));
                qN.setFromUnitVectors(vZiel.set(-Math.sin(cur[4]), Math.cos(cur[4]), 0), vN).multiply(qA);
                qN.premultiply(qA.invert());
                K3[3].quaternion.setFromAxisAngle(vN.set(1, 0, 0), cur[3]).premultiply(qN);
            } else if (K3[3]) K3[3].rotation.x = cur[3];
        }
        g.legInit = true;
        if (g.halt && Rinv) {
            g.halt.lage[0] = group.position.x;
            g.halt.lage[1] = group.position.y;
            g.halt.lage[2] = group.position.z;
            g.halt.k = fLab * skala;
        }
        // DAS NICKEN am Hals (H1): zweimal je Zyklus in der Phase des Federns, die Kopf-Mitte um nick × L
        var nickX = 0;
        if (T.neckRoot && T.headGroup && rh.nick > 0) {
            var kp1 = T.headGroup.position;
            var nE1 = T.neckRoot.matrixWorld.elements;
            var dK1 = Math.hypot(kp1.y, kp1.z) * Math.hypot(nE1[0], nE1[1], nE1[2]);
            nickX = (Math.sin(takt2) * rh.nick * g.schritt * HG.nick * Lm) / Math.max(1e-6, dK1);
        }
        if (T.neckRoot) T.neckRoot.rotation.x = halsX + nickX * fadeMul;
        if (T.headGroup) {
            // im Ansprung eines Bisses zielt der Kopf auf den Leib des Ziels (die Haltung des Bisses, g.bissKopf); ohne Hals
            // (ein Baum vor dem Posen-Gesetz) trägt der Kopf das Nicken
            // die Ruhe des Kopfs ist die Neigung seines Gusses (kopf.senke der Zugrinder, am Teil gelesen: der Klon des Ofens trägt
            // sie in seiner Bindung); die Stimmung neigt um sie — ohne Senke 0, die anderen Arten Bit für Bit
            var udK = T.headGroup.userData;
            if (udK.__kopfRuheX === undefined) udK.__kopfRuheX = T.headGroup.rotation.x;
            T.headGroup.rotation.x = kopfX + (T.neckRoot ? 0 : nickX) * fadeMul + g.bissKopf + udK.__kopfRuheX;
            T.headGroup.rotation.y = kopfY;
        }
        // der Schwanz schwingt in der Phase des Vorderfußes, seine Weite trägt die Gangart (im Stand ruht er)
        var amp = rh.schwanz * g.schritt * fadeMul;
        var ts = tb.tailSegs || [];
        for (var iS = 0; iS < ts.length; iS++) ts[iS].rotation.y = Math.sin(g.ph[0] - iS * 0.5) * amp;
    }

    // KONVERGENZ III — die Tier-Materialfarben (verbatim aus buildAnimal Z.137):
    // `seh` (Integration W8, additiv): die Seh-Klasse des Stoffs (phyto-core BUDGET_GESETZ.seh) — das Budget-Gesetz
    // faltet nur innerhalb EINER (das Auge nie in die Nase, die Nase nie ins Fell); Fell · Strähne · Schale sind haar.
    var TIER_MATERIAL_KLASSEN = Object.freeze({
        nase: Object.freeze({ c: 0x060606, r: 0.1, seh: "haut" }),
        // Die Iris-Farbe trägt die Art (ART_GESTALT.kopf.auge, gelesen über tierAuge); glut = der Anteil dieser Farbe,
        // der glüht (das Lab-Verhältnis 0x44 : 0xee im Rot), ei = die Glut-Stärke.
        tierauge: Object.freeze({ r: 0.06, glut: 0.29, ei: 0.3, seh: "auge" }),
        pupille: Object.freeze({ c: 0x000000, r: 0.2, seh: "auge" }),
        hornhaut: Object.freeze({ c: 0xffffff, r: 0, seh: "auge" }),
        klaue: Object.freeze({ c: 0x181818, r: 0.2, seh: "stoff" }),
        ballen: Object.freeze({ c: 0x161616, r: 0.45, seh: "haut" }),
        zahn: Object.freeze({ c: 0xeeeeee, r: 0.18, seh: "stoff" }),
        zahnfleisch: Object.freeze({ c: 0x060606, r: 0.5, seh: "haut" }),
        dunkel: Object.freeze({ c: 0x040000, r: 0.9, seh: "stoff" }),
    });

    // ════════════════════════════════════════════════════════════════════
    // DER FELL-LOOK (Konsum-Tiefe, 19.07., rein additiv) — das SHADER-Gesetz
    // der Lab-Materialien als DATEN (verbatim-Zahlen aus tetrapoda.js:
    // matFur `wolf_aureus_v22` [Körper-Fell: SSS-Rim pow4 ×0.5 + Gold-Sheen
    // pow5 ×0.15] und createDeepFurMat `deep_gold_fur_v3` [Strähnen: Spitzen-
    // Rim pow3 + Gold-Spec pow8 ×0.4 über der Wurzel→Spitze-Achse]).
    // KONSUMENTEN: der Welt-Material-Resolver webt sie als Post-Licht-Additive
    // (dieselbe GLSL-Addition der Labs); die Strähnen-Achse reist als
    // Farbverlauf (__streuGeo: Wurzel = Ton×0.12). MESHFREI §8: reine Zahlen.
    var FELL_LOOK = Object.freeze({
        koerper: Object.freeze({
            rimPow: 4,
            // DER SAUM TRÄGT DEN TON DER ART (fell2): Rim, Sheen, Sparkle, Spitzen-Rim und Glanz sind der Ton des Haars an seinem Ort
            // (die Ecken-Farbe der Art, fellFarbe) × `…Ton` — Marschner u. a. 2003: die Lappen TT und TRT durchqueren die Faser und
            // tragen ihr Pigment. Bis fell2 waren es feste Gold-Farben des Labors (`wolf_aureus`: Rim [0,55 0,25 0,07], Sheen [0,45
            // 0,25 0,08], Sparkle [0,7 0,35 0,1], Spitze [0,55 0,28 0,07], Glanz [0,5 0,25 0,06]) auf JEDER Art — der Grauwolf las
            // oliv-braun. Die Faktoren halten die Luminanz des alten Saums am alten Wolf-Ton (0,238): Rim 0,30 ÷ 0,238 = 1,26 …
            rimTon: 1.26,
            rimAmt: 0.5,
            sheenPow: 5,
            sheenAmt: 0.15,
            sheenTon: 1.18,
            // Vollendung (19.07.): Wrap-Licht ·(0.5+0.5·NdotV), Atem-Noise-
            // Displacement (snoise(pos·1.4 + t·0.14)·0.007) und der microFur-
            // Sparkle (hash-Raster ×500, Schwelle 0.55, Rim³ ×0.3) — verbatim
            // aus matFur `wolf_aureus_v22`.
            wrap: 0.5,
            atem: Object.freeze({ freq: 1.4, amp: 0.007, t: 0.14 }),
            microFur: Object.freeze({
                dichte: 500,
                schwelle: 0.55,
                ton: 1.7,
                amt: 0.3,
            }),
        }),
        straehne: Object.freeze({
            tipRimPow: 3,
            tipRimTon: 1.35,
            specPow: 8,
            specAmt: 0.4,
            specTon: 1.2,
            wurzelAnker: 0.12,
        }),
    });
    // DIE FELL-SCHALE (K45, rein additiv): das Haar-Raster der Fell-Schalen des Ofens (foundry-core __tierFellSchalen:
    // aSchale = t · lokale Dichte · Haar-Zellen je Einheit, aWurzel = der Bind-Punkt der Haar-Wurzel) als DATEN — EINE
    // Quelle, zwei Leser: der Welt-Stoff (stamm `fellSchale`, TSL) und das Labor (worlds/tetrapoda, GLSL). Je Zelle eine
    // Locke mit gewürfeltem Zentrum (hash = zwei sin-Hashes, mitte × die Zelle), Radius √Dichte × radius, zur Spitze
    // um zulauf schmaler; sie endet bei ende + endeSpanne × Hash der Länge; die Schalen unter wolle decken, wo die Dichte
    // über wolleAb liegt. Ton Wurzel → Spitze = Ton × (wurzel → spitze) — gemessen V18.497 (Fell-Linse 4 m, 0,55 → 1,1
    // las 28,1 = Parität zur Haut). Bis K45 standen die Zahlen als Literale im Stamm (AnazhRealm.FELL_SCHALE + TSL).
    // DER STRICH (haar.K1): das Haar liegt — die Locke ist flächentreu längs der Legerichtung gestreckt (√strich längs, 1/√strich
    // quer); die Legerichtung liest der Stoff aus der Schale selbst (der Teil von Lage − Wurzel quer zur Normale: der Kamm des
    // Ofens, Lean ∝ t²). Bis haar-fell-soll war die Locke rund: das Fell las als Filz, Strich-Kohärenz 0,28 gegen die REF 0,54.
    // `nachbarn` (w10-figur): das Fragment fragt auch die Zellen ± k längs des Kamms — eine Locke, die über die Wand ihrer Zelle
    // reicht, zeichnet dort weiter (0: jede Locke endet an ihrer Zelle).
    // DIE LOCKE KLUMPT (w20-haar-arm, haar.K1): das Deckhaar fällt in Locken aus mehreren Strähnen — ihr Raster ist `locke`
    // Strähnen-Zellen weit (Wurzel × Zellen / locke), längs um `strich` gestreckt, über die Wand ihrer Zelle (`nachbarn`).
    // DER QUERSCHNITT (`kern`): der Ton der Locke dünnt vom Kern zur Kante auf den Unterton aus (0: von der Mitte an), die
    // Alpha-Kante trägt keine Stufe. Bis w20 sprang er dort um 12–37 % (Locke 0,825–1,008 gegen die Wolle 0,733): eine Probe
    // je Pixel zeichnete Treppen, das Feindetail war Rauschen und senkte den Strich — GTX ed7d3d23 arm 0,4268 (Strich 14),
    // am Kandidaten dbf081c5 (der Wolf am Ruf-Punkt im hohen Gras) arm 0,3645 / third 0,3194 (Strich 4 im Raster 1,4); an
    // derselben Pose läse der Wolf ohne das Feindetail 0,53 (kienspan, eine Probe je Pixel wie die GPU: 0,3701 gegen 0,3645).
    // Weich trägt das Fell am Arm ein Zwanzigstel der Energie (Rechenmodell 2,9 → 0,13) und zeichnet Grate längs des Kamms.
    // DIE AUFLÖSUNG (`aufloesung`): unter einem halben Szenen-Pixel Breite trifft die Mitte des Pixels die Locke nur zufällig;
    // die Breite der breitesten Locke (t = ½) aus den Ableitungen des Rasters blendet ihren Ton von ½ bis 1 Pixel ein, darunter
    // trägt jede Schale den Mittelton des Stapels (`mittel`: Ton 0,735, t 0,336 — mit dem Querschnitt gewogen, 4 × 40 000
    // Proben des Gesetzes; nah und fern gleich hell). Am Third (0,55 Pixel je Strähnen-Zelle) ist das Fell glatt.
    var FELL_SCHALE = Object.freeze({
        wurzel: 0.55,
        spitze: 1.1,
        hashA: Object.freeze([12.9898, 78.233, 37.719, 43758.5453]),
        hashB: Object.freeze([39.3468, 11.1351, 83.1559, 24634.6345]),
        hashC: 7.123,
        mitte: 0.4,
        radius: 0.95,
        zulauf: 0.75,
        ende: 0.55,
        endeSpanne: 0.45,
        wolle: 0.34,
        wolleAb: 0.05,
        strich: 9,
        nachbarn: 1,
        locke: 2.4,
        kern: 0,
        aufloesung: Object.freeze([0.5, 1]),
        mittel: Object.freeze({ ton: 0.735, t: 0.336 }),
    });
    // DER ANTEIL DER LOCKE, DEN DAS BILD AUFLÖST (w20-haar-arm): smoothstep über `aufloesung` an ihrer Breite in Szenen-Pixeln —
    // dieselbe Rechnung wie in den Stoffen (TSL `smoothstep`, GLSL `smoothstep`); 0 = der mittlere Ton, 1 = der Ton der Locke.
    function fellSanft(a, b, x) {
        var y = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return y * y * (3 - 2 * y);
    }
    function fellZeigt(FS, breite) {
        return fellSanft(FS.aufloesung[0], FS.aufloesung[1], breite);
    }
    // DIE LOCKE ALS FUNKTION (w10-figur): die Referenz der Schale, die beide Stoffe zeichnen (stamm/studio-stoff.js fellSchale,
    // TSL; worlds/tetrapoda GLSL) — w = Wurzel × Zellen (aWurzel · aSchale.z; die Locke sitzt im Raster w / locke), t = Schale (aSchale.x), dichte = aSchale.y,
    // kamm = die Legerichtung (Einheit, tangential). Die Antwort: −1, wo das Fragment kein Haar trägt, sonst das Gewicht seines
    // eigenen Tons — die Wolle 1, die Locke ihr Querschnitt 1 − smoothstep(kern, 1, d / r) (w20-haar-arm: zur Kante dünnt sie auf den
    // Unterton aus, die Alpha-Kante trägt keine Stufe). Leser: das Rechenmodell der Schale (`fellSchaleBild`, Selbsttest K5 der
    // Soll-Tafel); die Stoffe tragen dieselbe Mathe. `gesetz` (frei): ein anderes Raster derselben Form — die Mutanten der Linse.
    function fellLocke(w, t, dichte, kamm, gesetz) {
        var FS = gesetz || FELL_SCHALE;
        if (t <= FS.wolle && dichte >= FS.wolleAb) return 1;
        var fr = function (x) {
            return x - Math.floor(x);
        };
        var r = Math.sqrt(dichte) * FS.radius * (1 - t * FS.zulauf);
        var p = [w[0] / FS.locke, w[1] / FS.locke, w[2] / FS.locke];
        var gew = -1;
        for (var o = -FS.nachbarn; o <= FS.nachbarn; o++) {
            var zx = Math.floor(p[0] + kamm[0] * o),
                zy = Math.floor(p[1] + kamm[1] * o),
                zz = Math.floor(p[2] + kamm[2] * o);
            var h1 = fr(Math.sin(zx * FS.hashA[0] + zy * FS.hashA[1] + zz * FS.hashA[2]) * FS.hashA[3]);
            var h2 = fr(Math.sin(zx * FS.hashB[0] + zy * FS.hashB[1] + zz * FS.hashB[2]) * FS.hashB[3]);
            var h3 = fr((h1 + h2) * FS.hashC);
            var qx = p[0] - zx - 0.5 - (h1 - 0.5) * FS.mitte,
                qy = p[1] - zy - 0.5 - (h2 - 0.5) * FS.mitte,
                qz = p[2] - zz - 0.5 - (h3 - 0.5) * FS.mitte;
            var ql = qx * kamm[0] + qy * kamm[1] + qz * kamm[2];
            var d = Math.sqrt((qx * qx + qy * qy + qz * qz - ql * ql) * FS.strich + (ql * ql) / FS.strich);
            if (d <= r && t <= h1 * FS.endeSpanne + FS.ende) gew = Math.max(gew, 1 - fellSanft(FS.kern, 1, d / r));
        }
        return gew;
    }
    // DAS FELL ZEIGT HAAR (fell3) — zwei Gesetze, die der Stoff der Schale (stamm/studio-stoff.js fellSchale) je Pixel liest:
    // DER KLUMP (`fellKlump`): das Deckhaar fällt in Strähnen aus mehreren Locken — ein gröberes Raster (`zellen` Locken weit, längs
    // des Kamms um `strich` gestreckt, flächentreu), je Zelle ein Klump, dessen Radius zur Spitze um `zulauf` schmaler wird: über der
    // Wolle trägt eine Schale nur dort Haar, wo ein Klump sie deckt. Zwischen den Klumpen klafft der Scheitel, der Blick fällt auf
    // die tieferen Schalen, und am Umriss stehen die Spitzen der Klumpen als Saum (Lengyel u. a. 2001: Schalen allein lesen an der
    // Silhouette dünn — dort trägt das Fell seine Strähnen). Der Klump ist viermal breiter als die Locke: am Wolf (79 Haar-Zellen je
    // Einheit, ⅓ m) 3 × 2,4 Zellen ≈ 30 mm, die Strähne quer ≈ 14 mm — im Spielabstand 6–12 m ein bis zwei Pixel, wo die Locke
    // (≈ 3 mm) längst im Mittelton des Stapels lag (`aufloesung`). Unter der Auflösung der Locke deckt der Klump GANZ (seine Locken
    // blenden je Klump ein, `hash` gegen den Anteil der Locke, den das Bild auflöst); so trifft jedes Pixel die oberste Schale des
    // Klumps, deren Ton es zeigt — kein Rauschen zwischen den Schalen. Unter der Auflösung des Klumps trägt jede Schale den Mittelton.
    // Der Klump liegt längs des Kamms um `strich` gestreckt (flächentreu: √strich längs, 1 ÷ √strich quer) — die STRÄHNE; das
    // Fragment fragt die eigene Zelle und ihre Nachbarn ± 1 längs des Kamms (wie die Locke, `nachbarn`). Quer bleibt er in seiner
    // Zelle: sein größter Radius quer (radius × (1 + spanne ÷ 2) × (1 − zulauf × ½) ÷ √strich = 0,25) plus der Versatz der Mitte
    // (mitte ÷ 2 = 0,15) bleibt vor der Wand; längs (× √strich = 2,0) reicht die Strähne über die Nachbarn hinaus, ihr Ende fällt
    // stumpf, wo sie ohnehin am dünnsten ist. Am Studio-Bild (Zug 81–85): rund lasen die Klumpen als Tupfen, mit strich 3 als Netz
    // wie ein Giraffen-Fell — erst die lange, dünne Strähne (8 : 1) liest wie das Foto als Haar. Längs der Normale misst er nicht:
    // die Strähne steht als Säule über der Haut, jede Zelle, die die Haut schneidet, trägt sie ganz (als Ellipsoid trug nur jede
    // dritte Zelle ihren Klump über die Haut — der Scheitel lag über 69 % der Haut).
    var FELL_KLUMP = Object.freeze({
        zellen: 3,
        radius: 0.95,
        spanne: 0.3,
        zulauf: 0.7,
        strich: 8,
        mitte: 0.3,
        versatz: Object.freeze([17.31, 5.13, 9.71]),
        aufloesung: Object.freeze([0.5, 1.5]),
        // DIE DREHUNG DES RASTERS (Zeilen einer Rotation, Rx 0,61 · Ry 0,83 · Rz 0,37 rad): die Zellen stehen schief zu den Achsen des
        // Leibs — achsparallel lagen die Strähnen am Rumpf (Kamm ≈ −z) in Reihen wie Ziegel (Studio-Zug 81)
        dreh: (function () {
            var a = 0.61, b = 0.83, c = 0.37, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c); // prettier-ignore
            var X = [1, 0, 0, 0, ca, -sa, 0, sa, ca], Y = [cb, 0, sb, 0, 1, 0, -sb, 0, cb], Z = [cc, -sc, 0, sc, cc, 0, 0, 0, 1]; // prettier-ignore
            var mal = function (A, B) {
                var M = [];
                for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) M.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]);
                return M;
            };
            return Object.freeze(mal(mal(X, Y), Z));
        })(),
    });
    // die Lage w (aWurzel · aSchale.z, wie fellLocke), die Schale t, der Kamm (Einheit, tangential), die Normale: { deckt, hash } — hash ist
    // der Wurf des Klumps der eigenen Zelle (er steht, wo das Bild ihn auflöst, seine Locken zeichnen, wo das Bild sie auflöst und
    // hash darunter liegt). Über der Wolle (t > FELL_SCHALE.wolle).
    function fellKlump(w, t, kamm, normale, klump) {
        var K = klump || FELL_KLUMP,
            FS = FELL_SCHALE,
            s = 1 / (FS.locke * K.zellen),
            fr = function (x) {
                return x - Math.floor(x);
            };
        var D = K.dreh,
            dr = function (v, f, o) {
                return [0, 1, 2].map(function (i) {
                    return (D[i * 3] * v[0] + D[i * 3 + 1] * v[1] + D[i * 3 + 2] * v[2]) * f + (o ? o[i] : 0);
                });
            };
        var p = dr(w, s, K.versatz);
        kamm = dr(kamm, 1);
        normale = dr(normale, 1);
        var deckt = 0,
            eigen = fr(Math.sin(Math.floor(p[0]) * FS.hashB[0] + Math.floor(p[1]) * FS.hashB[1] + Math.floor(p[2]) * FS.hashB[2]) * FS.hashB[3]); // prettier-ignore
        for (var o = -1; o <= 1; o++) {
            var zx = Math.floor(p[0] + kamm[0] * o),
                zy = Math.floor(p[1] + kamm[1] * o),
                zz = Math.floor(p[2] + kamm[2] * o);
            var h1 = fr(Math.sin(zx * FS.hashA[0] + zy * FS.hashA[1] + zz * FS.hashA[2]) * FS.hashA[3]);
            var h2 = fr(Math.sin(zx * FS.hashB[0] + zy * FS.hashB[1] + zz * FS.hashB[2]) * FS.hashB[3]);
            var h3 = fr((h1 + h2) * FS.hashC);
            var qx = p[0] - zx - 0.5 - (h1 - 0.5) * K.mitte,
                qy = p[1] - zy - 0.5 - (h2 - 0.5) * K.mitte,
                qz = p[2] - zz - 0.5 - (h3 - 0.5) * K.mitte;
            var qn = qx * normale[0] + qy * normale[1] + qz * normale[2],
                ql = qx * kamm[0] + qy * kamm[1] + qz * kamm[2];
            var d2 = Math.max(0, qx * qx + qy * qy + qz * qz - qn * qn - ql * ql) * K.strich + (ql * ql) / K.strich;
            var r = K.radius * (1 - K.spanne / 2 + K.spanne * h2) * (1 - t * K.zulauf);
            if (d2 <= r * r) deckt = 1;
        }
        return { deckt: deckt, hash: eigen };
    }
    // DAS BAND DES HAARS (`fellBand`, Agouti): das Haar wächst und wechselt dabei zwischen Eumelanin (schwarz) und Phäomelanin (der
    // Ton der Art) — das Deckhaar des Wildtyps trägt einen hellen, blassen Grund, das Band im Ton und die dunkle Spitze (UAF
    // Geophysical Institute „Hair Color“: der Wechsel im Wachstum, die Spitze zuerst dunkel; Wolf: Rückenhaar 60–70 mm, Heptner &
    // Naumov 1998). Der Ton am Ort (das Muster der Art an der Haut, die Ecken-Farbe der Schale, linear), die Schale t (0 Wurzel
    // … 1 Spitze) und die Stärke der Art (`ART_GESTALT.fell.band`: der Wildtyp 1, die einfarbigen Haare der Pferde und Rinder 0)
    // geben die Farbe: je Abschnitt hell (× Luma) und satt (die Sättigung um die Luma, lumatreu), weich über den Grenzen. Der
    // Träger: das Band trägt, wo der Ton mittel ist (`traeger`, Luma linear) — die hellen Kehlen, Bäuche und Läufe tragen
    // ungebänderte helle Haare (das ventrale Agouti), die schwarzen Strümpfe des Fuchses ungebänderte schwarze.
    var FELL_BAND = Object.freeze({
        grenzen: Object.freeze([0.42, 0.76]),
        weich: 0.05,
        grund: Object.freeze({ hell: 1.25, satt: 0.4 }),
        band: Object.freeze({ hell: 1.25, satt: 1.08 }),
        spitze: Object.freeze({ hell: 0.7, satt: 0.6 }),
        traeger: Object.freeze([0.015, 0.06, 0.36, 0.58]),
        // DER SCHEITEL: zwischen den Klumpen fällt der Blick in die Tiefe des Fells, das Licht der Wolle dort ist der Anteil, den die
        // Strähnen ringsum durchlassen (der Stoff: Wolle × mittel.ton × scheitel, wo das Bild den Klump auflöst; fern × 1)
        scheitel: 0.85,
    });
    // die drei Gewichte (grund, band, spitze) an der Schale t (Summe 1) und der Träger an der Luma l
    function fellBandGewichte(t) {
        var B = FELL_BAND,
            a = fellSanft(B.grenzen[0] - B.weich, B.grenzen[0] + B.weich, t),
            b = fellSanft(B.grenzen[1] - B.weich, B.grenzen[1] + B.weich, t);
        return [1 - a, a - b, b];
    }
    function fellBandTraeger(l) {
        var T = FELL_BAND.traeger;
        return fellSanft(T[0], T[1], l) * (1 - fellSanft(T[2], T[3], l));
    }
    function fellBand(ton, t, staerke) {
        var B = FELL_BAND,
            l = 0.2126 * ton[0] + 0.7152 * ton[1] + 0.0722 * ton[2],
            g = fellBandGewichte(t),
            k = fellBandTraeger(l) * staerke,
            hell = g[0] * B.grund.hell + g[1] * B.band.hell + g[2] * B.spitze.hell,
            satt = g[0] * B.grund.satt + g[1] * B.band.satt + g[2] * B.spitze.satt;
        return ton.map(function (c) {
            return Math.max(0, c + ((l + (c - l) * satt) * hell - c) * k);
        });
    }
    // DER STAPEL UNTER DEM KLUMP (beim Laden, 96 × 96 Proben auf der schiefen Ebene des Rechenmodells): welche Schale das Pixel
    // trifft — die oberste, die ein Klump deckt, sonst die Wolle (t = ⅓). Leser: der Ton der Schalen (`fellSchalenTon`) und der
    // Selbsttest „das Fell zeigt Haar“.
    var FELL_STAPEL = (function () {
        var N = [0.31, 0.22, 0.92].map(function (v) {
            return v / Math.hypot(0.31, 0.22, 0.92);
        });
        var e1 = [N[1], -N[0], 0].map(function (v) {
            return v / Math.hypot(N[1], N[0]);
        });
        var e2 = [N[1] * e1[2] - N[2] * e1[1], N[2] * e1[0] - N[0] * e1[2], N[0] * e1[1] - N[1] * e1[0]];
        var schalen = [2 / 6, 3 / 6, 4 / 6, 5 / 6],
            anteil = [0, 0, 0, 0],
            n = 96,
            zpr = (FELL_SCHALE.locke * FELL_KLUMP.zellen * 4) / n;
        for (var q = 0; q < n * n; q++) {
            var u = ((q % n) + 0.5) * zpr,
                v = (Math.floor(q / n) + 0.5) * zpr,
                w = [37.3 + u * e1[0] + v * e2[0], 11.7 + u * e1[1] + v * e2[1], 5.1 + u * e1[2] + v * e2[2]],
                top = 0;
            for (var s = 3; s >= 1; s--)
                if (fellKlump(w, schalen[s], e1, N).deckt) {
                    top = s;
                    break;
                }
            anteil[top] += 1 / (n * n);
        }
        return Object.freeze({ schalen: Object.freeze(schalen), anteil: Object.freeze(anteil) });
    })();
    // DER TON DER SCHALE (fell3; der Ofen schreibt ihn je Schale als Ecken-Farbe, foundry-core __tierFellSchalen): die Wolle (t bis
    // FELL_SCHALE.wolle) trägt den Ton am Ort — sie zeigt sich im Scheitel und FERN, wo der Stoff die Klumpen unter ihrer Auflösung
    // fallen lässt: fern liest das Fell wie bis fell3 (Ton × FELL_SCHALE.mittel.ton). Die Schalen darüber tragen das Band, in der
    // Luma so gewogen, dass der Stapel unter dem Klump im Mittel so hell ist wie der Ton (der Stoff: Wolle × mittel.ton × scheitel, Klump × die
    // Rampe Wurzel → Spitze) — nah und fern gleich hell, nur nah mit Haar (je Kanal gewogen hellte die Spitze des Fuchses auf).
    function fellSchalenTon(ton, t, staerke) {
        var FS = FELL_SCHALE,
            A = FELL_STAPEL.anteil,
            S = FELL_STAPEL.schalen,
            luma = function (c) {
                return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
            };
        if (t <= FS.wolle) return [ton[0], ton[1], ton[2]];
        var summe = 0;
        for (var i = 1; i < S.length; i++) summe += A[i] * (FS.wurzel + (FS.spitze - FS.wurzel) * S[i]) * luma(fellBand(ton, S[i], staerke));
        var n = summe > 1e-9 ? ((1 - A[0] * FELL_BAND.scheitel) * FS.mittel.ton * luma(ton)) / summe : 1;
        return fellBand(ton, t, staerke).map(function (v) {
            return v * n;
        });
    }
    // DIE SCHALE IM RECHENMODELL (w10-figur, haar.K1): das Bild des Fells aus dem Gesetz ohne GPU — eine Haut-Ebene, schief im
    // Raster der Wurzeln, Blick senkrecht; je Pixel der Szene (Skala 0,75) EINE Probe in seiner Mitte, die oberste Schale t = s/6
    // (s = 5 … 1; die äußerste fällt im Ofen), deren Locke `fellLocke` trägt — die Wurzel unter ihr um den Lean längs des Kamms
    // versetzt (foundry-core TIER_FELL.kamm 0,6 × Länge × t²) —, ihr Ton Wurzel → Spitze; das Bild bilinear auf die Ausgabe,
    // sRGB (RGBA, n × n). Das Raster aus dem Guss des Wolfs (79,2 Zellen je Einheit, Dichte-Median 1,21, Länge ~4 Zellen). Es
    // zeigt nur das Fell (ohne Licht, Muster, Umriss): den Hebel des Gesetzes. EINE PROBE wie die GPU (w20-haar-arm): die
    // zeitliche Auflösung glättet die alpha-getestete Locke dort nicht — am Radeon-Bild 715754fc (Größe 1,8) liest ihr
    // Feindetail (× 3) 0,44, das Modell mit einer Probe 0,45, mit 3 × 3 (bis w20) 0,57. Leser: der Selbsttest K5 der Soll-Tafel
    // (diag-kamera-laub), der den Strich mit abnahme-urteil `klassenMasse` misst und an den GTX-Messungen eicht.
    function fellSchaleBild(zellenJePx, kammWinkel, gesetz) {
        var FS = gesetz || FELL_SCHALE,
            n = 160,
            nr = 120,
            zpr = zellenJePx / 0.75,
            lin = new Float32Array(nr * nr),
            u8 = new Uint8Array(n * n * 4);
        var N = [0.31, 0.22, 0.92].map(function (v) {
            return v / Math.hypot(0.31, 0.22, 0.92);
        });
        var e1 = [N[1], -N[0], 0].map(function (v) {
            return v / Math.hypot(N[1], N[0]);
        });
        var e2 = [N[1] * e1[2] - N[2] * e1[1], N[2] * e1[0] - N[0] * e1[2], N[0] * e1[1] - N[1] * e1[0]];
        var kamm = [0, 1, 2].map(function (i) {
            return Math.cos(kammWinkel) * e1[i] + Math.sin(kammWinkel) * e2[i];
        });
        // die Auflösung der Locke wie in den Stoffen (FELL_SCHALE.aufloesung): ihre Breite in Szenen-Pixeln blendet den Ton ein
        var zeigt = fellZeigt(FS, ((2 * Math.sqrt(1.21) * FS.radius * (1 - 0.5 * FS.zulauf)) / Math.sqrt(FS.strich)) * (FS.locke / zpr));
        for (var p = 0; p < nr * nr; p++) {
            var u = ((p % nr) + 0.5) * zpr,
                v = (Math.floor(p / nr) + 0.5) * zpr,
                c = FS.wurzel * 0.9;
            for (var s = 5; s >= 1; s--) {
                var t = s / 6,
                    lk = 4 * t * t * 0.6,
                    w = [37.3 + u * e1[0] + v * e2[0] - kamm[0] * lk, 11.7 + u * e1[1] + v * e2[1] - kamm[1] * lk, 5.1 + u * e1[2] + v * e2[2] - kamm[2] * lk];
                var gew = fellLocke(w, t, 1.21, kamm, gesetz);
                if (gew >= 0) {
                    c = FS.mittel.ton + (FS.wurzel + (FS.spitze - FS.wurzel) * t - FS.mittel.ton) * gew * zeigt;
                    break;
                }
            }
            lin[p] = c * 0.18;
        }
        var L = function (i, j) {
            return lin[Math.min(nr - 1, j) * nr + Math.min(nr - 1, i)];
        };
        for (var q = 0; q < n * n; q++) {
            var fx = Math.max(0, ((q % n) + 0.5) * 0.75 - 0.5),
                fy = Math.max(0, (Math.floor(q / n) + 0.5) * 0.75 - 0.5),
                x0 = Math.floor(fx),
                y0 = Math.floor(fy),
                ax = fx - x0,
                ay = fy - y0;
            var l = (1 - ax) * (1 - ay) * L(x0, y0) + ax * (1 - ay) * L(x0 + 1, y0) + (1 - ax) * ay * L(x0, y0 + 1) + ax * ay * L(x0 + 1, y0 + 1);
            var g = Math.round(255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * Math.pow(Math.min(1, l), 1 / 2.4) - 0.055));
            u8[q * 4] = g;
            u8[q * 4 + 1] = Math.round(g * 0.8);
            u8[q * 4 + 2] = Math.round(g * 0.6);
            u8[q * 4 + 3] = 255;
        }
        return u8;
    }
    // DIE PROBE DES FELLS AN DER STATION (w10-figur, w20-haar-arm; Leser: der Selbsttest K5 der Soll-Tafel, diag-kamera-laub):
    // das Rechenmodell der Schale (eine Probe je Szenen-Pixel wie die GPU) über vier Kamm-Richtungen am Arm des Station-Wolfs —
    // 1,95 Ausgabe-Pixel je Strähnen-Zelle (Größe 1,0; die Pose der GTX ed7d3d23 wie die von dbf081c5, beide an der Projektion
    // der Schale t = ½ gemessen; bis w20 rechnete die Probe mit 3) — und am Third (0,55: 4,6 m statt 1,25 m). Je Gesetz `strich`
    // (`mass(u8, maske, n)`, abnahme-urteil `klassenMasse`) und `energie`, das mittlere Quadrat der Luma-Gradienten des Fells.
    // DIE ZWEI TÄTER BEIM NAMEN (die GPU zeichnet das Feindetail des Fells als Rauschen, es senkt den Strich: GTX dbf081c5 arm
    // 0,3645 / third 0,3194, an derselben Pose kienspan ohne Feindetail 0,53): die HARTE KANTE der Locke — ihr Ton springt an der
    // Alpha-Kante, eine Probe je Pixel zeichnet Treppen (Energie am Arm über ½) — und die LOCKE UNTER DEM PIXEL — am Third ist
    // jede Locke Rauschen (Energie über 0). `gruen`: das Gesetz trägt am Arm weiche Striche (Energie 0,05 … ½), am Third ist es
    // glatt; die Abgabe w20 (Strich 4 im Raster 1,4, hart, ohne Blende), die Locke ohne Raster (der Stand bis w20, GTX 0,441) und
    // die Strich-14-Locke (w10-figur, GTX 0,4268) fallen an einem der beiden.
    function fellStrichProbe(mass) {
        var m = new Uint8Array(160 * 160).fill(1);
        var je = function (g, px) {
            var s = 0,
                e = 0;
            [0.2, 0.9, 1.6, 2.4].forEach(function (w) {
                var b = fellSchaleBild(1 / px, w, g),
                    L = function (x, y) {
                        var i = (y * 160 + x) * 4;
                        return 0.2126 * b[i] + 0.7152 * b[i + 1] + 0.0722 * b[i + 2];
                    };
                s += mass(b, m, 160) || 0;
                for (var y = 1; y < 159; y++)
                    for (var x = 1; x < 159; x++) e += (Math.pow(L(x + 1, y) - L(x - 1, y), 2) + Math.pow(L(x, y + 1) - L(x, y - 1), 2)) / 4 / (158 * 158 * 4);
            });
            return { strich: Math.round((s / 4) * 1e4) / 1e4, energie: Math.round(e * 1e3) / 1e3 };
        };
        var hart = { kern: 0.9999, aufloesung: [0, 1e-6] };
        var aus = {};
        [
            ["gesetz", FELL_SCHALE],
            ["w20", Object.assign({}, FELL_SCHALE, hart, { strich: 4, nachbarn: 0, locke: 1.4 })],
            ["zelle", Object.assign({}, FELL_SCHALE, hart, { strich: 4, nachbarn: 0, locke: 1 })],
            ["w10", Object.assign({}, FELL_SCHALE, hart, { strich: 14, nachbarn: 1, locke: 1 })],
        ].forEach(function (v) {
            var e = { arm: je(v[1], 1.95), third: je(v[1], 0.55) };
            e.weich = e.arm.energie >= 0.05 && e.arm.energie <= 0.5;
            e.glatt = e.third.energie === 0;
            aus[v[0]] = e;
        });
        aus.gruen = aus.gesetz.weich && aus.gesetz.glatt && ["w20", "zelle", "w10"].every(function (k) {
            return !(aus[k].weich && aus[k].glatt);
        });
        return aus;
    }

    // ════════════════════════════════════════════════════════════════════
    // DER MASSSTAB (Welle 5, die EINE Welt-Größe): eine Lab-Einheit ist ein Drittel Meter — der Wolf (Größe 2,4)
    // trägt seinen Widerrist bei ~1,0 H = 0,8 m, der Fuchs (1,5) bei ~0,47 m, der Bär (3,2) bei ~1,1 m, der Hirsch
    // (2,8) bei ~1,07 m. Der Wirt skaliert die Gestalt mit DIESER Zahl (vorher: die Seelen-Teile-Höhe, deren Skala
    // die Allometrie-Schleife überschrieb — die Welt zeigte Lab-Einheiten als Meter, den Wolf 2,7 m hoch).
    // ── 0710-4 (rein additiv): die DICHTE DES GEWEBES (kg/m³) — die Masse eines Tiers ist das Volumen seiner Gestalt
    //    (die geschlossene Haut, die dieser Kern formt) mal dieser Zahl: Fuchs 15 · Wolf 64 · Hirsch 94 · Bär 335 kg bei
    //    Größe 1. Der Wirt las bis 0710-4 eine Kapsel aus der Hüft-Höhe mal 1000 (der Hirsch wog 436 kg, der Bär 255). ──
    var MASSSTAB = Object.freeze({ meterJeEinheit: 1 / 3, dichteKgM3: 1000 });
    // ── 0710-4 (rein additiv) — DER BISS ALS STOSS: der Jäger trifft mit seiner Vorhand (Kopf, Hals, Brust) — dieser
    //    Anteil seiner Masse — im Tempo des Ansprungs (VERHALTEN.aktionen.pounce.tempo × tempoEinheit(L)). Sein Impuls
    //    geht durch das EINE Impuls-Gesetz des Wirts wie Klinge, Pfeil und Wagen (vorher: Schaden ohne Rückstoß). ──
    // ── Welle LF 09.10. (rein additiv) — DER KOPF ZIELT: im Ansprung neigt der Jaeger den Kopf auf den Leib des Ziels, in
    //    diesem Bereich (rad, Nase abwaerts positiv wie headX): hoch bis -0,6 (die Kehle eines Stehenden), tief bis 1,0 (die
    //    Flanke eines Kitzes; grasen senkt die Nase mit 0,95 ins Gras); liegt der Leib tiefer als der Kopf, senkt er die Front
    //    bis rumpfNeigung (rad, wie bodyX: die Verbeugung playbow senkt sie um 0,35) — so reicht das Maul an den Ruecken eines
    //    Fuchses. ──
    var BISS = Object.freeze({ masseAnteil: 0.3, kopfNeigung: Object.freeze([-0.6, 1.0]), rumpfNeigung: 0.5 });
    // ── Welle LF 09.10. (rein additiv) — DIE KAMPF-GRÖSSE DES LEIBS: Biss, Haut und Leben eines Tiers folgen der EINEN Masse
    //    seines Leibs (das Volumen der Gestalt × dichteKgM3 — Gattung UND Größe) gegen die Bezugs-Masse refKg, den Wolf der
    //    Größe 1 (64 kg; an ihm ist der Biss geeicht, 8,73 HP am Spieler). Die Kraft des Bisses wächst mit dem Querschnitt der
    //    Kau-Muskeln (∝ m^⅔; Christiansen & Wroe 2007: Beißkraft ∝ Körpermasse^0,6–0,7), die Dicke der Haut mit der Länge
    //    (∝ m^⅓), das Leben mit dem Querschnitt des Leibs (∝ m^⅔). Wirt: _kreaturKampfGroesse in computeCreatureStats (vorher
    //    damage 19,75 und defense 11,9 für jede Gattung und Größe — die Tiere sind tag-gleich). ──
    var KAMPF = Object.freeze({ refKg: 64, biss: 2 / 3, haut: 1 / 3, leben: 2 / 3 });

    // ════════════════════════════════════════════════════════════════════
    // DIE ART-GESTALT (Welle 5, Tour 09: „der Rumpf ist ein Sack auf dünnen Beinen"): die Anatomie je Art als
    // DATEN, gemessen an der Natur (Widerrist W; Wolf: Brusttiefe 0,48 W, Rumpf 1,15 W, Bauch-Aufzug bei 0,68 W,
    // Unterarm 0,08 W, Kopf am Widerrist; Fuchs: Rumpf 1,4 W, Rute 0,9 W buschig, Ohren 0,2 W; Bär: Buckel über
    // dem Widerrist, Rumpf breit und tief, Glieder 1,7×, Sohlen-Pranke; Hirsch: Hals 55° aufrecht, flacher Aufzug,
    // Hufe, Wedel). Der Rumpf ist kein Ellipsoid-Haufen an festen Lab-Koordinaten mehr (sie skalierten nicht mit H:
    // jede Art außer dem Wolf war verzerrt), sondern ein PROFIL über der Bein-Linie: u = 0 Sitzbein … 1 Bug, je
    // Station Oberlinie `oben`, Unterlinie `unten` (×H über/unter der Linie der Bein-Gelenke) und halbe `breit`e.
    // Die Arten mischen sich über die fünf Dials (artGestalt): ein Preset trägt seine Art zu > 99,9999 % (der Rest der
    // Nachbar-Arten liegt unter 1e-6, etwa 7e-7 Fuchs im Wolf — die Gauß-Gewichte schneiden nie hart), die Lab-Regler
    // gleiten stetig zwischen ihnen. Diskrete Merkmale (Pfote, Ohr-Form) nimmt die stärkste Art.
    // prettier-ignore
    var ART_GESTALT = Object.freeze({
        wolf: Object.freeze({
            rumpf: { lang: 0.93, vor: 0.13, hinter: 0.17,
                oben:  [0.09, 0.15, 0.19, 0.205, 0.205, 0.215, 0.235, 0.27, 0.285, 0.24, 0.12],
                unten: [-0.08, -0.12, -0.1, -0.06, -0.07, -0.11, -0.16, -0.19, -0.185, -0.14, -0.04],
                breit: [0.08, 0.12, 0.135, 0.12, 0.11, 0.125, 0.14, 0.145, 0.135, 0.11, 0.075] },
            bein: { dicke: 1.0, distal: 1.1, pfote: "zehe", pfoteGross: 1.55, kralle: 1.0, spur: [0.14, 0.86, 4] },
            hals: { dicke: 1.2, lang: 1.0, tief: 1.0, zulauf: 0.7 },
            kopf: { gross: 1.0, nase: 1.0, ohrForm: "spitz", ohrH: 0.1, ohrB: 0.03, schnauzeL: 1.0, schnauzeB: 1.0, schnauzeH: 1.0,
                schaedelB: 1.0, schaedelH: 1.0, auge: [214, 160, 40], ganasche: 0, kehle: 1 },
            schwanz: { segs: 8, segL: 0.042, wurzel: 0.034, mitte: 0.045, spitze: 0.024, hang: 0.55, fell: 1.6 },
            fell: { lang: 1.5, lauf: 0.25, band: 1 },
            // Grauwolf: Agouti-Sattel dunkel, Flanken grau, Kehle/Bauch/Wangen cremeweiß, Läufe hell rahmgrau, die Rutenspitze
            // schwarz. Die Töne am Commons-Foto „Wolves of Brookfield“ (CC BY 2.0, sonnige Flanke, fell2): die Flanke grau mit
            // kaum Rot (R − B ≈ 20 statt 34 — die Bühne malte sie unter der Sonne oliv), die Läufe rahm (vorher lohfarben
            // [172, 146, 108], am Bild braun), der Sattel neutral dunkelgrau.
            muster: { basis: [158, 152, 140], ruecken: [94, 91, 87], bauch: [222, 214, 198], beine: [204, 194, 176],
                maske: [222, 216, 204], spitze: [38, 34, 30], ohr: [128, 116, 100], spiegel: [158, 152, 140], kehle: [222, 214, 198],
                maehne: [94, 91, 87, 0] },
        }),
        fox: Object.freeze({
            rumpf: { lang: 1.18, vor: 0.12, hinter: 0.15,
                oben:  [0.08, 0.14, 0.18, 0.195, 0.195, 0.2, 0.215, 0.245, 0.255, 0.215, 0.11],
                unten: [-0.07, -0.11, -0.09, -0.055, -0.065, -0.1, -0.15, -0.175, -0.17, -0.13, -0.04],
                breit: [0.068, 0.1, 0.115, 0.1, 0.093, 0.105, 0.118, 0.123, 0.115, 0.093, 0.064] },
            bein: { dicke: 0.85, distal: 1.4, pfote: "zehe", pfoteGross: 1.4, kralle: 0.9, spur: [0.127, 0.82, 4] },
            hals: { dicke: 1.1, lang: 1.0, tief: 1.0, zulauf: 0.7 },
            kopf: { gross: 1.0, nase: 1.0, ohrForm: "spitz", ohrH: 0.15, ohrB: 0.042, schnauzeL: 1.12, schnauzeB: 0.82, schnauzeH: 0.9,
                schaedelB: 0.92, schaedelH: 0.95, auge: [206, 128, 30], ganasche: 0, kehle: 1 },
            schwanz: { segs: 10, segL: 0.058, wurzel: 0.04, mitte: 0.075, spitze: 0.045, hang: 0.3, fell: 2.4 },
            fell: { lang: 1.6, lauf: 0.25, band: 1 },
            // Rotfuchs: rostrot, Kehle/Brust/Bauch/Wangen weiß, schwarze „Strümpfe", schwarze Ohr-Rücken, weiße
            // Rutenspitze.
            muster: { basis: [186, 88, 34], ruecken: [168, 76, 30], bauch: [236, 228, 212], beine: [46, 34, 28],
                maske: [236, 230, 216], spitze: [238, 234, 224], ohr: [38, 30, 26], spiegel: [186, 88, 34], kehle: [236, 228, 212],
                maehne: [168, 76, 30, 0] },
        }),
        bear: Object.freeze({
            rumpf: { lang: 1.05, vor: 0.16, hinter: 0.2,
                oben:  [0.1, 0.17, 0.21, 0.22, 0.23, 0.25, 0.29, 0.345, 0.355, 0.29, 0.14],
                unten: [-0.07, -0.12, -0.16, -0.18, -0.2, -0.22, -0.235, -0.245, -0.235, -0.18, -0.06],
                breit: [0.12, 0.18, 0.2, 0.2, 0.2, 0.21, 0.22, 0.22, 0.21, 0.17, 0.11] },
            bein: { dicke: 1.7, distal: 1.0, pfote: "sohle", pfoteGross: 1.9, kralle: 3.2, spur: [0.14, 1.1, 5] },
            hals: { dicke: 1.3, lang: 0.9, tief: 1.0, zulauf: 0.7 },
            kopf: { gross: 1.45, nase: 0.72, ohrForm: "rund", ohrH: 0.045, ohrB: 0.03, schnauzeL: 0.78, schnauzeB: 1.35, schnauzeH: 1.3,
                schaedelB: 1.25, schaedelH: 1.0, auge: [62, 38, 20], ganasche: 0, kehle: 1 },
            schwanz: { segs: 2, segL: 0.03, wurzel: 0.035, mitte: 0.035, spitze: 0.025, hang: 0.25, fell: 1.2 },
            fell: { lang: 2.0, lauf: 0.6, band: 0.35 },
            // Braunbär: dunkelbraun, die Läufe dunkler, der Fang heller, kein heller Bauch.
            muster: { basis: [96, 64, 40], ruecken: [86, 58, 38], bauch: [74, 50, 34], beine: [56, 38, 26],
                maske: [132, 98, 64], spitze: [96, 64, 40], ohr: [82, 56, 36], spiegel: [96, 64, 40], kehle: [74, 50, 34],
                maehne: [86, 58, 38, 0] },
        }),
        deer: Object.freeze({
            rumpf: { lang: 0.97, vor: 0.11, hinter: 0.15,
                oben:  [0.07, 0.13, 0.165, 0.175, 0.17, 0.175, 0.19, 0.22, 0.23, 0.2, 0.1],
                unten: [-0.08, -0.13, -0.16, -0.19, -0.21, -0.22, -0.23, -0.24, -0.22, -0.16, -0.05],
                breit: [0.065, 0.1, 0.11, 0.11, 0.115, 0.12, 0.12, 0.115, 0.105, 0.085, 0.06] },
            bein: { dicke: 0.85, distal: 1.5, pfote: "huf", pfoteGross: 1.0, kralle: 1.0 },
            hals: { dicke: 1.0, lang: 1.45, tief: 2.2, zulauf: 0.55 },
            kopf: { gross: 1.1, nase: 0.9, ohrForm: "blatt", ohrH: 0.16, ohrB: 0.042, schnauzeL: 1.3, schnauzeB: 0.8, schnauzeH: 1.45,
                schaedelB: 0.85, schaedelH: 0.85, auge: [40, 24, 14], ganasche: 1, kehle: 0.45 },
            schwanz: { segs: 3, segL: 0.034, wurzel: 0.032, mitte: 0.034, spitze: 0.022, hang: 1.15, fell: 0.8 },
            fell: { lang: 0.9, lauf: 0.2, band: 0.6 },
            // Rothirsch (Fund Radeon 5.12.: „das Fell hat keine Zeichnung, einfarbig orange“): die Decke rotbraun, gedämpft (vorher
            // [156, 92, 50] — unter der Tonkurve orange), der Rücken-Sattel dunkler, Bauch graubeige (nie weiß), Läufe und Gesicht
            // graubraun, der Spiegel um den Wedel rahmgelb, die Kehle dunkel und der Hals des Hirschs dunkelbraun (die Mähne;
            // Wikipedia „Red deer“: „reddish-brown“ im Sommer, „greyish-brown with a darker yellowish rump patch“ im Winter, die
            // Mähne der Hirsche im Herbst). `kehle` der Ton der Kehle (die Raubtiere: ihr Bauch), `maehne` [r, g, b, Gewicht am Hals].
            muster: { basis: [128, 82, 56], ruecken: [84, 60, 46], bauch: [176, 158, 134], beine: [100, 82, 68],
                maske: [112, 94, 78], spitze: [214, 196, 160], ohr: [110, 88, 72], spiegel: [226, 206, 162], kehle: [92, 72, 58],
                maehne: [70, 54, 44, 0.6] },
        }),
        // ── DIE ZUGTIERE (Kulturwagen, rein additiv; GATTUNGEN `zug`) ── Sie tragen ihre Art beim Namen (`artGewichte`, ART_ZUG),
        // die alten vier Arten sehen sie nie. Ihre Zeilen tragen Felder, die die alten nicht kennen (artGestalt liest die Felder
        // der Vorlage ART_ZUG.vorlage, das Pferd; jeder Leser fragt sie nur, wo sie stehen — für die alten Arten undefiniert):
        //   bein.pfote "einhuf" — der Huf der Pferde: EIN Zehenspitzen-Huf über dem Fesselkopf, keine Afterklauen (Equidae tragen
        //     nur die dritte Zehe); die Paarhufer (Rind, Büffel, Rentier) tragen "huf", die zwei Schalen des Hirschs.
        //   bein.sprung · knie · glied · roehre · fessel — DAS HINTERBEIN DER FAMILIE im Stand (Grad; sprung 0 = das Bein des
        //     Hirschs, GLIED_WINKEL; `hinterBein`, `baueFuss`): sprung = das Sprunggelenk (Tarsus) vorn zwischen Schienbein und
        //     Röhre, knie = das Kniegelenk hinten zwischen Oberschenkel und Schienbein (0: der Oberschenkel des Hirschs, 35° vor der
        //     Lotrechten), glied = Oberschenkel : Schienbein : Röhre (0: die Lab-Verhältnisse), roehre = der Mittelfuß gegen die
        //     Lotrechte (+ vorwärts), fessel = die hintere Fessel gegen den Boden. Die Hüfte bleibt so hoch wie zuvor.
        //     Equidae: EIN gemessener Satz — Mostafa & Elemmawy 2020, J. Equine Sci. 31: 23, Tab. 1 (17 gesunde Vollblut-Springer,
        //     Seitenbild, Hautmarken): Tarsus 148,9° ± 1,2 (sprung 149), Knie 113,5° ± 2,7 (knie 113,5), Oberschenkel 49,8 cm,
        //     Unterschenkel 53,9 cm, hintere Röhre 37,4 cm (glied). Daraus steht der Oberschenkel 35,4° vor der Lotrechten — das
        //     Lab-Bein trug 35°, nur das Schienbein lag zu schräg (45° statt 31°). Das Lehrbuch nennt 155–165° normal, unter
        //     150–153° säbelbeinig (Adams & Stashak's Lameness in Horses, 6. Aufl., nach TheHorse.com „The Importance of Limb
        //     Conformation“) — am Röntgen- bzw. Augenmaß, die Hautmarken messen enger. roehre 0 — die Röhre lotrecht (Wikipedia
        //     „Equine conformation“: säbelbeinig „the cannon is unable to be put in vertical position“). fessel 53 — hinten
        //     steiler als vorn, 50–55° (Horse Canada, „Assessing hoof angles“; Wikipedia „Pastern“: hinten etwa 49–59°).
        //     Bovidae (Rind, Wasserbüffel): sprung 152 — „The optimal angle at the hocks measures 150 to 155 degrees. A bigger
        //     angle means straight rear legs and a lower angle sickled rear legs“ (SEGES Dänemark, Linear-Beschreibung der
        //     Milchkuh, landbrugsinfo.dk „kar_tekst_incl_tegning_malk_eng“); knie und glied ungemessen (0: der Oberschenkel und
        //     die Verhältnisse des Lab-Beins); roehre 0 wie beim Pferd; fessel 50 — Klauenpfleger stellen über 85 % der
        //     Hinterklauen auf 47–53°, im Mittel 50° (Atkins 2017, WCDS Advances in Dairy Technology 29: 257). Das Rentier trägt 0:
        //     das Bein des Hirschs (Cervidae wie der Buch-Hirsch).
        //   hals.kamm — die MÄHNE als Kamm über der Oberlinie des Halses (Höhe × H; 0 = keine): das Pferd die liegende Mähne, Esel
        //     und Maultier die Stehmähne (Wikipedia de „Hausesel“: „Stehmähne“; Wikipedia „Mule“: „short manes like donkeys“).
        //   hals.wamme — die WAMME (Triel) des Rinds: die Hautfalte unter Hals und Brust (Radius × H; 0 = keine).
        //   kopf.hornL · hornR · hornForm — die HÖRNER der Hornträger (Länge der Krümmung und Radius an der Wurzel × H, die Form
        //     "rind" seitwärts und dann vor-aufwärts, "bueffel" seitwärts-rückwärts im Halbkreis in der Ebene der Stirn — Wikipedia
        //     „Water buffalo“: „horns grow outward and curve in a semicircle, but always remain more or less on the plane of the
        //     forehead“); hornL 0 = keine.
        //   kopf.kuhGeweih — das Geweih der Kuh ÷ das des Bullen (nur das Rentier trägt es in beiden Geschlechtern).
        //   muster.kamm [r, g, b, Gewicht] — die Farbe der Mähne; muster.schweif [r, g, b] — das Schweif-Haar ab der Wurzel (die
        //     alten Arten färben nur die Spitze); muster.aal [r, g, b, Breite] — der Aalstrich längs des Rückgrats (Anteil der
        //     Rumpf-Höhe; 0 = keiner; Wikipedia de „Hausesel“: „Über den Rücken verläuft meistens ein Aalstrich“).
        // Die Rumpf-Profile messen die Art an IHREM Widerrist W (≈ 0,95 H beim Pferd statt 1,15 H beim Hirsch: der schwere Leib
        // trägt bei gleicher Größe nach der Masse mehr Volumen und kürzere Läufe in H) — die Zahl je Art steht am Kopf ihrer Zeile.
        // DAS PFERD (Brauner): W 1,58 m (Wikipedia „Horse“: das größere Reitpferd „start at about 157 cm“), die Rumpf-Länge Bug →
        // Sitzbein ≈ W (das Quadrat-Pferd des Exterieurs), die Brusttiefe ≈ 0,45 W, der Kopf ≈ 0,38 W, die Kruppe so hoch wie der
        // Widerrist, der Rücken leicht gesenkt; die Farbe des Braunen: rotbraun mit schwarzen Beinen, Mähne und Schweif.
        pferd: Object.freeze({
            rumpf: { lang: 0.84, vor: 0.1, hinter: 0.13,
                oben:  [0.09, 0.17, 0.205, 0.2, 0.185, 0.18, 0.185, 0.2, 0.215, 0.19, 0.1],
                unten: [-0.09, -0.144, -0.18, -0.207, -0.221, -0.225, -0.225, -0.221, -0.207, -0.153, -0.054],
                breit: [0.076, 0.114, 0.129, 0.133, 0.137, 0.141, 0.137, 0.129, 0.114, 0.091, 0.061] },
            bein: { dicke: 0.85, distal: 1.25, pfote: "einhuf", pfoteGross: 1.45, kralle: 1.0, sprung: 149, knie: 113.5, glied: [49.8, 53.9, 37.4], roehre: 0, fessel: 53 },
            hals: { dicke: 1.15, lang: 1.3, tief: 2.0, zulauf: 0.6, kamm: 0.045, wamme: 0 },
            kopf: { gross: 1.15, nase: 0.9, ohrForm: "tuete", ohrH: 0.09, ohrB: 0.03, schnauzeL: 1.8, schnauzeB: 0.85, schnauzeH: 1.5,
                schaedelB: 0.9, schaedelH: 0.9, auge: [46, 28, 16], ganasche: 1.2, kehle: 0.55, hornL: 0, hornR: 0, hornForm: "", kuhGeweih: 0 },
            schwanz: { segs: 6, segL: 0.05, wurzel: 0.03, mitte: 0.045, spitze: 0.034, hang: 1.3, fell: 2.0 },
            fell: { lang: 0.7, lauf: 0.2, band: 0 },
            muster: { basis: [132, 74, 42], ruecken: [112, 62, 36], bauch: [146, 92, 58], beine: [34, 28, 24],
                maske: [104, 64, 40], spitze: [28, 22, 18], ohr: [80, 50, 32], spiegel: [132, 74, 42], kehle: [126, 72, 44],
                maehne: [70, 40, 26, 0], kamm: [26, 20, 16, 1], schweif: [26, 20, 16], aal: [0, 0, 0, 0] },
        }),
        // DAS MAULTIER (Pferde-Stute × Esel-Hengst): W 1,44 m (das Pferd auf die Masse des Maultiers, 1,58 × (415/550)^⅓ — Wikipedia
        // „Mule“: die Höhe „more similar to what is seen in horses“); Rumpf und Schweif des Pferds („tail usually covered with long
        // hair like that of horses“), Kopf und Ohren des Esels („longer ears and a heavier head like donkeys“), die kurze Stehmähne.
        // Braun mit mehlhellem Maul und Bauch.
        maultier: Object.freeze({
            rumpf: { lang: 0.84, vor: 0.1, hinter: 0.13,
                oben:  [0.085, 0.165, 0.2, 0.198, 0.185, 0.18, 0.185, 0.2, 0.212, 0.188, 0.1],
                unten: [-0.092, -0.143, -0.179, -0.207, -0.221, -0.225, -0.225, -0.221, -0.207, -0.152, -0.055],
                breit: [0.077, 0.117, 0.133, 0.138, 0.142, 0.145, 0.142, 0.133, 0.117, 0.093, 0.063] },
            bein: { dicke: 0.82, distal: 1.25, pfote: "einhuf", pfoteGross: 1.3, kralle: 1.0, sprung: 149, knie: 113.5, glied: [49.8, 53.9, 37.4], roehre: 0, fessel: 53 },
            hals: { dicke: 1.25, lang: 1.25, tief: 1.9, zulauf: 0.6, kamm: 0.03, wamme: 0 },
            kopf: { gross: 1.3, nase: 0.9, ohrForm: "tuete", ohrH: 0.13, ohrB: 0.042, schnauzeL: 1.7, schnauzeB: 0.85, schnauzeH: 1.5,
                schaedelB: 0.92, schaedelH: 0.92, auge: [46, 28, 16], ganasche: 1.2, kehle: 0.55, hornL: 0, hornR: 0, hornForm: "", kuhGeweih: 0 },
            schwanz: { segs: 6, segL: 0.048, wurzel: 0.028, mitte: 0.04, spitze: 0.03, hang: 1.3, fell: 1.8 },
            fell: { lang: 0.7, lauf: 0.2, band: 0 },
            muster: { basis: [94, 64, 44], ruecken: [80, 54, 38], bauch: [168, 146, 120], beine: [74, 52, 38],
                maske: [172, 150, 124], spitze: [40, 30, 24], ohr: [70, 48, 36], spiegel: [94, 64, 44], kehle: [120, 92, 70],
                maehne: [60, 42, 30, 0], kamm: [52, 36, 26, 1], schweif: [44, 32, 24], aal: [60, 42, 30, 0.05] },
        }),
        // DER ESEL (Hausesel, grau): W 1,04 m (The Donkey Sanctuary: 104 cm, 181 kg); „sehr lange Ohren, Stehmähne und ein Schwanz mit
        // Endquaste“, die Fellfarbe grau mit Aalstrich, „Der Bauch ist weiß, ebenso der Bereich um das Maul und die Augen“
        // (Wikipedia de „Hausesel“). Der Kopf groß zum Leib, der Rumpf kurz und tief.
        esel: Object.freeze({
            rumpf: { lang: 0.82, vor: 0.1, hinter: 0.13,
                oben:  [0.08, 0.16, 0.195, 0.19, 0.178, 0.175, 0.178, 0.19, 0.2, 0.18, 0.1],
                unten: [-0.097, -0.145, -0.184, -0.213, -0.228, -0.233, -0.233, -0.228, -0.213, -0.155, -0.058],
                breit: [0.081, 0.126, 0.144, 0.149, 0.153, 0.158, 0.153, 0.144, 0.126, 0.099, 0.068] },
            bein: { dicke: 0.85, distal: 1.2, pfote: "einhuf", pfoteGross: 1.15, kralle: 1.0, sprung: 149, knie: 113.5, glied: [49.8, 53.9, 37.4], roehre: 0, fessel: 53 },
            hals: { dicke: 1.25, lang: 1.2, tief: 1.8, zulauf: 0.62, kamm: 0.04, wamme: 0 },
            kopf: { gross: 1.4, nase: 0.9, ohrForm: "tuete", ohrH: 0.19, ohrB: 0.055, schnauzeL: 1.6, schnauzeB: 0.88, schnauzeH: 1.5,
                schaedelB: 0.95, schaedelH: 0.95, auge: [46, 28, 16], ganasche: 1.2, kehle: 0.55, hornL: 0, hornR: 0, hornForm: "", kuhGeweih: 0 },
            schwanz: { segs: 7, segL: 0.05, wurzel: 0.026, mitte: 0.022, spitze: 0.042, hang: 1.4, fell: 1.4 },
            fell: { lang: 0.9, lauf: 0.2, band: 0 },
            muster: { basis: [132, 124, 116], ruecken: [112, 106, 100], bauch: [224, 218, 208], beine: [138, 130, 122],
                maske: [226, 220, 210], spitze: [52, 48, 44], ohr: [84, 78, 72], spiegel: [132, 124, 116], kehle: [196, 190, 180],
                maehne: [80, 76, 70, 0], kamm: [70, 64, 60, 1], schweif: [118, 112, 106], aal: [62, 58, 54, 0.07] },
        }),
        // DER ONAGER (Equus hemionus onager, der Persische Halbesel): W 1,16 m (Wikipedia de „Asiatischer Esel“: „für Onager und Khur
        // werden 112 bis 120 cm Schulterhöhe angegeben“), Kopf-Rumpf „über 200 cm“; schlanker und hochbeiniger als der Hausesel, die
        // Ohren länger („länger als die des Echten Esels“), „Schwanzquaste und Mähne weniger ausgeprägt“. Die Farbe (Wikipedia
        // „Onager“): „reddish-brown during the summer“, „a black stripe bordered in white … down the middle of the back“, „The belly,
        // the rump, and the muzzle are white“ — dazu (ebd. de) „der untere Hals und die Beine sind weiß“.
        onager: Object.freeze({
            rumpf: { lang: 0.86, vor: 0.1, hinter: 0.13,
                oben:  [0.08, 0.155, 0.19, 0.185, 0.172, 0.168, 0.172, 0.185, 0.195, 0.175, 0.095],
                unten: [-0.09, -0.14, -0.175, -0.2, -0.21, -0.215, -0.215, -0.215, -0.205, -0.15, -0.055],
                breit: [0.08, 0.125, 0.14, 0.145, 0.148, 0.152, 0.15, 0.142, 0.126, 0.1, 0.068] },
            bein: { dicke: 0.85, distal: 1.25, pfote: "einhuf", pfoteGross: 1.1, kralle: 1.0, sprung: 149, knie: 113.5, glied: [49.8, 53.9, 37.4], roehre: 0, fessel: 53 },
            hals: { dicke: 1.15, lang: 1.25, tief: 1.8, zulauf: 0.6, kamm: 0.032, wamme: 0 },
            kopf: { gross: 1.3, nase: 0.9, ohrForm: "tuete", ohrH: 0.17, ohrB: 0.048, schnauzeL: 1.65, schnauzeB: 0.82, schnauzeH: 1.45,
                schaedelB: 0.9, schaedelH: 0.9, auge: [46, 28, 16], ganasche: 1.2, kehle: 0.55, hornL: 0, hornR: 0, hornForm: "", kuhGeweih: 0 },
            schwanz: { segs: 7, segL: 0.045, wurzel: 0.024, mitte: 0.02, spitze: 0.036, hang: 1.35, fell: 1.2 },
            fell: { lang: 0.8, lauf: 0.2, band: 0 },
            muster: { basis: [178, 124, 80], ruecken: [164, 112, 72], bauch: [236, 228, 214], beine: [230, 222, 206],
                maske: [234, 226, 212], spitze: [44, 34, 28], ohr: [140, 100, 70], spiegel: [232, 224, 208], kehle: [232, 224, 210],
                maehne: [110, 80, 56, 0], kamm: [74, 52, 38, 1], schweif: [150, 106, 70], aal: [48, 36, 28, 0.06] },
        }),
        // DAS RIND (der Ochse des Roten Höhenviehs, rot): W 1,40 m (Wikipedia de „Rotes Höhenvieh“: Kühe 130–140 cm, Bullen 135–145
        // cm; „Die Haarfarbe ist rot, rotbraun bis dunkelbraun“, das „helle Flotzmaul“, behornt). Der Rumpf lang, tief und breit, die
        // Oberlinie gerade, Hüfthöcker und Sitzbein eckig, die Brust tief mit der Wamme; der Hals kurz und dick, der Kopf vor dem
        // Widerrist getragen, der Schwanz bis zum Sprunggelenk mit der Quaste. Die Größe (GATTUNGEN size 5,12; bis Kopf „Gespanne zu
        // Ende“ 5,30) trägt W 1,42 m an der Haut des Rumpfs — mit 5,30 maß die Anatomie-Linse 1,47 m, über dem Band der Bullen.
        rind: Object.freeze({
            rumpf: { lang: 0.84, vor: 0.1, hinter: 0.12,
                oben:  [0.11, 0.175, 0.2, 0.2, 0.195, 0.192, 0.195, 0.205, 0.21, 0.185, 0.1],
                unten: [-0.085, -0.145, -0.188, -0.222, -0.239, -0.248, -0.248, -0.248, -0.239, -0.188, -0.068],
                breit: [0.082, 0.116, 0.13, 0.137, 0.143, 0.143, 0.137, 0.13, 0.116, 0.089, 0.062] },
            bein: { dicke: 0.9, distal: 1.2, pfote: "huf", pfoteGross: 1.5, kralle: 1.0, sprung: 152, knie: 0, glied: [0, 0, 0], roehre: 0, fessel: 50, roehreD: 1.3 },
            hals: { dicke: 1.3, lang: 1.1, tief: 1.7, zulauf: 0.72, kamm: 0, wamme: 0.05 },
            kopf: { gross: 1.3, nase: 1.2, ohrForm: "blatt", ohrH: 0.09, ohrB: 0.04, schnauzeL: 1.05, schnauzeB: 1.25, schnauzeH: 1.5,
                schaedelB: 1.1, schaedelH: 0.95, auge: [40, 26, 16], ganasche: 1.2, kehle: 0.8, hornL: 0.2, hornR: 0.028, hornForm: "rind", kuhGeweih: 0,
                maul: 1.5, maulB: 1.25, stirn: 1.4, ohrKipp: 1.35, tief: 0.05, senke: 0.45 },
            schwanz: { segs: 9, segL: 0.04, wurzel: 0.026, mitte: 0.016, spitze: 0.036, hang: 1.48, fell: 1.2 },
            fell: { lang: 0.6, lauf: 0.2, band: 0 },
            muster: { basis: [142, 62, 36], ruecken: [124, 54, 32], bauch: [134, 62, 38], beine: [122, 56, 34],
                maske: [166, 104, 76], spitze: [64, 36, 26], ohr: [130, 60, 36], spiegel: [142, 62, 36], kehle: [134, 60, 36],
                maehne: [120, 54, 32, 0], kamm: [0, 0, 0, 0], schweif: [118, 54, 32], aal: [0, 0, 0, 0] },
        }),
        // DAS JAPANRIND (das Landrind der Meiji-Zeit, schwarz; Kulturflotte 6.12.): W um 1,18 m (Mishima-Rind, Wikipedia „Mishima
        // cattle“: Bullen 125, Kühe 115 cm; Harada 1996: die Kuh 112,8 cm), der Ahn des Wagyu (Japanisches Schwarzrind). Das Foto
        // des 牛車 (Ayame San 1892, referenz/fernost 005) zeigt ihn: schwarz ohne helles Flotzmaul, gedrungen, der Rumpf tief und
        // kurz, die Läufe kurz und kräftig, der Kopf kurz und breit, die Hörner klein. Gegen das Rind: der Rumpf kürzer (0,78) und
        // tiefer (die Unterlinie bis −0,262), die Läufe dicker (1,08) und am Huf kräftiger, der Hals kurz und dick, die Schnauze
        // kurz (1,1) und breit, die Hörner kürzer (0,13).
        japanrind: Object.freeze({
            rumpf: { lang: 0.78, vor: 0.1, hinter: 0.12,
                oben:  [0.115, 0.18, 0.205, 0.205, 0.2, 0.197, 0.2, 0.208, 0.212, 0.186, 0.1],
                unten: [-0.09, -0.153, -0.198, -0.234, -0.252, -0.262, -0.262, -0.26, -0.25, -0.196, -0.07],
                breit: [0.086, 0.122, 0.137, 0.144, 0.15, 0.15, 0.144, 0.136, 0.121, 0.092, 0.064] },
            bein: { dicke: 1.08, distal: 1.25, pfote: "huf", pfoteGross: 1.6, kralle: 1.0, sprung: 150, knie: 0, glied: [0, 0, 0], roehre: 0, fessel: 50, roehreD: 1.35 },
            hals: { dicke: 1.4, lang: 1.0, tief: 1.75, zulauf: 0.74, kamm: 0, wamme: 0.05 },
            kopf: { gross: 1.25, nase: 1.1, ohrForm: "blatt", ohrH: 0.085, ohrB: 0.04, schnauzeL: 0.85, schnauzeB: 1.3, schnauzeH: 1.5,
                schaedelB: 1.3, schaedelH: 1.0, auge: [40, 26, 16], ganasche: 1.2, kehle: 0.8, hornL: 0.16, hornR: 0.03, hornForm: "rind", kuhGeweih: 0,
                maul: 1.55, maulB: 1.3, stirn: 1.5, ohrKipp: 1.35, tief: 0.06, senke: 0.6 },
            schwanz: { segs: 9, segL: 0.038, wurzel: 0.026, mitte: 0.016, spitze: 0.036, hang: 1.48, fell: 1.2 },
            fell: { lang: 0.6, lauf: 0.2, band: 0 },
            muster: { basis: [34, 30, 28], ruecken: [28, 25, 23], bauch: [42, 38, 35], beine: [30, 27, 25],
                maske: [46, 41, 38], spitze: [22, 20, 18], ohr: [32, 29, 27], spiegel: [34, 30, 28], kehle: [40, 36, 33],
                maehne: [30, 27, 25, 0], kamm: [0, 0, 0, 0], schweif: [26, 24, 22], aal: [0, 0, 0, 0] },
        }),
        // DER WASSERBÜFFEL (Sumpf-Büffel, schiefergrau): W 1,31 m (Wikipedia „Water buffalo“: „129–133 cm for bulls and 120–127 cm for
        // cows“; der Sumpf-Büffel „heavy-bodied and stockily built, with a short body and large belly“, „grey skin at birth, which
        // becomes slate blue later“), die Hörner im Halbkreis in der Ebene der Stirn (oben). Tiefer und breiter als das Rind, die
        // Läufe kürzer, das Haar spärlich, der Kopf gestreckt und tief getragen.
        // DIE KOPFRUHE (Koordinator 6.12.): im Joch trägt er den Kopf tief und fast waagrecht, die Stirn flach nach vorn (Carabao Cart,
        // Albay, Bain News Service, PD; Water buffalo cart Yubu Island, KQuhen, CC BY-SA 4.0) — `senke` flacher als das Rind (0,45), `tief` wie das Rind (0,05)
        wasserbueffel: Object.freeze({
            rumpf: { lang: 0.78, vor: 0.1, hinter: 0.12,
                oben:  [0.12, 0.185, 0.21, 0.205, 0.2, 0.198, 0.2, 0.21, 0.215, 0.19, 0.1],
                unten: [-0.088, -0.153, -0.2, -0.232, -0.248, -0.255, -0.255, -0.248, -0.232, -0.176, -0.065],
                breit: [0.084, 0.122, 0.135, 0.142, 0.149, 0.151, 0.146, 0.135, 0.119, 0.09, 0.061] },
            bein: { dicke: 1.35, distal: 1.3, pfote: "huf", pfoteGross: 2.0, kralle: 1.0, sprung: 152, knie: 0, glied: [0, 0, 0], roehre: 0, fessel: 50, roehreD: 1.6 },
            hals: { dicke: 1.3, lang: 1.05, tief: 1.6, zulauf: 0.75, kamm: 0, wamme: 0 },
            kopf: { gross: 1.3, nase: 1.0, ohrForm: "blatt", ohrH: 0.09, ohrB: 0.04, schnauzeL: 0.8, schnauzeB: 1.5, schnauzeH: 1.6,
                schaedelB: 1.3, schaedelH: 1.0, auge: [36, 24, 16], ganasche: 1.0, kehle: 0.8, hornL: 0.7, hornR: 0.09, hornForm: "bueffel", kuhGeweih: 0, tief: 0.05, senke: 0.3, maul: 1.7, maulB: 1.5, stirn: 1.6 },
            schwanz: { segs: 8, segL: 0.04, wurzel: 0.026, mitte: 0.016, spitze: 0.03, hang: 1.48, fell: 1.0 },
            fell: { lang: 0.4, lauf: 0.2, band: 0 },
            muster: { basis: [82, 84, 90], ruecken: [66, 68, 74], bauch: [96, 98, 104], beine: [70, 72, 78],
                maske: [92, 94, 100], spitze: [40, 40, 44], ohr: [72, 74, 80], spiegel: [82, 84, 90], kehle: [88, 90, 96],
                maehne: [66, 68, 74, 0], kamm: [0, 0, 0, 0], schweif: [60, 62, 68], aal: [0, 0, 0, 0] },
        }),
        // DAS RENTIER (das Zug-Ren der Samen): W 1,10 m (Wikipedia „Reindeer“: „shoulder height is usually 85 to 150 cm“, Länge
        // 162–214 cm). Der Hirsch, gedrungener: breiter und tiefer im Rumpf, kürzer im Hals, die Hufe groß und breit mit kräftigen
        // Afterklauen (der Schnee); das Geweih trägt der Bulle (GATTUNGEN geweih 0,8 W) und die Kuh (kuhGeweih 0,5; ebd.: „Antlers
        // are typically larger on bulls“). Die Farbe graubraun, Hals, Bauch, Spiegel und Schwanz hell (gesetzt am freien Bild).
        rentier: Object.freeze({
            rumpf: { lang: 0.95, vor: 0.11, hinter: 0.14,
                oben:  [0.075, 0.14, 0.175, 0.18, 0.175, 0.178, 0.19, 0.215, 0.225, 0.195, 0.1],
                unten: [-0.082, -0.134, -0.168, -0.197, -0.216, -0.226, -0.23, -0.235, -0.216, -0.158, -0.048],
                breit: [0.068, 0.104, 0.117, 0.117, 0.122, 0.126, 0.124, 0.119, 0.108, 0.086, 0.059] },
            bein: { dicke: 0.85, distal: 1.4, pfote: "huf", pfoteGross: 1.45, kralle: 1.0, sprung: 0, knie: 0, glied: [0, 0, 0], roehre: 0, fessel: 0 },
            hals: { dicke: 1.15, lang: 1.3, tief: 2.0, zulauf: 0.6, kamm: 0, wamme: 0 },
            kopf: { gross: 1.15, nase: 0.95, ohrForm: "blatt", ohrH: 0.11, ohrB: 0.04, schnauzeL: 1.3, schnauzeB: 0.9, schnauzeH: 1.45,
                schaedelB: 0.9, schaedelH: 0.88, auge: [40, 24, 14], ganasche: 1, kehle: 0.5, hornL: 0, hornR: 0, hornForm: "", kuhGeweih: 0.5 },
            schwanz: { segs: 3, segL: 0.034, wurzel: 0.034, mitte: 0.036, spitze: 0.024, hang: 1.1, fell: 0.9 },
            fell: { lang: 1.3, lauf: 0.2, band: 0.3 },
            muster: { basis: [116, 98, 80], ruecken: [90, 76, 64], bauch: [214, 206, 190], beine: [84, 70, 58],
                maske: [104, 90, 76], spitze: [226, 220, 206], ohr: [104, 88, 74], spiegel: [226, 220, 206], kehle: [214, 206, 190],
                maehne: [210, 202, 186, 0.6], kamm: [0, 0, 0, 0], schweif: [226, 220, 206], aal: [0, 0, 0, 0] },
        }),
    });
    // DAS SOLL der Art in Zahlen (Welle 5, die Natur-Bänder; gemessen von gate:tier-anatomie an der gebackenen Haut
    // der Ruhe-Pose, normiert auf den Widerrist W): widerristM = W in Metern (× MASSSTAB), brustTiefe = Widerrist bis
    // Brustbein, aufzug = Höhe der Bauch-Linie an der Flanke, rumpf = Rumpf-Länge auf halber Höhe, unterarm = Tiefe des
    // Vorderlaufs bei 0,3 W, kopfHoehe = Scheitel über dem Boden, ohr = Ohr-Höhe, rute = Ruten-Länge, kopfFrei = Anteil
    // der Kopf-Länge vor der Leib-Haut in Kopf-Höhe (der Kopf sitzt VOR dem Hals, nie in ihm), halsBreite = Breite der
    // Leib-Haut auf 60 % des Wegs Schulter → Kopf (ohne Fell-Schalen). Das Muster:
    // kontrast = Helligkeit Bauch / Rücken-Sattel, lauf = Läufe / Flanke, spitze = Rutenspitze / Flanke.
    // DER HIRSCH (Fund Radeon 5.12., Lama-Hals ohne Kehlgang, ohne Geweih, einfarbig): halsWinkel = die Kammlinie des Halses in
    // Grad (freies Bild Cervus_elaphus_11: Widerrist → Genick 46–47°; Vidal, Graf & Berthoz 1986: die Halswirbel ruhen steil),
    // halsZulauf = Hals-Tiefe am Kopf ÷ am Bug (am Bild 0,5–0,57), ganasche = Kopf-Tiefe hinten ÷ Fang (am Bild ≈ 2,1), kehle =
    // Hals am Kopf ÷ Kopf hinten (≈ 0,7, der Kehlgang). sattel = Flanke ÷ Rücken, spiegel = Keulen-Fleck ÷ Flanke, maehne =
    // Flanke ÷ Hals. Das Geweih des Buch-Hirschs (7 Jahre, die Brunft): geweihM = die weiteste Spitze von der Rose in m
    // (Stange 0,7–0,9 m, wildlifeonline; die Sehne der gebogenen Stange kürzer), geweihEnden je Stange (12–15 Enden beim
    // reifen Hirsch), geweihJahr = Stange in der Brunft − nach dem Abwurf (die Pose liest die Jahres-Uhr der Welt).
    // prettier-ignore
    var ANATOMIE_SOLL = Object.freeze({
        wolf: { widerristM: [0.7, 0.9], brustTiefe: [0.42, 0.52], aufzug: [0.6, 0.75], rumpf: [1.1, 1.32],
            unterarm: [0.06, 0.1], kopfHoehe: [0.95, 1.2], ohr: [0.09, 0.16], rute: [0.4, 0.65],
            kontrast: [1.6, 3.2], lauf: [0.9, 1.4], spitze: [0, 0.5], kopfFrei: [0.5, 1], halsBreite: [0.13, 0.22] },
        fox: { widerristM: [0.35, 0.52], brustTiefe: [0.4, 0.52], aufzug: [0.6, 0.75], rumpf: [1.35, 1.65],
            unterarm: [0.05, 0.09], kopfHoehe: [1.0, 1.25], ohr: [0.13, 0.22], rute: [0.7, 1.0],
            kontrast: [1.6, 3.2], lauf: [0, 0.5], spitze: [1.5, 3.0], kopfFrei: [0.5, 1], halsBreite: [0.11, 0.2] },
        bear: { widerristM: [0.9, 1.3], brustTiefe: [0.5, 0.65], aufzug: [0.4, 0.58], rumpf: [1.35, 1.7],
            unterarm: [0.12, 0.2], kopfHoehe: [0.8, 1.0], ohr: [0.06, 0.13], rute: [0, 0.1],
            kontrast: [0.6, 1.1], lauf: [0, 0.8], spitze: [0.8, 1.2], kopfFrei: [0.5, 1], halsBreite: [0.18, 0.3] },
        deer: { widerristM: [0.9, 1.25], brustTiefe: [0.36, 0.5], aufzug: [0.55, 0.72], rumpf: [0.95, 1.2],
            unterarm: [0.05, 0.08], kopfHoehe: [1.25, 1.6], ohr: [0.09, 0.2], rute: [0.05, 0.2],
            kontrast: [1.5, 3.0], lauf: [0.8, 1.2], spitze: [1.4, 3.0], kopfFrei: [0.5, 1], halsBreite: [0.08, 0.15],
            halsWinkel: [40, 52], halsZulauf: [0.4, 0.68], ganasche: [1.8, 2.6], kehle: [0.45, 0.85],
            sattel: [1.25, 2.0], spiegel: [1.3, 2.2], maehne: [1.3, 2.0],
            geweihM: [0.55, 1.0], geweihEnden: [5, 8], geweihJahr: [0.99, 1.01] },
        // DIE ZUGTIERE (Kulturwagen, additiv): der Widerrist in m und die Masse in kg (masseKg: das Volumen der geschlossenen Haut ×
        // MASSSTAB.dichteKgM3, dieselbe Zahl wie stamm `_leibVolumen`), die Bänder aus den öffentlichen Daten der Art (die Größe
        // in GATTUNGEN folgt denselben Quellen); wo die Quelle nur einen Wert nennt, ± 5 % im Widerrist (der Variationskoeffizient
        // linearer Maße, GATTUNG_STREUUNG) und ± 15 % in der Masse (∝ Länge³). familie = das Taxon (wie SINNES_GESETZ.art), kein Band.
        //   Pferd W 1,58 (Wikipedia „Horse“: das größere Reitpferd „start at about 157 cm“), 500–600 kg (ebd., der Wagen- und
        //     Kutschschlag) — Equidae.
        //   Maultier W 1,44 (1,58 × (415/550)^⅓, Wikipedia „Mule“: die Höhe „more similar to what is seen in horses“), „median weight
        //     range … 370 and 460 kg“ (ebd.) — Equidae.
        //   Esel W 1,04 und 181 kg (The Donkey Sanctuary, Gewichts-Schätzer: der Esel von 104 cm trägt 181 kg) — Equidae.
        //   Onager W 1,17, „weighs about 200–260 kg“ (Wikipedia „Onager“) — Equidae.
        //   Rind W 1,30–1,45 (Wikipedia de „Rotes Höhenvieh“: Kühe 130–140 cm, Bullen 135–145 cm), 500–950 kg (ebd.: Kühe 500–700,
        //     Bullen 750–950 kg; der Ochse dazwischen) — Bovidae.
        //   Wasserbüffel W 1,31, „300–550 kg“ (Wikipedia „Water buffalo“, der Sumpf-Büffel) — Bovidae.
        //   Rentier W „usually 85 to 150 cm“, Kühe 80–120, Bullen 159–182 kg (Wikipedia „Reindeer“) — Cervidae.
        pferd: { widerristM: [1.5, 1.66], masseKg: [500, 600], familie: "equidae" },
        maultier: { widerristM: [1.37, 1.51], masseKg: [370, 460], familie: "equidae" },
        esel: { widerristM: [0.99, 1.09], masseKg: [154, 208], familie: "equidae" },
        onager: { widerristM: [1.11, 1.23], masseKg: [200, 260], familie: "equidae" },
        rind: { widerristM: [1.3, 1.45], masseKg: [500, 950], familie: "bovidae" },
        wasserbueffel: { widerristM: [1.24, 1.38], masseKg: [300, 550], familie: "bovidae" },
        rentier: { widerristM: [0.85, 1.5], masseKg: [80, 182], familie: "cervidae" },
        // Japanrind W 1,12–1,26 (Mishima: Kühe 112,8–117 cm, Bullen 125 cm — Harada 1996, TWRA, Wikipedia), 261–517 kg (die Kuh mit
        //   60 Monaten bis zum Ochsen mit 36) — Bovidae.
        japanrind: { widerristM: [1.12, 1.26], masseKg: [261, 517], familie: "bovidae" },
    });
    // Die Mischung: Gewicht je Art aus dem Abstand der Dials (je Dial über seine Lab-Spanne normiert), scharf
    // (σ² = 0,01 — die vier Presets liegen ≥ 0,37 auseinander, ein Preset ist seine Art zu > 99,99 %).
    var ART_SPANNE = Object.freeze({ size: 3, neck: 0.25, leg: 0.2, diet: 1, build: 1 });
    // DIE ZUGTIERE TRAGEN IHRE ART BEIM NAMEN (Kulturwagen, additiv): GATTUNGEN `zug` ist die Nummer ihrer Zeile in `ART_ZUG.arten`
    // (1 = Pferd …) — ihre Gestalt mischt nicht über den Abstand der Dials. Gemessen: die Population einer Welt (gattungDerWelt, cv
    // 0,05, ± 2,5 σ) streut Rind und Wasserbüffel über ihren Abstand (0,25 der Spannen), eine Gauß-Mischung goss den Büffel der
    // Saat „s1“ als Rind; Pferd und Maultier liegen 0,15 auseinander. Die Dials (Größe, Hals, Lauf, Bau) formen die Art weiter, die
    // Art selbst bleibt. Die alten Gattungen (ohne `zug`) mischen wie zuvor, nur unter sich — die Schleife überspringt jede Zeile
    // mit `zug`, ihre Summen laufen in derselben Folge (Bit für Bit). `vorlage`: die Art, deren Felder die Gestalt der Zugtiere liest
    // (sie tragen mehr Felder als die alten Arten; die alte Gruppe liest den Wolf).
    var ART_ZUG = Object.freeze({
        arten: Object.freeze(["pferd", "maultier", "esel", "onager", "rind", "wasserbueffel", "rentier", "japanrind"]),
        vorlage: "pferd",
    });
    function artGewichte(P) {
        // der Lauf des Buchs (`legArt`, deriveTierParams): das Jungtier trägt längere Läufe und bleibt seine Art
        var leg = typeof P.legArt === "number" ? P.legArt : P.legLen;
        var d = { size: P.size, neck: P.neckLen, leg: leg, diet: P.diet, build: P.build };
        var w = {},
            sum = 0,
            best = null;
        if (P.zug) {
            var zArt = ART_ZUG.arten[Math.round(P.zug) - 1];
            if (!zArt) throw new Error("artGewichte: zug " + P.zug + " nennt keine Art (ART_ZUG.arten)");
            w[zArt] = 1;
            return { w: w, art: zArt };
        }
        for (var id in ART_GESTALT) {
            var g = GATTUNGEN[id];
            if (g.zug) continue;
            var q = 0;
            for (var k in ART_SPANNE) {
                var x = (d[k] - g[k]) / ART_SPANNE[k];
                q += x * x;
            }
            w[id] = Math.exp(-q / 0.01);
            sum += w[id];
            if (!best || w[id] > w[best]) best = id;
        }
        // Weit weg von jeder Art (sum ≈ 0): die nächste trägt allein.
        if (!(sum > 1e-12)) {
            for (var id2 in w) w[id2] = id2 === best ? 1 : 0;
            sum = 1;
        }
        for (var id3 in w) w[id3] /= sum;
        return { w: w, art: best };
    }
    // Die gemischte Gestalt: Zahlen und Profile gewichtet, Wörter von der stärksten Art; ref = die Art-Dials (für
    // die Statur-Modulation: der Regler bleibt innerhalb einer Art lebendig).
    // DIE FELDER EINER ART ÜBER IHRER VORLAGE (Kopf „Rindskopf“): artGestalt liest nur die Felder der Vorlage (Wolf bzw. Pferd); was
    // nur eine Gruppe trägt, steht hier und geht unverändert durch — das Maul der Rinder (kopf.maul · maulB · stirn · ohrKipp) und
    // ihre Röhre (bein.roehreD), der tiefe Ansatz und die Ruhe-Neigung ihres Kopfs (kopf.tief · senke). Eine Art ohne das Feld bleibt Bit für Bit, wie sie war.
    var ART_GESTALT_EIGEN = Object.freeze({ kopf: Object.freeze(["maul", "maulB", "stirn", "ohrKipp", "tief", "senke"]), bein: Object.freeze(["roehreD", "spur"]) });
    // (rein) DIE MISCHUNG DER ARTEN: Σ w · v mit Σ w = 1 ist konvex — ihr Wert liegt in der Hülle [min v, max v] der Arten, die
    // Gewicht tragen (Rockafellar 1970, Convex Analysis Thm. 2.3: die konvexe Kombination liegt in der konvexen Hülle). Die Summe in
    // Gleitkomma rundet aus ihr heraus — vier Einsen mit den Gewichten 0,1 · 0,1 · 0,7 · 0,1 normiert geben 1 + 2⁻⁵² (18.12.: der Fuchs am neuen Ort trug
    // fell.band 1.0000000000000002, der Ofen warf, drei Heilungen fielen, die Welt lud neu; 381 von 118 098 Dials im Gitter). Die
    // Summe läuft wie bisher in derselben Folge (Bit für Bit in der Hülle), nur ihr Rundungs-Überschuss fällt an die Hülle zurück.
    // `offen` (die Mutante): die rohe Summe
    function artMischung(werte, gewichte, offen) {
        var s = 0,
            lo = Infinity,
            hi = -Infinity;
        for (var i = 0; i < werte.length; i++) {
            s += gewichte[i] * werte[i];
            if (gewichte[i] > 0) {
                if (werte[i] < lo) lo = werte[i];
                if (werte[i] > hi) hi = werte[i];
            }
        }
        return offen || !(lo <= hi) ? s : s < lo ? lo : s > hi ? hi : s;
    }
    // DER SELBSTTEST DER MISCHUNG (beim Laden): vier Arten mit Band 1, Gewichte 0,1 · 0,1 · 0,7 · 0,1 durch ihre Gleitkomma-Summe
    // normiert wie artGewichte, mischen
    // genau 1; die Mutante „offen“ (die rohe Summe, der Stand bis 18.12.) liegt darüber
    var _amW = [0.10000000000000002, 0.10000000000000002, 0.7000000000000001, 0.10000000000000002], _am1 = [1, 1, 1, 1]; // prettier-ignore
    if (artMischung(_am1, _amW) !== 1 || !(artMischung(_am1, _amW, true) > 1)) throw new Error("artMischung: vier Einsen mischen " + artMischung(_am1, _amW) + ", die rohe Summe " + artMischung(_am1, _amW, true) + " (Soll genau 1, die Mutante > 1)"); // prettier-ignore
    function artGestalt(P) {
        var g = artGewichte(P);
        var mische = function (pfad) {
            var werte = [],
                gew = [];
            for (var id in g.w) {
                var v = ART_GESTALT[id];
                for (var i = 0; i < pfad.length; i++) v = v[pfad[i]];
                if (typeof v === "string") return ART_GESTALT[g.art][pfad[0]][pfad[1]];
                werte.push(v);
                gew.push(g.w[id]);
            }
            var reihe = werte.find(Array.isArray);
            if (!reihe) return artMischung(werte, gew);
            // eine Reihe mischt Glied für Glied; eine Art ohne die Reihe oder mit kürzerer Reihe trägt dort nichts bei
            return reihe.map(function (_v, j) {
                var wj = [],
                    gj = [];
                for (var k = 0; k < werte.length; k++) if (Array.isArray(werte[k]) && j < werte[k].length) wj.push(werte[k][j]), gj.push(gew[k]); // prettier-ignore
                return artMischung(wj, gj);
            });
        };
        var out = { art: g.art, gewichte: g.w };
        // die Felder der Vorlage der Gruppe (die Zugtiere tragen mehr Felder als die alten Arten, `ART_ZUG`)
        var vorlage = P.zug ? ART_GESTALT[ART_ZUG.vorlage] : ART_GESTALT.wolf;
        for (var teil in vorlage) {
            out[teil] = {};
            for (var feld in vorlage[teil]) out[teil][feld] = mische([teil, feld]);
        }
        // die Felder einer Art über der Vorlage (das Maul und die Röhre der Rinder, ART_GESTALT_EIGEN): sie mischen nicht, sie gehören
        // der Art, die das Gewicht trägt — die Vorlage kennt sie nicht, ihr Leser nimmt ohne sie 1
        for (var teilE in ART_GESTALT_EIGEN)
            ART_GESTALT_EIGEN[teilE].forEach(function (feldE) {
                var vE = ART_GESTALT[g.art][teilE] && ART_GESTALT[g.art][teilE][feldE];
                if (vE !== undefined && out[teilE]) out[teilE][feldE] = vE;
            });
        var ref = { build: 0 };
        for (var id4 in g.w) ref.build += g.w[id4] * GATTUNGEN[id4].build;
        out.ref = ref;
        return out;
    }

    // DIE AUGEN-FARBE DER ART (Integration W5-Körper, EINE Quelle für Lab und Ofen): die Iris aus ART_GESTALT.kopf.auge
    // (sRGB-Absicht: Wolf · Fuchs Bernstein, Bär · Hirsch dunkelbraun), die Glut ein fester Anteil davon — vorher las das
    // Lab das feste Bernstein der Material-Tabelle (0xeec040, Glut 0x442200) für jede Art, der Ofen die Art.
    function tierAuge(P) {
        var a = artGestalt(P).kopf.auge,
            g = TIER_MATERIAL_KLASSEN.tierauge.glut;
        var hex = function (r, gr, b) {
            return (Math.round(r) << 16) | (Math.round(gr) << 8) | Math.round(b);
        };
        return { farbe: hex(a[0], a[1], a[2]), glut: hex(a[0] * g, a[1] * g, a[2] * g) };
    }

    // ════════════════════════════════════════════════════════════════════
    // DAS FELL-MUSTER (Welle 5, die Farbe je Ort): wo ein Haut-Punkt am Tier liegt, entscheidet seine Farbe — der
    // Rücken-Sattel (oberes Drittel des Rumpf-Querschnitts), der helle Bauch und die Kehle (unteres Drittel), die
    // Läufe (unter Ellbogen und Knie), der Fang und die Wangen, die Ohr-Rücken, die Rutenspitze, der Spiegel (Keulen-
    // Fleck). Eingang: P (Allometrie), M (bauTier.masse: Rumpf-Stützstellen + Kopf-Lage), der Punkt im Wurzel-Raum der
    // Ruhe-Pose und sein Gelenk (Bone-Name; der Ofen mischt über die Haut-Gewichte). Ausgang: sRGB 0..255 (das FARB-
    // GESETZ rechnet der Ofen). Reine Mathe (MESHFREI §8): Lab und Welt lesen dieselbe Farbe.
    var BEIN_UNTEN = Object.freeze({ flL: 1, flP: 1, frL: 1, frP: 1, hlC: 1, hlP: 1, hrC: 1, hrP: 1 });
    var BEIN_OBEN = Object.freeze({ flU: 1, frU: 1, hlT: 1, hrT: 1, legFL: 1, legFR: 1, legHL: 1, legHR: 1 });
    // DIE ZONE DES FELLS (fell1, die Haarlänge als Funktion der Lage am Leib): unter Ellbogen und Knie (BEIN_UNTEN — dieselben
    // Läufe wie das Muster) trägt jede Art kurzes, DICHTES, anliegendes Haar — `fell.lauf` der Art × die Länge ihrer Zeile, die
    // Dichte `dicht` × der Median des Haar-Rasters (der Ofen, TIER_FELL: das Raster bleibt das der Lab-Strähnen). Quelle: NPS North
    // Cascades „Wolf Description and Biology“ (das Winterfell 2,5 in ≈ 63 mm dick, Grannen bis 5 in ≈ 127 mm am Rumpf) gegen das
    // Commons-Foto „Wolves of Brookfield“ (CC BY 2.0, der stehende Wolf: Lauf glatt, Haar ≈ ein Fünftel der Rumpf-Decke) — Band
    // Lauf ÷ Rumpf 0,15–0,3; das Huftier 0,2 (der Stand von HUF_LAUF.haar, gtx-reh-gestalt), der Bär 0,6 (zottige Läufe). Bis fell1
    // trugen Wolf, Fuchs und Bär am Lauf die Länge des Rumpfs (Lauf ÷ Rumpf 1,0–1,1) bei einem Zehntel bis einem Viertel der Dichte —
    // die Locke war unsichtbar, die Wolle lag als glatte Wurst um den Lauf: das Bild las nackte Haut. Das Raster der Locke folgt
    // der Länge (der Ofen: Haar-Zellen ÷ `lang`): jedes Haar ist etwa vier Zellen lang wie am Rumpf (fellSchaleBild) — mit dem Raster
    // des Rumpfs lag eine Locke des kurzen Laufs halb so breit wie der Lauf und zeichnete Streifen. Nie null: eine Art mit Fell
    // ohne Länge am Lauf bricht beim Namen.
    var FELL_ZONE = Object.freeze({ lauf: Object.freeze({ dicht: 1 }) });
    function fellZone(P, teil) {
        if (!BEIN_UNTEN[teil]) return null;
        var lang = artGestalt(P).fell.lauf;
        if (!(lang > 0)) throw new Error("fellZone: die Art trägt am Lauf (" + teil + ") kein Haar — fell.lauf " + lang);
        return { lang: lang, dicht: FELL_ZONE.lauf.dicht };
    }
    // DER SELBSTTEST „kein Lauf mit Länge 0“ (fell1): beim Laden des Buchs, an jedem Leser (Welt, Studio, node) — jede Art der
    // Tafel trägt am Rumpf und am Lauf Haar; `artGestalt` mischt die Arten konvex, also trägt auch jede Mischung Haar am Lauf
    for (var fzId in ART_GESTALT) {
        var fz = ART_GESTALT[fzId].fell;
        if (!(fz && fz.lang > 0 && fz.lauf > 0)) throw new Error("ART_GESTALT." + fzId + ".fell: kein Haar am Lauf (lang " + (fz && fz.lang) + ", lauf " + (fz && fz.lauf) + ")"); // prettier-ignore
        Object.freeze(fz);
    }
    // DER SELBSTTEST „das Fell zeigt Haar“ (fell3, beim Laden): der Stapel unter dem Klump trifft jede Schale über der Wolle (der
    // Scheitel zeigt die Wolle, die Klumpen stehen bis zur äußersten Schale — Anteil je Schale > 5 %, die Wolle unter der Hälfte);
    // jede Art trägt eine Stärke des Bands in [0, 1]; die Schalen einer Art mit Band tragen am Grund-Ton ihres Musters (Rumpf) eine
    // Spitze, die höchstens 0,6 × so hell ist wie das Band (der Luma-Wechsel längs der Flanke); der Stapel jeder Art zeigt im Mittel
    // ihren Ton × mittel.ton (nah und fern gleich, Abweichung < 0,1 %); ihre Bäuche heller als Luma 0,6 tragen kein Band.
    (function () {
        var A = FELL_STAPEL.anteil,
            S = FELL_STAPEL.schalen,
            FS = FELL_SCHALE;
        if (!(A[0] < 0.5 && A.every(function (a) { return a > 0.05; }))) throw new Error("FELL_STAPEL: der Klump trifft die Schalen nicht (" + A.map(function (a) { return a.toFixed(3); }) + ")"); // prettier-ignore
        var lin = function (c) {
            return c.map(function (v) {
                v /= 255;
                return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
            });
        };
        var luma = function (c) {
            return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        };
        for (var bId in ART_GESTALT) {
            var mu = ART_GESTALT[bId].muster,
                st = ART_GESTALT[bId].fell.band;
            if (!(st >= 0 && st <= 1)) throw new Error("ART_GESTALT." + bId + ".fell.band: keine Stärke des Bands in [0, 1] (" + st + ")"); // prettier-ignore
            if (!mu) continue;
            var ton = lin(mu.basis),
                k = fellBandTraeger(luma(ton)) * st,
                kontrast = luma(fellSchalenTon(ton, S[3], st)) / luma(fellSchalenTon(ton, S[2], st));
            if (k > 0.9 && !(kontrast <= 0.6)) throw new Error("fellBand " + bId + ": die Spitze liest " + kontrast.toFixed(2) + " × das Band — kein Wechsel längs des Haars"); // prettier-ignore
            var lm = 0;
            S.forEach(function (t, i) {
                lm += A[i] * (i === 0 ? FS.mittel.ton * FELL_BAND.scheitel : FS.wurzel + (FS.spitze - FS.wurzel) * t) * luma(fellSchalenTon(ton, t, st));
            });
            if (Math.abs(lm - luma(ton) * FS.mittel.ton) > 1e-3 * luma(ton)) throw new Error("fellSchalenTon " + bId + ": der Stapel liest im Mittel Luma " + lm.toFixed(4) + " statt " + (luma(ton) * FS.mittel.ton).toFixed(4)); // prettier-ignore
            if (luma(lin(mu.bauch)) > 0.6 && fellBandTraeger(luma(lin(mu.bauch))) > 0) throw new Error("fellBand " + bId + ": der helle Bauch trägt ein Band"); // prettier-ignore
        }
    })();
    // DIE NAH-STUFE DES FELLS AM SCHIRM (fell4): die Schalen zeichnen, solange das Tier am Schirm, der zeichnet, groß steht — sein
    // projizierter Durchmesser (die Kugel um die Schalen, Radius `r` in m bei Größe 1) trägt mindestens `schirm` der Schirmhöhe.
    // Epic, UE 4.26 FSkeletalMeshLODInfo.ScreenSize: der projizierte Durchmesser der Kugel des Modells am Schirm, 0,5 = der halbe
    // Schirm. Band (fell4, 8.12.): das kleinste Fell-Tier (Reh, r 0,59 m) trägt sein Fell bis 8 m an JEDEM Schirm (≥ 8 m bei 360
    // Zeilen) → 0,08: Reh 9,6 m · Fuchs (r 0,69) 11,2 m · Wolf (r 0,80) 13,1 m · Hirsch und Bär (r 1,1) 18 m im Sichtfeld 75°, das
    // Fernglas rückt sie hinaus. Bis fell4 schaltete die Höhe des Schalen-Stapels gegen einen Bildpunkt (`_fellHoehe`, Reh 1,8 mm →
    // 0,42 m an 360 Zeilen, IM Tier): kein Bild der Welt trug je Fell. `hyst` die Hysterese der Wahl (hinein unter (1 − h), hinaus
    // über (1 + h) der Grenze), wie jede Stufe am Auge (LOD_AUGE.tafel hyst).
    var FELL_NAH = Object.freeze({ schirm: 0.08, hyst: 0.1 });
    // die Grenze der Nah-Stufe in m bei Größe 1: `r` der Radius der Kugel (m), `f` die Brennweite des Schirms in Bildpunkten
    // (LOD_AUGE.brennweite: Zeilen ÷ 2·tan(Sichtfeld/2)), `zeilen` seine Höhe — der Durchmesser 2·r·f/d trägt schirm × zeilen
    function fellNahGrenze(r, f, zeilen) {
        if (!(r > 0 && f > 0 && zeilen > 0)) throw new Error("fellNahGrenze: Radius, Brennweite und Zeilen > 0 (" + r + ", " + f + ", " + zeilen + ")"); // prettier-ignore
        return (2 * r * f) / (FELL_NAH.schirm * zeilen);
    }
    // die Stufe am Abstand `d` (m, Größe 1): 0 = die Schalen, 1 = die Haut allein; `cur` die Stufe davor (ohne: die Grenze selbst)
    function fellNahStufe(r, d, f, zeilen, cur) {
        var ab = fellNahGrenze(r, f, zeilen),
            h = FELL_NAH.hyst;
        return d > (cur === 1 ? ab * (1 - h) : cur === 0 ? ab * (1 + h) : ab) ? 1 : 0;
    }
    // DER SELBSTTEST „das Fell trägt, wo das Tier groß steht“ (fell4, beim Laden): Reh, Fuchs, Wolf (die Radien ihrer Schalen-Kugel,
    // gemessen am Labor) tragen auf 2 und 8 m Fell und auf 32 m keins — an 360 und an 1080 Zeilen (75°), ob sie von nah oder fern
    // kommen; das Fernglas (20°) hält das Fell weiter hinaus
    (function () {
        var f = function (z, fov) {
            return z / (2 * Math.tan((fov * Math.PI) / 360));
        };
        [["reh", 0.589], ["fuchs", 0.688], ["wolf", 0.805]].forEach(function (a) {
            [360, 1080].forEach(function (z) {
                [[2, 0], [8, 0], [32, 1]].forEach(function (e) {
                    [0, 1].forEach(function (cur) {
                        var st = fellNahStufe(a[1], e[0], f(z, 75), z, cur);
                        if (st !== e[1]) throw new Error("FELL_NAH " + a[0] + " auf " + e[0] + " m an " + z + " Zeilen (von " + (cur ? "fern" : "nah") + "): Stufe " + st + " statt " + e[1]); // prettier-ignore
                    });
                });
            });
            if (!(fellNahGrenze(a[1], f(360, 20), 360) > 3 * fellNahGrenze(a[1], f(360, 75), 360))) throw new Error("FELL_NAH " + a[0] + ": das Fernglas rückt die Grenze nicht hinaus"); // prettier-ignore
        });
    })();
    // DIE PFOTE DER ART (fell2, die Gestalt folgt der Art): die Spur des Raubtiers ist eine Funktion seiner Art — `bein.spur`
    // [Länge ÷ H, Breite ÷ Länge, Zehen] — Grauwolf: Vorderspur 89–130 × 73–124 mm (NPS Mount Rainier „Carnivore Tracks“ 2021),
    // Mitte 110 × 95 mm am Widerrist 0,75 m: 0,14 H, Breite 0,86 der Länge; Rotfuchs 0,127 H · 0,82 (dieselbe Elle am Widerrist
    // 0,4 m); Bär fünf Zehen im Bogen vor dem breiten Ballen (Breite 1,1 der Länge, Vermutung bis zur Seite). Vier Zehen der Hunde
    // stehen symmetrisch, die zwei mittleren vorn, die äußeren zurück; jede Zehe gewölbt über ihrem Ballen, die Kralle vorn. Bis
    // fell2 lagen vier Fell-Kugeln von 0,016 H im smin der Haut (Verrundung 0,035 H, Raster 0,02 H) — sie schmolzen zu EINEM Fladen,
    // breiter (0,13 H) als lang (0,09 H). Die Zehen bleiben darum eigene Teile (`__zehe`, der Ofen gießt sie neben der Haut).
    // Rückgabe in den Einheiten der unskalierten Pfote (bauTier skaliert die Gruppe mit pfoteGross): { L, B, sohle, ballen,
    // sohleFell, zehen: [{ x, z, r, sc }], kralleR }.
    var PFOTE = Object.freeze({
        sohle: Object.freeze([-0.0142, -0.0114]), // die Sohle vorn | hinten (unskaliert; die Ballen-Unterkante vor fell2: der Stand)
        hinten: 0.9, // die Hinterpfote ÷ die vordere (die Hinterspur des Wolfs ist schmaler und kürzer)
        // die Lagen × B (quer) · × L (längs) vor dem Ende der Mittelhand (der Ursprung der Pfote): der Ballen unter ihm, die Sohle
        // reicht bis unter die Zehen, deren hintere Hälfte in ihr sitzt — jede Zehe ein Wulst der Pfote, kein Kiesel davor
        vier: Object.freeze({ r: 0.13, mitte: Object.freeze([0.165, 0.5]), aussen: Object.freeze([0.4, 0.33]) }),
        fuenf: Object.freeze({ r: 0.09, weit: 0.2, vorn: 0.45, bogen: 0.12 }),
        zehe: Object.freeze([0.95, 0.9, 1.25]), // die gewölbte Zehe (sc)
        ballen: Object.freeze({ r: 0.2, sc: Object.freeze([1.35, 0.35, 1.05]), z: -0.05 }),
        sohleFell: Object.freeze({ r: 0.3, sc: Object.freeze([1.25, 0.6, 1.2]), z: 0.08 }),
        kralle: 0.28, // × r der Zehe
    });
    // DIE MITTELHAND je Pfote (der Knochen-Radius × rC vorn, × rHk hinten): die Hunde (zehe) tragen eine schlanke Röhre — am Foto
    // „Wolves of Brookfield“ (CC BY 2.0, fell2) ist der Unterarm 1,5 × die Mittelhand (GESTALT_BAND.wolf unterarm), bis fell2 mit
    // 0,85 las das Studio 1,2 (die Säule); der Bär (sohle) behält die kräftige Pranke. Die Vorderfußwurzel (`knoten` × rC) steht
    // am Foto nur 1,1 × über der Röhre (vorher 1,08: mit der schlanken Röhre las sie 1,36, die Knolle), das Sprunggelenk
    // (`sprung` × rHk) 1,36 × über dem Mittelfuß (vorher 1,14: am Studio 1,64, die Knolle)
    var MITTELHAND = Object.freeze({
        zehe: Object.freeze({ roehre: 0.68, knoten: 0.82, sprung: 0.92 }),
        sohle: Object.freeze({ roehre: 0.85, knoten: 1.08, sprung: 1.14 }),
    });
    function pfoteGestalt(A, vorn) {
        var sp = A.bein.spur;
        if (!sp || !(sp[0] > 0 && sp[1] > 0 && sp[2] >= 4)) throw new Error("pfoteGestalt: die Art trägt keine Spur (bein.spur " + sp + ")");
        var L = (sp[0] / A.bein.pfoteGross) * (vorn ? 1 : PFOTE.hinten),
            B = L * sp[1],
            ys = PFOTE.sohle[vorn ? 0 : 1],
            zehen = [];
        if (sp[2] === 4) {
            var V = PFOTE.vier,
                rt = V.r * B;
            [-V.aussen[0], -V.mitte[0], V.mitte[0], V.aussen[0]].forEach(function (x, i) {
                var z = (i === 0 || i === 3 ? V.aussen[1] : V.mitte[1]) * L;
                zehen.push({ x: x * B, z: z, r: rt, y: ys + PFOTE.zehe[1] * rt, sc: PFOTE.zehe });
            });
        } else {
            var Fv = PFOTE.fuenf,
                r5 = Fv.r * B;
            for (var i = 0; i < sp[2]; i++) {
                var u = i - (sp[2] - 1) / 2,
                    q = u / ((sp[2] - 1) / 2);
                zehen.push({ x: u * Fv.weit * B, z: (Fv.vorn - Fv.bogen * q * q) * L, r: r5, y: ys + PFOTE.zehe[1] * r5, sc: PFOTE.zehe });
            }
        }
        var bR = PFOTE.ballen.r * B,
            fR = PFOTE.sohleFell.r * B;
        return {
            L: L,
            B: B,
            sohle: ys,
            ballen: { r: bR, sc: PFOTE.ballen.sc, p: [0, ys + PFOTE.ballen.sc[1] * bR, PFOTE.ballen.z * L] },
            sohleFell: { r: fR, sc: PFOTE.sohleFell.sc, p: [0, ys + PFOTE.sohleFell.sc[1] * fR * 0.9, PFOTE.sohleFell.z * L] },
            zehen: zehen,
            kralleR: PFOTE.kralle,
        };
    }
    // DER SELBSTTEST der Pfote (fell2, beim Laden): jede Art mit Pfote trägt ≥ 4 Zehen, die einander nie berühren (die Lücke
    // zweier Nachbarn in der Sohlen-Ebene > 0 — sonst liest das Bild wieder EINEN Fladen), und ihre Spur liegt im Band der
    // Feldführer (Länge 0,1–0,18 H, Breite 0,7–1,2 der Länge)
    for (var pfId in ART_GESTALT) {
        var pfA = ART_GESTALT[pfId];
        if (pfA.bein.pfote !== "zehe" && pfA.bein.pfote !== "sohle") continue;
        [true, false].forEach(function (vorn) {
            var g = pfoteGestalt(pfA, vorn),
                s = pfA.bein.pfoteGross,
                lang = g.L * s * (vorn ? 1 : 1 / PFOTE.hinten);
            if (!(lang >= 0.1 && lang <= 0.18 && g.B / g.L >= 0.7 && g.B / g.L <= 1.2)) throw new Error("pfoteGestalt " + pfId + ": die Spur " + lang.toFixed(3) + " H × " + (g.B / g.L).toFixed(2) + " liegt nicht im Band"); // prettier-ignore
            for (var a = 0; a < g.zehen.length; a++)
                for (var b = a + 1; b < g.zehen.length; b++) {
                    var p = g.zehen[a], o = g.zehen[b]; // prettier-ignore
                    var d = Math.hypot(p.x - o.x, p.z - o.z),
                        ux = (o.x - p.x) / d,
                        uz = (o.z - p.z) / d;
                    var halb = function (t) {
                        return t.r / Math.hypot(ux / t.sc[0], uz / t.sc[2]);
                    };
                    if (d - halb(p) - halb(o) <= 0) throw new Error("pfoteGestalt " + pfId + ": Zehe " + a + " und " + b + " berühren sich (Lücke " + (d - halb(p) - halb(o)).toFixed(4) + ")"); // prettier-ignore
                }
        });
    }
    // DAS FLECKENKLEID JE PIXEL (Karte 2 leben.tiere.lebenszyklus#2): die Flecken liegen in einem RASTER je Seite des Rumpfs, das
    // ein Shader in wenigen Schritten auswertet — der Ofen schreibt je Ecke nur die Lage im Raster (`kleidLage` → das Attribut
    // aKleid), der Stoff rechnet den Fleck je Pixel (`kleidFeld`; die Welt stamm/studio-stoff.js, das Labor worlds/tetrapoda GLSL,
    // dieselbe Mathe). Vorher trug die Ecken-Farbe den Fleck: Ø 0,071 E gegen Schalen-Kanten von 0,116 E (Median) — 254 von 300
    // Flecken ohne Schalen-Ecke im Kern, gezeichnet als Sechseck und Raute der Schalen.
    // Die Lage: z längs, q der Abstand vom Rückgrat im Querschnitt (hypot(x, oben − y)), je in der Rasterweite a; die linke Seite
    // trägt q negativ. Der Fleck misst `durchM` in Metern beim Maßstab des Alters (MASSSTAB × P.jungRumpf), a = r ÷ `rJeA`. Über dem
    // Rückgrat bleibt ein Streif frei (`q0` a); darunter je Seite `reihen` Reihe längs des Rückgrats (q = q0 + ½, Zelle für Zelle —
    // links und rechts die zwei Reihen vom Widerrist zum Wedel), darunter gestreut über die Flanke (je Zelle ein Fleck mit der
    // Dichte der Zeile, nach unten lichter, im Hash der Zelle um ± `zitter` a versetzt; Hoskins „hash without sine“, genau in
    // float32). Die Grenze (`tief` der Rumpf-Höhe,
    // an den Enden des Rumpfs weich auf 0) entscheidet je Fleck an seiner Mitte. Band der Natur (Weißwedel, Penn State Deer
    // Research: 272–342 Flecken, Ø 0,24–0,51 inch = 6–13 mm, zwei Reihen Ohr → Wedel, die übrigen gestreut).
    var KLEID_RASTER = Object.freeze({
        rJeA: 0.36, // Radius ÷ Rasterweite (der Abstand zweier Flecken in der Reihe 2,8 r = 1,4 Ø): 300 Flecken am Kalb der ersten Stufe
        q0: 0.7, // der freie Streif über dem Rückgrat (in a)
        zitter: 0.28, // Versatz der gestreuten Flecken (± in a)
        dichte: Object.freeze([0.06, 0.3, 0.8]), // der Anteil besetzter Zellen der Flanke: unter der Reihe 80 %, je Zeile 6 % weniger, nie unter 30 %
        groesse: Object.freeze([0.7, 1.3]), // die Größe der gestreuten Flecken (× r)
        mittel: 0.6, // der mittlere Anteil besetzter Fläche je Zelle ÷ π (r ÷ a)² (Dichte × Größe², über die Flanke)
        zitterReihe: 0.06, // Versatz in den Reihen
        halb: 0.25, // die halbe weiche Kante (× r um r): 0,75 r … 1,25 r — der Fleck bläht nicht über sein Maß
        da: Object.freeze([0, 0.6]), // die Grenze über der Mitte des Flecks (in a), ab der er ganz steht
        u: Object.freeze([0.02, 0.93]), // der Rumpf zwischen Keule und Widerrist (Anteil der Länge; davor wendet sich die Fläche nach vorn, z streckte den Fleck)
        uRampe: 0.08, // die weichen Enden
        tief: 0.85, // bis 85 % der Rumpf-Höhe hinab (der Bauch bleibt frei)
        seite: 97, // die Zellen der linken Seite im Hash
        hash: Object.freeze([0.1031, 0.103, 0.0973, 33.33]),
        aufloesung: Object.freeze([1, 3]), // der Fuß des Pixels in r: darüber trägt der Fleck seinen mittleren Anteil
        // der Ton des Flecks: der hellste der Art (der Spiegel des Hirschs, sRGB) und linear (das FARB-GESETZ des Ofens) für den Stoff
        ton: ART_GESTALT.deer.muster.spiegel,
        tonLin: Object.freeze(
            ART_GESTALT.deer.muster.spiegel.map(function (v) {
                var c = v / 255;
                return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            })
        ),
    });
    var KLEID_MERK = typeof WeakMap === "function" ? new WeakMap() : null;
    function kleidFract(v) {
        return v - Math.floor(v);
    }
    // Der Hash der Zelle (i, j): zwei Zahlen 0 … 1 (Hoskins hash22, p = (i, j)).
    function kleidHash(i, j) {
        var H = KLEID_RASTER.hash;
        var x = kleidFract(i * H[0]),
            y = kleidFract(j * H[1]),
            z = kleidFract(i * H[2]);
        var d = x * (y + H[3]) + y * (z + H[3]) + z * (x + H[3]);
        x += d;
        y += d;
        z += d;
        return [kleidFract((x + y) * z), kleidFract((x + z) * y), kleidFract((y + z) * x)];
    }
    // Der Fleck der Zelle (i, j) einer Seite (links 0 | 1), in a: [z, q, s] — s die Größe (× r), 0 ohne Fleck. Die Reihen tragen
    // jede Zelle in voller Größe; an der Flanke steht ein Fleck mit der Dichte der Zeile (`dichte`: nach unten lichter) und streut
    // in der Größe (`groesse`, das Band 6–13 mm um 9,5 mm).
    function kleidMitte(i, j, links) {
        var R = KLEID_RASTER,
            n = JUNG_GESTALT.deer.kleid.reihen,
            reihe = j < n;
        var h = kleidHash(i, j + R.seite * links),
            zit = reihe ? R.zitterReihe : R.zitter,
            dicht = Math.max(R.dichte[1], Math.min(1, R.dichte[2] - (j - n) * R.dichte[0])),
            s = reihe ? 1 : h[2] < dicht ? R.groesse[0] + (R.groesse[1] - R.groesse[0]) * (h[2] / dicht) : 0;
        return [i + 0.5 + (reihe ? 0.5 * (j % 2) : 0) + (h[0] - 0.5) * 2 * zit, R.q0 + j + 0.5 + (h[1] - 0.5) * 2 * zit, s];
    }
    // Das Gewicht des Flecks (0 … 1) an der Lage (zN, qS, grenze) — `fw` der Fuß des Pixels in r (0 im Ofen und in der Linse).
    function kleidFeld(zN, qS, grenze, fw) {
        var R = KLEID_RASTER,
            links = qS < 0 ? 1 : 0,
            q = Math.abs(qS),
            f = fw > 0 ? fw : 0;
        var hw = Math.max(R.halb, f),
            j0 = Math.floor(q - R.q0),
            i0 = Math.floor(zN),
            w = 0;
        var ss = function (a, b, t) {
            var s = Math.max(0, Math.min(1, (t - a) / (b - a)));
            return s * s * (3 - 2 * s);
        };
        for (var dj = -1; dj <= 1; dj++) {
            var j = j0 + dj;
            if (j < 0) continue;
            for (var di = -1; di <= 1; di++) {
                var c = kleidMitte(i0 + di, j, links);
                if (!(c[2] > 0)) continue;
                var d = Math.hypot(zN - c[0], q - c[1]) / (R.rJeA * c[2]);
                w = Math.max(w, (1 - ss(1 - hw, 1 + hw, d)) * ss(R.da[0], R.da[1], grenze - c[1]));
            }
        }
        // der mittlere Anteil des Flecks an der Fläche (unter dem Fuß des Pixels): π (r ÷ a)², nie über dem freien Streif
        var mittel = Math.PI * R.rJeA * R.rJeA * R.mittel * ss(R.da[0], R.da[1], grenze - q) * ss(R.q0 - 0.5, R.q0 + 0.5, q);
        return w + (mittel - w) * ss(R.aufloesung[0], R.aufloesung[1], f);
    }
    // Die Rasterweite a des Gusses (Einheiten) und der Radius r.
    function kleidWeite(P) {
        var r = JUNG_GESTALT.deer.kleid.durchM / 2 / (MASSSTAB.meterJeEinheit * (P.jungRumpf > 0 ? P.jungRumpf : 1));
        return { a: r / KLEID_RASTER.rJeA, r: r };
    }
    // Die Grenze an der Länge z (in a): ¾ der Rumpf-Höhe, an den Enden weich auf 0.
    function kleidGrenze(M, z, a) {
        var R = M.rumpf,
            K = KLEID_RASTER,
            n = R.oben.length - 1;
        var uz = (z - R.zRear) / (R.zFront - R.zRear),
            u = Math.max(0, Math.min(1, uz)),
            i = Math.min(n - 1, Math.floor(u * n)),
            f = u * n - i;
        var hoch = R.oben[i] + (R.oben[i + 1] - R.oben[i]) * f - (R.unten[i] + (R.unten[i + 1] - R.unten[i]) * f);
        var ss = function (p, b, t) {
            var s = Math.max(0, Math.min(1, (t - p) / (b - p)));
            return s * s * (3 - 2 * s);
        };
        return ((K.tief * hoch) / a) * ss(K.u[0], K.u[0] + K.uRampe, uz) * (1 - ss(K.u[1] - K.uRampe, K.u[1], uz));
    }
    // Die Lage eines Punkts im Raster (Wurzel-Raum der Ruhe-Pose): [zN, qS, grenze] — das Attribut aKleid.xyz des Ofens.
    function kleidLage(P, M, x, y, z) {
        var R = M.rumpf,
            n = R.oben.length - 1,
            a = kleidWeite(P).a;
        var u = Math.max(0, Math.min(1, (z - R.zRear) / (R.zFront - R.zRear))),
            i = Math.min(n - 1, Math.floor(u * n)),
            f = u * n - i;
        var q = Math.hypot(x, R.oben[i] + (R.oben[i + 1] - R.oben[i]) * f - y);
        return [z / a, ((x >= 0 ? 1 : -1) * q) / a, kleidGrenze(M, z, a)];
    }
    // Die Stärke des Kleids an einem Gelenk (aKleid.w, der Ofen mischt sie über die Haut-Gewichte): das Kleid des Alters, wo das
    // Muster den Rumpf liest (`fellFarbe` — nie Ohr, Geweih, Rute, Lauf, Keule, Kopf); 0 ohne Kleid.
    function fellKleid(P, gelenk) {
        if (!(P.jungKleid > 0)) return 0;
        if (gelenk === "earL" || gelenk === "earR" || gelenk === "bast" || gelenk === "geweih" || gelenk === "tailRoot") return 0;
        if (/^tailSeg\d+$/.test(gelenk || "") || BEIN_UNTEN[gelenk] || BEIN_OBEN[gelenk]) return 0;
        if (gelenk === "headGroup" || gelenk === "jawGroup") return 0;
        return P.jungKleid;
    }
    // Die Flecken des Gusses (die Linse zählt sie, `kleid.zahl`): je Seite jede Zelle, deren Fleck an seiner Mitte zur Hälfte steht —
    // { a, r, seiten: [[{ z, q }], …] } in Einheiten, sortiert je Seite nach z. Gemerkt je Rumpf (M).
    function kitzFlecken(P, M) {
        var schon = KLEID_MERK && KLEID_MERK.get(M);
        if (schon && schon.rumpf === P.jungRumpf) return schon;
        var R = M.rumpf,
            K = KLEID_RASTER,
            W = kleidWeite(P),
            a = W.a;
        var hMax = 0;
        for (var s = 0; s < R.oben.length; s++) hMax = Math.max(hMax, R.oben[s] - R.unten[s]);
        var seiten = [[], []],
            i0 = Math.floor(R.zRear / a) - 1,
            i1 = Math.ceil(R.zFront / a) + 1,
            jMax = Math.ceil((K.tief * hMax) / a);
        for (var links = 0; links < 2; links++)
            for (var j = 0; j <= jMax; j++)
                for (var i = i0; i <= i1; i++) {
                    var c = kleidMitte(i, j, links);
                    if (!(c[2] > 0)) continue;
                    var g = kleidGrenze(M, c[0] * a, a) - c[1];
                    var t = Math.max(0, Math.min(1, (g - K.da[0]) / (K.da[1] - K.da[0])));
                    if (t * t * (3 - 2 * t) >= 0.5) seiten[links].push({ z: c[0] * a, q: c[1] * a, r: c[2] * W.r });
                }
        for (var sd = 0; sd < 2; sd++)
            seiten[sd].sort(function (p, o) {
                return p.z - o.z;
            });
        var aus = { rumpf: P.jungRumpf, a: a, r: W.r, seiten: seiten, zahl: seiten[0].length + seiten[1].length };
        if (KLEID_MERK) KLEID_MERK.set(M, aus);
        return aus;
    }
    // Das Gewicht des Flecks an einem Punkt des Rumpfs (0 … 1) — dieselbe Lage und dasselbe Feld, die der Stoff je Pixel liest.
    function kleidFleck(P, M, x, y, z) {
        var L = kleidLage(P, M, x, y, z);
        return kleidFeld(L[0], L[1], L[2], 0);
    }
    function fellFarbe(P, M, x, y, z, gelenk) {
        var mu = artGestalt(P).muster,
            H = M.H,
            W = M.sY;
        var ss = function (a, b, t) {
            var q = Math.max(0, Math.min(1, (t - a) / (b - a)));
            return q * q * (3 - 2 * q);
        };
        var mix = function (a, b, t) {
            return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        };
        if (gelenk === "earL" || gelenk === "earR") return mu.ohr.slice();
        if (gelenk === "bast") return GEWEIH.farbe.bast.slice();
        if (gelenk === "geweih") {
            var gh = M.geweih ? (y - M.geweih.y) / Math.max(1e-6, M.geweih.L) : 0;
            return mix(GEWEIH.farbe.stange, GEWEIH.farbe.enden, ss(0.45, 0.95, gh));
        }
        var tm = /^tailSeg(\d+)$/.exec(gelenk || "");
        if (tm || gelenk === "tailRoot") {
            var t = tm ? (Number(tm[1]) + 0.5) / Math.max(1, M.rute || 1) : 0;
            // das Schweif-Haar der Zugtiere (muster.schweif, nur dort definiert): ab der Wurzel in seiner Farbe (der schwarze Schweif
            // des Braunen), die Spitze (die Quaste des Rinds und des Esels) darüber
            if (mu.schweif) return mix(mix(mix(mu.ruecken, mu.basis, 0.5), mu.schweif, ss(0.05, 0.3, t)), mu.spitze, ss(0.62, 0.95, t));
            return mix(mix(mu.ruecken, mu.basis, 0.5), mu.spitze, ss(0.62, 0.95, t));
        }
        // die Läufe: Unterarm/Unterschenkel ganz in der Lauf-Farbe; Oberarm/Keule tragen außen die Grund-Farbe und
        // gleiten unter ~0,5 W in den Lauf (der Bauch-Ton gehört dem Rumpf, nie der Keule)
        if (BEIN_UNTEN[gelenk]) return mu.beine.slice();
        if (BEIN_OBEN[gelenk]) return mix(mu.basis, mu.beine, 1 - ss(0.32 * W, 0.6 * W, y));
        var R = M.rumpf;
        var c;
        if (gelenk === "headGroup" || gelenk === "jawGroup") {
            var K = M.kopf,
                kH = K.g * H;
            // Wangen, Lefzen und Kinn (untere Kopf-Hälfte): die Maske; der Nasenrücken trägt die Grund-Farbe mit einem
            // Hauch Maske; Stirn und Scheitel dunkeln halb zum Rücken-Ton (Welle 5: vorher ganz — eine dunkle Kappe über
            // einem weißen Fang). Die Schwellen messen in der Kopf-Größe der Art (K.g, der Bär trägt einen großen Kopf).
            var fang = ss(K.z + 0.02 * kH, K.z + 0.07 * kH, z);
            var unterK = gelenk === "jawGroup" ? 1 : 1 - ss(K.y - 0.03 * kH, K.y + 0.01 * kH, y);
            c = mix(mu.basis, mu.ruecken, 0.5 * ss(K.y + 0.02 * kH, K.y + 0.07 * kH, y));
            c = mix(c, mu.maske, Math.max(unterK, fang * 0.3));
            return c;
        }
        var n = R.oben.length - 1,
            u = Math.max(0, Math.min(1, (z - R.zRear) / (R.zFront - R.zRear))),
            i = Math.min(n - 1, Math.floor(u * n)),
            f = u * n - i;
        var ob = R.oben[i] + (R.oben[i + 1] - R.oben[i]) * f,
            un = R.unten[i] + (R.unten[i + 1] - R.unten[i]) * f;
        var v = (y - un) / Math.max(1e-6, ob - un);
        // Rumpf: Sattel oben, Bauch unten; vorn über den Bug hinaus der Hals: die Kehle hell bis unter den Kiefer
        c = mix(mu.basis, mu.ruecken, ss(0.55, 0.95, v));
        var hals = ss(R.zFront - 0.12 * H, R.zFront + 0.05 * H, z);
        var bauch = 1 - ss(0.1, 0.42, v);
        var kehle = hals * (1 - ss(0.35, 0.75, (y - un) / Math.max(1e-6, ob - un + hals * 0.15 * H)));
        c = mix(c, mix(mu.bauch, mu.kehle, kehle / Math.max(1e-9, bauch + kehle)), Math.max(bauch, kehle));
        // die Mähne (der Hirsch): der Hals dunkelt über Kamm und Kehle — das Kalb im Fleckenkleid trägt sie nicht
        c = mix(c, mu.maehne, hals * mu.maehne[3] * (1 - (P.jungKleid > 0 ? P.jungKleid : 0)));
        // das Streifenkleid des Frischlings (`frischStreif`): v der Höhe → Umfang vom Rückgrat (acos), dunkel im Rücken-Ton, hell im
        // Bauch-Ton, über den Rumpf ohne Hals; der Bauch bleibt hell
        if (P.frischKleid > 0) {
            var fs = frischStreif(Math.acos(Math.max(-1, Math.min(1, 2 * v - 1))) / Math.PI);
            c = mix(c, mix(mu.ruecken, mu.bauch, fs), P.frischKleid * ss(0.03, 0.12, u) * (1 - hals) * (1 - bauch));
        }
        // das Fleckenkleid des Kalbs trägt NICHT die Ecken-Farbe: der Stoff rechnet es je Pixel (`kleidLage`, `fellKleid`, `kleidFeld`)
        // der Spiegel: der helle Keulen-Fleck hinten über dem Sitzbein (Hirsch; die Raubtiere tragen dort ihre Basis)
        c = mix(c, mu.spiegel, (1 - ss(0.04, 0.16, u)) * ss(0.25, 0.5, v) * (1 - ss(0.72, 0.92, v)));
        // DER AALSTRICH der Zugtiere (muster.aal [r, g, b, Breite], nur dort definiert): ein schmaler dunkler Streif auf der Mitte
        // des Rückens (v → 1 nur an der Oberlinie), vom Widerrist bis zum Schweif-Ansatz
        if (mu.aal && mu.aal[3] > 0) c = mix(c, mu.aal, ss(1 - mu.aal[3], 1 - mu.aal[3] * 0.4, v) * (1 - hals));
        // DIE MÄHNE der Zugtiere (masse.kamm, nur wer einen Kamm trägt): über der Oberlinie des Halses die Farbe der Mähne —
        // der Abstand des Punkts von der Hals-Achse nach oben (senkrecht zur Achse in der Mittel-Ebene) ÷ dem Radius des Halses
        if (M.kamm && mu.kamm && mu.kamm[3] > 0) {
            var KM = M.kamm,
                ax = KM.b[1] - KM.a[1],
                az = KM.b[2] - KM.a[2],
                aL = Math.max(1e-9, Math.sqrt(ax * ax + az * az));
            var kt = ((y - KM.a[1]) * ax + (z - KM.a[2]) * az) / (aL * aL),
                kOff = ((y - KM.a[1]) * az - (z - KM.a[2]) * ax) / aL,
                kR = KM.r0 + (KM.r1 - KM.r0) * Math.max(0, Math.min(1, kt));
            var kA = ss(0.0, 0.12, kt) * (1 - ss(1.02, 1.12, kt)) * ss(0.62, 0.9, kOff / Math.max(1e-9, kR));
            c = mix(c, mu.kamm, kA * mu.kamm[3]);
        }
        return c;
    }

    // ════════════════════════════════════════════════════════════════════
    // KONVERGENZ III — DER EINE TIER-BAU: bauTier(F, dials) baut den kompletten
    // Studio-Vierbeiner (verbatim aus worlds/tetrapoda/tetrapoda.js buildAnimal
    // gewandert; der Schöpfer formte ihn) über FABRIK-HAKEN — MESHFREI §8:
    // der Kern NENNT keine Meshes, F baut. Haken:
    //   F.gruppe() · F.kugel(r, klasse, sc?) · F.zylinder(rt,rb,h, klasse) ·
    //   F.kugelFein(r, klasse, segs) · F.v3(x,y,z) (Vektor MIT clone/add/
    //   multiplyScalar/normalize/sub — beide Leser reichen ihre echte Klasse) ·
    //   F.richte(node, dirV3) (Knoten-Ausrichtung) · F.fellSchweif(segG, segR, i)
    //   (Schweif-Strähnen — die Shell streut, der Stamm lässt es).
    // Klassen: fell · straehne · nase · tierauge · pupille · hornhaut · klaue ·
    // ballen · zahn · zahnfleisch · dunkel (Farben: TIER_MATERIAL_KLASSEN).
    // Rückgabe: {teile, tailSegs, spineSegs, neckSegs, pawOffsets, masse, P}.
    function bauTier(F, dials) {
        var wolf,
            headGroup,
            jawGroup,
            earL,
            earR,
            lidTL,
            lidTR,
            tailRoot,
            legFL,
            legFR,
            legHL,
            legHR,
            shoulderL,
            shoulderR,
            ribcage,
            waist,
            flank,
            belly,
            lowerAbd,
            mane,
            throat,
            larynx,
            larynxUp,
            deltL,
            deltR,
            tricepL,
            tricepR,
            quadL,
            quadR,
            hamL,
            hamR,
            gastroL,
            gastroR,
            gluteL,
            gluteR,
            flU,
            flL,
            flP,
            frU,
            frL,
            frP,
            hlT,
            hlC,
            hlP,
            hrT,
            hrC,
            hrP;
        var tricep, quad, ham, gastro;
        var H, sY, hY, sZ, hZ, lv, by, tv, bt;
        var tailSegs = [],
            spineSegs = [],
            neckSegs = [];

        var s = function (r, k, sc) {
            return F.kugel(r, k, sc);
        };
        var cH = function (rt, rb, h, k) {
            return F.zylinder(rt, rb, h, k);
        };
        var boneSph = function (r, len, k) {
            return s(r, k, [0.92, len / (2 * r), 0.92]);
        };
        var pawOffsets = [0, 0, 0, 0];
        var P = dials && dials.legMuscle != null && dials.size != null ? dials : deriveTierParams(dials || {});
        var A = artGestalt(P);
        H = P.size;
        lv = 1.0 + P.legMuscle;
        by = P.bellyD;
        tv = P.throat;
        var bX = P.bWF;
        bt = 1.0 + (P.build - 0.42) * 1.2;
        // Die Statur bleibt innerhalb der Art lebendig: Breite ∝ bWF, der Bauch hängt mit der Statur.
        var breitMul = (0.35 + P.build * 0.2) / (0.35 + A.ref.build * 0.2),
            bauchTief = (P.build - A.ref.build) * 0.1;
        // DIE BEIN-GELENKE: Schulter vorn, Hüfte hinten — ihr Abstand trägt die Rumpf-Länge der Art; das Kalb trägt den langen
        // Rumpf seines Alters (JUNG_GESTALT `lang`, P.jungLang: USFWS-Kalb Rumpf 1,05 W, das Alttier 1)
        var jLang = P.jungLang > 0 ? P.jungLang : 1,
            zS = 0.438 * H * A.rumpf.lang * jLang,
            zH = -0.483 * H * A.rumpf.lang * jLang;
        sZ = zS + 0.02 * H;
        hZ = zH - 0.017 * H;
        var spF = STAND_POSE[0],
            spH = STAND_POSE[2];
        var fRH = spF[0] + spF[1],
            fRR = fRH + spF[2],
            fRM = fRR + spF[3];
        var hRH = spH[0] + spH[1],
            hTR = hRH + spH[2],
            hTM = hTR + spH[3];
        var frontYReach =
            P.legLen *
                H *
                (Math.cos(gliedWinkel(P, "hum") + fRH) +
                    1.45 * Math.cos(gliedWinkel(P, "rad") + fRR) +
                    0.91 * Math.cos(gliedWinkel(P, "meta") + fRM)) +
            0.014 * H;
        var hindYReach =
            P.legLen *
                H *
                (gliedLaenge(P, "fem") * Math.cos(gliedWinkel(P, "fem") + hRH) +
                    gliedLaenge(P, "tib") * Math.cos(gliedWinkel(P, "tib") + hTR) +
                    gliedLaenge(P, "metaT") * Math.cos(gliedWinkel(P, "metaT") + hTM)) +
            0.011 * H;
        // Beide Sohlen auf DEMSELBEN Boden: die Bein-Gelenke stehen um ihre Reichweite über y = 0.
        var hindLegY = hindYReach,
            frontLegY = frontYReach;
        pawOffsets[0] = pawOffsets[1] = P.legLen * 0.91 * H * Math.cos(gliedWinkel(P, "meta")) + 0.012 * H;
        pawOffsets[2] = pawOffsets[3] = P.legLen * gliedLaenge(P, "metaT") * H * Math.cos(gliedWinkel(P, "metaT")) + 0.01 * H;
        // ── DER RUMPF ALS PROFIL (ART_GESTALT.rumpf): u = 0 Sitzbein … 1 Bug, über der Linie der Bein-Gelenke ──
        var zFront = zS + A.rumpf.vor * H * jLang,
            zRear = zH - A.rumpf.hinter * H * jLang;
        var basisY = function (u) {
            return hindLegY + (frontLegY - hindLegY) * u;
        };
        var profil = function (arr, u) {
            // Catmull-Rom über die 11 Stützstellen (stetig in Lage und Steigung — die Linie knickt nicht)
            var x = Math.max(0, Math.min(1, u)) * 10,
                i = Math.min(9, Math.floor(x)),
                t = x - i;
            var p0 = arr[Math.max(0, i - 1)],
                p1 = arr[i],
                p2 = arr[i + 1],
                p3 = arr[Math.min(10, i + 2)];
            return (
                0.5 *
                (2 * p1 +
                    (p2 - p0) * t +
                    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
                    (3 * p1 - p0 - 3 * p2 + p3) * t * t * t)
            );
        };
        var oben = function (u) {
            return basisY(u) + profil(A.rumpf.oben, u) * H;
        };
        var unten = function (u) {
            var b = profil(A.rumpf.unten, u);
            if (u > 0.15 && u < 0.6) b -= bauchTief * Math.sin(((u - 0.15) / 0.45) * Math.PI);
            return basisY(u) + b * H;
        };
        var breite = function (u) {
            return profil(A.rumpf.breit, u) * H * breitMul;
        };
        var zU = function (u) {
            return zRear + (zFront - zRear) * u;
        };
        var uZ = function (z) {
            return (z - zRear) / (zFront - zRear);
        };
        sY = oben(0.8);
        hY = oben(0.18);
        wolf = F.gruppe();
        // Die Stationen: je eine Ellipsoid-Scheibe (halbe Breite × halbe Tiefe × doppelter Abstand), überlappend —
        // die glatte Vereinigung der Haut macht daraus EINE Fläche. Benannte Stationen tragen die Rollen der Fell-
        // Zeilen und der Lab-Animation (der Brustkorb atmet mit scale.y um 0.76).
        var NS = 21,
            schritt = (zFront - zRear) / (NS - 1);
        var stationen = [],
            stationOrt = [];
        for (var si = 0; si < NS; si++) {
            var su = si / (NS - 1);
            var sz0 = zU(su),
                so = oben(su),
                sun = unten(su),
                sb = breite(su);
            var shz = Math.min(2 * schritt, schritt + Math.min(sz0 - zRear, zFront - sz0));
            var shy = Math.max(0.02 * H, (so - sun) / 2);
            var sr = si === 15 ? shy / 0.76 : Math.max(sb, shy, shz);
            var st = s(sr, "fell", [sb / sr, si === 15 ? 0.76 : shy / sr, shz / sr]);
            st.position.set(0, (so + sun) / 2, sz0);
            wolf.add(st);
            stationen.push(st);
            stationOrt.push({ c: [0, (so + sun) / 2, sz0], r: [sb, shy, shz] });
        }
        ribcage = stationen[15];
        waist = stationen[9];
        belly = stationen[8];
        flank = stationen[7];
        lowerAbd = stationen[6];
        var pelvis = stationen[4];
        var croup = stationen[2];
        // Die Wirbel (Lab-Animation: der Rücken federt) liegen IM Rumpf — sie tragen die Bewegung, nie eine Beule.
        var longU = [0.85, 0.7, 0.5, 0.32, 0.18];
        for (var i = 0; i < 5; i++) {
            for (var sd = -1; sd <= 1; sd += 2) {
                var seg = s(0.045 * H, "fell", [bX * 0.96, 0.5, 0.78]);
                seg.position.set(sd * 0.035 * H, oben(longU[i]) - 0.07 * H, zU(longU[i]));
                wolf.add(seg);
                spineSegs.push(seg);
            }
        }
        // DIE GLIEDER (ART_GESTALT.bein): die Gelenke stehen, wo die Rumpf-Breite es verlangt (vorn knapp unter
        // der Brust, hinten unter dem Becken), jedes Fleisch-Teil trägt die Glied-Dicke der Art (D), der Unterarm,
        // das Schienbein und die Mittelhand sind kräftiger als im alten Stelzen-Bein (Unterarm ~0,08 W). Absolute
        // Lab-Zahlen tragen den Faktor k = H/2,4 (der Wolf behält seine Maße, jede andere Größe skaliert mit).
        // Die Schwere der Welt (deriveTierParams `beinQuer`, A ∝ g^0,80) trägt jedes Glied-Teil durch dieselben zwei Faktoren.
        var bq = typeof P.beinQuer === "number" && isFinite(P.beinQuer) ? P.beinQuer : 1,
            Dp = Math.sqrt(A.bein.dicke) * bq,
            Dd = A.bein.dicke * A.bein.distal * bq,
            k = H / 2.4;
        // proximal (Schulter, Oberarm, Keule): √Dicke — die Masse liegt im Rumpf; distal (Unterarm, Schienbein,
        // Mittelhand): Dicke × distal der Art (der Hirsch trägt dünne, aber tragende Läufe, nie Stelzen).
        // die Schwere macht das Fleisch dicker, nie länger: seine Achse längs des Knochens (sc[1]) teilt bq wieder heraus
        // DAS GESETZ GILT JE SEGMENT: jedes Glied-Teil trägt seinen Quer-Faktor (`userData.__quer`), die Haut verrundet seine
        // Nähte mit Verrundung × bq (foundry-core `__tierPrims`) — die Rundung der Naht ist Teil des Querschnitts; mit fester
        // Rundung trug der Schnitt des Richters einen festen Saum, der das Gesetz verdünnte (Wolf 0,3 · 1 · 3 g: 0,77 statt 0,8).
        var quer = function (m) {
            if (bq !== 1 && m && m.userData) m.userData.__quer = bq;
            return m;
        };
        var sD = function (r, kl, sc) {
            return quer(s(r * Dp, kl, [sc[0], sc[1] / bq, sc[2]]));
        };
        var sU = function (r, kl, sc) {
            return quer(s(r * Dd, kl, [sc[0], sc[1] / bq, sc[2]]));
        };
        var boneD = function (r, len, kl) {
            return quer(s(r * Dp, kl, [0.92, len / (2 * r * Dp), 0.92]));
        };
        var boneU = function (r, len, kl) {
            return quer(s(r * Dd, kl, [0.92, len / (2 * r * Dd), 0.92]));
        };
        // DIE PFOTE der Art: "zehe" (Wolf · Fuchs: vier Zehen, Ballen, Krallen) · "sohle" (Bär: große Pranke, lange
        // Krallen) · "huf" (Hirsch: zwei Schalen, Fesselkopf, keine Zehe und keine Kralle).
        var baueFuss = function (paw, side, vorn) {
            // der Huf wächst mit dem Lauf (HUF_LAUF: das Kalb trägt den Lauf × JUNG_GESTALT, der Fuß ist bei Geburt weit voraus)
            paw.scale.setScalar(A.bein.pfoteGross * (huf ? jL : 1));
            // DIE HINTERE FESSEL der Zugtiere (bein.fessel, Grad gegen den Boden; nur dort gesetzt, Quellen in ART_GESTALT): der Huf
            // sitzt um die Fessel-Höhe ÷ tan(fessel) vor dem Fesselkopf — die schräge Fessel statt des lotrechten Stummels (76° beim
            // Einhuf, 75° bei den Schalen). Vorn und die alten Arten (ohne das Feld): wie zuvor.
            var fesselTan = !vorn && A.bein.fessel > 0 ? Math.tan((A.bein.fessel * Math.PI) / 180) : 0;
            // DER EINHUF der Pferde (Zugtiere, "einhuf"): der Fesselkopf, darunter EIN Huf — die Kapsel der dritten Zehe, vorn
            // schräg (der Huf-Winkel ~50°), hinten der Ballen; keine Afterklauen. Die alten Arten fragen das Wort nie.
            if (A.bein.pfote === "einhuf") {
                var fesselE = s(0.021 * H, "fell", [1.0, 1.15, 1.05]);
                fesselE.position.set(0, 0.02 * H, 0.0);
                paw.add(fesselE);
                var hufE = s(0.02 * H, "klaue", [1.0, 0.85, 1.12]);
                hufE.position.set(0, -0.016 * H, fesselTan ? (0.024 * H) / fesselTan : 0.006 * H);
                hufE.rotation.x = -0.18;
                paw.add(hufE);
                return;
            }
            // der Huf steht UNTER der Fessel (HUF_LAUF): die Haut endet am Kronrand, die Klauen ragen hart und dunkel darunter
            if (A.bein.pfote === "huf") {
                var fessel = s(0.02 * H, "fell", [1.0, 1.1, 1.0]);
                fessel.position.set(0, 0.018 * H, 0.002 * H);
                paw.add(fessel);
                for (var hs = -1; hs <= 1; hs += 2) {
                    var schale = s(0.018 * H, "klaue", [0.55, 0.85, 1.35]);
                    schale.position.set(hs * 0.0085 * H, -0.02 * H, fesselTan ? 0.002 * H + (0.022 * H) / fesselTan : 0.008 * H);
                    schale.rotation.x = -0.12;
                    paw.add(schale);
                    var after = s(0.0045 * H, "klaue", [0.8, 1.2, 0.8]);
                    after.position.set(hs * 0.011 * H, 0.02 * H, -0.012 * H);
                    paw.add(after);
                }
                return;
            }
            // DIE PFOTE DER ART (`pfoteGestalt`, fell2): Sohle und Ballen aus der Spur der Art, die Zehen als eigene Teile neben der
            // Haut (`__zehe`) — die Sohle liegt, wo sie lag (PFOTE.sohle)
            var kr = A.bein.kralle,
                pg = pfoteGestalt(A, vorn);
            var padMain = s(pg.ballen.r * H, "ballen", pg.ballen.sc);
            padMain.position.set(pg.ballen.p[0] * H, pg.ballen.p[1] * H, pg.ballen.p[2] * H);
            paw.add(padMain);
            var pm = s(pg.sohleFell.r * H, "fell", pg.sohleFell.sc);
            pm.position.set(pg.sohleFell.p[0] * H, pg.sohleFell.p[1] * H, pg.sohleFell.p[2] * H);
            paw.add(pm);
            for (var i = 0; i < pg.zehen.length; i++) {
                var ze = pg.zehen[i];
                var toe = s(ze.r * H, "fell", ze.sc);
                toe.position.set(ze.x * H, ze.y * H, ze.z * H);
                toe.userData.__zehe = true;
                paw.add(toe);
                var claw = s(ze.r * pg.kralleR * H, "klaue", [1.0, 1.3 * kr, 1.0]);
                claw.position.set(ze.x * H, (pg.sohle + 0.5 * ze.r) * H, (ze.z + ze.r * (ze.sc[2] + 0.1 * (kr - 1))) * H);
                claw.rotation.x = 0.42 + 0.25 * (kr - 1);
                paw.add(claw);
                var toePad = s(0.6 * ze.r * H, "ballen", [1.2, 0.35, 1.1]);
                toePad.position.set(ze.x * H, (pg.sohle + 0.35 * 0.6 * ze.r) * H, ze.z * H);
                paw.add(toePad);
            }
            if (vorn) {
                var dew = s(0.06 * pg.B * H, "fell", [1.0, 1.0, 1.0]);
                dew.position.set(side * 0.42 * pg.B * H, (pg.sohle + 0.25 * pg.L) * H, -0.1 * pg.L * H);
                dew.userData.__zehe = true;
                paw.add(dew);
            }
        };
        var xVorn = 0.78 * breite(uZ(zS)) + 0.03 * H,
            xHinten = 0.6 * breite(uZ(zH)) + 0.01 * H;
        // DER LAUF DER HUFTIERE (HUF_LAUF, gtx-reh-gestalt): Unterarm und Schienbein, Röhre und Fessel als EINE Kettenröhre je Glied
        // (foundry `__kettenAus`: die Glieder je eine Gruppe mit einer Kugel, die Röhre führt das Ellipsoid zwischen ihnen) — der
        // Radius je Stütze × die Länge des Laufs, nie fest in H: der Lauf des Kalbs (× JUNG_GESTALT) trägt dieselbe Gestalt. Die
        // Dicke der Art (bein.dicke ÷ die des Hirschs) und die Statur in ihr (bt ÷ bt der Art) wie zuvor, die Schwere je Segment (bq).
        var huf = A.bein.pfote === "huf" || A.bein.pfote === "einhuf",
            btArt = 1.0 + (A.ref.build - 0.42) * 1.2,
            hufD = (A.bein.dicke / HUF_LAUF.dicke) * Math.pow(bt / btArt, 0.8);
        // der Lauf der Rinder (bein.roehreD, nur die Bovidae tragen das Feld): Unterarm, Röhre und Fessel des Ochsen sind kräftige Stäbe (Muybridge 1887,
        // Platte 669, referenz/rind), kein Hirschlauf; ohne das Feld 1 (byte-gleich)
        var hufKette = function (eltern, vec, stuetzen, L) {
            var rD = A.bein.roehreD || 1;
            var erste = null;
            for (var hk = 0; hk < stuetzen.length; hk++) {
                var gg = F.gruppe();
                gg.position.copy(vec.clone().multiplyScalar(stuetzen[hk][0]));
                var kg = quer(s(stuetzen[hk][1] * L * hufD * bq * rD, "fell", [HUF_LAUF.quer, 1 / bq, 1]));
                gg.add(kg);
                eltern.add(gg);
                if (!erste) erste = kg;
            }
            return erste;
        };
        // der Lauf des Alters ÷ der des Buchs: der Muskelbauch umhüllt sein Glied über denselben Anteil seiner Länge (das Alttier 1)
        var jL = P.legArt > 0 ? P.legLen / P.legArt : 1;
        function buildFrontLeg(side) {
            var g = F.gruppe();
            var rS = 0.068 * H,
                rE = 0.05 * H * Math.pow(bt, 0.6),
                rC = 0.042 * H * Math.pow(bt, 1.0);
            // DIE SPUR HÄLT IHRE LÜCKE unter der Schwere: der Lauf wird um (bq − 1) × seine breiteste Halb-Breite (Ellbogen,
            // Unterarm-Bauch) dicker, um genau so viel rückt das Bein nach außen — die Läufe links und rechts verschmelzen nie.
            // An der Erde bq = 1: kein Rücken, Bit für Bit.
            var spur = xVorn + (bq - 1) * A.bein.dicke * A.bein.distal * Math.max(rE * 1.08 * 0.85, 0.042 * H * Math.pow(bt, 0.8) * 0.95);
            g.position.set(side * spur, frontLegY, zS);
            var scap = sD(0.09 * H, "fell", [0.28, 1.12, 0.34]);
            scap.position.set(side * -0.025 * k, 0.08 * H, -0.03 * H);
            scap.rotation.z = side * 0.22;
            g.add(scap);
            var delt = sD(rS * 1.15, "fell", [0.9, 1.32, 0.8 * lv]);
            delt.position.set(side * 0.015 * k, 0.0, 0.004 * H);
            g.add(delt);
            if (side < 0) deltL = delt;
            else deltR = delt;
            var humLen = P.legLen * H,
                humAng = gliedWinkel(P, "hum");
            var humVec = F.v3(0, -humLen * Math.cos(humAng), -humLen * Math.sin(humAng));
            var upper = F.gruppe();
            g.add(upper);
            var hum = boneD(rS * 0.5, humLen, "fell");
            hum.position.copy(humVec.clone().multiplyScalar(0.5));
            hum.rotation.x = humAng;
            upper.add(hum);
            tricep = sD(0.092 * H, "fell", [0.56, 1.44 * jL, 0.62 * lv]);
            tricep.position.copy(
                humVec
                    .clone()
                    .multiplyScalar(0.5)
                    .add(F.v3(0, 0.005 * H, -0.012 * H))
            );
            tricep.rotation.x = humAng;
            upper.add(tricep);
            if (side < 0) tricepL = tricep;
            else tricepR = tricep;
            var bic = sD(0.065 * H, "fell", [0.52, 1.5 * jL, 0.48]);
            bic.position.copy(
                humVec
                    .clone()
                    .multiplyScalar(0.5)
                    .add(F.v3(0, 0, 0.014 * H))
            );
            bic.rotation.x = humAng;
            upper.add(bic);
            var hf = sD(0.048 * H * Math.pow(bt, 0.3), "fell", [0.95, 0.9, 0.95]);
            hf.position.copy(humVec.clone().multiplyScalar(0.2));
            hf.rotation.x = humAng;
            upper.add(hf);
            // das Huftier trägt den Ellbogen als die oberste Stütze seines Unterarms (am Brustbein, keine Knolle darunter)
            var elbow = huf ? quer(s(HUF_LAUF.ellbogen * P.legLen * (1.45 + 0.91) * H * hufD * bq, "fell", [HUF_LAUF.quer, 0.75 / bq, 1.0])) : sU(rE * 1.08, "fell", [0.85, 0.75, 1.0]); // prettier-ignore
            elbow.position.copy(humVec);
            upper.add(elbow);
            var radLen = P.legLen * 1.45 * H,
                radAng = gliedWinkel(P, "rad");
            var radVec = F.v3(0, -radLen * Math.cos(radAng), radLen * Math.sin(radAng));
            var lower = F.gruppe();
            lower.position.copy(humVec);
            upper.add(lower);
            var metaLen = P.legLen * 0.91 * H,
                metaAng = gliedWinkel(P, "meta");
            var metaVec = F.v3(0, -metaLen * Math.cos(metaAng), metaLen * Math.sin(metaAng));
            if (huf) hufKette(lower, radVec, HUF_LAUF.vorn, radLen + metaLen);
            else {
            var fa = boneU(rE * 0.9, radLen, "fell");
            fa.position.copy(radVec.clone().multiplyScalar(0.5));
            fa.rotation.x = -radAng;
            lower.add(fa);
            // der Unterarm-Bauch (Beuger/Strecker) — das Glied verjüngt sich zur Handwurzel
            var rf = sU(0.042 * H * Math.pow(bt, 0.8), "fell", [0.95, 1.6, 1.0]);
            rf.position.copy(radVec.clone().multiplyScalar(0.3));
            rf.rotation.x = -radAng;
            lower.add(rf);
            var ext = sU(0.022 * H * Math.pow(bt, 1.0), "fell", [0.36, 1.2, 0.32]);
            ext.position.copy(
                radVec
                    .clone()
                    .multiplyScalar(0.2)
                    .add(F.v3(0, 0, 0.012 * H))
            );
            ext.rotation.x = -radAng;
            lower.add(ext);
            var carpus = sU(rC * MITTELHAND[A.bein.pfote].knoten, "fell", [0.85, 0.65, 1.0]);
            carpus.position.copy(radVec);
            lower.add(carpus);
            }
            var pawG = F.gruppe();
            pawG.position.copy(radVec);
            lower.add(pawG);
            if (huf) hufKette(pawG, metaVec, HUF_LAUF.roehreV, radLen + metaLen);
            else {
            // die Mittelhand der Hunde ist schlank (GESTALT_BAND.wolf, fell2: am Foto 1,5 × schmaler als der Unterarm; vorher 1,2)
            var meta = boneU(rC * MITTELHAND[A.bein.pfote].roehre, metaLen, "fell");
            meta.position.copy(metaVec.clone().multiplyScalar(0.5));
            meta.rotation.x = -metaAng;
            pawG.add(meta);
            var metaFlesh = sU(0.03 * H * Math.pow(bt, 1.2), "fell", [0.95, 1.0, 0.85]);
            metaFlesh.position.copy(
                metaVec
                    .clone()
                    .multiplyScalar(0.5)
                    .add(F.v3(0, 0.002 * H, 0.006 * H))
            );
            metaFlesh.rotation.x = -metaAng;
            pawG.add(metaFlesh);
            }
            var paw = F.gruppe();
            paw.position.copy(metaVec);
            pawG.add(paw);
            baueFuss(paw, side, true);
            if (side < 0) {
                flU = upper;
                flL = lower;
                flP = pawG;
            } else {
                frU = upper;
                frL = lower;
                frP = pawG;
            }
            return g;
        }
        function buildHindLeg(side) {
            var g = F.gruppe();
            var rH = 0.08 * H,
                rSt = 0.062 * H * Math.pow(bt, 0.6),
                rHk = 0.048 * H * Math.pow(bt, 1.0);
            // die Spur hält ihre Lücke (wie vorn; breiteste Halb-Breite des Schienbeins: Knochen, Wade, Fleisch, Sprunggelenk) —
            // mit dem Bein-Gesetz allein verschmolzen bei 3 g die Schienbeine von Fuchs, Hirsch und Bär zu EINER Haut
            var spur = xHinten + (bq - 1) * A.bein.dicke * A.bein.distal * Math.max(rSt * 0.72 * 0.92, 0.058 * H * 0.52, 0.038 * H * Math.pow(bt, 0.8) * 0.95, rHk * 1.14 * 0.85);
            g.position.set(side * spur, hindLegY, zH);
            var gR = rH * 1.35 * Dp,
                gSy = Math.min(1.1 * lv, (oben(uZ(zH)) - 0.02 * H - (hindLegY + 0.03 * H)) / gR);
            var glute = quer(s(gR, "fell", [0.85, gSy, 1.22 * lv]));
            glute.position.set(side * -0.04 * H, 0.03 * H, -0.02 * H);
            g.add(glute);
            if (side < 0) gluteL = glute;
            else gluteR = glute;
            var tfl = sD(0.044 * H, "fell", [0.48, 1.12, 0.42]);
            tfl.position.set(side * 0.012 * k, -0.04 * H, 0.045 * H);
            g.add(tfl);
            var femLen = P.legLen * gliedLaenge(P, "fem") * H,
                femAng = gliedWinkel(P, "fem");
            var femVec = F.v3(0, -femLen * Math.cos(femAng), femLen * Math.sin(femAng));
            var thigh = F.gruppe();
            g.add(thigh);
            var fem = boneD(rH * 0.5, femLen, "fell");
            fem.position.copy(femVec.clone().multiplyScalar(0.5));
            fem.rotation.x = -femAng;
            thigh.add(fem);
            quad = sD(0.078 * H, "fell", [0.52, 1.86 * jL, 0.56 * lv]);
            quad.position.copy(
                femVec
                    .clone()
                    .multiplyScalar(0.5)
                    .add(F.v3(0, 0, 0.04 * H))
            );
            quad.rotation.x = -femAng;
            thigh.add(quad);
            if (side < 0) quadL = quad;
            else quadR = quad;
            ham = sD(0.094 * H, "fell", [0.74, 1.7 * jL, 0.84 * lv]);
            ham.position.copy(
                femVec
                    .clone()
                    .multiplyScalar(0.5)
                    .add(F.v3(0, 0, -0.026 * H))
            );
            ham.rotation.x = -femAng;
            thigh.add(ham);
            if (side < 0) hamL = ham;
            else hamR = ham;
            var semi = sD(0.058 * H, "fell", [0.5, 1.22 * jL, 0.6]);
            semi.position.copy(
                femVec
                    .clone()
                    .multiplyScalar(0.45)
                    .add(F.v3(0, -0.04 * H, -0.014 * H))
            );
            semi.rotation.x = -femAng;
            thigh.add(semi);
            var falte = sD(0.06 * H, "fell", [0.55, 1.5, 0.9]);
            falte.position.copy(
                femVec
                    .clone()
                    .multiplyScalar(0.62)
                    .add(F.v3(0, 0.06 * H, 0.03 * H))
            );
            falte.rotation.x = 0.35;
            thigh.add(falte);
            var ff = sD(0.05 * H * Math.pow(bt, 0.3), "fell", [0.95, 0.9, 0.95]);
            ff.position.copy(femVec.clone().multiplyScalar(0.18));
            ff.rotation.x = -femAng;
            thigh.add(ff);
            var stifle = sD(rSt * 1.1, "fell", [0.85, 0.7, 1.0]);
            stifle.position.copy(femVec);
            thigh.add(stifle);
            var tibLen = P.legLen * gliedLaenge(P, "tib") * H,
                tibAng = gliedWinkel(P, "tib");
            var tibVec = F.v3(0, -tibLen * Math.cos(tibAng), -tibLen * Math.sin(tibAng));
            var calf = F.gruppe();
            calf.position.copy(femVec);
            thigh.add(calf);
            var metaTLen = P.legLen * gliedLaenge(P, "metaT") * H,
                metaTAng = gliedWinkel(P, "metaT");
            var metaTVec = F.v3(0, -metaTLen * Math.cos(metaTAng), metaTLen * Math.sin(metaTAng));
            // das Huftier: das Schienbein als Kettenröhre (der Wadenbauch oben, das Sprunggelenk die letzte Stütze)
            if (huf) {
                gastro = hufKette(calf, tibVec, HUF_LAUF.hinten, tibLen + metaTLen);
                // der Fersenhöcker (Tuber calcanei): der Hebel der Achillessehne ragt über dem Sprunggelenk nach hinten oben —
                // die Hacke, an der das Hinterbein knickt (HUF_LAUF.ferse: Radius, nach hinten, nach oben ÷ die Länge des Laufs)
                var fL = (tibLen + metaTLen) * hufD,
                    ferse = quer(s(HUF_LAUF.ferse[0] * fL * bq, "fell", [HUF_LAUF.quer * 0.8, 1.3 / bq, 1]));
                // als letzte Stütze der Kette (eine eigene Gruppe nach dem Sprunggelenk — eine lose Kugel im Glied bräche die Röhre)
                var fg = F.gruppe();
                fg.position.copy(tibVec).add(F.v3(0, HUF_LAUF.ferse[2] * fL, -HUF_LAUF.ferse[1] * fL));
                fg.add(ferse);
                calf.add(fg);
            } else {
            var tib = boneU(rSt * 0.72, tibLen, "fell");
            tib.position.copy(tibVec.clone().multiplyScalar(0.5));
            tib.rotation.x = tibAng;
            calf.add(tib);
            gastro = sU(0.058 * H, "fell", [0.52, 1.52, 0.55 * lv]);
            gastro.position.copy(
                tibVec
                    .clone()
                    .multiplyScalar(0.3)
                    .add(F.v3(0, 0, -0.014 * H))
            );
            gastro.rotation.x = tibAng;
            calf.add(gastro);
            var tf = sU(0.038 * H * Math.pow(bt, 0.8), "fell", [0.95, 0.9, 0.95]);
            tf.position.copy(tibVec.clone().multiplyScalar(0.6));
            tf.rotation.x = tibAng;
            calf.add(tf);
            var hock = sU(rHk * MITTELHAND[A.bein.pfote].sprung, "fell", [0.85, 0.68, 1.0]);
            hock.position.copy(tibVec);
            calf.add(hock);
            }
            if (side < 0) gastroL = gastro;
            else gastroR = gastro;
            var pawG = F.gruppe();
            pawG.position.copy(tibVec);
            calf.add(pawG);
            if (huf) hufKette(pawG, metaTVec, HUF_LAUF.roehreH, tibLen + metaTLen);
            else {
            var metaT2 = boneU(rHk * MITTELHAND[A.bein.pfote].roehre, metaTLen, "fell");
            metaT2.position.copy(metaTVec.clone().multiplyScalar(0.5));
            metaT2.rotation.x = -metaTAng;
            pawG.add(metaT2);
            var metaTFlesh = sU(0.028 * H * Math.pow(bt, 1.2), "fell", [0.95, 1.0, 0.85]);
            metaTFlesh.position.copy(
                metaTVec
                    .clone()
                    .multiplyScalar(0.5)
                    .add(F.v3(0, 0.002 * H, 0.005 * H))
            );
            metaTFlesh.rotation.x = -metaTAng;
            pawG.add(metaTFlesh);
            }
            var paw = F.gruppe();
            paw.position.copy(metaTVec);
            pawG.add(paw);
            baueFuss(paw, side, false);
            if (side < 0) {
                hlT = thigh;
                hlC = calf;
                hlP = pawG;
            } else {
                hrT = thigh;
                hrC = calf;
                hrP = pawG;
            }
            return g;
        }
        legFL = buildFrontLeg(-1);
        legFR = buildFrontLeg(1);
        legHL = buildHindLeg(-1);
        legHR = buildHindLeg(1);
        function buildShoulderBridge(side) {
            var wrap = F.gruppe();
            wrap.position.set(-side * 0.02 * H, 0.024 * H, 0);
            wrap.scale.set(0.6, 1.2, 1.0);
            var b = s(0.125 * H, "fell", [bX * 1.38, 0.89, 0.74]);
            b.rotation.z = side * 0.1;
            wrap.add(b);
            if (side < 0) shoulderL = b;
            else shoulderR = b;
            return wrap;
        }
        legFL.add(buildShoulderBridge(-1));
        legFR.add(buildShoulderBridge(1));
        function buildShoulderConnect(side) {
            var wrap = F.gruppe();
            wrap.position.set(-side * 0.015 * H, -0.01 * H, -0.04 * H);
            wrap.scale.set(0.8, 1.2, 1.0);
            var c1 = s(0.085 * H, "fell", [1.18, 0.7, 0.64]);
            c1.rotation.z = side * 0.12;
            wrap.add(c1);
            return wrap;
        }
        legFL.add(buildShoulderConnect(-1));
        legFR.add(buildShoulderConnect(1));
        wolf.add(legFL);
        wolf.add(legFR);
        wolf.add(legHL);
        wolf.add(legHR);
        // DER HALS setzt am Bug über der Brust an (vorn-oben am Rumpf-Profil) und steigt im Winkel des Gesetzes
        // (deriveTierParams.neckAng) — der Kopf trägt sich am Widerrist (Wolf), über ihm (Hirsch) oder tief (Bär).
        // Die Dicke folgt der Statur stetig (vorher drei Stufen) und der Art.
        var nLen = P.neckLen * H * A.hals.lang,
            nAng = (P.neckAng * Math.PI) / 180;
        var neckStart = F.v3(0, oben(0.93) - 0.075 * H, zU(0.93));
        var neckEnd = F.v3(0, neckStart.y + nLen * Math.sin(nAng), neckStart.z + nLen * Math.cos(nAng));
        var neckDir = neckEnd.clone().sub(neckStart);
        var neckN = neckDir.clone().normalize();
        // Der Hals-Radius an der Wurzel (× H): Wolf 0,10 H (~8 cm), Fuchs 0,076 H, Bär 0,14 H (~15 cm), Hirsch 0,074 H —
        // vorher 0,075 + 0,13·Statur: der Hals war so dick wie der Brustkorb und verschluckte den Kopf (Bär) bzw. legte
        // ihm eine Kapuze um (Wolf).
        var nBasis = (0.05 + 0.085 * P.build) * A.hals.dicke;
        // DER HALS DES HIRSCHS (leben.tiere.arten S1, Fund Radeon 5.12.: „lang, gerade und gleich dick wie ein Lama-Hals“): der Hals
        // der Cerviden ist seitlich flach, an der Wurzel tief — der Kamm am Widerrist, die Unterlinie an der Brust — und läuft zum
        // Kopf hin zu (`hals.zulauf` Radius Kopf ÷ Wurzel, `hals.tief` die Tiefe an der Wurzel ÷ die Breite, zum Kopf auf 1). Gemessen
        // am freien Bild Cervus_elaphus_11 (Commons, gemeinfrei; Tiefe quer zur Achse ÷ Widerrist): Wurzel 0,28 W, am Kopf 0,14 W
        // (die Kuh) — die Kammlinie Widerrist → Genick 46–47° gegen die Waagrechte; die Wirbelsäule des Halses steht in Ruhe steil
        // (Vidal, Graf & Berthoz 1986, Exp. Brain Res. 61:549), die Muskeln davor tragen die flachere Linie. Wolf, Fuchs, Bär: 1 und 0,7.
        var nZ = 1 - A.hals.zulauf;
        var nR = [1, 1 - nZ * (0.08 / 0.3), 1 - nZ * (0.16 / 0.3), A.hals.zulauf].map(function (t) {
            return t * nBasis * H;
        });
        // Die Hals-Stationen liegen ENTLANG des Halses (je ein Glied, in Hals-Richtung gestreckt) und so dicht, dass
        // ein langer Hals (Hirsch) nicht zur Perlen-Kette zerfällt: Abstand ≤ 0,75 × Wurzel-Radius.
        var nN = Math.max(4, Math.ceil(nLen / (0.75 * nR[0])));
        var halsAb = wolf.children.length; // die Teile des Halses (Stationen bis zum Übergang in den Kopf) hängen ab hier
        for (var i = 0; i < nN; i++) {
            var nt = i / (nN - 1);
            var nP = neckStart.clone().add(neckDir.clone().multiplyScalar(nt));
            nP.y += Math.sin(nt * Math.PI) * 0.02 * H;
            var nq = Math.min(2, nt * 3),
                nqi = Math.min(2, Math.floor(nq));
            var nRi = nR[nqi] + (nR[nqi + 1] - nR[nqi]) * (nq - nqi);
            // die Tiefe der Station (zum Kopf auf 1) — die Mitte rückt um ein Viertel des Zuwachses bauchwärts: die Unterlinie
            // erreicht die Brust, der Kamm steigt flacher aus dem Widerrist
            var nTief = 1 + (A.hals.tief - 1) * (1 - nt) * (1 - nt);
            nP.y -= 0.25 * (nTief - 1) * nRi * 0.94 * Math.cos(nAng);
            nP.z += 0.25 * (nTief - 1) * nRi * 0.94 * Math.sin(nAng);
            var nSG = F.gruppe();
            nSG.position.copy(nP);
            var nS = s(nRi, "fell", [0.9, 1.18, 0.94 * nTief]);
            F.richte(nS, neckN);
            nSG.add(nS);
            wolf.add(nSG);
            neckSegs.push(nSG);
        }
        function buildNeckRidge(side) {
            var r = s(0.024 * H, "fell", [0.32, 2.8, 0.32]);
            var mid = neckStart.clone().add(neckDir.clone().multiplyScalar(0.5));
            r.position.copy(mid.clone().add(F.v3(side * 0.022 * H, 0.022 * H, 0)));
            F.richte(r, neckN);
            return r;
        }
        wolf.add(buildNeckRidge(-1));
        wolf.add(buildNeckRidge(1));
        mane = s(0.062 * H, "fell", [0.85, 0.7, 1.38]);
        mane.position.copy(
            neckStart
                .clone()
                .add(neckDir.clone().multiplyScalar(0.25))
                .add(F.v3(0, -0.02 * H, 0))
        );
        wolf.add(mane);
        throat = s(0.066 * H, "fell", [0.52 + tv * 0.2, 1 + tv * 2, 1 + tv * 1.5]);
        throat.position.copy(
            neckStart
                .clone()
                .add(neckDir.clone().multiplyScalar(0.28))
                .add(F.v3(0, -0.038 * H, 0.01 * H))
        );
        wolf.add(throat);
        var throatLower = s(0.056 * H, "fell", [0.5 + tv * 0.1, 1 + tv * 1.5, 1 + tv]);
        throatLower.position.copy(
            neckStart
                .clone()
                .add(neckDir.clone().multiplyScalar(0.48))
                .add(F.v3(0, -0.028 * H, 0.01 * H))
        );
        wolf.add(throatLower);
        larynx = s(0.064 * H, "fell", [0.52 + tv * 0.2, 1 + tv * 3, 1 + tv * 2]);
        larynx.position.copy(
            neckStart
                .clone()
                .add(neckDir.clone().multiplyScalar(0.63))
                .add(F.v3(0, -0.018 * H, 0.008 * H))
        );
        wolf.add(larynx);
        larynxUp = s(0.054 * H, "fell", [0.52 + tv * 0.2, 1 + tv * 3, 1 + tv * 2]);
        larynxUp.position.copy(
            neckStart
                .clone()
                .add(neckDir.clone().multiplyScalar(0.78))
                .add(F.v3(0, -0.008 * H, 0.005 * H))
        );
        wolf.add(larynxUp);
        // die Kehle der Art (kopf.kehle): beim Hirsch tritt hinter der Ganasche der Kehlgang zurück — die Füllung zwischen Hals und
        // Kopf schrumpft (Wolf · Fuchs · Bär 1: Hals und Kopf gehen glatt ineinander über)
        var neckHeadBlend = s(0.082 * H * A.kopf.kehle, "fell", [0.68, 1.01, 1.45]);
        neckHeadBlend.position.copy(neckEnd);
        neckHeadBlend.position.y -= 0.008 * H;
        wolf.add(neckHeadBlend);
        // DIE MÄHNE ALS KAMM (Zugtiere, hals.kamm × H; die alten Arten tragen das Feld nicht): flache Scheiben längs der Oberlinie
        // des Halses vom Widerrist bis zum Genick — je Scheibe die Kammlinie der Hals-Station darunter (dieselbe Tiefe und
        // Verschiebung wie die Stationen oben: die Oberkante liegt 0,94 · Radius · (0,75 · Tiefe + 0,25) über der Achse), die Mähne
        // steht kamm × H darüber, seitlich schmal. Sie hängen am Hals (vor `halsBis`) und gehen mit ihm; `masse.kamm` reicht die
        // Kammlinie dem Fell-Muster (die Farbe der Mähne, `fellFarbe`).
        var kammInfo = null;
        if (A.hals.kamm > 0.005) {
            var kH = A.hals.kamm * H,
                nKamm = Math.max(6, Math.ceil(nLen / (0.6 * kH + 0.5 * nR[0]))),
                upY = Math.cos(nAng),
                upZ = -Math.sin(nAng),
                kOben = function (t) {
                    var q = Math.min(2, t * 3),
                        qi = Math.min(2, Math.floor(q));
                    var r = nR[qi] + (nR[qi + 1] - nR[qi]) * (q - qi);
                    var tf = 1 + (A.hals.tief - 1) * (1 - t) * (1 - t);
                    return 0.94 * r * (0.75 * tf + 0.25);
                };
            for (var ki = 0; ki < nKamm; ki++) {
                var kt = 0.04 + (0.96 * ki) / (nKamm - 1);
                var kP = neckStart.clone().add(neckDir.clone().multiplyScalar(kt));
                kP.y += Math.sin(kt * Math.PI) * 0.02 * H;
                var kO = kOben(kt) + 0.3 * kH;
                kP.y += kO * upY;
                kP.z += kO * upZ;
                var kS = s(kH, "fell", [0.3, (0.75 * nLen) / nKamm / kH + 0.25, 0.7]);
                kS.position.copy(kP);
                F.richte(kS, neckN);
                wolf.add(kS);
            }
            kammInfo = { a: [neckStart.x, neckStart.y, neckStart.z], b: [neckEnd.x, neckEnd.y, neckEnd.z], r0: kOben(0), r1: kOben(1) };
        }
        // DIE WAMME (Zugtiere, hals.wamme × H): die Hautfalte des Rinds unter der Kehle bis vor die Brust — eine seitlich flache,
        // hängende Scheibe unter dem unteren Drittel des Halses
        if (A.hals.wamme > 0.005) {
            var wR = A.hals.wamme * H;
            var wamme = s(wR, "fell", [0.32, 1.25, 1.9]);
            var wP = neckStart.clone().add(neckDir.clone().multiplyScalar(0.3));
            // die Unterkante der Hals-Station dort (die Tiefe der Station und ihre Verschiebung bauchwärts, wie oben) — die Wamme
            // sitzt mit ihrer Mitte knapp innerhalb der Kante und hängt um ihren halben Radius darunter
            var wT = 1 + (A.hals.tief - 1) * 0.49,
                wU = 0.94 * nR[1] * (1.25 * wT - 0.25) * 0.85;
            wP.y -= wU * Math.cos(nAng) + 0.3 * wR;
            wP.z += wU * Math.sin(nAng);
            wamme.position.copy(wP);
            wolf.add(wamme);
        }
        var halsBis = wolf.children.length;
        // DIE RUTE (ART_GESTALT.schwanz): am Sitzbein-Ansatz über dem Becken, hängend im Winkel der Art (Wolf ~30°,
        // Hirsch fast senkrecht), ihr Leib buschig zur Mitte (Fuchs ~0,15 W dick) — Segment-Zahl und -Länge je Art
        // (vorher: 4 + 7·(1−Statur) Segmente, der Hirsch trug eine Wolfsrute aus elf Gliedern).
        tailRoot = F.gruppe();
        tailRoot.position.set(0, oben(0.04) - 0.03 * H, zU(0.03));
        tailRoot.rotation.x = -A.schwanz.hang;
        tailRoot.scale.z = 1.6;
        wolf.add(tailRoot);
        var tailParent = tailRoot;
        var nSeg = Math.max(1, Math.round(A.schwanz.segs));
        for (var i = 0; i < nSeg; i++) {
            var segG = F.gruppe();
            var tt = nSeg > 1 ? i / (nSeg - 1) : 0;
            var segR =
                H *
                (A.schwanz.wurzel * (1 - tt) +
                    A.schwanz.spitze * tt +
                    (A.schwanz.mitte - (A.schwanz.wurzel + A.schwanz.spitze) / 2) * Math.sin(Math.PI * tt));
            var seg = s(segR, "fell", [0.95, 1.18, 1.18]);
            seg.position.z = -A.schwanz.segL * 1.15 * H;
            segG.add(seg);
            F.fellSchweif(segG, segR, i);
            segG.position.z = i === 0 ? 0 : -A.schwanz.segL * H;
            if (i > 0) segG.position.y = -0.003 * H * (i + 1);
            tailParent.add(segG);
            tailParent = segG;
            tailSegs.push(segG);
        }
        // Die Kopf-Größe der Art (ART_GESTALT.kopf.gross: der Bär trägt einen großen Kopf, die Allometrie skullR ∝ Größe^0,25
        // verkleinert ihn sonst) — der ganze Kopf-Baum skaliert, sein Zentrum rückt um dieselbe Zahl vor den Hals.
        // Das Jungtier trägt den großen Kopf seines Alters (JUNG_GESTALT, `P.jungKopf` aus deriveTierParams; das Alttier 1).
        var kG = A.kopf.gross * (P.jungKopf > 0 ? P.jungKopf : 1);
        var headY = neckEnd.y - 0.02 * H - 0.008 * H - (A.kopf.tief || 0) * H, // der Kopf der Rinder sitzt tiefer am Hals (kopf.tief)
            headZ = neckEnd.z + 0.12 * H * kG;
        headGroup = F.gruppe();
        headGroup.position.set(0, headY, headZ);
        headGroup.scale.set(kG, kG, kG);
        // DIE RUHE DES KOPFS DER ZUGRINDER (kopf.senke, rad, die Nase nach unten): das Joch liegt auf dem Widerrist, der Hals zieht nach
        // vorn unten — das Rind trägt den Kopf tief, das Gesicht fällt (Foto 1914, Elstner Hilton; Muybridge 1887, Platte 669). Der Guss
        // bindet die Haut in dieser Neigung. Sie sitzt in einer unbenannten HÜLLE im Kopf (unten, vor `wolf.add(headGroup)`), nie
        // in headGroup.rotation: die Welt stellt den Leib des Gespanns beim Bau in die Stand-Pose (`_tierBaumNeutralStance` setzt
        // den Kopf auf 0, bevor `tierPose` ihn liest — Nami 6.12.: Ruhe 0 an allen drei Zugtieren). Ohne das Feld keine Hülle.
        // DER KOPF der Art (ART_GESTALT.kopf): Schädel-Breite, Schnauzen-Länge und -Breite (Bär kurz und breit, Fuchs
        // lang und schmal); die Fänge folgen der Ernährung (ein Pflanzenfresser trägt keine).
        var kB = A.kopf.schaedelB;
        // DER KOPF DER HUFTIERE (kopf.ganasche > 0: der Kiefer-Ast als Platte) ist ein KEIL vom Auge zur Nase — Stirnabsatz, Jochbogen,
        // Kaumuskel-Wulst, Lefzen und Wangen-Füllung der Raubtiere (die Kugeln unten) trägt er nicht (USFWS-Kalb: Höhe 0,1 L hinter der
        // Nase ÷ Höhe am Auge 0,40, die Wange ohne Überstand über die Sehne Auge → Nase; GESTALT_BAND keil · wange · unterlinie).
        var hufKopf = A.kopf.ganasche > 0.05;
        // DAS MAUL DER RINDER (kopf.maul · maulB · stirn, nur die Bovidae tragen die Felder; ohne sie 1 und der Keil der Hirsche
        // bleibt byte-gleich): der Wiederkäuer rupft das Gras mit der Zunge und dem breiten Maul, er trägt keinen spitzen Fang —
        // vorn ist der Keil hoch und breit (maul: der Radius der Nasenkuppe, maulB ihre Breite dazu), die Nase ein flacher
        // Nasenspiegel (das Flotzmaul) statt einer Kugel, die Stirn breit und flach (stirn). Am Seitenbild des Ochsen (Muybridge 1887,
        // Platte 669, gemeinfrei; referenz/rind) ist der Kopf an der Nase etwa drei Viertel so hoch wie am Auge, beim Hirschkalb 0,43.
        var maul = A.kopf.maul || 1,
            maulB = A.kopf.maulB || 1;
        var cranium = s(P.skullR * H, "fell", [0.95 * kB, 0.96 * A.kopf.schaedelH, 1.06]);
        cranium.position.set(0, 0.03 * H, -0.062 * H);
        headGroup.add(cranium);
        var sagCrest = cH(0.004 * H, 0.012 * H, 0.06 * H, "fell");
        sagCrest.position.set(0, 0.07 * H, -0.06 * H);
        headGroup.add(sagCrest);
        function buildTemp(side) {
            var t = s(0.032 * H, "fell", [0.5, 0.82, 0.58]);
            t.position.set(side * 0.05 * H * kB, 0.024 * H, -0.038 * H);
            return t;
        }
        headGroup.add(buildTemp(-1));
        headGroup.add(buildTemp(1));
        var forehead = s(0.046 * H, "fell", [1.18 * (A.kopf.stirn || 1), 0.68, 0.72]);
        forehead.position.set(0, 0.036 * H, 0.0);
        forehead.rotation.x = 0.28;
        headGroup.add(forehead);
        if (!hufKopf) {
            var stopBump = s(0.02 * H, "fell", [1.35, 0.55, 0.85]);
            stopBump.position.set(0, 0.024 * H, 0.03 * H);
            headGroup.add(stopBump);
            var faceBase = s(0.044 * H, "fell", [1.0, 0.82, 0.86]);
            faceBase.position.set(0, 0.004 * H, 0.04 * H);
            headGroup.add(faceBase);
        }
        // DER KEIL (hufKopf): zwei Glieder einer Kette — die Haut legt die Röhre zwischen ihnen (foundry `__kettenAus`), nie das smin
        // zweier Kugeln, das zwischen ihnen einschnürt und an jeder Kugel eine Beule trägt. [r, Maßstab, z, y] hinten und vorn; dazwischen
        // KEIL_GLIEDER − 2 Glieder mit linear geführten Halbachsen (die Röhre mischt die inversen Rahmen: zwischen zwei Gliedern ungleicher
        // Größe fällt sie harmonisch — ein Ball am Stiel, nie ein Keil).
        var KEIL_GLIEDER = 5;
        var keilGlieder = function (zu, A0, A1) {
            for (var gi = 0; gi < KEIL_GLIEDER; gi++) {
                var t = gi / (KEIL_GLIEDER - 1),
                    gl = F.gruppe(),
                    ach = [0, 1, 2].map(function (d) {
                        return (1 - t) * A0[0] * A0[1][d] + t * A1[0] * A1[1][d];
                    });
                gl.add(s(H, "fell", ach));
                gl.position.set(0, ((1 - t) * A0[3] + t * A1[3]) * H, ((1 - t) * A0[2] + t * A1[2]) * H);
                zu.add(gl);
            }
        };
        function buildZyg(side) {
            var z = s(0.032 * H, "fell", [1.2, 0.55, 0.8]);
            z.position.set(side * 0.05 * H * kB, -0.008 * H, 0.03 * H);
            return z;
        }
        if (!hufKopf) headGroup.add(buildZyg(-1), buildZyg(1));
        function buildMass(side) {
            var m = s(0.032 * H, "fell", [0.72, 0.98, 0.72]);
            m.position.set(side * 0.048 * H * kB, -0.032 * H, 0.036 * H);
            return m;
        }
        if (!hufKopf) headGroup.add(buildMass(-1), buildMass(1));
        function buildJowl(side) {
            var j = s(0.022 * H, "fell", [0.82, 0.62, 0.9]);
            j.position.set(side * 0.042 * H, -0.026 * H, 0.06 * H);
            return j;
        }
        if (!hufKopf) headGroup.add(buildJowl(-1), buildJowl(1));
        var maxG = F.gruppe();
        maxG.position.set(0, -0.012 * H, 0.028 * H);
        // der Fang des Jungtiers (JUNG_GESTALT `schnauze`, P.jungSchnauze: der Welpe trägt eine kurze Schnauze; das Alttier 1)
        var jS = P.jungSchnauze > 0 ? P.jungSchnauze : 1;
        maxG.scale.set(A.kopf.schnauzeB, A.kopf.schnauzeH, A.kopf.schnauzeL * jS);
        var fangF = Math.max(0, Math.min(1, (P.diet - 0.25) / 0.4));
        // der Fang der Huftiere: hinten das Gesicht vor dem Auge, vorn die Nasenkuppe (Höhe vorn ÷ hinten ≈ 0,4, GESTALT_BAND keil)
        var keilVorn = [0.02 * maul, [1.1 * maulB, 0.85, 0.9], 0.112, -0.012];
        if (hufKopf) keilGlieder(maxG, [0.04, [P.snoutX * 1.3, 0.8, 0.7], 0.0, 0.004], keilVorn);
        else {
            var muzzle = s(0.044 * H, "fell", [P.snoutX, 0.78, P.snoutZ]);
            muzzle.position.set(0, -0.006 * H, 0.06 * H);
            maxG.add(muzzle);
            var muzzleBridge = s(0.036 * H, "fell", [P.snoutX * 0.87, 0.62, P.snoutZ * 0.61]);
            muzzleBridge.position.set(0, 0.006 * H, 0.048 * H);
            maxG.add(muzzleBridge);
        }
        // der Gaumen der Raubtiere stand am Keil als Wulst unter dem Fang (der Kiefer deckt ihn)
        if (!hufKopf) {
            var palate = s(0.026 * H, "fell", [1.0, 0.55, 0.72]);
            palate.position.set(0, -0.02 * H, 0.066 * H);
            maxG.add(palate);
        }
        var palateMesh = s(0.016 * H, "zahnfleisch", [hufKopf ? 1.2 : 2.0, 0.2, 1.6]); // im schmalen Keil stünde er seitlich heraus
        palateMesh.position.set(0, -0.018 * H, 0.066 * H);
        maxG.add(palateMesh);
        if (!hufKopf) {
            var noseTip = s(0.026 * H, "fell", [0.95, 0.72, 0.68]);
            noseTip.position.set(0, -0.014 * H, 0.11 * H);
            maxG.add(noseTip);
        }
        // der Nasenrücken-Stab der Raubtiere stünde über dem Keil (er ist nicht Haut, sondern Strähne)
        if (!hufKopf) {
            var noseB = cH(0.015 * H, 0.008 * H, 0.072 * H, "straehneD");
            noseB.rotation.x = Math.PI / 2;
            noseB.position.set(0, 0.004 * H, 0.068 * H);
            maxG.add(noseB);
        }
        // die Nase der Art (kopf.nase): sie sitzt in der Schnauzen-Gruppe und wüchse sonst mit deren Breite/Höhe und der
        // Kopf-Größe (der Bär trug eine 8 cm breite schwarze Kugel)
        // am Keil so breit wie seine Kuppe (der Nasenspiegel des Hirschs steht nie als Knolle über dem Fang)
        // DAS FLOTZMAUL DER RINDER (maul > 1): der Nasenspiegel ist keine Kugel an der Spitze, sondern die matte, flache Platte
        // über die ganze Kuppe des Keils (der Stoff `ballen`: Haut, matt, r 0,45 statt der glänzenden `nase` r 0,1) — bündig vor
        // dem vorderen Glied, die Nüstern an ihren Rändern (Foto 1914, Elstner Hilton, referenz/rind). Ohne Maul die Kugel wie zuvor.
        var flotz = hufKopf && maul > 1,
            kR = keilVorn[0],
            kVorn = 0.112 + kR * keilVorn[1][2];
        var nose = flotz
            ? s(kR * H, "ballen", [keilVorn[1][0] * 0.88, keilVorn[1][1] * 0.72, 0.18])
            : s(0.02 * H * A.kopf.nase, "nase", hufKopf ? [(keilVorn[0] * keilVorn[1][0]) / (0.02 * A.kopf.nase), 0.7, 0.7] : [P.noseW, 0.86, 0.7]);
        nose.position.set(0, -0.014 * H, (flotz ? kVorn - kR * 0.1 : 0.132) * H);
        maxG.add(nose);
        for (var sd = -1; sd <= 1; sd += 2) {
            var n2 = s(0.006 * H, "dunkel", [1.2, 0.5, 1.0]);
            n2.position.set(sd * (flotz ? kR * keilVorn[1][0] * 0.5 : 0.012) * H, -0.008 * H, (flotz ? kVorn + kR * 0.06 : 0.138) * H);
            maxG.add(n2);
        }
        if (!hufKopf) {
            var ulip = s(0.016 * H, "fell", [1.42, 0.44, 0.88]);
            ulip.position.set(0, -0.024 * H, 0.112 * H);
            maxG.add(ulip);
        }
        for (var sd = -1; sd <= 1 && fangF > 0.1; sd += 2) {
            var fang = cH(0.004 * H, 0.0015 * H, 0.03 * H * fangF, "zahn");
            fang.position.set(sd * 0.018 * H, -0.022 * H, 0.085 * H);
            fang.rotation.x = Math.PI * 0.92;
            maxG.add(fang);
            var carn = cH(0.0045 * H, 0.002 * H, 0.024 * H, "zahn");
            carn.position.set(sd * 0.024 * H, -0.024 * H, 0.05 * H);
            carn.rotation.x = Math.PI;
            maxG.add(carn);
        }
        // die Wiederkäuer tragen oben keine Schneidezähne (die Dentalplatte)
        for (var i = 0; i < 3 && !hufKopf; i++) {
            var inc = cH(0.0025 * H, 0.001 * H, 0.014 * H, "zahn");
            inc.position.set((i - 1) * 0.009 * H, -0.026 * H, 0.1 * H);
            inc.rotation.x = Math.PI;
            maxG.add(inc);
        }
        headGroup.add(maxG);
        jawGroup = F.gruppe();
        jawGroup.position.set(0, -0.04 * H, -0.018 * H);
        jawGroup.scale.set(A.kopf.schnauzeB, A.kopf.schnauzeH, A.kopf.schnauzeL * jS);
        var jawLen = P.diet > 0.7 ? 1.6 : P.diet > 0.3 ? 1.5 : 1.65;
        // der Unterkiefer der Huftiere: der Keil vom Kiefer-Winkel zum Kinn, die Unterlinie gerade (GESTALT_BAND unterlinie)
        // — sein hinteres Glied ist DIE GANASCHE (kopf.ganasche, der Ast des Unterkiefers): beim Wiederkäuer steigt der Kiefer-Ast hinter
        // den Backenzähnen als breite flache Platte zum Kiefer-Gelenk unter dem Ohr — der Kopf ist hinten tief (Tiefe hinten ÷ Fang ≈ 2,1
        // am freien Bild Cervus_elaphus_11, Hirsch und Kuh); als eigene Kugeln im Kopf stand sie als Scheibe vor dem Kehlgang.
        if (hufKopf) keilGlieder(jawGroup, [0.04 * A.kopf.ganasche * jS, [1.0, 0.83, 0.85], -0.008, -0.007], [0.014 * maul, [0.8 * maulB, 0.8, 0.8], 0.15, -0.008]);
        else {
            var jawBody = s(0.027 * H, "fell", [0.74, 0.62, jawLen]);
            jawBody.position.set(0, -0.006 * H, 0.062 * H);
            jawGroup.add(jawBody);
            var chin = s(0.019 * H, "fell", [0.92, 0.7, 0.58]);
            chin.position.set(0, -0.016 * H, 0.122 * H);
            jawGroup.add(chin);
            var llip = s(0.014 * H, "fell", [1.3, 0.42, 0.76]);
            llip.position.set(0, -0.018 * H, 0.1 * H);
            jawGroup.add(llip);
        }
        var tongue = s(0.013 * H, "zahnfleisch", [1.5, 0.42, 1.36]);
        tongue.position.set(0, (hufKopf ? 0 : -0.028) * H, 0.076 * H); // im Keil läge sie unter dem Kiefer
        jawGroup.add(tongue);
        for (var sd = -1; sd <= 1 && fangF > 0.1; sd += 2) {
            var fangL = cH(0.0035 * H, 0.0012 * H, 0.026 * H * fangF, "zahn");
            fangL.position.set(sd * 0.016 * H, 0.016 * H, 0.104 * H);
            jawGroup.add(fangL);
            var carnL = cH(0.004 * H, 0.0018 * H, 0.022 * H, "zahn");
            carnL.position.set(sd * 0.022 * H, 0.01 * H, 0.056 * H);
            jawGroup.add(carnL);
        }
        for (var i = 0; i < 3; i++) {
            var incL = cH(0.0022 * H, 0.0008 * H, 0.012 * H, "zahn");
            incL.position.set((i - 1) * 0.008 * H, 0.012 * H, 0.116 * H);
            jawGroup.add(incL);
        }
        headGroup.add(jawGroup);
        var jawThroatFill = s(0.044 * H * A.kopf.kehle, "fell", [1.3, 1.6, 1.7]);
        jawThroatFill.position.set(0, -0.006 * H, 0.01 * H);
        headGroup.add(jawThroatFill);
        if (!hufKopf) {
            var cheekFill = s(0.03 * H, "fell", [1.5, 0.85, 1.15]);
            cheekFill.position.set(0, 0.002 * H, 0.038 * H);
            headGroup.add(cheekFill);
        }
        var jawHingeFill = s(0.024 * H, "fell", [1.2, 0.65, 1.05]);
        jawHingeFill.position.set(0, -0.034 * H, -0.022 * H);
        headGroup.add(jawHingeFill);
        var eyeY = 0.016 - (1 - P.diet) * 0.006;
        function buildEye(side) {
            var e = F.gruppe();
            var socket = s(0.021 * H, "dunkel", [1.1, 1.12, 0.32]);
            socket.position.z = -0.004 * H;
            e.add(socket);
            var ball = s(AUGE_BALL * H, "tierauge", [1.0, 1.0, 0.9]); // die Augenlänge des Leibs (SINNES_GESETZ, `augeDesLeibs`)
            e.add(ball);
            var pup = s(0.009 * H, "pupille", [0.8, 0.8, 0.5]);
            pup.position.z = 0.012 * H;
            e.add(pup);
            var cor = F.kugelFein(0.019 * H, "hornhaut", 32);
            e.add(cor);
            var lidT = s(0.019 * H, "fell", [0.98, 0.32, 0.88]);
            lidT.position.y = 0.012 * H;
            e.add(lidT);
            if (side < 0) lidTL = lidT;
            else lidTR = lidT;
            var lidB = s(0.017 * H, "fell", [0.94, 0.36, 0.88]);
            lidB.position.y = -0.012 * H;
            e.add(lidB);
            e.position.set(side * 0.054 * H * kB, eyeY * H, 0.014 * H);
            e.rotation.y = side * P.eyeFwd;
            return e;
        }
        headGroup.add(buildEye(-1));
        headGroup.add(buildEye(1));
        // DAS OHR der Art: "spitz" (Wolf · Fuchs: aufrechtes Dreieck mit dunklem Rand) · "rund" (Bär: kleine runde
        // Muschel) · "blatt" (Hirsch: großes ovales Löffel-Ohr, seitlich gestellt). Höhe und Basis je Art (Wolf 0,1 H,
        // Fuchs 0,15 H — vorher 0,062 H: halb so groß wie in der Natur).
        var oH = A.kopf.ohrH * H,
            oB = A.kopf.ohrB * H,
            oY = 0.03 * H + P.skullR * H * 0.78,
            oX = P.skullR * H * 0.95 * kB * 0.72;
        function buildEar(side) {
            var e = F.gruppe();
            if (A.kopf.ohrForm === "rund") {
                var muschel = s(oB, "fell", [1.0, oH / oB, 0.5]);
                muschel.position.y = oH * 0.55;
                e.add(muschel);
                var innenR = s(oB * 0.72, "zahnfleisch", [1.0, oH / oB, 0.25]);
                innenR.position.set(0, oH * 0.55, oB * 0.12);
                e.add(innenR);
                e.position.set(side * oX, oY - oB * 0.4, -0.07 * H);
                e.rotation.z = -side * 0.35;
                return e;
            }
            // "tuete" (die Zugtiere der Pferde: Pferd, Maultier, Esel, Onager — das Tütenohr): ein aufrechter, tiefer Trichter (im
            // Querschnitt 0,85 so tief wie breit, das spitze Ohr der Hunde ein Drittel), auswärts gespreizt und nach hinten
            // gelegt — von der Seite ein spitzes Blatt, nie ein Dorn. Die alten Arten tragen das Wort nie.
            if (A.kopf.ohrForm === "tuete") {
                var tuete = cH(0.003 * H, oB, oH, "fell");
                tuete.position.y = oH * 0.5;
                tuete.scale.z = 0.85;
                e.add(tuete);
                var innenT = cH(0.002 * H, oB * 0.7, oH * 0.85, "zahnfleisch");
                innenT.position.set(0, oH * 0.45, oB * 0.22);
                innenT.scale.z = 0.3;
                e.add(innenT);
                e.position.set(side * oX, oY - 0.015 * H, -0.06 * H);
                e.rotation.z = -side * 0.32;
                e.rotation.x = -0.4;
                return e;
            }
            if (A.kopf.ohrForm === "blatt") {
                var blatt = s(oH * 0.5, "fell", [oB / (oH * 0.5), 1.0, 0.16]);
                blatt.position.y = oH * 0.5;
                e.add(blatt);
                var innenB = s(oH * 0.42, "zahnfleisch", [(oB * 0.8) / (oH * 0.42), 1.0, 0.08]);
                innenB.position.set(0, oH * 0.52, oB * 0.08);
                e.add(innenB);
                e.position.set(side * oX, oY - 0.01 * H, -0.065 * H);
                e.rotation.z = -side * (A.kopf.ohrKipp || 0.7); // das Rind trägt das Ohr waagrecht unter dem Horn (ohrKipp)
                e.rotation.x = -0.25;
                return e;
            }
            var outer = cH(0.003 * H, oB, oH, "fell");
            outer.position.y = oH * 0.52;
            outer.scale.z = 0.32;
            e.add(outer);
            var inner = cH(0.002 * H, oB * 0.73, oH * 0.84, "zahnfleisch");
            inner.position.set(0, oH * 0.45, -0.004 * H);
            inner.scale.z = 0.28;
            e.add(inner);
            var rim = cH(0.0022 * H, 0.0018 * H, oH, "straehneD");
            rim.position.set(side * 0.002 * (H / 2.4), oH * 0.52, 0.002 * (H / 2.4));
            rim.scale.z = 0.3;
            e.add(rim);
            e.position.set(side * oX, oY - 0.012 * H, -0.052 * H);
            e.rotation.z = side * 0.15;
            e.rotation.x = -0.08;
            return e;
        }
        earL = buildEar(-1);
        earR = buildEar(1);
        headGroup.add(earL);
        headGroup.add(earR);
        // DIE HÖRNER der Hornträger (Zugtiere, kopf.hornL · hornR · hornForm; die alten Arten tragen die Felder nicht): je Seite ein
        // Horn aus vier Gliedern auf dem Hornzapfen hinten-oben am Schädel, vom Radius an der Wurzel zur Spitze auf ein Viertel; die
        // Hornscheide ist Keratin, im Stoff `dunkel` (er bleibt in der Grobstufe: die Hörner sind Silhouette, nicht Detail). Die
        // Form: "rind" seitwärts, dann nach vorn geschwungen, die Spitze vor- und aufwärts (Muybridge 1887, Platte 669: das Horn des Ochsen
        // zeigt mit der Spitze nach vorn, nie steil nach oben); "bueffel" seitwärts-rückwärts im Halbkreis in der Stirn-Ebene.
        // Die Maße in H, nie in der Kopf-Größe (der Kopf-Baum skaliert mit kG, wie das Geweih).
        if (A.kopf.hornL > 0.01) {
            var hK = 1 / kG,
                hL = A.kopf.hornL * H * hK,
                hR = A.kopf.hornR * H * hK;
            var HORN =
                A.kopf.hornForm === "bueffel"
                    ? [
                          [1, -0.2, 0.15],
                          [1, -0.08, -0.1],
                          [0.7, 0, -0.6],
                          [0.3, 0.1, -0.85],
                          [-0.1, 0.3, -0.8],
                          [-0.45, 0.45, -0.45],
                      ]
                    : [
                          [1, 0.08, 0.1],
                          [0.7, 0.2, 0.6],
                          [0.25, 0.45, 0.85],
                          [-0.05, 0.6, 0.8],
                      ];
            // DAS HORN DES BÜFFELS (Carabao Cart, Albay, PD): es wächst flach seitlich aus dem Schädel und biegt im Bogen nach
            // hinten-oben, die Spitzen zueinander (sechs Glieder statt vier); im Querschnitt flach und kantig (die Achse des Glieds,
            // die am meisten nach oben weist, auf 0,55), gerillt (jedes Glied endet um 8 % dünner, als das nächste beginnt)
            var nH = HORN.length,
                bfH = A.kopf.hornForm === "bueffel",
                tq = nH === 4 ? 0.19 : 0.76 / nH;
            for (var hs = -1; hs <= 1; hs += 2) {
                var hO = F.v3(hs * P.skullR * H * 0.7 * kB, 0.03 * H + P.skullR * H * 0.72, -0.07 * H);
                for (var hg = 0; hg < nH; hg++) {
                    var hD = F.v3(hs * HORN[hg][0], HORN[hg][1], HORN[hg][2]).normalize(),
                        hl = hL / nH;
                    var hornC = cH(hR * (1 - (hg + 1) * tq) * (bfH ? 0.92 : 1), hR * (1 - hg * tq), hl * 1.08, "dunkel");
                    hornC.position.copy(hO.clone().add(hD.clone().multiplyScalar(hl / 2)));
                    F.richte(hornC, hD);
                    if (bfH) {
                        var hX = F.v3(1, 0, 0).applyQuaternion(hornC.quaternion),
                            hZ = F.v3(0, 0, 1).applyQuaternion(hornC.quaternion);
                        if (Math.abs(hX.y) > Math.abs(hZ.y)) hornC.scale.x = 0.55;
                        else hornC.scale.z = 0.55;
                    }
                    headGroup.add(hornC);
                    hO = hO.clone().add(hD.clone().multiplyScalar(hl));
                }
            }
        }
        // DAS GEWEIH (GEWEIH, die Dials geweih · alter · weiblich): zwei Stangen auf den Rosenstöcken zwischen Auge und Ohr — die Stange
        // steigt rückwärts-auswärts und biegt zur Krone auf, die Sprossen stehen nach vorn; Enden je Stange nach dem Alter: 1 Spieß,
        // 2 + Augsprosse, 3 + Mittelsprosse, 4 + Eissprosse, ab 5 die Krone (der Hirsch des Buchs, 7 Jahre: 6 je Stange, ein
        // Zwölfer). Der Stangen-Durchmesser an der Rose ≈ 5 % der Stange (Umfang 12–15 cm bei 0,9 m), zur Spitze ein Drittel. Das
        // Gelenk `geweih` trägt die blanken Stangen, sein Kind `bast` den Bast-Mantel (× 1,3 dicker, die Haut des wachsenden
        // Kolbens): die Pose skaliert beide nach dem Jahr (`geweihImJahr` in tierPose) — der Guss ist das Geweih der Brunft.
        var geweihG = null,
            bastG = null,
            gw = geweihNachAlter(P.alter);
        // die Kuh trägt kein Geweih — außer beim Rentier (kopf.kuhGeweih, nur die Zugtiere tragen das Feld): ihre Stange ÷ die des Bullen
        var geweihL =
            P.weiblich > 0.5 ? (A.kopf.kuhGeweih > 0 ? A.kopf.kuhGeweih * P.geweih * gw.laenge * sY : 0) : P.geweih * gw.laenge * sY;
        if (geweihL > 0.02 * H && gw.enden >= 1) {
            geweihG = F.gruppe();
            geweihG.position.set(0, 0.03 * H + P.skullR * H * 0.8, -0.03 * H);
            bastG = F.gruppe();
            geweihG.add(bastG);
            headGroup.add(geweihG);
            // die Stange misst in W, nie in der Kopf-Größe: der Kopf-Baum skaliert mit kG, das Geweih trägt 1 / kG in seinen Maßen
            var gK = 1 / kG,
                gL = geweihL * gK,
                gR = 0.025 * gL;
            // je Glied: Ort, Richtung, Länge, Radius unten/oben — in das blanke Gelenk und dicker in den Bast
            var glied = function (o, d, l, r0, r1) {
                var dn = F.v3(d[0], d[1], d[2]).normalize();
                var mitte = F.v3(o[0] + (dn.x * l) / 2, o[1] + (dn.y * l) / 2, o[2] + (dn.z * l) / 2);
                for (var k = 0; k < 2; k++) {
                    var c = cH(r1 * (k ? 1.3 : 1), r0 * (k ? 1.3 : 1), l, "fell");
                    c.position.copy(mitte);
                    F.richte(c, dn);
                    (k ? bastG : geweihG).add(c);
                }
                return [o[0] + dn.x * l, o[1] + dn.y * l, o[2] + dn.z * l];
            };
            for (var gsd = -1; gsd <= 1; gsd += 2) {
                // die Stange: vier Glieder, rückwärts-auswärts, dann aufwärts, die Spitze nach vorn
                var STANGE = [
                    [0.42, 0.55, -0.72],
                    [0.3, 0.68, -0.67],
                    [0.15, 0.88, -0.45],
                    [0.0, 0.98, -0.1],
                ];
                var o = [gsd * 0.03 * H, 0, 0],
                    stangeAn = [o];
                for (var sg = 0; sg < 4; sg++) {
                    var dS = STANGE[sg];
                    o = glied(o, [gsd * dS[0], dS[1], dS[2]], gL / 4, gR * (1 - sg * 0.17), gR * (1 - (sg + 1) * 0.17));
                    stangeAn.push(o);
                }
                // die Sprossen: Ort an der Stange (Anteil), Richtung, Länge ÷ Stange — die erste Gruppe nach vorn, die Krone oben
                var SPROSSEN = [
                    { ab: 2, an: 0.05, d: [0.12, 0.32, 0.94], l: 0.26 }, // Augsprosse
                    { ab: 4, an: 0.13, d: [0.16, 0.4, 0.9], l: 0.2 }, // Eissprosse
                    { ab: 3, an: 0.46, d: [0.26, 0.36, 0.9], l: 0.22 }, // Mittelsprosse
                    { ab: 5, an: 0.84, d: [0.5, 0.82, -0.1], l: 0.15 }, // Krone
                    { ab: 6, an: 0.9, d: [-0.3, 0.86, 0.36], l: 0.13 },
                    { ab: 7, an: 0.8, d: [0.1, 0.7, 0.7], l: 0.12 },
                ];
                for (var sp = 0; sp < SPROSSEN.length; sp++) {
                    var S = SPROSSEN[sp];
                    if (gw.enden < S.ab) continue;
                    var f = S.an * 4,
                        fi = Math.min(3, Math.floor(f)),
                        ft = f - fi,
                        a0 = stangeAn[fi],
                        a1 = stangeAn[fi + 1];
                    var ort = [a0[0] + (a1[0] - a0[0]) * ft, a0[1] + (a1[1] - a0[1]) * ft, a0[2] + (a1[2] - a0[2]) * ft];
                    var rS = gR * (1 - S.an * 0.68) * 0.75;
                    // zwei Glieder: die Sprosse biegt zur Spitze aufwärts
                    var m1 = glied(ort, [gsd * S.d[0], S.d[1], S.d[2]], S.l * gL * 0.55, rS, rS * 0.7);
                    glied(m1, [gsd * S.d[0] * 0.8, S.d[1] + 0.45, S.d[2] * 0.8], S.l * gL * 0.45, rS * 0.7, rS * 0.25);
                }
            }
        }
        // die Hülle der Kopf-Ruhe (kopf.senke, oben): alle Teile des Kopfs ziehen in sie, sie trägt die Neigung um den Ursprung des
        // Kopfs — dasselbe Bild wie die Drehung des Kopfs, aber kein Gelenk (ohne Namen: der Ofen bindet sie in den Guss)
        if (A.kopf.senke) {
            var kopfRuhe = F.gruppe();
            kopfRuhe.rotation.x = A.kopf.senke;
            headGroup.children.slice().forEach(function (c) {
                kopfRuhe.add(c);
            });
            headGroup.add(kopfRuhe);
        }
        wolf.add(headGroup);
        // DER HALS IST EIN GELENK (Posen-Gesetz H1): die Wurzel des Halses (neckRoot, am Bug: neckStart) trägt seine Teile und den
        // Kopf — der Hals senkt den Kopf zum Boden und trägt das Nicken; die Haut des Halses bindet an ihn (foundry: das
        // Gelenk des nächsten benannten Ahns). Vorher hingen sie am Rumpf: der Kopf nickte am Hals, und senkte sich nie.
        // Die Lagen im Rumpf bleiben (der Fell-Ort unten liest sie, bevor sie in den Hals ziehen).
        var neckRoot = F.gruppe();
        neckRoot.position.copy(neckStart);
        var halsTeile = wolf.children.slice(halsAb, halsBis).concat([headGroup]);
        var tierAus = {
            teile: {
                wolf: wolf,
                neckRoot: neckRoot,
                headGroup: headGroup,
                jawGroup: jawGroup,
                earL: earL,
                earR: earR,
                lidTL: lidTL,
                lidTR: lidTR,
                tailRoot: tailRoot,
                legFL: legFL,
                legFR: legFR,
                legHL: legHL,
                legHR: legHR,
                shoulderL: shoulderL,
                shoulderR: shoulderR,
                ribcage: ribcage,
                waist: waist,
                flank: flank,
                belly: belly,
                lowerAbd: lowerAbd,
                mane: mane,
                throat: throat,
                larynx: larynx,
                larynxUp: larynxUp,
                deltL: deltL,
                deltR: deltR,
                tricepL: tricepL,
                tricepR: tricepR,
                quadL: quadL,
                quadR: quadR,
                hamL: hamL,
                hamR: hamR,
                gastroL: gastroL,
                gastroR: gastroR,
                gluteL: gluteL,
                gluteR: gluteR,
                flU: flU,
                flL: flL,
                flP: flP,
                frU: frU,
                frL: frL,
                frP: frP,
                hlT: hlT,
                hlC: hlC,
                hlP: hlP,
                hrT: hrT,
                hrC: hrC,
                hrP: hrP,
                croup: croup,
                pelvis: pelvis,
                throatLower: throatLower,
                cranium: cranium,
                geweih: geweihG,
                bast: bastG,
            },
            neckStart: neckStart,
            neckDir: neckDir,
            neckEnd: neckEnd,
            // DER FELL-ORT (Integration W5-Körper): Lage und Größe der Körper-Teile, auf denen die Fell-Zeilen sitzen —
            // fellStreu liest NUR ihn (Lab und Ofen reichen ihn durch); die Zeilen folgen so der Anatomie der Art.
            fellOrt: {
                rumpf: {
                    bauch: stationOrt[8],
                    unterbauch: stationOrt[6],
                    flanke: stationOrt[7],
                    becken: stationOrt[4],
                    kruppe: stationOrt[2],
                },
                hals: { start: [neckStart.x, neckStart.y, neckStart.z], ende: [neckEnd.x, neckEnd.y, neckEnd.z], r: nR.slice() },
                glied: { p: Dp, d: Dd },
                throat: [throat.position.x, throat.position.y, throat.position.z],
                throatLower: [throatLower.position.x, throatLower.position.y, throatLower.position.z],
                mane: [mane.position.x, mane.position.y, mane.position.z],
                cranium: [cranium.position.x, cranium.position.y, cranium.position.z],
            },
            tailSegs: tailSegs,
            spineSegs: spineSegs,
            neckSegs: neckSegs,
            pawOffsets: pawOffsets,
            masse: {
                H: H,
                sY: sY,
                hY: hY,
                sZ: sZ,
                hZ: hZ,
                bX: bX,
                bt: bt,
                lv: lv,
                by: by,
                tv: tv,
                // Welle 5: die Lage des Rumpf-Profils (21 Stützstellen über u) und des Kopfes — das Fell-Muster liest sie
                rumpf: {
                    zRear: zRear,
                    zFront: zFront,
                    oben: stationen.map(function (_s, i) {
                        return oben(i / (NS - 1));
                    }),
                    unten: stationen.map(function (_s, i) {
                        return unten(i / (NS - 1));
                    }),
                },
                kopf: { y: headY, z: headZ, g: kG },
                rute: nSeg,
            },
            P: P,
        };
        // die Rose im Wurzel-Raum und die Stange (das Muster des Geweihs liest sie) — nur wer ein Geweih trägt, trägt den Schlüssel
        if (geweihG) tierAus.masse.geweih = { y: headY + kG * geweihG.position.y, L: geweihL };
        // die Kammlinie der Mähne (das Muster der Mähne liest sie) — nur wer eine Mähne trägt, trägt den Schlüssel
        if (kammInfo) tierAus.masse.kamm = kammInfo;
        wolf.add(neckRoot);
        for (var hT = 0; hT < halsTeile.length; hT++) {
            halsTeile[hT].position.sub(neckStart);
            neckRoot.add(halsTeile[hT]);
        }
        return tierAus;
    }

    // W8 — die Gestalten je Rezept (B2c): JEDE Gattung trägt GESTALTEN_JE_REZEPT Individuen (eine neue zählt mit).
    for (var _gid in PRESETS) PORTAL_RENDER_CONFIG.lod.budget.gestalten[_gid] = GESTALTEN_JE_REZEPT;

    // ── DAS AUGE DER ART (auge-der-art; erleben.sinne.genom · gesehen · sicht): EINE Funktion aus dem Leib, keine Tabelle ──
    // Der ZAPFEN-SATZ folgt dem Genom: die Gestalt der Dials wählt ihre Art (`artGewichte`, die stärkste), die Art ihr Taxon,
    // das Taxon seine Opsine — Säuger zwei (SWS1 + LWS), Altweltaffe und Mensch drei, die Biene UV · Blau · Grün. Jede Kurve ist
    // die A1-Schablone über ihrem λmax (Govardovskii et al. 2000, Vis. Neurosci. 17:509, α- und β-Bande); die Linse des
    // Menschen sperrt unter 400 nm (Douglas & Jeffery 2014, Proc. R. Soc. B 281:20132995). Die SCHÄRFE trägt die Augenlänge
    // des Leibs (2 · AUGE_BALL · H · kopf.gross, der Augapfel aus `bauTier`): Säuger nach der PGLS-Geraden ln cpd = 0,971 ·
    // ln AL − 1,045 (Verhalten, n = 42, r² 0,353 — Veilleux & Kirk 2014, Brain Behav. Evol. 83:43, Tab. 1), der Mensch ohne
    // Summation in der Fovea: RMF · √D / 2, RMF = 2π · 0,643 · AL / 360 mm/° (k tagaktiv, ebd. nach Pettigrew et al. 1988),
    // D = 199 000 Zapfen/mm² (Curcio et al. 1990, J. Comp. Neurol. 292:497). Die FARBE einer Fläche im Rezeptorraum: der Stoff
    // trägt kein Spektrum, also das fundamentale Metamer seines sRGB (Cohen & Kappauf 1982, Am. J. Psychol. 95:537 — die
    // Kombination der Menschen-Zapfen, die der Mensch als genau dieses sRGB sieht; der Wirt reicht seine linear-sRGB → LMS
    // `lms`), je Zapfen auf Weiß gestellt (von Kries). Der ABSTAND zweier Flächen in Unterscheidungs-Schritten (`sinnSchritte`):
    // ln-Fänge mit dem Rauschen ω = 0,05 je Klasse, kein Fang unter ω — die FARBE in den n − 1 Gegenfarben (das Rausch-Modell,
    // Vorobyev & Osorio 1998, Proc. R. Soc. B 265:351, Gl. 3/4: bei gleichem ω der Teil der ln-Differenzen quer zur Hell-Achse,
    // ΔS² = Σ(Δfᵢ − Δf̄)² / ω²) und die HELLE im längsten Zapfen allein (|Δf_lang| / ω: die S-Zapfen tragen nichts zur
    // Leuchtdichte, Eisner & MacLeod 1980, J. Opt. Soc. Am. 70:121; der Hell-Kanal der Säuger und der Biene ist der lange
    // Zapfen, Kelber, Vorobyev & Osorio 2003, Biol. Rev. 78:81), beide gepoolt (√(Farbe² + Helle²)). Bis auge-farbe zählte jede
    // Klasse ihre ln-Differenz für sich: die Helle stand in jeder Klasse noch einmal als Farbe, der S-Fang des Hirschs trug
    // Leuchtdichte — Orange und Grün GLEICHER Leuchtdichte lagen im Hirsch-Auge 26,4 ↔ 45,7 Schritte vom Boden (das Warn-Orange
    // der Jäger, das der Hirsch nicht von Grün trennt: 296,9 ↔ 387,1 m). Die ENTDECKUNG: ein Ziel der Breite w steht auf der
    // Auflösungs-Grenze β₀ = 1/(2 · cpd) Grad nur mit vollem Kontrast (Weiß gegen die Rauschgrenze im SELBEN Abstand: alle
    // Klassen gleich weit, keine Farbe, die Helle ln(1/ω)/ω); darunter wächst die Schwelle mit 1/Fläche (Riccò 1877) —
    // D = w / tan(β₀ · √(ΔS_voll/ΔS)), ab ΔS ≤ 1 ungesehen. Ein Taxon ohne eigene Messung erbt das nächste verwandte und sagt
    // es (`verwandt`).
    var AUGE_BALL = 0.017; // × H × kopf.gross — der Radius des Augapfels im Kopf-Baum (`bauTier` buildEye)
    var SINNES_GESETZ = Object.freeze({
        taxa: Object.freeze({
            canidae: Object.freeze({ zapfen: [429, 555], quelle: "Neitz, Geist & Jacobs 1989, Vis. Neurosci. 3:119 (Hund)" }),
            ursidae: Object.freeze({ zapfen: [429, 555], verwandt: "canidae", quelle: "ungemessen — Caniformia wie die Hunde" }),
            cervidae: Object.freeze({ zapfen: [455, 537], quelle: "Jacobs et al. 1994, J. Comp. Physiol. A 174:551 (Weißwedelhirsch)" }),
            haplorhini: Object.freeze({ zapfen: [419, 531, 558], fovea: true, linseNm: 400, quelle: "Bowmaker & Dartnall 1980, J. Physiol. 298:501" }),
            apis: Object.freeze({ zapfen: [344, 436, 556], facette: true, quelle: "Peitsch et al. 1992, J. Comp. Physiol. A 170:23" }),
            // die Zugtiere (Kulturwagen, additiv): das Pferd (für Esel, Maultier, Onager — Equus) und das Rind (für den Büffel — Bovinae)
            equidae: Object.freeze({ zapfen: [428, 539], quelle: "Carroll et al. 2001, J. Vision 1:80 (Pferd)" }),
            bovidae: Object.freeze({ zapfen: [451, 555], quelle: "Jacobs, Deegan & Neitz 1998, Vis. Neurosci. 15:581 (Rind)" }),
        }),
        // die Art des Gesetzbuchs → ihr Taxon (Wolf und Fuchs Canidae, Bär Ursidae, Hirsch Cervidae); mensch/biene für die Leser;
        // die Zugtiere: Equidae (Pferd, Maultier, Esel, Onager), Bovidae (Rind, Wasserbüffel), das Rentier ein Cervide
        art: Object.freeze({ wolf: "canidae", fox: "canidae", bear: "ursidae", deer: "cervidae", mensch: "haplorhini", biene: "apis",
            pferd: "equidae", maultier: "equidae", esel: "equidae", onager: "equidae", rind: "bovidae", wasserbueffel: "bovidae", rentier: "cervidae", japanrind: "bovidae" }), // prettier-ignore
        saeuger: Object.freeze({ steigung: 0.971, achse: -1.045 }),
        fovea: Object.freeze({ k: 0.643, zapfenMm2: 199000 }),
        omega: 0.05,
        bandNm: Object.freeze([300, 700, 5]),
    });
    // die A1-Schablone (Govardovskii et al. 2000): Empfindlichkeit eines Pigments mit Maximum lm (nm) bei l (nm), 1 im Maximum
    function sinnKurve(lm, l) {
        var x = lm / l,
            a = 0.8795 + 0.0459 * Math.exp(-((lm - 300) * (lm - 300)) / 11940);
        var alpha = 1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (0.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + 0.674);
        var lb = 189 + 0.315 * lm,
            bb = -40.5 + 0.195 * lm;
        return alpha + 0.26 * Math.exp(-((l - lb) / bb) * ((l - lb) / bb));
    }
    function sinnKurven(T) {
        var B = SINNES_GESETZ.bandNm,
            K = [];
        for (var i = 0; i < T.zapfen.length; i++) {
            var z = [];
            for (var l = B[0]; l <= B[1]; l += B[2]) z.push(T.linseNm && l < T.linseNm ? 0 : sinnKurve(T.zapfen[i], l));
            K.push(z);
        }
        return K;
    }
    function sinnInv3(m) {
        var a = m[0][0], b = m[0][1], c = m[0][2], d = m[1][0], e = m[1][1], f = m[1][2], g = m[2][0], h = m[2][1], i = m[2][2]; // prettier-ignore
        var A = e * i - f * h,
            Bq = f * g - d * i,
            C = d * h - e * g,
            det = a * A + b * Bq + c * C;
        return [
            [A / det, (c * h - b * i) / det, (b * f - c * e) / det],
            [Bq / det, (a * i - c * g) / det, (c * d - a * f) / det],
            [C / det, (b * g - a * h) / det, (a * e - b * d) / det],
        ];
    }
    // DER FANG eines Taxons: Zeilen-Matrix n × 3, linear-sRGB → Zapfen-Fänge (Weiß = 1 je Zapfen), über das fundamentale
    // Metamer R = Hᵀ (H Hᵀ)⁻¹ t (H die Menschen-Zapfen über dem Band, t die Fänge, die der Mensch für dieses sRGB trägt); dazu
    // das BILD (3 × 3, linear-sRGB → linear-sRGB): die Fänge der Art auf die Zapfen des Menschen gelegt — zwei Klassen als
    // Blau-Gelb (S → S, L → L und M), drei des Menschen gleich, die Biene als Falschfarbe (Grün → L, Blau → M, UV → S).
    var _sinnFangSpeicher = {};
    function augeFang(taxon, lms) {
        var T = SINNES_GESETZ.taxa[taxon];
        if (!T || !lms) return null;
        var schl = taxon + "|" + lms.join(",");
        if (_sinnFangSpeicher[schl]) return _sinnFangSpeicher[schl];
        // H in der Reihe der Zeilen von lms (L, M, S); die Zapfen des Gesetzes stehen aufsteigend (S, M, L) — bis zur Umkehr
        // las jede fremde Art Blau mit ihrem langen und Gelb mit ihrem kurzen Zapfen (der Hund sah das Gras violett, den Himmel
        // oliv), nur der Mensch hob die Vertauschung in sich selbst auf
        var H = sinnKurven(SINNES_GESETZ.taxa.haplorhini).reverse(),
            S = sinnKurven(T),
            N = H[0].length;
        var dot = function (u, v) {
            for (var s = 0, k = 0; k < N; k++) s += u[k] * v[k];
            return s;
        };
        var HHt = H.map(function (u) { return H.map(function (v) { return dot(u, v); }); }); // prettier-ignore
        var tw = lms.map(function (z) { return z[0] + z[1] + z[2]; });
        var h1 = H.map(function (u) { for (var s = 0, k = 0; k < N; k++) s += u[k]; return s; }); // prettier-ignore
        // K = (H Hᵀ)⁻¹ · diag(H·1 / tw) · lms: die Menschen-Fänge, so gestellt, dass Weiß das flache Spektrum ist
        var I = sinnInv3(HHt),
            K = [0, 1, 2].map(function (r) {
                return [0, 1, 2].map(function (j) {
                    for (var s = 0, q = 0; q < 3; q++) s += I[r][q] * (h1[q] / tw[q]) * lms[q][j];
                    return s;
                });
            });
        var SHt = S.map(function (u) { return H.map(function (v) { return dot(u, v); }); }); // prettier-ignore
        var fang = SHt.map(function (z) {
            var zeile = [0, 1, 2].map(function (j) { return z[0] * K[0][j] + z[1] * K[1][j] + z[2] * K[2][j]; }); // prettier-ignore
            var w = zeile[0] + zeile[1] + zeile[2];
            return zeile.map(function (x) { return x / w; });
        });
        // DIE ORDNUNG DER FÄNGE (fail-closed): die Klasse des kürzesten Gipfels fängt Blau am stärksten, die des längsten mehr
        // Rot und Grün als Blau — sonst bricht das Gesetz beim Namen, ehe ein Bild oder eine Entdeckung es liest
        var f0 = fang[0],
            fn = fang[fang.length - 1];
        if (!(f0[2] > f0[0] && f0[2] > f0[1]) || !(fn[0] + fn[1] > fn[2]))
            throw new Error("SINNES_GESETZ: die Fänge von " + taxon + " folgen nicht der Ordnung der Zapfen (kurz → Blau, lang → Rot/Grün)");
        // die Klassen (aufsteigend) auf die Zapfen des Menschen in der Reihe von lms (L, M, S): drei umgekehrt; zwei als Blau-Gelb
        // nach Viénot, Brettel & Mollon 1999 (Color Res. Appl. 24:243): lang → L, kurz → S, und M liegt in der EBENE, die das
        // sRGB-Blau und -Gelb in lms aufspannen (Normale n = lms·Blau × lms·Gelb, Weiß liegt darin) — jedes Bild der zwei Klassen
        // ist R = G, Himmel blau, Gras gelb-oliv. Bis hier stand M = L: die Richtung des reinen S-Fangs, der Himmel des Hundes violett
        var P = [[0, 0, 1], [0, 1, 0], [1, 0, 0]]; // prettier-ignore
        if (fang.length === 2) {
            var lb = [lms[0][2], lms[1][2], lms[2][2]],
                ly = [lms[0][0] + lms[0][1], lms[1][0] + lms[1][1], lms[2][0] + lms[2][1]],
                n = [lb[1] * ly[2] - lb[2] * ly[1], lb[2] * ly[0] - lb[0] * ly[2], lb[0] * ly[1] - lb[1] * ly[0]];
            if (!(Math.abs(n[1]) > 1e-9)) throw new Error("SINNES_GESETZ: die Blau-Gelb-Ebene von lms trägt kein M (" + n.join(", ") + ")");
            P = [[0, 1], [(-n[2] * tw[2]) / (n[1] * tw[1]), (-n[0] * tw[0]) / (n[1] * tw[1])], [1, 0]]; // prettier-ignore
        }
        var L = sinnInv3(lms),
            bild = [0, 1, 2].map(function (r) {
                return [0, 1, 2].map(function (j) {
                    for (var s = 0, q = 0; q < 3; q++)
                        for (var c = 0; c < fang.length; c++) s += L[r][q] * tw[q] * P[q][c] * fang[c][j];
                    return s;
                });
            });
        return (_sinnFangSpeicher[schl] = Object.freeze({ taxon: taxon, kanaele: fang.length, fang: fang, bild: bild }));
    }
    // die Schärfe (Zyklen je Grad) eines Auges der Länge achseMm; das Facetten-Auge trägt sie über den Augen-Abstand (null)
    function augeSchaerfe(taxon, achseMm) {
        var G = SINNES_GESETZ,
            T = G.taxa[taxon];
        if (!T || T.facette || !(achseMm > 0)) return null;
        if (T.fovea) return (((2 * Math.PI * G.fovea.k * achseMm) / 360) * Math.sqrt(G.fovea.zapfenMm2)) / 2;
        return Math.exp(G.saeuger.achse) * Math.pow(achseMm, G.saeuger.steigung);
    }
    // DIE SCHRITTE (das EINE Abstands-Gesetz, Kopf oben): d die ln-Fang-Differenzen je Klasse, aufsteigend (S … lang) — die Farbe
    // quer zur Hell-Achse in den n − 1 Gegenfarben, die Helle im längsten Zapfen, gepoolt
    function sinnSchritte(d) {
        var w = SINNES_GESETZ.omega,
            n = d.length,
            m = 0,
            c = 0;
        for (var i = 0; i < n; i++) m += d[i] / n;
        for (var j = 0; j < n; j++) c += (d[j] - m) * (d[j] - m);
        var h = d[n - 1];
        return Math.sqrt(c + h * h) / w;
    }
    // der Abstand zweier linear-sRGB-Flächen im Rezeptorraum eines Fangs, in Unterscheidungs-Schritten
    function augeAbstand(F, a, b) {
        var w = SINNES_GESETZ.omega,
            d = [];
        for (var i = 0; i < F.fang.length; i++) {
            var z = F.fang[i],
                qa = Math.max(w, z[0] * a[0] + z[1] * a[1] + z[2] * a[2]),
                qb = Math.max(w, z[0] * b[0] + z[1] * b[1] + z[2] * b[2]);
            d.push(Math.log(qa / qb));
        }
        return sinnSchritte(d);
    }
    // die Entdeckungsdistanz (m) eines Ziels der Breite breiteM mit dem Abstand dS (Schritte) für ein Auge der Schärfe cpd, DURCH
    // DIE LUFT der Welt: der Abstand fällt mit der Strecke wie der Kontrast (Koschmieder, dS·e^{−β·d}; β die Extinktion der EINEN
    // Luft am Auge in 1/m, 0 = Vakuum) — entdeckt ist, was bei d noch über 1 Schritt trägt und dessen Fläche bei d die
    // Riccò-Schwelle hält: der größte solche Abstand (weit(dS·e^{−β·d}) − d fällt monoton, Halbierung). Bis auge-der-art 2 sah
    // jedes Auge durch Vakuum: der Hirsch den Spieler auf 1,2 km, der Mensch den Hirsch auf 9,7 km, bei Sonne wie im Sturm.
    function augeEntdeckung(cpd, breiteM, dS, kanaele, beta) {
        if (!(beta >= 0)) throw new Error("augeEntdeckung: die Extinktion der Luft fehlt (" + beta + ")");
        if (!(kanaele >= 1)) throw new Error("augeEntdeckung: die Klassen des Auges fehlen (" + kanaele + ")");
        if (!(cpd > 0) || !(breiteM > 0) || !(dS > 1)) return 0;
        // der volle Kontrast im SELBEN Gesetz: Weiß (jeder Fang 1) gegen die Rauschgrenze (jeder Fang ω) — bis auge-farbe stand
        // hier √n · ln(1/ω)/ω, die Summe des alten Abstands
        var w = SINNES_GESETZ.omega,
            voll = sinnSchritte(new Array(kanaele).fill(Math.log(1 / w))),
            b0 = Math.PI / 180 / (2 * cpd);
        var weit = function (s) {
            return breiteM / Math.tan(b0 * Math.sqrt(Math.max(1, voll / s)));
        };
        var hi = beta > 0 ? Math.min(weit(dS), Math.log(dS) / beta) : weit(dS),
            lo = 0;
        if (weit(dS * Math.exp(-beta * hi)) >= hi) return hi;
        for (var i = 0; i < 40; i++) {
            var m = (lo + hi) / 2;
            if (weit(dS * Math.exp(-beta * m)) >= m) lo = m;
            else hi = m;
        }
        return lo;
    }
    // DAS AUGE DES LEIBS: aus den Tier-Parametern (`deriveTierParams`) und der Größe des Leibs (skala, 1 = das Rezept) das
    // Taxon, die Augenlänge (mm) und die Schärfe — dieselben Zahlen, die `bauTier` zum Augapfel formt
    function augeDesLeibs(P, skala, lms) {
        var A = artGestalt(P),
            taxon = SINNES_GESETZ.art[A.art];
        var achseMm = 2 * AUGE_BALL * P.size * A.kopf.gross * MASSSTAB.meterJeEinheit * (skala > 0 ? skala : 1) * 1000;
        return { art: A.art, taxon: taxon, achseMm: achseMm, cpd: augeSchaerfe(taxon, achseMm), fang: augeFang(taxon, lms) };
    }

    // ── DIE TREFFER-ZONE JE GLIED (Welle L 06.10., additiv) ──
    // Das Treffer-Volumen eines Tiers sind seine Glieder (die Teile aus bauTier, dieselben Anker wie die
    // Fern-Kapseln); jedes Glied trägt die Zone der Prüfstand-Tafel (schmiede ARENA.zonen). Der Rumpf ("wolf",
    // die Wurzel des Leibs) teilt sich am Hals: die Hälfte zum Kopf ist Brust, die andere Bauch. Die Rute ist
    // eine Extremität wie die Pfote. Unbenannte Glieder gehören zum Rumpf.
    var TREFFER_ZONE = Object.freeze({
        headGroup: "kopf",
        neckRoot: "rumpf",
        jawGroup: "kopf",
        cranium: "kopf",
        earL: "kopf",
        earR: "kopf",
        lidTL: "kopf",
        lidTR: "kopf",
        legFL: "bein",
        legFR: "bein",
        legHL: "bein",
        legHR: "bein",
        flU: "bein",
        frU: "bein",
        flL: "bein",
        frL: "bein",
        hlT: "bein",
        hrT: "bein",
        hlC: "bein",
        hrC: "bein",
        flP: "fuss",
        frP: "fuss",
        hlP: "fuss",
        hrP: "fuss",
        tailRoot: "fuss",
        wolf: "rumpf",
    });
    function trefferZone(gliedName) {
        var n = typeof gliedName === "string" ? gliedName : "";
        if (TREFFER_ZONE[n]) return TREFFER_ZONE[n];
        if (n.indexOf("tailSeg") === 0) return "fuss";
        return "rumpf";
    }

    // DIE VERWESUNG EINES KADAVERS (D4/Leib, das Glied nach dem Tod): eine reine Funktion der Grad-Tage `add` (Megyesi 2005,
    // Basis 0 °C) — zahlengleich mit dem Rezept artifacts/entwurf/zerfall (Gesetz 8): die Stufen an den Grenzen nach Payne 1965,
    // 35/110/300/650/1300 ADD (frisch · gebläht · aktiv · fortgeschritten · trocken · Reste; das Weichgewebe ist bei 1300 ADD
    // fort, Vass 2011: 1285), die Blähung +42 % Umfang, steigend 20–67 ADD (voll in der Stufe gebläht, 35–110, und am Beginn der Wildschwein-Reihe), zusammenfallend 115–175 ADD (der Bauch öffnet;
    // Probst 2020, Wildschwein-Reihe: Blähung 67–144 ADD, Bauch offen 160–539). Der Leib sinkt ab der aktiven Stufe
    // ein, `rest` ist der Anteil des Weichgewebes (das Aas der Fresser). Der Zerfallsgrad d = add / skelettADD.
    var VERWESUNG = Object.freeze({
        skelettADD: 1300,
        stufen: Object.freeze([35 / 1300, 110 / 1300, 300 / 1300, 650 / 1300, 1]),
        namen: Object.freeze(["frisch", "geblaeht", "aktiv", "fortgeschritten", "trocken", "reste"]),
        blaehGipfel: 0.42,
        skelett: 0.1, // Prange 1979: das Skelett trägt 6–10 % der Masse eines Säugers
        blaeh: Object.freeze([20 / 1300, 67 / 1300, 115 / 1300, 175 / 1300]),
        geruch: Object.freeze({ frisch: 0.1, abfall: 0.3, trocken: 0.05 }), // die Witterung je Stufe (`kadaverGeruch`, Forbes 2014)
    });
    function _verwGlatt(a, b, x) {
        var t = b > a ? Math.min(1, Math.max(0, (x - a) / (b - a))) : x >= b ? 1 : 0;
        return t * t * (3 - 2 * t);
    }
    function verwesung(add, V) {
        V = V || VERWESUNG;
        var d = add > 0 && isFinite(add) ? Math.min(1, add / V.skelettADD) : 0,
            stufe = 0;
        for (var i = 0; i < V.stufen.length; i++) if (d >= V.stufen[i]) stufe = i + 1;
        var b = V.blaeh,
            blaeh = V.blaehGipfel * _verwGlatt(b[0], b[1], d) * (1 - _verwGlatt(b[2], b[3], d)),
            einfall = _verwGlatt(V.stufen[1], 1, d);
        return {
            d: d,
            stufe: stufe,
            name: V.namen[stufe],
            blaeh: blaeh,
            einfall: einfall,
            rest: 1 - d,
            // der Umfang des Rumpfs (Faktor): gebläht, dann eingefallen bis auf das Skelett (der Querschnitt folgt der Masse)
            umfang: (1 + blaeh) * Math.sqrt(V.skelett + (1 - V.skelett) * (1 - einfall)),
        };
    }
    // DIE WITTERUNG DES AASES (D4/Leib → Luft, das Glied zwischen Verwesung und Nase): der Kadaver gast aus, was die Stufe der
    // Verwesung freisetzt — ein Faktor ∈ (0, 1] auf seine Quelle im Geruch-Feld, 1 am Gipfel. Frisch und gebläht gast er kaum
    // (Spuren, eine Größenordnung unter dem Gipfel), mit dem Ende der Blähung steigt es steil (35–110 ADD), die aktive Stufe trägt
    // den Gipfel (110–300 ADD), die fortgeschrittene fällt auf 0,3 (300–650 ADD), die trockene auf 0,05 (650–1300 ADD). Ein
    // OFFENER Leib (Fresser bissen hinein) gast wie die aktive Stufe, deren Beginn das Öffnen des Leibs ist; der Abfall bleibt.
    // Forbes et al. 2014 (PLoS One 9: e113681, Schwein, Sommer): VOC-Zahl und -Menge minimal frisch/gebläht, steiler Anstieg ab
    // der aktiven Stufe (ADD 82,7), schneller Abfall in der fortgeschrittenen (ADD 184–544).
    function kadaverGeruch(add, offen, V) {
        V = V || VERWESUNG;
        var G = V.geruch,
            a = add > 0 && isFinite(add) ? add / V.skelettADD : 0,
            s = V.stufen,
            steig = offen ? 1 : _verwGlatt(s[0], s[1], a),
            fall = 1 - (1 - G.abfall) * _verwGlatt(s[2], s[3], a) - (G.abfall - G.trocken) * _verwGlatt(s[3], s[4], a);
        return (G.frisch + (1 - G.frisch) * steig) * fall;
    }
    // DER NERV DER WITTERUNG: der Faktor liegt in [trocken · frisch, 1] und gast nach dem Öffnen nie schwächer als geschlossen
    // (dieselben Grad-Tage) — ein Grund bei Bruch, sonst null
    function kadaverGeruchHaelt(g, add, offen, V) {
        V = V || VERWESUNG;
        var G = V.geruch;
        if (!(g >= G.trocken * G.frisch - 1e-9 && g <= 1 + 1e-9)) return "Witterung " + g + " außerhalb [" + G.trocken * G.frisch + ", 1] bei " + add + " ADD";
        if (offen && g < kadaverGeruch(add, false, V) - 1e-9) return "Witterung offen " + g.toFixed(4) + " unter geschlossen bei " + add + " ADD";
        return null;
    }
    // DER NERV DER VERWESUNG: der Zerfallsgrad ist eine FUNKTION der Grad-Tage — er fällt nie, wenn sie steigen, und bleibt in
    // [0, 1]; springt die Welt-Uhr zurück, fallen Grad-Tage und Grad gemeinsam (kein Bruch, Satz 8) — ein Grund bei Bruch, sonst null.
    function verwesungHaelt(dVorher, dJetzt, addVorher, addJetzt) {
        if (!(dJetzt >= 0 && dJetzt <= 1)) return "Zerfallsgrad " + dJetzt + " außerhalb [0, 1]";
        if (dVorher >= 0 && !(addJetzt < addVorher) && dJetzt < dVorher - 1e-9)
            return (
                "Zerfallsgrad fiel " + dVorher.toFixed(4) + " → " + dJetzt.toFixed(4) +
                " bei Grad-Tagen " + addVorher + " → " + addJetzt + " (er steigt mit ihnen)"
            );
        return null;
    }
    // DIE GESTALT DES KADAVERS je Stufe (D4/Leib) — zahlengleich mit dem Entwurf artifacts/entwurf/zerfall (derive, quer, die
    // Farbe der Verwesung): Blähung des Bauchs aus `verwesung` (0,42; 20–67 ADD steigend, 115–175 fallend), Einfall bis 0,8
    // (feucht) / 0,45 (trocken) über 100–400 ADD, über den ganzen Rumpf, am tiefsten an Kopf (u 0,72–0,9) und Bauch, Fellverlust 55–220 ADD, Grün
    // 18–60, Marmor 40–110, Dunkel 90–420 ADD (Payne 1965; Probst 2020, Wildschwein-Reihe: Blähung 67–144 ADD). feuchte ∈ [0, 1].
    // (einbauer2 13.12.) ein dünner Leser des Gesetzbuchs ZERFALL (`zerfallStufe`, dieselbe Funktion, die `derive` des Entwurfs
    // ruft) — der verkürzte Zwilling mit eigenen Formeln fiel; Name, d und rest der Stufe bleiben aus `verwesung` (die Uhr der Welt).
    function kadaverGestalt(add, feuchte) {
        var a = add > 0 && isFinite(add) ? add : 0,
            s = ZERFALL.zerfallStufe(a, feuchte == null ? 0.6 : feuchte),
            v = verwesung(a);
        return {
            add: a,
            stufe: s.stufe,
            name: v.name,
            d: v.d,
            rest: v.rest,
            blaeh: s.blaeh,
            schwund: s.schwund,
            fellVerlust: s.fellVerlust,
            gruen: s.gruen,
            marmor: s.marmor,
            dunkel: s.dunkel,
            insel: s.insel,
        };
    }
    // der Querschnitt bei u (0 Steiß … 1 Kopf) als Faktor gegen den frischen Leib: Rücken, Bauch, halbe Breite — ein Leser von
    // ZERFALL `querFaktor` (dieselbe Funktion, die `quer` des Entwurfs ruft; der Steiß gehört dem Profil, nicht der Verwesung)
    function kadaverQuer(G, u) {
        var f = ZERFALL.querFaktor(u, G.blaeh, G.schwund),
            bl = f.bl,
            sw = f.sw0;
        return { oben: (0.9 + 0.1 * bl) * sw, unten: bl * sw, breite: bl * sw, bauch: f.bauch };
    }
    var _KADAVER_TON = Object.freeze({ gruen: [0.13, 0.15, 0.07], marmor: [0.05, 0.06, 0.04], dunkel: [0.42, 0.36, 0.3] });
    // die Farbe (Entwurf `verwesung`): grün über dem Bauch, Marmor der Venen, dann das Dunkeln des ganzen Leibs; c, aus: [r, g, b]
    function kadaverFarbe(G, bauch, venen, c, aus) {
        var k = G.gruen * bauch * 0.7,
            m = G.marmor * venen * 0.5,
            T = _KADAVER_TON;
        for (var i = 0; i < 3; i++) {
            var x = c[i] + (T.gruen[i] - c[i]) * k;
            x += (T.marmor[i] - x) * m;
            aus[i] = x + (x * T.dunkel[i] - x) * G.dunkel;
        }
        return aus;
    }
    // das Netz der Venen (Entwurf: 1 − smoothstep(0,42; 0,5; |Rauschen|)), hier ein Rauschen aus Sinus-Wellen an der Ecke
    function _kadaverVene(x, y, z) {
        var n = 0.6 * Math.sin(x * 9.1 + Math.sin(z * 5.3) * 1.7) * Math.sin(z * 6.7 + Math.sin(y * 7.9) * 1.3);
        return 1 - _verwGlatt(0.42, 0.5, Math.abs(n));
    }
    // DER STEMPEL DER GESTALT (EIN Ort je Seite: der Regler ADD des Studios tetrapoda, `_tickLeichname` der Welt): der gebackene
    // Leib trägt die Rumpf-Stationen nicht als Knochen (Haut und Fell hängen am Wurzelknochen) — die Gestalt verformt darum je
    // Leichnam eine eigene Kopie der Haut- und Fellgeometrie: jede Ecke am Wurzelknochen nach `kadaverQuer` (u aus der Lage
    // zwischen Hüfte und Schulter wie im Entwurf, Hüfte u 0,15, Schulter u 0,6; die Achse je Zwanzigstel aus den Ecken selbst),
    // jede Ecke in der Farbe nach `kadaverFarbe`. Ein Gedächtnis der Funktion: gerechnet nur, wenn G sich ändert. → G oder null
    // (kein Leib eines Vierbeiners an der Wurzel).
    function kadaverAnlegen(wurzel, add, feuchte) {
        var K = wurzel.userData._kadaver;
        if (!K) {
            var baum = null;
            wurzel.traverse(function (n) {
                if (!baum && n.userData && n.userData._tierBaum) baum = n.userData._tierBaum;
            });
            var T = baum && baum.teile;
            if (!T || !T.wolf) return null;
            K = wurzel.userData._kadaver = { netze: [], key: "" };
            wurzel.traverse(function (n) {
                if (!n.isSkinnedMesh || !n.geometry.attributes.skinIndex) return;
                var A = n.geometry.attributes,
                    SI = A.skinIndex,
                    SW = A.skinWeight,
                    B = n.skeleton.bones,
                    roh = typeof SI.getComponent !== "function",
                    komp = roh
                        ? function (a, i, k) {
                              return a.array[i * a.itemSize + k];
                          }
                        : function (a, i, k) {
                              return a.getComponent(i, k);
                          };
                var iW = B.indexOf(T.wolf),
                    iH = [B.indexOf(T.legHL), B.indexOf(T.hlT), B.indexOf(T.legHR), B.indexOf(T.hrT)],
                    iF = [B.indexOf(T.legFL), B.indexOf(T.flU), B.indexOf(T.legFR), B.indexOf(T.frU)];
                var N = A.position.count,
                    P0 = new Float32Array(A.position.array.length),
                    wahl = new Uint8Array(N),
                    zH = 0,
                    nH = 0,
                    zF = 0,
                    nF = 0;
                for (var i = 0; i < N; i++) {
                    P0[i * 3] = A.position.getX(i);
                    P0[i * 3 + 1] = A.position.getY(i);
                    P0[i * 3 + 2] = A.position.getZ(i);
                    var bi = -1,
                        bw = -1;
                    for (var k = 0; k < 4; k++) {
                        var w = komp(SW, i, k);
                        if (w > bw) (bw = w), (bi = komp(SI, i, k));
                    }
                    if (bi === iW) wahl[i] = 1;
                    else if (iH.indexOf(bi) >= 0) (zH += P0[i * 3 + 2]), nH++;
                    else if (iF.indexOf(bi) >= 0) (zF += P0[i * 3 + 2]), nF++;
                }
                if (!nH || !nF) return;
                zH /= nH;
                zF /= nF;
                var uVon = function (z) {
                    return Math.min(1, Math.max(0, 0.15 + (0.45 * (z - zH)) / (zF - zH)));
                };
                // die Achse: Mitte zwischen Rücken und Bauch je Zwanzigstel von u, aus den Ecken am Wurzelknochen
                var NB = 20,
                    lo = new Float32Array(NB + 1).fill(Infinity),
                    hi = new Float32Array(NB + 1).fill(-Infinity),
                    mitte = new Float32Array(NB + 1);
                for (i = 0; i < N; i++) {
                    if (!wahl[i]) continue;
                    var b = Math.round(uVon(P0[i * 3 + 2]) * NB);
                    lo[b] = Math.min(lo[b], P0[i * 3 + 1]);
                    hi[b] = Math.max(hi[b], P0[i * 3 + 1]);
                }
                var letzte = NaN;
                for (b = 0; b <= NB; b++) {
                    if (lo[b] < Infinity) letzte = (lo[b] + hi[b]) / 2;
                    mitte[b] = letzte;
                }
                for (b = NB; b >= 0; b--) if (!(mitte[b] === mitte[b])) mitte[b] = b < NB ? mitte[b + 1] : 0;
                n.geometry = n.geometry.clone(); // die Kopie je Leichnam: die gebackene Geometrie des Ofens teilen alle Klone
                var C = n.geometry.attributes.color;
                K.netze.push({ n: n, P0: P0, C0: C ? C.array.slice() : null, cs: C ? C.itemSize : 0, wahl: wahl, uVon: uVon, mitte: mitte, NB: NB }); // prettier-ignore
            });
        }
        var G = kadaverGestalt(add, feuchte);
        var key = [G.blaeh, G.schwund, G.gruen, G.marmor, G.dunkel]
            .map(function (x) {
                return x.toFixed(3);
            })
            .join(" ");
        if (key === K.key) return G;
        K.key = key;
        var c = [0, 0, 0],
            aus = [0, 0, 0];
        for (var j = 0; j < K.netze.length; j++) {
            var E = K.netze[j],
                P = E.n.geometry.attributes.position,
                Ca = E.n.geometry.attributes.color,
                pa = P.array;
            for (var i2 = 0, N2 = P.count; i2 < N2; i2++) {
                var x = E.P0[i2 * 3],
                    y = E.P0[i2 * 3 + 1],
                    z = E.P0[i2 * 3 + 2],
                    u = E.uVon(z),
                    q = kadaverQuer(G, u);
                if (E.wahl[i2]) {
                    var my = E.mitte[Math.round(u * E.NB)],
                        dy = y - my;
                    pa[i2 * 3] = x * q.breite;
                    pa[i2 * 3 + 1] = my + dy * (dy < 0 ? q.unten : q.oben);
                }
                if (E.C0) {
                    var o = i2 * E.cs;
                    c[0] = E.C0[o];
                    c[1] = E.C0[o + 1];
                    c[2] = E.C0[o + 2];
                    kadaverFarbe(G, q.bauch, _kadaverVene(x, y, z), c, aus);
                    Ca.array[o] = aus[0];
                    Ca.array[o + 1] = aus[1];
                    Ca.array[o + 2] = aus[2];
                }
            }
            P.needsUpdate = true;
            if (Ca) Ca.needsUpdate = true;
        }
        return G;
    }

    // DAS GESETZBUCH DES ZERFALLS (einbauer2 13.12., D4/Leib) — der freie Entwurf artifacts/entwurf/zerfall (index.html KERN-ANFANG …
    // KERN-ENDE, rezept.md) zieht zahlengleich ein: derselbe Quelltext, gleiche Eingabe → gleiche Ausgabe (Beweis: Differenz 0 je
    // Funktion an Stichpunkten in node). Geändert nur, was die Szene zur Funktion der Welt macht: die Gattung (gattungLeib), die
    // Eingänge der Welt (kadaverParameter) und zwei herausgezogene reine Funktionen (zerfallStufe, querFaktor), die der Stempel der
    // Welt liest (kadaverGestalt, kadaverQuer). Die Bühne (Stoff, Licht, Linse) trägt das Studio: worlds/tetrapoda/kadaver.js.
    // prettier-ignore
    var ZERFALL = (function () {

        // ZERFALL — das Gesetzbuch eines verwesenden Körpers am Waldboden.
        // Reine Funktionen: Zahlen hinein, Zahlen oder Typed Arrays heraus. Kein Renderer, kein DOM, Zufall nur aus der Saat.
        // Kette: PARAMETER → derive(p) → build(p, naehe) → lehren(p).

        const PARAMETER = [
          { name: 'stunden', bereich: [0, 2400], einheit: 'h', wert: 34, quelle: 'Payne 1965: Schweinekadaver durchlaufen 6 Stadien in ~2–15 Wochen', haengt: 'Zeit (Stunden bis Monate): Welt-Uhr t minus Todeszeitpunkt' },
          { name: 'temperatur', bereich: [-5, 38], einheit: '°C', wert: 17, quelle: 'bodennahe Luft Mitteleuropa Mai–Juni 12–20 °C (DWD, Klimanormal 1991–2020)', haengt: 'Klima · Jahreszeit · Tageszeit' },
          { name: 'feuchte', bereich: [0.1, 1], einheit: 'rel.', wert: 0.8, quelle: 'trockene Luft mumifiziert statt Madenfraß (Galloway et al. 1989, Sonora-Wüste)', haengt: 'Klima · Ort' },
          { name: 'masse', bereich: [0.75, 150], einheit: 'kg', wert: 2.4, quelle: 'Sus scrofa: Frischling 0.75–1 kg bei Geburt, Keiler 50–150 kg (Briedermann 1990)', haengt: 'Saat (Alter, Geschlecht)' },
          { name: 'alterWochen', bereich: [0, 520], einheit: 'Wochen', wert: 2.5, quelle: 'Frischlingsstreifen verblassen mit 12–16 Wochen (Briedermann 1990)', haengt: 'Jahreszeit (Frischzeit März–Mai) · Saat' },
          { name: 'haarDichte', bereich: [15, 160], einheit: '1/cm²', wert: 130, quelle: 'Suiden: Borsten 10–30/cm² + Unterwolle, Frischlingsfell dicht (Meyer et al. 1982)', haengt: 'Jahreszeit · Klima' },
          { name: 'tageszeit', bereich: [0, 24], einheit: 'h', wert: 19.2, quelle: 'Calliphoriden legen am Tag; nächtliche Eiablage selten (Greenberg 1990)', haengt: 'Zeit (Tag)' },
          { name: 'kornBoden', bereich: [0.5, 20], einheit: 'mm', wert: 5, quelle: 'Krümelgefüge humoser Oberboden, Aggregate 1–10 mm (KA5, AG Boden 2005)', haengt: 'Ort · Gestein · Klima' },
          { name: 'kronenHoehe', bereich: [2, 40], einheit: 'm', wert: 7, quelle: 'Sonnenflecken = Lochkamera-Bilder der Sonne, Halbschatten = H·tan(0.53°) (Smith & Miller 1994)', haengt: 'Ort (Bestand, Unterwuchs)' },
          { name: 'saat', bereich: [0, 2147483647], einheit: '', wert: 4242, quelle: '—', haengt: 'Saat' },
          { name: 'gattung', bereich: null, einheit: '', wert: 'wildschwein', quelle: 'tetrapoda GATTUNGEN (der Leib ist der des lebenden Tiers der Gattung, quer geschnitten, gattungLeib)', haengt: 'Saat · Population' },
        ];

        function szene() { const p = {}; for (const e of PARAMETER) p[e.name] = e.wert; return p; }

        // ---------- Werkzeug ----------
        const klemm = (x, a, b) => (x < a ? a : x > b ? b : x);
        const glatt = (a, b, x) => { const t = klemm((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
        const mischen = (a, b, t) => a + (b - a) * t;
        const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
        const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const skalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        function zufall(saat) {
          let a = saat >>> 0;
          return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        }
        function streu(x, y, z, s) {
          let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440670441) ^ Math.imul(s | 0, 1274126177);
          h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
        }
        function rausch3(x, y, z, s) {
          const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
          const fx = x - xi, fy = y - yi, fz = z - zi;
          const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
          const a = streu(xi, yi, zi, s), b = streu(xi + 1, yi, zi, s), c = streu(xi, yi + 1, zi, s), e = streu(xi + 1, yi + 1, zi, s);
          const f = streu(xi, yi, zi + 1, s), g = streu(xi + 1, yi, zi + 1, s), h = streu(xi, yi + 1, zi + 1, s), k = streu(xi + 1, yi + 1, zi + 1, s);
          const x0 = mischen(mischen(a, b, ux), mischen(c, e, ux), uy), x1 = mischen(mischen(f, g, ux), mischen(h, k, ux), uy);
          return mischen(x0, x1, uz) * 2 - 1;
        }
        function fbm3(x, y, z, s, o) { let a = 0.5, f = 1, r = 0; for (let i = 0; i < o; i++) { r += a * rausch3(x * f, y * f, z * f, s + i * 31); f *= 2.07; a *= 0.5; } return r; }
        const Z2 = [0, 0];
        function zellen2(x, z, s) { // Worley F1/F2 — Bruchflächen zwischen Aggregaten
          const xi = Math.floor(x), zi = Math.floor(z); let d1 = 9, d2 = 9;
          for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
            const cx = xi + dx, cz = zi + dz;
            const px = cx + streu(cx, cz, 0, s), pz = cz + streu(cx, cz, 1, s);
            const dd = Math.hypot(px - x, pz - z);
            if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd;
          }
          Z2[0] = d1; Z2[1] = d2; return Z2;
        }
        function kurve(K, V, u) { // kubische Hermite-Kurve durch Stützstellen (Catmull-Rom-Steigungen)
          const n = K.length; if (u <= K[0]) return V[0]; if (u >= K[n - 1]) return V[n - 1];
          let i = 0; while (u > K[i + 1]) i++;
          const h = K[i + 1] - K[i], t = (u - K[i]) / h;
          const m0 = i > 0 ? (V[i + 1] - V[i - 1]) / (K[i + 1] - K[i - 1]) : (V[i + 1] - V[i]) / h;
          const m1 = i < n - 2 ? (V[i + 2] - V[i]) / (K[i + 2] - K[i]) : (V[i + 1] - V[i]) / h;
          const t2 = t * t, t3 = t2 * t;
          return (2 * t3 - 3 * t2 + 1) * V[i] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * V[i + 1] + (t3 - t2) * h * m1;
        }

        // ---------- Anatomie: der Leib und seine Läufe kommen vom lebenden Tier (gattungLeib, lebendeLaeufe) ----------
        // Eiablage-Orte: feuchte Körperöffnungen (Smith 1986; Byrd & Castner 2010) — u, phi (0 Rückenlinie, π/2 linke Flanke, π Bauch)
        const ORTE = [
          { name: 'Maul', u: 0.935, phi: 2.25, gewicht: 0.38, winkel: 0.4 },
          { name: 'Nase', u: 0.972, phi: 1.25, gewicht: 0.2, winkel: 1.2 },
          { name: 'Auge', u: 0.872, phi: 1.0, gewicht: 0.22, winkel: 0.1 },
          { name: 'Ohr', u: 0.792, phi: 0.72, gewicht: 0.12, winkel: 2.0 },
          { name: 'After', u: 0.02, phi: 2.5, gewicht: 0.08, winkel: 0.9 },
        ];
        const STUFEN = ['frisch', 'Blähung', 'aktive Verwesung', 'fortgeschrittene Verwesung', 'trocken', 'Reste'];
        const STUFEN_ADD = [35, 110, 300, 650, 1300]; // Grenzen in Grad-Tagen (Näherung nach Payne 1965, Matuszewski et al. 2008)
        const EI_JE_GELEGE = 180;       // Lucilia sericata 150–200 Eier je Gelege (Anderson 2000)
        const SCHLUPF_GS = 270;         // Grad-Stunden über 9 °C bis zum Schlupf (≈ 0.7 d bei 25 °C, Grassberger & Reiter 2001)
        const T_MIN_FLIEGE = 9;         // untere Entwicklungsschwelle L. sericata (Grassberger & Reiter 2001)
        const FRASS_ENDE_GS = 1900;     // Larven verlassen den Kadaver (Postfeeding), Näherung aus Grassberger & Reiter 2001

        // die Stufe der Verwesung aus den Grad-Tagen und der Feuchte (derive, kadaverGestalt und der Stempel der Welt lesen sie)
        function zerfallStufe(ADD, feuchte) {
          let stufe = 0; while (stufe < 5 && ADD >= STUFEN_ADD[stufe]) stufe++;
          const trocken = 1 - glatt(0.25, 0.6, feuchte);
          // Faulgas: Bauchradius +42 % am Gipfel, voll ab 50 ADD, ganz in der Stufe gebläht (35–110 ADD; Payne 1965:
          // Schweine gebläht ab Tag 2 im Sommer; Probst 2020, Wildschwein: gebläht 67–144 ADD) — vorher voll erst ab 100
          const blaeh = 0.42 * glatt(20, 67, ADD) * (1 - glatt(115, 175, ADD));
          // Weichteilverlust durch Madenfraß: der Großteil fällt in der aktiven Stufe (110–300 ADD), zu Beginn der fortgeschrittenen
          // sind die Larven abgewandert (Anderson & VanLaerhoven 1996; Probst 2020: Bauch offen 160–539 ADD) — die Rampe 100–400 ADD
          const schwund = (0.8 - 0.35 * trocken) * glatt(100, 400, ADD);
          const fellVerlust = glatt(55, 220, ADD) * (1 - 0.6 * trocken);          // Hautschlupf (Epidermis löst sich)
          const gruen = glatt(18, 60, ADD), marmor = glatt(40, 110, ADD), dunkel = glatt(90, 420, ADD);
          const insel = glatt(90, 420, ADD) * (1 - 0.7 * trocken);                // Kadaver-Zersetzungsinsel (Carter et al. 2007)
          // Knochen frei: der Kopf zuerst, der Rumpf danach (Megyesi et al. 2005, TBS: Kopf über die Hälfte frei bei Wert 8 ≈ 300–500 ADD,
          // Rumpf unter der Hälfte frei bis Wert 9) — Schädel und Rippen treten hell aus dem dunklen Leib
          const knochenKopf = glatt(150, 450, ADD), knochenRumpf = 0.5 * glatt(300, 700, ADD);
          return { stufe, trocken, blaeh, schwund, fellVerlust, gruen, marmor, dunkel, insel, knochenKopf, knochenRumpf };
        }
        // DER NERV DER STADIEN: die Stufen bleiben im Bild lesbar — kein Knochen vor der aktiven Verwesung, der Kopf vor dem Rumpf,
        // ab der fortgeschrittenen Stufe der Schädel zur Hälfte frei, gebläht ab 50 ADD um mindestens ein Viertel (Payne 1965, Probst
        // 2020: gebläht 67–144 ADD) — ein Grund bei Bruch, sonst null
        function stufeHaelt(s, ADD) {
          if (!(s.blaeh >= 0 && s.blaeh <= 0.42 + 1e-9)) return 'Blähung ' + s.blaeh + ' außerhalb [0, 0,42] bei ' + ADD + ' ADD';
          if (ADD >= 50 && ADD < 110 && s.blaeh < 0.25) return 'gebläht nur ' + s.blaeh.toFixed(3) + ' < 0,25 bei ' + ADD + ' ADD';
          if (s.stufe <= 1 && s.knochenKopf > 0.01) return 'Knochen frei ' + s.knochenKopf.toFixed(3) + ' vor der aktiven Stufe bei ' + ADD + ' ADD';
          if (s.knochenRumpf > s.knochenKopf + 1e-9) return 'Rumpf ' + s.knochenRumpf.toFixed(3) + ' vor dem Kopf ' + s.knochenKopf.toFixed(3) + ' frei bei ' + ADD + ' ADD';
          if (s.stufe >= 3 && s.knochenKopf < 0.45) return 'Schädel nur ' + s.knochenKopf.toFixed(3) + ' < 0,45 frei in Stufe ' + s.stufe + ' bei ' + ADD + ' ADD';
          return null;
        }
        // DER LEIB DER GATTUNG IST DER DES LEBENDEN TIERS (leben.oeko.zerfall#2: „ein totes Tier an Tag 0 ist das lebende Tier, auf die
        // Seite gelegt“): bauTier baut den Baum der Art an ihren Dials (GATTUNGEN, dieselbe Tabelle wie der Guss) mit einer Fabrik ohne
        // Netz; jede Fell-Hülle von Rumpf, Hals und Kopf — dazu Keule und Schulter der Läufe über der Bauchlinie — wird quer zur
        // Längsachse geschnitten (Ellipsoid ∩ Ebene, geschlossen), das Profil des Leichnams ist die Hülle der Schnitte. u bleibt
        // anatomisch (0 Steiß · 0,175 Hüfte · 0,65 Schulter · 0,792 Ohr · 0,872 Auge · 1 Nase), so liegen Bauch, Auge, Maul und die
        // Eiablage-Orte am Leib jeder Art; die Läufe tragen die Gelenkkette des lebenden Laufs (lebendeLaeufe).
        // Bis hier trug jede Art den Frischling × ihre Dials (PROFIL, ein Zwilling ohne Hals: das Reh lag als flache Echse). Fail-closed:
        // eine Gattung ohne Zeile (oder ein Zugtier) wirft beim Namen.
        const QK = 48;                                                           // Strahlen des Querschnitts je Station (7,5°)
        const inv3 = (A) => {
          const [a, b, c, d, e, f, g, h, i] = A, C0 = e * i - f * h, C1 = f * g - d * i, C2 = d * h - e * g, D = a * C0 + b * C1 + c * C2;
          return [C0 / D, (c * h - b * i) / D, (b * f - c * e) / D, C1 / D, (a * i - c * g) / D, (c * d - a * f) / D, C2 / D, (b * g - a * h) / D, (a * e - b * d) / D];
        };
        // der Strahl des lebenden Querschnitts bei (u, φ), bilinear über Station und Winkel (φ = 0 Rücken, π/2 obere Flanke)
        const strahl = (P, u, phi) => {
          const NS = P.u.length - 1, ju = klemm(u, 0, 1) * NS, j = Math.min(NS - 1, Math.floor(ju)), fu = ju - j;
          const kp = ((((phi / (2 * Math.PI)) % 1) + 1) % 1) * QK, k = Math.floor(kp) % QK, k1 = (k + 1) % QK, fk = kp - Math.floor(kp);
          const A = P.strahl[j], B = P.strahl[j + 1], a = (1 - fk) * A[k] + fk * A[k1], b = (1 - fk) * B[k] + fk * B[k1];
          // die Enden sind Kappen, keine Kegel: der Nasenspiegel und der Steiß des lebenden Tiers schließen als Ellipsoid (Reh: die
          // Kuppe der Nase r ≈ 0,01 Lt, kürzer als eine Station 0,017) — linear lief der Fang über die letzte Station in eine Spitze
          if (j === NS - 1) return b + (a - b) * Math.sqrt(Math.max(0, 1 - fu * fu));
          if (j === 0) return a + (b - a) * Math.sqrt(Math.max(0, 1 - (1 - fu) * (1 - fu)));
          return (1 - fu) * a + fu * b;
        };
        // das Fell des lebenden Tiers am Strahl (u, φ): dieselben Stationen und Winkel wie strahl, die Farbe linear (gattungLeib fell)
        const fellAm = (P, u, phi, o) => {
          const NS = P.u.length - 1, ju = klemm(u, 0, 1) * NS, j = Math.min(NS - 1, Math.floor(ju)), fu = ju - j;
          const kp = ((((phi / (2 * Math.PI)) % 1) + 1) % 1) * QK, k = Math.floor(kp) % QK, k1 = (k + 1) % QK, fk = kp - Math.floor(kp);
          const A = P.fell[j], B = P.fell[j + 1];
          for (let c = 0; c < 3; c++) o[c] = (1 - fu) * ((1 - fk) * A[k][c] + fk * A[k1][c]) + fu * ((1 - fk) * B[k][c] + fk * B[k1][c]);
          return o;
        };
        const _lin = (s) => { const x = s / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
        const linRgb = (c) => [_lin(c[0]), _lin(c[1]), _lin(c[2])];
        const lage = (P, u) => { const K = P.u, X = P.x, n = K.length; if (u <= K[0]) return X[0]; if (u >= K[n - 1]) return X[n - 1]; let i = 0; while (u > K[i + 1]) i++; return X[i] + (X[i + 1] - X[i]) * (u - K[i]) / (K[i + 1] - K[i]); };
        const ZV = function (x, y, z) { this.x = x; this.y = y; this.z = z; };
        ZV.prototype = { constructor: ZV,
          set(a, b, c) { this.x = a; this.y = b; this.z = c; return this; }, copy(o) { return this.set(o.x, o.y, o.z); }, clone() { return new ZV(this.x, this.y, this.z); },
          add(o) { return this.set(this.x + o.x, this.y + o.y, this.z + o.z); }, sub(o) { return this.set(this.x - o.x, this.y - o.y, this.z - o.z); },
          multiplyScalar(s) { return this.set(this.x * s, this.y * s, this.z * s); }, length() { return Math.hypot(this.x, this.y, this.z); },
          normalize() { return this.multiplyScalar(1 / (this.length() || 1)); }, setScalar(a) { return this.set(a, a, a); },
          applyQuaternion(q) { const x = this.x, y = this.y, z = this.z, tx = 2 * (q.y * z - q.z * y), ty = 2 * (q.z * x - q.x * z), tz = 2 * (q.x * y - q.y * x); return this.set(x + q.w * tx + q.y * tz - q.z * ty, y + q.w * ty + q.z * tx - q.x * tz, z + q.w * tz + q.x * ty - q.y * tx); } };
        function zKnoten(form) {
          const n = { form, position: new ZV(0, 0, 0), rotation: new ZV(0, 0, 0), scale: new ZV(1, 1, 1), quaternion: { x: 0, y: 0, z: 0, w: 1 }, gedreht: false, userData: {}, children: [], parent: null, name: '', visible: true,
            // wie three Object3D.add: ein Kind hat EINEN Vater — es verlässt den alten (der Hals zieht aus dem Rumpf in neckRoot)
            add(...c) { for (const x of c) { if (x.parent) { const i = x.parent.children.indexOf(x); if (i >= 0) x.parent.children.splice(i, 1); } x.parent = n; n.children.push(x); } return n; } };
          return n;
        }
        const Z_FABRIK = {
          gruppe: () => zKnoten(null), kugel: (r, k, sc) => { const n = zKnoten({ r: [r, r, r], k }); if (sc) n.scale.set(sc[0], sc[1], sc[2]); return n; },
          kugelFein: (r, k) => zKnoten({ r: [r, r, r], k }), zylinder: (rt, rb, h, k) => zKnoten({ r: [(rt + rb) / 2, h / 2, (rt + rb) / 2], k }), v3: (x, y, z) => new ZV(x, y, z), fellSchweif: () => {},
          // wie three setFromUnitVectors((0,1,0), dir): die Achse des Knotens zeigt in die Richtung
          richte: (node, dir) => { const v = dir.clone().normalize(), w = v.y + 1; let q = w < 1e-6 ? [0, 0, 1, 0] : [v.z, 0, -v.x, w]; const l = Math.hypot(q[0], q[1], q[2], q[3]); node.quaternion = { x: q[0] / l, y: q[1] / l, z: q[2] / l, w: q[3] / l }; node.gedreht = true; },
        };
        // die Welt-Lage eines Knotens: 3×3 (zeilenweise, mit Maßstab) und Ort — Euler XYZ wie three, sonst sein Quaternion
        function zWelt(n, P) {
          let R;
          if (n.gedreht) { const { x, y, z, w } = n.quaternion; R = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]; }
          else { const a = Math.cos(n.rotation.x), b = Math.sin(n.rotation.x), c = Math.cos(n.rotation.y), dd = Math.sin(n.rotation.y), e = Math.cos(n.rotation.z), f = Math.sin(n.rotation.z);
            R = [c * e, -c * f, dd, a * f + b * e * dd, a * e - b * f * dd, -b * c, b * f - a * e * dd, b * e + a * f * dd, a * c]; }
          const s = [n.scale.x, n.scale.y, n.scale.z], L = R.map((v, i) => v * s[i % 3]), M = new Array(9), p = n.position;
          for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[3 * i + j] = P.M[3 * i] * L[j] + P.M[3 * i + 1] * L[3 + j] + P.M[3 * i + 2] * L[6 + j];
          const t = [0, 1, 2].map((i) => P.t[i] + P.M[3 * i] * p.x + P.M[3 * i + 1] * p.y + P.M[3 * i + 2] * p.z);
          return { M, t };
        }
        // Ellipsoid {t + A·s, |s| ≤ 1} ∩ Ebene (Zeile nz von A = c0): Spanne der Zeile qz — null, wo die Ebene es verfehlt
        function zSchnitt(e, nz, qz, c0) {
          const A = e.A, b0 = A[3 * nz], b1 = A[3 * nz + 1], b2 = A[3 * nz + 2], a0 = A[3 * qz], a1 = A[3 * qz + 1], a2 = A[3 * qz + 2];
          const bb = b0 * b0 + b1 * b1 + b2 * b2, c = c0 - e.t[nz];
          if (c * c >= bb) return null;
          const ab = a0 * b0 + a1 * b1 + a2 * b2, aa = a0 * a0 + a1 * a1 + a2 * a2;
          const mid = e.t[qz] + c * ab / bb, half = Math.sqrt(Math.max(0, aa - ab * ab / bb) * (1 - c * c / bb));
          return [mid - half, mid + half];
        }
        const LEIB_OHNE = new Set(['earL', 'earR', 'tailRoot', 'geweih', 'bast', 'lidTL', 'lidTR']), LEIB_LAUF = ['legFL', 'legFR', 'legHL', 'legHR'];
        function lebenderLeib(name) {
          const B = bauTier(Z_FABRIK, GATTUNGEN[name]), T = B.teile, rolle = new Map(), teil = new Map();
          for (const k in T) if (T[k] && !teil.has(T[k])) teil.set(T[k], k);
          for (const k of LEIB_OHNE) if (T[k]) rolle.set(T[k], 'ohne');
          for (const k of LEIB_LAUF) if (T[k]) rolle.set(T[k], k);
          const leib = [], lauf = { legFL: [], legHL: [] }, auge = [], ort = new Map();
          (function geh(n, P, r, tn) {
            const W = zWelt(n, P), rr = rolle.get(n) || r, tt = teil.get(n) || tn;
            ort.set(n, W.t);
            if (n.form && rr !== 'ohne') {
              const f = n.form, A = W.M.map((v, i) => v * f.r[i % 3]), e = { A, t: W.t, k: f.k, teil: tt };
              if (f.k === 'tierauge') auge.push(W.t[2]);
              if (rr === 'legFL' || rr === 'legHL') lauf[rr].push(e);
              if (f.k === 'fell' || f.k === 'nase') { e.lauf = !!rr; e.paar = rr ? (rr[3] === 'F' ? 'legFL' : 'legHL') : null; leib.push(e); }
            }
            for (const c of n.children) geh(c, W, rr, tt);
          })(T.wolf, { M: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] }, null, 'wolf');
          // DIE KEULE UND DER OBERARM GEHÖREN DEM RUMPF (Koordinator 15.12.: „Brusttiefe vorn, Taille vor der Keule“): Oberschenkel und
          // Oberarm liegen im Fell des Rumpfs bis Knie und Ellbogen — über dieser Höhe trägt jeder Lauf-Teil den Umriss, darunter die Röhre
          // (lebend Reh: Keule 0,257, Flanke 0,214, Brust 0,274 Lt; Mittelhand und Röhrbein bleiben Läufe)
          const knie = { legFL: ort.get(T[KETTE.legFL[1]])[1], legHL: ort.get(T[KETTE.legHL[1]])[1] };
          for (const e of leib) if (e.lauf) e.yK = knie[e.paar];
          let zmin = Infinity, zmax = -Infinity;
          for (const e of leib) if (!e.lauf) { const h = Math.hypot(e.A[6], e.A[7], e.A[8]); zmin = Math.min(zmin, e.t[2] - h); zmax = Math.max(zmax, e.t[2] + h); }
          const Lt = zmax - zmin;
          // die anatomischen Anker (Steiß · Hüfte · Schulter · Ohr · Auge · Nase) an den Orten des Baums, streng steigend
          const za = [zmin, ort.get(T.legHL)[2], ort.get(T.legFL)[2], ort.get(T.earL)[2], auge.reduce((a, b) => a + b, 0) / auge.length, zmax];
          for (let i = 1; i < za.length; i++) za[i] = Math.max(za[i], za[i - 1] + 0.02 * Lt);
          const anker = { u: [0, 0.175, 0.65, 0.792, 0.872, 1], x: za };
          const schnitt = (z) => {
            let top = -Infinity, bot = Infinity, wid = 0;
            for (const e of leib) { if (e.lauf) continue; const y = zSchnitt(e, 2, 1, z); if (!y) continue; const x = zSchnitt(e, 2, 0, z); top = Math.max(top, y[1]); bot = Math.min(bot, y[0]); wid = Math.max(wid, -x[0], x[1]); }
            if (!(top > bot)) return null;
            for (const e of leib) { if (!e.lauf) continue; const y = zSchnitt(e, 2, 1, z); if (!y || y[1] <= e.yK) continue; const x = zSchnitt(e, 2, 0, z); top = Math.max(top, y[1]); bot = Math.min(bot, Math.max(y[0], e.yK)); wid = Math.max(wid, -x[0], x[1]); }
            return { top, bot, wid };
          };
          // DER QUERSCHNITT DES LEBENDEN TIERS (Schöpfer-Koordinator 15.12.: „der Rumpf ist ein Brett … nimm DENSELBEN“): je Station
          // der Strahl r(φ) aus der Mitte der Spanne bis an den Rand der Vereinigung der Ellipsoide von bauTier (Rumpf, Hals, Kopf und
          // die Wurzeln der Läufe) — die stehende Ellipse des Brustkorbs, tiefer als breit, statt einer Superellipse über den Extremen
          const inv = leib.map((e) => inv3(e.A));
          const strahlen = (z, s, cy) => {
            const r = new Array(QK).fill(0);
            leib.forEach((e, ie) => {
              if (e.lauf) { const y = zSchnitt(e, 2, 1, z); if (!y || y[1] <= e.yK) return; }
              const I = inv[ie], o = [-e.t[0], cy - e.t[1], z - e.t[2]];
              const s0 = [0, 1, 2].map((i) => I[3 * i] * o[0] + I[3 * i + 1] * o[1] + I[3 * i + 2] * o[2]);
              for (let k = 0; k < QK; k++) {
                const ph = (2 * Math.PI * k) / QK, dx = Math.sin(ph), dy = Math.cos(ph);
                const s1 = [0, 1, 2].map((i) => I[3 * i] * dx + I[3 * i + 1] * dy);
                const a = skalar(s1, s1), b = 2 * skalar(s0, s1), c = skalar(s0, s0) - 1, D = b * b - 4 * a * c;
                if (!(D > 0)) continue;
                let t = (-b + Math.sqrt(D)) / (2 * a);
                // der Lauf-Teil endet am Knie: ein Strahl, der ihn unter der Höhe verlässt, endet auf ihr (die Röhre trägt den Rest)
                if (e.lauf && cy + t * dy < e.yK) { const tc = dy < 0 ? (e.yK - cy) / dy : -1; if (!(tc > Math.max(0, (-b - Math.sqrt(D)) / (2 * a)))) continue; t = tc; }
                r[k] = Math.max(r[k], t);
              }
            });
            return r.map((v) => v / Lt);
          };
          // DAS FELL DES LEBENDEN TIERS (Schöpfer-Koordinator 15.12.: „rotbraun, heller Spiegel, dunkle Schnauze … dasselbe Material“):
          // fellFarbe des Lebenden (artGestalt muster) am Ort jedes Strahls im Wurzel-Raum — kein zweiter Ton-Grat des Toten
          const Pt = deriveTierParams(GATTUNGEN[name]), M = B.masse, zKopf = za[3];
          const NS = 60, P = { u: [], x: [], breit: [], achse: [], strahl: [], flaeche: [], fell: [] }, mitte = [];
          for (let j = 0; j <= NS; j++) {
            const u = j / NS, z = Math.min(zmax - 1e-4 * Lt, Math.max(zmin + 1e-4 * Lt, lage(anker, u))), s = schnitt(z);
            if (!s) throw new Error('zerfall: der Leib der Gattung „' + name + '“ hat bei u ' + u.toFixed(3) + ' keinen Schnitt');
            // der Ursprung der Strahlen: die Mitte des stärksten Ellipsoids der Station (an den Enden zerfällt die Vereinigung in Stücke)
            let cy = 0, sp = 0;
            for (const e of leib) { if (e.lauf) continue; const y = zSchnitt(e, 2, 1, z); if (y && y[1] - y[0] > sp) { sp = y[1] - y[0]; cy = 0.5 * (y[0] + y[1]); } }
            const R = strahlen(z, s, cy);
            if (!R.every((v) => v > 0)) throw new Error('zerfall: der Leib der Gattung „' + name + '“ hat bei u ' + u.toFixed(3) + ' einen Strahl ohne Rand');
            P.u.push(u); P.x.push((z - zmin) / Lt); P.breit.push(Math.max(...R.map((v, k) => Math.abs(v * Math.sin((2 * Math.PI * k) / QK)))));
            P.strahl.push(R); P.flaeche.push(R.reduce((a, v) => a + 0.5 * v * v * (2 * Math.PI / QK), 0));
            P.fell.push(R.map((r, k) => { const ph = (2 * Math.PI * k) / QK; return linRgb(fellFarbe(Pt, M, r * Lt * Math.sin(ph), cy + r * Lt * Math.cos(ph), z, z >= zKopf ? 'headGroup' : undefined)); }));
            mitte.push(cy);
          }
          // DIE HAUT ÜBERBRÜCKT DIE KEHLE: zwischen dem Ende des Kehlkopfs und dem Winkel des Unterkiefers schneidet die Ebene nur die
          // schmale Wurzel des Halses (Reh: Höhe 0,055 Lt bei u 0,783 zwischen 0,117 und 0,115) — das lebende Tier legt dort die Haut
          // als Röhre über die Glieder (foundry `__kettenAus`), der Leichnam trug die Kerbe. Je Strahl die Schließung längs u über ±2
          // Stationen an der Stützweite (Achse · cos φ + r): eine Kerbe schmaler als das Fenster fällt, ein stetes Gefälle (Fang) bleibt
          const W = 2;
          for (let k = 0; k < QK; k++) {
            const c = Math.cos((2 * Math.PI * k) / QK), h = P.strahl.map((R, j) => mitte[j] / Lt * c + R[k]);
            for (let j = W; j <= NS - W; j++) {
              let l = -Infinity, r = -Infinity;
              for (let i = 1; i <= W; i++) { l = Math.max(l, h[j - i]); r = Math.max(r, h[j + i]); }
              const z = Math.min(l, r);
              if (z > h[j]) P.strahl[j][k] = z - mitte[j] / Lt * c;
            }
          }
          P.strahl.forEach((R, j) => { P.flaeche[j] = R.reduce((a, v) => a + 0.5 * v * v * (2 * Math.PI / QK), 0); P.breit[j] = Math.max(...R.map((v, k) => Math.abs(v * Math.sin((2 * Math.PI * k) / QK)))); });
          const zH = ort.get(T.legHL)[2];
          P.fellLauf = { oben: linRgb(fellFarbe(Pt, M, 0, M.sY, zH, 'legHL')), unten: linRgb(fellFarbe(Pt, M, 0, 0, zH, 'hlC')), schwanz: linRgb(fellFarbe(Pt, M, 0, M.sY, zmin, 'tailRoot')) };
          const rumpfU = P.u.map((u, j) => (u >= 0.175 && u <= 0.65 ? mitte[j] : null)).filter((v) => v != null), cRef = rumpfU.reduce((a, b) => a + b, 0) / rumpfU.length;
          P.achse = mitte.map((m) => (m - cRef) / Lt);
          return { B, P, lauf, leib, Lt, zmin, cRef, schnitt, ort };
        }
        // DIE LÄUFE DES LEBENDEN TIERS (Schöpfer-Koordinator 15.12.: „DIESELBEN Segmentlängen aus bauTier … Karpus und Sprunggelenk leicht
        // gebeugt“): die Gelenkkette des Baums (Schulter · Ellbogen · Karpus · Fessel · Huf, Hüfte · Knie · Sprunggelenk · Fessel · Huf) mit
        // ihren Längen und Stand-Winkeln in der Sagittalebene; im Tod ist die Starre gelöst und die Beuger ziehen Karpus/Sprunggelenk und Fessel
        // in die Ruhelage (das obere Paar tiefer gebeugt, so liegen vier Läufe sichtbar übereinander). Zwischen zwei Gelenken liegt eine Mitte
        // mit dem Schnitt des lebenden Laufs dort — die Röhre ist schlanker als ihr Gelenk, die Gelenke zeichnen sich im Umriss ab
        const KETTE = { legFL: ['flU', 'flL', 'flP'], legHL: ['hlT', 'hlC', 'hlP'] };
        const BEUGE = { legFL: [0, 0, -0.4, -0.3], legHL: [0, 0, 0.32, -0.3] };   // rad je Gelenk der Kette, distal dreht mit
        const LAEUFE = [
          { name: 'vorn rechts', k: 'legFL', u: 0.65, seite: -1, beuge: 1 }, { name: 'hinten rechts', k: 'legHL', u: 0.175, seite: -1, beuge: 1 },
          { name: 'vorn links', k: 'legFL', u: 0.65, seite: 1, beuge: 1.5 }, { name: 'hinten links', k: 'legHL', u: 0.175, seite: 1, beuge: 1.5 },
        ];
        function lebendeLaeufe(V) {
          const { B, P, lauf, Lt, cRef, ort } = V, T = B.teile;
          return LAEUFE.map((b) => {
            const prim = lauf[b.k], J = KETTE[b.k].map((k) => ort.get(T[k]));
            // die Fessel: das tiefste Kind der Mittelhand-Gruppe (paw an metaVec, buildFrontLeg/buildHindLeg)
            J.push(T[KETTE[b.k][2]].children.reduce((m, c) => { const p = ort.get(c); return p && (!m || p[1] < m[1]) ? p : m; }, null));
            let grund = Infinity; for (const e of prim) grund = Math.min(grund, e.t[1] - Math.hypot(e.A[3], e.A[4], e.A[5]));
            J.push([J[3][0], grund, J[3][2] + 0.25 * (J[3][1] - grund)]);       // der Huf steht vor der Fessel (Fesselwinkel ≈ 55°)
            const ach = kurve(P.u, P.achse, b.u) * Lt + cRef, y0 = ach - 0.5 * strahl(P, b.u, Math.PI) * Lt, len = J[0][1] - grund;
            // die Glieder stoßen mit Fugen aneinander: am Gelenk die stärkste Spanne im Fenster ±5 % der Lauflänge, in der Mitte der Schnitt dort
            const schnittR = (y, fen) => {
              let rw = 0;
              for (let k = -fen; k <= fen; k++) { let lo = Infinity, hi = -Infinity; for (const e of prim) { const x = zSchnitt(e, 1, 0, y + 0.01 * k * len); if (x) { lo = Math.min(lo, x[0]); hi = Math.max(hi, x[1]); } } if (hi > lo) rw = Math.max(rw, (hi - lo) / 2); }
              if (!(rw > 0) && fen < 5) return schnittR(y, 5);                 // eine Fuge in der Mitte: das Fenster des Gelenks
              if (!(rw > 0)) throw new Error('zerfall: der Lauf ' + b.name + ' hat in der Höhe ' + y.toFixed(3) + ' keinen Schnitt');
              return rw / Lt;
            };
            // die Kette in (längs, hoch) ab der Wurzel; jede Beugung dreht alles distal ihres Gelenks
            const K = J.map((p) => [p[2] - J[0][2], p[1] - J[0][1]]);
            BEUGE[b.k].forEach((a0, i) => {
              const a = a0 * b.beuge, c = Math.cos(a), s = Math.sin(a), o = K[i];
              if (a) for (let j = i + 1; j < K.length; j++) { const dx = K[j][0] - o[0], dy = K[j][1] - o[1]; K[j] = [o[0] + dx * c - dy * s, o[1] + dx * s + dy * c]; }
            });
            const weg = [], r = [], yMin = grund + 0.03 * len;
            for (let i = 0; i < K.length; i++) {
              weg.push([K[i][0] / Lt, (K[i][1] + J[0][1] - y0) / Lt]); r.push(schnittR(Math.max(yMin, J[i][1]), 5));
              if (i < K.length - 1) {
                weg.push([(K[i][0] + K[i + 1][0]) / (2 * Lt), ((K[i][1] + K[i + 1][1]) / 2 + J[0][1] - y0) / Lt]);
                r.push(schnittR(Math.max(yMin, (J[i][1] + J[i + 1][1]) / 2), 1));
              }
            }
            r[0] = r[2] * 1.6; r[1] = mischen(r[0], r[2], 0.5);                 // die Wurzel liegt im Rumpf: Keule und Schulter tragen den Lauf
            return { name: b.name, u: b.u, seite: b.seite, weg, r };
          });
        }
        const GATTUNG_LEIB = new Map();
        function gattungLeib(name) {
          if (GATTUNG_LEIB.has(name)) return GATTUNG_LEIB.get(name);
          const g = GATTUNGEN[name];
          if (!g || g.zug) throw new Error('zerfall: die Gattung „' + name + '“ hat keinen Leib (GATTUNGEN: ' + Object.keys(GATTUNGEN).filter((x) => !GATTUNGEN[x].zug).join(' · ') + ')');
          const V = lebenderLeib(name), P = V.P;
          // das Volumen je L³ (dieselbe Gestalt, die quer() baut; Seitenlage: obere Flanke 0,88 → Fläche × 0,94), dX/du trägt die Lage
          let v0 = 0; const NU = 400;
          for (let i = 0; i < NU; i++) {
            const u = (i + 0.5) / NU, dx = (lage(P, Math.min(1, u + 0.5 / NU)) - lage(P, Math.max(0, u - 0.5 / NU))) * NU;
            v0 += kurve(P.u, P.flaeche, u) * 0.94 * dx / NU;
          }
          const m = V.B.masse;
          const G = { name, profil: P, beine: lebendeLaeufe(V), v0, streifen: name === 'wildschwein' ? 1 : 0,
            // der lebende Rumpf (bauTier masse) als Zeuge des Nervs: Stationen, Kopf, und die Lage des Leichnams in ihm
            lebend: { zRear: m.rumpf.zRear, zFront: m.rumpf.zFront, oben: m.rumpf.oben.slice(), unten: m.rumpf.unten.slice(), kopf: { y: m.kopf.y, z: m.kopf.z }, Lt: V.Lt, zmin: V.zmin, cRef: V.cRef } };
          GATTUNG_LEIB.set(name, G);
          return G;
        }
        // DER RUMPF DES FRISCHLINGS (Smith & Ramirez 2021, Front. Anim. Sci. 2:694299, CC BY: bis 20 kg ist die Tiefe des Ferkels gleich
        // seiner Breite, 2 kg: Breite 7,3 cm bei Länge 35,4 cm): der Querschnitt ist ein KREIS, der Rumpf eine Walze von der Keule bis
        // zur Schulter, das Alttier dagegen ein hohes, schmales Brett mit fallender Kruppe (lebend Keiler-Gestalt: Tiefe : Breite an der
        // Keule 0,69). Je Station blendet jeder Strahl zum Kreis um die Mitte, sein Radius die Walze der Brust (größter Kreis gleicher
        // Fläche im Rumpf), am Steiß als Halbkugel geschlossen; Hals und Kopf bleiben die des lebenden Tiers. Gleiche Masse → v0 wächst,
        // L fällt: das Junge ist kürzer und runder. `rund` 1 das Ferkel, 0 das Alttier (Gedächtnis je Gattung und Stufe 0,01).
        const JUNG_LEIB = new Map();
        // Hals und Kopf des Frischlings je L (Entwurf zerfall PROFIL: Rückenhöhe, Bauchtiefe, halbe Breite, Achse ab dem Nacken)
        const JUNG_PROFIL = {
          u: [0, 0.03, 0.08, 0.18, 0.3, 0.42, 0.54, 0.64, 0.72, 0.78, 0.84, 0.9, 0.95, 0.985, 1],
          oben: [0.15, 0.154, 0.16, 0.169, 0.172, 0.169, 0.172, 0.174, 0.156, 0.138, 0.11, 0.09, 0.073, 0.062, 0.057],
          unten: [0.121, 0.127, 0.132, 0.143, 0.161, 0.169, 0.158, 0.143, 0.128, 0.117, 0.099, 0.066, 0.051, 0.046, 0.044],
          breit: [0.088, 0.091, 0.095, 0.099, 0.105, 0.107, 0.101, 0.092, 0.081, 0.075, 0.066, 0.051, 0.044, 0.042, 0.041],
          achse: [0, 0, 0, 0, 0, 0, 0, 0, -0.004, -0.014, -0.024, -0.034, -0.041, -0.045, -0.046],
        };
        // Keulen runden den Steiß, Keule und Schulter tragen Muskel (Entwurf zerfall steiss/muskel)
        const jungSteiss = (u) => 0.12 + 0.88 * Math.pow(Math.max(0, 1 - ((0.17 - Math.min(u, 0.17)) / 0.17) ** 2), 0.6);
        const jungMuskel = (u) => 1 + 0.09 * Math.exp(-(((u - 0.2) / 0.075) ** 2)) + 0.06 * Math.exp(-(((u - 0.63) / 0.06) ** 2));
        function jungLeib(G, rund) {
          const j = Math.round(klemm(rund, 0, 1) * 100) / 100;
          if (!(j > 0)) return { profil: G.profil, v0: G.v0 };
          const key = G.name + '|' + j;
          if (JUNG_LEIB.has(key)) return JUNG_LEIB.get(key);
          const A = G.profil, NS = A.u.length - 1;
          // die Lage längs des Frischlings ist linear in u (Entwurf zerfall derive: x = (u − 0,55) · L, L = 0,26 · m^⅓): der Kopf ab dem
          // Nacken u 0,72 trägt 0,28 L, Ohr → Rüssel 0,21 L — das Alttier streckt den Kopf (bauTier-Anker Ohr · Auge · Nase)
          const P = { ...A, x: A.x.map((x, i) => mischen(x, A.u[i], j)), achse: A.achse.slice(), strahl: [], flaeche: [], breit: [] };
          const a62 = kurve(A.u, A.achse, 0.62);
          for (let i = 0; i <= NS; i++) {
            // der ganze Leib des Frischlings: der Querschnitt des Entwurfs (Superellipse n 2,1 aus Rücken · Bauch · Breite je L, Steiß-
            // Rundung² und Muskel an Keule und Schulter) statt des Brett-Querschnitts des Alttiers — Gesetz der Altersklasse; sein Umfang
            // trifft Tucker u. a. 2022 (Animals 12:658, CC BY: Bauch-Umfang : Scheitel-Steiß 1,02 ± 0,11 nach 24 h)
            const u = A.u[i], e = 2 / 2.1, q = (t) => kurve(JUNG_PROFIL.u, JUNG_PROFIL[t], u), st = jungSteiss(u), mu = jungMuskel(u);
            const R = A.strahl[i].map((r, k) => {
              const ph = (2 * Math.PI * k) / QK, c = Math.cos(ph), s = Math.sin(ph);
              const rS = st * Math.hypot(q('breit') * mu * Math.abs(s) ** e, (c >= 0 ? q('oben') : q('unten')) * Math.abs(c) ** e);
              return mischen(r, rS, j);
            });
            const wk = j;
            // die Achse sinkt mit der Kopfbeugung des Entwurfs (zk = 0,6 L (u − 0,7)²): am Rüssel 0,1 L unter dem Nacken
            P.achse[i] = mischen(A.achse[i], a62 + q('achse') - 0.6 * Math.max(0, u - 0.7) ** 2, wk);
            P.strahl.push(R);
            P.flaeche.push(R.reduce((a, v) => a + 0.5 * v * v * (2 * Math.PI / QK), 0));
            P.breit.push(Math.max(...R.map((v, k) => Math.abs(v * Math.sin((2 * Math.PI * k) / QK)))));
          }
          let v0 = 0; const NU = 400;
          for (let i = 0; i < NU; i++) {
            const u = (i + 0.5) / NU, dx = (lage(P, Math.min(1, u + 0.5 / NU)) - lage(P, Math.max(0, u - 0.5 / NU))) * NU;
            v0 += kurve(P.u, P.flaeche, u) * 0.94 * dx / NU;
          }
          const J = { profil: P, v0 };
          JUNG_LEIB.set(key, J);
          return J;
        }
        // DER NERV DER FÜLLE: am Leib, den das Bild baut (quer), trägt der Bauch des Ferkels (u 0,42) den Umfang seiner Länge — Umfang
        // (Ramanujan) : L 0,91 … 1,13 (Tucker u. a. 2022: 25,45 ± 2,81 cm zu 24,83 cm); ein Grund bei Bruch, sonst null
        function walzeHaelt(d) {
          if (!(d.rund > 0.5)) return null;
          const q = quer(0.42, d), a = (q.top + q.bot) / 2, b = q.wid;
          const r = (Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)))) / d.L;
          if (!(r >= 0.91 && r <= 1.13)) return 'Bauch des Frischlings: Umfang : Länge ' + r.toFixed(2) + ' außerhalb 0,91 … 1,13 — das Brett des Alttiers';
          // der Lauf: die Röhre am Huf ≤ 0,2 des Rumpf-Radius (Foto bild.jpg ≈ 0,15; der Stempel des Alttiers 0,28)
          const wid = quer(0.4, d).wid;
          for (const b of d.beine || []) {
            const rr = b.rad[b.rad.length - 1] / wid;
            if (!(rr <= 0.2)) return 'Lauf ' + b.name + ': Röhre : Rumpf ' + rr.toFixed(2) + ' > 0,2 — der Stempel des Alttiers';
          }
          return null;
        }
        // DER NERV DES LEIBS (leben.oeko.zerfall#2): der Leichnam an Tag 0 deckt den lebenden Rumpf seiner Art (bauTier masse.rumpf) im
        // Umriss der Seite zu ≥ 80 % (Schnitt durch Vereinigung je Station) und trägt den Kopf an seinem Ort — ein Grund bei Bruch, sonst null
        function leibHaelt(G) {
          const D = leibDeckung(G); if (!D) return 'Leib ohne lebenden Zeugen';
          if (!(D.deck >= 0.8)) return 'Umriss deckt den lebenden Rumpf nur ' + (100 * D.deck).toFixed(1) + ' % < 80 %';
          if (!D.kopfIn) return 'Kopf des lebenden Tiers (y ' + D.kopfY.toFixed(3) + ') außerhalb des Leichnams [' + D.kopf[0].toFixed(3) + ', ' + D.kopf[1].toFixed(3) + ']';
          return null;
        }
        // die Deckung als Zahl (Jaccard 1901: Schnitt / Vereinigung je Station) — der Nerv liest sie, die Landung nennt sie
        function leibDeckung(G) {
          const Lv = G && G.lebend; if (!Lv || !G.profil) return null;
          const d0 = { k: 1, L: 1, blaeh: 0, schwund: 0, profil: G.profil }, n = Lv.oben.length;
          const uBei = (z) => { const x = (z - Lv.zmin) / Lv.Lt; let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const mm = (lo + hi) / 2; if (lage(G.profil, mm) < x) lo = mm; else hi = mm; } return (lo + hi) / 2; };
          const spanne = (z) => { const q = quer(uBei(z), d0); return [Lv.cRef + Lv.Lt * (q.ax - q.bot), Lv.cRef + Lv.Lt * (q.ax + q.top)]; };
          let schnitt = 0, verein = 0;
          for (let i = 0; i < n; i++) {
            const z = Lv.zRear + (Lv.zFront - Lv.zRear) * i / (n - 1), s = spanne(z), lo = Lv.unten[i], hi = Lv.oben[i];
            schnitt += Math.max(0, Math.min(hi, s[1]) - Math.max(lo, s[0])); verein += Math.max(hi, s[1]) - Math.min(lo, s[0]);
          }
          const k = spanne(Lv.kopf.z);
          return { deck: schnitt / verein, kopf: k, kopfY: Lv.kopf.y, kopfIn: Lv.kopf.y >= k[0] && Lv.kopf.y <= k[1] };
        }
        // DIE EINGÄNGE DER WELT → die Parameter des Gesetzbuchs. Die Welt nennt sie, wie stamm sie führt (kreatur-leben `ud.kadaver`):
        // h0 die Welt-Stunde des Todes, weltStunde die Uhr jetzt, T0 die Tagesmittel-Wärme des Orts (°C, Basis 0: Megyesi 2005), die
        // Masse des Leibs (kg, `_leibMasse`), sein Alter (Jahre, wie der Regler alter), seine Saat, die Gattung; vom Ort feuchte (0..1),
        // kornBoden (mm) und kronenHoehe (m), von der Jahreszeit haarDichte (1/cm²). Die Tageszeit IST die Uhr (weltStunde mod 24).
        // Fail-closed: ein fehlender Eingang wirft beim Namen — kein Wert des Entwurfs tritt still an seine Stelle.
        const WELT_EINGANG = ['gattung', 'masse', 'alter', 'saat', 'h0', 'weltStunde', 'T0', 'feuchte', 'kornBoden', 'kronenHoehe', 'haarDichte'];
        function kadaverParameter(w) {
          const fehlt = WELT_EINGANG.filter((x) => w == null || w[x] == null || (x !== 'gattung' && !isFinite(w[x])));
          if (fehlt.length) throw new Error('zerfall: der Welt fehlt ' + fehlt.join(' · ') + ' (kadaverParameter)');
          const stunden = Math.max(0, w.weltStunde - w.h0);
          return { stunden, temperatur: w.T0, feuchte: w.feuchte, masse: w.masse, alterWochen: w.alter * 52.1775, haarDichte: w.haarDichte,
            tageszeit: ((w.weltStunde % 24) + 24) % 24, kornBoden: w.kornBoden, kronenHoehe: w.kronenHoehe, saat: w.saat >>> 0, gattung: w.gattung };
        }
        function derive(p) {
          const T = p.temperatur, h = p.stunden;
          const ADD = Math.max(0, T) * h / 24;                                   // akkumulierte Grad-Tage, Basis 0 °C (Megyesi et al. 2005)
          const TBS = Math.max(3, Math.sqrt(Math.max(0, (Math.log10(Math.max(ADD, 1)) - 1.81) / 0.002))); // ADD = 10^(0.002·TBS²+1.81)
          const { stufe, trocken, blaeh, schwund, fellVerlust, gruen, marmor, dunkel, insel, knochenKopf, knochenRumpf } = zerfallStufe(ADD, p.feuchte);
          const G = gattungLeib(p.gattung);
          const B = -1.2815 * Math.pow(p.masse, -0.625) + 0.0284;                 // Henssge 1988 [1/h]
          const kernTemp = T + (37.2 - T) * Math.exp(B * h);
          // Volumen-Eichung auf m/ρ (ρ = 1050 kg/m³), Leib ohne Läufe ≈ 88 %: die Gestalt der Art trägt v0 je L³ (gattungLeib), so ist
          // L = (V/v0)^⅓ — geometrische Ähnlichkeit L ∝ m^⅓ an der Gestalt des lebenden Tiers, k bleibt die Probe der Eichung
          const Vsoll = 0.88 * p.masse / 1050;
          // das Ferkel ist eine Walze (jungLeib), sie weicht mit dem Jugendkleid (Woche 10 … 18) dem Brett des Alttiers
          const rund = G.streifen * (1 - glatt(10, 18, p.alterWochen)), J = jungLeib(G, rund);
          // der Frischling trägt die Länge seiner Altersklasse (Entwurf zerfall, Briedermann 1990: L = 0,26 · m^⅓), k füllt das Volumen
          const L = mischen(Math.cbrt(Vsoll / J.v0), 0.26 * Math.cbrt(p.masse), rund), V0 = J.v0 * L * L * L;
          const k = Math.sqrt(Vsoll / V0);
          // Fliegen: Flugaktivität aus Temperatur und Tageslicht, Anlockung frisch bis aktiv
          const licht = (tz) => { const z = ((tz % 24) + 24) % 24; return glatt(5, 7, z) * (1 - glatt(20.5, 22, z)); };
          const akt = glatt(10, 22, T);
          // die Eiablage endet mit der Blähung (Probst 2020, Wildschwein: Blähung 67–144 ADD): so sind die Larven (Fraß 1900 Grad-Stunden)
          // zu Beginn der fortgeschrittenen Stufe (300 ADD) abgewandert (Anderson & VanLaerhoven 1996) — vorher legten Fliegen bis 700 ADD
          const anlock = (tt, a) => glatt(0, 0.5, tt) * (1 - glatt(70, 145, a));
          const todZeit = p.tageszeit - h;
          const RATE = 2.0 * Math.sqrt(p.masse / 2.4); // Gelege je Stunde bei voller Aktivität (geeicht am Foto: ~30 Gelege in 34 h)
          const gelege = []; const rz = zufall((p.saat ^ 0x51ed) >>> 0); let summe = 0;
          for (let t = 0; t < h; t += 0.25) {
            summe += RATE * 0.25 * akt * licht(todZeit + t) * anlock(t, Math.max(0, T) * t / 24);
            while (summe >= 1) { summe -= 1; const tau = t + rz() * 0.25; gelege.push({ tau, ort: waehle(rz()), gs: (h - tau) * Math.max(0, T - T_MIN_FLIEGE) }); }
          }
          function waehle(r) { let s = 0; for (let i = 0; i < ORTE.length; i++) { s += ORTE[i].gewicht; if (r < s) return i; } return ORTE.length - 1; }
          const madenLaenge = (gs) => 0.0018 + 0.0132 * Math.pow(klemm((gs - SCHLUPF_GS) / 1400, 0, 1), 0.75);
          const fliegenZahl = Math.round(akt * licht(p.tageszeit) * anlock(h, ADD) * (3 + 5 * Math.sqrt(p.masse)));
          const haarLang = mischen(0.012, 0.07, glatt(12, 80, p.alterWochen));
          const streifen = frischKleid(G.name, p.alterWochen);
          const korn = p.kornBoden / 1000;
          const halbschatten = p.kronenHoehe * Math.tan(0.533 * Math.PI / 180); // Sonnenscheibe 0.533°
          const d = { p, T, h, ADD, TBS, stufe, stufeName: STUFEN[stufe], trocken, blaeh, schwund, fellVerlust, gruen, marmor, dunkel, insel, knochenKopf, knochenRumpf,
            kernTemp, L, k, V0, Vsoll, akt, fliegenZahl, gelege, madenLaenge, haarLang, streifen, korn, halbschatten, saat: p.saat | 0, profil: J.profil, rund, gattung: G.name };
          d.beine = G.beine.map((b) => beinKette(b, d, G.beine));
          const qn = quer(0.66, d); d.nacken = { x: (lage(d.profil, 0.66) - 0.55) * L, z: -qn.ax, beuge: LIEGE_KOPF * (1 - rund) }; // der Frischling beugt mit der Achse (jungLeib)
          return d;
        }

        // der Faktor der Verwesung am Querschnitt bei u: Bauch-Glocke, Blähung, Schwund (quer und kadaverQuer lesen ihn)
        const QF = { bauch: 0, bl: 0, sw0: 0 };
        function querFaktor(uu, blaeh, schwund) {
          const bauch = Math.exp(-(((uu - 0.38) / 0.17) ** 2));
          QF.bauch = bauch; QF.bl = 1 + blaeh * bauch;
          // der Schwund fällt über den GANZEN Rumpf (die Haut legt sich auf das Skelett, Payne 1965: Haut und Knochen), am tiefsten an
          // Kopf und Bauch — vorher nur dort, Keule und Schulter standen nach 510 ADD voll
          QF.sw0 = 1 - schwund * (0.6 + 0.4 * Math.max(glatt(0.72, 0.9, uu), bauch));
          return QF;
        }
        // Querschnitt bei u: Rückenhöhe, Bauchtiefe, halbe Breite, Achsversatz (Steiß, Keule, Schulter und die Haltung von Hals und Kopf
        // trägt das Profil des lebenden Tiers — bis hier rundeten steiss und muskel den Frischling, die Kopfbeugung zk bog ihn)
        const QS = { top: 0, bot: 0, wid: 0, ax: 0 };
        function quer(u, d) {
          const uu = klemm(u, 0, 1), s = d.k * d.L;
          const f = querFaktor(uu, d.blaeh, d.schwund), bl = f.bl, sw = f.sw0;
          QS.fT = s * (0.9 + 0.1 * bl) * sw; QS.fB = s * bl * sw;
          QS.top = strahl(d.profil, uu, 0) * QS.fT;
          QS.bot = strahl(d.profil, uu, Math.PI) * QS.fB;
          QS.wid = kurve(d.profil.u, d.profil.breit, uu) * QS.fB;
          QS.ax = kurve(d.profil.u, d.profil.achse, uu) * s;
          return QS;
        }
        // Merkmale auf der Haut: geschlossenes Auge, Maulspalte — radialer Einzug in m und Stoff
        const MK = { ein: 0, stoff: 0 };
        function merkmal(u, phi, d, q) {
          MK.ein = 0; MK.stoff = 0; MK.kahl = false;
          const sL = d.L / 0.35, r = 0.5 * (q.wid + q.top);
          // das gebrochene Auge: im Tod erschlafft der Lidheber, das Lid bleibt OFFEN (die Probe des Jägers: ein offenes, starres
          // Auge ohne Lidschlag heißt tot) — die Lidspalte des Rehs ≈ 2,9 × 1,8 cm über dem Augapfel ≈ 2,5 cm, gewölbt, dunkel,
          // feucht, gesäumt vom schwarzen Lidrand; vorher halb geschlossen und eingesunken: im Bild kein Auge
          const du = (u - 0.872) * d.L / (0.0055 * sL), dp = (phi - 1.0) * r / (0.0034 * sL);
          const e2 = du * du + dp * dp;
          if (e2 < 9) { MK.ein += 0.0005 * sL * Math.exp(-1.2 * e2) + 0.0003 * sL * Math.exp(-(((Math.sqrt(e2) - 1.05) / 0.3) ** 2)); if (e2 < 0.8) MK.stoff = 4; else if (e2 < 1.35) MK.stoff = 1; if (e2 < 1.35) MK.kahl = true; }
          // die Maulspalte der Wiederkäuer endet im vorderen Drittel des Kopfs (Mundwinkel über dem ersten Prämolaren, ≈ 0,37
          // der Kopflänge hinter der Nase; Habermehl 1985) — über die ganze Länge vom Auge bis zur Nase las sie sich als Schnabel;
          // die Lippen liegen im Tod aufeinander: eine dunkle Linie, kaum vertieft (eine tiefe Rinne warf eine helle Kante wie Zähne)
          if (u > 0.9) {
            const pm = 2.3 - 0.9 * (u - 0.87), dist = (phi - pm) * r;
            const w = glatt(0.915, 0.94, u);
            MK.ein += -0.0006 * sL * Math.exp(-((dist / (0.0018 * sL)) ** 2)) * w;
            if (Math.abs(dist) < 0.0018 * sL && w > 0.5) MK.stoff = 5;
          }
          // der Nasenspiegel (Rhinarium): nackte, dunkle, feuchte Haut über Spitze und Seiten der Nase, das Kinn bleibt behaart
          if (u > 0.972 && Math.cos(phi) > -0.35 && MK.stoff === 0) { MK.stoff = 2; MK.kahl = true; }
          return MK;
        }
        // die Lage des Leichnams auf der Flanke (Foto bild.jpg in der Sicht seiner Bühne 7,6°/64,7°): rad je Lauf um die Wurzel, + nach vorn
        const LIEGE_LAUF = { vorn: (10 * Math.PI) / 180, hinten: (-25 * Math.PI) / 180 }, LIEGE_KOPF = (20 * Math.PI) / 180;
        // die Läufe des Frischlings in Seitenlage je L (Entwurf zerfall BEINE: Gelenkkette längs, dorsoventral; Radien) — rechts unten, links oben
        const JUNG_LAUF = {
          'vorn rechts': { weg: [[0, 0], [0.03, -0.14], [0.05, -0.25], [0.068, -0.335], [0.074, -0.372]], r: [0.042, 0.026, 0.016, 0.012, 0.0115] },
          'hinten rechts': { weg: [[0, 0], [0.06, -0.13], [-0.01, -0.245], [-0.06, -0.325], [-0.082, -0.355]], r: [0.05, 0.032, 0.017, 0.013, 0.012] },
          'vorn links': { weg: [[0, 0], [0.012, -0.15], [-0.02, -0.262], [-0.04, -0.356], [-0.046, -0.396]], r: [0.042, 0.027, 0.016, 0.012, 0.0115] },
          'hinten links': { weg: [[0, 0], [0.04, -0.14], [-0.06, -0.235], [-0.14, -0.295], [-0.176, -0.316]], r: [0.054, 0.034, 0.018, 0.013, 0.0125] },
        };
        const LIEGE_DRUCK = 7500; // Pa, mittlerer Auflagedruck auf Waldboden: zwischen weicher Unterlage 6–8 und hartem Boden 10 kPa
        // die Senke des Querschnitts q in den Boden (EINE Quelle für Rumpf und Läufe; Herleitung in leibPunkt)
        function liegeSenke(q, d) {
          const bA = (9.81 * d.p.masse) / (LIEGE_DRUCK * 0.55 * d.L), rdv = 0.5 * (q.top + q.bot), rK = (rdv * rdv) / Math.max(1e-4, q.wid);
          return Math.min(0.3 * q.wid, (bA * bA) / (8 * rK));
        }
        function leibPunkt(u, phi, d, o) {
          const q = quer(u, d);
          // der Rand ist der Strahl des lebenden Querschnitts (gattungLeib strahl), Rücken mit der Rückenhöhe, Bauch und Flanke mit
          // Blähung und Schwund skaliert — dieselbe Gestalt wie das lebende Tier, nur ihre Verwesung ist das Gesetz des Zerfalls
          const c = Math.cos(phi), s = Math.sin(phi);
          // die Blähung rundet den Bauch: das Gas spannt die Bauchwand zum Kreis gleicher Fläche (Probst 2020, Blähung 67–144 ADD) —
          // prall bis 60 % zum Kreis an der Bauch-Glocke, die Flanke sinkt nicht mehr unter ihrem Gewicht
          const pr = klemm(d.blaeh / 0.42, 0, 1) * QF.bauch;
          const r0 = mischen(strahl(d.profil, u, phi), Math.sqrt(kurve(d.profil.u, d.profil.flaeche, u) / Math.PI), 0.6 * pr);
          let lat = r0 * s * q.fB;
          let dor = r0 * c * (c >= 0 ? q.fT : q.fB);
          const wid = q.wid, ax = q.ax;
          const m = merkmal(u, phi, d, q);
          const rr = Math.hypot(lat, dor) || 1e-9, f = 1 + m.ein / rr;
          lat *= f; dor *= f;
          o.x = (lage(d.profil, u) - 0.55) * d.L;            // die Lage längs: u anatomisch, x am lebenden Tier (gattungLeib)
          // die Liegefläche aus dem Gewicht (PMC4945897 Tab. 3: Mensch auf hartem Boden 75,1 mmHg ≈ 10 kPa über 678 cm², weiche
          // Unterlage 6–8 kPa): der Streifen der Auflage ist m g ÷ (Druck × Rumpf-Länge 0,55 L) breit, die Senke die Pfeilhöhe
          // dieser Sehne am Krümmungsradius unten (Ellipse c² ÷ a) — vorher sank jeder Querschnitt pauschal 0,14 × Halbbreite
          // ein (eine 12-cm-Kante am Reh, das Gewicht trägt 4–5 cm)
          const senke = liegeSenke(q, d);
          o.y = wid - senke + lat * (lat > 0 ? mischen(0.88, 1, pr) : 1); // Seitenlage: obere Flanke sinkt unter dem Eigengewicht
          o.z = -(ax + dor);
          // Weichgewebe ist nahezu inkompressibel (Fung 1993, Poisson ν ≈ 0,49): was unter den Boden fiele, legt sich flach (weiches
          // Minimum, die Schulter rundet mit dem halben Streifen) und quillt zur Seite — vorher klemmte 3 mm das Gewebe zur Kante
          const kf = Math.max(0.001, 0.25 * senke + 0.002), y0 = o.y;
          o.y = y0 > 12 * kf ? y0 : kf * Math.log1p(Math.exp(y0 / kf));
          o.z -= (dor / rr) * 0.5 * (o.y - y0);
          o.stoff = m.stoff; o.kahl = m.kahl; o.cx = o.x; o.cy = wid - senke; o.cz = -ax;
          // der Kopf sinkt zum Boden: am Nacken dreht der Hals mit dem Kopf zur Bauchseite (LIEGE_KOPF), Punkt und Mitte gleich
          const N = d.nacken, w = N ? N.beuge * glatt(0.66, 0.82, u) : 0;
          if (w) {
            const c = Math.cos(w), s = Math.sin(w), dx = o.x - N.x, dz = o.z - N.z, ex = o.cx - N.x, ez = o.cz - N.z;
            o.x = N.x + dx * c - dz * s; o.z = N.z + dx * s + dz * c; o.cx = N.x + ex * c - ez * s; o.cz = N.z + ex * s + ez * c;
          }
          return o;
        }
        const _A = {}, _B = {}, _C = {}, _D = {}, _E = {}, _F = [0, 0, 0];
        const KNOCHEN = [0.6, 0.55, 0.46]; // der freie Knochen, dieselbe Farbe wie verwesung im Stoff
        function flaeche(u, phi, d) {
          const e = 1.5e-3;
          leibPunkt(klemm(u + e, 0, 1), phi, d, _B); leibPunkt(klemm(u - e, 0, 1), phi, d, _C);
          leibPunkt(u, phi + e, d, _D); leibPunkt(u, phi - e, d, _E);
          leibPunkt(u, phi, d, _A);
          const tu = norm([_B.x - _C.x, _B.y - _C.y, _B.z - _C.z]), tp = norm([_D.x - _E.x, _D.y - _E.y, _D.z - _E.z]);
          let n = norm(kreuz(tp, tu));
          if (skalar(n, [_A.x - _A.cx, _A.y - _A.cy, _A.z - _A.cz]) < 0) n = [-n[0], -n[1], -n[2]];
          return { p: [_A.x, _A.y, _A.z], n, tu, tp, stoff: _A.stoff };
        }
        // Gliedmaßen folgen der Schwere: in Seitenlage fällt das obere Bein aus der Hüfte auf sein unteres Paar und liegt ihm auf
        // (Adduktion bis Kontakt; die Gelenkwinkel bleiben, die Schwere steht senkrecht auf ihrer Ebene) — vorher lag es gespreizt daneben
        function beinKette(b, d, alle) {
          const q = quer(b.u, d); const bot = q.bot, wid = q.wid, ax = q.ax;
          // der Frischling (rund) setzt die Wurzel wie der Entwurf beinKette: an b.u selbst und auf 0,86 × Halbbreite (Foto bild.jpg:
          // die Vorderläufe stehen unter der Schulter, nicht unter dem Profil-Ort) — das Alttier bleibt auf lage und liegeSenke
          const X0 = (mischen(lage(d.profil, b.u), b.u, d.rund) - 0.55) * d.L, D0 = ax - bot * 0.5, rs = d.L * Math.sqrt(d.k);
          // die Wurzel liegt auf der Mitte des eingesunkenen Rumpfs (liegeSenke) — vorher auf der pauschalen 0,86 × Halbbreite
          const yStart = mischen(wid - liegeSenke(q, d), wid * 0.86, d.rund) + b.seite * wid * 0.22;
          const paar = b.seite > 0 ? alle.find((a) => a.seite < 0 && Math.abs(a.u - b.u) < 0.1) : null;
          const pkt = [], rad = [];
          const n = b.weg.length;
          // die Blähung spreizt die Läufe: der Druck im Rumpf hebt das obere Paar starr vom unteren (Probst 2020) — vorher lag es ihm auf
          const spreiz = klemm(d.blaeh / 0.42, 0, 1), zuPaar = mischen(mischen(0.45, 0, d.rund), 0.15, spreiz);
          // Frischling: 0 — das Foto des Entwurfs (bild.jpg, 12.12.) zeigt alle vier Läufe getrennt, die Hufe der Hinterläufe 0,1 L
          // auseinander (genau der Abstand der BEINE ohne Paarung); 0,8 legte das obere Paar deckungsgleich, UMRISS 88 %
          // DER LAUF DES FRISCHLINGS (rund): schlank und gestreckt — dieselben Glied-Längen des lebenden Laufs (bauTier), die Kette zu 85 %
          // auf die Gerade von der Wurzel zum Huf gelegt, die Röhre zum Huf auf die Hälfte verjüngt (Foto bild.jpg: Röhre : Rumpf ≈ 0,15, der
          // Stempel des Alttiers 0,28) — vorher ein geknickter, dicker Lauf mit Pranke
          const gerade = (B) => {
            const W = B.weg, s = [0];
            for (let i = 1; i < W.length; i++) s.push(s[i - 1] + Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]));
            const E = W[W.length - 1], dl = Math.hypot(E[0] - W[0][0], E[1] - W[0][1]) || 1, g = 0.85 * d.rund;
            return W.map((p, i) => [mischen(p[0], W[0][0] + ((E[0] - W[0][0]) / dl) * s[i], g), mischen(p[1], W[0][1] + ((E[1] - W[0][1]) / dl) * s[i], g)]);
          };
          const duenn = (t) => 1 - 0.5 * d.rund * glatt(0.15, 0.6, t);
          // DER LAUF FOLGT DER SCHWERE, NICHT DEM STAND: der Leichnam liegt auf der Flanke, kein Muskel hält die Säule — der Lauf dreht
          // um seine Wurzel aus der gestellten Neutrallage (Femur 90° zur Längsachse, Schweine-CT PMC6978583) in die Lage des Fotos
          // (bild.jpg in der Sicht der Bühne: Hinterlauf 25° nach hinten, Vorderlauf 10° nach vorn) — vorher standen vier Stelzen
          const liege = (W, a) => { const c = Math.cos(a), s = Math.sin(a), o = W[0]; return W.map((p) => [o[0] + (p[0] - o[0]) * c - (p[1] - o[1]) * s, o[1] + (p[0] - o[0]) * s + (p[1] - o[1]) * c]); };
          const aL = (B) => LIEGE_LAUF[B.u > 0.4 ? 'vorn' : 'hinten'];
          // DER LAUF DES FRISCHLINGS IN SEITENLAGE ist Gesetz der Altersklasse (Entwurf zerfall BEINE, je L: Hinterlauf 0,41–0,43 L lang,
          // diagonal 13° · 29° hinter die Senkrechte, Wurzel 0,05 L → Huf 0,012 L; Vorderlauf 0,38 L, 11° vor): mit `rund` tritt die Kette
          // des Entwurfs an die Stelle des gebeugten Alttier-Laufs, abgetastet auf die Punkte des lebenden Laufs
          const jl = (B) => { const E = JUNG_LAUF[B.name], m = E.weg.length - 1; return B.weg.map((p, i) => { const s = (i / (B.weg.length - 1)) * m, k = Math.min(m - 1, Math.floor(s)), f = s - k; return [mischen(E.weg[k][0], E.weg[k + 1][0], f), mischen(E.weg[k][1], E.weg[k + 1][1], f), mischen(E.r[k], E.r[k + 1], f)]; }); };
          const mitJung = (B) => { const W = liege(gerade(B), aL(B)), E = d.rund > 0 ? jl(B) : null; return E ? W.map((p, i) => [mischen(p[0], E[i][0], d.rund), mischen(p[1], E[i][1], d.rund)]) : W; };
          const rJung = d.rund > 0 ? jl(b) : null, rAus = (B, i, t) => (rJung ? mischen(B.r[i] * duenn(t), jl(B)[i][2], d.rund) : B.r[i] * duenn(t));
          const wegB = mitJung(b), wegP = paar ? mitJung(paar) : null;
          for (let i = 0; i < n; i++) {
            // der Lauf schwindet mit dem Leib (Payne 1965: Haut und Knochen), die Keule tiefer als Röhrbein und Fessel
            const t = i / (n - 1), r = rAus(b, i, t) * rs * (1 - d.schwund * (1 - mischen(0.35, 0.75, t)));
            // das obere Bein fällt versetzt auf sein Paar (zuPaar 0,45: die vier Läufe stehen im Bild nebeneinander, nicht deckungsgleich)
            const w = paar ? [mischen(wegB[i][0], wegP[i][0], zuPaar) + 0.03 * t, mischen(wegB[i][1], wegP[i][1], zuPaar)] : wegB[i];
            const yRest = paar ? 1.8 * rAus(paar, i, t) * rs + 0.9 * r : r * 0.9; // das obere Bein liegt dem unteren auf, das untere dem Boden
            const yLieg = mischen(yStart, yRest, glatt(0, 0.55, t)), yGas = yStart + 0.12 * d.L * t;
            pkt.push([X0 + w[0] * d.L, paar ? mischen(yLieg, yGas, spreiz) : yLieg, -(D0 + w[1] * d.L)]);
            rad.push(r);
          }
          return { name: b.name, pkt, rad, seite: b.seite };
        }
        // Melanin, linear: Eumelanin dunkelbraun (Albedo ≈ 0,02) ↔ Phäomelanin gelblich-weiß (≈ 0,5) entlang des Tons 0 … 1
        function melanin(t) {
          const a = glatt(0, 0.45, t), b = glatt(0.42, 0.95, t);
          return [0, 1, 2].map((k) => mischen(mischen([0.024, 0.018, 0.014][k], [0.15, 0.115, 0.082][k], a), [0.56, 0.49, 0.39][k], b));
        }
        // das Kleid am Strahl: das Fell des Lebenden (fa), im Jugendkleid (streifen) das Melanin des Tons statt eines Faktors darauf
        function kleid(fa, tn, streifen) { const mel = melanin(tn); return [0, 1, 2].map((k) => mischen(fa[k], mel[k], streifen)); }
        // Punkte je Leib-Ring: die Nähe setzt das Netz; das Jugendkleid (Periode 0,14 in v, v 0 … 1 = ein halber Umfang) braucht
        // ≥ 4 Punkte je Periode bei Nähe 85, der Bühne (Shannon 1949: ≥ 2 je Periode, sonst Alias) — mit 29 Punkten fielen die Bänder
        // zu Linien; der Boden wächst mit √Nähe, damit die Dreiecke weiter den Pixeln folgen (Nähe 1000 : 250 > 6×) und dem Fell im
        // Band genug bleibt; die Haare tragen das Kleid ohnehin als Funktion (baueHaare)
        function ringe(d, q) { return Math.max(Math.round(150 * q) + 16, d.streifen > 0.5 ? Math.ceil(((2 * 4) / 0.14) * Math.sqrt(q / 0.085)) : 0); }
        // DER NERV DES KLEIDS (Briedermann 1990: gelblich-weiße Streifen auf Dunkelbraun) liest das NETZ, nicht die Formel: die Farbe, die
        // der Leib an seinen Punkten des Rings u 0,4 setzt (fellTon → fellAm → kleid in baueLeib), zwischen den Punkten linear wie das
        // Dreieck sie malt, vom Rückgrat bis zur Bauchkante (v 0 … 0,6). Zwei Forderungen: hell : dunkel (90. : 10. Perzentil) ≥ 6 — ein
        // Faktor auf dem Alttier-Fell trägt ≈ 2 — und das Netz folgt dem Gesetz: mittlere Abweichung (RMS) ≤ 0,25 des Hubs bei der
        // Nähe der Bühne (86 Punkte 0,14, 40 Punkte 0,28, 29 Punkte 0,39).
        // Ein Grund bei Bruch, sonst null (f: die Kleid-Funktion, nB: Punkte je Ring — die Mutanten tauschen sie).
        function kleidHaelt(d, f, nB) {
          if (!(d.streifen > 0.5)) return null;
          const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], k = f || kleid, u = 0.4, fa = [0, 0, 0], n = nB || ringe(d, 0.085);
          const am = (v) => lum(k(fellAm(d.profil, u, v * Math.PI, fa), fellTon(u, v, 0, d, 0), d.streifen));
          const netzV = [];
          for (let j = 0; j <= n / 2 + 1; j++) netzV.push([(2 * j) / n, am((2 * j) / n)]);
          const bild = [], soll = [];
          for (let i = 0; i <= 240; i++) {
            const v = (0.6 * i) / 240, j = Math.floor((v * n) / 2), a = netzV[j], b = netzV[j + 1], t = (v - a[0]) / (b[0] - a[0]);
            bild.push(a[1] + (b[1] - a[1]) * t); soll.push(am(v));
          }
          const s = [...bild].sort((x, y) => x - y), hi = s[Math.round(0.9 * 240)], lo = s[Math.round(0.1 * 240)];
          const r = hi / Math.max(lo, 1e-6), hub = Math.max(...soll) - Math.min(...soll) || 1;
          const ab = Math.sqrt(bild.reduce((a, x, i) => a + (x - soll[i]) ** 2, 0) / bild.length) / hub;
          if (r < 6) return 'Jugendkleid am Netz hell : dunkel auf der Flanke ' + r.toFixed(1) + ' < 6 — die Streifen nur Schatten auf dem Fell des Alttiers';
          return ab <= 0.25 ? null : 'Jugendkleid am Netz: ' + n + ' Punkte je Ring weichen ' + ab.toFixed(2) + ' des Hubs vom Gesetz — die Bänder fallen ins Alias';
        }
        // Fellmuster: Eumelanin-Streifen längs des Rumpfes (Frischling), Bauch hell, Kopf meliert. ton 0 dunkel … 1 hell
        function fellTon(u, v, region, d, w) {
          if (region === 2) return klemm(0.3 + 0.12 * w, 0, 1);         // Läufe dunkel graubraun (Frischling: Beine ohne Streifen)
          if (region === 3) return 0.62;                                 // Ohr
          const rumpf = glatt(0.03, 0.12, u) * (1 - glatt(0.7, 0.8, u));
          const vv = v + 0.03 * w + 0.018 * Math.sin(u * 11);
          // DAS JUGENDKLEID ÜBER DIE GANZE FLANKE: dasselbe Gesetz wie am lebenden Frischling (`frischStreif`, fellFarbe)
          const st = frischStreif(vv);
          const bauch = glatt(0.82, 0.95, v);
          let t = 0.1 + 0.68 * st * rumpf * d.streifen + 0.55 * bauch + 0.06 * w;
          t = mischen(t, 0.33 + 0.12 * w + 0.22 * glatt(0.55, 0.8, v), glatt(0.68, 0.78, u));
          return klemm(mischen(t, 0.3 + 0.08 * w, 1 - d.streifen), 0, 1);
        }

        // ---------- Netz-Werkzeug ----------
        function netz() { return { p: [], ref: [], ton: [], farbe: [], stoff: [], fl: [], lang: [], uv: [], i: [] }; }
        // fa: die Farbe des Fells (linear rgb, fellAm) — ohne sie trägt der Punkt den Ton grau (Eier, Maden, Fliegen lesen nur ton)
        function punkt(m, P, R, ton, stoff, F, lang, u, v, fa) {
          m.p.push(P[0], P[1], P[2]); m.ref.push(R[0], R[1], R[2]); m.ton.push(ton); m.stoff.push(stoff);
          if (fa) m.farbe.push(fa[0], fa[1], fa[2]); else m.farbe.push(ton, ton, ton);
          m.fl.push(F[0], F[1], F[2]); m.lang.push(lang); m.uv.push(u, v); return m.p.length / 3 - 1;
        }
        function gitter(m, nA, nB, ring, f) {
          const nb = ring ? nB : nB + 1, b0 = m.p.length / 3;
          for (let ia = 0; ia <= nA; ia++) for (let ib = 0; ib < nb; ib++) f(ia / nA, ib / nB);
          for (let ia = 0; ia < nA; ia++) for (let ib = 0; ib < nB; ib++) {
            const a = b0 + ia * nb + ib, b = b0 + ia * nb + (ring ? (ib + 1) % nb : ib + 1), c = a + nb, e = b + nb;
            m.i.push(a, c, b, b, c, e);
          }
        }
        function crPunkt(P, t) { // Catmull-Rom über Polygonzug, t in [0,1]
          const n = P.length - 1, s = klemm(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(s)), f = s - i;
          const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
          const o = [0, 0, 0];
          for (let k = 0; k < 3; k++) o[k] = 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f * f * f);
          return o;
        }
        function rohr(m, P, rad, nL, nR, attr, flach = 1) {
          gitter(m, nL, nR, true, (a, b) => {
            const c = crPunkt(P, a), c2 = crPunkt(P, Math.min(1, a + 0.01)), c1 = crPunkt(P, Math.max(0, a - 0.01));
            const T = norm([c2[0] - c1[0], c2[1] - c1[1], c2[2] - c1[2]]);
            let N = kreuz(T, [0, 1, 0]); if (Math.hypot(...N) < 1e-4) N = kreuz(T, [1, 0, 0]); N = norm(N);
            const Bv = kreuz(N, T);
            const s = a * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(s)), r = mischen(rad[i], rad[i + 1], s - i);
            const w = b * Math.PI * 2, cs = Math.cos(w) * r, sn = Math.sin(w) * r * flach;
            const Q = [c[0] + N[0] * cs + Bv[0] * sn, c[1] + N[1] * cs + Bv[1] * sn, c[2] + N[2] * cs + Bv[2] * sn];
            const at = attr(a, b, Q);
            punkt(m, Q, [Q[0] - c[0], Q[1] - c[1], Q[2] - c[2]], at.ton, at.stoff, T, at.lang, at.u === undefined ? a : at.u, b, at.fa);
          });
        }
        function ellipsoid(m, C, A0, A1, A2, nU, nV, ton, stoff, fa) {
          gitter(m, nU, nV, true, (a, b) => {
            const th = a * Math.PI, ph = b * Math.PI * 2, ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph) * st, sp = Math.sin(ph) * st;
            const Q = [C[0] + A0[0] * ct + A1[0] * cp + A2[0] * sp, C[1] + A0[1] * ct + A1[1] * cp + A2[1] * sp, C[2] + A0[2] * ct + A1[2] * cp + A2[2] * sp];
            punkt(m, Q, [Q[0] - C[0], Q[1] - C[1], Q[2] - C[2]], ton, stoff, A0, 0, a, b, fa);
          });
        }
        function fertig(m) { // Dreiecke nach außen wenden, Normalen aus Flächen, Typed Arrays
          const P = m.p, I = m.i, nv = P.length / 3;
          for (let t = 0; t < I.length; t += 3) {
            const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
            const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
            const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
            const rx = m.ref[a] + m.ref[b] + m.ref[c], ry = m.ref[a + 1] + m.ref[b + 1] + m.ref[c + 1], rz = m.ref[a + 2] + m.ref[b + 2] + m.ref[c + 2];
            if (nx * rx + ny * ry + nz * rz < 0) { const s = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = s; }
          }
          const N = new Float32Array(nv * 3);
          for (let t = 0; t < I.length; t += 3) {
            const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
            const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
            const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
            for (const k of [a, b, c]) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; }
          }
          for (let k = 0; k < nv; k++) {
            let x = N[k * 3], y = N[k * 3 + 1], z = N[k * 3 + 2], l = Math.hypot(x, y, z);
            if (l < 1e-20) { x = m.ref[k * 3]; y = m.ref[k * 3 + 1]; z = m.ref[k * 3 + 2]; l = Math.hypot(x, y, z) || 1; }
            N[k * 3] = x / l; N[k * 3 + 1] = y / l; N[k * 3 + 2] = z / l;
          }
          return { position: new Float32Array(P), normal: N, index: new Uint32Array(I), ton: new Float32Array(m.ton), farbe: new Float32Array(m.farbe), stoff: new Float32Array(m.stoff),
            uv: new Float32Array(m.uv), fl: new Float32Array(m.fl), lang: new Float32Array(m.lang), dreiecke: I.length / 3 };
        }
        function matrix(M, o, X, Y, Z, T) { // spaltenweise, wie three.js sie liest
          M[o] = X[0]; M[o + 1] = X[1]; M[o + 2] = X[2]; M[o + 3] = 0; M[o + 4] = Y[0]; M[o + 5] = Y[1]; M[o + 6] = Y[2]; M[o + 7] = 0;
          M[o + 8] = Z[0]; M[o + 9] = Z[1]; M[o + 10] = Z[2]; M[o + 11] = 0; M[o + 12] = T[0]; M[o + 13] = T[1]; M[o + 14] = T[2]; M[o + 15] = 1;
        }
        const mal = (v, s) => [v[0] * s, v[1] * s, v[2] * s];

        // ---------- Schicht: Leib (Gerüst → Haut): Rumpf, Kopf, Rüsselscheibe, Beine, Klauen, Schwanz, Ohr ----------
        function baueLeib(d, q) {
          const m = netz(), o = {};
          const nA = Math.round(260 * q) + 20, nB = ringe(d, q), sL = d.L / 0.35;
          const hautLang = (u, stoff) => (stoff ? 0 : d.haarLang * (u > 0.72 ? mischen(1, 0.45, glatt(0.72, 0.9, u)) * (u > 0.95 ? 0.4 : 1) : 1));
          gitter(m, nA, nB, true, (u, b) => {
            const phi = b * Math.PI * 2, uu = Math.max(u, 0.004);
            leibPunkt(uu, phi, d, o);
            const P = [o.x, o.y, o.z], R = [o.x - o.cx, o.y - o.cy, o.z - o.cz], st = o.stoff;
            const v = phi <= Math.PI ? phi / Math.PI : (2 * Math.PI - phi) / Math.PI;
            const w = fbm3(uu * 14, v * 6, 0.5, d.saat + 3, 3);
            leibPunkt(klemm(uu - 0.004, 0, 1), phi, d, _B); leibPunkt(klemm(uu + 0.004, 0, 1), phi, d, _C);
            leibPunkt(uu, phi + 0.01, d, _D);
            const tu = norm([_B.x - _C.x, _B.y - _C.y, _B.z - _C.z]), tv = norm([_D.x - o.x, _D.y - o.y, _D.z - o.z]);
            const ventral = phi <= Math.PI ? 1 : -1, wk = 0.35 * Math.sin(phi) ** 2;
            const F = norm([tu[0] + tv[0] * ventral * wk, tu[1] + tv[1] * ventral * wk, tu[2] + tv[2] * ventral * wk]);
            // das Fell des lebenden Tiers am selben Strahl (fellAm), Haar-Wolke ±7 %, die Streifen des Frischlings als Melanin darüber
            const tn = fellTon(uu, v, uu > 0.72 ? 1 : 0, d, w), fa = fellAm(d.profil, uu, phi, _F), hb = 1 + 0.14 * w;
            // das Jugendkleid IST das Fell des lebenden Frischlings (Briedermann 1990: gelblich-weiße Längsstreifen auf Dunkelbraun bis zur
            // 12.–16. Woche): kein Faktor auf dem Rotbraun des Alttiers — der trug die Streifen als Schatten auf Orange (ΔE00 8,2 zum Foto)
            const kl = kleid(fa, tn, d.streifen);
            punkt(m, P, R, tn, st, F, o.kahl ? 0 : hautLang(uu, st), uu, v, [kl[0] * hb, kl[1] * hb, kl[2] * hb]);
          });
          const ringEnde = m.p.length / 3 - nB;
          const leibEnde = m.i.length;
          // Rüsselscheibe: flache Knorpelscheibe mit zwei Nasenlöchern
          const nc = Math.max(4, Math.round(14 * q));
          let C = [0, 0, 0]; for (let j = 0; j < nB; j++) for (let k = 0; k < 3; k++) C[k] += m.p[(ringEnde + j) * 3 + k] / nB;
          const qe = quer(1, d), wid = qe.wid, top = qe.top;
          gitter(m, nc, nB, true, (a, b) => {
            const j = Math.round(b * nB) % nB, r = 1 - a;
            const R0 = [m.p[(ringEnde + j) * 3], m.p[(ringEnde + j) * 3 + 1], m.p[(ringEnde + j) * 3 + 2]];
            const P = [C[0] + (R0[0] - C[0]) * r, C[1] + (R0[1] - C[1]) * r, C[2] + (R0[2] - C[2]) * r];
            P[0] += 0.0035 * sL * (1 - r * r) * 0.6;
            for (const sgn of [1, -1]) {
              const ny = C[1] + sgn * wid * 0.38, nz = C[2] - top * 0.12;
              const dd = Math.hypot(P[1] - ny, P[2] - nz) / (0.0032 * sL);
              P[0] -= 0.0042 * sL * Math.exp(-dd * dd * 1.4);
            }
            punkt(m, P, [1, (P[1] - C[1]) * 2, (P[2] - C[2]) * 2], 0.3, r < 0.86 ? 2 : 0, [-1, 0, 0], r < 0.86 ? 0 : d.haarLang * 0.3, 1, 0.5, fellAm(d.profil, 1, b * 2 * Math.PI, [0, 0, 0]));
          });
          // Steiß: Kappe am Schwanzansatz
          let C0 = [0, 0, 0]; for (let j = 0; j < nB; j++) for (let k = 0; k < 3; k++) C0[k] += m.p[j * 3 + k] / nB;
          gitter(m, 3, nB, true, (a, b) => {
            const j = Math.round(b * nB) % nB, r = 1 - a;
            const P = [C0[0] + (m.p[j * 3] - C0[0]) * r - 0.004 * sL * (1 - r * r), C0[1] + (m.p[j * 3 + 1] - C0[1]) * r, C0[2] + (m.p[j * 3 + 2] - C0[2]) * r];
            punkt(m, P, [-1, (P[1] - C0[1]) * 2, (P[2] - C0[2]) * 2], 0.15, 0, [-1, 0, 0], d.haarLang * 0.6, 0, 0.5, fellAm(d.profil, 0, b * 2 * Math.PI, [0, 0, 0]));
          });
          const geschlossenEnde = m.i.length;
          // Beine mit Klauen (Paarhufer: zwei Hauptklauen, zwei Afterklauen)
          const nL = Math.round(50 * q) + 8, nR = Math.round(40 * q) + 8;
          // Bein und Schwanz liegen außerhalb der Rumpf-Karte (u = -1): Rippen, Schädel und Bauchfleck sind Zeichen des Rumpfs, nie des Laufs
          for (const b of d.beine) {
            // der Lauf im Fell des Lebenden (Keule → Lauf, fellLauf); im Schwund liegt der Knochen unter der dünnen Haut frei
            // (Payne 1965: Haut und Knochen), am Unterlauf zuerst — Sehne und Haut über Röhrbein und Fessel
            const FLa = d.profil.fellLauf, kn = d.knochenRumpf * 0.7;
            rohr(m, b.pkt, b.rad, nL, nR, (a) => {
              const w = fbm3(a * 5, b.seite, 2, d.saat, 2), g = glatt(0, 0.45, a), hb = 1 + 0.14 * w, kk = kn * (0.6 + 0.4 * a), fa = [0, 0, 0];
              const tl = fellTon(0.5, 0.5, 2, d, w), ml = kleid([0, 1, 2].map((c) => mischen(FLa.oben[c], FLa.unten[c], g)), tl, d.streifen);
              for (let c = 0; c < 3; c++) fa[c] = mischen(ml[c] * hb, KNOCHEN[c], kk);
              return { ton: tl, stoff: 0, lang: d.haarLang * 0.45 * (1 - glatt(0.92, 1, a)) * (1 - kk), u: -1, fa };
            }, 0.85);
            const P = b.pkt, e = P[P.length - 1], e0 = P[P.length - 2];
            const T = norm([e[0] - e0[0], e[1] - e0[1], e[2] - e0[2]]);
            const Bv = norm(kreuz(T, [0, 1, 0])), U = norm(kreuz(Bv, T)), r = b.rad[b.rad.length - 1];
            for (const sgn of [1, -1]) {
              // die Klaue ist eine schmale Spitze in der Flucht der Röhre (Frischling: Klauen ≈ 1,2 × die Röhre lang, halb so breit), die
              // Afterklaue ein Höcker hinten über ihr — vorher vier breite Linsen quer zum Lauf, im Bild ein Stapel grauer Scheiben
              const c = [e[0] + T[0] * r * 0.9 + U[0] * sgn * r * 0.3, e[1] + T[1] * r * 0.9 + U[1] * sgn * r * 0.3, e[2] + T[2] * r * 0.9 + U[2] * sgn * r * 0.3];
              ellipsoid(m, c, mal(T, r * 1.2), mal(U, r * 0.34), mal(Bv, r * 0.52), 8, 12, 0.22, 1);
              const c2 = [e[0] - T[0] * r * 1.4 + U[0] * sgn * r * 0.45 - Bv[0] * r * 0.75, e[1] - T[1] * r * 1.4 + U[1] * sgn * r * 0.45 - Bv[1] * r * 0.75, e[2] - T[2] * r * 1.4 + U[2] * sgn * r * 0.45 - Bv[2] * r * 0.75];
              ellipsoid(m, c2, mal(T, r * 0.32), mal(U, r * 0.16), mal(Bv, r * 0.2), 5, 8, 0.22, 1);
            }
          }
          // Schwanz: dünn, liegt am Boden, leicht geringelt
          leibPunkt(0.01, Math.PI * 0.55, d, o);
          const sw = [[o.x, o.y, o.z]];
          for (let i = 1; i <= 5; i++) { const t = i / 5; sw.push([o.x - 0.075 * d.L * t, mischen(o.y, 0.003, glatt(0, 0.5, t)), o.z + 0.05 * d.L * Math.sin(t * 2.6)]); }
          rohr(m, sw, [0.016 * d.L, 0.012 * d.L, 0.009 * d.L, 0.007 * d.L, 0.005 * d.L, 0.003 * d.L], Math.round(16 * q) + 4, Math.round(12 * q) + 5, () => ({ ton: 0.12, stoff: 0, lang: d.haarLang * 0.6, u: -1, fa: d.profil.fellLauf.schwanz }));
          // DIE LAUSCHER: das Blatt des Cerviden-Ohrs (Länge ≈ 0,6 der Kopflänge, Breite ≈ 0,55 der Länge, am breitesten bei 0,4,
          // die Wurzel zur Röhre gerollt; Habermehl 1985) — im Tod erschlafft der Ohrmuskel, beide Ohren legen sich nach hinten:
          // das obere über den Nacken und sinkt mit der Spitze auf den Boden, das untere liegt flach am Boden, die Innenseite nach
          // oben; gespreizt wie ein V (der Winkel zur Kopfachse oben 20°, unten 45°). Vorher stand EIN Dreieck als Segel senkrecht
          // zum Rücken und las sich als Kamm
          leibPunkt(0.83, 0, d, _B); leibPunkt(0.96, 0, d, _C);
          const hA = norm([_C.cx - _B.cx, 0, _C.cz - _B.cz]); // die Kopfachse, Poll → Nase, in der Bodenebene
          const dA = norm([hA[2], 0, -hA[0]]).map((v, i, w) => v * (skalar(w, [_B.x - _B.cx, 0, _B.z - _B.cz]) < 0 ? -1 : 1)); // zum Rücken
          const le = 0.13 * d.L * Math.sqrt(d.k), we = 0.072 * d.L * Math.sqrt(d.k), th = 0.0007 * sL, nE = Math.round(18 * q) + 5;
          const randDunkel = (a, b) => 1 - 0.5 * glatt(0.75, 1, Math.max(Math.abs(b), a)); // der dunkle Saum und die Spitze
          for (const [phiW, beta, oben] of [[0.42, 0.35, true], [-0.42, 0.25, false]]) {
            const F0 = flaeche(0.8, phiW, d), N0 = F0.n;
            const dirE = norm([-hA[0] * Math.cos(beta) + dA[0] * Math.sin(beta), 0, -hA[2] * Math.cos(beta) + dA[2] * Math.sin(beta)]);
            const nA_ = [0, 1, 0], wE = norm(kreuz(nA_, dirE)), y0 = F0.p[1] - N0[1] * 0.002, yB = 0.0025 * sL;
            const basis = [F0.p[0] - N0[0] * 0.002, 0, F0.p[2] - N0[2] * 0.002];
            // die Ohr-Außenseite trägt das Fell des Genicks, und das ist der dunkelste Ring der Station (Gegenschattierung, Thayer 1909)
            let fa = null;
            for (let k = 0; k < 12; k++) {
              const c = fellAm(d.profil, 0.8, (k / 12) * 2 * Math.PI, [0, 0, 0]);
              if (!fa || c[0] + c[1] + c[2] < fa[0] + fa[1] + fa[2]) fa = c;
            }
            for (const seite of [1, -1]) {
              // die Seite, die nach oben schaut, ist an beiden die Außenseite (Fell): das obere fällt über den Nacken und kehrt sich,
              // das untere liegt mit der Innenseite (zur Seite des Kopfs) auf dem Boden, unter dem Hals — vorher lag es als helles
              // Blatt 45° neben dem Nacken und las sich als fremde Fläche
              const aussen = seite > 0;
              gitter(m, nE, nE, false, (a, bb) => {
                const b = bb * 2 - 1, wa = we * (0.3 + 0.7 * Math.sin(Math.PI * Math.pow(a, 0.72))) * Math.sqrt(1 - a * a * a * a);
                const cup = 0.18 * we * (1 - b * b) * (1 - 0.6 * a) * (oben ? 1 : -0.4);
                // das obere Ohr sinkt mit der Länge vom Nacken auf den Boden, das untere liegt auf ihm
                const y = oben ? mischen(y0, yB, glatt(0.1, 0.85, a)) : yB;
                const P = [0, 0, 0];
                for (let k = 0; k < 3; k++) P[k] = basis[k] + dirE[k] * le * a + wE[k] * b * wa + nA_[k] * (-cup + seite * th);
                P[1] += y;
                const s = aussen ? randDunkel(a, b) * 0.85 : 1;
                punkt(m, P, mal(nA_, seite), aussen ? 0.22 : 0.6, aussen ? 6 : 3, dirE, aussen ? d.haarLang * 0.4 : d.haarLang * 0.15, a, b, [fa[0] * s, fa[1] * s, fa[2] * s]);
              });
            }
          }
          const f = fertig(m);
          // Umgebungsverdeckung: Bodennähe und Unterseite (Halbraum-Näherung)
          const ao = new Float32Array(f.position.length / 3);
          for (let i = 0; i < ao.length; i++) {
            const y = f.position[i * 3 + 1], ny = f.normal[i * 3 + 1];
            ao[i] = 1 - 0.72 * Math.exp(-y / (0.011 * sL)) * (0.55 + 0.45 * (1 - Math.max(0, ny)));
          }
          f.ao = ao;
          // Volumen des geschlossenen Rumpfes (Divergenzsatz)
          let V = 0; const P = f.position, I = f.index;
          for (let t = 0; t < geschlossenEnde; t += 3) {
            const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
            V += (P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c])) / 6;
          }
          f.volumen = V; f.leibEnde = leibEnde; f.rumpfEcken = ringEnde + nB;
          return f;
        }

        // ---------- Schicht: Fell (Haare als Instanzen, entlang des Haarstrichs) ----------
        function baueHaare(d, leib, q, R, deckel = Infinity) {
          const P = leib.position, N = leib.normal, I = leib.index, FL = leib.fl, LA = leib.lang, FA = leib.farbe, UV = leib.uv, RE = leib.rumpfEcken || 0;
          const nt = I.length / 3, cum = new Float64Array(nt); let A = 0;
          for (let t = 0; t < nt; t++) {
            const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2];
            const lang = (LA[a] + LA[b] + LA[c]) / 3;
            let ar = 0;
            if (lang > 0) {
              const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
              const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
              ar = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
            }
            A += ar; cum[t] = A;
          }
          const nEcht = Math.round(d.p.haarDichte * A * 1e4);
          const budget = Math.round(420000 * Math.min(q * q, 1.4));
          const nZiel = Math.max(0, Math.min(nEcht, budget, Math.floor(deckel)));
          const breiteEcht = 0.00015; // Borstenschaft 0.1–0.3 mm
          // Deckung bleibt, wenn weniger Haare gezeichnet werden (Cook u. a. 2007): der gezeichnete Schaft steht für die Strähne seiner
          // nEcht/nZiel Nachbarn — aber nur, solange er unter einem Pixel liegt (Cook: was ein Pixel deckt, bleibt ganz): die Kappe ist
          // die Strähne 2,5 mm oder das Pixel L/(1000 q), das Größere. Breiter zeichnete das Studio den Frischling aus der Nähe mit
          // hellen Schuppen (Zug 41)
          const breite = breiteEcht * nEcht / Math.max(1, nZiel), kappe = Math.max(0.0025, d.L / (1000 * q));
          const M = new Float32Array(nZiel * 16), farbe = new Float32Array(nZiel * 3);
          let n = 0, deck = 0;
          for (let k = 0; k < nZiel; k++) {
            const r = R() * A; let lo = 0, hi = nt - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
            const a = I[lo * 3], b = I[lo * 3 + 1], c = I[lo * 3 + 2];
            let s1 = R(), s2 = R(); if (s1 + s2 > 1) { s1 = 1 - s1; s2 = 1 - s2; } const s0 = 1 - s1 - s2;
            const ip = (arr, j) => arr[a * 3 + j] * s0 + arr[b * 3 + j] * s1 + arr[c * 3 + j] * s2;
            const Pp = [ip(P, 0), ip(P, 1), ip(P, 2)];
            if (Pp[1] < 0.0025) continue; // aufliegende Seite: Haare unter dem Leib unsichtbar
            const Nn = norm([ip(N, 0), ip(N, 1), ip(N, 2)]);
            let F = [ip(FL, 0), ip(FL, 1), ip(FL, 2)];
            const fn = skalar(F, Nn); F = norm([F[0] - Nn[0] * fn, F[1] - Nn[1] * fn, F[2] - Nn[2] * fn]);
            const lang = LA[a] * s0 + LA[b] * s1 + LA[c] * s2;
            if (R() < d.fellVerlust * 0.97) continue; // Hautschlupf: Haare gehen mit der Epidermis
            // Strich-Wirbel: glattes Richtungsfeld + Einzelstreuung
            const B0 = kreuz(Nn, F);
            const wirbel = 0.35 * fbm3(Pp[0] * 60, Pp[1] * 60, Pp[2] * 60, d.saat + 9, 2) + (R() - 0.5) * 0.35;
            const cw = Math.cos(wirbel), sw = Math.sin(wirbel);
            const Fw = norm([F[0] * cw + B0[0] * sw, F[1] * cw + B0[1] * sw, F[2] * cw + B0[2] * sw]);
            const neig = 0.2 + R() * 0.22; // Haar liegt flach: 11–24° über der Haut
            const dir = norm([Fw[0] * Math.cos(neig) + Nn[0] * Math.sin(neig), Fw[1] * Math.cos(neig) + Nn[1] * Math.sin(neig), Fw[2] * Math.cos(neig) + Nn[2] * Math.sin(neig)]);
            const X = norm(kreuz(dir, Nn)), Zn = norm(kreuz(X, dir));
            const l = lang * (0.7 + R() * 0.55), wbr = Math.min(breite * (0.75 + R() * 0.5), kappe, l), krumm = 0.25 + R() * 0.35;
            matrix(M, n * 16, mal(X, wbr), mal(dir, l), mal(Zn, l * krumm), [Pp[0] - Nn[0] * 0.0003, Pp[1] - Nn[1] * 0.0003, Pp[2] - Nn[2] * 0.0003]);
            // das Haar in der Farbe seines Orts, je Schaft ±12 % Helligkeit: auf dem Rumpf das Kleid als FUNKTION an der Wurzel (u, v wie
            // baueLeib: fellTon → fellAm → kleid), nicht die Farbe des Netzes dazwischen — die Bänder des Frischlings tragen die Haare
            // bei jeder Nähe; Kopf, Läufe, Ohr und Scheibe nehmen die Farbe ihrer Haut
            const hh = 1 + (R() - 0.5) * 0.24;
            if (a < RE && b < RE && c < RE) {
              const uu = UV[a * 2] * s0 + UV[b * 2] * s1 + UV[c * 2] * s2, vv = UV[a * 2 + 1] * s0 + UV[b * 2 + 1] * s1 + UV[c * 2 + 1] * s2;
              const w = fbm3(uu * 14, vv * 6, 0.5, d.saat + 3, 3), hb = (1 + 0.14 * w) * hh;
              const kl = kleid(fellAm(d.profil, uu, vv * Math.PI, _F), fellTon(uu, vv, uu > 0.72 ? 1 : 0, d, w), d.streifen);
              for (let j = 0; j < 3; j++) farbe[n * 3 + j] = kl[j] * hb;
            } else for (let j = 0; j < 3; j++) farbe[n * 3 + j] = ip(FA, j) * hh;
            deck += wbr * l * 0.6; n++;
          }
          return { matrizen: M.slice(0, n * 16), farbe: farbe.slice(0, n * 3), n, nEcht, breite, flaeche: A, deckung: deck / Math.max(A, 1e-9), dreiecke: n * 8 };
        }

        // ---------- Schicht: Eier (Lucilia, in Paketen an Körperöffnungen) ----------
        function eiOrt(d, o, ox, oy) {
          const q = quer(o.u, d), rr = 0.5 * (q.wid + q.top);
          const ca = Math.cos(o.winkel), sa = Math.sin(o.winkel);
          const du = (ox * ca - oy * sa) / d.L, dp = (ox * sa + oy * ca) / rr;
          return flaeche(klemm(o.u + du, 0.004, 0.996), o.phi + dp, d);
        }
        // DIE DECKUNG BLEIBT beim Lichten (Cook, Halstead, Planck & Ryu 2007, Stochastic Simplification of Aggregate Detail,
        // ACM TOG 26:3 — zeichnet man den Anteil u, wächst die Fläche jedes Bleibenden um 1/u): ein Ding kleiner als ein Pixel
        // (L ÷ naehe) wächst um s ≤ Pixel ÷ Größe und bleibt mit 1/s², ein Ding ab einem Pixel bleibt ganz. Vorher fiel bei
        // 103 px 98 % von Eiern und Maden ohne Ausgleich — das Korn der Larvenmasse verschwand aus dem Bild der Welt.
        function lichten(d, q, anteil, groesse) {
          const pixel = d.L / (1000 * q);
          if (anteil >= 1 || groesse >= pixel) return { s: 1, bleibt: 1 };
          const s = Math.max(1, Math.min(1 / Math.sqrt(anteil), pixel / groesse));
          return { s, bleibt: 1 / (s * s) };
        }

        // DER DECKEL der Insekten (Cook et al. 2007, derselbe Satz): über dem Band bleibt jede 1/u-te Instanz gleichmäßig verteilt,
        // ihre Fläche wächst um 1/u — jede Achse um 1/√u, die Gestalt bleibt (höchstens 2 ×, die Spanne der Larvenlängen 8–17 mm,
        // also gedeckt bis u = 1/4); vorher wuchs nur die Dicke um höchstens 2 ×, unter u = 1/2 fiel die Deckung der Gelege
        // (Frischling bei 1050 px: 863 Eier statt 5 580, die Schnauze ohne ihr helles Gelege)
        function deckeln(S, u) {
          if (!S || u >= 1 || !S.n) return S;
          const k = Math.max(1, Math.floor(S.n * u)), s = Math.min(2, Math.sqrt(S.n / k)), M = new Float32Array(k * 16), wahl = [];
          for (let j = 0; j < k; j++) {
            const i = Math.floor(((j + 0.5) * S.n) / k), o = i * 16;
            M.set(S.matrizen.subarray(o, o + 16), j * 16);
            for (const c of [0, 1, 2, 4, 5, 6, 8, 9, 10]) M[j * 16 + c] *= s;
            wahl.push(i);
          }
          const T = Object.assign({}, S, { matrizen: M, n: k, gedeckelt: s });
          if (S.leer) T.leer = Float32Array.from(wahl, (i) => S.leer[i]);
          if (S.laengen) T.laengen = wahl.map((i) => S.laengen[i]);
          return T;
        }

        function baueEier(d, q, R) {
          const proOrt = ORTE.map(() => []);
          for (const g of d.gelege) proOrt[g.ort].push(g);
          const anteil = Math.min(1, q * q * 1.6);
          const L8 = lichten(d, q, anteil, 0.0013);
          let ges = 0; for (const l of proOrt) ges += l.length * EI_JE_GELEGE;
          const M = new Float32Array((ges + 1) * 16), leer = new Float32Array(ges + 1);
          let n = 0, geschlüpft = 0;
          const sL = d.L / 0.35;
          ORTE.forEach((o, oi) => {
            const gl = proOrt[oi]; const nO = gl.length * EI_JE_GELEGE; if (!nO) return;
            // Haufen: Eier 1.3 × 0.32 mm, dicht gepackt (0.7) in ~3 Lagen
            const Rh = Math.sqrt(nO * 0.42e-6 / (0.7 * 3) / Math.PI) * 1.15, Hh = 0.0009 * Math.min(3, 1 + nO / 900);
            let kx = 0, ky = 0;
            for (let gi = 0; gi < gl.length; gi++) {
              const g = gl[gi], hatched = g.gs >= SCHLUPF_GS;
              // jedes Gelege ist ein Bündel; Bündel reihen sich als Irrweg an die vorigen (Weibchen legen an fremde Pakete)
              if (gi > 0) { const w = R() * Math.PI * 2, st = Rh * 0.32; kx = klemm(kx + Math.cos(w) * st, -Rh, Rh); ky = klemm(ky + Math.sin(w) * st, -Rh * 0.8, Rh * 0.8); }
              const bx = kx, by = ky, Rb = Math.sqrt(EI_JE_GELEGE * 0.42e-6 / (0.7 * 2.2) / Math.PI);
              const bundelRichtung = R() * Math.PI;
              for (let e = 0; e < EI_JE_GELEGE; e++) {
                if (R() > L8.bleibt) continue;
                const rr = Math.sqrt(R()) * Rb * 1.25, ww = R() * Math.PI * 2;
                const ox = bx + Math.cos(ww) * rr, oy = by + Math.sin(ww) * rr * 0.8;
                const F = eiOrt(d, o, ox, oy);
                const rn = rr / (Rb * 1.25);
                const hmax = 0.0016 * Math.sqrt(Math.max(0, 1 - rn * rn)) + Hh * 0.4, hoehe = hmax * Math.pow(R(), 0.6) + 0.00017;
                const ang = bundelRichtung + (R() - 0.5) * 0.9, ca = Math.cos(ang), sa = Math.sin(ang);
                const t = norm([F.tu[0] * ca + F.tp[0] * sa, F.tu[1] * ca + F.tp[1] * sa, F.tu[2] * ca + F.tp[2] * sa]);
                const tilt = (R() - 0.5) * 1.4;
                const dir = norm([t[0] + F.n[0] * tilt, t[1] + F.n[1] * tilt, t[2] + F.n[2] * tilt]);
                const X = norm(kreuz(dir, F.n)), Z = norm(kreuz(X, dir));
                const lang = 0.0013 * (0.93 + R() * 0.14) * L8.s, dick = 0.00032 * (0.9 + R() * 0.2) * (hatched ? 0.62 : 1) * L8.s;
                // wie bei den Maden: der dichte Haufen zeigt nur seine oberste Lage, die Eier darunter deckt sie in jeder Nähe
                if (hmax - hoehe > dick) continue;
                matrix(M, n * 16, mal(X, dick), mal(dir, lang), mal(Z, dick * (hatched ? 0.6 : 1)), [F.p[0] + F.n[0] * hoehe, F.p[1] + F.n[1] * hoehe, F.p[2] + F.n[2] * hoehe]);
                leer[n] = hatched ? 1 : 0; if (hatched) geschlüpft++; n++;
              }
            }
          });
          return { matrizen: M.slice(0, n * 16), leer: leer.slice(0, n), n, gesamt: ges, geschlüpft, anteil, s: L8.s };
        }

        // ---------- Schicht: Maden (geschlüpfte Larven, Länge aus Grad-Stunden) ----------
        function baueMaden(d, q, R) {
          const liste = [];
          for (const g of d.gelege) if (g.gs >= SCHLUPF_GS && g.gs < FRASS_ENDE_GS) liste.push(g);
          const anteil = Math.min(1, q * q * 1.6);
          const M = []; let n = 0; const laengen = [];
          const proOrt = ORTE.map(() => 0); for (const g of liste) proOrt[g.ort] += EI_JE_GELEGE * 0.8;
          for (const g of liste) {
            const o = ORTE[g.ort], len = d.madenLaenge(g.gs), dia = len * 0.2;
            const nO = proOrt[g.ort];
            const Rm = Math.sqrt(nO * len * dia / (0.75 * Math.max(1, Math.min(4, len / 0.004))) / Math.PI) * 1.2 + 0.004;
            // die Larve ist ein Strich: sie bleibt ganz, solange ihre DICKE einen Pixel deckt; von der Masse sieht das Auge nur
            // die oberste Lage, die Lagen darunter fallen (sie deckten im Bild nichts)
            const L8 = lichten(d, q, anteil, dia), Lg = Math.min(3, len / 0.004);
            for (let e = 0; e < EI_JE_GELEGE * 0.8; e++) {
              if (R() > L8.bleibt) continue;
              const rr = Rm * Math.sqrt(R()), ww = R() * Math.PI * 2;
              const F = eiOrt(d, o, Math.cos(ww) * rr, Math.sin(ww) * rr * 0.8);
              const ang = R() * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
              const t = norm([F.tu[0] * ca + F.tp[0] * sa, F.tu[1] * ca + F.tp[1] * sa, F.tu[2] * ca + F.tp[2] * sa]);
              const kopfab = len > 0.006 ? 0.4 + R() * 0.8 : (R() - 0.5) * 0.3; // große Larven fressen kopfüber in der Masse
              const dir = norm([t[0] - F.n[0] * kopfab, t[1] - F.n[1] * kopfab, t[2] - F.n[2] * kopfab]);
              const X = norm(kreuz(dir, F.n)), Z = norm(kreuz(X, dir));
              const l = len * (0.85 + R() * 0.3) * L8.s, lage = R() * Lg * dia;
              if (lage < (Lg - 1) * dia) continue; // die oberste Lage deckt die Masse (Packung 0,75 über Rm), in jeder Nähe
              const m16 = new Float32Array(16);
              matrix(m16, 0, mal(X, l * 0.2), mal(dir, l), mal(Z, l * 0.2), [F.p[0] + F.n[0] * (lage + dia * 0.4), F.p[1] + F.n[1] * (lage + dia * 0.4), F.p[2] + F.n[2] * (lage + dia * 0.4)]);
              M.push(m16); laengen.push(l); n++;
            }
          }
          const out = new Float32Array(n * 16); M.forEach((m, i) => out.set(m, i * 16));
          return { matrizen: out, n, laengen };
        }

        // ---------- Schicht: Fliegen (Calliphoridae auf dem Leib, an den Eipaketen) ----------
        function baueFliegen(d, q, R) {
          const n = d.fliegenZahl, M = new Float32Array(Math.max(1, n) * 16);
          const sitze = [];
          for (let i = 0; i < n; i++) {
            let F, heading;
            if (i < Math.ceil(n * 0.45)) { // legende Weibchen am Rand der Eipakete, Kopf zur Öffnung
              const oi = [0, 1, 2, 0, 3][i % 5], o = ORTE[oi];
              const w = R() * Math.PI * 2, rr = 0.011 + R() * 0.006;
              F = eiOrt(d, o, Math.cos(w) * rr, Math.sin(w) * rr);
              heading = w + Math.PI + (R() - 0.5) * 0.6;
            } else { // ruhende oder laufende Fliegen auf der Flanke
              F = flaeche(0.12 + R() * 0.62, 0.45 + R() * 1.05, d);
              heading = R() * Math.PI * 2;
            }
            const ca = Math.cos(heading), sa = Math.sin(heading);
            const X = norm([F.tu[0] * ca + F.tp[0] * sa, F.tu[1] * ca + F.tp[1] * sa, F.tu[2] * ca + F.tp[2] * sa]);
            const Z = F.n, Y = norm(kreuz(Z, X)), s = 0.001 * (0.88 + R() * 0.24);
            matrix(M, i * 16, mal(X, s), mal(Y, s), mal(Z, s), F.p);
            sitze.push(F.p);
          }
          return { matrizen: M.slice(0, n * 16), n, sitze };
        }

        // ---------- Schicht: Boden (Krümelgefüge des Humus, Leibmulde, Zersetzungsinsel) ----------
        function segAbst(px, pz, a, b) {
          const vx = b[0] - a[0], vz = b[2] - a[2], wx = px - a[0], wz = pz - a[2];
          const t = klemm((vx * wx + vz * wz) / (vx * vx + vz * vz || 1), 0, 1);
          return Math.hypot(wx - vx * t, wz - vz * t);
        }
        function leibAbstand(x, z, d) {
          const u = x / d.L + 0.55, uu = klemm(u, 0, 1);
          const q = quer(uu, d);
          const z0 = -(q.ax + q.top), z1 = -(q.ax - q.bot);
          const dz = z < z0 ? z0 - z : z > z1 ? z - z1 : -Math.min(z - z0, z1 - z);
          const dx = u < 0 ? -u * d.L : u > 1 ? (u - 1) * d.L : 0;
          let best = dx > 0 ? Math.hypot(dx, Math.max(dz, 0)) : dz;
          for (const b of d.beine) for (let i = 0; i < b.pkt.length - 1; i++) best = Math.min(best, segAbst(x, z, b.pkt[i], b.pkt[i + 1]) - b.rad[i] * 0.9);
          return best;
        }
        function bodenHoehe(x, z, d, ab) {
          const g = d.korn, s = d.saat;
          let h = 0.007 * fbm3(x * 5, 0.3, z * 5, s, 3) + 0.0022 * fbm3(x * 24, 1.7, z * 24, s + 5, 3);
          zellen2(x / g, z / g, s + 11); // Aggregate: kugelige Kappen, Risse dazwischen (F2−F1)
          h += g * 0.32 * Math.sqrt(Math.max(0, 1 - (Z2[0] / 0.66) ** 2)) - g * 0.14 * Math.exp(-(Z2[1] - Z2[0]) / 0.05);
          zellen2(x / (g * 4.2), z / (g * 4.2), s + 37); // Schollen: grobe Bruchkörper, Risse zwischen ihnen
          h += g * 0.55 * Math.pow(Math.max(0, 1 - (Z2[0] / 0.8) ** 2), 0.7) - g * 0.35 * Math.exp(-(Z2[1] - Z2[0]) / 0.04);
          zellen2(x / (g * 0.34), z / (g * 0.34), s + 23);
          h += g * 0.34 * 0.3 * Math.sqrt(Math.max(0, 1 - (Z2[0] / 0.7) ** 2));
          h += 0.0003 * rausch3(x * 900, 0.1, z * 900, s + 41);
          if (ab < 0.003) h = mischen(h, Math.min(h, -0.0008), glatt(0.003, -0.006, ab)); // Mulde unter dem Gewicht
          return h;
        }
        function baueBoden(d, q) {
          const nx = Math.round(1000 * q) + 40, nz = Math.round(800 * q) + 30, ex = 1.0, ez = 0.8, w = 0.4;
          const warp = (s) => w * s + (1 - w) * s * s * s; // dichter in der Bildmitte
          const nv = (nx + 1) * (nz + 1);
          const P = new Float32Array(nv * 3), AB = new Float32Array(nv), H = new Float32Array(nv);
          for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
            const k = j * (nx + 1) + i, x = ex * warp(-1 + 2 * i / nx), z = ez * warp(-1 + 2 * j / nz) + 0.05;
            const ab = leibAbstand(x, z, d), h = bodenHoehe(x, z, d, ab);
            P[k * 3] = x; P[k * 3 + 1] = h; P[k * 3 + 2] = z; AB[k] = ab; H[k] = h;
          }
          const I = new Uint32Array(nx * nz * 6); let t = 0;
          for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
            const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1;
            I[t++] = a; I[t++] = c; I[t++] = b; I[t++] = b; I[t++] = c; I[t++] = e;
          }
          const N = new Float32Array(nv * 3), AO = new Float32Array(nv);
          const at = (i, j) => (klemm(j, 0, nz) * (nx + 1) + klemm(i, 0, nx));
          for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
            const k = at(i, j), l = at(i - 1, j), r = at(i + 1, j), u = at(i, j - 1), o = at(i, j + 1);
            const dxv = [P[r * 3] - P[l * 3], H[r] - H[l], 0], dzv = [0, H[o] - H[u], P[o * 3 + 2] - P[u * 3 + 2]];
            const n = norm(kreuz(dzv, dxv)); N[k * 3] = n[0]; N[k * 3 + 1] = n[1]; N[k * 3 + 2] = n[2];
            // Höhlung: Höhe gegen den Mittelwert des Umfelds (2 Radien) → Verdeckung in Rissen
            let m1 = 0, m2 = 0;
            for (const [di, dj] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) m1 += H[at(i + di, j + dj)] / 4;
            for (const [di, dj] of [[10, 0], [-10, 0], [0, 10], [0, -10], [7, 7], [-7, -7], [7, -7], [-7, 7]]) m2 += H[at(i + di, j + dj)] / 8;
            const cav = (H[k] - m1) * 0.7 + (H[k] - m2) * 0.5;
            const aoBoden = klemm(0.72 + cav * 160, 0.22, 1);
            const aoLeib = 1 - 0.8 * Math.exp(-Math.max(0, AB[k]) / 0.016);
            AO[k] = aoBoden * aoLeib;
          }
          return { position: P, normal: N, index: I, ao: AO, abst: AB, dreiecke: nx * nz * 2 };
        }

        // ---------- Schicht: Krümel (Aggregat-Größen nach Potenzgesetz der Fragmentierung) ----------
        const KRUEMEL_D = 2.6; // fraktale Fragmentierungsdimension, N(>d) ∝ d^−D (Perfect & Kay 1995: 2.5–2.9)
        function baueKruemel(d, q, R) {
          const dmin = 0.0018, dmax = Math.max(dmin * 1.5, d.korn * 2.6), D = KRUEMEL_D;
          const x0 = -0.66, x1 = 0.66, z0 = -0.42, z1 = 0.46, A = (x1 - x0) * (z1 - z0);
          const md2 = (D / (D - 2)) * dmin ** D * (dmin ** (2 - D) - dmax ** (2 - D)) / (1 - (dmin / dmax) ** D); // E[d²]
          const deck = 0.13;
          const nEcht = Math.round(deck * A / (md2 * Math.PI / 4));
          // DIE DECKUNG DER KRÜMEL BLEIBT beim Lichten (Cook u. a. 2007, `lichten`): ein Krümel ab einem Pixel bleibt ganz, ein kleinerer
          // bleibt mit 1/s² und wächst um s — die Bedeckung 0,13 hält in jeder Nähe. Vorher fiel jeder Krümel gleich mit q²: bei 85 px
          // blieben 0,7 % ohne Ausgleich, die Krümel deckten 0,1 % statt 13 % und der Boden lag glatt (Studio Korn σL* 3,84, Foto 5,34)
          const anteil = Math.min(1, q * q);
          const M = new Float32Array(nEcht * 16), ton = new Float32Array(nEcht), ao = new Float32Array(nEcht), groesse = [];
          let n = 0;
          for (let k = 0; k < nEcht; k++) {
            const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0);
            const ab = leibAbstand(x, z, d); if (ab < 0.002) continue;
            const u = R(), dd = Math.pow(dmin ** -D - u * (dmin ** -D - dmax ** -D), -1 / D);
            const li = lichten(d, q, anteil, dd); if (li.bleibt < 1 && R() > li.bleibt) continue;
            const h = bodenHoehe(x, z, d, ab), ds = dd * li.s;
            const a1 = R() * 6.283, a2 = R() * 6.283, a3 = R() * 6.283;
            const sx = ds * (0.4 + R() * 0.2), sy = ds * (0.3 + R() * 0.18), sz = ds * (0.4 + R() * 0.2);
            const c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2), c3 = Math.cos(a3), s3 = Math.sin(a3);
            const X = norm([c1 * c2, s2, s1 * c2]), Y0 = [-c1 * s2 * c3 + s1 * s3, c2 * c3, -s1 * s2 * c3 - c1 * s3];
            const Y = norm(kreuz(kreuz(X, Y0), X)), Z = norm(kreuz(X, Y));
            matrix(M, n * 16, mal(X, sx), mal(Y, sy), mal(Z, sz), [x, h + sy * (-0.25 + R() * 0.55), z]); // Krümel halb eingebettet
            ton[n] = R() < 0.012 ? 1 : R(); // wenige Mineralkörner (Quarz), sonst Humusaggregate
            ao[n] = 1 - 0.8 * Math.exp(-Math.max(0, ab) / 0.016);
            groesse.push(dd); n++;
          }
          return { matrizen: M.slice(0, n * 16), ton: ton.slice(0, n), ao: ao.slice(0, n), n, groesse, dmin, dmax, dreiecke: n * 80 };
        }

        // ---------- Schicht: Streu (Zweige, Halm, Feinwurzeln) ----------
        function baueStreu(d, q, R) {
          const m = netz();
          const auflegen = (x, z, r) => { const ab = leibAbstand(x, z, d); return bodenHoehe(x, z, d, ab) + r * 0.45; };
          const zweig = (x, z, len, r, ang, krumm, stoff, ton) => {
            const P = []; let a = ang, cx = x, cz = z; const n = 7;
            for (let i = 0; i <= n; i++) { P.push([cx, auflegen(cx, cz, r), cz]); a += (R() - 0.5) * krumm; cx += Math.cos(a) * len / n; cz += Math.sin(a) * len / n; }
            rohr(m, P, [r, r * 0.95, r * 0.9, r * 0.85, r * 0.75, r * 0.6, r * 0.45, r * 0.3], Math.round(30 * q) + 6, Math.round(10 * q) + 5, () => ({ ton, stoff, lang: 0 }));
          };
          zweig(-0.36, 0.05, 0.11, 0.0011, -1.2, 0.25, 1, 0.8);  // ausgebleichter Halm links (wie im Foto)
          zweig(-0.5, -0.28, 0.16, 0.0024, 0.3, 0.35, 0, 0.3);
          zweig(0.42, -0.3, 0.12, 0.0018, 2.4, 0.5, 0, 0.5);
          zweig(0.3, 0.32, 0.09, 0.0015, -0.4, 0.4, 0, 0.4);
          for (let i = 0; i < 5; i++) zweig(-0.6 + R() * 1.2, -0.38 + R() * 0.8, 0.04 + R() * 0.06, 0.0005 + R() * 0.0004, R() * 6.28, 1.3, 2, 0.6); // Feinwurzeln
          return fertig(m);
        }

        // ---------- Vorlagen (eine Gestalt, viele Instanzen) ----------
        function haarVorlage() { // Band entlang +y, Krümmung in −z (Matrix-Z skaliert die Krümmung je Haar)
          const S = 4, p = [], uv = [], n = [], tg = [], i = [];
          for (let k = 0; k <= S; k++) {
            const y = k / S, w = 0.5 * (1 - 0.85 * y), z = -y * y;
            p.push(-w, y, z, w, y, z); uv.push(0, y, 1, y); n.push(0, 2 * y * 0.3, 1, 0, 2 * y * 0.3, 1); tg.push(0, 1, -2 * y, 1, 0, 1, -2 * y, 1);
            if (k < S) { const a = k * 2; i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
          }
          return { position: new Float32Array(p), uv: new Float32Array(uv), normal: new Float32Array(n), tangent: new Float32Array(tg), index: new Uint32Array(i) };
        }
        // Auflösung nach dem Bild: lpx = Länge der größten Instanz in Pixeln, ein Knoten je 2 px des Umrisses (Kantenziel der
        // adaptiven Tessellierung; Karis 2021, Nanite: ≈ 1 Dreieck je Pixel) — voll erst, wo das Ding so groß im Bild steht
        const knoten = (lpx, voll, min) => Math.max(min, Math.min(voll, Math.ceil(lpx / 2)));
        function eiVorlage(lpx = Infinity) { const m = netz(); ellipsoid(m, [0, 0, 0], [0, 0.5, 0], [0.5, 0, 0], [0, 0, 0.5], knoten(lpx, 8, 2), knoten(lpx * 0.8, 8, 3), 0, 0); return fertig(m); }
        function madenVorlage(lpx = Infinity) { // Made: Kopf spitz (vorn, +y), hinten stumpf, 12 Segmente mit Wülsten
          const m = netz(), nA = knoten(lpx, 36, 2), wulst = nA >= 24 ? 0.06 : 0; // 12 Wülste brauchen 2 Knoten je Segment
          gitter(m, nA, knoten(lpx * 0.63, 10, 3), true, (a, b) => {
            const y = a - 0.5, seg = wulst * Math.max(0, Math.cos(a * Math.PI * 24)) ** 4;
            const r = 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, a * 0.95 + 0.04)), 0.45) * (1 - 0.55 * glatt(0.55, 1, a)) * (1 + seg);
            const w = b * Math.PI * 2;
            punkt(m, [Math.cos(w) * r, y, Math.sin(w) * r * 0.9], [Math.cos(w), 0, Math.sin(w)], a, 0, [0, 1, 0], 0, a, b);
          });
          return fertig(m);
        }
        function fliegenVorlage(lpx = Infinity) { // in mm, x vorn, z oben; Füße bei z = 0; voll ab 60 px Länge, Beine ab 16, Borsten ab 40
          const m = netz(), f = Math.min(1, lpx / 60), kn = (n) => Math.max(3, Math.ceil(n * f));
          ellipsoid(m, [-1.9, 0, 1.55], [2.7, 0, 0], [0, 2.05, 0], [0, 0, 1.35], kn(14), kn(18), 0, 0);    // Hinterleib
          ellipsoid(m, [1.4, 0, 1.75], [1.9, 0, 0], [0, 1.6, 0], [0, 0, 1.45], kn(14), kn(18), 0, 0);     // Thorax
          ellipsoid(m, [3.55, 0, 1.75], [0.95, 0, 0], [0, 1.95, 0], [0, 0, 1.45], kn(10), kn(16), 0, 0);  // Kopf
          for (const s of [1, -1]) ellipsoid(m, [3.75, s * 1.05, 1.95], [0.75, 0, 0], [0, 0.85, 0], [0, 0, 1.2], kn(10), kn(14), 0, 1); // Komplexaugen
          if (lpx < 16) return fertig(m);
          for (const [x, y0, sp] of [[2.4, 0.6, 0.7], [1.3, 0.8, 0.1], [0.4, 0.7, -0.6]]) for (const s of [1, -1]) {
            const P = [[x, s * y0, 0.9], [x + sp * 0.8, s * (y0 + 1.6), 1.7], [x + sp * 1.6, s * (y0 + 2.6), 0.6], [x + sp * 2.1, s * (y0 + 3.0), 0.02]];
            rohr(m, P, [0.2, 0.17, 0.12, 0.09], 10, 6, () => ({ ton: 0, stoff: 2, lang: 0 }));
          }
          if (lpx < 40) return fertig(m);
          const R = zufall(77);
          for (let k = 0; k < 26; k++) { // Makrochaeten auf Thorax-Rücken
            const x = 0.2 + R() * 2.4, y = (R() - 0.5) * 2.4, z = 1.75 + 1.45 * Math.sqrt(Math.max(0, 1 - ((x - 1.4) / 1.9) ** 2 - (y / 1.6) ** 2)) - 0.05;
            rohr(m, [[x, y, z], [x - 0.5, y * 1.15, z + 0.45], [x - 1.1, y * 1.25, z + 0.55]], [0.06, 0.04, 0.01], 3, 4, () => ({ ton: 0, stoff: 2, lang: 0 }));
          }
          return fertig(m);
        }
        function fluegelVorlage() { // zwei Flügel in Ruhe über dem Hinterleib, uv für Adern
          const p = [], uv = [], n = [], i = [];
          for (const s of [1, -1]) {
            const b0 = p.length / 3, A = 12, B = 6, ang = s * 0.32;
            const dx = -Math.cos(ang), dy = Math.sin(-ang) * -1, wx = Math.sin(ang) * s, wy = Math.cos(ang) * s;
            for (let a = 0; a <= A; a++) for (let b = 0; b <= B; b++) {
              const t = a / A, v = b / B, w = 2.5 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) ** 0.7;
              const l = 7.2 * t, ww = (v - 0.25) * w;
              p.push(1.6 + dx * l + wx * ww, s * 0.5 + dy * l * s + wy * ww, 3.05 + 0.25 * t - 0.1 * v * v);
              uv.push(t, v); n.push(0, 0, 1);
            }
            for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const k = b0 + a * (B + 1) + b; i.push(k, k + B + 1, k + 1, k + 1, k + B + 1, k + B + 2); }
          }
          return { position: new Float32Array(p), uv: new Float32Array(uv), normal: new Float32Array(n), index: new Uint32Array(i) };
        }
        function kruemelVorlage(saat) { // Ikosaeder, einmal geteilt, rau verformt
          const t = (1 + Math.sqrt(5)) / 2;
          let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
          let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
          const cache = new Map(), mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!cache.has(k)) { V.push(norm([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2, (V[a][2] + V[b][2]) / 2])); cache.set(k, V.length - 1); } return cache.get(k); };
          const F2 = []; for (const [a, b, c] of F) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); F2.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
          const m = netz();
          for (const v of V) { const r = 1 + 0.45 * rausch3(v[0] * 1.9, v[1] * 1.9, v[2] * 1.9, saat + 5) + 0.18 * rausch3(v[0] * 4.5, v[1] * 4.5, v[2] * 4.5, saat + 6); punkt(m, mal(v, Math.max(0.35, r)), v, 0, 0, v, 0, 0, 0); }
          for (const f of F2) m.i.push(...f);
          return fertig(m);
        }

        // DIE HAARDICHTE AUS DER WÄRME DES ORTS (der Eingang haarDichte der Welt): Winterfell trägt Unterwolle, Sommerfell nur Borsten
        // (Meyer et al. 1982, Suiden: Borsten 10–30/cm², mit Unterwolle bis 160/cm²) — das Band PARAMETER haarDichte über 0–20 °C.
        function haarDichteWaerme(T0) {
          const b = PARAMETER.find((x) => x.name === 'haarDichte').bereich;
          return b[0] + (b[1] - b[0]) * (1 - glatt(0, 20, T0));
        }
        // DER LEIB FÜR DIE WELT (der Stempel am Leichnam, stamm `_tickLeichname`): derive + baueLeib des Gesetzbuchs, dazu die Farbe je
        // Ecke auf der CPU — dieselbe wie leibStoff des Studios (Melanin entlang des Fell-Tons × 0,7, Sulfhämoglobin im Bauch, Venen,
        // Nachdunkeln: kadaverFarbe mit d.gruen · d.marmor · d.dunkel), die Stoff-Klassen 1–5 in ihren Tönen. Boden, Krümel, Streu
        // trägt in der Welt der Boden des Orts; Eier, Maden, Fliegen liegen unter einem Pixel. → { d, leib, farbe }
        const STOFF_TON = [null, [0.075, 0.062, 0.055], [0.035, 0.028, 0.027], [0.3, 0.25, 0.23], [0.018, 0.014, 0.012], [0.03, 0.024, 0.022], null];
        // Das Fell des Toten ist das Fell des Lebenden (baueLeib farbe: fellFarbe des lebenden Tiers am Strahl, gattungLeib fell);
        // Totenflecke und Verfärbung legt kadaverFarbe darüber (Payne 1965: das Fell bleibt bis zur Trockenstufe in seiner Farbe)
        function weltLeib(w, naehe) {
          const d = derive(kadaverParameter(w));
          const leib = baueLeib(d, klemm(naehe / 1000, 0.04, 1.5));
          const n = leib.position.length / 3, farbe = new Float32Array(n * 3), c = [0, 0, 0], aus = [0, 0, 0];
          for (let i = 0; i < n; i++) {
            const st = STOFF_TON[Math.round(leib.stoff[i])];
            if (st) { farbe[i * 3] = st[0]; farbe[i * 3 + 1] = st[1]; farbe[i * 3 + 2] = st[2]; continue; }
            for (let k = 0; k < 3; k++) c[k] = leib.farbe[i * 3 + k];
            const u = leib.uv[i * 2], v = leib.uv[i * 2 + 1], du = (u - 0.4) / 0.2;
            kadaverFarbe(d, glatt(0.45, 0.85, v) * Math.exp(-du * du), _kadaverVene(u * 4, v * 2.6, u * 2.6), c, aus);
            farbe[i * 3] = aus[0]; farbe[i * 3 + 1] = aus[1]; farbe[i * 3 + 2] = aus[2];
          }
          return { d, leib, farbe };
        }
        // nurWerk (VERTRAG: die Welt ruft build(p, naehe, true)): nur die Schichten des Werks — Boden, Krümel und Streu trägt in der Welt
        // der Boden des Orts; der Boden der Bühne kostet bei Nähe 1050 px 2,29 s von 2,80 s des Baus (artifacts/entwurf/zerfall/index.html:760)
        function build(p, naehe = 1000, nurWerk = false) {
          const d = derive(p);
          const q = klemm(naehe / 1000, 0.04, 1.5);
          const R = zufall(p.saat);
          // DAS BAND DES WERKS: der Leichnam zeichnet nie mehr Dreiecke als 1,22 × das lebende Tier derselben Gattung (LEBEND_DREIECKE);
          // der Leib trägt höchstens die Hälfte, das Fell den Rest — der Haar-Deckel schneidet die Instanzen, die Breite hält die Deckung
          const band = WERK_BAND * LEBEND_DREIECKE;
          let leib = baueLeib(d, q);
          // die Dreiecke des Leibs wachsen nicht mit q² (Ringe und Läufe tragen einen Boden): die Wurzel wird bis zu dreimal nachgezogen,
          // bis er in seiner Hälfte liegt — vorher ein Schritt, der Frischling trug bei 2000 px 57 590 statt 34 276 und das Fell fiel auf 0
          let qL = q;
          for (let i = 0; i < 3 && leib.dreiecke > 0.5 * band; i++) leib = baueLeib(d, (qL *= Math.sqrt((0.5 * band) / leib.dreiecke) * 0.95));
          let eier = baueEier(d, q, R);
          let maden = baueMaden(d, q, R);
          const fliegen = baueFliegen(d, q, R);
          const boden = nurWerk ? null : baueBoden(d, q);
          const kruemel = nurWerk ? null : baueKruemel(d, q, R);
          const streu = nurWerk ? null : baueStreu(d, q, R);
          const px = (1000 * q) / d.L, madeL = maden.laengen.reduce((a, l) => Math.max(a, l), 0);
          const lpx = { ei: 0.0014 * eier.s * px, made: madeL * px, fliege: 0.0101 * px }, mit = (v, l) => Object.assign(v, { lpx: l });
          const vorlagen = { haar: haarVorlage(), ei: mit(eiVorlage(lpx.ei), lpx.ei), made: mit(madenVorlage(lpx.made), lpx.made), fliege: mit(fliegenVorlage(lpx.fliege), lpx.fliege), fluegel: fluegelVorlage(), kruemel: nurWerk ? null : kruemelVorlage(p.saat) };
          // die Dreiecke, die das Werk zeichnet: Leib + je Instanz ihre Vorlage (das Haar 8) — der Nerv der Auflösung liest sie
          const nI = (s) => (s && s.n) || 0, vt = (v) => v.index.length / 3;
          // die Insekten tragen bis 3/5 des Rests über dem Leib, Eier und Maden nach ihrem Bedarf; das Fell nimmt, was bleibt (es liegt
          // bis 220 Grad-Tage auf dem Leib, Payne 1965, und fällt nie für die Maden aus dem Bild). Reicht der Anteil nicht,
          // fällt zuerst die Auflösung jeder Vorlage auf ihren Boden (die Deckung der Masse schlägt den Umriss des Einzelnen, Cook 2007),
          // dann die Zahl
          const rest = band - leib.dreiecke - nI(fliegen) * vt(vorlagen.fliege), bed = () => nI(eier) * vt(vorlagen.ei) + nI(maden) * vt(vorlagen.made);
          // 2/5 ist das Verhältnis des Entwurfs (Fell 1,09 M : Eier 0,71 M Dreiecke = 0,61 : 0,39) — vorher 3/5
          const ANTEIL_INSEKTEN = 0.4;
          if (bed() > ANTEIL_INSEKTEN * rest) { vorlagen.ei = mit(eiVorlage(0), lpx.ei); vorlagen.made = mit(madenVorlage(0), lpx.made); }
          const anteilI = Math.min(1, (ANTEIL_INSEKTEN * rest) / Math.max(1, bed()));
          eier = deckeln(eier, anteilI);
          maden = deckeln(maden, anteilI);
          const haare = baueHaare(d, leib, q, R, (rest - nI(eier) * vt(vorlagen.ei) - nI(maden) * vt(vorlagen.made)) / 8);
          vorlagen.werk = { dreiecke: leib.dreiecke + haare.n * 8 + nI(eier) * vt(vorlagen.ei) + nI(maden) * vt(vorlagen.made) + nI(fliegen) * vt(vorlagen.fliege), band };
          return { d, q, schichten: { boden, kruemel, streu, leib, haare, eier, maden, fliegen }, vorlagen };
        }
        // das lebende Reh der Bühne (Ofen der Welt, Stufe 0, Studio tetrapoda 15.12.) zeichnet 56 191 Dreiecke in 13 Netzen; der
        // Leichnam derselben Gattung darf 22 % mehr tragen (das Band des Koordinators: Haut + Fell + Insekten über dem lebenden Leib)
        const LEBEND_DREIECKE = 56191, WERK_BAND = 1.22;
        // DER NERV DER AUFLÖSUNG: eine Vorlage trägt nie mehr Dreiecke, als ihre größte Instanz Pixel deckt (lpx², Karis 2021, Nanite:
        // ≈ 1 Dreieck je Pixel), über dem Boden ihrer kleinsten Form — ein Grund bei Bruch, sonst null; die Böden rechnet er einmal
        let vorlageBoden = null;
        function vorlageHaelt(vorlagen) {
          if (!vorlageBoden) vorlageBoden = { ei: eiVorlage(0).index.length / 3, made: madenVorlage(0).index.length / 3, fliege: fliegenVorlage(0).index.length / 3 };
          // und das ganze Werk bleibt im Band 1,22 × lebendes Tier (WERK_BAND · LEBEND_DREIECKE)
          const w = vorlagen && vorlagen.werk;
          if (!w || !(w.dreiecke >= 0)) return 'Werk ohne Dreieck-Zahl';
          if (w.dreiecke > w.band) return 'Werk ' + w.dreiecke + ' Dreiecke > Band ' + Math.round(w.band) + ' (' + WERK_BAND + ' × lebendes Tier ' + LEBEND_DREIECKE + ')';
          for (const k of ['ei', 'made', 'fliege']) {
            const v = vorlagen && vorlagen[k];
            if (!v || !(v.lpx >= 0)) return 'Vorlage ' + k + ' ohne Pixel-Länge';
            const tris = v.index.length / 3, soll = vorlageBoden[k] + v.lpx * v.lpx;
            if (tris > soll) return 'Vorlage ' + k + ' ' + tris + ' Dreiecke > ' + Math.round(soll) + ' bei ' + v.lpx.toFixed(1) + ' px';
          }
          return null;
        }

        function lehren(p) {
          const d = derive(p), B = build(p, 220), S = B.schichten, out = [];
          const pruef = (name, soll, ist, wahr) => out.push({ name, soll, ist, wahr: !!wahr });
          const V = S.leib.volumen, Vs = d.Vsoll / (1 + 0.0) ;
          pruef('Leibvolumen = 0.88·m/ρ (ρ 1050 kg/m³, Rumpf ohne Beine)', `${(Vs * 1e3).toFixed(2)} l ±12 %`, `${(V * 1e3).toFixed(2)} l`, d.blaeh > 0.02 || Math.abs(V / Vs - 1) < 0.12);
          const leibGrund = leibHaelt(gattungLeib(p.gattung));
          pruef('Leib der Gattung = lebendes Tier (Umriss-IoU, liegend)', '≥ 0,8', leibGrund || 'hält', !leibGrund);
          const kleidGrund = kleidHaelt(d);
          pruef('Jugendkleid: Melanin-Streifen hell : dunkel auf der Flanke (Briedermann 1990)', '≥ 6', kleidGrund || 'hält', !kleidGrund);
          // Mutante „Streifen als Faktor“ (der Bruch vor diesem Kopf): die Streifen als Faktor auf dem Fell des Alttiers — der Nerv MUSS feuern
          const kleidMutante = kleidHaelt({ ...d, streifen: 1 }, (fa, tn) => fa.map((c) => c * (0.45 + 1.1 * tn)));
          pruef('Nerv des Kleids feuert an der Mutante „Streifen als Faktor“', 'Grund', kleidMutante || 'still', !!kleidMutante);
          // Mutante „Ring des Alttiers“: 29 Punkte je Ring (Nähe 85 ohne Kleid-Boden) — das Netz verliert die Bänder, der Nerv MUSS feuern
          const ringMutante = kleidHaelt(d, null, Math.round(150 * 0.085) + 16);
          pruef('Nerv des Kleids feuert an der Mutante „Ring des Alttiers“', 'Grund', ringMutante || 'still', !!ringMutante);
          const walzeGrund = walzeHaelt(d);
          pruef('Frischling: Bauch-Umfang : Länge (Tucker u. a. 2022)', '0,91 … 1,13', walzeGrund || 'hält', !walzeGrund);
          // Mutante „Brett des Alttiers“: der Frischling auf dem Querschnitt des Keilers (vor diesem Kopf) — der Nerv MUSS feuern
          const walzeMutante = walzeHaelt({ ...d, profil: gattungLeib(p.gattung).profil });
          pruef('Nerv der Walze feuert an der Mutante „Brett des Alttiers“', 'Grund', walzeMutante || 'still', !!walzeMutante);
          const L100 = derive({ ...p, gattung: 'wildschwein', masse: 100 }).L;
          pruef('Allometrie: Kopf-Rumpf-Länge Keiler 100 kg', '0.9–1.8 m (Briedermann 1990)', `${L100.toFixed(2)} m`, L100 >= 0.9 && L100 <= 1.8);
          pruef('Henssge: Kern hat Umgebungstemperatur erreicht', `|T_kern − T| < 0.5 °C nach ${p.stunden} h`, `${(d.kernTemp - p.temperatur).toFixed(2)} °C`, p.stunden < 20 || Math.abs(d.kernTemp - p.temperatur) < 0.5);
          const schlupf25 = SCHLUPF_GS / (25 - T_MIN_FLIEGE);
          pruef('Lucilia-Ei schlüpft bei 25 °C', '14–22 h (Grassberger & Reiter 2001: ≈0.7 d)', `${schlupf25.toFixed(1)} h`, schlupf25 >= 14 && schlupf25 <= 22);
          const ersteGS = d.gelege.length ? Math.max(...d.gelege.map((g) => g.gs)) : 0;
          pruef('Erste Larven genau dann, wenn das älteste Gelege 270 °C·h erreicht', 'geschlüpft > 0 ⇔ max GS ≥ 270', `max GS ${ersteGS.toFixed(0)}, geschlüpft ${S.eier.geschlüpft}`, (ersteGS >= SCHLUPF_GS) === (S.eier.geschlüpft > 0 || S.eier.anteil < 0.05));
          // Potenzgesetz der Krümel aus dem gebauten Bestand zurückmessen
          const g = S.kruemel.groesse.slice().sort((a, b) => a - b), xs = [], ys = [];
          for (let i = 0; i < 12; i++) { const dd = g[0] * Math.pow(g[g.length - 1] / g[0] * 0.5, i / 11); const nn = g.length - lowerBound(g, dd); if (nn > 5) { xs.push(Math.log(dd)); ys.push(Math.log(nn)); } }
          const D = -steigung(xs, ys);
          pruef('Krümel: N(>d) ∝ d^−D zurückgemessen', `D = ${KRUEMEL_D} ± 0.3 (Perfect & Kay 1995)`, D.toFixed(2), Math.abs(D - KRUEMEL_D) < 0.3);
          pruef('Fell deckt die Haut (Σ Breite·Länge / Fläche)', '≥ 0.8', S.haare.deckung.toFixed(2), S.haare.deckung >= 0.8 || d.fellVerlust > 0.3);
          pruef('Blähung bei 110 Grad-Tagen: Bauchradius', '+30 … +45 % (Payne 1965: Volumen bis ~2×)', `+${(100 * 0.42 * glatt(25, 100, 110) * (1 - glatt(115, 175, 110))).toFixed(0)} %`, (() => { const b = 0.42 * glatt(25, 100, 110) * (1 - glatt(115, 175, 110)); return b >= 0.3 && b <= 0.45; })());
          pruef('Fliegen am frischen Kadaver (Tag, 17 °C, 2.4 kg)', '3–15', String(d.fliegenZahl), d.akt < 0.05 || (d.fliegenZahl >= 3 && d.fliegenZahl <= 15) || d.ADD > 300);
          pruef('Dreiecke folgen den Pixeln: Leib bei naehe 1000 / 250', '> 6×', (baueLeib(d, 1).dreiecke / baueLeib(d, 0.25).dreiecke).toFixed(1) + '×', baueLeib(d, 1).dreiecke / baueLeib(d, 0.25).dreiecke > 6);
          return { wahr: out.filter((x) => x.wahr).length, von: out.length, liste: out };
        }
        function lowerBound(a, x) { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < x) lo = m + 1; else hi = m; } return lo; }
        function steigung(x, y) { const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let s = 0, t = 0; for (let i = 0; i < n; i++) { s += (x[i] - mx) * (y[i] - my); t += (x[i] - mx) ** 2; } return s / t; }

        // ---------- zeichne(bau, T): das Werk aus dem Bau, die fünfte Funktion des Vertrags (1:1 aus artifacts/entwurf/zerfall/index.html:808) ----------
        // T trägt THREE und die TSL-Knoten (T = { THREE, ...tsl }) — der Kern bleibt in node lauffähig, Bühne und Welt rufen DIESELBE Funktion.
        // Zurück: gruppe (Boden, Krümel, Streu und das Werk), werk (userData.werk: Kadaver, Fell, Eier, Maden, Fliegen), U (die Werte des Toten,
        // userData.zerfall jedes Netzes — wer sie ändert, ändert das nächste Bild). Die Töne der Verwesung liest sie aus _KADAVER_TON
        // (Clark et al. 1997, Sulfhämoglobin), denselben Zahlen wie kadaverFarbe.
        // DER STOFF JE ART (A143b, Satz 8): jede der neun Arten (leib · haar · boden · kruemel · streu · ei · made · fliege · fluegel) ist EIN
        // Gedächtnis je THREE mit Namen „zerfall:<art>“ — was den Toten vom Toten scheidet, reist am Netz (userData.zerfall, je Objekt gelesen)
        // und an der Geometrie (Fellfarbe, Krümelton, leere Hülle je Instanz); vorher baute jeder Leichnam seine eigenen neun Stoffe.
        const _ZERFALL_STOFFE = new WeakMap(); // THREE → die neun Stoffe der Arten (Gedächtnis, Schlüssel = THREE + der Text dieses Kerns)
        function zeichne(bau, T) {
          const { THREE, attribute, reference, float, vec2, vec3, mix, smoothstep, saturate, abs, max, pow, exp, dot, positionWorld, normalWorld, uv,
            mx_noise_float, mx_fractal_noise_float, oneMinus } = T;
          const d = bau.d, S = bau.schichten, V = bau.vorlagen, KT = _KADAVER_TON;
          const W = {
            gruen: d.gruen, marmor: d.marmor, dunkel: d.dunkel, insel: d.insel,
            inselR: 0.02 + 0.12 * d.insel * Math.sqrt(d.p.masse / 2.4),
            knochenKopf: d.knochenKopf, knochenRumpf: d.knochenRumpf,
          };
          const r = (k) => reference('userData.zerfall.' + k, 'float');
          const sonne = new THREE.Vector3(-2.2, 1.25, 0.55).normalize();
          const U = {
            gruen: r('gruen'), marmor: r('marmor'), dunkel: r('dunkel'), insel: r('insel'), inselR: r('inselR'),
            knochenKopf: r('knochenKopf'), knochenRumpf: r('knochenRumpf'),
            sonneRichtung: vec3(sonne.x, sonne.y, sonne.z), sonneStaerke: float(7.5),
          };
          // Gesetz: Verwesungsfarbe — Sulfhämoglobin färbt den Bauch grün, Marmorierung entlang der Venen, dann Nachdunkeln
          function verwesung(farbe, luv) {
            const du = luv.x.sub(0.4).div(0.2); // kein pow() mit negativer Basis: in WGSL NaN
            const bauch = smoothstep(0.45, 0.85, luv.y).mul(exp(du.mul(du).negate()));
            const gruenTon = vec3(...KT.gruen);
            const venen = smoothstep(0.42, 0.5, abs(mx_noise_float(vec3(luv.mul(vec2(40.0, 26.0)), 1.3)))).oneMinus();
            let c = mix(farbe, gruenTon, U.gruen.mul(bauch).mul(0.7));
            c = mix(c, vec3(...KT.marmor), U.marmor.mul(venen).mul(0.5));
            c = mix(c, c.mul(vec3(...KT.dunkel)), U.dunkel);
            // Knochen frei (Megyesi et al. 2005): der Schädel vorn, die Rippen als helle Streifen der oberen Flanke (13 Paare über u 0,42–0,66)
            const rippe = smoothstep(0.6, 0.85, abs(luv.x.mul(170.0).sin())).mul(smoothstep(0.42, 0.46, luv.x)).mul(oneMinus(smoothstep(0.62, 0.66, luv.x))).mul(oneMinus(smoothstep(0.5, 0.62, luv.y)));
            const knochen = saturate(smoothstep(0.8, 0.86, luv.x).mul(U.knochenKopf).add(rippe.mul(U.knochenRumpf).mul(2.0)));
            return mix(c, vec3(0.6, 0.55, 0.46), knochen);
          }
          // Gesetz: Licht durch dünnen Knorpel (Ohr) — Rückstreuung, gerötet durch Hämoglobin
          function durchscheinen(n) {
            const hinter = saturate(dot(n, U.sonneRichtung).negate().add(0.25));
            return vec3(0.85, 0.32, 0.18).mul(hinter).mul(U.sonneStaerke).mul(0.03);
          }
          function leibStoff() {
            // die Haut trägt das Fell des lebenden Tiers (baueLeib farbe aus fellAm, linear) — der Melanin-Grat des Toten fiel
            const farbe = attribute('farbe', 'vec3'), stoff = attribute('stoff', 'float'), luv = attribute('luv', 'vec2'), ao = attribute('ao', 'float');
            const m = new THREE.MeshPhysicalNodeMaterial();
            const haut = verwesung(farbe, luv);
            const s = stoff;
            // die Stoff-Klasse interpoliert im Dreieck: zwischen Fell (0) und Auge (4) oder Maulspalte (5) lief sie durch den hellen
            // Knorpel (3) und legte einen weißen Saum um jedes Merkmal (Auge, Maul) — der Knorpel gilt nur, wo die Ecke ihn selbst trägt (|s − 3| < 0,05)
            const k3 = s.sub(3).abs().lessThan(0.05);
            m.colorNode = s.lessThan(0.5).select(haut, k3.select(vec3(0.3, 0.25, 0.23), s.lessThan(1.5).select(vec3(0.075, 0.062, 0.055), s.lessThan(2.5).select(vec3(0.035, 0.028, 0.027),
              s.lessThan(4.5).select(vec3(0.018, 0.014, 0.012), s.lessThan(5.5).select(vec3(0.03, 0.024, 0.022), haut))))));
            // die Rauheit ebenso nur an der eigenen Ecke: der Saum zwischen Fell und Maulspalte lief durch das spiegelnde Auge (0,12) und
            // warf den Himmel als hellen Streifen mit Zähnen; im Tod trocknen Nase und Lippe, die Hornhaut trübt binnen Stunden (≈ 2 h offen)
            m.roughnessNode = s.lessThan(0.5).select(float(0.92), s.sub(4).abs().lessThan(0.1).select(float(0.35), float(0.58)));
            // Fell ist kein Lack: der Schaft streut fast alles diffus, die Spiegelung R trägt wenige Prozent (Marschner et al. 2003),
            // das Haarkleid unter flachem Licht ein Samt-Glanz (Estevez & Kulla 2017, sheen roughness ≈ 0,5) — vorher glänzte die Haut
            // mit der vollen Spiegelung F0 0,04 wie Kunststoff; der Strich (Haarlänge ≈ 12 mm längs u, ≈ 3 mm quer) bricht die glatte Fläche
            const fell = s.lessThan(0.5).select(float(1), float(0));
            const strich = mx_noise_float(vec3(luv.x.mul(45.0), luv.y.mul(330.0), 0.7)).mul(0.16).add(mx_noise_float(vec3(luv.x.mul(9.0), luv.y.mul(60.0), 2.1)).mul(0.08));
            m.colorNode = mix(m.colorNode, m.colorNode.mul(float(1).add(strich)), fell);
            m.specularIntensityNode = mix(float(1), float(0.25), fell);
            m.sheenNode = haut.mul(fell).mul(0.9);
            m.sheenRoughnessNode = float(0.5);
            m.aoNode = ao;
            // Maske statt select: ein Fn-Ergebnis im select-Zweig färbte die ganze Haut schwarz
            const knorpel = smoothstep(2.95, 3.0, s).mul(oneMinus(smoothstep(3.0, 3.05, s))).add(smoothstep(5.5, 5.6, s));
            m.emissiveNode = durchscheinen(normalWorld).mul(knorpel);
            return m;
          }
          // Gesetz: Haarglanz — anisotrope Spiegelung längs des Schafts (Kajiya-Kay über GGX-Anisotropie), Wurzel verdeckt, Spitzen ausgebleicht
          function haarStoff() {
            const farbe = attribute('haarFarbe', 'vec3');
            const m = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide });
            const v = uv().y;
            m.colorNode = verwesung(farbe.mul(mix(float(0.85), float(1.25), smoothstep(0.45, 1.0, v))), vec2(0.4, 0.3));
            // pigmentiertes Fell glänzt matt: der Glanzlappen R trägt wenige Prozent (Marschner et al. 2003), sonst leuchtet jeder Schaft weiß
            m.roughness = 0.72; m.anisotropy = 0.5; m.metalness = 0.0; m.specularIntensity = 0.25;
            // derselbe Samt wie die Haut darunter (Estevez & Kulla 2017): ohne ihn stand jeder Schaft dunkler als die Haut — ein Punkt
            m.sheenNode = farbe.mul(0.9); m.sheenRoughness = 0.5;
            // die Wurzel liegt in der Haut gleicher Farbe: Verdeckung 0,6 statt 0,22 — sonst steht jeder Schaft als dunkler Punkt auf der Haut
            m.aoNode = mix(float(0.6), float(1.0), pow(v, 0.55));
            return m;
          }
          // Gesetz: Humus — Albedo aus Huminstoffen, Mineralkörner, Feuchte; die Zersetzungsinsel dunkelt und glänzt
          function bodenFarbe(abst, feinTon) {
            const p = positionWorld;
            const n1 = mx_noise_float(p.mul(31.0)), n2 = mx_noise_float(p.mul(230.0)), n3 = mx_noise_float(p.mul(1300.0));
            const humus = vec3(0.052, 0.042, 0.035);
            const trocken = smoothstep(0.1, 0.6, mx_fractal_noise_float(p.mul(14.0), 3, 2.0, 0.5)).mul(0.35);
            let c = humus.mul(float(0.8).add(n1.mul(0.2)).add(n2.mul(0.14)).add(n3.mul(0.1)).add(feinTon.mul(0.25)));
            c = mix(c, c.mul(vec3(1.7, 1.6, 1.5)), trocken);
            const korn = smoothstep(0.83, 0.9, mx_noise_float(p.mul(1700.0)).mul(0.5).add(0.5));
            c = mix(c, vec3(0.42, 0.38, 0.33), korn.mul(0.5));
            const insel = U.insel.mul(oneMinus(smoothstep(0.0, U.inselR, abst)));
            return mix(c, vec3(0.016, 0.012, 0.009), insel.mul(0.85));
          }
          function bodenStoff() {
            const m = new THREE.MeshStandardNodeMaterial();
            const abst = attribute('abst', 'float');
            m.colorNode = bodenFarbe(abst, float(0));
            const insel = U.insel.mul(oneMinus(smoothstep(0.0, U.inselR, abst)));
            m.roughnessNode = mix(float(0.88).sub(mx_noise_float(positionWorld.mul(300.0)).mul(0.08)), float(0.32), insel);
            m.aoNode = attribute('ao', 'float');
            return m;
          }
          function kruemelStoff() {
            const ton = attribute('kruemelTon', 'float');
            const ao = attribute('kruemelAo', 'float');
            const m = new THREE.MeshStandardNodeMaterial();
            const mineral = smoothstep(0.985, 0.995, ton);
            m.colorNode = mix(bodenFarbe(float(1), ton.sub(0.5)).mul(1.08), vec3(0.24, 0.21, 0.18), mineral);
            m.roughnessNode = mix(float(0.9), float(0.45), mineral);
            m.aoNode = ao.mul(mix(float(0.55), float(1.0), saturate(normalWorld.y.add(0.4))));
            return m;
          }
          function streuStoff() {
            const m = new THREE.MeshStandardNodeMaterial();
            const s = attribute('stoff', 'float'), t = attribute('ton', 'float'), fasern = mx_noise_float(positionWorld.mul(vec3(400, 60, 400)));
            m.colorNode = s.lessThan(0.5).select(vec3(0.075, 0.055, 0.04).mul(float(0.8).add(fasern.mul(0.3))),
              s.lessThan(1.5).select(vec3(0.52, 0.44, 0.29).mul(float(0.85).add(fasern.mul(0.2))),
                s.lessThan(2.5).select(vec3(0.17, 0.12, 0.08), vec3(0.13, 0.075, 0.04).mul(t.add(0.6)))));
            m.roughness = 0.8;
            return m;
          }
          // Gesetz: Chorion — Eihülle cremeweiß, leere Hüllen nach dem Schlupf glasig-weiß und kollabiert
          function eiStoff() {
            const leer = attribute('eiLeer', 'float');
            const m = new THREE.MeshPhysicalNodeMaterial();
            m.colorNode = mix(vec3(0.5, 0.44, 0.31), vec3(0.7, 0.68, 0.62), leer);
            m.roughness = 0.38;
            return m;
          }
          function madenStoff() {
            const m = new THREE.MeshPhysicalNodeMaterial();
            m.colorNode = vec3(0.86, 0.8, 0.67).mul(float(0.92).add(smoothstep(0.85, 1.0, uv().x).mul(-0.6)));
            m.roughness = 0.3; m.clearcoat = 0.6; m.clearcoatRoughness = 0.2;
            return m;
          }
          // Gesetz: Strukturfarbe — Dünnschicht-Interferenz der Kutikula (Calliphoridae: metallisch grün/blau)
          function fliegenStoff() {
            const s = attribute('stoff', 'float');
            const m = new THREE.MeshPhysicalNodeMaterial();
            m.colorNode = s.lessThan(0.5).select(vec3(0.05, 0.22, 0.16), s.lessThan(1.5).select(vec3(0.33, 0.06, 0.035), vec3(0.012, 0.011, 0.01)));
            m.metalnessNode = s.lessThan(0.5).select(float(0.85), float(0.05));
            m.roughnessNode = s.lessThan(0.5).select(float(0.26), s.lessThan(1.5).select(float(0.3), float(0.55)));
            m.iridescence = 1.0; m.iridescenceIOR = 1.55; m.iridescenceThicknessRange = [260, 520];
            return m;
          }
          // Gesetz: Flügelmembran — dünne Chitinhaut, Interferenzmuster (Shevtsova et al. 2011), Adern
          function fluegelStoff() {
            const m = new THREE.MeshPhysicalNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false });
            const t = uv().x, v = uv().y;
            const ader = max(max(smoothstep(0.035, 0.0, abs(v.sub(0.18).sub(t.mul(0.1)))), smoothstep(0.03, 0.0, abs(v.sub(0.45).sub(t.mul(0.05))))),
              max(smoothstep(0.03, 0.0, abs(v.sub(0.72).add(t.mul(0.1)))), smoothstep(0.03, 0.0, abs(t.sub(0.55).sub(v.mul(0.12))))));
            m.colorNode = mix(vec3(0.6, 0.6, 0.6), vec3(0.06, 0.05, 0.04), ader);
            m.opacityNode = mix(float(0.16), float(0.85), ader);
            m.roughness = 0.12; m.iridescence = 1.0; m.iridescenceIOR = 1.56; m.iridescenceThicknessRange = [150, 900];
            return m;
          }
          function geo(a, extra = {}) {
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.BufferAttribute(a.position, 3));
            if (a.normal) g.setAttribute('normal', new THREE.BufferAttribute(a.normal, 3));
            if (a.uv) g.setAttribute('uv', new THREE.BufferAttribute(a.uv, 2));
            if (a.tangent) g.setAttribute('tangent', new THREE.BufferAttribute(a.tangent, 4));
            for (const [k, [arr, n]] of Object.entries(extra)) g.setAttribute(k, new THREE.BufferAttribute(arr, n));
            g.setIndex(new THREE.BufferAttribute(a.index, 1));
            return g;
          }
          // je Instanz ein Wert an der Geometrie (InstancedBufferAttribute, Schritt je Instanz): der Stoff der Art liest ihn mit attribute()
          function instanzen(vorlage, mat, matrizen, n, schatten = true, jeInstanz = {}) {
            for (const [k, [arr, b]] of Object.entries(jeInstanz)) vorlage.setAttribute(k, new THREE.InstancedBufferAttribute(arr, b));
            const im = new THREE.InstancedMesh(vorlage, mat, Math.max(1, n));
            im.instanceMatrix = new THREE.InstancedBufferAttribute(n ? matrizen : new Float32Array(16), 16);
            im.count = n; im.frustumCulled = false; im.castShadow = schatten; im.receiveShadow = true;
            if (!n) im.visible = false;
            return im;
          }
          let M = _ZERFALL_STOFFE.get(THREE);
          if (!M) {
            M = { leib: leibStoff(), haar: haarStoff(), boden: bodenStoff(), kruemel: kruemelStoff(), streu: streuStoff(), ei: eiStoff(),
              made: madenStoff(), fliege: fliegenStoff(), fluegel: fluegelStoff() };
            for (const k in M) M[k].name = 'zerfall:' + k;
            _ZERFALL_STOFFE.set(THREE, M);
          }
          const g = new THREE.Group();
          if (S.boden) { // die Bühne nur, wenn der Bau sie trägt (build ohne nurWerk)
            const boden = new THREE.Mesh(geo(S.boden, { ao: [S.boden.ao, 1], abst: [S.boden.abst, 1] }), M.boden);
            boden.receiveShadow = true; boden.castShadow = true; g.add(boden);
            g.add(instanzen(geo(V.kruemel), M.kruemel, S.kruemel.matrizen, S.kruemel.n, true, { kruemelTon: [S.kruemel.ton, 1], kruemelAo: [S.kruemel.ao, 1] }));
            const st = new THREE.Mesh(geo(S.streu, { ton: [S.streu.ton, 1], stoff: [S.streu.stoff, 1] }), M.streu); st.castShadow = st.receiveShadow = true; g.add(st);
          }
          const leib = new THREE.Mesh(geo({ ...S.leib, uv: null }, { farbe: [S.leib.farbe, 3], stoff: [S.leib.stoff, 1], ao: [S.leib.ao, 1], luv: [S.leib.uv, 2] }), M.leib);
          // DAS WERK (userData.werk): der Kadaver mit Fell, Eiern, Maden und Fliegen ist das Motiv des Fotos; Boden, Krümel und Streu sind Bühne
          const tier = new THREE.Group(); tier.userData.werk = true; g.add(tier);
          leib.castShadow = leib.receiveShadow = true; tier.add(leib);
          tier.add(instanzen(geo(V.haar), M.haar, S.haare.matrizen, S.haare.n, false, { haarFarbe: [S.haare.farbe, 3] })); // Fell-Eigenschatten trägt die Wurzel-Verdeckung, nicht die Schattenkarte
          tier.add(instanzen(geo(V.ei), M.ei, S.eier.matrizen, S.eier.n, true, { eiLeer: [S.eier.leer, 1] }));
          tier.add(instanzen(geo(V.made), M.made, S.maden.matrizen, S.maden.n));
          tier.add(instanzen(geo(V.fliege, { stoff: [V.fliege.stoff, 1] }), M.fliege, S.fliegen.matrizen, S.fliegen.n));
          tier.add(instanzen(geo(V.fluegel), M.fluegel, S.fliegen.matrizen, S.fliegen.n, false));
          // jedes Netz trägt die Werte des Toten (der Stoff liest sie je Objekt) und sagt dem Abbau, dass der Stoff der Art bleibt
          g.traverse((o) => o.isMesh && ((o.userData.zerfall = W), (o.userData.sharedMat = true)));
          // die Sicht der Seite bleibt am Werk: aus ihr stellt die Welt das Auge auf den Toten (lebewesen.cjs leichnamPose liest ort − ziel und fov)
          g.userData.sicht = SICHT;
          return { gruppe: g, werk: tier, U: W };
        }
        // DIE SICHT DER SEITE (Meter, Grad): die Kamera, aus der der Entwurf sich zeigt — die Bühne stellt ihre Kamera daraus, die Welt ihr Auge
        const SICHT = { ort: [0.05, 0.66, 0.31], ziel: [0.01, 0.02, 0.01], fov: 27 };

        return { PARAMETER: PARAMETER, szene: szene, klemm: klemm, glatt: glatt, mischen: mischen, norm: norm, kreuz: kreuz, skalar: skalar, zufall: zufall, streu: streu, rausch3: rausch3, fbm3: fbm3, Z2: Z2, zellen2: zellen2, kurve: kurve, LAEUFE: LAEUFE, ORTE: ORTE, STUFEN: STUFEN, STUFEN_ADD: STUFEN_ADD, EI_JE_GELEGE: EI_JE_GELEGE, SCHLUPF_GS: SCHLUPF_GS, T_MIN_FLIEGE: T_MIN_FLIEGE, FRASS_ENDE_GS: FRASS_ENDE_GS, zerfallStufe: zerfallStufe, stufeHaelt: stufeHaelt, GATTUNG_LEIB: GATTUNG_LEIB, gattungLeib: gattungLeib, lebenderLeib: lebenderLeib, leibHaelt: leibHaelt, leibDeckung: leibDeckung, WELT_EINGANG: WELT_EINGANG, kadaverParameter: kadaverParameter, derive: derive, QF: QF, querFaktor: querFaktor, QS: QS, quer: quer, MK: MK, merkmal: merkmal, leibPunkt: leibPunkt, _A: _A, flaeche: flaeche, beinKette: beinKette, fellTon: fellTon, netz: netz, punkt: punkt, gitter: gitter, crPunkt: crPunkt, rohr: rohr, ellipsoid: ellipsoid, fertig: fertig, matrix: matrix, mal: mal, baueLeib: baueLeib, baueHaare: baueHaare, eiOrt: eiOrt, baueEier: baueEier, baueMaden: baueMaden, baueFliegen: baueFliegen, segAbst: segAbst, leibAbstand: leibAbstand, bodenHoehe: bodenHoehe, baueBoden: baueBoden, KRUEMEL_D: KRUEMEL_D, baueKruemel: baueKruemel, baueStreu: baueStreu, haarVorlage: haarVorlage, eiVorlage: eiVorlage, madenVorlage: madenVorlage, fliegenVorlage: fliegenVorlage, fluegelVorlage: fluegelVorlage, kruemelVorlage: kruemelVorlage, haarDichteWaerme: haarDichteWaerme, weltLeib: weltLeib, build: build, vorlageHaelt: vorlageHaelt, lehren: lehren, lowerBound: lowerBound, steigung: steigung, zeichne: zeichne, SICHT: SICHT };
    })();

    // ── Der Namensraum (Vertrag v1.1 §7 + §8 MESHFREI) ──
    root.__tetrapodaCore = {
        VERSION: VERSION,
        ARCHETYPES: ARCHETYPES,
        buildSkeleton: buildSkeleton,
        deriveTierParams: deriveTierParams,
        cpgStep: cpgStep,
        bauTier: bauTier,
        MASSSTAB: MASSSTAB,
        BISS: BISS,
        KAMPF: KAMPF,
        ART_GESTALT: ART_GESTALT,
        artGestalt: artGestalt,
        tierAuge: tierAuge,
        fellFarbe: fellFarbe,
        ANATOMIE_SOLL: ANATOMIE_SOLL,
        GANG_GESETZ: GANG_GESETZ,
        GANG_FOLGE: GANG_FOLGE,
        gangBand: gangBand,
        gangArt: gangArt,
        gangSchritt: gangSchritt,
        gangFuss: gangFuss,
        gangBecken: gangBecken,
        gangReich: gangReich,
        gangPhaseHaelt: gangPhaseHaelt,
        gangSatz: gangSatz,
        gangSatzFroude: gangSatzFroude,
        gangSatzFuss: gangSatzFuss,
        gangFussfall: gangFussfall,
        gangSatzPhase: gangSatzPhase,
        gangSatzGewicht: gangSatzGewicht,
        FUSS_HALT: FUSS_HALT,
        fussHaelt: fussHaelt,
        strouhal: strouhal,
        ST_BAND: ST_BAND,
        ST_NERV: ST_NERV,
        stImBand: stImBand,
        SCHLAG_ZEUGE: SCHLAG_ZEUGE,
        schlagZeuge: schlagZeuge,
        schlagZeugeProbe: schlagZeugeProbe,
        schlagZeugeSt: schlagZeugeSt,
        schwarmSchlag: schwarmSchlag,
        vogelSchlag: vogelSchlag,
        fluegelTaktHz: fluegelTaktHz,
        FUSS_GLEIT_MAX: FUSS_GLEIT_MAX,
        lageTempo: lageTempo,
        gangWahl: gangWahl,
        tierBeinMass: tierBeinMass,
        tierPose: tierPose,
        tierFussHalten: tierFussHalten,
        HALTUNG_GESETZ: HALTUNG_GESETZ,
        haltungFolge: haltungFolge,
        zugTempo: zugTempo,
        verhaltenHash: verhaltenHash,
        verhaltenWahl: verhaltenWahl,
        STEUER_GESETZ: STEUER_GESETZ,
        tempoEinheit: tempoEinheit,
        sprintTempo: sprintTempo,
        steuerSchritt: steuerSchritt,
        ankunftTempo: ankunftTempo,
        UMWEG_GESETZ: UMWEG_GESETZ,
        umwegSeite: umwegSeite,
        ZIEL_GESETZ: ZIEL_GESETZ,
        zielNaehe: zielNaehe,
        zielWahl: zielWahl,
        wegBaum: wegBaum,
        wegLaengen: wegLaengen,
        wegTeile: wegTeile,
        wegKette: wegKette,
        zielWunsch: zielWunsch,
        VERBAND_GESETZ: VERBAND_GESETZ,
        verbandZug: verbandZug,
        rudelPlatz: rudelPlatz,
        temperamentDerGattung: temperamentDerGattung,
        kostDerGattung: kostDerGattung,
        FURCHT_GESETZ: FURCHT_GESETZ,
        bedrohung: bedrohung,
        furchtErinnert: furchtErinnert,
        furchtOrt: furchtOrt,
        fluchtRadius: fluchtRadius,
        auraReichM: auraReichM,
        fluchtDistanz: fluchtDistanz,
        JAGD_GESETZ: JAGD_GESETZ,
        wundTempo: wundTempo,
        jagdDauerS: jagdDauerS,
        LEBENSRAUM_GESETZ: LEBENSRAUM_GESETZ,
        bodenKlasse: bodenKlasse,
        bodenKlasseAm: bodenKlasseAm,
        lebensraum: lebensraum,
        lebensraumFrei: lebensraumFrei,
        lebensraumAm: lebensraumAm,
        ortFeld: ortFeld,
        inOrtFeld: inOrtFeld,
        HEIM_GESETZ: HEIM_GESETZ,
        heimOrt: heimOrt,
        HERDE_GESETZ: HERDE_GESETZ,
        offenheit: offenheit,
        herdeSpanne: herdeSpanne,
        herdeKopf: herdeKopf,
        STOERUNG_GESETZ: STOERUNG_GESETZ,
        stoerung: stoerung,
        lebensraumWahl: lebensraumWahl,
        DURST_GESETZ: DURST_GESETZ,
        durst: durst,
        ETHOGRAMM_GESETZ: ETHOGRAMM_GESETZ,
        lichtPhase: lichtPhase,
        ruhePegel: ruhePegel,
        aesung: aesung,
        taetigkeit: taetigkeit,
        BESTAND_GESETZ: BESTAND_GESETZ,
        bestandNahrung: bestandNahrung,
        bestandBilanz: bestandBilanz,
        bestandFrass: bestandFrass,
        bestandRiss: bestandRiss,
        GEHEGE_GESETZ: GEHEGE_GESETZ,
        gehegeZeile: gehegeZeile,
        gehegeTiere: gehegeTiere,
        gehegeRand: gehegeRand,
        gehegeDrin: gehegeDrin,
        gehegeAbstand: gehegeAbstand,
        VOGEL_GESETZ: VOGEL_GESETZ,
        vogelWurf: vogelWurf,
        vogelRevier: vogelRevier,
        vogelLied: vogelLied,
        vogelBahn: vogelBahn,
        schwarmRevier: schwarmRevier,
        schwarmZentrum: schwarmZentrum,
        schwarmGlied: schwarmGlied,
        schwarmWunsch: schwarmWunsch,
        schwarmLeittier: schwarmLeittier,
        schwarmSitz: schwarmSitz,
        schwarmSeparation: schwarmSeparation,
        FISCH_GESETZ: FISCH_GESETZ,
        fischStand: fischStand,
        fischNetz: fischNetz,
        fischSpektrum: fischSpektrum,
        fischZug: fischZug,
        fischSchritt: fischSchritt,
        fischFlucht: fischFlucht,
        fischWelle: fischWelle,
        beinQuerschnitt: beinQuerschnitt,
        hautRing: hautRing,
        gestaltMass: gestaltMass,
        gestaltBand: gestaltBand,
        GESTALT_BAND: GESTALT_BAND,
        fischBiege: fischBiege,
        kleintierGestalt: kleintierGestalt,
        fischTupfen: fischTupfen,
        BESTAEUBER_GESETZ: BESTAEUBER_GESETZ,
        bestaeuberAktiv: bestaeuberAktiv,
        bestaeuberBesuch: bestaeuberBesuch,
        bestaeuberBahn: bestaeuberBahn,
        TIER_MATERIAL_KLASSEN: TIER_MATERIAL_KLASSEN,
        FELL_LOOK: FELL_LOOK,
        FELL_SCHALE: FELL_SCHALE,
        fellLocke: fellLocke,
        FELL_KLUMP: FELL_KLUMP,
        fellKlump: fellKlump,
        FELL_BAND: FELL_BAND,
        fellBand: fellBand,
        fellBandGewichte: fellBandGewichte,
        fellBandTraeger: fellBandTraeger,
        fellSchalenTon: fellSchalenTon,
        FELL_STAPEL: FELL_STAPEL,
        FELL_NAH: FELL_NAH,
        fellNahGrenze: fellNahGrenze,
        fellNahStufe: fellNahStufe,
        fellSchaleBild: fellSchaleBild,
        fellStrichProbe: fellStrichProbe,
        DIAL_MAP: DIAL_MAP,
        STUDIO_VERTRAG: STUDIO_VERTRAG,
        MESHFREI: MESHFREI,
        PORTAL_RENDER_CONFIG: PORTAL_RENDER_CONFIG,
        PRESETS: PRESETS,
        PARAMS_BY_KIND: { kreatur: PARAMS },
        // A102 — die Entwürfe dieses Kerns als Arten der Welt: Name → Namensraum + Bühne (worlds/<studio>/entwurf-<g>.js, `werkbank
        // entwurf einbau <g>` schreibt die Zeile); die Brücke baut daraus das Rezept entwurf_<g> und seine Regler aus PARAMETER.
        // zerfall trägt sein Rezept seit dem ANSCHLUSS (A131) selbst: die Welt liest den Kern-Block seiner Seite (studio-bruecke.js
        // `_entwurfSeiteLaden`); ZERFALL bleibt das Gesetz des Leichnams der Welt (kreatur-leben `_kadaverLeib`)
        ENTWURF: {},
        // B8 — der Stammbaum (studios.K5): wie das Buch sich und seine Arten nennt (der Wirt leitet den EINEN Baum ab)
        STAMMBAUM: { studio: "Tetrapoda", arten: { kreatur: "Tiere", entwurf: "Entwürfe" } },
        // Die Lab-Quellen (die Shell liest DIESE eine Quelle — Aliasse):
        GATTUNGEN: GATTUNGEN,
        GATTUNG_STREUUNG: GATTUNG_STREUUNG,
        gattungDerWelt: gattungDerWelt,
        GEWEIH: GEWEIH,
        geweihNachAlter: geweihNachAlter,
        geweihImJahr: geweihImJahr,
        JUNG_GESTALT: JUNG_GESTALT,
        jungKleid: jungKleid,
        frischStreif: frischStreif,
        frischKleid: frischKleid,
        WURF_GESETZ: WURF_GESETZ,
        wurfFenster: wurfFenster,
        LEBENS_ZEIT: LEBENS_ZEIT,
        lebensZeit: lebensZeit,
        wurfKopf: wurfKopf,
        wurfMittel: wurfMittel,
        kitzFlecken: kitzFlecken,
        kleidFleck: kleidFleck,
        KLEID_RASTER: KLEID_RASTER,
        kleidFeld: kleidFeld,
        kleidLage: kleidLage,
        fellKleid: fellKleid,
        jungGestalt: jungGestalt,
        jungStufe: jungStufe,
        MOTION: MOTION,
        STAND_POSE: STAND_POSE,
        VERHALTEN: VERHALTEN,
        fellStreu: fellStreu,
        fellZone: fellZone,
        FELL_ZONE: FELL_ZONE,
        TREFFER_ZONE: TREFFER_ZONE,
        trefferZone: trefferZone,
        AUGE_BALL: AUGE_BALL,
        SINNES_GESETZ: SINNES_GESETZ,
        sinnKurve: sinnKurve,
        augeFang: augeFang,
        augeSchaerfe: augeSchaerfe,
        augeAbstand: augeAbstand,
        augeEntdeckung: augeEntdeckung,
        augeDesLeibs: augeDesLeibs,
        VERWESUNG: VERWESUNG,
        verwesung: verwesung,
        verwesungHaelt: verwesungHaelt,
        kadaverGeruch: kadaverGeruch,
        kadaverGeruchHaelt: kadaverGeruchHaelt,
        kadaverGestalt: kadaverGestalt,
        kadaverQuer: kadaverQuer,
        kadaverFarbe: kadaverFarbe,
        kadaverAnlegen: kadaverAnlegen,
        ZERFALL: ZERFALL,
        KADAVER_TON: _KADAVER_TON,
    };
})(typeof self !== "undefined" ? self : globalThis);
