// AnazhRealm — koerper-core.js: DER KOERPER-STUDIO-KERN (Katalysator-Bogen W-A6, ε-Checkliste).
// Die GESTALT- + BEWEGUNGS-DATEN des Koerperstudios (worlds/koerperstudio/index.html —
// Da Vinci Studio: Living Human — Proportions-/Morph-Dials + Emotions-/Gang-Profile
// des PD-geregelten Rigs). Byte-treu aus dem Schoepfer-Werk extrahiert (Literal-
// Slices, sha256-Beleg im Wellen-Bericht) — die Shell UND AnazhRealm lesen DIESE
// eine Quelle (G2.1), ein Nachbau ist verboten.
//
// FORM (Vertrag v1.1 §7 N7.2 + §8): namespaced IIFE __koerperCore, MESHFREI = 1 —
// DER HOST BLEIBT DER OFEN (W-A6-Gesetz): bake-core-Isosurface + _humanoidSkeleton +
// _buildHumanoidRig bauen den Avatar-Koerper; dieser Kern liefert GESTALT-PARAMETER
// (die acht Morph-Dials + die String-Wahlen als fx.gestalt) + das benannte v1.1-Feld
// fx.motion (die zehn Emotions-/Gang-Profile als DATEN — der Host-Konsument ist der
// _animateCompoundMotion-/_animateHumanoidRig-Bogen, benannter Andock-Punkt im
// Wellen-Bericht). KEIN buildInstance (B2 N/A), kein Mesh-Kanal, kein Parallel-Sim.
//
// DETERMINISMUS (G2.3): reine Daten. THREE-frei, DOM-frei.
(function (root) {
    "use strict";

    var VERSION = "1.0.0";
    var STUDIO_VERTRAG = 1; // G4.3
    var MESHFREI = 1; // v1.1 §8 — components-only-Kern (keine Gestalt, nur Daten)
    // v1.2 §8.5 (V18.478, rein additiv) — DIE OFEN-STUFEN-ZEILE: ein MESHFREI-Kern
    // deklariert hiermit die LOD-Stufen, die der WIRTS-OFEN seiner Gestalt bäckt
    // (bakeMenschInstance: Stufe 0 = feiner Gelenk-Baum · Stufe 1 = gelenkige
    // Grobstufe, _gelenkStufe). B2 bleibt N/A (kein buildInstance) — die
    // Zeile ist die VERTRAGS-Wahrheit der Pipe-Bäckerei (BAKERS_BY_KIND).
    // B2c-Daten (W8, rein additiv): DAS BUDGET je Ofen-Stufe (docs/studio-vertrag.md B2c) — tris = die gebaute
    // Hülle (gate:asset-contract, die Ratsche fällt nur), band = das Profi-Band-Ziel (Haushalt, offen solange tris
    // darüber liegt), draws = Draws je Körper und Pass nach der Wirts-Regel: das Budget-Gesetz am Ausgang (Brücke
    // UND Sync-Guss des Wirts-Ofens, phyto-core budgetErzwingen) faltet die starren Stoffe und die Stoff-Hüllen
    // je Bindungs-Klasse (Haut bleibt Haut) und Seh-Klasse (MATERIAL_KLASSEN.seh: Auge · Haut · Haar · Stoff bleiben
    // getrennt — L1 6 ist das gemessene Minimum); schatten = die werfende Stufe. gestalten = Individuen je Rezept
    // (gefüllt je Rezept unten bei PRESETS): EINE — der Guss ist seed-invariant (Same 1 ≡ 2 byte-gleich, L0 und L1),
    // 16 Gestalten waren 16 byte-gleiche Zwillinge. Eine Seed-Achse ist ein Re-Mint-Akt, nie eine Zahl hier (S3 08.10.,
    // gate:asset-contract Gestalten-Wand).
    var GESTALTEN_JE_REZEPT = 1;
    var PORTAL_RENDER_CONFIG = {
        lod: {
            kindStages: { koerper: [0, 1, 2, 3] },
            budget: {
                koerper: {
                    // 1310-15 (Lehre 19, Re-Mint deklariert): die Stufe erreicht ihr Band, das Feld `band` fällt und `tris`
                    // IST das Band (B2c) — der Ofen trägt die Zeile: das Primitiv lebt in seiner Hülle, die Haut unter dem
                    // Stoff fällt, jede Hülle kollabiert auf den Anteil, der die Stufe auf die Zeile bringt (foundry-core
                    // bakeMenschInstance). L0 162 412 → 39 995, L1 38 444 → 13 994 Dreiecke; die Grobstufe trägt 35 % der
                    // feinen (das alte Ziel 8 000 ließ den Wurf-Zwilling den Umriss nur noch zu 0,92 decken).
                    0: { tris: 40000, draws: 8, schatten: 1 },
                    1: { tris: 14000, draws: 6, schatten: 1, ab: 40, wurf: { seh: ["haut", "stoff", "haar"] } },
                    // DIE MENGEN-STUFE (mensch.K1): die Bewohner einer Siedlung stehen jenseits der Armlänge als Instanz-Satz (der
                    // Wirt backt ihren Gang einmal, `_bewohnerSatz`). Re-Mint mensch.K4 (Lehre 19, Vertrags-Akt): DER LEIB DER MENGE
                    // ist EINE Hülle (foundry-core `__mengenLeib`: der SDF-Guss des ganzen Leibs wie die Tier-Haut, die Farbe der
                    // Kleider im Stoff geschnitten, mit der Naht kollabiert) — vorher Haut, Stoff und Kleid je für sich kollabiert,
                    // der Kopf eine Kugel-Traube: die Poncho-Tracht trug 2 474 statt 1 700 Dreiecke; EIN Draw, sie wirft über Stufe 3.
                    2: { tris: 1700, draws: 1, schatten: 3 },
                    // DIE NUR-WURF-STUFE (mensch.K1 Staffel 2, Studio-Vertrag B2; Re-Mint mensch.K4): nie gezeigt, sie IST der Wurf jedes
                    // Bewohners im Nah-Kreis (der Wurf-Satz seiner Gestalt) — derselbe Leib der Menge auf gröberem Raster. Der Wurf
                    // zeichnet in jede Kaskade (drei): er ist der größte Teil der Menge — 760 → 360 Dreiecke (vorher 1 297 an der
                    // Poncho-Tracht); 50 Bewohner tragen so ≤ 150k (Staffel mensch.K4).
                    3: { tris: 360, draws: 1, schatten: 3, nurWurf: true },
                    // S3 (rein additiv, Lehre 19): die Grobstufe trägt ab `ab` m das Bild und wirft für beide Stufen (die
                    // feine wirft über `schatten: 1` ihren Zwilling); `wurf.seh` wählt den werfenden Teil (Haut, Kleid,
                    // Haar — nie die Augen). `hyst` = die Hysterese der Stufen-Grenze (±10 %). 40 m ist eine KOSTEN-Grenze,
                    // keine Pixel-Grenze: die Beine spreizen in 38 m noch ~10 px bei 720 p (Leben-Prüfung N-D7, 06.10.; bis S3
                    // die Wirts-Konstante MENSCH_FERN_DIST_SQ).
                    hyst: 0.1,
                    // fernform (B2c, Pflicht je Budget-Art): jenseits der Nah-Grenze tragen die Glieder-Kapseln im Welt-March
                    fernform: "gesetz",
                },
                gestalten: {},
            },
        },
    };

    // ── Der Lab-Startzustand (byte-treu Lab Z.105) — Morph-Dials + String-Wahlen ──
    // prettier-ignore
    var START_PARAMS = {skinTone:'karamell',height:1.0,mass:0.35,tone:0.5,age:0.15,gender:1.0,hairLen:1.0,hairVol:1.0,arms:0.0,skinTone:'karamell',hairStyle:'mittel',hairColor:'darkbrown',top:'tshirt',topColor:'navy',bottom:'pants',bottomColor:'charcoal',shoes:'sneaker',shoeColor:'white'};
    // ── Die Emotions-/Gang-Profile (byte-treu Lab Z.118) — das motion-Feld ──
    // (kunst-am-leib 3) `brett` — der Spieler am Brett steht über die Partie gebeugt: das Auge ~1,68 m (0,936 × 1,80 m, Drillis &
    // Contini 1966), das Brett auf dem Tisch 0,6 m vor ihm (SPIEL_GESETZ.feld.standM / 2; Tischhöhe 0,74 m, DIN EN 527-1, ANGENOMMEN:
    // die Welt zeichnet keinen Tisch) → der Blick 57,5° unter der Waagrechten; das Auge trägt 29° davon (Hill & Kroemer 1986, Human
    // Factors 28:127, bevorzugte Senkung), Kopf und Rumpf den Rest: headX 0,30 + spineX 0,12 + bodyX 0,08 = 0,50 rad (28,6°). Der Lidschlag
    // des Lesers: 4,5 statt 17 je Minute in Ruhe (Bentivoglio et al. 1997, Mov Disord 12:1028) → blinkRate 0,5 × 4,5/17 = 0,13
    // (tag-der-bewohner) `mahl` — DAS MAHL SITZT AN DER TAFEL (TAGES_GESETZ.tafel): der Leib steht auf der Bank (ihre Oberkante ist
    // sein Tritt), `sitz` = die Höhe des Hüftgelenks über dem Tritt im Sitz als Anteil seiner Höhe im Stand (`leibRigPose` senkt das
    // Becken) — im Stand 0,530 der Körperhöhe (Drillis & Contini 1966), über dem Sitzbein ≈ 0,09 m → 0,09 / (0,530 × 1,75 m) = 0,10;
    // Hüfte und Knie rechtwinklig (der Unterschenkel hängt zum Boden: Sitzhöhe 0,45 m, DIN EN 581-2), die Unterarme vor auf den Tisch,
    // der Blick aufs Brot (Arme ANGENOMMEN am Bild). `gesellig` — DER ABEND AM SELBEN TISCH: aufrecht, die Unterarme auf der Platte, die
    // Hand redet (STAND.tun). `brotzeit` — wer ohne Tafel isst (am Werk), isst im Stehen. `andacht` — DIE ANDACHT: der Kopf gesenkt,
    // die Hände vor dem Leib (ANGENOMMEN am Bild; die Hände falten sich erst, wenn der Unterarm nach innen drehen darf — MOTION_RIG_MAP
    // trägt keine Achse dafür), kaum Schwanken
    // prettier-ignore
    var MOTION = {idle:{headY:0,headX:0,headZ:0,spineY:0,spineX:0,spineZ:0,bodyX:0,bodyZ:0,armL:0,armR:0,armLX:0,armRX:0,elbowL:0.14,elbowR:0.14,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.042,sway:0.022,freq:1.25,kpMul:1.0,irisSpeed:0.3,blinkRate:0.5},joy:{headY:0,headX:-0.14,headZ:0.04,spineY:0,spineX:-0.08,spineZ:0,bodyX:-0.05,bodyZ:0,armL:0.6,armR:0.6,armLX:-0.2,armRX:-0.2,elbowL:0.55,elbowR:0.55,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.07,sway:0.04,freq:3.2,kpMul:0.35,irisSpeed:1.0,blinkRate:0.8},sad:{headY:0,headX:0.18,headZ:0.04,spineY:0,spineX:0.07,spineZ:0.02,bodyX:0.05,bodyZ:0,armL:0.08,armR:0.08,armLX:0.05,armRX:0.05,elbowL:0.3,elbowR:0.3,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.012,sway:0.003,freq:0.5,kpMul:2.2,irisSpeed:0.04,blinkRate:0.18},angry:{headY:0,headX:-0.08,headZ:0,spineY:0,spineX:-0.06,spineZ:0,bodyX:-0.06,bodyZ:0,armL:0.15,armR:0.15,armLX:-0.15,armRX:-0.15,elbowL:0.5,elbowR:0.5,hipLX:0,hipRX:0,hipLZ:-0.08,hipRZ:0.08,kneeL:0,kneeR:0,breath:0.048,sway:0.006,freq:2.5,kpMul:1.3,irisSpeed:0.03,blinkRate:0.5},fear:{headY:0,headX:-0.06,headZ:0,spineY:0,spineX:0.08,spineZ:0.02,bodyX:0.06,bodyZ:0,armL:-0.08,armR:-0.08,armLX:0.12,armRX:0.12,elbowL:0.6,elbowR:0.6,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.06,sway:0.022,freq:4.5,kpMul:1.8,irisSpeed:1.5,blinkRate:0.25},run:{headY:0,headX:0,headZ:0,spineY:0,spineX:0,spineZ:0,bodyX:0,bodyZ:0,armL:0,armR:0,armLX:0,armRX:0,armLZ:0,armRZ:0,elbowL:0,elbowR:0,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.06,sway:0.012,freq:2.0,kpMul:1.1,irisSpeed:0.12,blinkRate:0.35},pwalk:{headY:0,headX:-0.03,headZ:0,spineY:0,spineX:0.05,spineZ:0,bodyX:0.04,bodyZ:0,armL:0,armR:0,armLX:0,armRX:0,armLZ:0,armRZ:0,elbowL:0,elbowR:0,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.05,sway:0.01,freq:1.6,kpMul:1.0,irisSpeed:0.2,blinkRate:0.45},slide:{headY:0,headX:-0.2,headZ:0,spineY:0,spineX:0.3,spineZ:0,bodyX:0.2,bodyZ:0,armL:0,armR:0,armLX:0,armRX:0,armLZ:0,armRZ:0,elbowL:0,elbowR:0,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.05,sway:0,freq:2.0,kpMul:1.4,irisSpeed:0.1,blinkRate:0.3},fight:{headY:0,headX:-0.06,headZ:0,spineY:0,spineX:0.06,spineZ:0,bodyX:-0.04,bodyZ:0,armL:0.1,armR:0.1,armLX:-0.45,armRX:-0.45,elbowL:1.35,elbowR:1.35,hipLX:0,hipRX:0,hipLZ:-0.12,hipRZ:0.12,kneeL:0,kneeR:0,breath:0.04,sway:0.01,freq:2.8,kpMul:1.25,irisSpeed:0.08,blinkRate:0.35},showcase:{headY:0,headX:-0.03,headZ:0,spineY:0,spineX:-0.02,spineZ:0,bodyX:-0.02,bodyZ:0,armL:0.15,armR:0.15,armLX:0,armRX:0,elbowL:0.2,elbowR:0.2,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.025,sway:0.015,freq:1.0,kpMul:1.0,irisSpeed:0.4,blinkRate:0.4},brett:{headY:0,headX:0.3,headZ:0,spineY:0,spineX:0.12,spineZ:0,bodyX:0.08,bodyZ:0,armL:0,armR:0,armLX:0,armRX:0,armLZ:0,armRZ:0,elbowL:0.14,elbowR:0.14,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.04,sway:0.01,freq:1.0,kpMul:1.0,irisSpeed:0.1,blinkRate:0.13},mahl:{headY:0,headX:0.15,headZ:0,spineY:0,spineX:0.12,spineZ:0,bodyX:0,bodyZ:0,armL:0,armR:0,armLX:-0.6,armRX:-0.6,armLZ:0,armRZ:0,elbowL:1.25,elbowR:1.25,hipLX:-1.57,hipRX:-1.57,hipLZ:0,hipRZ:0,kneeL:1.57,kneeR:1.57,breath:0.03,sway:0.004,freq:1.0,kpMul:1.0,irisSpeed:0.2,blinkRate:0.4,sitz:0.1},andacht:{headY:0,headX:0.45,headZ:0,spineY:0,spineX:0.06,spineZ:0,bodyX:0.02,bodyZ:0,armL:0,armR:0,armLX:-0.35,armRX:-0.35,armLZ:0,armRZ:0,elbowL:1.5,elbowR:1.5,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.02,sway:0.005,freq:0.6,kpMul:1.5,irisSpeed:0.05,blinkRate:0.2},brotzeit:{headY:0,headX:0.12,headZ:0,spineY:0,spineX:0.05,spineZ:0,bodyX:0,bodyZ:0,armL:0,armR:0,armLX:-0.35,armRX:-0.35,armLZ:0,armRZ:0,elbowL:1.2,elbowR:1.2,hipLX:0,hipRX:0,hipLZ:0,hipRZ:0,kneeL:0,kneeR:0,breath:0.035,sway:0.012,freq:1.0,kpMul:1.0,irisSpeed:0.2,blinkRate:0.4},gesellig:{headY:0,headX:-0.04,headZ:0,spineY:0,spineX:0.06,spineZ:0,bodyX:0,bodyZ:0,armL:0,armR:0,armLX:-0.75,armRX:-0.75,armLZ:0,armRZ:0,elbowL:1.45,elbowR:1.45,hipLX:-1.57,hipRX:-1.57,hipLZ:0,hipRZ:0,kneeL:1.57,kneeR:1.57,breath:0.04,sway:0.006,freq:1.0,kpMul:1.0,irisSpeed:0.5,blinkRate:0.5,sitz:0.1}};

    // ═══════════════════════════════════════════════════════════════════════
    //  B4 PARAMS — die acht numerischen Lab-Slider als DATEN (worlds/
    //  koerperstudio/index.html Z.51–68: min/max/step/value; die String-
    //  Wahlen [skinTone/hairStyle/Kleidung] sind KEINE B4-Zeilen — sie
    //  reisen als fx.gestalt-Daten).
    // ═══════════════════════════════════════════════════════════════════════
    var PARAMS = [
        {
            id: "height",
            lab: "Groesse",
            min: 0.85,
            max: 1.15,
            step: 0.01,
            def: 1.0,
            law: "Koerpergroessen-Skala",
            grp: "KOERPER",
        },
        {
            id: "mass",
            lab: "Masse (Fett)",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.35,
            law: "Fettanteil — Taille/Bauch/Wangen folgen",
            grp: "KOERPER",
        },
        {
            id: "tone",
            lab: "Muskeltonus",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.5,
            law: "Muskelquerschnitt (effTone faellt mit Alter)",
            grp: "KOERPER",
        },
        {
            id: "age",
            lab: "Alter",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.15,
            law: "18–80 Jahre: Haltung/Kopfposition/Gesicht altern",
            grp: "KOERPER",
        },
        {
            id: "gender",
            lab: "Maennlichkeit",
            min: 0,
            max: 1,
            step: 0.01,
            def: 1.0,
            law: "Schulter/Huefte/Kiefer-Dimorphismus",
            grp: "KOERPER",
        },
        {
            id: "hairLen",
            lab: "Haarlaenge",
            min: 0.2,
            max: 2.0,
            step: 0.05,
            def: 1.0,
            law: "Straehnen-Laengen-Skala",
            grp: "HAAR",
        },
        {
            id: "hairVol",
            lab: "Haarvolumen",
            min: 0.5,
            max: 2.0,
            step: 0.05,
            def: 1.0,
            law: "Straehnen-Dicken-Skala",
            grp: "HAAR",
        },
        {
            id: "arms",
            lab: "Armhaltung",
            min: 0,
            max: 1,
            step: 0.01,
            def: 0.0,
            law: "Arm-Abspreizung (0 = anliegend)",
            grp: "POSE",
        },
    ];

    // ═══════════════════════════════════════════════════════════════════════
    //  LOOK ALS GESETZ (V18.461) — Stoff-Palette + Kleid-Zonen + Haar-Streu.
    //  Das Gesetz sagt WAS (welche Teile, welche Farbe, welche Verteilung),
    //  die Deck-Technik ist Leser-Sache (das Lab näht seine echten Schnitte +
    //  Frisuren, der Pipe-Bäcker hüllt/streut deterministisch). MESHFREI §8.
    // ═══════════════════════════════════════════════════════════════════════
    // Die Stoff-Palette (verbatim aus der Lab-Shell gewandert — Shell liest den Kern).
    // prettier-ignore
    var CLOTH_COLORS={white:{hex:0xe8e6e0,name:'Weiß'},charcoal:{hex:0x2a2c30,name:'Anthrazit'},grey:{hex:0x6b6e73,name:'Grau'},black:{hex:0x161618,name:'Schwarz'},navy:{hex:0x233047,name:'Navy'},blue:{hex:0x3a5a8a,name:'Blau'},red:{hex:0x8f3328,name:'Rot'},green:{hex:0x3a5a3a,name:'Grün'},olive:{hex:0x57592f,name:'Oliv'},mustard:{hex:0xb8893a,name:'Senf'},burgundy:{hex:0x5a2530,name:'Bordeaux'},sand:{hex:0xc9b487,name:'Sand'},teal:{hex:0x2a6a6a,name:'Petrol'},
      // DAS TUCH VOR DER MODERNE (fachwerk TRACHT `anteil`): die Wolle in den Farben des Schafs, ungefärbt — und die Pflanzenfarben, gedämpft
      // (Sättigung im HSL ≤ 0,45, ANGENOMMEN: Waid, Krapp und Wau auf Wolle tragen nie das Leuchten der Anilinfarbe); das Leder der Schuhe
      natur:{hex:0xcfc6b0,name:'Naturweiß'},schafgrau:{hex:0x837d72,name:'Schafgrau'},schafbraun:{hex:0x5a4636,name:'Schafbraun'},waid:{hex:0x41576e,name:'Waidblau'},krapp:{hex:0x86473a,name:'Krapprot'},wau:{hex:0xa99556,name:'Waugelb'},waidgruen:{hex:0x56634a,name:'Waidgrün'},leder:{hex:0x5c412c,name:'Leder'},lederdunkel:{hex:0x3b2a1e,name:'Leder dunkel'}};
    // Die Kleid-ZONEN: welcher Schnitt welche Baum-Teile kleidet — das Lab-Prinzip „Kleidung wird AUS der Haut extrudiert" als
    // Zeilen: JEDE Zone trägt ihre `dicke` (E), um die ihr Stoff über der Haut ihrer Teile liegt (eine Zone ohne Dicke wirft im Ofen).
    // die Teile eines Glieds im Baum, beide Seiten (die Kette seiner Träger, LEIB_RELIEF.traeger — die Haut gehört dem Teil, dessen
    // Mitte ihr am nächsten liegt): `von`…`bis` die Glieder der Kette (ohne Wort alle samt Gelenk-Kugel). Der kurze Ärmel und die
    // kurze Hose tragen die ersten drei von vier (bis ~0,73 der Länge, wie zuvor die Mitten der Muskel-Kugeln sie schnitten),
    // die Unterhose das erste des Schenkels (bis ~0,27)
    // die Teile des Rumpfs im Baum (die Kette seiner Träger, LEIB_RELIEF.traeger.rumpf): alle, oder nur das Becken (`becken`: die
    // Hose, die Unterhose, die gemalten Shorts — bis an den Bund auf Höhe des Beckenkamms)
    function _kleidRumpf(becken) {
        return _rumpfKette()
            .filter(function (e) {
                return !becken || e.becken;
            })
            .map(function (e) {
                return e.name;
            });
    }
    function _kleidGuertel() {
        var out = [];
        for (var k = 0; k < LEIB_RELIEF.traeger.guertel.n; k++) out.push("guertel" + "abcdef".charAt(k) + "1", "guertel" + "abcdef".charAt(k) + "-1");
        return out;
    }
    function _kleidKette(glied, von, bis) {
        var eine = function (sd) {
            return _reliefKette(glied, sd).slice(von || 0, bis == null ? undefined : bis);
        };
        return eine(1)
            .concat(eine(-1))
            .map(function (e) {
                return e.name;
            });
    }
    var KLEID_UEBERLAPP = 0.12; // so weit (E, ~3,4 cm) reicht die Hose unter den Saum des Oberteils
    // DIE STÜCKE DER TRACHT VOR DEM 16. JH. (fachwerk TRACHT; Hurstwic „Clothing in the Viking Age“: die Tunika des Mannes bis ans Knie,
    // die Hose aus Wolle, der Wendeschuh aus Leder): der Saum der Tunika `tiefer` E unter dem Bund — der Beckenkamm liegt bei 0,59 H,
    // das Knie bei 0,285 H (Drillis & Contini 1966), 1 E ≈ 0,16 H: 0,3 H ≈ 1,9 E, knapp über dem Knie; ihre Weite fällt von der Hüfte
    // (1,6 E unter der Hals-Wurzel) bis zum Saum um 0,12 E über die Dicke.
    // DER UMHANG (`ueber`: er liegt ÜBER dem Oberteil, nie statt seiner — Hurstwic ebd.: der Mantel über der Tunika, an der Schulter
    // gefibelt): von der Hals-Wurzel weit fallend, sein Saum `tiefer` unter dem Bund, 0,3 E unter dem der Tunika (ANGENOMMEN), dicker
    // (Wolle über Wolle). Der Wendeschuh: flach (`dicke` 0,015 E ≈ 4 mm, eine Lage Leder — ANGENOMMEN), knöchelhoch (`schaft`).
    // DIE SILHOUETTE (leib-ruhe-1 14): JEDER ROCK FÄLLT (`faellt`, der Ofen `__stoffFaellt`) — unter dem Schritt als EINE Röhre über
    // beide Beine, `ab` E unter dem Bund beginnend, zum Saum um `mehr` E weiter, `luft` über dem Stoff (die Tunika las als kurze Hose:
    // der Stoff aus der Haut folgte jedem Bein). Weite des Saums: der Pskov-Trägerrock ≥ 150 cm Umfang über ~100 cm Hüfte (Thunem,
    // „The Viking apron dress“) — Radius +8 cm ≈ 0,28 E; die Tunika mit vier Keilen ANGENOMMEN 0,18 E.
    // DER GÜRTEL (`guertel`): ein Band Leder um die Taille über der Tunika, `hoch` E über dem Bund (die Taille ~0,63 H über dem
    // Beckenkamm 0,59 H, Drillis & Contini 1966: 0,04 H ≈ 0,25 E), `breit` 0,11 E ≈ 3 cm (die Gürtel der Birka-Gräber 1,5–3 cm,
    // ANGENOMMEN die obere Grenze), `dicke` über der Haut (die Tunika 0,05 + Leder 0,035).
    // DIE TRACHT DER FRAU UM 900 (`kleid`, fachwerk TRACHT `frau`): das Unterkleid mit langem Ärmel bis an den Knöchel (Priest-Dorman,
    // „Women's Garments in the Viking Age“: das Unterkleid voller Länge; der Knöchel 0,039 H, Drillis & Contini — der Saum bei 0,05 H:
    // (0,59 − 0,05) / 0,16 ≈ 3,4 E unter dem Bund) — und darüber der Trägerrock (`traeger`): sein oberer Rand unter der Achsel
    // (0,72 H: `oben` 0,8 E über dem Bund), 103 cm lang (Pskov, Thunem ebd.) ≈ 0,64 H einer Frau von 1,6 m: sein Saum bei 0,08 H,
    // 3,2 E unter dem Bund — das Unterkleid sieht eine Handbreit darunter hervor.
    // DER UMHANG STEHT VORN OFFEN (`offen`): an der rechten Schulter gefibelt, damit der Schwertarm frei bleibt (Hurstwic ebd.) — die
    // lotrechte Ebene mit der Normale `n` (x, z: vorn und rechts) `vor` E vor der Achse, der Stoff bleibt dahinter.
    var KLEID = Object.freeze({ tunika: Object.freeze({ tiefer: 1.9, weite: Object.freeze({ um: "neckBase", ab: 1.6, bis: 3.6, mehr: 0.12 }), faellt: Object.freeze({ ab: 0.5, mehr: 0.18, luft: 0.01 }), guertel: Object.freeze({ hoch: 0.25, breit: 0.11, dicke: 0.085, farbe: "leder" }) }), kleid: Object.freeze({ tiefer: 3.4, weite: Object.freeze({ um: "neckBase", ab: 1.6, bis: 4.6, mehr: 0.1 }), faellt: Object.freeze({ ab: 0.5, mehr: 0.22, luft: 0.01 }), traeger: Object.freeze({ oben: 0.8, tiefer: 3.2, dicke: 0.075, faellt: Object.freeze({ ab: 0.5, mehr: 0.28, luft: 0.02 }) }) }), umhang: Object.freeze({ ueber: true, tiefer: 2.2, dicke: 0.09, weite: Object.freeze({ um: "neckBase", ab: 0.45, bis: 2.6, mehr: 0.2 }), faellt: Object.freeze({ ab: 0.3, mehr: 0.25, luft: 0.03 }), offen: Object.freeze({ n: Object.freeze([-0.6, 1]), vor: 0.05 }) }), wendeschuh: Object.freeze({ schaft: 0.08, dicke: 0.015 }) }); // prettier-ignore
    function kleidZonen(d) {
        d = d || {};
        var farbe = function (key, fallback) {
            return (CLOTH_COLORS[key] || CLOTH_COLORS[fallback]).hex;
        };
        var zonen = [];
        // DER BUND UND DER SAUM SIND LINIEN DES KLEIDS (w28-leib-nah): bis hier war jeder Rand eines Stoffs die Grenze der Haut-Region
        // seiner Teile — der untere Rand des Oberteils lief als zwei Ringe um die Ansätze der Oberschenkel (ein Keil in den Schritt:
        // das Hemd las als Body, sein Rand 7 cm wellig), der Bund der Hose lag gezackt darüber. Der Bund ist die EINE waagrechte
        // Linie zwischen dem obersten Teil des Beckens und dem Teil darüber (die Kette des Rumpfs, `bund`: ihre zwei Namen — der
        // Ofen liest ihre Mitten); die Hose endet oben an ihr, das Oberteil unten `tiefer` Körper-Einheiten darunter (es fällt
        // über den Bund). Leser: der Ofen (`__stoffAusHaut`, die Linien als Schnitt der Region).
        var RK = _rumpfKette(), nB = 0; // prettier-ignore
        while (nB < RK.length && RK[nB].becken) nB++;
        var bund = nB > 0 && nB < RK.length ? [RK[nB - 1].name, RK[nB].name] : null;
        var top = d.top || "tshirt";
        if (top !== "none") {
            // Die Lab-Teile-Liste (buildTop verbatim): Hals-Teile füllen den
            // Kragen, pelvis/glutes geben den untucked-Saum-Überlapp der Hose.
            var topTeile = _kleidRumpf().concat(_kleidGuertel(), [
                // Welle 5: der Hals (neckMain, scm) gehört der Haut — die Welt-Hülle kann keinen Ausschnitt schneiden
                // und zog den Stoff bis unters Kinn (Rollkragen); der Kragen sitzt an der Hals-Wurzel und deckt die
                // Schlüsselbeine (sonst stachen sie als Haut-Flecken durch den Stoff).
                "neckBase",
            ]);
            // Ärmel = die GANZE Oberarm-Gruppe (der Deltamuskel und die Kette des Oberarms, LEIB_RELIEF.traeger,
            // hängen alle am arm-Gelenk — eine Teil-Hülle allein ließe Haut ragen).
            if (top === "tshirt" || top === "pullover" || top === "poncho" || top === "tunika" || top === "kleid")
                topTeile = topTeile.concat([
                    "deltoid1", "deltoid-1",
                ]).concat(_kleidKette("oberarm", 0, 3));
            // K45-2 (rein additiv): der Pullover trägt den LANGEN Ärmel des Labors (buildTop: Unterarm und Ellbogen dazu)
            if (top === "pullover" || top === "tunika" || top === "kleid") topTeile = topTeile.concat(_kleidKette("oberarm", 3), _kleidKette("unterarm"), ["elbow1", "elbow-1"]); // prettier-ignore
            // ... und der Kragen des Stoffs aus der Haut sitzt UNTER der Hals-Wurzel (Lab buildTop: neckBase ist ausgenommen —
            // die Haut-Region der Hals-Wurzel liegt als Ring um den Hals: ein Halsband statt eines Kragens; der Poncho hüllt)
            if (top !== "poncho") topTeile = topTeile.filter(function (t) { return t !== "neckBase"; });
            // STOFF-CHARAKTER (V18.464): die Lab-Material-Zeile je Schnitt
            // (getCloth-Aufrufe verbatim) — rough + Webungs-Art reisen mit,
            // damit Strick ≠ Baumwolle ≠ Denim ≠ Leder auch in der WELT liest.
            zonen.push({
                schnitt: top,
                teile: topTeile,
                hex: farbe(d.topColor, "navy"),
                rough: top === "pullover" ? 0.92 : top === "tank" ? 0.82 : top === "poncho" || top === "tunika" ? 0.88 : 0.85, // (das Kleid: Leinen 0,85)
                webe: top === "pullover" ? "knit" : top === "poncho" || top === "tunika" ? "wool" : "cotton",
                // K45-2 (rein additiv): DER STOFF AUS DER HAUT (das Lab-Gesetz `_garmentFromSkin`, buildTop 0.032): die Haut-Region der
                // Teile, um die Dicke gehoben, mit den Gewichten der Haut — Säume statt Ballon, kein Durchstoß.
                // DER PONCHO IST STOFF AUS DER HAUT (w28-leib-nah): bis hier war er der letzte Schnitt, der als Hülle über den
                // Teil-Kugeln entstand (`dicke` 0 → der Ofen blies ihn 3,5 cm rundum auf: Kugel-Schultern, kein Hals, Fetzen an
                // Ärmel und Seite — das Bild des Bewohners von Aradunum auf 3–5 m). Er ist jetzt die Haut-Region seiner Teile wie
                // jedes Oberteil — und bleibt ein Poncho durch seine WEITE: der Stoff hebt sich mit dem Abstand von der Hals-Wurzel
                // (`weite`: ab `ab` Körper-Einheiten linear bis `bis`, dort `mehr` über der Dicke — er hängt von Hals und
                // Schulter und fällt weit), er ist dicker (Wolle) und länger (`saum.tiefer`).
                // DIE TUNIKA (fachwerk TRACHT, das Gewand vor dem 16. Jh.): der lange Ärmel des Pullovers, Wolle, und ihr Saum am Knie —
                // `KLEID.tunika`: so tief (E) unter dem Bund, mit der Weite, in der sie vom Gürtel über die Schenkel fällt
                dicke: top === "poncho" || top === "tunika" ? 0.05 : top === "kleid" ? 0.04 : 0.032,
                weite: top === "poncho" ? { um: "neckBase", ab: 0.45, bis: 2.2, mehr: 0.2 } : top === "tunika" || top === "kleid" ? KLEID[top].weite : null,
                saum: bund ? { bund: bund, tiefer: top === "poncho" ? 0.55 : top === "tunika" || top === "kleid" ? KLEID[top].tiefer : 0.3 } : null,
                // (der Rock fällt als EINE Röhre über beide Beine, KLEID `faellt`)
                faellt: top === "tunika" || top === "kleid" ? KLEID[top].faellt : null,
                // die Region des Stoffs REICHT in den Ansatz des Oberschenkels (nur der Stoff aus der Haut liest es, nie die Zone der
                // Menge): die Grenze der Teile stieg sonst an der Hüfte über den Saum (der Beinausschnitt des Bodys) — so schneidet
                // allein die Linie des Saums, als EIN Ring über dem Schritt
                reicht: top === "kleid" ? _kleidKette("oberschenkel").concat(_kleidKette("unterschenkel")) : top === "tunika" ? _kleidKette("oberschenkel") : _kleidKette("oberschenkel", 0, 1),
            });
            // DER TRÄGERROCK ÜBER DEM KLEID (KLEID.kleid.traeger): der Rumpf von der Achsel bis an den Saum, ohne Ärmel und Hals —
            // im Tuch des Beins (die Frau trägt keine Hose), weiter als das Kleid und fallend wie es
            if (top === "kleid" && bund) {
                var KT = KLEID.kleid.traeger;
                zonen.push({
                    schnitt: "traeger",
                    teile: _kleidRumpf().concat(_kleidGuertel()),
                    hex: farbe(d.bottomColor, "charcoal"),
                    rough: 0.9,
                    webe: "wool",
                    dicke: KT.dicke,
                    weite: null,
                    saum: { bund: bund, tiefer: KT.tiefer },
                    bund: { bund: bund, tiefer: -KT.oben },
                    faellt: KT.faellt,
                    reicht: _kleidKette("oberschenkel").concat(_kleidKette("unterschenkel")),
                });
            }
        }
        // DER UMHANG ÜBER DEM OBERTEIL (`ueber`, KLEID.umhang; die Tracht des Tags legt ihn in der Kälte an, `trachtDesTags`): Stoff aus
        // der Haut wie das Oberteil — Rumpf, Gürtel, Hals-Wurzel und Schulter —, weiter und dicker als es, sein Saum unter dem der Tunika.
        // Bis leib-ruhe-1 13 ERSETZTE die warme Lage das Oberteil: der Poncho trat an die Stelle der Tunika, kürzer als sie
        var ueber = d.ueber && d.ueber !== "none" ? d.ueber : null;
        if (ueber) {
            var U = KLEID[ueber];
            if (!U || !U.ueber) throw new Error("koerper kleidZonen: „" + ueber + "“ ist kein Stück über dem Oberteil (KLEID) — fail-closed");
            zonen.push({
                schnitt: ueber,
                teile: _kleidRumpf().concat(_kleidGuertel(), ["neckBase", "deltoid1", "deltoid-1"], _kleidKette("oberarm", 0, 3)),
                hex: farbe(d.ueberColor, "grey"),
                rough: 0.9,
                webe: "wool",
                dicke: U.dicke,
                weite: U.weite,
                saum: bund ? { bund: bund, tiefer: U.tiefer } : null,
                faellt: U.faellt || null,
                offen: U.offen || null,
                reicht: _kleidKette("oberschenkel"),
            });
        }
        var bottom = d.bottom || "pants";
        if (bottom !== "none") {
            var botTeile = _kleidRumpf(true).concat(_kleidKette("oberschenkel", 0, 3));
            if (bottom === "pants")
                botTeile = botTeile.concat(_kleidKette("oberschenkel", 3), _kleidKette("unterschenkel"));
            zonen.push({
                schnitt: bottom,
                teile: botTeile,
                hex: farbe(d.bottomColor, "charcoal"),
                rough: bottom === "pants" ? 0.82 : 0.85,
                webe: bottom === "pants" ? "denim" : "cotton",
                dicke: 0.024, // K45-2: der Stoff aus der Haut (Lab buildBottom 0.024 — unter dem Oberteil, das 0.032 trägt)
                // w28-leib-nah: ihr oberer Rand ist die Linie des Bunds, `tiefer` unter der Grenze der Teile (deren Welle sie sonst mitschnitte).
                // UNTER EINEM OBERTEIL ENDET DIE HOSE `KLEID_UEBERLAPP` ÜBER DESSEN SAUM: was verdeckt liegt, wird nicht gezeichnet — bis
                // hier lag sie bis zum Bund unter ihm (unter dem Poncho 15 cm hoch), 0,2 cm tiefer als das Hemd, und stach in der Mulde
                // unter dem ruhenden Arm durch (Ofen L0, Ruhe: 57 Ecken der Hose über dem Hemd, 46 über dem Poncho)
                // und läuft über diese Höhe zur Haut aus (`unter`): ihr Rand liegt unter dem Oberteil auf der Haut, nie in ihm
                bund: bund ? (zonen.length && zonen[0].saum ? { bund: bund, tiefer: Math.max(0.06, zonen[0].saum.tiefer - KLEID_UEBERLAPP), unter: KLEID_UEBERLAPP } : { bund: bund, tiefer: 0.06 }) : null,
            });
        } else {
            // K45-2 (rein additiv): ohne Hose trägt der Leib die Unterhose — die Haut-Region von Becken und Gesäß im Ton der
            // gemalten Shorts (MATERIAL_KLASSEN.shorts), dünn aus der Haut gehoben (vorher standen die Shorts-Kugeln frei)
            zonen.push({
                schnitt: "unterhose",
                teile: _kleidRumpf(true).concat(_kleidKette("oberschenkel", 0, 1)),
                hex: MATERIAL_KLASSEN.shorts.c,
                rough: MATERIAL_KLASSEN.shorts.r,
                webe: "cotton",
                dicke: 0.012,
            });
        }
        var shoes = d.shoes || "sneaker";
        if (shoes !== "none") {
            // Der Fuß ist im Baum eine ANONYME Gruppe unter dem ankle-Gelenk (seine Formen: MENSCH_GESTALT.fuss) — die Schuh-Zone
            // nennt das GELENK, ihr Leser nimmt jede Form darunter.
            // DER SCHUH IST DER GUSS DES FUSSES, UM SEINE DICKE GEHOBEN (w28-leib-nah): bis hier war er der letzte Schnitt, der als
            // Voxel-Hülle über den Teil-Formen entstand (Punkte → Raster → dilatieren, erodieren, füllen, weichzeichnen → Netz, im
            // Ofen `backeHuelle`: 2 334 Dreiecke nah, 13 cm hinter der Ferse, ein eigenes Netz neben dem des Fußes) — und der Satz
            // der Menge las denselben Schuh schon als Auflage auf den Formen (`__mengenPrims`). Jetzt lesen ALLE Stufen diese
            // EINE Zahl: das Feld der Fuß-Formen (der Guss der Fuß-Haut, fussHaut), jede Form um `dicke` gehoben (~1,4 cm:
            // Obermaterial und Polster). Die Voxel-Maschine (dilatieren, erodieren, füllen, weichzeichnen) fiel mit ihrem
            // letzten Leser.
            zonen.push({
                schnitt: shoes,
                teile: ["ankle1", "ankle-1"],
                hex: farbe(d.shoeColor, "white"),
                dicke: shoes === "wendeschuh" ? KLEID.wendeschuh.dicke : 0.05,
                // DER SCHAFT IST EINE LINIE DES SCHUHS (wie Saum und Bund die Linien des Stoffs): sein oberer Rand ist die EINE
                // waagrechte Linie `schaft` (E) über dem Knöchel-Gelenk — ohne sie endete der gehobene Guss, wo die Formen enden: zwei
                // Ohren über den Knöcheln, dazwischen eine Kerbe (gemessen am Guss: Rand 0,02 bis 0,13 E über dem Gelenk)
                schaft: shoes === "wendeschuh" ? KLEID.wendeschuh.schaft : 0.06,
                // Gelände H5: die Sohle liegt flach auf der Unterkante des Fußes (der Ofen staucht den Guss dort) — und die Zone
                // mit Sohle ist kein Stoff am Rumpf (`_armLuft` zählt sie nicht)
                sohle: true,
                rough: shoes === "boot" ? 0.45 : shoes === "wendeschuh" ? 0.6 : 0.55,
                webe: shoes === "boot" || shoes === "wendeschuh" ? "leather" : "rubber",
            });
        }
        // DER GÜRTEL ÜBER DER TUNIKA (KLEID.tunika.guertel): ein Band Leder zwischen zwei Linien um die Taille — die letzte Zone (der
        // Ton der Gestalt teilt seinen Platz mit dem Schuh, beide Leder)
        if (top === "tunika" && bund) {
            var G = KLEID.tunika.guertel;
            zonen.push({
                schnitt: "guertel",
                teile: _kleidRumpf().concat(_kleidGuertel()),
                hex: farbe(G.farbe, "charcoal"),
                rough: 0.6,
                webe: "leather",
                dicke: G.dicke,
                saum: { bund: bund, tiefer: -(G.hoch - G.breit / 2) },
                bund: { bund: bund, tiefer: -(G.hoch + G.breit / 2) },
            });
        }
        return zonen;
    }
    // ═══════════════════════════════════════════════════════════════════════
    //  DIE HÜLLEN-MASCHINE (V18.463) — Surface-Nets, VERBATIM aus der Lab-Shell
    //  gewandert (worlds/koerperstudio, browser-portable, THREE-frei = MESHFREI
    //  §8): das EINE Netz über einem Feld — der Ofen gießt damit jede Haut (Leib,
    //  Kopf, Hand, Fuß, den Leib der Menge) und den Schuh aus dem Abstandsfeld
    //  ihrer Formen (`__huelleAusFeld`). Die Voxel-Ops daneben (dilatieren,
    //  erodieren, füllen, weichzeichnen) fielen mit w28-leib-nah: ihr letzter
    //  Leser war die Hülle über den Teil-Punkten (Poncho, dann Schuh).
    //  prettier-ignore: der Block ist eingefrorener Lab-Text.
    // ═══════════════════════════════════════════════════════════════════════
    // prettier-ignore
    var _CPOS=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
    var _SNED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    function surfaceNets(F,nx,ny,nz,level,ox,oy,oz,vox){
      var cnx=nx-1,cny=ny-1,cnz=nz-1;
      var vid=new Int32Array(cnx*cny*cnz);for(var q=0;q<vid.length;q++)vid[q]=-1;
      var verts=[],faces=[],c=new Float32Array(8);
      function CID(i,j,k){return i+cnx*(j+cny*k);}
      for(var k=0;k<cnz;k++)for(var j=0;j<cny;j++)for(var i=0;i<cnx;i++){
        for(var e=0;e<8;e++)c[e]=F[(i+(e&1))+nx*((j+((e>>1)&1))+ny*(k+((e>>2)&1)))];
        var mask=0;for(var e=0;e<8;e++)if(c[e]<level)mask|=(1<<e);
        if(mask==0||mask==255)continue;
        var px=0,py=0,pz=0,cnt=0;
        for(var e=0;e<12;e++){var a=_SNED[e][0],b=_SNED[e][1];
          if((c[a]<level)!=(c[b]<level)){var t=(level-c[a])/(c[b]-c[a]+1e-12);
            px+=_CPOS[a][0]+t*(_CPOS[b][0]-_CPOS[a][0]);
            py+=_CPOS[a][1]+t*(_CPOS[b][1]-_CPOS[a][1]);
            pz+=_CPOS[a][2]+t*(_CPOS[b][2]-_CPOS[a][2]);cnt++;}}
        var vi=verts.length;verts.push([(px/cnt+i)*vox+ox,(py/cnt+j)*vox+oy,(pz/cnt+k)*vox+oz]);
        vid[CID(i,j,k)]=vi;
        var s0=(c[0]<level);
        for(var ax=0;ax<3;ax++){var corner=ax==0?1:ax==1?2:4;
          if((c[0]<level)==(c[corner]<level))continue;
          var iu=(ax+1)%3,iv=(ax+2)%3;
          var dux=iu==0?1:0,duy=iu==1?1:0,duz=iu==2?1:0;
          var dvx=iv==0?1:0,dvy=iv==1?1:0,dvz=iv==2?1:0;
          var a0=i,b0=j,c0=k;
          var a1=i-dux,b1=j-duy,c1=k-duz;
          var a2=i-dux-dvx,b2=j-duy-dvy,c2=k-duz-dvz;
          var a3=i-dvx,b3=j-dvy,c3=k-dvz;
          if(a1<0||b1<0||c1<0||a2<0||b2<0||c2<0||a3<0||b3<0||c3<0)continue;
          var A=vid[CID(a0,b0,c0)],B=vid[CID(a1,b1,c1)],C=vid[CID(a2,b2,c2)],D=vid[CID(a3,b3,c3)];
          if(A<0||B<0||C<0||D<0)continue;
          if(s0){faces.push([A,B,C]);faces.push([A,C,D]);}
          else {faces.push([A,C,B]);faces.push([A,D,C]);}}
      }
      return {verts:verts,faces:faces};}

    // Die Haar-STREU: der gewählte Stil als Streu-Zeilen (V18.462: ALLE 10
    // Lab-Stile als Silhouetten-Tabelle — die Stil-Tabelle wächst HIER, nie im
    // Leser; das Lab näht seine reiche Technik weiter mit eigenen Buildern).
    // GEMESSEN an labProportionen (headSeg 0.78, Kopf-LOKAL): Schädel-Ellipsoid
    // c=[0,0.39,0] · r=[0.402,0.450,0.402]; Kalotten-Äquator ÜBER der Braue
    // (browY 0.45) = Gesicht frei. Zeilen-Arten: Kalotten-Schale (Default,
    // radial:1 = Richtung aus der Schalen-Normale) · quaste (Punkt-Büschel,
    // Box-Streuung — Zopf) · knoten (Kugel-Schale radial — Dutt). lj = Längen-
    // Streuung. Dichte skaliert mit hairVol, Länge mit hairLen.
    function haarStreu(d) {
        d = d || {};
        var stil = d.hairStyle || "mittel";
        // K57: trägt der Stil eine Kappe (HAAR_KAPPE, das Volumen), sind die stehenden Strähnen ihr Rand — halbe Dichte; die
        // liegenden (HAAR_STRICH) SIND ihre Fläche — volle Dichte, je Strähne EIN Band (die Hälfte der Dreiecke einer Kreuz-Karte)
        var voll = Math.max(0.3, typeof d.hairVol === "number" ? d.hairVol : 1.0);
        var vol = voll * (HAAR_KAPPE[stil] ? 0.5 : 1);
        var len = Math.max(0.25, typeof d.hairLen === "number" ? d.hairLen : 1.0);
        // K57: die Kalotten-Schale IST die Haar-Kappe des Stils (die Strähnen wurzeln auf dem Volumen; vorher eine eigene
        // Schale, deren Vorderseite auf Stirnhöhe lag — die Strähnen stachen als Punkte aus der Stirn)
        var kap = haarKappe({ hairStyle: HAAR_KAPPE[stil] ? stil : "mittel", hairVol: voll })[0];
        var K = kap.c, // Kalotten-Schale (Zentrum · Radius · Skala)
            KR = kap.r,
            KS = kap.sc;
        var N = [0, 0.28, -0.16], // Nacken-Schale
            NR = 0.36,
            NS = [0.9, 0.75, 0.7];
        // die Schalen-Zeilen liegen (HAAR_STRICH, haar.K2): ihre Strähnen folgen dem Strich `d` auf der Kappe
        var HS = HAAR_STRICH;
        var liegend = { liegt: HS.liegt, streu: HS.streu, rund: HS.rund, faellt: HS.faellt, t: HS.t, locke: HS.locke };
        var zi = function (n, l, extra) {
            var z = { teil: "head", c: K, r: KR, sc: KS, d: [0, -0.12, -0.85], n: Math.round(n * voll), l: l * len, t: 0.01 };
            for (var k0 in liegend) z[k0] = liegend[k0];
            if (extra) for (var k in extra) z[k] = extra[k];
            return z;
        };
        var nacken = function (n, l, extra) {
            var z = { teil: "head", c: N, r: NR, sc: NS, d: [0, -0.55, -0.6], n: Math.round(n * voll), l: l * len, t: 0.01 };
            for (var k0 in liegend) z[k0] = liegend[k0];
            if (extra) for (var k in extra) z[k] = extra[k];
            return z;
        };
        // JEDE ZEILE AUF EINER SCHALE LIEGT (w28-mensch-samen, KOPF_SOLL haarStachel): das krause Haar (afro) liegt auf der Kappe
        // seines Stils und eine Lage darüber, sein Strich ist der Wurf allein (kein Kamm: `d` 0, die volle Streuung), die Spitze
        // hebt sich um 22° (die Krause); der Knoten (dutt) liegt um seine eigene Schale gewunden, das Deckhaar des Undercut zur
        // Seite gekämmt auf seiner Kappe. Bis hier standen diese Zeilen als Kreuz-Karten in der Normale der Schale (afro: jede
        // Strähne, der Knoten ein Igel) — am Ofen L0 standen 61,4 % (afro) und 13,5 % (dutt) der sichtbaren Strähnen steiler als
        // 30° über der Kopf-Haut. Frei hängen nur noch der Fall des langen Haars und die Quaste des Zopfs (unter der Kappe).
        var KRAUS = { d: [0, 0, 0], streu: 1, faellt: 0, liegt: [HS.liegt[0], 0.05], lj: 0.04 };
        // prettier-ignore
        var STILE = {
            glatze: [],
            buzz: [zi(840, 0.035)],
            kurz: [zi(1000, 0.09), nacken(400, 0.08)],
            mittel: [zi(1400, 0.16), nacken(630, 0.192)],
            lang: [
                zi(1200, 0.29), nacken(700, 0.35, { lj: 0.2 }),
                { teil: "head", c: [0, 0.3, -0.1], r: 0.4, sc: [0.95, 0.9, 0.85], d: [0, -0.8, -0.35], n: Math.round(700 * vol), l: 0.55 * len, lj: 0.25, t: 0.01 },
            ],
            locken: [
                zi(1100, 0.14, { r: 0.45 }), zi(550, 0.13, { r: 0.48, d: [0, 0.1, -0.5] }),
                nacken(400, 0.14, { r: 0.39 }),
            ],
            afro: [
                zi(1100, 0.1, KRAUS), zi(500, 0.1, { r: KR * 1.07, d: KRAUS.d, streu: KRAUS.streu, faellt: 0, liegt: KRAUS.liegt, lj: KRAUS.lj }),
            ],
            zopf: [
                zi(900, 0.1, { d: [0, -0.35, -0.92] }), nacken(300, 0.09, { d: [0, -0.35, -0.92] }),
                { teil: "head", art: "quaste", c: [0, 0.68, -0.38], box: [0.16, 0.06, 0.1], d: [0, -1, -0.22], n: Math.round(240 * vol), l: 0.7 * len, lj: 0.55, t: 0.02 },
            ],
            dutt: [
                zi(900, 0.1, { d: [0, -0.35, -0.92] }), nacken(300, 0.09, { d: [0, -0.35, -0.92] }),
                zi(420, 0.14, { c: [0, 0.81, -0.2], r: 0.2, sc: [1.1, 1.0, 0.9], d: [1, 0, 0.25], faellt: 0, lj: 0.04 }),
            ],
            undercut: [
                zi(420, 0.03), zi(550, 0.19, { d: [0.55, -0.5, -0.2], lj: 0.12 }),
            ],
        };
        // der Ton jeder Strähne (HAAR_STRICH): die Melanin-Streuung und die Wurzel — jede Zeile jedes Stils, EIN Anker für HAAR_LOOK
        var zeilen = STILE[stil] || STILE.mittel;
        for (var zz = 0; zz < zeilen.length; zz++) {
            zeilen[zz].ton = HS.ton;
            zeilen[zz].wurzel = HS.wurzel;
        }
        return zeilen;
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  B1 REZEPTE (Vertrags-Form) — EIN Rezept "mensch" (das Lab ist ein
    //  Dial-Studio, kein Preset-Katalog: der Startzustand IST die Gattung):
    //  kind "koerper", s = die acht numerischen Dials, fx.gestalt = die
    //  String-Wahlen, fx.motion = das v1.1-Komponenten-Feld, fx.place
    //  {mode:"none"} (der Avatar spawnt nie per Worldgen).
    // ═══════════════════════════════════════════════════════════════════════
    var PRESETS = (function () {
        var s = {};
        var gestalt = {};
        for (var k in START_PARAMS) {
            if (!Object.prototype.hasOwnProperty.call(START_PARAMS, k)) continue;
            if (typeof START_PARAMS[k] === "number") s[k] = START_PARAMS[k];
            else gestalt[k] = START_PARAMS[k];
        }
        return {
            mensch: {
                kind: "koerper",
                lab: "Mensch (Da Vinci Studio)",
                s: s,
                fx: {
                    place: { mode: "none" },
                    gestalt: gestalt,
                    motion: { presets: JSON.parse(JSON.stringify(MOTION)) },
                    // PHYSIK-NAHT (rein additive DATEN-Zeile — Praezedenz: §8.5-Stufen-
                    // Zeile): DIE BEWEGUNGS-KOEFFIZIENTEN des Avatars als Gesetzbuch-
                    // Daten (byte-gleiche Zahlen des historischen Host-Satzes; Formel je
                    // Stat: base + (1 − dichte)·leicht + <zweite Achse>·mag — speed/jump
                    // lesen magieleitung, staminaMax liest waermeleitung). Der Wirt
                    // (STAT_FROM_TAGS) liest fail-soft: Kern kalt → seine Literale.
                    bewegung: {
                        // DIE VERBEN AUS DER GESTALT (nerv-bewegung, Meisterkarte 2
                        // mensch.sport.koerper S1): die Basis des Gehens, der Sprint-
                        // Faktor und das Abdruck-Tempo des Sprungs sind keine Literale
                        // mehr -- sie fallen aus dem Leib der START_PARAMS (`leibVerben`:
                        // Beinlaenge, Kraft ueber Gewicht, der Gang des Zweibeiners).
                        // Bis hier trugen sie die Eichung vom 17.07. als Zahl (1.15 /
                        // x4.5 / 2.6): der Mensch der Welt (dichte 1) ging 1.15 m/s,
                        // sprintete 5.18 und sprang 0.395 m gegen das Soll 1.5 / 6.8 /
                        // 0.53 (die Eichung rechnete mit 1.5, der Leib las 1.15).
                        // leicht/mag bleiben die Achsen der Tags (der leichte Leib).
                        speed: {
                            get base() {
                                return leibVerben().gehen;
                            },
                            leicht: 0.6,
                            mag: 0.25,
                        },
                        get sprintMul() {
                            var V = leibVerben();
                            return V.sprint / V.gehen;
                        },
                        jumpPower: {
                            get base() {
                                return leibVerben().abdruck;
                            },
                            leicht: 1.0,
                            mag: 0.5,
                        },
                        staminaMax: { base: 100, leicht: 60, mag: 40 },
                        // SCHWIMM-HEIMAT (rein additive DATEN-Zeile — Praezedenz: die
                        // Bewegungs-Koeffizienten oben): DIE WASSER-BEWEGUNG des Avatars
                        // als Gesetzbuch-Daten (byte-gleiche Zahlen des historischen
                        // Host-Satzes). tauchV/aufV m/s (Shift/Space), lerp Glaettung,
                        // Neutral-Auftrieb min(hubCap, max(-hubCap, vy*hubK) + d*tiefeK)
                        // mit d = min(tiefeCap, Tiefe), drag Horizontal-Daempfer je
                        // Schritt, taktZug/taktTreten der Schwimm-Phasentakt, lean die
                        // Koerper-Lehne (rad), pose die Kraul-Winkel des Rigs (Kopf,
                        // Arm-Zug/-Treten/-Absenkung/-Spreizung, Bein-Zug/-Treten/-Takt),
                        // ausdauerProS die Ausdauer-Kosten aktiver Zuege. Der Wirt liest
                        // fail-soft (_schwimmGesetz): Kern kalt -> seine Literale.
                        schwimmen: {
                            // REALITAETS-EICHUNG 17.07.: Tauchen/Auftauchen ~1 m/s,
                            // Hub-/Sink-Kappen menschlich (1.2/2 m/s), Kraul-Takt
                            // ~1.6 Zuege/s (war 3.2/3.2/2.5/8/5.0/2.3 -- Arcade).
                            tauchV: 1.0,
                            aufV: 1.0,
                            lerp: 0.25,
                            hubK: 0.45,
                            tiefeK: 0.18,
                            hubCap: 1.2,
                            tiefeCap: 2,
                            drag: 0.7,
                            taktZug: 1.6,
                            taktTreten: 0.9,
                            // NEU (Zensus 17.07., zwei Stamm-Altlasten fallen):
                            // speedMul = horizontales Wasser-Tempo relativ zum Gehen
                            // (war hartkodiert 0.55 im Stamm; real: Kraul 1.3 von
                            // Gehen 1.5); leanSoul = die Schwimm-Lehne der Compound-/
                            // Nicht-Rig-Seelen (war Stamm-Konstante SOUL_SWIM_LEAN).
                            speedMul: 0.85,
                            leanSoul: { moving: 0.5, idle: 0.22 },
                            lean: { zug: 0.6, treten: 0.3 },
                            pose: {
                                kopf: -0.35,
                                armZug: 1.3,
                                armTreten: 0.6,
                                armAb: 0.3,
                                armSpreiz: 0.5,
                                beinZug: 0.4,
                                beinTreten: 0.16,
                                beinTakt: 1.6,
                            },
                            ausdauerProS: 6,
                        },
                        // PARKOUR-HEIMAT (rein additive DATEN-Zeile): die Ninja-Park-
                        // Verben des Labs als reisende Gesetze -- Doppelsprung (Anzahl
                        // + Anteil an jumpPower), Wandsprung (Anteil + horizontaler
                        // Abstoss m/s), Klettern (W gegen die Wand: Steigtempo m/s +
                        // Ausdauer-Kosten je s), Rutsch (Taste C: Tempo-Boost ueber
                        // den Sprint [Lab 21/18], Dauer, Mindest-Fahrt). Der Wirt
                        // liest fail-soft: Kern kalt -> KEIN Parkour (byte-alt).
                        parkour: {
                            doppelspruenge: 1,
                            doppelsprungMul: 0.9,
                            wandsprungMul: 1.0,
                            // REALITAETS-EICHUNG 17.07.: Wand-Abstoss ~3 m/s,
                            // Klettern 0.6 m/s (war 6/3.2 -- Arcade; real klettert
                            // ein Mensch 0.3-0.5, sportlich 0.6), Rutsch-Eintritt
                            // ab 4.5 m/s (nur aus dem Lauf, nie aus dem Gehen).
                            wandAbstoss: 3,
                            kletterV: 0.6,
                            kletterAusdauerProS: 12,
                            // WANDKONTAKT-FRISCHE (Zensus 17.07., rein additiv):
                            // EIN Verfalls-Fenster fuer den Kapsel-Wand-Kontakt.
                            // Wandsprung (0.18) und Klettern (0.15) lasen divergente
                            // Stamm-Zwillinge -- vereint auf 0.18 (das Klettern haelt
                            // den Kontakt ohnehin frame-frisch, solange W drueckt).
                            kontaktFrischeSec: 0.18,
                            slideTempoMul: 1.167,
                            slideDauerSec: 0.68,
                            slideMinTempo: 4.5,
                            // RUTSCH-POSE (V18.485, rein additiv): der Koerper legt
                            // sich in den Gleit -- Lehne zurueck (rad, Ganzkoerper),
                            // Beine voraus (Hueftbeuge + Knie-Knick), ein Arm
                            // stuetzt hinten, der freie Arm balanciert, der Kopf
                            // haelt den Blick voraus. Wirt liest fail-soft: Feld
                            // fehlt (alter Kern) -> keine Pose (byte-alt).
                            slidePose: {
                                lehne: -0.85,
                                beinVor: 1.15,
                                knieKnick: 0.45,
                                armStuetz: -0.9,
                                armFrei: 0.4,
                                kopf: 0.55,
                            },
                        },
                        // LUFTKONTROLLE (Zensus 17.07., rein additive DATEN-Zeile):
                        // die vier C5-Gefuehls-Hebel der Beschleunigungs-/Brems-
                        // Kurven als Gesetzbuch-Daten (exp-Lerp 1-e^(-k*dt):
                        // kAcc Boden-Beschleunigung 25 ms bis 63 %, 98 % des Tempos
                        // in 0,1 s (die Anfahr-Rampe der Spiele, Source/Quake;
                        // leib.K1: kAcc 14 brauchte ~31 ms Sim bis 1 cm Gang, die
                        // Taste bis zum bewegten Leib im Bild p95 > 50 ms),
                        // kAccLuft die schwaechere Luftkontrolle, kBrake der
                        // Boden-Schlitter ~110 ms, kBrakeLuft laesst den Sprung-
                        // Bogen ballistisch). Der Wirt liest fail-closed
                        // (_bewegungsBlock).
                        luft: { kAcc: 40, kAccLuft: 4.5, kBrake: 9, kBrakeLuft: 1.5 },
                        // SPRUNG-FENSTER (Zensus 17.07., rein additiv): die zwei
                        // Plattformer-Toleranzen -- coyoteSec (Sprung kurz NACH
                        // der Kante) + bufferSec (Space kurz VOR der Landung
                        // gemerkt, feuert beim Aufsetzen). Byte-gleich zum
                        // historischen Host-Satz (0.3 / 0.12).
                        sprung: { coyoteSec: 0.3, bufferSec: 0.12 },
                        // DIE GANG-ZEILE DES ZWEIBEINERS (K07, Vertrags-Akt): die
                        // Zahlen des EINEN Gang-Gesetzes (tetrapoda gangSchritt/
                        // gangFuss, dieselbe Formel wie die Tiere) fuer den Menschen
                        // -- Schrittlaenge je Zyklus L*(schrittBasis + schrittFroude*
                        // v/sqrt(g*L)) mit L = gebaute Beinlaenge, der Tastgrad vom
                        // Gehen (0.6) zum Laufen (0.39) um Fr = laufFroude (Alexander
                        // 2004), maxWinkel deckelt den Fussweg (2*L*tan: +-27 Grad
                        // Bein-Winkel: die Huefte sinkt im Lauf <= 0.25 L; im Lauf
                        // faellt der Tastgrad mit dem Tempo, Weyand 2000), hub*L hebt den Fuss im Schwung (laufend
                        // hubLauf*L), beckenHub*L hebt das Becken ueber der Mitte des
                        // Stands (Gard 2004: 4-5 cm; tetrapoda gangBecken). Geeicht
                        // auf 1.34 m/s ~ 1.9 Schritte/s bei 0.7 m und 6 m/s ~ 3
                        // Schritte/s (Weidmann 1993). Der Eich-Faktor des
                        // Schritt-Blocks (Schritt 3.4 m, 0.34 Schritte/s) faellt.
                        gang: {
                            schrittBasis: 0.78,
                            schrittFroude: 1.89,
                            tastgrad: 0.6,
                            tastgradLauf: 0.39,
                            laufFroude: 0.5,
                            maxWinkel: 0.47,
                            hub: 0.12,
                            hubLauf: 0.3,
                            hubForm: 0.5,
                            beckenHub: 0.05,
                            // DAS ABROLLEN (tetrapoda gangRolle/gangVersatz): ab
                            // der Mitte des Stands hebt die Ferse, der Fuss rollt
                            // bis 0.7 rad (40 Grad) ueber den Ballen; ballen und
                            // knoechel sind der gebaute Fuss je Reichweite der
                            // Kette (Ballen 0.46 E vor, Sohle 0.30 E unter dem
                            // Knoechel bei 2.946 E Bein). Die Senke des Gehens
                            // faellt so von 0.105 auf 0.047 R (Gard 2004: 4-5 cm).
                            rollWinkel: 0.7,
                            fersenAb: 0.5,
                            ballen: 0.16,
                            knoechel: 0.1,
                            // DIE FERSEN-WIPPE (nerv-bewegung; tetrapoda
                            // gangFersen): der Fuss setzt mit der Ferse auf (die
                            // Zehen 0.35 rad = 20 Grad ueber dem Boden, Perry 1992)
                            // und rollt ueber die Ferse (0.07 R = 5.8 cm hinter dem
                            // Knoechel) bis zum flachen Fuss bei 0.2 des Stands
                            // (~12 % des Zyklus). Die Senke bei 1.58 m/s faellt so
                            // von 0.081 auf 0.061 L, der Hub bleibt 0.050 L.
                            ferse: 0.07,
                            fersenWinkel: 0.35,
                            fersenFlach: 0.2,
                            // DER SCHWUNG (nerv-schwung; tetrapoda gangFussFlach): die Tangente des Schwung-Fußes an seinen
                            // Enden höchstens 1 × S je Schwung — er überholt die Stand-Strecke nicht (Gehen 0,67 S: byte-gleich;
                            // im Sprint trug die Stand-Rate 3,9 S, der Fuß stand gestreckt 0,70 m hinter der Hüfte).
                            // schwungWechsel = der Anteil des Wegs Gehen → Sprint, den der Gangwechsel bei Fr 0,5 trägt
                            // (koerper `leibSchwung`): Gehen und Laufen sind zwei Mechaniken (Pendel und Feder, Cavagna
                            // 1977) — das Knie des Schwungs springt am Wechsel von ~60° auf ~90° (Novacheck 1998).
                            // schwungSpitze = der Anteil des Schwungs an der Spitze der Knie-Beugung des Bogens (Novacheck 1998: im
                            // Lauf um die Mitte des Schwungs, die Ferse unter dem Gesäß, danach hebt der Oberschenkel bis 70–90°;
                            // beim Gehen trägt der Weg des Fußes die Spitze, Perry 1992: 60° bei 73 % des Zyklus).
                            schwungTangente: 1,
                            schwungWechsel: 0.5,
                            schwungSpitze: 0.5,
                        },
                        // ZENSUS-REST (V18.488, rein additiv): taktCompound = die
                        // EINE Takt-Basis der zeit-getriebenen Compound-/Nicht-
                        // Rig-Gaenge (rad/s; war der divergente Stamm-Zwilling
                        // 5.5 lokal vs 5.0 Peer -- vereint auf 5.5, alle drei
                        // Leser haengen an derselben Emotions-Bruecke);
                        // klangTempoMin = die Schritt-Klang-Schwelle (m/s --
                        // darunter feuert kein Schritt; sein Klang ist das Gesetz
                        // SCHRITT im klang-Gesetzbuch aus der Stoff-Zeile).
                        schritt: { taktCompound: 5.5, klangTempoMin: 0.9 },
                        // AKTIONS-AUSDAUER (Zensus 17.07., rein additiv): die
                        // Ausdauer-Kosten EINER Maus-Arm-Aktion (Hieb/Abbau/
                        // Platzieren) im Pfad-Modus -- reist wie ausdauerProS/
                        // kletterAusdauerProS als Koerper-Kosten-Feld (war die
                        // Stamm-Konstante MOUSE_ACTION_STAMINA_COST). Byte-gleich 5.
                        aktionAusdauer: 5,
                        // STEILHANG-GESETZ (Zensus-Rest V18.488, rein additiv):
                        // was der Koerper BEGEHEN kann -- maxSlopeY = cos(max.
                        // Hangwinkel) der Boden-Normale (0.5 = 60 Grad; steiler
                        // => onSteepSlope: Input-Drossel + Hangabtrieb), malus =
                        // die Bewegungs-Drossel am Steilhang. Byte-gleich zu den
                        // historischen Stamm-Literalen (0.5 / 0.2).
                        hang: { maxSlopeY: 0.5, malus: 0.2 },
                        // LANDUNGS-GEFUEHL (Zensus-Rest V18.488, rein additiv):
                        // der Aufprall-Dip des Auges (View-Punch, Koerper faengt
                        // den Stoss) + die Kamera-Koerper-Glaettung -- dipProV m
                        // Dip je m/s Aufprall, dipMax der Deckel (harter Sturz),
                        // minTempo die Spuer-Schwelle (gate't auch den Landungs-
                        // Klang), erholK die Rueckfederung (~300 ms), kameraK
                        // die Auge-folgt-Koerper-Glaettung. Byte-gleich
                        // (0.022 / 0.32 / 2.5 / 8 / 14).
                        landung: { dipProV: 0.022, dipMax: 0.32, minTempo: 2.5, erholK: 8, kameraK: 14 },
                        // DER LEIB DER KAMERA (K06, rein additiv): die 3rd-Kamera ist
                        // eine Kugel vom Radius armRadiusM (m) -- sie haelt absolut so
                        // weit vor jeder Flaeche und ueber dem sichtbaren Boden (Wirt:
                        // _loopCamera, der Wurf _fieldRaycast radius; Lab: die Strecke
                        // Blickziel -> Kamera gegen die Park-Boxen, in Lab-Massen);
                        // armRuhe der Rest je Sekunde, den der Arm frei noch vor sich
                        // hat (Wirt: der gleitende Arm; Lab: die Kamera-Glaettung).
                        // Byte-gleich zum Wirt-Literal KAMERA_ARM_RUHE (0.0016).
                        kamera: { armRadiusM: 0.3, armRuhe: 0.0016 },
                    },
                    // KAMPF-QUARTETT (Spiegel-Zensus 17.07., rein additive DATEN-
                    // Zeile — Praezedenz: die Bewegungs-Koeffizienten oben): DIE
                    // KAMPF-STAT-KOEFFIZIENTEN des Koerpers als Gesetzbuch-Daten
                    // (byte-gleiche Zahlen des historischen Host-Satzes; Formel je
                    // Stat: base + dichte-Tag*dichte + haerte-Tag*haerte — Masse
                    // traegt HP/Stoss/Panzer, Haerte traegt Schaden/Panzer). Der
                    // Wirt (STAT_FROM_TAGS via _kampfKoeff) liest fail-soft:
                    // Kern kalt / Zeile fehlt -> seine byte-gleichen Literale.
                    kampf: {
                        hpMax: { base: 50, dichte: 60, haerte: 30 },
                        damage: { base: 5, dichte: 5, haerte: 15 },
                        knockback: { base: 1, dichte: 9, haerte: 2 },
                        defense: { base: 0, dichte: 8, haerte: 6 },
                        // EQUIP-FOLD-GEWICHTE (Zensus-Rest V18.488, rein
                        // additiv): wie stark das GEHALTENE Geraet (held),
                        // die Waffe/Ruestung/das Werkzeug einer KREATUR den
                        // Koerper-Compound praegen (Tag-Faltung vor
                        // STAT_FROM_TAGS) -- Koerper-Gesetz, kein Stamm-
                        // Literal. Byte-gleich (0.4 / 0.4 / 0.3 / 0.15).
                        fold: { held: 0.4, weapon: 0.4, armor: 0.3, tool: 0.15 },
                    },
                    // ANATOMIE-ANKER (Zensus-Rest V18.488, rein additiv): die
                    // SITZ-HUEFTE -- wie hoch das Koerper-ZENTRUM der sitzenden
                    // Pose ueber dem Sattelpunkt liegt (m; die M3-Sitz-Pose
                    // senkt die Huefte AUF den Sattel). Spieler-Anatomie,
                    // gefaehrt-skalen-unabhaengig; war die Stamm-Konstante
                    // SITZ_HIP_OFFSET. Byte-gleich 0.45.
                    anatomie: { sitzHipOffset: 0.45 },
                },
            },
        };
    })();


    // KONVERGENZ II — DIE FARB-WAHRHEITEN wohnen im Gesetzbuch (Schöpfer „es sind
    // noch immer nachbauten": die Stamm-KL-Tabelle und die Genom-Paletten waren
    // ZWILLINGE der Lab-Werte — gefallen; beide Leser lesen NUR noch hier):
    // MATERIAL_KLASSEN — die flachen Klassen-Farben der Lab-Materialien (Z.77,
    // verbatim: lips/eye/iris/cornea/socket/dark/joint/shadow); skin/hair reisen
    // als Genom/Wahl, shorts ist das Stamm-Würde-Band.
    // `seh` (Integration W8, additiv): die Seh-Klasse des Stoffs (phyto-core BUDGET_GESETZ.seh) — das Budget-Gesetz
    // faltet nur innerhalb EINER: das Auge (Augapfel · Iris · Pupille) nie in die Haut, die Haut-Akzente (Lippe ·
    // Augenhöhle · Furche · Gelenk · Schatten) nur in die Haut, die Hose nur in Stoff.
    var MATERIAL_KLASSEN = Object.freeze({
        lips: Object.freeze({ r: 0.4, seh: "haut" }), // K57: der Ton folgt der Haut (kopfToene), kein roter Fleck
        eye: Object.freeze({ c: 0xdcd5ca, r: 0.25, seh: "auge" }), // Welle 5: die Sklera (vorher 0xf5f5f0, linear 0,91 — Papier)
        // DER GLANZPUNKT DES AUGES (w28-auge): Sklera, Iris und Pupille sind in der Welt EIN Stoff (das Budget faltet die Seh-Klasse
        // „auge“, die Rauheit der Sklera gilt allen dreien) — darum tragen sie EINE Zahl. Mit 0,08 (glatt wie der Tränenfilm) ist
        // der Spiegel der Punkt-Sonne ein Fleck weit unter einem Bildpunkt: im Bild der Welt stand auf 0,9 m, die Sonne im Rücken
        // der Kamera, kein Glanz. Sichtbar wird er, wo die Keule ein bis zwei Bildpunkte deckt: 0,25 (ein heller Punkt in der
        // Pupille); 0,4 legt einen grauen Schleier über sie. Die Zahl ersetzt den Überstrahl der echten Sonne, den das Bild nicht kennt.
        iris: Object.freeze({ c: 0x2a4a6a, r: 0.25, seh: "auge" }),
        pupil: Object.freeze({ c: 0x000000, r: 0.25, seh: "auge" }),
        socket: Object.freeze({ r: 0.6, seh: "haut" }), // K57: ein Schatten der Haut (kopfToene), kein brauner Ring
        dark: Object.freeze({ c: 0x050000, r: 0.9, seh: "haut" }),
        joint: Object.freeze({ c: 0x806060, r: 0.6, seh: "haut" }),
        shadow: Object.freeze({ c: 0x8a5840, r: 0.7, seh: "haut" }),
        shorts: Object.freeze({ c: 0x4a5058, r: 0.8, seh: "stoff" }),
    });
    // SKIN_TONES / HAIR_COLORS — die Lab-Paletten (Z.63/Z.79, verbatim):
    // prettier-ignore
    var SKIN_TONES = {porzellan:{hex:0xe6c6ae,name:'Porzellan'},hell:{hex:0xe3b898,name:'Hell'},sand:{hex:0xd4a17e,name:'Sand'},karamell:{hex:0xc48566,name:'Karamell'},bronze:{hex:0xa86a4d,name:'Bronze'},umbra:{hex:0x7d4a33,name:'Umbra'},mahagoni:{hex:0x6a4230,name:'Mahagoni'},ebenholz:{hex:0x58392a,name:'Ebenholz'}};
    // prettier-ignore
    var HAIR_COLORS = {black:{base:0x141014,lt:0x2a2228,name:'Schwarz'},darkbrown:{base:0x2a1a10,lt:0x42291a,name:'Dunkelbraun'},brown:{base:0x472c18,lt:0x6b4226,name:'Braun'},chestnut:{base:0x6b3a1a,lt:0x8f5a2e,name:'Kastanie'},blond:{base:0xa9803f,lt:0xceac6a,name:'Blond'},platinum:{base:0xcfc097,lt:0xe8ddbf,name:'Platin'},ginger:{base:0x8a3b18,lt:0xb35e2a,name:'Rot'},grey:{base:0x6e6a66,lt:0x9a958f,name:'Grau'},white:{base:0xcecbc5,lt:0xeeece8,name:'Weiß'},blue:{base:0x244a8a,lt:0x4a78c0,name:'Blau'},pink:{base:0xb0497a,lt:0xd47aa6,name:'Pink'},teal:{base:0x1f6a66,lt:0x3a9a94,name:'Teal'}};

    // KONVERGENZ-WELLE: der 8-KH-Eigen-Atlas des Stamms (landmarks + humanSkeleton,
    // ~940 Z.) ist GEFALLEN — der EINE Mensch ist der Da-Vinci-Teile-Baum
    // (bauMensch + morphAuf, unten); beide Leser (Lab-Shell wie Stamm) bauen NUR
    // noch daraus. Kein zweites Anatomie-Gesetz mehr.

    // ════════════════════════════════════════════════════════════════════
    // DER HAUT-/HAAR-LOOK (Konsum-Tiefe, 19.07., rein additiv) — das SHADER-
    // Gesetz der Lab-Materialien als DATEN (verbatim-Zahlen aus
    // koerperstudio.js: matSkin [warmer SSS-Fresnel-Saum pow3 ×0.15,
    // Rauheit 0.62] und createDeepFurMat `deep_human_fur_v1` [Haar-Strähnen:
    // Spitzen-Rim pow3 + Spec pow8 ×0.3 über der Wurzel→Spitze-Achse]).
    // KONSUMENTEN: der Welt-Material-Resolver webt sie als Post-Licht-
    // Additive (dieselbe GLSL-Addition des Labs). MESHFREI §8: reine Zahlen.
    var HAUT_LOOK = Object.freeze({
        sssPow: 3,
        sssFarbe: Object.freeze([1.0, 0.4, 0.25]),
        // A4 (die Haut mit Tiefe): der Saum ist ein Additiv NACH dem Licht — er leuchtet im Schatten wie in der Sonne. Mit
        // 0,15 trug er auf der dunklen Haut im Schatten so viel Rot wie das Licht selbst: die Wange glühte, die Lippe ging
        // unter (Bild Δa* +1,2 ohne ihn), die Haut war flach. 0,05: Kontrast der Kopf-Haut im Bild 0,61 → 0,65 (Tafel mensch-kopf --echt).
        sssAmt: 0.05,
        // DIE HAUT STREUT ÜBER DIE GRENZE DES LICHTS (leib-ruhe 17, studio-stoff `_saumLichtModell`): das Licht reicht unter der Haut
        // um den Terminator, max(0, (N·L + w) / (1 + w)) statt max(0, N·L) — Green 2004 (GPU Gems 16) Haut w 0,2, Valve Half-Lambert
        // (Mitchell et al. 2006) die Grenze w 1; gewählt 0,5. Jede Haut trägt es: nah (skin, haut) und die Menge (der Leib, die Ecken
        // mit dem Ton der Haut). Bis hier fiel die Haut mit Lambert ins Dunkle: die Flanken des Untergesichts (ny −0,4 … −0,7, die
        // Mittags-Sonne 0–13 %) lasen als braune Schnauze, Wange 144/96/60 gegen die Hand 217/142/103 (sRGB, gesicht-nah).
        streuWrap: 0.5,
        // Vollendung (19.07.): der Clearcoat der Lab-Haut (matSkin: 0.12/0.6)
        // und das Atem-Noise-Displacement (snoise(pos·3 + t·0.1)·0.0035) —
        // verbatim aus koerperstudio matSkin.
        clearcoat: 0.12,
        clearcoatRoughness: 0.6,
        atem: Object.freeze({ freq: 3.0, amp: 0.0035, t: 0.1 }),
    });
    // DAS HAAR LIEGT (haar.K2 — die Strähnen-Kohärenz gegen die REF ref-haar; foundry-core `__streuGeo`): jede Strähne einer
    // Schalen-Zeile (`zi`, `nacken` in haarStreu) wurzelt auf der Kappe ihres Stils und LIEGT auf ihr, EIN Band dem Strich der
    // Zeile nach — sie SIND die Fläche des Haars (volle Dichte, je Strähne zwei Dreiecke statt vier der Kreuz-Karte), nur in der
    // Zone, in der die Kopf-Haut den Ton der Kappe trägt (der Ofen: `haarZone`, die Regel ihrer Farbe):
    //   liegt  [Höhe der Wurzel, Höhe der Spitze] über der Kappe (Kopf-Raum, 1 ≈ 0,21 m: 2,5 und 5,5 mm — die Lage der Strähnen,
    //          die Spitze über der nächsten Wurzel; tiefer begrub die Haut die Wurzeln an der Haarlinie)
    //   t      die Breite (Wurzel 1,8 t, Spitze 0,65 t je Seite: 9 und 3 mm)
    //   streu  die Streuung des Strichs (Anteil der Kreuz-Karten-Streuung) · faellt  die Schwere am Hinterkopf (dort
    //          liefe der Strich `d` sonst in die Normale: die Strähnen stünden in jede Richtung)
    //   rund   die Normale kippt zur Kante (rad): die Strähne ist rund, das Licht läuft quer über sie
    //   locke  [Locken je Umlauf, Ton ±]: Strähnen benachbarter Wurzel teilen den Ton ihrer Locke — auf 4 m (Third) ist die
    //          Strähne unter einem Pixel, die Locke 3 Pixel breit · ton  die Melanin-Streuung je Strähne (±)
    //   wurzel der Ton der Wurzel (die Lage darüber verdeckt sie; `haarAchse` liest an ihm die Ecken des Bands) — die Albedo
    //          des Haars bleibt sein Ton, wo man es sieht (Keratin mit Melanin, die Zeile haar der Albedo-Tafel).
    // Bis haar.K2 stand jede Strähne als Kreuz-Karte vom Kopf ab, die Wurzel bei 0,12 über die ganze Länge: das Bild zeigte das
    // Raster der Kappe statt Strähnen (Strich arm 0,28 / third 0,38 gegen die REF 0,44, Radeon 20d09a04), das Haar las dunkler als
    // Schwarz (Dunkelbraun: der Ton 0,0127, gerechnet über die Strähne im Mittel ≈ 0,006 — unter dem Band [0,01; 0,3]).
    var HAAR_STRICH = Object.freeze({
        liegt: Object.freeze([0.012, 0.026]),
        t: 0.012,
        streu: 0.5,
        faellt: 1,
        rund: 1.2,
        locke: Object.freeze([48, 0.3]),
        ton: 0.2,
        wurzel: 0.85,
    });
    // DAS LICHT DES HAARS (w26-haar-arm, Kajiya-Kay 1989 / Marschner 2003 / Scheuermann 2004; Leser: stamm `_haarLichtModell`, das
    // Labor `laborStoff`): an der Tangente der Strähne (koerper `haarAchse`) — wrap die Form N·L umwickelt, kd der Anteil sin(T, L) am
    // Diffusen, jit der Wurf je Strähne auf den Kipp der Lappen; R farblos (Keratin F0 0,046), TRT im Ton des Haars.
    // DER LAPPEN AM PIXEL (w27-haar-arm-2, `fuss` — Glanz-Antialiasing nach dem Fußabdruck: Toksvig 2005, Kaplanyan 2016,
    // Tokuyoshi & Kaplanyan 2019): deckt ein Pixel mehrere Strähnen, trägt es das MITTEL ihrer Lappen statt EINER gezogenen.
    //   breite  die mittlere Breite des Bands im Kopf-Raum ((1,8 + 0,65) × HAAR_STRICH.t je Seite: 9 mm an der Wurzel, 3 an der Spitze)
    //   px      [unter so vielen Pixeln je Strähne trägt das Pixel ihr Mittel ganz, über so vielen löst es sie auf]
    //   streu   die Streuung des Lappen-Arguments T'·H über die Strähnen EINES Pixels: der Wurf (jit/√3 = 0,115), die Rundung
    //           quer zur Strähne (|shift| × das Mittel von sin über ±rund ≈ 0,06) und die Streuung des Strichs (0,06–0,10 je
    //           Achse im Umkreis eines Pixels, gemessen an den 1215 Strähnen des Stils mittel) — √(0,115² + 0,06² + 0,10²) = 0,17
    //   flaeche der Anteil, um den das Licht des Haars unter dem Pixel (`unter` 1) zur Fläche geht — das Licht des Standard-Stoffs
    //           an der Normale der Kappe: die Tangente einer einzelnen Strähne trägt dort kein Licht mehr, das Mittel vieler ist die
    //           Fläche (die Ferne der Haar-Karten jeder Engine); aufgelöst (`unter` 0) trägt die Faser alles. Gemessen in DERSELBEN
    //           Welt (Radeon f8fa2154, Prüfplatz, das graue Haar des Ankers): das Licht der Fläche Kopf 0,4–1,4 %, Kajiya-Kay mit den
    //           geweiteten Lappen 1,7–2,5 %, ohne TRT 1,9 %, ohne beide Lappen 0,8 % — die Lappen flimmern, solange sie leben
    // Der Lappen weitet sich um sie (`haarLappen`): p' = p / (1 + p · streu² · unter), sein Band trägt dieselbe Energie, breiter
    // und flacher; der Wurf der einzelnen Strähne fällt mit `unter`, und mit `unter` geht das Licht zur Fläche (`flaeche`). Bis hier zog jedes Pixel EINE Strähne aus mehreren: der Lappen R (p 80, im Gipfel
    // 160-mal das Diffuse des dunkelbraunen Haars) flimmerte im Gang von Bild zu Bild (Radeon 890M, Prüfplatz Third,
    // gate:kamera-leib:echt K6: Kopf 9,6–10,6 % der Pixel über halb zum Grund; nur R 11,3 %; ohne R, nur TRT (p 20) und unter
    // dem Standard-Licht je 0,1 %).
    var HAAR_LOOK = Object.freeze({
        kk: Object.freeze({
            wrap: 0.5,
            kd: 1,
            jit: 0.2,
            fuss: Object.freeze({ breite: 2.45 * HAAR_STRICH.t, px: Object.freeze([1.5, 4]), streu: 0.17, flaeche: 1 }),
            R: Object.freeze({ farbe: Object.freeze([0.046, 0.046, 0.046]), shift: -0.1, p: 80 }),
            TRT: Object.freeze({ amt: 0.5, shift: 0.1, p: 20 }),
        }),
    });
    // DER RAHMEN DER STRÄHNE (w25-haar-albedo; Leser: der Welt-Stoff über stamm `_haarAchse`, das Labor `laborStoff`): das Gesetz
    // der Ecken des Bäckers (foundry-core `__streuGeo`: je Band vier Ecken — zwei an der Wurzel im Ton × HAAR_STRICH.wurzel, zwei
    // an der Spitze im Ton) rückwärts gelesen. Je Ecke [Achse, Länge]: die Achse 0 an der Wurzel, an der Spitze die Länge des Bands
    // (die Feder des Winds liest sie, haar.K3), die Länge an jeder Ecke (Achse ÷ Länge = der Anteil Wurzel → Spitze, den der Glanz
    // der Spitze liest). Die Farbe kann die Achse nicht tragen: jede Strähne trägt ihren eigenen Ton (HAAR_STRICH ton, locke) über einer
    // Wurzel von 0,85 — bis hier lasen Welt und Labor den Anteil als Ton ÷ Ton-Anker und maßen den Würfel des Tons (der Glanz
    // schaltete je Strähne ganz an oder aus: das dunkelbraune Haar stand weiß, haar.K2#1). Eingaben je Ecke: Lage und Farbe
    // (xyz hintereinander), Ton (`menschTon`). Ein Vierer im Ton des Haars, dessen Farben dem Gesetz nicht folgen, ist ein Bruch
    // (gezählt) — außer er ist eine Fläche in einem Ton (die Kappe der Grobstufe). Rückgabe { achse (Float32Array, 2 je Ecke), zahl,
    // bruch }. DIE TANGENTE (w26-haar-arm, Kajiya-Kay): je Ecke `tangente` [x, y, z, Wurf] — die Richtung Wurzel → Spitze (die Mitte der Spitze
    // − die Mitte der Wurzel, Einheit) und der Wurf der Strähne; das Licht des Haars läuft an ihr, nie an der Normale (`_haarLichtModell`).
    function haarAchse(lage, farbe, ton, normale) {
        var n = ton.length,
            haarTon = menschTon("hair"),
            wz = HAAR_STRICH.wurzel,
            A = new Float32Array(n * 2),
            TA = new Float32Array(n * 4),
            zahl = 0,
            bruch = 0;
        var gleich = function (x, y) {
            return Math.abs(x - y) <= 1e-5 + 2e-3 * Math.abs(y);
        };
        for (var i = 0; i + 3 < n; i += 4) {
            var haar = true,
                k,
                f;
            for (k = 0; k < 4; k++) haar = haar && Math.round(ton[i + k]) === haarTon;
            if (!haar) continue;
            var gesetz = true,
                flach = true;
            for (f = 0; f < 3; f++) {
                var c0 = farbe[i * 3 + f],
                    c1 = farbe[(i + 1) * 3 + f],
                    c2 = farbe[(i + 2) * 3 + f],
                    c3 = farbe[(i + 3) * 3 + f];
                gesetz = gesetz && gleich(c0, c1) && gleich(c2, c3) && gleich(c0, wz * c2);
                flach = flach && gleich(c1, c0) && gleich(c2, c0) && gleich(c3, c0);
            }
            if (!gesetz && flach) continue;
            if (!gesetz) {
                bruch++;
                continue;
            }
            var d = [0, 0, 0];
            for (f = 0; f < 3; f++)
                d[f] = (lage[(i + 2) * 3 + f] + lage[(i + 3) * 3 + f] - lage[i * 3 + f] - lage[(i + 1) * 3 + f]) / 2;
            var l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
            // der Wurf der Strähne (−1 … 1, ein Hash ihrer Nummer — die Lage der Ecken bleibt): er kippt ihre Glanz-Lappen (HAAR_LOOK)
            var h = Math.sin((i >> 2) * 12.9898 + 78.233) * 43758.5453,
                wurf = 2 * (h - Math.floor(h)) - 1;
            // DIE TANGENTE FOLGT DER BIEGUNG (`normale`, die Normalen der Ecken — der Bäcker legt sie je Ende auf die Normale der
            // Schale, gekippt um ±rund): die Strähne liegt als Bogen auf der Kappe, ihr Band ist seine Sehne; an jedem Ende ist die
            // Tangente die Sehne ohne den Anteil der Normale dieses Endes (die Sehne eines Kreisbogens liegt in der Ebene aus Tangente
            // und Normale). Wurzel und Spitze tragen so verschiedene Tangenten (mittel: 3,4 cm auf 9 cm Radius, 22°), der Glanz liegt
            // als Band quer über benachbarten Strähnen statt jede Strähne ganz zu zünden (Scheuermann 2004: die Glanz-Bänder des
            // Haars folgen der Tangente längs der Strähne; Marschner 2003: der Lappen R ist 5–10° breit). Ohne Normalen die Sehne.
            var te = [d, d];
            if (normale && l > 0)
                for (var e = 0; e < 2; e++) {
                    var nn = [0, 0, 0],
                        q = i + 2 * e;
                    for (f = 0; f < 3; f++) nn[f] = normale[q * 3 + f] + normale[(q + 1) * 3 + f];
                    var nq = nn[0] * nn[0] + nn[1] * nn[1] + nn[2] * nn[2],
                        dn = nq > 1e-12 ? (d[0] * nn[0] + d[1] * nn[1] + d[2] * nn[2]) / nq : 0,
                        t3 = [d[0] - nn[0] * dn, d[1] - nn[1] * dn, d[2] - nn[2] * dn];
                    if (t3[0] * t3[0] + t3[1] * t3[1] + t3[2] * t3[2] > 1e-4 * l * l) te[e] = t3;
                }
            for (k = 0; k < 4; k++) {
                A[(i + k) * 2] = k < 2 ? 0 : l;
                A[(i + k) * 2 + 1] = l;
                var tk = te[k < 2 ? 0 : 1],
                    tl = Math.sqrt(tk[0] * tk[0] + tk[1] * tk[1] + tk[2] * tk[2]);
                for (f = 0; f < 3; f++) TA[(i + k) * 4 + f] = tl > 0 ? tk[f] / tl : 0;
                TA[(i + k) * 4 + 3] = wurf;
            }
            zahl++;
        }
        return { achse: A, tangente: TA, zahl: zahl, bruch: bruch };
    }
    // DER LAPPEN AM PIXEL ALS GESETZ (w27-haar-arm-2, HAAR_LOOK.kk.fuss; Leser: stamm `_haarLichtModell`, das Labor `laborStoff`):
    // die Zahlen eines Glanz-Lappens der Potenz p. Der Leser rechnet mit `unter` (0 das Pixel löst die Strähne auf … 1 es deckt
    // mehrere) die halbe Potenz h = halb / (1 + weite · unter) — der Lappen ist (1 − cos²)^h, sin^p' mit p' = 2h — und die Norm
    // norm · √((2h + 1,5) / fuss): das Band des Lappens über den Versatz trägt √(2π / (p + 1,5)), geweitet dieselbe Energie; mit
    // unter 0 steht genau sin^p · (p + 2) / 2π. Der Lappen
    // der Faser trägt den Anteil 1 − unter · flaeche (den Rest trägt die Fläche, `kk.fuss.flaeche`).
    function haarLappen(p, kk) {
        var F = (kk || HAAR_LOOK.kk).fuss;
        return {
            halb: p / 2,
            weite: F ? p * F.streu * F.streu : 0,
            flaeche: F ? F.flaeche : 0,
            norm: (p + 2) / (2 * Math.PI),
            fuss: p + 1.5,
        };
    }
    // DAS FLIMMERN DER LAPPEN (rein, w27-haar-arm-2; Leser: `haarGlanzSelbsttest`): EIN Pixel deckt viele Strähnen, jedes Bild
    // zieht EINE. Je Lappen entlang seines Glanz-Bands (der Versatz d des Arguments T'·H der Mittel-Strähne) das Mittel und die
    // Streuung seines Werts über die gezogene Strähne — ihr Strich streut um `strich` je Achse (gemessen 0,06–0,10), ihre Normale
    // kippt um ±HAAR_STRICH.rund quer zur Strähne, ihr Wurf ist ±1 × (1 − unter). Rückgabe je Lappen { flimmern: die größte
    // Streuung × sein Gewicht im Licht (R: die Luma seiner Farbe; TRT: amt × die Luma des Tons `ton`), energie: sein Band über den
    // Versatz, gipfel }. `rechne` (optional) ersetzt den Wert des Lappens (die Mutanten des Selbsttests).
    function haarFlimmern(kk, unter, ton, rechne) {
        var saat = 12345;
        var zieh = function () {
            saat = (Math.imul(saat, 1664525) + 1013904223) >>> 0;
            return saat / 4294967296;
        };
        var gauss = function () {
            return Math.sqrt(-2 * Math.log(zieh() + 1e-12)) * Math.cos(2 * Math.PI * zieh());
        };
        var wert =
            rechne ||
            function (G, u, cos2) {
                var h = G.halb / (1 + G.weite * u);
                return Math.pow(Math.max(1 - cos2, 0), h) * G.norm * Math.sqrt((2 * h + 1.5) / G.fuss) * (1 - u * G.flaeche);
            };
        var rund = HAAR_STRICH.rund,
            strich = 0.08,
            D = [0, 0.1, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9],
            aus = {};
        [
            ["R", kk.R, 0.2126 * kk.R.farbe[0] + 0.7152 * kk.R.farbe[1] + 0.0722 * kk.R.farbe[2]],
            ["TRT", kk.TRT, kk.TRT.amt * ton],
        ].forEach(function (z) {
            var L = z[1],
                G = haarLappen(L.p, kk),
                mittel = [],
                max = 0,
                energie = 0;
            // die Mittel-Strähne: T entlang y, um den mittleren Kipp zur Normale z; H senkrecht zu ihr, um d zu ihr geneigt
            var kz = (L.shift * Math.sin(rund)) / rund,
                kl = Math.sqrt(1 + kz * kz),
                Tm = [0, 1 / kl, kz / kl];
            var hx = 0.7,
                hy = -0.7 * Tm[1] * Tm[2],
                hz = 0.7 * (1 - Tm[2] * Tm[2]),
                hl = Math.sqrt(hx * hx + hy * hy + hz * hz);
            for (var di = 0; di < D.length; di++) {
                var d = D[di],
                    w = Math.sqrt(1 - d * d),
                    H = [(hx / hl) * w, (hy / hl) * w + d * Tm[1], (hz / hl) * w + d * Tm[2]],
                    m = 0,
                    q = 0,
                    n = 8000;
                for (var i = 0; i < n; i++) {
                    var a = (2 * zieh() - 1) * rund,
                        kipp = (2 * zieh() - 1) * (1 - unter) * kk.jit + L.shift,
                        tx = strich * gauss() + Math.sin(a) * kipp,
                        tz = strich * gauss() + Math.cos(a) * kipp,
                        tl = Math.sqrt(tx * tx + 1 + tz * tz),
                        th = (tx * H[0] + H[1] + tz * H[2]) / tl,
                        v = wert(G, unter, th * th);
                    m += v;
                    q += v * v;
                }
                m /= n;
                mittel.push(m);
                max = Math.max(max, z[2] * Math.sqrt(Math.max(q / n - m * m, 0)));
            }
            for (var e = 1; e < D.length; e++) energie += ((mittel[e] + mittel[e - 1]) / 2) * (D[e] - D[e - 1]);
            aus[z[0]] = { flimmern: max, energie: energie, gipfel: mittel[0] };
        });
        return aus;
    }
    // DER SELBSTTEST DES GLANZES UNTER DEM PIXEL (w27-haar-arm-2; Leser: diag-kamera-laub K5 über `lichtSelbsttest`): das Gesetz
    // HAAR_LOOK.kk hält, die Mutanten fallen beim Namen. Die Szene ist die von K6 (gate:kamera-leib:echt): der Prüfplatz, Third, die
    // Kappe 6,4 m vor dem Auge, 1280 × 720 in der Skala der Szene 0,75 — ein Pixel 1,8 cm, die Strähne 0,3 Pixel breit (unter 1);
    // das Haar in beiden Tönen der Welt: Dunkelbraun (das Rezept, 0,0127 — dort trägt R das Flimmern) und Hellgrau (der Anker des
    // Spielers am Prüfplatz, 0,6 — dort TRT, im Ton des Haars). Geeicht an K6 (Kopf je Probe, Soll ≤ 5 %): dunkel ohne Fußabdruck
    // R 0,197 — GTX 1050 bis 11,0 %; grau mit den geweiteten Lappen TRT 0,031 — Radeon bis 5,9 % (debea1a5, ROT; main dort bis
    // 2,7 %); die Fläche 0. HAAR_FLIMMERN_MAX liegt darunter.
    //   1 aufgelöst (unter 0) steht der Lappen des Vorgängers: sin^p · (p + 2) / 2π, bit-gleich
    //   2 am Prüfplatz flimmert kein Lappen über HAAR_FLIMMERN_MAX
    //   3 der geweitete Lappen selbst (ohne die Fläche) hält die Energie seines Bands (±10 %), sein Gipfel fällt
    //   Mutanten: ohne Fußabdruck (`fuss` fehlt: der Stand w26) · ohne die Fläche (flaeche 0: die Lappen leben am Prüfplatz) · ohne
    //   die Weitung (streu 0) · die Norm des geweiteten Lappens ohne die Wurzel ((p' + 2) / 2π: das Band verlöre Energie)
    var HAAR_FLIMMERN_MAX = 0.02;
    function haarGlanzSelbsttest() {
        var v = [],
            kk = HAAR_LOOK.kk,
            mit = function (f) {
                return Object.assign({}, kk, { fuss: Object.assign({}, kk.fuss, f) });
            },
            ton = 0.0127,
            grau = 0.6,
            pz = function (x) {
                return (+x).toFixed(4);
            };
        var G = haarLappen(kk.R.p, kk),
            c2 = 0.03;
        if (Math.pow(1 - c2, G.halb) * G.norm * Math.sqrt((2 * G.halb + 1.5) / G.fuss) !== Math.pow(1 - c2, kk.R.p / 2) * ((kk.R.p + 2) / (2 * Math.PI)))
            v.push("Haar: aufgelöst steht nicht der Lappen sin^p · (p + 2) / 2π");
        var d = haarFlimmern(kk, 1, ton),
            h = haarFlimmern(kk, 1, grau);
        ["R", "TRT"].forEach(function (l) {
            if (!(d[l].flimmern <= HAAR_FLIMMERN_MAX && h[l].flimmern <= HAAR_FLIMMERN_MAX))
                v.push("Haar: der Lappen " + l + " flimmert am Prüfplatz " + pz(d[l].flimmern) + " (dunkel) · " + pz(h[l].flimmern) + " (grau) > " + HAAR_FLIMMERN_MAX);
        });
        var frei = haarFlimmern(kk, 0, ton),
            weit = haarFlimmern(mit({ flaeche: 0 }), 1, ton);
        ["R", "TRT"].forEach(function (l) {
            if (!(Math.abs(weit[l].energie / frei[l].energie - 1) <= 0.1 && weit[l].gipfel < frei[l].gipfel))
                v.push("Haar: der geweitete Lappen " + l + " hält die Energie seines Bands nicht (" + pz(frei[l].energie) + " → " + pz(weit[l].energie) + ")");
        });
        // die Mutanten: jede fällt an ihrem Maß
        var ohne = haarFlimmern(Object.assign({}, kk, { fuss: null }), 1, ton);
        if (!(ohne.R.flimmern > HAAR_FLIMMERN_MAX)) v.push("Haar-Mutante: der Lappen R ohne Fußabdruck bleibt ungenannt (" + pz(ohne.R.flimmern) + ")");
        var leben = haarFlimmern(mit({ flaeche: 0 }), 1, grau);
        if (!(leben.TRT.flimmern > HAAR_FLIMMERN_MAX)) v.push("Haar-Mutante: die Lappen ohne die Fläche bleiben am Prüfplatz ungenannt (TRT grau " + pz(leben.TRT.flimmern) + ")");
        var schmal = haarFlimmern(mit({ flaeche: 0, streu: 0 }), 1, ton);
        if (!(schmal.R.flimmern > 1.5 * weit.R.flimmern))
            v.push("Haar-Mutante: der Lappen ohne die Weitung bleibt ungenannt (R " + pz(schmal.R.flimmern) + " gegen " + pz(weit.R.flimmern) + ")");
        var norm = haarFlimmern(mit({ flaeche: 0 }), 1, ton, function (g, u, cos2) {
            var hh = g.halb / (1 + g.weite * u);
            return (Math.pow(Math.max(1 - cos2, 0), hh) * (2 * hh + 2)) / (2 * Math.PI);
        });
        if (!(norm.R.energie / frei.R.energie < 0.9)) v.push("Haar-Mutante: die Norm ohne Wurzel bleibt ungenannt (Energie " + pz(norm.R.energie) + ")");
        return v;
    }
    // DER SELBSTTEST UNTER DEM LICHT (Leser: diag-kamera-laub K5): das Gesicht (`gesichtSelbsttest`) und der Glanz des Haars
    function lichtSelbsttest() {
        return gesichtSelbsttest().concat(haarGlanzSelbsttest());
    }

    // ════════════════════════════════════════════════════════════════════
    // DIE GESTALT DES MENSCHEN NAH (Welle 5, „der Mensch nah: Hände, Gesicht, Augen"): die Maße, mit denen bauMensch
    // Hand, Arm, Kopf, Gesicht und Hals-Rahmen baut, und die Raster, mit denen der Ofen Kopf und Hände zu EINER Haut
    // gießt — als DATEN (MESHFREI §8), gemessen an der Anthropometrie (erwachsener Mann 1,80 m). labProportionen,
    // labMorph und labLandmarks bleiben eingefroren (gate:koerper-kern); die Faktoren wirken im Bau.
    //   hand: mass skaliert jede Länge der Hand, breite zusätzlich Mittelhand, Finger-Abstand und -Dicke (vorher 1,45×
    //     zu lang und 1,8× zu breit — die Rechen-Hand der Tour) · Unterarm und Handgelenk trägt seit w28-leib-kanon das Profil der Liste
    //     (LEIB_RELIEF; ihre Zeilen `unterarm`, `handgelenk` fielen) · fuss
    //     (w28-leib-kanon): der Fuß ist FORM, nicht 12 Kugeln — `formen` im Raum des Knöchel-Gelenks (E; x zur Außenseite,
    //     y hoch, z nach vorn; die Sohle liegt footBelowAnkle 0,30 unter dem Gelenk), je Zeile [Name, r, Halbachsen-Skala,
    //     Lage, Drehung, nur bloß (die Form gehört dem bloßen Fuß: kein Schuh liest sie, die Menge färbt sie wie das Bein)]: Fessel (der Fuß schließt um das Sprunggelenk und taucht auf dessen Höhe unter die Haut des Unterschenkels — kein
    //     Kragen, wo das Bein im Fuß steckt, und kein Stück, das beim Abrollen aus der Wade tritt), Ferse (Fersenbein), die zwei Knöchel (innen höher und weiter vorn als außen), Spann (die Rampe vom
    //     Sprunggelenk zum Ballen), Außenrand (der fünfte Strahl liegt auf, innen steht das GEWÖLBE frei), Vorfuß (EINE Platte bis
    //     unter die Zehen) und Großzehen-Ballen, die vier kleinen Zehen als EIN Block (außen kürzer) und die große Zehe; `auswaerts` dreht den Fuß
    //     um das Lot (rad, der Stand zeigt leicht nach außen). Länge Ferse bis Zeh 1,0 E = 0,151 Hk (MENSCH_SOLL fuss),
    //     Ballen-Breite 0,39 E ≈ 10 cm, Ferse 0,25 E ≈ 6,6 cm (Richtwerte UNGEPRÜFT). Bis hier: Ferse, Mittelfuß und zehn
    //     Zehen-Perlen als rohe Kugeln, 12 480 Dreiecke nah, die große Zehe am rechten Fuß außen · fussHaut: Raster und
    //     Verrundung der EINEN Fläche je Fuß (der Ofen gießt sie wie die Hand-Haut; 1 Einheit ≈ 0,26 m: 7,9 mm, 9 mm) ·
    //     leibHaut.vox BLEIBT 0,06 (w28-leib-kanon, gemessen): seit dem Haushalt trägt der nackte Leib alle 17 776 Dreiecke, die
    //     sein Raster gießt (bis hier 7 726) — ein feineres Raster (0,055: 21 156 · 0,05: 25 175) brächte an der Zeile nur 18 237
    //     (+2,6 %), kostete den Guss 5 bis 20 % und brach bei 0,055 an der Naht des Halses (der hagere Alte: acht Ränder statt eines).
    //   kopf: mass = die Kopf-Skala (vorher 0,92: ein Sechs-Kopf-Comic-Mensch, kopfH 0,16 Hk statt 0,13), breite = die
    //     Quer-Skala (der Schädel war 1,5× zu breit) · auge: mass = Augapfel-Skala in der Kopf-Gruppe (vorher 2,3× der
    //     natürliche — die Kulleraugen), abstand = Faktor auf eyeDist = headSeg/1,618 (vorher 1,8× der Pupillen-Abstand),
    //     pupille = Pupillen-Radius-Faktor (die Pupille war 0,7 der Iris statt ~0,35), hoehle = Augenhöhle über dem Ball.
    //   gesicht: lippe = Fülle der Lippen (vorher zwei Würste), lippeZurueck = Lippen, Philtrum, Mundwinkel hinter ihrer
    //     alten Lage (sie lagen fast in der Ebene der Nasenspitze), oberkiefer = Vorstand unter der Nase, wange = die
    //     Wangen-Polster, naseTiefer/brauHoch = die Gesichts-Drittel (die Nasen-Basis lag 0,18 headSeg zu hoch, die
    //     Braue zu tief), kiefer/kieferBreite/kieferTiefe = der Kiefer-Körper (er hing als Doppelkinn unter dem Kinn),
    //     kinnZurueck = das Kinn hinter die Unterlippe.
    //   rumpf: brustkorb/nacken = Höhen-Faktoren der Brustkorb-Ellipse und des oberen Rückens (beide reichten bis ans
    //     Kinn — jede Hülle über ihnen verschluckte den Hals).
    //   w21-leib-bau (DER LEIB IM KANON, Drillis & Contini 1966 nach Winter 2009 Abb. 4.1, `_kopfLage`): kopf.mass 0,75 → 0,70 —
    //     der Scheitel steht auf H, der Kopf misst 0,130 H (vorher 0,839 E über einem Kinn, das der Ofen auf der Höhe des Labors
    //     hielt: der Mensch maß 6,28 statt 6,07 E, 7,49 Köpfe). rumpf.brust = die Höhe der Brust-Ellipse (ihr Scheitel lag 0,18 E
    //     über der Drosselgrube, der Hals stand hinter einem Sims), pecTiefer = der Schlüsselbein-Teil des Brustmuskels unter das
    //     Schlüsselbein. hals = der Hals als EINE geneigte Röhre von der Hals-Wurzel (`unten` unter ihr) bis in den Kopf (`inKopf`
    //     über das Kinn), r (× der Hals-Dicke labMorph neckThick) und tief (Tiefe/Breite, Körper-Einheiten), `laenge` = die Röhre
    //     ragt über ihre Enden (das Ellipsoid des Zylinders spitzt dort zu), z = [unten, oben] (vorn +); scm = der Kopfnicker als
    //     Schrägzug [Brustbein-Kopf relativ zur Hals-Wurzel, Warzenfortsatz relativ zum Kinn, Radius] — vorher zwei senkrechte
    //     Stäbe vorn am Hals, die Kugel neckMain endete unter dem Kinn. schluesselbein = [innen] an der Drosselgrube, [aussen] an
    //     der Schulterhöhe (relativ zur Hals-Wurzel), Radius — der Zylinder des Labors stand fast senkrecht (seine Drehung kippte
    //     die Achse y nur 29°): zwei Pfähle neben dem Hals bis 0,13 E unter das Kinn. rumpf.trapTiefer = der Trapez-Muskel und der
    //     obere Rücken unter die Schulterhöhe, nacken 0,56 (vorher 0,6) — ihre Buckel stiegen über das Kinn und rissen die Naht in
    //     drei Ringe; schulter = der Deltamuskel je Seite (tiefer unter die Schulterhöhe, hoch × 1,1 seiner Höhe, breit und tief ×
    //     seiner Breite und Tiefe, aussen nach außen) — sein Scheitel stand 5,245 E hoch, über dem Kinn.
    //   leibHaut (w21-leib-bau, DIE HAUT IST EIN GUSS — foundry-core `__leibHaut`): die Haut des Leibs ist EIN glattes Feld über
    //     jedem Primitiv von Rumpf, Hals, Gliedern und Kopf (derselbe SDF-Guss wie das Gesicht, das Tier und die Menge). vox = das
    //     Raster des Leibs (Körper-Einheiten, 0,06 E ≈ 1,7 cm; die Grobstufe × 1,6), blend = die Verrundung der Nähte zwischen den
    //     Muskeln, dicke = die Haut über den Muskeln (Unterhaut: 0,06 E ≈ 1,7 cm — so weit lag die Punkt-Splat-Haut im Median über
    //     ihren Primitiven: Bein 0,068, Arm 0,066, Hals 0,054; das Gesicht IST die Haut und trägt keine), reich = wie weit ein
    //     Primitiv seine Ecken wiegt (× 1/0,3 seines Radius: die Gewichte der Haut). naht = wo das feine Raster des Gesichts (der
    //     Kopf-Raum, kopfHaut) das des Leibs trifft: eine Ebene `unterKinn` unter dem tiefsten Punkt des Kopfs (Kinn, Kiefer), um
    //     `neigung` rad nach hinten gekippt (vorn tiefer: der Ring folgt dem Unterkiefer zum Nacken, ein waagrechter schnitt den
    //     Nacken über der Haar-Kante); dort schließt ein Reißverschluss von Dreiecken die Ringe beider Raster zu EINER Haut —
    //     der Leib endet in genau einem Ring (`zylinder` × der Radius des Halses um seine Achse: was die Ebene außerhalb schneidet,
    //     die Arme der Spreiz-Pose, bleibt ganz); über `band` unter der Naht (die Hals-Wurzel) wächst das Gewicht des Kopfs bis 1
    //     an ihr (der Hals folgt dem Kopf), die Normalen am Ring trägt das Feld des Kopfs. Bis w21-leib-bau waren Kopf und Leib
    //     zwei Häute, die sich nie berührten (der Kopf schwebte: 31 von 36 Sektoren um den Hals ohne Berührung, die Fuge bis 9,5
    //     cm, kein Hals-Gewicht am Kopf); das Urteil `leibUrteil` (gate:mensch-anatomie LEIB).
    //   kopfHaut: Raster und Verrundung im Kopf-Raum (1 Einheit ≈ 0,21 m: 5,5 mm, 12 mm — das Budget koerper L0 hält),
    //     mundSpalt = halbe Breite der Mund-Linie als Anteil des Abstands der Lippen-Mitten · hoehleSaum = wie weit (in
    //     Halbachsen über ihrem Rand) die Haut um das Auge den Ton der Höhle trägt (A4: sie liegt unter der Haut) · brauSaum =
    //     [seitlich, Höhe] wie weit über ihre Haare hinaus die Haut den Ton der Braue trägt (mensch.K4) · brauBogen = der Bogen
    //     unter der Braue trägt keinen Ton der Höhle (die Haut zwischen Brauen-Haar und Lid-Falte, ~8 mm: auf 6 m ein Bildpunkt —
    //     vorher grenzte die dunkle Höhle an die helle Braue, und ihr Ring las im Bild die Braue) · verdeckung = was die
    //     Haut selbst verdeckt, empfängt weniger Licht (mensch.K4: die Falte unter der Nase, die Mund-Linie, der Winkel des Auges;
    //     das Feld der Haut entlang seines Gradienten und, um `oben` zur Hoch-Achse gekippt, unter dem, was über ihr hängt —
    //     der Brauen-Bogen über der Höhle, die Nase über der Oberlippe —, je in `stufen` Schritten von `schritt`, im Mittel der
    //     beiden Strahlen × `staerke` (2: jeder Strahl ganz), über `frei` der Ton genau; `kanal` = der Anteil der FALTE (der
    //     Gradient-Strahl) je Kanal R·G·B: die Haut streut das Licht unter ihrer Fläche in die Falte, Rot am weitesten (Jensen
    //     2001, Haut: mittlere freie Weglänge R 3,67 · G 1,37 · B 0,68 mm; Anteil = Weglänge G / Weglänge des Kanals, höchstens 1)
    //     — die Falte wird dunkel und rot, nie schwarz; der Überhang (der Strahl nach oben: die Nase über der Oberlippe) wirft
    //     Schatten und nimmt alle Kanäle ganz. Bis w4-mensch-gesicht nahm die Falte alle Kanäle ganz: die Mund-Linie trug Ecken
    //     (0, 0, 0), im Bild las nur der Saum des Lichts, grau — Rot und Dunkel des Munds tauschten gegeneinander) · rund = DIE
    //     VERRUNDUNG JE FORM (leib-ruhe 8, der Kopf des Menschen; foundry `__leibHaut`): vor der Mitte des Kopfs (`vor`, Kopf-Raum
    //     z) verschmilzt jede Form der Haut mit dem Gesicht um `anteil` ihrer kleinsten Halbachse, höchstens `max`, nie unter
    //     `blend` — die weiche Vereinigung (Quilez, polynomielles smin) mit EINEM Radius für alle verband Nase, Wange und Kinn
    //     zu 12 mm schmalen Kehlen zwischen prallen Kuppen (der Knet-Klumpen); der Bildhauer verschleift jede Form in ihrer
    //     eigenen Größe. Schädel, Kappe und Hals bleiben bei blend (am Bild: die Haar-Zone schrumpfte, wo sie mitrundeten); höchstens
    //     um den Abstand ihrer Mitte zum nächsten Augapfel über `auge` hinaus — der Rand der Orbita bleibt Knochen (KOPF_SOLL
    //     augenVorstand, Hertel: die Hornhaut 16–18 mm vor dem seitlichen Rand; die volle Rundung der Wangen-Kuppe hob die Haut im Ring
    //     um das Auge, afro an den Rändern des Genoms 0,0075 gegen ≥ 0,01) · haarVor = über der Linie des Haars zählt die Kappe um
    //     haarVor ihres Radius näher (foundry `naechstes` · `__mengenLeibAusFeld`): die Haut über der Linie ist Kopfhaut, auch wo die
    //     Stirn vor das Ellipsoid der Kappe tritt (KOPF_SOLL haarDeckung) · handHaut: Raster und
    //     Verrundung im Körper-Raum (1 Einheit ≈ 0,29 m: 4,4 mm, 6 mm; die Welt bewegt die Finger nicht — bis w28-leib-kanon 3,5 mm:
    //     die Zeile der Hand, `haushalt`, trägt 3 000 Dreiecke je Hand, das feinere Raster goss 9 984 und kostete ein Zehntel des Gusses).
    //   K57 (KOPF_SOLL): kopf.mass 0,72 → 0,75 (8,05 → 7,6 Köpfe) · auge.abstand 0,7 → 0,8 (die Lücke eine Augenbreite) ·
    //     auge.zurueck = der Augapfel tiefer in der Höhle (er stand 0,056 kH vor der Haut) · schaedel.hoch = die Kalotte
    //     höher (das Hirn über den Augen) · gesicht.unten = das Untergesicht zur Nase gestaucht (Lippe, Kiefer, Kinn; der
    //     Kopf sinkt, das Kinn bleibt am Hals) — die Augen auf halber Kopfhöhe · ohr: mass/tiefer = das Ohr zwischen
    //     Augen- und Nasenlinie (es reichte 0,15 kH über die Augen) · augeRaster = das Raster der Augäpfel, Iris, Pupillen
    //     und Höhlen im Ofen (12×8: ein Auge von 24 mm trägt keine 520 Dreiecke).
    //   w28-kopf-kalotte (KOPF_SOLL kalotteBreite · kalotteHalt · scheitelHalt · ohrStand, gemessen von `kalotteUrteil` am kahlen
    //     Guss): DIE KOPFBREITE GEHÖRT DER KALOTTE — schaedel.breit = die Breite der Schädel-Kugel (× ihr Radius), schaedel.hinten =
    //     ihre Mitte hinter der Mitte des Kopfs (die größte Breite liegt hinter der Ohr-Linie; ohne den Versatz drängt die breite Kugel
    //     vorn an die Augen: augenVorstand 0,021 → 0,008 an den Rändern des Genoms, die Kappe des Afro griff ins Gesicht) ·
    //     schaedel.schlaefe = die Außenkante der Schläfe / die halbe Breite der Kalotte (die Schläfe liegt IN ihr) · ohr.ab = der Ansatz
    //     des Ohrs vor der Seite der Kalotte auf seiner Höhe (`kalSeite`), ohr.neig = seine Neigung (oben steht es ab, das Läppchen
    //     liegt an). Bis hier trug die Schläfe die Breite (ihre Außenkante 0,484 vor der Kugel 0,402, Kopf-Raum): das spitze Ei mit
    //     Schläfen-Lappen — die Kuppel hielt auf 0,76–0,80 kH 0,760 ihrer Breite, auf 0,86–0,90 kH 0,628; jetzt 0,882 und 0,715, die
    //     Breite 0,651 kH (MENSCH_SOLL kopfB 0,0866 H am Bau). QUELLE UNGEPRÜFT: die Bänder nach Farkas/ANSUR aus dem Gedächtnis des
    //     Arbeiters (eu–eu 152 mm / v–gn 232 mm = 0,655); die Bestätigung an der Quelle steht aus. Am Bild widerlegt: die Mitte der
    //     Kugel höher (Pilzkopf, das Ohr begraben), ein zweites Scheitelbein hinter der Kugel (die Strähnen wurzeln auf EINER Schale
    //     und lagen darunter begraben), der Versatz 0,06 (das Gesicht als Maske, augenVorstand 0,038).
    //   w28-gesicht (KOPF_SOLL lidSpalt · haarHaube · hautFleck; die Töne am Guss samt Verdeckung gegen die Wange):
    //     auge.lid = { oben, unten, winkel, hinten } — das Lid ist eine SCHALE hinter dem Augapfel (`_lidSchale`): ihr Schnitt mit ihm
    //     ist der Rand des Lids, in der Mitte auf `oben`/`unten`, an den Winkeln (halbe Breite `winkel`) auf der Höhe der Mitte, ihre
    //     Mitte um `hinten` zurück — die Mandel der Lidspalte (Höhe / Breite 0,61 → 0,44), das Weiß steht nur in den Winkeln. Bis
    //     hier lagen zwei flache Ellipsoide über und unter dem Augapfel, ihr vorderer Rand HINTER seiner Fläche (der Starr-Blick).
    //     Der Lidschlag WANDERT (`lidLage`, Wirt und Labor lesen ihn): bis hier stauchte er die Höhe des Lids — das Auge ging auf.
    //     auge.lidRand.saum 0,06 → 0,02 (die Wimpern-Linie; an der Schale berührt das ganze Lid den Augapfel).
    //     kopfHaut.verdeckung.staerke 2 → 1 (jeder Strahl zählt halb) und hoehleSaum 0,8 → 0,4: die Haut-Ecken neben dem Mund unter
    //     60 % des hellen Tons 15,7 % → 0,4 % (hautFleck), die dunkelste Ecke unter dem Kinn 0,00 → 0,42 der Wange (der dunkelrote
    //     Schlitz am Hals), die Höhle im Band (KOPF_TON.hoehle ΔL −8 → −4, Δa 5 → 3: am Guss samt Verdeckung −9,6 / 3,6).
    //     gesicht.lippe 0,55 → 0,4 (das Lippenrot 11,6 + 15,5 mm → 8 + 11 mm) und KOPF_TON.lippe [−7, 13, 2] → [−8, 9, 2] (am Guss
    //     Δa* 11,9 → 8,8) · gesicht.naseSpitze 0,8 · naseFluegel 1,3 → 1,05 (leib-ruhe 8, Borman 1999, 1 050 junge Erwachsene: die Nasenbreite al-al ≈ 0,25 der Jochbein-Breite zy-zy, die Mundbreite ch-ch ≈ 1,5 al-al — bei 1,3 las al-al/zy-zy 0,30 und ch-ch/al-al 1,33, die Knollennase; 1,05: 0,242 und 1,64) · naseRuecken [oben, unten] — die Nase trägt Wurzel, Rücken,
    //     Spitze und Flügel statt eines Pfostens mit Kugel. HAAR_GRENZE (`haarGrenze`): die Kappe des Haars zählt nur über der
    //     Linie von Schläfe und Nacken — in der Kopf-Haut der Nah-Stufe, im Leib der Menge und als Netz der Grobstufe (foundry
    //     `__unterHaarGrenze`); bis hier trug der Afro seinen Ton über Wange, Kiefer und Hals (haarHaube 0,40). Am Maß widerlegt:
    //     der Nasenrücken als gedrehter Zylinder — eine Ruhe-Drehung am registrierten Teil `noseBr` änderte, wie der Leib gelesen
    //     wird (gate:mensch-anatomie F11 wurde vakuös: achselfalteVorn 0 → 5,96 unter derselben Mutante); die Kopplung ist nicht
    //     geklärt.
    //     DAS LID AM NETZ (KOPF_SOLL lidSchulter · lidZu, am eigenen Bild der Welt gefunden — `lidSpalt` misst die Schale, nie das
    //     Netz): lidRaster = { w, h, um } — der Ofen gießt das Lid auf seinem Raster und um `um` größer (es umschreibt seine
    //     Schale). Auf dem Augen-Raster 12×8 mit Ecken AUF der Schale griff das Lid an den Winkeln zu kurz, das Weiß stand als
    //     eckiger Lappen über den Rand (lidSchulter 0,167; die flachen Lider von main 0,019 — sauber, aber starr): jetzt 0,097
    //     (der Rest ist die Wölbung der Iris unter dem Oberlid). auge.lid.woelbung = der Weg der Schale nach vorn beim Schluss
    //     (`lidLage` → [y, z]): Iris und Pupille stehen 0,146 · 0,150 vor der Mitte des Auges, die Fläche des geschlossenen Lids
    //     bei 0,115 — die Iris stand durch das geschlossene Lid (lidZu 0,90 ohne die Wölbung, jetzt 0). Die Lider tragen den Ton
    //     der Kopf-Haut an ihrem Ort (foundry `hautTonAn`: Höhle, wo die Haut um das Auge sie trägt, samt Verdeckung) — im hellen
    //     Haut-Ton lasen die Schalen in der dunkleren Höhle als Scheiben um das Auge. Am Bild widerlegt: die Schale weit hinter
    //     dem Auge (hinten 0,12, der Schnitt steiler) — zwei Ballons über und unter dem Auge.
    //     DAS GESICHT DER GROBSTUFE (w28-gesicht-grob, KOPF_SOLL grobAugeFrei · grobLose · grobToene · grobKopfDreiecke, am Ofen L1 — der
    //     Leib ab 40 m und vor dem ersten Weltbild): sie goss den Kopf auf dem Raster des Leibs (0,096 E), das kein Gesicht trägt —
    //     eine glatte Blase über Augen und Höhlen, davor lose Nasen-Kugeln, Lippen-Scheiben, Falten-Stäbe und Höhlen-Kugeln, kein
    //     Ton auf der Haut. Jetzt gießt sie den Kopf wie die nahe: kopfHaut.voxGrob = ihr Raster des Gesichts als Vielfaches des
    //     nahen (1,25: der Mund liest; ab 1,9 fallen Nasenspitze und Flügel aus dem Raster und stünden wieder lose davor),
    //     lidRaster.grob = das Raster ihrer Lider mit seinem `um`, haushalt.kopfGrob = ihr Deckel. grobAugeFrei = der Anteil des
    //     Kastens um den Augapfel, in dem das Auge von vorn frei steht (0 unter der Blase) · grobLose = Dreiecke am Kopf, die
    //     weder Haut noch Auge noch Lid sind · grobToene = der Anteil der Töne Lippe, Höhle, Braue, Haar auf der Haut des Kopfs
    //     · grobKopfDreiecke = was starr am Kopf hängt (der Deckel und das Band der Naht).
    //     DAS AUGE IN SEINER HÖHLE, DIE WANGE DAVOR (w28-wange, KOPF_SOLL orbitaOben · orbitaUnten · wangeVor · lidHinterRand; gemessen
    //     von der Linse am Guss L0 im Profil durch die Pupille, in Augapfel-Radien R ≙ 12 mm, `orbitaAmGuss`). DIE QUELLE DES SOLLS:
    //     Matros, Momoh, Yaremchuk, „The Aging Midfacial Skeleton“ (Facial Plast Surg 2009) — am jungen Erwachsenen steht die Haut über
    //     dem oberen Höhlenrand im Mittel 10 mm VOR der Hornhaut, die über dem unteren Höhlenrand 3 mm DAHINTER, die Kuppe der Wange
    //     2 mm DAVOR (der positive Orbita-Vektor nach Jelks & Jelks: die Wange in oder vor der Ebene der Hornhaut; dahinter ist das
    //     eingefallene Gesicht). Die Bänder: das Mittel ± 2 mm (± 0,17 R — bis 2 mm Unterschied der Projektion gelten in der
    //     Exophthalmometrie als normal), die Wange nie hinter der Hornhaut (≥ 0). lidHinterRand = der Scheitel des geschlossenen
    //     Oberlids hinter dem Lineal von der Braue auf den vordersten Punkt unter dem Auge (> 0: das Lid berührt es nicht; 1 R wäre das
    //     versunkene Auge). Bis hier: orbitaUnten 0,63 (7,5 mm), wangeVor −0,96 (11,6 mm HINTER der Hornhaut), lidHinterRand −0,13 —
    //     unter der Pupille fiel die Haut von Augen- bis Mundhöhe 1,3 R zurück, die Mittags-Sonne (74,2°, dem Gesicht zugewandt)
    //     traf 40 % der Wange (mittleres N·L 0,053): das Untergesicht des Bewohners stand als dunkle Maske, der Augapfel als Buckel
    //     vor Stirn und Wange. Jetzt trägt die Wange ihre Kuppe (MENSCH_GESTALT.gesicht.wangeKuppe · wange) und die Brauenwulst
    //     steht 0,005 weiter vor (brauWulst): orbitaOben 0,80 · orbitaUnten 0,34 · wangeVor +0,24 · lidHinterRand +0,58, an beiden
    //     Rändern des Genoms im Band; die Sonne trifft 68 % der Wange (N·L 0,228). Die engsten Nachbarn: augenVorstand (afro an den
    //     Rändern des Genoms 0,011 gegen ≥ 0,01 — was im Ring um das Auge vorrückt, senkt ihn) und hautFleck (jede Stufe unter der
    //     Kuppe verdeckt das Feld).
    //     DAS GESCHLOSSENE LID (w28-auge, KOPF_SOLL lidWulst): Iris und Pupille waren Kugeln, ihre Front 0,146 · 0,150 vor der Mitte
    //     des Auges (Augapfel 0,12) — die starre Schale musste sie decken und ritt 0,04 vor: geschlossen stand das Lid als dunkle
    //     Kugel vor dem Gesicht (lidWulst 0,29 Augapfel-Radien über dem Augapfel). Jetzt sind Iris und Pupille flache Ellipsoide
    //     (auge.iris.flach · pupilleFlach = ihre Halbachse nach vorn als Anteil des Radius, vor · pupilleVor = ihre Mitte): der
    //     sichtbare Rand der Iris bleibt 0,053, ihr Scheitel steht bei 0,124, der der Pupille bei 0,1255 (die Wölbung der
    //     Hornhaut, 3–5 % des Radius), hoch 0,832 hält sie rund (der Augapfel ist 1,1 hoch); woelbung 0,013 → lidWulst 0,065.
    //     DAS WEISS AUF 6 M (KOPF_SOLL augeWeiss = der Anteil der freien Lidspalte, den die Sklera hell trägt, am Netz): 0,22 —
    //     auf 6 m ist das je Winkel ein halber Bildpunkt, im Bild der Welt trägt das Augen-Band höchstens Luma 47 gegen Haut
    //     25–40 (die flachen Lider von main: 125, der Starr-Blick). Widerlegt an Zahl und Bild: der Saum des Lid-Schattens unter
    //     statt in der Spalte (0,220 → 0,224), die Sklera ohne Schatten (im Bild der Welt kein Weiß auf 6 m), der Lid-Rand und
    //     die Verdeckung der Lider ohne Ton (kein Unterschied auf 6 m), das Auge 10 % größer (0,250, und augenSpalt 0,78 < 0,9
    //     an der Menge). Das Band hält den Stand: darunter kneift das Auge, darüber starrt es.
    //   A4 (KOPF_SOLL augeFrei im BILD): auge.lid = [oben, unten], die Lid-Ränder an den Limbus (Augen-Raum, Augapfel 0,12) —
    //     das Oberlid (Mitte 0,07, Halbachse 0,049) schnitt die Iris (0,07) bei 0,048, das Unterlid bei −0,055: drei von
    //     neun Iris-Ringen oben, zwei unten lagen hinter den Lid-Wülsten (das Bild 0,48 frei); +0,045 / −0,035 legt die
    //     Ränder auf 0,085 / −0,085: die Iris samt Blick-Zittern ±0,002 UND der Kante eines Pixels (TAAU-Zittern, die Iris
    //     ~10 px im Gesicht-Bild; +0,035 / −0,025 maß 0,73–1,0 je Schuss) frei in der Lidspalte, das Lid deckt den Augapfel
    //     darüber und darunter. gesicht.mundTiefer = der Mund (Lippen, Philtrum, Mundwinkel, Oberkiefer-Mitte) tiefer:
    //     die Nasen-Basis saß AUF der Oberlippe (sn–sto 0,19 von sn–gn statt 0,31–0,33, Farkas) — die Oberlippe lag im
    //     Schatten unter der Nase und hinter ihr (im Bild Δa* 0,7).
    //   mensch.K4 (das Gesicht auf 6 m): auge.iris = die Iris kreisförmig (hoch 1 → 0,8 wie ihre Breite: sie stand als Oval 14,4 mm
    //     hoch über 11,6 mm breit, Farkas 11,7 mm rund) und um `vor` nach vorn, bis ihr freier Teil 11,4 mm misst (die Pupille
    //     folgt ihr) — auf 6 m reichte die Iris ±0,86 px um ihre Mitte bis an die Zeilen der Lider · auge.schatten = das Lid
    //     beschattet den Augapfel: Sklera und Iris tragen unter dem Lid `tief` ihres Tons, im Saum (Augen-Raum, über dem
    //     Lid-Rand) weich auf ihren Ton (die Verschattung durch Lid und Wimpern, die das Licht nie zeichnet: die Kaskade wirft im
    //     Gesicht keinen Millimeter) · auge.lidRand = der Rand des Lids am Augapfel (die Wimpern-Linie, die Falte zwischen Lid
    //     und Auge): die Haut des Lids trägt `tief` ihres Tons, wo sie den Augapfel berührt, im Saum weich auf ihn — vorher lag
    //     das Unterlid als heller Sims in der Mittags-Sonne (L* 30 über der Wange im Schatten, 8–13) und nahm der Iris ihre
    //     untere Zeile; der Saum 3 → 6 mm, `tief` 0,35 → 0,25 (die Haut des Unterlids unter der Wölbung des Augapfels: auf 6 m
    //     las sein Sims noch L* 25 und gewann den Bildpunkt unter der Iris) · auge.zurueck 0,04 → 0,03 (der Augapfel 2 mm vor,
    //     augenVorstand 0,024 → 0,032: auf 6 m deckte die Haut des inneren Augenwinkels zwei der sechs Bildpunkte der Iris,
    //     augeFrei 0,76) · kopfHaut.mundSpalt 0,35 → 0,45 (die Mund-Linie trägt auf 6 m einen Bildpunkt).
    //   w12-gesicht (das Gesicht im Bild misst unter seinem Licht, auf 6 m sind Lippe und Höhle unaufgelöst — kein Zug des Gesichts
    //     wird mehr für den Bildpunkt auf 6 m verzerrt): auge.lid [0,045, 0,035] → [0,03, 0,025] — das Oberlid liegt am oberen
    //     Rand der Iris, das Unterlid an ihrem unteren (vorher Sklera rings um die Iris: der Starr-Blick, Lid-Spalt 0,128 über
    //     einer Iris von 0,112); augeFrei am Strahl der Kamera bleibt 1 (0,7 m und die Kamera des Spiels, Radeon, 4 von 4 Schüssen;
    //     [0,02, 0,02] las an der Kamera des Spiels 1 von 7 Schüssen 0,754) · kopfHaut.mundSpalt 0,45 → 0,15: die Lippen sind
    //     geschlossen, die Mund-Linie ein Strich — die Spalte trug 45 % der Lippen-Ecken als dunkle Innenlippe, das Bild zeigte
    //     ein Loch (0,7 m lippeA 1,5–2,5 unter dem Licht des Gesichts).
    // prettier-ignore
    // DIE RUHE DER HAND (leib-ruhe 3; Leser: der Bau der Hand, `bauMensch`), rad: mcp = die Beugung des Grundgelenks am Zeigefinger,
    // kaskade = je Finger zum kleinen hin mehr, pip/dip = Mittel- und Endgelenk, faecher = die Spreizung von Finger zu Finger,
    // daumenVor/daumenAb = der Daumen vor die Handfläche und von der Mittelhand (ANGENOMMEN: so liegt er dem Zeigefinger an, 11° zu dessen
    // Grundglied), daumenBeuge = sein Endgelenk, mittelhand = die Breite der Mittelhand gegen ihren Guss (bis hier trug der Fächer der Finger
    // die Hand-Breite des Kanons, MENSCH_SOLL handB — liegen die Finger an, trägt sie die Mittelhand). Gebeugt wird zur Handfläche: +z des
    // Baus, im Stand die Seite am Schenkel (STAND.ruhe.pronation); der Daumen sitzt an der Speichen-Kante, außen am Bau.
    // (Lee & Jung 2014, Int J Occup Saf Ergon 20:91, Tafel der Ruhe-Stellungen der Hand: Grundgelenk 45–70° gebeugt, Mittel- und Endgelenk 10°)
    var HAND_RUHE = Object.freeze({ mcp: 0.96, kaskade: 0.058, pip: 0.17, dip: 0.17, faecher: 0.05, mittelhand: 1.04, daumenVor: 0.85, daumenAb: 0.3, daumenBeuge: 0.2 });
    // DIE LÄNGE DES DAUMENS (leib-ruhe 4; Leser: `bauMensch`): der freie Daumen gegen den Zeigefinger. Bis hier 0,48: er endete als Ballen am Handgelenk.
    // („Investigating Normative Measurements of the Thumb and Index Finger to Aid in Reconstructive Surgery“, PMC12309929, 161 rechte Hände: Daumen 6,6 cm, Zeigefinger 9,0 cm = 0,73; Männer 7,3 ÷ 9,5 = 0,77, Frauen 6,3 ÷ 8,7 = 0,72 — das Band 0,72 … 0,77)
    var HAND_MASS = Object.freeze({ daumenZuZeige: 0.75 });
    // prettier-ignore
    var MENSCH_GESTALT = Object.freeze({
        hand: Object.freeze({ mass: 0.67, breite: 0.8 }),
        // prettier-ignore
        fuss: Object.freeze({ auswaerts: 0.09, formen: Object.freeze([
            Object.freeze(["fessel", 0.16, Object.freeze([0.925, 1, 0.97]), Object.freeze([0, -0.06, -0.01]), null, true]),
            Object.freeze(["ferse", 0.17, Object.freeze([0.68, 0.8, 1]), Object.freeze([0.012, -0.164, -0.135]), null]),
            Object.freeze(["knoechelInnen", 0.09, Object.freeze([0.6, 1, 0.95]), Object.freeze([-0.103, -0.01, 0]), null]),
            Object.freeze(["knoechelAussen", 0.1, Object.freeze([0.5, 1, 0.8]), Object.freeze([0.108, -0.05, -0.04]), null]),
            Object.freeze(["spann", 0.3, Object.freeze([0.42, 0.35, 1]), Object.freeze([-0.012, -0.132, 0.13]), Object.freeze([0.31, 0, 0])]),
            Object.freeze(["aussenrand", 0.3, Object.freeze([0.235, 0.2, 1]), Object.freeze([0.085, -0.24, 0.1]), Object.freeze([0, 0.06, 0])]),
            Object.freeze(["vorfuss", 0.24, Object.freeze([0.77, 0.29, 1]), Object.freeze([0, -0.232, 0.4]), Object.freeze([0, 0.15, 0])]),
            Object.freeze(["ballenGross", 0.11, Object.freeze([0.7, 0.64, 1]), Object.freeze([-0.1, -0.228, 0.42]), null]),
            Object.freeze(["zehen", 0.125, Object.freeze([1, 0.38, 0.72]), Object.freeze([0.045, -0.252, 0.575]), Object.freeze([0, 0.3, 0])]),
            Object.freeze(["grossZehe", 0.105, Object.freeze([0.6, 0.48, 1]), Object.freeze([-0.1, -0.25, 0.59]), Object.freeze([0, 0.05, 0])]),
        ]) }),
        kopf: Object.freeze({ mass: 0.7, breite: 0.86 }),
        auge: Object.freeze({ mass: 0.5, abstand: 0.8, pupille: 0.55, hoehle: 1.15, zurueck: 0.03, lid: Object.freeze({ oben: 0.042, unten: 0.05, winkel: 0.112, hinten: 0.042, woelbung: 0.013 }),
            iris: Object.freeze({ hoch: 0.832, vor: 0.1, flach: 0.343, pupilleVor: 0.1169, pupilleFlach: 0.39 }), schatten: Object.freeze({ saum: 0.015, tief: 0.15 }),
            lidRand: Object.freeze({ saum: 0.02, tief: 0.25 }) }),
        schaedel: Object.freeze({ hoch: 0.08, breit: 1.165, hinten: 0.02, schlaefe: 0.955 }),
        ohr: Object.freeze({ mass: 0.755, tiefer: 0.082, ab: 0.02, neig: 0.18 }),
        augeRaster: Object.freeze({ w: 12, h: 8 }),
        lidRaster: Object.freeze({ w: 16, h: 10, um: 1.032, grob: Object.freeze({ w: 8, h: 6, um: 1.121 }) }),
        gesicht: Object.freeze({
            // DAS PROFIL (leib-ruhe 18; Leser: bauMensch — Braue, Nase, Oberkiefer, Lippen, Kinn stehen an seinen Punkten, nicht an
        // eigenen Versätzen): Glabella G · Nasion N · Pronasale Prn · Subnasale Sn · Stomion · Ls · Li · Pogonion Pg′ im Kopf-Raum
        // (1 Einheit ≈ 207 mm bei 1,77 m). Die Bänder: Legan & Burstone 1980 (J Oral Surg 38:744) G–Sn : Sn–Me′ = 1, Konvexität
        // G–Sn–Pg′ 12 ± 4°, Ls 3 ± 1 mm und Li 2 ± 1 mm vor Sn–Pg′, Nasolabial 102 ± 8°; Powell & Humphreys 1984 nasofrontal
        // 115–130°, nasofazial 30–40°, nasomental 120–132°; der Orbita-Rand 5–10 mm vor der Hornhaut. Bis hier trug jedes Teil
        // seinen eigenen Versatz (naseTiefer 0,05 · mundTiefer · lippeZurueck · kinnZurueck · brauWulst 0,365): die Brauenwulst
        // stand 14 mm vor der Hornhaut und nur 6 mm hinter der Nasenspitze, G–Sn : Sn–Me′ 1,54, das Kinn 7 mm vor der Lippe
        // der Nase — Neandertaler-Wulst über einer Schnauze, der Nasen-Schatten lag bei 56° Sonne auf dem Mund.
        profil: Object.freeze({ glabellaVor: 0.043, randVor: 0.052, pgHinterSn: 0.0145, aKehle: 0.01, konvex: 12, nasofazial: 39, nasionUnterG: 0.11, nasionHinterG: 0.035,
            spitzeUeberSn: 0.05, snSto: 0.32, lippeVor: Object.freeze([0.0145, 0.0097]) }),
        // DIE BREITEN NACH MASS (leib-ruhe 25; Farkas, nordamerikanische Erwachsene, Mann: Mundbreite ch-ch 53,3 ± 3,3 mm, Nasenbreite
        // al-al 34,7 ± 2,6 mm): die Oberlippe trägt ch-ch (mundBreite: 55,6 mm, mit dem Genom mund 53,9–58,9), die Flügel al-al (34,5 mm).
        // Der Mund hält dabei sein Verhältnis zum Pupillen-Abstand (KOPF_SOLL mundZuPupille ≥ 0,78 an jedem Rand des Genoms; bei 1,23
        // las der schmale Rand 0,7425 — das Gesetz trägt die Pupillen mit 68,7 mm weiter als das Mittel, Dodgson 2004: 63,4 mm).
        // Bis hier 56,0 mm (mit dem Genom bis 59,3: der breite Mund als Schnabel) und 31,8 mm (die gekniffene Nase).
        // leib-ruhe 27 (NIOSH 2004, Zhuang & Bradtmiller, Tafel 8, Frau/Mann): naseWurzel = die halbe Breite der Wurzel am Sellion
        // (16,3/16,6 ± 2 mm; bis hier lief der Rücken spitz ins Nasion aus, 21/19 mm Wand mit dem Dreieck daneben) · naseFluegel
        // die Flügel (33,2/36,6 ± 4 mm), flach gegen die Wange (die Kante zur Wange knickte 103°, LEIB_SOLL hautUeberschlag) ·
        // gonion = der Abstand der Kieferwinkel zur Breite des Kiefers (Mann 120,4 ± 10,4 mm; bis hier 101,9 mm, der Kiefer lief
        // spitz ins Kinn); der Winkel ist eine Kante des Ramus (0,6 × 1,3), als Kugel stand er im Profil als Beule unter dem Ohr.
        // Am Netz L0 je 10 Samen je Geschlecht: 57 → 14 von 220 Marken außerhalb ±2 SD.
        lippe: 0.4, naseSpitze: 0.8, naseFluegel: 1.25, naseWurzel: 0.05, gonion: 1.2, mundBreite: 1.3, naseRuecken: Object.freeze([0.025, 0.065]), oberkiefer: 0.78, untenAnker: 0.05,
            // DIE WANGE (w28-wange; die Quelle des Solls: KOPF_SOLL orbitaUnten · wangeVor): ihre Kuppe (`wangeKuppe`: die Masse vom unteren
            // Höhlenrand bis neben den Mund, oben vorgeneigt um `neig`) und die Wange darunter (`wange`, bis zum Kiefer) — je Halbachsen
            // `mass` × Radius `r` an `lage` [x, t, z], die Höhe t zwischen Kiefer (0) und Wangen-Höhe cheekY (1). Bis hier trug die Wange
            // eine Kugel von 0,82 des Lab-Maßes hinter dem Jochbein: unter der Pupille fiel die Haut von Augen- bis Mundhöhe 1,3 Augapfel-
            // Radien zurück, die Mittags-Sonne (74,2°) traf 40 % ihrer Fläche — das Untergesicht stand als dunkle Maske.
            wange: Object.freeze({ r: 0.14, mass: Object.freeze([0.57, 0.85, 0.6]), lage: Object.freeze([0.21, 0.3, 0.265]) }),
            wangeKuppe: Object.freeze({ r: 0.16, mass: Object.freeze([0.78, 0.96, 0.75]), lage: Object.freeze([0.185, 0.692, 0.287]), neig: 0.7 }),
            brauHoch: 0.028, kiefer: 0.72, kieferBreite: 0.78, kieferTiefe: 0.85, unten: 0.84 }),
        schulter: Object.freeze({ gelenk: 0.82 }),
        bein: Object.freeze({ abstand: 0.55 }),
        // DER HALS IST TIEFER ALS BREIT UND SCHMALER ALS DER KIEFER (leib-ruhe 20): von vorn 88,8 ± 10 mm breit (zwischen den
        // Kopfwicker-Wülsten), 126,9 mm tief (Ringknorpel bis Dornfortsatz; die Kontrollgruppe einer Schlafapnoe-Studie der Hals-Maße),
        // der Kiefer am Gonion 106 ± 7 mm (Mann), 97,7 ± 6,5 mm (Frau; CT-Studie, 110 Erwachsene, dergipark) — Band: Breite 0,050–0,058 H, Tiefe ÷
        // Breite 1,2–1,45, der Kieferwinkel steht frei über ihm. Der Kopfwender (`scm`) setzt hinter dem Ohr am Warzenfortsatz an,
        // von vorn hinter dem Kieferwinkel. Bis hier: Rohr 0,13 E, Tiefe 0,92 der Breite, der Kopfwender oben 0,17 E zur Seite — der
        // Hals stand am Start 0,42 E breit (0,069 H), 0,39 tief, so breit wie das Untergesicht bis zum Ohr (eine Säule); jetzt 0,345 E
        // (0,057 H), 0,41 tief, der Kopf springt darüber auf 0,52 E. „Trapez zum Hals“ (LEIB_RELIEF.lappen) hebt sich 0,5 → 0,55.
        hals: Object.freeze({ r: 0.09, tief: 1.4, unten: 0.08, inKopf: 0.12, laenge: 1.3, z: Object.freeze([-0.04, -0.01]),
            scm: Object.freeze([Object.freeze([0.04, -0.01, 0.12]), Object.freeze([0.10, 0.17, -0.05]), 0.03]) }),
        // DER KRAGEN HEBT DEN FUSS DER RAMPE (leib-ruhe 29, foundry `__halsUeberKragen`): die Rampe des Kopfs beginnt `kragen` über dem
        // höchsten Kragen (das Bündchen eines Rundhals-Kragens 1,5–2,5 cm, Fertigungs-Tafel 2026: 0,06 E sind 1,2 cm am Kind, 1,7 cm
        // am Erwachsenen), höchstens bis `kragenBand` unter die Naht (der Hals behält eine Rampe)
        leibHaut: Object.freeze({ vox: 0.06, blend: 0.06, dicke: 0.06, reich: 0.6, naht: Object.freeze({ unterKinn: 0.01, neigung: 0.25, band: 0.3, zylinder: 1.4, kragen: 0.06, kragenBand: 0.08 }) }), // prettier-ignore
        kopfHaut: Object.freeze({ vox: 0.026, voxGrob: 1.25, blend: 0.055, mundSpalt: 0.15, hoehleSaum: 0.4, brauSaum: Object.freeze([0.05, 0.008]),
            brauBogen: 0.04, verdeckung: Object.freeze({ schritt: 0.05, stufen: 4, staerke: 1.0, frei: 0.97, oben: 1,
                kanal: Object.freeze([0.373, 1, 1]) }), rund: Object.freeze({ anteil: 0.8, max: 0.12, vor: 0.1, auge: 0.17 }),
                haarVor: 0.1 }),
        handHaut: Object.freeze({ vox: 0.015, blend: 0.02 }),
        fussHaut: Object.freeze({ vox: 0.03, blend: 0.035 }),
        // DER HAUSHALT DER NAHEN STUFE (w28-leib-kanon; Leser: der Ofen, die Zeile der Stufe): der höchste Anteil der Zeile für
        // beide Hände und für beide Füße — der Kopf trägt KOPF_SOLL.kopfDreiecke, der Rest fällt an Haut und Stoff des Leibs
        // (der Kopf der Grobstufe: `kopfGrob` Dreiecke — Haut, Augen, Lider; 3 000 der Zeile 14 000 lesen auf 6 m als Gesicht)
        haushalt: Object.freeze({ hand: 0.15, fuss: 0.05, kopfGrob: 3000 }),
    });
    // DAS FETT-DEPOT (studios.K1, der Regler mass „Masse (Fett)" — die Fülle des Leibs wie der Körper-Regler eines Character-
    // Creators): labMorph (eingefroren) wächst die Muskel-Primitive UNTER der Haut; die Hülle der Haut glättet ihr Wachsen weg
    // (am Bild 0,68 % für mass 0 → 1, die Hose schrumpfte sogar). Die Fülle ist das Unterhaut-Fett ÜBER ihnen: je Gelenk der Haut
    // seine Dicke in Körper-Einheiten (1 E ≈ 0,3 m) je Einheit Fett (totalFat aus labMorph) über dem Mittel der START_PARAMS —
    // Rumpf und Becken tragen das Depot, Oberschenkel und Oberarm weniger, Unterarm und Wade wenig, Kopf, Hand und Fuß keins;
    // `bauch` hebt die Vorderseite von Rumpf und Becken (das Bauch-Depot: × 1 + bauch · Normale vorn). Bei mass 1 trägt der
    // Bauch ~6 cm, die Flanke ~3,5 cm, der Oberschenkel ~3 cm; mass 0 nimmt ~3 cm vom Bauch. Der Ofen schiebt jede Ecke jeder
    // Hülle um Σ Gewicht × Dicke entlang ihrer Normale (foundry-core `__fettDepot`); das Mittel trägt kein Depot (Byte für Byte).
    // prettier-ignore
    var MENSCH_FETT = Object.freeze({
        // (Nummer 4: das Fett des RUMPFS trägt sein Profil — LEIB_RELIEF.profil.rumpf `fett`, der Leser stellt die Haut auf den Schnitt; das Depot an
        // Wurzel und Rumpf, 0,2 und 0,18, fiel: es hob Haut und Stoff vor dem Leser aus seinem Band, die Haut trat an drei Körpern durch den Stoff)
        gelenk: Object.freeze({ mensch: 0, torso: 0, hip1: 0.16, "hip-1": 0.16, arm1: 0.1, "arm-1": 0.1, elbow1: 0.05,
            "elbow-1": 0.05, knee1: 0.07, "knee-1": 0.07 }),
        bauch: 0.8,
        vorn: Object.freeze(["mensch", "torso"]),
    });
    // Das Depot eines Menschen: d = totalFat(dials) − totalFat(START_PARAMS) und die Tafel; null, wo d = 0 (das Mittel).
    function fettDepot(dials) {
        var d = labMorph(Object.assign({}, START_PARAMS, dials || {})).totalFat - labMorph(START_PARAMS).totalFat;
        return d ? { d: d, gelenk: MENSCH_FETT.gelenk, bauch: MENSCH_FETT.bauch, vorn: MENSCH_FETT.vorn } : null;
    }
    // DAS SOLL in Zahlen (gate:mensch-anatomie, normiert auf die Körperhöhe Hk; Bänder um den erwachsenen Mann):
    // handL = Hand-Länge (Handgelenk bis Fingerspitze, 0,108 Hk) · handB = Mittelhand-Breite ohne Daumen (0,047) ·
    // handgelenk = Breite am Handgelenk (0,033) · unterarm = Unterarm-Breite / Oberarm-Breite (0,8–1,0) · kopfH = Kinn bis
    // Scheitel (0,13) · kopfB = Kopf-Breite ohne Ohren (0,086) · augenAbstand = Pupillen-Abstand (0,035) · augapfel
    // (0,0135) · iris (0,0066) · mund = Mund-Breite (0,028) · fuss = Fuß, Ferse bis Zeh (0,15).
    // DER KANON DES LEIBS (w21-leib-bau): die Höhen der Gelenke über der Sohle — Drillis & Contini 1966, Body Segment Parameters
    // (New York University, Technical Report 1166.03), nach Winter, Biomechanics and Motor Control of Human Movement, 4. Aufl. 2009,
    // Abb. 4.1: Kopf 0,130 H (kopfH: 7,5–8 Köpfe, der Kanon der Zeichner; das Kinn steht damit auf 0,870 H), schulter 0,818 H,
    // huefte (Trochanter) 0,530 H, knie 0,285 H, je ± 0,012 H; hals = Kinn − Schulter (0,052 H). labProportionen baut den Leib aus
    // denselben Zahlen (H = 6); bis w21-leib-bau maß das Gesetz 7,49 Köpfe (kopfH 0,1335), Schulter 0,792, Hüfte 0,517, Hals 0,074
    // (der Scheitel stand 0,21 E über H). Offen außerhalb dieses Schnitts: die Oberschenkel tragen die Hüfte (Hüftbreite 0,248 H
    // gegen 0,191 H, Taille/Hüfte 0,81 gegen den Mann 0,85–0,95, WHO 2008) — die Beine.
    // prettier-ignore
    var MENSCH_SOLL = Object.freeze({
        handL: [0.1, 0.116], handB: [0.042, 0.053], handgelenk: [0.028, 0.04], unterarm: [0.78, 1.0],
        kopfH: [0.125, 0.1333], kopfB: [0.078, 0.096], augenAbstand: [0.031, 0.039], augapfel: [0.012, 0.016],
        iris: [0.0058, 0.0076], mund: [0.025, 0.033], fuss: [0.135, 0.165],
        schulter: [0.806, 0.83], huefte: [0.518, 0.542], knie: [0.273, 0.297], hals: [0.04, 0.064],
    });
    // DAS SOLL DES KOPFES (K57, gate:mensch-anatomie KOPF): die Verhältnisse des Gesichts, nicht nur seine Größen —
    // gemessen am GEBACKENEN Kopf (Ofen L0: die Haut, die Augen, das Haar, wie die Welt sie zeichnet), normiert auf die
    // Kopfhöhe kH (Kinn bis Scheitel, ohne Haar). Anthropometrie des erwachsenen Mannes (Farkas-Normen: v–gn 232 mm,
    // en–en 33 mm, ex–en 30 mm, ch–ch 54 mm, IPD 63 mm, sa–sba 62 mm) und Farbmetrik der Lippe gegen die Wange (CIELAB):
    //   (kH / Körperhöhe ist MENSCH_SOLL kopfH, der Kanon — bis w21-leib-bau stand er hier ein zweites Mal als kopfAnteil)
    //   augenLinie = Augenmitte über dem Kinn / kH (die Augen auf halber
    //   Kopfhöhe) · augenSpalt = Lücke zwischen den Augen / Augenbreite (der Abstand ist eine Augenbreite; die Breite
    //   ist die sichtbare Spalte: Augapfel samt Lidern) · mundZuPupille = Mundbreite / Pupillen-Abstand (die
    //   Mundwinkel unter den Pupillen) · ohrOben / ohrUnten = Ohr-Oberkante über der Augenlinie und Ohr-Unterkante über
    //   der Nasen-Basis, je / kH (das Ohr zwischen Augen- und Nasenlinie) · ohrLaenge = Ohr-Länge / kH ·
    //   augenVorstand = die Hornhaut vor dem Median der Haut ringsum / kH (Hertel: der seitliche Orbita-Rand 16–18 mm
    //   hinter der Hornhaut, die Braue ~5–10 mm davor, die Wange dahinter — der Median liegt 2–8 mm hinter dem Scheitel;
    //   0,056 = 13 mm war das aufgesetzte Auge, ≤ 0 das begrabene) · augeFrei = Anteil der Iris-Vorderseite, den keine
    //   Kopf-Haut verdeckt (Strahl nach vorn; die Lider sind das Rig, nicht der Guss) ·
    //   lippeL / lippeA = ΔL* / Δa* der Lippe gegen die Haut (dunkler und röter, nie ein roter Fleck: ΔL* −8…−12,
    //   Δa* +8…+13) · hoehleL / hoehleA = ΔL* / Δa* der Augenhöhle gegen die Haut (ein Schatten der Haut, kein
    //   brauner Ring) · hautAlbedo = die lineare Luma jedes Hauttons der Palette (Hautreflexion 550 nm, dunkel bis hell)
    //   · haarDeckung = Anteil der Kopf-Haut über der Haarlinie (0,80 kH über dem Kinn, das Trichion), die das Haar
    //   als VOLUMEN trägt (Stil mittel; die Strähnen sind sein Rand, nie der Fleck auf der Glatze) · kopfDreiecke =
    //   der Kopf-Anteil der L0-Zeile 40 000 (Haut, Höhlen, Augen, Lider, Haar).
    //   mensch.K4 (das Gesicht auf 6 m): brauKontrast = |ΔL*| des Brauen-Tons gegen die Haut (die Braue ist Fläche, nie fünf
    //   Striche unter einem Bildpunkt). Am Guss urteilt `kopfGussUrteil` augenVorstand, augeFrei, haarDeckung, kopfDreiecke und
    //   mundFalte = der Anteil der Ecken der Kopf-Haut neben dem Mund (seitlich über drei Viertel der Lippen-Breite von ihrer Mitte,
    //   von der Oberlippe bis anderthalb Lippen-Höhen unter die Unterlippe, vorn), deren Ton (Farbe × Verdeckung) unter 40 % des
    //   hellen Haut-Tons fällt — die harte Falte von den Mundwinkeln zum Kiefer, die Unterlippe wie ein abgesetzter Puppen-Kiefer
    //   (Nacharbeit w21-leib-bau: der Hals-Deckel lag im Kopf auf Höhe der Lippen; 0,110 → 0; seit der Verrundung je Form,
    //   leib-ruhe-1 8, zeigt derselbe Deckel nur noch 0,0196 — die Köpfe stehen bei 0, das Band endet bei 0,01). haarRahmen = der Anteil der Bänder
    //   des Haars am Guss L0, deren Ecken der EINE Leser `haarAchse` als Strähne liest (w25-haar-albedo: Welt und Labor lesen Achse
    //   und Länge aus ihm — ein Band ohne Rahmen glänzte an seiner Spitze nie).
    //   w28-iris-frei: hoehleVorn = der Anteil der Haut vorn um das Auge (±0,9 R quer, −1,5 R … +0,5 R hoch um die Mitte des Augapfels,
    //   von vorn am Guss L0, ohne Augapfel und Iris), der den Ton der Höhle trägt — die Höhle ist die Öffnung der Orbita, wie die Kamera
    //   vor dem Gesicht sie sieht (das Unterlid und die Haut darunter; über dem Auge beginnt sie unter dem Brauen-Bogen). 0 = der Ton
    //   steht nur noch seitlich am Augenwinkel (der Stand nach w28-gesicht: die Station mensch.K4#1 las dort Streiflicht statt Höhle).
    //   w28-satz-menge: mengeGesicht = der Anteil der Züge (Augapfel, Augen-Mitten, Lidspalte und Iris, Mund, Brauen, feste Farben), die
    //   der Guss der Menge (L2) als Gesetz seines Gesichts beipackt (foundry `__gesichtFern`) und die auf dem Guss der nahen Stufe (L0)
    //   desselben Genoms liegen — der Leib der Menge trägt keine Ecke für Auge, Braue, Lippe: der Stoff des Satzes zeichnet sie.
    // prettier-ignore
    var KOPF_SOLL = Object.freeze({
        augenLinie: [0.45, 0.53], augenSpalt: [0.9, 1.25], mundZuPupille: [0.78, 1.0],
        ohrOben: [-0.02, 0.1], ohrUnten: [-0.06, 0.03], ohrLaenge: [0.23, 0.3], augenVorstand: [0.01, 0.035], augeFrei: [0.9, 1.0],
        lippeL: [-14, -4], lippeA: [4, 14], hoehleL: [-12, 0], hoehleA: [-2, 6], hautAlbedo: [0.05, 0.62],
        haarDeckung: [0.9, 1.0], kopfDreiecke: [0, 12000], grobAugeFrei: [0.08, 1], grobLose: [0, 0], grobToene: [1, 1], grobKopfDreiecke: [0, 3200], haarLinie: 0.8, mundFalte: [0, 0.01],
        brauKontrast: [8, 80], haarRahmen: [1, 1], haarStachel: [0, 0.01],
        kalotteBreite: [0.62, 0.69], kalotteHalt: [0.86, 1.0], scheitelHalt: [0.7, 0.85], ohrStand: [1.03, 1.2],
        lidSpalt: [0.33, 0.5], lidSchulter: [0, 0.12], lidZu: [0, 0], lidWulst: [0, 0.1], augeWeiss: [0.2, 0.5], haarHaube: [0, 0], hautFleck: [0, 0.02],
        orbitaOben: [0.67, 1.0], orbitaUnten: [0.08, 0.42], wangeVor: [0, 0.33], lidHinterRand: [0, 1],
        hoehleVorn: [0.3, 1],
        mengeGesicht: [1, 1],
    });
    // DIE EINE HAUT IM GUSS (w21-leib-bau, gate:mensch-anatomie LEIB, gemessen von `leibUrteil`; foundry-core `__leibHaut`, Ofen L0): nahtRing = Anteil der
    // Rand-Ecken der Kopf-Haut, die auf der Haut des Leibs liegen (der gemeinsame Ring) · nahtSpalt / nahtPose = der weiteste Abstand
    // einer von ihnen zur Haut des Leibs (E) in der Ruhe und unter dem Kopf in Pose (nicken 0,18, drehen 0,3, neigen 0,05 rad — der
    // Hals folgt ihm) · nahtNormale = der größte Sprung der Normalen über den Ring (Grad) · saumUmlauf = je Saum eines Stoffs aus
    // der Haut die Summe seiner Abbiegungen in Umläufen (ein glatter Saum ~1–2; die Treppe der Dreiecke 5–8) · bauchKnick = der
    // größte Knick zwischen zwei Dreiecken der Haut des sichtbaren Bauchs (Grad; vorn, zwischen den Flanken, nackt) ·
    // bauchSplitter = Anteil der Dreiecke dort mit einem Winkel unter 10°. Bis w21-leib-bau: zwei Häute ohne Ring (der Kopf schwebte,
    // die Fuge bis 9,5 cm, kein Hals-Gewicht am Kopf), Bund und Hemd-Saum 5,8–7,8 Umläufe, Knick im Bauch des Hemds 54°.
    // hautMehrfach / hautUeberschlag (Nacharbeit w21-leib-bau, gate:kamera-leib:echt K6): an Kopf- und Leib-Haut des bekleideten Leibs
    // die Kanten mit mehr als zwei Dreiecken und die Nachbarn, deren Normalen mehr als 100° auseinander liegen (ein Überschlag: seine
    // Rückseite verwirft der Stoff, die Kamera sieht durch die Haut den Grund). Bis zur Nacharbeit trug die Dicke des Halses im Kopf
    // 5 und 7 (bis 151°, hinter dem Ohr und unter dem Mund), main 0.
    // prettier-ignore
    var LEIB_SOLL = Object.freeze({
        nahtRing: [1, 1], nahtSpalt: [0, 1e-5], nahtPose: [0, 1e-5], nahtNormale: [0, 1], saumUmlauf: [0, 3], bauchKnick: [0, 25],
        bauchSplitter: [0, 0.05], hautMehrfach: [0, 0], hautUeberschlag: [0, 0],
        // DER KANON (w28-leib-kanon, gemessen von `leibKanon` am Ofen L0, nackt): das Mittel des erwachsenen Mannes (gender 1) und der
        // Frau (gender 0) an den Start-Dials, je Maß als Anteil der Körperhöhe H, Band ± toleranz. QUELLE UNGEPRÜFT: vorläufige
        // Richtwerte nach der Anthropometrie-Reihe ANSUR II (US Army 2012, Mittel Mann / Frau), aus dem Gedächtnis des Koordinators —
        // die Bestätigung an der Quelle steht beim Schöpfer. Die Staturen (schlank, kräftig, beleibt) streuen aus dem Statur-Gesetz
        // UM dieses Mittel (labMorph), sie ersetzen es nicht.
        kanon: Object.freeze({
            toleranz: 0.08,
            mann: Object.freeze({ breiteDeltoid: 0.29, breiteAkromion: 0.237, brustT: 0.145, brustB: 0.165, tailleB: 0.186, huefteB: 0.197, schritt: 0.481, schulterHoehe: 0.822 }), // prettier-ignore
            frau: Object.freeze({ breiteDeltoid: 0.276, breiteAkromion: 0.224, brustT: 0.145, brustB: 0.172, tailleB: 0.181, huefteB: 0.211, schritt: 0.474, schulterHoehe: 0.818 }), // prettier-ignore
        }),
    });

    // DIE TÖNE DES GESICHTS (K57, KOPF_SOLL lippe/hoehle): Lippe und Augenhöhle sind die HAUT, in CIELAB verschoben
    // (ΔL*, Δa*, Δb*) — vorher zwei feste Klassen-Farben (0xaa5544 der rote Mund, 0x5a3320 der braune Ring um das Auge),
    // gleich für jeden Hautton. Der Ofen liest kopfToene(Haut-Hex) → { lips, socket } (Hex, sRGB). A4: die Lippe −11/+13 (vorher
    // −9/+9 — im Bild der Mahagoni-Haut im Schatten trägt das Licht rund ein Viertel des Albedo-Δa* (+10 → +0,7 bei
    // freigelegter Oberlippe +2,5, +13 → +3,6, ohne den Saum-Überschuss +5,2); im Band des Albedos [4; 14] bleibt sie).
    // mensch.K4: die Braue ist das Haar über der Haut (`brauTon`, Deckung linear) · die Höhle −6 → −8 (im Bild auf 6 m trug der
    // Ring um das Auge den Schimmer der Sklera: hoehleL −0,44 headless, +0,28 GTX gegen ≤ 0), Δa* +2 → +5 (die dünne Haut um das
    // Auge ist röter als die Wange; auf 6 m mischten Sklera und Iris ihr Rot weg, hoehleA −2,3 gegen ≥ −2) · die Mund-Linie ist
    // die dunkle ROTE Innenlippe (`mundLinie`, je Kanal ein Anteil der Lippe; vorher [0,25, 0,2, 0,2] — dunkel ohne Rot; 0,4 →
    // 0,6 im Rot: im Schatten der Nase trug der Mund auf 6 m nur Δa* 1,8 über der Wange, Soll ≥ 4; 0,75 hob Δa* auf 3,7 und
    // ΔL* auf −3,3 — Rot und Dunkel des Munds tauschen auf 6 m gegeneinander) · die Lippe
    // −11 → −13 (auf 6 m mischt jeder Bildpunkt des Munds die Wange hinein: −11 las −2,7 gegen die Wange, Soll ≤ −4).
    // w12-gesicht: die Lippe −13 → −7 (ΔL*): die dunkle Lippe der dunklen Haut trägt im Schatten weniger Licht als der neutrale
    // Glanz der Haut über ihr — ihr Rot ging unter (0,7 m unter dem Licht des Gesichts lippeA 3,45 bei −13 · 3,7–5,7 bei −9 ·
    // 6,5–7,2 bei −7, lippeL −6,4 bis −7,2; Radeon, Mahagoni) — dunkler und röter bleibt sie (Farkas ΔL* −8…−12 liegt im Bild)
    // w28-iris-frei: die Lippe Δa* 9 → 13 — w28-gesicht nahm ihr das Rot (13 → 9), an der Kamera des Spiels (6 m, das Gesicht im
    // eigenen Schatten über der Wiese) las sie danach Δa* 6,0–6,7 gegen die Wange, am Kopf der Wange 2,2–3,5 (Soll ≥ 4): das
    // Bild trägt dort ein Viertel bis ein Drittel der Albedo. 13 ist der Rand der Norm (Δa* +8…+13) und der Stand des letzten GRÜN.
    // Die Höhle −4/+3 → −6/+1: seit ihre Zone die Öffnung der Orbita ist (foundry `inOrbita`: Unterlid und die Haut darunter, vorn),
    // las sie an derselben Kamera ΔL* −4,4 · −3,1 und Δa* 4,9 · 5,9 in zwei Booten (Band [−12; 0] · [−2; 6]) — ein Boot von der
    // Kante; ein Schatten der Haut ist dunkler, kaum röter: mit −6/+1 liest sie −5,4 · 2,0.
    var KOPF_TON = Object.freeze({
        lippe: Object.freeze([-8, 13, 2]),
        hoehle: Object.freeze([-6, 1, 1]),
        braue: Object.freeze({ deckung: 0.75 }),
        mundLinie: Object.freeze([0.6, 0.2, 0.2]),
    });
    function _hexLab(hx) {
        return _linLab(_hexLin(hx));
    }
    // CIELAB (D65) eines linearen Tripels — die EINE Lab des Gesetzes (die Töne des Gesichts, ihr Maß im Bild)
    function _linLab(c) {
        var X = (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.95047,
            Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2],
            Z = (0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.08883;
        var f = function (t) {
            return t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116;
        };
        return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
    }
    function _labHex(L) {
        var fy = (L[0] + 16) / 116,
            fx = fy + L[1] / 500,
            fz = fy - L[2] / 200;
        var g = function (t) {
            return t * t * t > 216 / 24389 ? t * t * t : (116 * t - 16) / (24389 / 27);
        };
        var X = g(fx) * 0.95047,
            Y = g(fy),
            Z = g(fz) * 1.08883;
        var lin = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
        var h = 0;
        for (var i = 0; i < 3; i++) {
            var v = Math.min(1, Math.max(0, lin[i]));
            v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
            h = h * 256 + Math.round(v * 255);
        }
        return h;
    }
    function kopfToene(hautHex) {
        var h = _hexLab(hautHex);
        var zu = function (d) {
            return _labHex([h[0] + d[0], h[1] + d[1], h[2] + d[2]]);
        };
        return { lips: zu(KOPF_TON.lippe), socket: zu(KOPF_TON.hoehle) };
    }
    // DAS HAAR ALS VOLUMEN (K57, KOPF_SOLL haarDeckung): je Stil eine Kappe über der Kalotte, die der Ofen MIT der
    // Kopf-Haut gießt — über der Haarlinie trägt die Haut den Haar-Ton, die Strähnen (haarStreu) sind der Rand; vorher
    // standen 2 030 Strähnen als Fleck auf der kahlen Kalotte. [dicke, hoch, zurueck] in Kopf-Einheiten: die Kappe ist
    // das Schädel-Ellipsoid, um dicke dicker, um hoch gehoben und um zurueck nach hinten gesetzt (die Stirn bleibt frei).
    // prettier-ignore
    var HAAR_KAPPE = Object.freeze({
        buzz: [0.02, 0.07, 0.05], kurz: [0.05, 0.065, 0.06], mittel: [0.08, 0.06, 0.07], lang: [0.09, 0.06, 0.08],
        locken: [0.14, 0.05, 0.07], afro: [0.24, 0.04, 0.05], zopf: [0.05, 0.065, 0.06], dutt: [0.05, 0.065, 0.06],
        undercut: [0.07, 0.11, 0.04],
    });
    // DAS HAAR-VOLUMEN (studios.K1, der Regler hairVol): das Volumen ist die Dicke der Kappe über dem Schädel — je Einheit über
    // dem Mittel 1 trägt sie HAAR_VOLUMEN Schädel-Radien mehr (das flach gelegte Haar 0,5 liegt fast am Schädel, das volle 2
    // steht ~2,5 cm über dem Mittel), nie unter dem Schädel. Bei 1 ist die Kappe die des Stils, Byte für Byte; die Strähnen
    // (haarStreu) wurzeln auf DERSELBEN Kappe. Bis studios.K1 trug hairVol nur die Zahl der Strähnen (das Bild 0,45 %).
    var HAAR_VOLUMEN = 0.2;
    // die Dicke der Kappe, bis zu der sie den Kopf in der Höhe umschließt (die glatten Stile bis lang 0,09); darüber wächst sie nach oben
    var HAAR_ANSATZ_DICKE = 0.09;
    // DER LEIB-RAUM (w25-leib-raum, rein additiv, Steuer-Passagier `__kappe`): die Kappe eines Stils ist ihr Tripel [Dicke, Höhe,
    // Front] — der Ofen fragt die Kappe an einem Punkt ZWISCHEN den Stilen (die Achsen des Leib-Raums); ohne `__kappe` Byte für Byte
    // die des Stils.
    function haarKappe(d) {
        var t = (d && Array.isArray(d.__kappe) && d.__kappe.length === 3 && d.__kappe) || HAAR_KAPPE[(d && d.hairStyle) || "mittel"];
        if (!t) return []; // glatze
        var P = labProportionen(),
            r = P.skullBaseR * 1.03,
            SH = MENSCH_GESTALT.schaedel.hoch;
        var sy = 1.12 + SH / (2 * r);
        var voll = Math.max(0.3, d && typeof d.hairVol === "number" ? d.hairVol : 1.0);
        var dk = Math.max(0, t[0] + (voll - 1) * HAAR_VOLUMEN);
        var ansatz = gesichtWert(d, "haaransatz") || 0; // mensch.K4: der Haar-Ansatz aus dem Genom (GESICHT_GENOM)
        // DIE KAPPE STEHT NIE VOR DEM SCHÄDEL (mensch.K4, die Menge trägt jeden Stil): ihre Front r·(1 + dicke) − zurueck liegt
        // höchstens auf seiner Front r — afro (dicke 0,24, zurueck 0,05) stand 0,046 vor ihr, die Kopf-Haut wuchs über die Augen
        // (augeFrei 0,40); jeder andere Stil liegt dahinter und bleibt byte-gleich
        var z = Math.max(t[2], dk * r); // die Front aus der Dicke samt Fülle (studios.K1 hairVol)
        // DIE KAPPE TRÄGT DIE KALOTTE (w28-kopf-kalotte): ihre Breite (`schaedel.breit`) und ihre Lage hinter der Mitte des Kopfs
        // (`schaedel.hinten`) sind die des Schädels (bauMensch), um die Dicke gehoben
        var SCH = MENSCH_GESTALT.schaedel;
        // DIE KAPPE SITZT AM HAAR-ANSATZ (leib-ruhe 25, mensch.leib.gesicht#1): was ihre Dicke über HAAR_ANSATZ_DICKE hinaus trägt,
        // wächst nach OBEN, nie über die Braue — ihr unterer Rand bleibt der der dünnen Kappe. Bis hier senkte die Dicke den Rand
        // um r · Dicke: die Kappe des Afro (0,24) und der Locken (0,14) legte sich über Stirn und Brauen, die Haut der Höhle lag
        // in ihr (Radeon, Same k2-gesicht:0 auf 0,7 m: hoehleL −22,8 mit Afro, −16,2 mit kurzem Haar; hoehleA −5,2 gegen −0,1)
        var hub = r * Math.max(0, dk - HAAR_ANSATZ_DICKE);
        return [{ c: [0, P.skullCY + SH / 2 + t[1] + ansatz + hub, -z - SCH.hinten], r: r, sc: [SCH.breit + dk, sy + dk, 1 + dk] }];
    }

    // DIE GRENZE DES HAARS (w28-gesicht, Kopf-Raum [z, y]): die Kappe einer Frisur ist ein volles Ellipsoid um den Schädel — ihr Ton
    // und ihre Strähnen leben nur ÜBER der Linie des Haars: vor dem Ohr über `schlaefe` (das Ende der Schläfe am Ansatz des Ohrs),
    // hinter ihm fällt die Linie zum `nacken` (die Höhe des Ohrläppchens), dazwischen gerade. Bis hier trug die Haut den Ton der
    // Kappe überall, wo ihr Ellipsoid sie tiefer umschloss als die Form des Gesichts: eine dicke Kappe (afro 0,24) färbte Wange,
    // Kiefer und Hals bis zum Kragen — die Sturmhaube —, jede Kappe den Hals hinter dem Ohr.
    // DIE STIRN (front-leben, mensch.leib.gesicht#1 augeFrei): vor der Schläfe steigt die Linie zum Haar-Ansatz der Stirn — ab z =
    // `stirn` liegt sie auf dem Ansatz des Kanons (labProportionen hairlineY, 0,91 Kopf-Segment: dieselbe Linie, über der KOPF_SOLL
    // haarLinie 0,8 der Kopf-Höhe das Haar verlangt), dazwischen gerade. Bis hier galt die Linie der Schläfe (0,33, unter dem Auge
    // 0,37) bis an die Front: die Kappe des krausen Haars (afro 0,24, locken 0,14 dick) umschloss Stirn und Augen, ihre Strähnen lagen
    // über der Iris (augeFrei 0,742–0,876 an den Samen 0, 2, 3 — GTX und Werkbank gleich, verdeckt von `kopf/hair`).
    var HAAR_GRENZE = Object.freeze({ schlaefe: Object.freeze([0.05, 0.33]), nacken: Object.freeze([-0.2, 0.12]), stirn: 0.25 });
    var _haarStirnY = null;
    function haarGrenze(z) {
        var a = HAAR_GRENZE.schlaefe,
            b = HAAR_GRENZE.nacken,
            s = HAAR_GRENZE.stirn;
        if (_haarStirnY === null) _haarStirnY = _labKanon().hairlineY;
        if (z >= s) return _haarStirnY;
        if (z >= a[0]) return a[1] + ((_haarStirnY - a[1]) * (z - a[0])) / (s - a[0]);
        if (z <= b[0]) return b[1];
        return b[1] + ((a[1] - b[1]) * (z - b[0])) / (a[0] - b[0]);
    }
    // DAS LID IST EINE SCHALE HINTER DEM AUGAPFEL (w28-gesicht, MENSCH_GESTALT.auge.lid — Augen-Raum, Augapfel 0,12): eine Kugel um
    // einen Punkt über (unter) und HINTER seiner Mitte schneidet ihn in einem Kreis, der von vorn als Bogen liest — der Rand des Lids:
    // in der Mitte auf `oben` (`unten`), an den Winkeln (halbe Breite `winkel`) auf der Höhe der Mitte. Ober- und Unterlid schließen
    // die Mandel der Lidspalte, das Weiß steht nur in ihren Winkeln. Bis hier lagen zwei flache Ellipsoide über und unter dem Augapfel:
    // ihr vorderer Rand stand HINTER seiner Fläche, das Weiß lag rings um die Iris frei (der Starr-Blick). Nur Wurzeln, keine
    // Transzendente (die Plattform-Probe). Rückgabe { c (die Mitte der Schale über der des Augapfels), r (ihr Radius) }.
    function _lidSchale(ym) {
        var LD = MENSCH_GESTALT.auge.lid,
            R = 0.12,
            zc = Math.sqrt(R * R - LD.winkel * LD.winkel),
            zm = Math.sqrt(R * R - ym * ym),
            c = (LD.hinten * (zm - zc)) / ym;
        return { c: c, r: Math.sqrt(R * R + c * c + LD.hinten * LD.hinten + 2 * zc * LD.hinten) };
    }
    // DER LIDSCHLAG (der EINE Leser für Wirt und Labor): die Lage [y, z] des Oberlids im Raum des Auges bei `zu` ∈ [0, 1] — 0 offen (sein
    // Rand auf `oben`), 1 geschlossen (sein Rand auf dem des Unterlids). Das Lid WANDERT über den Augapfel; bis hier stauchte der
    // Lidschlag das flache Lid in der Höhe (es wurde dünner: das Auge ging auf, wo es zufallen sollte).
    function lidLage(zu) {
        var LD = MENSCH_GESTALT.auge.lid,
            R = 0.12,
            S = _lidSchale(LD.oben),
            zc = Math.sqrt(R * R - LD.winkel * LD.winkel),
            zu1 = Math.sqrt(R * R - LD.unten * LD.unten);
        var c1 = -LD.unten + Math.sqrt(Math.max(0, LD.unten * LD.unten + S.c * S.c + 2 * LD.hinten * (zc - zu1)));
        var z = Math.max(0, Math.min(1, +zu || 0));
        // DAS LID REITET ÜBER DIE WÖLBUNG (`woelbung`): Iris und Pupille stehen vor dem Augapfel (0,124 · 0,1255 gegen 0,12) — die
        // Schale hinter ihm deckte sie geschlossen nie (ihre Fläche vor der Mitte bei 0,115). Mit dem Zufallen wandert sie um
        // `woelbung` nach vorn, wie das Lid über die Hornhaut gleitet: geschlossen steht ihre Front bei 0,128 (KOPF_SOLL lidWulst).
        return [1.1 * (S.c + (c1 - S.c) * z), -LD.hinten + LD.woelbung * z];
    }

    // DAS KOPF-MASS (w28-leib-kanon, mensch.K4 die Menge): das Genom rollt das Verhältnis des Kopfs (`_rollHumanoidGenome`
    // headRatio, genom 0,92–1,16) — bis hier las es nur die Wahl der Gestalt, kein Leib. Die Kopfhöhe streut in einer Menge
    // unabhängig von der Körperhöhe (ANSUR II: Kopfhöhe sd ~4 %, Körperhöhe sd ~4 %, schwach gekoppelt): bei gleichem Leib trägt
    // der eine einen größeren Kopf als der andere — das Verhältnis Kopf zu Leib ist das, woran man Menschen gleicher Größe
    // und Statur in einer Menge auseinanderhält. Der Dial `kopf` = headRatio ÷ mitte (die Mitte der Spanne des Genoms) skaliert die
    // Kopf-Gruppe um den tiefsten Punkt des Kinns; der Leib darunter bleibt, wie sein Genom ihn baut (kh misst den Leib bis zum
    // Kinn, der Scheitel wandert um den Wuchs des Kopfs, ±2,5 cm). Bis zum Schnitt der Wiederkehr staucht charScale.y den Leib um
    // diesen Wuchs: die Beine wurden kürzer, das Tempo des Gangs (`_gaitBeinMass` → b.tempo) folgte der Größe des Kopfs, und
    // die Wiederkehr der Bewohner riss (gate:kreatur-takt 2 von 1296 über 2 m). Ohne `kopf` (der Spieler, das Studio) bleibt
    // jeder Leib byte-gleich.
    // DER WURF DES KOPFS (leib-ruhe 19, DIE PROPORTION KOPF · HALS · SCHULTER): das Genom rollte headRatio GLEICH verteilt über
    // 0,92–1,16 — der Kopf streute um ± 11,5 % (σ 6,4 %), jeder Vierte trug ihn jenseits von ± 7,6 % (am Platz der Mann mit kopf
    // 0,89: der kleine Kopf auf den Schultern), und Mann und Frau trugen dasselbe Verhältnis. Quelle und Band: ANSUR II (Gordon
    // et al. 2014, US Army NSRDEC TR-15/007; 4 082 Männer, 1 986 Frauen, je Person ÷ Körperhöhe): Kopf-Umfang 0,327 · 0,345,
    // Kopf-Breite 0,088 · 0,091, Kopf-Länge 0,114 · 0,117 (Mann · Frau) — die Frau trägt den Kopf um 2,6–5,4 % größer zu ihrer
    // Höhe (`frau` 0,038, das Mittel der drei); die Streuung des Verhältnisses je Geschlecht CV 3,9–5,1 % (`sigma` 0,045), das
    // 95-%-Band ± 7,7–10 %. `wurf` Ströme summiert wie der Bau (gehäuft um die Mitte), in `spanne` σ: die Spanne des Leib-Raums
    // (`genom`, seine Knoten) bleibt, der Kopf der Frau am Rand liegt zwischen dem obersten Knoten und dem des Kinds (linear).
    var KOPF_MASS = (function () {
        var genom = [0.92, 1.16], mitte = (genom[0] + genom[1]) / 2, w = (genom[1] - mitte) / mitte;
        // die Knoten des Leib-Raums: die Spanne des Genoms um die Mitte, der Mittel-Knoten genau 1 (die Vorlage trägt den Kopf des Kanons)
        return Object.freeze({ genom: Object.freeze(genom), mitte: mitte, knoten: Object.freeze([1 - w, 1 - w / 2, 1, 1 + w / 2, 1 + w]),
            sigma: 0.045, frau: 0.038, wurf: 3, spanne: 2.5 }); // prettier-ignore
    })();
    // headRatio eines Erwachsenen aus `wurf` Strömen (je 0…1) und der Achse `sex` des Genoms (0 Mann … 1 Frau): die Mitte des Genoms
    // (der Kopf des Kanons, kopf 1) × die Frau × der Wurf um sie (ALTER_GESETZ hebt ihn danach beim Kind)
    function kopfWurf(stroeme, sex) {
        var K = KOPF_MASS, s = 0; // prettier-ignore
        if (!Array.isArray(stroeme) || stroeme.length !== K.wurf || typeof sex !== "number") throw new Error("KOPF: der Wurf rollt aus " + K.wurf + " Strömen und dem Geschlecht (fail-closed)"); // prettier-ignore
        for (var i = 0; i < K.wurf; i++) s += stroeme[i];
        var z = Math.max(-K.spanne, Math.min(K.spanne, (s - K.wurf / 2) * Math.sqrt(12 / K.wurf)));
        return K.mitte * (1 + K.frau * Math.max(0, Math.min(1, sex))) * (1 + K.sigma * z);
    }
    // der EINE Leser: { k (die Skala des Kopfs), drehY (der Punkt, um den er wächst, Kopf-Raum) }
    function kopfMass(d) {
        var k = d && typeof d.kopf === "number" && isFinite(d.kopf) ? d.kopf : 1;
        if (k === 1) return { k: 1, drehY: 0 };
        var P = labProportionen(),
            KL = _kopfLage();
        // der Kopf wächst um den tiefsten Punkt des Kinns (`drehY`, Kopf-Raum): Hals und Naht darunter bleiben, wo sie sind
        return { k: k, drehY: KL.kinn - (P.chinW / 2) * 0.9 };
    }

    // DER BAU (w28-leib-genom — DAS SKELETT IST EIN DATEN-GESETZ AUS DEM GENOM): bis hier baute `labProportionen` jeden Menschen
    // aus EINER Zeile ohne Eingabe — die Lage jedes Gelenks ein fester Anteil der Körperhöhe. Geschlecht, Fett, Muskel, Alter und
    // Kopf formten das Weiche um DASSELBE Skelett: über 200 Bewohner (4 Siedlungen, Ofen L0 nackt, jeder aus seinem Genom gegossen)
    // streute das Hüft-Gelenk 0,537 H ± 0,86 %, der Arm 0,362 H ± 0,85 %, die Schulterhöhe ± 1,0 % (allein der Scheitel, der mit dem
    // Kopf wandert) — die Menge las als Geschwister, und die doppelte Spanne der alten Achsen bewegte keine dieser Zahlen. Der Bau
    // ist die Lage der GELENKE: je Achse (unabhängig gerollt, in σ; 0 ist der Kanon) ihr Gewicht je σ auf ein Maß des Skeletts —
    //   bein     die Länge von Ober- und Unterschenkel. Die Körperhöhe BLEIBT (das Genom trägt sie, `height`): das Hüft-Gelenk
    //            steigt, der Rumpf zwischen Hüft- und Kopf-Gelenk trägt den Rest (lange Beine, kurzer Rumpf);
    //   arm      die Länge von Ober- und Unterarm (wer lange Beine hat, hat eher lange Arme: die Achse der Beine wiegt mit);
    //   schulter der Abstand der Schulter-Gelenke (die Breite über die Akromien);
    //   hals     wie tief die Schulter unter dem Kinn steht, als Anteil der Körperhöhe (der lange Hals über abfallenden Schultern).
    // Die Spannen sind die einer Bevölkerung, je als Verhältnis zur Körperhöhe (QUELLE UNGEPRÜFT — Richtwerte aus dem Gedächtnis
    // nach ANSUR II, je Geschlecht: Schritthöhe ÷ Körperhöhe VK ~2,9 %, Sitzhöhe ÷ Körperhöhe ~2,7 %, Armlänge ~3 %, Breite über die
    // Akromien ~4,5 %, Schulterhöhe ~1,2 %). `spanne`: jenseits davon (σ) trägt kein Leib; `wurf`: so viele Ströme seines Genoms
    // summiert der Roller der Welt je Achse (`bauWurf`: gehäuft um die Mitte wie die Maße einer Menge). EIN Leser:
    // `labProportionen(dials)` — jeder Guss jeder Stufe und die Tafel des Leib-Raums (`morphAuf`), der Leser nach dem Guss
    // (`leibRelief` an den Gelenken des Gusses) und die Knochen eines Leibs, der die Vorlage eines anderen Baus trägt
    // (`leibBauAuf` · `leibBauArme`: der Bewohner auf seiner Gestalt). Ohne Achse (der Spieler, das Studio, jede Gestalt) steht
    // der Kanon, Byte für Byte. Keine Transzendente (die Plattform-Probe des Ofens).
    // prettier-ignore
    var BAU_GESETZ = Object.freeze({
        spanne: 2.5,
        wurf: 3,
        achsen: Object.freeze([
            Object.freeze({ achse: "bauBein", last: Object.freeze({ bein: 0.026, arm: 0.011 }) }),
            Object.freeze({ achse: "bauArm", last: Object.freeze({ arm: 0.027 }) }),
            Object.freeze({ achse: "bauSchulter", last: Object.freeze({ schulter: 0.048 }) }),
            Object.freeze({ achse: "bauHals", last: Object.freeze({ hals: 0.005 }) }),
        ]),
    });
    // DAS SOLL DES BAUS (gate:mensch-anatomie BAU, gemessen von `messeBau` am GELESENEN): `streuung` = je Maß der
    // Variations-Koeffizient (%) dessen, was der Bau an den Leibern der Menge bewegt, wie der Satz sie zeichnet (die Vorlage der
    // Stufe 2 am Punkt jedes Bewohners gegen denselben Punkt im Kanon des Skeletts; bein = Oberkante der Bein-Haut, arm =
    // Oberkante der Arm-Haut bis Fingerspitze, schulter = die Breite über die Kappen der Oberarme, schulterHoehe, je ÷ H) — das
    // Band um die Spanne einer Bevölkerung (BAU_GESETZ; darunter trägt die Menge denselben Bau, darüber Zerrbilder) · `vorzeichen`
    // = je Maß [die Achse des Genoms, die es stellt, ihr Vorzeichen, die kleinste Korrelation ihres Wegs über die Menge] · `leser` = wie weit ein Leser vom Bild (dem Guss des Baus, Ofen L0) abweichen darf: die Knochen
    // des nahen Leibs an jedem Gelenk (E) und an der Haut (Anteil von H: Bein-Ansatz, Schulter, Fingerspitze), der Gang
    // (Beinlänge am Rig, Anteil), die Kette für Sitz und Griff (m), die Menge (der Weg im Leib-Raum gegen das Gesetz, Anteil von H),
    // die Körperhöhe (Anteil: die Kapsel der Kollision), die Masse (Anteil: der nahe Leib wiegt mit dem Volumen seiner Gestalt) ·
    // `bauImBild` / `ketteBau` = so weit MUSS der Guss des weitesten Baus von dem seiner Gestalt abweichen (H, m): sonst läse
    // jeder Leser den Kanon und die Linse nichts. (Die Breite über die Kappen folgt dem Abstand der Gelenke nur halb — 2,4 % bei
    // σ 4,8 % am Gelenk: der Brustkorb behält seine Breite, der Arm des schmalen Baus spreizt an ihm ab.)
    // (`leser.kette` bis leib-ruhe 4 1e-6 m: die Kette liest die Hand-Mitte, den Schwerpunkt der gegossenen Hand-Haut — zwei Güsse
    // derselben Hand an verschieden gedrehtem Arm, Schulter UND Ellbogen seit dem Fall zum Lot, tasten sie verschieden ab: Hand-Mitte
    // 0,025025 gegen 0,025014 E, Kette 9,9e-6 m. Sitz und Griff lesen auf 0,1 mm: 1e-4)
    // prettier-ignore
    var BAU_SOLL = Object.freeze({
        streuung: Object.freeze({ bein: Object.freeze([1.9, 3.3]), arm: Object.freeze([1.6, 3.4]), schulter: Object.freeze([1.8, 4.5]), schulterHoehe: Object.freeze([0.45, 1.2]) }),
        vorzeichen: Object.freeze({ bein: Object.freeze(["bauBein", 1, 0.9]), arm: Object.freeze(["bauArm", 1, 0.8]), schulter: Object.freeze(["bauSchulter", 1, 0.8]), schulterHoehe: Object.freeze(["bauHals", -1, 0.7]) }),
        leser: Object.freeze({ knochenGelenk: 1e-6, knochenHaut: 0.008, gang: 1e-9, kette: 1e-4, menge: 0.008, hoehe: 0.002, masse: 0.04 }),
        bauImBild: 0.01,
        ketteBau: 0.005,
    });
    // der Bau an den Dials d: je Maß die Summe seiner Achsen (ein Anteil; `hals` ein Anteil der Körperhöhe) — null: der Kanon
    function leibBau(d) {
        var m = null;
        for (var i = 0; d && i < BAU_GESETZ.achsen.length; i++) {
            var a = BAU_GESETZ.achsen[i],
                z = d[a.achse];
            if (typeof z !== "number" || !isFinite(z) || z === 0) continue;
            z = Math.max(-BAU_GESETZ.spanne, Math.min(BAU_GESETZ.spanne, z));
            m = m || { bein: 0, arm: 0, schulter: 0, hals: 0 };
            for (var k in a.last) m[k] += a.last[k] * z;
        }
        return m;
    }
    // EINE ACHSE DES BAUS aus `wurf` Strömen des Genoms (je 0…1, gleich verteilt): ihre Summe um die Mitte, auf σ 1 normiert
    // (die Varianz eines Stroms ist 1/12), in der Spanne des Gesetzes — der Roller der Welt (`_rollHumanoidGenome`) ruft sie
    function bauWurf(stroeme) {
        var n = BAU_GESETZ.wurf,
            s = 0;
        if (!Array.isArray(stroeme) || stroeme.length !== n) throw new Error("BAU: eine Achse rollt aus " + n + " Strömen (fail-closed)");
        for (var i = 0; i < n; i++) s += stroeme[i];
        return Math.max(-BAU_GESETZ.spanne, Math.min(BAU_GESETZ.spanne, (s - n / 2) * Math.sqrt(12 / n)));
    }

    // DAS ALTER DER EPOCHE (Meisterkarte 2 mensch.geist.generationen S1, rein additiv): die Altersstruktur einer Bevölkerung ist ein
    // Gesetz ihrer Zeit — die Sterbetafel trägt die Pyramide. Je Stichjahr (`pyramide`) der Anteil jedes Alters-Bands [von, bis) J;
    // dazwischen linear, davor und danach das Rand-Jahr (QUELLE UNGEPRÜFT — Richtwerte aus dem Gedächtnis: Mittelalter um 1300
    // e0 ~30 J, ~43 % unter 15 J; 1800 ~35 %; 2000 Mitteleuropa ~15 %, ein Viertel über 60). Die Bewohner einer Siedlung gehen:
    // ab `gehtJ` (jünger trägt man) — das Band, in dem es beginnt, zählt seinen Anteil nur ab dort. Der Haushalt: die erste
    // Person eines Hauses ist erwachsen (ab `erwachsenJ`); die übrigen tragen die Kinder so, dass der Anteil der Siedlung der
    // Pyramide folgt (`epochenAlter`). Das Alter im Regler `age` des Körpers: 18 + 62 · age J (PARAMS „Alter": 0–1 = 18–80 J) —
    // darunter negativ (das Kind; die Wirkung des Alterns im Leib, `labMorph`, beginnt bei 18 J: darunter liest sie 0).
    // DER WUCHS (`wuchs`): je Alter J des Kindes die Körperhöhe als Anteil der erwachsenen (`hoehe`), der Kopf als Anteil seiner
    // erwachsenen Größe (`kopf` — der Kopf wächst langsamer als der Leib: ein 6-Jähriger trägt ~89 % des Kopfs auf 68 % der Höhe,
    // das Verhältnis headRatio steigt um kopf ÷ hoehe), die Länge der Beine als Anteil (`bein`, die Achse bauBein des Baus trägt sie). Ab erwachsenJ 1, 1, 0 —
    // ein Erwachsener bleibt Byte für Byte. (QUELLE UNGEPRÜFT — Richtwerte nach den Wachstumskurven, Mittel beider Geschlechter;
    // Schritthöhe ÷ Körperhöhe 2 J ~0,37, 6 J ~0,44, erwachsen ~0,47.) DIE REIFE (`reife`, `alterGeschlecht`): die Form des
    // Geschlechts (Regler gender aus der Achse sex — Brust, Hüfte, Schulter) wächst erst mit der Pubertät (ab ~10 J, voll mit 18):
    // das Kind trägt sex = 0,5 + (sex − 0,5) · reife, nie den Leib einer kleinen Frau oder eines kleinen Manns. DAS ALTER DES GREISES: das Haar ergraut zwischen `grau`
    // [45, 75] J (der Anteil der Grauen steigt linear), ab `weissJ` weiß bei jedem Zweiten. DIE LEBENSPHASE TRÄGT DIE GESTALT
    // (`alterAbstand`): ein Kind (< kindJ) trägt nie die Gestalt eines Erwachsenen und umgekehrt (`phase`); unter Kindern zählt der
    // Wuchs (`wuchsGewicht` je Anteil der Höhe). Leser: der Wirt (`_rollHumanoidGenome` → das Genom jedes Bewohners und jeder Gestalt;
    // `_bewohnerAbstand` → die Gestalt eines Bewohners; `_bewohnerListe` → die Rolle des Kinds, TAGES_GESETZ.rollen.kind), der
    // Leib-Raum der Menge (LEIB_RAUM: die Achsen age und kopf tragen das Kind und den Greis) und gate:mensch-zuege ALTER.
    // prettier-ignore
    var ALTER_GESETZ = Object.freeze({
        gehtJ: 2, erwachsenJ: 18, kindJ: 15, maxJ: 90,
        regler: Object.freeze({ abJ: 18, spanneJ: 62 }),
        baender: Object.freeze([0, 5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90]),
        pyramide: Object.freeze([
            Object.freeze({ jahr: 1300, anteil: Object.freeze([0.17, 0.14, 0.12, 0.10, 0.14, 0.115, 0.09, 0.065, 0.04, 0.015, 0.005]) }),
            Object.freeze({ jahr: 1800, anteil: Object.freeze([0.13, 0.12, 0.10, 0.09, 0.16, 0.13, 0.10, 0.08, 0.055, 0.025, 0.01]) }),
            Object.freeze({ jahr: 2000, anteil: Object.freeze([0.05, 0.05, 0.055, 0.055, 0.12, 0.16, 0.155, 0.125, 0.125, 0.075, 0.03]) }),
        ]),
        wuchs: Object.freeze([
            Object.freeze({ J: 2, hoehe: 0.51, kopf: 0.82, bein: -0.2, reife: 0 }),
            Object.freeze({ J: 4, hoehe: 0.6, kopf: 0.86, bein: -0.12, reife: 0 }),
            Object.freeze({ J: 6, hoehe: 0.68, kopf: 0.89, bein: -0.06, reife: 0 }),
            Object.freeze({ J: 8, hoehe: 0.75, kopf: 0.92, bein: -0.04, reife: 0 }),
            Object.freeze({ J: 10, hoehe: 0.81, kopf: 0.94, bein: -0.02, reife: 0.1 }),
            Object.freeze({ J: 12, hoehe: 0.87, kopf: 0.96, bein: -0.01, reife: 0.35 }),
            Object.freeze({ J: 14, hoehe: 0.94, kopf: 0.98, bein: 0, reife: 0.7 }),
            Object.freeze({ J: 16, hoehe: 0.98, kopf: 0.99, bein: 0, reife: 0.9 }),
            Object.freeze({ J: 18, hoehe: 1, kopf: 1, bein: 0, reife: 1 }),
        ]),
        grau: Object.freeze([45, 75]), weissJ: 65,
        phase: 100, wuchsGewicht: 30,
    });
    // das Alter in Jahren ↔ der Regler `age` des Körpers
    function alterRegler(J) {
        return (J - ALTER_GESETZ.regler.abJ) / ALTER_GESETZ.regler.spanneJ;
    }
    function alterJahre(age) {
        return ALTER_GESETZ.regler.abJ + ALTER_GESETZ.regler.spanneJ * age;
    }
    // die Pyramide des Jahrs: je Band [von, bis, Anteil] ab gehtJ, auf 1 normiert
    function alterPyramide(jahr) {
        if (typeof jahr !== "number" || !isFinite(jahr)) throw new Error("ALTER: die Epoche ohne Jahr (fail-closed)");
        var A = ALTER_GESETZ, P = A.pyramide, B = A.baender, w = [], i, s = 0;
        var a = P[0], b = P[0], t = 0;
        for (i = 0; i < P.length - 1; i++) if (jahr >= P[i].jahr) (a = P[i]), (b = P[i + 1]);
        if (jahr >= P[P.length - 1].jahr) a = b = P[P.length - 1];
        else if (jahr > a.jahr) t = (jahr - a.jahr) / (b.jahr - a.jahr);
        for (i = 0; i < B.length - 1; i++) {
            var lo = Math.max(B[i], A.gehtJ), hi = B[i + 1];
            if (!(hi > lo)) continue;
            var x = (a.anteil[i] + (b.anteil[i] - a.anteil[i]) * t) * ((hi - lo) / (B[i + 1] - B[i]));
            w.push([lo, hi, x]);
            s += x;
        }
        for (i = 0; i < w.length; i++) w[i][2] /= s;
        return w;
    }
    // das Quantil u (0…1) der Pyramide W im Fenster [lo, hi) J
    function _alterQuantil(W, u, lo, hi) {
        var teil = [], s = 0, i;
        for (i = 0; i < W.length; i++) {
            var a = Math.max(W[i][0], lo), b = Math.min(W[i][1], hi);
            if (!(b > a)) continue;
            var x = (W[i][2] * (b - a)) / (W[i][1] - W[i][0]);
            teil.push([a, b, x]);
            s += x;
        }
        var r = Math.max(0, Math.min(1, u)) * s;
        for (i = 0; i < teil.length; i++) {
            if (r < teil[i][2] || i === teil.length - 1) return teil[i][0] + (teil[i][1] - teil[i][0]) * Math.max(0, Math.min(1, r / teil[i][2]));
            r -= teil[i][2];
        }
        return lo;
    }
    // der Anteil der Kinder (< kindJ) an der gehenden Bevölkerung des Jahrs
    function alterKinder(jahr) {
        var W = alterPyramide(jahr), s = 0;
        for (var i = 0; i < W.length; i++) s += (W[i][2] * Math.max(0, Math.min(W[i][1], ALTER_GESETZ.kindJ) - W[i][0])) / (W[i][1] - W[i][0]);
        return s;
    }
    // DAS ALTER EINES MENSCHEN (Jahre) aus seiner Epoche und einem Strom u (0…1): ohne Rang das Quantil der Pyramide (die Gestalten
    // einer Siedlung: geschichtet); mit Rang im Haushalt (`rang` 0 … n − 1) die erste Person erwachsen, die übrigen Kinder mit dem
    // Anteil, der den der Siedlung hält (K · n ÷ (n − 1), höchstens `kinderMax`)
    // DAS JAHR AUS DER SAAT (saaten-sitzung, Karte 2 mensch.kopplung.leib#2): nennt der Rufer keine Epoche (ein Mensch ohne Siedlung — die
    // Probe einer fremden Planeten-Saat, „q:Haus:Person“), trägt sein Samen sie selbst: `uJahr` (der Strom „epoche“ des Genoms) legt das
    // Jahr auf die Zeitachse der Tafel (`pyramide`, 1300 → 2000) — eine Funktion der Saat, gleich auf jedem Peer. Eine Epoche, die genannt
    // ist und kein Jahr trägt, und ein Rufer ohne beides brechen weiter laut (alterPyramide, fail-closed). Bis hier warf jeder Ruf ohne
    // Epoche: 200 von 200 Saaten der Station (GTX 197 von 200, c14ec95b).
    function epochenAlter(jahr, u, rang, n, uJahr) {
        var P0 = ALTER_GESETZ.pyramide;
        if (jahr === undefined && typeof uJahr === "number" && uJahr >= 0 && uJahr < 1)
            jahr = P0[0].jahr + uJahr * (P0[P0.length - 1].jahr - P0[0].jahr);
        var A = ALTER_GESETZ, W = alterPyramide(jahr);
        if (rang == null) return _alterQuantil(W, u, A.gehtJ, A.maxJ);
        if (rang === 0 || !(n > 1)) return _alterQuantil(W, u, A.erwachsenJ, A.maxJ);
        var K = Math.min(0.95, (alterKinder(jahr) * n) / (n - 1));
        return u < K ? _alterQuantil(W, u / K, A.gehtJ, A.kindJ) : _alterQuantil(W, (u - K) / (1 - K), A.kindJ, A.maxJ);
    }
    // DER WUCHS zum Alter J (Jahre): { hoehe, kopf, bein } — ab erwachsenJ die Zeile des Erwachsenen
    function wuchs(J) {
        var T = ALTER_GESETZ.wuchs;
        if (!(J < T[T.length - 1].J)) return T[T.length - 1];
        if (!(J > T[0].J)) return T[0];
        for (var i = 1; i < T.length; i++)
            if (J <= T[i].J) {
                var a = T[i - 1], b = T[i], t = (J - a.J) / (b.J - a.J);
                return { J: J, hoehe: a.hoehe + (b.hoehe - a.hoehe) * t, kopf: a.kopf + (b.kopf - a.kopf) * t, bein: a.bein + (b.bein - a.bein) * t, reife: a.reife + (b.reife - a.reife) * t }; // prettier-ignore
            }
        return T[T.length - 1];
    }
    // DER LEIB ZUM ALTER (der Roller der Welt ruft ihn am erwachsenen Genom g, J in Jahren; u = ein Strom für das Haar): die Höhe,
    // das Verhältnis des Kopfs (headRatio: seine Größe ÷ die Höhe), die Beine des Baus (bauBein in σ, in der Spanne des Baus), das
    // ergraute Haar, der Regler `alter`. Schreibt g und liefert es; ein Erwachsener trägt nur `alter` und das Haar.
    function alterLeib(g, J, u, u2) {
        var A = ALTER_GESETZ;
        g.alter = alterRegler(J);
        g.jahre = J;
        if (J < A.erwachsenJ) {
            var w = wuchs(J), sp = BAU_GESETZ.spanne;
            g.kh *= w.hoehe;
            g.headRatio *= w.kopf / w.hoehe;
            var bein = w.bein / BAU_GESETZ.achsen[0].last.bein;
            if (typeof g.bauBein === "number") g.bauBein = Math.max(-sp, Math.min(sp, g.bauBein + bein));
            if (typeof g.sex === "number") g.sex = alterGeschlecht(g.sex, J);
        }
        var grau = Math.max(0, Math.min(1, (J - A.grau[0]) / (A.grau[1] - A.grau[0])));
        if (u < grau) g.hairColor = J >= A.weissJ && u2 < 0.5 ? "white" : "grey";
        return g;
    }
    // DIE FORM DES GESCHLECHTS zum Alter J: die Achse sex (0…1) zur Mitte gezogen, so weit die Reife fehlt — ab erwachsenJ unberührt
    function alterGeschlecht(s, J) {
        return J < ALTER_GESETZ.erwachsenJ ? 0.5 + (s - 0.5) * wuchs(J).reife : s;
    }
    // DIE NÄHE ZWEIER ALTER (Regler) für die Wahl der Gestalt: der Abstand im Regler; zwischen Kind und Erwachsenem die Grenze der
    // Lebensphase (`phase`), unter Kindern ihr Wuchs
    function alterAbstand(a, t) {
        var A = ALTER_GESETZ, Ja = alterJahre(a), Jt = alterJahre(t);
        var d = Math.abs(a - t);
        if (Ja < A.kindJ !== Jt < A.kindJ) return d + A.phase;
        if (Ja < A.erwachsenJ || Jt < A.erwachsenJ) d += A.wuchsGewicht * Math.abs(wuchs(Ja).hoehe - wuchs(Jt).hoehe);
        return d;
    }

    // DER LEIB-RAUM (w26-leib-raum, REFERENZ-ATLAS §4 — SMPL, Loper et al. 2015: ein Körper ist ein Punkt in EINEM Raum, rein
    // additiv): die Achsen, auf denen sich ein Mensch der Menge vom anderen unterscheidet, je Achse ihre Knoten. Der Ofen gießt je
    // Mengen-Stufe EINE Vorlage am Mittel-Knoten jeder Achse (`leibRaumVorlage`) und je Knoten den Weg jeder ihrer Ecken (die
    // Formziel-Tafel, foundry-core `__leibRaumTafel`); eine Person ist ihre Lage auf den Achsen (`leibRaumPunkt`: je Achse der Knoten-
    // Index samt Bruch) — Vorlage + je Achse der Weg zwischen ihren zwei Knoten. Die Kappe des Haars ist ihr Tripel (HAAR_KAPPE:
    // Dicke, Höhe, Front) als drei Achsen über die Spanne der Stile; die Höhe trägt die Skala des Leibs (charScale), die Farben die
    // Palette (`menschPalette`). Die Spannen sind die des Genoms (Fülle des Haars) und des Alters (ALTER_GESETZ).
    var LEIB_RAUM = (function () {
        var fuenf = function (a, b) {
            return Object.freeze([a, a + (b - a) / 4, a + (b - a) / 2, a + (3 * (b - a)) / 4, b]);
        };
        var stile = Object.keys(HAAR_KAPPE).map(function (k) {
            return HAAR_KAPPE[k];
        });
        var kappe = function (j) {
            var v = stile.map(function (t) {
                return t[j];
            });
            return fuenf(Math.min.apply(null, v), Math.max.apply(null, v));
        };
        return Object.freeze({
            achsen: Object.freeze([
                Object.freeze({ achse: "gender", knoten: fuenf(0, 1) }),
                Object.freeze({ achse: "mass", knoten: fuenf(0, 1) }),
                Object.freeze({ achse: "tone", knoten: fuenf(0, 1) }),
                // (DAS KIND UND DER GREIS, ALTER_GESETZ: je ein Knoten an jedem Rand — age 0 (18 J) und 1 (80 J) für den Greis,
                // kopf unten gespiegelt und oben der Kopf des Zweijährigen aus wuchs[0] (Kopf ÷ Höhe am Erwachsenen-Rand); die
                // Mitte bleibt der mittlere Knoten, der Erwachsene liest dieselben Gewichte. Vertrags-Akt: mensch-L2/L3|beipack)
                Object.freeze({ achse: "age", knoten: Object.freeze([0].concat(fuenf(0.05, 0.5), [1])) }),
                Object.freeze({
                    achse: "kopf",
                    knoten: Object.freeze([2 * KOPF_MASS.knoten[0] - KOPF_MASS.knoten[2]].concat(KOPF_MASS.knoten, [(KOPF_MASS.knoten[4] * ALTER_GESETZ.wuchs[0].kopf) / ALTER_GESETZ.wuchs[0].hoehe]))
                }),
                Object.freeze({ achse: "hairVol", knoten: Object.freeze([0.8, 1.05, 1.3]) }),
                Object.freeze({ achse: "haaransatz", knoten: Object.freeze([0, 0.5, 1]) }),
                Object.freeze({ achse: "__kappe0", knoten: kappe(0) }),
                Object.freeze({ achse: "__kappe1", knoten: kappe(1) }),
                Object.freeze({ achse: "__kappe2", knoten: kappe(2) }),
            ].concat(
                // DER BAU (w28-leib-genom): je Achse des Skeletts die Ränder ihrer Spanne um den Kanon — der Weg einer Ecke ist in
                // der Lage der Gelenke linear, zwei Strecken tragen ihn
                BAU_GESETZ.achsen.map(function (a) {
                    return Object.freeze({ achse: a.achse, knoten: Object.freeze([-BAU_GESETZ.spanne, 0, BAU_GESETZ.spanne]) });
                }),
                // DER KREUZTERM TON × MASSE (generationen-band): die Summe der Achsen trägt den schlanken, schlaffen Leib nicht — am
                // Kind (Ton 0,13, Masse 0,21) fehlten dem Satz 6 Punkte der Ausweitung Becken ÷ Taille (nah 8,4 %, Satz 2,3 %).
                // Die Achse trägt den Rest an der Ecke `kreuz` (Ton 0, Masse 0), ihr Wert ist das Produkt der Abweichungen beider
                // von der Vorlage, je auf die Ecke bezogen (−1 … 1, 0 an der Vorlage; foundry `__leibRaumTafel`)
                [Object.freeze({ achse: "__tonMasse", knoten: Object.freeze([-1, 1]), kreuz: Object.freeze({ tone: 0, mass: 0 }) })]
            )),
        });
    })();
    // der Wert einer Achse an den Dials d (die Kappe: das Tripel `__kappe` oder das des Stils)
    function leibRaumWert(d, achse) {
        // der Kreuzterm: Π je Dial der Ecke (v − Mitte) ÷ (Ecke − Mitte), die Mitte der Mittel-Knoten seiner Achse
        var kr = LEIB_RAUM.achsen.filter(function (a) {
            return a.achse === achse && a.kreuz;
        })[0];
        if (kr)
            return Object.keys(kr.kreuz).reduce(function (p, k) {
                var K = LEIB_RAUM.achsen.filter(function (a) {
                    return a.achse === k;
                })[0].knoten;
                var m = K[(K.length - 1) / 2];
                return (p * (leibRaumWert(d, k) - m)) / (kr.kreuz[k] - m);
            }, 1);
        var kj = /^__kappe([012])$/.exec(achse);
        if (kj) {
            var t = (d && Array.isArray(d.__kappe) && d.__kappe) || HAAR_KAPPE[(d && d.hairStyle) || "mittel"];
            if (!t) throw new Error("LEIB-RAUM: der Stil " + (d && d.hairStyle) + " trägt keine Kappe (fail-closed)");
            return t[+kj[1]];
        }
        var v = d ? d[achse] : undefined;
        // (eine Achse des Baus ohne Wort ist der Kanon: der Spieler, jede Gestalt einer Siedlung)
        if ((typeof v !== "number" || !isFinite(v)) && /^bau[A-Z]/.test(achse)) return 0;
        if (typeof v !== "number" || !isFinite(v)) v = START_PARAMS[achse];
        if (typeof v !== "number" || !isFinite(v)) throw new Error("LEIB-RAUM: die Achse " + achse + " ohne Wert (fail-closed)");
        return v;
    }
    // Die Dials der Vorlage: d, jede Achse auf ihrem Mittel-Knoten (die Kappe als Tripel `__kappe`)
    function leibRaumVorlage(d) {
        var o = {},
            k;
        for (k in d) o[k] = d[k];
        var kap = [0, 0, 0];
        LEIB_RAUM.achsen.forEach(function (a) {
            if (a.kreuz) return; // (der Kreuzterm ist kein Dial: an der Vorlage 0)
            var m = a.knoten[(a.knoten.length - 1) / 2];
            var kj = /^__kappe([012])$/.exec(a.achse);
            if (kj) kap[+kj[1]] = m;
            else o[a.achse] = m;
        });
        o.__kappe = kap;
        return o;
    }
    // Der Punkt einer Person im Leib-Raum: je Achse (Reihe von LEIB_RAUM.achsen) ihr Knoten-Index samt Bruch, in [0, Knoten − 1]
    function leibRaumPunkt(d) {
        return LEIB_RAUM.achsen.map(function (a) {
            var K = a.knoten,
                v = leibRaumWert(d, a.achse);
            if (v <= K[0]) return 0;
            for (var j = 0; j < K.length - 1; j++) if (v <= K[j + 1]) return j + (v - K[j]) / (K[j + 1] - K[j]);
            return K.length - 1;
        });
    }

    // DIE TÖNE DES MENSCHEN (mensch.K4, rein additiv) — DIE FARBE FOLGT DEM SAMEN. Jede Ecke eines gegossenen Menschen trägt
    // ihren TON (`aTon`, der Ofen stempelt ihn je Ecke): den Eintrag der Palette, aus dem ihre Farbe kommt — die Haut und ihre
    // Töne (Lippe, Höhle, Braue), das Haar, jede Kleid-Zone in der Reihe von kleidZonen, das Feste (Augapfel, Iris, Pupille).
    // DIE PALETTE eines Menschen (`menschPalette`, linear, 3 Werte je Ton) ist die EINE Quelle seiner Farben: der Ofen gießt
    // mit ihr, und wer eine Gestalt in den Farben eines anderen Samens zeichnet (die Bewohner einer Gestalt: Leib, Satz, Feld),
    // skaliert jede Ecke mit dem Verhältnis seiner Palette zu der der Gestalt — der Mund-Spalt und der Wurzel-Verlauf der
    // Strähnen sind Vielfache ihres Tons und bleiben es. Bis mensch.K4 trug jeder Bewohner die Farben seiner Gestalt: vier
    // Typen, vier Kleider, 17 von 1 225 Paaren unter 1 px.
    var MENSCH_TON = Object.freeze(["haut", "lippe", "hoehle", "braue", "haar", "kleid0", "kleid1", "kleid2", "fest"]);
    // der Ton einer Stoff-Klasse des Baums: skin · joint · shadow · dark · haut sind Haut, lips · socket ihre Töne, braue die Braue,
    // hair und die Haar-Kappe das Haar, die Kleid-Zone (`zone`, ihr Platz in kleidZonen) ihr Eintrag; das Auge (eye · iris ·
    // pupil) ist fest
    function menschTon(klasse, zone) {
        if (typeof zone === "number" && zone >= 0) return Math.min(2, zone) + 5;
        if (klasse === "lips") return 1;
        if (klasse === "socket") return 2;
        if (klasse === "braue") return 3;
        if (klasse === "hair" || klasse === "haarKappe") return 4;
        if (klasse === "eye" || klasse === "iris" || klasse === "pupil" || klasse === "cornea") return 8;
        return 0;
    }
    // DIE BRAUE (mensch.K4 Staffel 1, das Gesicht auf 6 m): die Haut unter den Brauen-Haaren trägt den Ton der Braue — von fern
    // ist die Braue das Mittel ihrer Haare über der Haut (Deckung `KOPF_TON.braue`, linear), nie fünf Striche unter einem
    // Bildpunkt. Hex (sRGB) wie kopfToene.
    function brauTon(hautHex, haarHex) {
        var a = _hexLin(hautHex),
            b = _hexLin(haarHex),
            k = KOPF_TON.braue.deckung;
        return _linHex([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]);
    }
    function _hexLin(hx) {
        return [(hx >> 16) & 255, (hx >> 8) & 255, hx & 255].map(_byteLin);
    }
    // ein sRGB-Byte (0–255) linear
    function _byteLin(v) {
        v /= 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    function _linHex(c) {
        var h = 0;
        for (var i = 0; i < 3; i++) {
            var v = Math.min(1, Math.max(0, c[i]));
            v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
            h = h * 256 + Math.round(v * 255);
        }
        return h;
    }
    // DAS GESICHT IM BILD (K63-n2; seit w12-gesicht beim Gesetz: der Kern URTEILT, `werkbank bild --klasse …:kopf/` MISST — Leser
    // `K.gesichtMasse` in der Seite, die Soll-Tafel mensch-kopf): die Züge, die KOPF_SOLL nennt, wie die AUSGABE sie zeigt (Prüfer K63 R2: Augen, Mund und Haar-Fleck maß nichts). `proben` sind die Vertices des Kopfs,
    // projiziert: { z: iris|lippe|hoehle|haut|kappe, x, y, k (Teil der Teilung + 1), vorn, kalotte, a (die Albedo der Ecke, linear),
    // seite und frei (die Iris: ihr Auge, und ob der Strahl der Kamera sie ohne Haut, Lid, Braue und Haar erreicht) };
    // eine Probe ist SICHTBAR, wenn die Teilung an ihrem Pixel ihren eigenen Teil zeigt. `mit`: `gemischt` (je Pixel: mehr als eine
    // Klasse ändert es, klassenTeilung) und `spur` (je Teil k: das Fehlen von k ändert das Pixel über der Schwelle).
    // DAS GESICHT IST DAS GEZEICHNETE (w14-gesicht-fern): eine Probe zählt nur mit `bild` — die Kamera des Schusses zeichnet ihr
    // Teil. Der Wurf-Zwilling eines Leibs (die Grobstufe, die nur wirft) trägt dieselbe Klasse und liegt im selben Kopf; seine
    // Ecken zählten bis hier mit und legten eine zweite Zone in jeden Bildpunkt von Lippe und Höhle — an der Kamera des Spiels
    // (6 m) waren beide darum ungemessen (Radeon 341ad089: 198 von 198 Lippen-Proben in zwei Zonen, nur mit den gezeichneten
    // Ecken 8 reine Bildpunkte der Lippe, 9 der Höhle). Eine Probe ohne `bild` ist keine des Bilds (nie still mitgezählt).
    //   augeFrei     freie vordere Iris-Proben / vordere Iris-Proben: frei ist eine Probe, die der Strahl der Kamera erreicht (`frei`;
    //                ohne Strahl: an ihrem Pixel steht das Auge), und nur in einem Auge, das das BILD zeigt — mindestens eine seiner
    //                Proben trägt die Spur des Auges (sein Teil, oder sein Fehlen ändert das Pixel). Haut, Braue und Haar davor
    //                verdecken; das Lid ist die Lidspalte (`lid`: seine Proben zählen nicht), ein ganz gedecktes Auge ist zu (nicht
    //                frei); jede Probe wiegt ihre Fläche vor der Kamera (`g`) · lidDecke = der Anteil dieser Fläche unter dem Lid
    //                Bis w12-gesicht entschied das Pixel allein: an der Kamera des Spiels (6 m) trägt die Iris 1,3 Bildpunkte, jedes
    //                Pixel der Lidspalte teilt Lid und Auge — dasselbe Gesicht las 0,06–0,71 je nach Phase des Bildpunkts und Licht
    //   lippeL/A     ΔL*, Δa* der Lippe gegen die Wange (Haut-Proben zwischen Augen- und Mund-Zeile, ohne ihre Ränder) · hoehleL/A
    //                dasselbe für die Augenhöhle. Je Fläche nur REINE Pixel — ihr Teil, keine zweite Klasse ändert sie (die Sklera
    //                im Saum der Höhle ist nicht die Haut der Höhle), keine zweite Zone liegt in ihnen (die Braue, der Lid-Rand) —
    //                und erst ab 2 × 2 von ihnen (darunter UNAUFGELÖST: ungemessen, nie GRÜN); an der Kamera des Spiels (der Kopf
    //                17 × 22 Bildpunkte) tragen Lippe und Höhle keinen solchen Block. In CIELAB unter dem LICHT DES GESICHTS: Weiß ist die Diffus-
    //                Fläche am Gesicht, Y_n = Y(Wange im Bild) / Y(Albedo der Wange) — die Farbe eines Körpers gegen einen anderen
    //                unter demselben Licht (KOPF_SOLL: Spektral-Normen der Lippe gegen die Haut). Bis w12-gesicht galt das Weiß des
    //                Schirms: im Schatten der Kamera des Spiels las die Wange L* 4,5, dort hat ΔL* ≤ −4 UND Δa* ≥ +4 keine Lösung
    //                (L* ≤ 0,5 trägt höchstens a* 2,2) — kein Gesicht konnte das Band halten
    //   haarDeckung  Anteil der vorderen Kalotten-Proben (über der Haarlinie KOPF_SOLL haarLinie), die als Haar lesen: dort zeigt
    //                die Teilung eine Strähne (`haarK`), oder die Haut zeigt einen Ton näher am Haar als an der Wange
    //   weiss        Y_n, das Licht des Gesichts als Anteil am Weiß des Schirms (die Probe, unter welchem Licht die Züge standen)
    function gesichtMasse(F, teil, W, H, alle, haarK, mit) {
        const proben = alle.filter((p) => p.bild === true);
        const lab = _linLab;
        const px = (x, y) => y * W + x;
        const gem = mit && mit.gemischt;
        const spur = (mit && mit.spur) || {};
        const sicht = (p) => teil[px(p.x, p.y)] === p.k;
        // DIE ZONE JE PIXEL: trägt ein Pixel vordere Proben zweier Zonen (Haut, Lippe, Höhle, Braue, Iris, Kappe), ist seine Farbe
        // keine EINER Fläche — auf 6 m liegt der Ring der Höhle (≈ 10 mm, 1,1 Bildpunkte) in jedem Pixel mit Braue, Lid oder Wange
        const zone = new Map();
        for (const p of proben) if (p.vorn) zone.set(px(p.x, p.y), zone.has(px(p.x, p.y)) && zone.get(px(p.x, p.y)) !== p.z ? "*" : p.z);
        const rein = (p) => sicht(p) && !(gem && gem[px(p.x, p.y)]) && zone.get(px(p.x, p.y)) === p.z;
        const zeigt = (p) => sicht(p) || !!(spur[p.k] && spur[p.k][px(p.x, p.y)]);
        const Y = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        // das Mittel der linearisierten Pixel (je Pixel einmal) und der Albedo der Proben
        const farbMittel = (liste) => {
            const seen = new Set(),
                c = [0, 0, 0],
                a = [0, 0, 0];
            let na = 0;
            for (const p of liste) {
                if (p.a) for (let ch = 0; ch < 3; ch++) a[ch] += p.a[ch];
                if (p.a) na++;
                const i = px(p.x, p.y);
                if (seen.has(i)) continue;
                seen.add(i);
                for (let ch = 0; ch < 3; ch++) c[ch] += _byteLin(F[i * 4 + ch]);
            }
            // AUFGELÖST ist eine Fläche ab einem Block von 2 × 2 reinen Pixeln — darunter trägt das Bild ihre Farbe nicht
            if (seen.size < 4) return null;
            const lin = c.map((v) => v / seen.size);
            return { lin, lab: lab(lin), n: seen.size, alb: na === liste.length ? a.map((v) => v / na) : null };
        };
        const von = (z, f) => proben.filter((p) => p.z === z && (!f || f(p)));
        const r = (x, d) => (x == null || !Number.isFinite(x) ? null : +x.toFixed(d));
        const irisV = von("iris", (p) => p.vorn);
        // DAS AUGE AUFGELÖST (w27-mensch-k4, dasselbe Gesetz wie Lippe und Höhle): je Auge (`seite`, der Knochen irisL/irisR)
        // urteilen steht und frei erst ab 2 × 2 REINEN Pixeln seiner Iris (ihr Teil, keine zweite Klasse, keine zweite Zone);
        // darunter ist augeFrei UNGEMESSEN beim Namen (`augeFreiGrund`), nie Zufall, nie GRÜN. An der Kamera des Spiels (6 m)
        // trägt die Iris ≈ 1 Bildpunkt: ob ein Auge „stand", entschied die Phase eines Pixels im Schatten des Gesichts — dieselbe
        // Pose las 0,667 und 0,5 (GTX 1050, 6,11 und 6,13 m; irisR auf 4 Pixeln der Haut, sein Fehlen änderte sie um 2–12).
        // Ein Auge, dessen vordere Iris-Proben der Strahl der Kamera ALLE verdeckt findet (`frei`: Lid, Haut, Braue, Haar), ist
        // nicht unaufgelöst, sondern verdeckt: es zählt als nicht frei (ROT beim Wert), wie viele Pixel es auch trägt
        const seiten = [...new Set(irisV.map((p) => p.seite))];
        const unaufgeloest = seiten
            .map((s) => {
                const l = irisV.filter((p) => p.seite === s);
                const rp = new Set(l.filter(rein).map((p) => px(p.x, p.y))).size;
                const verdeckt = l.some((p) => typeof p.frei === "boolean") && l.every((p) => p.frei === false);
                return rp < 4 && !verdeckt ? `${s} ${new Set(l.map((p) => px(p.x, p.y))).size} px, ${rp} rein < 2×2` : null;
            })
            .filter(Boolean);
        const steht = new Set(irisV.filter(zeigt).map((p) => p.seite));
        // DIE LIDSPALTE UND DIE FLÄCHE (w28-iris-frei): das Lid in seiner Lage ist die Lidspalte des Auges — was es von der Iris deckt
        // (`lid`: im Strahl der Kamera stehen nur Lider), lag nie frei und zählt nicht; ein Auge, dessen vordere Proben ALLE
        // verdeckt sind (`zu`), zählt ganz als nicht frei. Jede Probe wiegt die Fläche, die sie der Kamera zeigt (`g`, ohne sie 1):
        // die Ecken einer Iris-Kugel sitzen an ihren Polen oben und unten dicht — unter dem Lid. Bis hier zählte die Linse Ecken
        // und das Lid als Haut: seit die Lider Schalen sind (w28-gesicht), las dasselbe offene Auge 0,45–0,72 je nach Winkel der
        // Kamera (Radeon 0,491, GTX 1050 0,724 · 0,629 · 0,448 am selben Kopf), wo das Lid 12 % der Iris-Fläche deckt und keine Haut.
        const gew = (p) => (typeof p.g === "number" && p.g >= 0 ? p.g : 1);
        const summe = (l) => l.reduce((a, p) => a + gew(p), 0);
        const zu = new Set(seiten.filter((s) => irisV.some((p) => p.seite === s && typeof p.frei === "boolean") && irisV.every((p) => p.seite !== s || p.frei === false))); // prettier-ignore
        const spalte = irisV.filter((p) => zu.has(p.seite) || p.lid !== true);
        const irisS = spalte.filter((p) => steht.has(p.seite) && (typeof p.frei === "boolean" ? p.frei : zeigt(p)));
        const lidDecke = irisV.some((p) => typeof p.lid === "boolean") && summe(irisV) > 0 ? summe(irisV.filter((p) => p.lid === true)) / summe(irisV) : null; // prettier-ignore
        const mittelY = (l) => (l.length ? l.reduce((a, p) => a + p.y, 0) / l.length : null);
        const yAuge = mittelY(irisV),
            lippeS = von("lippe", rein),
            yMund = mittelY(von("lippe", (p) => p.vorn));
        let wange = null;
        if (yAuge != null && yMund != null && yMund > yAuge) {
            const a = yAuge + 0.15 * (yMund - yAuge),
                b = yMund - 0.15 * (yMund - yAuge);
            wange = farbMittel(von("haut", (p) => p.vorn && rein(p) && p.y >= a && p.y <= b));
        }
        const lippe = farbMittel(lippeS),
            hoehle = farbMittel(von("hoehle", rein));
        // DAS LICHT DES GESICHTS: Y_n aus der Wange — ohne die Albedo ihrer Proben bleibt es ungemessen (nie das Weiß des Schirms)
        const weiss = wange && wange.alb && Y(wange.alb) > 0 && Y(wange.lin) > 0 ? Y(wange.lin) / Y(wange.alb) : null;
        const unterLicht = (m) => (m && weiss ? lab(m.lin.map((v) => v / weiss)) : null);
        const [wL, liL, hoL] = [wange, lippe, hoehle].map(unterLicht);
        const hk = new Set(haarK || []);
        const haarPx = [];
        for (let i = 0; i < W * H; i++) if (hk.has(teil[i])) haarPx.push({ x: i % W, y: Math.floor(i / W) });
        const haar = farbMittel(haarPx.length ? haarPx : von("kappe", sicht));
        let haarDeckung = null,
            kal = 0;
        if (wange && haar) {
            let h = 0;
            const d2 = (u, v) => (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2 + (u[2] - v[2]) ** 2;
            for (const p of proben) {
                if (!p.kalotte || !p.vorn) continue;
                const t = teil[px(p.x, p.y)];
                if (hk.has(t)) {
                    kal++;
                    h++;
                } else if (t === p.k) {
                    kal++;
                    const i = px(p.x, p.y);
                    const c = lab([_byteLin(F[i * 4]), _byteLin(F[i * 4 + 1]), _byteLin(F[i * 4 + 2])]);
                    if (d2(c, haar.lab) < d2(c, wange.lab)) h++;
                }
            }
            haarDeckung = kal ? h / kal : null;
        }
        const d = (a, b, ch) => (a && b ? r(a[ch] - b[ch], 2) : null);
        return {
            augeFrei: summe(spalte) > 0 && !unaufgeloest.length ? r(summe(irisS) / summe(spalte), 3) : null,
            augeFreiGrund: unaufgeloest.length ? unaufgeloest.join(", ") : null,
            lidDecke: r(lidDecke, 3),
            lippeL: d(liL, wL, 0),
            lippeA: d(liL, wL, 1),
            hoehleL: d(hoL, wL, 0),
            hoehleA: d(hoL, wL, 1),
            haarDeckung: r(haarDeckung, 3),
            weiss: r(weiss, 4),
            proben: {
                iris: irisV.length,
                irisSicht: irisS.length,
                lippe: lippeS.length,
                hoehle: hoehle ? hoehle.n : 0,
                wange: wange ? wange.n : 0,
                kalotte: kal,
                haarPixel: haarPx.length,
            },
            zeilen: { auge: r(yAuge, 1), mund: r(yMund, 1) },
        };
    }
    // DAS GESICHT UNTER SEINEM LICHT (w12-gesicht, `gesichtMasse`): ein gemaltes Gesicht — Zeile 0 die Iris je Auge, 1 die Höhle,
    // 2–3 die Wange in der Albedo der Mahagoni-Haut, 4 die Lippe, jede Fläche mal EINEM Licht — liest die Verschiebung seiner Albedo
    // (Lippe ΔL* −10 Δa* +9, Höhle −6/+3) im Schatten der Kamera des Spiels (Y_n 0,07) wie in der Sonne (0,5); unter dem Weiß des
    // Schirms trug der Schatten nie ΔL* ≤ −4 UND Δa* ≥ +4 (der Bruch bis w12-gesicht). Die Mutanten fallen beim Namen: die Lippe im Ton
    // der Wange, die Sklera im Saum der Höhle (ohne `gemischt` läse sie hell), die Lider über der Iris (`frei`), das Auge ohne Spur im
    // Bild, die Wange ohne Albedo (ungemessen, nie das Weiß des Schirms), der Wurf-Zwilling in Lippe und Höhle (w14-gesicht-fern: die
    // Haut der Grobstufe, die nur wirft, liegt in jedem ihrer Bildpunkte — ohne `bild` misst das Gesicht wie ohne sie, mit ihr als
    // Probe des Bilds sind Lippe und Höhle ungemessen, der Stand bis hier an der Kamera des Spiels).
    function gesichtSelbsttest() {
        const v = [], W = 12; // prettier-ignore
        // die Albedo (linear): Wange, Lippe (ΔL* −10 Δa* +9 gegen sie), Höhle (−6/+3), die Sklera
        const [haut, lippe, hoehle, weiss] = [[0.144, 0.054, 0.029], [0.1043, 0.0176, 0.0091], [0.1127, 0.0318, 0.0154], [0.6, 0.6, 0.6]];
        // die Augen (w27-mensch-k4): je Auge 2 × 2 Bildpunkte in den Zeilen 0–1 (x 1–2 links, 8–9 rechts) — aufgelöst; `einPixel`
        // malt je Auge nur einen (unaufgelöst), `einLid` deckt das rechte mit dem Lid (`frei` falsch, sein Pixel zeigt die Haut)
        const fall = (licht, o = {}) => {
            const H = 7, F = new Uint8Array(W * H * 4), teil = new Uint8Array(W * H).fill(2), gemischt = new Uint8Array(W * H), spur = new Uint8Array(W * H); // prettier-ignore
            const proben = [];
            const male = (x, y, c, z, p) => {
                const h = _linHex(c.map((k) => k * licht));
                F.set([(h >> 16) & 255, (h >> 8) & 255, h & 255], (y * W + x) * 4);
                if (z) proben.push(Object.assign({ z, x, y, k: 2, vorn: true, bild: true }, p));
            };
            for (let x = 0; x < W; x++) {
                const sklera = (o.sklera || o.braue) && x === 5;
                for (const y of [0, 1]) {
                    const auge = o.einPixel ? y === 0 && (x === 2 || x === 9) : x === 1 || x === 2 || x === 8 || x === 9;
                    const lid = o.einLid && x > 6;
                    if (auge && !o.ohneSpur && !lid) (teil[y * W + x] = 1), (spur[y * W + x] = 1);
                    // w28-iris-frei: `flaeche` deckt je Auge EINE Probe mit Haut und wiegt sie 1 gegen 3 (Fläche 0,9, Ecken 0,75);
                    // `ruheLid` legt je Bildpunkt des Auges eine Probe unter das Lid (Gewicht 3; "haut": dieselbe unter Haut)
                    const klein = o.flaeche && y === 0 && (x === 1 || x === 8);
                    male(x, y, auge && !lid ? weiss : haut, auge && "iris", { k: 1, seite: x < 6 ? "irisL" : "irisR", frei: !o.lider && !lid && !klein, g: o.flaeche ? (klein ? 1 : 3) : undefined }); // prettier-ignore
                    if (auge && o.ruheLid) proben.push({ z: "iris", x, y, k: 1, vorn: true, bild: true, seite: x < 6 ? "irisL" : "irisR", frei: false, lid: o.ruheLid === 1, g: 3 }); // prettier-ignore
                }
                male(x, 2, sklera ? weiss : hoehle, "hoehle", { a: hoehle });
                gemischt[2 * W + x] = o.sklera && sklera && !o.ohneMisch ? 1 : 0;
                if (o.braue && sklera) proben.push({ z: "braue", x, y: 2, k: 2, vorn: !o.ohneZone, bild: true });
                for (const y of [3, 4]) male(x, y, haut, "haut", { a: o.ohneAlbedo ? null : haut });
                male(x, 5, o.lippeHaut ? haut : lippe, x < 3 || !o.schmal ? "lippe" : "haut", { a: lippe });
                male(x, 6, haut);
                // der Wurf-Zwilling: seine Haut in jedem Bildpunkt von Höhle und Lippe (dieselbe Klasse, die Kamera zeichnet ihn nie)
                if (o.zwilling) for (const y of [2, 5]) proben.push({ z: "haut", x, y, k: 2, vorn: true, a: haut, bild: o.zwilling === "bild" });
            }
            return gesichtMasse(F, teil, W, H, proben, [], { gemischt, spur: { 1: spur } });
        };
        const nahe = (g, l, h) => [g.lippeL + 10, g.lippeA - 9, g.hoehleL + 6, g.hoehleA - 3].every((d) => Math.abs(d) <= 1) && g.augeFrei === 1 && Math.abs(g.weiss - l) <= l * h; // prettier-ignore
        for (const l of [0.07, 0.5]) if (!nahe(fall(l), l, 0.1)) v.push(`Gesicht unter Licht ${l}: ${JSON.stringify(fall(l))}`);
        const schirm = (c) => _hexLab(_linHex(c.map((k) => k * 0.07)));
        if (schirm(lippe)[0] - schirm(haut)[0] <= -4 && schirm(lippe)[1] - schirm(haut)[1] >= 4) v.push("der Selbsttest zeigt den Bruch des Schirm-Weiß nicht");
        const m = (o) => fall(0.07, o);
        const faelle = [
            ["die Lippe im Ton der Wange", (g) => Math.abs(m({ lippeHaut: 1 }).lippeA) < 1],
            ["die Sklera im Saum der Höhle", () => m({ sklera: 1 }).hoehleL < -5 && m({ sklera: 1, ohneMisch: 1 }).hoehleL > -3],
            ["die Braue im Pixel der Höhle", () => m({ braue: 1 }).hoehleL < -5 && m({ braue: 1, ohneZone: 1 }).hoehleL > -3],
            ["die Lider über der Iris", () => m({ lider: 1 }).augeFrei === 0],
            // w27-mensch-k4: ein Auge ohne Spur im Bild trägt keinen reinen Pixel — ungemessen beim Namen, nie GRÜN
            ["das Auge ohne Spur im Bild", () => m({ ohneSpur: 1 }).augeFrei === null && /irisL 4 px, 0 rein < 2×2/.test(m({ ohneSpur: 1 }).augeFreiGrund)], // prettier-ignore
            ["das Auge auf einem Bildpunkt (unaufgelöst)", () => m({ einPixel: 1 }).augeFrei === null && /irisR 1 px, 1 rein < 2×2/.test(m({ einPixel: 1 }).augeFreiGrund)], // prettier-ignore
            ["ein Auge wirklich verdeckt (Lid, kein reiner Pixel)", () => m({ einLid: 1 }).augeFrei === 0.5 && m({ einLid: 1 }).augeFreiGrund === null], // prettier-ignore
            // w28-iris-frei: das Lid in seiner Lage ist die Lidspalte (seine Proben zählen nicht, `lidDecke` nennt ihren Anteil) —
            // dieselben Proben unter Haut verdecken; jede Probe wiegt ihre Fläche
            ["das Lid in seiner Ruhe ist die Lidspalte", () => m({ ruheLid: 1 }).augeFrei === 1 && m({ ruheLid: 1 }).lidDecke === 0.75 && m({ ruheLid: "haut" }).augeFrei === 0.25], // prettier-ignore
            ["die Probe wiegt ihre Fläche", () => m({ flaeche: 1 }).augeFrei === 0.9],
            ["die Lippe auf drei Bildpunkten (unaufgelöst)", () => m({ schmal: 1 }).lippeA === null],
            ["die Wange ohne Albedo", () => m({ ohneAlbedo: 1 }).lippeL === null && m({ ohneAlbedo: 1 }).weiss === null],
            ["der Wurf-Zwilling in Lippe und Höhle", () => nahe(m({ zwilling: 1 }), 0.07, 0.1) && m({ zwilling: "bild" }).lippeA === null && m({ zwilling: "bild" }).hoehleL === null], // prettier-ignore
        ];
        for (const [n, ok] of faelle) if (!ok()) v.push(`Gesicht: Mutante „${n}" fällt nicht`);
        return v;
    }
    // die Palette (Float-Reihe, MENSCH_TON.length × 3, linear wie der Guss): Haut und Haar als Hex des Gusses (der Farb-Münzer des
    // Wirts reicht sie, sonst die Wahl der Dials), die Kleid-Zonen aus kleidZonen(dials); eine fehlende Zone und das Feste sind 1
    function menschPalette(dials, hautHex, haarHex) {
        var d = dials || {};
        var hs = typeof hautHex === "number" ? hautHex : (SKIN_TONES[d.skinTone] || SKIN_TONES[START_PARAMS.skinTone]).hex;
        var hh = typeof haarHex === "number" ? haarHex : (HAIR_COLORS[d.hairColor] || HAIR_COLORS[START_PARAMS.hairColor]).base;
        var kt = kopfToene(hs);
        var zonen = kleidZonen(d);
        var hexe = [hs, kt.lips, kt.socket, brauTon(hs, hh), hh];
        for (var z = 0; z < 3; z++) hexe.push(zonen[z] ? zonen[z].hex : null);
        hexe.push(null);
        var out = [];
        for (var i = 0; i < hexe.length; i++) {
            var c = hexe[i] === null ? [1, 1, 1] : _hexLin(hexe[i]);
            out.push(c[0], c[1], c[2]);
        }
        return out;
    }

    // Dial→Genom-Achsen des Menschen (die Lab-Slider-Semantik als DATEN —
    // verbatim aus dem Stamm gewandert; khMul skaliert die EINE Kopfhöhen-Einheit):
    var DIAL_MAP = Object.freeze([
        Object.freeze({ dial: "height", axis: "khMul", base: 0, mul: 1 }),
        Object.freeze({ dial: "mass", axis: "build", base: 0, mul: 1 }),
        Object.freeze({ dial: "tone", axis: "muscle", base: 0, mul: 1 }),
        Object.freeze({ dial: "gender", axis: "sex", base: 1, mul: -1 }),
        Object.freeze({ dial: "kopf", axis: "headRatio", base: 0, mul: KOPF_MASS.mitte }),
    ].concat(
        // der Bau (BAU_GESETZ): je Achse des Skeletts ihr Dial, in σ wie das Genom sie rollt
        BAU_GESETZ.achsen.map(function (a) {
            return Object.freeze({ dial: a.achse, axis: a.achse, base: 0, mul: 1 });
        })
    ));

    // ════════════════════════════════════════════════════════════════════
    // ULTRAGUSS U3 — DAS LAB-GESETZ WIRD DIE QUELLE (verbatim aus worlds/
    // koerperstudio/koerperstudio.js gewandert; der Schöpfer formte es, es
    // ist das SCHÖNE). Drei Kern-Funktionen, reine Mathe, THREE-/DOM-frei:
    // labProportionen() — die 6-Kopfhöhen-Loomis-Konstanten (Lab Z.99),
    // labMorph(dials)   — die ~30 Dial-Formeln (age/gender/mass/tone-Wirkung,
    //                     Lab morph() Z.1740; die shell-Closures nehmen die
    //                     BASE-Skala als {x,y,z} und geben die Ziel-Skala —
    //                     Ausdrucks-Reihenfolge byte-treu, kein Umbau),
    // labLandmarks(mess)— das Landmarken-Urteil (Lab _landmarks() Z.1388;
    //                     die Shell MISST am lebenden Rig, der Kern URTEILT).
    // Beweis: scripts/diag-koerper-kern.cjs (gate:koerper-kern) — Dial-Gitter
    // alt==neu, 0 Abweichungen. MESHFREI §8 bleibt: Zahlen, keine Meshes.
    // ════════════════════════════════════════════════════════════════════

    // Die Proportions-Zeile (Lab Z.99, verbatim): H=6.0 Gesamthöhe,
    // 6-Kopfhöhen-Loomis — Akromion 0.818H, Trochanter 0.530H, Schädel-Maße.
    // DER BAU (w28-leib-genom, BAU_GESETZ): mit den Dials `d` eines Menschen ist die Zeile die SEINES Skeletts — die Glieder in ihrer
    // Länge, das Hüft-Gelenk auf den Beinen, der Rumpf bis zum Kopf-Gelenk um den Rest gestaucht (`rumpfK`; die Höhe H und der Kopf
    // bleiben), die Schulter-Gelenke in ihrem Abstand und ihrer Tiefe unter dem Kinn (`rumpfL`: so viel kürzer ist der Rumpf vom
    // Becken bis zur Schulter). Ohne Achse des Baus die Zeile des Kanons, Byte für Byte (gate:koerper-kern).
    function labProportionen(d) {
        var P = _labKanon(),
            b = leibBau(d);
        if (!b) return P;
        var bein0 = P.thighLen + P.calfLen,
            t0 = P.trochanterY,
            kopfY = _kopfLage().posY;
        P.thighLen *= 1 + b.bein;
        P.calfLen *= 1 + b.bein;
        P.trochanterY = t0 + (P.thighLen + P.calfLen - bein0);
        P.rumpfK = (kopfY - P.trochanterY) / (kopfY - t0);
        // der Hals: die Schulter steht tiefer unter dem Kinn, der Rumpf darunter — Becken bis Schulter — ist um `rumpfL` kürzer (seine
        // Schnitte liegen in diesem Maß: der Brustkorb rückt mit der Schulter, der Hals trägt den Rest bis zum Kopf)
        var schulter0 = (P.acromionY - t0) * P.rumpfK;
        P.rumpfL = (schulter0 - b.hals * P.H) / schulter0;
        P.acromionY = P.trochanterY + schulter0 * P.rumpfL;
        P.nippleY = P.trochanterY + (P.nippleY - t0) * P.rumpfK * P.rumpfL;
        P.upperArmLen *= 1 + b.arm;
        P.forearmLen *= 1 + b.arm;
        P.shoulderHW *= 1 + b.schulter;
        P.baseArmX = P.shoulderHW * MENSCH_GESTALT.schulter.gelenk;
        P.bau = b;
        return P;
    }
    function _labKanon() {
        var H = 6.0,
            headSeg = 0.130 * H,
            acromionY = 0.818 * H,
            nippleY = 0.720 * H,
            trochanterY = 0.530 * H;
        var shoulderHW = (0.259 * H) / 2,
            hipHW = (0.191 * H) / 2,
            baseArmX = shoulderHW * MENSCH_GESTALT.schulter.gelenk;
        var thighLen = 0.245 * H,
            calfLen = 0.246 * H,
            upperArmLen = 0.186 * H,
            forearmLen = 0.146 * H;
        var skullBaseR = headSeg / 2,
            skullCY = headSeg / 2,
            skullRX = skullBaseR * 1.03,
            skullRY = skullBaseR * 1.03 * 1.12,
            skullRZ = skullBaseR * 1.03;
        var eyeDist = headSeg / 1.618,
            jawW = headSeg * 0.56,
            chinW = headSeg * 0.22;
        var browY = headSeg * 0.58,
            eyeY = headSeg * 0.48,
            cheekY = headSeg * 0.33;
        var noseY = headSeg * 0.25,
            lipY = headSeg * 0.03,
            chinY = -headSeg * 0.20,
            jawY = -headSeg * 0.10,
            hairlineY = headSeg * 0.91;
        return {
            H: H,
            headSeg: headSeg,
            acromionY: acromionY,
            nippleY: nippleY,
            trochanterY: trochanterY,
            shoulderHW: shoulderHW,
            hipHW: hipHW,
            baseArmX: baseArmX,
            thighLen: thighLen,
            calfLen: calfLen,
            upperArmLen: upperArmLen,
            forearmLen: forearmLen,
            skullBaseR: skullBaseR,
            skullCY: skullCY,
            skullRX: skullRX,
            skullRY: skullRY,
            skullRZ: skullRZ,
            eyeDist: eyeDist,
            jawW: jawW,
            chinW: chinW,
            browY: browY,
            eyeY: eyeY,
            cheekY: cheekY,
            noseY: noseY,
            lipY: lipY,
            chinY: chinY,
            jawY: jawY,
            hairlineY: hairlineY,
            // V18.491.163 — Lab IK stand offsets (byte-alt)
            footBelowAnkle: 0.30,
            standYWalkMul: 0.997,
            standYRunMul: 0.83,
        };
    }

    // Die Dial→Gestalt-Mathe (Lab morph() Z.1740, verbatim): dials
    // {height,mass,tone,age,gender,arms} → abgeleitete Größen + shell-Closures
    // (base-Skala {x,y,z} → Ziel-Skala; lat setzt ABSOLUT — wie das Original).
    function labMorph(p) {
        // DAS ALTERN BEGINNT MIT 18 J (ALTER_GESETZ): das Kind (age < 0) trägt die Wirkung des Alters bei 0 — seine Jugend ist der
        // Wuchs (Höhe, Kopf, Bein), nie ein jenseits gestrecktes Altern (die Muskel-Spannung stiege, der Kopf neigte nach hinten)
        if (p.age < 0) p = Object.assign({}, p, { age: 0 });
        var h = p.height;
        var effTone = (0.62 + p.tone * 0.53) * (1 - p.age * 0.35);
        var armM = effTone * (0.68 + p.gender * 0.32);
        var armMY = 1 + (armM - 1) * 0.1;
        var legM = effTone * (0.88 + p.gender * 0.12);
        var legMY = 1 + (legM - 1) * 0.1;
        var torsoM = effTone * (0.75 + p.gender * 0.25);
        var shMod = 0.945 + p.gender * 0.055;
        var totalFat = p.mass + p.age * 0.18;
        var neckThick = (1 + totalFat * 0.22) * (1 + effTone * 0.15) * (0.78 + p.gender * 0.22);
        var jawScale = (0.78 + p.gender * 0.22) * (1 + p.age * 0.12) * (1 + effTone * 0.04);
        return {
            effTone: effTone,
            armM: armM,
            armMY: armMY,
            legM: legM,
            legMY: legMY,
            torsoM: torsoM,
            shMod: shMod,
            totalFat: totalFat,
            neckThick: neckThick,
            jawScale: jawScale,
            charScale: { x: h * 0.93, y: h, z: h * 0.93 },
            armPose: {
                xMul: shMod,
                rotZ: p.arms * 1.30,
                rotX: 0.05 - p.arms * 0.05,
            },
            headPose: { ageDrop: p.age * 0.08, fwd: p.age * 0.12 },
            // die Hüft-Gelenke (w28-leib-kanon, ANSUR: die Hüfte der Frau 0,211 H, des Mannes 0,197 H) — ihr Abstand je Geschlecht
            beinPose: { xMul: 0.94 + (1 - p.gender) * 0.14 },
            shell: {
                // (der Rumpf — ribcage, pelvis, waist, abs, oblique, glute — trug hier bis Nummer 4 eigene Formeln: seine Gestalt ist
                // das Profil der Liste, LEIB_RELIEF.profil.rumpf, skaliert von Geschlecht, Fett und Muskel in `_reliefMass`)
                // (die Muskeln der Glieder — quad, hamstring, calf, bicep, tricep, uarm, forearm — trugen hier bis w28-leib-kanon
                // eigene Formeln: die Gestalt der Glieder ist das Profil der Liste, LEIB_RELIEF, skaliert von armM und legM)
// (deltoid, trap, lat, upperBack, chest, pec, breast fielen mit Nummer 4: die Delta-Kappe ist die Kuppel der Liste, die Brust der
                // Frau ihr Lappen)
                neck: function (b) {
                    return { x: b.x * neckThick, y: b.y, z: b.z * neckThick };
                },
                jaw: function (b) {
                    return { x: b.x * jawScale, y: b.y, z: b.z };
                },
                chin: function (b) {
                    return { x: b.x * (0.82 + p.gender * 0.18), y: b.y, z: b.z };
                },
                buccal: function (b) {
                    return { x: b.x * (1 + totalFat * 0.4 + p.age * 0.1), y: b.y, z: b.z };
                },
                cheekbone: function (b) {
                    return { x: b.x * (0.80 + p.gender * 0.20), y: b.y, z: b.z };
                },
                masseter: function (b) {
                    return { x: b.x * torsoM, y: b.y, z: b.z };
                },
            },
        };
    }

    // ── EICHUNG Kern-landmarks() (8-KH-Stamm-Extrakt, Kopf 7.95) gegen das ──
    // Lab-Gesetz (6-KH-Loomis, H=6.0) an 5 Referenz-Gelenken, Default-Dials
    // (gender=1→sex=0 · mass=0.35→build · tone=0.5→muscle · height=1):
    // Stationen als Anteil der Gesamthöhe (y/7.95 bzw. y/6.0), Δrel = Kern−Lab.
    // | Gelenk     | Kern y | rel    | Lab y  | rel    | Δrel    | Δrel x  |
    // | Schulter   | 6.40   | 0.8050 | 4.9080 | 0.8180 | -0.0130 | +0.0114 |
    // | Hüfte      | 4.05   | 0.5094 | 3.1800 | 0.5300 | -0.0206 | -0.0076 |
    // | Knie       | 2.30   | 0.2893 | 1.7100 | 0.2850 | +0.0043 | -0.0261 |
    // | Handgelenk | 3.85   | 0.4843 | 2.9160 | 0.4860 | -0.0017 | +0.0850 |
    // | Kopf-Mitte | 7.20   | 0.9057 | 5.6100 | 0.9350 | -0.0293 |  0.0000 |
    // Die y-Stationen liegen ≤3 % auseinander (größte Lücke: Kopf/Hüfte);
    // seitlich klafft das Handgelenk (+8,5 % — der 8-KH-Extrakt spreizt die
    // Arme weiter). Die Stamm-Konvergenz (Rig übernimmt die Lab-Proportionen)
    // ist eine SICHT-Welle und bleibt bewusst offen — die Zahl liegt bereit.
    // Das Landmarken-Urteil (Lab _landmarks() Z.1388–1408, verbatim): die
    // Shell misst chin/neckBase/waist/knee1 + den neckBase-Radius am lebenden
    // Rig und reicht sie als mess her; der Kern trägt Offsets, Fallbacks und
    // den Handgelenks-VERTRAG (wristFrac/wristOverlap — hand-shell endet bei
    // wristFrac, Körperhaut reicht wristFrac+overlap darüber).
    function labLandmarks(mess) {
        mess = mess || {};
        var chin = mess.chin,
            nb = mess.neckBase,
            waist = mess.waist,
            knee = mess.knee;
        var neckBaseRad = mess.neckBaseRad != null ? mess.neckBaseRad : 0.13;
        return {
            chinY: chin ? chin.y : 5.44,
            neckTopY: (chin ? chin.y : 5.44) - 0.04,
            collarY: nb ? nb.y + 0.02 : 4.95,
            shoulderTopY: nb ? nb.y + 0.04 : 5.06,
            neckR: Math.max(0.12, neckBaseRad * 1.05),
            neckCX: nb ? nb.x : 0,
            neckCZ: nb ? nb.z : 0,
            waistY: waist ? waist.y : 3.9,
            wristFrac: 1.36,
            wristOverlap: 0.06,
            kneeY: knee ? knee.y : 1.86,
        };
    }

    // DIE LAGE DES KOPFS IM KANON (w21-leib-bau): der Scheitel steht auf H, der Kopf misst kopf.mass × die Schädel-Höhe — Drillis &
    // Contini 1966 (nach Winter, Biomechanics and Motor Control of Human Movement, 4. Aufl. 2009, Abb. 4.1): Kopf 0,130 H (Kinn bis
    // Scheitel), Kinn 0,870 H, Schulter 0,818 H, Hüfte 0,530 H — die Zahlen, aus denen labProportionen den Leib baut. Bis
    // w21-leib-bau hielt der Ofen das KINN auf der Höhe des Labors (5,45 E) und wuchs den Kopf darüber: der Scheitel stand 0,21 E
    // über H, der Mensch maß 6,28 statt 6,07 E (die Welt nimmt 6 E = 1,70 m an, LEIB.kopfM), der Kopf 0,839 E = 0,134 H — Schulter
    // 0,792 statt 0,818, Hüfte 0,517 statt 0,530 der Statur, der Hals 0,074 statt 0,052. Rückgabe { S, B (die Kopf-Skala hoch und
    // quer), posY (die Lage der Kopf-Gruppe, Leib-Raum), kinnY (der tiefste Punkt des Kinns), kinn (die Kinn-Mitte, Kopf-Raum) }.
    function _kopfLage() {
        var P = _labKanon(),
            MG = MENSCH_GESTALT;
        var S = MG.kopf.mass,
            SH = MG.schaedel.hoch;
        var nY = P.noseY - MG.gesicht.untenAnker;
        var kinn = nY + (P.chinY - nY) * MG.gesicht.unten;
        // der Scheitel im Kopf-Raum: die Schädel-Kugel (bauMensch: Mitte skullCY + SH/2, Halbachse rS·1,12 + SH/2)
        var scheitel = P.skullCY + SH + P.skullBaseR * 1.03 * 1.12;
        var posY = P.H - scheitel * S;
        return { S: S, B: MG.kopf.breite, posY: posY, kinnY: posY + (kinn - (P.chinW / 2) * 0.9) * S, kinn: kinn };
    }
    // DAS PROFIL DES KOPFS (leib-ruhe 18, das Gesetz: MENSCH_GESTALT.gesicht.profil): die Punkte der Mittellinie [y, z] im Kopf-Raum
    // aus der Glabella G (Höhe der Braue, Tiefe `glabellaVor` vor dem Scheitel der Hornhaut) und dem Menton Me′ (Kinn am Anker):
    // Sn halbiert G–Me′ (Legan & Burstone 1980: G–Sn : Sn–Me′ = 1), Pg′ steht `pgHinterSn` hinter der Senkrechten durch Sn (Arnett
    // 1999: 2,6–3,5 mm), Sn um die Konvexität G–Sn–Pg′ 12° vor G (die Gesichtsebene neigt sich nach vorn-unten), die Lippen um
    // 3 / 2 mm vor Sn–Pg′, das Stomion bei `snSto` von Sn–Me′, die Nasenspitze auf dem Rücken vom Nasion im nasofazialen Winkel
    // 36° zur Gesichtsebene G–Pg′ (Powell & Humphreys 1984: 30–40°).
    function _kopfProfil(bY, eyeY, chinY, chinW) {
        var PR = MENSCH_GESTALT.gesicht.profil,
            AU = MENSCH_GESTALT.auge,
            R = Math.PI / 180;
        var hornhaut = 0.32 + 0.12 * (1 - AU.mass) * 0.85 - AU.zurueck + 0.13 * AU.mass;
        var G = [bY, hornhaut + PR.glabellaVor],
            me = chinY - (chinW / 2) * 0.9;
        var sny = (G[0] + me) / 2,
            neig = Math.atan2(PR.pgHinterSn, sny - chinY);
        var Sn = [sny, G[1] + (G[0] - sny) * Math.tan(PR.konvex * R - neig)];
        var linie = function (y) {
            return Sn[1] - (Sn[0] - y) * Math.tan(neig);
        };
        var Pg = [chinY, linie(chinY)];
        var sto = Sn[0] - PR.snSto * (Sn[0] - me);
        var Ls = [sto + 0.02, linie(sto + 0.02) + PR.lippeVor[0]],
            Li = [sto - 0.025, linie(sto - 0.025) + PR.lippeVor[1]];
        var N = [G[0] - PR.nasionUnterG, G[1] - PR.nasionHinterG];
        var ebene = Math.atan2(G[1] - Pg[1], G[0] - Pg[0]);
        var py = Sn[0] + PR.spitzeUeberSn;
        var Prn = [py, N[1] + (N[0] - py) * Math.tan(PR.nasofazial * R - ebene)];
        return { aKehle: PR.aKehle, G: G, N: N, Prn: Prn, Sn: Sn, sto: sto, Ls: Ls, Li: Li, Pg: Pg, me: me, hornhaut: hornhaut, linie: linie };
    }
    // Die Drehung (Euler XYZ, wie die Gelenke) eines Zylinders, dessen Achse (lokal y) von a nach b zeigt — und Mitte und Länge
    function _zylinderZwischen(a, b) {
        var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        var L = Math.hypot(d[0], d[1], d[2]);
        var u = [d[0] / L, d[1] / L, d[2] / L];
        // Rx(θx)·Rz(θz)·(0, 1, 0) = (−sin θz, cos θz cos θx, cos θz sin θx)
        return { mitte: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], L: L, rot: [Math.atan2(u[2], u[1]), 0, -Math.asin(u[0])] };
    }

    // ════════════════════════════════════════════════════════════════════
    // KONVERGENZ-WELLE — DER EINE MENSCH: bauMensch(F) baut den kompletten
    // Da-Vinci-Teile-Baum (verbatim aus worlds/koerperstudio/koerperstudio.js
    // Z.100–158 gewandert; der Schöpfer formte ihn, es ist das SCHÖNE) über
    // FABRIK-HAKEN — MESHFREI §8 bleibt: der Kern kennt keine Meshes, F baut.
    //   F.gruppe()                  → Knoten (position/rotation/scale/add/userData)
    //   F.kugel(r, klasse, sc?)     → Kugel-Knoten (klasse: skin·joint·dark·eye·
    //   F.zylinder(rt,rb,h, klasse)   iris·cornea·socket·shadow·lips·hair·pupil)
    // Beide Leser bauen HIERAUS: die Lab-Shell (THREE-Meshes — byte-gleich zum
    // alten Inline-Bau, Beweis diag-koerper-kern --selftest Bau-Gitter) und der
    // Stamm (Daten-Knoten → Welt-Ellipsoide → Metaball-Haut, die Regler treffen
    // labMorph über DIESELBEN Teil-Namen). Rückgabe {character, parts, base,
    // augen}: augen = die 12 Gesichts-Refs (eyeL…lowerLipRef), base = Ruhe-
    // Skalen für labMorph (plain {x,y,z} — labMorph.shell liest nur .x/.y/.z).
    // DER KANON DES LEIBS (w28-leib-kanon, die Bänder LEIB_SOLL.kanon, gemessen von `leibKanon`): der Rumpf, das Becken, der Gürtel und
    // die Delta-Kappe stehen in ihrer Anthropometrie, weil ihre Träger aus den Schnitten der Liste gießen (LEIB_RELIEF.profil.rumpf,
    // `_reliefTraegerAuf`) und der Leser die Haut auf dieselben Schnitte stellt; schulter.gelenk (labProportionen) rückt das
    // Schulter-Gelenk, bein.abstand das Hüft-Gelenk zur Mitte. Bis Nummer 4 stauchte hier `_kanonAuf` jede Kugel des Rumpfs um
    // die Mitte (rumpf.tiefe · breite · taille · flanke, becken.breit · hoch): bis w28-leib-kanon maß der Mann am Ofen L0
    // Brust-Tiefe 0,214 H (Soll 0,145), Brust-Breite 0,252 (0,165), Hüfte 0,256 (0,197), über die Deltoide 0,336 (0,290).
    function bauMensch(F) {
        const {H,headSeg,acromionY,nippleY,trochanterY,shoulderHW,hipHW,baseArmX,thighLen,calfLen,upperArmLen,forearmLen,skullBaseR,skullCY,skullRX,skullRY,skullRZ,eyeDist,jawW,chinW,browY,eyeY,cheekY,noseY,lipY:lipY0,chinY:chinY0,jawY:jawY0,hairlineY} = labProportionen();
        const matSkin = "skin", matJoint = "joint", matDark = "dark", matEye = "eye", matIris = "iris",
            matCornea = "cornea", matSocket = "socket", matShadow = "shadow", matLips = "lips", matHair = "hair", matPupil = "pupil";
        const parts = {}, base = {}, kugeln = [];
        // jede Kugel trägt ihren Halbmesser und ihre Stoff-Klasse in die Liste des Baums (die Ruhe der Arme, `_armRuhe`, misst an ihnen)
        const s = (r, m, sc) => {
            const n = F.kugel(r, m, sc);
            kugeln.push({ n: n, r: r, k: m });
            return n;
        };
        const c = (rt, rb, h, m) => F.zylinder(rt, rb, h, m);
        const reg = (name, node) => {
            parts[name] = node;
            if (node && !node.name) node.name = name;
            if (node.scale) base[name] = { x: node.scale.x, y: node.scale.y, z: node.scale.z };
            return node;
        };
        // DIE TRÄGER DER GLIEDER (LEIB_RELIEF.traeger): die Kette eines Glieds vom Ursprung seiner Gruppe bis `ende` (dem nächsten
        // Gelenk, im Raum der Gruppe) — jede Form mit dem Radius des Profils an ihrer Mitte, längs der Achse gestreckt; `base.r`
        // merkt den Radius des Starts (morphAuf stellt quer den Radius des Leibs, `_reliefTraegerAuf`)
        const RM0 = _reliefMass(null);
        const kette = (glied, sd, gruppe, ende) => {
            const L = Math.sqrt(ende[0] * ende[0] + ende[1] * ende[1] + ende[2] * ende[2]); // (die Wurzel ist exakt gerundet — keine Transzendente im Bau: die Plattform-Probe des Ofens)
            _reliefKette(glied, sd).forEach((e) => {
                const r = RM0.radius(glied, e.s) * RM0.quer;
                const k = reg(e.name, s(r, matSkin, [1, e.halb ? (e.halb * L) / r : 1, 1]));
                base[e.name].r = r;
                base[e.name].L = L; // (die Länge des Glieds beim Bau: `_reliefTraegerAuf` streckt die Kette auf die des Leibs, BAU_GESETZ)
                k.position.set(ende[0] * e.s, ende[1] * e.s, ende[2] * e.s);
                gruppe.add(k);
            });
        };
        const character=F.gruppe();var eyeL,eyeR,irisL,irisR,lidTL,lidTR,lidBL,lidBR,browL,browR,upperLipRef,lowerLipRef;
        const torsoG=F.gruppe();torsoG.position.set(0,trochanterY,0);character.add(torsoG);reg('torso',torsoG);
        // DER RUMPF: die Kette seiner Träger aus dem Profil (LEIB_RELIEF.profil.rumpf · traeger.rumpf — dieselben Schnitte, auf die der
        // Leser die Haut stellt); das Becken an der Wurzel, darüber am Rumpf-Gelenk. Bis Nummer 4 standen hier 40 Kugeln mit eigenen
        // Zahlen (pelvis, glute, ribcage, waist, lat, upperBack, oblique, chest, pec, breast, sternum, abs und acht Bauch-Felder,
        // trap, tneck, clavicle): die Brust der Frau, das Schlüsselbein und die Felder des Bauchs sind Lappen und Grate der Liste.
        { const gx0 = baseArmX / RM0.quer, LR0 = _kopfLage().posY - trochanterY; _rumpfKette().forEach((e) => { const Q = RM0.rumpf(e.s, gx0), r = Q[0] * RM0.quer; const k = reg(e.name, s(r, matSkin, [1, (e.halb * LR0) / r, (0.5 * (Q[1] + Q[2]) * RM0.quer) / r])); base[e.name].r = r; k.position.set(0, (e.becken ? trochanterY : 0) + e.s * LR0, 0.5 * (Q[1] - Q[2]) * RM0.quer); (e.becken ? character : torsoG).add(k); }); _guertelFormen(RM0, gx0, LR0, acromionY - trochanterY, upperArmLen).forEach((GF) => [-1, 1].forEach((sd) => { const n = GF.name + (sd === 1 ? "1" : "-1"), k = reg(n, s(GF.halb[0], matSkin, [1, GF.halb[1] / GF.halb[0], GF.halb[2] / GF.halb[0]])); base[n].r = GF.halb[0]; k.position.set(sd * GF.pos[0], GF.pos[1], GF.pos[2]); torsoG.add(k); })); }
        [-1,1].forEach(sd=>{const hipG=F.gruppe();hipG.position.set(sd*hipHW*MENSCH_GESTALT.bein.abstand,trochanterY,0);reg('hip'+(sd===1?'1':'-1'),hipG);kette('oberschenkel',sd,hipG,[0,-thighLen,0]);const kneeG=F.gruppe();kneeG.position.set(0,-thighLen,0);hipG.add(kneeG);reg('knee'+(sd===1?'1':'-1'),kneeG);kette('unterschenkel',sd,kneeG,[0,-calfLen,0]);const aY=-calfLen;const ankleG=F.gruppe();ankleG.position.set(0,aY,0);kneeG.add(ankleG);reg('ankle'+(sd===1?'1':'-1'),ankleG);const foot=F.gruppe();MENSCH_GESTALT.fuss.formen.forEach(f=>{const k=s(f[1],matSkin,f[2]);k.position.set(sd*f[3][0],f[3][1],f[3][2]);if(f[4])k.rotation.set(f[4][0],sd*f[4][1],sd*f[4][2]);if(f[5])k.userData.__nurBloss=true;foot.add(k);});foot.rotation.y=sd*MENSCH_GESTALT.fuss.auswaerts;ankleG.add(foot);hipG.rotation.z=sd*0.05;character.add(hipG);});
        const KL=_kopfLage(),HA=MENSCH_GESTALT.hals;const nSY=acromionY+0.02,nEY=KL.kinnY+HA.inKopf,nH=nEY-nSY;const neckBase=reg('neckBase',c(0.125,0.155,0.13,matSkin));neckBase.position.set(0,nSY+0.06-trochanterY,0);torsoG.add(neckBase);const hl=_zylinderZwischen([0,nSY-HA.unten,HA.z[0]],[0,nEY,HA.z[1]]);const nm0=c(HA.r,HA.r,hl.L*HA.laenge,matSkin);nm0.scale.set(1,1,HA.tief);const neckMain=reg('neckMain',nm0);neckMain.position.set(hl.mitte[0],hl.mitte[1]-trochanterY,hl.mitte[2]);neckMain.rotation.set(hl.rot[0],hl.rot[1],hl.rot[2]);torsoG.add(neckMain);const adamsApple=s(0.019,matSkin,[0.85,0.9,0.8]);adamsApple.position.set(0,nSY+0.16-trochanterY,0.06);torsoG.add(adamsApple);const nape=s(0.028,matSkin,[0.55,0.55,0.45]);nape.position.set(0,nSY+0.08-trochanterY,-0.04);torsoG.add(nape);   // w21-leib-bau: der hals ist eine geneigte roehre von der hals-wurzel bis unter den schaedel (die kugel neckMain endete unter dem kinn); ihr deckel neckTop fiel (er lag im kopf auf hoehe der lippen, sein rand lief um die haut-dicke geweitet als falte von den mundwinkeln zum kiefer)
        [-1,1].forEach(sd=>{const z=_zylinderZwischen([sd*HA.scm[0][0],nSY+HA.scm[0][1],HA.scm[0][2]],[sd*HA.scm[1][0],KL.kinnY+HA.scm[1][1],HA.scm[1][2]]);const scm=reg('scm'+(sd===1?'1':'-1'),c(HA.scm[2],HA.scm[2],z.L,matSkin));scm.position.set(z.mitte[0],z.mitte[1]-trochanterY,z.mitte[2]);scm.rotation.set(z.rot[0],z.rot[1],z.rot[2]);torsoG.add(scm);});   // sternocleidomastoideus: der schraegzug brustbein -> warzenfortsatz (w21-leib-bau: vorher zwei senkrechte staebe vorn am hals)
        // (leib-ruhe 19: die Füller des Hinterhaupts napeFill1 · napeFill2 fielen — „die Schädel-Basis hing 0,39–0,43 HINTER dem Hals, man
        // sah von hinten unter den offenen Schädel ins Leere“ galt für Kugeln ohne Haut; seit w21-leib-bau schließt die Naht den Leib an
        // den Kopf. Sie standen 6,8–7 cm hinter der Achse auf Kinn- und Hals-Mitten-Höhe, wo der Nacken am tiefsten einzieht, und warfen
        // ihn als Buckel unter dem Haar: der Nacken zieht jetzt unter dem Hinterhaupt ein und steigt zum Trapez)
        [-1,1].forEach(sd=>{const armG=F.gruppe();armG.position.set(sd*baseArmX,acromionY-trochanterY,0);reg('arm'+(sd===1?'1':'-1'),armG);const delt=reg('deltoid'+(sd===1?'1':'-1'),s(0.30,matSkin,[1,1.1,1]));base['deltoid'+(sd===1?'1':'-1')].r=0.30;armG.add(delt);kette('oberarm',sd,armG,[0,-upperArmLen,0]);const elbowG=F.gruppe();elbowG.position.set(0,-upperArmLen,0);armG.add(elbowG);reg('elbow'+(sd===1?'1':'-1'),elbowG);const wY=-forearmLen;
        // DIE RUHENDE HAND (leib-ruhe 3, HAND_RUHE): die Hand wird in ihrer Ruhe gebaut — die Finger liegen beieinander und sind gebeugt (das Grundgelenk am
        // meisten, vom Zeige- zum kleinen Finger zunehmend, zur Handfläche hin), der Daumen liegt dem Zeigefinger an, an der Speichen-Kante (bis hier saß er an der Ellen-Kante), 0,75 so lang wie der Zeigefinger mit seinen Gliedern 0,18 + 0,14 + 0,1 (HAND_MASS). Die Welt bewegt die Finger nicht: der nahe Leib, der Guss der Menge und
        // die Hülle lesen denselben Bau. Bis hier stand jede Hand als Fächer: 7,4° von Finger zu Finger, kein Gelenk gebeugt, der Daumen 69° ab.
        const HR=HAND_RUHE;const hk=MENSCH_GESTALT.hand.mass,hb=MENSCH_GESTALT.hand.breite;const hand=F.gruppe();hand.userData.sd=sd;hand.userData.fingers=[];hand.userData.thumbs=[];
        const palmG=F.gruppe();hand.add(palmG);hand.userData.palmG=palmG;reg('palm'+(sd===1?'1':'-1'),palmG);
        const palm=s(0.25*hk,matSkin,[hb*HR.mittelhand,1.2,0.5]);palmG.add(palm);
        for(let i=0;i<4;i++){const fX=(i-1.5)*0.12*hk*hb,fZ=(0.1-Math.abs(i-1.5)*0.05)*hk;const fG=F.gruppe();fG.position.set(fX,-0.28*hk,fZ);const fk=sd===1?3-i:i;fG.rotation.z=(i-1.5)*HR.faecher;fG.rotation.x=-(HR.mcp+fk*HR.kaskade);reg('fA'+i+'_'+(sd===1?'1':'-1'),fG);fG.add(s(0.08*hk,matSkin,[0.9*hb,0.8,0.9]));const f1=c(0.06*hk*hb,0.05*hk*hb,0.18*hk,matSkin);f1.position.y=-0.09*hk;fG.add(f1);const jG1=F.gruppe();jG1.position.set(0,-0.18*hk,0);jG1.rotation.x=-HR.pip;reg('fB'+i+'_'+(sd===1?'1':'-1'),jG1);jG1.add(s(0.05*hk*hb,matSkin,[1.0,0.8,1.0]));const f2=c(0.05*hk*hb,0.04*hk*hb,0.14*hk,matSkin);f2.position.set(0,-0.07*hk,-0.01*hk);jG1.add(f2);const jG2=F.gruppe();jG2.position.set(0,-0.14*hk,-0.02*hk);jG2.rotation.x=-HR.dip;reg('fC'+i+'_'+(sd===1?'1':'-1'),jG2);jG2.add(s(0.04*hk*hb,matSkin,[1.0,0.8,1.0]));const f3=c(0.04*hk*hb,0.03*hk*hb,0.1*hk,matSkin);f3.position.set(0,-0.05*hk,-0.04*hk);jG2.add(f3);jG1.add(jG2);fG.add(jG1);palmG.add(fG);hand.userData.fingers.push({mcp:fG,pip:jG1,dip:jG2});}
        const thumbG=F.gruppe();thumbG.position.set(sd*0.3*hk*hb,-0.15*hk,0.1*hk);thumbG.rotation.set(-HR.daumenVor,sd*-0.5,sd*HR.daumenAb);reg('tA_'+(sd===1?'1':'-1'),thumbG);thumbG.add(s(0.1*hk,matSkin,[0.8,1.5,0.8]));const dL=(0.18+0.14+0.1)*HAND_MASS.daumenZuZeige*hk,d1=dL*0.6,d2=dL*0.4;const thumbF1=c(0.06*hk,0.05*hk,d1,matSkin);thumbF1.position.y=-d1/2;thumbG.add(thumbF1);const thumbJG=F.gruppe();thumbJG.position.set(0,-d1,0);thumbJG.rotation.x=-HR.daumenBeuge;reg('tB_'+(sd===1?'1':'-1'),thumbJG);thumbJG.add(s(0.06*hk,matSkin,[0.8,0.8,0.8]));const thumbTip=c(0.05*hk,0.04*hk,d2,matSkin);thumbTip.position.y=-d2/2;thumbJG.add(thumbTip);thumbG.add(thumbJG);palmG.add(thumbG);hand.userData.thumbs.push({mcp:thumbG,ip:thumbJG});
        hand.position.set(sd*0.05,wY-0.3*hk,0);elbowG.add(hand);kette('unterarm',sd,elbowG,[sd*0.05,wY-0.3*hk,0]);reg('hand'+(sd===1?'1':'-1'),hand);
        armG.rotation.z=sd*0.2;armG.rotation.x=0.05;armG.userData.baseRotZ=sd*0.2;armG.userData.baseRotX=0.05;torsoG.add(armG);});
        const headGroup=F.gruppe();headGroup.position.y=KL.posY-trochanterY;reg('head',headGroup);var HEAD_S=KL.S,HEAD_B=KL.B;headGroup.scale.set(HEAD_S*HEAD_B,HEAD_S,HEAD_S);base.headPosY=KL.posY;const uA=noseY-MENSCH_GESTALT.gesicht.untenAnker,bY=browY+MENSCH_GESTALT.gesicht.brauHoch;const UG=MENSCH_GESTALT.gesicht.unten,chinY=uA+(chinY0-uA)*UG,jawY=uA+(jawY0-uA)*UG;const PF=_kopfProfil(bY,eyeY,chinY,chinW),nY=PF.Prn[0],lipY=PF.sto;const SH=MENSCH_GESTALT.schaedel.hoch;   // w21-leib-bau: der scheitel steht auf H, der kopf misst den kanon (_kopfLage; vorher hielt die pivot-korrektur das KINN und der kopf wuchs ueber H) -- leib-ruhe 18: nase und mund stehen am PROFIL (_kopfProfil, MENSCH_GESTALT.gesicht.profil), kinn und kiefer am anker untenAnker
        const SCH=MENSCH_GESTALT.schaedel,kalR=skullBaseR*1.03,kalSY=1.12+SH/(2*kalR),kalCY=skullCY+SH/2,kalHB=kalR*SCH.breit,kalSeite=(y,z)=>kalHB*Math.sqrt(Math.max(0,1-Math.pow((y-kalCY)/(kalR*kalSY),2)-Math.pow((z+SCH.hinten)/kalR,2)));   // w28-kopf-kalotte: DIE KOPFBREITE GEHOERT DER KALOTTE -- kalHB = ihre halbe breite (schaedel.breit), kalSeite(y) = die seite des kopfs auf der hoehe y; schlaefe und ohr LESEN sie
        const skull=s(kalR,matSkin,[SCH.breit,kalSY,1.0]);skull.position.set(0,kalCY,-SCH.hinten);headGroup.add(skull);
        [-1,1].forEach(sd=>{const t=s(0.2,matSkin,[0.62,1.05,0.85]);t.position.set(sd*(kalHB*SCH.schlaefe-0.2*0.62),headSeg*0.48,0);headGroup.add(t);});
        const forehead=s(0.13,matSkin,[1.35,0.95,0.72]);forehead.position.set(0,(browY+hairlineY)/2,0.33);forehead.rotation.x=0.2;headGroup.add(forehead);   // leib-ruhe 8: DIE STIRN TRAEGT DIE BRAUE -- ihre mitte 0.26 -> 0.33 vor: die stirn stand 0.12 kopf-einheiten (2,5 cm) hinter der front der brauenwulst, die wulst las als balken ueber beiden augen; jetzt laeuft die stirn in zwei brauenboegen aus. Ihre neigung (trichion-glabella gegen die senkrechte) -26 grad -- das band der erwachsenen -12,5 (frau) bis -15,9 (mann), Arch Plast Surg 2016;43:293 (200 erwachsene), Farkas 1985 -5,5; weiter vor (0.37: -21 grad) trat die stirn als kuppe mit kante hervor
        const GS0=MENSCH_GESTALT.gesicht,GZ=F.gruppe();GZ.userData.__gesichtDreh=[PF.Sn[0],PF.hornhaut];headGroup.add(GZ);   // leib-ruhe 27: DAS GESICHT IST EINE GRUPPE -- der schaedel waechst mit dem kopf (KOPF_MASS.frau), das gesicht mit der statur (`gesichtAuf`); ihre formen stehen im raum des kopfs, die gruppe dreht um Sn und die hornhaut
        const glabella=s(0.05,matSkin,[0.8,(bY-PF.N[0]-0.005)/0.05,1.0]);glabella.position.set(0,bY,PF.G[1]-0.05);GZ.add(glabella);   // leib-ruhe 27: die GLABELLA reicht bis ueber das nasion (die kehle der wurzel liegt AM nasion: Bertillon, planche 41, 5 -- 5 mm ueber der pupille; bis hier endete sie 6 mm unter G, die kehle stand 10 mm ueber der pupille)
        { const w=s(0.03,matSkin,[GS0.naseWurzel/0.03,1.6,1.0]);w.position.set(0,PF.N[0],PF.N[1]-0.03);GZ.add(w); }   // leib-ruhe 27: die WURZEL der nase -- ihre front liegt am nasion, ihre breite traegt NIOSH (Zhuang & Bradtmiller 2004, nasenwurzel 16,3 / 16,6 mm); bis hier lief der ruecken als spitzes ende eines ellipsoids ins nasion aus (8-13 mm)
        [-1,1].forEach(sd=>{const browRidge=s(0.15,matSkin,[1.0,0.42,0.72]);browRidge.position.set(sd*eyeDist*MENSCH_GESTALT.auge.abstand/2,bY,PF.hornhaut+MENSCH_GESTALT.gesicht.profil.randVor-0.15*0.72);GZ.add(browRidge);});   // leib-ruhe 18: ZWEI BOEGEN UND DIE GLABELLA -- die wulst war EIN quer-ellipsoid ueber beide augen, ihre mitte 14 mm vor der hornhaut (der balken); jetzt steht der rand ueber der pupille `randVor` vor der hornhaut (Matros 2009: 10 +- 2 mm), die glabella dazwischen auf G
        const AU=MENSCH_GESTALT.auge,aD=eyeDist*AU.abstand,aS=AU.mass*AU.hoehle;[-1,1].forEach(sd=>{const sock=s(0.145*aS,matSocket,[1.0/HEAD_B,0.88,0.50]);sock.position.set(sd*aD/2,eyeY,0.3+0.145*0.5*(1-aS)-AU.zurueck);GZ.add(sock);});
        [-1,1].forEach(sd=>{const e=F.gruppe();e.add(s(0.12,matEye,[1,1.1,1]));const iris=s(0.07,matIris,[0.8,AU.iris.hoch,AU.iris.flach]);iris.position.z=AU.iris.vor;e.add(iris);const pupil=s(0.04*AU.pupille,matPupil,[1,1,AU.iris.pupilleFlach]);pupil.position.z=AU.iris.pupilleVor;e.add(pupil);e.add(s(0.13,matCornea,[1,1.1,1]));const lkT=_lidSchale(AU.lid.oben),lkB=_lidSchale(AU.lid.unten);const lidT=s(lkT.r,matSkin,[1,1.1,1]);lidT.position.set(0,lidLage(0)[0],lidLage(0)[1]);e.add(lidT);const lidB=s(lkB.r,matSkin,[1,1.1,1]);lidB.position.set(0,-1.1*lkB.c,-AU.lid.hinten);e.add(lidB);e.scale.set(AU.mass/HEAD_B,AU.mass,AU.mass);e.position.set(sd*aD/2,eyeY,0.32+0.12*(1-AU.mass)*0.85-AU.zurueck);GZ.add(e);if(sd<0){eyeL=reg('eyeL',e);irisL=reg('irisL',iris);lidTL=reg('lidTL',lidT);lidBL=reg('lidBL',lidB);}else{eyeR=reg('eyeR',e);irisR=reg('irisR',iris);lidTR=reg('lidTR',lidT);lidBR=reg('lidBR',lidB);}});
        [-1,1].forEach(sd=>{const g=F.gruppe();const bone=reg('cheekbone'+(sd===1?'1':'-1'),s(0.13,matSkin,[1.15,0.52,0.72]));bone.position.set(sd*0.22,eyeY-0.04,0.27);bone.rotation.y=sd*0.12;bone.rotation.z=sd*-0.05;g.add(bone);GZ.add(g);});
        [MENSCH_GESTALT.gesicht.wange,MENSCH_GESTALT.gesicht.wangeKuppe].forEach((w,i)=>[-1,1].forEach(sd=>{const b=reg((i?'malar':'buccal')+(sd===1?'1':'-1'),s(w.r,matSkin,w.mass));b.position.set(sd*w.lage[0],jawY+w.lage[1]*(cheekY-jawY),w.lage[2]);b.rotation.x=w.neig||0;GZ.add(b);}));   // w28-wange: die wange und ihre kuppe aus dem gesetz (MENSCH_GESTALT.gesicht)
        const GS=MENSCH_GESTALT.gesicht;const maxilla=s(0.15,matSkin,[0.75,0.88,0.85*GS.oberkiefer]);const snM=(PF.Sn[0]+lipY)/2;maxilla.position.set(0,snM,PF.linie(snM)-PF.aKehle-0.15*0.85*GS.oberkiefer);GZ.add(maxilla);
        [-1,1].forEach(sd=>{const nl=c(0.008,0.005,0.12,matShadow);nl.position.set(sd*0.09,snM,PF.linie(snM)-0.02);nl.rotation.z=sd*-0.6;GZ.add(nl);});
        const jawBody=reg('jaw',s(0.31,matSkin,[0.85*MENSCH_GESTALT.gesicht.kieferBreite,0.7*MENSCH_GESTALT.gesicht.kiefer,0.8*MENSCH_GESTALT.gesicht.kieferTiefe]));jawBody.position.set(0,jawY,PF.Pg[1]-0.043-0.31*0.8*MENSCH_GESTALT.gesicht.kieferTiefe);GZ.add(jawBody);
        [-1,1].forEach(sd=>{const g=reg('gonion'+(sd===1?'1':'-1'),s(0.1,matSkin,[0.6,1.3,0.8]));g.position.set(sd*jawW/2,jawY+0.02,0.03);GZ.add(g);});
        [-1,1].forEach(sd=>{const r=c(0.05,0.06,0.2,matSkin);r.position.set(sd*jawW/2+0.03,cheekY+0.04,0.0);r.rotation.z=sd*0.08;GZ.add(r);});
        [-1,1].forEach(sd=>{const m=reg('masseter'+(sd===1?'1':'-1'),s(0.08,matSkin,[0.4,1.1,0.6]));m.position.set(sd*0.2,(cheekY+jawY)/2,0.16);GZ.add(m);});
        const chin=reg('chin',s(chinW/2,matSkin,[1.3,0.9,1.1]));chin.position.set(0,chinY,PF.Pg[1]-(chinW/2)*1.1);GZ.add(chin);
        const chinLine=s(0.03,matSkin,[0.6,2.0,0.8]);chinLine.position.set(0,chinY+0.04,PF.Pg[1]-(chinW/2)*1.1+0.03);GZ.add(chinLine);
        const noseBridge=reg('noseBr',c(GS.naseRuecken[0],GS.naseRuecken[1],(bY-nY)*1.1,matSkin));noseBridge.position.set(0,(bY+nY)/2,PF.N[1]-Math.max(GS.naseRuecken[0],GS.naseRuecken[1]));GZ.add(noseBridge);   // w28-gesicht: der ruecken der nase verjuengt sich zur wurzel (naseRuecken [oben, unten]) -- NIE gedreht: eine ruhe-drehung an diesem registrierten teil aenderte, wie der leib gelesen wird (gate:mensch-anatomie F11 wurde vakuoes)
        const noseTip=reg('noseTip',s(0.055*GS.naseSpitze,matSkin,[1.2,0.75,1.2]));noseTip.position.set(0,nY,PF.Prn[1]-0.055*GS.naseSpitze*1.2);GZ.add(noseTip);
        { const ng=_zylinderZwischen([0,PF.N[0],PF.N[1]-0.02],[0,nY+0.02,PF.Prn[1]-0.04]);const grat=c(0.028,0.02,ng.L,matSkin);grat.position.set(ng.mitte[0],ng.mitte[1],ng.mitte[2]);grat.rotation.set(ng.rot[0],ng.rot[1],ng.rot[2]);GZ.add(grat); }   // leib-ruhe 18: der nasen-GRAT vom nasion zur spitze (der registrierte ruecken bleibt senkrecht, F11)
        { const a=[PF.Sn[0]+0.004,PF.Sn[1]-0.006],b=[nY-0.022,PF.Prn[1]-0.03],L=Math.hypot(b[0]-a[0],b[1]-a[1]);const col=s(0.016,matSkin,[0.9,0.8,L/0.032]);col.position.set(0,(a[0]+b[0])/2,(a[1]+b[1])/2);col.rotation.x=-Math.atan2(b[0]-a[0],b[1]-a[1]);GZ.add(col); }   // leib-ruhe 18: die COLUMELLA von Sn zur spitze -- sie stellt den nasolabial-winkel (Legan & Burstone 102 +- 8 grad; die runde spitze hing bis unter Sn, der winkel las 124-148 grad)
        [-1,1].forEach(sd=>{const n2=reg('noseA'+(sd===1?'1':'-1'),s(0.035*GS.naseFluegel,matSkin,[0.85,0.6,1]));n2.position.set(sd*0.05*GS.naseFluegel,PF.Sn[0]+0.015,PF.Sn[1]-0.01);GZ.add(n2);});
        const upperLip=s(0.12,matLips,[GS.mundBreite,0.42*GS.lippe,0.62*GS.lippe]);upperLip.position.set(0,PF.Ls[0],PF.Ls[1]-0.12*0.62*GS.lippe);GZ.add(upperLip);upperLipRef=upperLip;
        const lowerLip=s(0.14,matLips,[0.95,0.48*GS.lippe,0.64*GS.lippe]);lowerLip.position.set(0,lipY-0.052*GS.lippe,PF.Li[1]-0.14*0.64*GS.lippe);GZ.add(lowerLip);lowerLipRef=lowerLip;
        const philtrum=s(0.03,matShadow,[0.5,1.0,0.8]);philtrum.position.set(0,lipY+0.08,PF.linie(lipY+0.08)-0.017);GZ.add(philtrum);
        [-1,1].forEach(sd=>{const mc=s(0.025,matSkin,[0.8,0.8,1.0]);mc.position.set(sd*0.12*GS.mundBreite*0.95,lipY-0.01,PF.Ls[1]-0.055);GZ.add(mc);});   // leib-ruhe 8: DER MUND ENDET AM WINKEL -- die oberlippe traegt die breite des munds (ch-ch, Farkas 1994: 50-54 mm, die unterlippe schmaler), der winkel (cheilion) sitzt an ihrem ende; bis hier lag er 0.095 innen, die unterlippe ragte als rote kuppe 0.06 ueber ihn hinaus (die geschwollenen mundwinkel)
        [-1,1].forEach(sd=>{const e=F.gruppe(),em=F.gruppe();const helix=s(0.12,matSkin,[0.35,1.7,0.95]);em.add(helix);const concha=s(0.09,matSocket,[0.55,0.95,0.5]);concha.position.set(sd*-0.02,0.0,0.03);e.add(concha);const tragus=s(0.042,matSkin,[0.6,0.75,0.5]);tragus.position.set(sd*-0.065,-0.03,0.07);em.add(tragus);const lobe=s(0.055,matSkin,[0.5,0.75,1]);lobe.position.set(sd*-0.01,-0.17,0.02);em.add(lobe);em.rotation.z=sd*-MENSCH_GESTALT.ohr.neig;e.add(em);e.position.set(sd*(kalSeite(eyeY-0.04-MENSCH_GESTALT.ohr.tiefer,-0.03)+MENSCH_GESTALT.ohr.ab),eyeY-0.04-MENSCH_GESTALT.ohr.tiefer,-0.03);e.scale.setScalar(MENSCH_GESTALT.ohr.mass);e.rotation.y=sd*-0.45;headGroup.add(e);});   // w28-kopf-kalotte: die NEIGUNG des ohrs (ohr.neig) traegt die gruppe seiner HAUT-formen (muschel, tragus, laeppchen); die mulde (ton der hoehle) bleibt in der gruppe des ohrs -- mit ihr gedreht kippte ihre normale in der grobstufe an +-1 ULP von cos und sin (plattform-probe: mensch-L1|socket)
        [-1,1].forEach(sd=>{const g=F.gruppe();for(let i=0;i<5;i++){const b=c(0.012,0.012,0.07,matHair);b.position.set((i-2)*0.032,-Math.abs(i-2)*0.008,0);b.rotation.z=sd*0.2;g.add(b);}g.position.set(sd*aD/2,bY+0.03,0.35);g.rotation.z=sd*-0.1;GZ.add(g);if(sd<0)browL=g;else browR=g;});
        torsoG.add(headGroup);
        _reliefTraegerAuf({ parts: parts, base: base }, null);

        return {
            character,
            parts,
            base,
            kugeln,
            augen: { eyeL, eyeR, irisL, irisR, lidTL, lidTR, lidBL, lidBR, browL, browR, upperLipRef, lowerLipRef },
            gesicht: GZ,
            // Zwei un-registrierte Teile, die die Shell nach dem Bau weiter anfasst
            // (Kehlkopf + Nacken — Anim/Outfit lesen sie direkt; der Hals-Deckel fiel mit w21-leib-bau):
            extra: { adamsApple: adamsApple, nape: nape },
        };
    }

    // KONVERGENZ-WELLE — DIE MORPH-ANWENDUNG ist Gesetz: morphAuf(B, dials) trägt
    // labMorph auf den bauMensch-Baum (WELCHER Teil WELCHE Formel — die Tabelle,
    // die vorher nur in der Shell lebte; verbatim aus morph() Z.1681 gewandert).
    // B = {character, parts, base} (bauMensch-Rückgabe, THREE- ODER Daten-Knoten —
    // es werden nur .scale.set/.position/.rotation/.userData berührt). Gibt M
    // (labMorph-Ergebnis) zurück. Beide Leser rufen DIES: die Shell (THREE) und
    // der Stamm (Daten-Knoten → Metaball-Haut).
    function morphAuf(B, dials) {
        const _P = labProportionen(dials);
        const baseArmX = _P.baseArmX, trochanterY = _P.trochanterY;
        const character = B.character, parts = B.parts, base = B.base;
        const M = labMorph(dials);
        character.scale.set(M.charScale.x,M.charScale.y,M.charScale.z);const MU=M.shell;function aply(m,sc){m.scale.set(sc.x,sc.y,sc.z);return sc;}function pair(name,fn){[-1,1].forEach(sd=>{const k=name+(sd===1?'1':'-1');if(parts[k])fn(parts[k],base[k],sd);});}if(parts.neckMain)aply(parts.neckMain,MU.neck(base.neckMain));if(parts.neckBase)aply(parts.neckBase,MU.neck(base.neckBase));pair('scm',(m,b)=>aply(m,MU.neck(b)));if(parts.jaw)aply(parts.jaw,MU.jaw(base.jaw));pair('gonion',(m,b,sd)=>{m.position.x=sd*_P.jawW/2*MENSCH_GESTALT.gesicht.gonion*Math.sqrt(M.jawScale/0.83);});if(parts.chin)aply(parts.chin,MU.chin(base.chin));pair('buccal',(m,b)=>aply(m,MU.buccal(b)));pair('cheekbone',(m,b)=>aply(m,MU.cheekbone(b)));pair('masseter',(m,b)=>aply(m,MU.masseter(b)));[-1,1].forEach(sd=>{const k='arm'+(sd===1?'1':'-1');if(parts[k]){parts[k].position.x=sd*baseArmX*M.armPose.xMul;const bz=sd*M.armPose.rotZ;const bx=M.armPose.rotX;parts[k].rotation.z=bz;parts[k].rotation.x=bx;parts[k].userData.baseRotZ=bz;parts[k].userData.baseRotX=bx;}});[-1,1].forEach(sd=>{const k='hip'+(sd===1?'1':'-1');if(parts[k])parts[k].position.x=sd*_P.hipHW*MENSCH_GESTALT.bein.abstand*M.beinPose.xMul;});if(parts.head){parts.head.position.y=base.headPosY-trochanterY-M.headPose.ageDrop;parts.head.position.z=M.headPose.fwd;const KM=kopfMass(dials);if(KM.k!==1){const KL=_kopfLage();parts.head.scale.set(KL.S*KL.B*KM.k,KL.S*KM.k,KL.S*KM.k);parts.head.position.y+=KL.S*KM.drehY*(1-KM.k);}}
        // DER BAU (BAU_GESETZ): die Gelenke stehen auf der Zeile dieses Menschen — vor den Trägern, die an ihnen messen
        // (ein Baum, der einen Bau trug, kehrt mit der Zeile des Kanons auf ihn zurück: dieselben Formeln, dieselben Zahlen wie sein Bau)
        if (_P.bau || B.bauStand) _bauAuf(B, _P);
        B.bauStand = !!_P.bau;
        _reliefTraegerAuf(B, dials);
        _armRuhe(B, dials);
        gesichtAuf(B, dials);
        return M;
    }

    // DIE HÖHE DER GELENKE AUS DEM BAU (w28-leib-genom, BAU_GESETZ): aus der Zeile P eines Menschen (`labProportionen(dials)`) je
    // Gelenk seine Höhe im Raum seines Eltern-Gelenks — Rumpf und Hüfte an der Wurzel, Knie, Knöchel, Ellbogen und Hand an ihrem
    // Glied, die Schulter am Rumpf (dieselben Ausdrücke wie der Bau, `bauMensch`; den Abstand der Schulter-Gelenke stellt morphAuf)
    function _bauLage(P) {
        return { torso: P.trochanterY, hip: P.trochanterY, knee: -P.thighLen, ankle: -P.calfLen, arm: P.acromionY - P.trochanterY, elbow: -P.upperArmLen, hand: -P.forearmLen - 0.3 * MENSCH_GESTALT.hand.mass }; // prettier-ignore
    }
    // DER BAU AM BAUM DES GUSSES (Leser: morphAuf, nur wo die Zeile einen Bau trägt): jedes Gelenk auf seine Lage, der Hals — die
    // Röhre, die Kopfnicker, Kehlkopf und Nacken — zwischen SEINER Hals-Wurzel und dem Kinn des Kanons (dieselben Formeln wie der
    // Bau, `bauMensch`: die Röhre streckt sich längs auf ihre Länge); die Füller unter dem Hinterhaupt bleiben am Schädel. Die
    // Träger von Rumpf, Gürtel und Gliedern stellt danach `_reliefTraegerAuf` an den Gelenken.
    function _bauAuf(B, P) {
        var p = B.parts, L = _bauLage(P), P0 = _labKanon(), HA = MENSCH_GESTALT.hals, KL = _kopfLage(), t = P.trochanterY; // prettier-ignore
        var nSY = P.acromionY + 0.02, nSY0 = P0.acromionY + 0.02, nEY = KL.kinnY + HA.inKopf; // prettier-ignore
        if (p.torso) p.torso.position.y = L.torso;
        // (eine Röhre zwischen zwei Punkten: Lage, Drehung und — gegen ihre Länge beim Bau — die Streckung längs)
        var roehre = function (n, a, b, a0, b0) {
            if (!n) return;
            var z = _zylinderZwischen(a, b), z0 = _zylinderZwischen(a0, b0); // prettier-ignore
            n.position.set(z.mitte[0], z.mitte[1] - t, z.mitte[2]);
            n.rotation.set(z.rot[0], z.rot[1], z.rot[2]);
            n.scale.y *= z.L / z0.L;
        };
        roehre(p.neckMain, [0, nSY - HA.unten, HA.z[0]], [0, nEY, HA.z[1]], [0, nSY0 - HA.unten, HA.z[0]], [0, nEY, HA.z[1]]);
        if (p.neckBase) p.neckBase.position.y = nSY + 0.06 - t;
        if (B.extra && B.extra.adamsApple) B.extra.adamsApple.position.y = nSY + 0.16 - t;
        if (B.extra && B.extra.nape) B.extra.nape.position.y = nSY + 0.08 - t;
        [1, -1].forEach(function (sd) {
            var k = sd === 1 ? "1" : "-1";
            roehre(p["scm" + k], [sd * HA.scm[0][0], nSY + HA.scm[0][1], HA.scm[0][2]], [sd * HA.scm[1][0], KL.kinnY + HA.scm[1][1], HA.scm[1][2]], [sd * HA.scm[0][0], nSY0 + HA.scm[0][1], HA.scm[0][2]], [sd * HA.scm[1][0], KL.kinnY + HA.scm[1][1], HA.scm[1][2]]);
            ["hip", "knee", "ankle", "arm", "elbow", "hand"].forEach(function (g) {
                if (p[g + k]) p[g + k].position.y = L[g];
            });
        });
    }
    // DIE RUHE EINES LEIBS AUS DEM GESETZ (Leser: `leibBauAuf`): der Baum des Gesetzes auf Daten-Knoten (MESHFREI §8 — einmal gebaut,
    // je Ruf gemorpht: dieselben zwei Rufe wie jeder Guss, `bauMensch` + `morphAuf`) an den Dials `dials` — je Gelenk der Kette seine
    // Lage und Drehung in der Ruhe [x, y, z, rx, ry, rz] (die Arme hängen, wo `_armRuhe` sie an DIESEM Rumpf hängt). Was der Ofen
    // gießt, steht hier ohne Guss.
    var _bauBaumMemo = null;
    function leibBauRuhe(dials) {
        if (!_bauBaumMemo) {
            var vek = function (x) {
                return { x: x, y: x, z: x, set: function (a, b, c) { this.x = a; this.y = b; this.z = c; return this; }, setScalar: function (a) { this.x = this.y = this.z = a; return this; } }; // prettier-ignore
            };
            var knoten = function () {
                var n = { position: vek(0), rotation: vek(0), scale: vek(1), userData: {}, children: [], parent: null, name: "", add: function (c) { c.parent = n; n.children.push(c); } }; // prettier-ignore
                return n;
            };
            _bauBaumMemo = bauMensch({ gruppe: knoten, kugel: function (r, k, sc) { var n = knoten(); if (sc) n.scale.set(sc[0], sc[1], sc[2]); return n; }, zylinder: knoten }); // prettier-ignore
        }
        var B = _bauBaumMemo, d = {}, k, o = { gelenk: {} }; // prettier-ignore
        for (k in START_PARAMS) d[k] = START_PARAMS[k];
        // (das Gesicht stellt kein Gelenk: seine Achsen bleiben dem Guss)
        for (k in dials || {}) if (!(k in GESICHT_GENOM)) d[k] = dials[k];
        morphAuf(B, d);
        KETTE_GELENKE.forEach(function (n) {
            var g = B.parts[n];
            o.gelenk[n] = [g.position.x, g.position.y, g.position.z, g.rotation.x, g.rotation.y, g.rotation.z];
        });
        return o;
    }
    // DER BAU AUF DEN KNOCHEN EINES LEIBS (Leser: der Wirt an jedem Leib, der die Vorlage eines anderen Baus trägt — der Bewohner
    // auf dem Guss seiner Gestalt, `_bewohnerGeburt`): `t` die Gelenke nach Namen in der Ruhe des Gusses der Dials `von`; danach
    // stehen sie, wo der Guss der Dials `zu` sie stellt — die Glieder in ihrer Länge, die Schulter in Abstand und Höhe. Die Lage
    // jedes Gelenks ist die Zeile des Menschen (`labProportionen`, `_bauLage`: dieselben Ausdrücke wie der Baum des Gusses) —
    // KEIN Baum, kein Löser: die Geburt zahlt sie in Mikrosekunden (bis hier morphte sie je Bewohner den Baum des Gesetzes,
    // 3,7 ms: 70 % davon der Löser der Arm-Ruhe; die Ruhe der Arme stellt `leibBauArme`, wenn der Leib nah gezeigt wird). Die
    // Haut hängt an den Knochen: was ein Gelenk führt, wandert starr mit ihm, zwischen zwei Gelenken dehnt sie sich im Saum ihrer
    // Gewichte. EIN Knochen trägt den Rumpf (er staucht nicht): die Wurzel hebt das Becken auf das Hüft-Gelenk der Beine, der
    // Rumpf steht mit der Schulter (wie der Guss sie stellt), der Kopf bleibt auf der Höhe H — Becken, Schulter, Kopf und jedes
    // Gelenk der Glieder stehen, wo der Guss dieses Baus sie stellt; die Taille trägt die Stauchung des Rumpfs.
    function leibBauAuf(t, von, zu) {
        var A = labProportionen(von), Z = labProportionen(zu); // prettier-ignore
        if (!A.bau && !Z.bau) return;
        var a = _bauLage(A), z = _bauLage(Z), hebt = z.torso - a.torso, d = {}, k; // prettier-ignore
        // die Schulter des Gusses über der Sohle — so weit rückt der Rumpf mit ihr
        var schulter = z.torso + z.arm - (a.torso + a.arm);
        for (k in START_PARAMS) d[k] = START_PARAMS[k];
        for (k in von || {}) if (typeof von[k] === "number" && isFinite(von[k])) d[k] = von[k];
        var xMul = labMorph(d).armPose.xMul;
        var auf = function (n, dy) {
            if (!t[n]) throw new Error("BAU: dem Leib fehlt das Gelenk " + n + " (leibBauAuf, fail-closed)");
            t[n].position.y += dy;
        };
        if (!t.mensch) throw new Error("BAU: dem Leib fehlt die Wurzel (leibBauAuf, fail-closed)");
        // (die Wurzel steht im Raum der Gestalt, ihre Kinder in ihrer Skala — der Größe des Leibs: sie hebt um das Maß ihrer Beine)
        t.mensch.position.y += hebt * t.mensch.scale.y;
        auf("torso", schulter - hebt);
        auf("head", -schulter);
        ["1", "-1"].forEach(function (s) {
            auf("arm" + s, 0); // (die Schulter steht am Rumpf, der mit ihr rückte)
            t["arm" + s].position.x += (s === "1" ? 1 : -1) * (Z.baseArmX - A.baseArmX) * xMul;
            auf("elbow" + s, z.elbow - a.elbow);
            auf("hand" + s, z.hand - a.hand);
            auf("knee" + s, z.knee - a.knee);
            auf("ankle" + s, z.ankle - a.ankle);
        });
    }
    // DIE RUHE DER ARME SEINES BAUS (Leser: der Wirt, sobald ein Leib nah gezeigt wird, `_tickBewohner`): `rig` (koerper
    // `leibRig`) hängt die Arme in der Ruhe des Gusses `von`; danach in der Ruhe `zu` (beide aus `leibBauRuhe`: der Löser
    // `_armRuhe` am Baum des Gesetzes, an DIESEM Rumpf und DIESEN Gelenken) — die gemerkte Ruhe des Rigs und die Knochen selbst
    // (eine Pose über der Ruhe bleibt, was sie war). Der schmale Bau spreizt den Arm am Brustkorb ab (σ −2,5: +0,12 rad), der
    // breite lässt ihn fallen; ohne diesen Schritt läge der Arm des schmalen Baus im Rumpf seiner Gestalt.
    function leibBauArme(rig, von, zu) {
        _rigRuhe(rig);
        [["armL", "1"], ["armR", "-1"]].forEach(function (s, i) { // prettier-ignore
            [["shoulder", "arm"], ["elbow", "elbow"], ["wrist", "hand"]].forEach(function (g) { // prettier-ignore
                var A = von.gelenk[g[1] + s[1]], Z = zu.gelenk[g[1] + s[1]], n = rig[s[0]][g[0]], u = rig.armRuhe[i][g[0]]; // prettier-ignore
                if (!n || !u) throw new Error("BAU: dem Rig fehlt " + s[0] + "." + g[0] + " (leibBauArme, fail-closed)");
                ["x", "y", "z"].forEach(function (c, j) {
                    u[j] += Z[3 + j] - A[3 + j];
                    n.rotation[c] += Z[3 + j] - A[3 + j];
                });
            });
        });
    }

    // DIE RUHE DER ARME (w11-koerper — der Arm hängt außerhalb des Rumpfs, in jedem Körperbau). Jedes Glied hängt unter der
    // Schwere, bis es den Rumpf berührt: der Oberarm am Schulter-Gelenk (die kleinste Abspreizung ab dem Winkel des Labors,
    // labMorph armPose.rotZ), dann der Unterarm samt Hand am Ellbogen (der Tragewinkel, die kleinste Neigung nach außen bis
    // `ellbogenRad`; reicht sie nicht, spreizt die Schulter weiter) — je Glied, bis jede seiner Kugeln jenseits der Schulter-Naht
    // (`naht` des Oberarms, Gelenk → Ellbogen; der Deltamuskel IST die Naht) `luft` Abstand zu jeder Kugel von Becken, Bauch und
    // Brust hält. Das weiche Gewebe (`weicht`, je Teil seine Press-Grenze: der Muskel des Brustkorbs — Brustkorb, Brust, Rücken,
    // Latissimus, Trapez — bis 0,5 seiner Breite, das Fett von Bauch und Flanke bis 0,8; das Becken ist Knochen) gibt unter dem
    // Arm nach, bevor das Gelenk spreizt: die Winkel gelten dem gepressten Rumpf (der KERN) — der Latissimus reichte am
    // Labor-Kern 0,27 E über das Gelenk hinaus, der Brustkorb war so breit wie die Schultern: kein Winkel unter 60° zog den Arm
    // heraus, und der Bauch bei mass 1 spreizte ihn ungepresst auf 51°. Danach behält das Gewebe seine Breite: es weicht nur
    // dort, wo der Arm aufliegt (`armAnlage`, im Ofen) — bis w12-arme schmälerte die Ruhe jedes weiche Teil im Ganzen (scale.x),
    // der Bauch verlor vorn sein Volumen, die Kugeln darunter zeichneten sich ab. `luft` = die Hülle des ARMS (Haut und Stoff
    // aus der Haut über seinen Kugeln, am Guss jenseits des Saums gemessen: START p90 0,11 E, höchstens 0,13): der Arm ruht mit
    // seiner Hülle am Kern des Rumpfs. Was der Rumpf darüber trägt — Haut, Stoff, das Fett-Depot (studios.K1) — und das Depot
    // des Arms halten ihn nicht, sie weichen dem aufliegenden Arm: bis w12-arme hielt die Ruhe die Hüllen BEIDER Seiten (0,24) und
    // das Depot obendrauf — die muskulöse Frau bei mass 1 (tone 1, gender 0) spreizte 43° (ohne Depot) bis 54° (mit), am Gitter
    // mass × tone × age × gender höchstens 21° mit der Hülle des Arms allein. Der Abstand je Punkt ist die erste Ordnung des Ellipsoids (f/|∇f|). Leser: der
    // Ofen (bakeMenschInstance: Guss, Gelenke, Bind-Pose), das Labor, die Linse (gate:koerper-kern Teil R).
    // SEIT w28-leib-kanon MISST DIE RUHE AM PROFIL: die Kugeln des Arms sind die Träger aus der Liste (LEIB_RELIEF.traeger), die
    // Haut des Arms liegt auf ihnen — die Luft der Ruhe ist nun, was der RUMPF über seinem Kern trägt (`_armLuft`: Haut 0,06, der Stoff
    // beider Seiten, ein Hauch — nackt 0,07 E, im Hemd 0,134; vorher fest 0,12): Haut ruht an Haut, Stoff an Stoff. Der Arm beginnt am Lot (labMorph armPose.rotZ = arms · 1,30; der Vorhalt 0,06 + 0,05 g
    // stellte die dicken Kugeln frei). Am Ofen L0 nackt: Abspreizung Mann 6,3° → 2,4°, Frau 11,8° → 8,9°, die Hand liegt am Schenkel.
    var ARM_RUHE = Object.freeze({
        naht: 0.45, // (EINE Zahl: LEIB_RELIEF.profil.schulter `ende` liest sie — das Ende der Schulter am Oberarm; darüber liegen Arm und Brust aneinander, die Anlage weicht erst darunter. Bis Nummer 4b 0,25: sie schnitt den Keil der Achsel auf, 20 mm breit)
        depot: 0.4, // so viel vom Fett-Depot des Rumpfs (studios.K1) hält den Arm; der Rest weicht ihm (die Anlage)
        hauch: 0.02, // die Luft zwischen den Hüllen von Arm und Rumpf (E); mit Haut und Stoff des Rumpfs die Luft der Ruhe (`_armLuft`)
        spalt: 0.02, // die Anlage: so weit (E, ~6 mm, zwei Luft-Breiten des Tuch-Gesetzes) liegt die gewichene Rumpf-Hülle über dem Arm
        rand: 0.3, // so weit (E, ~8,5 cm, längs der Fläche) entspannt sich das Gewebe um die gewichenen Ecken
        entspannen: 16, // Runden der Entspannung
        ringe: 2, // so viele Kanten fasst die Reichweite `rand` mindestens, damit sich Gewebe entspannt (w28-gestalt: ein gröberes Netz — der Leib der Menge, Kante 0,21 E gegen 0,05–0,10 E der nahen Stufen — trägt zwischen der gewichenen Ecke und dem Rand der Reichweite keine Fläche; das Mittel seiner Nachbarn zog dort die Flanke zur Mitte des Rumpfs, 0,13–0,17 E statt 0,06 E)
        bisRad: 1.2, // höchstens so weit (rad) spreizt die Schulter
        ellbogenRad: 0.3, // der Tragewinkel des Ellbogens höchstens (rad, ~17°)
        // DER UNTERARM FÄLLT ZUM LOT (leib-ruhe 4): höchstens so weit (rad) nimmt der Ellbogen zurück, was der Rumpf den Oberarm
        // abspreizt — die Beugung des hängenden Ellbogens, einwärts gedreht (Yoshida et al. 2022, J Orthop Surg Res 17: 15,5° Beugung am hängenden Arm)
        lot: 0.27,
        stellen: 14, // Halbierungen je Winkel
        proben: 160, // Punkte je Kugel (Fibonacci-Kugel; der Oberarm ist ein langes Ellipsoid)
        // je Paar die rechte Seite (die linke folgt ihr): die Press-Grenze ihrer Breite
        // (seit Nummer 4 sind die Teile des Rumpfs die Kette aus dem Profil: das Becken hält auf `becken` seiner Breite (ganz gehalten winkelte der Ellbogen Unterarm und Hand bis an seinen Anschlag ab: handB 0,067 Hk, unterarm 0,767), Bauch und Flanke bis s `bis` auf `presst` ihrer Breite gepresst (die Schulter führt den Arm); darüber liegt der Arm dem Brustkorb an: der Leser nimmt die Flanke vor ihm zurück, `armSpaltCm`. Den Brustkorb als Hindernis gemessen: auf 0,8 gepresst spreizte die beleibte Frau 41°)
        // (Nummer 4c: `bis` 0,42 -> 0,63 — der Arm ruht am Brustkorb bis unter die Achsel. Bis hier war der Rumpf über der Taille kein
        // Hindernis: Breite der Brust, Muskel und Geschlecht erreichten die Lage des Arms nicht, die Hände hingen bei jedem Leib
        // gleich — in der Menge trugen gender und tone ein Viertel bis ein Drittel ihres Wegs an main (menge.gleich 6 Paare). `presst`
        // 0,7 -> 0,65: die Press-Grenze gilt nun auch dem Brustkorb (das Gesetz von w11: sein Muskel bis 0,5, das Fett bis 0,8); bei 0,7
        // stand der Arm der Menge-Vorlage so, dass ihr Knöchel gröber fiel: wadeZuKnoechel 1,57 < 1,58)
        weicht: Object.freeze({ bis: 0.63, presst: 0.65, becken: 0.7 }),
        klassen: Object.freeze(["skin", "shorts", "joint"]),
        // das Urteil am Guss (`armRuheUrteil`): der Saum der Hülle an der Naht (Teil des Oberarms: der Deltamuskel fließt über
        // Feld-Unschärfe und Haut-Abstand ~0,06 E in den Rücken — dort ist die Hülle EINE Fläche) und die Körper, an denen es gilt
        saum: 0.05,
        // die Bänder des Urteils (gate:mensch-anatomie RUHE): keine Arm-Ecke im Rumpf, die Abspreizung der Ruhe höchstens 25°
        innen: Object.freeze([0, 0]),
        durch: Object.freeze([0, 0]), // keine Ecke der Rumpf-Haut liegt über dem Stoff des Rumpfs (`durchM` der Umkreis, `durchH` die Höhe, E)
        durchM: 0.06,
        durchH: 0.004,
        innenStand: Object.freeze([0, 0]), // dasselbe in der Stand-Pose der Welt (`leibGussGestellt`: L0 je Körper, die Vorlage der Menge)
        spreizGrad: Object.freeze([0, 25]),
        koerper: Object.freeze([{}, { mass: 1, tone: 1, age: 0, gender: 0 }, { mass: 1, tone: 0, age: 1, gender: 1 }, { mass: 0, tone: 1, age: 0, gender: 0 }, { mass: 0, tone: 0, age: 1, gender: 1 }]),
    });
    // Die affine Lage eines Knotens in seinem Eltern (3×4 spaltenweise: drei Achsen, dann die Lage; Euler XYZ wie die Gelenke)
    function _affin(n) {
        var q = _qEuler(n.rotation.x, n.rotation.y, n.rotation.z),
            x = q[0], y = q[1], z = q[2], w = q[3],
            sx = n.scale.x, sy = n.scale.y, sz = n.scale.z;
        return [
            (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx,
            2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy,
            2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz,
            n.position.x, n.position.y, n.position.z,
        ];
    }
    function _affMul(A, B) {
        var C = new Array(12);
        for (var c = 0; c < 4; c++)
            for (var r = 0; r < 3; r++) C[3 * c + r] = A[r] * B[3 * c] + A[3 + r] * B[3 * c + 1] + A[6 + r] * B[3 * c + 2] + (c === 3 ? A[9 + r] : 0);
        return C;
    }
    // die Lage im Raum der Gestalt (unter `wurzel`, ohne ihre eigene Lage)
    function _affVon(n, wurzel) {
        var M = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
        for (; n && n !== wurzel; n = n.parent) M = _affMul(_affin(n), M);
        return M;
    }
    // DIE LUFT DER RUHE (E): so weit hält der Träger des Arms (seine Haut liegt auf ihm) Abstand zum Kern des Rumpfs — die Haut
    // des Rumpfs (leibHaut.dicke), der Stoff aus der Haut, den der Leib trägt (auf Rumpf und Arm je seine Lage, `kleidZonen`
    // dicke), der Hauch und `depot` vom Fett-Depot des Rumpfs: nackt ruht Haut
    // an Haut, bekleidet Stoff an Stoff, der Arm des Beleibten liegt auf der Flanke und drückt sie halb ein
    // DER GÜRTEL HÄLT DEN UNTERARM, NIE DEN OBERARM (leib-ruhe 17, `ohneGuertel`): das Band liegt um die Taille (KLEID.tunika.guertel
    // 0,085 E, die dickste Zone der Tunika), unter der Achsel liegt der Oberarm am Stoff der Tunika — die Schulter löst ohne ihn,
    // Ellbogen und Unterarm mit ihm (`_armRuhe`). Bis hier hob das Band der Taille den ganzen Arm: an der Probe der Menge stand
    // das Kind der Tracht (Schulter −2,2 σ) im Mittel des Stands bis 37,7° ab (gate:mensch-anatomie haltung.band, Band 25°).
    // EINE LAGE STOFF ZWISCHEN ARM UND RUMPF (leib-ruhe 21): der Ärmel trägt seine Lage; der Stoff des Rumpfs WEICHT dem
    // aufliegenden Arm (`armAnlage` — seit leib-ruhe 21 in der Bind-Pose UND im Stand der Welt) wie Haut und Depot. `dicke` ist der
    // Abstand der Hülle über der Haut (die Tunika 0,05 E ≈ 1,4 cm), kein Tuch dieser Stärke. Band: im entspannten Stand hängt der
    // Oberarm 4,5° ab (Glenohumeral, Median, IQR 0,9–7,8°; Yoshida et al. 2022, J Orthop Surg Res 17:239, aufrechtes CT). Bis hier
    // zählte die Luft beide Lagen (2 · dicke): der Start in der Tunika hing 9,4° ab, nackt 0,6° — die Menge stand als A (Median
    // 12,8°, haltung.band max 30,5°); eine Lage allein stieß den Arm im Stand in den Rumpf, solange die Mulde nur der Bind-Pose wich.
    function _armLuft(dials, ohneGuertel) {
        var st = 0;
        kleidZonen(dials || {}).forEach(function (z) {
            if (z.sohle || (ohneGuertel && z.schnitt === "guertel")) return; // (der Schuh liegt am Fuß, nie zwischen Arm und Rumpf)
            if (z.dicke > st) st = z.dicke;
        });
        var fett = fettDepot(dials);
        return MENSCH_GESTALT.leibHaut.dicke + st + ARM_RUHE.hauch + (fett && fett.d > 0 ? ARM_RUHE.depot * fett.d * fett.gelenk.torso : 0);
    }
    var _ARM_RICHTUNG = null;
    function _armRuhe(B, dials) {
        if (!B || !Array.isArray(B.kugeln)) throw new Error("morphAuf: der Baum trägt keine Kugeln (bauMensch) — die Ruhe der Arme folgt dem Gesetz");
        if (!B.kugeln.length) return; // ein Baum ohne Gestalt (die Morph-Probe der Linse): kein Kontakt
        var A = ARM_RUHE,
            P = B.parts,
            W = B.character,
            luftOben = _armLuft(dials, true),
            luftUnten = _armLuft(dials),
            i;
        ["arm1", "arm-1", "elbow1", "elbow-1", "deltoid1"].forEach(function (nm) {
            if (!P[nm]) throw new Error("morphAuf: der Arm ohne " + nm + " — die Ruhe der Arme braucht Schulter, Ellbogen und Naht");
        });
        if (!_ARM_RICHTUNG) {
            _ARM_RICHTUNG = [];
            for (i = 0; i < A.proben; i++) {
                var th = Math.acos(1 - (2 * (i + 0.5)) / A.proben),
                    ph = i * 2.399963229728653;
                _ARM_RICHTUNG.push([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]);
            }
        }
        // wem gehört eine Kugel: dem Oberarm oder dem Unterarm samt Hand (rechts, ohne den Deltamuskel), dem weichen Gewebe (je
        // benannter Teil der rechten Seite), dem Rumpf; die linke Seite misst der linke Arm (gespiegelt: sie folgt der rechten)
        var unter = function (n, teil) {
            for (; n; n = n.parent) if (n === teil) return true;
            return false;
        };
        var paar = function (nm) {
            return /1$/.test(nm) && !/-1$/.test(nm) ? P[nm.slice(0, -1) + "-1"] : null;
        };
        var ober = [],
            unten = [],
            rumpf = [],
            bein = [],
            weich = {};
        var WE = {};
        _rumpfKette().forEach(function (e) {
            WE[e.name] = e.becken ? A.weicht.becken : e.s <= A.weicht.bis ? A.weicht.presst : 0;
        });
        for (var gk = 0; gk < LEIB_RELIEF.traeger.guertel.n; gk++) WE["guertel" + "abcdef".charAt(gk) + "1"] = 0; // (der Gürtel liegt über dem Gelenk: er hält den Arm nie)
        for (var wn in WE) if (P[wn]) weich[wn] = [];
        B.kugeln.forEach(function (kg) {
            if (A.klassen.indexOf(kg.k) < 0) return;
            if (unter(kg.n, P.arm1)) {
                if (!unter(kg.n, P.deltoid1)) (unter(kg.n, P.elbow1) ? unten : ober).push(kg);
                return;
            }
            if (P.hip1 && unter(kg.n, P.hip1)) return void bein.push(kg); // (das Bein der Seite: das Hindernis des fallenden Unterarms, Schritt 2b)
            if (unter(kg.n, P["arm-1"]) || (P.head && unter(kg.n, P.head)) || (P["hip-1"] && unter(kg.n, P["hip-1"]))) return;
            for (var nm in weich) {
                if (unter(kg.n, P[nm])) return void weich[nm].push(kg);
                if (paar(nm) && unter(kg.n, paar(nm))) return;
            }
            rumpf.push(kg);
        });
        // ein Ellipsoid: die Inverse seiner Achsen (zeilenweise) und seine Lage; der Abstand eines Punkts in erster Ordnung
        var ellipsoid = function (kg, luft) {
            var M = _affVon(kg.n, W),
                R = kg.r * Math.max(Math.hypot(M[0], M[1], M[2]), Math.hypot(M[3], M[4], M[5]), Math.hypot(M[6], M[7], M[8]));
            return { li: _m3inv(M, 0, new Float64Array(9)), t: [M[9], M[10], M[11]], r: kg.r, luft: luft, R2: (R + luft) * (R + luft) };
        };
        var ellipsoide = function (liste, luft) {
            return liste.map(function (kg) {
                return ellipsoid(kg, luft);
            });
        };
        var abstand = function (e, x, y, z) {
            var dx = x - e.t[0], dy = y - e.t[1], dz = z - e.t[2], L = e.li;
            var qx = L[0] * dx + L[1] * dy + L[2] * dz, qy = L[3] * dx + L[4] * dy + L[5] * dz, qz = L[6] * dx + L[7] * dy + L[8] * dz;
            var l = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1e-9;
            var gx = (L[0] * qx + L[3] * qy + L[6] * qz) / l, gy = (L[1] * qx + L[4] * qy + L[7] * qz) / l, gz = (L[2] * qx + L[5] * qy + L[8] * qz) / l;
            return (l - e.r) / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1e-9);
        };
        // die Punkte der Kugeln eines Glieds jenseits der Naht (in der Lage, die der Arm gerade trägt)
        var punkte = function (glied) {
            var S = _affVon(P.arm1, W), E = _affVon(P.elbow1, W),
                ax = E[9] - S[9], ay = E[10] - S[10], az = E[11] - S[11], l2 = ax * ax + ay * ay + az * az,
                out = [];
            glied.forEach(function (kg) {
                var M = _affVon(kg.n, W);
                for (var j = 0; j < _ARM_RICHTUNG.length; j++) {
                    var d = _ARM_RICHTUNG[j], ux = d[0] * kg.r, uy = d[1] * kg.r, uz = d[2] * kg.r,
                        x = M[0] * ux + M[3] * uy + M[6] * uz + M[9], y = M[1] * ux + M[4] * uy + M[7] * uz + M[10], z = M[2] * ux + M[5] * uy + M[8] * uz + M[11];
                    if (((x - S[9]) * ax + (y - S[10]) * ay + (z - S[11]) * az) / l2 >= A.naht) out.push(x, y, z);
                }
            });
            return out;
        };
        // hält jeder Punkt die Luft zu jedem Ellipsoid? (ein Punkt außerhalb der Hüllkugel + Luft hält sie ohne Rechnung)
        var haelt = function (pkt, E) {
            for (var k = 0; k < E.length; k++) {
                var e = E[k];
                for (var p = 0; p < pkt.length; p += 3) {
                    var dx = pkt[p] - e.t[0], dy = pkt[p + 1] - e.t[1], dz = pkt[p + 2] - e.t[2];
                    if (dx * dx + dy * dy + dz * dz < e.R2 && abstand(e, pkt[p], pkt[p + 1], pkt[p + 2]) < e.luft) return false;
                }
            }
            return true;
        };
        // das Gelenk eines Glieds: der kleinste Winkel in [von, bis], in dem das Glied die Luft hält (bis, wenn keiner)
        var gelenk = function (setze, von, bis, glied, E) {
            // (`glied` und `E` je ein Paar oder Listen gleicher Länge: der Oberarm hält die Luft der Schulter, der Unterarm die mit dem Gürtel)
            var paare = Array.isArray(E[0]) ? glied.map(function (gl, j) { return [gl, E[j]]; }) : [[glied, E]]; // prettier-ignore
            var alle = function () {
                return paare.every(function (pq) {
                    return haelt(punkte(pq[0]), pq[1]);
                });
            };
            setze(von);
            if (alle()) return von;
            var lo = von,
                hi = bis;
            for (var k = 0; k < A.stellen; k++) {
                var mid = 0.5 * (lo + hi);
                setze(mid);
                if (alle()) hi = mid;
                else lo = mid;
            }
            setze(hi);
            return hi;
        };
        var schulter = function (th) {
            P.arm1.rotation.z = th;
            P.arm1.userData.baseRotZ = th;
            P["arm-1"].rotation.z = -th;
            P["arm-1"].userData.baseRotZ = -th;
        };
        var ellbogen = function (ph) {
            P.elbow1.rotation.z = ph;
            P["elbow-1"].rotation.z = -ph;
        };
        // die Breite eines weichen Teils als Anteil f seiner Breite aus labMorph (die linke Seite wie die rechte)
        var voll = {};
        for (var wn2 in weich) voll[wn2] = P[wn2].scale.x;
        var breite = function (nm, f) {
            [P[nm], paar(nm)].forEach(function (t) {
                if (!t) return;
                t.scale.x = voll[nm] * f;
                if (t.userData && t.userData.baseScaleX != null) t.userData.baseScaleX = t.scale.x;
            });
        };
        // 0) das Gewebe gepresst: die Winkel gelten dem Rumpf an seiner Press-Grenze (ein Teil, das ganz weicht, ist kein Hindernis)
        var hindernis = rumpf.slice();
        for (var pn in weich)
            if (WE[pn] > 0) {
                breite(pn, WE[pn]);
                hindernis = hindernis.concat(weich[pn]);
            }
        var rE = ellipsoide(hindernis, luftOben),
            rU = ellipsoide(hindernis, luftUnten),
            th0 = P.arm1.rotation.z;
        // 1) der Oberarm an der Schulter, 2) Unterarm und Hand am Ellbogen; reicht der Tragewinkel nicht, die Schulter weiter
        var ths = gelenk(schulter, th0, A.bisRad, ober, rE);
        var phe = gelenk(ellbogen, 0, A.ellbogenRad, unten, rU);
        if (!haelt(punkte(unten), rU)) {
            ellbogen(A.ellbogenRad);
            gelenk(schulter, ths, A.bisRad, [ober, unten], [rE, rU]);
        } else if (phe > 0) ellbogen(phe);
        // 2b) DER UNTERARM FÄLLT ZUM LOT: hält er die Luft schon gestreckt, hängt er unter der Schwere weiter einwärts, bis er oder
        // die Hand Rumpf oder Schenkel berührt — höchstens um das, was der Rumpf den Oberarm abspreizte, und um `lot`. Bis hier
        // hing der Arm als gerade Linie am breitesten Teil des Rumpfs: die Hand des Beleibten stand bis 13 cm neben dem Schenkel
        // Der Winkel hält die Luft in der Ruhe UND im Stand der Welt (der Ellbogen gebeugt, der Unterarm in der Mittelstellung,
        // `leibRigPose`: dort steht der Leib die meiste Zeit, die Hand vor der Naht des Schenkels).
        else {
            var uE = rU.concat(ellipsoide(bein, luftUnten)),
                RU = STAND.ruhe,
                eb = P.elbow1.rotation,
                x0 = eb.x,
                y0 = eb.y;
            var beide = function (a) {
                ellbogen(a);
                if (!haelt(punkte(unten), uE)) return false;
                var py = -RU.pronation,
                    d = leibEllbogenLot(a, py, 0);
                eb.x = x0 - RU.ellbogen + (d ? d[0] : 0);
                eb.y = y0 + py;
                eb.z = a + (d ? d[1] : 0);
                var ok = haelt(punkte(unten), uE);
                eb.x = x0;
                eb.y = y0;
                eb.z = a;
                return ok;
            };
            var lo2 = -Math.min(Math.max(0, ths - th0), A.lot),
                hi2 = 0;
            if (beide(lo2)) hi2 = lo2;
            else
                for (var k2 = 0; k2 < A.stellen; k2++) {
                    var mid2 = 0.5 * (lo2 + hi2);
                    if (beide(mid2)) hi2 = mid2;
                    else lo2 = mid2;
                }
            ellbogen(hi2);
        }
        // 3) das Gewebe behält seine Breite: es weicht dem hängenden Arm nur dort, wo er aufliegt (die Anlage im Ofen, `armAnlage`)
        for (var nm in weich) breite(nm, 1);
    }

    // DAS URTEIL DER RUHE (gate:mensch-anatomie RUHE): am Guss (Ofen L0, die Bind-Pose, die Welt und Labor zeichnen) liegt keine
    // Arm-Ecke in der Rumpf-Hülle — gemessen mit dem Gesetz der Kleidung (`tuchDrapieren`: die Haut bleibt innen, eine Ecke unter
    // `luftM` über der Halb-Ebene der nächsten Haut-Ecken wird gehoben): der Arm ist das Tuch, der Rumpf die Haut. Arm-Ecke =
    // Gewicht an Schulter, Ellbogen oder Hand > 0,5, jenseits der Naht plus dem Saum der Hülle (ARM_RUHE.saum); Rumpf = Gewicht an Rumpf und Wurzel > 0,5
    // (Haut und Stoff aus der Haut). Antwort: { innen, arm } (Ecken) und `spreizGrad`, die Abspreizung der Ruhe (Schulter → Ellbogen
    // gegen das Lot, die größere Seite; Band ARM_RUHE.spreizGrad). Die Gelenke liegen im Raum der Gestalt (ohne die Wurzel).
    function armRuheUrteil(g) {
        var sk = g.userData.__skelett,
            J = {};
        sk.joints.forEach(function (j) {
            J[j.name] = j;
        });
        var lage = function (n) {
            var p = [0, 0, 0];
            for (var j = J[n]; j && j.name !== sk.root; j = J[j.parent]) p = _add(_qRot(j.quat, [p[0] * j.scale[0], p[1] * j.scale[1], p[2] * j.scale[2]]), j.pos);
            return p;
        };
        var arm = [],
            rumpf = [],
            nrm = [],
            hautR = [],
            stoffR = [];
        g.traverse(function (o) {
            var a = o.isMesh && o.geometry.attributes,
                kl = o.material && o.material.userData ? String(o.material.userData.__klasse || "") : "";
            for (var i = 0; a && a.skinIndex && i < a.position.count; i++) {
                var wa = 0,
                    wr = 0;
                for (var k = 4 * i; k < 4 * i + 4; k++) {
                    var nm = sk.skinJoints[a.skinIndex.array[k]];
                    if (/^(arm|elbow|hand)/.test(nm)) wa += a.skinWeight.array[k];
                    if (nm === "torso" || nm === sk.root) wr += a.skinWeight.array[k];
                }
                var p = [a.position.getX(i), a.position.getY(i), a.position.getZ(i)],
                    sd = p[0] > 0 ? "1" : "-1",
                    S = lage("arm" + sd),
                    E = _sub(lage("elbow" + sd), S);
                if (wa > 0.5 && _dot(_sub(p, S), E) / _dot(E, E) >= ARM_RUHE.naht + ARM_RUHE.saum) arm.push(p[0], p[1], p[2]);
                if (wr > 0.5) {
                    rumpf.push(p[0], p[1], p[2]);
                    nrm.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
                    if (kl === "haut" && p[1] < S[1] + ARM_RUHE.naht * E[1]) hautR.push(p[0], p[1], p[2]);
                    else if (kl.indexOf("stoff_") === 0) stoffR.push(p[0], p[1], p[2], a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
                }
            }
        });
        // DIE HAUT DURCH DEN STOFF (w28-mensch-samen, ARM_RUHE.durch): die Ecken der Rumpf-Haut unter der Naht des Arms (der Kragen liegt darüber), die über der
        // nächsten Ecke eines Stoffs des Rumpfs liegen (näher als `durchM`, längs deren Normale höher als `durchH`) — die Lagen
        // des Rumpfs stehen in ihrer Folge (Stoff über Haut), auch in der Mulde unter dem Arm
        var Zd = ARM_RUHE.durchM,
            raster = {},
            durch = 0,
            zelle = function (x, y, z) {
                return Math.floor(x / Zd) + "," + Math.floor(y / Zd) + "," + Math.floor(z / Zd);
            };
        for (var c = 0; c < stoffR.length; c += 6) (raster[zelle(stoffR[c], stoffR[c + 1], stoffR[c + 2])] || (raster[zelle(stoffR[c], stoffR[c + 1], stoffR[c + 2])] = [])).push(c);
        for (var h = 0; h < hautR.length; h += 3) {
            var bd = Zd * Zd,
                bi = -1;
            for (var dx = -1; dx <= 1; dx++)
                for (var dy = -1; dy <= 1; dy++)
                    for (var dz = -1; dz <= 1; dz++) {
                        var L = raster[zelle(hautR[h] + dx * Zd, hautR[h + 1] + dy * Zd, hautR[h + 2] + dz * Zd)];
                        for (var e = 0; L && e < L.length; e++) {
                            var q = L[e],
                                d2 = (stoffR[q] - hautR[h]) * (stoffR[q] - hautR[h]) + (stoffR[q + 1] - hautR[h + 1]) * (stoffR[q + 1] - hautR[h + 1]) + (stoffR[q + 2] - hautR[h + 2]) * (stoffR[q + 2] - hautR[h + 2]);
                            if (d2 < bd) (bd = d2), (bi = q);
                        }
                    }
            if (bi >= 0 && (hautR[h] - stoffR[bi]) * stoffR[bi + 3] + (hautR[h + 1] - stoffR[bi + 1]) * stoffR[bi + 4] + (hautR[h + 2] - stoffR[bi + 2]) * stoffR[bi + 5] > ARM_RUHE.durchH) durch++;
        }
        var netz = function (P, N) {
            return { bindMatrix: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }, geometry: { attributes: { position: { array: Float64Array.from(P), count: P.length / 3 }, normal: { array: Float64Array.from(N) } } } };
        };
        var grad = Math.max.apply(null, ["1", "-1"].map(function (sd) {
            var d = _sub(lage("elbow" + sd), lage("arm" + sd));
            return (Math.atan2(Math.abs(d[0]), -d[1]) * 180) / Math.PI;
        }));
        return { innen: tuchDrapieren([netz(arm, arm)], [netz(rumpf, nrm)], leibMassstab()), arm: arm.length / 3, spreizGrad: Math.round(grad * 10) / 10, durch: durch };
    }

    // DER GUSS IN EINER POSE (w28-mensch-samen — das Urteil der Ruhe an der Stand-Zeile, gate:mensch-anatomie RUHE): die Gelenke
    // des Skeletts als Daten-Knoten in ihrer Ruhe, darauf das Rig der Welt (`leibRig`); `stelle(rig)` stellt es, wie der Wirt
    // seinen Leib stellt. Jede geskinnte Ecke folgt ihren Gelenken (die LBS-Formel des Ofens: Σ Gewicht × Pose × Ruhe⁻¹, im Raum
    // der Gestalt, ohne die Wurzel). Rückgabe: ein Guss derselben Form — Ecken, Normalen, Gewichte, das Skelett mit den
    // gestellten Gelenken —, den die Urteile am Guss lesen wie den des Ofens (`armRuheUrteil`). Bis hier urteilte die Ruhe nur an
    // der Bind-Pose: die Welt zeichnete sie in keinem Bild (die Pose stellte die Arme in den Rumpf, das Urteil blieb GRÜN).
    function leibGussGestellt(g, stelle) {
        var sk = g.userData.__skelett,
            kn = {};
        sk.joints.forEach(function (j) {
            var q = j.quat,
                m13 = 2 * (q[0] * q[2] + q[1] * q[3]),
                frei = Math.abs(m13) < 0.9999999;
            // die Ruhe als Euler XYZ (die Ordnung der Gelenke, `_qEuler` rückwärts)
            kn[j.name] = {
                name: j.name,
                parent: null,
                position: { x: j.pos[0], y: j.pos[1], z: j.pos[2] },
                scale: { x: j.scale[0], y: j.scale[1], z: j.scale[2] },
                rotation: {
                    x: frei ? Math.atan2(-2 * (q[1] * q[2] - q[0] * q[3]), 1 - 2 * (q[0] * q[0] + q[1] * q[1])) : Math.atan2(2 * (q[1] * q[2] + q[0] * q[3]), 1 - 2 * (q[0] * q[0] + q[2] * q[2])),
                    y: Math.asin(Math.max(-1, Math.min(1, m13))),
                    z: frei ? Math.atan2(-2 * (q[0] * q[1] - q[2] * q[3]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])) : 0,
                    set: function (x, y, z) {
                        this.x = x;
                        this.y = y;
                        this.z = z;
                    },
                },
            };
        });
        var wurzel = kn[sk.root];
        sk.joints.forEach(function (j) {
            if (j.name !== sk.root) kn[j.name].parent = kn[j.parent] || wurzel;
        });
        var lagen = function () {
            return sk.skinJoints.map(function (nm) {
                return _affVon(kn[nm], wurzel);
            });
        };
        var ruhe = lagen().map(function (M) {
            return { li: _m3inv(M, 0, new Float64Array(9)), t: [M[9], M[10], M[11]] };
        });
        stelle(leibRig(kn));
        var pose = lagen(),
            netze = [];
        var puffer = function (arr) {
            return {
                array: arr,
                count: arr.length / 3,
                getX: function (i) {
                    return arr[3 * i];
                },
                getY: function (i) {
                    return arr[3 * i + 1];
                },
                getZ: function (i) {
                    return arr[3 * i + 2];
                },
            };
        };
        g.traverse(function (o) {
            var a = o.isMesh && o.geometry.attributes;
            if (!a || !a.skinIndex) return;
            var n = a.position.count,
                P = new Float32Array(3 * n),
                N = new Float32Array(3 * n);
            for (var i = 0; i < n; i++) {
                var v = [a.position.getX(i), a.position.getY(i), a.position.getZ(i)],
                    nv = [a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)];
                for (var k = 4 * i; k < 4 * i + 4; k++) {
                    var w = a.skinWeight.array[k];
                    if (!w) continue;
                    var b = a.skinIndex.array[k],
                        L = ruhe[b].li,
                        M = pose[b];
                    // die Ecke im Raum ihres Gelenks (Ruhe⁻¹), dann in seiner Pose; die Normale mit den Achsen allein
                    for (var art = 0; art < 2; art++) {
                        var d = art ? nv : [v[0] - ruhe[b].t[0], v[1] - ruhe[b].t[1], v[2] - ruhe[b].t[2]],
                            lx = L[0] * d[0] + L[1] * d[1] + L[2] * d[2],
                            ly = L[3] * d[0] + L[4] * d[1] + L[5] * d[2],
                            lz = L[6] * d[0] + L[7] * d[1] + L[8] * d[2],
                            Z = art ? N : P;
                        for (var c = 0; c < 3; c++) Z[3 * i + c] += w * (M[c] * lx + M[3 + c] * ly + M[6 + c] * lz + (art ? 0 : M[9 + c]));
                    }
                }
                var nl = Math.hypot(N[3 * i], N[3 * i + 1], N[3 * i + 2]) || 1;
                for (var c2 = 0; c2 < 3; c2++) N[3 * i + c2] /= nl;
            }
            netze.push({ isMesh: true, material: o.material, geometry: { attributes: { position: puffer(P), normal: puffer(N), skinIndex: a.skinIndex, skinWeight: a.skinWeight } } });
        });
        var gelenke = sk.joints.map(function (j) {
            var k = kn[j.name];
            return j.name === sk.root ? j : { name: j.name, parent: j.parent, pos: [k.position.x, k.position.y, k.position.z], quat: _qEuler(k.rotation.x, k.rotation.y, k.rotation.z), scale: j.scale };
        });
        var skelett = {};
        for (var f in sk) skelett[f] = sk[f];
        skelett.joints = gelenke;
        return {
            userData: { __skelett: skelett },
            traverse: function (fn) {
                netze.forEach(fn);
            },
        };
    }

    // DIE RAND-RINGE einer Fläche (w21-leib-bau; Leser: der Ofen an der Naht der EINEN Haut, foundry-core `__leibHaut`, und
    // `leibUrteil`): die Kanten mit EINEM Dreieck, je Ring die Ecken in Umlauf-Folge (die Richtung der Rand-Kante in ihrem Dreieck),
    // die Ringe ab ihrer kleinsten Ecke. `I`: der Index der Dreiecke, flach.
    function randRinge(I) {
        var zahl = new Map(),
            nach = new Map(),
            ringe = [],
            gesehen = new Set();
        var kante = function (t, e) {
            var a = I[t + e],
                b = I[t + ((e + 1) % 3)];
            return a < b ? a + ":" + b : b + ":" + a;
        };
        var t, e;
        for (t = 0; t < I.length; t += 3) for (e = 0; e < 3; e++) zahl.set(kante(t, e), (zahl.get(kante(t, e)) || 0) + 1);
        for (t = 0; t < I.length; t += 3) for (e = 0; e < 3; e++) if (zahl.get(kante(t, e)) === 1) nach.set(I[t + e], I[t + ((e + 1) % 3)]);
        Array.from(nach.keys())
            .sort(function (a, b) {
                return a - b;
            })
            .forEach(function (s) {
                if (gesehen.has(s)) return;
                var r = [];
                for (var v = s; !gesehen.has(v) && nach.has(v); v = nach.get(v)) {
                    gesehen.add(v);
                    r.push(v);
                }
                ringe.push(r);
            });
        return ringe;
    }

    // DIE NETZE DES GUSSES (w21-leib-bau; Leser: `leibUrteil`, gate:mensch-anatomie KOPF): je Mesh des Gusses `g` (Ofen) seine
    // Ecken und Normalen im Raum, in dem Welt und Labor ihn zeichnen (stamm `_ofenAssembleAsset`: jede Hülle hängt an ihrem Gelenk,
    // die geskinnte an der Wurzel — und die Wurzel trägt die Skala der Gestalt, x und z 0,93 am Start): eine geskinnte Hülle liegt
    // im Raum der Wurzel, eine starre trägt ihre Matrix in der Gruppe und ihr Gelenk (`__assetJoint`). `pose`: der Kopf in LEIB_POSE
    // (das Gelenk head um Euler XYZ gedreht); jede Ecke einer geskinnten Hülle folgt ihm mit ihrem Gewicht an ihm und seinen
    // Kindern, jede starre an ihnen ganz. Rückgabe [{ k: Klasse, j: Gelenk, haut: geskinnt, P, N, I (null ohne Index), o: das Mesh }]
    // mit `lage(n)`, der Lage des Gelenks n in Ruhe, und `wurzel`.
    var LEIB_POSE = [0.18, 0.3, 0.05];
    function gussNetze(g, pose) {
        var sk = g.userData.__skelett,
            J = {},
            qP = _qEuler(LEIB_POSE[0], LEIB_POSE[1], LEIB_POSE[2]),
            out = [];
        sk.joints.forEach(function (j) {
            J[j.name] = j;
        });
        // die Lage p (im Raum des Gelenks n) im Raum des Gusses; `richtung`: eine Normale (durch die Skala geteilt, ohne Lage)
        var welt = function (n, p, pz, richtung) {
            for (var j = J[n]; j; j = J[j.parent]) {
                var s = j.scale,
                    q = pz && j.name === "head" ? _qMul(j.quat, qP) : j.quat;
                p = _qRot(q, richtung ? [p[0] / s[0], p[1] / s[1], p[2] / s[2]] : [p[0] * s[0], p[1] * s[1], p[2] * s[2]]);
                if (!richtung) p = _add(p, j.pos);
            }
            return p;
        };
        // zurück: die Lage im Raum des Gusses im Raum des Gelenks n (Ruhe)
        var lokal = function (n, p) {
            var kette = [];
            for (var j = J[n]; j; j = J[j.parent]) kette.unshift(j);
            kette.forEach(function (j) {
                var r = _qRot(_qInv(j.quat), _sub(p, j.pos));
                p = [r[0] / j.scale[0], r[1] / j.scale[1], r[2] / j.scale[2]];
            });
            return p;
        };
        var amKopf = sk.skinJoints.map(function (n) {
            for (var j = J[n]; j; j = J[j.parent]) if (j.name === "head") return true;
            return false;
        });
        g.updateMatrixWorld(true);
        g.traverse(function (o) {
            var a = o.isMesh && o.geometry.attributes;
            if (!a) return;
            var jn = o.userData.__assetJoint || sk.root,
                e = o.matrixWorld.elements,
                n = a.position.count,
                P = new Float64Array(3 * n),
                N = new Float64Array(3 * n);
            // die Normalen-Matrix der Gruppe: die Kofaktoren ihrer 3×3 (die Kreuze der Spalten), im Vorzeichen der Determinante
            var c0 = [e[0], e[1], e[2]],
                c1 = [e[4], e[5], e[6]],
                c2 = [e[8], e[9], e[10]],
                k0 = _cross(c1, c2),
                k1 = _cross(c2, c0),
                k2 = _cross(c0, c1),
                sg = _dot(c0, k0) < 0 ? -1 : 1;
            for (var i = 0; i < n; i++) {
                var v = [a.position.getX(i), a.position.getY(i), a.position.getZ(i)],
                    w = a.normal ? [a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)] : [0, 0, 0];
                if (a.skinIndex) {
                    v = welt(sk.root, v, false);
                    w = welt(sk.root, w, false, true);
                    var wK = 0;
                    for (var k = 0; k < 4; k++) if (amKopf[a.skinIndex.getComponent(i, k)]) wK += a.skinWeight.getComponent(i, k);
                    if (pose && wK) v = _mix(v, welt("head", lokal("head", v), true), wK);
                } else {
                    v = welt(jn, [e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + e[12], e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13], e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + e[14]], pose);
                    w = welt(jn, _mul(_add(_add(_mul(k0, w[0]), _mul(k1, w[1])), _mul(k2, w[2])), sg), pose, true);
                }
                P.set(v, 3 * i);
                N.set(_norm(w), 3 * i);
            }
            out.push({ k: o.material.userData.__klasse, j: jn, haut: !!a.skinIndex, P: P, N: N, I: o.geometry.index ? o.geometry.index.array : null, o: o });
        });
        out.lage = function (n) {
            return welt(n, [0, 0, 0], false);
        };
        out.wurzel = sk.root;
        return out;
    }

    // DAS URTEIL DER EINEN HAUT (w21-leib-bau, gate:mensch-anatomie LEIB; die Bänder LEIB_SOLL): am Guss des Ofens L0 — `g` mit den
    // Start-Dials, `nackt` derselbe Leib ohne Kleider. (1) DIE NAHT: jede Rand-Ecke der Kopf-Haut (haut am Gelenk head, starr) gegen
    // die nächste Ecke der Haut des Leibs (geskinnt, an der Wurzel), in der Ruhe und unter dem Kopf in Pose (`gussNetze`); auf ihr
    // liegt sie unter 0,1 mm, dort der Winkel der Normalen. (2) DIE SÄUME: je Stoff aus der Haut (beide Güsse) jeder Rand-Ring ab 12
    // Ecken, die Summe seiner Abbiegungen in Umläufen. (3) DER BAUCH (nackt): die Dreiecke der Haut des Leibs vorn (z > 0,15),
    // zwischen den Flanken (|x| < 0,35), Hüfte + 0,25 … 0,6 der Höhe bis zur Schulter — ihr größter Knick zwischen zwei Nachbarn
    // (Grad) und der Anteil der Splitter (ein Winkel unter 10°). Was der Guss nicht trägt, ist NaN (nicht messbar = ROT).
    function leibUrteil(g, nackt) {
        var m = { nahtRing: NaN, nahtSpalt: NaN, nahtPose: NaN, nahtNormale: NaN, saumUmlauf: 0, bauchKnick: NaN, bauchSplitter: NaN, hautMehrfach: NaN, hautUeberschlag: NaN }; // prettier-ignore
        var ecke = function (P, i) {
            return [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
        };
        var grad = function (u, w) {
            return (Math.acos(Math.max(-1, Math.min(1, _dot(u, w) / (_len(u) * _len(w) || 1e-30)))) * 180) / Math.PI;
        };
        var haut = function (L, kopf) {
            return L.filter(function (x) {
                return x.k === "haut" && x.I && (kopf ? x.j === "head" : x.haut && x.j === L.wurzel);
            })[0];
        };
        var ruhe = gussNetze(g, false),
            ohne = gussNetze(nackt, false);
        // (1) DIE NAHT — in Ruhe (der Ring, die Fuge, die Normalen) und in Pose (die Fuge)
        [ruhe, gussNetze(g, true)].forEach(function (L, pose) {
            var kopf = haut(L, true),
                leib = haut(L, false);
            if (!kopf || !leib) return;
            var rand = new Set(),
                auf = 0,
                weit = 0,
                knick = 0,
                Q = leib.P;
            randRinge(kopf.I).forEach(function (r) {
                r.forEach(function (i) {
                    rand.add(i);
                });
            });
            rand.forEach(function (i) {
                var p = ecke(kopf.P, i),
                    bd = Infinity,
                    bj = -1;
                for (var j = 0; j < Q.length; j += 3) {
                    var d = (Q[j] - p[0]) * (Q[j] - p[0]) + (Q[j + 1] - p[1]) * (Q[j + 1] - p[1]) + (Q[j + 2] - p[2]) * (Q[j + 2] - p[2]);
                    if (d < bd) (bd = d), (bj = j / 3);
                }
                weit = Math.max(weit, Math.sqrt(bd));
                if (Math.sqrt(bd) < 1e-4) {
                    auf++;
                    knick = Math.max(knick, grad(ecke(kopf.N, i), ecke(leib.N, bj)));
                }
            });
            if (!rand.size) return;
            if (pose) m.nahtPose = weit;
            else {
                m.nahtSpalt = weit;
                m.nahtRing = auf / rand.size;
                m.nahtNormale = auf ? knick : NaN;
            }
        });
        // (2) DIE SÄUME
        [ruhe, ohne].forEach(function (L) {
            L.forEach(function (x) {
                if (!/^stoff_/.test(x.k) || !x.I) return;
                randRinge(x.I).forEach(function (r) {
                    if (r.length < 12) return;
                    var dreh = 0;
                    for (var k = 0; k < r.length; k++) {
                        var b = ecke(x.P, r[k]);
                        dreh += grad(_sub(b, ecke(x.P, r[(k + r.length - 1) % r.length])), _sub(ecke(x.P, r[(k + 1) % r.length]), b));
                    }
                    m.saumUmlauf = Math.max(m.saumUmlauf, dreh / 360);
                });
            });
        });
        // (2b) DIE HAUT OHNE SPLITTER (bekleidet, Kopf und Leib): Kanten mit mehr als zwei Dreiecken, Nachbarn über 100° geknickt
        var kopfH = haut(ruhe, true),
            leibH = haut(ruhe, false);
        if (kopfH && leibH) {
            m.hautMehrfach = 0;
            m.hautUeberschlag = 0;
            [kopfH, leibH].forEach(function (x) {
                var P = x.P,
                    I = x.I,
                    kanten = new Map(),
                    nor = [];
                for (var t = 0; t < I.length; t += 3) {
                    var a = ecke(P, I[t]);
                    nor.push(_norm(_cross(_sub(ecke(P, I[t + 1]), a), _sub(ecke(P, I[t + 2]), a))));
                    for (var k = 0; k < 3; k++) {
                        var u = I[t + k],
                            v = I[t + ((k + 1) % 3)],
                            key = u < v ? u + ":" + v : v + ":" + u;
                        if (!kanten.has(key)) kanten.set(key, []);
                        kanten.get(key).push(t / 3);
                    }
                }
                kanten.forEach(function (ts) {
                    if (ts.length > 2) m.hautMehrfach++;
                    else if (ts.length === 2 && grad(nor[ts[0]], nor[ts[1]]) > 100) m.hautUeberschlag++;
                });
            });
        }
        // (3) DER BAUCH (nackt)
        var leib = haut(ohne, false);
        if (!leib) return m;
        var yH = ohne.lage("hip1")[1],
            yS = ohne.lage("arm1")[1],
            y0 = yH + 0.25 * (yS - yH),
            y1 = yH + 0.6 * (yS - yH),
            P = leib.P,
            I = leib.I;
        var drin = function (t) {
            for (var k = 0; k < 3; k++) {
                var q = ecke(P, I[t + k]);
                if (!(q[1] > y0 && q[1] < y1 && q[2] > 0.15 && Math.abs(q[0]) < 0.35)) return false;
            }
            return true;
        };
        var normale = function (t) {
            var a = ecke(P, I[t]);
            return _norm(_cross(_sub(ecke(P, I[t + 1]), a), _sub(ecke(P, I[t + 2]), a)));
        };
        var kanten = new Map(),
            n = 0,
            splitter = 0,
            knick = 0;
        for (var t = 0; t < I.length; t += 3) {
            if (!drin(t)) continue;
            n++;
            var spitz = Infinity;
            for (var k = 0; k < 3; k++) {
                var a = ecke(P, I[t + k]);
                spitz = Math.min(spitz, grad(_sub(ecke(P, I[t + ((k + 1) % 3)]), a), _sub(ecke(P, I[t + ((k + 2) % 3)]), a)));
                var u = I[t + k],
                    v = I[t + ((k + 1) % 3)],
                    key = u < v ? u + ":" + v : v + ":" + u;
                if (kanten.has(key)) knick = Math.max(knick, grad(normale(kanten.get(key)), normale(t)));
                else kanten.set(key, t);
            }
            if (spitz < 10) splitter++;
        }
        if (n) {
            m.bauchKnick = knick;
            m.bauchSplitter = splitter / n;
        }
        return m;
    }

    // DAS URTEIL DES KLEIDS (w28-leib-nah, gate:mensch-anatomie KLEID; die Bänder KLEID_SOLL): am Guss `g` des Ofens mit den Dials
    // `d` die Ränder seiner Stoffe aus der Haut, je Zone das Netz ihrer Farbe (`kleidZonen`). Gezählt werden nur Ringe, die die
    // MITTE des Leibs umlaufen (beidseits über 0,1 E — ein Ärmel, ein Hosenbein, ein Beinausschnitt tun es nicht), ab 12 Ecken:
    //   saumRing  = die Zahl solcher Ringe in der unteren Hälfte des Oberteils (1: der EINE Saum; 0: eine geschlossene Hülle ohne
    //               Rand — der Poncho bis w28-leib-nah — oder ein Rand, der als zwei Ringe um die Schenkel läuft: der Body)
    //   saumEben  = die Streuung der Höhe seiner Ecken (E; eine Linie, keine Grenze einer Haut-Region)
    //   saumY · saumUmfang = seine mittlere Höhe und sein Umfang im Grundriss (E; Leser: die Tracht-Verhältnisse der Linse —
    //               der Poncho fällt tiefer und weiter als das Hemd, er ist kein zweiter Pullover)
    //   bundEben  = die Streuung der Höhe des oberen Rands der Hose (ihr höchster Ring um die Mitte)
    // Die Tracht-Verhältnisse (die Linse, aus zwei Güssen): ponchoTiefer = Saum des Hemds minus Saum des Ponchos (E) ·
    // ponchoWeiter = Umfang seines Saums durch den des Hemds (gemessen 1,38; ohne Weite 1,05) · ponchoMengeWeiter = die Tiefe des
    // Mengen-Leibs (Stufe 2, Brust zu Rücken) im Poncho durch die im Hemd (1,12; ohne Weite 1,01).
    // DER SCHUH (mit dem Guss `nackt` desselben Leibs ohne Schuh; am Fuß des Gelenks ankle1, im Raum des Gusses in Ruhe): schuhLage
    // = die halbe Mehr-Breite des Schuhs über der Fuß-Haut (E — seine Dicke: der Schuh ist der Guss des Fußes, um sie gehoben;
    // gemessen 0,054 an der Dicke 0,05; die Voxel-Hülle vor w28-leib-nah war EIN Netz beider Füße am Gelenk mensch — an diesem
    // Maß nicht messbar) · schuhSohle = seine Unterkante minus die des
    // bloßen Fußes (0: die Sohle liegt auf ihr, der Stand trägt beide gleich) · schuhSchaft = seine Oberkante minus die des
    // bloßen Fußes (die Linie des Schafts liegt unter dem Scheitel der Fessel; ohne Linie +0,06).
    // Was der Guss nicht trägt, ist NaN (nicht messbar = ROT).
    // prettier-ignore
    var KLEID_SOLL = Object.freeze({ saumRing: [1, 1], saumEben: [0, 0.06], bundEben: [0, 0.012], ponchoTiefer: [0.2, 1], ponchoWeiter: [1.2, 2], ponchoMengeWeiter: [1.06, 2],
        schuhLage: [0.03, 0.08], schuhSohle: [-0.015, 0.015], schuhSchaft: [-0.06, -0.01] });
    function kleidUrteil(g, d, nackt) {
        var m = { saumRing: NaN, saumEben: NaN, saumY: NaN, saumUmfang: NaN, bundEben: NaN };
        var L = gussNetze(g, false);
        if (nackt) {
            m.schuhLage = m.schuhSohle = m.schuhSchaft = NaN;
            var sz = kleidZonen(d).filter(function (z) { return z.sohle; })[0]; // prettier-ignore
            // der Kasten [x0, x1, y0, y1] des Netzes der Klasse k am Gelenk ankle1
            var kasten = function (netze, k) {
                var x = netze.filter(function (n) { return n.I && n.k === k && n.j === "ankle1"; })[0]; // prettier-ignore
                if (!x) return null;
                var b = [Infinity, -Infinity, Infinity, -Infinity];
                for (var i = 0; i < x.P.length; i += 3) (b[0] = Math.min(b[0], x.P[i])), (b[1] = Math.max(b[1], x.P[i])), (b[2] = Math.min(b[2], x.P[i + 1])), (b[3] = Math.max(b[3], x.P[i + 1])); // prettier-ignore
                return b;
            };
            var SK = sz && kasten(L, "stoff_" + (sz.hex >>> 0).toString(16)),
                FK = kasten(gussNetze(nackt, false), "haut");
            if (SK && FK) {
                m.schuhLage = 0.5 * (SK[1] - SK[0] - (FK[1] - FK[0]));
                m.schuhSohle = SK[2] - FK[2];
                m.schuhSchaft = SK[3] - FK[3];
            }
        }
        var ringe = function (z) {
            var x = L.filter(function (n) {
                return n.I && n.k === "stoff_" + (z.hex >>> 0).toString(16);
            })[0];
            if (!x) return null;
            var y0 = Infinity,
                y1 = -Infinity;
            for (var i = 1; i < x.P.length; i += 3) (y0 = Math.min(y0, x.P[i])), (y1 = Math.max(y1, x.P[i]));
            return randRinge(x.I)
                .map(function (r) {
                    var s = 0, q = 0, x0 = Infinity, x1 = -Infinity, u = 0; // prettier-ignore
                    r.forEach(function (a, k) {
                        var b = r[(k + 1) % r.length],
                            y = x.P[3 * a + 1];
                        s += y;
                        q += y * y;
                        x0 = Math.min(x0, x.P[3 * a]);
                        x1 = Math.max(x1, x.P[3 * a]);
                        u += Math.hypot(x.P[3 * b] - x.P[3 * a], x.P[3 * b + 2] - x.P[3 * a + 2]);
                    });
                    var y = s / r.length;
                    return { n: r.length, y: y, sigma: Math.sqrt(Math.max(0, q / r.length - y * y)), mitte: x0 < -0.1 && x1 > 0.1, umfang: u, unten: y < 0.5 * (y0 + y1) };
                })
                .filter(function (r) {
                    return r.n >= 12 && r.mitte;
                });
        };
        kleidZonen(d).forEach(function (z) {
            var R = (z.saum || z.bund) && ringe(z);
            if (!R) return;
            if (z.saum) {
                var S = R.filter(function (r) {
                    return r.unten;
                });
                m.saumRing = S.length;
                if (S.length) {
                    m.saumEben = Math.max.apply(null, S.map(function (r) { return r.sigma; })); // prettier-ignore
                    m.saumY = S[0].y;
                    m.saumUmfang = S[0].umfang;
                }
            } else if (R.length)
                m.bundEben = R.reduce(function (a, r) {
                    return r.y > a.y ? r : a;
                }).sigma;
        });
        return m;
    }

    // DER KANON DES LEIBS IM GUSS (w28-leib-kanon, die Bänder LEIB_SOLL.kanon): am Guss `g` (Ofen L0, nackt, Ruhe) die Umrisse von vorn
    // (x, y) und von der Seite (z, y) als Raster (1 Bildpunkt = H / 500, H = Sohle bis Scheitel ohne Haar), je Bildpunkt die Klasse
    // seines Dreiecks — 1 Rumpf (Leib, Hals, Kopf, Stoff am Rumpf), 2 Arm, 3 Bein, 4 Hand (das Gelenk des stärksten Gewichts
    // jeder Ecke) —, und aus ihnen die Maße als Anteil von H: schulterHoehe = Oberkante des Umrisses 0,11 H neben der Mitte (das
    // Akromion) · breiteAkromion = die Breite zwischen den Ecken der Schulter (`ecke`) · breiteDeltoid = die größte Breite über die Arme bis zur Schulter ab
    // 0,72 H (ohne Hände) · brustT = die Tiefe des Rumpfs auf der Höhe der Brustwarze (0,72 H, labProportionen nippleY) · brustB
    // und tailleB = die Breite des Rumpfs (der Lauf um die Mitte) dort und die kleinste in 0,56–0,66 H — wie ANSUR sie misst, mit
    // vom Leib gelösten Armen: am Guss `gFrei` (derselbe Leib, die Arme gespreizt), sonst an `g` · huefteB = die größte Breite
    // ohne Arme in 0,45–0,56 H · schritt = die Höhe, ab der die Mitte von unten gefüllt ist · halsB / halsT auf 0,85 H ·
    // armLaenge = Schulter-Gelenk bis Handgelenk. Rückgabe { m, front, seite } (Raster { w, h, px } für das Bild der Linse).
    function leibKanon(g, gFrei) {
        var klasse = function (n) {
            return /^hand/.test(n) ? 4 : /^(arm|elbow)/.test(n) ? 2 : /^(hip|knee|ankle)/.test(n) ? 3 : 1;
        };
        // die Dreiecke eines Gusses im Raum des Leibs, je mit seiner Klasse
        var netz = function (g) {
        var L = gussNetze(g, false),
            sj = g.userData.__skelett.skinJoints,
            T = [],
            y0 = Infinity,
            y1 = -Infinity;
        L.forEach(function (x) {
            if (!x.I || /^(hair|eye|iris|pupil|cornea)$/.test(x.k)) return;
            var a = x.o.geometry.attributes,
                kl = function (i) {
                    if (!a.skinIndex) return klasse(x.j);
                    for (var k = 0, b = -1, bk = 0; k < 4; k++) if (a.skinWeight.getComponent(i, k) > b) (b = a.skinWeight.getComponent(i, k)), (bk = a.skinIndex.getComponent(i, k));
                    return klasse(sj[bk]);
                };
            for (var t = 0; t < x.I.length; t += 3) {
                var e = [x.I[t], x.I[t + 1], x.I[t + 2]],
                    k = e.map(kl);
                T.push({ p: e.map(function (i) { return [x.P[3 * i], x.P[3 * i + 1], x.P[3 * i + 2]]; }), k: k[0] === k[2] ? k[0] : k[1] }); // prettier-ignore
                for (var j = 0; j < 3; j++) (y0 =Math.min(y0, x.P[3 * e[j] + 1])), (y1 = Math.max(y1, x.P[3 * e[j] + 1])); // prettier-ignore
            }
        });
            return { L: L, T: T, y0: y0, H: y1 - y0 };
        };
        var N = netz(g),
            L = N.L,
            y0 = N.y0,
            H = N.H,
            n = 500;
        // das Raster einer Achse (0 vorn: x, 2 seitlich: z): Mitte bei w/2, Sohle in der untersten Zeile
        var raster = function (N, ax) {
            var w = 300,
                s = n / N.H,
                px = new Uint8Array(w * n);
            N.T.forEach(function (d) {
                var q = d.p.map(function (p) {
                    return [w / 2 + p[ax] * s, (p[1] - N.y0) * s];
                });
                var den = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
                if (!den) return;
                for (var r = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]))); r <= Math.min(n - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1]))); r++) // prettier-ignore
                    for (var c = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]))); c <= Math.min(w - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0]))); c++) { // prettier-ignore
                        var u = ((q[1][0] - c - 0.5) * (q[2][1] - r - 0.5) - (q[1][1] - r - 0.5) * (q[2][0] - c - 0.5)) / den,
                            v = ((q[2][0] - c - 0.5) * (q[0][1] - r - 0.5) - (q[2][1] - r - 0.5) * (q[0][0] - c - 0.5)) / den;
                        if (u >= 0 && v >= 0 && u + v <= 1 && (!px[r * w + c] || d.k === 1)) px[r * w + c] = d.k;
                    }
            });
            return { w: w, h: n, px: px };
        };
        var F = raster(N, 0),
            S = raster(N, 2),
            R = gFrei ? raster(netz(gFrei), 0) : F,
            zeile = function (R, yH, nur) {
                var r = Math.round(yH * n),
                    a = Infinity,
                    b = -Infinity;
                for (var c = 0; c < R.w; c++) if (nur(R.px[r * R.w + c])) (a = Math.min(a, c)), (b = Math.max(b, c));
                return b >= a ? (b - a + 1) / n : 0;
            },
            // die Breite des Laufs um die Mitte (der Rumpf zwischen den Armen)
            mitte = function (R, yH, nur) {
                var r = Math.round(yH * n),
                    a = R.w / 2,
                    b = R.w / 2;
                if (!nur(R.px[r * R.w + a])) return 0;
                while (a > 0 && nur(R.px[r * R.w + a - 1])) a--;
                while (b < R.w - 1 && nur(R.px[r * R.w + b + 1])) b++;
                return (b - a + 1) / n;
            },
            rumpf = function (k) {
                return k === 1;
            },
            ohneHand = function (k) {
                return k && k !== 4;
            },
            ohneArm = function (k) {
                return k === 1 || k === 3;
            },
            spanne = function (a, b, f, wahl) {
                for (var yH = a, best = null; yH <= b; yH += 1 / n) {
                    var x = f(yH);
                    if (best === null || wahl(x, best.x)) best = { yH: yH, x: x };
                }
                return best;
            };
        var oben = function (c) {
            for (var r = n - 1; r > 0; r--) if (ohneHand(F.px[r * F.w + c])) return r / n;
            return NaN;
        };
        var schulterHoehe = (oben(Math.round(F.w / 2 - 0.11 * n)) + oben(Math.round(F.w / 2 + 0.11 * n))) / 2;
        // die Ecke der Schulter: so weit hinaus trägt ihre Oberkante, ohne mehr als 0,01 H unter das Akromion zu fallen
        var ecke = function (sd) {
            for (var c = Math.round(F.w / 2 + sd * 0.11 * n); c > 0 && c < F.w - 1 && oben(c + sd) >= schulterHoehe - 0.01; c += sd);
            return c;
        };
        var brust = { yH: 0.72, x: zeile(S, 0.72, rumpf) };
        var schritt = NaN;
        for (var r = Math.round(0.3 * n); r < 0.6 * n; r++)
            if (ohneArm(F.px[r * F.w + F.w / 2])) {
                schritt = r / n;
                break;
            }
        var lage = function (j) {
            return (L.lage(j)[1] - y0) / H;
        };
        var gl = function (j) {
            return L.lage(j);
        };
        return {
            m: {
                schulterHoehe: schulterHoehe,
                breiteAkromion: (ecke(1) - ecke(-1) + 1) / n,
                breiteDeltoid: spanne(0.72, schulterHoehe, function (yH) { return zeile(F, yH, ohneHand); }, function (a, b) { return a > b; }).x, // prettier-ignore
                brustT: brust.x,
                brustB: mitte(R, brust.yH, rumpf),
                tailleB: spanne(0.56, 0.66, function (yH) { return mitte(R, yH, rumpf); }, function (a, b) { return a < b; }).x, // prettier-ignore
                huefteB: spanne(0.45, 0.56, function (yH) { return zeile(F, yH, ohneArm); }, function (a, b) { return a > b; }).x, // prettier-ignore
                schritt: schritt,
                halsB: mitte(F, 0.85, rumpf),
                halsT: mitte(S, 0.85, rumpf),
                schulterGelenk: lage("arm1"),
                armLaenge: _len(_sub(gl("hand1"), gl("arm1"))) / H,
            },
            front: F,
            seite: S,
        };
    }

    // DIE GESTALT ALS DATEN-GESETZ (w28-leib-kanon, Samen-Entscheid 12.11.: „Relief als Funktion in Glied-Koordinaten") — der Guss
    // trägt die Topologie, die FORM ist diese Liste: je Glied (Oberarm, Unterarm, Oberschenkel, Unterschenkel) ein Rundkegel mit
    // Bauch-Profil (`profil`: Stützstellen [s, Radius cm], s = 0 am oberen Gelenk, 1 am unteren) und die Anatomie als LAPPEN mit
    // Vorzeichen (`lappen`: [Glied, s, θ Grad, Breite s, Breite θ, Amplitude cm, Name] — ein Tal ist ein negativer Lappen; θ am
    // Glied 0 vorn · 90 außen · 180 hinten · −90 innen, am Rumpf 0 vorn · 180 hinten, beide Seiten gespiegelt, s am Rumpf 0 am
    // Hüft-Gelenk, 1 am Kopf-Gelenk). EINE Quelle für jede Stufe: der Ofen ruft `leibRelief` nach dem Guss jeder Hülle (Haut, Stoff
    // aus der Haut, der Leib der Menge). Bis hier trug eine Kette von Kugeln unter einer überall gleichen Haut-Dicke die Form: der
    // Oberarm maß 50,7 cm, das Knie 52,2, der Knöchel 38,5 (Verjüngung Arm 2,78 · Schenkel 1,14 · Wade 1,35), und ein feineres
    // Raster (8,6-mal die Dreiecke) schärfte nur die Kugeln. `regler`: wie die Dials die Liste skalieren — `muskel` der Anteil des
    // Muskel-Maßes (labMorph armM, legM gegen den Start) am Radius, die Muskel-Lappen im Quadrat; `fett` je Einheit Fett über dem
    // Start am Radius, `tal` wie schnell Fett die Täler und Knochenpunkte füllt (dünn über Knochenpunkten heißt: sie stehen am
    // schlanken Leib und schwinden am beleibten). QUELLE UNGEPRÜFT: Radien und Amplituden sind Richtwerte aus dem Gedächtnis
    // (ANSUR-II-nah: Oberarm 32 cm, Handgelenk 17,6, Oberschenkel 62,5 an der Gesäßfalte, Knie 39, Wade 39, Knöchel 22,5).
    // prettier-ignore
    var LEIB_RELIEF = Object.freeze({
        profil: Object.freeze({
            oberarm: [[0, 5.8], [0.18, 5.6], [0.32, 5.1], [0.5, 4.8], [0.8, 4.15], [1, 4.1]],
            unterarm: [[0, 4.1], [0.2, 4.5], [0.45, 4.0], [0.75, 3.1], [0.95, 2.75], [1, 2.75]],
            oberschenkel: [[0, 10.2], [0.25, 9.9], [0.5, 8.6], [0.8, 6.7], [1, 6.1]],
            unterschenkel: [[0, 6.1], [0.12, 5.6], [0.28, 5.9], [0.5, 5.0], [0.75, 3.9], [0.93, 3.45], [1, 3.5]],
            // DER RUMPF IST EIN PROFIL (Nummer 4): je Höhe s (0 am Hüft-Gelenk, 1 am Kopf-Gelenk) EIN Querschnitt um die Achse der
            // Gelenke — [halbe Breite, Tiefe vorn, Tiefe hinten (cm), kantig 0…1]: der Schnitt ist vorn und hinten je eine halbe
            // Ellipse (kantig 0) bis Super-Ellipse der Ordnung 4 (kantig 1; nur Wurzeln, keine Transzendente) — der Brustkorb ist
            // ein Kasten mit runden Ecken, das Ei wird oben schmal; die Taille eine Ellipse. `mann` und `frau` an den Start-Dials
            // (das Geschlecht mischt), `fett` und `muskel` je Schnitt der Zuwachs von Breite, Tiefe vorn, Tiefe hinten je Einheit
            // Fett über dem Start bzw. je Anteil Muskel über dem Start. ÜBER DER ACHSEL IST DER SCHNITT DAS EI DES BRUSTKORBS
            // (Nummer 4b: es wird zur Hals-Wurzel schmal; Schlüsselbein, Trapez-Hang und Delta-Kappe trägt die Schulter, `schulter` unten —
            // bis dahin war der Schnitt dort von Gelenk zu Gelenk breit, `amGelenk`).
            // Die Schnitte: Schritt · Gesäß · Rollhügel (Hüft-Gelenk) · Darmbein-Stachel · Beckenkamm · Taille · Rippenbogen ·
            // Brust (0,72 H) · Achsel · Achsel-Dach · Schulter-Gelenk · Akromion · Trapez-Hang · Hals-Wurzel. Bis hier war der Rumpf
            // die Vereinigung von 40 Kugeln (ribcage, chest, pec, lat, trap, upperBack, waist, abs, oblique, pelvis, glute, breast …
            // mit dreizehn Formeln des Statur-Gesetzes und der Stauchung `_kanonAuf`): Hüfte 17,6 · Delle 16,0 · Wulst 17,7 in
            // Rippenhöhe · Brust 14,8 cm halbe Breite — eine Vase. QUELLE UNGEPRÜFT (Richtwerte aus dem Gedächtnis, ANSUR-II-nah).
            rumpf: Object.freeze({
                s: [-0.2, -0.1, 0, 0.1, 0.19, 0.28, 0.38, 0.52, 0.63, 0.72, 0.775, 0.807, 0.83, 0.85, 0.865],
                mann: [[17.2, 9.6, 10.6, 0.3], [17.4, 9.2, 12, 0.35], [17.2, 9.4, 11.4, 0.3], [16.5, 10.2, 9.6, 0.22], [15.9, 10.5, 8.8, 0.18], [15.6, 10.3, 8.6, 0.18], [15.3, 11, 9.4, 0.3], [15.2, 12.8, 11.2, 0.45], [16.2, 13, 11.8, 0.5], [13.8, 11.4, 11.6, 0.5], [12, 9.8, 11, 0.3], [10.6, 7.6, 9.8, 0.2], [9, 5.2, 9, 0.15], [7.4, 4.6, 7.4, 0.1], [6, 4.4, 6.3, 0]],
                frau: [[17.8, 9.4, 11.4, 0.3], [18.2, 9.2, 12.8, 0.35], [18, 9.4, 12, 0.3], [17, 10, 9.8, 0.22], [15.8, 10, 8.6, 0.18], [15.2, 9.6, 8.4, 0.18], [14.9, 10.2, 9, 0.3], [15, 11, 10.6, 0.42], [15.2, 11.4, 11, 0.45], [13, 10.4, 10.8, 0.45], [11.2, 8.9, 10.2, 0.3], [9.9, 7, 9.2, 0.2], [8.5, 4.8, 8.4, 0.15], [6.9, 4.2, 6.8, 0.1], [5.4, 4, 5.7, 0]],
                fett: [[0.22, 0.12, 0.25], [0.25, 0.15, 0.3], [0.3, 0.3, 0.3], [0.42, 0.7, 0.35], [0.5, 1, 0.4], [0.5, 0.95, 0.4], [0.42, 0.7, 0.35], [0.32, 0.38, 0.25], [0.22, 0.25, 0.22], [0.15, 0.18, 0.18], [0.08, 0.1, 0.15], [0.05, 0.08, 0.15], [0.1, 0.1, 0.2], [0.18, 0.15, 0.22], [0.22, 0.2, 0.25]],
                muskel: [[0.05, 0, 0.12], [0.05, 0, 0.12], [0.05, 0, 0.1], [0, 0, 0.05], [0, 0, 0.05], [0, 0, 0.05], [0.05, 0.05, 0.08], [0.15, 0.2, 0.15], [0.25, 0.2, 0.2], [0.2, 0.15, 0.2], [0.1, 0.1, 0.15], [0.08, 0.1, 0.15], [0.2, 0.1, 0.25], [0.2, 0.1, 0.2], [0.15, 0.1, 0.15]],
            }),
            // DIE SCHULTER IST DER ANFANG DES ARMS (Nummer 4b): EINE Schnitt-Familie längs einer geknickten Achse — von der `wurzel`
            // im Trapez ([Anteil des Abstands Mitte–Schulter-Gelenk quer, s des Rumpfs]) zur `kehre` (ein Punkt der Achse des Oberarms,
            // s des Oberarms: der Kopf des Oberarmknochens sitzt UNTER dem Dach der Schulter), um sie als Fächer nach außen, dann die
            // Achse des Oberarms hinab bis `ende` (dort ist der Schnitt der Kreis des Oberarms). Je Stützstelle τ (−1 Wurzel · 0 Kehre,
            // Dach-Seite · 1 Kehre, Arm-Seite · 2 Ende) der Schnitt quer zur Achse als vier Halbmesser cm: außen (auf dem Hang nach
            // oben, um die Kehre gedreht, am Arm zur Seite), vorn, hinten, innen (zur Achsel) — Viertel-Ellipsen. Schlüsselbein,
            // Trapez-Hang, Delta-Kappe und der Ansatz von Brustmuskel und Latissimus sind EIN Profil: seine Oberkante ist EINE
            // Kurve, sie kennt keine Ecke. Bis hier trug der waagrechte Schnitt des Rumpfs die Schulter (`amGelenk`: von Gelenk zu
            // Gelenk breit, eine Platte auf dem Brustkorb), der Arm begann am Gelenk als Röhre unter ihrem Ende, die Kappe war eine
            // Kuppel um einen Punkt der Röhre; 318 von 801 Ecken der Zone stellte kein Schnitt (Band `seite`, das Dach, die Naht der
            // Gewichte): Stange mit Ecke (Wendung 60° auf 2,5 cm), Höcker mit Kerbe (15 mm). QUELLE UNGEPRÜFT (Richtwerte).
            // DIE KAPPE IST EIN KREIS (Nummer 4c): der Halbmesser `außen` von τ 0 bis 1,5 ist der Strahl von der Kehre bis an EINEN
            // Kreis (Mann: 9,5 cm, Mitte 2 cm innen und 4,5 cm unter der Kehre), der den Hang tangential fortsetzt — die Oberkante
            // rundet vom Akromion gleichmäßig hinab, die größte Breite (der Delta-Muskel) liegt UNTER ihm. Bis hier wuchs der
            // Halbmesser über dem Fächer 4,6 · 6,0 · 7,8 cm zur Seite: eine Spirale, oben flach, die Breite schon auf der Höhe des Dachs
            // (breiteAkromion 0,268 > 0,256, Frau 0,252 > 0,2419); eine Wölbung allein an τ 0,75 brach als Ecke ein (51,6°).
            // Der Unterschied der Geschlechter liegt in der Kappe (Mann 6,8 · 7,9, Frau 5,6 · 6,8 cm an τ 1 · 1,5: breiteDeltoid 0,290 ·
            // 0,260, Kanon 0,29 · 0,276) — gleich weit gerundet trugen zwei Bewohner mit gender 0,68 · 0,99 dieselbe Gestalt (0,88 px).
            schulter: Object.freeze({
                wurzel: Object.freeze([0.35, 0.8]), kehre: 0.17, ende: ARM_RUHE.naht, weichCm: 1.2,
                tau: [-1, -0.5, 0, 0.5, 1, 1.5],
                mann: [[3.6, 4.6, 6.4, 6], [4, 5.2, 6.6, 6.5], [4.6, 5.8, 6.6, 6.5], [5.1, 6.4, 6.6, 6], [6.8, 6.6, 6.4, 5.7], [7.9, 6, 5.8, 5.4]],
                frau: [[3.3, 4.2, 5.9, 5.6], [3.7, 4.8, 6.1, 6], [4.3, 5.3, 6.1, 6], [4.7, 5.8, 6.1, 5.6], [5.6, 6, 5.9, 5.4], [6.8, 5.5, 5.4, 5.1]],
            }),
        }),
        lappen: Object.freeze([
            ["oberarm", 0.4, 80, 0.05, 30, -0.35, "Delta-Bizeps-Furche"],
            ["oberarm", 0.48, 10, 0.2, 50, 0.5, "Bizeps"], ["oberarm", 0.42, 180, 0.22, 55, 0.45, "Trizeps"],
            ["oberarm", 1.0, 180, 0.06, 28, 0.5, "Ellbogen-Spitze"], ["oberarm", 1.0, 0, 0.06, 30, -0.3, "Ellenbeuge"],
            ["unterarm", 0.0, 180, 0.06, 28, 0.5, "Ellbogen-Spitze"], ["unterarm", 0.0, 0, 0.06, 30, -0.3, "Ellenbeuge"],
            ["unterarm", 0.15, 60, 0.15, 40, 0.4, "Oberarmspeichenmuskel"],
            ["unterarm", 0.95, 90, 0.08, 35, 0.35, "Handgelenk außen"], ["unterarm", 0.95, -90, 0.08, 35, 0.35, "Handgelenk innen"],
            ["unterarm", 0.95, 0, 0.08, 40, -0.3, "Handgelenk flach vorn"], ["unterarm", 0.95, 180, 0.08, 40, -0.3, "Handgelenk flach hinten"],
            // der Schenkel ist oben kein Kreis um seine Achse: quer schmaler (er endet außen an der Breite des Beckens, innen an der
            // Mitte), in der Tiefe voll — als Kreis von 9,9 cm stand er außen 1,5 cm über das Becken (ein Kugelgelenk im Bild)
            ["oberschenkel", 0.1, 90, 0.25, 45, -1.3, "Schenkel außen an der Hüfte"], ["oberschenkel", 0.1, -90, 0.25, 45, -1.0, "Schenkel innen am Schritt"],
            ["oberschenkel", 0.45, 10, 0.25, 50, 0.5, "Quadrizeps"], ["oberschenkel", 0.83, -50, 0.07, 28, 0.6, "Vastus medialis"],
            ["oberschenkel", 0.6, 70, 0.2, 35, 0.3, "Vastus lateralis"], ["oberschenkel", 0.45, 180, 0.25, 50, 0.4, "Beinbeuger"],
            ["oberschenkel", 0.2, -90, 0.15, 40, 0.5, "Adduktoren"], ["oberschenkel", 0.98, 0, 0.05, 26, 0.6, "Kniescheibe"],
            ["oberschenkel", 1.0, 180, 0.06, 30, -0.6, "Kniekehle"], ["oberschenkel", 0.9, 0, 0.04, 30, -0.25, "über der Kniescheibe"],
            ["unterschenkel", 0.0, 0, 0.05, 26, 0.6, "Kniescheibe"], ["unterschenkel", 0.0, 180, 0.06, 30, -0.6, "Kniekehle"],
            ["unterschenkel", 0.1, 0, 0.04, 20, 0.3, "Schienbein-Höcker"], ["unterschenkel", 0.27, 180, 0.15, 55, 1.0, "Wade"],
            ["unterschenkel", 0.3, -120, 0.1, 30, 0.3, "Wade innen"], ["unterschenkel", 0.5, 0, 0.3, 25, -0.3, "Schienbein-Kante"],
            ["unterschenkel", 0.88, 180, 0.1, 18, 0.3, "Achillessehne"], ["unterschenkel", 0.9, 130, 0.07, 20, -0.3, "Grube außen"],
            ["unterschenkel", 0.9, -130, 0.07, 20, -0.3, "Grube innen"], ["unterschenkel", 0.97, 90, 0.03, 22, 0.45, "Außenknöchel"],
            ["unterschenkel", 0.96, -90, 0.03, 22, 0.5, "Innenknöchel"],
            // der Rumpf: die Lappen wölben den Schnitt (an der Wand längs des Strahls von der Achse); ein achtes und neuntes Feld
            // wiegen den Lappen an der Frau und am Mann (ohne Wort 1 · 1) — die Brust der Frau, der Brustmuskel des Mannes
            ["rumpf", 0.6, 34, 0.085, 25, 1.2, "Brustmuskel", 0.2, 1], ["rumpf", 0.655, 58, 0.05, 14, 0.9, "Brustmuskel zur Achsel", 0.2, 1],
            ["rumpf", 0.54, 40, 0.095, 25, 3.0, "Brust", 1, 0], ["rumpf", 0.5, 41, 0.055, 21, 2.0, "Brust unten", 1, 0],
            
            ["rumpf", 0.41, 0, 0.06, 13, -0.25, "Magengrube"], ["rumpf", 0.25, 14, 0.15, 12, 0.25, "gerader Bauchmuskel"],
            ["rumpf", 0.25, 88, 0.06, 25, -0.4, "Flanke"], ["rumpf", 0.22, 165, 0.2, 8, 0.7, "Rückenstrecker"],
            ["rumpf", 0.68, 142, 0.09, 15, 1.1, "Schulterblatt"], ["rumpf", 0.57, 155, 0.04, 10, 0.6, "Schulterblatt-Winkel"],
            // (leib-ruhe 20: 0,5 → 0,55 — der Trapez steigt hinten zum schmaleren Hals; bei 0,5 überschlug sich links über dem
            // Schulterblatt EINE Kante der Haut, x −0,1 · y 4,89 E, LEIB_SOLL hautUeberschlag 1; 0,55–0,6 tragen 0, 0,65 trägt 3)
            ["rumpf", 0.835, 150, 0.04, 28, 0.55, "Trapez zum Hals"],
            ["rumpf", 0.87, 180, 0.03, 10, 0.4, "siebter Halswirbel"], ["rumpf", 0.08, 165, 0.035, 8, -0.4, "Kreuzbein-Grübchen"],
            ["rumpf", -0.06, 150, 0.09, 24, 1.2, "Gesäß"],
            ["rumpf", -0.1, 180, 0.08, 6, -1.0, "Gesäß-Spalte"], ["rumpf", -0.03, 90, 0.05, 20, -0.3, "Hüft-Delle"],
        ]),
        // DIE GRATE UND RINNEN DES RUMPFS (Nummer 4): eine Linie auf der Fläche liest im Streiflicht, ein runder Lappen nicht —
        // [Name, die Punkte der Linie als [s, θ Grad] auf dem Schnitt — oder, auf dem Dach der Schulter, das kein Schnitt trägt, als
        // [Anteil des Abstands Mitte–Schulter-Gelenk quer, s, Tiefe cm] — (beide Seiten gespiegelt), Breite cm, Amplitude cm, Gewicht an
        // der Frau, am Mann]: die Ecke wandert längs ihrer Normale um Amplitude · exp(−(Abstand ÷ Breite)²). Das Schlüsselbein
        // vom Brustbein zum Akromion mit der Grube darüber, die Unterkante des Brustmuskels zur Achsel, die Rinne des Brustbeins,
        // der Rippenbogen, die Mittellinie des Bauchs, die Leiste, der Beckenkamm; hinten die Furche der Wirbel bis ins Kreuz, der
        // Innenrand und die Gräte des Schulterblatts, die Kante des Latissimus, die Falte unter dem Gesäß.
        grate: Object.freeze([
            ["Schlüsselbein", [[0.787, 14], [0.793, 48], [0.8, 76]], 2, 0.35, 0.8, 1],
            // (die Grube liegt AUF dem Dach: gemessen am Mann über dem Schulter-Gelenk, s 0,798 — bei x 0,32 · 0,7 des Gelenk-Abstands und
            // z 5 · 4,4 cm steht die Haut 2,5 · 0,15 cm darüber; seit die Schulter als Hang zum Akromion fällt, Nummer 4b, schwebte die
            // Linie bei s 0,868 · 0,85 zwei bis vier cm über der Haut und grub nur hinten am Trapez)
            ["Schlüsselbein-Grube", [[0.32, 0.839, 5], [0.7, 0.8, 4.4]], 1.8, -0.8, 1, 1],
            ["Brustmuskel-Unterkante", [[0.5, 7], [0.485, 28], [0.53, 52], [0.62, 68]], 2.4, -0.7, 0.1, 1],
            ["Brustbein-Rinne", [[0.5, 0], [0.74, 0]], 1.6, -0.8, 0.6, 1],
            ["Rippenbogen", [[0.47, 5], [0.4, 26], [0.33, 52]], 2.2, 0.35, 0.8, 1],
            ["Bauch-Mittellinie", [[0.44, 0], [0.1, 0]], 2, -0.25, 0.8, 1],
            ["Bauch-Seitenlinie", [[0.42, 30], [0.12, 24]], 2, -0.2, 0.5, 1],
            ["Leiste", [[0.1, 62], [-0.05, 22]], 2, -0.3, 1, 1],
            ["Beckenkamm", [[0.17, 52], [0.19, 88], [0.17, 126]], 1.8, 0.5, 1, 1],
            ["Wirbel-Furche", [[0.82, 180], [0.03, 180]], 1.7, -1.1, 1, 1],
            ["Schulterblatt-Innenrand", [[0.74, 162], [0.59, 159]], 1.6, 0.6, 0.8, 1],
            ["Schulterblatt-Gräte", [[0.75, 156], [0.775, 122]], 1.6, 0.5, 0.8, 1],
            ["Latissimus-Kante", [[0.62, 104], [0.38, 128], [0.22, 150]], 2, 0.7, 0.5, 1],
            ["Gesäßfalte", [[-0.17, 172], [-0.185, 140], [-0.16, 110]], 1.5, -0.9, 1, 1],
        ]),
        glieder: Object.freeze([["oberarm", "arm", "elbow", ["arm"]], ["unterarm", "elbow", "hand", ["elbow", "hand"]], ["oberschenkel", "hip", "knee", ["hip"]], ["unterschenkel", "knee", "ankle", ["knee", "ankle"]]]),
        // (Die Delta-Kappe ist seit Nummer 4b der Fächer der Schulter, `profil.schulter` — die Kuppel um einen Punkt der Röhre,
        // `kuppelS` · `kuppelHochCm` · `kappeMaxCm`, und das Band `seite` fielen; `armAb`: über diesem Band von s des Oberarms weicht
        // die Flanke dem Arm — bis an die Kehre der Schulter, darüber ist die Achsel ihr Schnitt.) `spaltCm`: so nah tritt ein Bein an die Mitte (die Schenkel liegen aneinander, nie
        // ineinander), `hoeheCm` die Körperhöhe, an der die cm der Liste gelten. Der Rumpf: `fettHager` der Anteil, mit dem ein Leib
        // UNTER dem Start-Fett schmaler wird (das Skelett bleibt), `rumpfMuskel` der Anteil des Muskels an seinen Lappen, `wand` das
        // Band des Strahl-Anteils der Normale, in dem eine Ecke auf den Schnitt tritt (nur die fast waagrechte Fläche tritt nicht: auf ihr würfe ein Millimeter Höhe die Ecke um Zentimeter quer; ein Hang von 17° ist Wand — das Dach der Schulter und der Boden des
        // Schritts sind keine Wand: dort wirken die Lappen längs der Normale), `band` das Band (cm) des Abstands der Ecke zur Achse um den Strahl ihres Schnitts,
        // in dem sie seine Wand IST (darunter der Hals vor dem Hang, darüber die Kappe des Arms neben dem Dach), `rumpfBis` das Band von s, über dem der Hals beginnt.
        regler: Object.freeze({ muskel: 0.35, fett: 0.25, tal: 1.2, dachBis: Object.freeze([0.84, 0.875]), armSpaltCm: 0.8, armAb: Object.freeze([0.1, 0.2]), halsAb: Object.freeze([0.795, 0.825]), spaltCm: 0.4, spaltWeichCm: 1.5, hoeheCm: 173.4, fettHager: 0.5, rumpfMuskel: 0.6, wand: Object.freeze([0.03, 0.18]), band: Object.freeze([-3, -1.8, 3, 5]), rumpfBis: Object.freeze([0.865, 0.9]) }),
        // DIE TRÄGER DES GUSSES (der Zwilling fiel): je Glied eine Kette runder Formen AUS DEM PROFIL — `n` Glieder der Kette,
        // jedes mit dem Radius des Profils an seiner Mitte, längs der Achse um `lappt` über seine Teilung hinaus (die Kette
        // schließt sich zum Rundkegel). `bauMensch` gießt sie, `morphAuf` stellt sie je Leib auf denselben Radius, den der Leser
        // nach dem Guss schreibt (`_reliefMass`) — die Ruhe der Arme und die Anlage (`_armRuhe`, `armAnlage`) messen an ihnen.
        // Bis hier trugen Bizeps, Trizeps, Quadrizeps, Wade … als eigene Kugeln mit eigenen Zahlen den Guss (Oberarm 53 cm
        // unter einer Haut von 32 cm): der Arm ruhte an einem Rumpf, den er nicht berührte.
        // `schritt`: über diesem Band von s blendet der Schenkel erst ein (darüber tragen Becken und Gesäß die Hüfte). DIE BEINE
        // BLEIBEN ZWEI: der Träger des Schenkels reicht samt Haut-Dicke und halber Verrundung des Gusses (MENSCH_GESTALT.leibHaut)
        // höchstens an die Mitte des Leibs (`_traegerRaum`) — das Profil des Schenkels (9,9 cm) ist breiter als sein Abstand zur
        // Mitte (8,6 cm): gegossen in voller Breite verschmolzen die Beine bis über das Knie zu EINEM Stamm, der Leser nach dem
        // Guss hebt die Haut auf das Profil und legt die Innenseiten aneinander (`spaltCm`).
        // `gelenk`: diese Glieder schließen an ihrem unteren Gelenk (Ellbogen, Knie, Knöchel) mit einer Kugel vom Radius des Profils —
        // die Kappen zweier Ketten ließen am Gelenk eine Kerbe (die Haut stand dort 2 cm über ihrem Träger, und die Anlage maß sie als Hülle).
        traeger: Object.freeze({ oberarm: 4, unterarm: 4, oberschenkel: 4, unterschenkel: 5, lappt: 1.5, schritt: Object.freeze([0.08, 0.28]), gelenk: Object.freeze(["oberarm", "oberschenkel", "unterschenkel"]),
            // DIE TRÄGER DES RUMPFS: zwischen je zwei Grenzen (s) eine runde Form aus dem Schnitt an ihrer Mitte (quer die halbe Breite,
            // in der Tiefe das Mittel von vorn und hinten, um ihren halben Unterschied versetzt), längs um `lappt` über ihre Teilung;
            // die ersten `becken` gehören der Wurzel (das Becken dreht nicht mit dem Rumpf; die Hose und die gemalten Shorts lesen sie)
            // DER GÜRTEL: je Seite `n` runde Formen längs des Hangs (ungedreht, `_guertelFormen`) vom Rand des Schnitts an der Hals-Wurzel (`hals`) zum Rand am
            // Akromion (`akromion`), `dickCm` dick unter der Linie, `ueberCm` über beide Enden, in der Tiefe `tief` des Schnitts (ein Grat, kein Brett) — eine Treppe gestapelter Schnitte ließ
            // den Hals über dem Hang frei stehen (der Leser hob ihn zum Kragen)
            rumpf: Object.freeze([-0.14, 0, 0.14, 0.28, 0.42, 0.56, 0.68, 0.83]), becken: 2, guertel: Object.freeze({ n: 3 }) }),
    });
    // Die Maße eines Leibs für die Liste (EINE Rechnung für den Leser nach dem Guss und für die Träger im Baum): `quer` die
    // Einheiten des Ecken-Raums je cm quer zur Körper-Achse, `kFett`, `kTal`, `kGlied` die Skalen der Regler, `radius(glied, s)`
    // der Radius des Glieds in cm — Muskel und Fett tragen den Bauch, das Gelenk (Ellbogen, Handgelenk, Knie, Knöchel) ist
    // Knochen: dort wächst es nicht mit dem Muskel und nur zu 0,4 mit dem Fett.
    function _reliefMass(dials) {
        var d = {}, k; // prettier-ignore
        for (k in START_PARAMS) d[k] = START_PARAMS[k];
        for (k in dials || {}) if (typeof dials[k] === "number" && isFinite(dials[k])) d[k] = dials[k];
        var M = labMorph(d), M0 = labMorph(START_PARAMS), R = LEIB_RELIEF.regler; // prettier-ignore
        var kFett = 1 + R.fett * (M.totalFat - M0.totalFat),
            kGlied = { arm: 1 + R.muskel * (M.armM / M0.armM - 1), bein: 1 + R.muskel * (M.legM / M0.legM - 1) };
        // die Schnitte des Rumpfs für diesen Leib: je Spalte (halbe Breite ohne den Anteil des Gelenks, Tiefe vorn, Tiefe hinten,
        // kantig) ihre Stützstellen — das Geschlecht mischt die Tafeln, Fett und Muskel weiten sie
        var PR = LEIB_RELIEF.profil.rumpf, dF = M.totalFat - M0.totalFat, dFr = dF < 0 ? dF * R.fettHager : dF, mu = M.effTone / M0.effTone - 1; // prettier-ignore
        var spalten = [0, 1, 2, 3].map(function (c) {
            return PR.s.map(function (s, i) {
                var v = PR.frau[i][c] + (PR.mann[i][c] - PR.frau[i][c]) * d.gender;
                return [s, c < 3 ? v * (1 + PR.fett[i][c] * dFr) * (1 + PR.muskel[i][c] * mu) : v];
            });
        });
        // die Schnitte der Schulter für diesen Leib: je Halbmesser seine Stützstellen über τ (das Geschlecht mischt, Muskel und Fett
        // des Arms weiten sie wie den Oberarm an `ende`, wo der letzte Schnitt der Kreis des Oberarms IST)
        var PS = LEIB_RELIEF.profil.schulter, armEnde = _reliefProfil(LEIB_RELIEF.profil.oberarm, PS.ende), kArm = kGlied.arm * kFett; // prettier-ignore
        var schulterSp = [0, 1, 2, 3].map(function (c) {
            return PS.tau.map(function (ta, i) {
                return [ta, (PS.frau[i][c] + (PS.mann[i][c] - PS.frau[i][c]) * d.gender) * kArm];
            }).concat([[2, armEnde * kArm]]);
        });
        return {
            d: d,
            quer: d.height / (leibMassstab() * 100 * M.charScale.x),
            // die Einheiten des Ecken-Raums je cm LÄNGS der Körper-Achse
            hoch: (d.height / (leibMassstab() * 100 * M.charScale.x)) * (M.charScale.x / M.charScale.y),
            kRumpf: 1 + R.rumpfMuskel * mu,
            // DER BAU (BAU_GESETZ, die Achse des Halses): die Schnitte des Rumpfs liegen in s der Strecke Hüft-Gelenk → Kopf-Gelenk ×
            // `rumpfL` (am Kanon 1: nichts geschieht) — der Brustkorb rückt mit der Schulter, darüber trägt der Hals
            rumpfL: labProportionen(dials).rumpfL || 1,
            fettPlus: 1 + 2 * R.fett * Math.max(0, dF),
            // der Schnitt des Rumpfs an s: [halbe Breite, Tiefe vorn, Tiefe hinten (cm), kantig]; `gx` der Abstand des
            // Schulter-Gelenks zur Mitte (cm)
            rumpf: function (s) {
                return [_reliefProfil(spalten[0], s), _reliefProfil(spalten[1], s), _reliefProfil(spalten[2], s), Math.max(0, Math.min(1, _reliefProfil(spalten[3], s)))];
            },
            // der Schnitt der Schulter an τ: [außen, vorn, hinten, innen] cm
            schulter: function (ta) {
                return [_reliefProfil(schulterSp[0], ta), _reliefProfil(schulterSp[1], ta), _reliefProfil(schulterSp[2], ta), _reliefProfil(schulterSp[3], ta)];
            },
            kFett: kFett,
            kTal: Math.max(0.15, Math.min(1.3, 1 - R.tal * (M.totalFat - M0.totalFat))),
            kGlied: kGlied,
            radius: function (glied, s) {
                var km = /arm$/.test(glied) ? kGlied.arm : kGlied.bein,
                    b = glied === "oberarm" ? _reliefStufe(0.1, 0.3, s) * (1 - _reliefStufe(0.75, 1, s)) : glied === "oberschenkel" ? 1 - _reliefStufe(0.75, 1, s) : _reliefStufe(0, 0.12, s) * (1 - _reliefStufe(0.6, 0.95, s));
                return _reliefProfil(LEIB_RELIEF.profil[glied], s) * (1 + (km - 1) * b) * (1 + (kFett - 1) * (0.4 + 0.6 * b));
            },
            // wie weit das Glied an s gilt (0 jenseits seines Anfangs): der Schenkel erst unter dem Schritt
            ein: function (glied, s) {
                var T = LEIB_RELIEF.traeger;
                return glied === "oberschenkel" ? _reliefStufe(T.schritt[0], T.schritt[1], s) : 1;
            },
        };
    }
    // Die Kette der Träger eines Glieds: je Glied der Kette sein Name im Baum (`<glied><a…><seite>`) und sein s
    function _reliefKette(glied, sd) {
        var n = LEIB_RELIEF.traeger[glied], out = []; // prettier-ignore
        // jedes Glied der Kette reicht um den halben Überstand über seine Teilung, nie über die Gelenke des Glieds hinaus (an
        // beiden Enden schließt es als Kappe im Gelenk — was jenseits liegt, Becken, Schulter, Hand und Fuß, trägt sich selbst)
        var ue = (LEIB_RELIEF.traeger.lappt - 1) / 2;
        for (var i = 0; i < n; i++) {
            var a = Math.max(0, (i - ue) / n), b = Math.min(1, (i + 1 + ue) / n); // prettier-ignore
            out.push({ name: glied + "abcdefgh".charAt(i) + (sd === 1 ? "1" : "-1"), s: (a + b) / 2, halb: (b - a) / 2 });
        }
        if (LEIB_RELIEF.traeger.gelenk.indexOf(glied) >= 0) out.push({ name: glied + "z" + (sd === 1 ? "1" : "-1"), s: 1, halb: 0 });
        return out;
    }
    // Die Kette der Träger des Rumpfs (LEIB_RELIEF.traeger.rumpf): je Form ihr Name im Baum (`rumpf<a…>`), die Mitte und die
    // halbe Höhe in s, und ob sie dem Becken gehört
    function _rumpfKette() {
        var T = LEIB_RELIEF.traeger, g = T.rumpf, ue = (T.lappt - 1) / 2, out = []; // prettier-ignore
        for (var i = 0; i + 1 < g.length; i++) {
            var a = Math.max(g[0], g[i] - ue * (g[i + 1] - g[i])), b = Math.min(g[g.length - 1], g[i + 1] + ue * (g[i + 1] - g[i])); // prettier-ignore
            out.push({ name: "rumpf" + "abcdefghijklmnop".charAt(i), s: (a + b) / 2, halb: (b - a) / 2, becken: i < T.becken });
        }
        return out;
    }
    // Die Formen des Gürtels (rechte Seite, Raum des Rumpf-Gelenks): `n` runde Formen längs des Hangs vom Rand am Akromion zum Rand an
    // der Hals-Wurzel, je mit Mitte und Halbachsen (quer, Dicke, Tiefe) — OHNE Drehung: eine gestreckte, geneigte Form kippte in
    // der Plattform-Probe des Ofens zwei Klassen am Kosinus ihrer Drehung (cos 273 > 271)
    function _guertelFormen(RM, gx, Lr, yJ, Lo) {
        var T = LEIB_RELIEF.traeger.guertel, PS = LEIB_RELIEF.profil.schulter, out = []; // prettier-ignore
        // (die Achse der Schulter von der Kehre zur Wurzel, im Raum des Rumpf-Gelenks; jede Form trägt den Schnitt ihres τ)
        var x1 = gx * RM.quer, y1 = yJ - PS.kehre * Lo, x0 = PS.wurzel[0] * gx * RM.quer, y0 = PS.wurzel[1] * Lr; // prettier-ignore
        for (var k = 0; k < T.n; k++) {
            var u = (k + 0.5) / T.n, Q = RM.schulter(-u); // prettier-ignore
            out.push({
                name: "guertel" + "abcdef".charAt(k),
                pos: [x1 + u * (x0 - x1), y1 + u * (y0 - y1), 0.5 * (Q[1] - Q[2]) * RM.quer],
                halb: [(LEIB_RELIEF.traeger.lappt * (x1 - x0)) / (2 * T.n), Q[0] * RM.quer, 0.5 * (Q[1] + Q[2]) * RM.quer],
            });
        }
        return out;
    }
    // DIE ACHSE DER SCHULTER einer Seite im Raum der Ecken (Leser: `leibRelief`): die Kehre K auf der Achse des Oberarms (Glied g:
    // A, u, L, el, ef), die Wurzel im Trapez; in der Ebene (el, −u) um K: d1 die Richtung Kehre → Wurzel, n1 ihre Normale nach außen
    // oben, w1 deren Winkel über el (der Fächer reicht von n1 bis el)
    function _schulterAchse(g, gxE, yH, yK) {
        var PS = LEIB_RELIEF.profil.schulter, K = _add(g.A, _mul(g.u, PS.kehre * g.L)); // prettier-ignore
        var W = [g.sd * PS.wurzel[0] * gxE, yH + PS.wurzel[1] * (yK - yH), K[2]], v = _sub(W, K), xi = _dot(v, g.el), eta = -_dot(v, g.u), L1 = Math.sqrt(xi * xi + eta * eta); // prettier-ignore
        return { g: g, K: K, L1: L1, d1: [xi / L1, eta / L1], n1: [eta / L1, -xi / L1], w1: Math.atan2(-xi, eta) };
    }
    // Der Schnitt der Schulter am Punkt p: { e (Abstand der Ecke ÜBER der Fläche der Schulter, Einheiten des Raums), r (die Richtung
    // quer zur Achse), tau, s (am Oberarm), gilt (0…1: jenseits der Wurzel und unter `ende` endet die Familie weich) } — der nächste
    // Punkt der Achse: auf dem Hang (Wurzel–Kehre), am Fächer um die Kehre oder am Oberarm; in der Achsel (zwischen Hang und Arm)
    // die Vereinigung beider als KEHLE (Nummer 4c, das Gesetz von `_kehleStrahl`: das glatte Minimum der Abstände, Halbmesser
    // `weichCm`, die Richtung im selben Anteil gemischt) — bis Nummer 4c nahm die Ecke die Fläche, über der sie tiefer lag: die Ecken
    // im Spalt zwischen Arm und Flanke sprangen je nach Seite auf den Hang (3 cm hinauf in die Achsel) oder blieben am Arm, und
    // die Haut faltete dazwischen zur Tasche (Knicke bis 179°)
    function _schulterAn(SA, RM, p, armLappen) {
        var PS = LEIB_RELIEF.profil.schulter, g = SA.g, v = _sub(p, SA.K), xi = _dot(v, g.el), eta = -_dot(v, g.u), ze = _dot(v, g.ef), best = null, k = PS.weichCm * RM.quer; // prettier-ignore
        var a = xi * SA.d1[0] + eta * SA.d1[1];
        var nimm = function (tau, o, richt, s, gilt) {
            var Q = RM.schulter(tau), A = (o >= 0 ? Q[0] : Q[3]) * RM.quer, D = (ze >= 0 ? Q[1] : Q[2]) * RM.quer, r = Math.sqrt(o * o + ze * ze) || 1e-9; // prettier-ignore
            var rho = r / Math.sqrt((o / A) * (o / A) + (ze / D) * (ze / D));
            if (s !== null && armLappen) rho += armLappen(s, (Math.atan2(o, ze) * 180) / Math.PI) * _reliefStufe(1, 1.4, tau) * RM.quer;
            var e = r - rho, neu = { e: e, r: _mul(_add(richt, _mul(g.ef, ze)), 1 / r), tau: tau, s: s, gilt: gilt }; // prettier-ignore
            if (!best) return void (best = neu);
            var h = Math.max(0, Math.min(1, 0.5 + (0.5 * (best.e - e)) / k)), m = function (x, y) { return x + (y - x) * h; }; // prettier-ignore
            best = { e: m(best.e, e) - k * h * (1 - h), r: _norm(_add(_mul(best.r, 1 - h), _mul(neu.r, h))), tau: m(best.tau, tau), s: h < 0.5 ? best.s : s, gilt: m(best.gilt, gilt) }; // prettier-ignore
        };
        if (a >= 0 && a < 1.25 * SA.L1) {
            var o1 = xi * SA.n1[0] + eta * SA.n1[1];
            // (der Hang endet an der Kehre: unter ihr trägt seine Innenseite — zur Achsel — keine Fläche, dort liegen Arm und Flanke;
            // unter der Höhe der Kehre ist der Hang kein Teil der Vereinigung. Bis Nummer 4c reichte der Schlauch des Hangs 6,5 cm unter
            // seine Achse in die Achsel, und die Ecken an der Innenseite des Arms sprangen 3 cm hinauf auf ihn: eine Tasche im Arm)
            if (eta >= 0) nimm(-a / SA.L1, o1, _add(_mul(g.el, o1 * SA.n1[0]), _mul(g.u, -o1 * SA.n1[1])), null, 1 - _reliefStufe(1, 1.25, a / SA.L1));
        }
        if (eta <= 0) {
            var s = PS.kehre - eta / g.L, tau = 1 + (s - PS.kehre) / (PS.ende - PS.kehre); // prettier-ignore
            // (am Ende ist der Schnitt der Schulter der Kreis des Oberarms: die Familie trägt bis dorthin und übergibt auf dem letzten
            // Zehntel — über 1,6 … 2 gemischt standen zwei Lagen der Ecke im Arm, die Tasche hing in ihn hinein)
            if (tau < 2) nimm(tau, xi, _mul(g.el, xi), s, 1 - _reliefStufe(1.9, 2, tau));
        }
        if (a < 0 && eta > 0) nimm(Math.max(0, Math.min(1, (SA.w1 - Math.atan2(eta, xi)) / SA.w1)), Math.sqrt(xi * xi + eta * eta), _add(_mul(g.el, xi), _mul(g.u, -eta)), null, 1);
        return best;
    }
    // Der Strahl des Schnitts Q = [halbe Breite, Tiefe vorn, Tiefe hinten, kantig] in die Richtung (sn quer ≥ 0, cs nach vorn) — cm
    // von der Achse bis zur Fläche: zwischen Ellipse und Super-Ellipse der Ordnung 4, nur Wurzeln (exakt gerundet auf jeder Plattform)
    function _rumpfStrahl(Q, sn, cs) {
        var a = sn / Q[0], b = cs / (cs >= 0 ? Q[1] : Q[2]), a2 = a * a, b2 = b * b; // prettier-ignore
        var r2 = 1 / Math.sqrt(a2 + b2), r4 = 1 / Math.sqrt(Math.sqrt(a2 * a2 + b2 * b2)); // prettier-ignore
        return r2 + Q[3] * (r4 - r2);
    }
    // DIE KEHLE (Nummer 4c, EIN Gesetz für den Übergang zweier Flächen): der Strahl (dx ≥ 0 quer, dz) von der Achse des Rumpfs
    // endet an der Fläche des Rumpfs (`rS`) oder, wo ein Kreis (Mitte cx, cz, Halbmesser ra — der Arm samt Spalt) vor ihr liegt,
    // an dessen Rand — die beiden gehen in EINER Kehle vom Halbmesser `k` ineinander über (das glatte Maximum der Abstände,
    // k·h·(1−h)): die Flanke läuft tangential in die Rinne neben dem Arm. Hart geschnitten trafen sich Fläche und Kreis im
    // Winkel (eine Kante vorn und hinten längs der Achsel). Antwort: die Länge des Strahls (≤ rS). Nur Wurzeln, Halbierung.
    function _kehleStrahl(rS, dx, dz, cx, cz, ra, k) {
        var f = function (t) {
            var a = t - rS, ex = t * dx - cx, ez = t * dz - cz, b = ra - Math.sqrt(ex * ex + ez * ez), h = Math.max(0, Math.min(1, 0.5 + (0.5 * (b - a)) / k)); // prettier-ignore
            return a + (b - a) * h + k * h * (1 - h);
        };
        var dc = dx * cx + dz * cz, quer = Math.abs(dx * cz - dz * cx); // prettier-ignore
        if (quer > ra + 1.5 * k || dc < 0) return rS;
        var lo = Math.max(0, Math.min(rS, dc) - ra - 2 * k), hi = rS, sch = k / 4; // prettier-ignore
        if (f(lo) >= 0) lo = 0;
        if (f(lo) >= 0) return rS;
        for (var t = lo + sch; t < hi; t += sch)
            if (f(t) >= 0) {
                hi = t;
                break;
            } else lo = t;
        for (var i = 0; i < 14; i++) {
            var m = 0.5 * (lo + hi);
            if (f(m) >= 0) hi = m;
            else lo = m;
        }
        return hi;
    }
    // Der Raum eines Trägers quer (Einheiten des Baums): am Schenkel der Abstand seiner Achse zur Mitte des Leibs ohne Haut-Dicke
    // und halbe Verrundung des Gusses — die Beine bleiben zwei; jedes andere Glied ist frei
    function _traegerRaum(parts, glied, sd, s) {
        if (glied !== "oberschenkel") return Infinity;
        var k = sd === 1 ? "1" : "-1", hip = parts["hip" + k], knee = parts["knee" + k], LH = MENSCH_GESTALT.leibHaut; // prettier-ignore
        if (!hip || !knee) return Infinity;
        return Math.abs(hip.position.x) + Math.abs(hip.rotation.z) * s * Math.abs(knee.position.y) - LH.dicke - 0.5 * LH.blend; // (der kleine Winkel selbst statt seines Sinus)
    }
    // DIE TRÄGER FOLGEN DEM LEIB (Leser: bauMensch, morphAuf): jedes Glied der Kette trägt quer den Radius der Liste für diese
    // Dials, höchstens seinen Raum
    function _reliefTraegerAuf(B, dials) {
        var RM = _reliefMass(dials), P = B.parts, R = LEIB_RELIEF.regler; // prettier-ignore
        // DER RUMPF UND DIE DELTA-KAPPE: jede Form der Kette steht auf dem Schnitt ihres s für diesen Leib (die Länge des Rumpfs
        // ist Hüft-Gelenk bis Kopf-Gelenk, die Breite über dem Schulter-Gelenk folgt ihm), die Kappe ist die Kuppel des Lesers
        if (P.head && P.arm1) {
            var Lr = P.head.position.y * RM.rumpfL, gx = Math.abs(P.arm1.position.x) / RM.quer, yB = labProportionen(dials).trochanterY; // prettier-ignore
            _rumpfKette().forEach(function (e) {
                var n = P[e.name], b = B.base[e.name]; // prettier-ignore
                if (!n || !b || !(b.r > 0)) return;
                var Q = RM.rumpf(e.s, gx);
                n.scale.set((Q[0] * RM.quer) / b.r, (e.halb * Lr) / b.r, (0.5 * (Q[1] + Q[2]) * RM.quer) / b.r);
                n.position.set(0, (e.becken ? yB : 0) + e.s * Lr, 0.5 * (Q[1] - Q[2]) * RM.quer);
            });
            // (der Gürtel steht auf der Achse der Schulter, Kehre am Oberarm: ohne Ellbogen — der Mock des Morphs — keine Achse, wie die Kappe unten)
            if (P.elbow1) _guertelFormen(RM, gx, Lr, P.arm1.position.y, Math.abs(P.elbow1.position.y)).forEach(function (GF) {
                [1, -1].forEach(function (sd) {
                    var n = P[GF.name + (sd === 1 ? "1" : "-1")], b = B.base[GF.name + (sd === 1 ? "1" : "-1")]; // prettier-ignore
                    if (!n || !b || !(b.r > 0)) return;
                    n.position.set(sd * GF.pos[0], GF.pos[1], GF.pos[2]);
                    n.scale.set(GF.halb[0] / b.r, GF.halb[1] / b.r, GF.halb[2] / b.r);
                });
            });
            [1, -1].forEach(function (sd) {
                var k = sd === 1 ? "1" : "-1", n = P["deltoid" + k], b = B.base["deltoid" + k], el = P["elbow" + k]; // prettier-ignore
                if (!n || !b || !(b.r > 0) || !el) return;
                // (der Träger der Kappe steht um die Kehre der Schulter: quer der Schnitt an der Arm-Seite des Fächers, nach oben der an seiner Dach-Seite)
                var Lo = Math.abs(el.position.y), PS = LEIB_RELIEF.profil.schulter, Q1 = RM.schulter(1), Q0 = RM.schulter(0.1); // prettier-ignore
                n.position.set(sd * 0.5 * (Q1[0] - Q1[3]) * RM.quer, -PS.kehre * Lo, 0.5 * (Q1[1] - Q1[2]) * RM.quer);
                n.scale.set((0.5 * (Q1[0] + Q1[3]) * RM.quer) / b.r, (Q0[0] * RM.quer) / b.r, (0.5 * (Q1[1] + Q1[2]) * RM.quer) / b.r);
            });
        }
        LEIB_RELIEF.glieder.forEach(function (z) {
            [1, -1].forEach(function (sd) {
                _reliefKette(z[0], sd).forEach(function (e) {
                    var n = B.parts[e.name], b = B.base[e.name]; // prettier-ignore
                    if (!n || !b || !(b.r > 0)) return;
                    var f = Math.min(RM.radius(z[0], e.s) * RM.quer, _traegerRaum(B.parts, z[0], sd, e.s)) / b.r;
                    // DER BAU (BAU_GESETZ): die Kette reicht bis an das Gelenk dieses Leibs — steht es anders als beim Bau, streckt sie
                    // sich längs auf seine Länge (am Kanon dieselbe Zahl: nichts geschieht, Byte für Byte)
                    var kj = B.parts[z[2] + (sd === 1 ? "1" : "-1")], kp = kj && kj.position, Lj = kp && b.L > 0 ? Math.sqrt(kp.x * kp.x + kp.y * kp.y + kp.z * kp.z) : 0, lang = Lj > 0 && Lj !== b.L; // prettier-ignore
                    n.scale.set(f, e.halb ? (lang ? (b.y * Lj) / b.L : b.y) : f, f);
                    // (eine gestreckte Kette kehrt mit dem Kanon an ihren Ort zurück: derselbe Ausdruck wie ihr Bau)
                    if (lang || b.lang) n.position.set(kp.x * e.s, kp.y * e.s, kp.z * e.s);
                    b.lang = lang;
                });
            });
        });
    }
    function _reliefProfil(kn, s) {
        s = Math.max(kn[0][0], Math.min(kn[kn.length - 1][0], s));
        var i = 0;
        while (i < kn.length - 2 && s > kn[i + 1][0]) i++;
        var m = function (j) {
            return j <= 0 ? (kn[1][1] - kn[0][1]) / (kn[1][0] - kn[0][0]) : j >= kn.length - 1 ? (kn[j][1] - kn[j - 1][1]) / (kn[j][0] - kn[j - 1][0]) : (kn[j + 1][1] - kn[j - 1][1]) / (kn[j + 1][0] - kn[j - 1][0]);
        };
        var h = kn[i + 1][0] - kn[i][0], t = (s - kn[i][0]) / h, t2 = t * t, t3 = t2 * t; // prettier-ignore
        return (2 * t3 - 3 * t2 + 1) * kn[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * kn[i + 1][1] + (t3 - t2) * h * m(i + 1);
    }
    function _reliefStufe(a, b, x) {
        var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
    }
    // Die Glieder eines Leibs in Ruhe: `lage` = { Gelenk: [x, y, z] } im Raum der Ecken; je Glied Ursprung A, Achse u, Länge L und
    // der Rahmen quer (ef vorn, el außen)
    function _reliefGlieder(lage) {
        var G = [];
        [1, -1].forEach(function (sd) {
            var k = sd === 1 ? "1" : "-1";
            LEIB_RELIEF.glieder.forEach(function (z) {
                var A = lage[z[1] + k], B = lage[z[2] + k]; // prettier-ignore
                if (!A || !B) throw new Error("LEIB-RELIEF: das Gelenk " + z[1] + k + " oder " + z[2] + k + " fehlt (fail-closed)");
                var u = _norm(_sub(B, A)),
                    ef = _norm(_sub([0, 0, 1], _mul(u, u[2]))),
                    el = _sub([sd, 0, 0], _mul(u, u[0] * sd));
                el = _norm(_sub(el, _mul(ef, _dot(el, ef))));
                G.push({ name: z[0], sd: sd, A: A, u: u, L: _len(_sub(B, A)), ef: ef, el: el, gew: z[3].map(function (g) { return g + k; }) }); // prettier-ignore
            });
        });
        return G;
    }
    // DAS RELIEF (der EINE Leser der Liste): die Ecken einer Hülle in der Ruhe-Pose (`pos`, `nor` je Ecke 3, `si`/`sw` je Ecke 4,
    // `skinJoints` die Namen der Gewichte, `lage` die Gelenke im selben Raum, `dials` der Leib, `auf` die Lage der Hülle über der
    // Haut in Einheiten des Raums — der Stoff aus der Haut —, `heb` je Ecke ihr Weg von ihrem Punkt der Haut, Pflicht für `auf` > 0). Jede Ecke kennt aus ihren Gewichten ihr Glied, s und θ aus dessen
    // Achse: am Glied tritt ihr Abstand zur Achse auf das Profil samt Lappen (über dem Schulter-Gelenk die flache Kappe um das
    // Gelenk; der Schenkel blendet erst unter dem Schritt ein, jenseits von Hand- und Sprung-Gelenk bleibt der Guss: Hand und Fuß
    // sind keine Röhre), am Rumpf wandert sie um die Lappen entlang ihrer Normale — nie an der Naht des Kopfs (sein Gewicht
    // nimmt den Rumpf zurück). Schreibt `pos`; die Normalen rechnet der Rufer neu.
    function leibRelief(pos, nor, si, sw, skinJoints, lage, dials, auf, heb) {
        if (auf > 0 && !(heb && heb.length === pos.length)) throw new Error("LEIB-RELIEF: eine Hülle über der Haut ohne die Hebung ihrer Ecken — sie läse neben ihrer Haut (fail-closed)");
        var RM = _reliefMass(dials), d = RM.d, R = LEIB_RELIEF.regler, quer = RM.quer, kTal = RM.kTal, kGlied = RM.kGlied; // prettier-ignore
        var G = _reliefGlieder(lage),
            ji = function (n) {
                return skinJoints.indexOf(n);
            };
        var gx = Math.abs(lage.arm1[0]) / quer; // prettier-ignore
        // was Arm und Rumpf über ihrer Haut tragen (der Stoff beider Seiten, der Hauch, das Depot — die Luft der Ruhe ohne die Haut-Dicke des Gusses)
        var armLuft = Math.max(0, _armLuft(dials) - MENSCH_GESTALT.leibHaut.dicke);
        var lappen = {};
        LEIB_RELIEF.lappen.forEach(function (L) {
            var kg = /arm$/.test(L[0]) ? kGlied.arm : L[0] === "rumpf" ? 1 : kGlied.bein;
            // ein Muskel wächst mit seinem Maß, ein Tal und ein Knochenpunkt des Rumpfs schwinden unter dem Fett
            // (am Rumpf: Gesäß und Brust wachsen mit dem Fett, der Muskel mit seinem Maß; das achte und neunte Feld wiegen nach Geschlecht)
            var gs = L.length > 7 ? L[7] + (L[8] - L[7]) * d.gender : 1;
            var a = L[5] > 0 && L[0] !== "rumpf" ? L[5] * kg * kg : L[5] * gs * (/^(Gesäß|Brust)( |$)/.test(L[6]) ? RM.fettPlus : kTal * (L[5] > 0 && /muskel|strecker|Trapez/.test(L[6]) ? RM.kRumpf * RM.kRumpf : 1));
            // der Stoff liegt auf den Höhen und überspannt die schmalen Täler (eine Furche unter 0,09 s oder 20° zeichnet er nicht)
            if (auf > 0 && a < 0 && (L[3] < 0.09 || L[4] < 20)) return;
            (lappen[L[0]] || (lappen[L[0]] = [])).push([L[1], L[2], L[3], L[4], a]);
        });
        var summe = function (glied, s, th) {
            var a = 0, Ls = lappen[glied] || []; // prettier-ignore
            for (var i = 0; i < Ls.length; i++) {
                var dt = th - Ls[i][1];
                dt = ((((dt + 180) % 360) + 360) % 360) - 180;
                var e = ((s - Ls[i][0]) / Ls[i][2]) * ((s - Ls[i][0]) / Ls[i][2]) + (dt / Ls[i][3]) * (dt / Ls[i][3]);
                if (e < 12) a += Ls[i][4] * Math.exp(-e);
            }
            return a;
        };
        // der Radius an s (cm): die EINE Rechnung der Liste (`_reliefMass`), dieselbe, auf der die Träger im Baum stehen
        var radius = function (g, s) {
            return RM.radius(g.name, s);
        };
        // DIE ECKE GEHÖRT IHREM GLIED, wo dessen Kette (Arm: Schulter, Ellbogen, Hand · Bein: Hüfte, Knie, Sprung-Gelenk) sie führt:
        // die weichen Gewichte reichen weit (die Hüfte trägt 0,3 vom Unterarm, der neben ihr hängt) — linear gewogen zog das
        // Profil des Arms die Hüfte zu sich (ein Stachel im Saum). Das Gewicht der Kette schaltet weich um 0,5 (zwei Glieder an
        // einem Gelenk teilen sich die Ecke), im Bein zählt die Seite der Ecke (beide Schenkel tragen die Mitte des Schritts).
        var ix = function (namen) {
            var o = {};
            namen.forEach(function (nm) {
                o[ji(nm)] = 1;
            });
            return o;
        };
        var gew = function (i4, menge) {
            var w = 0;
            for (var kq = 0; kq < 4; kq++) if (menge[si[i4 + kq]]) w += sw[i4 + kq];
            return w;
        };
        G.forEach(function (g) {
            var bein = /schenkel$/.test(g.name), k = g.sd === 1 ? "1" : "-1"; // prettier-ignore
            g.bein = bein;
            g.eigen = ix(bein ? g.gew.concat(g.gew.map(function (nm) { return nm.replace(/-?1$/, g.sd === 1 ? "-1" : "1"); })) : g.gew); // prettier-ignore
            g.kette = ix(bein ? ["hip1", "knee1", "ankle1", "hip-1", "knee-1", "ankle-1"] : ["arm" + k, "elbow" + k, "hand" + k]);
        });
        var ketten = [ix(["arm1", "elbow1", "hand1"]), ix(["arm-1", "elbow-1", "hand-1"]), ix(["knee1", "ankle1", "knee-1", "ankle-1"])],
            kopf = ix(["head"]),
            beine = ix(["hip1", "knee1", "ankle1", "hip-1", "knee-1", "ankle-1"]);
        // (das obere Ende der Schnitte des Rumpfs: das Kopf-Gelenk — am Leib mit eigenem Hals um `rumpfL` näher an der Hüfte, BAU_GESETZ)
        var yH = lage.hip1[1], yK = RM.rumpfL === 1 ? lage.head[1] : yH + (lage.head[1] - yH) * RM.rumpfL, n = pos.length / 3, neu = new Float64Array(pos.length), sp = R.spaltCm * quer; // prettier-ignore
        // die Schulter je Seite (ihre Achse im Raum der Ecken) und die Lappen des Oberarms auf ihrem Arm-Teil
        var SCH = G.filter(function (g) { return g.name === "oberarm"; }).map(function (g) { return _schulterAchse(g, Math.abs(lage.arm1[0]), yH, yK); }); // prettier-ignore
        var armLappen = function (s, th) {
            return summe("oberarm", s, th);
        };
        var dicke = MENSCH_GESTALT.leibHaut.dicke, weich = LEIB_RELIEF.profil.schulter.weichCm * quer; // prettier-ignore
        // die Grate des Rumpfs für diesen Leib: je Linie ihre Punkte auf dem Schnitt (cm: quer, längs, Tiefe), Breite² und Amplitude
        var Lcm = (yK - yH) / RM.hoch, grate = []; // prettier-ignore
        LEIB_RELIEF.grate.forEach(function (Gr) {
            var amp = Gr[3] * (Gr[4] + (Gr[5] - Gr[4]) * d.gender) * kTal;
            // der Stoff überspannt die schmale Rinne (wie das schmale Tal der Lappen)
            if (!amp || (auf > 0 && amp < 0 && Gr[2] < 1.5)) return;
            grate.push({
                p: Gr[1].map(function (st) {
                    if (st.length === 3) return [st[0] * gx, st[1] * Lcm, st[2]];
                    var th = (st[1] * Math.PI) / 180, sn = Math.sin(th), cs = Math.cos(th), rr = _rumpfStrahl(RM.rumpf(st[0], gx), sn, cs); // prettier-ignore
                    return [rr * sn, st[0] * Lcm, rr * cs];
                }),
                b2: Gr[2] * Gr[2],
                a: amp,
            });
        });
        var grat = function (X, Y, Z) {
            var a = 0;
            for (var gi = 0; gi < grate.length; gi++) {
                var Gr = grate[gi], best = Infinity; // prettier-ignore
                for (var k = 0; k + 1 < Gr.p.length; k++) {
                    var A = Gr.p[k], B = Gr.p[k + 1], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = X - A[0], vy = Y - A[1], vz = Z - A[2]; // prettier-ignore
                    var tt = Math.max(0, Math.min(1, (vx * ux + vy * uy + vz * uz) / (ux * ux + uy * uy + uz * uz)));
                    vx -= tt * ux;
                    vy -= tt * uy;
                    vz -= tt * uz;
                    var d2 = vx * vx + vy * vy + vz * vz;
                    if (d2 < best) best = d2;
                }
                if (best < 9 * Gr.b2) a += Gr.a * Math.exp(-best / Gr.b2);
            }
            return a;
        };
        for (var i = 0; i < n; i++) {
            var p = [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]],
                // DER STOFF TRÄGT DIE VERSCHIEBUNG DER HAUT UNTER IHM: seine Ecke liest Glied, s und θ am Punkt der Haut (um `auf`
                // längs der Normale darunter) — am eigenen Ort gelesen wich sie im Saum der Gewichte anders als die Haut, und
                // die Haut der Hüfte trat durch die Hose (ARM_RUHE.durch 6 am beleibten Leib)
                // (w28-leib-nah: `heb` je Ecke ihr Weg von der Haut, JEDER Stoff aus der Haut gibt ihn mit. Bis hier las sie um `auf`
                // längs ihrer Normale zurück: unter der Weite des Ponchos liegt die Haut bis 0,25 E waagrecht unter ihm — das Profil der
                // Glieder zog die Weite zurück —, und am Rand der Hose unter dem Hemd wich die Flanke dem Arm für beide verschieden:
                // 57 Ecken der Hose lagen in der Mulde unter dem ruhenden Arm über dem Hemd, mit der Hebung 0)
                ph = heb ? [p[0] - heb[3 * i], p[1] - heb[3 * i + 1], p[2] - heb[3 * i + 2]] : p,
                dx = 0,
                dy = 0,
                dz = 0,
                i4 = 4 * i,
                wRumpf = (1 - _reliefStufe(0.5, 0.8, gew(i4, ketten[0])) - _reliefStufe(0.5, 0.8, gew(i4, ketten[1])) - _reliefStufe(0.5, 0.8, gew(i4, ketten[2]))) * (1 - gew(i4, kopf)),
                obEin = 0;
            // DIE SCHULTER (EINE Familie von der Wurzel im Trapez bis `ende` am Oberarm): die Ecke gehört ihr nach der GEOMETRIE — sie
            // tritt auf die Fläche, der sie im Guss am nächsten liegt, Schulter oder Schnitt des Rumpfs (unten) —, nie nach der
            // Naht der Gewichte; `wZone` ihr Anteil an der Zone (Rumpf und Arm dieser Seite tragen sie, der Kopf nie)
            var SA = SCH[ph[0] >= 0 ? 0 : 1], sch = _schulterAn(SA, RM, ph, armLappen), wZone = 0, wSch = 0, eSch = 0; // prettier-ignore
            if (sch && sch.gilt > 1e-3) {
                wZone = sch.gilt * Math.min(1, Math.max(0, wRumpf) + _reliefStufe(0.5, 0.8, gew(i4, SA.g.kette)) * (1 - gew(i4, kopf)));
                eSch = sch.e;
            }
            for (var gi = 0; gi < G.length; gi++) {
                var g = G[gi];
                if (g.bein && g.sd * ph[0] < 0) continue;
                var wk = gew(i4, g.kette);
                if (wk < 0.5) continue;
                var w = (_reliefStufe(0.5, 0.8, wk) * gew(i4, g.eigen)) / wk;
                if (w < 1e-3) continue;
                var v = _sub(ph, g.A), sl = _dot(v, g.u), s = sl / g.L; // prettier-ignore
                var q = _sub(v, _mul(g.u, sl)), r = _len(q) || 1e-6; // prettier-ignore
                var th = (Math.atan2(_dot(q, g.el), _dot(q, g.ef)) * 180) / Math.PI,
                    dd;
                // (über `ende` trägt die Schulter den Oberarm ihrer Seite: dort ist er kein Kreis um seine Achse)
                if (g.name === "oberarm" && g === SA.g) w *= 1 - (sch ? sch.gilt : s < 0 ? 1 : 0);
                if (w < 1e-3) continue;
                var ein = g.name === "oberschenkel" ? RM.ein(g.name, s) : g.name === "oberarm" ? 1 : 1 - _reliefStufe(1.0, 1.1, s);
                if (g.name === "oberschenkel") obEin += w * ein;
                dd = w * (ein * (radius(g, s) * quer - r) + (g.name === "oberarm" ? 1 : ein) * summe(g.name, Math.max(-0.1, Math.min(1.1, s)), th) * quer);
                dx += (dd * q[0]) / r;
                dy += (dd * q[1]) / r;
                dz += (dd * q[2]) / r;
            }
            wRumpf = Math.max(wRumpf, wZone);
            if (wRumpf > 1e-3) {
                // DER RUMPF TRITT AUF SEINEN SCHNITT: waagrecht längs des Strahls von der Achse der Gelenke, wo die Fläche Wand ist
                // (der Strahl-Anteil ihrer Normale) — unter dem Schritt übernimmt der Schenkel (`obEin`), über der Hals-Wurzel
                // der Hals; die Lappen wölben den Schnitt, die Grate zeichnen ihn längs der Normale
                var sR = (ph[1] - yH) / (yK - yH), rr = Math.sqrt(ph[0] * ph[0] + ph[2] * ph[2]) || 1e-6, sn = ph[0] / rr, cs = ph[2] / rr; // prettier-ignore
                var lap = summe("rumpf", sR, Math.abs((Math.atan2(ph[0], ph[2]) * 180) / Math.PI)) * quer,
                    wDach = wRumpf * (1 - Math.min(1, obEin)) * (1 - _reliefStufe(R.rumpfBis[0], R.rumpfBis[1], sR)),
                    wand = _reliefStufe(R.wand[0], R.wand[1], nor[3 * i] * sn + nor[3 * i + 2] * cs),
                    // (eine Ecke, die der Kette des Arms gehört, tritt nie auf die Wand des Rumpfs — in der Zone der Schulter trägt sie
                    // die Schulter, darunter ihr Profil. Bis Nummer 4c zog die Wand am Latissimus die Rückseite des Oberarms auf sich, wo
                    // die Familie an den Arm übergibt: drei Knicke von 127–154° je Seite hinten bei s des Arms 0,41–0,45, die Säge im Bild)
                    wS = wDach * wand * (1 - _reliefStufe(0.5, 0.8, gew(i4, SA.g.kette)));
                if (wS > 1e-3) {
                    var rB = _rumpfStrahl(RM.rumpf(sR, gx), Math.abs(sn), cs) * quer, rS = rB + lap; // prettier-ignore
                    // DIE FLANKE WEICHT DEM RUHENDEN ARM (als Funktion, nicht Ecke für Ecke): wo der Arm dieser Seite auf der Höhe der
                    // Ecke liegt — jenseits der Naht des Oberarms, `armAb` —, endet der Strahl `armSpaltCm` vor der Innenseite seines
                    // Profils. Bis hier trat die Wand des Schnitts durch den Arm, und die Anlage senkte danach jede Ecke einzeln
                    // (Lamellen unter der Achsel, 47 Kanten über 60° am Arm)
                    for (var ai = 0; ai < G.length; ai++) {
                        var ga = G[ai];
                        if (ga.bein || ga.sd * ph[0] <= 0) continue;
                        var ta = (ph[1] - ga.A[1]) / (ga.u[1] * ga.L);
                        if (!(ta > 0.1 && ta < 1.05)) continue;
                        // (der Strahl endet, wo er in den Kreis um die Achse des Arms tritt — Halbmesser Profil + Spalt + Luft: gerechnet
                        // längs des Strahls selbst. Bis Nummer 4c maß der Rückzug den Rand des Kreises an der Tiefe der Ecke VOR dem Rückzug
                        // und schob sie dann längs des Strahls zurück: vorn und hinten sank sie dabei zur Mitte des Arms, also IN ihn — die
                        // Flanke durchdrang den Arm bis 2 cm, die Anlage faltete den Rest zur Tasche der Achsel, 52 Knicke über 60°)
                        var ra = (radius(ga, Math.min(1, ta)) + R.armSpaltCm) * quer + armLuft, cx = Math.abs(ga.A[0] + ga.u[0] * ta * ga.L), cz = ga.A[2] + ga.u[2] * ta * ga.L; // prettier-ignore
                        var tEin = _kehleStrahl(rS, Math.abs(sn), cs, cx, cz, ra, weich);
                        if (tEin < rS) rS -= (ga.name === "oberarm" ? _reliefStufe(R.armAb[0], R.armAb[1], ta) : 1) * (rS - tEin);
                    }
                    // (das Band misst am Schnitt OHNE Lappen: der Guss trägt die Brust der Frau nicht, die Tasche der Achsel liegt tief unter ihm)
                    var vS = (rr - rB) / quer;
                    // (über dem Schlüsselbein — `halsAb` — ist nichts mehr Wand: das Dach der Schulter trägt der Gürtel, aus denselben Schnitten
                    // gegossen, Kehle und Nacken gehören dem Hals, den das Gewicht des Kopfs führt — halb auf den Schnitt gestellt standen
                    // sie in Stufen, die Flanken des Trapez in Falten bis 165°)
                    wS *= _reliefStufe(R.band[0], R.band[1], vS) * (1 - _reliefStufe(R.band[2], R.band[3], vS)) * (1 - _reliefStufe(R.halsAb[0], R.halsAb[1], sR));
                    // (Schulter UND Schnitt: der Leib ist ihre Vereinigung, ihr Übergang die KEHLE — das Gesetz von `_kehleStrahl`, Halbmesser
                    // `weichCm`: der Anteil der Schulter `hS` aus dem glatten Minimum der Abstände, die Kehle hebt die Ecke um k·h·(1−h)
                    // längs der gemischten Richtung. Bis Nummer 4c nahm die Ecke die Fläche, der sie im Guss näher lag (der Betrag): Fläche
                    // und Schnitt trafen sich im Winkel, und eine Ecke tief im einen Körper sprang auf die Fläche des anderen in ihm)
                    var kehle = 0, hS = 1;
                    if (wZone > 1e-3) {
                        if (wS > 1e-3) {
                            hS = Math.max(0, Math.min(1, 0.5 + (0.5 * (rr - rS - eSch)) / weich));
                            kehle = wZone * wS * weich * hS * (1 - hS);
                        }
                        wSch = wZone * (wS > 1e-3 ? hS : 1);
                        wS *= 1 - wSch;
                    }
                    var dr = wS * (rS - rr);
                    dx += dr * sn;
                    dz += dr * cs;
                    if (kehle > 0) {
                        var kr = _norm([(1 - hS) * sn + hS * sch.r[0], hS * sch.r[1], (1 - hS) * cs + hS * sch.r[2]]); // prettier-ignore
                        dx += kehle * kr[0];
                        dy += kehle * kr[1];
                        dz += kehle * kr[2];
                    }
                }
                // WO DIE FLÄCHE KEINE WAND IHRES SCHNITTS IST (das Dach der Schulter, der Boden des Schritts, die Achsel), sinkt sie um die
                // Dicke der Haut auf ihren Träger: der Guss steht überall um `leibHaut.dicke` über den Trägern, die Wand tritt auf den
                // Schnitt zurück — das Dach bliebe sonst als Sims über ihr stehen (im Bild eine Kasten-Kante quer über die Brust). Zur
                // Hals-Wurzel hin (`dachBis`) behält die Haut ihre Dicke: der Hals trägt sie bis an die Naht des Kopfs, der Hang
                // des Trapez steigt zu ihm an
                // (wo der Schnitt keine Wand hat — das Dach, über dem Schlüsselbein —, gehört die Ecke der Zone ganz der Schulter)
                else if (wZone > 1e-3) wSch = wZone;
                var a = (wRumpf - wS - wSch) * lap + wRumpf * grat(Math.abs(ph[0]) / quer, (ph[1] - yH) / RM.hoch, ph[2] / quer) * quer - Math.max(0, wDach - wS - wSch) * (1 - _reliefStufe(R.dachBis[0], R.dachBis[1], sR)) * MENSCH_GESTALT.leibHaut.dicke;
                dx += a * nor[3 * i];
                dy += a * nor[3 * i + 1];
                dz += a * nor[3 * i + 2];
                if (wSch > 1e-3) {
                    dx -= wSch * eSch * sch.r[0];
                    dy -= wSch * eSch * sch.r[1];
                    dz -= wSch * eSch * sch.r[2];
                }
            }
            // die Beine liegen aneinander, nie ineinander: keine Bein-Ecke tritt näher als der Spalt an die Mitte
            var wb = _reliefStufe(0.5, 0.8, gew(i4, beine));
            if (wb > 0 && p[1] < yH) {
                var sg = p[0] < 0 ? -1 : 1, xs = sg * (p[0] + dx); // prettier-ignore
                // WEICH an die Mitte gelegt: unter Spalt + `spaltWeichCm` rückt die Ecke auf die Kurve sp + b / (2 − (x − sp)/b) — sie
                // läuft glatt aus der freien Fläche (Wert und Steigung 1 am Rand des Bands) und erreicht den Spalt nie. Hart
                // an die Ebene gepresst stand am Rand der Anlage eine Knick-Kante längs des Schenkels (im Bild von vorn); und nie
                // in EINER Ebene: dort fände der Kollaps gleich teure Kanten, ein ULP von hypot wählte (die Plattform-Probe des
                // Ofens nannte zwei Fälle, wie an der Sohle des Schuhs) — die Kurve ist streng steigend und rational (keine Transzendente).
                var bw = R.spaltWeichCm * quer;
                if (xs < sp + bw) dx += sg * wb * (sp + bw / (2 - (xs - sp) / bw) - xs);
            }
            neu[3 * i] = p[0] + dx;
            neu[3 * i + 1] = p[1] + dy;
            neu[3 * i + 2] = p[2] + dz;
        }
        for (i = 0; i < pos.length; i++) pos[i] = neu[i];
    }

    // DAS URTEIL DER GESTALT AM GUSS (w28-leib-kanon, gate:mensch-anatomie FORM; die Bänder LEIB_FORM_SOLL): am Guss `g` (Ofen,
    // nackt, Ruhe), in cm. VERJÜNGUNG — der Umfang eines Glieds an s (ein Band längs der Achse, 36 Winkel-Fächer, je Fach der
    // mittlere Abstand der Ecken seiner Gelenk-Kette zur Achse): Oberarm (der größte in s 0,45–0,6) ÷ Handgelenk (der kleinste in
    // 0,85–0,97), Oberschenkel (0,38–0,5) ÷ Knie (s 1), Wade (0,15–0,45) ÷ Knöchel (0,82–0,96). LANDMARKEN — die Tiefe MIT
    // Vorzeichen in mm: der Abstand der Fläche zur Achse an einer benannten Stelle gegen das Mittel zweier Nachbar-Stellen (ein
    // Tal ist negativ, ein Knochenpunkt positiv; Gauß σ 1,2 cm über die Ecken): die Wirbel-Furche und die Brustbein-Rinne gegen
    // ihre Flanken, die Kniekehle, die Kniescheibe und die Ellbogen-Spitze gegen das Glied über und unter dem Gelenk. Ein RMS
    // gegen den Tiefpass belohnt Buckel (der Spike: ein feineres Raster gewann ihn mit schärferen Kugeln) — die Landmarke nennt
    // die Stelle und ihr Vorzeichen. Die Bänder der Verjüngung: QUELLE UNGEPRÜFT (Richtwerte aus dem Gedächtnis, ANSUR-II-nah:
    // 32 ÷ 17,6 · 62,5 an der Gesäßfalte bzw. ~57 in der Schenkel-Mitte ÷ 39 · 39 ÷ 22,5), die der Landmarken sind gesetzt.
    // prettier-ignore
    var LEIB_FORM_SOLL = Object.freeze({
        armZuHandgelenk: [1.65, 2.0], schenkelZuKnie: [1.38, 1.7], wadeZuKnoechel: [1.58, 1.9],
        wirbelFurche: [-12, -3.5], brustbeinRinne: [-12, -5], kniekehle: [-12, -1.5], kniescheibe: [1, 10], ellbogenSpitze: [1, 10],
        // die Landmarken des Rumpfs (Nummer 4, gesetzt am gebauten Leib): die Rinne unter dem Brustmuskel und die Spalte des Gesäßes gegen
        // den Schnitt des Gesetzes, die Grube über dem Schlüsselbein auf dem Dach der Schulter, das Schulterblatt gegen Furche und
        // Flanke, die Falte unter dem Gesäß gegen Gesäß und Schenkel (sie steht schon im Guss: −10,9 ohne Leser)
        brustUnterkante: [-9, -1], schluesselbeinGrube: [-14, -4.5], schulterblatt: [15.5, 28], gesaessfalte: [-18, -3], gesaessSpalte: [-24, -6],
        // die Schulter (Nummer 4b, `_schulterUrteil`; gesetzt aus der Gestalt, vor dem Schnitt gemessen: Mann 59,6° · 15,3 mm · 20 mm ·
        // hinten 0,2 mm, Frau 66,4° · 18,9 mm · 25 mm · 0,0 mm): die Schulter rundet (unter 45° je Sehnen-Paar), der Umriss buchtet
        // seitlich der Hals-Wurzel höchstens 8 mm ein, der Arm liegt der Brust an (Spalt höchstens 10 mm), die Achselfalte ist vorn
        // und hinten eine Rinne mit Grund (1–15 mm), beide Arme tragen unter 34 Knicke über 60° (vor dem Rumpf-Schnitt 34, danach 41)
        schulterEcke: [0, 45], akromionKerbe: [0, 8], achselSpalt: [0, 10], achselfalteVorn: [1, 15], achselfalteHinten: [1, 15], armKnicke: [0, 33],
    });
    // DAS URTEIL DER SCHULTER (Nummer 4b; die Bänder LEIB_FORM_SOLL): der Übergang Rumpf ↔ Oberarm am fertigen Guss, gemessen am
    // BILD von vorn (ein Tiefen-Raster der Haut der rechten Seite, 2,5 mm je Zelle, längs z geworfen — unabhängig davon, welche
    // Schnitt-Familie eine Ecke stellte) und an den Kanten der Haut:
    //   ecke (Grad)     die größte Wendung des Umrisses von der Hals-Seite über das Dach und um die Delta-Kappe bis zum Oberarm,
    //                   zwischen zwei Sehnen von je 2,5 cm — die Schulter rundet, eine Stange mit Ecke wendet auf einer Sehne;
    //   kerbe (mm)      die tiefste Einbuchtung desselben Umrisses seitlich der Hals-Wurzel (unter jeder Sehne bis 7 cm) — der
    //                   Höcker am Akromion mit der Kerbe darunter;
    //   scheitel (cm)   so tief unter dem Dach der Schulter öffnet sich von vorn der Spalt zwischen Arm und Brust (die Achsel
    //                   schließt bis dort: Brustmuskel und Latissimus laufen in den Arm) — ohne Spalt bis zum Ellbogen dessen Tiefe;
    //   spalt (mm)      der breiteste offene Spalt zwischen Arm und Brust vom Scheitel bis zur Höhe der Brust (s 0,5): der Arm
    //                   liegt dem Brustkorb an, ein Keil steht offen;
    //   vorn, hinten (mm) die Tiefe der Rinne zwischen Brust und Arm auf der Höhe `falteCm` unter dem Dach, an der vorderen und
    //                   an der hinteren Fläche (Wasser-Füllung des Tiefen-Profils quer): die Achselfalte ist eine Rinne mit Grund —
    //                   ein offener Spalt bis hindurch misst `offenMm`;
    //   knicke          die Kanten der Haut beider Arme (das größte Gewicht einer ihrer Ecken trägt die Schulter) über 60°;
    //   knickeSicht     davon die der rechten Seite, die das Bild zeigt: ihre Mitte liegt von vorn oder von hinten frei (`sichtCm`
    //                   an der vordersten oder hintersten Fläche ihrer Zelle) — die Falte der geschlossenen Achsel wendet zwischen
    //                   Arm und Brust um 180° und liegt verdeckt (ohne Band: eine Zahl zum Lesen, kein Urteil).
    var SCHULTER_MASS = Object.freeze({ zelleCm: 0.25, sehneCm: 2.5, kerbeSehneCm: 7, halsAnteil: 0.42, falteCm: 8, offenMm: 99, spaltAbCm: 0.5, sichtCm: 0.4 });
    function _schulterUrteil(N, CM, lage, gelenke) {
        var SM = SCHULTER_MASS, c = SM.zelleCm, gx = Math.abs(lage.arm1[0]), yJ = lage.arm1[1], yE = lage.elbow1[1]; // prettier-ignore
        var x0 = 0, y0 = yE - 2, nx = Math.ceil((gx + 16) / c), ny = Math.ceil((lage.head[1] - y0) / c); // prettier-ignore
        var zV = new Float64Array(nx * ny).fill(-Infinity), zH = new Float64Array(nx * ny).fill(Infinity), knicke = 0, knickeSicht = 0; // prettier-ignore
        N.forEach(function (x) {
            if (!x.haut || !x.I || !(x.k === "haut" || x.k === "leib" || /^stoff_/.test(x.k))) return;
            var P = x.P, I = x.I; // prettier-ignore
            for (var t = 0; t < I.length; t += 3) {
                var A = [P[3 * I[t]] * CM, P[3 * I[t] + 1] * CM, P[3 * I[t] + 2] * CM], B = [P[3 * I[t + 1]] * CM, P[3 * I[t + 1] + 1] * CM, P[3 * I[t + 1] + 2] * CM], C = [P[3 * I[t + 2]] * CM, P[3 * I[t + 2] + 1] * CM, P[3 * I[t + 2] + 2] * CM]; // prettier-ignore
                if (Math.max(A[0], B[0], C[0]) < 0 || Math.max(A[1], B[1], C[1]) < y0) continue;
                var den = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
                if (Math.abs(den) < 1e-12) continue;
                var ia = Math.max(0, Math.floor((Math.min(A[0], B[0], C[0]) - x0) / c)), ib = Math.min(nx - 1, Math.ceil((Math.max(A[0], B[0], C[0]) - x0) / c)), ja = Math.max(0, Math.floor((Math.min(A[1], B[1], C[1]) - y0) / c)), jb = Math.min(ny - 1, Math.ceil((Math.max(A[1], B[1], C[1]) - y0) / c)); // prettier-ignore
                for (var j = ja; j <= jb; j++)
                    for (var i = ia; i <= ib; i++) {
                        var px = x0 + (i + 0.5) * c, py = y0 + (j + 0.5) * c; // prettier-ignore
                        var u = ((B[0] - px) * (C[1] - py) - (B[1] - py) * (C[0] - px)) / den, v = ((C[0] - px) * (A[1] - py) - (C[1] - py) * (A[0] - px)) / den, w = 1 - u - v; // prettier-ignore
                        if (u < 0 || v < 0 || w < 0) continue;
                        var z = u * A[2] + v * B[2] + w * C[2], o = j * nx + i; // prettier-ignore
                        if (z > zV[o]) zV[o] = z;
                        if (z < zH[o]) zH[o] = z;
                    }
            }
        });
        var da = function (i, j) {
            return i >= 0 && j >= 0 && i < nx && j < ny && zV[j * nx + i] > -Infinity;
        };
        var ix = function (x) { return Math.round((x - x0) / c - 0.5); }, jy = function (y) { return Math.round((y - y0) / c - 0.5); }; // prettier-ignore
        // das Dach: je Spalte die höchste Zelle der Haut — nur bis zur Hals-Seite (`halsAnteil` des Gelenk-Abstands), darüber steht der Hals
        var dachJ = function (i) {
            for (var j = Math.min(ny - 1, jy(yJ + 12)); j >= 0; j--) if (da(i, j)) return j;
            return -1;
        };
        var iG = ix(gx), jD = -1, j; // prettier-ignore
        for (var i = ix(gx - 2); i <= ix(gx + 2); i++) jD = Math.max(jD, dachJ(i));
        var yD = y0 + (jD + 0.5) * c, U = []; // prettier-ignore
        for (i = ix(SM.halsAnteil * gx); i < iG; i++) {
            var jd = dachJ(i);
            if (jd >= 0) U.push([x0 + (i + 0.5) * c, y0 + (jd + 0.5) * c]);
        }
        // … und um die Kappe: vom Punkt 4 cm unter dem Gelenk aus der fernste Punkt der Haut je Strahl (von oben bis schräg nach unten außen)
        for (var ph = 90; ph >= -40; ph -= 2) {
            var cx = Math.cos((ph * Math.PI) / 180), cy = Math.sin((ph * Math.PI) / 180), far = -1; // prettier-ignore
            for (var r = 0; r < 18; r += c * 0.5) if (da(ix(gx + r * cx), jy(yJ - 4 + r * cy))) far = r;
            if (far >= 0) U.push([gx + far * cx, yJ - 4 + far * cy]);
        }
        // der Umriss in gleichen Schritten (0,5 cm), darauf Wendung und Kerbe
        var S = [U[0]], rest = 0.5; // prettier-ignore
        for (i = 1; i < U.length; i++) {
            var ax = U[i - 1][0], ay = U[i - 1][1], l = Math.sqrt((U[i][0] - ax) * (U[i][0] - ax) + (U[i][1] - ay) * (U[i][1] - ay)), pos = rest; // prettier-ignore
            for (; pos <= l; pos += 0.5) S.push([ax + ((U[i][0] - ax) * pos) / l, ay + ((U[i][1] - ay) * pos) / l]);
            rest = pos - l;
        }
        var kS = Math.round(SM.sehneCm / 0.5), ecke = 0, kerbe = 0, kK = Math.round(SM.kerbeSehneCm / 0.5); // prettier-ignore
        for (i = kS; i + kS < S.length; i++) {
            var ux = S[i][0] - S[i - kS][0], uy = S[i][1] - S[i - kS][1], vx = S[i + kS][0] - S[i][0], vy = S[i + kS][1] - S[i][1]; // prettier-ignore
            // (der Umriss läuft im Uhrzeigersinn um den Leib: eine Wendung nach rechts ist die Rundung, nach links eine Einbuchtung)
            var wend = (Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * -180) / Math.PI;
            if (wend > ecke) ecke = wend;
        }
        for (i = 0; i < S.length; i++)
            for (var k = i + 2; k < S.length && k <= i + kK; k++) {
                if (S[i][0] < 0.75 * gx) continue; // (die Mulde zwischen Hals und Trapez ist Gestalt)
                var sx = S[k][0] - S[i][0], sy = S[k][1] - S[i][1], sl = Math.sqrt(sx * sx + sy * sy) || 1e-9; // prettier-ignore
                for (var m = i + 1; m < k; m++) {
                    var tief = ((S[m][0] - S[i][0]) * sy - (S[m][1] - S[i][1]) * sx) / sl;
                    if (tief * 10 > kerbe) kerbe = tief * 10; // (der Umriss läuft im Uhrzeigersinn: innen liegt rechts der Sehne)
                }
            }
        // die Achsel von vorn: je Zeile unter dem Dach die offenen Zellen zwischen dem Rumpf (von der Mitte her) und dem Arm (bis zu seiner Achse)
        var jS = jy(lage.hip1[1] + 0.5 * (lage.head[1] - lage.hip1[1])), scheitel = NaN, spalt = 0; // prettier-ignore
        var achseX = function (y) {
            return gx + ((lage.elbow1[0] - lage.arm1[0]) * (y - yJ)) / (yE - yJ);
        };
        for (j = jD - Math.round(2 / c); j >= jy(yE); j--) {
            var offen = 0, ya = y0 + (j + 0.5) * c; // prettier-ignore
            for (i = ix(0.3 * gx); i <= ix(achseX(ya)); i++) if (!da(i, j)) offen++;
            if (offen * c >= SM.spaltAbCm && !isFinite(scheitel)) scheitel = yD - ya;
            if (isFinite(scheitel) && j >= jS && offen * c * 10 > spalt) spalt = offen * c * 10;
        }
        if (!isFinite(scheitel)) scheitel = yD - yE;
        // die Rinne zwischen Brust und Arm auf der Höhe `falteCm` unter dem Dach: das Tiefen-Profil quer mit Wasser gefüllt
        var rinne = function (Z, vz) {
            var jf = jy(yD - SM.falteCm), ia = ix(0.3 * gx), ib = ix(achseX(yD - SM.falteCm)), T = [], best = 0; // prettier-ignore
            for (var i = ia; i <= ib; i++) T.push(da(i, jf) ? vz * Z[jf * nx + i] : NaN);
            for (i = 0; i < T.length; i++) {
                if (!isFinite(T[i])) return SM.offenMm;
                var li = -Infinity, re = -Infinity; // prettier-ignore
                for (var k = 0; k <= i; k++) li = Math.max(li, T[k]);
                for (k = i; k < T.length; k++) re = Math.max(re, T[k]);
                best = Math.max(best, Math.min(li, re) - T[i]);
            }
            return best * 10;
        };
        // die Kanten der Haut am Arm über 60° (jede Kante einmal; die Ecke gehört dem Gelenk ihres größten Gewichts)
        N.forEach(function (x) {
            if (!x.haut || !x.I || x.k !== "haut" || !x.o.geometry.attributes.skinWeight) return;
            var P = x.P, I = x.I, A = x.o.geometry.attributes, sk = gelenke, kan = {}; // prettier-ignore
            var nrm = function (t) {
                var a = 3 * I[t], b = 3 * I[t + 1], cc = 3 * I[t + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[cc] - P[a], vy = P[cc + 1] - P[a + 1], vz = P[cc + 2] - P[a + 2]; // prettier-ignore
                return _norm([uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]);
            };
            var amArm = function (e) {
                var b = 0, bj = 0; // prettier-ignore
                for (var k = 4 * e; k < 4 * e + 4; k++)
                    if (A.skinWeight.array[k] > b) {
                        b = A.skinWeight.array[k];
                        bj = A.skinIndex.array[k];
                    }
                return /^arm-?1$/.test(sk[bj]);
            };
            for (var t = 0; t < I.length; t += 3)
                for (var k = 0; k < 3; k++) {
                    var u = I[t + k], v = I[t + ((k + 1) % 3)], key = u < v ? u + ":" + v : v + ":" + u; // prettier-ignore
                    if (kan[key] === undefined) kan[key] = t;
                    else if (kan[key] >= 0) {
                        if (amArm(u) && _dot(nrm(kan[key]), nrm(t)) < 0.5) {
                            knicke++;
                            if (P[3 * u] <= 0) continue;
                            var mi = ix(0.5 * (P[3 * u] + P[3 * v]) * CM), mj = jy(0.5 * (P[3 * u + 1] + P[3 * v + 1]) * CM), mz = 0.5 * (P[3 * u + 2] + P[3 * v + 2]) * CM; // prettier-ignore
                            if (!da(mi, mj) || mz > zV[mj * nx + mi] - SM.sichtCm || mz < zH[mj * nx + mi] + SM.sichtCm) knickeSicht++;
                        }
                        kan[key] = -1;
                    }
                }
        });
        return { ecke: ecke, kerbe: kerbe, scheitel: scheitel, spalt: spalt, vorn: rinne(zV, 1), hinten: rinne(zH, -1), knicke: knicke, knickeSicht: knickeSicht, umriss: S, dachCm: yD };
    }
    function leibFormUrteil(g) {
        var N = gussNetze(g, false), sk = g.userData.__skelett, CM = leibMassstab() * 100, E = []; // prettier-ignore
        N.forEach(function (x) {
            if (!x.haut || !(x.k === "haut" || x.k === "leib" || /^stoff_/.test(x.k))) return;
            var a = x.o.geometry.attributes;
            for (var i = 0; i < x.P.length / 3; i++) {
                var gw = {};
                for (var k = 0; k < 4; k++) {
                    var nm = sk.skinJoints[a.skinIndex.array[4 * i + k]];
                    gw[nm] = (gw[nm] || 0) + a.skinWeight.array[4 * i + k];
                }
                E.push({ p: [x.P[3 * i] * CM, x.P[3 * i + 1] * CM, x.P[3 * i + 2] * CM], gw: gw });
            }
        });
        var lage = {};
        sk.skinJoints.forEach(function (n) {
            if (n !== sk.root) lage[n] = _mul(N.lage(n), CM);
        });
        var G = {};
        _reliefGlieder(lage).forEach(function (gl) {
            if (gl.sd === 1) G[gl.name] = gl;
        });
        var kette = { oberarm: ["arm1", "elbow1", "hand1"], unterarm: ["arm1", "elbow1", "hand1"], oberschenkel: ["hip1", "knee1", "ankle1"], unterschenkel: ["hip1", "knee1", "ankle1"] }; // prettier-ignore
        G.rumpf = { name: "rumpf", A: [0, lage.hip1[1], 0], u: [0, 1, 0], L: lage.head[1] - lage.hip1[1], ef: [0, 0, 1], el: [1, 0, 0] };
        var drin = function (e, glied) {
            var w = 0;
            if (glied === "rumpf") {
                for (var n in e.gw) if (/^(arm|elbow|hand|knee|ankle)/.test(n)) w += e.gw[n];
                return w < 0.5;
            }
            kette[glied].forEach(function (n) {
                w += e.gw[n] || 0;
            });
            return w >= 0.5;
        };
        // je Glied seine Ecken in Glied-Koordinaten [s·L cm, θ rad, r cm]
        var K = {};
        Object.keys(G).forEach(function (glied) {
            var g2 = G[glied];
            K[glied] = E.filter(function (e) { return drin(e, glied); }).map(function (e) { // prettier-ignore
                var v = _sub(e.p, g2.A), sl = _dot(v, g2.u), q = _sub(v, _mul(g2.u, sl)); // prettier-ignore
                return [sl, Math.atan2(_dot(q, g2.el), _dot(q, g2.ef)), _len(q)];
            });
        });
        var band = E.length < 2500 ? 4 : 1.5;
        // (am dünnen Netz der Menge trägt ein glattes Gelenk wenige Ecken: reicht das Band nicht für 12 Fächer, weitet es sich
        // bis 2,25-fach — das Knie der Mengen-Stufe maß seit den Trägern aus dem Profil sonst nichts)
        var umfang = function (glied, s) {
            for (var bd = band, k = 0; k < 3; k++, bd *= 1.5) {
                var u = umfangBand(glied, s, bd);
                if (isFinite(u)) return u;
            }
            return NaN;
        };
        var umfangBand = function (glied, s, band) {
            var F = [], i; // prettier-ignore
            for (i = 0; i < 36; i++) F.push([0, 0]);
            K[glied].forEach(function (c) {
                if (Math.abs(c[0] - s * G[glied].L) > band) return;
                var f = F[Math.floor((((c[1] / (2 * Math.PI)) % 1) + 1) * 36) % 36];
                f[0] += c[2];
                f[1]++;
            });
            var Rr = F.map(function (f) { return f[1] ? f[0] / f[1] : NaN; }); // prettier-ignore
            if (Rr.filter(isFinite).length < 12) return NaN;
            for (i = 0; i < 36; i++)
                if (!isFinite(Rr[i])) {
                    var a2 = i, b2 = i; // prettier-ignore
                    while (!isFinite(Rr[(a2 + 360) % 36])) a2--;
                    while (!isFinite(Rr[b2 % 36])) b2++;
                    Rr[i] = (Rr[(a2 + 360) % 36] + Rr[b2 % 36]) / 2;
                }
            var U = 0;
            for (i = 0; i < 36; i++) U += Math.sqrt(Rr[i] * Rr[i] + Rr[(i + 1) % 36] * Rr[(i + 1) % 36] - 2 * Rr[i] * Rr[(i + 1) % 36] * Math.cos(Math.PI / 18));
            return U;
        };
        var extrem = function (glied, s0, s1, gross) {
            var best = NaN;
            for (var s = s0; s <= s1 + 1e-9; s += 0.03) {
                var u = umfang(glied, s);
                if (isFinite(u) && (!isFinite(best) || (gross ? u > best : u < best))) best = u;
            }
            return best;
        };
        // der Abstand der Fläche zur Achse an (s, θ Grad): Gauß σ 1,2 cm über die Ecken des Glieds
        var radius = function (glied, s, thGrad) {
            var th = (thGrad * Math.PI) / 180, W = 0, S = 0; // prettier-ignore
            K[glied].forEach(function (c) {
                var ds = c[0] - s * G[glied].L, dt = c[1] - th; // prettier-ignore
                dt = Math.atan2(Math.sin(dt), Math.cos(dt));
                var e = (ds * ds + c[2] * dt * c[2] * dt) / (2 * 1.44);
                if (e > 6 || Math.abs(dt) > 1) return;
                var w = Math.exp(-e);
                W += w;
                S += w * c[2];
            });
            return W > 1e-6 ? S / W : NaN;
        };
        var tiefe = function (a, b, c) {
            return 10 * (radius.apply(null, a) - (radius.apply(null, b) + radius.apply(null, c)) / 2);
        };
        // (die Ecken stehen hier in cm QUER — die Skala der Wurzel ist im Guss —, wie die cm der Liste)
        var RMs = _reliefMass(null), kq = 1, gxq = Math.abs(lage.arm1[0]); // prettier-ignore
        // die Höhe des Dachs der Schulter über (x, z) cm: Gauß σ 1,2 cm über die Ecken des Rumpfs ab 1 cm unter dem Schulter-Gelenk
        var dach = function (x, z) {
            var W = 0, S = 0; // prettier-ignore
            E.forEach(function (e) {
                if (e.p[1] < lage.arm1[1] - 1 || !drin(e, "rumpf")) return;
                var q = ((e.p[0] - x) * (e.p[0] - x) + (e.p[2] - z) * (e.p[2] - z)) / (2 * 1.44);
                if (q > 6) return;
                W += Math.exp(-q);
                S += Math.exp(-q) * e.p[1];
            });
            return W > 1e-6 ? S / W : NaN;
        };
        var amSchnitt = function (s, thGrad) {
            var th = (thGrad * Math.PI) / 180;
            return 10 * (radius("rumpf", s, thGrad) - _rumpfStrahl(RMs.rumpf(s, gxq), Math.abs(Math.sin(th)), Math.cos(th)) * kq);
        };
        var U = { oberarm: extrem("oberarm", 0.45, 0.6, true), handgelenk: extrem("unterarm", 0.85, 0.97, false), oberschenkel: extrem("oberschenkel", 0.38, 0.5, true), knie: umfang("oberschenkel", 1.0), wade: extrem("unterschenkel", 0.15, 0.45, true), knoechel: extrem("unterschenkel", 0.82, 0.96, false) }; // prettier-ignore
        var SU = _schulterUrteil(N, CM, lage, sk.skinJoints);
        return {
            schulterEcke: SU.ecke,
            akromionKerbe: SU.kerbe,
            achselScheitel: SU.scheitel,
            achselSpalt: SU.spalt,
            achselfalteVorn: SU.vorn,
            achselfalteHinten: SU.hinten,
            armKnicke: SU.knicke,
            armKnickeSicht: SU.knickeSicht,
            schulterUmriss: SU.umriss,
            umfang: U,
            armZuHandgelenk: U.oberarm / U.handgelenk,
            schenkelZuKnie: U.oberschenkel / U.knie,
            wadeZuKnoechel: U.wade / U.knoechel,
            wirbelFurche: tiefe(["rumpf", 0.42, 180], ["rumpf", 0.42, 164], ["rumpf", 0.42, -164]),
            brustbeinRinne: tiefe(["rumpf", 0.64, 0], ["rumpf", 0.64, 15], ["rumpf", 0.64, -15]),
            kniekehle: tiefe(["oberschenkel", 1.0, 180], ["oberschenkel", 0.85, 180], ["unterschenkel", 0.16, 180]),
            kniescheibe: tiefe(["oberschenkel", 0.98, 0], ["oberschenkel", 0.85, 0], ["unterschenkel", 0.16, 0]),
            ellbogenSpitze: tiefe(["oberarm", 1.0, 180], ["oberarm", 0.84, 180], ["unterarm", 0.18, 180]),
            // DIE LANDMARKEN DES RUMPFS (Nummer 4) GEGEN DEN SCHNITT DES GESETZES: der Abstand der Fläche zur Achse an (s, θ) minus der
            // Strahl ihres Schnitts (LEIB_RELIEF.profil.rumpf an den Start-Dials, mm) — die Rinne unter dem Brustmuskel, die Grube über
            // und die Spalte des Gesäßes liegen UNTER dem Schnitt (ein Guss, den der Leser nicht stellte, steht um die Dicke der Haut
            // darüber); das Schulterblatt steht vor der Furche der Wirbel neben ihm und der Flanke unter ihm (wie die Landmarken der
            // Glieder); die Grube über dem Schlüsselbein liegt auf dem Dach der Schulter, das kein Schnitt
            // trägt: ihre Höhe gegen das Mittel der Höhen 2,4 cm davor (am Schlüsselbein) und dahinter (am Grat des Trapez)
            brustUnterkante: amSchnitt(0.49, 28),
            schluesselbeinGrube: 10 * (dach(0.51 * gxq, 4.7) - (dach(0.51 * gxq, 7.1) + dach(0.51 * gxq, 2.3)) / 2),
            schulterblatt: tiefe(["rumpf", 0.68, 142], ["rumpf", 0.68, 172], ["rumpf", 0.5, 142]),
            gesaessfalte: tiefe(["rumpf", -0.18, 145], ["rumpf", -0.14, 145], ["rumpf", -0.225, 145]),
            gesaessSpalte: amSchnitt(-0.1, 180),
        };
    }

    // DAS URTEIL DER KALOTTE AM GUSS (w28-kopf-kalotte, gate:mensch-anatomie KALOTTE; die Bänder KOPF_SOLL): an der Kopf-Haut des
    // kahlen Gusses `g` (Ofen L0, hairStyle glatze — die Kappe des Haars gießt sonst mit) die halbe Breite |x| je Band der Kopfhöhe
    // kH (das Kinn = die tiefste Ecke vorn an der Mitte, der Scheitel = die höchste): kalotteBreite = die größte Breite über den
    // Ohren (0,60–0,90 kH) / kH · kalotteHalt / scheitelHalt = die Breite auf 0,76–0,80 und 0,86–0,90 kH / die größte (die Kuppel
    // hält ihre Breite; das spitze Ei verliert sie) · ohrStand = die Breite im Band der Ohren (0,33–0,56 kH) / die größte der
    // Kalotte (das Ohr steht vor der Seite des Kopfs; begraben in ihr liest es ≤ 1).
    function kalotteUrteil(g) {
        var haut = gussNetze(g, false).filter(function (x) {
            return x.k === "haut" && x.j === "head" && x.I;
        })[0];
        if (!haut) return {};
        var P = haut.P,
            n = P.length / 3,
            kinn = Infinity,
            oben = -Infinity,
            i;
        for (i = 0; i < n; i++) {
            if (P[3 * i + 1] > oben) oben = P[3 * i + 1];
            if (P[3 * i + 2] > 0.02 && Math.abs(P[3 * i]) < 0.02 && P[3 * i + 1] < kinn) kinn = P[3 * i + 1];
        }
        var kH = oben - kinn;
        var halb = function (a, b) {
            var m = 0;
            for (var j = 0; j < n; j++) {
                var t = (P[3 * j + 1] - kinn) / kH;
                if (t >= a && t < b) m = Math.max(m, Math.abs(P[3 * j]));
            }
            return m;
        };
        var kal = halb(0.6, 0.9);
        return {
            kalotteBreite: (2 * kal) / kH,
            kalotteHalt: halb(0.76, 0.8) / kal,
            scheitelHalt: halb(0.86, 0.9) / kal,
            ohrStand: halb(0.33, 0.56) / kal,
        };
    }

    // DAS URTEIL DES KOPFS AM GUSS (K57, gate:mensch-anatomie KOPF; die Bänder KOPF_SOLL): am Guss `g` (Ofen L0, `gussNetze`) —
    // augenVorstand = je Augapfel sein Scheitel vor dem Median der Kopf-Haut im Ring 1,0–1,8 Augapfel-Radien um ihn (vor seinem
    // hintersten Punkt), / die Höhe der Kopf-Haut; augeFrei = der Anteil der Iris-Vorderseite, den kein Dreieck der Kopf-Haut nach
    // vorn (+z) verdeckt (beide Seiten der Dreiecke, das Gesetz von three `Ray.intersectTriangle`); haarDeckung = der Anteil der
    // Kopf-Haut über der Haarlinie (`haarH` Pupillen-Abstände über ihrem tiefsten Punkt — der Abstand im Guss: die Mitten der
    // Iris), der den Ton der Kappe trägt (`aTon`); kopfDreiecke = die Dreiecke an Kopf, Augen, Iris und Lidern.
    function kopfGussUrteil(g, haarH) {
        var L = gussNetze(g, false);
        var ecken = function (x) {
            var o = [];
            for (var i = 0; i < x.P.length; i += 3) o.push([x.P[i], x.P[i + 1], x.P[i + 2]]);
            return o;
        };
        var spanne = function (P, d) {
            var a = Infinity,
                b = -Infinity;
            P.forEach(function (p) {
                a = Math.min(a, p[d]);
                b = Math.max(b, p[d]);
            });
            return { a: a, b: b, l: b - a, m: (a + b) / 2 };
        };
        var von = function (k) {
            return L.filter(function (x) {
                return x.k === k;
            }).map(ecken);
        };
        var haut = L.filter(function (x) {
            return x.k === "haut" && x.j === "head" && x.I;
        })[0];
        var tris = 0;
        L.forEach(function (x) {
            if (/^(head|eye[LR]|iris[LR]|lid[TB][LR])$/.test(x.j)) tris += x.I ? x.I.length / 3 : x.P.length / 9;
        });
        // DER RAHMEN DER STRÄHNE (w25-haar-albedo, KOPF_SOLL haarRahmen): der Anteil der Bänder des Haars, die der EINE Leser
        // `haarAchse` als Strähne liest — ohne Band 0. DIE MUTANTE IM MASS (die Linse ist nie vakuös): dieselben Ecken mit der Wurzel
        // × 0,7 (das Gesetz der Ecken gebrochen) — bricht der Leser nicht jedes ihrer Bänder, ist das Maß 0
        var hz = [0, 0, 0];
        L.forEach(function (x) {
            var a = x.k === "hair" && x.o.geometry.attributes;
            if (!a || !a.color || !a.aTon) return;
            var r = haarAchse(a.position.array, a.color.array, a.aTon.array),
                m = Float32Array.from(a.color.array);
            for (var i = 0; i + 3 < a.aTon.count; i += 4) for (var c = 0; c < 6; c++) m[i * 3 + c] *= 0.7;
            hz[0] += r.zahl;
            hz[1] += r.bruch;
            hz[2] += haarAchse(a.position.array, m, a.aTon.array).bruch < r.zahl ? 1 : 0;
        });
        var rahmen = hz[0] && !hz[2] ? hz[0] / (hz[0] + hz[1]) : 0;
        if (!haut) return { augenVorstand: NaN, augeFrei: NaN, haarDeckung: NaN, kopfDreiecke: tris, mundFalte: NaN, haarRahmen: rahmen }; // prettier-ignore
        var hp = ecken(haut),
            hy = spanne(hp, 1),
            I = haut.I,
            vorstand = -Infinity;
        // DAS STACHELHAAR (w28-mensch-samen, KOPF_SOLL haarStachel): der Anteil der Strähnen des Haars, die näher als 60° an der
        // Normale des Kopfs stehen — die Spitze steht um mehr als die halbe Länge der Strähne (sin 30°) höher über der Kopf-Haut
        // als die Wurzel. Die Höhe eines Punkts: sein Abstand längs der Normale der nächsten Ecke der Kopf-Haut (samt der Kappe des
        // Haars, wie der Ofen sie goss); die Wurzel unter der Haut zählt ab der Haut, eine begrabene Strähne sieht niemand. Die
        // Strähne ist der Rahmen des EINEN Lesers `haarAchse`. Eine liegende Strähne (HAAR_STRICH) steht um 90° zur Normale, eine
        // Kreuz-Karte auf der Schale (afro bis w28-mensch-samen: 1,000) in ihr.
        var stachel = [0, 0];
        var hoehe = function (px, py, pz) {
            var bd = Infinity,
                bi = 0;
            for (var h = 0; h < haut.P.length; h += 3) {
                var d2 = (haut.P[h] - px) * (haut.P[h] - px) + (haut.P[h + 1] - py) * (haut.P[h + 1] - py) + (haut.P[h + 2] - pz) * (haut.P[h + 2] - pz);
                if (d2 < bd) (bd = d2), (bi = h);
            }
            return (px - haut.P[bi]) * haut.N[bi] + (py - haut.P[bi + 1]) * haut.N[bi + 1] + (pz - haut.P[bi + 2]) * haut.N[bi + 2];
        };
        L.forEach(function (x) {
            var at = x.k === "hair" && x.o.geometry.attributes;
            if (!at || !at.color || !at.aTon) return;
            var r = haarAchse(x.P, at.color.array, at.aTon.array),
                P = x.P;
            for (var i = 0; i + 3 < at.aTon.count; i += 4) {
                var l = r.achse[i * 2 + 1],
                    q = 3 * i;
                if (!(l > 0)) continue;
                stachel[0]++;
                if (hoehe((P[q + 6] + P[q + 9]) / 2, (P[q + 7] + P[q + 10]) / 2, (P[q + 8] + P[q + 11]) / 2) - Math.max(0, hoehe((P[q] + P[q + 3]) / 2, (P[q + 1] + P[q + 4]) / 2, (P[q + 2] + P[q + 5]) / 2)) > 0.5 * l) stachel[1]++;
            }
        });
        var haarStachel = stachel[0] ? stachel[1] / stachel[0] : 0;
        von("eye").forEach(function (bp) {
            var sx = spanne(bp, 0),
                sy = spanne(bp, 1),
                sz = spanne(bp, 2),
                rb = sx.l / 2;
            var zs = hp
                .filter(function (p) {
                    var d = Math.hypot(p[0] - sx.m, p[1] - sy.m);
                    return d >= rb && d <= 1.8 * rb && p[2] > sz.a;
                })
                .map(function (p) {
                    return p[2];
                })
                .sort(function (a, b) {
                    return a - b;
                });
            vorstand = Math.max(vorstand, (sz.b - (zs.length ? zs[zs.length >> 1] : NaN)) / hy.l);
        });
        // der Strahl nach +z aus o gegen das Dreieck abc: Möller–Trumbore mit der Richtung (0, 0, 1), beide Seiten
        var trifft = function (o) {
            for (var t = 0; t < I.length; t += 3) {
                var a = hp[I[t]],
                    e1 = _sub(hp[I[t + 1]], a),
                    e2 = _sub(hp[I[t + 2]], a),
                    n = _cross(e1, e2),
                    s = n[2] > 0 ? 1 : -1,
                    q = _sub(o, a);
                if (!n[2]) continue;
                var u = s * (q[0] * e2[1] - q[1] * e2[0]),
                    w = s * (e1[0] * q[1] - e1[1] * q[0]);
                if (u >= 0 && w >= 0 && u + w <= Math.abs(n[2]) && -s * _dot(q, n) >= 0) return true;
            }
            return false;
        };
        var irisN = 0,
            frei = 0;
        var iris = von("iris");
        iris.forEach(function (ip) {
            var zc = spanne(ip, 2).m;
            ip.forEach(function (p) {
                if (p[2] <= zc) return;
                irisN++;
                if (!trifft(p)) frei++;
            });
        });
        var ton = haut.o.geometry.attributes.aTon,
            yHaar = hy.a + haarH * (iris.length === 2 ? Math.abs(spanne(iris[0], 0).m - spanne(iris[1], 0).m) : NaN),
            kal = 0,
            bedeckt = 0;
        hp.forEach(function (p, i) {
            if (!(p[1] >= yHaar)) return;
            kal++;
            if (ton && ton.getX(i) === menschTon("haarKappe")) bedeckt++;
        });
        // DIE FALTE UNTER DEM MUND (KOPF_SOLL mundFalte): neben den Lippen (`aTon` lips), vorn — der Anteil der dunklen Ecken
        var farbe = haut.o.geometry.attributes.color,
            lippen = hp.filter(function (p, i) {
                return ton && ton.getX(i) === menschTon("lips");
            }),
            luma = function (i) {
                return 0.2126 * farbe.getX(i) + 0.7152 * farbe.getY(i) + 0.0722 * farbe.getZ(i);
            },
            // nur der Ton der Haut zählt (die Kappe des Haars, die Braue und die Lippe tragen ihren eigenen)
            istHaut = function (i) {
                return ton.getX(i) === menschTon("skin");
            },
            falte = NaN,
            haube = NaN,
            fleck = NaN;
        if (farbe && lippen.length) {
            var lx = spanne(lippen, 0),
                ly = spanne(lippen, 1),
                lz = spanne(lippen, 2),
                toene = [],
                zone = 0,
                dunkel = 0;
            hp.forEach(function (p, i) {
                if (istHaut(i)) toene.push(luma(i));
            });
            toene.sort(function (a, b) {
                return a - b;
            });
            var hell = toene[Math.floor(0.9 * (toene.length - 1))];
            hp.forEach(function (p, i) {
                if (!istHaut(i) || !(Math.abs(p[0] - lx.m) > 0.75 * lx.l && p[1] > ly.a - Math.max(1.5 * ly.l, 0.6 * lx.l) && p[1] < ly.b && p[2] > lz.a - lx.l)) return;
                zone++;
                if (luma(i) < 0.6 * hell) dunkel++; // w28-gesicht: die Verdeckung zählt halb (kopfHaut.verdeckung.staerke 1) — die Falte des Hals-Deckels trägt 0,4–0,6 des hellen Tons, vorher unter 0,4
            });
            falte = zone ? dunkel / zone : NaN;
            // DIE HAUBE UND DER FLECK (w28-gesicht, KOPF_SOLL haarHaube · hautFleck): die Ecken der Kopf-Haut neben und unter dem
            // Mund (vorn, seitlich ab 0,3 Lippen-Breiten, von einer Lippen-Breite unter bis 0,8 über den Lippen: Wange und Kiefer) —
            // haarHaube = der Anteil, der den Ton der Haar-Kappe trägt (das Haar endet an seiner Linie, koerper `haarGrenze`; an
            // main trug der Afro ihn dort ganz) · hautFleck = der Anteil der Haut-Ecken dort unter 60 % des hellen Haut-Tons (die
            // Verdeckung dunkelt, sie fleckt nicht)
            var wangeN = 0,
                haubeN = 0,
                hautN = 0,
                fleckN = 0;
            hp.forEach(function (p, i) {
                if (!(Math.abs(p[0] - lx.m) > 0.3 * lx.l && p[1] > ly.a - lx.l && p[1] < ly.b + 0.8 * lx.l && p[2] > lz.a - lx.l)) return;
                wangeN++;
                if (ton.getX(i) === menschTon("haarKappe")) haubeN++;
                if (istHaut(i)) {
                    hautN++;
                    if (luma(i) < 0.6 * hell) fleckN++;
                }
            });
            haube = wangeN ? haubeN / wangeN : NaN;
            fleck = hautN ? fleckN / hautN : NaN;
        }
        return { augenVorstand: vorstand, augeFrei: irisN ? frei / irisN : NaN, haarDeckung: kal ? bedeckt / kal : NaN, kopfDreiecke: tris, mundFalte: falte, haarHaube: haube, hautFleck: fleck, haarRahmen: rahmen, haarStachel: haarStachel }; // prettier-ignore
    }

    // DIE ANLAGE (w11-koerper): die Hülle des Rumpfs weicht dem ruhenden Arm. Der Arm ruht mit SEINER Hülle am Kern des Rumpfs
    // (`_armRuhe`, ARM_RUHE.luft); was der Rumpf darüber trägt — Haut, Stoff, das Fett-Depot (studios.K1) — und das Depot des
    // Arms schiebt er beiseite, in drei Schritten an der Gestalt der Stufe (Rumpf-Ecke = Gewicht an Rumpf und Wurzel > 0,5):
    //   1) WEICHEN: je Seite die gezeichnete Hülle des Arms (die größte Höhe seiner Ecken jenseits des Saums über seinen Kugeln,
    //      erste Ordnung des Ellipsoids wie `_armRuhe`); jede Rumpf-Ecke, die tiefer liegt als diese Hülle plus `spalt`, weicht
    //      waagrecht zur Mitte des Leibs (nie durch den Arm hindurch), bis sie die Höhe hält — im Saum der Naht (naht ± saum)
    //      eingeblendet;
    //   2) ENTSPANNEN: `entspannen` Runden lang rückt jede Rumpf-Ecke im Umkreis `rand` (längs der Fläche) der gewichenen zur
    //      Mitte ihrer Rumpf-Nachbarn und weicht wieder — die Mulde läuft weich aus, eine gestauchte Falte glättet sich;
    //   3) DAS GESETZ DES STOFFS (TUCH_GESETZ, die Haut unter dem Tuch): keine Ecke des Arms jenseits des Saums liegt weniger als
    //      zwei Luft-Breiten über der Halb-Ebene ihrer nächsten Rumpf-Ecken (im Radius hautM über alle Hüllen, jede im Band
    //      bandM um die nächste) — sonst sinkt die verletzte längs ihrer Normale (frisch aus den Dreiecken), bis zu acht Runden.
    // `huellen`: je Hülle die Lagen (xyz im Raum der Gestalt, Ruhe-Pose — sie werden verschoben), skinIndex, skinWeight und der
    // Index der Dreiecke; `gelenke` die Namen der Gelenk-Indizes. Antwort: die Zahl der Verschiebungen. Leser: der Ofen
    // (bakeMenschInstance, nach dem Kollaps auf die Zeile); das Urteil `armRuheUrteil` (gate:mensch-anatomie RUHE).
    function armAnlage(B, huellen, gelenke) {
        var A = ARM_RUHE,
            P = B.parts,
            W = B.character,
            q = [0, 0, 0],
            seiten = [],
            bewegt = 0;
        var unter = function (n, t) {
            for (; n; n = n.parent) if (n === t) return true;
            return false;
        };
        // je Gelenk-Index seine Klasse (1 Rumpf · 2 rechter Arm · 3 linker Arm), je Hülle und Ecke die Klasse über 0,5 Gewicht
        var klasse = gelenke.map(function (g) {
            return g === "torso" || g === "mensch" ? 1 : /^(arm|elbow|hand)1$/.test(g) ? 2 : /^(arm|elbow|hand)-1$/.test(g) ? 3 : 0;
        });
        // (w28-gestalt, der Leib der Menge ist EIN Netz mit Hand und Schuh: die Hand ist kein Ärmel — eine Ecke über 0,5 Hand-Gewicht
        // misst die Hülle des Arms nicht (nah ist die Hand ein eigenes starres Netz, nie Hülle))
        var istHand = gelenke.map(function (g) {
            return /^hand-?1$/.test(g);
        });
        huellen.forEach(function (h) {
            h.kl = new Uint8Array(h.n);
            h.hd = new Uint8Array(h.n);
            for (var i = 0; i < h.n; i++) {
                var w = [0, 0, 0, 0], wh = 0;
                for (var k = 4 * i; k < 4 * i + 4; k++) {
                    w[klasse[h.si[k]]] += h.sw[k];
                    if (istHand[h.si[k]]) wh += h.sw[k];
                }
                h.kl[i] = w[1] > 0.5 ? 1 : w[2] > 0.5 ? 2 : w[3] > 0.5 ? 3 : 0;
                h.hd[i] = wh > 0.5 ? 1 : 0;
            }
        });
        var laenge = function (x, y, z) {
            return Math.sqrt(x * x + y * y + z * z);
        };
        // die Höhe eines Punkts über dem nächsten Ellipsoid (q: dessen Normale)
        var hoehe = function (E, x, y, z, R) {
            var best = Infinity;
            for (var k = 0; k < E.length; k++) {
                var e = E[k], dx = x - e.t[0], dy = y - e.t[1], dz = z - e.t[2], L = e.li;
                if (dx * dx + dy * dy + dz * dz > (e.R + R) * (e.R + R)) continue;
                var qx = L[0] * dx + L[1] * dy + L[2] * dz, qy = L[3] * dx + L[4] * dy + L[5] * dz, qz = L[6] * dx + L[7] * dy + L[8] * dz;
                var l = laenge(qx, qy, qz) || 1e-9;
                var gx = (L[0] * qx + L[3] * qy + L[6] * qz) / l, gy = (L[1] * qx + L[4] * qy + L[7] * qz) / l, gz = (L[2] * qx + L[5] * qy + L[8] * qz) / l;
                var g = laenge(gx, gy, gz) || 1e-9, d = (l - e.r) / g;
                if (d < best) {
                    best = d;
                    q[0] = gx / g;
                    q[1] = gy / g;
                    q[2] = gz / g;
                }
            }
            return best;
        };
        ["1", "-1"].forEach(function (sd, si) {
            var E = [];
            B.kugeln.forEach(function (kg) {
                if (A.klassen.indexOf(kg.k) < 0 || !unter(kg.n, P["arm" + sd]) || unter(kg.n, P["deltoid" + sd])) return;
                var M = _affVon(kg.n, W);
                E.push({ li: _m3inv(M, 0, new Float64Array(9)), t: [M[9], M[10], M[11]], r: kg.r, R: kg.r * Math.max(laenge(M[0], M[1], M[2]), laenge(M[3], M[4], M[5]), laenge(M[6], M[7], M[8])) });
            });
            // DIE MULDE GILT AUCH DEM STAND (leib-ruhe 21): der Unterarm samt Hand auch in seiner Lage im Stand der Welt
            // (`leibRigPose`, STAND.ruhe: gebeugt, in der Mittelstellung, der Fall zum Lot — dieselbe Rechnung wie `_armRuhe`) — die
            // Hülle des Rumpfs weicht beiden Lagen. Bis hier wich sie nur der Bind-Pose: der Stand drehte die Hand aus der Mulde in
            // den Stoff des Rumpfs (gate:mensch-anatomie innenStand)
            var ebS = P["elbow" + sd].rotation, ex = ebS.x, ey = ebS.y, ez = ebS.z, pyS = (si ? 1 : -1) * STAND.ruhe.pronation, dS = leibEllbogenLot(ez, pyS, si); // prettier-ignore
            ebS.x = ex - STAND.ruhe.ellbogen + (dS ? dS[0] : 0);
            ebS.y = ey + pyS;
            ebS.z = ez + (dS ? dS[1] : 0);
            B.kugeln.forEach(function (kg) {
                if (A.klassen.indexOf(kg.k) < 0 || !unter(kg.n, P["elbow" + sd])) return;
                var M = _affVon(kg.n, W);
                E.push({ li: _m3inv(M, 0, new Float64Array(9)), t: [M[9], M[10], M[11]], r: kg.r, R: kg.r * Math.max(laenge(M[0], M[1], M[2]), laenge(M[3], M[4], M[5]), laenge(M[6], M[7], M[8])) });
            });
            ebS.x = ex;
            ebS.y = ey;
            ebS.z = ez;
            var S = _affVon(P["arm" + sd], W), El = _affVon(P["elbow" + sd], W), H = _affVon(P["hand" + sd], W),
                ax = El[9] - S[9], ay = El[10] - S[10], az = El[11] - S[11], l2 = ax * ax + ay * ay + az * az;
            var Z = {
                E: E,
                kl: 2 + si,
                // die Mitte des Leibs von der Achse des Arms aus (Schulter → Ellbogen → Hand, ihr nächster Punkt), waagrecht
                mitte: function (x, y, z) {
                    var best = null, bd = Infinity;
                    [[S, El], [El, H]].forEach(function (g) {
                        var u = [g[1][9] - g[0][9], g[1][10] - g[0][10], g[1][11] - g[0][11]], uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2] || 1e-9,
                            s = Math.max(0, Math.min(1, ((x - g[0][9]) * u[0] + (y - g[0][10]) * u[1] + (z - g[0][11]) * u[2]) / uu)),
                            c = [g[0][9] + s * u[0], g[0][10] + s * u[1], g[0][11] + s * u[2]], d = (x - c[0]) * (x - c[0]) + (y - c[1]) * (y - c[1]) + (z - c[2]) * (z - c[2]);
                        if (d < bd) {
                            bd = d;
                            best = c;
                        }
                    });
                    return [-best[0], -best[2]];
                },
                // der Anteil im Saum: 0 über naht − saum, 1 ab naht + saum (die Arm-Ecken des Urteils)
                f: function (p, i) {
                    return Math.min(1, (((p[i] - S[9]) * ax + (p[i + 1] - S[10]) * ay + (p[i + 2] - S[11]) * az) / l2 - A.naht + A.saum) / (2 * A.saum));
                },
            };
            var huelle = 0;
            huellen.forEach(function (h) {
                for (var i = 0; i < h.n; i++) if (h.kl[i] === Z.kl && !h.hd[i] && Z.f(h.pos, 3 * i) >= 1) huelle = Math.max(huelle, hoehe(E, h.pos[3 * i], h.pos[3 * i + 1], h.pos[3 * i + 2], 1));
            });
            Z.soll = huelle + A.spalt;
            seiten.push(Z);
        });
        // 1) eine Rumpf-Ecke weicht beiden Armen (bis zu vier Runden) waagrecht zur Mitte des Leibs, je Runde um das Fehlende durch
        // die Steigung der Höhe in dieser Richtung (mindestens 0,3), im Saum um den Anteil f; Antwort: ob sie wich
        // die Lage einer Hülle über der Haut (`h.lage`, w21-leib-bau: der Stoff aus der Haut trägt seine Dicke) — sie weicht bis ihre
        // Höhe über dem Arm um sie größer ist: Haut und Stoff fielen sonst am Bund neben der Hand auf DIESELBE Fläche, und die Haut
        // unter dem Saum stach als Sägezahn durch ihn
        // DIE FOLGE DER LAGEN (w28-mensch-samen, ARM_RUHE.durch): der Arm liegt AUSSEN — die äußerste Lage des Rumpfs liegt ihm am
        // nächsten, die Haut am tiefsten. Jede Hülle weicht, bis sie um die Lagen ÜBER ihr tiefer unter dem Arm liegt (`tief`): die
        // äußerste um ihre Lage (`lageMax`, wie bisher — der Stand der Welt hält den Arm frei), die Haut um zwei, der Stoff
        // dazwischen um seinen Rest zur äußersten mehr. Bis hier wich der Stoff um SEINE Lage tiefer als die Haut: in der Mulde unter
        // dem Arm lag die Haut ÜBER dem Hemd (Ofen L0, Ruhe: 52 / 36 Ecken der Rumpf-Haut über dem Stoff an den schweren Körpern
        // von ARM_RUHE.koerper) — die Welt zeigte den Streifen, sobald der Arm die Mulde freigab.
        // (w28-leib-nah: der Zweig des FALLENDEN Stoffs — eine Hülle ab `faelltAb` über der Haut wich dem Arm nicht — fiel mit seinem
        // einzigen Träger, dem Poncho als Hülle über den Teil-Kugeln; der Poncho ist Stoff aus der Haut und liegt unter dem Arm wie jeder)
        var lageMax = 0;
        huellen.forEach(function (h) {
            var mt = h.m && h.m.material;
            h.haut = !!(mt && mt.userData && mt.userData.__klasse === "haut");
            h.rumpf = false;
            for (var i = 0; i < h.n && !h.rumpf; i++) h.rumpf = h.kl[i] === 1;
            if (h.rumpf && h.lage > lageMax) lageMax = h.lage;
        });
        huellen.forEach(function (h) {
            h.tief = lageMax + Math.max(0, lageMax - (h.haut ? 0 : h.lage || 0));
        });
        var weiche = function (h, o) {
            var hob = false;
            for (var s = 0; s < seiten.length; s++) {
                var Z = seiten[s], f = Z.f(h.pos, o), soll = Z.soll + h.tief;
                if (f <= 0) continue;
                for (var runde = 0; runde < 4; runde++) {
                    var d = hoehe(Z.E, h.pos[o], h.pos[o + 1], h.pos[o + 2], soll);
                    if (d >= soll) break;
                    var u = Z.mitte(h.pos[o], h.pos[o + 1], h.pos[o + 2]), ul = Math.sqrt(u[0] * u[0] + u[1] * u[1]) || 1e-9;
                    var k = (f * (soll - d)) / ul / Math.max(0.3, (u[0] * q[0] + u[1] * q[2]) / ul);
                    h.pos[o] += k * u[0];
                    h.pos[o + 2] += k * u[1];
                    hob = true;
                    if (f < 1) break;
                }
            }
            return hob;
        };
        huellen.forEach(function (h) {
            var gewichen = [], i, c, k;
            for (i = 0; i < h.n; i++) if (h.kl[i] === 1 && weiche(h, 3 * i)) gewichen.push(i);
            if (!gewichen.length) return;
            bewegt += gewichen.length;
            // 2) die Nachbarn aus den Dreiecken, der Umkreis `rand` längs der Fläche (nur Rumpf-Ecken), die Entspannung
            var nb = [], kanten = new Map();
            for (i = 0; i < h.n; i++) nb.push([]);
            for (var t = 0; t < h.idx.length; t += 3)
                for (var e = 0; e < 3; e++) {
                    var a = h.idx[t + e], b = h.idx[t + ((e + 1) % 3)], key = a < b ? a * h.n + b : b * h.n + a;
                    kanten.set(key, (kanten.get(key) || 0) + 1);
                    if (nb[a].indexOf(b) < 0) nb[a].push(b);
                    if (nb[b].indexOf(a) < 0) nb[b].push(a);
                }
            // der Rand einer Hülle (der Saum des Stoffs, der Rand der Haut unter ihm) entspannt sich entlang SEINER Kanten (w21-leib-bau):
            // im Mittel mit seinen inneren Nachbarn zog er sich ungleich ein — der Bund neben der Hand stand als Sägezahn
            var rand = [];
            kanten.forEach(function (z, key) {
                if (z !== 1) return;
                var a = Math.floor(key / h.n), b = key % h.n;
                (rand[a] || (rand[a] = [])).push(b);
                (rand[b] || (rand[b] = [])).push(a);
            });
            var weit = new Float64Array(h.n).fill(Infinity), frei = gewichen.slice();
            for (i = 0; i < frei.length; i++) weit[frei[i]] = 0;
            for (var z = 0; z < frei.length; z++) {
                var v = frei[z];
                for (k = 0; k < nb[v].length; k++) {
                    var w = nb[v][k], dw = weit[v] + laenge(h.pos[3 * w] - h.pos[3 * v], h.pos[3 * w + 1] - h.pos[3 * v + 1], h.pos[3 * w + 2] - h.pos[3 * v + 2]);
                    if (h.kl[w] !== 1 || dw > A.rand || dw >= weit[w]) continue;
                    if (weit[w] === Infinity) frei.push(w);
                    weit[w] = dw;
                }
            }
            // die mittlere Kante des Gewebes (Rumpf-Ecken im Umkreis) gegen die Reichweite: ARM_RUHE.ringe
            var kS = 0, kN = 0;
            for (z = 0; z < frei.length; z++)
                for (k = 0; k < nb[(v = frei[z])].length; k++) {
                    if (h.kl[(w = nb[v][k])] !== 1) continue;
                    kS += laenge(h.pos[3 * w] - h.pos[3 * v], h.pos[3 * w + 1] - h.pos[3 * v + 1], h.pos[3 * w + 2] - h.pos[3 * v + 2]);
                    kN++;
                }
            var runden = kN && (kS / kN) * A.ringe > A.rand ? 0 : A.entspannen;
            var neu = new Float64Array(3 * h.n);
            for (var r = 0; r < runden; r++) {
                for (z = 0; z < frei.length; z++) {
                    var m = [0, 0, 0], n = 0, L = rand[(v = frei[z])] || nb[v];
                    for (k = 0; k < L.length; k++) {
                        if (h.kl[L[k]] !== 1) continue;
                        n++;
                        for (c = 0; c < 3; c++) m[c] += h.pos[3 * L[k] + c];
                    }
                    for (c = 0; c < 3; c++) neu[3 * v + c] = n ? 0.5 * (h.pos[3 * v + c] + m[c] / n) : h.pos[3 * v + c];
                }
                for (z = 0; z < frei.length; z++) {
                    for (c = 0; c < 3; c++) h.pos[3 * frei[z] + c] = neu[3 * frei[z] + c];
                    weiche(h, 3 * frei[z]);
                }
            }
        });
        // 3) das Gesetz des Stoffs: je Runde die Normalen frisch, ein Gitter der Rumpf-Ecken (Kante hautM), je Arm-Ecke die Probe
        var me = leibMassstab(), luft = (2 * TUCH_GESETZ.luftM) / me, rad = TUCH_GESETZ.hautM / me, band = TUCH_GESETZ.bandM / me;
        var schluessel = function (x, y, z) {
            return (Math.floor(x / rad) + 512) * 1048576 + (Math.floor(y / rad) + 512) * 1024 + (Math.floor(z / rad) + 512);
        };
        for (var runde = 0; runde < 8; runde++) {
            var zellen = new Map(), verletzt = 0;
            huellen.forEach(function (h) {
                h.N = _flaechenNormalen(h.pos, h.idx, h.n);
                for (var i = 0; i < h.n; i++) {
                    if (h.kl[i] !== 1) continue;
                    var s = schluessel(h.pos[3 * i], h.pos[3 * i + 1], h.pos[3 * i + 2]);
                    if (!zellen.has(s)) zellen.set(s, []);
                    zellen.get(s).push(h, 3 * i);
                }
            });
            seiten.forEach(function (Z) {
                huellen.forEach(function (ha) {
                    for (var j = 0; j < ha.n; j++) {
                        var o = 3 * j;
                        if (ha.kl[j] !== Z.kl || Z.f(ha.pos, o) < 1) continue;
                        var x = ha.pos[o], y = ha.pos[o + 1], z = ha.pos[o + 2], bd = rad * rad, kand = [], s0 = schluessel(x, y, z);
                        for (var a = -1; a <= 1; a++)
                            for (var b = -1; b <= 1; b++)
                                for (var c = -1; c <= 1; c++) {
                                    var L = zellen.get(s0 + a * 1048576 + b * 1024 + c);
                                    for (var k = 0; L && k < L.length; k += 2) {
                                        var hh = L[k], ii = L[k + 1], d2 = (x - hh.pos[ii]) * (x - hh.pos[ii]) + (y - hh.pos[ii + 1]) * (y - hh.pos[ii + 1]) + (z - hh.pos[ii + 2]) * (z - hh.pos[ii + 2]);
                                        if (d2 >= rad * rad) continue;
                                        kand.push(hh, ii, d2);
                                        if (d2 < bd) bd = d2;
                                    }
                                }
                        var rb = (Math.sqrt(bd) + band) * (Math.sqrt(bd) + band);
                        for (k = 0; k < kand.length; k += 3) {
                            var bh = kand[k], bi = kand[k + 1];
                            if (kand[k + 2] > rb) continue;
                            var hoch = (x - bh.pos[bi]) * bh.N[bi] + (y - bh.pos[bi + 1]) * bh.N[bi + 1] + (z - bh.pos[bi + 2]) * bh.N[bi + 2];
                            if (hoch >= luft) continue;
                            for (c = 0; c < 3; c++) bh.pos[bi + c] -= (luft - hoch) * bh.N[bi + c];
                            verletzt++;
                        }
                    }
                });
            });
            bewegt += verletzt;
            if (!verletzt) break;
        }
        return bewegt;
    }
    // die Normalen einer Fläche je Ecke (die Summe der Dreiecks-Kreuzprodukte, flächengewichtet wie computeVertexNormals), Einheit
    function _flaechenNormalen(pos, idx, n) {
        var N = new Float64Array(3 * n);
        for (var t = 0; t < idx.length; t += 3) {
            var a = 3 * idx[t], b = 3 * idx[t + 1], c = 3 * idx[t + 2],
                ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2],
                vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2],
                nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
            for (var e = 0; e < 3; e++) {
                var v = 3 * idx[t + e];
                N[v] += nx;
                N[v + 1] += ny;
                N[v + 2] += nz;
            }
        }
        for (var i = 0; i < 3 * n; i += 3) {
            var l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1;
            N[i] /= l;
            N[i + 1] /= l;
            N[i + 2] /= l;
        }
        return N;
    }

    // DAS GESICHT AUS DEM GENOM (mensch.K4, rein additiv — ohne seine Dials bleibt jeder Guss byte-gleich): vier Achsen in [0, 1],
    // die der Genom-Roller des Wirts aus der Saat zieht (`_rollHumanoidGenome`), wie die Gesichts-Parameter eines MetaHuman — je
    // Achse ihr Bereich: `auge` die Größe des Auges samt Iris, Pupille und Lidern (der Augapfel tiefer um sein Mehr: die Hornhaut
    // bleibt, wo sie war, augenVorstand hält), `mund` die Breite der Lippen, `braue` die Höhe der Brauen über der Lidspalte (Kopf-
    // Einheiten; den Ton der Braue liest der Ofen an ihren Haaren), `haaransatz` die Höhe der Haar-Kappe (`haarKappe`: die Stirn
    // höher oder tiefer). Die Bereiche halten MENSCH_SOLL und KOPF_SOLL über jede Gestalt der Menge (augapfel, iris, mund ×
    // Breite ±3 %; mundZuPupille ≥ 0,78). Leser: morphAuf (Lab, Ofen, Linse), haarKappe (Ofen L0–L3).
    var GESICHT_GENOM = Object.freeze({
        auge: Object.freeze([0.98, 1.08]),
        mund: Object.freeze([0.97, 1.06]),
        braue: Object.freeze([-0.012, 0.012]),
        haaransatz: Object.freeze([-0.012, 0.008]),
    });
    function gesichtWert(dials, k) {
        var v = dials ? dials[k] : null,
            b = GESICHT_GENOM[k];
        return typeof v === "number" && isFinite(v) ? b[0] + (b[1] - b[0]) * Math.max(0, Math.min(1, v)) : null;
    }
    // die Achsen am Baum (idempotent: jede Größe gegen ihre Basis, gemerkt beim ersten Ruf — die Regler des Labors rufen oft)
    function gesichtAuf(B, dials) {
        var A = B && B.augen;
        if (!A) return;
        // DAS GESICHT WÄCHST MIT DER STATUR, DER SCHÄDEL MIT DEM KOPF (leib-ruhe 27): KOPF_MASS.frau hebt den Kopf der Frau zu ihrer
        // Höhe (ANSUR II, Kopfumfang 549 ÷ 1 629 gegen 572 ÷ 1 756 mm: +3,4 %) — ihr Gesicht nicht (NIOSH 2004, Zhuang & Bradtmiller,
        // Tafel 8: Menton–Sellion 113,4 ÷ 1 629 gegen 122,7 ÷ 1 756 mm, −0,4 %). Die Gruppe des Gesichts nimmt den Zuschlag zurück,
        // um Sn und die Hornhaut gedreht (`__gesichtDreh`, Kopf-Raum); bis hier stand das Gesicht der Frau 3,8 % über ihrem Maß.
        // Nur ein Kopf aus dem Wurf (`kopf` der Zeile, `kopfMass`) trägt den Zuschlag; kopf 1 (der Leib ohne Zeile, die Menge) behält sein Gesicht.
        var GZ = B.gesicht;
        if (GZ) {
            var gd = dials && typeof dials.kopf === "number" && isFinite(dials.kopf) && dials.kopf !== 1 && typeof dials.gender === "number" && isFinite(dials.gender) ? dials.gender : 1; // prettier-ignore
            var sg = 1 / (1 + KOPF_MASS.frau * Math.max(0, Math.min(1, 1 - gd))),
                dr = GZ.userData.__gesichtDreh;
            GZ.scale.set(sg, sg, sg);
            GZ.position.set(0, (1 - sg) * dr[0], (1 - sg) * dr[1]);
        }
        var basis = function (n) {
            return n.userData.__gesichtBasis || (n.userData.__gesichtBasis = { s: n.scale.clone(), p: n.position.clone() });
        };
        var fa = gesichtWert(dials, "auge"),
            fm = gesichtWert(dials, "mund"),
            db = gesichtWert(dials, "braue");
        if (fa !== null)
            [A.eyeL, A.eyeR].forEach(function (e) {
                var b = basis(e);
                e.scale.copy(b.s).multiplyScalar(fa);
                e.position.z = b.p.z - 0.12 * b.s.z * (fa - 1);
            });
        if (fm !== null)
            [A.upperLipRef, A.lowerLipRef].forEach(function (l) {
                l.scale.x = basis(l).s.x * fm;
            });
        if (db !== null)
            [A.browL, A.browR].forEach(function (g) {
                g.position.y = basis(g).p.y + db;
            });
    }

    // AUGEN_VIS — intentional dual iris (Feel-Entscheid .131). Do NOT merge.
    // lab:"gaze-iris" = koerperstudio gaze `_gz` + irisSpeed noise + blinkRate lids.
    // host:"noise-iris" = `_animateHumanoidAugen` irisSpeed sin-noise + blinkRate lids (no gaze).
    // Like TILT_VIS .129 / NEBEL_VIS .128 / STEER_VIS .124: naming the Feel, not Fake-zu.
    // Gaze look-at on Host = Redesign later. MOTION irisSpeed/blinkRate stay the numbers.
    var AUGEN_VIS = {
        lab: "gaze-iris",
        host: "noise-iris",
    };

    // KPMUL_VIS — intentional dual (Feel-Entscheid .141/.142). Do NOT merge.
    // lab:"pd-gain" = koerperstudio phys.kp/kd *= kpMul.
    // host:"map-alpha" = humanoid MOTION_RIG_MAP one-pole when kpMul<1 (.142); kpMul>=1 instant.
    // Tetrapoda Host already reads kpMul (.81) — other species, sibling α, not this Feel merge.
    // Still no MOTION_RIG_MAP kpMul row. Like AUGEN_VIS .131.
    var KPMUL_VIS = {
        lab: "pd-gain",
        host: "map-alpha",
    };

    // W8 — die Gestalten je Rezept (B2c): JEDES Rezept trägt GESTALTEN_JE_REZEPT Individuen (ein neues zählt mit).
    for (var _gid in PRESETS) PORTAL_RENDER_CONFIG.lod.budget.gestalten[_gid] = GESTALTEN_JE_REZEPT;

    // ── 0710-4 (rein additiv) — DER LEIB DES MENSCHEN ALS MASSE: die Dichte des Körpers (kg/m³, mit der Luft der Lunge
    //    knapp unter Wasser). Die Masse eines Menschen ist das Volumen seiner geschlossenen Haut (bauMensch) mal dieser
    //    Zahl — EINE Quelle für jeden Stoß (Wirt: _leibMasse). ──
    // ── Welle LF 09.10. (rein additiv) — DER ARM ALS ANTEIL DER MASSE: ein Arm samt Hand wiegt 5,0 % des Körpers (Dempster
    //    1955: Oberarm 2,8 · Unterarm 1,6 · Hand 0,6 %). Eine Maus-Arm-Aktion bewegt ihn samt Gerät — ihre Ausdauer wächst
    //    mit (m_Arm + m_Gerät) / m_Arm (Wirt: _mausAusdauer; die leere Hand trägt aktionAusdauer). ──
    // ── halten.K5 (rein additiv) — DER STURZ IST ENERGIE: den Aufprall des Leibs (m/s, gemessen im Fang der Landung des
    //    Leib-Lösers) tragen die Beine bis schadlosMs (7,7 m/s: ein Fall aus 3 m, √(2g·3)); darüber kostet jedes J/kg der
    //    Aufprall-Energie ½(v² − schadlosMs²) lebenJeJkg Lebenskraft (Wirt: _loopPhysicsSync). Der bloße Leib (Lebenskraft
    //    134) verliert aus 4 m 11, aus 8 m 56, aus 12 m 101 und stirbt aus 15 m (17,2 m/s). ──
    // ── leib.K2 (rein additiv) — DER SPRUNG AUS MASSE UND KRAFT: die Beine strecken den Leib über den Abdruck-Weg abdruckM
    //    (m, die Streckung von Knie und Hüfte aus der Hocke) mit der Kraft F gegen sein Gewicht, ½ m v² = (F − m g) d, also
    //    v = √(2 d (F/m − g)). Die Sprungkraft der Seele (bewegung.jumpPower, m/s) ist das Abdruck-Tempo, das ihre Beine
    //    IHREM Leib unter der Erd-Schwere refG geben: F = m (refG + v²/2d) mit m der Masse des Leibs, dessen Beine es sind
    //    (nerv-bewegung: bis hier stand dort refKg 89 — „der Mensch der START_PARAMS" —, der gegossene Leib wiegt 80,9 kg,
    //    jeder Sprung stieg 10 % über das Gesetz). Mehr Last über denselben Beinen springt niedriger und kürzer, stärkere
    //    Beine höher und weiter (Wirt: _sprungKraft, _sprungAbdruck). ──
    // ── nerv-bewegung (rein additiv) — DIE KRAFT DER BEINE ÜBER DEM GEWICHT (kraft, dimensionslos): die mittlere Kraft der
    //    Beine im Abdruck über dem Gewicht des Bezugs-Leibs (KOENNEN_BEZUG, `leibKoennen` kraft 1); der Leib trägt sie mal
    //    seinem Können (Φ = kraft × leibKoennen.kraft). Aus ihr fallen Sprint und Sprung (`leibVerben`). Band der Profis:
    //    Samozino 2008 (J Biomech 41:2940, der Hocksprung F̄ = m g (1 + h/h_PO)), Weyand 2000 (J Appl Physiol 89:1991, das
    //    Höchsttempo 6,2–11,1 m/s an 33 Läufern folgt der Kraft — ×1,26 vom langsamsten zum schnellsten —, nie der
    //    Schwungzeit 0,36–0,40 s). Die EINE geeichte Zahl des Gesetzes: 2,0 — die Beine des mittleren Dreißigjährigen tragen im
    //    Abdruck das Doppelte seines Gewichts; START_PARAMS (kraft 1,213) trägt Φ 2,43. ──
    // ── w4-koerper-park (rein additiv) — DIE KOPF-EINHEIT DES MENSCHEN IN DER WELT (m): 8 Kopf-Einheiten sind die Höhe des
    //    Menschen der START_PARAMS (1,7 m); die Gelenk-Einheit des Gusses (labProportionen H = 6) misst 8 · kopfM / H Meter
    //    (`leibMassstab`). Wirt (PLAYER_KH, der Wrap `_buildHumanoidRig`) und Labor (die Bühne des Spiel-Modus in Metern)
    //    lesen DIESE Zahl. ──
    var LEIB = Object.freeze({
        dichteKgM3: 985,
        armAnteil: 0.05,
        sturz: Object.freeze({ schadlosMs: 7.7, lebenJeJkg: 1.15 }),
        sprung: Object.freeze({ abdruckM: 0.4, refG: 9.81 }),
        kraft: 2.0,
        kopfM: 0.2125,
        // DIE KAPSEL DES LEIBS (m, am 1-m-Box-Collider geeicht): fussM die Sohle unter der Mitte der Kapsel, stufeM wie hoch der
        // Leib ohne Sprung aufsteigt, haftM wie weit unter den Füßen er am Boden haftet (nur geerdet, nie im Fall), radiusM der
        // Wand-Radius — der Kontakt-Löser der Welt (`_stepCharacter`, PLAYER_*) und der des Labors (die Park-Boxen) lesen sie.
        kapsel: Object.freeze({ fussM: 0.5, stufeM: 0.6, haftM: 0.25, radiusM: 0.35 }),
    });

    // ── K2 (rein additiv) — DIE WEBUNG je Stoff-Art (Kleid-Zeile `webe`): [Frequenz, Tiefe] der Mikro-Struktur, die die
    //    Stoff-Farbe moduliert (Strick grob, Denim/Baumwolle fein, Leder/Gummi glatt) — EINE Tafel für Labor und Welt. ──
    var WEBE = Object.freeze({
        knit: Object.freeze([90, 0.1]),
        wool: Object.freeze([70, 0.08]),
        denim: Object.freeze([160, 0.06]),
        cotton: Object.freeze([140, 0.06]),
        leather: Object.freeze([24, 0.05]),
        rubber: Object.freeze([24, 0.03]),
    });

    // ── VERHALTEN (Meisterkarte mensch.K2, rein additiv; die Form des Kapitels VERHALTEN in tetrapoda-core) — DER TAG EINES
    //    MENSCHEN als REINE Funktion der Uhr: wer er ist (sein Same, die Rolle seines Hauses aus dem Fachwerk-Plan) und
    //    welche Stunde schlägt, ergibt, wo er sein soll und was er dort tut. Kein Zustand, kein Zufall: derselbe Same und
    //    dieselbe Stunde ⇒ dasselbe Wort (bit-gleich). TAGES_GESETZ trägt die Wenden des Tags in Stunden (0–24): aufstehen
    //    (wach), zum Werk (werk[0]), Mittag (mittag), Feierabend (werk[1]), zu Bett (ruhe); jeder Mensch verschiebt jede
    //    Wende um bis zu ±streuH (aus seinem Samen — das Dorf wacht nicht im selben Atemzug). Die Rollen mit eigenen Stunden
    //    (die Schmiede, die Kirche, das Gasthaus, der Fahrer, die Wache) tragen sie in `rollen`.
    //    DIE ZIEL-KETTE (Breite Leben 10.11., tetrapoda-core ZIEL_GESETZ: Bedürfnis → Ziel → Plan → Wunsch — dieselbe Kette wie
    //    das Tier): die Stunde nennt das BEDÜRFNIS (arbeit · markt · mahl · treff · besuch · heim), jeder ORT des Plans trägt
    //    sein ANGEBOT als Daten (`angebot` je Rolle — der Slot des Fachwerks nennt seine Rolle, der Platz und der Acker sind
    //    Orte wie er; eine Rolle, die das Gesetz nicht nennt, bietet die Zeile `sonst`: jedes neue Viertel der Stadt wird
    //    ohne ein Wort hier ein Ziel), und `tagesBindung` wählt je Mensch seine Orte EINMAL über die Nutzen-Wahl des Leibs
    //    (tetrapoda `zielWahl`: Güte × Nähe, die Menge verteilt sich aus dem Samen): sein WERK (wer in einem Haus mit Rolle
    //    wohnt: sein Haus; sonst ein Ort, der Arbeit bietet — der Markt, ein Acker, die Schmiede, die Burg, die Scheune),
    //    seinen MITTAGSTISCH (vom Werk aus: das Gasthaus, der Markt, die Brotzeit am Werk, `amWerk`, oder der eigene Tisch,
    //    `daheim`), seinen ABEND (der
    //    Treff: Gasthaus, Platz, Kirche — oder die Bank vor der eigenen Tür) und den Markt seines Einkaufs. Die Güte ist
    //    auch das Maß der Menge: so viele zieht der Ort im Verhältnis; `wegM` je Bedürfnis ist der Weg, über den sich die
    //    Nähe halbiert (zielNaehe) — der Tag trägt den Gang hin und zurück. Bis hierher wählte der Wirt den Ort in einer
    //    Wenn-Kette aus drei Berufen (markt → der Platz, feld → der nächste Acker, hof und jeder Rest → die eigene Tür), kein
    //    Fremder ging je zu Schmiede, Burg, Scheune oder Gasthaus: an der Metropole (dorf 7 300, 1 083 Bewohner) standen um
    //    10 Uhr 67 % ohne Ziel vor ihrer Tür, um 13 Uhr 50 % (Probe zielplan, gate:kreatur-takt).
    //    DAS TAGES-GESETZ (Welle tages-gesetz; Leser der Ganglinie: mensch.menge.rhythmus#2, gate:kreatur-takt zielplan): der Tag
    //    der Stadt trägt zwei Spitzen der Wege, den Aufbruch zum Werk am Morgen und die Heimkehr am Nachmittag. Bis hier wendete
    //    jeder Mensch seinen Tag an fünf festen Stunden ± streuH, und Aufstehen und Ruhe waren je ein Weg über die Schwelle: an
    //    stadt-voll stand die Ganglinie in drei Spitzen (6 · 18 · 22 Uhr; 1 470 · 960 · 1 100 Wege je Stunde, Station rhythmus#2).
    //    DER BEGINN DES WERKS je Mensch aus der Verteilung der Abfahrten zur Arbeit (`werkAb`: [von, bis, Anteil %] — US Census, ACS
    //    2009, Table B „Time of Departure to Go to Work“); das Werk dauert so lange wie das des Gesetzes (werk[1] − werk[0]); die
    //    Rollen mit eigenen Stunden behalten sie. AUFSTEHEN UND ZU BETT IM HAUS: der Morgen bis zum Aufbruch ist drinnen, ebenso
    //    der Abend nach der Bank vor der Tür (`_bankWende`: eine Stunde aus dem Samen in höchstens bankH nach der Heimkehr). DIE HEIMKEHR
    //    STREUT: der geteilte Abend am Treff dauert abendTreffH ± 0,25 h, der Mittag liegt in 12 ± 1 Uhr.
    //    DER EINKAUF DES HAUSHALTS (`einkauf`, mensch.menge.bild#2): je Haushalt — die Leute hinter einer Tür — geht EINER am
    //    Markt-Morgen zum Markt (der Wirt fragt den Kern, `tagesEinkaeufer`). Der Markt öffnet um `auf` mit Fahne und Glocke, bis
    //    zum Schluss um 11 Uhr kaufen die Bürger „zur Nothdurfft ihrer Haushaltung“, die Fürkäufer erst danach (Marktordnung
    //    Amberg 1847: April–September 7–11 Uhr, Oktober–März 8–11 Uhr; Laschinger 2024, Verh. Hist. Verein Oberpfalz 164,
    //    S. 103–123). Der Beginn des Einkaufs streut gleich verteilt über die Marktzeit bis zum Schluss (`schluss`, ANGENOMMEN:
    //    die Ordnung nennt den Rahmen, keine Verteilung); er bleibt `dauerH` je Erwachsenem seines Haushalts (Einkauf und Anstehen
    //    je Tag und Befragtem: Pskow 1965 0,50 h; Szalai 1975, Futures 7:394, Table 5 — der EINE Einkäufer trägt die Zeit aller,
    //    die Summe des Budgets bleibt; `tagesEinkaufFuer`), dann trägt er die Ware heim und geht zum Werk. Die Leute des Markts (`marktAuf`: der Händler, der
    //    Kaufmann, das Kontor) stehen ab der Öffnung dort. Bis hier ging jeder Mensch jeden Morgen über den Markt (morgenPlatzH
    //    1 h): an stadt-voll 1 356 Gänge zu 295 Haushalten.
    //    DER BESUCH (mensch.K3 Staffel 2, ≥ 100 m Weg je Tag): die
    //    Bindung nennt die Tür eines anderen Hauses — ein Ort, der Besuch bietet, mindestens besuchFernM von der eigenen Tür
    //    und vom Markt (der Tag trägt den Weg), nah genug, dass er ankommt (wegM.besuch); der Mensch
    //    steht dort besuchH Stunden — nach dem Werk, wo der Abend sie trägt (eine halbe Stunde vor der Ruhe), sonst am
    //    Morgen vor dem Werk (der Einkäufer nach dem Markt), wo die Zeit bis zum Werk sie trägt. Bis w28-ziel-plan wählte der Wirt die Tür
    //    (`besuchStand`: fern von
    //    Tür und Platz, höchstens 60 m von ihnen und dem Werk — mit dem Werk an einem Ort der Stadt trug keine Tür mehr das
    //    Maß, die Suche ging jede Tür durch: die Liste der Metropole rechnete 49 statt 5 s). Das Tempo des Gangs ist das Gesetz des Leibs (koerper
    //    `leibGehen`, Fr 0,25). Leser: der Wirt (`_bewohnerListe`, `_bewohnerSoll`) und gate:kreatur-takt bewohner · zielplan. ──
    var TAGES_GESETZ = Object.freeze({
        wach: 6.5,
        werk: Object.freeze([8, 17]),
        mittag: Object.freeze([12, 13]),
        ruhe: 22,
        streuH: 0.5,
        besuchH: 0.75,
        // DIE ANDACHT (tag-der-bewohner, Meisterkarte 2 mensch.kultur.glaube; Leser: `tagesBindung` der Bau des Glaubens — der Ort,
        // der `andacht` bietet —, `tagesPlan`, `_tagesGrenzen`): zur Abendglocke (`auf`, das Angelus-Läuten um 18 Uhr — morgens,
        // mittags, abends; die Ankunft streut ± streuH aus dem Samen) steht der Fromme `dauerH` Stunden am Bau seines Glaubens, nach
        // seinem Werk und vor seiner Ruhe. Wer fromm ist, sagt sein Same (`anteil`): am Zählsonntag des 30. März 1851 zählte England
        // und Wales 10 896 066 Besuche der Gottesdienste auf 17 927 609 Einwohner, 60,8 % (Census of Religious Worship, Mann 1853) — der
        // Werktag trägt ein Drittel des Festtags (ANGENOMMEN; der Tag kennt noch keine Woche: jeden Abend ist Werktag) → 0,2. Bis hier
        // kannte der Tag keinen Glauben: um 18 Uhr stand keiner an der Kirche.
        // DIE REIHEN DER ANDACHT (`reihe`, Leser: `andachtPlatz`, der Wirt `_bewohnerListe`): die Frommen stehen vor dem Portal in
        // Reihen zu `je`, dem Portal zugewandt — die erste `vorM` vor der Tür, je Reihe `reiheM` weiter (Rücken zu Rücken 36 in = 0,91 m,
        // Lifeway, „Church architecture rules of thumb“: 34 in Minimum); je Platz `platzM` quer — die Kirchenbank gibt 20–24 in =
        // 0,51–0,61 m (ebd.), die Kapsel des Leibs braucht 2 × 0,35 m (LEIB.kapsel): 0,75 m, über dem Band, solange die Kapsel trägt
        // DER BLOCK (`reihen` Reihen zu `je`, `andachtBlock`): die Reihen stehen als EIN Block — trägt der Grund vor der Tür eine Stelle
        // nicht (ein Stand, ein Stück, die Gasse), weicht der ganze Block um halbe Schritte vor und quer, höchstens `weichM`; bis
        // leib-ruhe-1 12 übersprang jede Reihe die belegte Stelle einzeln: am Messort standen 5 Fromme in 3 Reihen zu 1 · 3 · 1
        andacht: Object.freeze({ auf: 18, dauerH: 0.5, anteil: 0.2, streuH: 0.1, reihe: Object.freeze({ vorM: 3, reiheM: 0.91, platzM: 0.75, je: 5, reihen: 3, weichM: 3 }) }), // prettier-ignore
        // DIE TAFEL (tag-der-bewohner, Meisterkarte 2 mensch.nahrung.strom; Leser: `tafelForm` · `tafelnAmPlatz` · `tafelSubstanz`, der
        // Wirt `_ortTafeln` — die Welt stellt sie am Platz, die Liste setzt an ihr): das Mahl und der Abend am Platz haben ihren Ort,
        // den Tisch mit zwei Bänken, an dem man einander gegenüber sitzt. Je Seite `je` Plätze zu `platzM` (das Gedeck: 24 in Minimum,
        // 30 in Optimum = 0,76 m — Panero & Zelnik 1979, „Human Dimension & Interior Space“); die Platte `tischT` tief auf `tischH`
        // (0,72–0,76 m, ANGENOMMEN die Mitte), die Bank `bankH` hoch (DIN EN 581-2: 0,40–0,48 m) und `bankT` tief; die Bank steht so
        // weit vor der Platte, dass die Kapsel des Sitzenden die Platte nicht berührt (`tafelForm`: tischT/2 + LEIB.kapsel.radiusM).
        // Wie viele: so viele Plätze, wie `anteil` der Leute des Orts außer Haus essen (von den 48 %, die um 12.45 Uhr essen —
        // INSEE 2010, Enquête Emploi du temps —, ANGENOMMEN gut die Hälfte; am Messort binden 13 von 51 und 16 von 38 den Platz), höchstens `kappe` Tafeln; zwischen zwei Tafeln `gangM` frei; sie stehen im Platz und an seinem Rand bis
        // `randM` (ANGENOMMEN: der Platz des Dorfs ist schmal, oft von der Gasse geteilt). Wer an ihr isst, isst zur Stunde der Tafel
        // `mahlH` ± `streuH` (ANGENOMMEN: die gemeinsame Mahlzeit beginnt gemeinsam, `_tagesWendenOrt`); der Platz mit Tafel bietet
        // `angebot` (Mahl und Treff wie der Gasthof, `tagesOrte`). Bis hier aß jeder für sich: die Liste stellte ihn an
        // einen Stand des Platzes, und ab leib-ruhe 9 saß er dort am blanken Boden (ein Fremder las die Stunde am Bild nicht).
        // DIE RUNDE (`tafelRunde`): die Plätze vergibt der Haushalt — wer zusammen wohnt, sitzt zusammen, je zwei einander gegenüber
        // (`tafelReihe`); die größte Runde zuerst, an die erste Tafel, die sie ganz fasst — eine Tafel füllt sich, bevor die nächste
        // öffnet. Bis hier vergab die Liste die Plätze in ihrer Folge: um 12.30 Uhr saßen am Messort 7 Esser verstreut über drei Tafeln.
        // DAS GEDECK (`gedeck`, `tafelGedeck`; der Wirt `_tafelGedeckTakt`): was der Haushalt im Vorrat trägt, steht auf dem Tisch — je
        // Esser eine Schüssel mit dem Mus aus der Scheune seines Hofs (`scheuneHalter`) oder dem Brei aus dem Mehlboden des Orts
        // (`mehlbodenHalter`; leer beide, leer der Platz), je Tafel das
        // Brot, wenn der Mehlboden des Orts Mehl trägt (`mehlbodenHalter`), der Krug, wenn der Ort einen Brunnen hat. Die Schüssel
        // `schuesselD` weit, `schuesselH` hoch (gedrechselte Holzschalen, London St Mary Spital spätes 13. Jh.: 171 mm × 40 mm,
        // die Funde 15–23 cm), `vorM` vor der Kante des Essers; der Ring der Innenwand `innen` · D (9 mm, ANGENOMMEN), der Brei gehäuft über den Rand, `brei` · D breit, `breiH` hoch (ANGENOMMEN); Brot und Krug ANGENOMMEN
        // (der Laib 0,22 m, der Krug 0,24 m hoch).
        tafel: Object.freeze({ je: 3, platzM: 0.76, tischT: 0.8, tischH: 0.74, bankH: 0.45, bankT: 0.28, gangM: 1.2, randM: 3, anteil: 0.3, kappe: 8, mahlH: 12, streuH: 0.25, angebot: Object.freeze({ mahl: 8, treff: 8 }), gedeck: Object.freeze({ schuesselD: 0.17, schuesselH: 0.045, innen: 0.9, brei: 0.76, breiH: 0.014, vorM: 0.2, brotD: 0.22, krugD: 0.12, krugH: 0.24 }) }), // prettier-ignore
        // WER SITZT (der Leser: `tagesHaltung` mit `sitzt` — der Wirt reicht, ob sein Stand ein Platz an der Tafel ist): der Akt am
        // Tisch sitzt in seiner Haltung, wer ohne Tafel isst, steht (`haltung`)
        sitzt: Object.freeze({ mittag: "mahl", abend: "gesellig" }),
        // der Gang: zwei Orte eines Menschen liegen wenigstens so weit auseinander, sonst ist die Wende kein Weg (der Wirt bindet
        // sie so, BEWOHNER.gangM; der Richter gate:kreatur-takt bewohner „Wege“); näher am Heim ist ein Ort sein Heim (`_amHeim`)
        gangM: 2,
        // die Bank vor der Tür (`_bankWende`): höchstens so viele Stunden sitzt er nach der Heimkehr draußen (ANGENOMMEN; Band: die
        // Gänge zu Fuß ab 18 Uhr, NHTS 2017 22 % von 18 bis 6 Uhr — National Academies 2025, „Improving Pedestrian Safety at Night“)
        bankH: 1,
        // der Markt-Morgen: die Öffnung und der Schluss (Uhr), wie lange er je Erwachsenem seines Haushalts bleibt; DER GANG ÜBER
        // DEN MARKT (`tagesEinkaufStaende`, `tagesKette`): die Stände seines Einkaufs [Zahl, Anteil %] — die Geschäfte je
        // Einkaufsgang (Ribbeck & Notzon 2017, Passantenbefragung Weißwasser/O.L., BTU Cottbus, Abb. 12, n = 247 mit Zahl: 1 22,8 ·
        // 2 28,8 · 3–5 34,5 · 6 und mehr 1,8; die 3–5 je zu gleichen Teilen) — und der Anteil seiner Zeit, den er an einem Stand
        // steht (`kaufAnteil`: 20–30 % der Zeit eines Einkaufs sind Erwerb, der Rest Gang — Sorensen, PathTracker, Knowledge@Wharton
        // 2006 „Tag Team: Tracking the Patterns of Supermarket Shoppers“)
        einkauf: Object.freeze({ auf: 7, schluss: 11, dauerH: 0.5, staende: Object.freeze([1, 22.8, 2, 28.8, 3, 11.5, 4, 11.5, 5, 11.5, 6, 1.8]), kaufAnteil: 0.25 }), // prettier-ignore
        // die Abfahrten zur Arbeit je Band [von, bis, Anteil %] (ACS 2009 Table B: vor 5 Uhr 4,1 · 5–6 8,3 · 6–7 18,9 · 7–8 28,1 ·
        // 8–9 16,6 · 9–12 10,4; die Abfahrten ab 12 Uhr, 13,8 %, fährt das Band nicht — die späte Schicht tragen nur die Rollen
        // mit Versatz, der Nachtfahrer und der Nachtwächter —, die Anteile gelten normiert über die Bänder bis 12 Uhr)
        werkAb: Object.freeze([4, 5, 4.1, 5, 6, 8.3, 6, 7, 18.9, 7, 8, 28.1, 8, 9, 16.6, 9, 12, 10.4]),
        // wegBudgetH = so viele Stunden geht ein Mensch an einem Tag (das Band der Ankunft zur Stunde, `tagesKette`): das Budget
        // der Wegezeit liegt über Städte, Länder und Jahrhunderte bei gut einer Stunde je Tag (Zahavi 1979, The UMOT Project:
        // 1,1 h; Marchetti 1994, Anthropological invariants in travel behavior: rund 1 h, vom Dorf zu Fuß bis zur Metropole) —
        // ein Weg, der den Aufenthalt an seinem Ziel frisst, liegt jenseits des Bands
        wegBudgetH: 1.1,
        // wegeMax = so viele Wege trägt ein Tag höchstens (mensch.K3: 4–10 Wege je Tag) — der Abend des Spiels
        // (`spielProgramm`) vergibt nur Stände, die der Tag noch trägt (`tagesGaenge`)
        wegeMax: 10,
        // wegTagM = so weit geht ein Mensch an einem Tag wenigstens (mensch.K3 Staffel 2: ≥ 100 m je Bewohner und Tag) — der
        // Häusliche empfängt nur, wessen Gang zum Werk und zurück so weit trägt (`tagesBindung`)
        wegTagM: 100,
        // DAS KIND, DAS HILFT (zuege `kind: "hilft"`, `tagesBindung`): das fleißige Kind hilft am Werk SEINES Hauses — nie an einem
        // fremden Werk, die Tätigkeit heißt „hilft“, nie die des Meisters („arbeit“) —, erst ab kindHilftAbJ Jahren, kindHilftH Stunden
        // am Tag; jedes andere spielt. Die Quelle (The Peel Web, „Factory legislation“, historyhome.co.uk): das Fabrikgesetz von 1833
        // (3 & 4 Will. IV c. 103) ließ kein Kind unter 9 in die Fabrik und Kinder unter 13 höchstens 9 h je Tag und 48 je Woche
        // arbeiten (kindArbeitMaxH: die OBERGRENZE, die Linse gate:mensch-zuege liest sie); das Gesetz von 1844 setzte Kinder unter
        // 13 auf höchstens 6½ h je Tag — das Halbzeit-System, der halbe Tag am Werk (kindHilftH; die Form des Tags, als Mittel
        // ungeeicht) — und senkte das Alter auf 8 (das Alter hier aus 1833, wie die Obergrenze)
        kindHilftAbJ: 9,
        kindHilftH: 6.5,
        kindArbeitMaxH: 9,
        rollen: Object.freeze({
            schmiede: Object.freeze({ werk: Object.freeze([7, 18]) }),
            kirche: Object.freeze({ werk: Object.freeze([7, 19]) }),
            // DER TEILDIENST DES WIRTS (`teildienst` = [Beginn, Dauer] der freien Pause im Werk, `_tagesWenden`): das Gastgewerbe
            // arbeitet täglich höchstens 10 Stunden, der Teildienst unterbricht die Arbeitszeit einmal am Tag für 2 bis 3 Stunden,
            // die Pause steht dem Beschäftigten zur freien Verfügung, nie zwischen 22 und 6 Uhr (Manteltarifvertrag Hotel- und
            // Gaststättengewerbe Niedersachsen, DEHOGA/NGG, gültig ab 1. Mai 2008, § 5.1 und § 5.3) — 10 bis 23 Uhr mit 3 h Pause
            // sind 10 h Arbeit; die Pause liegt nach dem Mittag der Stadt (12 ± 1 Uhr) vor ihrem Feierabend (ANGENOMMEN: die
            // Ordnung nennt die Länge, nicht die Stunde)
            gasthaus: Object.freeze({ werk: Object.freeze([10, 23]), ruhe: 23.6, mittagAmWerk: true, teildienst: Object.freeze([14, 3]) }),
            // DER KAUFMANN STEHT AM MARKT (w28-stadt-grammatik): wer in einem Handelshaus wohnt (die Bauten des Markt-Viertels
            // der Stadt-Grammatik), dessen Werk ist der nächste Platz, der Stände trägt (`werkAm`, binnen wegM.markt) — solange
            // der Wirt dort einen Stand für ihn hat, sonst wie jede Rolle sein Haus. Bis hier arbeitete jede Rolle vor der
            // eigenen Tür: der Markt der Metropole trug 12 Stände und EINEN mit Beruf markt (main, ohne Viertel: 83). DIE LEUTE
            // DES MARKTS (`marktAuf`, tages-gesetz): sein Werk beginnt mit der Öffnung des Markts (TAGES_GESETZ.einkauf.auf), nicht
            // mit den Abfahrten der Stadt — wer kaufen kommt, findet den Stand besetzt
            kaufhaus: Object.freeze({ werkAm: "platz", marktAuf: true }),
            kontor: Object.freeze({ werkAm: "platz", marktAuf: true }),
            // DER HÄNDLER (w28-stadt-grammatik): je Stand des Plans steht EINER hinter der Theke (der Wirt gibt ihm die Rolle wie
            // dem Fahrer, `_bewohnerListe`) — von früh bis zum Abend, das Mittag hält er durch: kein Stand steht leer
            // (`regenfest`: unter dem Dach seines Stands bleibt er auch im Regen, TAGES_GESETZ.regen)
            haendler: Object.freeze({ werk: Object.freeze([7, 18.5]), mittagAmWerk: true, regenfest: true, marktAuf: true }),
            // DER FAHRER (Leiter mensch.netz.verkehr): wer einen Wagen der Stadt fährt (der Wirt gibt ihm die Rolle, `_verkehrAnlegen`), ist
            // von früh bis spät am Steuer — sein Werk ist der Platz seines Wagens, das Mittag fährt er durch; DER NACHTFAHRER
            // lebt denselben Tag um `versatzH` Stunden versetzt (am Steuer von 19 bis 7 Uhr: der Wagen der Stadt fährt bei Tag
            // und bei Nacht, am Platz wechselt die Schicht)
            fahrer: Object.freeze({ werk: Object.freeze([7, 19]), mittagAmWerk: true, haltung: false, regenfest: true }),
            nachtfahrer: Object.freeze({
                werk: Object.freeze([7, 19]),
                mittagAmWerk: true,
                versatzH: 12,
                haltung: false,
                regenfest: true,
            }),
            // DIE WACHE (Soll-Tafel am Prüfplatz): wer am Platz Wache steht (der Wirt gibt die Rolle zwei Bewohnern, wie
            // dem Fahrer), steht von 6 bis 20 Uhr an seinem Punkt — sein Werk und sein Platz sind der Wache-Punkt, das Mittag hält
            // er durch; DER NACHTWÄCHTER lebt denselben Tag um `versatzH` Stunden versetzt (18 bis 8 Uhr) — zu jeder Stunde steht
            // einer draußen, auch um Mitternacht, wenn jeder andere drinnen schläft (`ruhe`)
            // DIE STREIFE (rollen-des-tages, Meisterkarte 2 mensch.macht.megastadt#1): die Wache steht nicht die Schicht lang am
            // Posten — je `jeH` Stunden ihres Werks geht sie ihre RUNDE (`streife`): die ersten `dauerH` Stunden über die Punkte
            // ihres Reviers auf dem Netz der Wege (`orte.streife`, der Wirt stellt sie aus `tagesStreife`), Punkt um Punkt gleich
            // lang, dann zurück an den Posten. Die Runde je Stunde ist die der Nachtwache vor der Polizei: in jeder Runde ruft der
            // Wächter die Stunde (Order of the Mayor and Aldermen of Philadelphia, 7. Juli 1752: „in the Course of each round …
            // call the Hour of the Night“; Smollett 1771, Humphry Clinker: „the watchmen bawling the hour through every street“ —
            // jede Stunde), zwischen zwei Runden hält ihn das Wachhaus am Posten. dauerH = die halbe Stunde (ANGENOMMEN: kein Band
            // der Länge einer Runde; die Linse gate:koerper-kern ROLLEN R2 nennt die Zeit am Posten). Das Revier: `punkte` Punkte
            // des Netzes binnen `radiusM` Weg um den Posten, je zwei `abstandM` auseinander, die nächsten zuerst (`tagesStreife`) —
            // die Runde geht im Schritt (1,4 m/s) gut 130 m, der Rest der Stunde am Posten trägt, was sie länger braucht
            // (ANGENOMMEN, die Welt rafft den Tag; tagesKette rechnet die Gehzeit — wer zum Aufbruch nicht am Posten steht, lässt
            // die Runde aus: „die Runde beginnt am Posten“). Bis
            // rollen-des-tages stand die Wache von 6 bis 20 Uhr an ihrem Punkt: über 1 000 Samen 280 061 Proben „arbeit“ am
            // Werk, 0 Streife.
            waechter: Object.freeze({ werk: Object.freeze([6, 20]), mittagAmWerk: true, haltung: false, regenfest: true, streife: Object.freeze({ jeH: 1, dauerH: 0.5, punkte: 4, radiusM: 60, abstandM: 15 }) }), // prettier-ignore
            nachtwaechter: Object.freeze({
                werk: Object.freeze([6, 20]),
                mittagAmWerk: true,
                versatzH: 12,
                haltung: false,
                regenfest: true,
                streife: Object.freeze({ jeH: 1, dauerH: 0.5, punkte: 4, radiusM: 60, abstandM: 15 }),
            }),
            // DER JÄGER UND DER FISCHER (rollen-des-tages, mensch.nahrung.tier#2): die Rolle trägt ihre TAT (`tat`) — in den
            // Stunden ihres Werks steht sie am Ort, der diese Tat anbietet (`werkAm`: das Revier am Saum der Äcker, das Ufer des
            // nächsten Gewässers — `tagesOrte`), und heißt dort „jagd" oder „fischfang"; der Heimweg trägt die Beute (der Wirt,
            // `_bewohnerBeute`: der Bestand der Tiere am Revier GELESEN und um den Kopf GEÄNDERT, die Beute in den Vorrat seines
            // Werks). Die Stunden: der Morgen ab der Dämmerung (das Wild äst in der Dämmerung, ANGENOMMEN — kein Band der Stunde
            // der Jagd; die Linse nennt die Stunden), das Mittag am Revier. Wie viele jagen: `JAGD.anteil` der Haushalte.
            jaeger: Object.freeze({ werk: Object.freeze([5, 11]), werkAm: "revier", tat: "jagd", mittagAmWerk: true }),
            fischer: Object.freeze({ werk: Object.freeze([4.5, 10.5]), werkAm: "ufer", tat: "fischfang", mittagAmWerk: true }),
            // DAS KIND (ALTER_GESETZ.kindJ; der Wirt gibt die Rolle jedem Bewohner unter 15 J, `_bewohnerListe`): sein Werk ist das
            // Spiel (`spiel`: der Ort seiner Wahl nach dem Angebot `spiel` — der Platz, die Wiese am Acker —, nie das Werk seines
            // Hauses als Arbeit: kein Kind am Amboss), in kürzeren Stunden; der Akt heißt „spiel", die Haltung trägt die Freude
            // (`haltung.spiel`). Bis hier ging jeder Bewohner ans Werk seines Hauses: es gab kein Kind; die erste Fassung band das
            // Spiel an die eigene Tür — an der Stadt (Probe zielplan) standen um 10 Uhr 21,4 % ohne Ziel vor einem Wohnhaus
            // ohne Werk, und die Kinder nahmen den Ring der Türen
            kind: Object.freeze({ werk: Object.freeze([9, 16]), spiel: true }),
        }),
        // DAS ANGEBOT JE ORT (Art → Güte je Bedürfnis): die Rolle eines Slots, der Platz, der Acker; `sonst` jede Rolle, die
        // hier keine Zeile trägt; `daheim` das eigene Haus aus der Sicht seiner Leute (der Tisch, die Bank vor der Tür)
        angebot: Object.freeze({
            wohnhaus: Object.freeze({ besuch: 1 }),
            platz: Object.freeze({ arbeit: 5, markt: 1, mahl: 3, treff: 6, spiel: 4 }),
            feld: Object.freeze({ arbeit: 1, spiel: 1 }),
            scheune: Object.freeze({ arbeit: 2 }),
            schmiede: Object.freeze({ arbeit: 2 }),
            gasthaus: Object.freeze({ arbeit: 2, mahl: 8, treff: 8 }),
            kirche: Object.freeze({ arbeit: 1, treff: 3, andacht: 1 }),
            burg: Object.freeze({ arbeit: 6 }),
            halle: Object.freeze({ arbeit: 6 }),
            turm: Object.freeze({ arbeit: 4 }),
            // (das Revier und das Ufer bieten nur ihre Tat: kein anderer wählt dort sein Werk, seinen Treff — `tagesBindung`)
            revier: Object.freeze({ jagd: 1 }),
            ufer: Object.freeze({ fischfang: 1 }),
            sonst: Object.freeze({ arbeit: 3, treff: 1 }),
        }),
        daheim: Object.freeze({ mahl: 3, treff: 3 }),
        // DIE BROTZEIT: das eigene Werk aus der Sicht dessen, der dort arbeitet — wer keinen Tisch in der Nähe hat, isst am Werk
        // (bis hier ging er mittags heim, wie weit es auch war: an der Metropole war um 13 Uhr jeder Zweite unterwegs, und der
        // Strom über die Fahrbahn hielt einen Wagen eine Minute lang auf 27 m, gate:fahr-leben --verkehr)
        amWerk: Object.freeze({ mahl: 2 }),
        wegM: Object.freeze({ arbeit: 45, markt: 200, mahl: 30, treff: 45, besuch: 45, spiel: 120, andacht: 200 }),
        besuchFernM: 40,
        // DER MARKT ZIEHT MIT SEINEN STÄNDEN (w28-stadt-grammatik): das Angebot eines Platzes an Arbeit, Mittagstisch und
        // Einkauf wächst mit der Zahl der Stände seines Plans — je `staendeBasis` Stände einmal das Angebot der Tafel
        // (mindestens einmal: der Dorfplatz mit zwei, drei Ständen bietet wie bisher). Ein großer Markt zieht von weiter
        // (die Güte verdoppelt, der Halbweg reicht einen Schritt weiter) und trägt mehr: wie viele an ihm stehen, sagt die
        // Fläche vor seinen Ständen (fachwerk `platzAnziehung`, der Wirt stellt den Stand — ist keiner frei, bindet der Kern neu)
        markt: Object.freeze({ staendeBasis: 3, mit: Object.freeze(["arbeit", "mahl", "markt"]) }),
        // DAS VERB DES LEIBS (w28-mensch-menge; Leser: der Wirt `_bewohnerGemuet` → die EINE Emotions-Brücke, gate:koerper-kern
        // VERB): je Akt des Tags (`tagesPlan`) die Haltung, in der sein Leib steht — ein Profil der Bewegung (MOTION): bei der
        // Arbeit über das Werk gebeugt, in der Pause und beim Besuch offen, am Abend müde; der Morgen und jede Rolle mit
        // `haltung: false` (die Wache, der Fahrer am Steuer) stehen neutral. Bis hier schrieb der Wirt den Akt und las ihn nie:
        // jeder Bewohner stand zu jeder Stunde in derselben Haltung.
        // (das Spiel des Abends, SPIEL_GESETZ: der Läufer gebeugt in der Kraft, der Ringer in der Haltung des Kampfs — die Hände vor
        // dem Leib, der Stand breit —, am Brett über den Tisch, der Zuschauer jubelt)
        // (die Tat der Rolle: der Jäger geht gespannt, der Fischer steht über dem Wasser — die Wache trägt keine Haltung, `haltung:
        // false`, am Posten und auf ihrer Runde; im Hieb ficht sie in der Haltung des Kampfs und der Stufe ihres Könnens wie jeder
        // in einer benannten Kunst, LEIB_SATZ.kunst — kunst-am-leib 2: bis hier stand der beste Kämpfer der Stadt, eine Wache,
        // im Zweikampf neutral, 0 Züge). WER ZUSCHAUT, STEHT RUHIG (leib-ruhe 2): der Akt „zuschauen“ trägt kein Profil — bis hier
        // „joy“, die Arme zum Jubel gehoben über den ganzen Abend am Rand des Felds (stadt-voll um 0,8: 8 von 35 mit einem Arm oben)
        haltung: Object.freeze({ arbeit: "pwalk", hilft: "pwalk", mittag: "brotzeit", andacht: "andacht", besuch: "showcase", abend: "sad", spiel: "joy", wettkampf: "pwalk", zweikampf: "fight", brett: "brett", jagd: "pwalk", fischfang: "pwalk", hieb: "fight", haushalt: "pwalk", helfen: "pwalk", gemeinde: "andacht", freizeit: "showcase", essen: "brotzeit" }), // prettier-ignore
        // DIE ZEIT-ART JE AKT (tages-gesetz, Entscheid des Koordinators 25.11.; Leser: gate:mensch-zuege `zuordnen`, die Station
        // mensch.geist.absicht#1): jeder Akt des Tags (`tagesPlan`, das Spiel des Abends) trägt GENAU EINE Art seiner Zeit — die
        // Hauptgruppen der Zeitbudget-Forschung: arbeit (Szalai 1972 „work“; HETUS 2008 Guidelines, Eurostat, Code 1 Erwerb),
        // bedarf (persönlicher Bedarf: Schlaf, Aufstehen und Körperpflege, Mahlzeit — Szalai „personal needs“, HETUS 0),
        // haushalt (der Einkauf — HETUS 36 Einkaufen und Dienste), frei (Besuch, Treff, Bank, Spiel und Zuschauen — Szalai „free
        // time“, HETUS 5–7); der Weg zwischen zwei Orten (HETUS 9) ist kein Akt des Plans. Bis hier las der Zuordner jede wache
        // Viertelstunde im Haus als Freizeit: mit dem Morgen im Haus (tages-gesetz) trug der Ausgeglichene 5,53 h „daheim“ und
        // fiel häuslich (gate:mensch-zuege ausgeglichen 7/16). Das Kind, das am Werk seines Hauses hilft („hilft“), arbeitet: die
        // mithelfenden Familienangehörigen zählen zu den Erwerbstätigen (ILO, ICSE-93, Gruppe 5 „contributing family workers“)
        // (die Tat der Rolle ist Arbeit — der Gang der Streife ist Weg IM Werk, HETUS 2008: „travel as part of/during main job“
        // gehört zum Erwerb, nie zu Code 9; der Hieb der Wache ebenso)
        zeitArt: Object.freeze({ schlaf: "bedarf", morgen: "bedarf", mittag: "bedarf", arbeit: "arbeit", hilft: "arbeit", einkauf: "haushalt", besuch: "frei", abend: "frei", andacht: "frei", spiel: "frei", wettkampf: "frei", zweikampf: "frei", brett: "frei", zuschauen: "frei", streife: "arbeit", jagd: "arbeit", fischfang: "arbeit", hieb: "arbeit", ruhen: "bedarf", essen: "bedarf", haushalt: "haushalt", pflege: "haushalt", besorgen: "haushalt", helfen: "frei", lernen: "frei", gemeinde: "frei", freizeit: "frei", post: "frei", sonst: "frei" }), // prettier-ignore
        // DER REGEN TREIBT INS HAUS (mensch.kopplung.leben S1 der Karte 2; Leser: `tagesPlan`, sein Wirt `_bewohnerSoll` reicht
        // den Regen der Welt, den Kanal `rain` des EINEN Wetter-Felds 0–1): steht der Regen am Ort über der Schwelle eines
        // Menschen (`ab` ± `streuH` aus seinem Samen — das Dorf flieht nicht im selben Atemzug, der Übergang des Worts leert den
        // Platz über seine Sekunden), wird JEDER Akt draußen drinnen — er bleibt daheim (der Schmied in seiner Schmiede, der
        // Wirt im Gasthaus; wer am Platz oder auf dem Acker arbeitet, geht heim); draußen bleibt nur, wessen Arbeit einen
        // Posten hat (die Rolle `regenfest`: der Händler unter dem Dach seines Stands, der Fahrer am Steuer, die Wache). Die
        // Tafel des Wetters (phyto WX_GESETZ.rain): klar 0 · nebel 0 · bewoelkt 0,12 · regen 0,6 · sturm 1 — bei Wolken bleibt
        // jeder draußen, bei Regen und Sturm jeder drinnen. Bis hier kannte der Tag kein Wetter: im Sturm stand der Markt
        // mittags so voll wie in der Sonne; bis zum Bild am Genesis-Ort (Radeon, Regen um 13:16 Uhr) ging nur die Muße heim —
        // 31 von 77 standen bei der Arbeit im Regen auf dem Platz.
        // DER WEG MIT ZIEL (absage, mensch.menge.bild#2): wer zum Markt oder zu Besuch geht, sagt im Regen nur so oft ab, wie
        // das Band der Pendler es misst — Cools, Moons, Creemers & Wets 2010 (TRR 2157, Tab. 3/4, „Rain“, Trip Cancellation,
        // Erwartung über die Klassen 1–25 · 26–50 · > 50 %): Einkauf 16,2 %, Freizeit 14,4 % — nie jeder. Bis hier ging bei
        // Niesel 0,2 jeder Einkäufer heim: am Auge stadt-voll (Radeon, 8,05 Uhr) 533 drinnen, 87 im Bild.
        regen: Object.freeze({ ab: 0.3, streuH: 0.15, absage: Object.freeze({ einkauf: 0.162, besuch: 0.144 }) }),
        // DIE JAGD (rollen-des-tages, mensch.nahrung.tier#2; Leser: `tagesOrte` das Revier, `tagesJagdHaushalte` der Wirt
        // `_bewohnerListe`, `tagesBeute` der Wirt `_bewohnerBeute`): anteil = so viele der Haushalte einer Siedlung tragen einen
        // Jäger (und wo ein Ufer ist, ebenso viele einen Fischer) — die unterste Stufe über null der Abhängigkeit einer
        // Gesellschaft von der Jagd im Ethnographic Atlas (Murdock 1967, Spalte 3: Stufen 0–5 · 6–15 · 16–25 … %): 6 %; der
        // Anteil der Kost als Anteil der Haushalte ANGENOMMEN. revierM = so weit hinter dem äußersten Acker (dem Saum, an dem
        // der Wald beginnt) liegt das Revier (ANGENOMMEN). beute = der Anteil der Jagdtage, an denen der Jäger Fleisch heimbringt:
        // die Ju/'hoansi an weniger als 27 % (Lee 1979), die Hadza großes Wild an 1 von 30 Jäger-Tagen (Hawkes, O'Connell &
        // Blurton Jones 1991: 3 %) — das Gesetz nimmt den Rand für jedes Fleisch, 0,27; ein Kopf je Beute. Der Fang des Fischers
        // liest einen Bestand der Fische, den die Welt erst mit mensch.nahrung.tier#5 trägt: bis dahin heißt seine Tat
        // „fischfang“ ohne Beute (`tagesBeute` nennt null — kein Fang aus dem Nichts).
        // DIE ZAHL DER JÄGER (mensch.nahrung.tier S2 „≥ 1 Jagd je Tag“): das Band der Stufe ist 6–15 % (`anteil` · `anteilMax`);
        // innerhalb seiner trägt die Siedlung so viele Jäger-Haushalte, wie `jeTag` Jagden je Tag im Mittel der Woche brauchen — je
        // Jäger seine Jagdtage nach dem Gesetz der Woche (`tagesFrei`: der Sonntag ist sein Ruhetag, der Samstag nach dem Soll seines
        // Alters). Bis hier trug jede Siedlung unter 25 Haushalten EINEN Jäger: seit der Woche jagte er an 5,3 von 7 Tagen (0,75 je Tag).
        jagd: Object.freeze({ anteil: 0.06, anteilMax: 0.15, jeTag: 1, revierM: 60, beute: Object.freeze({ jagd: 0.27 }) }),
        // DER CHARAKTERZUG (Meisterkarte 2 mensch.geist.absicht S1; Leser: `tagesPlan` und `tagesBindung`, ihr Wirt
        // `_bewohnerSoll` und `binden`): jeder Mensch trägt aus seinem Samen EINEN Zug (`tagesZug`, die Anteile `anteil`), und
        // der Zug ändert die Wenden und die Ortswahl seines Tags. Der Zug ist die EINE Quelle der Abweichung, streuH bleibt das
        // Rauschen der Wende. fleissig: früher ans Werk (werkVorH) und länger (werkNachH), das Mittag am Werk; gesellig: der
        // Abend am Treff (das eigene Haus bietet den Abend nur mit daheimTreff) und länger (ruheNachH, die Ruhe bleibt vor
        // Mitternacht) — mit daheimTreff allein änderte sich der Tag von 6 der 24 Geselligen im Dorf der Linse, weil die
        // Bindung die meisten schon an den Treff band (main ↔ Kopf, je 15 min); haeuslich: der Abend daheim (jeder Treff
        // außer Haus × treffMal), der Einkauf × morgenMal. DER HÄUSLICHE EMPFÄNGT (absicht-zug, `empfaengt`; Leser:
        // `tagesBindung`, `tagesPlan`, `spielGaesteWahl`): der Besuch seines Abends ist bei ihm, drinnen — er geht zu keinem, und
        // das Spiel des Platzes nimmt ihn nicht als Nachbarn in den Ring der Zuschauer. Nur wessen Tag ohne den Gang zum Besuch
        // keine wegTagM trägt (der Heimwerker, das Kind, das daheim spielt) oder dessen Abend keinen Besuch trägt, geht wie
        // jeder: der Besuch ist dort der Weg des Tags (≥ 100 m, mensch.K3 Staffel 2; mit `besuch: false` ging der häusliche
        // Wirt 3 Wege und 25 m, gate:kreatur-takt bewohner, gasthaus #419347). Bis hier band der Wirt den Häuslichen wie jeden
        // an den Besuch (0,75 h) und an den Ring des Spiels (~1 h): an der Stadt (GTX, erste 100) las der blinde Zuordner 0 von
        // 29 Häuslichen häuslich, ohne beide 19 von 22 Erwachsenen. DAS BAND DES HÄUSLICHEN (äußere Quelle; Leser: gate:mensch-zuege
        // FREI_DAHEIM_Q, die Station mensch.geist.absicht#1): Erwachsene verbringen im Mittel 0,74 ihrer Freizeit daheim — ATUS
        // 2019 Table 11A (15 J und älter, Freizeit und Sport 5,19 h je Tag): Fernsehen 2,81 · Lesen 0,27 · Ruhe 0,31 · Spiel und
        // Computer 0,43 = 3,82 h im Haus; Band 0,74–0,80, wenn die halbe Geselligkeit (0,64 h) daheim liegt (ANGENOMMEN: die
        // Zuordnung der Tätigkeit zum Ort, ATUS druckt keine Tafel je Ort). Der Häusliche liegt darüber — ≥ 0,89 seiner Freizeit
        // und ≥ 2 h frei daheim —, treffMal 0 und `empfaengt` halten ihn dort (am Kandidaten 8f075dca, GTX, 100 Bewohner: 27 von
        // 29 Häuslichen). DAS KIND TRÄGT DEN ZUG IN SEINER FORM (`kind`): das
        // häusliche spielt daheim, das fleißige hilft am Werk seines Hauses (der Akt „arbeit“, das Mittag am Tisch), das
        // gesellige und das ausgeglichene spielen am Ort ihrer Wahl und tragen den Zug am Abend. Bis hier spielte jedes Kind
        // am Ort seiner Wahl, das fleißige nur länger: 16 von 36 Kindern trafen ihren Zug. Wer einen Posten hat (die Rolle
        // `regenfest`: der Händler, der Fahrer, die Wache), hält seine Schicht — der Zug VERLÄNGERT sie nur (der Fleißige steht
        // früher und länger an ihr, die Schicht bleibt besetzt). DER FLEISS HÄLT SEINE STUNDEN in jeder Rolle: das Werk des
        // Fleißigen dauert die Stunden seiner Rolle + werkVorH + werkNachH (die Wende streut, die Dauer nicht); was die Ruhe am
        // Abend nicht trägt, beginnt er früher, was der Einkauf am Morgen nimmt, hängt er an. Bis hier trug der Posten keine
        // Stunde (Händler 0,12 h über dem Maß, Fahrer 0), der Wirt 1,1 h (die Ruhe schnitt den Abend), der fleißige Einkäufer
        // in 251 von 997 Samen unter 1,5 h (der Tag aus `tagesPlan`, je Rolle 4 000 Samen). Bis hier
        // verschob der Same jede Wende nur symmetrisch um ±streuH und die Bindung wählte jeden nach derselben Güte: ein
        // blinder Zuordner traf an 100 Bewohnern eines Dorfs 0,19 (Zufall 0,25), mit dem Zug 0,72 (gate:mensch-zuege).
        // DER GETEILTE ABEND (mensch-zahlen, absicht S1 an der Stadt): ausgeglichen geht aus wie der Gesellige (daheimTreff) und
        // bleibt `abendTreffH` Stunden am Treff, den Rest seines Abends sitzt er vor seiner Tür (`tagesPlan`); der Häusliche
        // geht abends nicht aus (treffMal 0: das Los der Nutzen-Wahl kennt keinen Treff außer Haus). Bis hier trug der
        // Ausgeglichene KEIN Gesetz (`{}`): das Los band ihn an den Treff oder an sein Haus, und er saß dort den ganzen Abend
        // wie der Gesellige oder der Häusliche — an der Stadt (dorf 7 300, die ersten 100, GTX 1050) las der blinde Zuordner 21
        // von 27 Ausgeglichenen als gesellig (Treff 3,5–6 h) und 5 von 29 Häuslichen (treffMal 0,1 über Dutzende Treffs der
        // Stadt: jedes Haus mit Rolle bietet `sonst.treff`), Anteil 0,54.
        zuege: Object.freeze({
            anteil: Object.freeze({ gesellig: 0.25, fleissig: 0.25, haeuslich: 0.25, ausgeglichen: 0.25 }),
            gesellig: Object.freeze({ daheimTreff: 0.5, ruheNachH: 1 }),
            fleissig: Object.freeze({ werkVorH: 1, werkNachH: 1.5, mittagAmWerk: true, kind: "hilft" }),
            haeuslich: Object.freeze({ treffMal: 0, morgenMal: 0.5, empfaengt: true, kind: "daheim" }),
            ausgeglichen: Object.freeze({ daheimTreff: 0.5, abendTreffH: 1.5 }),
        }),
        // DIE WOCHE UND DAS ALTER (Meisterkarte 2 mensch.geist.tag S2 „≥ 12 Akte, Wochentag ≠ Feiertag, Kind und Alter anders“; Leser:
        // `tagesPlan` · `_tagesGrenzen` über `_tagesWoche`, der Wirt reicht `orte.tag` (der Tag der Welt) und `orte.jahre`). Der Tag
        // eines Menschen ist eine Funktion von Same × Alter × Wochentag × Stunde × Rolle × Ort: die Stunde legt die Wenden, der
        // WOCHENTAG (tag mod 7; 0–4 Werktag, 5–6 Wochenende) und das ALTER wählen, was in ihnen geschieht. Das Band ist die
        // Zeitverwendung der Erwachsenen (BLS, American Time Use Survey 2025, Jahresmittel, Bevölkerung ab 15 J, Stunden je Tag,
        // jede Kategorie samt ihrer Wege): Tafel 1 (gesamt), Tafel 2 (Werktag · Wochenende und Feiertag), Tafel 3 (je Altersklasse).
        // Die Kategorien in der Folge `kat`: Körperpflege und Schlaf · Essen und Trinken · Haushalt · Einkauf und Dienste · Sorge
        // um den Haushalt · Hilfe außer Haus · Erwerb · Bildung · Verein, Bürgerpflicht und Glaube · Freizeit und Sport · Post und
        // Gespräch in die Ferne · Sonstiges. Das Soll je Mensch und Tag ist die Zeile seines Alters × (Tag-Art ÷ gesamt) je Kategorie
        // (die Tafeln drucken Alter und Tag-Art je für sich; das Produkt ANGENOMMEN, auf 24 h normiert). Das Kind unter 15 J liegt
        // außerhalb des Universums der Erhebung: sein Tag bleibt der seiner Rolle (`rollen.kind`). WER ARBEITET (`_tagesWoche`): die
        // Rolle ohne eigene Stunden arbeitet an einem Tag mit der Wahrscheinlichkeit Soll(Erwerb) ÷ die Stunden ihres Werks (aus dem
        // Samen und dem Tag); die Rolle mit eigenen Stunden ruht am `ruhetag` ihrer Rolle (`ruhetag` hier, sonst Sonntag 6), der
        // Posten (`regenfest`) hält jeden Tag. Am freien Tag füllt das Werk-Fenster der Rest des Solls (Soll − was die festen
        // Wenden schon tragen), am Abend daheim (nach der Bank, drinnen) ebenso — die Akte je Kategorie `akt` (draußen: `draussen`,
        // nur am freien Tag; `abendAkt` der Abend drinnen). Bis hier sagte die Stunde allein den Akt: 13 Akte an jedem Tag gleich,
        // Haushalt, Sorge, Hilfe, Bildung, Post und Sonstiges leer — die größte Abweichung je Kategorie 1.
        woche: Object.freeze({
            werktage: 5,
            ruhetag: Object.freeze({ kirche: 0, gasthaus: 0 }),
            sonntag: 6,
            kat: Object.freeze(["koerper", "essen", "haushalt", "einkauf", "pflege", "helfen", "arbeit", "lernen", "gemeinde", "freizeit", "post", "sonst"]), // prettier-ignore
            gesamt: Object.freeze([9.8, 1.21, 1.99, 0.69, 0.49, 0.15, 3.32, 0.44, 0.28, 5.16, 0.19, 0.27]),
            werktag: Object.freeze([9.53, 1.16, 1.88, 0.67, 0.53, 0.15, 4.26, 0.55, 0.21, 4.6, 0.2, 0.27]),
            wochenende: Object.freeze([10.44, 1.33, 2.26, 0.74, 0.41, 0.16, 1.11, 0.18, 0.45, 6.48, 0.18, 0.27]),
            // je Altersklasse [ab J, Zeile] (Tafel 3; 75 J und älter: Bildung „≈ 0“ → 0)
            alter: Object.freeze([
                Object.freeze([15, Object.freeze([10.93, 1.18, 0.71, 0.38, 0.07, 0.06, 0.71, 3.45, 0.51, 5.66, 0.18, 0.16])]),
                Object.freeze([20, Object.freeze([10.44, 1.13, 1.37, 0.62, 0.41, 0.07, 3.85, 0.88, 0.19, 4.67, 0.17, 0.21])]),
                Object.freeze([25, Object.freeze([9.82, 1.13, 1.58, 0.59, 0.79, 0.04, 4.58, 0.42, 0.13, 4.5, 0.11, 0.29])]),
                Object.freeze([35, Object.freeze([9.4, 1.16, 1.98, 0.72, 1.23, 0.09, 4.83, 0.09, 0.17, 3.89, 0.12, 0.32])]),
                Object.freeze([45, Object.freeze([9.49, 1.22, 2.18, 0.66, 0.51, 0.27, 4.7, 0.03, 0.25, 4.3, 0.17, 0.23])]),
                Object.freeze([55, Object.freeze([9.67, 1.19, 2.18, 0.75, 0.16, 0.24, 3.83, 0.04, 0.28, 5.21, 0.19, 0.26])]),
                Object.freeze([65, Object.freeze([9.63, 1.27, 2.74, 0.88, 0.13, 0.25, 1.14, 0.03, 0.46, 6.9, 0.31, 0.28])]),
                Object.freeze([75, Object.freeze([9.87, 1.49, 2.73, 0.82, 0.09, 0.14, 0.26, 0, 0.42, 7.39, 0.41, 0.37])]),
            ]),
            // der Akt je Kategorie im freien Fenster und am Abend daheim; draußen = die Kategorie geht außer Haus (nur am freien Tag)
            akt: Object.freeze({ koerper: "ruhen", essen: "essen", haushalt: "haushalt", einkauf: "besorgen", pflege: "pflege", helfen: "helfen", lernen: "lernen", gemeinde: "gemeinde", freizeit: "freizeit", post: "post", sonst: "sonst" }), // prettier-ignore
            abendAkt: Object.freeze({ freizeit: "abend" }),
            morgenAkt: Object.freeze({ koerper: "morgen" }),
            morgenFolge: Object.freeze(["koerper", "essen", "haushalt", "pflege", "lernen", "post", "sonst", "freizeit"]),
            draussen: Object.freeze(["gemeinde", "einkauf", "helfen"]),
            // die Folge im freien Fenster (draußen zuerst, die Freizeit am Treff zuletzt — sie geht in den Abend über) und am Abend
            fensterFolge: Object.freeze(["gemeinde", "einkauf", "helfen", "haushalt", "pflege", "lernen", "post", "sonst", "koerper", "essen", "freizeit"]), // prettier-ignore
            abendFolge: Object.freeze(["essen", "haushalt", "pflege", "lernen", "post", "sonst", "freizeit", "koerper"]),
            // die Kategorie je Akt des Plans (der Weg zählt zum Akt an seinem Ziel, wie in Tafel 1)
            katVon: Object.freeze({ schlaf: "koerper", morgen: "koerper", ruhen: "koerper", mittag: "essen", essen: "essen", haushalt: "haushalt", einkauf: "einkauf", besorgen: "einkauf", pflege: "pflege", helfen: "helfen", arbeit: "arbeit", hilft: "arbeit", streife: "arbeit", jagd: "arbeit", fischfang: "arbeit", hieb: "arbeit", lernen: "lernen", andacht: "gemeinde", gemeinde: "gemeinde", besuch: "freizeit", abend: "freizeit", freizeit: "freizeit", spiel: "freizeit", wettkampf: "freizeit", zweikampf: "freizeit", brett: "freizeit", zuschauen: "freizeit", post: "post", sonst: "sonst" }), // prettier-ignore
        }),
        // DAS SPIEL DES ABENDS AUF DEM PLATZ (Meisterkarte 2 mensch.kopplung.sport S1 „Abend: Spiel auf dem Platz · Wahl folgt Alter und
        // Rolle · Anteil im Spiel 5–15 %“; Leser: `tagesPlan` · `_tagesGrenzen` · `_tagesWoche` über `_tagesSpiel`). Ob ein Mensch an
        // einem Tag nach dem Werk auf den Platz geht und wie lange, wählen sein Alter und seine Rolle: der ERWACHSENE (ab 15 J) nach der
        // Zeitverwendung (BLS ATUS 2025, Tafel 1: Sport, Bewegung und Spiel — 23,4 % am Tag, 1,47 h je Teilnehmer, 0,34 h im Mittel),
        // das KIND (`rollen.kind`) nach der Zeitverwendung der Kinder (ONS, UK Time Use Survey 2014–15, 8–15 J: Sport und Bewegung
        // 33 min am Tag, am Tag dabei 38,8 % der Jungen und 26,4 % der Mädchen — Mittel 32,6 %, je Teilnehmer 33 ÷ 0,326 = 1,69 h);
        // der POSTEN (`regenfest`: Händler, Fahrer, Wache) hält seine Schicht. Er beginnt um `ab` ± `streuH` (aus dem Samen des Tags),
        // nie vor seinem Feierabend, und endet vor der Ruhe; die Stunden zählen zur Freizeit (Tafel 1: Sport liegt in „Freizeit und
        // Sport“) — der Abend drinnen trägt den Rest des Solls. Der Regen schickt ihn heim (`regen.absage` kennt kein Spiel).
        spielAbend: Object.freeze({
            ab: 17.5,
            streuH: 1,
            minH: 0.25,
            erwachsen: Object.freeze({ anteil: 0.234, dauerH: 1.47 }),
            kind: Object.freeze({ anteil: 0.326, dauerH: 1.69 }),
        }),
    });
    // DER ZUG EINES MENSCHEN (TAGES_GESETZ.zuege): rein aus dem Samen — der Name seines Zugs
    function tagesZug(same) {
        var A = TAGES_GESETZ.zuege.anteil,
            u = _tagZahl(same, "zug"),
            last = null;
        for (var k in A) {
            last = k;
            if ((u -= A[k]) < 0) return k;
        }
        return last;
    }
    // DER LEIB LIEST SEINEN SATZ (leib-liest-satz — mensch.menge.seuche 1 · mensch.sport.kunst 1 · mensch.kopplung.leib 1): Haltung
    // und Tracht eines Menschen sind EINE Funktion seines ganzen Satzes — Akt und Rolle (TAGES_GESETZ), Gesundheit (`krank`), Können
    // (`uebung`), das Wetter an seinem Ort. Die Haltung ist ein NAME: das Profil des Akts, dahinter je Zusatz des Satzes ein Wort
    // (`trenner`: „sad/krank“, „pwalk/lehrling“); sein Profil rechnet `leibSatzProfil` aus der Tafel der Bewegung (das Buch des Körpers
    // ist Vertrag — eine neue Zeile in MOTION gäbe es nie, der Zusatz ist ein Delta über dem Grund). Bis hier las die Haltung nur Akt
    // und Rolle: der Kranke saß wie der Gesunde, der Lehrling stand wie der Meister, der Winter trug den Schnitt des Sommers.
    var LEIB_SATZ = Object.freeze({
        trenner: "/",
        // DER KRANKE — Lasselin et al. 2020 (Brain Behav Immun 84:147–153, Tab. 1; LPS 2 ng/kg gegen Placebo, 19 Gesunde, Kinect v1
        // auf 5,5 m): GEMESSEN IM GEHEN — darum EINE Zeile für Stand und Gang. `pose` je Achse des Profils das Delta in rad (headX +
        // senkt den Kopf, kneeL/R + beugt, armLX/RX + streckt): der Kopf 2,50° tiefer [1,0; 4,1], das Knie 1,86° weniger gebeugt
        // („less knee flexion“ [1,0; 2,7]), die Streckung des Arms 1,50° weniger [0,8; 2,2]; Rumpf und Schulter ohne Befund. `tempo`
        // das Gehen −0,185 m/s [−0,243; −0,126] (der erste Lauf im eigenen Tempo), absolut (ANGENOMMEN: die Studie druckt kein Mittel
        // des Placebos). Schrittlänge und Schrittzeit tragen KEINE eigene Zahl: sie folgen aus dem Tempo im EINEN Gang-Gesetz
        // (tetrapoda `gangSchritt`) — geprüft gegen den Doppelschritt −0,093 m [−0,117; −0,070]; die Schrittzeit +27,9 ms [13,1; 42,7]
        // mittelt zwei Läufe am Metronom (76 Schritte/min, feste Kadenz) mit dem freien (gate:mensch-anatomie gang.krank).
        krank: Object.freeze({ pose: Object.freeze({ headX: 0.0436, kneeL: -0.0325, kneeR: -0.0325, armLX: -0.0262, armRX: -0.0262 }), tempo: -0.185 }), // prettier-ignore
        // DIE BÄNDER DES GANGS im fernen Satz (`leibSatzBand`): je Wort eines, das den Gang ändert, ein Band — der Gesunde, der Kranke
        baender: Object.freeze([null, "krank"]),
        // DAS KÖNNEN — die Kunst, die ein Akt übt (`kunst`: „haupt“ die Kunst seines Werks, LEBENSLAUF.uebung), und seine Stufe auf
        // der Skala des Könnens (1 = das Band der Guten): der Lehrling unter 0,5 geht im Takt seines Könnens — die Zeit je Akt ist
        // ∝ 1/Können (Newell & Rosenbloom 1981, das Potenzgesetz der Übung), sein Profil im `takt` der Stufe (×freq: der Rhythmus
        // des Stands); der Meister ab 1 steht im Profil des Akts (sein Takt ist der der Guten).
        // Die Tat der Rolle (rollen-des-tages) ist ihr Werk: die Jagd und der Fischfang üben die Kunst des Werks („haupt“) — der
        // Jäger, der sein Handwerk nicht kann, steht am Revier im Takt des Lehrlings wie der Lehrling am Werk.
        kunst: Object.freeze({ arbeit: "haupt", zweikampf: "kampf", brett: "brett", jagd: "haupt", fischfang: "haupt", hieb: "kampf" }),
        // DIE STUFEN DES KÖNNENS (kunst-am-leib, mensch.sport.kunst 1): jeder Akt einer Kunst trägt seine Stufe als Wort — der
        // Lehrling unter 0,5, der Geselle unter 1, der Meister im Band der Guten (die Schwellen der Station: Anfänger < 0,5, Meister
        // ≥ 1) —, und jede Stufe liest das EINE Gesetz des Könnens (`koennen`, `leibKunst`) an ihrem Können `k`. Der Name ist die
        // Naht: der nahe Leib und der ferne Satz (je Name gebacken) lesen dieselbe Stufe. Bis hier trug nur der Lehrling ein Wort,
        // und es las allein den Takt (×0,5): der Meister streute seine Züge wie der Lehrling, der Kampf zeigte nichts.
        stufe: Object.freeze([
            Object.freeze({ wort: "lehrling", unter: 0.5, k: 0.5 }),
            Object.freeze({ wort: "geselle", unter: 1, k: 0.75 }),
            Object.freeze({ wort: "meister", unter: Infinity, k: 1 }),
        ]),
        // DAS GESETZ DES KÖNNENS AM LEIB (kunst-am-leib — woran man aus 3–8 m sieht, ob einer seine Kunst beherrscht): das Können
        // k der geübten Kunst formt die Bewegung des Tuns. Je Größe [Meister, Lehrling] an den Ankern k = 1 und k = 0,5, linear in
        // (1 − k), außerhalb gehalten. Das Tempo ist das Potenzgesetz selbst: die Zeit je Zug ∝ 1/k (Newell & Rosenbloom 1981).
        koennen: Object.freeze({
            anker: Object.freeze([1, 0.5]),
            // Takt-Streuung (CV des Intervalls): Baer et al. 2013, Front Hum Neurosci 7:191, Tab. 1 — Musiker 10,06/401,79 ms = 2,5 %, Laien 22,55/390,54 ms = 5,8 %
            periode: Object.freeze([0.025, 0.058]),
            // Endpunkt-Streuung (SD des Ausschlags je Zug): Nasu, Matsuo & Kadota 2014, PLoS ONE 9:e88536 — Dart 21,3 ↔ 65,0 mm (×3,05); der Meister 5 % ANGENOMMEN
            ende: Object.freeze([0.05, 0.153]),
            // Schwanken (× das Schwanken des Profils): Lin, Su & Lin 2019, Front Bioeng Biotechnol 7:290, Tab. 2 — COM-COP-Neigung 2,77° ↔ 5,62° (×2,03)
            schwanken: Object.freeze([1, 2.03]),
            // Nachkorrektur (Anteil der Züge mit zweiter Teilbewegung, `nach` ihre Höhe, `kurz` die kürzere erste): Meyer et al. 1988, Psychol Rev 95:340 — Anteile ANGENOMMEN
            korrektur: Object.freeze([0, 1]),
            nach: 0.45,
            kurz: 0.25,
            // Steife (Einfrieren der Freiheitsgrade, Vereijken et al. 1992, J Mot Behav 24:133 — die Richtung; `schulter` ihr genommener Anteil am Zug, ANGENOMMEN)
            steife: Object.freeze([0, 1]),
            // (kunst-am-leib 3) DIE HALTUNG DES ANFÄNGERS IM STANDBILD (`pose`, rad je Achse des Profils beim Lehrling, × `steife`) —
            // der Prüfer sieht EIN Bild, nicht den Takt: Takayasu et al. 2019, Am J Surg 217:12–16 (Naht am Laparoskop, 20 Chirurgen,
            // Experte ↔ Novize, optische Bewegungserfassung): der Experte hält die Arme ~7° lockerer am Leib, beugt die Ellbogen ~10°
            // mehr, sein Rumpf beugt thorakolumbal ~10° weniger → der Anfänger: Rumpf +10° (spineX 0,175), die Arme 7° vom Leib
            // (armL/armR 0,122), die Ellbogen 10° gestreckter (−0,175). Der Kopf gesenkt zum Werk (+0,16) und die Knie (−0,04)
            // ANGENOMMEN. Bis hier beugte der Lehrling die Ellbogen 0,3 MEHR — gegen die Quelle.
            pose: Object.freeze({ headX: 0.16, spineX: 0.175, armL: 0.122, armR: 0.122, elbowL: -0.175, elbowR: -0.175, kneeL: -0.04, kneeR: -0.04 }), // prettier-ignore
            schulter: 0.6,
        }),
        // DIE TRACHT DES TAGS — das Soll der Kleidung aus der Luft um 6 Uhr (Schiavon & Lee 2013, Building and Environment 59:250–260,
        // Gl. 10: < −5 °C 1,00 clo · −5 … 5 °C 0,818 − 0,0364·t · 5 … 26 °C 10^(−0,1635 − 0,0066·t) · ab 26 °C 0,46); die Isolation
        // des Kleids ist die Summe seiner Teile (ASHRAE 55, Tafel der Kleidungsstücke: T-Shirt 0,08 · ärmellose Bluse 0,12 · Langarm-Sweatshirt 0,34 · dicker
        // Einreiher 0,44 — der Poncho, ANGENOMMEN · dicke Hose 0,24 · Walking-Shorts 0,08 · Stiefel 0,10 + Wadensocken 0,03 · Schuhe
        // 0,02 + Knöchelsocken 0,02 · Unterwäsche 0,04); die nasse Lage verliert im Stand 9 % (Bröde et al. 2008, Eur J Appl Physiol)
        // ab dem Regen, der den Tag nach drinnen schickt (TAGES_GESETZ.regen.ab). Der Schnitt der Tracht (Oberteil, Bein und Schuh
        // der Region im Jahr, fachwerk TRACHT) nimmt je `lagen` die nächste Lage, solange ihre halbe Isolation das Soll nicht
        // überschreitet — das Kleid, das das Soll am nächsten trifft. Bis leib-ruhe-1 12 trug jede Tracht im Warmen das T-Shirt
        // (die Tunika des Jahrs 904 wie das Hemd von 1935), ihr Oberteil erst in der Kälte.
        tracht: Object.freeze({
            uhr: 0.25,
            // (das Kleid der Frau: das langärmlige Hemdkleid 0,33 plus der Trägerrock als ärmelloses Kleid, dick 0,27 ·
            // (die Tunika: das langärmlige Hemdkleid 0,33 · der Wendeschuh: Schuhe 0,02 · der Umhang über ihr: der dicke Einreiher 0,44,
            // ANGENOMMEN — dieselbe Tafel der ASHRAE 55)
            clo: Object.freeze({ tshirt: 0.08, pullover: 0.34, poncho: 0.44, umhang: 0.44, tunika: 0.33, kleid: 0.6, tank: 0.12, none: 0, pants: 0.24, shorts: 0.08, boot: 0.13, sneaker: 0.04, wendeschuh: 0.02, unter: 0.04 }), // prettier-ignore
            soll: Object.freeze({ kalt: -5, kaltClo: 1, mild: 5, a: 0.818, b: -0.0364, warm: 26, warmClo: 0.46, c: -0.1635, d: -0.0066 }), // prettier-ignore
            nass: 0.91,
            lagen: Object.freeze([
                Object.freeze({ feld: "top", von: null, zu: null }), // die warme Lage: die der Tracht (`warm`, fachwerk TRACHT), sonst keine
                Object.freeze({ feld: "bottom", von: "shorts", zu: "pants" }),
                Object.freeze({ feld: "shoes", von: "none", zu: "boot" }),
            ]),
        }),
    });
    // DIE HALTUNG ZUM AKT (TAGES_GESETZ.haltung): der Name des Profils der Bewegung oder null (neutral) — mit dem Satz `satz` (der
    // Bewohner: `krank`, `uebung`) samt seinen Zusätzen (LEIB_SATZ); ohne Satz die Haltung des Gesunden seiner Rolle. Eine Rolle ohne
    // Haltung (`haltung: false`) steht an ihrem Werk neutral, ihr Kranker im neutralen Profil mit dem Zusatz; eine BENANNTE Kunst
    // (LEIB_SATZ.kunst ohne „haupt“: der Zweikampf, das Brett, der Hieb der Wache) hängt nicht an diesem Tor — ihr Leib trägt sie wie jeder.
    // (`sitzt`: der Stand ist ein Platz an der Tafel — der Akt trägt dort seine Haltung des Sitzens, TAGES_GESETZ.sitzt)
    function tagesHaltung(akt, rolle, satz, sitzt) {
        var R = TAGES_GESETZ.rollen[rolle],
            art = LEIB_SATZ.kunst[akt],
            h = R && R.haltung === false && (!art || art === "haupt") ? null : (sitzt === true && TAGES_GESETZ.sitzt[akt]) || TAGES_GESETZ.haltung[akt]; // prettier-ignore
        h = h && MOTION[h] ? h : null;
        if (!satz) return h;
        var z = [];
        if (satz.krank === true) z.push("krank");
        if (h && art) {
            var U = satz.uebung;
            if (!U) throw new Error("koerper tagesHaltung: der Satz trägt keine Übung (b.uebung) — fail-closed");
            var k = art === "haupt" ? (U.haupt ? U[U.haupt] : null) : U[art];
            if (k && !Number.isFinite(k.koennen)) throw new Error("koerper tagesHaltung: das Können der Kunst „" + art + "“ fehlt");
            for (var i = 0; k && i < LEIB_SATZ.stufe.length; i++) if (k.koennen < LEIB_SATZ.stufe[i].unter) { z.push(LEIB_SATZ.stufe[i].wort); break; } // prettier-ignore
        }
        return z.length ? (h || "idle") + LEIB_SATZ.trenner + z.join(LEIB_SATZ.trenner) : h;
    }
    // DIE KUNST AM LEIB (kunst-am-leib, LEIB_SATZ.koennen): die Größen der Bewegung zum Können k der geübten Kunst — `takt` (Zeit je
    // Zug ∝ 1/k), `periode` (CV des Intervalls), `ende` (SD des Ausschlags je Zug), `schwanken` (× das Schwanken des Profils),
    // `korrektur` (Anteil der Züge mit Nachkorrektur), `steife` (0 … 1); zwischen den Ankern linear in (1 − k), gemerkt je k
    var _leibKunstMerk = Object.create(null);
    function leibKunst(k) {
        if (!Number.isFinite(k) || !(k > 0)) throw new Error("koerper leibKunst: das Können fehlt (" + k + ") — fail-closed");
        if (_leibKunstMerk[k]) return _leibKunstMerk[k];
        var G = LEIB_SATZ.koennen,
            x = Math.max(0, Math.min(1, (G.anker[0] - k) / (G.anker[0] - G.anker[1]))),
            an = function (B) {
                return B[0] + (B[1] - B[0]) * x;
            };
        return (_leibKunstMerk[k] = Object.freeze({
            k: k,
            takt: Math.min(1, Math.max(G.anker[1], k)),
            periode: an(G.periode),
            ende: an(G.ende),
            schwanken: an(G.schwanken),
            korrektur: an(G.korrektur),
            steife: an(G.steife),
        }));
    }
    // DAS PROFIL EINES NAMENS (leib-liest-satz): aus der Tafel M (das Buch des Körpers: `fx.motion.presets`, oder MOTION) — der Grund
    // ohne Zusatz ist seine Zeile; mit Zusätzen ihr Grund plus je Wort sein Delta (LEIB_SATZ.krank; die Stufe trägt ihren Takt ×freq).
    // Gemerkt je Tafel und Namen (dasselbe Objekt je Ruf: der Leser vergleicht Profile auf Identität). Ein Wort ohne Gesetz bricht laut.
    var _leibSatzMerk = typeof WeakMap === "function" ? new WeakMap() : null;
    function leibSatzProfil(M, name) {
        if (!M || typeof name !== "string") return null;
        if (name.indexOf(LEIB_SATZ.trenner) < 0) return M[name] || null;
        var merk = _leibSatzMerk && (_leibSatzMerk.get(M) || (_leibSatzMerk.set(M, Object.create(null)), _leibSatzMerk.get(M)));
        if (merk && merk[name]) return merk[name];
        var teile = name.split(LEIB_SATZ.trenner),
            g = M[teile[0]];
        if (!g) return null;
        var p = Object.assign({}, g);
        for (var i = 1; i < teile.length; i++) {
            var w = teile[i],
                d = LEIB_SATZ.baender.indexOf(w) > 0 ? LEIB_SATZ[w].pose : null,
                st = null;
            for (var j = 0; !d && j < LEIB_SATZ.stufe.length; j++) if (LEIB_SATZ.stufe[j].wort === w) st = LEIB_SATZ.stufe[j];
            if (!d && !st) throw new Error("koerper leibSatzProfil: das Wort „" + w + "“ trägt kein Gesetz (LEIB_SATZ) — fail-closed");
            if (d) for (var key in d) p[key] = (Number(p[key]) || 0) + d[key];
            if (st) {
                // (kunst-am-leib) die Stufe liest das Gesetz des Könnens: der Takt des Stands, das Schwanken, die Steife der Haltung
                var KL = leibKunst(st.k),
                    SP = LEIB_SATZ.koennen.pose;
                p.freq = (Number(p.freq) || 0) * KL.takt;
                p.sway = (Number.isFinite(p.sway) ? p.sway : MOTION.idle.sway) * KL.schwanken;
                for (var sk in SP) p[sk] = (Number(p[sk]) || 0) + SP[sk] * KL.steife;
            }
        }
        p = Object.freeze(p);
        if (merk) merk[name] = p;
        return p;
    }
    // DER GANG LIEST DEN SATZ (leib-liest-satz-2 — mensch.menge.seuche: der Kranke steht UND geht anders). Drei Leser derselben
    // Zeile, die der Stand liest (LEIB_SATZ.krank): `leibSatzPose(name)` die Summe der Posen der Wörter eines Namens („pwalk/krank“ →
    // die Zeile des Kranken; ohne Wort mit Pose null) — die Pose des Gangs legt sie über die Beine des Gesetzes (`leibRigPose`,
    // ×Gewicht des Gangs; der Stand trägt sie im Profil, `leibSatzProfil`), gemerkt je Namen; `leibSatzTempo(v, satz)` das Tempo des
    // Gangs zum Tempo v des Gesunden (der Satz: `krank`); `leibSatzBand(satz)` das Band seines Gangs im fernen Satz (LEIB_SATZ.baender).
    // Bis hier stand der Kranke gebeugt und ging wie der Gesunde: das Gehen las keine Haltung, sein Tempo setzte die Geburt.
    var _leibSatzPoseMerk = Object.create(null);
    function leibSatzPose(name) {
        if (typeof name !== "string" || name.indexOf(LEIB_SATZ.trenner) < 0) return null;
        if (name in _leibSatzPoseMerk) return _leibSatzPoseMerk[name];
        var teile = name.split(LEIB_SATZ.trenner),
            p = null;
        for (var i = 1; i < teile.length; i++) {
            var d = LEIB_SATZ.baender.indexOf(teile[i]) > 0 ? LEIB_SATZ[teile[i]].pose : null;
            if (d) for (var k in d) (p || (p = {}))[k] = (p[k] || 0) + d[k];
        }
        return (_leibSatzPoseMerk[name] = p ? Object.freeze(p) : null);
    }
    function leibSatzBand(satz) {
        return satz && satz.krank === true ? LEIB_SATZ.baender.indexOf("krank") : 0;
    }
    function leibSatzTempo(v, satz) {
        if (!(v > 0)) throw new Error("koerper leibSatzTempo: das Tempo des Gesunden fehlt (" + v + ") — fail-closed");
        var w = LEIB_SATZ.baender[leibSatzBand(satz)],
            t = v + (w ? LEIB_SATZ[w].tempo : 0);
        if (!(t > 0)) throw new Error("koerper leibSatzTempo: der Satz nimmt dem Gang sein Tempo (" + v + " → " + t + ") — fail-closed");
        return t;
    }
    // DIE NAMEN DES SATZES (leib-liest-satz): jeder Name mit Zusatz, den `tagesHaltung` nennen kann — je Grund (neutral und jede
    // Haltung des Akts) der Kranke, je Haltung eines Akts mit Kunst jede Stufe, gesund und krank. Leser: die Stände des Satzes
    // (`_bewohnerStaende`: der ferne Satz backt je Namen eine Zeile, der Bewohner wählt seine über denselben Namen).
    function leibSatzNamen() {
        var G = TAGES_GESETZ.haltung,
            T = LEIB_SATZ.trenner,
            B = ["idle"],
            K = [],
            out = [],
            a,
            i,
            j;
        for (a in G) if (MOTION[G[a]] && B.indexOf(G[a]) < 0) B.push(G[a]);
        for (a in LEIB_SATZ.kunst) if (G[a] && MOTION[G[a]] && K.indexOf(G[a]) < 0) K.push(G[a]);
        for (i = 0; i < B.length; i++) out.push(B[i] + T + "krank");
        for (i = 0; i < K.length; i++)
            for (j = 0; j < LEIB_SATZ.stufe.length; j++) out.push(K[i] + T + LEIB_SATZ.stufe[j].wort, K[i] + T + "krank" + T + LEIB_SATZ.stufe[j].wort); // prettier-ignore
        return out;
    }
    // DAS SOLL DER KLEIDUNG (clo) zur Luft t (°C) um 6 Uhr (Schiavon & Lee 2013, Gl. 10)
    function trachtSoll(t) {
        var S = LEIB_SATZ.tracht.soll;
        if (!Number.isFinite(t)) throw new Error("koerper trachtSoll: die Temperatur fehlt — fail-closed");
        if (t < S.kalt) return S.kaltClo;
        if (t < S.mild) return S.a + S.b * t;
        if (t < S.warm) return Math.pow(10, S.c + S.d * t);
        return S.warmClo;
    }
    // DIE ISOLATION EINES KLEIDS (clo, ASHRAE 55: die Summe seiner Teile samt Unterwäsche; die Socken tragen die Schuhe)
    function trachtClo(k) {
        var C = LEIB_SATZ.tracht.clo,
            s = C.unter;
        for (var f of ["top", "bottom", "shoes", "ueber"]) {
            if (f === "ueber" && !k.ueber) continue;
            if (!(k[f] in C)) throw new Error("koerper trachtClo: das Teil „" + k[f] + "“ trägt keine Isolation (LEIB_SATZ.tracht.clo)");
            s += C[k[f]];
        }
        return s;
    }
    // DIE TRACHT DES TAGS (leib-liest-satz, mensch.kopplung.leib 1): der Schnitt der Epoche T ({top, bottom, shoes}) unter der Luft
    // `grad` (°C um 6 Uhr) und dem Regen `regen` (0 … 1) am Ort — {top, bottom, shoes, clo, soll, lagen}: der leichte Schnitt, der je
    // Lage die nächste nimmt, solange ihre halbe Isolation (nass ×`nass`) das Soll nicht überschreitet.
    // (`frau`: die Tracht der Frau, fachwerk TRACHT `frau` — ihr Schnitt statt des Oberteils, ohne Hose)
    function trachtDesTags(T, grad, regen, frau) {
        var L = LEIB_SATZ.tracht;
        if (!T || !T.top || !T.bottom || !T.shoes) throw new Error("koerper trachtDesTags: der Schnitt der Epoche fehlt — fail-closed");
        if (!Number.isFinite(regen)) throw new Error("koerper trachtDesTags: der Regen am Ort fehlt — fail-closed");
        var soll = trachtSoll(grad),
            f = regen >= TAGES_GESETZ.regen.ab ? L.nass : 1,
            fr = !!frau && !!T.frau,
            k = { top: fr ? T.frau : T.top, bottom: fr ? "none" : T.bottom, shoes: T.shoes },
            n = 0;
        for (var i = 0; i < L.lagen.length; i++) {
            // (die warme Lage der Tracht: ein Stück über dem Oberteil, KLEID[warm].ueber, legt sich darüber — sonst tritt sie an seine Stelle)
            var la = L.lagen[i],
                drueber = la.feld === "top" && !!T.warm && !!KLEID[T.warm] && KLEID[T.warm].ueber === true,
                feld = drueber ? "ueber" : la.feld,
                von = la.feld === "top" ? (drueber ? "none" : k.top) : la.von,
                zu = la.feld === "top" ? T.warm : la.zu;
            if (!zu || (k[feld] || "none") !== von) continue;
            var jetzt = trachtClo(k),
                d = L.clo[zu] - L.clo[von];
            if ((jetzt + d / 2) * f > soll) break;
            k[feld] = zu;
            n++;
        }
        k.clo = trachtClo(k);
        k.soll = soll;
        k.lagen = n;
        return k;
    }
    // DIE FARBE DER TRACHT (fachwerk TRACHT `farben` mit `anteil`): der Wurf `u` ∈ [0, 1) des Menschen fällt in die Farbe, deren
    // Anteil ihn trägt — die Tafel der Region im Jahr ist die EINE Quelle der Farbe, kein freier Würfel über die Palette; ohne
    // `anteil` trägt jede Farbe gleich. → der Schlüssel in CLOTH_COLORS. Rein.
    function trachtFarbe(farben, anteil, u) {
        if (!Array.isArray(farben) || !farben.length) throw new Error("koerper trachtFarbe: die Tracht trägt keine Farben — fail-closed");
        var w = farben.map(function (_, i) {
                return anteil ? anteil[i] : 1;
            }),
            s = w.reduce(function (a, b) {
                return a + b;
            }, 0),
            x = Math.max(0, Math.min(0.999999, u)) * s;
        for (var i = 0; i < farben.length; i++) {
            if (!(farben[i] in CLOTH_COLORS)) throw new Error("koerper trachtFarbe: „" + farben[i] + "“ ist keine Farbe des Tuchs — fail-closed");
            if ((x -= w[i]) < 0) return farben[i];
        }
        return farben[farben.length - 1];
    }
    // die Zahl des Samens zu einem Wort: [0, 1), rein (der Same ist eine ganze Zahl, das Wort benennt die Wende)
    function _tagZahl(same, wort) {
        var h = ((same >>> 0) ^ 0x9e3779b9) >>> 0;
        for (var i = 0; i < wort.length; i++) {
            h = Math.imul(h ^ wort.charCodeAt(i), 0x85ebca6b);
            h ^= h >>> 13;
        }
        h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35);
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    }
    // DIE ORTE EINES PLANS (der Plan v2 des Fachwerks, plan-lokal): je Slot, den `steht(i)` trägt (ohne: jeder), sein Ort
    // {art: seine Rolle, slot: i, x, z, bietet}, der Platz {art "platz"} und je Acker {art "feld", feld: j} — das Angebot aus
    // TAGES_GESETZ.angebot. Der Ort ist ein Angebot der Ziel-Kette (tetrapoda zielWahl liest x, z, bietet).
    // DAS REVIER UND DAS UFER (rollen-des-tages): das Revier liegt `jagd.revierM` hinter dem äußersten Acker (ohne Acker hinter dem
    // äußersten Haus), auf dem Strahl vom Kern des Plans durch ihn — dort, wo die Äcker enden, beginnt der Wald (phyto `forestOrt`:
    // der Saum am Rand der Siedlung); das Ufer reicht der Wirt (`wild.ufer`, plan-lokal: der nächste Punkt eines Gewässers, das
    // nur er kennt) — ohne Gewässer kein Ufer und kein Fischer.
    // DER PLATZ MIT TAFEL (tag-der-bewohner): stehen am Platz Tafeln (`wild.tafeln`, die Zahl, die der Wirt dort stellt —
    // `tafelnAmPlatz`), bietet er Mahl und Treff wie die Stube des Gasthofs (`tafel.angebot`): bis hier wählte im zweiten
    // Dorf des Messorts keiner den Platz zum Mahl (der Gasthof 8 gegen den Platz 3), und seine vier Tafeln standen leer.
    // DER ACKER, DER LIEGT (getreide-feld): `feldLiegt(j)` (ohne: jeder) ist das Urteil des Wirts, ob der Acker j des Plans in der
    // Welt liegt (Land und Wuchs — `_ackerLiegt`; den Hang urteilt der Plan); ein Acker, den der Wirt verwirft, ist kein Ort — bis hier arbeiteten
    // Bewohner auf den Äckern am Steilhang, die das Register nicht mehr malt (am Messort dorf 7 von 10).
    function tagesOrte(plan, steht, wild, feldLiegt) {
        var A = TAGES_GESETZ.angebot;
        var von = function (art) {
            return Object.prototype.hasOwnProperty.call(A, art) ? A[art] : A.sonst;
        };
        var aus = [];
        var sl = (plan && plan.slots) || [];
        for (var i = 0; i < sl.length; i++) {
            if (steht && !steht(i)) continue;
            var ro = typeof sl[i].rolle === "string" ? sl[i].rolle : "wohnhaus";
            aus.push({ art: ro, slot: i, x: sl[i].x, z: sl[i].z, bietet: von(ro) });
        }
        var pz = plan && plan.platz;
        if (pz && isFinite(pz.cx) && isFinite(pz.cz)) {
            // (das Angebot des Platzes wächst mit seinen Ständen, `TAGES_GESETZ.markt`)
            var nS = ((plan && plan.staende) || []).length,
                mal = Math.max(1, nS / TAGES_GESETZ.markt.staendeBasis),
                bz = {};
            for (var k in A.platz) bz[k] = TAGES_GESETZ.markt.mit.indexOf(k) >= 0 ? A.platz[k] * mal : A.platz[k];
            var tf = wild && wild.tafeln > 0 ? TAGES_GESETZ.tafel.angebot : null;
            for (var t in tf || {}) bz[t] = Math.max(bz[t] || 0, tf[t]);
            aus.push({ art: "platz", x: pz.cx, z: pz.cz, bietet: mal > 1 || tf ? bz : A.platz, staende: nS });
        }
        var fe = (plan && plan.felder) || [];
        for (var j = 0; j < fe.length; j++)
            if (fe[j] && isFinite(fe[j].cx) && isFinite(fe[j].ex) && (!feldLiegt || feldLiegt(j)))
                aus.push({ art: "feld", feld: j, x: fe[j].cx, z: fe[j].cz, bietet: A.feld });
        var rand = null,
            rM = 0;
        for (var r = 0; r < aus.length; r++) {
            var dr = Math.hypot(aus[r].x, aus[r].z);
            if ((aus[r].art === "feld" || !fe.length) && dr > rM) {
                rand = aus[r];
                rM = dr;
            }
        }
        if (rand && rM > 0) {
            var mal = (rM + TAGES_GESETZ.jagd.revierM) / rM;
            aus.push({ art: "revier", x: rand.x * mal, z: rand.z * mal, bietet: A.revier });
        }
        if (wild && wild.ufer && isFinite(wild.ufer.x) && isFinite(wild.ufer.z)) aus.push({ art: "ufer", x: wild.ufer.x, z: wild.ufer.z, bietet: A.ufer });
        return aus;
    }
    // DIE HAUSHALTE MIT JÄGER (TAGES_GESETZ.jagd.anteil): wie viele der n Haushalte einer Siedlung einen Jäger tragen — wenigstens
    // einer, wo ein Revier ist (die Siedlung, die jagt, jagt an ihrem Saum), sonst gerundet; ebenso viele einen Fischer, wo ein Ufer
    // ist. Leser: der Wirt (`_bewohnerListe`), die Station mensch.nahrung.tier S2.
    function tagesJagdHaushalte(n) {
        return n > 0 ? Math.max(1, Math.round(n * TAGES_GESETZ.jagd.anteil)) : 0;
    }
    // DIE WAHL DER JÄGER (rollen-des-tages): aus den Häusern, die einen Jäger stellen können (`kand`, je {x, z}: die Tür des Wirts,
    // der Slot der Station), die tagesJagdHaushalte(nHaus) nächsten zum Ort der Tat (das Revier, das Ufer) — sein Weg dorthin ist
    // der kürzeste; gleich fern entscheidet die Reihe. `tage` (frei): tage(i) = die Tage der Woche, an denen der Kandidat i seine Tat
    // täte (0–7, der Wirt fragt `tagesFrei` in der Rolle; wer an keinem täte, ist keiner) — dann nimmt sie über tagesJagdHaushalte(nHaus) hinaus den nächsten, bis
    // die Woche `jeTag` × 7 Taten trägt, höchstens `anteilMax` der Haushalte. Liefert die Indizes in `kand` (leer: kein Ort der Tat).
    function tagesJagdWahl(kand, nHaus, ort, tage) {
        if (!ort || !isFinite(ort.x) || !kand || !kand.length) return [];
        var d = kand.map(function (k) {
            return Math.hypot(k.x - ort.x, k.z - ort.z);
        });
        var ix = kand.map(function (_, i) {
            return i;
        });
        ix.sort(function (a, b) {
            return d[a] - d[b] || a - b;
        });
        var J = TAGES_GESETZ.jagd,
            lo = tagesJagdHaushalte(nHaus),
            hi = Math.max(lo, Math.ceil(nHaus * J.anteilMax)),
            out = [],
            summe = 0;
        for (var k = 0; k < ix.length && out.length < hi; k++) {
            if (out.length >= lo && (!tage || summe >= 7 * J.jeTag)) break;
            // (wessen Woche keinen Tag der Tat trägt — der Alte, dessen Soll kein Werk mehr nennt —, ist kein Jäger: der nächste)
            var tk = tage ? tage(ix[k]) : 0;
            if (tage && !(tk > 0)) continue;
            out.push(ix[k]);
            summe += tk;
        }
        return out;
    }
    // DIE BEUTE DES TAGS (TAGES_GESETZ.jagd.beute): ob der Mensch (same) am Tag `tag` der Welt mit seiner Tat (`jagd`) Beute
    // heimbringt — rein aus Same und Tag; null, wo die Tat keine Beute trägt (der Fischfang bis zum Bestand der Fische)
    function tagesBeute(same, tag, tat) {
        var p = TAGES_GESETZ.jagd.beute[tat];
        return p == null ? null : _tagZahl((same ^ Math.imul(Math.floor(tag) | 0, 0x9e3779b1)) >>> 0, "beute:" + tat) < p;
    }
    // DAS REVIER DER STREIFE (rollen.waechter.streife): aus den Punkten `pkt` des Netzes der Wege ({x, z}) um den Posten P die
    // `punkte` nächsten binnen `radiusM` (weg(i) = der Weg vom Posten zum Punkt i über das Netz; ohne ihn die Luftlinie), je zwei
    // wenigstens `abstandM` auseinander — als Runde: im Kreis um den Posten (nach dem Winkel), sodass der Wächter von Punkt zu
    // Punkt geht und am Posten endet. Liefert die Indizes in `pkt` (leer: kein Netz um den Posten, keine Streife).
    function tagesStreife(pkt, P, rolle, weg) {
        var R = (TAGES_GESETZ.rollen[rolle] || {}).streife;
        if (!R || !pkt || !P) return [];
        var kand = [];
        for (var i = 0; i < pkt.length; i++) {
            var q = pkt[i],
                d = weg ? weg(i) : Math.hypot(q.x - P.x, q.z - P.z);
            if (isFinite(d) && d <= R.radiusM && Math.hypot(q.x - P.x, q.z - P.z) >= R.abstandM) kand.push({ i: i, d: d });
        }
        kand.sort(function (a, b) {
            return a.d - b.d || a.i - b.i;
        });
        var wahl = [];
        for (var k = 0; k < kand.length && wahl.length < R.punkte; k++) {
            var c = pkt[kand[k].i],
                frei = true;
            for (var m = 0; m < wahl.length; m++) if (Math.hypot(pkt[wahl[m]].x - c.x, pkt[wahl[m]].z - c.z) < R.abstandM) frei = false;
            if (frei) wahl.push(kand[k].i);
        }
        return wahl.sort(function (a, b) {
            return Math.atan2(pkt[a].x - P.x, pkt[a].z - P.z) - Math.atan2(pkt[b].x - P.x, pkt[b].z - P.z);
        });
    }
    // DER WEG ZU EINEM ORT (pendler-anschluss; die Nähe der Bindung, `tagesBindung` `weg`): von einem Ort aus `orte` (tagesOrte,
    // plan-lokal) zum Knoten, an dem er am Wege-Netz hängt (netz = {knoten (am Ursprung ox, oz), kanten}: fachwerk `wegeNetz`), über das
    // Netz (tetrapoda `wegLaengen`, je Anfangs-Knoten EIN Baum, gemerkt), vom Knoten des Ziels zum Ziel; ein anderer Teil des
    // Netzes: Infinity. Liefert weg(von, o, i). Bis pendler-anschluss wog die Wahl die Luftlinie: an stadt-voll nahm der Mensch auf
    // der Terrasse das Werk am Fuß der Klippe 14 m unter sich und ging 648 m um den Ring — 43 von 1 338 kamen um 10 Uhr nicht an.
    // anschluss(o, i) = der Knoten, an dem der Ort am Netz HÄNGT ({k, d} oder null: keiner) — der Wirt fragt ihn vor der Tür und
    // hinter keiner Wand (`_bewohnerWand`), null hängt an keinem: der Weg dorthin (und von dort) ist Infinity, nie die Luftlinie;
    // ohne anschluss der nächste Knoten des Orts. Der nächste allein lag am Werk an der Kante der Klippe am Fuß der Wand: die
    // Wahl sah 36 m, der Mensch ging 640 m.
    // Leser: der Wirt (`_bewohnerListe` → `binden`) und die Linse gate:kreatur-takt zielplan.
    function tagesWege(TC, orte, netz, ox, oz, anschluss) {
        var K = netz.knoten,
            am = [],
            laengen = {};
        for (var i = 0; i < orte.length; i++) {
            var k = -1,
                d = Infinity;
            if (anschluss) {
                am.push(anschluss(orte[i], i) || { k: -1, d: Infinity });
                continue;
            }
            for (var j = 0; j < K.length; j++) {
                var q = Math.hypot(K[j].x - ox - orte[i].x, K[j].z - oz - orte[i].z);
                if (q < d) {
                    k = j;
                    d = q;
                }
            }
            am.push({ k: k, d: d });
        }
        var vor = null,
            a = null;
        return function (von, o, i) {
            if (von !== vor) a = am[orte.indexOf((vor = von))]; // eine Wahl fragt jeden Ort vom selben Anfang
            var e = am[i];
            if (!a || !e || a.k < 0 || e.k < 0) return anschluss ? Infinity : Math.hypot(o.x - von.x, o.z - von.z);
            var L = laengen[a.k] || (laengen[a.k] = TC.wegLaengen(K.length, netz.kanten, a.k));
            return a.d + L[e.k] + e.d;
        };
    }
    // DIE BINDUNG EINES MENSCHEN an die Orte seines Tags: TC = der tetrapoda-Kern (die Ziel-Kette), heimI = der Index seines
    // Hauses in `orte` (tagesOrte), ohne(o, i) = der Ort ist nicht zu haben (der Wirt: kein freier Stand mehr). Liefert
    // {werk, platz, mahl, abend, besuch}: je Bedürfnis der Index seines Orts (platz: der Markt seines Einkaufs) — heimI heißt daheim (das Werk: der eigene Hof), −1 keiner.
    // weg(von, o, i) = der Weg, den er von `von` (ein Ort aus `orte`) zum Ort o GEHT (der Wirt: das Wege-Netz des Plans; Infinity:
    // keiner) — die Nähe jeder Wahl misst ihn (tetrapoda `zielWahl` `weg`), ohne ihn die Luftlinie.
    // jahre = das Alter des Menschen (der Wirt: `_bewohnerJahre`) — das Kind hilft erst ab TAGES_GESETZ.kindHilftAbJ; ohne Alter hilft keins.
    // Liefert dazu hilft = das Kind hilft am Werk seines Hauses (der Wirt reicht es dem Plan als orte.hilft).
    function tagesBindung(TC, same, rolle, heimI, orte, ohne, weg, jahre) {
        var G = TAGES_GESETZ,
            H = orte[heimI],
            Z = G.zuege[tagesZug(same)];
        // der Zug am Abend: das eigene Haus (daheimTreff) und jeder Treff außer Haus (treffMal)
        var daheimAbend = Z.daheimTreff != null ? { mahl: G.daheim.mahl, treff: Z.daheimTreff } : G.daheim;
        var treffMal = Z.treffMal != null ? Z.treffMal : 1;
        var wahl = function (art, von, wort, daheim, fern, amWerk, mal) {
            var drang = {};
            drang[art] = 1;
            var z = TC.zielWahl(drang, orte, von.x, von.z, {
                same: same,
                wort: wort,
                halbM: G.wegM[art],
                // nicht zu haben: was der Wirt nicht trägt — und, wo `fern` Orte nennt, was näher als besuchFernM an einem liegt
                ohne: function (o, i) {
                    if (ohne && ohne(o, i)) return true;
                    for (var k = 0; fern && k < fern.length; k++)
                        if (fern[k] && Math.hypot(o.x - fern[k].x, o.z - fern[k].z) < G.besuchFernM) return true;
                    return false;
                },
                weg: weg
                    ? function (o, i) {
                          return weg(von, o, i);
                      }
                    : null,
                bietet: function (o, i) {
                    if (i === heimI) return daheim;
                    if (amWerk && i === werk) return amWerk;
                    if (mal == null || mal === 1 || !o.bietet) return o.bietet;
                    var b = {};
                    b[art] = (o.bietet[art] || 0) * mal;
                    return b;
                },
            });
            return z ? z.i : -1;
        };
        // wer in einem Haus mit Rolle wohnt, dessen Werk ist sein Haus; sonst der Ort seiner Wahl, ohne einen der eigene Hof
        var eigen = H.bietet && H.bietet.arbeit > 0 && H.art !== "wohnhaus";
        // (der Kaufmann: `rollen[rolle].werkAm` nennt die Art des Orts, an dem sein Werk steht — der nächste mit Ständen, den
        // der Wirt trägt, binnen wegM.markt; die Rolle mit Tat — Jäger, Fischer, rollen-des-tages — der nächste, der ihre Tat
        // anbietet, gleich wie fern: das Revier, das Ufer)
        var R = G.rollen[rolle] || {},
            am = -1,
            amD = R.tat ? Infinity : G.wegM.markt;
        for (var q = 0; R.werkAm && q < orte.length; q++) {
            var o = orte[q];
            if (!o || o.art !== R.werkAm || !(R.tat ? o.bietet && o.bietet[R.tat] > 0 : o.staende > 0) || (ohne && ohne(o, q))) continue;
            var dq = weg ? weg(H, o, q) : Math.hypot(o.x - H.x, o.z - H.z);
            if (dq <= amD) {
                am = q;
                amD = dq;
            }
        }
        // (das Kind, `rollen.kind.spiel`: sein Werk ist der Ort seines Spiels — die Wahl nach dem Angebot `spiel`, das eigene
        // Haus bietet keins; in der Form seines Zugs, `zuege.kind`: das häusliche spielt daheim — kein Ort, der Plan nennt die
        // Tür —, das fleißige hilft am Werk seines Hauses, nie an einem fremden — ohne Werk im Haus oder unter kindHilftAbJ spielt es)
        var kind = R.spiel ? Z.kind : null;
        // (das helfende Kind hilft nur am Werk seines eigenen Hauses und erst ab kindHilftAbJ — sonst spielt es, TAGES_GESETZ.kindHilftAbJ)
        if (kind === "hilft" && !(eigen && jahre >= G.kindHilftAbJ)) kind = null;
        var spielt = R.spiel && kind !== "hilft";
        var werk = am >= 0 ? am : spielt ? (kind === "daheim" ? heimI : wahl("spiel", H, "werk", null)) : eigen ? heimI : wahl("arbeit", H, "werk", null);
        if (werk < 0) werk = heimI;
        var platz = wahl("markt", H, "markt", null);
        var besuch = wahl("besuch", H, "besuch", null, [H, orte[platz]]);
        // DER HÄUSLICHE EMPFÄNGT (zuege `empfaengt`): kein Besuch außer Haus, wo sein Gang zum Werk und zurück wegTagM trägt und
        // sein Abend den Besuch (`tagesPlan`: der Besuch ist dann bei ihm, drinnen); sonst geht er — der Besuch ist sein Weg des Tags
        if (Z.empfaengt && besuch >= 0 && werk !== heimI) {
            var T = _tagesWenden(same, rolle),
                wW = weg ? weg(H, orte[werk], werk) : Math.hypot(orte[werk].x - H.x, orte[werk].z - H.z);
            if (2 * wW >= G.wegTagM && T.w1 + G.besuchH <= T.ruhe - 0.5) besuch = -1;
        }
        return {
            werk: spielt && kind === "daheim" ? -1 : werk,
            hilft: kind === "hilft",
            platz: platz,
            mahl: wahl("mahl", orte[werk], "mahl", G.daheim, null, G.amWerk),
            abend: wahl("treff", H, "abend", daheimAbend, null, null, treffMal),
            // (tag-der-bewohner) der Bau seines Glaubens: der Ort, der `andacht` bietet (TAGES_GESETZ.angebot.kirche) — nur dem Frommen
            // (`_tagesAndacht`: sein Same unter `anteil`), jedem anderen keiner
            andacht: _tagZahl(same, "andacht") < G.andacht.anteil ? wahl("andacht", H, "andacht", null) : -1,
            besuch: besuch,
        };
    }
    // DER PLAN DER STUNDE: orte = {heim, werk, platz, mahl, abend, besuch} sind die Orte des Menschen, wie der Wirt sie nach
    // seiner Bindung stellt (`tagesBindung`; ohne Werk ist der Hof das Werk, ohne Platz das Heim der Platz, ohne Mittagstisch isst er
    // daheim, ohne Treff sitzt er vor seiner Tür, ohne Besuch kein Besuch). Liefert { ort, wo, akt, drinnen } — ort ist einer
    // der gereichten Orte, wo sein Name, akt eines von schlaf · morgen · einkauf · besuch · arbeit · mittag · abend; drinnen = der Mensch
    // ist in seinem Haus (an der Tür ungezeichnet). nass = der Regen am Ort (0–1, der Kanal `rain` des Wetter-Felds; ohne ihn
    // trocken): über der Schwelle des Menschen (TAGES_GESETZ.regen) bleibt er daheim, außer am Posten seiner Arbeit
    // (`regenfest`). krank = das Feld seines Lebenslaufs an diesem Tag (mensch.menge.seuche#1, der Satz `b.krank`): jede Stunde,
    // die ihn fortführte — Werk, Markt, Mahl, Besuch, Treff, drinnen wie draußen —, sitzt er vor seiner Tür im Akt des Abends
    // (bis werk-am-ort-2 ging er zum Werk unter Dach: an stadt-voll 4 von 121 Kranken am Tag der Spitze); der Posten hält seine
    // Schicht wie im Regen (`regenfest`: die Wache, der Fahrer). Bis hier stand die Krankheit als Zweig im Wirt (`_bewohnerSoll`)
    // neben diesem Plan: die Linse des Tags las den Plan ohne ihn (Soll-Orte 0,567 statt ≥ 0,9), der kranke Fahrer stieg nie ein.
    // DIE WENDEN DES TAGS EINES MENSCHEN (rein aus Same und Rolle, in den Stunden seiner Rolle — ohne den Versatz `versatzH`): die
    // EINE Rechnung, die der Plan der Stunde (`tagesPlan`) und das Fenster seiner Arbeit (`tagesFenster`, der Bestand) lesen.
    // DAS BAND (TAGES_GESETZ.werkAb): u ∈ [0, 1) aus dem Samen → die Stunde, je Band [von, bis) gleich verteilt, die Anteile normiert
    function _tagBand(B, u) {
        var s = 0;
        for (var i = 2; i < B.length; i += 3) s += B[i];
        var x = u * s;
        for (var k = 0; k < B.length; k += 3) {
            if (x < B[k + 2] || k + 3 >= B.length) return B[k] + (B[k + 1] - B[k]) * Math.min(1, x / B[k + 2]);
            x -= B[k + 2];
        }
    }
    function _tagesWenden(same, rolle) {
        var G = TAGES_GESETZ;
        var R = G.rollen[rolle] || {};
        // der Zug (TAGES_GESETZ.zuege): seine Wenden; wer einen Posten hat (regenfest), hält seine Schicht — der Fleiß verlängert sie
        var Z = G.zuege[tagesZug(same)];
        var j = function (wort) {
            return (_tagZahl(same, wort) * 2 - 1) * G.streuH;
        };
        var wach = G.wach + j("wach");
        // der Beginn des Werks: die Leute des Markts mit seiner Öffnung, eine Rolle mit eigenen Stunden zu ihnen ± streuH, jeder
        // andere aus dem Band der Abfahrten (`werkAb`); das Werk dauert wie das des Gesetzes. Bis tages-gesetz begann jedes Werk ohne
        // eigene Stunden um 8 ± 0,5 Uhr (an stadt-voll trug die Stunde um 6 Uhr 1 470 Wege: Aufstehen vor die Tür, der Gang zum Markt)
        var Wk = R.werk || G.werk;
        var b0 = R.marktAuf ? G.einkauf.auf : R.werk ? Wk[0] + j("werk0") : _tagBand(G.werkAb, _tagZahl(same, "werk0"));
        var vor = Z.werkVorH || 0,
            nach = Z.werkNachH || 0;
        var w0 = b0 - vor;
        // DER FLEISS HÄLT SEINE STUNDEN (absicht-zug): das Werk des Fleißigen dauert die Stunden seiner Rolle + werkVorH + werkNachH,
        // seine Wende streut mit dem Beginn (jedem anderen streut das Ende für sich); das Kind isst am Tisch (`rollen.kind.spiel`)
        var w1 = nach ? w0 + (Wk[1] - Wk[0]) + vor + nach : (R.werk ? Wk[1] : b0 + (Wk[1] - Wk[0])) + j("werk1");
        var mittagAmWerk = R.mittagAmWerk || (!R.spiel && Z.mittagAmWerk);
        // der Mittag streut ± 1 h um 12 Uhr (die Stunde des Mahls je Mensch aus dem Samen)
        var m0 = G.mittag[0] + (_tagZahl(same, "mittag") * 2 - 1) * 1;
        var m1 = m0 + (G.mittag[1] - G.mittag[0]);
        var ruhe = (R.ruhe || G.ruhe) + j("ruhe");
        // der gesellige Abend dauert länger (ruheNachH); die Ruhe bleibt vor Mitternacht seiner Stunde
        if (Z.ruheNachH) ruhe = Math.max(ruhe, Math.min(ruhe + Z.ruheNachH, 23.75));
        // der Zug verschiebt Wenden, er nimmt dem Tag keinen Weg (mensch.K3: 4–10 Wege je Tag): das längere Werk des Fleißigen
        // endet besuchH vor der Ruhe — der Abend bleibt — und beginnt um so viel früher, was der Abend nicht trägt (der fleißige
        // Wirt um 7,35 Uhr, er schläft 7 h). Bis hier lief das Werk des fleißigen Wirts (10–23 Uhr + werkNachH) über seine Ruhe
        // 23,6 hinaus (am Tag aus `tagesPlan` trug er ohne Besuch 3 Wege), danach schnitt die Ruhe den Fleiß: 1,1 h über dem Maß
        if (nach && w1 > ruhe - G.besuchH) {
            var spaet = w1 - (ruhe - G.besuchH);
            w0 -= spaet;
            w1 -= spaet;
        }
        // er wacht vor seinem Aufbruch: wenigstens besuchH vor dem Werk (der Morgen im Haus)
        wach = Math.min(wach, w0 - G.besuchH);
        // der geteilte Abend am Treff dauert abendTreffH ± 0,25 h (die Heimkehr streut; bis hier × 0,5–1,5: der Ausgeglichene
        // blieb bis 2,25 h am Treff, der blinde Zuordner las ihn als gesellig — gate:mensch-zuege)
        var treffH = Z.abendTreffH != null ? Z.abendTreffH + (_tagZahl(same, "treffH") - 0.5) * 0.5 : Z.abendTreffH;
        // DIE PAUSE DES TEILDIENSTS (rollen `teildienst`): frei im Werk, ihr Beginn streut ± streuH — der Zug füllt sie wie seinen
        // Abend (`tagesPlan`), der Fleißige arbeitet durch (sein Fleiß hält die Stunden der Rolle). Bis hier stand der Wirt 13 h
        // ohne freie Stunde am Haus: die Kaskade der Station über den reinen Plan (100 Samen) las 0 von 22 häuslichen und 0 von 16
        // geselligen Wirten ihrem Zug zu
        // (der geteilte Abend des Ausgeglichenen ist EIN Maß je Tag: die Pause nimmt es zuerst, der Rest bleibt dem Abend)
        var p0 = null,
            p1 = null,
            pTreffH = null;
        if (R.teildienst && !nach) {
            p0 = R.teildienst[0] + j("teil");
            p1 = p0 + R.teildienst[1];
            if (!(p0 > w0 && p1 < w1)) p0 = p1 = null;
            else if (treffH != null) {
                pTreffH = Math.min(treffH, p1 - p0);
                treffH -= pTreffH;
            }
        }
        return { R: R, Z: Z, rolle: rolle, wach: wach, w0: w0, w1: w1, morgenH: 0, mittagAmWerk: mittagAmWerk, m0: m0, m1: m1, ruhe: ruhe, abendTreffH: treffH, p0: p0, p1: p1, pTreffH: pTreffH }; // prettier-ignore
    }
    // DER EINKAUF AM MARKT-MORGEN (mensch.menge.bild#2, TAGES_GESETZ.einkauf): das Fenster [von, bis) seines Akts „einkauf“ (ATUS
    // 07 Consumer Purchases) — für den Einkäufer seines Haushalts (orte.einkauf, `_tagesWendenOrt`) ab e0 für morgenH Stunden; für
    // jeden anderen leer am Aufbruch (mit dem Besuch des Morgens, `bM`, um besuchH davor). Bis tages-gesetz ging jeder Mensch die
    // letzten morgenPlatzH Stunden vor dem Werk über den Markt (menge-bild: an stadt-voll um 8 Uhr 84 im Bild, 32 gehend).
    function _morgenGang(T, bM) {
        if (T.e0 != null) return [T.e0, T.e0 + T.morgenH];
        var bis = T.w0 - (bM ? TAGES_GESETZ.besuchH : 0);
        return [bis - T.morgenH, bis];
    }
    // DIE WENDEN SEINES TAGS MIT SEINEN ORTEN (tages-gesetz): der Einkäufer seines Haushalts (orte.einkauf = der Markt, an dem er
    // kauft) kauft VOR seinem Werk — er beginnt um e0 = auf + u · s (u aus dem Samen), gleich verteilt über die Spanne
    // s = min(schluss, w0) − dauer − auf zwischen der Öffnung und dem letzten Beginn, den der Schluss und sein Werk noch tragen;
    // er bleibt dauer = dauerH × die Erwachsenen seines Haushalts (orte.einkaufFuer, der Wirt aus `tagesEinkaufFuer`; höchstens
    // die Marktzeit) × dem Mal seines Zugs (`morgenMal`), wacht wenigstens besuchH davor und tritt sein Werk nach dem Einkauf an.
    // Bis hier kaufte er eine halbe Stunde, als kaufte er für sich allein: an stadt-voll standen um 8 Uhr 20 Menschen im Einkauf
    // (3 am Platz der Station mensch.menge.bild#2, im Bild 48 · gehend 7).
    // Beginnt sein Werk vor der Öffnung + dauer, kauft er zur Öffnung und beginnt das Werk danach (s = 0). Bis hier ging, wessen
    // Werk vor dem Einkauf begann, vom Werk zum Markt und zurück: an der Station mensch.K2#2 stand um 10 Uhr keiner am Amboss
    // der Schmiede (koerper rollen.schmiede: Werk 7–18 Uhr, der einzige Schmied ihres Hauses war ihr Einkäufer). Jeder andere
    // lebt die Wenden seines Samens. Leser: `tagesPlan`, `tagesGaenge`, `tagesKette`
    function _tagesWendenOrt(same, rolle, orte) {
        var T = _tagesWenden(same, rolle);
        // DER TISCH DES HEIMWERKERS (tages-gesetz; der Zug nimmt dem Tag keinen Weg, mensch.K3 4–10): wessen Werk an seinem Heim
        // liegt (derselbe Ort oder keinen Gang `gangM` von ihm), isst am Mittag an seinem Tisch wie jeder ohne den Zug — die
        // Brotzeit am Werk des Fleißigen (zuege `mittagAmWerk`) gilt fern vom Haus; die Rolle mit dem Mittag am Werk (Wirt,
        // Händler, Posten) hält ihn. Bis hier nahm der Zug dem Heimwerker den Gang des Mittags: am Start-Dorf trug der
        // Fleißige im Rathaus (rathaus #952) 3 Wege (Station mensch.K2#2, gate:kreatur-takt bewohner); an der Stadt liegt das Werk
        // bei 29 von 1 356 keinen Gang vom Heim
        if (orte && T.mittagAmWerk && !(TAGES_GESETZ.rollen[rolle] || {}).mittagAmWerk && _amHeim(orte.werk, orte.heim)) T = Object.assign({}, T, { mittagAmWerk: false });
        // DIE STUNDE DER TAFEL (tag-der-bewohner): wer mittags an einer Tafel des Platzes sitzt (`orte.mahl.sitz`), isst mit den
        // Seinen zur Stunde der Tafel (`tafel.mahlH` ± `streuH`) wie die Andacht zur Glocke — bis hier streute sein Mittag
        // ± 1 h wie jeder Tisch daheim, und um 12,5 Uhr saßen am Platz des Messorts 2 der 13, die dort essen
        if (orte && orte.mahl && orte.mahl.sitz === true && !T.mittagAmWerk) {
            var TF = TAGES_GESETZ.tafel,
                t0 = TF.mahlH + (_tagZahl(same, "tafel") * 2 - 1) * TF.streuH;
            T = Object.assign({}, T, { m0: t0, m1: t0 + (TAGES_GESETZ.mittag[1] - TAGES_GESETZ.mittag[0]) });
        }
        // DAS KIND, DAS HILFT (orte.hilft aus `tagesBindung`): kindHilftH Stunden am Werk seines Hauses ab dem Beginn seines Werks,
        // das Mittag am Tisch dazwischen (TAGES_GESETZ.kindHilftH, das Halbzeit-System 1844)
        if (orte && orte.hilft) {
            var hH = TAGES_GESETZ.kindHilftH;
            T = Object.assign({}, T, { w1: T.w0 + hH + (T.m0 >= T.w0 && T.m0 < T.w0 + hH ? T.m1 - T.m0 : 0) });
        }
        if (!orte || !orte.einkauf) return T;
        var K = TAGES_GESETZ.einkauf,
            Z = TAGES_GESETZ.zuege[tagesZug(same)],
            U = Object.assign({}, T);
        var fuer = Math.max(1, orte.einkaufFuer || 1);
        U.morgenH = Math.min(K.schluss - K.auf, K.dauerH * fuer) * (Z.morgenMal != null ? Z.morgenMal : 1);
        var e0 = K.auf + _tagZahl(same, "einkauf") * Math.max(0, Math.min(K.schluss, T.w0) - U.morgenH - K.auf);
        U.e0 = e0;
        U.w0 = Math.max(T.w0, e0 + U.morgenH);
        // (der fleißige Einkäufer hängt an, was der Einkauf seinem Werk am Morgen nimmt — bis besuchH vor der Ruhe)
        if (Z.werkNachH && U.w0 > T.w0) U.w1 = Math.max(T.w1, Math.min(T.w1 + U.w0 - T.w0, T.ruhe - TAGES_GESETZ.besuchH));
        U.wach = Math.min(T.wach, e0 - TAGES_GESETZ.besuchH);
        return U;
    }
    // liegt der Ort a am Heim h: derselbe Ort oder näher als ein Gang (TAGES_GESETZ.gangM)
    function _amHeim(a, h) {
        return !!a && !!h && (a === h || Math.hypot(a.x - h.x, a.z - h.z) < TAGES_GESETZ.gangM);
    }
    // DER EINKÄUFER EINES HAUSHALTS (der Wirt `_einkaufAnlegen`, je Tür): glieder = [{same, rolle}] der Leute hinter ihr → der Index
    // dessen, der am Markt-Morgen einkauft: der Erwachsene, dessen Werk am spätesten beginnt (ihm trägt der Morgen den Markt);
    // ein Posten (regenfest) nur, wenn kein anderer da ist; nie ein Kind — ein Haus nur mit Kindern: −1 (keiner)
    // FÜR WIE VIELE ER KAUFT (der Wirt `_einkaufAnlegen` → orte.einkaufFuer): die Erwachsenen hinter seiner Tür — jeder außer dem Kind
    function tagesEinkaufFuer(glieder) {
        var n = 0;
        for (var i = 0; i < glieder.length; i++) if (!(TAGES_GESETZ.rollen[glieder[i].rolle] || {}).spiel) n++;
        return n;
    }
    // WIE VIELE STÄNDE SEIN EINKAUF BESUCHT (der Wirt `_bewohnerListe` stellt ihm so viele Stände am Markt, `orte.einkaufRunde`):
    // die Zahl aus dem Band `TAGES_GESETZ.einkauf.staende` nach dem Samen des Einkäufers
    function tagesEinkaufStaende(same) {
        var B = TAGES_GESETZ.einkauf.staende,
            summe = 0,
            u;
        for (var i = 1; i < B.length; i += 2) summe += B[i];
        u = _tagZahl(same, "staende") * summe;
        for (var k = 0; k < B.length; k += 2) if ((u -= B[k + 1]) < 0) return B[k];
        return B[B.length - 2];
    }
    function tagesEinkaeufer(glieder) {
        var b = -1,
            bw = -Infinity;
        for (var i = 0; i < glieder.length; i++) {
            var g = glieder[i],
                R = TAGES_GESETZ.rollen[g.rolle] || {};
            if (R.spiel) continue;
            var w = _tagesWenden(g.same, g.rolle).w0 - (R.regenfest ? 24 : 0);
            if (w > bw) (b = i), (bw = w);
        }
        return b;
    }
    // DIE GÄNGE DES TAGS (mensch.K3, 4–10 Wege je Tag): wie oft der Plan der Stunde (`tagesPlan`, die EINE Quelle) den Ort eines
    // Menschen wechselt — gelesen je Abschnitt zwischen den Wenden seines Tags (`_tagesWenden`) und den Grenzen seiner Auftritte
    // (orte.spiel), rund um die Uhr, trocken und gesund; ein Ort ist der gereichte Ort mit drinnen oder davor (die Orte eines
    // Menschen liegen je einen Gang auseinander, der Wirt bindet sie so), jeder Wechsel ein Weg. Leser: `spielProgramm` (der
    // Abend trägt den Weg), die Linse gate:koerper-kern E7.
    // DIE BANK VOR DER TÜR (tages-gesetz): wer heimkommt (nach dem Besuch des Abends und dem geteilten Abend am Treff), sitzt erst
    // vor seiner Tür und geht zu einer Stunde aus dem Samen hinein, gleich verteilt über höchstens bankH nach der Heimkehr — zur
    // Ruhe ist er drinnen, ihr Gang über die Schwelle folgt der Heimkehr. Bis tages-gesetz saß jeder bis zur Ruhe vor der Tür, die
    // Ruhe war ein Weg: an stadt-voll um 22 Uhr 1 100 Wege in der Stunde (die dritte Spitze der Station rhythmus#2); danach bis
    // zur Ruhe gleich verteilt, die Schwelle staute sich vor ihr: im Kern-Spike um 21 Uhr 372 Wege bei der Hälfte der Spitze
    // 354, die dritte Spitze kam wieder, ab 18 Uhr 30,8 % der Wege (Band `bankH`: 22 %)
    function _bankWende(T, same, orte) {
        var G = TAGES_GESETZ,
            bA = (orte.besuch || T.Z.empfaengt) && T.w1 + G.besuchH <= T.ruhe - 0.5,
            ab = (bA ? T.w1 + G.besuchH : T.w1) + (T.abendTreffH != null ? T.abendTreffH : 0);
        return ab + _tagZahl(same, "bank") * Math.max(0, Math.min(G.bankH, T.ruhe - ab));
    }
    // DIE RUNDE DER STREIFE (rollen.waechter.streife): dh Stunden nach dem Beginn des Werks (lang Stunden) — der Index des Punkts
    // seines Reviers (`orte.streife`), an dem der Wächter in seiner Runde steht, oder −1 (am Posten; ohne Revier keine Streife).
    // Eine Runde beginnt nur, wenn sie im Werk endet (das Ende der Schicht schneidet keine Runde: gate:koerper-kern ROLLEN R3)
    function _streifePunkt(R, orte, dh, lang) {
        var S = R.streife,
            st = orte && orte.streife;
        if (!S || !st || !st.length || !(dh >= 0)) return -1;
        var r = dh % S.jeH;
        if (dh - r + S.dauerH > lang + 1e-9) return -1;
        return r < S.dauerH ? Math.min(st.length - 1, Math.floor((r / S.dauerH) * st.length)) : -1;
    }
    // die Wenden seiner Runden: je Runde ihr Beginn, der Schritt zu jedem Punkt und die Rückkehr an den Posten (die EINE Liste, die
    // `tagesGaenge` und `tagesKette` zu ihren Wenden legen)
    function _streifeWenden(T, orte) {
        var S = T.R.streife,
            st = orte && orte.streife,
            t = [];
        if (!S || !st || !st.length) return t;
        for (var a = T.w0; a + S.dauerH <= T.w1 + 1e-9; a += S.jeH) for (var k = 0; k <= st.length; k++) t.push(a + (k * S.dauerH) / st.length);
        return t;
    }
    // DIE WENDEN EINES TAGS (die EINE Liste, die `tagesGaenge` und `tagesKette` je Abschnitt mit dem Plan seiner Mitte lesen): jede
    // Stunde, an der `tagesPlan` ein anderes Wort sagen kann, auf [0, 24) gelegt und geordnet — bis tag-der-bewohner trugen beide
    // Leser dieselbe Liste je für sich; dazu die Andacht des Frommen (`_tagesAndacht`)
    function _tagesGrenzen(T, same, orte) {
        var G = TAGES_GESETZ;
        var mO = _morgenGang(T, false),
            mB = _morgenGang(T, true);
        var t = [T.wach, mO[0], mO[1], mB[0], mB[1], mB[1] + G.besuchH, T.w0, T.m0, T.m1, T.w1, T.w1 + G.besuchH, T.ruhe];
        t.push(_bankWende(T, same, orte));
        var An = _tagesAndacht(same, orte);
        if (An) t.push(An[0], An[1]);
        var Sp = _tagesSpiel(T, same, orte);
        if (Sp) t.push(Sp[0], Sp[1]);
        if (T.abendTreffH != null) t.push(T.w1 + T.abendTreffH, T.w1 + G.besuchH + T.abendTreffH);
        if (T.p0 != null) t.push(T.p0, T.p1, T.p0 + (T.pTreffH || 0));
        // (die Blöcke der Woche, `_tagesWoche`)
        var Wo = _tagesWoche(T, same, orte);
        if (Wo) Wo.fenster.concat(Wo.abend, Wo.morgen).forEach(function (b) { t.push(b.von, b.bis); }); // prettier-ignore
        (orte.spiel || []).forEach(function (e) {
            t.push(e.von, e.bis);
        });
        t = t.concat(_streifeWenden(T, orte));
        var u = t
            .map(function (x) {
                return ((x % 24) + 24) % 24;
            })
            .sort(function (a, b) {
                return a - b;
            });
        return u;
    }
    // DIE ANDACHT EINES MENSCHEN (TAGES_GESETZ.andacht): [von, bis) seiner Stunde am Bau des Glaubens — nur, wer fromm ist (sein Same
    // unter `anteil`) und einen Bau hat (orte.andacht, `tagesBindung`); sonst null
    function _tagesAndacht(same, orte) {
        var A = TAGES_GESETZ.andacht;
        if (!orte || !orte.andacht || !(_tagZahl(same, "andacht") < A.anteil)) return null;
        var a = A.auf + (_tagZahl(same, "andachtAuf") * 2 - 1) * A.streuH;
        return [a, a + A.dauerH];
    }
    // DAS SPIEL DES ABENDS EINES MENSCHEN (TAGES_GESETZ.spielAbend): [von, bis) seiner Stunden auf dem Platz an seinem Tag (orte.tag)
    // — nur, wessen Same des Tags unter dem Anteil seines Alters liegt und wer einen Platz hat; der Posten nie; sonst null
    function _tagesSpiel(T, same, orte) {
        var S = TAGES_GESETZ.spielAbend,
            R = T.R;
        if (R.regenfest || !orte || !orte.platz) return null;
        if (!Number.isInteger(orte.tag)) throw new Error("KERN-PFLICHT verletzt: das Spiel des Abends ohne den Tag der Welt (orte.tag, ganzzahlig)"); // prettier-ignore
        var K = R.spiel ? S.kind : S.erwachsen;
        if (!(_tagZahl(same, "spiel:" + orte.tag) < K.anteil)) return null;
        var von = Math.max(T.w1, S.ab + (_tagZahl(same, "spielAb:" + orte.tag) * 2 - 1) * S.streuH),
            bis = Math.min(T.ruhe, von + K.dauerH);
        return bis - von >= S.minH ? [von, bis] : null;
    }
    // DAS SOLL DER ZEITVERWENDUNG (TAGES_GESETZ.woche): die Stunden je Kategorie (`woche.kat`) eines Menschen von `jahre` Jahren am
    // Wochentag wt (0–6) — die Zeile seines Alters × (Tag-Art ÷ gesamt), auf 24 h normiert; unter der ersten Klasse null
    function tagesAtusSoll(jahre, wt) {
        var W = TAGES_GESETZ.woche,
            zeile = null;
        for (var i = 0; i < W.alter.length; i++) if (jahre >= W.alter[i][0]) zeile = W.alter[i][1];
        if (!zeile) return null;
        var art = wt >= W.werktage ? W.wochenende : W.werktag,
            out = [],
            s = 0;
        for (var c = 0; c < W.kat.length; c++) (out.push((zeile[c] * art[c]) / W.gesamt[c]), (s += out[c]));
        for (c = 0; c < out.length; c++) out[c] *= 24 / s;
        return out;
    }
    // die Überlappung von [a0, a1) und [b0, b1)
    function _ueber(a0, a1, b0, b1) {
        return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
    }
    // [s, e) ohne die Stücke `aus` ([[von, bis]]) → die Stücke, die bleiben, geordnet
    function _ohne(s, e, aus) {
        var L = [[s, e]];
        for (var k = 0; k < aus.length; k++) {
            var n = [];
            for (var i = 0; i < L.length; i++) {
                var a = L[i][0],
                    b = L[i][1],
                    x = aus[k][0],
                    y = aus[k][1];
                if (y <= a || x >= b) n.push(L[i]);
                else {
                    if (x > a) n.push([a, x]);
                    if (y < b) n.push([y, b]);
                }
            }
            L = n;
        }
        return L;
    }
    // die Blöcke über den Stücken L (geordnet) in der Folge `folge` mit Stunden `stunden[kat]` → [{von, bis, kat}]
    function _bloecke(L, folge, stunden) {
        var out = [],
            i = 0,
            t = L.length ? L[0][0] : 0;
        for (var f = 0; f < folge.length; f++) {
            var rest = stunden[folge[f]] || 0;
            while (rest > 1e-9 && i < L.length) {
                if (t < L[i][0]) t = L[i][0];
                var bis = Math.min(L[i][1], t + rest);
                if (bis > t) out.push({ von: t, bis: bis, kat: folge[f] });
                rest -= bis - t;
                t = bis;
                if (t >= L[i][1] - 1e-9) (i++, i < L.length && (t = L[i][0]));
            }
        }
        return out;
    }
    // DIE WOCHE EINES MENSCHEN (TAGES_GESETZ.woche): T = seine Wenden (`_tagesWendenOrt`), orte.tag = der Tag der Welt, orte.jahre =
    // sein Alter. Liefert null (das Kind: außerhalb der Erhebung) oder { wt, frei, P, fenster: [{von, bis, kat}], abend: [{von, bis,
    // kat}], hb } — frei: heute ruht sein Werk; fenster: die Blöcke im Werk-Fenster des freien Tags; abend: die Blöcke des Abends
    // drinnen daheim ab hb. Die Rechnung (je Kategorie c, Soll s_c aus `tagesAtusSoll`): was die festen Wenden heute tragen (f_c:
    // Schlaf und Morgen, Einkauf, Besuch, Mittag, Andacht, der Abend außer Haus) bleibt; der Rest r_c = max(0, s_c − f_c) fällt in die
    // zwei Fenster — draußen (`draussen`) nur am freien Tag mit r_c ÷ (1 − P), drinnen jeden Abend und im Rest des freien Fensters
    // im Verhältnis r_c ÷ Σ r — so trifft der Erwartungswert über die Tage das Soll (P · Werk = Soll Erwerb).
    function _tagesWoche(T, same, orte) {
        var G = TAGES_GESETZ,
            W = G.woche,
            R = T.R;
        // (das Kind liegt außerhalb der Erhebung; der Posten — `regenfest`: Händler, Fahrer, Wache — lebt den Tag seiner Schicht, jeden
        // Tag, sein Abend ist Ruhe: seine Stunden zählen gegen das Band, wie sie sind)
        if (R.spiel || R.regenfest) return null;
        if (!orte || !Number.isInteger(orte.tag)) throw new Error("KERN-PFLICHT verletzt: der Tag eines Menschen ohne den Tag der Welt (orte.tag, ganzzahlig) — die Woche wählt Werk oder frei"); // prettier-ignore
        if (!Number.isFinite(orte.jahre)) throw new Error("KERN-PFLICHT verletzt: der Tag eines Menschen ohne sein Alter (orte.jahre) — das Alter wählt sein Soll"); // prettier-ignore
        var wt = ((orte.tag % 7) + 7) % 7,
            s = tagesAtusSoll(orte.jahre, wt);
        if (!s) return null;
        var K = W.kat,
            ix = {};
        for (var c = 0; c < K.length; c++) ix[K[c]] = c;
        var heim = orte.heim;
        var bA = (orte.besuch || T.Z.empfaengt) && T.w1 + G.besuchH <= T.ruhe - 0.5;
        var bM = orte.besuch && !bA && (T.e0 != null ? T.e0 : T.wach) + T.morgenH + G.besuchH <= T.w0;
        // der Mittag: am freien Tag isst jeder ab dem Fenster am Tisch; am Werktag wie der Plan (der Posten arbeitet durch)
        var mitW = !T.mittagAmWerk ? _ueber(T.m0, T.m1, T.w0, 24) : !R.mittagAmWerk && orte.werk ? _ueber(T.m0, T.m1, T.w0, T.w1) : 0; // prettier-ignore
        var mitF = _ueber(T.m0, T.m1, T.w0, 24);
        var pause = T.p0 != null ? T.p1 - T.p0 : 0;
        var An = _tagesAndacht(same, orte),
            anH = An ? _ueber(An[0], An[1], T.w1, T.ruhe) : 0;
        // der Abend drinnen daheim (nach der Bank): wessen Abend daheim endet
        var hb = null,
            H = [];
        if (T.abendTreffH != null || !orte.abend || orte.abend === heim) {
            hb = Math.max(T.w1, _bankWende(T, same, orte));
            var aus = An ? [An] : [],
                Sp = _tagesSpiel(T, same, orte);
            if (Sp) aus.push(Sp);
            (orte.spiel || []).forEach(function (e) {
                aus.push([e.von, e.bis]);
            });
            H = _ohne(hb, T.ruhe, aus);
        }
        var LH = 0;
        for (var q = 0; q < H.length; q++) LH += H[q][1] - H[q][0];
        // der Morgen drinnen daheim (vom Aufstehen bis zum Aufbruch, ohne den Einkauf und den Besuch des Morgens): auch er trägt
        // die Blöcke des Solls — Körperpflege zuerst, das Frühstück, der Haushalt. Bis hier war jede Stunde dort Körperpflege: wer
        // spät zum Werk geht, pflegte sich bis zu 5 h (die Körperpflege lag 2 % über dem Soll, Haushalt und Sorge 15 % darunter)
        var Mg = _morgenGang(T, bM),
            MO = _ohne(T.wach, T.w0, [[Mg[0], Mg[1]]].concat(bM ? [[Mg[1], Mg[1] + G.besuchH]] : [])),
            LM = 0;
        for (q = 0; q < MO.length; q++) LM += MO[q][1] - MO[q][0];
        // wer arbeitet heute: der Posten jeden Tag (sein Stand bleibt nie leer), die Rolle mit eigenen Stunden nie an ihrem
        // Ruhetag, sonst jeder nach dem Soll seines Alters und Tags über die Stunden seines Werks (das Haus der Rolle trägt mehrere
        // Leute: der Amboss bleibt besetzt, wenn einer ruht)
        var LWa = T.w1 - T.w0 - _ueber(T.m0, T.m1, T.w0, T.w1) * (mitW > 0 ? 1 : 0) - pause;
        var ruhetag = W.ruhetag[T.rolle] != null ? W.ruhetag[T.rolle] : W.sonntag;
        // (die Leute des Markts, `marktAuf`: der Markt öffnet an jedem Tag außer seinem Ruhetag — wer kaufen kommt, findet den Stand)
        var P = (R.werk || R.marktAuf) && wt === ruhetag ? 0 : R.marktAuf ? 1 : Math.min(1, Math.max(0, s[ix.arbeit] / Math.max(1e-9, LWa))); // prettier-ignore
        var frei = !(P >= 1 || _tagZahl(same, "werktag:" + orte.tag) < P);
        var LW = T.w1 - T.w0 - (frei ? _ueber(T.m0, T.m1, T.w0, T.w1) : 0);
        // was die festen Wenden heute tragen (Stunden je Kategorie)
        var f = K.map(function () {
            return 0;
        });
        f[ix.koerper] = 24 - (T.ruhe - T.wach);
        f[ix.einkauf] = T.morgenH;
        f[ix.essen] = frei ? mitF : mitW;
        f[ix.gemeinde] = anH;
        // (der Mittag nach dem Werk liegt im Abend: er ist Essen, keine Freizeit; die Pause des Teildiensts am Werktag ist Freizeit)
        var mitNach = _ueber(T.m0, T.m1, T.w1, 24) * ((frei ? mitF : mitW) > 0 ? 1 : 0);
        f[ix.freizeit] = (bM ? G.besuchH : 0) + (T.ruhe - T.w1) - anH - LH - mitNach + (frei ? 0 : pause);
        var r = {},
            rD = 0;
        for (c = 0; c < K.length; c++) if (K[c] !== "arbeit") r[K[c]] = Math.max(0, s[c] - f[c]);
        var O = {},
            oS = 0;
        for (q = 0; q < W.draussen.length; q++) {
            var k = W.draussen[q];
            O[k] = P < 1 ? r[k] / (1 - P) : 0;
            oS += O[k];
        }
        if (oS > LW) for (k in O) O[k] *= LW / oS;
        // EIN GANG HINAUS JE FREIEM TAG (mensch.K3, höchstens wegeMax Wege): der Same des Tags wählt EINE der Kategorien draußen mit
        // dem Anteil ihrer Stunden, sie trägt die Stunden aller — der Erwartungswert je Kategorie bleibt. Bis hier ging der freie Tag
        // Kirche → Markt → Nachbar → heim: 4 Wege mehr, an 3 % der freien Tage mehr als wegeMax
        if (oS > 0) {
            var u = _tagZahl(same, "hinaus:" + orte.tag) * oS,
                wahl = null;
            for (k in O) if (wahl === null && (u -= O[k]) < 0) wahl = k;
            if (wahl === null) wahl = W.draussen[W.draussen.length - 1];
            var alle = Math.min(oS, LW);
            for (k in O) O[k] = k === wahl ? alle : 0;
            oS = alle;
        }
        for (k in r) if (W.draussen.indexOf(k) < 0) rD += r[k];
        var dF = {};
        for (k in r) if (W.draussen.indexOf(k) < 0) dF[k] = rD > 0 ? r[k] / rD : k === "freizeit" ? 1 : 0;
        var fenster = [];
        if (frei) {
            var FW = _ohne(T.w0, T.w1, [[T.m0, T.m1]]),
                rest = Math.max(0, LW - Math.min(LW, oS)),
                st = {};
            for (k in O) st[k] = O[k];
            for (k in dF) st[k] = dF[k] * rest;
            fenster = _fensterLage(FW, W, st);
        }
        var sa = {},
            sm = {};
        for (k in dF) (sa[k] = dF[k] * LH), (sm[k] = dF[k] * LM);
        return { wt: wt, frei: frei, P: P, fenster: fenster, abend: _bloecke(H, W.abendFolge, sa), hb: hb, morgen: _bloecke(MO, W.morgenFolge, sm) }; // prettier-ignore
    }
    // DIE LAGE DES FREIEN FENSTERS (`_tagesWoche`): FW = seine Stücke (der Mittag daheim teilt es), st = Stunden je Kategorie. Der
    // Gang hinaus (Verein und Glaube, Besorgung, Hilfe) liegt als EINE Kette am Anfang eines Stücks, die Freizeit am Treff am Ende
    // des letzten (sie geht in den Abend über), drinnen füllt den Rest — so trägt der freie Tag keinen Weg, den das Mittag
    // daheim zerschneidet (mensch.K3: höchstens wegeMax Wege; bis hier legte die Folge die Hilfe über das Mittag: 13 Wege)
    function _fensterLage(FW, W, st) {
        var O = W.draussen,
            oH = 0,
            fH = st.freizeit || 0,
            len = FW.map(function (q) {
                return q[1] - q[0];
            });
        O.forEach(function (k) {
            oH += st[k] || 0;
        });
        var oP = FW.length > 1 && oH > len[0] + 1e-9 && oH <= len[1] + 1e-9 ? 1 : 0,
            fP = FW.length - 1;
        if (FW.length > 1 && fH > len[fP] - (oP === fP ? oH : 0) + 1e-9 && fH <= len[0] - (oP === 0 ? oH : 0) + 1e-9) fP = 0;
        var D = W.fensterFolge
            .filter(function (k) {
                return O.indexOf(k) < 0 && k !== "freizeit";
            })
            .map(function (k) {
                return [k, st[k] || 0];
            });
        var out = [];
        for (var i = 0; i < FW.length; i++) {
            var seq = [],
                c = Math.max(0, len[i] - (i === oP ? oH : 0) - (i === fP ? fH : 0));
            if (i === oP)
                O.forEach(function (k) {
                    seq.push([k, st[k] || 0]);
                });
            while (D.length && c > 1e-9) {
                var n = Math.min(c, D[0][1]);
                seq.push([D[0][0], n]);
                c -= n;
                D[0][1] -= n;
                if (D[0][1] <= 1e-9) D.shift();
            }
            if (i === fP) seq.push(["freizeit", fH]);
            var t = FW[i][0];
            for (var j = 0; j < seq.length; j++) {
                var b = Math.min(FW[i][1], t + seq[j][1]);
                if (b > t + 1e-9) out.push({ von: t, bis: b, kat: seq[j][0] });
                t = b;
            }
        }
        return out;
    }
    // RUHT SEIN WERK HEUTE (`_tagesWoche`): der Tag des Menschen (orte.tag) ist frei — Leser: die Linse, die den Werktag prüft
    function tagesFrei(same, rolle, orte) {
        var Wo = _tagesWoche(_tagesWendenOrt(same, rolle, orte), same, orte);
        return !!(Wo && Wo.frei);
    }
    function _blockBei(L, h) {
        for (var i = 0; i < L.length; i++) if (h >= L[i].von && h < L[i].bis) return L[i];
        return null;
    }
    // DIE ZEITVERWENDUNG DER STADT (Leser: der Wirt `_bewohnerListe` → die Sprosse mensch.geist.tag S2, die Linse): leute = [{same,
    // rolle, orte}] (orte mit jahre; das Kind und wer unter 15 J ist, liegt außerhalb der Erhebung), tage = die Tage der Welt. Je
    // Mensch und Tag die Kette seines Tags (`tagesKette`, ohne Weg und Regen; der Abschnitt ab seinem Aufbruch zählt zum Akt an
    // seinem Ziel — der Weg gehört zur Kategorie, wie in Tafel 1) in Stunden je Kategorie, gegen sein Soll (`tagesAtusSoll`).
    // Liefert { abweichung: die größte |Ist − Soll| ÷ Soll über die Kategorien, kat: {c: [Ist, Soll]} im Mittel je Mensch und Tag,
    // personen, tage, akte: die Zahl der Akte, freiAnteil: der Anteil der freien Tage }. `summe` (frei, ohne: ein neues): die Summen
    // eines früheren Rufs — der Wirt misst die Stadt in Stücken (je Takt ein Stück der Leute an einem Tag), das Maß über alle Stücke
    // ist dasselbe wie in einem Ruf; `tage` zählt die Tage, die die Summe trägt (`summe.tage`, je Ruf vereinigt)
    function tagesAtus(leute, tage, summe) {
        var W = TAGES_GESETZ.woche,
            K = W.kat,
            Sm = summe || { ist: K.map(function () { return 0; }), soll: K.map(function () { return 0; }), n: 0, akte: {}, frei: 0, tage: {} }, // prettier-ignore
            ist = Sm.ist,
            soll = Sm.soll,
            n = Sm.n,
            akte = Sm.akte,
            frei = Sm.frei;
        for (var td = 0; td < tage.length; td++) Sm.tage[tage[td]] = 1;
        for (var i = 0; i < leute.length; i++) {
            var L = leute[i];
            if ((TAGES_GESETZ.rollen[L.rolle] || {}).spiel || !(L.orte.jahre >= W.alter[0][0])) continue;
            for (var d = 0; d < tage.length; d++) {
                var o = Object.assign({}, L.orte, { tag: tage[d] }),
                    Kt = tagesKette(L.same, L.rolle, o, 0, false, function () {
                        return 0;
                    }),
                    S = tagesAtusSoll(o.jahre, ((tage[d] % 7) + 7) % 7);
                var Wo = _tagesWoche(_tagesWendenOrt(L.same, L.rolle, o), L.same, o);
                if (Wo && Wo.frei) frei++;
                for (var e = 0; e < Kt.kette.length; e++) {
                    var dur = (e + 1 < Kt.kette.length ? Kt.kette[e + 1].auf : 24) - Kt.kette[e].auf,
                        a = Kt.kette[e].p.akt,
                        c = W.katVon[a];
                    if (!(dur > 0)) continue;
                    if (!c) throw new Error("KERN-PFLICHT verletzt: der Akt „" + a + "“ trägt keine Kategorie der Zeitverwendung (TAGES_GESETZ.woche.katVon)"); // prettier-ignore
                    akte[a] = 1;
                    ist[K.indexOf(c)] += dur;
                }
                for (var c2 = 0; c2 < K.length; c2++) soll[c2] += S[c2];
                n++;
            }
        }
        Sm.n = n;
        Sm.frei = frei;
        var kat = {},
            abw = 0,
            nT = Object.keys(Sm.tage).length;
        for (var j = 0; j < K.length; j++) {
            var x = n ? ist[j] / n : 0,
                y = n ? soll[j] / n : 0,
                a2 = y > 0 ? Math.abs(x - y) / y : x > 0 ? Infinity : 0;
            kat[K[j]] = [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000];
            if (a2 > abw) abw = a2;
        }
        return { abweichung: n ? abw : null, kat: kat, personen: n / Math.max(1, nT), tage: nT, akte: Object.keys(akte).length, freiAnteil: n ? frei / n : 0, summe: Sm }; // prettier-ignore
    }
    // DER ANTEIL IM SPIEL AM ABEND (Meisterkarte 2 mensch.kopplung.sport S1; Leser: der Wirt → die Sprosse, die Linse): leute =
    // [{same, rolle, orte}], tage = die Tage der Welt, stunden = die Stunden des Abends; je Mensch, Tag und Stunde der Akt seines
    // Plans (`tagesPlan`, trocken, gesund) — der Anteil im Akt „spiel“ über alle, über die Kinder (`rollen.kind`) und die
    // Erwachsenen. `summe` wie bei `tagesAtus` (der Wirt misst in Stücken). Liefert { anteil, kind, erwachsen, n, summe }
    function tagesSpielAnteil(leute, tage, stunden, summe) {
        var Sm = summe || { k: 0, kn: 0, e: 0, en: 0 };
        for (var i = 0; i < leute.length; i++) {
            var L = leute[i],
                istKind = !!(TAGES_GESETZ.rollen[L.rolle] || {}).spiel;
            for (var d = 0; d < tage.length; d++) {
                var o = Object.assign({}, L.orte, { tag: tage[d] });
                for (var s = 0; s < stunden.length; s++) {
                    var sp = tagesPlan(L.same, L.rolle, stunden[s], o, 0, false).akt === "spiel" ? 1 : 0;
                    if (istKind) (Sm.k += sp), Sm.kn++;
                    else (Sm.e += sp), Sm.en++;
                }
            }
        }
        var n = Sm.kn + Sm.en;
        return { anteil: n ? (Sm.k + Sm.e) / n : null, kind: Sm.kn ? Sm.k / Sm.kn : null, erwachsen: Sm.en ? Sm.e / Sm.en : null, n: n, summe: Sm }; // prettier-ignore
    }
    // DER PLATZ k IN DEN REIHEN DER ANDACHT (TAGES_GESETZ.andacht.reihe): `vor` so weit vor der Tür, `quer` so weit seitlich ihrer Achse
    function andachtPlatz(k) {
        var R = TAGES_GESETZ.andacht.reihe,
            r = Math.floor(k / R.je);
        return { vor: R.vorM + r * R.reiheM, quer: (k - r * R.je - (R.je - 1) / 2) * R.platzM };
    }
    // DER BLOCK DER ANDACHT (TAGES_GESETZ.andacht.reihe): `r` Reihen zu `je` als ein Ganzes, verschoben um `vor`/`quer` (m) → je Stelle
    // {vor, quer, k} in der Folge, in der sie die Frommen füllen — die vordere Reihe zuerst, je Reihe von der Achse nach außen, so
    // stehen wenige in der Mitte vor dem Portal und nie verstreut über die Reihen
    function andachtBlock(r, vor, quer) {
        var R = TAGES_GESETZ.andacht.reihe,
            aus = [];
        for (var k = 0; k < r * R.je; k++) {
            var A = andachtPlatz(k);
            aus.push({ vor: A.vor + (vor || 0), quer: A.quer + (quer || 0), k: k });
        }
        return aus.sort(function (p, q) {
            return p.vor - q.vor || Math.abs(p.quer - (quer || 0)) - Math.abs(q.quer - (quer || 0)) || p.quer - q.quer;
        });
    }
    // DIE WEGE DES BLOCKS (TAGES_GESETZ.andacht.reihe `weichM`): [vor, quer] in halben Schritten (`reiheM`/2 vor, `platzM`/2 quer),
    // die nahen zuerst — nie hinter die erste Stelle zur Tür
    var _andachtWeicheMerk = null;
    function andachtWeiche() {
        if (_andachtWeicheMerk) return _andachtWeicheMerk;
        var R = TAGES_GESETZ.andacht.reihe,
            sv = R.reiheM / 2,
            sq = R.platzM / 2,
            aus = [];
        for (var a = 0; a * sv <= R.weichM + 1e-9; a++)
            for (var b = -Math.floor(R.weichM / sq); b * sq <= R.weichM + 1e-9; b++)
                if (Math.hypot(a * sv, b * sq) <= R.weichM + 1e-9) aus.push([a * sv, b * sq]);
        aus.sort(function (p, q) {
            return Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]) || p[0] - q[0] || Math.abs(p[1]) - Math.abs(q[1]) || p[1] - q[1];
        });
        return (_andachtWeicheMerk = Object.freeze(aus.map(Object.freeze)));
    }
    // DIE FORM DER TAFEL (TAGES_GESETZ.tafel): ihre Länge `L`, der Abstand `sitzM` der Bank von der Achse des Tischs (die Kapsel des
    // Sitzenden berührt die Platte nicht, LEIB.kapsel), die halben Maße ihres Raums (`hu` längs, `hw` quer: der Rücken des Sitzenden
    // hält seine Kapsel) und je Platz die Lage im Rahmen der Tafel (+x längs, ±z die Bänke; `s` die Seite: sie sieht zur Achse)
    var _tafelFormMerk = null;
    function tafelForm() {
        if (_tafelFormMerk) return _tafelFormMerk;
        var T = TAGES_GESETZ.tafel,
            K = LEIB.kapsel.radiusM,
            L = T.je * T.platzM,
            sitzM = T.tischT / 2 + K + 0.01,
            plaetze = [];
        for (var s = -1; s <= 1; s += 2)
            for (var i = 0; i < T.je; i++) plaetze.push(Object.freeze({ x: (i - (T.je - 1) / 2) * T.platzM, z: s * sitzM, s: s }));
        return (_tafelFormMerk = Object.freeze({ L: L, sitzM: sitzM, hu: L / 2 + 0.05, hw: sitzM + T.bankT / 2 + K, plaetze: Object.freeze(plaetze) })); // prettier-ignore
    }
    // DIE TAFELN AM PLATZ pz ({cx, cz, ex, ez, phi} im Rahmen des Plans): so viele, wie `leute` mittags essen (TAGES_GESETZ.tafel
    // anteil, je Tafel 2 · je Plätze, höchstens kappe), längs des Platzes gerichtet, von seiner Mitte nach außen, `gangM` zwischen
    // zweien, innerhalb des Platzes samt `randM`; `frei(x, z)` urteilt jeden Punkt ihres Raums (die Ecken, die Mitte, die Plätze — der
    // Wirt: Gasse, Stück, Laterne). → [{x, z, th, plaetze: [{x, z, blick}]}] im Rahmen des Plans (th: die Gier der Welt, wie der Platz)
    function tafelnAmPlatz(pz, leute, frei, randM) {
        var T = TAGES_GESETZ.tafel,
            F = tafelForm(),
            n = Math.min(T.kappe, Math.ceil(((leute > 0 ? leute : 0) * T.anteil) / (2 * T.je)));
        if (!pz || !(n > 0)) return [];
        var th = pz.phi || 0,
            c = Math.cos(th),
            sn = Math.sin(th),
            rd = Number.isFinite(randM) ? randM : T.randM,
            su = 2 * F.hu + T.gangM,
            sw = 2 * F.hw + T.gangM,
            kand = [],
            aus = [],
            welt = function (u, w) {
                return [pz.cx + u * c + w * sn, pz.cz - u * sn + w * c];
            };
        // die Würfe im halben Schritt längs und quer, die nahen zuerst
        for (var a = -Math.floor((pz.ex + rd) / (su / 2)); a <= (pz.ex + rd) / (su / 2); a++)
            for (var b = -Math.floor((pz.ez + rd) / (sw / 2)); b <= (pz.ez + rd) / (sw / 2); b++) {
                var u = (a * su) / 2,
                    w = (b * sw) / 2;
                if (Math.abs(u) + F.hu <= pz.ex + rd && Math.abs(w) + F.hw <= pz.ez + rd) kand.push([u, w]);
            }
        kand.sort(function (p, q) {
            return p[0] * p[0] + p[1] * p[1] - (q[0] * q[0] + q[1] * q[1]) || p[0] - q[0] || p[1] - q[1];
        });
        for (var k = 0; k < kand.length && aus.length < n; k++) {
            var U = kand[k][0],
                W = kand[k][1],
                ok = true;
            for (var j = 0; ok && j < aus.length; j++) ok = Math.abs(aus[j].u - U) >= su - 1e-9 || Math.abs(aus[j].w - W) >= sw - 1e-9;
            var pts = [[0, 0], [-F.hu, -F.hw], [F.hu, -F.hw], [-F.hu, F.hw], [F.hu, F.hw]].concat(F.plaetze.map(function (p) { return [p.x, p.z]; })); // prettier-ignore
            for (var m = 0; ok && m < pts.length; m++) {
                var q = welt(U + pts[m][0], W + pts[m][1]);
                ok = !!frei(q[0], q[1]);
            }
            if (!ok) continue;
            var M = welt(U, W);
            aus.push({
                u: U,
                w: W,
                x: M[0],
                z: M[1],
                th: th,
                plaetze: F.plaetze.map(function (p) {
                    var P = welt(U + p.x, W + p.z);
                    return Object.freeze({ x: P[0], z: P[1], blick: Math.atan2(-p.s * sn, -p.s * c) });
                }),
            });
        }
        return aus.map(function (t) {
            return Object.freeze({ x: t.x, z: t.z, th: t.th, plaetze: Object.freeze(t.plaetze) });
        });
    }
    // DIE SUBSTANZ DER TAFEL (der Bauplan der Welt, `tafel_dorf`): die Platte auf zwei Böcken, je Seite die Bank auf zwei Füßen — Holz,
    // in den Maßen der Form (`tafelForm`, Kollision == Optik). Die Bank ist Trittfläche (`tritt`): wer an ihr sitzt, sitzt auf ihr
    // DIE FOLGE DER PLÄTZE EINER TAFEL (die Runde): je zwei einander gegenüber, von einem Ende zum anderen — Index in tafelForm.plaetze
    function tafelReihe() {
        var je = TAGES_GESETZ.tafel.je,
            aus = [];
        for (var i = 0; i < je; i++) aus.push(i, je + i);
        return aus;
    }
    // WER AN DER TAFEL ISST (TAGES_GESETZ.tafel): der eigene Plan zur Stunde der Tafel (mahlH + streuH) führt zum Mahl, und der Ort
    // des Mahls ist ein Platz der Tafel — die Runde fragt den Kern, kein Wirt liest den Plan mit eigener Uhr (Ankunft M4). Rein.
    function tafelIsst(same, rolle, orte) {
        var TF = TAGES_GESETZ.tafel;
        return !!orte && !!orte.mahl && orte.mahl.sitz === true && tagesPlan(same, rolle, TF.mahlH + TF.streuH, orte, 0, false).wo === "mahl";
    }
    // STEHT ER ZUR GLOCKE IN DER REIHE (TAGES_GESETZ.andacht): der eigene Plan zur Mitte der Andacht (`auf` + dauerH/2) führt ihn an
    // seinen Ort `wo` (andacht · abend) — die Reihe fragt den Kern, kein Wirt liest den Plan mit eigener Uhr (Ankunft M4). Rein.
    function andachtDa(same, rolle, orte, wo) {
        var A = TAGES_GESETZ.andacht;
        return !!orte && !!orte[wo] && tagesPlan(same, rolle, A.auf + A.dauerH / 2, orte, 0, false).wo === wo;
    }
    // DIE STUNDEN AM PLATZ DER TAFEL (die Runde): wann der eigene Plan den Menschen an seinen Platz `wo` (mahl · abend) führt — je
    // Viertelstunde des Tags ein Bit (3 × 32), um eine Viertelstunde zu jeder Seite gewachsen (er kommt und geht). Zwei Menschen
    // teilen einen Platz nur, wenn ihre Stunden einander nicht schneiden. Bis leib-ruhe-1 12 hielten Mittag und Abend je eigene
    // Plätze über dieselben Bänke: der Jäger, dessen Tag versetzt ist, saß um 12.30 Uhr am Abend-Platz auf dem Schoß des Essers
    // (Fresnid, -721,3/-923,2). Rein.
    function tafelStunden(same, rolle, orte, wo) {
        var m = [0, 0, 0];
        for (var q = 0; q < 96; q++)
            if (tagesPlan(same, rolle, q / 4 + 0.125, orte, 0, false).wo === wo)
                for (var d = -1; d <= 1; d++) {
                    var b = (q + d + 96) % 96;
                    m[b >> 5] |= 1 << (b & 31);
                }
        return m;
    }
    // DIE RUNDEN AN DEN TAFELN (TAGES_GESETZ.tafel, die Runde): `gruppen` je Haushalt die Stunden seiner Leute (`tafelStunden`), `n`
    // Tafeln, `belegt` (Map Platz → Stunden, global t · 2 je + Platz; die Runde schreibt hinein) — je Gruppe die Liste ihrer Plätze
    // (null: kein Platz, dessen Stunden frei sind). Die größte Gruppe zuerst (bei gleicher die frühere), an die erste Tafel, die sie
    // ganz fasst; fasst keine sie ganz, füllt sie die Tafeln der Reihe nach (die Runde reißt nur, wo keine Tafel sie trägt). Ein
    // Platz trägt jeden, dessen Stunden er noch frei hat — der Mittag und der Abend teilen die Bänke, nie die Stunde. Rein.
    function tafelRunde(n, gruppen, belegt) {
        var je2 = 2 * TAGES_GESETZ.tafel.je,
            R = tafelReihe(),
            aus = [];
        var frei = function (p, m) {
            var b = belegt.get(p);
            return !b || !((b[0] & m[0]) | (b[1] & m[1]) | (b[2] & m[2]));
        };
        var nimm = function (p, m) {
            var b = belegt.get(p) || [0, 0, 0];
            belegt.set(p, [b[0] | m[0], b[1] | m[1], b[2] | m[2]]);
        };
        // (die Plätze der Tafel u für die Stunden `L`, ohne die schon genommenen `ohne`: je Mensch der erste Platz der Folge, dessen
        // Stunden frei sind)
        var setze = function (u, L, ohne) {
            return L.map(function (m) {
                for (var k = 0; k < je2; k++) {
                    var p = u * je2 + R[k];
                    if (ohne.indexOf(p) < 0 && frei(p, m)) return ohne.push(p), p;
                }
                return null;
            });
        };
        var folge = gruppen.map(function (g, i) {
            return i;
        });
        folge.sort(function (a, b) {
            return gruppen[b].length - gruppen[a].length || a - b;
        });
        for (var q = 0; q < folge.length; q++) {
            var L = gruppen[folge[q]],
                P = null;
            for (var u = 0; u < n && !P; u++) {
                var V = setze(u, L, []);
                if (V.indexOf(null) < 0) P = V;
            }
            if (!P) {
                var ohne = [];
                P = L.map(function (m) {
                    for (var v = 0; v < n; v++) {
                        var x = setze(v, [m], ohne)[0];
                        if (x != null) return x;
                    }
                    return null;
                });
            }
            for (var i = 0; i < L.length; i++) if (P[i] != null) nimm(P[i], L[i]);
            aus[folge[q]] = P;
        }
        return aus;
    }
    // DAS GEDECK EINER TAFEL (TAGES_GESETZ.tafel.gedeck): `schuesseln` die Plätze (Index in tafelForm.plaetze), an denen eine volle
    // Schüssel steht, `brot` und `krug` — die Teile im Rahmen der Tafel (wie `tafelSubstanz`); ohne ein Ding null
    function tafelGedeck(schuesseln, brot, krug) {
        var T = TAGES_GESETZ.tafel,
            G = T.gedeck,
            F = tafelForm(),
            y0 = T.tischH,
            parts = [];
        (schuesseln || []).forEach(function (i) {
            var p = F.plaetze[i];
            if (!p) return;
            var z = p.s * (T.tischT / 2 - G.vorM);
            // (die Schüssel als Ding: der Körper bis an den Rand, auf ihm der dunkle Ring der Innenwand und der helle Brei, gehäuft — bis
            // leib-ruhe-1 12 lag der Brei IN dem geschlossenen Körper, 9 mm unter seinem Deckel: von nah wie fern eine Holzscheibe)
            var D = G.schuesselD,
                H = G.schuesselH;
            parts.push({ shape: "cylinder", material: "holz", color: 0x8a5a33, segments: 16, position: { x: p.x, y: y0 + H / 2, z: z }, size: { x: D, y: H, z: D * 0.55 } }); // prettier-ignore
            parts.push({ shape: "cylinder", material: "holz", color: 0x3a2414, segments: 16, position: { x: p.x, y: y0 + H + 0.001, z: z }, size: { x: D * G.innen, y: 0.002, z: D * G.innen } }); // prettier-ignore
            parts.push({ shape: "cylinder", material: "kraut", color: 0xe3cf9c, segments: 16, position: { x: p.x, y: y0 + H + 0.002 + G.breiH / 2, z: z }, size: { x: D * G.brei * 0.7, y: G.breiH, z: D * G.brei } }); // prettier-ignore
        });
        if (brot) parts.push({ shape: "sphere", material: "holz", color: 0xb07a3c, segments: 12, position: { x: -F.L / 6, y: y0 + G.brotD * 0.2, z: 0 }, size: { x: G.brotD } }); // prettier-ignore
        if (krug) {
            parts.push({ shape: "cylinder", material: "erde", color: 0xa0522d, segments: 12, position: { x: F.L / 6, y: y0 + G.krugH * 0.4, z: 0 }, size: { x: G.krugD, y: G.krugH * 0.8, z: G.krugD * 1.15 } }); // prettier-ignore
            parts.push({ shape: "cylinder", material: "erde", color: 0xa0522d, segments: 12, position: { x: F.L / 6, y: y0 + G.krugH * 0.9, z: 0 }, size: { x: G.krugD * 0.6, y: G.krugH * 0.2, z: G.krugD } }); // prettier-ignore
        }
        return parts.length ? { parts: parts } : null;
    }
    // DIE BAUPLÄNE DER TAFEL (Leser: stamm/bau-vorlagen; der Stammbaum hängt jeden unter das Buch des Leibs, STAMMBAUM.arten.tafel):
    // je Name die Hand, die seine Substanz baut (`tafelSubstanz`, aus TAGES_GESETZ.tafel)
    var TAFEL_BAUPLAENE = Object.freeze({
        tafel_dorf: Object.freeze({ substanz: tafelSubstanz }),
    });
    function tafelSubstanz() {
        var T = TAGES_GESETZ.tafel,
            F = tafelForm(),
            fx = F.L / 2 - 0.15,
            parts = [],
            box = function (x, y, z, sx, sy, sz, tritt) {
                var p = { shape: "box", material: "holz", position: { x: x, y: y, z: z }, size: { x: sx, y: sy, z: sz } };
                if (tritt) p.tritt = true;
                parts.push(p);
            };
        box(0, T.tischH - 0.02, 0, F.L + 0.1, 0.04, T.tischT);
        for (var e = -1; e <= 1; e += 2) box(e * fx, (T.tischH - 0.04) / 2, 0, 0.07, T.tischH - 0.04, T.tischT - 0.16);
        for (var s = -1; s <= 1; s += 2) {
            box(0, T.bankH - 0.02, s * F.sitzM, F.L + 0.1, 0.04, T.bankT, true);
            for (var f = -1; f <= 1; f += 2) box(f * fx, (T.bankH - 0.04) / 2, s * F.sitzM, 0.05, T.bankH - 0.04, T.bankT - 0.06, true);
        }
        return { parts: parts };
    }
    function tagesGaenge(same, rolle, orte) {
        var G = TAGES_GESETZ,
            T = _tagesWendenOrt(same, rolle, orte),
            v = T.R.versatzH || 0;
        // (die Grenzen des Gangs über den Markt mit und ohne den Besuch des Morgens — eine Grenze ohne Wechsel zählt keinen Weg)
        var u = _tagesGrenzen(T, same, orte);
        var wo = [],
            n = 0;
        for (var i = 0; i < u.length; i++) {
            var a = u[i],
                b = i + 1 < u.length ? u[i + 1] : u[0] + 24;
            if (b - a < 1e-9) continue;
            var p = tagesPlan(same, rolle, (a + b) / 2 + v, orte, 0, false);
            wo.push([p.ort, p.drinnen]);
        }
        for (var k = 0; k < wo.length; k++) {
            var q = wo[(k + wo.length - 1) % wo.length];
            if (wo[k][0] !== q[0] || wo[k][1] !== q[1]) n++;
        }
        return n;
    }
    // DIE ANKUNFT ZUR STUNDE (mensch.menge.bild#2, Entscheid des Koordinators 25.11.): der Plan (`tagesPlan`) nennt, wo ein Mensch
    // zu einer Stunde IST; wer dorthin geht, bricht um die Gehzeit seines Wegs davor auf. `tagesKette` legt die Abschnitte seines
    // Tags (die Wenden wie `tagesGaenge`, je Abschnitt der Plan seiner Mitte) ab dem Schlaf hintereinander; je Abschnitt
    // `geh(von, nach, P0, P1)` = die Gehzeit in Stunden vom Ort des vorigen zum Ort dieses (von, nach: ihr Wo; P0, P1: die Pläne
    // beider — der Wirt misst den Weg, den sein Leib zwischen ihren Ständen geht, `_bewohnerPfad`, ÷ das Tempo seines Gangs ÷ die
    // Sekunden der Stunde) — der Aufbruch liegt um sie vor der Wende, nie vor der
    // eigenen Ankunft am vorigen Ort (monoton): ist der Weg länger als der Aufenthalt davor, schrumpft dieser (`eng` zählt die
    // Abschnitte, bei denen das geschieht); je Abschnitt `an` = seine Ankunft (Aufbruch + Gehzeit, Stunden ab dem Anker wie `auf`
    // — die Probe misst den Gehenden an ihr). `tagesZiel(K, stunde)` = der Plan des Abschnitts, zu dem er zur Stunde unterwegs ist
    // oder an dem er steht — der EINE Leser der Ziel-Kette im Wirt (`_bewohnerSoll`, und darüber die Wende und die Ankunft). Bis
    // hier brach jeder zur Wende auf: der Tag dauert 60 min, die Stunde 150 s, der Weg zum Platz an stadt-voll bis 300 m (≈ 214 s)
    // — um 8 Uhr sah der Plan 287 Menschen am Markt, 93 standen dort, 193 gingen noch (131 davon ≥ 50 m fort).
    function tagesKette(same, rolle, orte, nass, krank, geh) {
        var G = TAGES_GESETZ,
            T = _tagesWendenOrt(same, rolle, orte),
            v = T.R.versatzH || 0;
        var u = _tagesGrenzen(T, same, orte);
        // die Abschnitte: je Wende der Plan seiner Mitte; ein Abschnitt am selben Ort mit demselben Akt setzt den vorigen fort
        var ab = [];
        for (var i = 0; i < u.length; i++) {
            var a = u[i],
                b = i + 1 < u.length ? u[i + 1] : u[0] + 24;
            if (b - a < 1e-9) continue;
            var p = tagesPlan(same, rolle, (a + b) / 2 + v, orte, nass, krank);
            var q = ab.length ? ab[ab.length - 1].p : null;
            if (q && q.ort === p.ort && q.drinnen === p.drinnen && q.akt === p.akt) continue;
            ab.push({ ab: a, p: p });
        }
        // der Anker: der Schlaf (drinnen daheim — kein Weg führt aus ihm); ohne ihn der erste Abschnitt
        var s0 = 0;
        for (var k = 0; k < ab.length; k++) if (ab[k].p.akt === "schlaf") s0 = k;
        var A = ab.length ? ab[s0].ab : 0,
            n = ab.length,
            kette = [],
            ank = 0,
            eng = 0,
            aus = 0,
            nachAus = null,
            gehSumme = 0;
        // DER GANG ÜBER DEN MARKT (menge-gang, mensch.menge.bild#2): wer einkauft, steht nicht seine ganze Zeit an EINEM Stand —
        // von seinem Stand am Platz geht er die Punkte vor den Buden ab, die der Wirt seinem Haus stellt (`orte.einkaufRunde`, je
        // Bude des Markts einer, in der Folge seines Samens), jeden HÖCHSTENS EINMAL: die ersten `tagesEinkaufStaende` − 1 sind die
        // Buden, an denen er kauft (Weißwasser: Geschäfte je Weg), jede weitere geht er ab, solange die Gänge den Anteil des
        // Gehens an seiner Zeit am Markt (1 − `kaufAnteil` von morgenH ab der Ankunft; Sorensen: 20–30 % der Zeit im Laden ist
        // Kauf) nicht übersteigen; an jedem Punkt steht er gleich lang, den Rest seiner Zeit (die Gehzeit misst `geh`, der Pfad
        // seines Leibs). Je Besuch ein Abschnitt der Kette mit dem Punkt als Ort — ein Gang über den Markt ist kein Weg des Tags
        // (`tagesGaenge` zählt ihn nicht). Bis hier stand der Einkäufer morgenH (0,5 h je Erwachsenem) an EINEM Stand: an
        // stadt-voll um 8 Uhr 78 von 99 Menschen im Bild stehend, 43 davon im Einkauf (Probe gate:kreatur-takt mengebild). Die
        // Kauf-Buden im Kreis, bis die Zeit um ist, pendelten zwischen zwei Buden 2–3 m auseinander bis zu 58-mal (Probe bewohner)
        var R = orte.einkaufRunde || [],
            kauf = tagesEinkaufStaende(same),
            kA = G.einkauf.kaufAnteil,
            einkaufAn = 0;
        for (var j = 0; j <= n; j++) {
            var e = ab[(s0 + j) % n],
                rel = j === n ? 24 : (((e.ab - A) % 24) + 24) % 24;
            var vor = kette.length ? kette[kette.length - 1].p : e.p;
            var g = j && vor.ort !== e.p.ort ? Math.max(0, geh(vor.wo, e.p.wo, vor, e.p) || 0) : 0;
            // DIE RUNDE BEGINNT AM POSTEN (rollen-des-tages): eine Runde der Streife geht nur, wer zu ihrem Aufbruch am Posten
            // steht — kehrt er aus der vorigen später zurück, als er zur nächsten aufbrechen müsste, lässt er sie aus (`aus`) und
            // geht die nächste zu ihrer Stunde: die Verspätung einer Runde trägt höchstens bis zur nächsten, nie in den Abend.
            // Der Tag der Welt dauert 60 min, die Stunde 150 s: die Runde von 186 m (je Punkt 30–42 m) braucht im Schritt 0,92 h
            // ihrer Stunde. Bis hier schob jede Runde die nächste: im Kern 62 von 76 Abschnitten eng, beim doppelten Weg brach
            // der Feierabend erst um 7,78 Uhr auf; die Stadt-Wache #91693 (gate:kreatur-takt bewohner) ging 2 Wege statt 4.
            if (j && j < n && e.p.akt === "streife" && ab[(s0 + j - 1) % n].p.akt !== "streife" && rel - g < ank - 1e-9) {
                while (j + 1 < n && ab[(s0 + j + 1) % n].p.akt === "streife") j++;
                aus++;
                nachAus = rel;
                continue;
            }
            // (nach der ausgelassenen Runde steht er am Posten: ab ihrer Stunde, kommt er von anderswo — der erste Gang der Schicht —,
            // oder er setzt den Abschnitt fort, an dem er steht, seine Ankunft bleibt die frühere — sonst stünde er zur Wende des
            // Postens neu „angekommen“, und jede Runde mit einem ersten Weg über die halbe Stunde fiele)
            if (nachAus !== null) {
                var weiter = vor.ort === e.p.ort && vor.drinnen === e.p.drinnen && vor.akt === e.p.akt;
                if (!weiter) rel = nachAus;
                nachAus = null;
                if (weiter) continue;
            }
            if (rel - g < ank - 1e-9) eng++;
            var auf = Math.max(rel - g, ank);
            // DER KAUF SCHRUMPFT NIE (tages-gesetz): den Markt verlässt der Einkäufer erst nach der Dauer seines Einkaufs ab seiner
            // Ankunft (morgenH) — ist der Weg zum Werk länger als die Zeit bis zum Werk, beginnt das Werk später. Bis hier fraß der
            // Weg den Kauf (der Tag dauert 60 min, die Stunde 150 s, der Weg zum Platz bis 1,4 Spielstunden): an stadt-voll standen
            // um 8 Uhr 49 Einkäufer am Platz, 88 im Akt einkauf von 294 (Kern-Spike: am Platz 87 → 110)
            if (j && vor.akt === "einkauf") auf = Math.max(auf, einkaufAn + T.morgenH);
            ank = auf + g;
            gehSumme += g;
            kette.push({ auf: auf, an: ank, p: e.p });
            if (e.p.akt !== "einkauf") continue;
            einkaufAn = ank;
            if (!(j < n && R.length && e.p.wo === "einkauf" && !e.p.drinnen)) continue;
            // die Besuche: sein Stand am Platz, dann je Punkt der Runde der Gang dorthin — eine Kauf-Bude, solange die Gänge in
            // seiner Zeit am Markt bleiben, jede weitere, solange sie im Anteil des Gehens bleiben
            var B = [{ p: e.p, g: 0 }],
                weg = 0;
            for (var r = 0; r < R.length; r++) {
                var pkt = { ort: R[r], wo: "einkauf", akt: "einkauf", drinnen: false },
                    gq = Math.max(0, geh("einkauf", "einkauf", B[B.length - 1].p, pkt) || 0);
                if (weg + gq > (r + 1 < kauf ? 1 : 1 - kA) * T.morgenH) break;
                weg += gq;
                B.push({ p: pkt, g: gq });
            }
            var steh = (T.morgenH - weg) / B.length;
            for (r = 1; r < B.length; r++) {
                var vonA = ank + steh;
                ank = vonA + B[r].g;
                gehSumme += B[r].g;
                kette.push({ auf: vonA, an: ank, p: B[r].p });
            }
        }
        return { A: A, v: v, kette: kette, eng: eng, aus: aus, gehH: gehSumme };
    }
    function tagesZiel(K, stunde) {
        var h = (((Number(stunde) - K.v - K.A) % 24) + 24) % 24,
            L = K.kette,
            z = L[0];
        for (var i = 1; i < L.length && L[i].auf <= h; i++) z = L[i];
        return z.p;
    }
    function tagesPlan(same, rolle, stunde, orte, nass, krank) {
        var G = TAGES_GESETZ;
        var T = _tagesWendenOrt(same, rolle, orte),
            R = T.R;
        var h = (((Number(stunde) - (R.versatzH || 0)) % 24) + 24) % 24;
        var wach = T.wach,
            w0 = T.w0,
            w1 = T.w1,
            morgenH = T.morgenH,
            mittagAmWerk = T.mittagAmWerk,
            m0 = T.m0,
            m1 = T.m1,
            ruhe = T.ruhe;
        var heim = orte.heim,
            besuch = orte.besuch;
        var W = G.regen,
            regen = nass > 0 && nass >= W.ab + (_tagZahl(same, "regen") * 2 - 1) * W.streuH;
        var aus = function (wo, akt, drinnen, an) {
            var posten = (akt === "arbeit" || akt === "streife") && R.regenfest;
            var o = an || orte[wo];
            var weg = W.absage[akt];
            if (regen && !drinnen && !posten && (weg == null || _tagZahl(same, "regen" + akt) < weg))
                return { ort: heim, wo: "heim", akt: akt, drinnen: true };
            // (der Kranke tut keine Tat und sein Wo nennt sein Haus — auch wo sein Werk, sein Treff, sein Tisch das eigene Haus ist:
            // bis leib-ruhe 5 spielte das kranke Kind, dessen Werk der Hof ist, „am Werk“ vor der Tür, stadt-voll 1 von 226 Kranken)
            if (krank && !posten && o && wo !== "heim")
                return { ort: heim, wo: "heim", akt: "abend", drinnen: o === heim && !!drinnen };
            return { ort: o || heim, wo: o ? wo : "heim", akt: akt, drinnen: !!drinnen };
        };
        // (der Häusliche ohne Besuch außer Haus empfängt am Abend, drinnen — zuege `empfaengt`, `tagesBindung`)
        var bA = (besuch || T.Z.empfaengt) && w1 + G.besuchH <= ruhe - 0.5;
        var bM = besuch && !bA && (T.e0 != null ? T.e0 : wach) + morgenH + G.besuchH <= w0;
        var M = _morgenGang(T, bM);
        // DIE WOCHE (TAGES_GESETZ.woche, `_tagesWoche`): am freien Tag füllen die Blöcke des Solls das Werk-Fenster, jeden Abend
        // drinnen daheim die des Abends; draußen gehen Verein und Glaube, Besorgung und Hilfe an ihren Ort
        var Wo = _tagesWoche(T, same, orte),
            frei = !!(Wo && Wo.frei),
            WA = G.woche;
        var block = function (bl) {
            var a = WA.akt[bl.kat];
            if (bl.kat === "gemeinde") return orte.andacht ? aus("andacht", a, false) : orte.abend && orte.abend !== heim ? aus("abend", a, false) : aus("heim", a, true); // prettier-ignore
            if (bl.kat === "einkauf") return orte.platz ? aus("platz", a, false) : aus("heim", a, true);
            if (bl.kat === "helfen") return besuch ? aus("besuch", a, false) : aus("heim", a, true);
            if (bl.kat === "freizeit") return aus("abend", a, !orte.abend || orte.abend === heim);
            return aus("heim", a, true);
        };
        if (h < wach || h >= ruhe) return aus("heim", "schlaf", true);
        // der Morgen im Haus (tages-gesetz: Aufstehen ist kein Weg über die Schwelle), der Einkauf am Markt, der Besuch des Morgens,
        // dann — der Einkäufer trägt die Ware heim — wieder im Haus bis zum Aufbruch
        // (der Morgen drinnen trägt die Blöcke der Woche, `_tagesWoche`)
        var mb = Wo && h < w0 ? _blockBei(Wo.morgen, h) : null;
        if (mb) return aus("heim", WA.morgenAkt[mb.kat] || WA.akt[mb.kat], true);
        if (h < M[0] && h < w0) return aus("heim", "morgen", true);
        if (h >= M[0] && h < M[1]) return aus("einkauf", "einkauf", false);
        if (bM && h < M[1] + G.besuchH) return aus("besuch", "besuch", false);
        if (h < w0) return aus("heim", "morgen", true);
        // der Mittag: am Tisch seiner Bindung — ohne einen isst er daheim (drinnen). DIE BROTZEIT AM WERK (tag-der-bewohner): wessen
        // Zug das Mittag am Werk hält (der Fleißige), isst dort — nur der Posten seiner Rolle (Wirt, Händler, Fahrer, Wache, Jäger)
        // hält es durch. Bis hier aß der Fleißige nie: er arbeitete durch, um 12,5 Uhr aßen 21 von 89 im Dorf (24 %; Band: um 13 Uhr
        // essen 48 % der Franzosen, INSEE 2010, Insee Première 1417 — 1986: 51 %)
        // (am freien Tag isst er daheim: sein Mittagstisch ist der seines Werks — der Gang dorthin wäre ein Weg ohne Werk)
        if (h >= m0 && h < m1 && frei && h >= w0) return aus("heim", "mittag", true);
        if (h >= m0 && h < m1 && !mittagAmWerk) return aus("mahl", "mittag", !orte.mahl);
        if (h >= m0 && h < m1 && h >= w0 && h < w1 && !R.mittagAmWerk && orte.werk) return aus("werk", "mittag", false);
        // die Pause des Teildiensts (rollen `teildienst`): der Zug füllt sie wie seinen Abend — der Gesellige am Treff, der
        // Häusliche daheim, der Ausgeglichene abendTreffH am Treff und dann daheim
        if (!frei && T.p0 != null && h >= T.p0 && h < T.p1) {
            if (T.pTreffH != null && h >= T.p0 + T.pTreffH) return aus("heim", "abend", true);
            return aus("abend", "abend", !orte.abend || orte.abend === heim);
        }
        // DAS WERK IST DIE TAT DER ROLLE (rollen-des-tages): die Wache geht in den ersten `dauerH` Stunden jeder Runde ihre Streife
        // (Punkt k ihres Reviers, `orte.streife`, wo "streife" + k), sonst steht sie am Posten; der Jäger jagt, der Fischer fischt
        // (`R.tat`), das Kind spielt oder hilft, jeder andere arbeitet
        if (h < w1 && frei) {
            var bf = _blockBei(Wo.fenster, h);
            for (var bi = Wo.fenster.length - 1; !bf && bi >= 0; bi--) if (Wo.fenster[bi].von <= h) bf = Wo.fenster[bi];
            if (!bf) throw new Error("KERN-PFLICHT verletzt: der freie Tag trägt um " + h + " Uhr keinen Block (TAGES_GESETZ.woche)");
            return block(bf);
        }
        if (h < w1) {
            var k = _streifePunkt(R, orte, h - w0, w1 - w0);
            if (k >= 0) return aus("streife" + k, "streife", false, orte.streife[k]);
            return aus("werk", R.tat || (R.spiel ? (orte.hilft ? "hilft" : "spiel") : "arbeit"), false);
        }
        // DIE ANDACHT (TAGES_GESETZ.andacht, `_tagesAndacht`): nach dem Werk zur Abendglocke am Bau seines Glaubens
        var An = _tagesAndacht(same, orte);
        if (An && h >= An[0] && h < An[1]) return aus("andacht", "andacht", false);
        if (bA && h < w1 + G.besuchH) return besuch ? aus("besuch", "besuch", false) : aus("heim", "besuch", true);
        // DAS SPIEL DES ABENDS (SPIEL_GESETZ, `spielProgramm`): wer Gast des Treffs am Platz ist, steht in den Stunden seines
        // Auftritts (orte.spiel: [{von, bis, akt, x, z, blick}], der Wirt stellt sie aus dem Programm des Tags) am Feld — als
        // Läufer, Ringer, am Brett oder im Ring der Zuschauer; der Regen schickt ihn heim, der Kranke bleibt vor seiner Tür
        var sp = orte.spiel;
        for (var si = 0; sp && si < sp.length; si++) if (h >= sp[si].von && h < sp[si].bis) return aus("spiel", sp[si].akt, false, sp[si]);
        // DAS SPIEL AUF DEM PLATZ (TAGES_GESETZ.spielAbend, `_tagesSpiel`): wessen Alter und Rolle es heute wählen, spielt nach dem Werk
        var Sa = _tagesSpiel(T, same, orte);
        if (Sa && h >= Sa[0] && h < Sa[1]) return aus("platz", "spiel", false);
        // der geteilte Abend (zuege `abendTreffH`): die ersten Stunden seines Abends am Treff, dann daheim vor seiner Tür — ab der
        // Wende der Bank (`_bankWende`) drinnen; wessen Abend daheim ist (ohne Treff oder die eigene Tür als Treff), ebenso
        // der Abend drinnen daheim trägt die Blöcke des Solls (Abendbrot, Haushalt, Sorge, Bildung, Post, Ruhe)
        var ba = Wo && Wo.hb != null && h >= Wo.hb ? _blockBei(Wo.abend, h) : null;
        if (ba) return aus("heim", WA.abendAkt[ba.kat] || WA.akt[ba.kat], true);
        var drin = h >= _bankWende(T, same, orte);
        if (T.abendTreffH != null && h >= (bA ? w1 + G.besuchH : w1) + T.abendTreffH) return aus("heim", "abend", drin);
        return aus("abend", "abend", (!orte.abend || orte.abend === heim) && drin);
    }

    // ── DIE REGEL-GRAMMATIK (Meisterkarte 2 mensch.sport.regeln#1 · mannschaft#1 · arena#1 · geistspiel#1, rein additiv) — EIN
    //    Spiel ist Teilnehmer · Feld · Zug oder Lauf · Maß · Sieger; aus derselben Tafel fallen der LAUF (Maß: die Zeit über die
    //    Länge des Felds, der Kleinste siegt), der ZWEIKAMPF (Ringen: je Zug greift einer an — offen oder mit einer Finte —, der
    //    andere wehrt ab; Maß: Treffer bis `bis`) und das BRETT (Fünf in einer Reihe, Gobang der Edo-Zeit: Zug = ein Stein auf
    //    ein freies Feld; Regel = die erlaubten Züge; Maß: die Reihe). Kein zweiter Stärke-Wert: die LEISTUNG ist der Leib (der
    //    Sprint aus der Kraft seiner Beine über das Gang-Gesetz, `leibSprintHoch` — dieselbe Rechnung wie `leibVerben`; im
    //    Zweikampf die Kraft Φ selbst, `leibKoennen`) × seine Übung hoch `uebungExp` (der Lebenslauf des Wirts: das Potenzgesetz
    //    der Übung, Ericsson 1993 — Leibesübung und Zweikampf in der Kunst `kampf`, das Brett in der Kunst `brett`) × die
    //    TAGESFORM (1 + cv · z, z normal aus dem Samen des Tags; die Streuung der Wettkampf-Leistung desselben Athleten liegt je
    //    Sportart bei 0,5–5 % — Malcata & Hopkins 2014, Sports Med 44:1763; Sprint am unteren, Kampf am oberen Rand). Der
    //    Exponent der Übung trägt den Anteil des Leibs an der Leistung: mit 0,45 erklärt der Leib im Lauf rund die Hälfte bis
    //    zwei Drittel der Rangfolge (die Erblichkeit der Sprint- und Schnellkraft-Leistung in Zwillings-Studien 0,5–0,7, ANGENOMMEN —
    //    keine Quelle im Kern; die Linse gate:koerper-kern E1 nennt den gemessenen Anteil). Je Zug des Zweikampfs ist die Wahrscheinlichkeit
    //    des Treffers das Verhältnis der Stärken (Bradley & Terry 1952 — dieselbe Form wie die Elo-Kurve mit der Stärke als
    //    10^(Elo/400)); die Finte liest der Verteidiger mit dem Verhältnis der Übungen, gelesen schützt sie ihn (× `gelesen`),
    //    ungelesen öffnet sie ihn (× `offen`). Die KLASSE (Geschlecht, Alter, im Zweikampf das Gewicht in Dritteln — die Gewichts-
    //    und Altersklassen jedes Regelwerks) paart Gleiche: der Stärkere siegt oft, nie immer. Das PROGRAMM DES ABENDS ist eine
    //    Funktion von Same des Platzes, Tag und Gästen des Treffs (`spielProgramm`): Läufe, dann Gänge des Zweikampfs, die
    //    Partien an den Tischen am Rand den ganzen Abend; jeder Gast, der nicht antritt, steht im Ring der Zuschauer um das
    //    Feld, und der Punkt des Geschehens (`spielGeschehen`) ist eine Funktion der Uhr — sein Kopf folgt ihm (der Wirt,
    //    `_bewohnerKopf`). Leser: der Wirt (`_spielTag`, `_bewohnerSoll` → tagesPlan `orte.spiel`, `_bewohnerKopf`), die Linse
    //    gate:koerper-kern E1–E5. ──
    var SPIEL_GESETZ = Object.freeze({
        uebungExp: 0.45,
        form: Object.freeze({ lauf: 0.02, ringen: 0.04 }),
        // die Klassen: Altersgrenzen (J) und die Drittel des Gewichts im Zweikampf
        klasse: Object.freeze({ alterJ: Object.freeze([15, 25, 41]), gewicht: 3 }),
        // das Programm des Abends (Stunden der Uhr): ab, bis; pauseS = die Sekunden zwischen zwei Gängen (Aufstellen, Kampfrichter);
        // minGaeste = so viele Gäste braucht der Treff, damit ein Spiel stattfindet (der Akt rechnet nur, wo ein Ort ihn trägt);
        // nachbarM = DIE NACHBARSCHAFT DES PLATZES (sport-wurzel, `spielGaesteWahl`): wer seinen Abend daheim verbringt und binnen so vieler
        // Meter des Platzes wohnt, kommt an den Abenden des Programms dazu — das Spiel ist ein Fest des Platzes, kein Tisch des Treffs.
        // Bis sport-wurzel spielte nur der Treff: an stadt-voll (1 356 Bewohner, 816 mit dem Abend daheim, 137 davon binnen 100 m) waren
        // es 12 Gäste, 8 davon außerhalb jeder Klasse oder allein in ihr (5 Kinder, 3 über 41 J) — 40 Tage ohne einen Lauf und einen Gang
        programm: Object.freeze({ ab: 18, bis: 21, pauseS: 15, minGaeste: 8, nachbarM: 100 }),
        // das Feld auf dem Platz (die lange Achse des Platzes, `platz.phi`): randM frei vor jedem Rand des Platzes, ringM so weit
        // vor dem Feld steht der Ring der Zuschauer, minLaengeM = kürzer trägt das Feld keinen Lauf. DER RAUM DES STANDS: standM = so
        // weit stehen je zwei Stände des Abends wenigstens auseinander (je Stand im Ring, die zwei am Tisch; Bahn `bahnM` und Zweikampf
        // `abstandM` tragen ihr eigenes Maß, nie enger) — die persönliche Distanz an ihrem fernen Rand (Hall 1966: 0,45–1,2 m): wer im
        // Gedränge beiseite trat, findet seinen Stand frei (der Wirt führt ihn zurück, wenn kein Leib näher als 0,9 m daran steht,
        // BEWOHNER.tuerFreiM). Bis sport-regeln 3 standen die zwei am Brett 0,8 m und der Ring je 0,9 m (an seinen Ecken enger)
        // auseinander: pfarrhaus #723323 trat dem Kind am Tisch beiseite und kam nie zurück (Kreatur-Linse bewohner, 18,80 Uhr)
        feld: Object.freeze({ randM: 3, ringM: 1.5, standM: 1.2, minLaengeM: 16, breiteMaxM: 10 }),
        arten: Object.freeze({
            lauf: Object.freeze({ teil: Object.freeze([3, 6]), mass: "zeit", sieg: "klein", bahnM: 1.2, gaenge: 3 }),
            ringen: Object.freeze({
                teil: Object.freeze([2, 2]),
                mass: "treffer",
                sieg: "gross",
                bis: 3,
                abstandM: 1.2,
                zugS: 4,
                zuegeMax: 200,
                finte: Object.freeze({ anteil: 0.3, offen: 0.5, gelesen: 1.5 }),
                gaenge: 4,
            }),
            // DER HIEB (rollen-des-tages, Meisterkarte 2 mensch.macht.krieg#1): derselbe Zweikampf mit der Waffe — die Wache, die der
            // Tat naht (der Wirt, `_bewohnerNahen`), steht ihrem Täter `abstandM` gegenüber (die Länge der Klinge, LEBENSLAUF.wache
            // nahM), je `zugS` Sekunden ein Hieb im Wechsel: der Getroffene antwortet (der nächste Zug ist seiner), bis einer `bis`
            // Treffer trägt. DIE DECKUNG HÄLT: eine gelesene Finte trifft nie (`gelesen` ∞ — die Klinge in der Bindung, kein Treffer
            // durch die Deckung), die ungelesene öffnet ihn wie im Ringen. zugS: ein Hieb mit Erholung je 2 s (ANGENOMMEN — kein Band
            // des Takts eines Gefechts; die Linse nennt die Dauer der Gänge), bis 2 (der zweite Treffer entscheidet, ANGENOMMEN).
            // DIE LAGE DES TREFFERS (krieg-lage, Meisterkarte 2 mensch.macht.krieg#1 „der Treffer sitzt, wo die Klinge den Leib
            // kreuzt“; Leser: `spielKampf` legt sie in den Zug, der Wirt `_bewohnerHiebTakt` schlägt den Schaden an ihr und legt sie
            // in die Akte `S.hiebe`): je Treffer EINE Lage am Leib des Getroffenen, gezogen aus dem Samen des Zugs nach den Anteilen
            // der Treffer-Lagen im Zweikampf mit der langen Klinge — Longpoint (Langschwert-Turnier, ausgewertet von S. Franklin,
            // Sword STEM 17.04.2019 „Is Going For Deep Targets Worth It and More — Longpoint Stats Review“, Tafel „Tournament
            // Trends“: 661 Treffer ohne Kontrollpunkte, Arm 325 · Rumpf 174 · Kopf 129 · Bein 33): Arm 0,49 · Rumpf 0,26 · Kopf
            // 0,20 · Bein 0,05 (die Regel des Turniers wiegt Kopf höher als Glied — der Anteil ist der eines geregelten Gefechts,
            // nicht der einer Feldschlacht). Jede Lage ist eine Zone der EINEN Treffer-Tafel (schmiede ARENA.zonen, gelesen von
            // `_kampfRohSchaden`): der Arm ist ein Glied wie das Bein (tetrapoda TREFFER_ZONE: das Vorderbein trägt „bein“), der
            // Rumpf teilt sich am Hals in Brust und Bauch, je zur Hälfte (ANGENOMMEN). Bis hier trug der Zug keine Lage, und der
            // Wirt schlug fest auf „rumpf“ — eine Zone, die die Tafel nicht kennt (Faktor 1 statt einer Zone).
            hieb: Object.freeze({
                teil: Object.freeze([2, 2]),
                mass: "treffer",
                sieg: "gross",
                bis: 2,
                abstandM: 1.5,
                zugS: 2,
                zuegeMax: 200,
                finte: Object.freeze({ anteil: 0.3, offen: 0.5, gelesen: Infinity }),
                lagen: Object.freeze([
                    Object.freeze({ zone: "bein", anteil: 0.49, wo: "arm" }),
                    Object.freeze({ zone: "brust", anteil: 0.13, wo: "rumpf" }),
                    Object.freeze({ zone: "bauch", anteil: 0.13, wo: "rumpf" }),
                    Object.freeze({ zone: "kopf", anteil: 0.2, wo: "kopf" }),
                    Object.freeze({ zone: "bein", anteil: 0.05, wo: "bein" }),
                ]),
            }),
            brett: Object.freeze({ teil: Object.freeze([2, 2]), mass: "reihe", sieg: "gross", feld: 9, reihe: 5, zugS: 8, tische: 4 }),
        }),
    });
    // DER SCHRECK WANDERT (mensch.menge.kollektiv#2; Leser: der Wirt `_bewohnerSchreckTakt`): eine Tat ist eine Gefahr für jeden,
    // der in ihrer öffentlichen Distanz steht — Hall 1966 (The Hidden Dimension, „public distance, close phase“ 12–25 ft = 3,7–7,6 m:
    // hier kann ein Wacher ausweichen oder sich wehren, wenn er bedroht wird): gefahrM 7,6. Wer sie sieht, setzt sich nach seiner
    // Reaktionszeit in Gang — Rio, Rhea & Warren 2014 (J Vision 14(2):4, der Folgende auf den Wechsel des Vorderen: Verzögerung im
    // Mittel 420 ms, SD 373 ms): reaktS · streuS je Samen, nie unter minS. Ein Fliehender ist selbst die Gefahr, sobald er sichtbar
    // flieht (`fortM`: so weit fort von seinem Stand beim Schreck — dasselbe Maß, an dem die Front gemessen wird); so wandert der
    // Schreck von Nachbar zu Nachbar, die Front ≈ gefahrM ÷ (Reaktion + Anlauf). Bis hier erinnerte jeder draußen binnen 25 m die
    // Tat im selben Takt (Front 51,72 m/s an stadt-voll, Flucht 0,777).
    // Wer die Tat nicht sieht, HÖRT sie: der Schrei steht gegen den Grund des Platzes — Pearsons, Bennett & Fidell 1977
    // (EPA-600/1-77-025, die gerufene Stimme 89 dBA in 1 m); der Grund 50 dBA ist der Richtwert der WHO für den Tag im Freien
    // (Berglund, Lindvall & Schwela 1999, Guidelines for Community Noise: 50 dB LAeq, mäßige Belästigung — ANGENOMMEN als Pegel
    // des Platzes). Die Punkt-Quelle fällt −6 dB je Verdopplung (klang-core, das EINE Pegel-Gesetz), n Schreiende addieren sich
    // inkohärent (+10·lg n): die Hörweite `schreckHoerweite(n)` = 10^((schreiDb + 10·lg n − grundDb) ÷ 20), ein Schrei ≈ 89 m.
    // Wer hört und nicht erschrickt, bleibt stehen und schaut (der Wirt `_bewohnerGehen`), bis der Schreck endet. Wer erschrickt,
    // läuft zuerst gerade fort von der Tat, bis er eine Gefahr-Distanz (gefahrM) weiter steht als beim Schreck — dann sein Weg.
    // Bis hier folgte er sofort seinem Weg durch die Gassen: an stadt-voll war er erst 1,5–2,3 s nach dem Schreck 0,5 m weiter
    // fort, 23 von 122 Zeugen erschraken und flohen nicht.
    var SCHRECK_GESETZ = Object.freeze({ gefahrM: 7.6, reaktS: 0.42, streuS: 0.373, minS: 0.15, fortM: 0.5, schreiDb: 89, grundDb: 50 });
    // die Hörweite (m) von n Schreienden auf dem Grund des Platzes
    function schreckHoerweite(n) {
        var G = SCHRECK_GESETZ;
        return Math.pow(10, (G.schreiDb + 10 * Math.log10(Math.max(1, n)) - G.grundDb) / 20);
    }
    // die Reaktionszeit des Samens same (s)
    function schreckZeit(same) {
        var G = SCHRECK_GESETZ;
        return Math.max(G.minS, G.reaktS + G.streuS * _spielNormal(same >>> 0, "schreck"));
    }
    // DIE SEUCHE (mensch.menge.seuche#2; Leser: der Wirt `_bewohnerSeuche`, sein Kranker `_bewohnerLauf` „krank“ → `tagesPlan`
    // daheim): der Erreger der Epoche ist die Influenza — Mills, Robins & Lipsitch 2004 (Nature 432:904, 1918 in 45 Städten): R
    // 2–3, Latenz 1,9 d, ansteckend 4,1 d (hier je Tag des Takts: latentT 2, ansteckT 4); Symptome trägt 66,9 % der Infizierten
    // (Carrat et al. 2008, Am J Epidemiol 167:775) — wer sie trägt, geht seinen kranken Tag (`tagesPlan` krank: daheim, der Posten
    // am Posten) und steckt an, wer dort steht; wer ohne sie ansteckt, geht seinen gesunden Tag. Die Kontakte sind die Ketten des
    // Tags (`tagesKette` je Bewohner, gezeichnet oder nicht, gesund und krank) je Viertelstunde: zwei, die im selben Schritt am
    // selben Ort stehen — drinnen im selben Haus, draußen in derselben Zelle zellM. Die Ansteckung
    // je Kontakt-Stunde (β) folgt aus dem Band: der Erwartungswert der Folgefälle über die Stadt trifft seine Mitte (Bisektion);
    // der gemessene R0 (die Folgefälle der frühen Fälle, bis `fruehAnteil` der Stadt infiziert ist) und die Form S-I-R entstehen
    // aus dem Netz. Ein Ausbruch je `zyklusT` Tage, sein Beginn und seine `einschleppung` Indexfälle aus dem Samen des Orts
    // (ANGENOMMEN: drei Reisende tragen ihn herein — ein einzelner erlischt bei R 2–3 oft im ersten Haus). Bis hier kannte der Satz
    // nur den Wurf der Woche (LEBENSLAUF.krank): keiner steckte einen anderen an.
    var SEUCHE_GESETZ = Object.freeze({ erreger: "Influenza", r0: Object.freeze([2, 3]), latentT: 2, ansteckT: 4, symptom: 0.669, zellM: 4, einschleppung: 3, fruehAnteil: 0.1, zyklusT: 365, beginnT: 60 }); // prettier-ignore
    // die Kontakte der Stadt: je Bewohner seine Orts-Schlüssel des gesunden Tags (`stunden`) und des kranken (`krank`), je
    // gleich viele Schritte über 24 h (null = nirgends) → je Bewohner { geht: [[j, Stunden]], liegt: [[j, Stunden]] } — geht: wer im
    // selben Schritt am selben Ort steht wie er gesund; liegt: wer (gesund) dort steht, wo er krank ist (sein Haus, oder der Posten,
    // den er auch krank hält)
    function seucheKontakte(stunden, krank) {
        var n = stunden.length,
            geht = [],
            liegt = [],
            i,
            h;
        var schritte = n ? stunden[0].length : 0,
            w = schritte ? 24 / schritte : 0;
        for (i = 0; i < n; i++) (geht.push(new Map()), liegt.push(new Map()));
        var dazu = function (M, j) {
            M.set(j, (M.get(j) || 0) + w);
        };
        for (h = 0; h < schritte; h++) {
            var orte = new Map();
            for (i = 0; i < n; i++) {
                var k = stunden[i][h];
                if (k == null) continue;
                var L = orte.get(k);
                if (!L) orte.set(k, (L = []));
                L.push(i);
            }
            orte.forEach(function (L) {
                for (var a = 0; a < L.length; a++) for (var c = a + 1; c < L.length; c++) (dazu(geht[L[a]], L[c]), dazu(geht[L[c]], L[a]));
            });
            for (i = 0; i < n; i++) {
                var D = krank[i][h] == null ? null : orte.get(krank[i][h]);
                if (!D) continue;
                for (var d = 0; d < D.length; d++) if (D[d] !== i) dazu(liegt[i], D[d]);
            }
        }
        var liste = function (m) {
            var r = [];
            m.forEach(function (v, j) {
                r.push([j, v]);
            });
            return r;
        };
        return geht.map(function (g, j) {
            return { geht: liste(g), liegt: liste(liegt[j]) };
        });
    }
    // der Ausbruch k (0, 1, …) einer Stadt aus ihren Kontakten (seucheKontakte) und ihrem Samen: je Bewohner der Tag der Ansteckung
    // (−1 nie), ob er Symptome trägt, von wem er es hat; die Kurve S-E-I-R je Tag ab dem Beginn; R0 gemessen; ob die Form S-I-R ist
    function seucheAusbruch(K, same, k) {
        var G = SEUCHE_GESETZ,
            n = K.length,
            s0 = (same ^ Math.imul((k | 0) + 1, 0x9e3779b1)) >>> 0,
            i,
            t;
        var symptom = [];
        for (i = 0; i < n; i++) symptom.push(_tagZahl(s0 ^ Math.imul(i + 1, 0x85ebca6b), "symptom") < G.symptom);
        // β: die Mitte des Bands als Erwartung der Folgefälle eines Falls über die Stadt (je Kontakt die Wahrscheinlichkeit über
        // seine ansteckT Tage — mit Symptomen am Ort seines kranken Tags, ohne sie auf seinem Weg). Der Spektralradius der nächsten
        // Generation (Diekmann, Heesterbeek & Metz 1990) eicht an der dichtesten Traube der Stadt: an stadt-voll erlosch der
        // Ausbruch dann bei 50 Fällen (R0 der frühen 0,94).
        // DAS HAUS TEILT SEINE FÄLLE (seuche-haus): die Kontakte im eigenen Haus (`heim` am Eintrag) erschöpfen sich — der erste
        // Fall eines Hauses steckt seine Leute an, die nach ihm finden dort keinen mehr; die Ansteckungen des Hauses (Erwartung
        // F − 1 bei F = 1 + Σ p) teilen sich seine F Fälle: je Fall Σ p / (1 + Σ p) (Ball, Mollison & Scalia-Tomba 1997, das Haus als
        // Einheit der Ausbreitung), jeder Kontakt außer Haus zählt ganz. Bis hier zählte jeder Hausgenosse jedes Falls ganz: die
        // Mitte des Bands lag zu ⅔ in Häusern, die die Welle nicht weitertragen — an stadt-voll erlosch der Ausbruch in 7 von 24
        // Samen, und mit den Reisenden der Welle 60 Tage lang (73 Fälle, R0 der frühen 0,84)
        var R = function (b) {
            var r = 0;
            for (var q = 0; q < n; q++) {
                var L = symptom[q] ? K[q].liegt : K[q].geht,
                    haus = 0;
                for (var c = 0; c < L.length; c++) {
                    var p = 1 - Math.exp(-b * G.ansteckT * L[c][1]);
                    if (K[L[c][0]].heim === K[q].heim) haus += p;
                    else r += p;
                }
                r += haus / (1 + haus);
            }
            return r / Math.max(1, n);
        };
        var ziel = (G.r0[0] + G.r0[1]) / 2,
            lo = 0,
            hi = 1;
        while (R(hi) < ziel && hi < 64) hi *= 2;
        for (var it = 0; it < 30; it++) (R((lo + hi) / 2) < ziel ? (lo = (lo + hi) / 2) : (hi = (lo + hi) / 2));
        var beta = (lo + hi) / 2;
        var tag = [],
            von = [];
        for (i = 0; i < n; i++) (tag.push(-1), von.push(-1));
        var mit = [];
        for (i = 0; i < n; i++) if (K[i].geht.length || K[i].liegt.length) mit.push(i);
        if (!mit.length) return null;
        // DIE WELLE DER REGION (seuche-welle): Reisende tragen den Erreger herein, solange die Welle durch die Region läuft
        // (`beginnT` Tage ab dem Beginn) — je Generation des Erregers (`latentT` + `ansteckT`) die nächsten `einschleppung`, bis
        // `fruehAnteil` der Stadt angesteckt ist (1918 zog die Welle durch jede der 45 Städte Mills', keine blieb frei). Bis hier
        // kamen die drei Reisenden einmal, am Tag 0: an stadt-voll erloschen 7 von 24 Ausbrüchen in den ersten Häusern (5–18 Fälle,
        // R0 der frühen 0,40–0,83), und welcher erlosch, entschied jede Änderung eines Stands (seuche 2,16 ↔ 0,87); kamen sie erst,
        // wenn die Kette erloschen war, hielt jede Haus-Traube die nächsten 10–20 Tage fern (4 Fuhren in 60 Tagen, 76 Fälle).
        // Der Reisende steckt an, wen er trifft: wer außer Haus unter Leuten steht — je Bewohner die Stunden seiner Kontakte aus
        // anderen Häusern (`geht`, `heim`) als Gewicht des Wurfs. Bis hier traf der Wurf jeden mit einem Kontakt gleich: von 12
        // Reisenden des Samens 0 trafen 9 einen mit 1–5 Kontakten, daheim krank — die Welle zündete erst am Tag 40 (R0 der frühen 1,75)
        var index = [],
            zug = 0,
            tor = [],
            summe = 0;
        for (i = 0; i < n; i++) {
            var w = 0;
            for (var c1 = 0; c1 < K[i].geht.length; c1++) if (K[K[i].geht[c1][0]].heim !== K[i].heim) w += K[i].geht[c1][1];
            if (w > 0) tor.push([i, (summe += w)]);
        }
        if (!tor.length) return null;
        var reisende = function (t0) {
            for (var m = 0; m < G.einschleppung && zug < 64 * G.einschleppung; zug++) {
                var u = _tagZahl(s0, "index:" + zug) * summe,
                    a = 0,
                    b = tor.length - 1;
                while (a < b) {
                    var mi = (a + b) >> 1;
                    if (tor[mi][1] > u) b = mi;
                    else a = mi + 1;
                }
                var x = tor[a][0];
                if (tag[x] < 0) (index.push(x), (tag[x] = t0), m++);
            }
        };
        reisende(0);
        var kurve = [],
            offen = true;
        for (t = 0; offen && t < 400; t++) {
            var S = 0,
                E = 0,
                I = 0,
                Rr = 0;
            for (i = 0; i < n; i++) {
                var a = tag[i];
                if (a < 0 || a > t) S++;
                else if (t < a + G.latentT) E++;
                else if (t < a + G.latentT + G.ansteckT) I++;
                else Rr++;
            }
            kurve.push([S, E, I, Rr]);
            // (solange die Welle die Stadt nicht ergriff, bleibt der Ausbruch offen: die nächste Fuhre kommt, auch wenn die Kette ruht)
            var welle = t + 1 < G.beginnT && n - S < G.fruehAnteil * n;
            offen = E + I > 0 || welle;
            if (welle && (t + 1) % (G.latentT + G.ansteckT) === 0) reisende(t + 1);
            for (i = 0; i < n; i++) {
                var ai = tag[i];
                if (ai < 0 || ai > t || t < ai + G.latentT || t >= ai + G.latentT + G.ansteckT) continue;
                var Li = symptom[i] ? K[i].liegt : K[i].geht;
                for (var c2 = 0; c2 < Li.length; c2++) {
                    var j = Li[c2][0];
                    if (tag[j] >= 0) continue;
                    var p = 1 - Math.exp(-beta * Li[c2][1]);
                    if (_tagZahl((s0 ^ Math.imul(i + 1, 0x27d4eb2d) ^ Math.imul(j + 1, 0x165667b1) ^ Math.imul(t + 1, 0x9e3779b1)) >>> 0, "an") < p) [tag[j], von[j]] = [t, i]; // prettier-ignore
                }
            }
        }
        // R0 gelesen, wie es definiert ist (Anderson & May 1991: die Folgefälle EINES Falls in einer ganz empfänglichen Menge): der
        // Baum der Ansteckung (`von`) liegt offen, also zählt R0 die Folgefälle der frühen Fälle, bis `fruehAnteil` der Stadt
        // infiziert ist. Das Wachstum r (die Steigung des Logarithmus der kumulierten Fälle zwischen 1 % und fruehAnteil) bleibt
        // Befund: Mills schätzt R aus r, weil die Städte von 1918 keinen Baum tragen — in 1 356 Bewohnern mit Häusern streut r je
        // Ausbruch zwischen 1,3 und 9,9 (Mills' Formel, β der Mitte), der Baum trägt 2,0–2,5
        var pts = [],
            kum = 0,
            inz = [],
            faelle = [];
        for (i = 0; i < n; i++) if (tag[i] >= 0) (faelle.push(i), (inz[tag[i]] = (inz[tag[i]] || 0) + 1));
        for (t = 0; t < inz.length; t++) {
            kum += inz[t] || 0;
            if (kum >= 0.01 * n && kum <= G.fruehAnteil * n) pts.push([t, Math.log(kum)]);
        }
        var wachstum = null;
        if (pts.length >= 3) {
            var mx = 0,
                my = 0,
                cv = 0,
                vx = 0;
            for (i = 0; i < pts.length; i++) (mx += pts[i][0] / pts.length), (my += pts[i][1] / pts.length);
            for (i = 0; i < pts.length; i++) (cv += (pts[i][0] - mx) * (pts[i][1] - my)), (vx += (pts[i][0] - mx) * (pts[i][0] - mx));
            wachstum = cv / vx;
        }
        var folge = [];
        for (i = 0; i < n; i++) folge.push(0);
        for (i = 0; i < n; i++) if (von[i] >= 0) folge[von[i]]++;
        faelle.sort(function (x, y) {
            return tag[x] - tag[y];
        });
        var frueh = faelle.slice(0, Math.max(1, Math.floor(G.fruehAnteil * n))),
            folgeR = 0;
        for (i = 0; i < frueh.length; i++) folgeR += folge[frueh[i]] / frueh.length;
        // die Form S-I-R: die Infektiösen steigen zu EINER Spitze im Innern und fallen auf 0, S fällt nie, R steigt nie ab
        var spitze = 0;
        for (t = 1; t < kurve.length; t++) if (kurve[t][2] > kurve[spitze][2]) spitze = t;
        var mono = true;
        for (t = 1; t < kurve.length; t++) if (kurve[t][0] > kurve[t - 1][0] || kurve[t][3] < kurve[t - 1][3]) mono = false;
        var sir = mono && spitze > 0 && spitze < kurve.length - 1 && kurve[kurve.length - 1][2] === 0 && faelle.length >= 2;
        return { tag: tag, von: von, symptom: symptom, kurve: kurve, beta: beta, r0: folgeR, wachstum: wachstum, sir: sir, spitze: spitze, faelle: faelle.length, index: index }; // prettier-ignore
    }
    // der Beginn des Ausbruchs k einer Stadt (Tag der Prozesse) und, für einen Tag d, welcher Ausbruch ihn trägt
    function seucheBeginn(same, k) {
        var G = SEUCHE_GESETZ;
        return k * G.zyklusT + Math.floor(_tagZahl((same ^ Math.imul((k | 0) + 1, 0x9e3779b1)) >>> 0, "beginn") * G.beginnT);
    }
    // die Normal-Zahl des Samens zu einem Wort (Box-Muller über zwei Zahlen aus `_tagZahl`)
    function _spielNormal(same, wort) {
        var u = Math.max(1e-12, _tagZahl(same, wort + ":u")),
            v = _tagZahl(same, wort + ":v");
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    // DIE LEISTUNG DES LEIBS allein (ohne Übung und Form): im Lauf sein Sprint-Tempo (m/s) an seinem Bein beinM (m) und der Kraft
    // seiner Beine kraft (`leibKoennen`, Φ = LEIB.kraft × kraft) — null, wo sein Sprint nicht im Lauf liegt (der Greis tritt nicht
    // an); im Zweikampf die Kraft Φ
    function spielLeib(art, beinM, kraft) {
        var phi = LEIB.kraft * kraft;
        if (art === "ringen") return phi > 0 ? phi : null;
        if (art !== "lauf") throw new Error("KERN-PFLICHT verletzt: spielLeib kennt die Art „" + art + "“ nicht");
        var vh = leibSprintHoch(phi);
        return beinM > 0 && leibImLauf(phi, vh) ? vh * Math.sqrt(LEIB.sprung.refG * beinM) : null;
    }
    // DIE LEISTUNG AM TAG: der Leib × Übung^uebungExp × Tagesform (gast: {same, beinM, kraft, kampf}); null, wo der Leib nicht antritt
    function spielLeistung(art, gast, tag) {
        var L = spielLeib(art, gast.beinM, gast.kraft);
        if (L === null) return null;
        var S = SPIEL_GESETZ;
        return L * Math.pow(Math.max(gast.kampf, 1e-6), S.uebungExp) * (1 + S.form[art] * _spielNormal(gast.same, "form:" + art + ":" + tag));
    }
    // DIE KLASSE eines Gasts (Geschlecht · Alter · im Zweikampf das Gewicht) — null außerhalb der Altersgrenzen
    function spielKlasse(art, gast) {
        var A = SPIEL_GESETZ.klasse.alterJ,
            k = -1;
        for (var i = 0; i + 1 < A.length; i++) if (gast.alterJ >= A[i] && gast.alterJ < A[i + 1]) k = i;
        if (k < 0) return null;
        var g = art === "ringen" ? ":" + Math.min(SPIEL_GESETZ.klasse.gewicht - 1, Math.floor(gast.masse * SPIEL_GESETZ.klasse.gewicht)) : "";
        return (gast.mann ? "m" : "f") + k + g;
    }
    // DER ZWEIKAMPF zweier Stärken a, b ({s: Leistung, u: Übung}) aus dem Samen `same`: je Zug greift abwechselnd einer an — mit
    // einer Finte (Anteil `finte.anteil`) oder offen —, der andere wehrt ab; Treffer, wenn sein Zug die Abwehr schlägt (Bradley-
    // Terry). Liefert {zuege: [{an, finte, gelesen, treffer}], treffer: [ta, tb], sieger: 0 | 1}
    // (art: "ringen" — der Gang des Abends — oder "hieb", der Zweikampf mit der Waffe; `gelesen` Infinity heißt: die Deckung hält,
    // die gelesene Finte trifft nie). Trägt die Art Lagen (`lagen`, der Hieb), trägt jeder Zug `lage`: die Zone des Treffers aus
    // dem Samen des Zugs nach den Anteilen der Tafel, null ohne Treffer
    function spielKampf(a, b, same, art) {
        var R = SPIEL_GESETZ.arten[art || "ringen"],
            F = R.finte,
            t = [0, 0],
            zuege = [],
            S = [a, b];
        for (var k = 0; t[0] < R.bis && t[1] < R.bis; k++) {
            if (k >= R.zuegeMax) throw new Error("KERN-PFLICHT verletzt: spielKampf ohne Ende nach " + k + " Zügen");
            var an = k % 2,
                A = S[an],
                D = S[1 - an];
            var finte = _tagZahl(same, "finte:" + k) < F.anteil;
            var gelesen = finte && _tagZahl(same, "lesen:" + k) < D.u / (A.u + D.u);
            var mal = finte ? (gelesen ? F.gelesen : F.offen) : 1;
            var treffer = _tagZahl(same, "zug:" + k) < A.s / (A.s + D.s * mal);
            if (treffer) t[an]++;
            var zug = { an: an, finte: finte, gelesen: gelesen, treffer: treffer };
            if (R.lagen) zug.lage = treffer ? _spielLage(R.lagen, _tagZahl(same, "lage:" + k)) : null;
            zuege.push(zug);
        }
        return { zuege: zuege, treffer: t, sieger: t[0] >= R.bis ? 0 : 1 };
    }
    // die Lage zur Zahl u ∈ [0, 1) nach den Anteilen der Tafel (die letzte Zeile fängt den Rest der Summe)
    function _spielLage(lagen, u) {
        var s = 0;
        for (var i = 0; i < lagen.length; i++) if (u < (s += lagen[i].anteil)) return lagen[i].zone;
        return lagen[lagen.length - 1].zone;
    }
    // DIE REGEL DES BRETTS: ein Zug ist erlaubt, wenn das Feld i auf dem Brett liegt und frei ist (brett: ein Feld je Punkt, 0 frei,
    // 1 und 2 die Steine der beiden Seiten)
    function brettErlaubt(brett, i) {
        return i >= 0 && i < brett.length && (i | 0) === i && brett[i] === 0;
    }
    // die längste Reihe der Seite w durch das Feld i (der Stein dort mitgezählt)
    function brettReihe(brett, N, i, w) {
        var x = i % N,
            z = (i / N) | 0,
            best = 0,
            D = [1, 0, 0, 1, 1, 1, 1, -1];
        for (var d = 0; d < 8; d += 2) {
            var n = 1;
            for (var s = -1; s <= 1; s += 2)
                for (var q = 1; q < N; q++) {
                    var xx = x + s * q * D[d],
                        zz = z + s * q * D[d + 1];
                    if (xx < 0 || zz < 0 || xx >= N || zz >= N || brett[zz * N + xx] !== w) break;
                    n++;
                }
            if (n > best) best = n;
        }
        return best;
    }
    // EINE PARTIE AM BRETT zwischen den Übungen ua, ub (die Kunst `brett`) aus dem Samen `same`: je Zug wägt die Hand jedes freie Feld
    // nach der eigenen Reihe, die es baut, und der fremden, die es bricht, und wählt mit der Schärfe ihrer Übung (der Stärkere
    // nimmt öfter den besten Zug). Liefert {zuege: [Feld je Zug], sieger: 0 | 1 | −1 (das Brett ist voll)}; nur erlaubte Züge
    function spielBrett(ua, ub, same) {
        var B = SPIEL_GESETZ.arten.brett,
            N = B.feld,
            brett = new Array(N * N),
            zuege = [];
        for (var c = 0; c < brett.length; c++) brett[c] = 0;
        for (var k = 0; k < brett.length; k++) {
            var w = 1 + (k % 2),
                scharf = 0.5 + 2 * (k % 2 ? ub : ua),
                summe = 0,
                gew = [];
            for (var i = 0; i < brett.length; i++) {
                if (!brettErlaubt(brett, i)) continue;
                brett[i] = w;
                var eigen = brettReihe(brett, N, i, w);
                brett[i] = 3 - w;
                var fremd = brettReihe(brett, N, i, 3 - w);
                brett[i] = 0;
                var wert = eigen >= B.reihe ? 1e6 : fremd >= B.reihe ? 5e5 : Math.pow(10, eigen) + 0.8 * Math.pow(10, fremd);
                var g = Math.pow(wert, scharf);
                gew.push(i, g);
                summe += g;
            }
            var u = _tagZahl(same, "brett:" + k) * summe,
                wahl = gew[0];
            for (var j = 0; j < gew.length; j += 2) {
                wahl = gew[j];
                if ((u -= gew[j + 1]) < 0) break;
            }
            if (!brettErlaubt(brett, wahl)) throw new Error("KERN-PFLICHT verletzt: spielBrett wählt den Zug " + wahl + " gegen die Regel");
            brett[wahl] = w;
            zuege.push(wahl);
            if (brettReihe(brett, N, wahl, w) >= B.reihe) return { zuege: zuege, sieger: w - 1 };
        }
        return { zuege: zuege, sieger: -1 };
    }
    // DER ABEND EINES GASTS: ab wann er frei ist (nach dem Werk und dem Besuch seines Abends, `_tagesWenden`) und bis wann er bleibt
    function _spielFrei(gast) {
        var T = _tagesWenden(gast.same, gast.rolle),
            ab = T.w1 + (T.w1 + TAGES_GESETZ.besuchH <= T.ruhe - 0.5 ? TAGES_GESETZ.besuchH : 0);
        return [ab, T.ruhe];
    }
    // DIE GÄSTE DES ABENDS an einem Platz (Mitte mx, mz; R = sein Rand samt Saum): wer seinen Abend am Platz hat (abend binnen R), und
    // wer ihn daheim verbringt (abend null) und binnen `programm.nachbarM` des Platzes wohnt (heim) — kand = [{abend, heim}] je Mensch
    // ({x, z} oder null). Liefert die Indizes der Gäste in der Folge von kand. Leser: der Wirt (`_spielProgramm`), die Linse
    // gate:koerper-kern E8.
    // DER HÄUSLICHE BLEIBT DAHEIM (absicht-zug; kand[i].same = der Same des Menschen, sein Zug `tagesZug`): wer empfängt
    // (TAGES_GESETZ.zuege `empfaengt`), ist kein Nachbar des Spiels — sein Abend daheim bleibt daheim. Bis hier stellte die Wahl
    // jeden mit dem Abend daheim binnen nachbarM in den Ring: an der Stadt stand der Häusliche ~1 h als Zuschauer am Platz.
    function spielGaesteWahl(kand, mx, mz, R) {
        var N = SPIEL_GESETZ.programm.nachbarM,
            wahl = [];
        for (var i = 0; i < kand.length; i++) {
            var k = kand[i],
                o = k.abend || k.heim,
                r = k.abend ? R : N;
            if (!Number.isFinite(k.same)) throw new Error("KERN-PFLICHT verletzt: spielGaesteWahl ohne den Samen des Menschen (sein Zug wählt, zuege `empfaengt`)"); // prettier-ignore
            if (!k.abend && TAGES_GESETZ.zuege[tagesZug(k.same)].empfaengt) continue;
            if (o && Math.hypot(o.x - mx, o.z - mz) <= r) wahl.push(i);
        }
        return wahl;
    }
    // DIE TRAUBE (leib-ruhe 2): RUHENDE SAMMELN SICH AM ANLASS UND WENDEN SICH IHM ZU. Wer steht und schaut, steht nicht allein und
    // nicht in der Reihe: n Leute (2–4) stehen auf einem Kreis mit n + 1 Plätzen, je `abstandM` vom Nachbarn, jeder zur Mitte
    // gewandt — der eine Platz, der frei bleibt, öffnet die Traube zu ihrem Anlass (das Feld; am Brett steht der Spieler selbst im
    // freien Platz, die zwei schauen ihm über die Schulter). `groesse` = die Anteile der Größen (im Mittel 2,4), `lueckeM` = so weit
    // steht die nächste Traube und jeder fremde Stand: jenseits der nahen sozialen Distanz (Hall 1966: 1,2–2,1 m), `reihen` = so
    // tief stehen die Trauben um ihren Anlass: wer vorn keinen Platz findet, steht dahinter (leib-ruhe 3).
    // (James 1953, Am. Sociol. Rev. 18:569: 7 405 frei gebildete Gruppen im öffentlichen Raum, im Mittel 2,4 Menschen; Dunbar et al. 1995, Human Nature 6:67: ein Gespräch trägt höchstens 4)
    var TRAUBE = Object.freeze({ groesse: Object.freeze([Object.freeze([2, 0.68]), Object.freeze([3, 0.24]), Object.freeze([4, 0.08])]), lueckeM: 2.1, reihen: 2 }); // prettier-ignore
    // der Radius der Traube von n Leuten: die Sehne zwischen zwei Nachbarn ist `abstandM`
    function traubeRadius(n, abstandM) {
        return abstandM / (2 * Math.sin(Math.PI / (n + 1)));
    }
    // die n Stände der Traube um die Mitte (cx, cz), ihr freier Platz in der Richtung `offen` (ein Blick: atan2(x, z)) → [{x, z, blick}]
    function traubeStaende(n, cx, cz, offen, abstandM) {
        var a = (2 * Math.PI) / (n + 1),
            R = traubeRadius(n, abstandM),
            out = [];
        for (var k = 1; k <= n; k++) {
            var x = cx + R * Math.sin(offen + k * a),
                z = cz + R * Math.cos(offen + k * a);
            out.push({ x: x, z: z, blick: Math.atan2(cx - x, cz - z) });
        }
        return out;
    }
    // die Größen der Trauben für m Leute, u(i) ∈ [0, 1) das Los der i-ten Traube: keiner bleibt allein — ein Rest von einem tritt
    // zur letzten Traube, ist sie voll, gibt sie ihm einen ab (4 + 1 → 3 + 2)
    function traubeGroessen(m, u) {
        var G = TRAUBE.groesse,
            voll = G[G.length - 1][0],
            out = [];
        for (var rest = m; rest > 0; ) {
            var x = u(out.length),
                n = voll;
            for (var i = 0, a = 0; i < G.length; i++) if (x < (a += G[i][1])) { n = G[i][0]; break; } // prettier-ignore
            out.push((n = Math.min(n, rest)));
            rest -= n;
        }
        var l = out.length - 1;
        if (l >= 1 && out[l] === 1) {
            if (out[l - 1] < voll) (out[l - 1]++, out.pop());
            else (out[l - 1]--, out[l]++);
        }
        return out;
    }
    // DAS PROGRAMM DES ABENDS an einem Platz: same = der Same des Platzes, tag = der Tag der Welt (ganzzahlig), gaeste = die Gäste
    // seines Treffs [{same, rolle, mann, alterJ, masse, beinM, kraft, kampf, brett, orte}] (der Wirt: wer seinen Abend am Platz hat;
    // orte = seine Orte des Tags ohne spiel — der Abend trägt den Weg, `tagesGaenge`),
    // feld = {L, B, frei?} das Feld in Metern (die lange Achse +x, die Mitte im Ursprung; frei(x, z) = der Grund trägt dort einen
    // Stand — die Frage der Trauben, ohne sie trägt er überall), stundeSek = die Sekunden einer Stunde der Uhr.
    // Liefert {gaenge, auftritte, ring, tische} — gaenge [{art, von, start, bis, teil: [Gast], ...}] in Stunden der Uhr (der Lauf:
    // zeiten, rang; der Zweikampf: kampf; das Brett: partien), auftritte[gi] = die Auftritte des Gasts gi [{von, bis, akt, x, z, blick,
    // tempo?}] in Koordinaten des Felds; null, wo der Treff zu klein ist oder das Feld keinen Lauf trägt.
    function spielProgramm(same, tag, gaeste, feld, stundeSek) {
        var S = SPIEL_GESETZ,
            P = S.programm,
            AL = S.arten.lauf,
            AR = S.arten.ringen,
            AB = S.arten.brett;
        if (!(stundeSek > 0)) throw new Error("KERN-PFLICHT verletzt: spielProgramm ohne die Sekunden der Stunde");
        if (!gaeste || gaeste.length < P.minGaeste || !(feld && feld.L >= S.feld.minLaengeM && feld.B > 0)) return null;
        if (gaeste.some(function (g) { return !g.orte; })) throw new Error("KERN-PFLICHT verletzt: spielProgramm ohne die Orte der Gäste (der Abend trägt den Weg, `tagesGaenge`)"); // prettier-ignore
        var s0 = ((same >>> 0) ^ Math.imul(tag | 0, 0x9e3779b1)) >>> 0;
        // das Los des Abends: die Gäste in der Folge ihres Loses
        var los = gaeste.map(function (g, i) {
            return [_tagZahl(s0, "los:" + (g.same >>> 0)), i];
        });
        los.sort(function (a, b) {
            return a[0] - b[0] || a[1] - b[1];
        });
        var frei = gaeste.map(_spielFrei);
        var auftritte = gaeste.map(function () {
            return [];
        });
        var belegt = gaeste.map(function () {
            return [];
        });
        var kann = function (gi, von, bis) {
            if (frei[gi][0] > von || frei[gi][1] < bis) return false;
            for (var q = 0; q < belegt[gi].length; q++) if (belegt[gi][q][0] < bis && belegt[gi][q][1] > von) return false;
            return true;
        };
        // DER ABEND TRÄGT DEN WEG (TAGES_GESETZ.wegeMax): ein Stand (neu = [{von, bis}]) geht an den Gast, wo sein Tag mit allen Ständen
        // des Abends höchstens wegeMax Wege trägt (`tagesGaenge` liest den Plan der Stunde) — wer schon Werk, Mittag, Besuch und Treff
        // geht, bleibt am Treff. Bis sport-regeln 3 vergab das Programm Lauf, Gang und Ring obendrauf: am Patrizierhaus #91693 der
        // Stadt trug der Tag 13 Wege (Start, Ziel, Zweikampf, Ring, zurück zum Treff; Kreatur-Linse bewohner, Soll 4–10)
        var traegt = function (gi, neu) {
            var A = auftritte[gi].concat(neu).sort(function (x, y) {
                return x.von - y.von;
            });
            return tagesGaenge(gaeste[gi].same, gaeste[gi].rolle, Object.assign({}, gaeste[gi].orte, { spiel: A })) <= TAGES_GESETZ.wegeMax;
        };
        var gaenge = [],
            t = P.ab,
            h = function (sek) {
                return sek / stundeSek;
            };
        // DIE LÄUFE: je Klasse eine Gruppe von bis zu teil[1] Läufern, die zum Lauf frei sind — über die Länge des Felds
        var L = feld.L,
            gruppen = {},
            reihe = [];
        los.forEach(function (e) {
            var gi = e[1],
                k = spielKlasse("lauf", gaeste[gi]);
            if (k === null || spielLeib("lauf", gaeste[gi].beinM, gaeste[gi].kraft) === null) return;
            if (!gruppen[k]) reihe.push(k);
            (gruppen[k] = gruppen[k] || []).push(gi);
        });
        for (var r = 0; r < reihe.length && gaenge.length < AL.gaenge; r++) {
            var G = gruppen[reihe[r]];
            for (var o = 0; o < G.length && gaenge.length < AL.gaenge; o += AL.teil[1]) {
                var von = t,
                    start = t + h(P.pauseS),
                    wahl = G.slice(o, o + AL.teil[1]);
                var tempo = function (gi) {
                    return spielLeistung("lauf", gaeste[gi], tag);
                };
                // (wer bis zum Ziel des Langsamsten frei ist)
                var bisWahl = start + h(L / Math.min.apply(null, wahl.map(tempo)) + P.pauseS);
                var teil = wahl.filter(function (gi) {
                    return kann(gi, von, bisWahl) && traegt(gi, [{ von: von, bis: start }, { von: start, bis: bisWahl }]);
                });
                if (teil.length < AL.teil[0]) continue;
                var v = teil.map(tempo);
                var zeiten = v.map(function (x) {
                    return L / x;
                });
                var bis = start + h(Math.max.apply(null, zeiten) + P.pauseS);
                var rang = teil.map(function (_, i) {
                    return i;
                });
                rang.sort(function (a, b) {
                    return zeiten[a] - zeiten[b];
                });
                gaenge.push({ art: "lauf", klasse: reihe[r], von: von, start: start, bis: bis, teil: teil, tempo: v, zeiten: zeiten, rang: rang, sieger: teil[rang[0]] });
                teil.forEach(function (gi, i) {
                    var z = (i - (teil.length - 1) / 2) * AL.bahnM;
                    auftritte[gi].push({ von: von, bis: start, akt: "wettkampf", x: -L / 2, z: z, blick: Math.PI / 2 });
                    auftritte[gi].push({ von: start, bis: bis, akt: "wettkampf", x: L / 2, z: z, blick: Math.PI / 2, tempo: v[i] });
                    belegt[gi].push([von, bis]);
                });
                t = bis;
            }
        }
        // DIE GÄNGE DES ZWEIKAMPFS: je Klasse (mit dem Gewicht) zwei, die frei sind — Gleiche gegen Gleiche
        var paare = {},
            folge = [];
        los.forEach(function (e) {
            var k = spielKlasse("ringen", gaeste[e[1]]);
            if (k === null) return;
            if (!paare[k]) folge.push(k);
            (paare[k] = paare[k] || []).push(e[1]);
        });
        var nR = 0;
        for (var f = 0; f < folge.length && nR < AR.gaenge && t < P.bis; f++) {
            var Q = paare[folge[f]];
            for (var p = 0; p + 1 < Q.length && nR < AR.gaenge && t < P.bis; p += 2) {
                var a = Q[p],
                    b = Q[p + 1];
                var sa = spielLeistung("ringen", gaeste[a], tag),
                    sb = spielLeistung("ringen", gaeste[b], tag);
                var kampf = spielKampf({ s: sa, u: gaeste[a].kampf }, { s: sb, u: gaeste[b].kampf }, s0 ^ ((a * 7919 + b) >>> 0));
                var von2 = t,
                    start2 = t + h(P.pauseS),
                    bis2 = start2 + h(kampf.zuege.length * AR.zugS + P.pauseS);
                if (!kann(a, von2, bis2) || !kann(b, von2, bis2) || !traegt(a, [{ von: von2, bis: bis2 }]) || !traegt(b, [{ von: von2, bis: bis2 }])) continue; // prettier-ignore
                gaenge.push({ art: "ringen", klasse: folge[f], von: von2, start: start2, bis: bis2, teil: [a, b], staerke: [sa, sb], kampf: kampf, sieger: [a, b][kampf.sieger] });
                // DER AKT DES ZWEIKAMPFS (sport-wurzel: EIN Akt, zwei Leser): „zweikampf“ mit dem Gegner (sein Index unter den Gästen) —
                // der Wirt trägt ihn an den Leib (`b.gegner`), gelesen von der Siegquote (mannschaft#1) und vom Krieg (krieg#1: wer im
                // Zweikampf steht); bis hier hieß er wie der Lauf „wettkampf“ und trug keinen Gegner
                auftritte[a].push({ von: von2, bis: bis2, akt: "zweikampf", gegner: b, x: -AR.abstandM / 2, z: 0, blick: Math.PI / 2 });
                auftritte[b].push({ von: von2, bis: bis2, akt: "zweikampf", gegner: a, x: AR.abstandM / 2, z: 0, blick: -Math.PI / 2 });
                belegt[a].push([von2, bis2]);
                belegt[b].push([von2, bis2]);
                t = bis2;
                nR++;
            }
        }
        var ende = Math.max(P.bis, t);
        // DIE TISCHE AM RAND: je Tisch zwei, die den ganzen Abend frei sind und keinen Gang tragen; Partie um Partie bis zum Ende
        var tische = [],
            Bz = feld.B / 2 + S.feld.ringM + 2.5;
        var amTisch = los
            .map(function (e) {
                return e[1];
            })
            .filter(function (gi) {
                return !belegt[gi].length && gaeste[gi].alterJ >= 12 && kann(gi, P.ab, ende) && traegt(gi, [{ von: P.ab, bis: ende }]);
            });
        // (EINE Partie je Tisch und Abend; ihre Züge rechnet `spielTischPartie`, wenn einer sie liest — nie im Programm)
        for (var ti = 0; ti + 1 < amTisch.length && tische.length < AB.tische; ti += 2) {
            var x = (tische.length - (AB.tische - 1) / 2) * 3,
                A2 = amTisch[ti],
                B2 = amTisch[ti + 1];
            var tisch = { x: x, z: -Bz, teil: [A2, B2], u: [gaeste[A2].brett, gaeste[B2].brett], same: (s0 ^ Math.imul(tische.length + 1, 0x85ebca6b)) >>> 0, partie: null };
            tische.push(tisch);
            gaenge.push({ art: "brett", von: P.ab, start: P.ab + h(P.pauseS), bis: ende, teil: [A2, B2], tisch: tisch });
            // (die zwei sitzen standM auseinander, je einer an seiner Seite des Bretts)
            auftritte[A2].push({ von: P.ab, bis: ende, akt: "brett", x: x, z: -Bz - S.feld.standM / 2, blick: 0 });
            auftritte[B2].push({ von: P.ab, bis: ende, akt: "brett", x: x, z: -Bz + S.feld.standM / 2, blick: Math.PI });
            belegt[A2].push([P.ab, ende]);
            belegt[B2].push([P.ab, ende]);
        }
        // DIE TRAUBEN DER ZUSCHAUER (`TRAUBE`, leib-ruhe 2): jeder Gast schaut zu, solange er frei ist und keinen Gang trägt — in
        // Trauben von 2–4 (ihre Größen das Los des Abends, `traubeGroessen`), EIN Stand je Gast für den ganzen Abend. Ein Paar tritt
        // zuerst an ein Brett (je Tisch eines: der Spieler zur Seite des Felds steht im freien Platz der Traube), jede andere Traube
        // an den Rand des Felds: ihre Vordersten auf der Linie ringM vor seinem Rand, ihr freier Platz zum Feld. Zur nächsten Traube
        // und zu jedem Tisch bleibt `lueckeM`; wo der Grund einen ihrer Stände nicht trägt (`feld.frei(x, z)`, der Wirt: Bau, Stück
        // des Platzes, Laterne), rückt die GANZE Traube die Linie entlang. Bis hier stand jeder für sich in EINER Reihe um das Feld,
        // je standM, alle zur Mitte gewandt: an stadt-voll um 0,8 Uhr 35 Einzelne wie Figuren auf einem Brett.
        // WER VORN KEINEN PLATZ FINDET, STEHT DAHINTER (leib-ruhe 3, TRAUBE.reihen): ist die Linie um das Feld voll, trägt die nächste
        // Reihe — ihre Linie liegt um die Tiefe der größten Traube und `lueckeM` hinter der davor. Bis hier fiel jede Traube, die
        // vorn keinen Platz fand, aus dem Abend: seit der Kunde vor der Bude seinen Raum hält, an stadt-voll 3 von 19 (8 Zuschauer).
        var ring = [],
            rx = L / 2 + S.feld.ringM,
            rz = feld.B / 2 + S.feld.ringM,
            sM = S.feld.standM,
            lM = TRAUBE.lueckeM,
            eck = sM / Math.SQRT2,
            trag = typeof feld.frei === "function" ? feld.frei : null,
            nVoll = TRAUBE.groesse[TRAUBE.groesse.length - 1][0],
            wVoll = (2 * Math.PI) / (nVoll + 1),
            reiheM = lM;
        for (var kv = 1; kv <= nVoll; kv++) reiheM = Math.max(reiheM, lM + traubeRadius(nVoll, sM) * (Math.cos(wVoll) - Math.cos(kv * wVoll)));
        var seitenDer = function (r) {
            var x = rx + r * reiheM,
                z = rz + r * reiheM;
            return [[-x, z, 1, 0, 2 * x], [x, z, 0, -1, 2 * z], [x, -z, -1, 0, 2 * x], [-x, -z, 0, 1, 2 * z]];
        };
        // wer zuschaut (in der Folge des Loses), mit den Stücken seines Abends
        var schauer = [];
        los.forEach(function (e) {
            var gi = e[1];
            if (!(frei[gi][0] < ende)) return;
            var a0 = Math.max(P.ab, frei[gi][0]),
                b0 = Math.min(ende, frei[gi][1]),
                B0 = belegt[gi].slice().sort(function (x, y) {
                    return x[0] - y[0];
                }),
                stuecke = [];
            for (var m = 0; m <= B0.length; m++) {
                var e0 = m < B0.length ? B0[m][0] : b0;
                if (e0 > a0) stuecke.push({ von: a0, bis: e0 });
                if (m < B0.length) a0 = Math.max(a0, B0[m][1]);
            }
            // (nur, wo der Tag ihn trägt: das früheste Stück fällt zuerst, wer antrat, schaut danach zu)
            while (stuecke.length && !traegt(gi, stuecke)) stuecke.shift();
            if (stuecke.length) schauer.push({ gi: gi, stuecke: stuecke, los: schauer.length });
        });
        // (wer dieselben Stunden schaut, steht zusammen: die Folge nach Beginn und Ende des Zuschauens, darin das Los — eine Traube
        // steht ganz, solange sie steht; nach dem Los allein standen an stadt-voll um 19,2 Uhr 6 von 43 nicht bei ihrer Traube)
        schauer.sort(function (a, b) {
            return a.stuecke[0].von - b.stuecke[0].von || a.stuecke[a.stuecke.length - 1].bis - b.stuecke[b.stuecke.length - 1].bis || a.los - b.los;
        });
        // (fest = die Stände, zu denen eine Traube am Rand `lueckeM` hält: die Spieler der Tische, die Trauben vor ihr)
        var fest = [],
            amBrett = [],
            R2 = traubeRadius(2, sM);
        var grund = function (St) {
            for (var i = 0; trag && i < St.length; i++) if (!trag(St[i].x, St[i].z)) return false;
            return true;
        };
        tische.forEach(function (T) {
            fest.push({ x: T.x, z: T.z - sM / 2 }, { x: T.x, z: T.z + sM / 2 });
        });
        tische.forEach(function (T) {
            var St = traubeStaende(2, T.x, T.z + sM / 2 + R2, Math.PI, sM);
            if (!grund(St)) return;
            amBrett.push(St);
            fest.push(St[0], St[1]);
        });
        var qi = 0,
            ab = eck,
            reihe = 0;
        var amRand = function (n) {
            var R = traubeRadius(n, sM),
                w = (2 * Math.PI) / (n + 1),
                vor = R * Math.cos(w),
                hb = 0;
            for (var k = 1; k <= n; k++) hb = Math.max(hb, R * Math.abs(Math.sin(k * w)));
            for (; reihe < TRAUBE.reihen; reihe++, qi = 0, ab = eck) {
                var seiten = seitenDer(reihe);
                for (; qi < 4; qi++, ab = eck) {
                    var sd = seiten[qi],
                        ix = sd[3],
                        iz = -sd[2];
                    for (var s = ab + hb; s + hb <= sd[4] - eck + 1e-9; s += sM / 4) {
                        var St = traubeStaende(n, sd[0] + sd[2] * s - ix * vor, sd[1] + sd[3] * s - iz * vor, Math.atan2(ix, iz), sM);
                        var nah = !grund(St);
                        for (var i = 0; !nah && i < St.length; i++) for (var j = 0; !nah && j < fest.length; j++) nah = Math.hypot(St[i].x - fest[j].x, St[i].z - fest[j].z) < lM - 1e-9; // prettier-ignore
                        if (nah) continue;
                        ab = s + hb + lM;
                        for (var f = 0; f < St.length; f++) fest.push(St[f]);
                        return St;
                    }
                }
            }
            return null;
        };
        var groessen = traubeGroessen(schauer.length, function (i) {
            return _tagZahl(s0, "traube:" + i);
        });
        for (var gr = 0, sk = 0; gr < groessen.length; gr++) {
            var nT = groessen[gr],
                StT = nT === 2 && amBrett.length ? amBrett.shift() : amRand(nT);
            if (!StT) break;
            for (var mt = 0; mt < nT; mt++, sk++) {
                var R0 = StT[mt],
                    gT = schauer[sk];
                ring.push(R0);
                for (var su = 0; su < gT.stuecke.length; su++) auftritte[gT.gi].push({ von: gT.stuecke[su].von, bis: gT.stuecke[su].bis, akt: "zuschauen", x: R0.x, z: R0.z, blick: R0.blick, ring: true, traube: gr }); // prettier-ignore
            }
        }
        auftritte.forEach(function (A) {
            A.sort(function (x, y) {
                return x.von - y.von;
            });
        });
        return { same: s0, tag: tag, feld: { L: L, B: feld.B }, gaenge: gaenge, auftritte: auftritte, ring: ring, tische: tische, ende: ende };
    }
    // DIE PARTIE EINES TISCHS (`spielProgramm` tische): gerechnet beim ersten Lesen, gemerkt am Tisch
    function spielTischPartie(T) {
        return T.partie || (T.partie = spielBrett(T.u[0], T.u[1], T.same));
    }
    // DER PUNKT DES GESCHEHENS zur Stunde h (Koordinaten des Felds): im Lauf der Erste auf der Bahn (vor dem Start die Linie, nach
    // dem Ziel das Ziel), im Zweikampf die Mitte zwischen den Ringern — oder null, wo kein Gang läuft. Leser: der Kopf des Zuschauers.
    function spielGeschehen(P, h, stundeSek) {
        for (var i = 0; P && i < P.gaenge.length; i++) {
            var g = P.gaenge[i];
            if (g.art === "brett" || !(h >= g.von && h < g.bis)) continue;
            if (g.art === "ringen") return { x: 0, z: 0, gang: g };
            var s = Math.max(0, (h - g.start) * stundeSek),
                vmax = Math.max.apply(null, g.tempo);
            return { x: -P.feld.L / 2 + Math.min(P.feld.L, vmax * s), z: 0, gang: g };
        }
        return null;
    }

    // ── DER BESTAND (Meisterkarte 2 mensch.wirtschaft.markt S1 · handel S1, rein additiv): die Ware ist eine ERHALTENE Größe. Je
    //    Halter (das Werk eines Menschen, der Stand eines Händlers, der Wagen eines Fahrers) ein Satz {ware → Menge} zur Stunde
    //    seines letzten Ereignisses; dazwischen ist der Bestand eine FUNKTION der Zeit (`bestandAm`), gelesen beim Zugriff — kein
    //    Takt über die Halter (Gebot 7). Vier Wege, sonst keiner: die HERSTELLUNG füllt das Werk in den Stunden der Arbeit seines
    //    Menschen (`tagesFenster`: dieselben Wenden wie sein Plan, `_tagesWenden`) mit `jeStunde` seines Berufs, bis an sein Lager;
    //    der VERBRAUCH leert den Stand in den Stunden seines Händlers — ein voller Stand ist nach einem offenen Tag leer (`anteil`):
    //    ohne Lieferung leer binnen Tagesfrist; die LIEFERUNG bewegt per Wagen vom Werk zum Stand (`bestandAnkunft`: am Werk lädt
    //    er, am Stand lädt er ab, `bestandZiel` nennt die nächste Seite); der TAUSCH bewegt zwischen zwei Haltern (`bestandNimm` →
    //    `bestandGib`), nur, was der eine hat, nur, was der andere fasst. Nichts entsteht, nichts vergeht außer Herstellung und
    //    Verbrauch: `her` und `ver` je Halter sind ihre Bücher (die Linse rechnet die Erhaltung, gate:koerper-kern BESTAND).
    //    Die Waren sind Stoffe der Welt (schmiede STOFF_GESETZ: kraut, eisen) — sie gehen in das Inventar des Spielers. Das Eisen
    //    der Schmiede entsteht nicht aus dem Nichts: ihr Werk ist der Ofen der Stoffstrom-Kette (`jeStunde` 0, `aus` das Erz der
    //    Halde, `stoffstromFassen` gibt ihm die Barren). Die
    //    nächste Sprosse (markt S2: zehn Waren, Knappheit treibt Preis) ist eine Zeile je Beruf in `herstellung`, ihr Preis liest
    //    `bestandAm` gegen das Lager. Leser: der Wirt (`_bestandHalter`, `_bestandTausch`, `_bestandAnkunft`, `_bestandBild`).
    var BESTAND_GESETZ = Object.freeze({
        herstellung: Object.freeze({
            feld: Object.freeze({ ware: "kraut", jeStunde: 2 }),
            schmiede: Object.freeze({ ware: "eisen", jeStunde: 0, aus: "erz" }),
            // (rollen-des-tages: der Jäger stellt nichts her — sein Fleisch ist die Beute aus dem Bestand der Tiere, `tagesBeute`,
            // die der Wirt in seinen Halter legt, `_bewohnerBeute`)
            jaeger: Object.freeze({ ware: "fleisch", jeStunde: 0 }),
        }),
        // DIE STOFFSTROM-KETTE (Meisterkarte 2 mensch.wirtschaft.stoffstrom#1, `stoffstromHalter`): Erz → Barren → Werkzeug.
        // esseKgJeStunde: das Erz, das ein Rennofen in einer Stunde der Arbeit seiner Schmiede reduziert (die Versuche der
        // experimentellen Archäologie setzen 20–40 kg Erz in einer Ofenreise von 6–8 h durch); barrenKg: der Barren, den die Luppe
        // füllt (der Spitzbarren, Handelsbarren der La-Tène-Zeit: 3–7 kg); werkzeugStunden: die Stunden des Schmieds an einem
        // Werkzeug; haldeTage: die Halde am Abbau trägt so viele Tage der Arbeit aller Öfen ihres Orts (ein Wurf aus seinem Samen);
        // schrittH: das Raster der Uhr der Kette (der Lauf ist dasselbe, gleich in wie vielen Rufen er gelesen wird); lager: die
        // Orte, an denen der Wirt nach dem Erz sucht — Ringe um den Ort von `vonM` bis `bisM` im Abstand `ringM`, je Ring `je`
        // Punkte ab einem Winkel aus dem Samen (`stoffstromOrte`; wo es liegt, sagt die Geologie des Wirts); halde: die Form des
        // Haufens (`stoffstromHaldeForm`) — der Porenanteil gebrochenen Gesteins (lose geschüttet 0,35–0,45) und sein
        // Schüttwinkel (gebrochenes Erz 35–40°): die Halde ist ein Kegel ihres Volumens, sie schrumpft mit jedem Kilogramm.
        // DER RENNOFEN (energie#1): reiseH die Stunden der Arbeit einer OFENREISE — sie lädt `esseKgJeStunde · reiseH` Erz und
        // die Kohle seines Feuers (schmiede `STOFFSTROM.feuer`, der Wirt reicht `kohleJeErz`) und gibt am Ende die Luppe (WIRG:
        // ≈ 5 h je Reise, 2015 5–6 h; Cleere 1969 10,5 h für 91 kg); der Kohle-Stapel am Ofen trägt wie die Halde `haldeTage`
        // Tage der Arbeit seiner Öfen (ein eigener Wurf aus dem Samen, „kohle") — ohne Köhler im Tag des Orts wächst keiner nach.
        stoffstrom: Object.freeze({
            reiseH: 5,
            esseKgJeStunde: 5,
            barrenKg: 5,
            werkzeugStunden: 3,
            haldeTage: Object.freeze([5, 15]),
            schrittH: 0.25,
            lager: Object.freeze({ vonM: 80, bisM: 420, ringM: 20, je: 24 }),
            halde: Object.freeze({ poren: 0.4, boeschungGrad: 37 }),
        }),
        lager: Object.freeze({ werk: 24, stand: 24, wagen: 12, scheune: 96 }),
        verbrauch: Object.freeze({ anteil: 1 }),
        // DAS MAHL AUS DER SCHEUNE (mensch.nahrung.strom S1, `scheuneHalter`): je Kopf und Tag so viele Einheiten, gegessen in den
        // Stunden des Mittags des Gesetzes (TAGES_GESETZ.mittag). Ein Bauer bringt am Tag ein volles Lager seines Ackers (24, die
        // Herstellung `feld` über sein Fenster) und nährt damit vier Köpfe — die Quote der vorindustriellen Landwirtschaft
        // (Bairoch: rund 80 % der Menschen auf dem Feld): 24 / 4 = 6 je Kopf. Ein Hof mit weniger Bauern, als er Esser trägt,
        // leert die Scheune am Mittag und füllt sie am Feierabend (der Sägezahn), einer mit mehr füllt sie bis zum Lager.
        mahl: Object.freeze({ jeKopfTag: 6 }),
        // das Bild des Bestands: so viele Einheiten trägt eine Kiste (der Wirt stellt je angefangene Kiste eine)
        kiste: 4,
    });
    // DAS FENSTER DER ARBEIT eines Menschen: die Stunden des Tags [a, b) (0–24, ohne Versatz in seiner Uhr), in denen sein Plan ihn
    // bei der Arbeit sieht — Werk zwischen Aufstehen und Ruhe, ohne den Mittag außer Haus (`tagesPlan`; der Regen bleibt draußen)
    function tagesFenster(same, rolle) {
        var T = _tagesWenden(same, rolle),
            v = T.R.versatzH || 0,
            a = Math.max(T.w0, T.wach),
            b = Math.min(T.w1, T.ruhe),
            roh = T.mittagAmWerk || !(T.m1 > a && T.m0 < b) ? [[a, b]] : [[a, T.m0], [T.m1, b]],
            aus = [];
        // (ohne die Pause des Teildiensts, rollen `teildienst`)
        if (T.p0 != null)
            roh = roh.reduce(function (L, r) {
                return L.concat([[r[0], Math.min(r[1], T.p0)], [Math.max(r[0], T.p1), r[1]]]);
            }, []);
        for (var i = 0; i < roh.length; i++) {
            var x = roh[i][0] + v,
                y = roh[i][1] + v;
            if (!(y > x)) continue;
            var x0 = ((x % 24) + 24) % 24,
                y0 = x0 + (y - x);
            if (y0 <= 24) aus.push([x0, y0]);
            else aus.push([x0, 24], [0, y0 - 24]);
        }
        return aus;
    }
    // die Stunden in [h0, h1] (absolute Stunden der Welt), die in das tägliche Fenster fallen
    function bestandStunden(fenster, h0, h1) {
        if (!(h1 > h0) || !fenster || !fenster.length) return 0;
        var tag = 0,
            s = 0,
            i;
        for (i = 0; i < fenster.length; i++) tag += fenster[i][1] - fenster[i][0];
        var d0 = Math.floor(h0 / 24),
            d1 = Math.floor(h1 / 24);
        var im = function (d, a, b) {
            var t = 0;
            for (var k = 0; k < fenster.length; k++) t += Math.max(0, Math.min(b, d * 24 + fenster[k][1]) - Math.max(a, d * 24 + fenster[k][0]));
            return t;
        };
        if (d1 === d0) return im(d0, h0, h1);
        s = im(d0, h0, (d0 + 1) * 24) + im(d1, d1 * 24, h1) + Math.max(0, d1 - d0 - 1) * tag;
        return s;
    }
    // EIN HALTER: art „werk" (füllt in seinem Fenster mit `jeStunde` seines Berufs bis `cap`), „stand" (leert in seinem Fenster),
    // „wagen" (nur, was man ihm gibt); `ware` die Ware seines Werks, seines Stands, seiner Fahrt; zur Stunde h mit `n` Einheiten;
    // same und rolle sind die seines Menschen (sein Fenster, `tagesFenster`), beruf wählt die Herstellung
    function bestandHalter(art, ware, h, n, same, rolle, beruf) {
        var B = BESTAND_GESETZ,
            L = B.lager,
            H = { art: art, ware: ware, h: h, n: {}, cap: art === "werk" ? L.werk : art === "stand" ? L.stand : L.wagen, rate: 0, fenster: null, her: 0, ver: 0 };
        if (art === "werk") {
            var P = B.herstellung[beruf];
            H.rate = P && P.ware === ware ? P.jeStunde : 0;
            // (kunst#2) die HAND des Werks: das Können dessen, der darin arbeitet (1 = das Band der Guten) — der Wirt bindet sie an
            // seinen Lebenslauf (`uebung.handwerk`), wie die Rate; die Kette trägt sie in jedes Stück (`stoffstromFassen`)
            H.koennen = 1;
            H.fenster = tagesFenster(same, rolle);
        } else if (art === "stand") {
            H.fenster = tagesFenster(same, rolle);
            var lang = 0;
            for (var i = 0; i < H.fenster.length; i++) lang += H.fenster[i][1] - H.fenster[i][0];
            H.rate = lang > 0 ? (H.cap * B.verbrauch.anteil) / lang : 0;
        }
        if (ware) H.n[ware] = Math.max(0, Math.min(H.cap, n || 0));
        return H;
    }
    // DER BESTAND ZUR STUNDE h (rein): die Ware `ware` (ohne: die seine) des Halters H — sein letzter Stand und, für seine Ware,
    // die Herstellung oder der Verbrauch seither
    function bestandAm(H, h, ware) {
        var w = ware || H.ware,
            n0 = H.n[w] || 0;
        if (w !== H.ware || !(H.rate > 0) || !(h > H.h)) return n0;
        var s = bestandStunden(H.fenster, H.h, h) * H.rate;
        if (H.art === "werk") return n0 >= H.cap ? n0 : Math.min(H.cap, n0 + s);
        if (H.art === "stand" || H.art === "scheune") return Math.max(0, n0 - s);
        return n0;
    }
    // DAS EREIGNIS: der Bestand zur Stunde h wird Stand (seine Herstellung oder sein Verbrauch ins Buch), die Uhr des Halters rückt
    function bestandFassen(H, h) {
        if (!(h > H.h)) return;
        var w = H.ware,
            n0 = H.n[w] || 0,
            m = bestandAm(H, h);
        if (w != null) {
            if (m > n0) H.her += m - n0;
            else if (m < n0) H.ver += n0 - m;
            H.n[w] = m;
        }
        H.h = h;
    }
    // NIMM (ganze Einheiten): höchstens `menge`, nur, was der Halter hat; liefert die genommene Zahl
    function bestandNimm(H, ware, menge, h) {
        bestandFassen(H, h);
        var k = Math.max(0, Math.min(Math.floor(menge), Math.floor((H.n[ware] || 0) + 1e-9)));
        if (k) H.n[ware] = (H.n[ware] || 0) - k;
        return k;
    }
    // GIB (ganze Einheiten): höchstens `menge`, nur, was der Halter fasst (seine Ware bis an sein Lager, jede andere ohne Grenze)
    function bestandGib(H, ware, menge, h) {
        bestandFassen(H, h);
        var platz = ware === H.ware ? H.cap - (H.n[ware] || 0) : Infinity;
        var k = Math.max(0, Math.min(Math.floor(menge), Math.floor(platz + 1e-9)));
        if (k) H.n[ware] = (H.n[ware] || 0) + k;
        return k;
    }
    // DIE LIEFERUNG: der Wagen W kommt an den Halter `an` (sein Werk: er lädt dessen Ware, so viel er fasst; sein Stand: er gibt
    // ihm, was er von dessen Ware trägt) — liefert die bewegte Zahl (+ geladen, − abgeladen)
    function bestandAnkunft(W, an, h) {
        if (!W || !an) return 0;
        bestandFassen(W, h);
        if (an.art === "werk") {
            if (W.ware !== an.ware && (W.n[W.ware] || 0) >= 1) return 0; // er trägt noch fremde Ware
            W.ware = an.ware;
            var k = bestandNimm(an, an.ware, W.cap - (W.n[an.ware] || 0), h);
            return bestandGib(W, an.ware, k, h);
        }
        if (an.art === "stand") {
            var g = bestandGib(an, an.ware, bestandNimm(W, an.ware, Infinity, h), h);
            return -g;
        }
        return 0;
    }
    // DIE NÄCHSTE SEITE DER FAHRT: wer Ware trägt, fährt zum Stand, wer leer ist, zum Werk
    function bestandZiel(W) {
        return W && (W.n[W.ware] || 0) >= 1 ? "stand" : "werk";
    }
    // ── DIE SCHEUNE (Meisterkarte 2 mensch.nahrung.strom S1, rein additiv): der Vorrat des Hofs ist ein HALTER des Bestands —
    //    dieselbe erhaltene Größe wie Werk, Stand und Wagen, kein zweiter Vorrat. Zwei Wege, sonst keiner: DIE ERNTE — am Ende
    //    jedes Fensters der Arbeit eines Menschen, dessen Werk herstellt (`tagesFenster`: zur Mittagspause und am Feierabend),
    //    trägt er, was sein Werk hält, in die Scheune seines Hofs (`bestandNimm` → `bestandGib`, nur, was sie fasst; der Rest
    //    bleibt am Werk); DAS MAHL — die Leute des Hofs (`esser`) essen in den Stunden des Mittags des Gesetzes `mahl.jeKopfTag`
    //    Einheiten je Kopf (der Verbrauch des Halters, `bestandAm`, wie am Stand). Die Scheune ist eine FUNKTION der Zeit wie
    //    jeder Halter: `scheuneFassen` legt die Ernten seit ihrer Uhr der Reihe nach an — kein Takt über das Dorf (Gebot 7). Der
    //    Sägezahn: sie steigt am Ende der Arbeit, sie fällt am Mittag. `ernten` zählt die Ernten, die etwas brachten.
    //    Leser: der Wirt (`_scheuneAnlegen`, `_bestandBild`) und gate:koerper-kern BESTAND.
    function scheuneHalter(ware, h, n, esser) {
        var B = BESTAND_GESETZ,
            M = TAGES_GESETZ.mittag,
            H = { art: "scheune", ware: ware, h: h, n: {}, cap: B.lager.scheune, rate: 0, fenster: [[M[0], M[1]]], her: 0, ver: 0, ernten: 0 };
        H.rate = Math.max(0, esser || 0) * B.mahl.jeKopfTag / (M[1] - M[0]);
        H.n[ware] = Math.max(0, Math.min(H.cap, n || 0));
        return H;
    }
    // DIE ERNTEN BIS ZUR STUNDE h: je Werk (`werke`, Halter art „werk" mit der Ware der Scheune) das Ende jedes Fensters seiner
    // Arbeit in (S.h, h] — in der Folge der Uhr; dann der Verbrauch bis h. Liefert die Zahl der Ernten dieses Rufs.
    function scheuneFassen(S, werke, h) {
        if (!(h > S.h)) return 0;
        var ev = [],
            d0 = Math.floor(S.h / 24),
            d1 = Math.floor(h / 24),
            i,
            d,
            k;
        for (i = 0; i < werke.length; i++) {
            var W = werke[i];
            if (!W || W.art !== "werk" || W.ware !== S.ware || !W.fenster) continue;
            for (d = d0; d <= d1; d++)
                for (k = 0; k < W.fenster.length; k++) {
                    var t = d * 24 + W.fenster[k][1];
                    if (t > S.h && t <= h) ev.push({ t: t, W: W });
                }
        }
        ev.sort(function (a, b) {
            return a.t - b.t;
        });
        var n = 0;
        for (i = 0; i < ev.length; i++) {
            var e = ev[i];
            bestandFassen(S, e.t);
            // nur, was die Scheune fasst, verlässt das Werk
            var g = bestandGib(S, S.ware, bestandNimm(e.W, S.ware, S.cap - (S.n[S.ware] || 0), e.t), e.t);
            if (g > 0) {
                S.ernten++;
                n++;
            }
        }
        bestandFassen(S, h);
        return n;
    }
    // ── DER MEHLBODEN DER MÜHLE (Meisterkarte 2 mensch.wirtschaft.energie#2, rein additiv): das Mehl ist eine Ware des Bestands —
    //    ein HALTER art „scheune" mit der Ware „mehl" (die Einheit das Kilogramm), kein zweiter Vorrat. Zwei Wege, sonst keiner:
    //    DAS MAHL — die Leute des Orts (`esser`) essen in den Stunden des Mittags des Gesetzes `MEHL_GESETZ.kgJeKopfTag` (der
    //    Verbrauch des Halters, `bestandAm`, wie an der Scheune); DER MAHLGANG — die Mühle gibt, was sie mahlt (`mehlKgH`: fachwerk
    //    `muehleTrieb` aus dem Wind oder dem Abfluss am Ort, der Wirt reicht es), nur, was der Boden fasst (`bestandGib` in ganzen
    //    kg; den Rest unter einem kg trägt `gemahlen`). Band: ~150 kg Getreide je Kopf und Jahr der vorindustriellen Kost, das
    //    sind 0,4 kg Mehl am Tag; der Boden der Mühle fasst 2 t. Leser: der Wirt (`_mehlImOrt`) und gate:koerper-kern MÜHLE.
    var MEHL_GESETZ = Object.freeze({ kgJeKopfTag: 0.4, lagerKg: 2000, startAnteil: 0.5 });
    function mehlbodenEsser(H, esser) {
        var M = TAGES_GESETZ.mittag;
        H.esser = Math.max(0, esser || 0);
        H.rate = (H.esser * MEHL_GESETZ.kgJeKopfTag) / (M[1] - M[0]);
        return H;
    }
    function mehlbodenHalter(h, esser) {
        var H = scheuneHalter("mehl", h, 0, 0);
        H.cap = MEHL_GESETZ.lagerKg;
        H.n.mehl = H.cap * MEHL_GESETZ.startAnteil;
        H.gemahlen = 0;
        return mehlbodenEsser(H, esser);
    }
    // DER MAHLGANG BIS ZUR STUNDE h: erst das Mahl bis h (`bestandFassen`, mit den Essern seiner Uhr), dann gibt die Mühle, was
    // sie seit der Uhr des Bodens mit `mehlKgH` mahlte; der volle Boden nimmt nichts (der Mahlgang ruht). Ab h essen `esser`
    // Köpfe (ohne: dieselben). Liefert die gegebenen kg.
    function mehlbodenMahlen(H, h, mehlKgH, esser) {
        if (!(h > H.h)) return 0;
        var roh = (H.gemahlen || 0) + Math.max(0, mehlKgH || 0) * (h - H.h);
        bestandFassen(H, h);
        var g = bestandGib(H, "mehl", roh, h);
        H.her += g;
        H.gemahlen = g < Math.floor(roh) ? 0 : roh - g;
        if (esser != null && esser !== H.esser) mehlbodenEsser(H, esser);
        return g;
    }
    // ── DIE STOFFSTROM-KETTE (Meisterkarte 2 mensch.wirtschaft.stoffstrom#1, rein additiv): Erz → Barren → Werkzeug, die Ware
    //    hat eine Herkunft. Je Ort EINE Halde am Abbau (kg Erz: `haldeTage` Tage der Arbeit seiner Öfen, ein Wurf aus dem Samen
    //    des Orts), je Schmiede ihr Werk als OFEN — ein Halter des Bestands mit der Ware Eisen, der nichts aus dem Nichts herstellt
    //    (`herstellung.schmiede.jeStunde` 0). In den Stunden der Arbeit seiner Schmiede (`tagesFenster` des Werks): die Esse
    //    reduziert `esseKgJeStunde` Erz der Halde (solange sie trägt) zur Luppe — Eisen nach der Ausbeute des Stoff-Gesetzes
    //    (schmiede `STOFFSTROM.verhuettung`, der Wirt reicht sie); je volle `barrenKg` Luppe gibt sie dem Ofen EINEN Barren
    //    (`bestandGib`, nur, was er fasst); der Schmied schmiedet je `werkzeugStunden` ein Werkzeug aus dem Eisen des Ofens (er
    //    nimmt einen Barren, `bestandNimm`, und schmiedet aus seinem Anbruch, `werkzeugKg` je Werkzeug — schmiede `werkEisen`);
    //    am Ende jedes Fensters der Arbeit gibt die Schmiede ihre fertigen Werkzeuge in die Hände der Leute des Orts (`haendeMax`
    //    Hände, der Wirt nennt sie). Die Kette ist eine FUNKTION der Zeit auf dem Raster `schrittH` — `stoffstromFassen` legt die
    //    Schritte seit ihrer Uhr an, gleich in wie vielen Rufen; kein Takt über den Ort (Gebot 7). Die Bücher: `erz` (verhüttet,
    //    kg), `eisen` (in die Luppe, kg), `barren`, `werkzeug` (geschmiedet) — die Erhaltung: Erz der Halde vorher − nachher =
    //    `erz`, Eisen = Luppe + Barren · barrenKg (im Ofen und wohin ihn Wagen und Tausch trugen) + Anbruch + Werkzeug ·
    //    werkzeugKg. Leser: der Wirt (`_stoffstromAnlegen`, `_stoffstromFassen`, `_stoffstromZensus`, `_stoffstromBild`) und
    //    gate:koerper-kern STOFFSTROM.
    //    DER RENNOFEN BRENNT KOHLE (Meisterkarte 2 mensch.wirtschaft.energie#1): die Esse verhüttet in OFENREISEN — eine Reise
    //    lädt zu ihrem Beginn das Erz der Halde und die Kohle ihres Feuers vom Stapel am Ofen (`kohleJeErz` kg je kg Erz, schmiede
    //    `STOFFSTROM.feuer`), brennt `reiseH` Stunden der Arbeit (die Last ihres Erzes zu `esseKgJeStunde`) und gibt an ihrem Ende
    //    die Luppe. Trägt der Stapel keine Kohle, beginnt keine Reise: der Ofen steht kalt, es entsteht keine Luppe und kein Barren
    //    (`kalt` die Stunden der Arbeit ohne Feuer). Bücher dazu: `kohle` (verbrannt, kg), `reisen` (beendet), `imOfen` (Erz im
    //    Schacht je Ofen) — Kohle des Stapels vorher − nachher = `kohle` = `erz` · kohleJeErz.
    function stoffstromHalter(oefen, h, ausbeute, werkzeugKg, haendeMax, same, kohleJeErz) {
        var G = BESTAND_GESETZ.stoffstrom,
            tag = 0,
            null0 = function () {
                return oefen.map(function () {
                    return 0;
                });
            };
        if (!(ausbeute > 0 && ausbeute < 1)) throw new Error("STOFFSTROM: die Ausbeute " + ausbeute + " ist kein Anteil des Erzes");
        if (!(kohleJeErz > 0)) throw new Error("STOFFSTROM: der Rennofen hat kein Feuer — ohne Kohle je Erz (" + kohleJeErz + ") brennt keine Ofenreise");
        if (!(werkzeugKg > 0 && werkzeugKg <= G.barrenKg)) throw new Error("STOFFSTROM: ein Werkzeug von " + werkzeugKg + " kg passt nicht in einen Barren");
        for (var i = 0; i < oefen.length; i++) {
            var O = oefen[i];
            if (!O || O.art !== "werk" || O.rate > 0 || !O.fenster)
                throw new Error("STOFFSTROM: der Ofen " + i + " ist kein Werk, das nichts aus dem Nichts herstellt");
            for (var k = 0; k < O.fenster.length; k++) tag += O.fenster[k][1] - O.fenster[k][0];
        }
        var tage = function (wort) {
                var u = _tagZahl(same, wort);
                return (G.haldeTage[0] + (G.haldeTage[1] - G.haldeTage[0]) * u) * tag * G.esseKgJeStunde;
            },
            kg = tage("halde"),
            kohle = tage("kohle") * kohleJeErz;
        return {
            art: "stoffstrom", h: Math.floor(h / G.schrittH) * G.schrittH, oefen: oefen, ausbeute: ausbeute, werkzeugKg: werkzeugKg,
            haldeKg: kg, halde0: kg, luppe: null0(), anbruch: null0(), arbeit: null0(), lager: null0(), haende: 0,
            haendeMax: Math.max(0, haendeMax | 0), erz: 0, eisen: 0, barren: 0, werkzeug: 0,
            kohleJeErz: kohleJeErz, kohleKg: kohle, kohle0: kohle, kohle: 0, reisen: 0, reise: null0(), imOfen: null0(), kalt: 0,
            // (kunst#2) DIE HAND IM STÜCK: je Ofen das Können des Schmieds jedes Werkzeugs im Lager (der Reihe nach), und das der
            // Werkzeuge in den Händen (der Reihe der Ausgabe) — die Güte liest es (schmiede `gueteAnteil(…, hand)`)
            stueck: oefen.map(function () {
                return [];
            }),
            hand: [],
        };
    }
    // die Hand des Schmieds am Ofen i zur Stunde des Stücks (`bestandHalter` trägt sie, der Wirt bindet sie): ohne Können bricht es laut
    function _stueckHand(O, i) {
        var k = +O.koennen;
        if (!(k >= 0) || !isFinite(k)) throw new Error("STOFFSTROM: der Ofen " + i + " trägt keine Hand (koennen " + O.koennen + ")");
        return k;
    }
    // DIE OFENREISEN EINES OFENS über `w` Stunden seiner Arbeit (der Schritt des Rasters): beginnt keine Reise, steht er kalt
    function _ofenreisen(K, i, w, G) {
        var t = w;
        while (t > 1e-12) {
            if (!(K.reise[i] > 1e-12)) {
                // die Ladung: so viel Erz, wie die Halde trägt und die Kohle des Stapels brennt — ohne Kohle keine Reise
                var e = Math.min(K.haldeKg, G.esseKgJeStunde * G.reiseH, K.kohleKg / K.kohleJeErz);
                if (!(e > 1e-9)) {
                    K.kalt += t;
                    return;
                }
                var k = e * K.kohleJeErz;
                K.haldeKg = Math.max(0, K.haldeKg - e);
                K.kohleKg = Math.max(0, K.kohleKg - k);
                K.erz += e;
                K.kohle += k;
                K.imOfen[i] = e;
                K.reise[i] = e / G.esseKgJeStunde;
            }
            var s = Math.min(t, K.reise[i]);
            K.reise[i] -= s;
            t -= s;
            if (K.reise[i] <= 1e-12) {
                var fe = K.imOfen[i] * K.ausbeute; // die Luppe der Reise (die Ausbeute des Stoff-Gesetzes)
                K.reise[i] = 0;
                K.imOfen[i] = 0;
                K.luppe[i] += fe;
                K.eisen += fe;
                K.reisen++;
            }
        }
    }
    // endet ein Fenster der Arbeit (`fenster`, Stunden des Tags) in (t0, t1]? — die Stunde, zu der die Schmiede ihre Werkzeuge gibt
    function _fensterEnde(fenster, t0, t1) {
        for (var d = Math.floor(t0 / 24); d <= Math.floor(t1 / 24); d++)
            for (var k = 0; k < fenster.length; k++) {
                var e = d * 24 + fenster[k][1];
                if (e > t0 && e <= t1) return true;
            }
        return false;
    }
    // DER LAUF BIS ZUR STUNDE h: je Schritt des Rasters und je Ofen (in ihrer Folge) die Esse, der Barren, der Schmied, die Gabe.
    // Liefert die Zahl der gegangenen Schritte.
    function stoffstromFassen(K, h) {
        var G = BESTAND_GESETZ.stoffstrom,
            d = G.schrittH,
            bis = Math.floor(h / d) * d,
            n = 0;
        while (K.h + d <= bis + 1e-9) {
            var t0 = K.h,
                t1 = t0 + d;
            for (var i = 0; i < K.oefen.length; i++) {
                var O = K.oefen[i],
                    w = bestandStunden(O.fenster, t0, t1);
                if (w > 0) {
                    _ofenreisen(K, i, w, G);
                    while (K.luppe[i] >= G.barrenKg - 1e-9 && bestandGib(O, O.ware, 1, t1) === 1) {
                        K.luppe[i] -= G.barrenKg;
                        K.barren++;
                    }
                    K.arbeit[i] += w;
                    while (K.arbeit[i] >= G.werkzeugStunden - 1e-9) {
                        if (K.anbruch[i] < K.werkzeugKg - 1e-9) {
                            if (bestandNimm(O, O.ware, 1, t1) !== 1) {
                                K.arbeit[i] = G.werkzeugStunden; // kein Eisen im Ofen: der Schmied wartet am Amboss
                                break;
                            }
                            K.anbruch[i] += G.barrenKg;
                        }
                        K.anbruch[i] -= K.werkzeugKg;
                        K.stueck[i].push(_stueckHand(O, i));
                        K.lager[i]++;
                        K.werkzeug++;
                        K.arbeit[i] -= G.werkzeugStunden;
                    }
                }
                if (K.lager[i] > 0 && K.haende < K.haendeMax && _fensterEnde(O.fenster, t0, t1)) {
                    var g = Math.min(K.lager[i], K.haendeMax - K.haende);
                    K.haende += g;
                    K.lager[i] -= g;
                    Array.prototype.push.apply(K.hand, K.stueck[i].splice(0, g));
                }
            }
            K.h = t1;
            n++;
        }
        return n;
    }
    // DIE FORM DER HALDE: `kg` Erz der Dichte `rho` (kg/m³, die Zeile des Stoff-Gesetzes) als Schüttkegel — Volumen kg / (rho ·
    // (1 − poren)), Höhe r · tan(Schüttwinkel). Liefert { r, h } in Metern (0 bei leerer Halde).
    function stoffstromHaldeForm(kg, rho) {
        var F = BESTAND_GESETZ.stoffstrom.halde,
            t = Math.tan((F.boeschungGrad * Math.PI) / 180);
        if (!(rho > 0)) throw new Error("STOFFSTROM: die Halde braucht die Dichte ihres Erzes");
        if (!(kg > 0)) return { r: 0, h: 0 };
        var V = kg / (rho * (1 - F.poren)),
            r = Math.cbrt((3 * V) / (Math.PI * t));
        return { r: r, h: r * t };
    }
    // DIE ORTE DER SUCHE NACH DEM ERZ (`lager`): Ringe um (ox, oz) von innen nach außen, je Ring `je` Punkte ab einem Winkel aus dem
    // Samen — der Wirt nimmt den ersten, an dem seine Geologie das Erz trägt (anstehender Fels)
    function stoffstromOrte(ox, oz, same) {
        var L = BESTAND_GESETZ.stoffstrom.lager,
            a0 = _tagZahl(same, "erz") * 2 * Math.PI,
            aus = [];
        for (var r = L.vonM; r <= L.bisM + 1e-9; r += L.ringM)
            for (var j = 0; j < L.je; j++) {
                var a = a0 + (j * 2 * Math.PI) / L.je + (r / L.ringM) * 0.5;
                aus.push({ x: ox + r * Math.cos(a), z: oz + r * Math.sin(a), r: r });
            }
        return aus;
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  DER EINE BEWEGUNGS-TAKT DES LEIBS (w4-koerper-park, rein additiv) — Labor = Welt: der Ninja-Park des Körperstudios
    //  IST der Spielplatz der Welt. Welt (stamm `_loopPlayerMovement` · `_stepCharacter` · `_gaitTick` · `_animateHumanoidRig`)
    //  und Labor (worlds/koerperstudio, der Spiel-Modus) rufen DIESELBEN Funktionen in derselben Folge je festem Sim-Schritt:
    //    leibPlan     die Eingabe wird Geschwindigkeit — Rutsch, Antrieb und Bremse (fx.bewegung.luft), Sprung-Fenster und
    //                 Boden-Sprung (fx.bewegung.sprung, die Kraft der Beine LEIB.sprung), Wand- und Doppelsprung, Klettern an
    //                 der Wand (fx.bewegung.parkour) und die VERBEN AN DEN GERÄTEN (VERB_GESETZ, das Angebot der Werke des
    //                 Fachwerks: Schaukeln, Rutschen, Klettern, Hangeln, Balancieren, Wippen);
    //    leibImpuls · leibFall · leibLandung   die Vertikale des Kapsel-Schritts und die Erdung nach dem Kontakt des Wirts;
    //    leibGangTakt · leibRigPose            die Phase des EINEN Gang-Gesetzes (tetrapoda gangSchritt) und die Pose der Glieder;
    //    leibVerbPose                          die Pose je Verb und Phase über den EINEN Löser `leibPose` (Hand am Griff-Anker,
    //                                          Fuß am Tritt-Anker, Zwei-Knochen-Kette je Glied).
    //  Der Wirt trägt nur, was seins ist: den Kontakt (Feld und Blocker der Welt, die Substanz der Werke im Labor), die Lage im
    //  Bild und die Seele (Tempo, Sprungkraft, Masse aus seiner Stat-Pipeline — im Labor `leibWerte` und `leibMasse` nach
    //  demselben Gesetz). Die Arcade-Zeile des Labors (NINJA_FEEL: Sprung 15,5 · Klettern 8,5 · Sprint 18 Lab-Einheiten/s
    //  unter der Bühnen-Schwere 44) und ihr Zwillings-Etikett NINJA_VIS fielen mit dieser Welle: das Labor springt, klettert
    //  und läuft, wie die Welt es tut. Jeder Leser ist fail-closed — ein fehlendes Feld bricht laut (`leibGesetz`).
    // ═══════════════════════════════════════════════════════════════════════
    // DIE VERBEN AN DEN GERÄTEN — die Zahlen der Physik je Verb (SI). Das Gerät trägt sein Angebot als Daten (fachwerk WERKE
    // `angebot`: Verb, Griff- und Tritt-Anker, Pendel-Achse, Bahn), der Leib trägt das Gesetz:
    //   schaukeln   das Pendel des Leibs um die Achse der Schaukel: θ'' = −(g/L)·sin θ − daempf·θ' + pumpe·u·sgn θ', L die
    //               Strecke Achse → Schwerpunkt des Sitzenden (die Kette bis zum Sitz minus sitzSchwerpunktM), die Periode
    //               klein ausgelenkt 2π√(L/g); maxRad hält die Kette straff (jenseits fiele sie schlaff), der Absprung trägt
    //               die Bahn-Geschwindigkeit des Sitzes.
    //   rutschen    das Gleiten auf der Bahn: a = g·(sin α − reibung·cos α) je Abschnitt (Stoff auf Blech, Gleitreibung), nie
    //               rückwärts; am Ende der Auslauf in den freien Leib mit der Fahrt der Bahn.
    //   klettern    an Griff und Tritt: der Leib steigt mit parkour.kletterV (die EINE Zahl der Wand), je Glied ein Anker im
    //               Stand, eines im Schwung (Kreuzgang: rechte Hand · linker Fuß · linke Hand · rechter Fuß), die Ausdauer
    //               zehrt wie an der Wand; reichM die Reichweite, in der ein Anker gegriffen wird; die Hand greift
    //               griffUeberM über der Schulter (der Arm streckt sich zum Griff und zieht gebeugt — nie der Griff vor der Brust).
    //   hangeln     am Holm: der Leib hängt unter dem Griff (Pendel um die Hand), jeder Griff-Wechsel ist eine halbe Pendel-
    //               Schwingung π√(L/g) (Brachiation), die Hand greift den nächsten Holm; quer am Reck um querM je Griff.
    //   balancieren auf dem Balken: das Tempo höchstens tempo (Tandem-Gang, Fuß vor Fuß auf der Linie), quer höchstens querMs;
    //               wer die halbe Breite plus fussM verlässt, fällt.
    //   wippen      der Hebel um die Achse: I·φ'' = −m·g·r·cos φ − daempf·φ' (der Sitzende auf seiner Seite), am Boden der Anschlag
    //               (stoss: der Rest der Fahrt nach dem Aufschlag), der Abstoß der Beine hebt um abstossMs.
    var VERB_GESETZ = Object.freeze({
        schaukeln: Object.freeze({ daempf: 0.06, pumpe: 0.55, maxRad: 1.05, sitzSchwerpunktM: 0.3, eintrittM: 0.55 }),
        rutschen: Object.freeze({ reibung: 0.35, eintrittM: 0.5 }),
        klettern: Object.freeze({ reichM: 0.75, schwungSec: 0.26, abstandM: 0.32, griffUeberM: 0.5, reichAnteil: 0.95, seiteM: 0.25, hoeherM: 0.05, ausstiegM: 0.25, ueberHandM: 0.1, griffBeuge: 75 }),
        hangeln: Object.freeze({ reichM: 0.3, querM: 0.18, spreizM: 0.2 }),
        balancieren: Object.freeze({ tempo: 0.5, querMs: 0.15, fussM: 0.05 }),
        wippen: Object.freeze({ daempf: 0.8, stoss: 0.15, abstossMs: 1.6, balkenKg: 45, eintrittM: 0.6 }),
    });
    // die Pflicht-Felder je Block (ein fehlendes ist laut — kein stiller Rückfall auf ein Literal)
    var LEIB_PFLICHT = {
        luft: ["kAcc", "kAccLuft", "kBrake", "kBrakeLuft"],
        sprung: ["coyoteSec", "bufferSec"],
        hang: ["maxSlopeY", "malus"],
        parkour: ["doppelspruenge", "doppelsprungMul", "wandsprungMul", "wandAbstoss", "kletterV", "kletterAusdauerProS", "kontaktFrischeSec", "slideTempoMul", "slideDauerSec", "slideMinTempo"],
        slidePose: ["lehne", "beinVor", "knieKnick", "armStuetz", "armFrei", "kopf"],
        gang: ["schrittBasis", "schrittFroude", "tastgrad", "tastgradLauf", "laufFroude", "maxWinkel", "hub", "hubLauf", "hubForm", "beckenHub", "rollWinkel", "fersenAb", "ballen", "knoechel", "ferse", "fersenWinkel", "fersenFlach", "schwungTangente", "schwungWechsel", "schwungSpitze"],
    };
    var _leibGesetzMemo = null;
    function leibGesetz() {
        if (_leibGesetzMemo) return _leibGesetzMemo;
        var B = PRESETS.mensch.fx.bewegung,
            P = B && B.parkour;
        var block = function (name) {
            return name === "slidePose" ? P && P.slidePose : B && B[name];
        };
        for (var name in LEIB_PFLICHT) {
            var g = block(name);
            if (!g) throw new Error("KERN-PFLICHT verletzt: koerper fx.bewegung." + name + " fehlt (leibGesetz)");
            for (var i = 0; i < LEIB_PFLICHT[name].length; i++)
                if (!isFinite(g[LEIB_PFLICHT[name][i]])) throw new Error("KERN-PFLICHT verletzt: koerper fx.bewegung." + name + "." + LEIB_PFLICHT[name][i] + " ist keine Zahl (leibGesetz)");
        }
        _leibGesetzMemo = { luft: B.luft, sprung: B.sprung, hang: B.hang, parkour: P, slidePose: P.slidePose, gang: B.gang, verben: VERB_GESETZ };
        return _leibGesetzMemo;
    }
    // DIE GELENK-EINHEIT IN METERN: der Guss misst in Gelenk-Einheiten (labProportionen H = 6 ist die Höhe), die Welt in Metern —
    // 8 Kopf-Einheiten LEIB.kopfM sind die Höhe des Menschen der START_PARAMS (Wirt: der Wrap `_buildHumanoidRig`, PLAYER_KH)
    function leibMassstab() {
        return (8 * LEIB.kopfM) / labProportionen().H;
    }
    // DIE MASSE DES LEIBS (kg): das gemessene Volumen des Gusses (`leibV`, Gelenk-Einheiten³, Beipack des Ofens) mal die Skala
    // der Wurzel (die Dials) mal der Maßstab³ mal der Dichte (LEIB.dichteKgM3) — dieselbe Zahl, die der Wirt aus der Haut des
    // getragenen Leibs liest (`_leibMasse`, gate:fahr-leben labMensch)
    function leibMasse(sk) {
        var w = null;
        for (var i = 0; i < sk.joints.length; i++) if (sk.joints[i].name === sk.root) w = sk.joints[i].scale;
        if (!(sk.leibV > 0) || !w) throw new Error("KERN-PFLICHT verletzt: der Guss trägt kein Volumen oder keine Wurzel (leibMasse)");
        return sk.leibV * w[0] * w[1] * w[2] * leibMassstab() ** 3 * LEIB.dichteKgM3;
    }
    // DIE GRÖSSE DES MENSCHEN aus seinen Dials (die Stats des Leibs wachsen mit ihr: die Lebenskraft mit √, Tempo und Sprung
    // fallen mit 1/√) — der Wirt liest sie für die eingebaute Seele (`computePlayerStats`)
    function leibGroesse(dials) {
        var s = dials || {};
        if (!isFinite(s.height) || !isFinite(s.mass) || !isFinite(s.tone)) throw new Error("KERN-PFLICHT verletzt: leibGroesse ohne height/mass/tone");
        return s.height * s.height * (1 + 0.25 * (s.mass - 0.35)) * (1 + 0.1 * (s.tone - 0.5));
    }
    // DIE WERTE DES MENSCHEN im Labor (die Seele des Labors ist der Mensch ohne Gerät, Boost und Wunde): die Basis des Gesetzes
    // (fx.bewegung speed · jumpPower — der Mensch der Welt sättigt seine Tags: dichte 1, magieleitung 0) mal der Größe, mit dem
    // Boden des Tempos (2/7 der Basis) wie der Wirt (`_applySizeMultipliersToStats`); der Sprint mal sprintMul.
    function leibWerte(dials) {
        var B = PRESETS.mensch.fx.bewegung;
        var sizeHpMul = Math.sqrt(leibGroesse(dials)),
            sizeSpeedMul = 1 / sizeHpMul;
        var speed = Math.max((2 / 7) * B.speed.base, (B.speed.base + 0 * B.speed.leicht + 0 * B.speed.mag) * sizeSpeedMul);
        return { speed: speed, sprintSpeed: speed * B.sprintMul, jumpPower: (B.jumpPower.base + 0 * B.jumpPower.leicht + 0 * B.jumpPower.mag) * sizeSpeedMul };
    }
    // ── nerv-bewegung · nerv-schwung (Meisterkarte 2 mensch.sport.koerper S1) — DIE VERB-TAFEL DES LEIBS: fünf Verben des Leibs,
    //    sechs am Gerät (geraet; ihre Zahlen: VERB_GESETZ); ihre Zahl ist das Soll der Station k2-mensch-sport (11 Verben im Spiel).
    //    `froude` des Gehens ist das Tempo, das der Mensch wählt: Fr = v²/(g·L) ≈ 0,25 (Alexander 1989, Physiol Rev 69:1199;
    //    Leurs 2011, J Exp Biol 214 — Fr ≈ 0,25 über verschiedene Bein-Geometrien).
    //    `schwung` des Gehens und des Sprints sind die zwei Enden der EINEN Kurve der Gang-Pose auf der Froude-Achse (`leibSchwung`,
    //    gelesen von `leibRigPose` — dieselbe Funktion setzt den Spieler, jeden Bewohner und das Körper-Studio); der Sprint steht an
    //    der Froude-Zahl seines Tempos (`leibVerben`), das Laufen dazwischen:
    //      knie      die Spitze der Knie-Beugung im Schwung (rad): Gehen 60°, Sprint 126° — die Ferse zum Gesäß (Perry 1992;
    //                Novacheck 1998, Gait Posture 7:77: Laufen 3–4 m/s 90–110°, Sprint ≥ 120°)
    //      knieAufsatz  die Beugung des Knies beim Aufsetzen (rad): Gehen 5°, Sprint 26° im Gesetz — die Welt trägt
    //                mit dem Stand-Lock des Wirts mehr, 31,6° (nerv-schwung, Messort Null-Welt) (Novacheck 1998: 30–40°, nie durchgestreckt); ohne Lock ist der
    //                Aufsatz der gestreckteste Punkt des Stands, das Soll des Labors (VERB_SOLL laufen knieMin ≤ 30°) hält ihn darunter
    //      aufsatz   der Winkel des Fußes beim Aufsetzen (rad, tetrapoda `gangAufsatz`): Gehen −20° die Ferse (die Zehen gehoben,
    //                Perry 1992), Sprint +11° der Vorfuß (Novacheck 1998; Lieberman 2010, Nature 463:531 — Laufen ≈ 0, Mittelfuß)
    //      rumpf     die Neigung des Rumpfs nach vorn (rad): Gehen 3°, Sprint 9° (Novacheck 1998: 2–5° / 5–10°)
    //      arm       der Ausschlag der Schulter im Gegentakt (± rad, gegen den Fußweg der Beine): Gehen ± 17°, Sprint ± 38° — der Schwung
    //                am Oberarm 20–30° / 60–90° (Hinrichs 1990, Mann & Herman 1985; der Fußweg erreicht seine Enden nicht ganz)
    //      ellbogen  die Beugung des Ellbogens (rad): Gehen 17° fast gestreckt, Sprint 89° (Hinrichs 1990)
    //    Bis nerv-schwung trug jede Zeile Ziele in Worten und eine Kontakt-Folge — 11 von 11 Zeilen beschrieben, 0 steuerten. Sie
    //    fielen: die Kontakt-Folge des Gangs IST der Tastgrad des Gang-Gesetzes (Gehen 0,6: Doppel-Stand; Sprint 0,20: Flug), die
    //    der Geräte ihr Verb (VERB_GESETZ, `leibVerbPose`). Linse: gate:koerper-kern V7 · S1–S4. ──
    var ELLBOGEN_HUB = 0.3;
    var VERB_TAFEL = Object.freeze({
        gehen: Object.freeze({ froude: 0.25, schwung: Object.freeze({ knie: 1.05, knieAufsatz: 0.09, aufsatz: -0.35, rumpf: 0.05, arm: 0.3, ellbogen: 0.3 }) }),
        sprint: Object.freeze({ schwung: Object.freeze({ knie: 2.2, knieAufsatz: 0.46, aufsatz: 0.2, rumpf: 0.16, arm: 0.66, ellbogen: 1.55 }) }),
        sprung: Object.freeze({}),
        wand: Object.freeze({}),
        schwimmen: Object.freeze({}),
        schaukeln: Object.freeze({ geraet: true }),
        rutschen: Object.freeze({ geraet: true }),
        klettern: Object.freeze({ geraet: true }),
        hangeln: Object.freeze({ geraet: true }),
        balancieren: Object.freeze({ geraet: true }),
        wippen: Object.freeze({ geraet: true }),
    });
    // DIE VERBEN AUS DER GESTALT (nerv-bewegung, mensch.sport.koerper S1) — der Leib der START_PARAMS (der Mensch der Welt, an dem
    // die Stats des Wirts ihre Basis nehmen: `fx.bewegung` liest diese Funktion): L die Länge seines Beins (Ober- und
    // Unterschenkel des Gusses in Metern, dasselbe Maß wie der Rig `_gaitBeinMass`), Φ die Kraft seiner Beine über seinem Gewicht
    // (LEIB.kraft × `leibKoennen` kraft), g = LEIB.sprung.refG.
    //   gehen   = √(froude · g · L) · lauf — das gewählte Tempo bei Fr 0,25, mal dem Können (dieselbe Ähnlichkeit wie der Bewohner).
    //   sprint  = das Tempo, an dem der Lauf der Gang-Zeile die Kraft der Beine braucht: je Schritt trägt der Stand das Gewicht
    //             über die ganze Schritt-Zeit, Φ = 1 / (2·Tastgrad) (Weyand 2000); im Lauf ist der Tastgrad der Fußweg
    //             2·L·tan(maxWinkel) über den Schritt L·(schrittBasis + schrittFroude·v̂) (tetrapoda `gangSchritt`), also
    //             v̂ = (4·tan(maxWinkel)·Φ − schrittBasis) / schrittFroude. Der Sprint gleitet nie: er IST ein Punkt des Gangs.
    //   sprung  = h = abdruckM · (Φ − 1) (Samozino 2008), das Abdruck-Tempo √(2·g·h) ist die Sprungkraft der Seele.
    // Die Größe der Dials skaliert danach im Wirt mit 1/√Größe (`_applySizeMultipliersToStats`) — gegen die Froude-Ähnlichkeit;
    // das steht offen (nerv-bewegung, cloud-post). Linse: gate:koerper-kern VERBEN.
    // DER TANGENS OHNE TRANSZENDENTE (Daten-Vertrag v7): `fx.bewegung` trägt die Werte von `leibVerben` im kanonischen JSON der
    // Daten — Math.tan ist die Klasse, die je Plattform im letzten Bit runden darf, der Satz v7 ruft keine (Plattform-Probe:
    // „ruft jetzt tan 1"). Lamberts Kettenbruch tan x = x / (1 − x² / (3 − x² / (5 − …))) rechnet nur mit − · ÷, IEEE-754 rundet
    // jede davon exakt: dieselben Bits auf jeder Plattform. Zwölf Glieder tragen |x| ≤ 0,8 auf 1 ULP (an maxWinkel 0,47 die Bits
    // von Math.tan); den Gang zur Laufzeit rechnet tetrapoda `gangSchritt`, gate:koerper-kern V5 bindet beide (2·Tastgrad·Φ = 1).
    function tanKette(x) {
        if (!(Math.abs(x) <= 0.8)) throw new Error("KERN-PFLICHT verletzt: tanKette außerhalb |x| ≤ 0,8 (" + x + ")");
        var x2 = x * x,
            d = 25;
        for (var k = 12; k >= 1; k--) d = 2 * k - 1 - x2 / d;
        return x / d;
    }
    // DER SPRINT AUS DER KRAFT (EINE Rechnung für den Leib des Spielers, `leibVerben`, und den Läufer des Spiels, `spielLeib`): das
    // Froude-Tempo v̂ an der Kraft Φ der Beine — und ob es im Lauf liegt (der Tastgrad unter tastgradLauf, die Froude-Zahl über dem
    // Wechsel); außerhalb gilt die Formel nicht
    function leibSprintHoch(phi) {
        var G = leibGesetz().gang;
        return (4 * tanKette(G.maxWinkel) * phi - G.schrittBasis) / G.schrittFroude;
    }
    function leibImLauf(phi, vh) {
        var G = leibGesetz().gang;
        return phi > 1 && 1 / (2 * phi) < G.tastgradLauf && vh * vh >= 1.3 * G.laufFroude;
    }
    var _leibVerbenMemo = null;
    function leibVerben() {
        if (_leibVerbenMemo) return _leibVerbenMemo;
        var P = labProportionen(START_PARAMS),
            beinM = (P.thighLen + P.calfLen) * leibMassstab(),
            K = leibKoennen(START_PARAMS),
            g = LEIB.sprung.refG,
            phi = LEIB.kraft * K.kraft,
            einheit = Math.sqrt(g * beinM);
        var vh = leibSprintHoch(phi);
        // der Sprint liegt im Lauf (der Tastgrad unter tastgradLauf, die Froude-Zahl über dem Wechsel) — sonst gilt die Formel nicht
        if (!(beinM > 0) || !leibImLauf(phi, vh))
            throw new Error("KERN-PFLICHT verletzt: leibVerben außerhalb des Laufs (Bein " + beinM + " m, Φ " + phi + ", v̂ " + vh + ")");
        var hoehe = LEIB.sprung.abdruckM * (phi - 1);
        _leibVerbenMemo = Object.freeze({
            beinM: beinM,
            kraft: phi,
            gehen: leibGehen(beinM) * K.lauf,
            sprint: vh * einheit,
            hoehe: hoehe,
            abdruck: Math.sqrt(2 * g * hoehe),
        });
        return _leibVerbenMemo;
    }
    // DAS TEMPO DES GEHENS an der Länge L (m) eines Beins: √(froude · g · L) — der Mensch geht bei Fr 0,25 (VERB_TAFEL.gehen), mal
    // seinem Können (`leibKoennen` lauf) beim Leser. Leser: `leibVerben` (der Spieler) und der Bewohner (`_bewohnerLeibAn`,
    // nerv-schwung): bis hier ging der Bewohner an einem Zwilling (tetrapoda tempoEinheit × TAGES_GESETZ.gang = v̂ 0,34 × 1,3,
    // Fr 0,195), der Spieler an Fr 0,25 — derselbe Leib ging zweierlei.
    function leibGehen(L) {
        return Math.sqrt(VERB_TAFEL.gehen.froude * LEIB.sprung.refG * L);
    }
    // DIE GANG-POSE AUF DER FROUDE-ACHSE (nerv-schwung, mensch.sport.koerper S1): Gehen, Laufen und Sprint sind drei Punkte EINER
    // Kurve. Zwischen dem Schwung des Gehens und dem des Sprints (VERB_TAFEL) liegt der Anteil
    //   f = lauf · (wechsel + (1 − wechsel) · (√Fr − √Fr_lauf) / (√Fr_sprint − √Fr_lauf))
    // lauf = das Gewicht des Wechsels Gehen → Laufen aus dem Gang-Gesetz (tetrapoda gangSchritt, um Fr 0,5: Alexander 1989), wechsel
    // der Anteil, den der Wechsel selbst trägt (gang.schwungWechsel), danach linear im Tempo bis zum Sprint an der Froude-Zahl des
    // Sprints des Leibs (`leibVerben`); darunter steht der Schwung des Gehens, darüber der des Sprints. fr und lauf liest der Gang-Takt
    // aus dem Schritt (`leibGangTakt`). Zurück kommen knie · knieAufsatz · aufsatz · rumpf · arm · ellbogen (VERB_TAFEL) und f — in `aus`, wenn
    // gegeben (der Leser hält sein Objekt; je Bild und Leib keine neue Zuteilung). Leser: `leibRigPose`.
    var SCHWUNG_FELDER = ["knie", "knieAufsatz", "aufsatz", "rumpf", "arm", "ellbogen"];
    var _schwungMemo = null;
    function leibSchwung(fr, lauf, aus) {
        var M = _schwungMemo;
        if (!M) {
            var V = leibVerben(),
                G = leibGesetz().gang,
                A = VERB_TAFEL.gehen.schwung,
                B = VERB_TAFEL.sprint.schwung;
            for (var i = 0; i < SCHWUNG_FELDER.length; i++)
                if (!A || !B || !isFinite(A[SCHWUNG_FELDER[i]]) || !isFinite(B[SCHWUNG_FELDER[i]]))
                    throw new Error("KERN-PFLICHT verletzt: VERB_TAFEL gehen/sprint ohne schwung." + SCHWUNG_FELDER[i] + " (leibSchwung)");
            var v0 = Math.sqrt(G.laufFroude),
                vS = V.sprint / Math.sqrt(LEIB.sprung.refG * V.beinM);
            if (!(vS > v0) || !(G.schwungWechsel >= 0 && G.schwungWechsel <= 1))
                throw new Error("KERN-PFLICHT verletzt: der Sprint liegt nicht über dem Wechsel (leibSchwung, v̂ " + vS + ")");
            M = _schwungMemo = { A: A, B: B, v0: v0, vS: vS, wechsel: G.schwungWechsel };
        }
        var o = aus || {},
            vh = Math.sqrt(fr > 0 ? fr : 0),
            l = lauf > 0 ? (lauf < 1 ? lauf : 1) : 0,
            lin = Math.max(0, Math.min(1, (vh - M.v0) / (M.vS - M.v0))),
            f = l * (M.wechsel + (1 - M.wechsel) * lin);
        for (var k = 0; k < SCHWUNG_FELDER.length; k++) {
            var n = SCHWUNG_FELDER[k];
            o[n] = M.A[n] + (M.B[n] - M.A[n]) * f;
        }
        o.f = f;
        return o;
    }
    // DER BEZUGS-LEIB DES GANGS (eine-huelle, additiv): der erwachsene Median der Bevölkerung mit 30 Jahren — die Mitte der
    // Achsen, die das Genom rollt (Geschlecht, Gewicht, Muskel-Ton je 0,5), im Alter 30 J (der Regler `age` des ALTER_GESETZ, `alterRegler`), in der
    // Höhe des Kanons (sie kürzt sich gegen die Froude-Einheit des Gangs). An ihm ist `kraft` 1: der mittlere Dreißigjährige
    // geht das Tempo des Kanons. Bis hier war der Bezug START_PARAMS — ein Mann von 27 J mit Gewicht 0,35: die Stadt lief im
    // Median 0,87 des Kanons (vom Abstand trug das Geschlecht 44 %, das Alter 35 %, das Gewicht 12 %, Muskel-Ton und Höhe je
    // 5 %), der mittlere Dreißigjährige 0,908. Die Streuung bleibt: das Verhältnis zweier Menschen ist dasselbe. Linse:
    // gate:koerper-kern K1 (am Bezug exakt 1) · K5 (der Median der Dreißigjährigen über die Achsen des Genoms 1 ± 0,01).
    var KOENNEN_BEZUG = Object.freeze({ age: alterRegler(30), gender: 0.5, mass: 0.5, tone: 0.5 });
    var _koennenBezugRoh = 0;
    // DAS KÖNNEN DES MENSCHEN aus seinem Leib (mensch-zahlen, rein additiv; Meisterkarte 2 mensch.sport.koennen S1): `kraft` = die
    // Kraft seiner Beine über seinem Gewicht, am Bezugs-Leib (KOENNEN_BEZUG) 1 — die Kraft wächst mit dem Querschnitt des Bein-Muskels
    // ((legM × Höhe)², `labMorph`: der Muskel-Ton, das Alter, das Geschlecht), das Gewicht mit Größe × Höhe (`leibGroesse`).
    // `lauf` = √kraft: bei gleicher Anstrengung hält die dynamische Ähnlichkeit v² ÷ (g × L) ∝ Kraft ÷ Gewicht — die
    // Froude-Einheit des Gangs (tetrapoda `tempoEinheit`) mal `lauf` ist sein Tempo; zwei gleich gebaute Menschen
    // verschiedener Höhe laufen gleich schnell (die Höhe kürzt sich gegen die Einheit). Leser: der Bewohner (der Wirt
    // `_bewohnerGenome` → das Tempo seines Gangs). Bis hier trug das Tempo nur die Länge des Beins: 100 Bewohner einer Stadt
    // liefen 100 m binnen ±1,5 % (Station k2-mensch-sport), der Greis so schnell wie der Athlet.
    function leibKoennen(dials) {
        var s = dials || {};
        if (!isFinite(s.age) || !isFinite(s.gender)) throw new Error("KERN-PFLICHT verletzt: leibKoennen ohne age/gender");
        var roh = function (d) {
            var m = labMorph(d).legM;
            return (m * m * d.height) / leibGroesse(d);
        };
        if (!_koennenBezugRoh) _koennenBezugRoh = roh(Object.assign({}, START_PARAMS, KOENNEN_BEZUG));
        var kraft = roh(s) / _koennenBezugRoh;
        return { kraft: kraft, lauf: Math.sqrt(kraft) };
    }
    // Der Leib-Zustand (die Felder, die das Gesetz liest und schreibt — dieselben Namen wie im Zustand des Wirts) mit dem
    // schmalen Geschwindigkeits-Speicher (`setValue` · `x()` · `y()` · `z()`, wie der Feld-Vektor des Wirts `_makeFieldVec`)
    function leibVec(x, y, z) {
        return {
            _x: x || 0,
            _y: y || 0,
            _z: z || 0,
            setValue: function (a, b, c) {
                this._x = a;
                this._y = b;
                this._z = c;
                return this;
            },
            x: function () {
                return this._x;
            },
            y: function () {
                return this._y;
            },
            z: function () {
                return this._z;
            },
        };
    }
    function leibZustand() {
        return {
            playerVel: leibVec(0, 0, 0),
            _fieldVy: 0,
            isInAir: false,
            isJumping: false,
            lastGroundedTime: -Infinity,
            _jumpPressedAt: -Infinity,
            _spaceWasDown: false,
            _cWasDown: false,
            _parkourSlide: null,
            _parkourKletter: 0,
            _airJumps: 0,
            _wandKontaktNx: 0,
            _wandKontaktNz: 0,
            _wandKontaktAt: null,
            onSteepSlope: false,
            _landImpactPending: 0,
            forward: { x: 0, y: 0, z: 1 },
            right: { x: 1, y: 0, z: 0 },
            moveDirection: { x: 0, y: 0, z: 0 },
            leibVerb: null,
            leibStoss: null,
        };
    }
    // DIE RICHTUNG DES SCHRITTS aus Blick und Tafel: vorwärts (sin yaw, 0, cos yaw), rechts (cos yaw, 0, −sin yaw) — die
    // arithmetische Richtung, player-anatomisch LINKS (quer + = links, A) —, die Absicht vorwärts·vor + rechts·quer
    function leibRichtung(L, yaw, vor, quer) {
        var f = L.forward,
            r = L.right,
            m = L.moveDirection;
        f.x = Math.sin(yaw);
        f.y = 0;
        f.z = Math.cos(yaw);
        r.x = Math.cos(yaw);
        r.y = 0;
        r.z = -Math.sin(yaw);
        m.x = 0;
        m.y = 0;
        m.z = 0;
        m.x += f.x * vor;
        m.y += f.y * vor;
        m.z += f.z * vor;
        m.x += r.x * quer;
        m.y += r.y * quer;
        m.z += r.z * quer;
        return m;
    }
    // DIE KRAFT DER BEINE (N): die Sprungkraft der Seele (das Abdruck-Tempo, das sie ihrem Leib unter refG gibt) als Kraft
    // nach LEIB.sprung an der Masse m des Leibs, dessen Beine es sind (kg; fehlt sie, ist das laut — kein Bezugs-Literal)
    function leibSprungKraft(jumpPower, m) {
        var G = LEIB.sprung;
        if (!(m > 0)) throw new Error("KERN-PFLICHT verletzt: leibSprungKraft ohne die Masse des Leibs (" + m + ")");
        return m * (G.refG + jumpPower ** 2 / (2 * G.abdruckM));
    }
    // DER ABDRUCK (m/s): ½ m v² = (F − m g) d — der schwerere Leib springt niedriger, die stärkeren Beine höher (F die Kraft der
    // Beine, `leibSprungKraft`; m die Masse des Leibs; g die Schwere der Welt)
    function leibAbdruck(F, m, g) {
        var a = F / m - g;
        return Math.sqrt(2 * LEIB.sprung.abdruckM * Math.max(0, a));
    }
    // DIE DECKEN-KLEMME: unter niedriger Decke (< 3,4 m Kopfraum) steigt der Sprung nur so hoch, wie Kopffreiheit da ist
    // (v = √(2·g·Steighöhe), Marge 0,35 m); unter 1,2 m/s kein Sprung (null)
    function leibSprungKlemme(jumpV, kopfraum, g) {
        if (kopfraum >= 3.4) return jumpV;
        var v = Math.min(jumpV, Math.sqrt(2 * g * Math.max(0, kopfraum - 0.35)));
        return v < 1.2 ? null : v;
    }
    // DER BODEN-SPRUNG: geerdet oder im Coyote-Fenster und nicht schon im Sprung; am Steilhang fragt der Wirt seine Seele
    // (`hangSprung`), der Abdruck kommt aus Kraft und Masse (`abdruck`), die Decke klemmt ihn (`kopfraum`)
    function leibSprung(L, K, t) {
        if (!L.playerVel) return false;
        var isGrounded = K.amBoden();
        var withinCoyoteTime = t - L.lastGroundedTime <= leibGesetz().sprung.coyoteSec;
        if ((isGrounded || withinCoyoteTime) && !L.isJumping) {
            if (L.onSteepSlope && !K.hangSprung()) return false;
            var jumpV = leibSprungKlemme(K.abdruck(), K.kopfraum(), K.g);
            if (jumpV === null) return false;
            var velocity = L.playerVel;
            L.playerVel.setValue(velocity.x(), jumpV, velocity.z());
            L.isJumping = true;
            L.isInAir = true;
            if (K.gesprungen) K.gesprungen(t);
            return true;
        }
        return false;
    }
    // DER LUFT-SPRUNG auf frischen Druck in der Luft: WANDSPRUNG zuerst (die Wand jünger als kontaktFrischeSec — Abdruck mal
    // wandsprungMul und der Abstoß längs der Normale, der Kontakt wird verbraucht), sonst DOPPELSPRUNG (doppelspruenge je
    // Luftphase, die Landung füllt auf)
    function leibLuftsprung(L, K, t) {
        var P = leibGesetz().parkour;
        if (K.wasser || !L.playerVel || K.ritt) return false;
        var frisch = P.kontaktFrischeSec;
        var wandFrisch = Number.isFinite(L._wandKontaktAt) && t - L._wandKontaktAt < frisch && Number.isFinite(L._wandKontaktNx);
        var mul = 0,
            abX = 0,
            abZ = 0;
        if (wandFrisch) {
            mul = P.wandsprungMul;
            var ab = P.wandAbstoss;
            abX = L._wandKontaktNx * ab;
            abZ = L._wandKontaktNz * ab;
            L._wandKontaktAt = -Infinity;
            L._wandSprungAt = t;
        } else if ((L._airJumps | 0) < (P.doppelspruenge | 0)) {
            mul = P.doppelsprungMul;
            L._airJumps = (L._airJumps | 0) + 1;
            L._doppelSprungAt = t;
        } else {
            return false;
        }
        var jumpV = leibSprungKlemme(K.abdruck() * mul, K.kopfraum(), K.g);
        if (jumpV === null) return false;
        var v = L.playerVel;
        L.playerVel.setValue(v.x() + abX, jumpV, v.z() + abZ);
        L.isJumping = true;
        L.isInAir = true;
        return true;
    }
    // DER PLAN DES SCHRITTS (je fester Sim-Schritt, vor dem Kontakt des Wirts). L: der Leib-Zustand; T: die Verb-Tafel (vor ·
    // quer · sprint · sprung · rutsch); K: der Wirt — tempo (Geh- bzw. Sprint-Tempo des Schritts, im Wasser mal speedMul, im
    // Sattel das des Gefährts), gehTempo (das Geh-Tempo, auf das der Rutsch ausklingt), hang (die Drossel am Steilhang), ritt
    // (das Profil des Gefährts oder null) mit rittKAcc · rittKBrake (seine Kurven oder null), reitet (der Leib sitzt auf),
    // fahr (der Fahr-Schritt des Gefährts oder null), wasser (der Leib schwimmt) und wasserKBrake, leben ({stamina}),
    // angebote und lage (die Geräte in Reichweite und der Fuß-Punkt, Welt-Rahmen), mass und masse (die Maße und die Masse des
    // Leibs), die Rückrufe amBoden · hangSprung · abdruck · kopfraum (· gesprungen) und g (die Schwere, positiv).
    // ── physik.K5 (rein additiv) — DER STOSS IM GANG: ein Impuls von außen (ein Stoß, ein Tier, ein Wagen) ist Geschwindigkeit,
    //    die der Gang NICHT erzeugt hat — der Antrieb (kAcc, 25 ms) zieht nur die eigene Geschwindigkeit des Gangs auf sein Ziel,
    //    den Rest d trägt der Schwerpunkt, bis die Balance ihn abbaut. Die Balance ist das lineare inverse Pendel (Kajita 2001)
    //    um den Druckpunkt p unter dem Fuß: e'' = ω²(e − p), ω = √(g/Bein), e der Weg des Schwerpunkts aus der Bahn des Gangs;
    //    der Capture-Point ξ = e + d/ω (Pratt 2006) ist der Ort, an dem ein Fuß den Leib fängt. Bis fussM neben dem Fuß fängt ihn
    //    der Knöchel (der Druckpunkt wandert im Fuß, kein Schritt); weiter draußen setzt der Leib nach reaktionS + schwungS
    //    (Reflex und schneller Schwung, Hof 2010) den Fuß der Stoß-Seite AN den Capture-Point (der Ausfallschritt, bis
    //    schrittBein × Bein vom Schwerpunkt — wer weiter fällt, setzt alle schrittS nach), das andere Bein schließt nach schrittS
    //    auf, und der Schwerpunkt kommt über dem neuen Fuß zur Ruhe (d → 0 mit der Rate ω): er geht auf der versetzten Bahn
    //    weiter. Doppelte Masse heißt halber Impuls-Sprung, halber Schritt. Erkannt wird der Stoß am Leib selbst: der Kontakt
    //    des Wirts hinterlegt in `leibLandung` die Geschwindigkeit, die er dem Schritt ließ (Wand, Hang, Strömung sind sein
    //    Gesetz), was sie bis zum nächsten Plan ändert, ist Stoß (ein Stoß IM Kontakt-Schritt meldet sich über
    //    `leibStossMerke`); ein Versetzen des Leibs (Spawn, Rettung, Halt) und jeder Plan nicht zu Fuß (Luft, Sattel, Wasser,
    //    Verb, Rutsch) tragen keinen. ──
    var LEIB_STOSS = Object.freeze({
        reaktionS: 0.15,
        schwungS: 0.15,
        schrittS: 0.3,
        fussM: 0.04,
        schrittBein: 0.6,
        ruheMs: 0.02,
        merkMs: 1e-6,
        versetztM: 0.5,
        hebKnieRad: 0.8,
    });
    // DER STOSS-ZUSTAND AM LEIB (die Felder, die ein Wirt mit dem Leib tauscht, wenn er einen fremden Schritt auf demselben
    // Zustand fährt — das Replay, der Geist des Lockstep): der Stoß, die Geschwindigkeit nach dem Kontakt, die Lage des letzten
    // Plans, der Plan zu Fuß, der gemeldete Stoß im Kontakt
    var LEIB_STOSS_FELDER = Object.freeze(["leibStoss", "_leibNach", "_stossLage", "_stossFrei", "_stossOffen"]);
    // ein Stoß, den der Wirt IM Kontakt-Schritt in die Geschwindigkeit schrieb (der Wagen, die Kiste, gegen die er prallt)
    function leibStossMerke(L, dvx, dvz) {
        var o = L._stossOffen || (L._stossOffen = [0, 0]);
        o[0] += dvx;
        o[1] += dvz;
    }
    // der Fuß i (0 = die Seite „1“, +x des Leibs) des Stoß-Zustands zur Zeit B.t: vom alten Ort zum gesetzten im Schwung
    function leibStossFuss(B, i) {
        var f = B.fuss[i],
            u = f[4] < 0 ? 1 : Math.max(0, Math.min(1, (B.t - f[4]) / LEIB_STOSS.schwungS));
        u = u * u * (3 - 2 * u);
        return [f[2] + (f[0] - f[2]) * u, f[3] + (f[1] - f[3]) * u, f[4] >= 0 && B.t - f[4] < LEIB_STOSS.schwungS ? (B.t - f[4]) / LEIB_STOSS.schwungS : -1];
    }
    function _stossSetze(B, i, x, z) {
        var j = leibStossFuss(B, i),
            f = B.fuss[i];
        f[2] = j[0];
        f[3] = j[1];
        f[0] = x;
        f[1] = z;
        f[4] = B.t;
        B.zuletzt = i;
        B.schritte++;
    }
    // DER STOSS AM LEIB LESEN (zu Beginn des Plans): die Abweichung der Geschwindigkeit von der, die der Kontakt dem letzten
    // Schritt ließ — nur, wenn der letzte Plan zu Fuß ging, der Kontakt eben lief (seine Uhr ein Schritt zurück) und der Leib
    // nicht versetzt wurde (der Weg seit dem letzten Plan ≤ Tempo × dt + versetztM). null: kein Stoß im Leib.
    function leibStossLesen(L, K, t, dt) {
        var S = LEIB_STOSS,
            v = L.playerVel,
            n = L._leibNach,
            vor = L._stossLage,
            lage = K.lage;
        // DER HALT: wer die Geschwindigkeit auf Ruhe setzt (die Rettung, das Aufschütten, der Ladestand, das Absteigen, eine Bühne,
        // die den Leib stellt), hält ihn an — er stößt nicht; die Kraft, die einen gehenden Leib genau auf 0 brächte, gibt es nicht.
        // Bis w6-physik-k5 las der Plan den Halt als Stoß gegen die Laufrichtung, der Leib fiel rückwärts und der nächste Gang
        // ging gebremst (Gamepad-Verben leib.K5 an z171: 0,431 statt 0,628 m/s bei 0,6 Auslenkung).
        var dx = 0,
            dz = 0,
            versetzt = !vor || !lage || (v.x() === 0 && v.z() === 0);
        if (!versetzt) {
            var weg = Math.hypot(lage[0] - vor[0], lage[2] - vor[1]);
            versetzt = weg > (n ? Math.hypot(n[0], n[1]) : 0) * dt + Math.hypot(v.x(), v.z()) * dt + S.versetztM;
        }
        if (!versetzt && n && L._stossFrei && t - n[2] >= -1e-9 && t - n[2] <= 1.5 * dt + 1e-9) {
            dx = v.x() - n[0];
            dz = v.z() - n[1];
        }
        if (L._stossOffen) L._stossOffen[0] = L._stossOffen[1] = 0;
        L._leibNach = null;
        L._stossLage = lage ? [lage[0], lage[2]] : null;
        if (versetzt) L.leibStoss = null;
        var B = L.leibStoss || null;
        if (Math.abs(dx) > S.merkMs || Math.abs(dz) > S.merkMs) {
            if (!B)
                B = L.leibStoss = {
                    d: [0, 0],
                    e: [0, 0],
                    p: [0, 0],
                    t: 0,
                    naechster: S.reaktionS + S.schwungS,
                    schritte: 0,
                    zuletzt: -1,
                    fuss: [
                        [0, 0, 0, 0, -1],
                        [0, 0, 0, 0, -1],
                    ],
                };
            B.d[0] += dx;
            B.d[1] += dz;
        }
        return B;
    }
    // DER SCHRITT DER BALANCE (dt): der Ausfallschritt an den Capture-Point, der Druckpunkt im Fuß, das Pendel; true = der Stoß
    // ist abgebaut (nach dem Moment des ersten Schritts ruht der Schwerpunkt über dem Fuß, beide Füße auf der neuen Bahn)
    function leibStossSchritt(L, B, K, dt) {
        var S = LEIB_STOSS,
            w = Math.sqrt(K.g / K.beinM),
            weit = S.schrittBein * K.beinM;
        B.t += dt;
        var xi = [B.e[0] + B.d[0] / w, B.e[1] + B.d[1] / w];
        if (B.t >= B.naechster) {
            var rx = xi[0] - B.p[0],
                rz = xi[1] - B.p[1];
            if (Math.hypot(rx, rz) > S.fussM) {
                // der Ausfallschritt: der Fuß der Seite, zu der der Leib fällt (zuerst), dann im Wechsel — an den Capture-Point,
                // höchstens schrittBein × Bein vom Schwerpunkt
                var cx = xi[0] - B.e[0],
                    cz = xi[1] - B.e[1],
                    cl = Math.hypot(cx, cz),
                    k = cl > weit ? weit / cl : 1;
                var i = B.zuletzt < 0 ? (rx * L.right.x + rz * L.right.z >= 0 ? 0 : 1) : 1 - B.zuletzt;
                B.p[0] = B.e[0] + cx * k;
                B.p[1] = B.e[1] + cz * k;
                _stossSetze(B, i, B.p[0], B.p[1]);
                B.naechster = B.t + S.schrittS;
            } else if (B.schritte % 2 === 1) {
                // das andere Bein schließt auf die neue Bahn auf
                _stossSetze(B, 1 - B.zuletzt, B.p[0], B.p[1]);
                B.naechster = B.t + S.schrittS;
            }
        }
        // der Druckpunkt: der Fuß (vor dem ersten Schritt der stehende an der Bahn), im Fuß bis fussM zum Capture-Point hin
        var qx = xi[0] - B.p[0],
            qz = xi[1] - B.p[1],
            ql = Math.hypot(qx, qz),
            kq = ql > S.fussM ? S.fussM / ql : 1;
        var px = B.p[0] + qx * kq,
            pz = B.p[1] + qz * kq;
        // DAS BEIN REICHT schrittBein × Bein: so weit vom Schwerpunkt setzt es den Fuß, so weit stützt er — außer Reichweite
        // trägt kein Fuß, der Schwerpunkt behält seine Fahrt, bis der nächste steht. Bis front-druckwelle schob der Fuß ohne
        // Grenze (ω²·(e − p)): ab 3,5 m/s Stoß wuchs die Fahrt ohne Ende (die Druckwelle eines Fasses in 1 m, 4,4 m/s: 282 m/s
        // nach 3,6 s, 326 m Weg — GTX 1050); jetzt gewinnt der Leib höchstens den Fall bis zur Reichweite (v² ≤ dv² +
        // ω²·(weit + fuss)²) und läuft den Stoß aus (4,4 m/s: 14 m in 5,2 s). Linse: gate:koerper-kern S8.
        if (Math.hypot(B.e[0] - B.p[0], B.e[1] - B.p[1]) <= weit) {
            B.d[0] += w * w * (B.e[0] - px) * dt;
            B.d[1] += w * w * (B.e[1] - pz) * dt;
        }
        B.e[0] += B.d[0] * dt;
        B.e[1] += B.d[1] * dt;
        // abgebaut erst nach dem Moment des ersten Schritts (bis dahin läuft der Stoß noch ein), dann ruhend über dem Fuß
        return B.t >= S.reaktionS + S.schwungS && Math.hypot(B.d[0], B.d[1]) < S.ruheMs && B.schritte % 2 === 0 && ql <= S.fussM;
    }
    // DIE POSE DES AUSFALLSCHRITTS (nach `leibRigPose`, vor der Fuß-IK des Wirts): jedes Bein rollt in der Hüfte quer zu seinem
    // Fuß (der Ort des Stoß-Zustands gegen den Schwerpunkt, quer zur Gier `gier`), die Sohle bleibt waagrecht; im Schwung hebt
    // das Knie den Fuß (hip.userData.stossSchwung: die Fuß-IK des Wirts lässt ihn los; stossRoll: der Roll). M = die Bein-Maße
    // (L, Meter).
    function leibStossPose(r, L, gier, M) {
        if (!r || !r.legL || !r.legR) return;
        var B = L && L.leibStoss,
            legs = [r.legL, r.legR],
            qx = Math.cos(gier),
            qz = -Math.sin(gier);
        for (var i = 0; i < 2; i++) {
            var leg = legs[i],
                th = 0,
                schwung = -1;
            if (B && M && M.L > 0) {
                var f = leibStossFuss(B, i),
                    q = (f[0] - B.e[0]) * qx + (f[1] - B.e[1]) * qz;
                th = Math.asin(Math.max(-0.6, Math.min(0.6, q / M.L)));
                schwung = f[2];
            }
            if (!leg.hip) continue;
            // am Gelenk (userData), nie am Bein-Objekt: dessen Schlüssel sind die Gelenke, die der Wirt je Pose zurücksetzt
            leg.hip.userData.stossRoll = th;
            leg.hip.userData.stossSchwung = schwung >= 0;
            if (th) leg.hip.rotation.z += th;
            if (th && leg.ankle) leg.ankle.rotation.z -= th;
            if (schwung >= 0 && leg.knee && leg.hip) {
                var heb = Math.sin(Math.PI * schwung) * LEIB_STOSS.hebKnieRad;
                leg.knee.rotation.x += heb;
                leg.hip.rotation.x -= heb / 2;
            }
        }
    }
    function leibPlan(L, T, K, t, dt) {
        var G = leibGesetz();
        // DER STOSS IM LEIB (physik.K5): was seit dem Kontakt von außen in die Geschwindigkeit kam
        var Bs = leibStossLesen(L, K, t, dt);
        L._stossFrei = false;
        // DIE VERBEN AN DEN GERÄTEN führen, solange eines trägt (das Gerät hält den Leib — kein freier Antrieb)
        if (leibVerbTakt(L, T, K, t, dt)) {
            L.leibStoss = null;
            return;
        }
        var parkG = !K.ritt && !K.wasser ? G.parkour : null;
        var slide = L._parkourSlide || null;
        if (slide && (t >= slide.bis || L.isInAir || !parkG)) {
            slide = L._parkourSlide = null;
        }
        if (parkG) {
            var cFresh = T.rutsch && !L._cWasDown;
            L._cWasDown = T.rutsch;
            if (!slide && cFresh && !L.isInAir) {
                var v0 = L.playerVel;
                var sp0 = Math.hypot(v0.x(), v0.z());
                if (sp0 > parkG.slideMinTempo) {
                    var dauer = parkG.slideDauerSec;
                    slide = L._parkourSlide = { bis: t + dauer, dauer: dauer, dx: v0.x() / sp0, dz: v0.z() / sp0, v0: sp0 * parkG.slideTempoMul };
                    L._landImpactPending = Math.max(L._landImpactPending || 0, 1.2);
                }
            }
        } else if (L._cWasDown) {
            L._cWasDown = false;
        }
        var md = L.moveDirection;
        // zu Fuß trägt die Balance den Stoß; in der Luft, im Sattel, im Wasser und im Rutsch bleibt er Fahrt des Leibs (die
        // Geschwindigkeit behält ihn), ein Leib ohne Beine (kein Bein-Maß) setzt keinen Fuß
        var zuFuss = !K.fahr && !slide && !L.isInAir && !K.ritt && !K.reitet && !K.wasser && K.beinM > 0 && K.g > 0;
        L._stossFrei = zuFuss;
        if (Bs && !zuFuss) Bs = L.leibStoss = null;
        if (Bs) L.playerVel.setValue(L.playerVel.x() - Bs.d[0], L.playerVel.y(), L.playerVel.z() - Bs.d[1]);
        if (K.fahr) {
            K.fahr();
        } else if (slide) {
            var rest = Math.max(0, (slide.bis - t) / Math.max(0.001, slide.dauer));
            var spZiel = K.gehTempo + Math.max(0, slide.v0 - K.gehTempo) * rest;
            var vSl = L.playerVel;
            L.playerVel.setValue(slide.dx * spZiel, vSl.y(), slide.dz * spZiel);
        } else if (Math.sqrt(md.x * md.x + md.y * md.y + md.z * md.z) > 0) {
            var laenge = Math.sqrt(md.x * md.x + md.y * md.y + md.z * md.z);
            var zug = Math.min(1, laenge);
            var inv = 1 / (laenge || 1);
            md.x *= inv;
            md.y *= inv;
            md.z *= inv;
            var v = L.playerVel;
            var LG = G.luft;
            var kAcc = K.rittKAcc !== null ? K.rittKAcc : L.isInAir ? LG.kAccLuft : LG.kAcc;
            var f = 1 - Math.exp(-kAcc * dt);
            var tx = md.x * K.tempo * K.hang * zug;
            var tz = md.z * K.tempo * K.hang * zug;
            L.playerVel.setValue(v.x() + (tx - v.x()) * f, v.y(), v.z() + (tz - v.z()) * f);
        } else if (!L.onSteepSlope) {
            var vb = L.playerVel;
            var LB = G.luft;
            var kBrake = K.rittKBrake !== null ? K.rittKBrake : K.wasser ? K.wasserKBrake : L.isInAir ? LB.kBrakeLuft : LB.kBrake;
            var fb = 1 - Math.exp(-kBrake * dt);
            L.playerVel.setValue(vb.x() * (1 - fb), vb.y(), vb.z() * (1 - fb));
        }
        // die Balance baut den Stoß ab; die Geschwindigkeit des Leibs ist die des Gangs plus der Rest des Stoßes
        if (Bs) {
            var ruht = leibStossSchritt(L, Bs, K, dt);
            L.playerVel.setValue(L.playerVel.x() + Bs.d[0], L.playerVel.y(), L.playerVel.z() + Bs.d[1]);
            if (ruht) L.leibStoss = null;
        }
        // DAS SPRUNG-FENSTER: ein Druck kurz VOR der Landung wird gemerkt (bufferSec) und feuert beim Aufsetzen; der Sprung
        // läuft durch den Boden-Sprung (Coyote, Steilhang, Decke) — in der Luft der frische Druck durch den Luft-Sprung
        var spaceFresh = T.sprung && !L._spaceWasDown;
        if (spaceFresh) L._jumpPressedAt = t;
        L._spaceWasDown = T.sprung;
        var buffered = t - (L._jumpPressedAt || -Infinity) <= G.sprung.bufferSec;
        if ((T.sprung || buffered) && !L.isJumping) {
            leibSprung(L, K, t);
            if (L.isJumping) L._jumpPressedAt = -Infinity;
        } else if (spaceFresh && L.isJumping) {
            if (leibLuftsprung(L, K, t)) L._jumpPressedAt = -Infinity;
        }
        // KLETTERN AN DER WAND: vor gegen die frische Wand (der Blick höchstens 45° neben ihrer Normalen) zehrt Ausdauer und
        // trägt den Leib mit kletterV; erschöpft, vor los oder die Wand weg — er fällt. Ein Gerät mit Griffen (die Kletterwand,
        // das Gerüst, die Leiter der Rutsche) nimmt den Leib in sein Verb (`leibVerbTakt`).
        var kletterV = 0;
        if (
            parkG &&
            T.vor > 0 &&
            !slide &&
            L.forward.x * L._wandKontaktNx + L.forward.z * L._wandKontaktNz < -Math.SQRT1_2 &&
            Number.isFinite(L._wandKontaktAt) &&
            t - L._wandKontaktAt < parkG.kontaktFrischeSec
        ) {
            var plK = K.leben;
            if (plK && plK.stamina > 0) {
                kletterV = parkG.kletterV;
                plK.stamina = Math.max(0, plK.stamina - parkG.kletterAusdauerProS * dt);
                L.isInAir = true;
            }
        }
        L._parkourKletter = kletterV;
    }
    // DER FRISCHE SPRUNG-IMPULS: schrieb der Plan einen Sprung in die Geschwindigkeit, übernimmt ihn die Vertikale des Schritts
    function leibImpuls(L) {
        var bvy = L.playerVel.y();
        if (bvy > L._fieldVy + 0.5) L._fieldVy = bvy;
        return L._fieldVy;
    }
    // DIE VERTIKALE an Land: der Griff des Kletterns ersetzt die Schwere, sonst fällt der Leib (gedeckelt −25 m/s gegen das
    // Tunneln); `schwere` ist die Schwere der Welt (negativ, m/s²)
    function leibFall(L, vy, schwere, dt) {
        if (L._parkourKletter > 0) return L._parkourKletter;
        vy += schwere * dt;
        if (vy < -25) vy = -25;
        return vy;
    }
    // DIE ERDUNG nach dem Kontakt: geerdet füllt die Landung die Luft-Sprünge auf und beendet den Sprung; in der Luft, wer nicht
    // schwimmt
    function leibLandung(L, amBoden, schwimmt, t) {
        // die Geschwindigkeit, die der Kontakt dem Schritt ließ (ohne den Stoß, den er selbst meldete) — der Plan liest an ihr
        // den Stoß von außen (`leibStossLesen`)
        var vN = L.playerVel,
            oN = L._stossOffen;
        if (vN) L._leibNach = [vN.x() - (oN ? oN[0] : 0), vN.z() - (oN ? oN[1] : 0), t];
        if (oN) oN[0] = oN[1] = 0;
        if (amBoden) {
            L.lastGroundedTime = t;
            L.isInAir = false;
            if (L._airJumps) L._airJumps = 0;
            L.isJumping = false;
        } else {
            L.isInAir = !schwimmt;
        }
    }

    // ── DIE VERBEN AN DEN GERÄTEN ──
    // Ein Angebot (der Wirt reicht es im Welt-Rahmen, Meter — fachwerk WERKE `angebot`, mit der Lage des Werks gedreht): {verb, id,
    // griff:[[x,y,z]…] (Punkt-Anker der Hand: Griff, Kette, Haltegriff), holme:[[[x,y,z],[x,y,z]]…] (Strecken-Anker der Hand: Sprosse,
    // Holm, Stange), tritt / sprossen (dasselbe für den Fuß), flaeche · normale · quer (die Kletter-Fläche: ein Punkt, die Normale
    // zum Kletternden, die halbe Breite), boden, oben (der Austritt), achse:{a, b} (die Pendel- bzw. Dreh-Achse), sitz, bahn,
    // breite, schiene, richtung, phiMax, zustand}. Der Leib trägt L.leibVerb = {verb, ang, phase, huefte (Welt, m), lage (der
    // Fuß-Punkt: dort stünde die Sohle), gier, …}; das Gerät führt — der Wirt setzt die Lage ohne Kontakt-Löser, solange `lage`
    // steht. Die Seite „1“ eines Gelenks (arm1, hip1 …) liegt +x im Rahmen des Leibs: blickt er längs (sin ψ, 0, cos ψ), zeigt
    // sie nach (cos ψ, 0, −sin ψ) — die arithmetische Rechte des Wirts, player-anatomisch links.
    function _v3(a) {
        return [a[0], a[1], a[2]];
    }
    function _sub(a, b) {
        return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    }
    function _add(a, b) {
        return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    }
    function _mul(a, s) {
        return [a[0] * s, a[1] * s, a[2] * s];
    }
    function _dot(a, b) {
        return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    }
    function _cross(a, b) {
        return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    }
    function _len(a) {
        return Math.sqrt(_dot(a, a));
    }
    function _norm(a) {
        var l = _len(a) || 1;
        return [a[0] / l, a[1] / l, a[2] / l];
    }
    function _mix(a, b, t) {
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    function _seite1(gier) {
        return [Math.cos(gier), 0, -Math.sin(gier)];
    }
    // der nächste Anker zu `ziel` unter Punkten und Strecken (die Strecke: ihr nächster Punkt); `aus(q)` schließt aus
    function _naechster(punkte, strecken, ziel, aus) {
        var best = null,
            bd = Infinity;
        var probe = function (q) {
            if (aus && aus(q)) return;
            var d = _len(_sub(q, ziel));
            if (d < bd) {
                bd = d;
                best = q;
            }
        };
        var i;
        if (punkte) for (i = 0; i < punkte.length; i++) probe(punkte[i]);
        if (strecken)
            for (i = 0; i < strecken.length; i++) {
                var A = strecken[i][0],
                    ab = _sub(strecken[i][1], A),
                    l2 = _dot(ab, ab);
                var u = l2 > 0 ? Math.max(0, Math.min(1, _dot(_sub(ziel, A), ab) / l2)) : 0;
                probe(_add(A, _mul(ab, u)));
            }
        return best ? _v3(best) : null;
    }
    // die Lage (der Fuß-Punkt der Kapsel) aus der Hüfte: eine Beinlänge unter ihr — nie unter dem Boden des Geräts (wer sitzt,
    // schaukelt oder wippt, trägt die Hüfte tiefer als eine Beinlänge; die Übergabe an den freien Leib beginnt auf dem Boden,
    // nie in ihm). Ein Angebot ohne Boden ist laut.
    function _lageAusHuefte(K, huefte, a) {
        if (!Number.isFinite(a.boden)) throw new Error("LEIB-TAKT: das Angebot " + a.id + " trägt keinen Boden");
        return [huefte[0], Math.max(huefte[1] - K.mass.huefteM, a.boden), huefte[2]];
    }
    function _merke(L, T) {
        L._cWasDown = T.rutsch;
        L._spaceWasDown = T.sprung;
    }
    // das Verb endet: der freie Leib übernimmt mit der Fahrt (vx, vy, vz) an der letzten Lage des Verbs
    function _verbEnde(L, vx, vy, vz, t) {
        var V = L.leibVerb;
        L._verbLage = V && V.lage ? _v3(V.lage) : null;
        L.leibVerb = null;
        L.playerVel.setValue(vx, vy, vz);
        L._fieldVy = vy;
        L.isInAir = true;
        L.isJumping = vy > 0;
        L._verbEndeAt = t;
    }
    function _angebotFuer(K, verb, pruef) {
        var A = K.angebote || [],
            best = null,
            bd = Infinity;
        for (var i = 0; i < A.length; i++) {
            if (A[i].verb !== verb) continue;
            var d = pruef(A[i]);
            if (d !== null && d < bd) {
                bd = d;
                best = A[i];
            }
        }
        return best;
    }
    // die Lage zur Kletter-Fläche: der Abstand vor ihrer Ebene (d, + auf der Seite des Kletternden) und die Höhe über ihrem Boden
    function _flaecheAbstand(a, p) {
        var n = [a.normale[0], 0, a.normale[1]],
            u = [-n[2], 0, n[0]];
        var d = _dot(_sub(p, a.flaeche), n),
            q = _dot(_sub(p, a.flaeche), u);
        if (d < -0.05 || Math.abs(q) > a.quer + 0.2) return null;
        return { d: d, y: p[1] - a.boden };
    }
    // die Lage zur Bahn eines Balkens (Strecke bahn[0] → bahn[1]): u ∈ [0, 1] längs, quer, die Höhe der Bahn, ihre Richtung
    function _bahnAbstand(bahn, p) {
        var a = bahn[0],
            b = bahn[bahn.length - 1];
        var ab = [b[0] - a[0], 0, b[2] - a[2]],
            l2 = ab[0] * ab[0] + ab[2] * ab[2];
        var u = ((p[0] - a[0]) * ab[0] + (p[2] - a[2]) * ab[2]) / (l2 || 1);
        var q = _mix(a, b, Math.max(0, Math.min(1, u)));
        return { u: u, quer: Math.hypot(p[0] - q[0], p[2] - q[2]), y: q[1], q: q, dir: _norm(ab) };
    }
    // DER TAKT DER VERBEN: der Eintritt (frei, nie im Sattel, Wasser oder Fahrt; 0,4 s nach einem Austritt nicht) und je Verb sein
    // Schritt. true: das Gerät führt den Leib in diesem Schritt (der freie Plan ruht).
    function leibVerbTakt(L, T, K, t, dt) {
        var V = L.leibVerb,
            VG = VERB_GESETZ;
        var frischC = T.rutsch && !L._cWasDown,
            frischS = T.sprung && !L._spaceWasDown;
        if (!V) {
            if (K.ritt || K.reitet || K.wasser || K.fahr || !K.angebote || !K.angebote.length) return false;
            if (t - (L._verbEndeAt || -Infinity) < 0.4) return false;
            var p = K.lage,
                fw = [L.forward.x, 0, L.forward.z],
                amBoden = !L.isInAir;
            if (frischC && amBoden) {
                // SITZEN: C am Sitz der Schaukel oder der Wippe, am Kopf der Rutsche
                var sitz = _angebotFuer(K, "schaukeln", function (a) {
                    var d = Math.hypot(p[0] - a.sitz[0], p[2] - a.sitz[2]);
                    return d < VG.schaukeln.eintrittM ? d : null;
                });
                if (sitz) {
                    L.leibVerb = { verb: "schaukeln", ang: sitz, phase: 0, seit: t };
                    return _schaukeln(L, T, K, t, dt, true);
                }
                var wip = _angebotFuer(K, "wippen", function (a) {
                    var d = Math.min(Math.hypot(p[0] - a.sitz[0][0], p[2] - a.sitz[0][2]), Math.hypot(p[0] - a.sitz[1][0], p[2] - a.sitz[1][2]));
                    return d < VG.wippen.eintrittM ? d : null;
                });
                if (wip) {
                    var seite = Math.hypot(p[0] - wip.sitz[0][0], p[2] - wip.sitz[0][2]) <= Math.hypot(p[0] - wip.sitz[1][0], p[2] - wip.sitz[1][2]) ? 0 : 1;
                    L.leibVerb = { verb: "wippen", ang: wip, seite: seite, phase: 0, seit: t };
                    return _wippen(L, T, K, t, dt, true);
                }
                var ru = _angebotFuer(K, "rutschen", function (a) {
                    var s0 = a.bahn[0];
                    var d = Math.hypot(p[0] - s0[0], p[2] - s0[2]);
                    return d < VG.rutschen.eintrittM && Math.abs(p[1] - a.podest) < 0.3 ? d : null;
                });
                if (ru) {
                    L.leibVerb = { verb: "rutschen", ang: ru, s: 0, v: 0, phase: 0, seit: t };
                    return _rutschen(L, T, K, t, dt, true);
                }
            }
            if (T.vor > 0) {
                // KLETTERN: vor gegen eine Kletter-Fläche in Reichweite (der Blick höchstens 45° neben ihrer Normalen)
                var kl = _angebotFuer(K, "klettern", function (a) {
                    if (_dot(fw, [a.normale[0], 0, a.normale[1]]) > -Math.SQRT1_2) return null;
                    var e = _flaecheAbstand(a, p);
                    return e !== null && e.d < VG.klettern.reichM && e.y > -0.1 && e.y < 0.6 ? e.d : null;
                });
                if (kl) {
                    L.leibVerb = { verb: "klettern", ang: kl, phase: 0, seit: t };
                    return _klettern(L, T, K, t, dt, true);
                }
            }
            if (L.isInAir && L.playerVel.y() > -4) {
                // HANGELN: in der Luft erreicht die Hand einen Holm (die Griff-Höhe über der Sohle ± reichM)
                var hg = p[1] + K.mass.griffHoeheM;
                var ha = _angebotFuer(K, "hangeln", function (a) {
                    var q = _naechster(null, a.holme, [p[0], hg, p[2]]);
                    if (!q) return null;
                    var dh = Math.hypot(q[0] - p[0], q[2] - p[2]);
                    return dh < 0.45 && Math.abs(q[1] - hg) < VG.hangeln.reichM ? dh : null;
                });
                if (ha) {
                    L.leibVerb = { verb: "hangeln", ang: ha, phase: 0, seit: t };
                    return _hangeln(L, T, K, t, dt, true);
                }
            }
            if (amBoden) {
                // BALANCIEREN: wer auf dem Balken steht
                var ba = _angebotFuer(K, "balancieren", function (a) {
                    var e = _bahnAbstand(a.bahn, p);
                    return e.quer <= a.breite / 2 + VG.balancieren.fussM && Math.abs(p[1] - e.y) < 0.05 && e.u >= 0 && e.u <= 1 ? e.quer : null;
                });
                if (ba) {
                    L.leibVerb = { verb: "balancieren", ang: ba, phase: 0, seit: t, gangPhase: 0 };
                    return _balancieren(L, T, K, t, dt, true);
                }
            }
            return false;
        }
        if (V.verb === "schaukeln") return _schaukeln(L, T, K, t, dt, false, frischC, frischS);
        if (V.verb === "wippen") return _wippen(L, T, K, t, dt, false, frischC, frischS);
        if (V.verb === "rutschen") return _rutschen(L, T, K, t, dt, false);
        if (V.verb === "klettern") return _klettern(L, T, K, t, dt, false, frischS);
        if (V.verb === "hangeln") return _hangeln(L, T, K, t, dt, false, frischS);
        if (V.verb === "balancieren") return _balancieren(L, T, K, t, dt, false);
        throw new Error("LEIB-TAKT: unbekanntes Verb " + V.verb);
    }
    // ── SCHAUKELN: das Pendel um die Achse; der Zustand des Geräts trägt θ und ω (die Schaukel schwingt aus, wenn der Leib
    //    absteigt). Pumpen: vor (W) treibt in Richtung der Fahrt.
    function _schaukelGeo(a) {
        var ax = _norm(_sub(a.achse.b, a.achse.a));
        var mitte = [a.sitz[0], (a.achse.a[1] + a.achse.b[1]) / 2, a.sitz[2]];
        var ebene = _norm(_cross(ax, [0, 1, 0]));
        return { ax: ax, mitte: mitte, ebene: ebene, kette: mitte[1] - a.sitz[1] };
    }
    function leibSchaukelSchritt(z, Lp, u, g, dt) {
        var VG = VERB_GESETZ.schaukeln;
        var acc = -(g / Lp) * Math.sin(z.theta) - VG.daempf * z.omega;
        // das Pumpen treibt in die Richtung der Fahrt; aus der Ruhe stößt es nach vorn an (der Anlauf aus dem Stand)
        if (u) acc += VG.pumpe * u * (Math.abs(z.omega) > 1e-4 ? (z.omega > 0 ? 1 : -1) : 1);
        z.omega += acc * dt;
        z.theta += z.omega * dt;
        if (z.theta > VG.maxRad) {
            z.theta = VG.maxRad;
            if (z.omega > 0) z.omega = 0;
        } else if (z.theta < -VG.maxRad) {
            z.theta = -VG.maxRad;
            if (z.omega < 0) z.omega = 0;
        }
        return z;
    }
    // DIE LEHNE AUF DER SCHAUKEL je Phase (ruhig · vor · zurück; rad, das Becken gegen den Sitz, nach vorn +): der Rumpf lehnt im
    // Vorschwung zurück, im Rückschwung vor — EIN Wert für die Pose (die Schenkel bleiben auf dem Sitz: die Hüfte beugt um die
    // Lehne gegen) und die Höhe der Hüfte (leibSitz bei dieser Neigung)
    var SCHAUKEL_LEHNE = Object.freeze([0, -0.3, 0.2]);
    // die Lage auf der Schaukel zum Winkel θ: der Sitz auf seinem Kreis, die Hüfte hs über ihm längs der Kette
    function _schaukelLage(a, S, theta, hs) {
        var c = Math.cos(theta),
            s = Math.sin(theta);
        var sitzP = [S.mitte[0] + S.ebene[0] * S.kette * s, S.mitte[1] - S.kette * c, S.mitte[2] + S.ebene[2] * S.kette * s];
        return { sitzP: sitzP, huefte: [sitzP[0] - S.ebene[0] * hs * s, sitzP[1] + hs * c, sitzP[2] - S.ebene[2] * hs * s] };
    }
    function _schaukeln(L, T, K, t, dt, neu, frischC, frischS) {
        var V = L.leibVerb,
            a = V.ang,
            S = _schaukelGeo(a),
            z = a.zustand || (a.zustand = {});
        if (!Number.isFinite(z.theta)) z.theta = z.omega = 0; // das Gerät hängt in seiner Ruhe, bis ein Leib es bewegt
        var Lp = S.kette - VERB_GESETZ.schaukeln.sitzSchwerpunktM;
        _merke(L, T);
        if (!neu && (frischS || frischC)) {
            // der Absprung (Sprung) bzw. das Absteigen (C): die Bahn-Fahrt des Schwerpunkts, der Sprung dazu den Abdruck aufwärts
            var vt = z.omega * Lp,
                c = Math.cos(z.theta),
                s = Math.sin(z.theta);
            z.wach = true;
            V.lage = frischC ? [V.sitzP[0] + S.ebene[0] * 0.3, a.boden, V.sitzP[2] + S.ebene[2] * 0.3] : V.lage;
            _verbEnde(L, S.ebene[0] * vt * c, vt * s + (frischS ? 0.5 * K.abdruck() : 0), S.ebene[2] * vt * c, t);
            return true;
        }
        leibSchaukelSchritt(z, Lp, T.vor || 0, K.g, dt);
        z.wach = true;
        V.phase = Math.abs(z.omega) < 0.05 && Math.abs(z.theta) < 0.05 ? 0 : z.omega >= 0 ? 1 : 2; // ruhig · vor · zurück
        // die Hüfte in der Höhe, die die Haut bei der Lehne dieser Phase trägt (bis hier die Höhe der aufrechten: der Rückschwung
        // lehnte den Leib mit den Schenkeln vor, sie griffen 1,2 cm in den Sitz)
        var LG = _schaukelLage(a, S, z.theta, _sitzTiefe(K, SCHAUKEL_LEHNE[V.phase]));
        V.sitzP = LG.sitzP;
        V.huefte = LG.huefte;
        V.lage = _lageAusHuefte(K, LG.huefte, a);
        V.theta = z.theta;
        V.omega = z.omega;
        V.gier = Math.atan2(S.ebene[0], S.ebene[2]);
        var vt2 = z.omega * Lp;
        L.playerVel.setValue(S.ebene[0] * vt2 * Math.cos(z.theta), vt2 * Math.sin(z.theta), S.ebene[2] * vt2 * Math.cos(z.theta));
        L._fieldVy = 0;
        L.isInAir = false;
        L.isJumping = false;
        return true;
    }
    // DIE LAGE DES SCHWINGENDEN TEILS (w4-koerper-park — dasselbe Gesetz wie `_schaukelLage` und `_wippePunkt`): die Drehung um die
    // Achse des Angebots {p: Punkt der Achse, ax: Richtung a→b, w: Winkel (rechte Hand um ax)}, die jeden Punkt des Teils aus seiner
    // Ruhe an seine Lage im Zustand trägt — die Schaukel um −θ (θ > 0 schwingt längs der Ebene), die Wippe um −φ (φ > 0 senkt Sitz 0);
    // null: das Angebot schwingt nicht. Leser: die Linse des Durchgreifens (das Instrument des Labors), der Selbst-Beweis Sitz → sitzP.
    function leibSchwenk(a) {
        var z = a.zustand || {},
            ax = _norm(_sub(a.achse ? a.achse.b : [0, 0, 1], a.achse ? a.achse.a : [0, 0, 0]));
        if (a.verb === "schaukeln") return { p: _schaukelGeo(a).mitte, ax: ax, w: -(z.theta || 0) };
        if (a.verb === "wippen") return { p: _wippeGeo(a).mitte, ax: ax, w: -(z.phi || 0) };
        return null;
    }
    // ein Punkt q (Ruhe-Lage) des schwingenden Teils an seiner Lage (Rodrigues um die Achse des Schwenks)
    function leibSchwenkPunkt(S, q) {
        if (!S) return _v3(q);
        var v = _sub(q, S.p),
            c = Math.cos(S.w),
            s = Math.sin(S.w);
        return _add(S.p, _add(_add(_mul(v, c), _mul(_cross(S.ax, v), s)), _mul(S.ax, _dot(S.ax, v) * (1 - c))));
    }
    // DAS GERÄT SCHWINGT AUS, wenn kein Leib es führt (der Wirt ruft es je Schritt für jedes wache Gerät; es schläft, sobald es ruht)
    function leibGeraetAusschwingen(a, g, dt) {
        var z = a.zustand;
        if (!z || !z.wach) return false;
        if (a.verb === "schaukeln") {
            var S = _schaukelGeo(a);
            leibSchaukelSchritt(z, S.kette, 0, g, dt);
            if (Math.abs(z.theta) < 1e-3 && Math.abs(z.omega) < 1e-3) {
                z.theta = 0;
                z.omega = 0;
                z.wach = false;
            }
            return true;
        }
        if (a.verb === "wippen") {
            leibWippeSchritt(a, z, null, 0, g, dt);
            return true;
        }
        z.wach = false;
        return false;
    }
    // ── WIPPEN: der Hebel um die Achse; φ > 0 senkt Sitz 0. Ohne Gegenlast kippt die Wippe zur Seite des Sitzenden, bis sein Ende
    //    den Boden trifft (phiMax); am Boden hebt ihn der Abstoß der Beine (die Sprung-Taste).
    function _wippeGeo(a) {
        var mitte = _mix(a.achse.a, a.achse.b, 0.5);
        var armH = _norm([a.sitz[0][0] - mitte[0], 0, a.sitz[0][2] - mitte[2]]);
        return { mitte: mitte, armH: armH, r: Math.hypot(a.sitz[0][0] - mitte[0], a.sitz[0][2] - mitte[2]), phiMax: a.phiMax };
    }
    // ein Punkt q (Ruhe-Lage, φ = 0) des Hebels, gedreht um φ (φ > 0 senkt die Seite von Sitz 0)
    function _wippePunkt(W, q, phi) {
        var r = (q[0] - W.mitte[0]) * W.armH[0] + (q[2] - W.mitte[2]) * W.armH[2];
        var h = q[1] - W.mitte[1];
        var c = Math.cos(phi),
            s = Math.sin(phi);
        var r2 = r * c + h * s,
            h2 = h * c - r * s;
        var quer = [q[0] - W.mitte[0] - W.armH[0] * r, 0, q[2] - W.mitte[2] - W.armH[2] * r];
        return [W.mitte[0] + W.armH[0] * r2 + quer[0], W.mitte[1] + h2, W.mitte[2] + W.armH[2] * r2 + quer[2]];
    }
    function leibWippeSchritt(a, z, seite, masse, g, dt) {
        var W = _wippeGeo(a),
            VG = VERB_GESETZ.wippen;
        var I = (VG.balkenKg * (2 * W.r) * (2 * W.r)) / 12 + (masse || 0) * W.r * W.r;
        var M = seite === null ? 0 : (seite === 0 ? 1 : -1) * (masse || 0) * g * W.r * Math.cos(z.phi);
        z.omega += ((M - VG.daempf * z.omega * I) / I) * dt;
        z.phi += z.omega * dt;
        if (z.phi > W.phiMax) {
            z.phi = W.phiMax;
            if (z.omega > 0) z.omega = -z.omega * VG.stoss;
        } else if (z.phi < -W.phiMax) {
            z.phi = -W.phiMax;
            if (z.omega < 0) z.omega = -z.omega * VG.stoss;
        }
        if (seite === null && Math.abs(z.omega) < 1e-3) z.wach = false;
        return z;
    }
    function _wippen(L, T, K, t, dt, neu, frischC, frischS) {
        var V = L.leibVerb,
            a = V.ang,
            W = _wippeGeo(a),
            z = a.zustand || (a.zustand = {});
        if (!Number.isFinite(z.phi)) z.phi = z.omega = 0; // das Gerät steht in seiner Ruhe, bis ein Leib es bewegt
        var sg = V.seite === 0 ? 1 : -1;
        z.wach = true;
        _merke(L, T);
        if (!neu && frischC) {
            // absteigen: neben den Sitz, nach außen
            var sp = _wippePunkt(W, a.sitz[V.seite], z.phi);
            V.lage = [sp[0] + W.armH[0] * sg * 0.45, a.boden, sp[2] + W.armH[2] * sg * 0.45];
            _verbEnde(L, 0, 0, 0, t);
            return true;
        }
        var unten = sg * z.phi >= W.phiMax - 1e-6;
        if (!neu && frischS && unten) z.omega = -sg * (VERB_GESETZ.wippen.abstossMs / W.r);
        leibWippeSchritt(a, z, V.seite, K.masse, K.g, dt);
        var sitzP = _wippePunkt(W, a.sitz[V.seite], z.phi);
        // der Leib sitzt in der Ebene des Sitzes (das Becken kippt mit dem Hebel; lotrecht über dem gekippten Sitz lagen die
        // Oberschenkel 1,6 cm in ihm): die Hüfte auf seiner Normalen, das Nicken der Normalen in der Blick-Richtung
        var nS = _sub(_wippePunkt(W, _add(a.sitz[V.seite], [0, 1, 0]), z.phi), sitzP);
        V.gier = Math.atan2(-sg * W.armH[0], -sg * W.armH[2]); // der Blick zur Achse
        V.nick = Math.atan2(nS[0] * Math.sin(V.gier) + nS[2] * Math.cos(V.gier), nS[1]);
        var huefte = _add(sitzP, _mul(nS, K.mass.sitzHuefteM));
        V.sitzP = sitzP;
        V.huefte = huefte;
        V.lage = _lageAusHuefte(K, huefte, a);
        V.phi = z.phi;
        V.phase = sg * z.phi >= W.phiMax - 1e-6 ? 0 : sg * z.omega < 0 ? 1 : 2; // unten · steigt · sinkt
        L.playerVel.setValue(0, 0, 0);
        L._fieldVy = 0;
        L.isInAir = false;
        L.isJumping = false;
        return true;
    }
    // ── RUTSCHEN: das Gleiten auf der Bahn (Polylinie), a = g·(sin α − μ·cos α), nie rückwärts; am Ende der Auslauf
    // der Punkt der Bahn bei der Länge s (ueber: hinter ihrem Ende geradeaus weiter — der Fuß ragt über den Auslauf hinaus)
    function _bahnPunkt(bahn, s, ueber) {
        var acc = 0;
        for (var i = 0; i + 1 < bahn.length; i++) {
            var seg = _sub(bahn[i + 1], bahn[i]),
                l = _len(seg);
            if (s <= acc + l || i + 2 === bahn.length) {
                var u = Math.max(0, (s - acc) / (l || 1));
                if (!ueber) u = Math.min(1, u);
                return { p: _mix(bahn[i], bahn[i + 1], u), dir: _norm(seg), ende: s >= acc + l && i + 2 === bahn.length };
            }
            acc += l;
        }
        return { p: _v3(bahn[bahn.length - 1]), dir: [0, 0, 1], ende: true };
    }
    function leibRutschSchritt(z, bahn, g, dt) {
        var P = _bahnPunkt(bahn, z.s);
        var sinA = -P.dir[1],
            cosA = Math.sqrt(Math.max(0, 1 - sinA * sinA));
        z.v = Math.max(0, z.v + g * (sinA - VERB_GESETZ.rutschen.reibung * cosA) * dt);
        z.s += z.v * dt;
        return _bahnPunkt(bahn, z.s);
    }
    // die Neigung des Beckens auf der Rutsche (Welt, nach vorn +): zurück um rutschLehne, je rad Gefälle um rutschLehneNeig mehr
    function _rutschBecken(neig) {
        return VERB_POSE.rutschLehne - VERB_POSE.rutschLehneNeig * neig;
    }
    function _rutschen(L, T, K, t, dt, neu) {
        var V = L.leibVerb,
            a = V.ang;
        _merke(L, T);
        var P = leibRutschSchritt(V, a.bahn, K.g, dt);
        // die Hüfte steht sitzHuefteM über der Bahn auf ihrer Normalen (der Leib sitzt AUF der Schräge, nie lotrecht über ihr: lotrecht
        // trug die Schräge von 33° das Becken 2 cm durch das Blech)
        var hlP = Math.hypot(P.dir[0], P.dir[2]) || 1,
            nP = [(-P.dir[1] * P.dir[0]) / hlP, hlP, (-P.dir[1] * P.dir[2]) / hlP],
            neigP = Math.asin(Math.max(-1, Math.min(1, -P.dir[1])));
        // … in der Höhe, die die Haut bei der Neigung des Beckens gegen die Bahn trägt (die Pose lehnt es zurück, die Bahn kippt vor)
        var huefte = _add(P.p, _mul(nP, _sitzTiefe(K, _rutschBecken(neigP) - neigP)));
        V.sitzP = P.p;
        V.huefte = huefte;
        V.lage = _lageAusHuefte(K, huefte, a);
        V.dir = P.dir;
        V.gier = Math.atan2(P.dir[0], P.dir[2]);
        V.phase = V.s < 0.25 ? 0 : P.dir[1] < -0.2 ? 1 : 2; // Anfahrt · Gleiten · Auslauf
        V.tempo = V.v;
        if (P.ende || (V.phase === 2 && V.v < 0.05)) {
            // am Ende der Bahn steht der Leib auf (die Fahrt der Bahn waagrecht)
            var h = [P.dir[0], 0, P.dir[2]],
                hl = _len(h) || 1;
            V.lage = [P.p[0], a.boden, P.p[2]];
            _verbEnde(L, (h[0] / hl) * V.v, 0, (h[2] / hl) * V.v, t);
            return true;
        }
        L.playerVel.setValue(P.dir[0] * V.v, P.dir[1] * V.v, P.dir[2] * V.v);
        L._fieldVy = 0;
        L.isInAir = false;
        L.isJumping = false;
        return true;
    }
    // ── KLETTERN an Griff und Tritt: der Leib steigt mit parkour.kletterV (vor auf, zurück ab, quer seitlich; die EINE Zahl der
    //    Wand), die Ausdauer zehrt wie an der Wand. DER KREUZGANG: die Glieder setzen in diagonalen Paaren um (die Hand der einen
    //    mit dem Fuß der anderen Seite), je Paar ein Schwung von schwungSec; ein Paar greift neu, sobald seine Anker um den halben
    //    Sprossen-Abstand hinter dem Soll liegen. Oben steigt der Leib über die Kante (`oben`), unten ab, der Sprung stößt ab.
    var _PAARE = [
        ["hand1", "fuss-1"],
        ["hand-1", "fuss1"],
    ];
    var _GLIEDER = ["hand1", "hand-1", "fuss1", "fuss-1"];
    // die Soll-Lage jedes Glieds zur Hüfte (n: von der Fläche zum Kletternden, s1: die Seite „1“ des Leibs)
    function _kletterSoll(K, huefte, n, s1, glied) {
        var M = K.mass,
            sd = glied === "hand1" || glied === "fuss1" ? 1 : -1;
        if (glied.charAt(0) === "h") return _add(_add(huefte, [0, M.schulterM + VERB_GESETZ.klettern.griffUeberM, 0]), _add(_mul(s1, sd * M.schulterBreiteM * 1.1), _mul(n, -M.wandM)));
        return _add(_add(huefte, [0, -M.huefteM + 0.34, 0]), _add(_mul(s1, sd * 0.13), _mul(n, -M.wandM + 0.06)));
    }
    function _kletterAnker(a, glied, soll) {
        return glied.charAt(0) === "h" ? _naechster(a.griff, a.holme, soll) : _naechster(a.tritt, a.sprossen, soll);
    }
    // der kleinste Abstand zweier Strecken (P0P1, Q0Q1)
    function _streckenAbstand(P0, P1, Q0, Q1) {
        var d1 = _sub(P1, P0),
            d2 = _sub(Q1, Q0),
            r = _sub(P0, Q0),
            a = _dot(d1, d1),
            e = _dot(d2, d2),
            f = _dot(d2, r),
            sc,
            tc;
        if (a < 1e-12 && e < 1e-12) return _len(r);
        if (a < 1e-12) {
            sc = 0;
            tc = Math.max(0, Math.min(1, f / e));
        } else {
            var c = _dot(d1, r);
            if (e < 1e-12) {
                tc = 0;
                sc = Math.max(0, Math.min(1, -c / a));
            } else {
                var b = _dot(d1, d2),
                    den = a * e - b * b;
                sc = den > 1e-12 ? Math.max(0, Math.min(1, (b * f - c * e) / den)) : 0;
                tc = (b * sc + f) / e;
                if (tc < 0) {
                    tc = 0;
                    sc = Math.max(0, Math.min(1, -c / a));
                } else if (tc > 1) {
                    tc = 1;
                    sc = Math.max(0, Math.min(1, (b - c) / a));
                }
            }
        }
        return _len(_sub(_add(P0, _mul(d1, sc)), _add(Q0, _mul(d2, tc))));
    }
    // DIE FREIHEIT EINES GLIEDS AM KLETTER-GERÄT (die Kapsel P0P1 mit Halbmesser r gegen das Angebot): vor der festen Fläche einer Wand
    // (Griffe ohne Sprossen), weg von jeder Sprosse und Kante (Stangen, Halbmesser stangeM), innerhalb der Breite (quer); m: > 0 frei
    function _kletterFrei(a, P0, P1, r) {
        var n = [a.normale[0], 0, a.normale[1]],
            sq = [n[2], 0, -n[0]],
            fl = a.flaeche,
            g = Infinity,
            i;
        var pr = [P0, P1, _mix(P0, P1, 0.5)];
        for (i = 0; i < 3; i++) {
            var d = _sub(pr[i], fl);
            g = Math.min(g, a.quer - Math.abs(_dot(d, sq)) - r);
            if (a.griff && !a.sprossen) g = Math.min(g, _dot(d, n) - r);
        }
        var st = (a.holme || []).concat(a.sprossen || []);
        for (i = 0; i < st.length; i++) g = Math.min(g, _streckenAbstand(P0, P1, st[i][0], st[i][1]) - r - VERB_POSE.stangeM);
        return g;
    }
    // DER GRIFF (w28-leib-kanon — die Stange liegt quer in der Faust; EIN Gesetz für jede Hand an jedem Gerät): die Länge der Hand
    // (Handgelenk → Mitte) steht senkrecht auf der Stange und zeigt aus der Richtung der Schulter auf sie (auf = q − Schulter ohne
    // den Anteil längs der Stange), die Stange liegt VERB_POSE.griffVersatz vor der Mitte der Hand, die Fläche der Hand blickt mit
    // dem Leib. Bis hier führte jedes Gerät die Hand selbst: das Klettern lotrecht unter der Sprosse (der Unterarm hing in ihrer
    // Ebene und griff am Turm 1,7 cm in das Podest), die Schaukel ohne Richtung (die Hand lief längs der Kette, das Handgelenk
    // 2,4 cm neben ihrer Achse, der Unterarm 1,2 cm in ihr). Ein Anker ohne Stange (der Griff einer Wand) wird wie die Kante der
    // Wand gegriffen: stange = ihre Waagrechte. {mitte, auf}
    function _griff(schulter, q, stange) {
        var st = _norm(stange),
            d = _sub(q, schulter),
            quer = _sub(d, _mul(st, _dot(d, st)));
        // die Schulter auf der Linie der Stange (die Länge der Hand unbestimmt): der Grenzwert, die Hand lotrecht zur Stange
        if (_len(quer) < 1e-6) quer = _sub([0, 1, 0], _mul(st, st[1]));
        var auf = _norm(quer);
        return { mitte: _sub(q, _mul(auf, VERB_POSE.griffVersatz)), auf: auf };
    }
    // ein Punkt im Rahmen einer Kiste {c, h, gier, rx} (fachwerk `geraetAngebotIn`: die Teile am Leib im Welt-Rahmen)
    function _kisteLokal(b, p) {
        var dx = p[0] - b.c[0],
            dy = p[1] - b.c[1],
            dz = p[2] - b.c[2],
            cg = Math.cos(b.gier),
            sg = Math.sin(b.gier);
        var x = dx * cg - dz * sg,
            z = dx * sg + dz * cg,
            c = Math.cos(b.rx),
            s = Math.sin(b.rx);
        return [x, dy * c + z * s, -dy * s + z * c];
    }
    // DIE FREIHEIT EINES GLIEDS AM GERÄT (die Kapsel P0P1 mit Halbmesser r, m: > 0 frei): an Fläche, Sprossen und Kanten des Kletterns
    // (`_kletterFrei`) und an den Teilen am Leib (a.teile — Sitz und Ketten der Schaukel, Hebel und Griffe der Wippe — in der Lage
    // des schwingenden Geräts, leibSchwenk), gemessen an neun Punkten der Strecke
    function _geraetFrei(a, P0, P1, r) {
        var g = a.normale ? _kletterFrei(a, P0, P1, r) : Infinity;
        if (!a.teile) return g;
        var S = leibSchwenk(a),
            U = S ? { p: S.p, ax: S.ax, w: -S.w } : null;
        for (var k = 0; k <= 8; k++) {
            var p = _mix(P0, P1, k / 8),
                pr = U ? leibSchwenkPunkt(U, p) : p;
            for (var i = 0; i < a.teile.length; i++) {
                var b = a.teile[i],
                    l = _kisteLokal(b, pr),
                    o = [Math.abs(l[0]) - b.h[0], Math.abs(l[1]) - b.h[1], Math.abs(l[2]) - b.h[2]],
                    m = Math.max(o[0], o[1], o[2]);
                g = Math.min(g, (m > 0 ? Math.hypot(Math.max(o[0], 0), Math.max(o[1], 0), Math.max(o[2], 0)) : m) - r);
            }
        }
        return g;
    }
    // DER ELLBOGEN AM GRIFF (leibPose ellbogenWahl): der erste Pol der Reihe VERB_POSE.griffPole, an dem Ober- und Unterarm frei stehen
    // (`_geraetFrei` mit der Dicke der gegossenen Haut, leibGlieder; die Enden, die der Pol nicht bewegt — die Schulter am Rumpf,
    // die Hand an der eigenen Stange —, zählen ab ihrem Viertel: an der Schulter war jeder Pol gleich unfrei, und die Wahl fiel
    // auf den ersten), sonst der freieste — an jedem Gerät derselbe Löser (bis hier wählte nur das Klettern, die Schaukel trug den
    // Ellbogen nach außen und den Oberarm 1,1 cm in die Kette)
    function _griffEllbogen(K, a) {
        var GD = K.mass.glied,
            EP = VERB_POSE.griffPole;
        return {
            pole: {
                hand1: EP,
                "hand-1": EP.map(function (q) {
                    return [-q[0], q[1], q[2]];
                }),
            },
            guete: function (sch, ell, hg) {
                return Math.min(_geraetFrei(a, _mix(sch, ell, 0.25), ell, GD.oberarm), _geraetFrei(a, ell, _mix(hg, ell, 0.25), GD.unterarm));
            },
        };
    }
    // die Schulter der Seite des Glieds über der Hüfte (die Lage, aus der die Hand greift)
    function _kletterSchulter(K, huefte, s1, glied, n) {
        var lean = VERB_POSE.kletterNick + VERB_POSE.kletterRumpf;
        return _add(_add(huefte, [-n[0] * K.mass.schulterM * Math.sin(lean), K.mass.schulterM * Math.cos(lean), -n[2] * K.mass.schulterM * Math.sin(lean)]), _mul(s1, (glied === "hand1" ? 1 : -1) * K.mass.schulterBreiteM));
    }
    // DER GRIFF AN DER GRENZE DER REICHWEITE (w4-koerper-park — „die Hand greift griffUeberM über der Schulter“ hieß bis hierher: der
    // Anker, der dem Soll am nächsten liegt; an Sprossen alle 0,3 m lag er bis zu 0,15 m tiefer, der Arm griff gebeugt, Ellbogen
    // 95–114° an jedem Gerät): der HÖCHSTE Anker (Griff, oder auf der Sprosse der Punkt an der Seite der Hand), den die Hand von der
    // Schulter am Ende des Schwungs mit gestrecktem Arm erreicht (reichM × reichAnteil), auf ihrer Seite (± seiteM um das Soll);
    // erreicht sie keinen, der nächste zum Soll
    function _kletterGriff(K, a, huefte, n, s1, glied) {
        var M = K.mass,
            VG = VERB_GESETZ.klettern,
            sd = glied === "hand1" ? 1 : -1,
            soll = _kletterSoll(K, huefte, n, s1, glied);
        var schulter = _kletterSchulter(K, huefte, s1, glied, n);
        var reich = M.reichM * VG.reichAnteil,
            best = null,
            i;
        var probe = function (q) {
            if (Math.abs(_dot(_sub(q, soll), s1)) > VG.seiteM || _len(_sub(_griff(schulter, q, s1).mitte, schulter)) > reich) return;
            if (!best || q[1] > best[1] + 1e-9) best = q;
        };
        for (i = 0; a.griff && i < a.griff.length; i++) probe(a.griff[i]);
        for (i = 0; a.holme && i < a.holme.length; i++) {
            var A = a.holme[i][0],
                ab = _sub(a.holme[i][1], A),
                l2 = _dot(ab, ab);
            probe(_add(A, _mul(ab, l2 > 0 ? Math.max(0, Math.min(1, _dot(_sub(soll, A), ab) / l2)) : 0)));
        }
        return best ? _v3(best) : _kletterAnker(a, glied, soll);
    }
    function _klettern(L, T, K, t, dt, neu, frischS) {
        var V = L.leibVerb,
            a = V.ang,
            P = leibGesetz().parkour,
            VG = VERB_GESETZ.klettern,
            M = K.mass;
        var n = [a.normale[0], 0, a.normale[1]],
            gier = Math.atan2(-n[0], -n[2]),
            s1 = _seite1(gier),
            gl,
            i;
        if (neu) {
            var p0 = K.lage;
            var hu = _add(_add(p0, [0, M.huefteM, 0]), _mul(n, M.wandM - _dot(_sub(p0, a.flaeche), n)));
            V.huefte = hu;
            V.halt = {};
            for (i = 0; i < _GLIEDER.length; i++) {
                gl = _GLIEDER[i];
                V.halt[gl] = gl.charAt(0) === "h" ? _kletterGriff(K, a, hu, n, s1, gl) : _kletterAnker(a, gl, _kletterSoll(K, hu, n, s1, gl));
            }
            V.paar = -1;
            V.zyklus = 0;
            V.seitGlied = t;
        }
        _merke(L, T);
        if (!neu && frischS) {
            // der Absprung rückwärts von der Fläche (der Wandsprung)
            V.lage = _lageAusHuefte(K, V.huefte, a);
            _verbEnde(L, n[0] * P.wandAbstoss, K.abdruck() * P.wandsprungMul, n[2] * P.wandAbstoss, t);
            L._wandSprungAt = t;
            return true;
        }
        var plK = K.leben,
            kann = !plK || plK.stamina > 0;
        // DER LEIB WARTET AUF SEINE HÄNDE: greift eine Hand um oder will sie höher greifen (ein höherer Anker liegt in ihrer
        // Reichweite), steigt der Leib nur so weit, dass ihr Anker den Griff-Abstand des Solls behält (unten, greifM) — sonst stieg
        // er an kurzen Geräten an ihr vorbei, und sie nahm die oberste Reihe gebeugt (Ellbogen 99–112°, w4-koerper-park)
        var gewollt = [],
            hP = V.paar >= 0 ? _PAARE[V.paar][0] : null;
        if (hP && _len(_sub(V.ziel[hP], V.von[hP])) > 1e-6) gewollt.push([hP, V.ziel[hP]]);
        else if ((T.vor || 0) > 0)
            for (i = 0; i < 2; i++) {
                var qW = _kletterGriff(K, a, V.huefte, n, s1, _GLIEDER[i]);
                if (qW[1] > V.halt[_GLIEDER[i]][1] + VG.hoeherM) gewollt.push([_GLIEDER[i], qW]);
            }
        var wille = kann && ((T.vor || 0) !== 0 || (T.quer || 0) !== 0);
        var vv = kann ? (T.vor || 0) * P.kletterV : 0,
            vq = kann ? (T.quer || 0) * P.kletterV : 0;
        if (plK && (vv || vq)) plK.stamina = Math.max(0, plK.stamina - P.kletterAusdauerProS * dt);
        var hu2 = _add(V.huefte, [s1[0] * vq * dt, vv * dt, s1[2] * vq * dt]);
        // seitlich nie über die Fläche hinaus
        var sq = _dot(_sub(hu2, a.flaeche), s1),
            rand = Math.max(0, a.quer - M.schulterBreiteM);
        if (Math.abs(sq) > rand) hu2 = _add(hu2, _mul(s1, (sq > 0 ? rand : -rand) - sq));
        var oberst = -Infinity;
        var ankerY = function (q) {
            if (q[1] > oberst) oberst = q[1];
        };
        for (i = 0; a.griff && i < a.griff.length; i++) ankerY(a.griff[i]);
        for (i = 0; a.holme && i < a.holme.length; i++) ankerY(a.holme[i][0]);
        var unten = a.boden + M.huefteM;
        if (hu2[1] <= unten && vv < 0) {
            V.lage = [hu2[0] + n[0] * 0.05, a.boden, hu2[2] + n[2] * 0.05];
            _verbEnde(L, 0, 0, 0, t);
            L.isInAir = false;
            return true;
        }
        // oben: liegt die oberste Reihe nur noch ausstiegM über der Schulter, steigt der Leib aus (darüber falteten sich die Arme vor der
        // schmalen Leiter — der Ellbogen fand keinen freien Platz, die Kletterwand hielt die Hand 10 cm vom Griff)
        if (a.oben && hu2[1] + M.schulterM > oberst - VG.ausstiegM) {
            V.lage = _v3(a.oben);
            _verbEnde(L, 0, 0, 0, t);
            return true;
        }
        if (!a.oben && hu2[1] + M.schulterM + 0.3 > oberst) hu2[1] = oberst - M.schulterM - 0.3;
        // der Leib steigt nie über seine Hände: die Schulter höchstens ueberHandM über dem tieferen Griff (sonst hingen die Arme unter
        // der Schulter und der Oberarm stieß durch das Podest — am Gerüst fehlt zwischen 1,8 und 2,4 m die Sprosse)
        var hTief = Math.min(V.halt.hand1[1], V.halt["hand-1"][1]);
        if (vv > 0 && hu2[1] + M.schulterM > hTief + VG.ueberHandM) hu2[1] = Math.max(V.huefte[1], hTief + VG.ueberHandM - M.schulterM);
        // der Leib steigt einer Hand, die höher greifen will, nie zu nah an ihren Anker: der Griff-Abstand des Solls (der Ellbogen ≤
        // VERB_SOLL.griff aus Ober- und Unterarm der Kette) — sonst griff sie gebeugt, nachdem der Leib an ihr vorbei stieg
        for (i = 0; i < gewollt.length; i++) {
            var schG = _kletterSchulter(K, hu2, s1, gewollt[i][0], n);
            if (_len(_sub(_griff(schG, gewollt[i][1], s1).mitte, schG)) < M.greifM) hu2 = _v3(V.huefte);
        }
        hu2[1] = Math.max(unten, hu2[1]);
        var bewegt = _len(_sub(hu2, V.huefte));
        V.huefte = hu2;
        V.tempo = bewegt / dt;
        if (V.paar >= 0 && t - V.seitGlied >= VG.schwungSec) {
            V.halt[_PAARE[V.paar][0]] = V.ziel[_PAARE[V.paar][0]];
            V.halt[_PAARE[V.paar][1]] = V.ziel[_PAARE[V.paar][1]];
            V.paar = -1;
        }
        if (V.paar < 0 && (bewegt > 0 || wille)) {
            // der neue Tritt zielt auf die Lage am ENDE des Schwungs (der Leib steigt während des Umsetzens weiter) — sonst fällt der
            // Fuß je Zyklus um den Hub des Schwungs zurück, bis er unter der Reichweite des Beins an der Sprosse hängt; die Hand greift
            // schon an der Grenze ihrer Reichweite (griffUeberM), ihr Griff bleibt der der Lage von jetzt
            var huZ = _add(hu2, [s1[0] * vq * VG.schwungSec, vv * VG.schwungSec, s1[2] * vq * VG.schwungSec]);
            // das Paar, dessen Hand höher greift, geht vor (sonst der Kreuzgang in seiner Folge)
            var wahl = [];
            for (var kk = 0; kk < 2; kk++) {
                var pi = (V.zyklus + kk) % 2,
                    noetig = false,
                    handZiel = false,
                    ziele = {};
                for (var g2 = 0; g2 < 2; g2++) {
                    var gn = _PAARE[pi][g2],
                        soll = _kletterSoll(K, hu2, n, s1, gn),
                        ziel;
                    if (gn.charAt(0) === "h" && vv >= 0) {
                        // DIE HAND GREIFT UM, sobald ein höherer Anker in ihrer Reichweite liegt (dann an deren Grenze) oder ihr Griff seitlich
                        // aus ihrer Seite fällt — sonst hält sie (bis w4-koerper-park: erst 0,16 m hinter dem Soll, dann lag der nächste
                        // Anker oft unter der Schulter)
                        // (die Hand greift aus der Lage von jetzt: während sie umgreift, hält der Leib ihren Griff-Abstand)
                        ziel = _kletterGriff(K, a, hu2, n, s1, gn);
                        if (ziel[1] > V.halt[gn][1] + VG.hoeherM || Math.abs(_dot(_sub(V.halt[gn], soll), s1)) > VG.seiteM) noetig = handZiel = true;
                        else ziel = V.halt[gn];
                    } else {
                        ziel = _kletterAnker(a, gn, gn.charAt(0) === "f" ? _kletterSoll(K, handZiel ? hu2 : huZ, n, s1, gn) : soll);
                        if (_len(_sub(V.halt[gn], soll)) > VG.abstandM * 0.5 && _len(_sub(ziel, V.halt[gn])) > 1e-6) noetig = true;
                    }
                    ziele[gn] = ziel;
                }
                if (noetig) wahl.push({ pi: pi, ziele: ziele, hand: handZiel });
            }
            var gw = wahl.filter(function (w) {
                return w.hand;
            })[0] || wahl[0];
            if (gw) {
                V.paar = gw.pi;
                V.ziel = gw.ziele;
                V.von = { hand1: V.halt.hand1, "hand-1": V.halt["hand-1"], fuss1: V.halt.fuss1, "fuss-1": V.halt["fuss-1"] };
                V.seitGlied = t;
                V.zyklus = 1 - gw.pi;
            }
        }
        V.lage = _lageAusHuefte(K, hu2, a);
        V.gier = gier;
        V.phase = V.paar < 0 ? 0 : V.paar + 1; // halten · Schwung Hand 1 + Fuß −1 · Schwung Hand −1 + Fuß 1
        L.playerVel.setValue(s1[0] * vq, vv, s1[2] * vq);
        L._fieldVy = 0;
        L.isInAir = true;
        L.isJumping = false;
        return true;
    }
    // ── HANGELN am Holm: der Leib hängt unter dem Griff (das Pendel um die Hände); an der Hangel-Leiter wechselt vor (W) die
    //    hintere Hand an die Sprosse vor der vorderen — jeder Wechsel eine halbe Schwingung π√(L/g), Hand über Hand; am Reck
    //    greift quer (A/D) um querM seitlich. Der Sprung lässt los.
    function _holmAchse(a, q) {
        // die Achse der Sprosse bzw. Stange, an der q liegt
        var best = null,
            bd = Infinity;
        for (var i = 0; i < a.holme.length; i++) {
            var A = a.holme[i][0],
                ab = _sub(a.holme[i][1], A),
                l2 = _dot(ab, ab);
            var u = l2 > 0 ? Math.max(0, Math.min(1, _dot(_sub(q, A), ab) / l2)) : 0;
            var d = _len(_sub(_add(A, _mul(ab, u)), q));
            if (d < bd) {
                bd = d;
                best = _norm(ab);
            }
        }
        return best;
    }
    function _handAm(a, q, hand, gier) {
        var ax = _holmAchse(a, q),
            s1 = _seite1(gier);
        var sx = _dot(ax, s1) >= 0 ? ax : _mul(ax, -1);
        return a.richtung ? _add(q, _mul(sx, (hand === "hand1" ? 1 : -1) * VERB_GESETZ.hangeln.spreizM)) : _v3(q);
    }
    function _holmMitte(a, i) {
        return _mix(a.holme[i][0], a.holme[i][1], 0.5);
    }
    function _hangeln(L, T, K, t, dt, neu, frischS) {
        var V = L.leibVerb,
            a = V.ang,
            M = K.mass,
            g = K.g,
            VG = VERB_GESETZ.hangeln;
        var Lp = M.reichM + M.schulterM; // Griff → Hüfte (das Pendel)
        var halb = Math.PI * Math.sqrt(Lp / g);
        var i;
        if (neu) {
            var p0 = K.lage,
                h0 = [p0[0], p0[1] + M.griffHoeheM, p0[2]],
                fw = [L.forward.x, 0, L.forward.z];
            if (a.richtung) {
                var r0 = [a.richtung[0], 0, a.richtung[2]];
                V.blick = _dot(fw, r0) >= 0 ? r0 : _mul(r0, -1);
                var bi = 0,
                    bd = Infinity;
                for (i = 0; i < a.holme.length; i++) {
                    var dd = _len(_sub(_holmMitte(a, i), h0));
                    if (dd < bd) {
                        bd = dd;
                        bi = i;
                    }
                }
                V.griff = { hand1: _holmMitte(a, bi), "hand-1": _holmMitte(a, bi) };
            } else {
                var ax = _norm(_sub(a.achse.b, a.achse.a)),
                    nr = _norm([ax[2], 0, -ax[0]]);
                V.blick = _dot(fw, nr) >= 0 ? nr : _mul(nr, -1);
                var g0 = _naechster(null, a.holme, h0);
                var s1i = _seite1(Math.atan2(V.blick[0], V.blick[2])),
                    axo = _dot(ax, s1i) >= 0 ? ax : _mul(ax, -1);
                V.griff = { hand1: _naechster(null, a.holme, _add(g0, _mul(axo, VG.spreizM))), "hand-1": _naechster(null, a.holme, _add(g0, _mul(axo, -VG.spreizM))) };
            }
            V.gier = Math.atan2(V.blick[0], V.blick[2]);
            V.hand = { hand1: _handAm(a, V.griff.hand1, "hand1", V.gier), "hand-1": _handAm(a, V.griff["hand-1"], "hand-1", V.gier) };
            V.wechsel = null;
            V.zyklus = 0;
            V.swing = { theta: 0, omega: 0 };
            V.huefte = [p0[0], (V.hand.hand1[1] + V.hand["hand-1"][1]) / 2 - Lp, p0[2]];
        }
        _merke(L, T);
        if (!neu && frischS) {
            V.lage = _lageAusHuefte(K, V.huefte, a);
            _verbEnde(L, L.playerVel.x(), 0, L.playerVel.z(), t);
            return true;
        }
        if (!V.wechsel) {
            var ziel = null,
                hand = null;
            if (a.richtung && (T.vor || 0) > 0) {
                var gleich = _len(_sub(V.griff.hand1, V.griff["hand-1"])) < 1e-6;
                var vorne = _dot(_sub(V.griff.hand1, V.griff["hand-1"]), V.blick) >= 0 ? "hand1" : "hand-1";
                hand = gleich ? (V.zyklus % 2 === 0 ? "hand1" : "hand-1") : vorne === "hand1" ? "hand-1" : "hand1";
                var basis = V.griff[gleich ? hand : vorne];
                var bestZ = null,
                    bz = Infinity;
                for (i = 0; i < a.holme.length; i++) {
                    var q = _holmMitte(a, i),
                        vor = _dot(_sub(q, basis), V.blick);
                    if (vor > 0.05 && vor < bz) {
                        bz = vor;
                        bestZ = q;
                    }
                }
                ziel = bestZ;
            } else if (!a.richtung && Math.abs(T.quer || 0) > 0) {
                var s1q = _seite1(V.gier),
                    axq = _norm(_sub(a.achse.b, a.achse.a));
                var dirQ = _dot(axq, s1q) >= 0 ? axq : _mul(axq, -1);
                if (T.quer < 0) dirQ = _mul(dirQ, -1);
                var fuehrend = T.quer > 0 ? "hand1" : "hand-1",
                    folgend = fuehrend === "hand1" ? "hand-1" : "hand1";
                var abst = _dot(_sub(V.griff[fuehrend], V.griff[folgend]), dirQ);
                hand = abst > 2 * VG.spreizM + 0.01 ? folgend : fuehrend;
                var ziel0 = _add(V.griff[hand], _mul(dirQ, VG.querM));
                var zq = _naechster(null, a.holme, ziel0);
                ziel = zq && _len(_sub(zq, V.griff[hand])) > 0.02 ? zq : null;
            }
            if (ziel && hand) {
                V.wechsel = { hand: hand, von: V.hand[hand], griff: _v3(ziel), ziel: _handAm(a, ziel, hand, V.gier), seit: t, dauer: halb };
                V.zyklus++;
            }
        }
        var traeger = null;
        if (V.wechsel) {
            var w = V.wechsel,
                s = Math.min(1, (t - w.seit) / w.dauer),
                e = 0.5 - 0.5 * Math.cos(Math.PI * s);
            // die Hand löst nach UNTEN (der Unterarm hängt unter der Stange — gehoben führte sie ihn durch die Stange) und greift von unten;
            // der Leib hängt an der Bahn der Hand, nie an ihrem Tauchen (sonst reißt der haltende Arm über seine Reichweite)
            traeger = _mix(w.von, w.ziel, e);
            V.hand[w.hand] = _add(traeger, [0, -0.1 * Math.sin(Math.PI * s), 0]);
            if (s >= 1) {
                V.hand[w.hand] = _v3(w.ziel);
                V.griff[w.hand] = w.griff;
                V.wechsel = null;
                traeger = null;
            }
        }
        var hTr = { hand1: V.hand.hand1, "hand-1": V.hand["hand-1"] };
        if (traeger) hTr[w.hand] = traeger;
        var mitte = _mix(hTr.hand1, hTr["hand-1"], 0.5);
        // die Hüfte hängt unter der Mitte der Hände so tief, dass beide Arme reichen (die Hände liegen längs um ± halb auseinander)
        var halbW = Math.abs(_dot(_sub(hTr.hand1, hTr["hand-1"]), V.blick)) / 2;
        var tiefe = Math.sqrt(Math.max(0, (0.97 * M.reichM) * (0.97 * M.reichM) - halbW * halbW)) + M.schulterM;
        // das Pendel um die Mitte der Hände (der Wechsel schwingt die Hüfte in die Fahrt)
        var sw = V.swing;
        sw.omega += (-(g / tiefe) * Math.sin(sw.theta) - 1.2 * sw.omega) * dt;
        var huefte = [mitte[0] - V.blick[0] * tiefe * Math.sin(sw.theta), mitte[1] - tiefe * Math.cos(sw.theta), mitte[2] - V.blick[2] * tiefe * Math.sin(sw.theta)];
        // ohne Pendel-Schub folgt die Hüfte der Mitte waagrecht (der Wechsel zieht sie mit), das Pendel trägt den Rest
        sw.theta += sw.omega * dt;
        var alt = V.huefte;
        V.huefte = huefte;
        V.mitte = mitte;
        V.tempo = Math.hypot(huefte[0] - alt[0], huefte[2] - alt[2]) / dt;
        V.lage = _lageAusHuefte(K, huefte, a);
        V.phase = V.wechsel ? (V.wechsel.hand === "hand1" ? 1 : 2) : 0; // hängen · Hand 1 greift um · Hand −1 greift um
        L.playerVel.setValue((huefte[0] - alt[0]) / dt, (huefte[1] - alt[1]) / dt, (huefte[2] - alt[2]) / dt);
        L._fieldVy = 0;
        L.isInAir = true;
        L.isJumping = false;
        return true;
    }
    // ── BALANCIEREN auf dem Balken: längs höchstens tempo, quer höchstens querMs, der Antrieb der Luft-Zeile; wer die halbe Breite
    //    plus fussM verlässt, fällt (der freie Leib). Der Kontakt des Wirts trägt den Leib (keine Lage des Verbs).
    function _balancieren(L, T, K, t, dt, neu) {
        var V = L.leibVerb,
            a = V.ang,
            VG = VERB_GESETZ.balancieren;
        var p = K.lage,
            e = _bahnAbstand(a.bahn, p);
        _merke(L, T);
        if (!neu && (e.quer > a.breite / 2 + VG.fussM || e.u < 0 || e.u > 1 || L.isInAir || T.sprung)) {
            L.leibVerb = null;
            L._verbEndeAt = t;
            return false;
        }
        var md = L.moveDirection;
        var laenge = Math.sqrt(md.x * md.x + md.z * md.z),
            zug = Math.min(1, laenge);
        var mx = laenge > 0 ? md.x / laenge : 0,
            mz = laenge > 0 ? md.z / laenge : 0;
        var vor = mx * e.dir[0] + mz * e.dir[2],
            quer = mx * e.dir[2] - mz * e.dir[0];
        var vl = vor * VG.tempo * zug,
            vq = quer * VG.querMs * zug;
        var v = L.playerVel,
            f = 1 - Math.exp(-leibGesetz().luft.kAcc * dt);
        var tx = e.dir[0] * vl + e.dir[2] * vq,
            tz = e.dir[2] * vl - e.dir[0] * vq;
        L.playerVel.setValue(v.x() + (tx - v.x()) * f, v.y(), v.z() + (tz - v.z()) * f);
        var sp = Math.hypot(L.playerVel.x(), L.playerVel.z());
        V.gangPhase = (V.gangPhase + (sp / Math.max(0.05, 2 * K.mass.fussM)) * dt) % 1;
        if (sp > 0.02) V.gier = Math.atan2(L.playerVel.x(), L.playerVel.z());
        else if (V.gier == null) V.gier = Math.atan2(e.dir[0], e.dir[2]);
        V.linie = e;
        V.lage = null;
        V.tempo = sp;
        V.phase = sp < 0.02 ? 0 : V.gangPhase < 0.5 ? 1 : 2; // stehen · Fuß 1 vor · Fuß −1 vor
        return true;
    }

    // ── DER GANG (die Phase des EINEN Gang-Gesetzes und die Pose der Glieder; Welt `_gaitTick` · `_animateHumanoidRig`) ──
    // DER POSEN-BLEND: w(speed) exp-geglättet statt hartem isMoving-Schnitt — Rampe 0,25 → 0,55 m/s, k = 10, plus harte
    // ±0,2-Steilheits-Wand je Tick; NaN-Wände vor dem Gedächtnis
    function leibGangBlend(wPrev, speed, dt) {
        var w0 = Number.isFinite(wPrev) ? Math.min(1, Math.max(0, wPrev)) : 0;
        var v = Number.isFinite(speed) && speed > 0 ? speed : 0;
        var ziel = Math.min(1, Math.max(0, (v - 0.25) / 0.3));
        var d = Number.isFinite(dt) && dt > 0 ? Math.min(0.1, dt) : 0.016;
        var dw = (ziel - w0) * (1 - Math.exp(-10 * d));
        if (dw > 0.2) dw = 0.2;
        else if (dw < -0.2) dw = -0.2;
        return w0 + dw;
    }
    // ZWEI-KNOCHEN-IK (Kosinussatz) in der Sagittal-Ebene; vor/unten = Ziel-Offset in l1/l2-Einheiten. hip = rotation.x
    // (negativ = Bein vor), knee ≥ 0 beugt NACH HINTEN. Ziel im Hüftpunkt oder außer Reichweite → gestreckt Richtung Ziel,
    // reached = false — nie NaN.
    function leibZweiKnochen(l1, l2, vor, unten) {
        var L1 = Number(l1);
        var L2 = Number(l2);
        if (!(L1 > 1e-6) || !(L2 > 1e-6)) return { hip: 0, knee: 0, reached: false };
        var dF = Number.isFinite(vor) ? vor : 0;
        var dU = Number.isFinite(unten) ? unten : 0;
        var d = Math.hypot(dF, dU);
        if (!(d > 1e-6)) return { hip: 0, knee: 0, reached: false };
        var at = Math.atan2(dF, dU);
        if (d >= L1 + L2 - 1e-6) return { hip: -at, knee: 0, reached: false };
        var minD = Math.abs(L1 - L2) + 1e-6;
        if (d < minD) d = minD;
        var cosK = Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)));
        var knie = Math.PI - Math.acos(cosK);
        var cosG = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
        var hip = -(at + Math.acos(cosG));
        if (!Number.isFinite(hip) || !Number.isFinite(knie)) return { hip: 0, knee: 0, reached: false };
        return { hip: hip, knee: knie, reached: true };
    }
    // DER GANG-TAKT je Bild: die Phase am Halter (der stehende Fuß hält, tetrapoda gangPhaseHaelt), das Blend-Gewicht, die
    // Amplitude mit dem Tempo. TC = der tetrapoda-Kern, gs = gangSchritt(v, L, Zeile), L = die Beinlänge (m), vRef = das
    // Bezugs-Tempo der Amplitude (das Geh-Tempo der Seele).
    function leibGangTakt(TC, halter, gs, v, d, emoF, vRef, L) {
        var g = halter._gait || (halter._gait = { w: 0, amp: 1, ik: null, S: 0, tast: 0.5, auf: Math.PI, omega: 0, L: 0 });
        var S1 = gs.S / emoF;
        if (gs.omega > 0) {
            var steht = !(halter._gaitW > 0.05) || !(g.S > 0);
            var S0 = steht ? 0 : g.S;
            if (steht || Math.abs(S0 - S1) > 1e-9 || g.tast !== gs.tast)
                halter.walkPhase = TC.gangPhaseHaelt(Number.isFinite(halter.walkPhase) ? halter.walkPhase : 0, S0, g.tast, S1, gs.tast);
        }
        halter.walkPhase = (halter.walkPhase || 0) + d * gs.omega * emoF;
        halter._gaitW = root.__koerperCore.leibGangBlend(halter._gaitW, v, d);
        g.w = halter._gaitW;
        g.S = S1;
        g.tast = gs.tast;
        g.hub = gs.hub;
        g.auf = 2 * Math.PI * (1 - gs.tast);
        g.omega = gs.omega * emoF;
        g.L = L;
        g.amp = Math.max(0.7, Math.min(1.3, 0.55 + 0.45 * (v / vRef)));
        g.fr = gs.fr > 0 ? gs.fr : 0;
        g.lauf = gs.lauf > 0 ? gs.lauf : 0;
        return g;
    }
    // DIE ZUORDNUNG Profil → Rig als Daten: welches koerper-fx.motion-Feld welches Rig-Bone um welche Achse verschiebt (mul =
    // Vorzeichen-Brücke Labor ↔ Rig: armL + hebt, die L-Schulter-z ist die Adduktions-Achse, R gespiegelt). Angewandt als
    // DELTA zum Labor-idle (`p[key] − ref[key]`) — idle ist per Konstruktion neutral.
    var MOTION_RIG_MAP = Object.freeze([
        Object.freeze({ key: "headX", bone: "head", axis: "x", mul: 1 }),
        Object.freeze({ key: "headY", bone: "head", axis: "y", mul: 1 }),
        Object.freeze({ key: "headZ", bone: "head", axis: "z", mul: 1 }),
        Object.freeze({ key: "spineX", bone: "spine", axis: "x", mul: 1 }),
        Object.freeze({ key: "spineY", bone: "spine", axis: "y", mul: 1 }),
        Object.freeze({ key: "spineZ", bone: "spine", axis: "z", mul: 1 }),
        Object.freeze({ key: "armL", bone: "armL.shoulder", axis: "z", mul: 1 }),
        Object.freeze({ key: "armR", bone: "armR.shoulder", axis: "z", mul: -1 }),
        Object.freeze({ key: "armLX", bone: "armL.shoulder", axis: "x", mul: 1 }),
        Object.freeze({ key: "armRX", bone: "armR.shoulder", axis: "x", mul: 1 }),
        Object.freeze({ key: "elbowL", bone: "armL.elbow", axis: "x", mul: -1 }),
        Object.freeze({ key: "elbowR", bone: "armR.elbow", axis: "x", mul: -1 }),
        Object.freeze({ key: "hipLX", bone: "legL.hip", axis: "x", mul: 1 }),
        Object.freeze({ key: "hipRX", bone: "legR.hip", axis: "x", mul: 1 }),
        Object.freeze({ key: "hipLZ", bone: "legL.hip", axis: "z", mul: 1 }),
        Object.freeze({ key: "hipRZ", bone: "legR.hip", axis: "z", mul: 1 }),
        Object.freeze({ key: "kneeL", bone: "legL.knee", axis: "x", mul: 1 }),
        Object.freeze({ key: "kneeR", bone: "legR.knee", axis: "x", mul: 1 }),
    ]);
    // DAS RIG AUF DEN GELENKEN DES GUSSES (w28-mensch-samen — die EINE Zuordnung: Welt `_buildHumanoidRig`, Labor `playLeib`, das
    // Urteil der Ruhe `armRuheUrteil`): t = die Gelenke nach Namen (die Knochen des Ofens oder Daten-Knoten mit `rotation`), wie
    // sie in der RUHE des Gusses stehen (der Bind-Pose: `_armRuhe` hängte die Arme an den Rumpf). `armRuhe` merkt die Ruhe der
    // Arm-Kette, je Seite je Gelenk [x, y, z] (Euler XYZ): die neutrale Pose stellt sie (`leibRigNeutral`), und keine Pose an
    // Land legt die Schulter darunter (`leibRigPose`). Bis hier trugen Welt und Labor die Zuordnung je selbst, und ihre neutrale
    // Pose stellte jedes Gelenk auf 0: die Ruhe der Arme (ARM_RUHE, 6–21° Abspreizung je Körperbau) fiel in jedem Bild der Welt,
    // der Oberarm hing lotrecht im Brustkorb, und der Kontrapost legte 0,19 / 0,17 rad nach innen dazu — am Guss des Ofens
    // (L0, die fünf Körper von ARM_RUHE) 174–261 Arm-Ecken im Rumpf, die Hände im Schritt, in der Bind-Pose 0.
    function leibRig(t) {
        var kette = function (a, b, c, na, nb, nc) {
            var o = {};
            o[na] = t[a] || null;
            o[nb] = t[b] || null;
            o[nc] = t[c] || null;
            return o;
        };
        var arm = function (sd) {
            return kette("arm" + sd, "elbow" + sd, "hand" + sd, "shoulder", "elbow", "wrist");
        };
        var bein = function (sd) {
            return kette("hip" + sd, "knee" + sd, "ankle" + sd, "hip", "knee", "ankle");
        };
        var r = { hips: t.mensch || null, spine: t.torso || null, chest: t.torso || null, neck: t.head || null, head: t.head || null, armL: arm("1"), armR: arm("-1"), legL: bein("1"), legR: bein("-1") };
        _rigRuhe(r);
        return r;
    }
    // DIE RUHE EINES RIGS: die Lage seiner Arm-Knochen, wenn es zum ersten Mal steht — an `leibRig` die Bind-Pose des Gusses, an
    // jedem anderen Rig (der Rig-Probe einer Linse) die Lage, in der es zum ersten Mal neutral gestellt wird. EINE Stelle, die die
    // Ruhe merkt; bis hier warf die neutrale Pose an einem Rig, das nicht durch `leibRig` ging, und die Emotion erreichte den Kopf
    // nie (gate:nervensystem-labs E: sad=undefined).
    function _rigRuhe(r) {
        if (!Array.isArray(r.armRuhe))
            r.armRuhe = [r.armL, r.armR].map(function (seite) {
                var o = {};
                for (var k in seite) if (seite[k]) o[k] = [seite[k].rotation.x, seite[k].rotation.y, seite[k].rotation.z];
                return o;
            });
        return r.armRuhe;
    }
    // DIE NEUTRALE POSE DES RIGS (absolut gesetzt vor jeder Pose — kein Drift zwischen ihnen; Welt `_animateHumanoidRig`, Labor
    // `playPose`): Becken, Rumpf, Kopf und Beine auf 0, die Arm-Kette in ihrer Ruhe (`_rigRuhe`).
    function leibRigNeutral(r) {
        _rigRuhe(r);
        if (r.armLot) r.armLot.length = 0; // (der Winkel vom Lot gilt der Pose, die ihn setzt: `leibRigPose`)
        if (r.ellbogenLot) r.ellbogenLot.length = 0; // (ebenso der Fall des Unterarms zum Lot)
        var mitte = [r.hips, r.spine, r.chest, r.neck, r.head],
            seiten = [r.armL, r.armR, r.legL, r.legR],
            i,
            k;
        for (i = 0; i < mitte.length; i++) if (mitte[i]) mitte[i].rotation.set(0, 0, 0);
        for (i = 0; i < seiten.length; i++)
            for (k in seiten[i]) {
                var u = i < 2 ? r.armRuhe[i][k] : null;
                if (seiten[i][k]) seiten[i][k].rotation.set(u ? u[0] : 0, u ? u[1] : 0, u ? u[2] : 0);
            }
    }
    // DIE NÄCHSTE POSE EINGESCHWUNGEN: `leibRigPose` glättet das Delta des Gemüts über die Uhr (kpMul, joy 0,35); wer eine Pose
    // backt oder misst (der Satz der Menge je Stand-Zeile zu ihrer Uhr, `_bewohnerGangPose`), stellt sie ohne die vorige. Bis hier
    // glättete das Backen die Zeile einer Geste aus der Zeile davor: der Satz stand in joy 10,7° anders als der nahe Leib.
    function leibRigEingeschwungen(r) {
        r._kpmulT = null;
    }
    // DIE GESTE (a-haltung 2, Leiter mensch.leib.ausdruck S1 — Akt und Gemüt aus der Silhouette lesbar, nie jede gleich): hebt ein
    // Profil eine Seite über das Band der Ruhe (MOTION_RIG_MAP armL / armR gegen das Labor-idle, vom Lot, mehr als
    // ARM_RUHE.spreizGrad: joy 0,6 rad = 34°), ist ihre Abspreizung keine Haltung, sondern eine Geste in der Zeit: je Seite ein Bogen
    // (sin²) über `hub` des Takts, die rechte um `versatz` versetzt (die Arme heben im Wechsel), der Ausschlag je Geste aus der Uhr
    // (`ausschlag`, Anteil der Abspreizung des Profils) — dazwischen hängt der Arm in seiner Ruhe. Die Uhr ist die des Leibs (die
    // Welt reicht `uhr + atem`, die Phase aus seinem Samen): Phase und Ausschlag trägt jeder Leib selbst, im Mittel hängt der Arm im
    // Band. Die Geste geht im Zyklus des Stands (`STAND`: `zyklus / takt` ganze Takte, der Ausschlag aus der Zahl des Takts im Zyklus) —
    // der ferne Leib backt sie mit Atem und Schwanken in den Zeilen seines Stands (`leibStandZeit`, `leibStandZeile`). Bis hier hielt
    // joy die Abspreizung: an stadt-voll mittags standen 27 von 27 nahen Kindern im selben Moment mit 34–39° (gate:mensch-anatomie
    // haltung.moment joy 100 %), und der Satz zeigte jedes ferne Kind in derselben Zeile.
    var GESTE = Object.freeze({
        takt: 2.4, // s je Geste (ein ganzer Teil des Zyklus des Stands)
        hub: 0.3, // der Anteil des Takts, in dem der Arm gehoben ist
        versatz: 0.5, // die rechte Seite gegen die linke (Anteil des Takts)
        ausschlag: Object.freeze([0.3, 1]), // der Ausschlag je Geste (Anteil der Abspreizung des Profils)
    });
    // DER STAND IN DER ZEIT (stand-lebt; Leiter mensch.leib.ausdruck, mensch.menge.bild): wer steht, steht nie still — Atem, Schwanken
    // und Geste gehen in EINEM Zyklus von `zyklus` s, damit der ferne Leib sie backen kann wie den Gang: Satz und Feld backen je Stand
    // `zeilen` Zeilen über den Zyklus (`leibStandZeit`), jeder Leib liest die Zeile seiner Uhr `uhr + atem` und mischt die nächste
    // (`leibStandZeile`, wie die Phase des Gangs k0 und k1 wählt); der nahe Leib (`leibRigPose`) geht dieselben Wellen derselben Uhr —
    // EIN Weg. Der Atem in ganzen Zügen je Zyklus (`leibStandAtem`: `atem` × das Tempo des Profils gegen das Labor-idle, gerundet,
    // mindestens einer — idle 2 Züge: 3,6 s, 16,7 je Minute), das Becken schwankt seitlich `schwanken[0]`-mal und vor und zurück
    // `schwanken[1]`-mal je Zyklus (0,14 und 0,28 Hz), die Geste geht 3 Takte je Zyklus.
    // DIE HALTUNG DES STANDS (stand-lebt 2, Koordinator 26.11. 04:56: „die Regung kommt aus dem Gesetz der Haltung, nicht aus einem
    // Wackel-Faktor“): (1) DER GEWICHTSWECHSEL — das Gewicht wandert vom Standbein aufs andere (`leibStandBein`): im freien Stand
    // wechselt der Mensch die Haltung 2,2-mal je Minute (Freitas et al. 2005, Gait Posture 22:322 — `wechselS` 27,3 s), die Intervalle
    // streuen um ein Drittel (Duarte & Zatsiorsky 1999, Motor Control 3:12: 49 ± 16 s seitlich — `wechselStreu`), das Becken
    // verlagert sich seitlich um 22 mm (dieselben: 22 ± 38 mm medio-lateral — `verlagerungRad` auf 0,92 m Hüfthöhe); Phase UND
    // Periode trägt die Person (`r.standPerson`, aus ihrem Samen — zwei Stehende wechseln nie im selben Takt), die Verlagerung
    // selbst geht in `wechselDauerS` (ANGENOMMEN: „schnell“ nach Duarte 1999, ohne Zahl). (2) DIE ARME DES TUNS — was die Person
    // tut, nennt das Profil ihres Stands (der Wirt: `_koerperMotionName` über `tagesHaltung` des Akts); `tun` legt je Profil die
    // Arbeit der Hände fest, `arme` ihre Takte je Zyklus (ganz: der Satz backt sie mit), ihren Hub und ihre Gelenke: wer redet,
    // gestikuliert 8–22-mal je Minute (Alibali et al. 2001, J Mem Lang 44:169 — 2 je Zyklus, 16,7/min) vor der Brust (McNeill 1992,
    // „Hand and Mind“: der Gestenraum Mitte-Mitte — der Unterarm hebt sich um 70°); wer mit den Händen arbeitet, greift 4-mal je
    // Zyklus (1,8 s = 50 TMU je Griff; MTM-1: 1 TMU = 0,036 s, Greifen G1A und Loslassen RL1 je 2 TMU — die Summe mit Hinlangen und
    // Bringen über 30–40 cm ANGENOMMEN). Wer wartet oder schaut, rührt die Hände nicht: ihn tragen Gewicht, Atem und Blick (der
    // Blick folgt dem Reiz im Wirt, `_bewohnerKopf`).
    // DIE RUHE DES LEIBS (stand-lebt 3, Koordinator 26.11. 05:18: „die Ruhe-Haltung IST die Bind-Pose“ — von ≈ 25 Leibern am Bild
    // von stadt-voll standen ≈ 22 gleich: die Arme abgespreizt, die Handflächen offen nach vorn, die Füße parallel, der Blick
    // geradeaus): (1) DIE ARME HÄNGEN unter der Schwere — die Bind-Pose des Gusses ist die anatomische Null (Handfläche vorn, der
    // Unterarm im Tragewinkel nach außen); im Stand dreht der Unterarm in die Mittelstellung (`ruhe.pronation`, 69°: die Normale der
    // Handfläche zeigt 0,93 zum Oberschenkel), der Ellbogen ist leicht gebeugt (`ruhe.ellbogen`, 14°, ANGENOMMEN), und weil der Daumen
    // dann nach vorn-innen zeigt, hält die Schulter über ihrer Ruhe am Rumpf (`r.armRuhe`, 5–10°) Luft, wo die Hand vor dem Schenkel
    // hängt: `ruhe.daumen` am Lot, linear bis 0 an `ruhe.daumenBis` (11,5°; darüber hängt die Hand neben der Hüfte — ANGENOMMEN aus der
    // Probe 26.11.: frei ab Ruhe + 0,025 rad am Lot, + 0,010 bei 0,095 rad, + 0 ab 0,113 rad; ohne die Luft bis 30 Ecken im Rumpf). Die Drehung des Oberarms nach innen (23°) legte
    // bis 140 Ecken der Hand in die Hüfte (ARM_RUHE.innenStand): sie fällt. (2) DAS TRAGENDE BEIN IM SATZ — der ferne Leib backt jeden
    // Stand auf beiden Beinen (`seiten` Zeilensätze, `r.standSeite` aus der Zeile: der Wirt reicht es im Gemüt der Zeile) und liest
    // das Bein seines Gewichtswechsels (`leibStandBein` seiner Person, wie der nahe Leib). (3) DER BLICK WANDERT (`leibStandBlick`):
    // wer steht, hält den Blick in `blick.rad.length` gleichen Teilen des Zyklus — auf seinem Ziel (das Gegenüber, die Ware: wohin
    // der Leib schaut) und zu beiden Seiten; der Redende schaut den Hörer 41 % der Zeit an (Argyle & Cook 1976, „Gaze and Mutual
    // Gaze“: Sprecher 41 %, Hörer 75 % — ein Drittel am Ziel), ein Blick 50° zur Seite dreht den Kopf um das, was die Augen allein
    // nicht tragen (Stahl 1999: ± 17,9° → 32°, 0,56 rad); der Kopf wendet in `wende` s (ANGENOMMEN). Der ferne Leib backt den Blick
    // in die Zeilen, der nahe liest denselben im Wirt (`_bewohnerKopf`), solange ihn kein Reiz und kein Gegenüber hält.
    // Bis hier atmete der nahe Leib mit 1,6 rad/s × Tempo und schwankte mit 1,1 und 0,7 rad/s, und Satz und Feld buken je Stand EINE
    // Zeile zur Uhr 0 (joy vier Phasen, je Leib fest aus seinem Samen): am Dorfplatz um 10 Uhr standen 39 von 40, und kein Glied
    // eines Stehenden im Feld rührte sich über 5 s (0,000 m; die vier nahen Leiber 0,05–0,17 m — Täter-Messung 26.11., GTX).
    var STAND = Object.freeze({
        zyklus: 7.2, // s, in denen sich Atem, Schwanken und Geste wiederholen
        zeilen: 12, // die Zeilen je Stand im Satz und im Feld (0,6 s, je um eine halbe versetzt: jede Geste trifft eine nahe ihrer Spitze)
        atem: 2, // Züge je Zyklus am Labor-idle
        schwanken: Object.freeze([1, 2]), // Wellen des Beckens je Zyklus: seitlich, vor und zurück
        wechselS: 27.3, // s zwischen zwei Gewichtswechseln im Mittel (60 / 2,2; die Welle hin und zurück trägt zwei)
        wechselStreu: 0.33, // ± Anteil der Periode je Person
        wechselDauerS: 1, // s, in denen das Gewicht hinüber wandert
        verlagerungRad: 0.024, // das Becken seitlich (22 mm auf 0,92 m)
        seiten: 2, // die Zeilen je Stand im Satz und im Feld je tragendem Bein (das rechte, das linke)
        ruhe: Object.freeze({ pronation: 1.2, ellbogen: 0.25, daumen: 0.035, daumenBis: 0.2 }), // rad: die Arme hängen (stand-lebt 3)
        blick: Object.freeze({ rad: Object.freeze([0, 0.56, -0.56]), wende: 0.4 }), // die Gier des Kopfs je Fixation, s je Wende
        tun: Object.freeze({ showcase: "reden", pwalk: "hand", brett: "setzen", mahl: "essen", brotzeit: "essen", gesellig: "reden" }), // prettier-ignore — je Profil des Stands die Arbeit der Hände
        // (kunst-am-leib) die Tat einer Kunst, wo das Profil selbst keine trägt: nur ein Name mit der Stufe einer Kunst
        // (LEIB_SATZ.stufe) führt sie — wer im Zweikampf steht, stößt aus der Deckung; der Spieler in Garde („fight“ ohne Stufe)
        // stößt nie von selbst. 3 Stöße je Seite und Zyklus (ein Stoß je 1,2 s, die Seiten im Wechsel), der Ellbogen streckt (−)
        kunstTun: Object.freeze({ fight: "stoss" }),
        arme: Object.freeze({
            reden: Object.freeze({ je: 2, hub: 0.5, schulter: 0.35, ellbogen: 1.2 }), // rad: Beugung vor, Ellbogen
            hand: Object.freeze({ je: 4, hub: 0.6, schulter: 0.5, ellbogen: 0.9 }),
            stoss: Object.freeze({ je: 3, hub: 0.35, schulter: 0.55, ellbogen: -1.1 }),
            // (kunst-am-leib 3) der Spieler am Brett setzt mit EINER Hand (`seite` 1, die rechte: links schreiben 10,6 %, Papadatou-Pastou
            // et al. 2020, Psychol Bull 146:481): je Zug der Partie zwei Griffe — in die Schale, aufs Feld —, die Welt rafft die Partie
            // auf zwei Züge je Zyklus (zugS 8 s, ANGENOMMEN); die Schulter beugt vor zum Brett, der Ellbogen beugt wenig (die Hand
            // wendet sich dem Feld zu — gestreckt holte er die Hand des steifen Lehrlings zurück: Hub 4 statt 23 cm)
            setzen: Object.freeze({ je: 4, hub: 0.3, schulter: 0.7, ellbogen: 0.2, seite: 1 }),
            // (tag-der-bewohner) wer isst, führt die rechte Hand zum Mund: 5,2 ± 2,1 Bissen je Minute am Mittagstisch (PMC6714429,
            // Tab. 2, Mittagsmahl im Labor, kleiner Teller; großer 4,8 ± 1,8) — das Mittel: `je` 0,624 Züge je Zyklus (5,2 × 7,2 s / 60;
            // ein Tun unter einem Zug je Zyklus zählt seine Takte an der Uhr, nicht an der Phase, `leibTunWert`), der Hub 2,3 s; bis
            // leib-ruhe 10 trug der Zyklus ganze Züge, EINER je 7,2 s = 8,3/min über dem Band. Die Schulter beugt vor, der Ellbogen
            // schließt sich über der Ruhe des Mahls (MOTION `mahl`) bis zum Mund
            essen: Object.freeze({ je: 0.624, hub: 0.2, schulter: 0.8, ellbogen: 1.1, seite: 1 }),
        }),
    });
    // das Bein, das trägt (+1: das rechte trägt, das linke ist das Spielbein — die Pose des Labors; −1 gespiegelt), zur Uhr t der
    // Person p (0 … 1: Phase und Periode aus ihrem Samen); ohne Person (der Satz backt den Stand, `_bewohnerGangPose`) trägt das rechte
    function leibStandBein(t, p) {
        if (!Number.isFinite(p)) return 1;
        var P = 2 * STAND.wechselS * (1 + STAND.wechselStreu * (2 * ((p * 7.31) % 1) - 1)), // zwei Wechsel je Welle
            w = Math.sin(2 * Math.PI * ((Number.isFinite(t) ? t : 0) / P + p)),
            d = Math.sin((Math.PI * STAND.wechselDauerS) / P);
        return Math.max(-1, Math.min(1, w / d));
    }
    // die Gier des Kopfs des Stehenden zur Uhr t (rad, über dem Rumpf): die Fixation des Teils des Zyklus (`STAND.blick.rad`, je ein
    // gleicher Teil), aus der vorigen gewendet im Kosinus-Bogen über `wende` s
    function leibStandBlick(t) {
        var B = STAND.blick,
            n = B.rad.length,
            x = leibStandPhase(t) * n,
            k = Math.floor(x) % n,
            u = ((x - Math.floor(x)) * STAND.zyklus) / n,
            b = B.rad[k];
        if (!(u < B.wende)) return b;
        var a = B.rad[(k + n - 1) % n];
        return a + (b - a) * (0.5 - 0.5 * Math.cos((Math.PI * u) / B.wende));
    }
    // DAS TUN EINES NAMENS (stand-lebt 3, der EINE Leser von `STAND.tun`): der Grund des Namens nennt die Arbeit der Hände, die Wörter
    // des Satzes (leib-liest-satz, `LEIB_SATZ`) lesen sich mit — die Stufe einer Kunst greift im Takt ihres Gesetzes (`stufe.takt`: der
    // Lehrling halb so oft, ganze Griffe je Zyklus), der Kranke rührt die Hände wie sein Grund (sein Delta trägt das Profil). → die Arme
    // des Tuns (`STAND.arme`, je Name dasselbe Objekt) oder null
    var _standTunMerk = Object.create(null);
    function leibStandTun(name) {
        if (typeof name !== "string") return null;
        if (name in _standTunMerk) return _standTunMerk[name];
        var teile = name.split(LEIB_SATZ.trenner),
            st = null;
        for (var i = 1; i < teile.length; i++)
            for (var j = 0; j < LEIB_SATZ.stufe.length; j++) if (LEIB_SATZ.stufe[j].wort === teile[i]) st = LEIB_SATZ.stufe[j];
        var A = STAND.arme[STAND.tun[teile[0]] || (st && STAND.kunstTun[teile[0]])] || null;
        return (_standTunMerk[name] = A && st ? leibTunKunst(A, leibKunst(st.k)) : A);
    }
    // DIE ARME DES TUNS IM GESETZ DES KÖNNENS (kunst-am-leib, `leibKunst`): die Züge je Zyklus im Takt der Stufe, und je Seite und
    // Zug — fest aus seiner Zahl im Zyklus, wie der Ausschlag der Geste — sein Beginn (`zeit`: Anteil des Takts, so gestreckt, dass
    // die Intervalle der Seite um `periode` streuen), sein Ausschlag (`aus`: das Mittel des Bands, SD `ende`) und ob eine zweite
    // Teilbewegung nachsetzt (`nach`: der Anteil `korrektur`); die Steife nimmt der Schulter ihren Anteil am Zug, der Ellbogen trägt ihn
    function leibTunKunst(A, KL) {
        var G = LEIB_SATZ.koennen,
            je = Math.max(1, Math.round(A.je * KL.takt)),
            mitte = (GESTE.ausschlag[0] + GESTE.ausschlag[1]) / 2,
            los = function (n, s, salz) {
                var h = Math.sin((n + 1) * 12.9898 + s * 78.233 + salz * 37.719) * 43758.5453;
                return h - Math.floor(h);
            },
            zeit = [],
            aus = [],
            nach = [];
        for (var s = 0; s < 2; s++) {
            var z = [],
                w = [],
                sd = 0,
                sw = 0,
                mw = 0,
                n;
            for (n = 0; n < je; n++) (z.push(2 * los(n, s, 1) - 1), w.push(2 * los(n, s, 2) - 1));
            for (n = 0; n < je; n++) sd += Math.pow(z[(n + 1) % je] - z[n], 2) / je;
            for (n = 0; n < je; n++) mw += w[n] / je;
            for (n = 0; n < je; n++) sw += Math.pow(w[n] - mw, 2) / je;
            sd = Math.sqrt(sd);
            sw = Math.sqrt(sw);
            zeit.push(Object.freeze(z.map(function (x) { return sd > 0 ? Math.max(-0.1, Math.min(0.1, (x * KL.periode) / sd)) : 0; }))); // prettier-ignore
            aus.push(Object.freeze(w.map(function (x) { return mitte * (1 + (sw > 0 ? (KL.ende * (x - mw)) / sw : 0)); }))); // prettier-ignore
            nach.push(Object.freeze(z.map(function (x, i) { return los(i, s, 3) < KL.korrektur; }))); // prettier-ignore
        }
        return Object.freeze(
            Object.assign({}, A, {
                je: je,
                zeit: Object.freeze(zeit),
                aus: Object.freeze(aus),
                nach: Object.freeze(nach),
                schulter: A.schulter * (1 - G.schulter * KL.steife),
                ellbogen: A.ellbogen * (1 + G.schulter * KL.steife * 0.5),
            })
        );
    }
    // der Anteil, den die Arme des Tuns A zur Uhr t an der Seite s heben (0 … 1): ganze Takte je Zyklus wie die Geste
    // (`leibGesteWert`), die rechte Seite um `GESTE.versatz` versetzt, der Ausschlag je Takt aus seiner Zahl im Zyklus.
    // (kunst-am-leib) Ein Tun im Gesetz des Könnens (`leibTunKunst`) beginnt jeden Zug zu seiner Zeit, mit seinem Ausschlag; wer
    // nachkorrigiert, dessen erste Teilbewegung fällt um `kurz` kürzer und niedriger, und die zweite (`nach` hoch) setzt auf ihrem
    // Rückweg an — zwei Gipfel je Zug statt einem.
    // (kunst-am-leib 3) Ein Tun EINER Hand (`seite`) trägt keinen Versatz: er teilt die Takte zweier Hände; die eine Hand greift im
    // Takt der linken Seite, den die Zeilen des Satzes nahe ihrer Spitze treffen (`leibStandZeile` — versetzt fiele die rechte
    // bei 4 Griffen je Zyklus auf u 0 und ⅓, beide außerhalb des Hubs 0,3: die ferne Hand stünde still)
    function leibTunWert(t, s, A) {
        // (ein Tun unter einem Zug je Zyklus, `je` < 1: die Takte an der Uhr — sein Zug kehrt nach 1/je Zyklen wieder)
        var x = (A.je < 1 ? (Number.isFinite(t) ? t : 0) / STAND.zyklus : leibStandPhase(t)) * A.je + (s && A.seite == null ? GESTE.versatz : 0), // prettier-ignore
            n = Math.floor(x),
            u = x - n;
        if (A.zeit) {
            var i = n % A.je,
                G = LEIB_SATZ.koennen,
                k = A.nach[s][i] ? 1 - G.kurz : 1,
                v = u - A.zeit[s][i],
                h1 = A.hub * k,
                a0 = 0.85 * h1,
                h2 = 0.5 * A.hub,
                w = 0;
            if (v >= 0 && v < h1) w += k * Math.pow(Math.sin((Math.PI * v) / h1), 2);
            if (k < 1 && v >= a0 && v < a0 + h2) w += G.nach * Math.pow(Math.sin((Math.PI * (v - a0)) / h2), 2);
            return A.aus[s][i] * w;
        }
        if (!(u < A.hub)) return 0;
        var h = Math.sin(((n % A.je) + 1) * 12.9898 + (s ? 78.233 : 0)) * 43758.5453,
            b = Math.sin((Math.PI * u) / A.hub);
        return (GESTE.ausschlag[0] + (GESTE.ausschlag[1] - GESTE.ausschlag[0]) * (h - Math.floor(h))) * b * b;
    }
    function leibStandAtem(mp, mref) {
        var f = mp && mref && Number.isFinite(mp.freq) && mref.freq > 0 ? mp.freq / mref.freq : 1;
        return Math.max(1, Math.round(STAND.atem * f));
    }
    // die Phase der Uhr t im Zyklus (0 … 1) und die Welle mit k ganzen Wellen je Zyklus, um den Anteil v versetzt
    function leibStandPhase(t) {
        var x = (Number.isFinite(t) ? t : 0) / STAND.zyklus;
        return x - Math.floor(x);
    }
    function leibStandWelle(t, k, v) {
        return Math.sin(2 * Math.PI * k * (leibStandPhase(t) + (v || 0)));
    }
    // die Zeilen, die ein ferner Leib zur Uhr t liest: [k0, k1, Anteil der k1] unter n Zeilen je Zyklus (nach `aus`, wenn gereicht)
    // — und die Uhr der Zeile k: die Mitte ihres Teils des Zyklus (je Takt der Geste vier Zeilen, die erste ⅛ nach seinem Beginn, wo der
    // Bogen 0,93 seiner Spitze hebt — die linke Seite in der ersten, die rechte in der dritten)
    function leibStandZeile(t, n, aus) {
        var f = leibStandPhase(t) * n - 0.5,
            k = Math.floor(f),
            z = aus || [0, 0, 0];
        z[0] = (k + n) % n;
        z[1] = (k + 1 + n) % n;
        z[2] = f - k;
        return z;
    }
    function leibStandZeit(k, n) {
        return (STAND.zyklus * (k + 0.5)) / n;
    }
    // die Seite s (0 links, 1 rechts) des Profils mp gegen mref trägt eine Geste: ihre Abspreizung vom Lot über dem Band der Ruhe
    function leibGeste(mp, mref, s) {
        if (!mp || !mref) return false;
        var k = s ? "armR" : "armL";
        return (Number(mp[k]) || 0) - (Number(mref[k]) || 0) > (ARM_RUHE.spreizGrad[1] * Math.PI) / 180;
    }
    // der Anteil der Abspreizung, den die Geste zur Uhr t an der Seite s hebt (0 … 1): der Bogen in seinem Takt, der Ausschlag je
    // Takt aus der Zahl des Takts im Zyklus des Stands (dieselbe Uhr, derselbe Ausschlag — nach `zyklus` dieselbe Geste)
    function leibGesteWert(t, s) {
        var je = Math.round(STAND.zyklus / GESTE.takt),
            x = leibStandPhase(t) * je + (s ? GESTE.versatz : 0),
            n = Math.floor(x),
            u = x - n;
        if (!(u < GESTE.hub)) return 0;
        var h = Math.sin(((n % je) + 1) * 12.9898 + (s ? 78.233 : 0)) * 43758.5453,
            b = Math.sin((Math.PI * u) / GESTE.hub);
        return (GESTE.ausschlag[0] + (GESTE.ausschlag[1] - GESTE.ausschlag[0]) * (h - Math.floor(h))) * b * b;
    }
    // DER FALL DES UNTERARMS ZUM LOT IN DER MITTELSTELLUNG (leib-ruhe 4, Leser: `leibRigPose` an jedem Leib, der Wirt an der Vorlage
    // der Menge, `_bewohnerRaumStellen`): `uz` die Neigung des Ellbogens in der Ruhe (z, rad), `py` die Mittelstellung der Seite
    // `si` (y, rad; 0 links, 1 rechts) — [x, z] über der Ruhe, mit denen die Neigung nach innen neben dem Leib bleibt (das Gelenk
    // dreht x · y · z: sin z' = sin z ÷ cos y, x um −atan(tan z' · sin y)); null ohne Mittelstellung und am Tragewinkel nach außen.
    function leibEllbogenLot(uz, py, si) {
        if (!py || !((si ? -uz : uz) < 0)) return null;
        var zc = Math.asin(Math.max(-0.98, Math.min(0.98, Math.sin(uz) / Math.cos(py))));
        return [-Math.atan(Math.tan(zc) * Math.sin(py)), zc - uz];
    }
    // DIE POSE DES RIGS an Land (Ruhe ×(1−w) und Gehen ×w, beide additiv über der neutralen Pose `leibRigNeutral`): das
    // Kontrapost mit Atem und der Emotion als Daten-Delta (mp/mref die Profile des Wirts, kalt null), die Beine auf dem Ziel des
    // Gang-Gesetzes (tetrapoda gangFuss, das Becken gangBecken, die Zwei-Knochen-IK), die Arme gegen die Beine, die Becken-Senke.
    // r = das Rig (`leibRig`) {hips, spine, chest, neck, head, armL/armR {shoulder, elbow, wrist}, legL/legR {hip, knee, ankle}} mit
    // THREE-Rotationen; M = die Bein-Maße (l1, l2, wpl, wz, L), Z = die Gang-Zeile der Welt-Schwere, TC = der tetrapoda-Kern.
    // DIE RUHE DER ARME HÄLT (w28-mensch-samen): nach jedem Delta — Kontrapost, Emotion, Gang — steht die Schulter nie unter ihrer
    // Ruhe (`r.armRuhe`: der Arm hängt am Rumpf, weiter innen liegt er IN ihm); der Kontrapost trägt die Arme nicht mehr nach innen.
    // Die Abspreizung eines Profils zählt vom Lot, die Ruhe ist ihr Boden (a-haltung, am Ende der Pose); über dem Band der Ruhe ist
    // sie eine Geste zur Uhr t (`leibGeste`).
    // DER SATZ IM GANG (leib-liest-satz-2): `satz` die Pose des Satzes (`leibSatzPose`: der Kranke) — über dem Gang ×w, wie der Stand
    // sie im Profil ×(1−w) trägt; der Kopf, das Knie und die Schulter des Kranken gelten bei jedem Gewicht des Gangs.
    function leibRigPose(r, t, walkPhase, isMoving, gait, mp, mref, M, Z, TC, satz) {
        if (!Array.isArray(r.armRuhe)) throw new Error("leibRigPose: das Rig ohne die Ruhe seiner Arme (koerper leibRig) — fail-closed");
        var w = gait && Number.isFinite(gait.w) ? Math.max(0, Math.min(1, gait.w)) : isMoving ? 1 : 0;
        var amp = gait && Number.isFinite(gait.amp) ? Math.max(0.5, Math.min(1.6, gait.amp)) : 1;
        r._sitzSenke = 0;
        var add = function (b, ax, v) {
            if (b && v) b.rotation[ax] += v;
        };
        if (w < 0.999) {
            var wi = 1 - w;
            var bAmp = mp && mref && Number.isFinite(mp.breath) && mref.breath > 0 ? 0.02 * (mp.breath / mref.breath) : 0.02;
            // (der Atem und das Schwanken in ganzen Wellen des Zyklus, `STAND` — der ferne Leib backt dieselben Wellen)
            var breath = leibStandWelle(t, leibStandAtem(mp, mref)) * bAmp;
            // DAS KONTRAPOST AUF DEM TRAGENDEN BEIN (stand-lebt 2, `leibStandBein`): die Pose des Labors (das rechte trägt) gespiegelt,
            // sobald das Gewicht der Person hinüber wandert — das Spielbein beugt Hüfte und Knie, Rumpf, Brust und Hals neigen sich
            // gegen das Becken, das Becken verlagert sich über das Standbein. Bis hier stand jeder Mensch zu jeder Zeit auf dem rechten.
            // (stand-lebt 3) die Zeile des Satzes nennt ihr Bein (`r.standSeite`: 0 das rechte, 1 das linke), der Leib das seiner Person
            var seite = r.standSeite,
                sb = seite === 0 || seite === 1 ? 1 - 2 * seite : leibStandBein(t, r.standPerson),
                fL = (1 + sb) / 2,
                fR = (1 - sb) / 2;
            add(r.spine, "z", 0.1 * sb * wi);
            add(r.chest, "z", -0.06 * sb * wi);
            add(r.neck, "z", 0.05 * sb * wi);
            add(r.hips, "z", -STAND.verlagerungRad * sb * wi);
            add(r.spine, "x", (-0.02 + breath) * wi);
            add(r.legL.hip, "x", 0.08 * fL * wi);
            add(r.legR.hip, "x", 0.08 * fR * wi);
            add(r.legL.knee, "x", (0.16 * fL + 0.04 * fR) * wi);
            add(r.legR.knee, "x", (0.16 * fR + 0.04 * fL) * wi);
            // DIE ARME HÄNGEN (stand-lebt 3, `STAND.ruhe`): der Unterarm in der Mittelstellung, der Ellbogen leicht gebeugt (die Luft des
            // Daumens trägt der Boden der Ruhe, unten) — bis hier hing die Bind-Pose (Handfläche vorn, Ellbogen 10° und 6°)
            var RU = STAND.ruhe;
            add(r.armL.elbow, "x", -RU.ellbogen * wi);
            add(r.armR.elbow, "x", -RU.ellbogen * wi);
            add(r.armL.elbow, "y", -RU.pronation * wi);
            add(r.armR.elbow, "y", RU.pronation * wi);
            // DER FALL ZUM LOT BLEIBT NEBEN DEM LEIB (leib-ruhe 4): die Neigung der Ruhe am Ellbogen nach innen (z, `_armRuhe` 2b)
            // bleibt in der Ebene, in der sie am Rumpf gemessen ist. Die Drehung des Gelenks ist x · y · z: die Mittelstellung (y)
            // schwenkt eine Neigung um den Oberarm — bei 69° läge der Fall zu 0,93 hinter dem Leib statt neben ihm. z und x stellen
            // die Richtung des Unterarms genau: sin z' = sin z ÷ cos y, x um −atan(tan z' · sin y). Der Tragewinkel nach außen
            // schwenkt wie bisher nach vorn: er schafft der flachen Hand der Bind-Pose Luft, im Stand steht ihre Kante am Schenkel
            // `r.ellbogenLot` merkt je Seite die Mittelstellung und was der Fall ihr zulegte: wer die Pose auf einen anderen Leib
            // legt (die Vorlage der Menge, `_bewohnerRaumStellen`), stellt den Fall an DESSEN Ruhe — wie `r.armLot` die Schulter
            var eLot = r.ellbogenLot || (r.ellbogenLot = []);
            [r.armL.elbow, r.armR.elbow].forEach(function (eb, si) {
                var py = (si ? 1 : -1) * RU.pronation * wi,
                    d = eb && r.armRuhe[si].elbow ? leibEllbogenLot(r.armRuhe[si].elbow[2], py, si) : null;
                eLot[si] = { py: py, d: d };
                if (!d) return;
                add(eb, "x", d[0]);
                add(eb, "z", d[1]);
            });
            // der Blick der Zeile (`leibStandBlick`): nur die gebackene Zeile trägt ihn — den nahen Kopf stellt der Wirt (`_bewohnerKopf`)
            if (seite === 0 || seite === 1) add(r.head, "y", leibStandBlick(t) * wi);
            var kpMul = mp && Number.isFinite(Number(mp.kpMul)) ? Number(mp.kpMul) : 1;
            var dtK = r._kpmulT != null ? Math.max(0, Math.min(0.08, t - r._kpmulT)) : 0;
            r._kpmulT = t;
            if (mp && mref && mp === mref) r._kpmulAcc = null;
            if (mp && mref && mp !== mref) {
                if (!r._kpmulAcc) r._kpmulAcc = Object.create(null);
                var a = kpMul >= 0.999 || dtK <= 0 ? 1 : 1 - Math.exp(-Math.max(18, 55 * kpMul) * dtK);
                // DER ARM DER GESTE IST DIE GANZE KETTE (leib-ruhe 1): trägt eine Seite eine Geste (`leibGeste`), heben sich auch die
                // Beugung ihrer Schulter und ihr Ellbogen nur im Bogen der Geste (`leibGesteWert`, derselbe Anteil wie ihre Abspreizung
                // am Ende der Pose) — dazwischen hängt der Arm in `STAND.ruhe`. Bis hier hielt das Profil beides über den ganzen Stand:
                // an stadt-voll um 0,8 standen 35 von 35 Zuschauenden (joy) mit 39° gebeugtem Ellbogen, beide Unterarme 47° vor dem Leib.
                // (Yoshida et al. 2022, J Orthop Surg Res 17:239, aufrechtes CT, 158 Arme: im Stand hängt der Ellbogen 15,5° gebeugt, IQR 13,2–18,1°)
                var gW = [leibGeste(mp, mref, 0) ? leibGesteWert(t, 0) : 1, leibGeste(mp, mref, 1) ? leibGesteWert(t, 1) : 1];
                for (var ri = 0; ri < MOTION_RIG_MAP.length; ri++) {
                    var row = MOTION_RIG_MAP[ri];
                    var seg = row.bone.split(".");
                    var dv = ((Number(mp[row.key]) || 0) - (Number(mref[row.key]) || 0)) * wi;
                    // (die Abspreizung selbst, Schulter z, zählt das Ende der Pose vom Lot — dort trägt sie denselben Anteil)
                    if (seg[1] !== "shoulder" || row.axis !== "z") {
                        if (seg[0] === "armL") dv *= gW[0];
                        else if (seg[0] === "armR") dv *= gW[1];
                    }
                    var accKey = row.key + "." + row.axis;
                    var prev = r._kpmulAcc[accKey] || 0;
                    var out = prev + (dv - prev) * a;
                    r._kpmulAcc[accKey] = out;
                    if (!out) continue;
                    var bone = seg.length === 2 ? r[seg[0]] && r[seg[0]][seg[1]] : r[seg[0]];
                    if (bone && bone.rotation) bone.rotation[row.axis] += out * row.mul;
                }
                // DER SITZ (tag-der-bewohner, MOTION `sitz`): das Becken sinkt, bis das Hüftgelenk auf `sitz` seiner Höhe im Stand steht —
                // die Höhe im Stand ist die Kette Hüfte → Knie → Knöchel des Leibs über seiner Sohle (der Rahmen des Beckens, × seine
                // Skala), eingeschwungen wie die Glieder (dieselbe Rate)
                var sz = Number(mp.sitz) > 0 && r.legL.hip ? (1 - Number(mp.sitz)) * r.legL.hip.position.y * r.hips.scale.y * wi : 0,
                    szA = r._kpmulAcc.sitz || 0;
                r._sitzSenke = r._kpmulAcc.sitz = szA + (sz - szA) * a;
            }
            if (r.hips && mp) {
                var m0 = mref || mp;
                var dX = ((Number(mp.bodyX) || 0) - (Number(m0.bodyX) || 0)) * wi;
                var dZ = ((Number(mp.bodyZ) || 0) - (Number(m0.bodyZ) || 0)) * wi;
                add(r.hips, "x", dX);
                add(r.hips, "z", dZ);
                var swayA = Number.isFinite(mp.sway) ? mp.sway : 0.022;
                add(r.hips, "z", leibStandWelle(t, STAND.schwanken[0]) * swayA * wi);
                add(r.hips, "x", leibStandWelle(t, STAND.schwanken[1], 0.125) * swayA * 0.35 * wi);
            }
        }
        var S = w > 0.001 && gait && gait.S > 0 ? gait.S : 0;
        var MM = S > 0 ? M : null;
        var sw = Math.sin(walkPhase);
        r._gangSenke = 0;
        if (r._gangStand) r._gangStand[0] = r._gangStand[1] = true;
        if (r._gangRoll) r._gangRoll[0] = r._gangRoll[1] = null;
        // DER SCHWUNG AUF DER FROUDE-ACHSE (nerv-schwung, `leibSchwung`): Knie, Aufsatz, Rumpf und Arme aus der Froude-Zahl des Schritts
        var SW = w > 0.001 ? leibSchwung(gait && gait.fr, gait && gait.lauf, r._schwung || (r._schwung = {})) : null;
        if (MM && MM.l1 > 0 && MM.l2 > 0) {
            var tast = gait.tast;
            var Sl = S / MM.wz;
            var hubL = (gait.hub * MM.L) / MM.wpl;
            var L12 = MM.l1 + MM.l2;
            var R = TC.gangReich(L12);
            // die Zeile des Gangs mit dem Aufsatz dieses Tempos (tetrapoda gangAufsatz: Ferse · Mittelfuß · Vorfuß), je Rig gehalten
            if (r._gangZQuelle !== Z) {
                r._gangZQuelle = Z;
                r._gangZ = Object.assign({}, Z);
                r._sohleZ = null;
            }
            var Zf = r._gangZ;
            Zf.aufsatzWinkel = SW.aufsatz;
            // DAS KNIE BEIM AUFSETZEN (nerv-schwung, `leibSchwung` knieAufsatz): der Fuß setzt mit dem Knie um κ gebeugt auf — die Kette
            // reicht dann d(κ) = √(l1² + l2² + 2·l1·l2·cos κ) (Gehen 5°: über der Reichweite R, das Becken bleibt; Sprint 26°: das
            // Becken trägt um R − d tiefer, Novacheck 1998: nie durchgestreckt). Becken, Versatz und Fußweg rechnen an ihr, die Rolle des
            // Fußes an R (Rf: derselbe Fuß).
            var Rtd = Math.min(R, Math.sqrt(MM.l1 * MM.l1 + MM.l2 * MM.l2 + 2 * MM.l1 * MM.l2 * Math.cos(SW.knieAufsatz)));
            var FL = TC.gangFuss(walkPhase, Sl, tast, Zf, Rtd, R);
            var FR = TC.gangFuss(walkPhase + Math.PI, Sl, tast, Zf, Rtd, R);
            var roll = r._gangRoll || (r._gangRoll = [null, null]);
            // die Rolle des gebauten Fußes (`leibSohle`: Spitze, Sohle, Ferse um den Knöchel) — die Ferse, um die er beim Aufsetzen rollt,
            // ist die Ferse seiner Sohle (nerv-schwung: das Gesetz rollte um 5,8 cm, die Sohle reicht 9,2 cm hinter den Knöchel — die
            // Ferse stand 1,2 cm im Boden)
            var Zs = r._sohle && (r._sohleZ || (r._sohleZ = Object.assign({}, Zf, { ballen: r._sohle[0] / R, knoechel: r._sohle[1] / R }, r._sohle[2] < 0 ? { ferse: -r._sohle[2] / R } : null)));
            if (Zs) Zs.aufsatzWinkel = SW.aufsatz;
            roll[0] = Zs ? TC.gangFuss(walkPhase, Sl, tast, Zs, Rtd, R) : FL;
            roll[1] = Zs ? TC.gangFuss(walkPhase + Math.PI, Sl, tast, Zs, Rtd, R) : FR;
            // das Becken trägt den gebauten Fuß (Zs), sonst den der Zeile
            var tief = L12 - Rtd + TC.gangBecken(walkPhase, Sl, tast, Rtd, gait.omega, Zs || Zf, MM.wpl, R);
            r._gangSenke = tief;
            var auf = 2 * Math.PI * (1 - tast);
            var uu = function (p) {
                return ((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
            };
            r._gangStand = r._gangStand || [false, false];
            r._gangStand[0] = uu(walkPhase) >= auf;
            r._gangStand[1] = uu(walkPhase + Math.PI) >= auf;
            // DAS KNIE IM SCHWUNG (nerv-schwung): die Beugung folgt im Schwung dem Bogen κ(t) = knie · sin(π · t^γ) mit der Spitze bei
            // schwungSpitze des Schwungs (t^γ = ½) — die Kette reicht dann d(κ) = √(l1² + l2² + 2·l1·l2·cos κ), der Fuß steht höchstens
            // √(d² − dz²) unter der Hüfte: die Ferse kommt zum Gesäß, statt knapp über den Boden zu streichen. Wo der Weg des Fußes das
            // Knie tiefer beugt (Abheben, Aufsetzen), trägt er. Bis hier faltete nur der Hub des Fußes (hubLauf 0,3 L) das Knie.
            var gam = Math.log(0.5) / Math.log(Zf.schwungSpitze),
                swPh = 2 * Math.PI * (1 - tast);
            var unten = function (F, h, ph) {
                var u = uu(ph),
                    y = Math.min(L12 - tief - h, Math.sqrt(Math.max(0, R * R - F.dz * F.dz)));
                if (u < swPh && SW.knie > 0) {
                    var k = SW.knie * Math.sin(Math.PI * Math.pow(u / swPh, gam)),
                        d2 = MM.l1 * MM.l1 + MM.l2 * MM.l2 + 2 * MM.l1 * MM.l2 * Math.cos(k);
                    y = Math.min(y, Math.sqrt(Math.max(0, d2 - F.dz * F.dz)));
                }
                return y;
            };
            var ikL = root.__koerperCore.leibZweiKnochen(MM.l1, MM.l2, FL.dz, unten(FL, FL.hub * hubL + FL.heb, walkPhase));
            var ikR = root.__koerperCore.leibZweiKnochen(MM.l1, MM.l2, FR.dz, unten(FR, FR.hub * hubL + FR.heb, walkPhase + Math.PI));
            add(r.legL.hip, "x", ikL.hip * w);
            add(r.legL.knee, "x", ikL.knee * w);
            add(r.legL.ankle, "x", (FL.roll - ikL.hip - ikL.knee) * w);
            add(r.legR.hip, "x", ikR.hip * w);
            add(r.legR.knee, "x", ikR.knee * w);
            add(r.legR.ankle, "x", (FR.roll - ikR.hip - ikR.knee) * w);
            sw = Math.max(-1, Math.min(1, (FR.dz - FL.dz) / Sl));
        }
        if (w > 0.001) {
            var wa = w * amp;
            // DIE ARME UND DER RUMPF DES GANGS (nerv-schwung, `leibSchwung`): die Schulter schwingt im Gegentakt zum Fußweg der Beine
            // um ± arm, der Ellbogen beugt um ellbogen (Gehen 17° fast gestreckt, Sprint 89°), der Rumpf neigt sich um rumpf nach vorn
            // — je eine Zahl der EINEN Kurve. Bis hier trug die Schulter ± 0,4 rad × die Amplitude des Tempos (am Gehen 33° Schwung,
            // im Sprint 56°), der Ellbogen eine eigene Tafel über den Tastgrad (GANG_ARME), der Rumpf stand im Sprint lotrecht.
            // Der Ellbogen schließt sich vorn und öffnet sich hinten um ± ELLBOGEN_HUB seiner Beugung (Mann & Herman 1985: im Sprint
            // vorn ~115°, hinten ~60° — die Hand kommt hinter die Hüfte); bis hier beugte er sich hinten um 0,2 rad MEHR (die Hand
            // blieb im Sprint auch im Rückschwung 12 cm vor der Hüfte).
            var ell = SW.ellbogen;
            add(r.armL.shoulder, "x", -SW.arm * sw * w);
            add(r.armR.shoulder, "x", SW.arm * sw * w);
            add(r.armL.elbow, "x", -ell * (1 + ELLBOGEN_HUB * sw) * w);
            add(r.armR.elbow, "x", -ell * (1 - ELLBOGEN_HUB * sw) * w);
            add(r.spine, "x", SW.rumpf * w);
            add(r.spine, "z", 0.05 * sw * wa);
            add(r.spine, "y", 0.07 * sw * wa);
            add(r.chest, "y", -0.06 * sw * wa);
            if (satz)
                for (var si = 0; si < MOTION_RIG_MAP.length; si++) {
                    var sr = MOTION_RIG_MAP[si],
                        sd = satz[sr.key];
                    if (!sd) continue;
                    var sg = sr.bone.split("."),
                        sb = sg.length === 2 ? r[sg[0]] && r[sg[0]][sg[1]] : r[sg[0]];
                    if (sb && sb.rotation) sb.rotation[sr.axis] += sd * sr.mul * w;
                }
        }
        // DIE RUHE IST DER BODEN, KEIN SOCKEL (a-haltung): die Abspreizung, die ein Profil der Schulter gibt (MOTION_RIG_MAP armL /
        // armR gegen das Labor-idle — das einzige Delta an ihrer z-Achse), nennt ihren Winkel vom LOT: so hing der Arm im Labor, als
        // die Profile entstanden (die neutrale Pose stellte jede Schulter auf 0). Die Schulter steht auf dem größeren von Ruhe und
        // Profil — der Arm hängt am Rumpf, bis ein Profil ihn weiter hebt (joy 0,6 rad: 34°). Bis hier lag das Profil AUF der Ruhe:
        // mittags (showcase 0,15 rad) stand die Menge der Linse mit p95 29° in der A-Haltung, das spielende Kind (joy) mit 58,5°.
        // Hebt das Profil eine Seite über das Band der Ruhe, ist ihre Abspreizung die Geste zur Uhr t (`leibGesteWert`, a-haltung 2).
        // `r.armLot` merkt je Seite den Winkel vom Lot: wer die Pose auf einen anderen Leib legt (die Vorlage der Menge,
        // `_bewohnerRaumStellen`), stellt ihn auf dessen Ruhe — die Pose ist der Winkel vom Lot, der Boden der des Leibs.
        var sL = r.armL.shoulder,
            sR = r.armR.shoulder,
            uL = r.armRuhe[0].shoulder,
            uR = r.armRuhe[1].shoulder,
            lot = r.armLot || (r.armLot = []);
        lot[0] = sL && uL ? (sL.rotation.z - uL[2]) * (leibGeste(mp, mref, 0) ? leibGesteWert(t, 0) : 1) : 0;
        lot[1] = sR && uR ? (sR.rotation.z - uR[2]) * (leibGeste(mp, mref, 1) ? leibGesteWert(t, 1) : 1) : 0;
        // (stand-lebt 3) im Stand hält der Boden die Luft des Daumens der Mittelstellung, wo die Hand vor dem Schenkel hängt
        // (`STAND.ruhe.daumen` am Lot, bis `daumenBis` linear zu 0; × der Anteil des Stands)
        var RD = STAND.ruhe,
            dau = function (u) {
                return w < 0.999 ? RD.daumen * Math.max(0, 1 - Math.abs(u) / RD.daumenBis) * (1 - w) : 0;
            };
        if (sL && uL) sL.rotation.z = Math.max(uL[2] + dau(uL[2]), lot[0]);
        if (sR && uR) sR.rotation.z = Math.min(uR[2] - dau(uR[2]), lot[1]);
        // DIE ARME DES TUNS (stand-lebt 2, `STAND.tun`/`arme`): wer steht, rührt die Hände nach dem, was er tut (`r.standTun`, der
        // Wirt setzt es aus dem Profil seines Stands, `_animateHumanoidRig`) — die Schulter beugt sich vor, der Ellbogen hebt den
        // Unterarm, je Seite im eigenen Takt; im Gehen tragen die Arme den Gang
        var AT = w < 0.999 && r.standTun && r.standTun.je > 0 ? r.standTun : null;
        if (AT)
            for (var si = 0; si < 2; si++) {
                if (AT.seite != null && si !== AT.seite) continue; // (kunst-am-leib 3) das Tun EINER Hand
                var arm = si ? r.armR : r.armL,
                    hb = leibTunWert(t, si, AT) * (1 - w);
                if (!hb || !arm) continue;
                add(arm.shoulder, "x", -AT.schulter * hb);
                add(arm.elbow, "x", -AT.ellbogen * hb);
            }
        if (r.hips) {
            if (r._baseHipY == null) r._baseHipY = r.hips.position.y;
            r.hips.position.y = r._baseHipY - r._gangSenke * w - (r._sitzSenke || 0);
        }
    }

    // ── DER EINE LEIB-LÖSER DER POSE (je Verb und Phase): Hand am Griff-Anker, Fuß am Tritt-Anker, je Glied die Zwei-Knochen-
    //    Kette in 3D (Schulter–Ellbogen–Griff der Hand, Hüfte–Knie–Knöchel–Ballen), die Wurzel aus dem Verb. Gerechnet im
    //    Rahmen der Wurzel (Gelenk-Einheiten, vor ihrer Skala), ausgegeben als Welt-Lage der Wurzel und lokale Quaternionen —
    //    der Wirt legt sie auf DIESELBEN Gelenke (Welt: das Rig des Ofens, Labor: der Baum des Gusses).
    function _qMul(a, b) {
        return [
            a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
            a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
            a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
            a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
        ];
    }
    function _qInv(q) {
        return [-q[0], -q[1], -q[2], q[3]];
    }
    function _qRot(q, v) {
        var x = v[0],
            y = v[1],
            z = v[2],
            qx = q[0],
            qy = q[1],
            qz = q[2],
            qw = q[3];
        var ix = qw * x + qy * z - qz * y,
            iy = qw * y + qz * x - qx * z,
            iz = qw * z + qx * y - qy * x,
            iw = -qx * x - qy * y - qz * z;
        return [ix * qw + iw * -qx + iy * -qz - iz * -qy, iy * qw + iw * -qy + iz * -qx - ix * -qz, iz * qw + iw * -qz + ix * -qy - iy * -qx];
    }
    function _qAchse(ax, w) {
        var s = Math.sin(w / 2);
        return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(w / 2)];
    }
    // Euler in der Ordnung des Rigs (XYZ: erst z, dann y, dann x im Eltern-Rahmen — die THREE-Voreinstellung der Gelenke)
    function _qEuler(x, y, z) {
        var c1 = Math.cos(x / 2),
            c2 = Math.cos(y / 2),
            c3 = Math.cos(z / 2),
            s1 = Math.sin(x / 2),
            s2 = Math.sin(y / 2),
            s3 = Math.sin(z / 2);
        return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
    }
    // die Wurzel in der Ordnung der Gruppe des Wirts (YXZ: Gier, dann Nicken, dann Rollen)
    function _qGier(gier, nick, roll) {
        return _qMul(_qMul(_qAchse([0, 1, 0], gier), _qAchse([1, 0, 0], nick || 0)), _qAchse([0, 0, 1], roll || 0));
    }
    // die Rotation, die die Basis (e1, e2) auf (f1, f2) legt (beide orthonormal ergänzt)
    function _qBasis(e1, e2, f1, f2) {
        var a2 = _norm(_sub(e2, _mul(e1, _dot(e2, e1)))),
            b2 = _norm(_sub(f2, _mul(f1, _dot(f2, f1))));
        var a3 = _cross(e1, a2),
            b3 = _cross(f1, b2);
        // R = B · Aᵀ
        var m = [];
        for (var i = 0; i < 3; i++)
            for (var j = 0; j < 3; j++) m[i * 3 + j] = f1[i] * e1[j] + b2[i] * a2[j] + b3[i] * a3[j];
        var tr = m[0] + m[4] + m[8],
            q;
        if (tr > 0) {
            var s = 0.5 / Math.sqrt(tr + 1);
            q = [(m[7] - m[5]) * s, (m[2] - m[6]) * s, (m[3] - m[1]) * s, 0.25 / s];
        } else if (m[0] > m[4] && m[0] > m[8]) {
            var s1 = 2 * Math.sqrt(1 + m[0] - m[4] - m[8]);
            q = [0.25 * s1, (m[1] + m[3]) / s1, (m[2] + m[6]) / s1, (m[7] - m[5]) / s1];
        } else if (m[4] > m[8]) {
            var s2 = 2 * Math.sqrt(1 + m[4] - m[0] - m[8]);
            q = [(m[1] + m[3]) / s2, 0.25 * s2, (m[5] + m[7]) / s2, (m[2] - m[6]) / s2];
        } else {
            var s3 = 2 * Math.sqrt(1 + m[8] - m[0] - m[4]);
            q = [(m[2] + m[6]) / s3, (m[5] + m[7]) / s3, 0.25 * s3, (m[3] - m[1]) / s3];
        }
        var l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1;
        return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
    }
    // DIE KETTE DES LEIBS aus dem Skelett des Gusses ({joints:[{name, parent, pos, quat, scale}], root, handMitte, sitz}): die Ruhe-Lage
    // je Gelenk (relativ zum Eltern-Gelenk, Gelenk-Einheiten), die Skala der Wurzel (die Dials), die Mitte der Hand, die Höhe des
    // Sitzes (leibSitz, die gegossene Haut), die Sohle und der Ballen des Fußes (labProportionen footBelowAnkle, Gang-Zeile ballen ×
    // Bein) — und die Maße des Leibs in Metern
    var KETTE_GELENKE = ["torso", "head", "arm1", "arm-1", "elbow1", "elbow-1", "hand1", "hand-1", "hip1", "hip-1", "knee1", "knee-1", "ankle1", "ankle-1"];
    // DIE SOHLE DES GEBAUTEN FUSSES (leib.K2 — die EINE Messung für Welt, Labor und Linse): [Spitze vor, Sohle unter, Ferse vor]
    // dem Knöchel im Knöchel-Raum der Bind-Pose — die Ecken der Haut, die der Knöchel trägt (Gewicht > 0,5, jede Haut unter `mesh`):
    // die vorderste Stelle der Unterkante (≤ 0,02 Maß über der tiefsten), die tiefste, die hinterste. Ein Fuß ohne Zehen-Gelenk
    // rollt über die Spitze seiner Sohle (die Welt: `_gaitRollung`). Die Rechnung ist die der THREE-Matrix (Spalten-Ordnung,
    // dieselbe Folge der Summen), ohne THREE: der Knöchel-Raum = boneInverse × bindMatrix × Ecke. null: keine Haut am Knöchel.
    // DIE GUSS-LAGE eines Meshes (haar.K4 — die Leser der gegossenen Haut: leibSohle · leibSitz · leibGlieder, die Haut-Proben des
    // Labors): ein Tuch, das der weiche Löser bewegt, trägt in seinem Positions-Puffer den Takt (`tuchTakt` schreibt ihn, im Labor in
    // die Geometrie selbst, in der Welt in die eigene Spalte) — gemessen wird der Guss, nie ein Takt des Tuchs: der Puffer eines
    // Zustands (`tuchZustand` trägt ihn hier ein) liest seine Ruhe-Lage (die drapierte Ecke des Gitters), jeder andere sich selbst.
    var _TUCH_RUHE = typeof WeakMap === "function" ? new WeakMap() : null;
    function leibGussLage(o) {
        var pa = o.geometry.attributes.position,
            r = _TUCH_RUHE && _TUCH_RUHE.get(pa);
        if (!r) return pa;
        return {
            count: pa.count,
            getX: function (i) {
                return r[3 * i];
            },
            getY: function (i) {
                return r[3 * i + 1];
            },
            getZ: function (i) {
                return r[3 * i + 2];
            },
        };
    }
    function leibSohle(mesh, knoechel) {
        var p = [];
        var komp = function (a, i, k) {
            return k === 0 ? a.getX(i) : k === 1 ? a.getY(i) : k === 2 ? a.getZ(i) : a.getW(i);
        };
        mesh.traverse(function (o) {
            var b = o.isSkinnedMesh ? o.skeleton.bones.indexOf(knoechel) : -1;
            if (b < 0) return;
            var A = o.geometry.attributes,
                si = A.skinIndex,
                sw = A.skinWeight,
                pa = leibGussLage(o);
            var ae = o.skeleton.boneInverses[b].elements,
                be = o.bindMatrix.elements,
                e = new Array(16),
                r,
                c;
            for (c = 0; c < 4; c++) for (r = 0; r < 4; r++) e[c * 4 + r] = ae[r] * be[c * 4] + ae[4 + r] * be[c * 4 + 1] + ae[8 + r] * be[c * 4 + 2] + ae[12 + r] * be[c * 4 + 3];
            for (var i = 0; i < pa.count; i++)
                for (var k = 0; k < 4; k++)
                    if (komp(si, i, k) === b && komp(sw, i, k) > 0.5) {
                        var x = pa.getX(i),
                            y = pa.getY(i),
                            z = pa.getZ(i),
                            w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
                        p.push([(e[0] * x + e[4] * y + e[8] * z + e[12]) * w, (e[1] * x + e[5] * y + e[9] * z + e[13]) * w, (e[2] * x + e[6] * y + e[10] * z + e[14]) * w]);
                    }
        });
        if (!p.length) return null;
        var y0 = Infinity,
            vorn = -Infinity,
            hinten = Infinity,
            j;
        for (j = 0; j < p.length; j++) y0 = Math.min(y0, p[j][1]);
        for (j = 0; j < p.length; j++) {
            if (p[j][1] <= y0 + 0.02) vorn = Math.max(vorn, p[j][2]);
            hinten = Math.min(hinten, p[j][2]);
        }
        return [vorn, -y0, hinten];
    }
    // DIE HÖHE DES SITZES (w4-koerper-park — die gegossene Haut statt der geratenen 0,1 m): wie hoch die Mitte der Hüft-Gelenke über
    // der tiefsten Haut des Sitzenden steht — die Haut des Beckens (Gewicht > 0,5 am Wurzel-Gelenk), um die Neigung des Beckens gegen
    // die Fläche gedreht (SITZ_KIPP: −1,2 … 0,6 rad, nach vorn +), die Haut des Oberschenkels (Gewicht > 0,5 am Hüft-Gelenk, das
    // obere Hälfte bis zum Knie: was auf dem Sitz liegt — seit dem Kanon der Glieder liegt die tiefste Haut des Schenkels unter der
    // Mitte seines Bauchs, das Drittel griff 1,4 cm in den Sitz der Schaukel, gate:tier-gang Bewegung) um die Beuge des Sitzens (VERB_POSE.sitzHuefte) in der Fläche gedreht —
    // jede Ecke gehäutet wie im Shader: ihr Anteil an den Oberschenkeln beugt, der Rest kippt mit dem Becken (w21-leib-bau);
    // dieselbe Bind-Rechnung wie leibSohle (Knochen-Raum = boneInverse × bindMatrix × Ecke). Meter je Neigung (Gelenk-Einheiten ×
    // Skala der Wurzel × Maßstab), Leser `_sitzTiefe`. knochen {mensch, hip1, "hip-1"}: die Gelenke der Haut (Welt: das Rig, Labor: der
    // Baum des Gusses). null: keine Haut an Becken oder Hüfte.
    var SITZ_KIPP = Object.freeze({ von: -1.2, schritt: 0.1, n: 19 });
    // DIE DICKE DER GLIEDER (w4-koerper-park — der Löser führt sie an den Teilen der Geräte vorbei): je Glied der Halbmesser der
    // gegossenen Haut um seinen Knochen — die Ecken mit Gewicht > 0,5 am Gelenk (Oberarm arm, Unterarm elbow, Oberschenkel hip,
    // Unterschenkel knee) im mittleren Teil des Glieds (25–75 % der Strecke Gelenk → Kind-Gelenk: die Säume an Schulter, Hüfte und
    // Gelenk zählen nicht), ihr Abstand zur Strecke im Knochen-Raum der Bind-Pose (dieselbe Rechnung wie leibSohle), die größte (der Kanon
    // verjüngt das Glied: das 75. Perzentil trug die Hüfte zu nah an die Kletterwand, das Knie beugte 133° > 130°), beide Seiten
    // zusammen, in Metern. null: ein Glied ohne Haut.
    var GLIED_KNOCHEN = Object.freeze({ oberarm: ["arm", "elbow"], unterarm: ["elbow", "hand"], oberschenkel: ["hip", "knee"], unterschenkel: ["knee", "ankle"] });
    function leibGlieder(mesh, sk, knochen) {
        var J = {},
            i,
            out = {};
        for (i = 0; i < sk.joints.length; i++) J[sk.joints[i].name] = sk.joints[i];
        var m = J[sk.root].scale[1] * leibMassstab(),
            ab = {};
        mesh.traverse(function (o) {
            if (!o.isSkinnedMesh) return;
            var A = o.geometry.attributes,
                si = A.skinIndex,
                sw = A.skinWeight,
                pa = leibGussLage(o),
                be = o.bindMatrix.elements,
                E = {};
            var komp = function (a, n, k) {
                return k === 0 ? a.getX(n) : k === 1 ? a.getY(n) : k === 2 ? a.getZ(n) : a.getW(n);
            };
            for (var g in GLIED_KNOCHEN)
                for (var sd = 0; sd < 2; sd++) {
                    var nm = GLIED_KNOCHEN[g][0] + (sd ? "-1" : "1"),
                        b = o.skeleton.bones.indexOf(knochen[nm]);
                    if (b < 0) continue;
                    var ae = o.skeleton.boneInverses[b].elements,
                        e = new Array(16),
                        r,
                        c;
                    for (c = 0; c < 4; c++) for (r = 0; r < 4; r++) e[c * 4 + r] = ae[r] * be[c * 4] + ae[4 + r] * be[c * 4 + 1] + ae[8 + r] * be[c * 4 + 2] + ae[12 + r] * be[c * 4 + 3];
                    E[b] = { e: e, g: g, kind: J[GLIED_KNOCHEN[g][1] + (sd ? "-1" : "1")].pos };
                }
            for (var n = 0; n < pa.count; n++)
                for (var k = 0; k < 4; k++) {
                    var B = E[komp(si, n, k)];
                    if (!B || !(komp(sw, n, k) > 0.5)) continue;
                    var e2 = B.e,
                        x = pa.getX(n),
                        y = pa.getY(n),
                        z = pa.getZ(n),
                        w = 1 / (e2[3] * x + e2[7] * y + e2[11] * z + e2[15]);
                    var q = [(e2[0] * x + e2[4] * y + e2[8] * z + e2[12]) * w, (e2[1] * x + e2[5] * y + e2[9] * z + e2[13]) * w, (e2[2] * x + e2[6] * y + e2[10] * z + e2[14]) * w];
                    var l2 = _dot(B.kind, B.kind),
                        u = l2 > 0 ? _dot(q, B.kind) / l2 : 0;
                    if (u < 0.25 || u > 0.75) continue;
                    (ab[B.g] = ab[B.g] || []).push(_len(_sub(q, _mul(B.kind, u))));
                }
        });
        for (var g2 in GLIED_KNOCHEN) {
            var L = ab[g2];
            if (!L || !L.length) return null;
            L.sort(function (a, b) {
                return a - b;
            });
            out[g2] = L[L.length - 1] * m;
        }
        return out;
    }
    function leibSitz(mesh, sk, knochen) {
        var J = {},
            i;
        for (i = 0; i < sk.joints.length; i++) J[sk.joints[i].name] = sk.joints[i];
        var s = J[sk.root].scale,
            qS = _qEuler(VERB_POSE.sitzHuefte, 0, 0),
            hY = (J.hip1.pos[1] + J["hip-1"].pos[1]) / 2,
            hZ = (J.hip1.pos[2] + J["hip-1"].pos[2]) / 2,
            becken = [],
            nBecken = 0,
            nBein = 0;
        var komp = function (a, n, k) {
            return k === 0 ? a.getX(n) : k === 1 ? a.getY(n) : k === 2 ? a.getZ(n) : a.getW(n);
        };
        mesh.traverse(function (o) {
            if (!o.isSkinnedMesh) return;
            var namen = ["mensch", "hip1", "hip-1"],
                idx = namen.map(function (n) {
                    return o.skeleton.bones.indexOf(knochen[n]);
                });
            if (idx[0] < 0 && idx[1] < 0 && idx[2] < 0) return;
            var A = o.geometry.attributes,
                si = A.skinIndex,
                sw = A.skinWeight,
                pa = leibGussLage(o),
                be = o.bindMatrix.elements;
            // das Gewicht, wie der Shader der Welt es liest (Uint16 normiert, `hautGewichtGanz` über stamm `_hautGewicht`; das
            // Labor trägt Float32): Welt und Labor rechnen dieselbe Zahl (Labor = Welt im Takt, gate:tier-gang)
            var gw4 = new Float64Array(4),
                gwN = -1,
                gwU = null;
            var gew = function (n, k) {
                if (n !== gwN) {
                    for (var j = 0; j < 4; j++) gw4[j] = komp(sw, n, j);
                    gwU = hautGewichtGanz(gw4, 4);
                    gwN = n;
                }
                return gwU[k] / 65535;
            };
            var E = idx.map(function (b) {
                if (b < 0) return null;
                var ae = o.skeleton.boneInverses[b].elements,
                    e = new Array(16),
                    r,
                    c;
                for (c = 0; c < 4; c++) for (r = 0; r < 4; r++) e[c * 4 + r] = ae[r] * be[c * 4] + ae[4 + r] * be[c * 4 + 1] + ae[8 + r] * be[c * 4 + 2] + ae[12 + r] * be[c * 4 + 3];
                return e;
            });
            // die Ecke im Raum des Knochens g (Knochen-Raum = boneInverse × bindMatrix × Ecke)
            var lage = function (g, x, y, z) {
                var e = E[g],
                    w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
                return [(e[0] * x + e[4] * y + e[8] * z + e[12]) * w, (e[1] * x + e[5] * y + e[9] * z + e[13]) * w, (e[2] * x + e[6] * y + e[10] * z + e[14]) * w];
            };
            // die Ecke im Oberschenkel g, gebeugt wie im Sitzen
            var gebeugt = function (g, q) {
                var H = J[namen[g]];
                return _add(H.pos, _qRot(qS, [q[0] * H.scale[0], q[1] * H.scale[1], q[2] * H.scale[2]]));
            };
            for (var n = 0; n < pa.count; n++)
                for (var k = 0; k < 4; k++) {
                    var g = idx.indexOf(komp(si, n, k));
                    if (g < 0 || !(gew(n, k) > 0.5)) continue;
                    var x = pa.getX(n),
                        y = pa.getY(n),
                        z = pa.getZ(n),
                        q = lage(g, x, y, z);
                    if (g > 0 && q[1] < -_len(J[g === 1 ? "knee1" : "knee-1"].pos) / 2) continue;
                    // die Ecke gehäutet wie im Shader (Summe ihrer vier Gewichte, w21-leib-bau): der Anteil der Oberschenkel beugt mit
                    // ihnen, jeder andere (Wurzel, Rumpf) kippt mit dem Becken — bis hier zählte die Ecke starr an ihrem stärksten
                    // Gelenk, und die Brücke der EINEN Haut zwischen den Schenkeln (Wurzel 0,53, Schenkel 0,43) hing im Sitzen 0,77 E
                    // unter der Hüfte statt mit den Schenkeln gebeugt: der Leib saß 6 cm über dem Sitz, Arm und Schenkel in Kette und Griff
                    var ruhe = g > 0 ? _add(J[namen[g]].pos, [q[0] * J[namen[g]].scale[0], q[1] * J[namen[g]].scale[1], q[2] * J[namen[g]].scale[2]]) : q,
                        wB = 0,
                        yS = 0;
                    for (var k3 = 0; k3 < 4; k3++) {
                        var wk = gew(n, k3),
                            gk = idx.indexOf(komp(si, n, k3));
                        if (!(wk > 0)) continue;
                        if (gk > 0) yS += wk * (gebeugt(gk, gk === g ? q : lage(gk, x, y, z))[1] - hY);
                        else wB += wk;
                    }
                    becken.push([wB * (ruhe[1] - hY), wB * (ruhe[2] - hZ), yS]);
                    if (g > 0) nBein++;
                    else nBecken++;
                }
        });
        if (!nBecken || !nBein) return null;
        var tiefe = [],
            m = s[1] * leibMassstab();
        for (var k2 = 0; k2 < SITZ_KIPP.n; k2++) {
            var al = SITZ_KIPP.von + k2 * SITZ_KIPP.schritt,
                c = Math.cos(al),
                sn = Math.sin(al),
                yM = Infinity;
            for (var b = 0; b < becken.length; b++) yM = Math.min(yM, becken[b][0] * c - becken[b][1] * sn + becken[b][2]);
            tiefe.push(-yM * m);
        }
        return { von: SITZ_KIPP.von, schritt: SITZ_KIPP.schritt, tiefe: tiefe };
    }
    // die Höhe des Sitzes bei der Neigung al (rad, das Becken gegen die Fläche, nach vorn +), linear zwischen den Zeilen von leibSitz
    function _sitzTiefe(K, al) {
        var T = K.mass.sitzKipp,
            x = Math.max(0, Math.min(T.tiefe.length - 1, (al - T.von) / T.schritt)),
            i = Math.min(T.tiefe.length - 2, Math.floor(x));
        return T.tiefe[i] + (T.tiefe[i + 1] - T.tiefe[i]) * (x - i);
    }
    function leibKette(sk) {
        var J = {};
        for (var i = 0; i < sk.joints.length; i++) J[sk.joints[i].name] = sk.joints[i];
        if (!J[sk.root]) throw new Error("KERN-PFLICHT verletzt: das Skelett trägt keine Wurzel (leibKette)");
        for (var k = 0; k < KETTE_GELENKE.length; k++) if (!J[KETTE_GELENKE[k]]) throw new Error("KERN-PFLICHT verletzt: dem Skelett fehlt das Gelenk " + KETTE_GELENKE[k] + " (leibKette)");
        if (!sk.handMitte || !sk.handMitte.hand1 || !sk.handMitte["hand-1"]) throw new Error("KERN-PFLICHT verletzt: der Guss trägt keine Hand-Mitte (leibKette, Ofen L0)");
        if (!sk.sitz || !Array.isArray(sk.sitz.tiefe) || !(sk.sitz.tiefe.length > 1)) throw new Error("KERN-PFLICHT verletzt: der Leib trägt keine Höhe des Sitzes (leibKette, die gegossene Haut: leibSitz)");
        if (!sk.glieder || !(sk.glieder.unterarm > 0)) throw new Error("KERN-PFLICHT verletzt: der Leib trägt keine Dicke der Glieder (leibKette, die gegossene Haut: leibGlieder)");
        var LP = labProportionen(),
            f = leibMassstab(),
            s = J[sk.root].scale,
            G = leibGesetz().gang;
        var bein = _len(J.knee1.pos) + _len(J.ankle1.pos);
        var K = { J: J, root: sk.root, skala: s, f: f, handMitte: sk.handMitte, fussUnter: LP.footBelowAnkle, ballenZ: G.ballen * bein };
        var hY = J.hip1.pos[1];
        var schulterY = J.torso.pos[1] + J.arm1.pos[1];
        var unterarm = _len(_add(J.hand1.pos, sk.handMitte.hand1)),
            oberarm = _len(J.elbow1.pos);
        K.mass = {
            huefteM: (bein + LP.footBelowAnkle) * s[1] * f,
            schulterM: (schulterY - hY) * s[1] * f,
            schulterBreiteM: Math.abs(J.torso.pos[0] + J.arm1.pos[0]) * s[0] * f,
            reichM: (oberarm + unterarm) * s[1] * f,
            sitzKipp: sk.sitz,
            glied: sk.glieder,
            // die Hüfte vor der Kletter-Fläche: das gebeugte Bein findet Raum — der Oberschenkel zweimal (er faltet sich), der
            // Unterschenkel und die Sprosse (bis w4-koerper-park geraten 0,3 m: Oberschenkel und Knie lagen 11-14 cm hinter der Fläche)
            wandM: 2 * sk.glieder.oberschenkel + sk.glieder.unterschenkel + 2 * VERB_POSE.stangeM,
            fussM: (G.ballen * bein + 0.2) * s[2] * f,
        };
        K.mass.sitzHuefteM = _sitzTiefe(K, 0);
        K.mass.griffHoeheM = K.mass.huefteM + K.mass.schulterM + K.mass.reichM;
        // der Griff-Abstand (Schulter → Hand-Mitte), an dem der Ellbogen griffBeuge gebeugt ist (Kosinussatz über Ober- und Unterarm;
        // das Gesetz greift gestreckter als das Soll VERB_SOLL.griff erlaubt — die Schulter des Lösers ist geschätzt)
        var oa = oberarm * s[1] * f,
            ua = unterarm * s[1] * f,
            gb = Math.PI - (VERB_GESETZ.klettern.griffBeuge * Math.PI) / 180;
        K.mass.greifM = Math.sqrt(oa * oa + ua * ua - 2 * oa * ua * Math.cos(gb));
        return K;
    }
    // die Welt-Lage → der Rahmen der Wurzel (Gelenk-Einheiten vor ihrer Skala)
    function _inWurzel(R, p) {
        var d = _qRot(_qInv(R.q), _sub(p, R.p));
        return [d[0] / (R.f * R.s[0]), d[1] / (R.f * R.s[1]), d[2] / (R.f * R.s[2])];
    }
    // eine Welt-Richtung im Rahmen der Wurzel (die Skala der Wurzel streckt sie je Achse; Einheit)
    function _richtungWurzel(R, d) {
        var w = _qRot(_qInv(R.q), d);
        return _norm([w[0] / R.s[0], w[1] / R.s[1], w[2] / R.s[2]]);
    }
    // ein Glied: Ziel G (Wurzel-Rahmen) über die Kette Ursprung S (Wurzel-Rahmen) · Eltern-Rotation Qp (Wurzel-Rahmen) · u (zweites
    // Gelenk im eigenen Rahmen) · c (Ende im Rahmen des zweiten Gelenks, das um seine x-Achse um sg·φ beugt) · Pol pol (Wurzel-
    // Rahmen) → lokale Quaternion des ersten Gelenks, die Beuge φ, der Rest-Fehler (Gelenk-Einheiten)
    function _glied(S, Qp, u, c, G, pol, sg, phiMax) {
        var w = _qRot(_qInv(Qp), _sub(G, S)),
            d = _len(w);
        var r = function (phi) {
            return _add(u, _qRot(_qAchse([1, 0, 0], sg * phi), c));
        };
        var lo = 0,
            hi = phiMax,
            phi;
        if (_len(r(0)) <= d) phi = 0;
        else if (_len(r(phiMax)) >= d) phi = phiMax;
        else {
            for (var it = 0; it < 48; it++) {
                var m = (lo + hi) / 2;
                if (_len(r(m)) > d) lo = m;
                else hi = m;
            }
            phi = (lo + hi) / 2;
        }
        var ra = r(phi),
            ua = _norm(u),
            rn = _norm(ra);
        var cb = Math.max(-1, Math.min(1, _dot(ua, rn))),
            beta = Math.acos(cb);
        var wn = d > 1e-9 ? _mul(w, 1 / d) : _qRot(_qInv(Qp), [0, -1, 0]);
        var pl = _qRot(_qInv(Qp), pol);
        var pp = _sub(pl, _mul(wn, _dot(pl, wn)));
        if (_len(pp) < 1e-6) pp = Math.abs(wn[1]) < 0.9 ? _sub([0, 1, 0], _mul(wn, wn[1])) : _sub([1, 0, 0], _mul(wn, wn[0]));
        pp = _norm(pp);
        var ut = _add(_mul(wn, Math.cos(beta)), _mul(pp, Math.sin(beta)));
        // DAS GESTRECKTE GLIED (w21-leib-bau): liegt das Ende auf der Achse des Glieds (das Knie gestreckt, Ober- und Unterschenkel auf
        // einer Linie), bestimmen Ende und Ziel die Ebene der Beuge nicht — die Achse aus einem Rest von 1e-16 drehte das Glied nach dem
        // Rundungs-Rauschen um sich selbst (das Bein auf der Rutsche stand 0,04 oder 0,74 m neben seinem Ziel, je nach der siebten
        // Stelle der Sitz-Höhe). Dort gilt der Grenzwert derselben Abbildung (β → 0): die Richtung, in die das Ende beim Beugen
        // wandert, zeigt gegen den Pol
        var e2 = rn,
            f2 = wn;
        if (_len(_sub(rn, _mul(ua, _dot(rn, ua)))) < 1e-9) {
            var zieht = _mul(_cross([1, 0, 0], _qRot(_qAchse([1, 0, 0], sg * phi), c)), sg),
                zq = _sub(zieht, _mul(ua, _dot(zieht, ua)));
            if (_len(zq) > 1e-9) {
                e2 = _norm(zq);
                f2 = _sub(_mul(wn, Math.sin(beta)), _mul(pp, Math.cos(beta)));
            }
        }
        var q = _qBasis(ua, e2, ut, f2);
        var ende = _add(S, _qRot(Qp, _qRot(q, ra))),
            fehler = _len(_sub(ende, G));
        // was die Länge des Glieds nicht erreicht (gestreckt zu kurz, ganz gebeugt zu lang) — der Rest darüber ist ein Fehler des
        // Lösers (`ueber`; die Linse: leibSollUrteil „neben dem Ziel“, VERB_SOLL.glied)
        return { q: q, phi: phi, fehler: fehler, ueber: Math.max(0, fehler - Math.max(0, d - _len(r(0)), _len(r(phiMax)) - d)), ende: ende };
    }
    // P: {wurzel:{p (Welt, m), gier, nick, roll} | huefte:[x,y,z] (Welt, m) statt p, rumpf:{x,y,z}, kopf:{x,y,z}, haende:{hand1:[…]
    // Welt | null, "hand-1"}, griff:{hand1:[…] die Richtung der Stange, Welt — das Ziel der Hand ist der Punkt der Stange}, fuesse:{fuss1:{p:[…] Welt (der Ballen), nick} | null, …}, pol:{hand1:[…] Wurzel-Rahmen, …}, arme:{arm1:
    // {x,z,ell} lokal}, beine:{hip1:{x,z,knie,fuss}}} → {wurzel:{p, q}, q:{gelenk: [x,y,z,w]}, fehler:{hand1: m, …}, ueber:{hand1: m, …}}
    // (ueber: der Fehler über dem, was die Länge des Glieds nicht erreicht — ein Fehler des Lösers)
    function leibPose(K, P) {
        var J = K.J,
            s = K.skala,
            f = K.f;
        var Qr = _qGier(P.wurzel.gier || 0, P.wurzel.nick || 0, P.wurzel.roll || 0);
        var hM = _mul(_add(J.hip1.pos, J["hip-1"].pos), 0.5);
        var o = P.wurzel.huefte ? _sub(P.wurzel.huefte, _qRot(Qr, [hM[0] * s[0] * f, hM[1] * s[1] * f, hM[2] * s[2] * f])) : _v3(P.wurzel.p);
        var R = { p: o, q: Qr, f: f, s: s };
        var out = { wurzel: { p: o, q: Qr }, q: {}, fehler: {}, ueber: {} };
        var rz = P.rumpf || {};
        var Qt = _qEuler(rz.x || 0, rz.y || 0, rz.z || 0);
        out.q.torso = Qt;
        var kz = P.kopf || {};
        out.q.head = _qEuler(kz.x || 0, kz.y || 0, kz.z || 0);
        var T0 = J.torso.pos;
        for (var a = 0; a < 2; a++) {
            var sd = a === 0 ? "1" : "-1",
                sv = a === 0 ? 1 : -1;
            var arm = "arm" + sd,
                ell = "elbow" + sd,
                hand = "hand" + sd;
            var S = _add(T0, _qRot(Qt, J[arm].pos));
            var ziel = P.haende && P.haende[hand],
                hRi = null,
                Qh = null;
            // DIE HAND AN DER STANGE (griff {hand: Richtung der Stange, Welt}; das Ziel ist dann der Punkt der Stange): der Griff
            // `_griff` aus der Schulter dieser Pose — die Länge der Hand senkrecht auf der Stange, die Fläche mit dem Blick des Leibs
            // (liegt die Länge längs des Blicks, die Fläche nach unten: der Ristgriff)
            if (ziel && P.griff && P.griff[hand]) {
                var gr = _griff(_add(R.p, _qRot(R.q, [S[0] * f * s[0], S[1] * f * s[1], S[2] * f * s[2]])), ziel, P.griff[hand]),
                    blick = [Math.sin(P.wurzel.gier || 0), 0, Math.cos(P.wurzel.gier || 0)];
                if (_len(_cross(blick, gr.auf)) < 1e-3) blick = [0, -1, 0];
                ziel = gr.mitte;
                hRi = { auf: gr.auf, zu: blick };
            }
            if (ziel) {
                var c = _add(J[hand].pos, K.handMitte[hand]),
                    zW = _inWurzel(R, ziel);
                // die Hand mit Richtung ({auf, zu}, Welt): ihre Länge (Handgelenk → Hand-Mitte) längs auf, ihre Fläche (die Wölbung
                // der Finger, lokal +z) zu — der Löser führt dann das Handgelenk an den Punkt vor der Mitte
                if (hRi) {
                    Qh = _qBasis(_norm(K.handMitte[hand]), [0, 0, 1], _richtungWurzel(R, hRi.auf), _richtungWurzel(R, hRi.zu));
                    zW = _sub(zW, _qRot(Qh, K.handMitte[hand]));
                    c = J[hand].pos;
                }
                var pol = (P.pol && P.pol[hand]) || [sv * 0.8, -1, -0.4];
                var gl = _glied(S, Qt, J[ell].pos, c, zW, pol, -1, 2.5);
                // DIE WAHL DES ELLBOGENS (ellbogenWahl {pole: {hand: [Pol, …]}, guete(pWelt)}): je Pol der Lauf des Arms, der erste, dessen
                // Ellbogen frei steht (guete ≥ 0), sonst der beste — der Pol allein wird senkrecht zur Linie Schulter → Hand und trug den
                // Ellbogen beim Klettern in die Wand bzw. in den Pfosten
                var EW = P.ellbogenWahl;
                if (EW && EW.pole[hand]) {
                    var beste = null;
                    for (var pk = 0; pk < EW.pole[hand].length; pk++) {
                        var gk = _glied(S, Qt, J[ell].pos, c, zW, EW.pole[hand][pk], -1, 2.5);
                        var welt = function (p) {
                            return _add(R.p, _qRot(R.q, [p[0] * f * s[0], p[1] * f * s[1], p[2] * f * s[2]]));
                        };
                        var eW = _add(S, _qRot(Qt, _qRot(gk.q, J[ell].pos))),
                            wW = _add(eW, _qRot(Qt, _qRot(gk.q, _qRot(_qAchse([1, 0, 0], -gk.phi), J[hand].pos))));
                        var g = EW.guete(welt(S), welt(eW), welt(wW), ziel);
                        if (!beste || g > beste.g) beste = { gl: gk, g: g };
                        if (g >= 0) break;
                    }
                    gl = beste.gl;
                }
                out.q[arm] = gl.q;
                out.q[ell] = _qAchse([1, 0, 0], -gl.phi);
                out.fehler[hand] = gl.fehler * f * s[1];
                out.ueber[hand] = gl.ueber * f * s[1];
            } else {
                var aa = (P.arme && P.arme[arm]) || { x: 0, z: sv * 0.08, ell: 0.15 };
                out.q[arm] = _qEuler(aa.x || 0, 0, aa.z || 0);
                out.q[ell] = _qAchse([1, 0, 0], -(aa.ell || 0));
            }
            out.q[hand] = Qh ? _qMul(_qInv(_qMul(Qt, _qMul(out.q[arm], out.q[ell]))), Qh) : J[hand].quat.slice();
            var hip = "hip" + sd,
                knie = "knee" + sd,
                fuss = "ankle" + sd;
            var fz = P.fuesse && P.fuesse["fuss" + sd];
            if (fz) {
                var nick = fz.nick || 0;
                var Rf = _qAchse([1, 0, 0], nick);
                var ball = [0, -K.fussUnter, K.ballenZ];
                var A = _sub(_inWurzel(R, fz.p), _qRot(Rf, ball));
                var glb = _glied(J[hip].pos, [0, 0, 0, 1], J[knie].pos, J[fuss].pos, A, fz.pol || [0, 0, 1], 1, 2.4);
                // DIE WAHL DES KNIES (knieWahl, wie die des Ellbogens): der erste Pol, dessen Knie frei steht, sonst der beste
                var KW = P.knieWahl;
                if (KW && KW.pole["fuss" + sd]) {
                    var bK = null;
                    for (var kp = 0; kp < KW.pole["fuss" + sd].length; kp++) {
                        var gk2 = _glied(J[hip].pos, [0, 0, 0, 1], J[knie].pos, J[fuss].pos, A, KW.pole["fuss" + sd][kp], 1, 2.4);
                        var weltK = function (p) {
                            return _add(R.p, _qRot(R.q, [p[0] * f * s[0], p[1] * f * s[1], p[2] * f * s[2]]));
                        };
                        var kW = _add(J[hip].pos, _qRot(gk2.q, J[knie].pos)),
                            aW = _add(kW, _qRot(gk2.q, _qRot(_qAchse([1, 0, 0], gk2.phi), J[fuss].pos)));
                        var g2 = KW.guete(weltK(J[hip].pos), weltK(kW), weltK(aW));
                        if (!bK || g2 > bK.g) bK = { gl: gk2, g: g2 };
                        if (g2 >= 0) break;
                    }
                    glb = bK.gl;
                }
                out.q[hip] = glb.q;
                out.q[knie] = _qAchse([1, 0, 0], glb.phi);
                out.q[fuss] = _qMul(_qInv(_qMul(glb.q, out.q[knie])), Rf);
                out.fehler["fuss" + sd] = glb.fehler * f * s[1];
                out.ueber["fuss" + sd] = glb.ueber * f * s[1];
            } else {
                var bb = (P.beine && P.beine[hip]) || { x: 0, z: 0, knie: 0, fuss: 0 };
                out.q[hip] = _qEuler(bb.x || 0, 0, bb.z || 0);
                out.q[knie] = _qAchse([1, 0, 0], bb.knie || 0);
                out.q[fuss] = _qAchse([1, 0, 0], bb.fuss || 0);
            }
        }
        return out;
    }
    // DIE POSE JE VERB UND PHASE — die Ziele des Lösers aus dem Zustand des Verbs (L.leibVerb) und, frei, aus Sprung, Doppel-,
    // Wandsprung und Rutsch (die Luft-Posen des Labors, im Maß der Welt). Liefert die Pose (leibPose) oder null (frei am Boden:
    // die Gang-Pose `leibRigPose` trägt allein). ueber = true: die Pose legt sich ÜBER die Gang-Pose (nur die genannten Gelenke).
    var VERB_POSE = Object.freeze({
        // die Luft (Sprung): die Beine lesen die Vertikale (fl = vy·luftK), die Arme heben; Doppelsprung-Hocke tuckSec, Wand-Kick kickSec
        luftK: 0.12,
        tuckSec: 0.42,
        tuckHuefte: -1.6,
        tuckKnie: 2.0,
        kickSec: 0.34,
        kickArm: -1.6,
        // das Sitzen: die Hüfte gebeugt, das Knie gebeugt (Schaukel, Wippe), die Rutsche mit gestreckten Beinen
        sitzHuefte: -1.45,
        sitzKnie: 1.45,
        // die Beine auf dem Sitz zwischen den Ketten (die Schaukel: die Oberschenkel lagen 1,2 cm in der Kette) und über dem Hebel der
        // Wippe gespreizt (die Unterschenkel hängen neben dem Hebel, nie in ihm)
        sitzSpreiz: -0.04,
        wippeSpreiz: 0.3,
        // die Knie an Wand und Sprossen öffnen zur Seite (der Pol des Knies seitlich vor dem Leib — nach vorn trug er die Knie in die
        // Wand und durch die Sprossen)
        kletterKnie: 1.2,
        kletterEllbogen: 0.3,
        // die Pole des Ellbogens an jedem Griff der Reihe nach (`_griffEllbogen`; Wurzel-Rahmen der Seite 1: seitlich-hinten, hinten, hinten-oben,
        // zuletzt gerade hinten — an der Schaukel hängt die Kette 9 cm neben dem Gelenk der Schulter, jeder Pol nach außen trug den Oberarm
        // 1,2 cm in sie), der Rand, um den der Ellbogen vor der Fläche und innerhalb ihrer Breite steht
        griffPole: Object.freeze([Object.freeze([0.7, -0.6, -0.6]), Object.freeze([0.2, -1, -0.2]), Object.freeze([0.7, -0.3, -0.7]), Object.freeze([0.25, -0.2, -1]), Object.freeze([1, 0, -0.2]), Object.freeze([0.3, 0.5, -1]), Object.freeze([0, -0.2, -1])]),
        // der Halbmesser einer Sprosse bzw. Kante für die Freiheit der Glieder (m)
        stangeM: 0.02,
        // die Pole des Knies beim Klettern: ein Kranz von seitlich (90°) über vorn (0°) bis seitlich-hinten (120°), je etwas auf und ab —
        // nach vorn allein trug der Pol das Knie in die Wand
        // (je Winkel w der Pol [sin w, ±0,3, cos w] als Zahl: die Daten rufen beim Laden keine Transzendente — Plattform-Probe v7)
        kniePole: Object.freeze([
            Object.freeze([1, 0.3, 0]),
            Object.freeze([1, -0.3, 0]),
            Object.freeze([0.866, 0.3, 0.5]),
            Object.freeze([0.866, -0.3, 0.5]),
            Object.freeze([0.5, 0.3, 0.866]),
            Object.freeze([0.5, -0.3, 0.866]),
            Object.freeze([0, 0.3, 1]),
            Object.freeze([0, -0.3, 1]),
            Object.freeze([0.866, 0.3, -0.5]),
            Object.freeze([0.866, -0.3, -0.5]),
            Object.freeze([0.966, 0.3, 0.259]),
            Object.freeze([0.966, -0.3, 0.259]),
            Object.freeze([0.707, 0.3, 0.707]),
            Object.freeze([0.707, -0.3, 0.707]),
            Object.freeze([0.259, 0.3, 0.966]),
            Object.freeze([0.259, -0.3, 0.966]),
        ]),
        // die Stange in den Fingern: über der Mitte der Hand (m); der Bogen des Umsetzens steigt bis zu diesem Anteil des Schwungs
        griffVersatz: 0.02,
        bogenHoch: 0.85,
        // wie weit der Bogen von der Fläche abhebt (m): die Hand, der Fuß
        bogenHand: 0.1,
        bogenFuss: 0.1,
        // der Kletternde neigt Becken und Rumpf zur Fläche (die Schulter, aus der die Hand greift, liegt um ihren Sinus näher)
        kletterNick: 0.12,
        kletterRumpf: 0.05,
        rutschHuefte: -1.35,
        rutschKnie: 0.25,
        // das Balancieren: die Arme abgespreizt, die Füße auf der Linie (die Hüfte adduziert um die halbe Hüft-Breite)
        balanceArm: 1.25,
        // die Füße auf der Bahn der Rutsche: der Ballen rutschVor voraus und rutschBallen über dem Blech, die Zehen auf (rutschFuss)
        rutschVor: 0.85,
        rutschBallen: 0.27,
        rutschFuss: -1.25,
        // der Rumpf auf der Rutsche: zurück um rutschLehne und je rad Gefälle um rutschLehneNeig mehr (nie vor über die Beine)
        rutschLehne: -0.1,
        rutschLehneNeig: 0.3,
        // der Griff der Wippe (die Hände je Seite um wippeGriff vom Griff), der Tritt des Kletterns (der Ballen trittH über, trittVor
        // vor dem Anker)
        wippeGriff: 0.12,
        trittH: 0.02,
        trittVor: 0.05,
        // der Fuß auf der Sprosse liegt waagrecht (gegen den Nick der Wurzel 0,12), die Spitze leicht auf — sie ragt über die Sprosse
        // zur Fläche hin, nie in sie
        trittNick: -0.3,
        // das Hängen am Holm: die Knie gebeugt, die Füße zusammen (frei über der Leiter des Zugangs)
        hangKnie: 0.75,
    });
    // DAS SOLL DER BEWEGUNG (die Linse gate:mensch-anatomie misst den EINEN Takt und den EINEN Löser dagegen): je Verb und Phase
    // die Bänder der Gelenk-Winkel in Grad — knie/ellbogen die Beugung (0 = gestreckt), huefte der Oberschenkel gegen den Rumpf
    // in der Sagittal-Ebene (vor +), schulter die Hebung des Oberarms (0 = hängt, 180 = über dem Kopf); das Band gilt beiden Seiten
    // über die ganze Phase, …Max/…Min der Spitze bzw. dem Tiefpunkt der Phase je Seite. Quellen: Gehen Perry & Burnfield 2010 (Knie
    // im Stand ≤ 15°, im Schwung ~60°), Laufen Novacheck 1998 (Knie im Schwung 80–130°), die Arme im Lauf Hinrichs 1990 (Ellbogen
    // ~90°), Sitzen und Hängen die Anatomie der Gelenke (Knie 0–150°, Ellbogen 0–150°, Schulter-Hebung bis 180°). Die Hand liegt
    // höchstens `hand` m am Anker, der Fuß nie in der Substanz des Geräts (`fuss` m: die Tiefe, die Tritt-Fläche trägt ihn), die
    // Tempi im realen Band (m/s; Klettern an Sprosse und Griff 0,3–0,6, Brachiation 0,2–0,6, der Tandem-Gang auf dem Balken
    // ≤ 0,5), die Periode der Schaukel 2π√(L/g) auf `periode` genau. Die Hüfte des Gangs (Gehen, Laufen) steht nicht im Soll: die
    // Stand-IK des Fußes (Lock, Rolle um die Spitze der Sohle, Stamm `_gaitApplyFussIK`) fährt nur die Welt, das Labor zeigt die
    // Pose des Gesetzes ohne sie — die Hüfte ist offen gemessen (Gehen −29…41°, Laufen −52…75°), nie geurteilt.
    var _SITZ_ARME = { ellbogen: [40, 150], schulter: [20, 100] };
    var VERB_SOLL = Object.freeze({
        winkel: Object.freeze({
            "schaukeln:0": Object.assign({ knie: [60, 110], huefte: [60, 110] }, _SITZ_ARME),
            "schaukeln:1": Object.assign({ knie: [0, 45], huefte: [60, 110] }, _SITZ_ARME),
            "schaukeln:2": Object.assign({ knie: [70, 130], huefte: [60, 110] }, _SITZ_ARME),
            "wippen:0": { knie: [40, 120], huefte: [45, 110], ellbogen: [30, 150], schulter: [0, 90] },
            "wippen:1": { knie: [40, 120], huefte: [45, 110], ellbogen: [30, 150], schulter: [0, 90] },
            "wippen:2": { knie: [40, 120], huefte: [45, 110], ellbogen: [30, 150], schulter: [0, 90] },
            "rutschen:0": { knie: [0, 45], huefte: [10, 100], ellbogen: [20, 150], schulter: [0, 100] },
            "rutschen:1": { knie: [0, 70], huefte: [10, 110], ellbogen: [20, 150], schulter: [0, 100] },
            "rutschen:2": { knie: [0, 70], huefte: [40, 115], ellbogen: [20, 150], schulter: [0, 100] },
            "klettern:0": { knie: [0, 130], huefte: [-30, 100], ellbogen: [0, 150], schulter: [20, 180] },
            "klettern:1": { knie: [0, 130], huefte: [-30, 100], ellbogen: [0, 150], schulter: [20, 180] },
            "klettern:2": { knie: [0, 130], huefte: [-30, 100], ellbogen: [0, 150], schulter: [20, 180] },
            "hangeln:0": { knie: [0, 60], huefte: [-20, 45], ellbogen: [0, 90], schulter: [130, 180] },
            "hangeln:1": { knie: [0, 60], huefte: [-20, 45], ellbogen: [0, 90], schulter: [130, 180] },
            "hangeln:2": { knie: [0, 60], huefte: [-20, 45], ellbogen: [0, 90], schulter: [130, 180] },
            "balancieren:1": { knie: [0, 70], huefte: [-25, 40], ellbogen: [0, 45], schulter: [45, 110] },
            "balancieren:2": { knie: [0, 70], huefte: [-25, 40], ellbogen: [0, 45], schulter: [45, 110] },
            "gehen:0": { knie: [0, 70], knieMax: [45, 70], knieMin: [0, 15], ellbogen: [0, 45], schulter: [0, 45] },
            "laufen:0": { knie: [0, 135], knieMax: [80, 135], knieMin: [0, 30], ellbogen: [0, 120], ellbogenMax: [70, 120], schulter: [0, 60] },
            "springen:1": { knie: [0, 90], huefte: [-40, 60] },
            "springen:2": { knie: [0, 90], huefte: [-40, 60] },
            // die Hocke: beide Knie zur Brust
            "doppelsprung:0": { knieMax: [90, 150], huefteMax: [60, 130] },
            // der Abstoß von der Wand: der Arm hebt
            "wandsprung:0": { knie: [0, 120], schulterMax: [60, 180] },
        }),
        hand: 0.03,
        fuss: 0,
        // jedes Glied trifft sein Ziel, so nah es seine Länge erlaubt (m, w21-leib-bau): bis dahin drehte sich das gestreckte Bein der
        // Rutsche nach dem Rest der Rechnung um seine Achse und stand 0,69 m über seiner Reichweite neben dem Ziel (koerper `_glied`)
        glied: 0.001,
        // im Schwung öffnet sich der greifende Arm zum Griff über der Schulter: je Griff einer Hand, die an einen neuen Anker greift
        // (klettern: von ≠ ziel), der Ellbogen an seinem Tiefpunkt im Schwung ≤ griff Grad (bis w4-koerper-park das Minimum der Phase
        // je Seite — es urteilte auch die Hand, die im Paar an ihrem Griff blieb, und hielt nur über die Vereinigung dreier Geräte)
        griff: 80,
        // die Haut des Leibs gegen die Teile des Geräts (m, w4-koerper-park „kein Durchgreifen“): kein Punkt der gegossenen Haut tiefer
        // als `haut` in einem Teil (das Polster der Haut über dem Knochen und das Raster der Probe, 2 cm) — die greifende Hand umschließt
        // ihre Stange (Kette, Sprosse, Holm, Griff), jedes andere Teil auch für sie
        haut: 0.01,
        // die Kapsel des Leibs gegen die Teile eines Geräts (m): der Rest des Kontakt-Lösers zwischen zwei Teilen
        kapsel: 0.02,
        tempo: Object.freeze({ klettern: [0.3, 0.6], hangeln: [0.2, 0.6], hangelnQuer: [0.05, 0.4], balancieren: [0.1, 0.5], gehen: [1.0, 1.6], laufen: [3.0, 8.0], rutscheAusgang: [1.5, 4.0], rutscheMax: [2.0, 4.0], sprungHoehe: [0.25, 0.6] }),
        periode: 0.05,
    });
    // DIE ZEILE DES BEWEGUNGS-TAKTS (der deterministische Zustand des Leibs nach einem Schritt — die Spur der Wiedergabe der Welt
    // `replayRun`, die Spur des Labors, ihr Vergleich Labor = Welt): die Lage über dem Boden, die Fahrt, die Vertikale, Luft, Sprung,
    // Luft-Sprünge, Klettern, Rutsch, Verb und Phase, der Zustand des beobachteten Geräts (θ bzw. φ, ω), die Hüfte des Verbs
    var LEIB_TAKT_NAMEN = Object.freeze(["x", "y", "z", "vx", "vy", "vz", "fieldVy", "luft", "sprung", "luftSpruenge", "kletter", "rutsch", "verb", "phase", "geraet", "geraetW", "huefteX", "huefteY", "huefteZ"]);
    function leibTaktZeile(L, p, boden, ang) {
        var v = L.playerVel,
            V = L.leibVerb,
            z = ang && ang.zustand,
            h = V && V.huefte;
        return [p[0], p[1] - boden, p[2], v.x(), v.y(), v.z(), L._fieldVy, +!!L.isInAir, +!!L.isJumping, L._airJumps | 0, L._parkourKletter, L._parkourSlide ? 1 : 0, V ? V.verb : "", V ? V.phase : -1, z ? z.theta || z.phi || 0 : 0, z ? z.omega || 0 : 0, h ? h[0] : 0, h ? h[1] - boden : 0, h ? h[2] : 0];
    }
    // DIE WINKEL DER POSE (die EINE Messung — das Instrument des Labors, die Linse): aus den Welt-Lagen der Gelenke G (mensch,
    // head, hip±1, knee±1, ankle±1, arm±1, elbow±1, hand±1; jede Einheit) und dem Vorwärts der Wurzel, in Grad wie VERB_SOLL
    function leibPoseWinkel(G, vor) {
        var oben = _norm(_sub(G.head, G.mensch)),
            v = _norm(_sub(vor, _mul(oben, _dot(vor, oben)))),
            o = {};
        var w = function (a, b) {
            return (Math.acos(Math.max(-1, Math.min(1, _dot(_norm(a), _norm(b))))) * 180) / Math.PI;
        };
        [["1", "L"], ["-1", "R"]].forEach(function (s) {
            var ober = _sub(G["knee" + s[0]], G["hip" + s[0]]),
                arm = _sub(G["elbow" + s[0]], G["arm" + s[0]]);
            o["knie" + s[1]] = w(ober, _sub(G["ankle" + s[0]], G["knee" + s[0]]));
            o["ellbogen" + s[1]] = w(arm, _sub(G["hand" + s[0]], G["elbow" + s[0]]));
            o["huefte" + s[1]] = (Math.atan2(_dot(ober, v), -_dot(ober, oben)) * 180) / Math.PI;
            o["schulter" + s[1]] = w(arm, _mul(oben, -1));
        });
        return o;
    }
    // DAS URTEIL GEGEN DAS SOLL (die EINE Prüfung der Bewegung): die Messung m — zeilen {"verb:phase": {w: {knieL: [min, max], …}}} der
    // freien Verben, angebote [{id, name}] (jedes Angebot jedes Geräts im Park), geraete {id: {name, verb, posen, zeilen, hand, handWo,
    // fuss, fussWo, durch, durchWo, glied, gliedWo}} je Angebot, tempo {…}, doppel, wand — gegen VERB_SOLL; je Verstoß ein Satz beim Namen (leer: die
    // Bewegung hält ihr Soll). Jede gemessene Phase trägt ihr Soll, jedes Soll seine Messung (beide Seiten) — die Verben der Geräte
    // (VERB_GESETZ) an JEDEM Gerät, das sie anbietet.
    function leibSollUrteil(m) {
        var S = VERB_SOLL,
            out = [],
            key,
            k;
        var band = function (name, x, b, tol) {
            if (!Number.isFinite(x)) return out.push(name + " nicht messbar");
            if (x < b[0] - tol || x > b[1] + tol) out.push(name + " " + +x.toFixed(3) + " außerhalb [" + b[0] + ", " + b[1] + "]");
        };
        var amGeraet = function (key) {
            return !!VERB_GESETZ[key.split(":")[0]];
        };
        // eine Zeile gegen ihr Soll (wo: das Gerät davor, leer bei den freien Verben)
        var zeile = function (wo, key, z) {
            if (!z) return out.push(wo + key + ": nicht gemessen (Vorbedingung)");
            for (var k2 in S.winkel[key]) {
                var art = /Max$/.test(k2) ? 1 : /Min$/.test(k2) ? 0 : -1,
                    basis = k2.replace(/(Max|Min)$/, ""),
                    b = S.winkel[key][k2];
                ["L", "R"].forEach(function (seite) {
                    var x = z.w[basis + seite];
                    if (!x) return out.push(wo + key + " " + basis + seite + ": nicht messbar");
                    if (art >= 0) band(wo + key + " " + basis + seite + (art ? " Spitze" : " Tiefpunkt"), x[art], b, 0.5);
                    else if (x[0] < b[0] - 0.5 || x[1] > b[1] + 0.5) out.push(wo + key + " " + basis + seite + " " + x[0].toFixed(0) + "…" + x[1].toFixed(0) + "° außerhalb [" + b[0] + ", " + b[1] + "]");
                });
            }
        };
        for (key in m.zeilen) if (!S.winkel[key] || amGeraet(key)) out.push(key + ": gemessen, aber ohne Soll (VERB_SOLL.winkel)");
        for (key in S.winkel) if (!amGeraet(key)) zeile("", key, m.zeilen[key]);
        var ang = m.angebote || [];
        if (!ang.length) out.push("Geräte: der Park nennt kein Angebot (Vorbedingung)");
        for (var a = 0; a < ang.length; a++) if (!m.geraete[ang[a].id]) out.push(ang[a].name + ": nicht gemessen (jedes Angebot jedes Geräts)");
        for (var n in m.geraete) {
            var G = m.geraete[n],
                wo = G.name + " ";
            if (!G.posen) out.push(G.name + ": das Verb begann nicht (Vorbedingung)");
            for (key in G.zeilen) if (!S.winkel[key] || key.split(":")[0] !== G.verb) out.push(wo + key + ": gemessen, aber ohne Soll (VERB_SOLL.winkel)");
            for (key in S.winkel) if (key.split(":")[0] === G.verb) zeile(wo, key, G.zeilen[key]);
            if (G.hand > S.hand) out.push(G.name + ": die Hand " + (G.hand * 100).toFixed(1) + " cm vom Anker (" + G.handWo + ", Soll ≤ " + S.hand * 100 + " cm)");
            if (!Number.isFinite(G.glied)) out.push(G.name + ": das Glied nicht gemessen (Vorbedingung)");
            else if (G.glied > S.glied) out.push(G.name + ": " + G.gliedWo + " " + (G.glied * 100).toFixed(1) + " cm über seiner Reichweite neben dem Ziel (Soll ≤ " + S.glied * 100 + " cm; Täter: _glied)");
            if (G.verb === "klettern") {
                var gr = G.griffe || {},
                    nG = 0,
                    schlimm = null;
                for (k in gr) {
                    nG++;
                    if (!schlimm || gr[k].w > schlimm.w) schlimm = gr[k];
                }
                if (!nG) out.push(G.name + ": keine Hand greift um (Vorbedingung)");
                else if (schlimm.w > S.griff) out.push(G.name + ": die Hand greift gebeugt — Ellbogen " + schlimm.w.toFixed(0) + "° im Schwung (" + schlimm.wo + ", Soll ≤ " + S.griff + "°; " + nG + " Griffe)");
            }
            if (G.fuss > S.fuss + 1e-9) out.push(G.name + ": der Fuß " + (G.fuss * 100).toFixed(1) + " cm im Gerät (" + G.fussWo + ")");
            if (!Number.isFinite(G.durch)) out.push(G.name + ": die Haut nicht gemessen (Vorbedingung)");
            else if (G.durch > S.haut) out.push(G.name + ": die Haut greift " + (G.durch * 100).toFixed(1) + " cm in " + G.durchWo + " (Soll ≤ " + S.haut * 100 + " cm; Täter: leibVerbPose)");
        }
        var T = m.tempo || {};
        for (k in S.tempo) for (var j = 0; j < (T[k] || [NaN]).length; j++) band("Tempo " + k + (T[k] && T[k].length > 1 ? " " + j : ""), (T[k] || [NaN])[j], S.tempo[k], 1e-9);
        var P = T.periode;
        if (!P || !(Math.abs(P[0] / P[1] - 1) <= S.periode)) out.push("Schaukel Periode " + (P ? P[0].toFixed(3) + " s gegen 2π√(L/g) " + P[1].toFixed(3) : "—") + " s (Soll ± " + S.periode * 100 + " %)");
        if (!T.wippe || !(T.wippe[0] >= T.wippe[1] - 1e-6)) out.push("Wippe: der Sitzende kippt den Hebel nicht an den Anschlag (" + (T.wippe ? T.wippe[0].toFixed(3) : "—") + ")");
        // die Kapsel gegen die Geräte (die Sprints der Vorführung gegen Wand, Turm, Bock und Pfosten): nie tiefer als `kapsel`
        for (n in m.kapsel || {}) {
            var C = m.kapsel[n];
            if (!(C.weg >= 2)) out.push("Sprint " + n + ": der Leib kommt nicht ans Gerät (" + C.weg + " m)");
            else if (C.tief > S.kapsel) out.push("Sprint " + n + ": die Kapsel dringt " + (C.tief * 100).toFixed(1) + " cm in " + C.wo + " (Täter: der Kontakt des Wirts)");
        }
        // der Leib der Kamera (K06, fx.bewegung.kamera): nie in einem Teil, nie ein Teil zwischen Ziel und Kamera
        var KM = m.kamera;
        if (!KM || !KM.takte) out.push("Kamera: nicht gemessen (Vorbedingung)");
        else if (KM.fehl) out.push("Kamera: " + KM.fehl + " von " + KM.takte + " Takten im Park — erste " + KM.erste + " (Täter: die Kamera des Wirts)");
        if (!m.doppel) out.push("Doppelsprung: der zweite Druck springt nicht (Vorbedingung)");
        if (!m.wand) out.push("Wandsprung: die frische Wand stößt nicht ab (Vorbedingung)");
        return out;
    }
    function leibVerbPose(K, L, t) {
        var V = L.leibVerb,
            VP = VERB_POSE;
        if (!V || !V.huefte) return null;
        var s1 = _seite1(V.gier),
            haende = {},
            i;
        if (V.verb === "schaukeln") {
            var a = V.ang,
                S = _schaukelGeo(a),
                c = Math.cos(V.theta),
                s = Math.sin(V.theta);
            for (i = 0; i < a.griff.length; i++) {
                var gq = a.griff[i],
                    lot = S.kette - (gq[1] - a.sitz[1]);
                var seit = [gq[0] - a.sitz[0], 0, gq[2] - a.sitz[2]];
                haende[_dot(seit, s1) > 0 ? "hand1" : "hand-1"] = [S.mitte[0] + seit[0] + S.ebene[0] * lot * s, S.mitte[1] - lot * c, S.mitte[2] + seit[2] + S.ebene[2] * lot * s];
            }
            var lehne = SCHAUKEL_LEHNE[V.phase];
            var knie = V.phase === 1 ? 0.35 : V.phase === 2 ? 1.75 : VP.sitzKnie;
            // die Kette: vom Sitz zur Achse, um θ in der Ebene der Schaukel gedreht
            var kette = [-S.ebene[0] * s, c, -S.ebene[2] * s];
            return leibPose(K, {
                wurzel: { huefte: V.huefte, gier: V.gier, nick: -V.theta + lehne },
                rumpf: { x: 0.1 },
                kopf: { x: -lehne * 0.5 },
                haende: haende,
                griff: { hand1: kette, "hand-1": kette },
                ellbogenWahl: _griffEllbogen(K, a),
                beine: { hip1: { x: VP.sitzHuefte - lehne, z: VP.sitzSpreiz, knie: knie, fuss: 0.2 }, "hip-1": { x: VP.sitzHuefte - lehne, z: -VP.sitzSpreiz, knie: knie, fuss: 0.2 } },
            });
        }
        if (V.verb === "wippen") {
            var w = V.ang,
                W = _wippeGeo(w),
                gw = _wippePunkt(W, w.griff[V.seite], V.phi);
            haende.hand1 = _add(gw, _mul(s1, VP.wippeGriff));
            haende["hand-1"] = _add(gw, _mul(s1, -VP.wippeGriff));
            var kn = V.phase === 0 ? 1.2 : 1.6;
            return leibPose(K, {
                wurzel: { huefte: V.huefte, gier: V.gier, nick: V.nick },
                rumpf: { x: 0.15 - V.nick },
                haende: haende,
                pol: { hand1: [1, -1, -0.5], "hand-1": [-1, -1, -0.5] },
                beine: { hip1: { x: VP.sitzHuefte, z: VP.wippeSpreiz, knie: kn, fuss: 0.1 }, "hip-1": { x: VP.sitzHuefte, z: -VP.wippeSpreiz, knie: kn, fuss: 0.1 } },
            });
        }
        if (V.verb === "rutschen") {
            var d = V.dir,
                neig = Math.asin(Math.max(-1, Math.min(1, -d[1])));
            var hp = _add(V.sitzP, _add(_mul(d, -0.05), [0, V.ang.schieneH, 0]));
            haende.hand1 = _add(hp, _mul(s1, V.ang.schiene));
            haende["hand-1"] = _add(hp, _mul(s1, -V.ang.schiene));
            // die Fersen auf dem Blech, die Zehen auf: der Ballen über dem Punkt der Bahn rutschVor voraus (längs der Bahn, über den
            // Knick in den Auslauf) um rutschBallen auf seiner Normalen
            var Pf = _bahnPunkt(V.ang.bahn, V.s + VP.rutschVor, true),
                df = Pf.dir;
            var hl = Math.hypot(df[0], df[2]) || 1,
                nb = [(-df[1] * df[0]) / hl, hl, (-df[1] * df[2]) / hl];
            var fz = {};
            for (i = 0; i < 2; i++) {
                var sd = i === 0 ? 1 : -1;
                fz["fuss" + (i === 0 ? "1" : "-1")] = { p: _add(Pf.p, _add(_mul(nb, VP.rutschBallen), _mul(s1, sd * 0.11))), nick: VP.rutschFuss, pol: [0, 1, 0.2] };
            }
            // der Rumpf lehnt zurück, je steiler die Bahn, desto mehr (der Schwerpunkt hinter den Fersen), nie über die Beine vor
            return leibPose(K, {
                wurzel: { huefte: V.huefte, gier: V.gier, nick: _rutschBecken(neig) },
                rumpf: { x: -0.1 },
                kopf: { x: 0.25 },
                haende: haende,
                fuesse: fz,
                pol: { hand1: [0.6, 0.2, -1], "hand-1": [-0.6, 0.2, -1] },
            });
        }
        if (V.verb === "klettern") {
            var n = [V.ang.normale[0], 0, V.ang.normale[1]],
                fu = {};
            for (i = 0; i < _GLIEDER.length; i++) {
                var gl = _GLIEDER[i],
                    pz = V.halt[gl];
                // nur das Glied, das an einen neuen Anker umsetzt, schwingt (das andere des Paars hält seinen Griff bzw. Tritt)
                if (V.paar >= 0 && (_PAARE[V.paar][0] === gl || _PAARE[V.paar][1] === gl) && _len(_sub(V.ziel[gl], V.von[gl])) > 1e-6) {
                    // der Bogen hebt das Glied von seinem Anker ab; die Hand steigt auf die Höhe ihres Ziels (bis VP.bogenHoch des Schwungs) und
                    // fährt dann an die Stange, der Fuß steigt gleichmäßig (früh gehoben faltete er das Knie über 130°)
                    var e = Math.min(1, (t - V.seitGlied) / VERB_GESETZ.klettern.schwungSec),
                        ee = 0.5 - 0.5 * Math.cos(Math.PI * e),
                        eh = gl.charAt(0) === "h" ? 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, e / VP.bogenHoch)) : ee,
                        dv = _sub(V.ziel[gl], V.von[gl]);
                    pz = _add(V.von[gl], [dv[0] * ee, dv[1] * eh, dv[2] * ee]);
                    pz = _add(pz, _mul(n, (gl.charAt(0) === "h" ? VP.bogenHand : VP.bogenFuss) * Math.sin(Math.PI * e)));
                }
                // die Hand an der Stange: der Griff (`_griff` in leibPose, die Stange die Waagrechte der Fläche)
                if (gl.charAt(0) === "h") haende[gl] = pz;
                else fu[gl] = { p: _add(pz, _add([0, VP.trittH, 0], _mul(n, VP.trittVor))), nick: VP.trittNick, pol: [gl === "fuss1" ? VP.kletterKnie : -VP.kletterKnie, 0.3, 1] };
            }
            // die Glieder stehen frei (der Ellbogen am Griff `_griffEllbogen`; die Beine: _kletterFrei, Ober- und Unterschenkel als
            // Kapseln aus der Dicke der gegossenen Haut gegen Wand, Sprossen, Kanten und Breite, der Fuß auf dem Tritt zählt ab dem
            // Viertel) — und der Ellbogen nie über seinem Griff (der Unterarm kommt von unten an die Stange: die Last hängt am Arm)
            var GD = K.mass.glied,
                A = V.ang,
                EW = _griffEllbogen(K, A);
            var armGuete = function (sch, ell, hg, ziel) {
                return Math.min(EW.guete(sch, ell, hg), ziel[1] - ell[1]);
            };
            var beinGuete = function (hu, kn, kn2) {
                return Math.min(_kletterFrei(A, hu, kn, GD.oberschenkel), _kletterFrei(A, kn, _mix(kn, kn2, 0.75), GD.unterschenkel));
            };
            var spiegel = function (q) {
                return [-q[0], q[1], q[2]];
            };
            return leibPose(K, {
                wurzel: { huefte: V.huefte, gier: V.gier, nick: VP.kletterNick },
                rumpf: { x: VP.kletterRumpf },
                kopf: { x: -0.35 },
                haende: haende,
                griff: { hand1: s1, "hand-1": s1 },
                fuesse: fu,
                pol: { hand1: [VP.kletterEllbogen, -1, -0.5], "hand-1": [-VP.kletterEllbogen, -1, -0.5] },
                ellbogenWahl: { pole: EW.pole, guete: armGuete },
                knieWahl: { pole: { fuss1: VP.kniePole, "fuss-1": VP.kniePole.map(spiegel) }, guete: beinGuete },
            });
        }
        if (V.verb === "hangeln") {
            var sw = V.swing ? V.swing.theta : 0;
            return leibPose(K, {
                wurzel: { huefte: V.huefte, gier: V.gier, nick: -sw },
                rumpf: { x: -0.05 },
                kopf: { x: -0.25 },
                haende: { hand1: V.hand.hand1, "hand-1": V.hand["hand-1"] },
                pol: { hand1: [1, 0.2, -0.3], "hand-1": [-1, 0.2, -0.3] },
                beine: { hip1: { x: -0.15 - 0.3 * Math.sin(sw), z: 0.04, knie: VP.hangKnie, fuss: 0.35 }, "hip-1": { x: -0.15 + 0.3 * Math.sin(sw), z: -0.04, knie: VP.hangKnie + 0.1, fuss: 0.35 } },
            });
        }
        return null;
    }
    // DIE ÜBERLAGE der freien Luft und des Balancierens über der Gang-Pose (r: das Rig wie in leibRigPose, absolut gesetzt auf
    // die genannten Gelenke): Sprung (Beine aus der Vertikalen, Arme vor), Doppelsprung-Hocke, Wand-Kick, Rutsch (slidePose),
    // Balance (Arme abgespreizt, die Füße auf der Linie). Liefert die Neigung der Gruppe (rad) oder null.
    function leibLuftPose(r, L, t) {
        var VP = VERB_POSE,
            set = function (b, ax, v) {
                if (b) b.rotation[ax] = v;
            };
        if (L.leibVerb && L.leibVerb.verb === "balancieren") {
            // der Tandem-Gang auf dem Balken: die Füße auf der Linie (die Hüfte adduziert), die Arme abgespreizt, der Fuß FLACH auf
            // dem Holz (kein Abrollen über die Spitze — wer balanciert, setzt die Sohle ganz auf und hebt sie ganz ab)
            var hb = 0.15;
            r.legL.hip.rotation.z += -hb;
            r.legR.hip.rotation.z += hb;
            r.legL.ankle.rotation.x = -(r.legL.hip.rotation.x + r.legL.knee.rotation.x);
            r.legR.ankle.rotation.x = -(r.legR.hip.rotation.x + r.legR.knee.rotation.x);
            r.legL.ankle.rotation.z = hb;
            r.legR.ankle.rotation.z = -hb;
            // abgespreizt heißt nach AUSSEN (links +z, rechts −z, wie MOTION_RIG_MAP und die Schwimm-Pose): bis w28-mensch-samen
            // trug die Zeile das Vorzeichen verkehrt — beide Arme 72° nach innen durch den Rumpf (L0: 294–531 Arm-Ecken in ihm);
            // VERB_SOLL maß den Winkel ohne Vorzeichen und blieb grün
            r.armL.shoulder.rotation.z += VP.balanceArm;
            r.armR.shoulder.rotation.z += -VP.balanceArm;
            return null;
        }
        if (L._parkourSlide) {
            var SP = leibGesetz().slidePose;
            set(r.head, "x", SP.kopf);
            set(r.legL && r.legL.hip, "x", -SP.beinVor);
            set(r.legR && r.legR.hip, "x", -SP.beinVor * 0.85);
            set(r.legL && r.legL.knee, "x", SP.knieKnick);
            set(r.legR && r.legR.knee, "x", SP.knieKnick * 1.3);
            set(r.armL && r.armL.shoulder, "x", SP.armStuetz);
            set(r.armR && r.armR.shoulder, "x", SP.armFrei);
            return SP.lehne;
        }
        if (!L.isInAir || L.leibVerb || L._parkourKletter > 0) return null;
        var vy = L.playerVel.y();
        var fl = Math.max(-0.5, Math.min(0.5, vy * VP.luftK));
        set(r.legL.hip, "x", -0.42 + fl);
        set(r.legL.knee, "x", 0.75 - fl * 0.5);
        set(r.legL.ankle, "x", 0.1);
        set(r.legR.hip, "x", 0.22 - fl);
        set(r.legR.knee, "x", 0.5 + fl * 0.5);
        set(r.legR.ankle, "x", 0);
        set(r.armL.shoulder, "x", -0.55);
        set(r.armR.shoulder, "x", -0.75);
        set(r.armL.elbow, "x", -0.9);
        set(r.armR.elbow, "x", -0.9);
        var tD = t - (L._doppelSprungAt || -Infinity);
        if (tD >= 0 && tD < VP.tuckSec) {
            // DIE HOCKE des Doppelsprungs: beide Knie zur Brust (die Hüften auf tuckHuefte, die Knie auf tuckKnie), nie nur das
            // vordere Bein
            var tk = Math.sin((1 - tD / VP.tuckSec) * Math.PI);
            r.legL.hip.rotation.x += (VP.tuckHuefte - r.legL.hip.rotation.x) * tk;
            r.legR.hip.rotation.x += (VP.tuckHuefte - r.legR.hip.rotation.x) * tk;
            r.legL.knee.rotation.x += (VP.tuckKnie - r.legL.knee.rotation.x) * tk;
            r.legR.knee.rotation.x += (VP.tuckKnie - r.legR.knee.rotation.x) * tk;
            if (r.spine) r.spine.rotation.x += 0.38 * tk;
        }
        var tW = t - (L._wandSprungAt || -Infinity);
        if (tW >= 0 && tW < VP.kickSec) {
            // DER ABSTOSS VON DER WAND: der Rumpf dreht aus, das Bein stößt, BEIDE Arme schwingen hoch (der Schwung der Arme hebt den
            // Leib) — aus der Luft-Pose geblendet, nie gesprungen
            var wk = 1 - tW / VP.kickSec;
            if (r.spine) r.spine.rotation.y += 0.35 * wk;
            r.legR.knee.rotation.x += 0.8 * wk;
            r.legL.hip.rotation.x -= 0.4 * wk;
            r.armL.shoulder.rotation.x += (VP.kickArm - r.armL.shoulder.rotation.x) * wk;
            r.armR.shoulder.rotation.x += (VP.kickArm * 0.85 - r.armR.shoulder.rotation.x) * wk;
        }
        return null;
    }

    // ════════════════════════════════════════════════════════════════════
    // DAS WEICHE GESETZ (physik.K4 · haar.K4) — EIN Löser für Seil, Tuch und Weiches: XPBD (Macklin, Müller, Chentanez 2016,
    //   „XPBD: Position-Based Simulation of Compliant Constrained Dynamics"; die kleinen Schritte nach Macklin et al. 2019,
    //   „Small Steps in Physics Simulation"). Punkt-Massen (inverse Masse w, 0 = geführt), integriert als Verlet-Schritt
    //   x' = x + (x − x_alt)·e^(−d·h) + g·h²; jede Bedingung C(x) mit ihrer Nachgiebigkeit α (m/N, 0 = starr) projiziert
    //   Δλ = (−C − α̃·λ) / (Σw + α̃), α̃ = α / h². Das SEIL ist eine 1D-Kette dieser Bedingungen (der Anker geführt, die Länge
    //   danach hart, `folge`), das TUCH ein 2D-Gitter derselben: Abstand längs jeder Kante, Biegung über jede Kante (der
    //   Abstand der zwei Gegen-Ecken), die Bindung an den Leib (die Lage der Haut-Pose, weich, mit hartem Halter) und die
    //   Kollision mit der Haut (die Haut bleibt innen). Labor und Welt rufen DIESE Funktionen (Gebot 4) — die Schmiede ihr
    //   Seil (`seilSchritt`), Welt und Körper-Studio das Tuch (`tuchTakt`).
    // ════════════════════════════════════════════════════════════════════
    // DER SCHRITT um dt (s) am Zustand z (die Felder unten, `xpbdKette` und `tuchZustand` bauen ihn). Geführte Punkte (w 0)
    // gleiten im Teil-Schritt linear von `zielAlt` nach `ziel`; die Bindung (`zielAlpha` endlich) zieht jeden freien Punkt weich
    // zu seinem Ziel, der Halter (`zielMax`) hält ihn hart in dessen Kugel, die Halb-Ebene (`zielN`, `tiefe`) über ihm.
    // Antwort: true, wenn der Zustand rechnete; false, wenn er ruhte (steht das Ziel und steht jeder Punkt `ruheSchritte`
    // Teil-Schritte lang, ruht er bis zur nächsten Regung — keine Kosten).
    function xpbdSchritt(z, dt, g) {
        var p = z.p,
            q = z.q,
            w = z.w,
            n = z.n,
            ziel = z.ziel,
            za = z.zielAlt,
            dZ = 0,
            i;
        if (z.zielAlle) {
            // das Gitter am Leib: was das Tuch bewegt, ist die BESCHLEUNIGUNG seines Ziels (die Trägheit) — gleitet der Leib
            // gleichmäßig (das Wiegen im Stand, der Atem), trägt das Tuch seine Abweichung starr mit (`_zielRuht`); gemessen im
            // Fenster der Ruhe-Probe (`_ruheProbe`, `tuchTakt` schiebt es je Takt)
            dZ = z.rA;
            if (z.ruht) {
                if (dZ < z.ruheA) {
                    _zielWeiter(z, dt);
                    return false;
                }
                // es regt sich: das Tuch steht, wo es ruhte (das Ziel + seine Abweichung), und geht mit dem Ziel
                var kw = Math.max(1, Math.ceil(dt / z.schrittS - 1e-9));
                for (i = 0; i < 3 * n; i++) {
                    p[i] = za[i] + z.abw[i];
                    q[i] = p[i] - (z.dtAlt > 0 ? (z.zielD[i] * dt) / z.dtAlt : 0) / kw;
                }
                z.ruht = false;
                z.still = 0;
            }
        } else {
            for (i = 0; i < 3; i++) {
                var dz = Math.abs(ziel[i] - za[i]); // die Kette: nur der Anker (Punkt 0) ist geführt
                if (dz > dZ) dZ = dz;
            }
            if (z.ruht) {
                if (dZ < z.ruheM) return false;
                z.ruht = false;
                z.still = 0;
            }
        }
        if (!(dt > 0)) return false;
        var gx = g ? g[0] : 0,
            gy = g ? g[1] : 0,
            gz = g ? g[2] : 0;
        var k = Math.min(z.maxSchritte, Math.max(1, Math.ceil(dt / z.schrittS - 1e-9))),
            h = Math.min(dt, z.maxSchritte * z.schrittS) / k,
            keep = Math.exp(-z.daempfungS * h),
            h2 = h * h,
            bewegt = 0,
            pa = z.paare,
            rl = z.laenge,
            al = z.alpha,
            lam = z.lam,
            np = pa.length >> 1,
            zA = z.zielAlpha > 0 && isFinite(z.zielAlpha) ? z.zielAlpha / h2 : -1,
            zM = z.zielMax,
            zN = z.zielN,
            tf = z.tiefe,
            kA = z.kontaktAlt || null,
            gA = z.gAbw || null; // die Schwere je Punkt, über g hinaus (das Tuch: seine Abweichung von der Lotrechten der Ruhe)
        // je Paar seine Nachgiebigkeit im Teil-Schritt (α / h²) und der Kehrwert seines Nenners (w_a + w_b + α / h²; 0: das Paar
        // hängt zwischen zwei geführten Punkten), je Punkt der Anteil der weichen Bindung (w / (w + α_Ziel / h²)) — EINMAL je
        // Aufruf, die Runden teilen nicht mehr (w12-tuch-grob: am Poncho, Gitter-Stufe 0, drei Teil-Schritte je Takt: der Schritt
        // ohne Kollision 10,6 → 7,7 ms)
        var xA = z._xA && z._xA.length >= np ? z._xA : (z._xA = new Float64Array(np)),
            xD = z._xD && z._xD.length >= np ? z._xD : (z._xD = new Float64Array(np)),
            xK = null;
        for (var jx = 0; jx < np; jx++) {
            var wJ = w[pa[2 * jx]] + w[pa[2 * jx + 1]],
                aJ = al[jx] / h2;
            xA[jx] = aJ;
            xD[jx] = wJ === 0 ? 0 : 1 / (wJ + aJ);
        }
        if (z.zielAlle && zA > 0) {
            xK = z._xK && z._xK.length >= n ? z._xK : (z._xK = new Float64Array(n));
            for (i = 0; i < n; i++) xK[i] = w[i] / (w[i] + zA);
        }
        for (var st = 1; st <= k; st++) {
            var t = st / k;
            // Verlet: x' = x + (x − x_alt) · keep + g · h²; geführte Punkte gleiten zum Ziel
            for (i = 0; i < n; i++) {
                var o = 3 * i;
                if (w[i] === 0) {
                    q[o] = p[o];
                    q[o + 1] = p[o + 1];
                    q[o + 2] = p[o + 2];
                    p[o] = za[o] + (ziel[o] - za[o]) * t;
                    p[o + 1] = za[o + 1] + (ziel[o + 1] - za[o + 1]) * t;
                    p[o + 2] = za[o + 2] + (ziel[o + 2] - za[o + 2]) * t;
                    continue;
                }
                var vx = (p[o] - q[o]) * keep,
                    vy = (p[o + 1] - q[o + 1]) * keep,
                    vz = (p[o + 2] - q[o + 2]) * keep;
                q[o] = p[o];
                q[o + 1] = p[o + 1];
                q[o + 2] = p[o + 2];
                p[o] += vx + (gA ? gx + gA[o] : gx) * h2;
                p[o + 1] += vy + (gA ? gy + gA[o + 1] : gy) * h2;
                p[o + 2] += vz + (gA ? gz + gA[o + 2] : gz) * h2;
            }
            for (var j0 = 0; j0 < np; j0++) lam[j0] = 0;
            for (var it = 0; it < z.iter; it++) {
                // der Abstand je Paar: C = |x_b − x_a| − l, die Korrektur nach den inversen Massen
                for (var j = 0; j < np; j++) {
                    var dn = xD[j];
                    if (dn === 0) continue;
                    var ia = pa[2 * j],
                        ib = pa[2 * j + 1],
                        a = 3 * ia,
                        b = 3 * ib,
                        wa = w[ia],
                        wb = w[ib],
                        dx = p[b] - p[a],
                        dy = p[b + 1] - p[a + 1],
                        dzz = p[b + 2] - p[a + 2],
                        d = Math.sqrt(dx * dx + dy * dy + dzz * dzz) || 1e-9,
                        dl = (rl[j] - d - xA[j] * lam[j]) * dn,
                        f = -dl / d;
                    lam[j] += dl;
                    p[a] += dx * f * wa;
                    p[a + 1] += dy * f * wa;
                    p[a + 2] += dzz * f * wa;
                    p[b] -= dx * f * wb;
                    p[b + 1] -= dy * f * wb;
                    p[b + 2] -= dzz * f * wb;
                }
                if (!z.zielAlle) continue;
                // die Bindung an den Leib (weich, der Löser trägt sie ohne λ-Gedächtnis: je Teil-Schritt eine Runde) und der
                // Halter (hart): das Ziel des Teil-Schritts gleitet wie die geführten Punkte
                for (i = 0; i < n; i++) {
                    if (w[i] === 0) continue;
                    var o2 = 3 * i,
                        tx = za[o2] + (ziel[o2] - za[o2]) * t,
                        ty = za[o2 + 1] + (ziel[o2 + 1] - za[o2 + 1]) * t,
                        tz = za[o2 + 2] + (ziel[o2 + 2] - za[o2 + 2]) * t,
                        ex = p[o2] - tx,
                        ey = p[o2 + 1] - ty,
                        ez = p[o2 + 2] - tz,
                        el = Math.sqrt(ex * ex + ey * ey + ez * ez);
                    if (zA > 0 && el > 1e-9) {
                        var kz = xK[i];
                        ex -= ex * kz;
                        ey -= ey * kz;
                        ez -= ez * kz;
                        el *= 1 - kz;
                    }
                    // der Halter und die Halb-Ebene schweigen, wo die Haut das Tuch im letzten Bild schob (`kontaktAlt`): die Haut hat
                    // dort das letzte Wort, die weiche Bindung zieht weiter — ein harter Halter risse es je Teil-Schritt zurück
                    var frei = !(kA && kA[i]);
                    if (frei && zM && el > zM[i]) {
                        var km = zM[i] / el;
                        ex *= km;
                        ey *= km;
                        ez *= km;
                    }
                    // die Halb-Ebene über der Haut-Pose: der Punkt sinkt höchstens `tiefe` unter sein Ziel (längs der Normale)
                    if (frei && zN) {
                        var hn = ex * zN[o2] + ey * zN[o2 + 1] + ez * zN[o2 + 2] + tf[i];
                        if (hn < 0) {
                            ex -= hn * zN[o2];
                            ey -= hn * zN[o2 + 1];
                            ez -= hn * zN[o2 + 2];
                        }
                    }
                    p[o2] = tx + ex;
                    p[o2 + 1] = ty + ey;
                    p[o2 + 2] = tz + ez;
                }
            }
            // die Kette: die Länge HART (Müller et al. 2012, „Fast Simulation of Inextensible Hair and Fur", follow the leader) —
            // nach den Runden trägt jedes Glied vom Anker aus genau seine Teilung, das Seil dehnt sich nie, es biegt nur
            if (z.folge)
                for (var jf = 0; jf < np; jf++) {
                    var fa = 3 * pa[2 * jf],
                        fb = 3 * pa[2 * jf + 1],
                        fx = p[fb] - p[fa],
                        fy = p[fb + 1] - p[fa + 1],
                        fz = p[fb + 2] - p[fa + 2],
                        fl = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1e-9,
                        fk = rl[jf] / fl;
                    p[fb] = p[fa] + fx * fk;
                    p[fb + 1] = p[fa + 1] + fy * fk;
                    p[fb + 2] = p[fa + 2] + fz * fk;
                }
            // die Kollision mit dem Leib (zuletzt — sie gewinnt; im letzten Teil-Schritt, wo der Leib steht): der Zustand trägt sie
            if (z.kollision && st === k) z.kollision(z);
            var mx = 0;
            for (var m = z.zielAlle ? 0 : 3; m < 3 * n; m++) {
                var dm = Math.abs(p[m] - q[m]);
                if (dm > mx) mx = dm;
            }
            if (mx > bewegt) bewegt = mx;
        }
        if (z.zielAlle) {
            // die Ruhe des Gitters: die Abweichung vom Ziel steht (das Tuch schwingt nicht mehr: ihre mittlere Änderung je Bild
            // unter ruheM, gemessen an den Punkten ohne Haut — in einer Falte kippt die nächste Haut-Ecke, ruht das Tuch, steht
            // auch sie) und das Ziel beschleunigt nicht
            var dv = 0,
                nf = 0,
                kn = z.kontakt;
            for (i = 0; i < n; i++) {
                var o3 = 3 * i,
                    ax = p[o3] - ziel[o3],
                    ay = p[o3 + 1] - ziel[o3 + 1],
                    az = p[o3 + 2] - ziel[o3 + 2];
                if (!(kn && kn[i]) && !(kA && kA[i])) {
                    dv += Math.abs(ax - z.abw[o3]) + Math.abs(ay - z.abw[o3 + 1]) + Math.abs(az - z.abw[o3 + 2]);
                    nf++;
                }
                z.abw[o3] = ax;
                z.abw[o3 + 1] = ay;
                z.abw[o3 + 2] = az;
            }
            _zielWeiter(z, dt);
            z.regung = dv / Math.max(1, nf);
            z.beschl = dZ;
            if (z.regung < z.ruheM && dZ < z.ruheA) z.still += k;
            else z.still = 0;
        } else {
            for (i = 0; i < 3 * n; i++) za[i] = ziel[i];
            if (bewegt < z.ruheM && dZ < z.ruheM * k) z.still += k;
            else z.still = 0;
        }
        if (z.still >= z.ruheSchritte) z.ruht = true;
        return true;
    }
    // DIE RUHE-PROBE DES TUCHS (leib-ruhe 24): die Beschleunigung seines Ziels, gemessen über ein Fenster von mindestens EINEM
    // Teil-Schritt des Lösers (`schrittS`, 1/30 s) — dasselbe Fenster, in dem die Welt ihr Tuch bis leib-ruhe 23 rechnete (der Stand
    // mit Atem und Wiegen 0,24–0,27 m/s², der Gang ≥ 0,7). Je Bild gemessen (60 Hz) verdoppelt die Zeile des Stand-Satzes (die Pose
    // gleitet stückweise linear) ihren Knick: die Frau in Fresnid stand still und kam nie unter `ruheA` — ihr Tuch rechnete jedes
    // Bild (Radeon, 240 von 240 Bildern). dt 0: das Fenster beginnt neu. Antwort: die Beschleunigung des letzten vollen Fensters.
    function _ruheProbe(z, dt) {
        var Z = z.ziel,
            R = z.rZiel;
        if (!R || R.length !== Z.length || !(dt > 0)) {
            z.rZiel = Float64Array.from(Z);
            z.rD = new Float64Array(Z.length);
            z.rT = 0;
            z.rUhr = 0;
            z.rA = 0;
            return 0;
        }
        z.rUhr += dt;
        if (z.rUhr < z.schrittS - 1e-9) return z.rA;
        var T = z.rUhr,
            vA = z.rT > 0 ? 1 / z.rT : 0,
            D = z.rD,
            a = 0;
        for (var i = 0; i < Z.length; i++) {
            var d = Z[i] - R[i],
                e = Math.abs(d / T - D[i] * vA);
            if (e > a) a = e;
            D[i] = d;
            R[i] = Z[i];
        }
        z.rT = T;
        z.rUhr = 0;
        z.rA = a / T;
        return z.rA;
    }
    // Das Ziel geht weiter: sein Schritt dieses Takts (dt) wird der alte, seine Lage die alte
    function _zielWeiter(z, dt) {
        var ziel = z.ziel,
            za = z.zielAlt,
            D = z.zielD;
        for (var i = 0; i < ziel.length; i++) {
            D[i] = ziel[i] - za[i];
            za[i] = ziel[i];
        }
        z.dtAlt = dt > 0 ? dt : 0;
    }
    // DIE KETTE (das Seil, 1D): Punkte p (flach [x,y,z,…], Punkt 0 der Anker, geführt), je Glied j die Länge l[j] zwischen j und
    // j+1, die inversen Massen w (w[0] = 0); starr (α 0), `iter` Runden je Teil-Schritt, die Länge danach hart. `g` = die
    // Gangart { schrittS, iter, daempfungS, ruheM, ruheSchritte, maxSchritte }.
    function xpbdKette(p, l, w, g) {
        var N = p.length / 3,
            paare = new Int32Array(2 * (N - 1));
        for (var j = 0; j < N - 1; j++) {
            paare[2 * j] = j;
            paare[2 * j + 1] = j + 1;
        }
        var P = new Float64Array(p);
        return {
            art: "kette",
            n: N,
            p: P,
            q: new Float64Array(P),
            w: Float64Array.from(w),
            paare: paare,
            laenge: Float64Array.from(l),
            alpha: new Float64Array(N - 1),
            lam: new Float64Array(N - 1),
            ziel: new Float64Array(P),
            zielAlt: new Float64Array(P),
            zielAlle: false,
            zielAlpha: 0,
            zielMax: null,
            zielN: null,
            tiefe: null,
            kollision: null,
            folge: true,
            schrittS: g.schrittS,
            iter: g.iter,
            daempfungS: g.daempfungS,
            maxSchritte: g.maxSchritte,
            ruheM: g.ruheM,
            ruheSchritte: g.ruheSchritte,
            ruht: false,
            still: 0,
        };
    }

    // DAS TUCH AM LEIB (haar.K4) — die Gangart des Gitters und die Bindung an den Leib. Das Tuch hängt in der Ruhe-Pose des
    // Ofens schon unter der Schwere (die Drapierung ist seine Gestalt): der Löser trägt die ABWEICHUNG davon — der Leib
    // beschleunigt, das Tuch bleibt zurück, schwingt nach und kehrt in seine Lage zurück (die weiche Bindung, Eigenfrequenz
    // `hz`), nie weiter als `freiM` (der Halter), nie tiefer als `tiefeM` unter seine Haut-Pose; die Haut bleibt innen (jede
    // Tuch-Ecke liegt mindestens `luftM` über der nächsten Haut-Ecke, längs deren Normale, im Radius `hautM`). Die Webung der
    // Kleid-Zeile wählt die Art: Wolle (der weite Poncho) fällt frei, Denim sitzt eng.
    var TUCH_GESETZ = Object.freeze({
        // der Teil-Schritt (Small Steps: je Bild der Welt EIN Schritt mit EINER Runde; die Zelle des Gitters trägt 1/30 s — bis
        // leib-ruhe 24 rechnete die Stufe aus jeder Ecke 1/60)
        schrittS: 1 / 30,
        iter: 1,
        maxSchritte: 6, // je Aufruf höchstens (nach einer Pause springt der Leib, das Tuch schießt nicht)
        daempfungS: 2.5, // 1/s — die Luft und die Reibung des Gewebes
        dichteKgM2: 0.3, // die Flächen-Masse des Gewebes
        dehnAlpha: 1e-8, // m/N — die Kante dehnt sich kaum
        biegeAlpha: 0.02, // m/N — die Biegung gibt nach
        luftM: 0.003, // der Abstand über der nächsten Haut-Ecke (die Linse urteilt bei −2 mm)
        // der Radius der Haut-Suche (leib-ruhe 23: 3,5 → 2,5 cm — der Fuß prüft jede gleich gewandte Ecke darin, und das Tuch
        // rechnet in jedem Bild: ein Drittel des Raums, die Hälfte der Kosten je Takt; tiefer als 2,5 cm liegt kein Tuch in der Haut)
        hautM: 0.025,
        bandM: 0.002, // das Band um die nächste Haut-Ecke, in dem jede ihre Halb-Ebene hält (Gleichstände der zwei Stufen)
        // DER FUSS (leib-ruhe 23, `_hautPruefen`): jede gleich gewandte Haut-Ecke (Skalar der Normalen über `deckt`, ≤ 73°) quer
        // näher als `fussM` liegt längs der Normale des Tuchs luftM unter ihm — dasselbe Maß wie das Tuch-Programm der Profis
        // (Marvelous Designer: Skin Offset des Avatars 3 mm, Kollisions-Dicke des Stoffs 1,5 mm je Seite)
        fussM: 0.01,
        deckt: 0.3,
        tiefeM: 0.004,
        // der Sitz (leib-ruhe 26, `_tuchSitz`): so tief unter der Oberkante seiner Box hebt der Sitz eine Ecke über seiner Fläche
        // auf sie — die Höhe der Bank (TAGES_GESETZ.tafel.bankH 0,45 m) und ein Saum: unter ihr hängt kein Stoff, der von oben kam
        sitzTiefeM: 0.5,
        sitzNahM: 0.15, // ein Punkt so nah an der Fläche (quer und darüber — mehr als die gröbste Zelle) trägt Folger, die selbst prüfen
        // die gedeckte Ecke einer inneren Lage häutet mit der Lage über ihr, wenn deren Fläche ihr so gleich weist (`_tuchDecken`;
        // Abdrashitov et al. 2023, Robust Skin Weights Transfer: Gewichte kopiert nur unter 30° zwischen den Normalen)
        lageWinkelGrad: 30,
        lageReichAnteil: 0.05, // so weit (Anteil der Diagonale der inneren Lage) sucht ihr Strahl die Gewichte der äußeren
        ruheM: 2e-3, // m je Schritt: so wenig ändert sich die Abweichung eines ruhenden Tuchs von seinem Ziel (im Mittel der freien
        // Punkte; gemessen im Stand 0,8 mm — das Zittern der Falten —, ein schwingendes Tuch nach dem Gang zentimeterweit)
        ruheA: 0.4, // m/s²: so wenig beschleunigt das Ziel eines ruhenden Tuchs (der Stand der Welt mit Atem und Wiegen 0,24–0,27, der Gang
        // ≥ 0,7; bis w6-weiches 1e-4 m je Bild² — am 30-Hz-Takt der Welt 0,09 m/s²: der stehende Bewohner schlief nie)
        ruheSchritte: 30,
        nahM: 14, // nur so nahe Leiber rechnen ihr Tuch (vom Auge, m) — ferner ruht es in der Pose
        px: 1, // und nur, wo sein Schwung (webe._.freiM) am Schirm so viele Bildpunkte deckt (der Wirt: pxJeM · freiM / px)
        // so oft rechnet ein Tuch höchstens (Spielzeit). JEDES BILD (leib-ruhe 23, mensch.leib.stoff#1): bis hier 1/30 s — dazwischen
        // trug es seine Abweichung starr mit SEINEN Knochen, die Haut des Arms aber schwang mit ihren weiter: in jedem zweiten Bild
        // bei 60 Hz stach sie an Achsel, Schulter und Hüfte 1–10 mm durch das Hemd (Radeon, wiese Third, Kinder 0,93 m: 114 und 103
        // Durchstiche in 16 Posen, nach jedem Bild 0). Unter 30 Bildern je Sekunde ändert sich nichts (jedes Bild rechnete schon).
        taktS: 0,
        leiber: 2, // höchstens so viele (die dem Auge nächsten sichtbaren): die Kosten gehören dem Schirm, nie der Zahl der Leiber
        raffer: 2, // läuft die Spielzeit eines Leibs schneller als so oft die Echtzeit (der Zeitraffer, Takte ohne Bild), ruht sein Tuch
        sprungS: 0.25, // ein Takt nach mehr Spielzeit ist ein Sprung (Pause, Teleport): das Tuch steht in der Haut-Pose
        // die Stufen des Gitters (w11-koerper): je Stufe die Zelle (m), gewählt am Schirm — die gröbste, deren Zelle höchstens
        // gitterPx Bildpunkte deckt (± gitterHyst). DIE FEINSTE IST EINE ZELLE (leib-ruhe 24): bis hier war Stufe 0 jede Ecke —
        // nah am vollen Schirm rechnete die Frau in Fresnid (Kleid + Trägerrock) 10 264 Punkte, 16,9 ms je Schritt und 1–2 ms je
        // Bild nur für ihr Ziel im Atem; jetzt 1 103 in 7 cm. Das Band der Profis: das Spiel rechnet ein Stellvertreter-Netz, das
        // Bild folgt ihm (Unreal Chaos Cloth am Bewohner: unter 300 Sim-Ecken je Stück, ≈ 0,35 ms; PhysX-Beispiel Abendkleid
        // 1 500) — 7 cm trägt ein Kleid von ~1,5 m² mit ~300 Ecken; 5 cm trug 1 857 und je Bild 4,3–4,8 ms, 7 cm 1,9–2,1 ms
        // (Radeon, Fresnid, die Frau gestikuliert, gleiche Kamera); die Haut prüft jede gezeichnete Ecke selbst (`_tuchFolgen`)
        gitterM: Object.freeze([0.07, 0.14]),
        gitterPx: 12,
        gitterHyst: 0.15,
        nahHautM: 0.05, // so weit über hautM hinaus liegt die Haut, die ein Folger prüft und der Takt rechnet (in der Ruhe)
        webe: {
            wool: { hz: 2.2, freiM: 0.045 },
            knit: { hz: 3.0, freiM: 0.03 },
            cotton: { hz: 3.5, freiM: 0.022 },
            denim: { hz: 5.0, freiM: 0.012 },
            _: { hz: 3.5, freiM: 0.02 },
        },
    });
    // Die Blend-Matrix eines Punkts (die Haut-Gewichte über die Knochen, 3×4 spaltenweise in M ab o): Σ w_k · B_k
    function _tuchBlend(B, bi, bw, i, M, o) {
        for (var e = 0; e < 12; e++) M[o + e] = 0;
        for (var k = 0; k < 4; k++) {
            var wk = bw[4 * i + k];
            if (!wk) continue;
            var c = 16 * bi[4 * i + k];
            M[o] += wk * B[c];
            M[o + 1] += wk * B[c + 1];
            M[o + 2] += wk * B[c + 2];
            M[o + 3] += wk * B[c + 4];
            M[o + 4] += wk * B[c + 5];
            M[o + 5] += wk * B[c + 6];
            M[o + 6] += wk * B[c + 8];
            M[o + 7] += wk * B[c + 9];
            M[o + 8] += wk * B[c + 10];
            M[o + 9] += wk * B[c + 12];
            M[o + 10] += wk * B[c + 13];
            M[o + 11] += wk * B[c + 14];
        }
    }
    // Die Knochen eines Skeletts (die Welt-Matrix × die Bindungs-Inverse, three `Skeleton.update` ohne Puffer) — flach, 16 je Knochen
    function _tuchKnochen(sk, out) {
        var bones = sk.bones,
            inv = sk.boneInverses;
        for (var b = 0; b < bones.length; b++) {
            var a = bones[b].matrixWorld.elements,
                c = inv[b].elements,
                o = 16 * b;
            for (var col = 0; col < 4; col++)
                for (var row = 0; row < 4; row++)
                    out[o + 4 * col + row] =
                        a[row] * c[4 * col] + a[4 + row] * c[4 * col + 1] + a[8 + row] * c[4 * col + 2] + a[12 + row] * c[4 * col + 3];
        }
        return out;
    }
    function _m3inv(m, o, out) {
        var a = m[o], b = m[o + 3], c = m[o + 6], d = m[o + 1], e = m[o + 4], f = m[o + 7], g = m[o + 2], h = m[o + 5], k = m[o + 8];
        var A = e * k - f * h, B = -(d * k - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
        if (!det) det = 1e-12;
        var r = 1 / det;
        // out zeilenweise (die Inverse, angewandt als out · v)
        out[0] = A * r; out[1] = -(b * k - c * h) * r; out[2] = (b * f - c * e) * r;
        out[3] = B * r; out[4] = (a * k - c * g) * r; out[5] = -(a * f - c * d) * r;
        out[6] = C * r; out[7] = -(a * h - b * g) * r; out[8] = (a * e - b * d) * r;
        return out;
    }
    // Die Haut-Gewichte als Zahlen (three trägt sie normiert als Uint16/Uint8 oder als Float32)
    function _tuchGewichte(a) {
        var arr = a.array;
        if (!a.normalized || arr instanceof Float32Array || arr instanceof Float64Array) return Float32Array.from(arr);
        var mx = arr instanceof Uint8Array ? 255 : arr instanceof Uint16Array ? 65535 : 4294967295,
            o = new Float32Array(arr.length);
        for (var i = 0; i < arr.length; i++) o[i] = arr[i] / mx;
        return o;
    }
    // DIE GEWICHTE GANZ (leib-ruhe 28, mensch.leib.stoff): die Haut-Gewichte einer Ecke als Uint16 (normiert, der Shader liest
    // u/65 535), ihre Summe GENAU 65 535 — die größten Reste nehmen, was das Abrunden ließ (Hare-Niemeyer). Die Knochen der
    // Welt tragen ihren Ort (Welt-Matrix × Bindungs-Inverse): eine Ecke mit Σw = 1 − ε rückt um ε × ihren Abstand vom Ursprung
    // der Welt. Khronos glTF 2.0 §3.7.3.3: die Summe normierter unsigned-short-Gewichte MUSS vor der Normierung 65 535 sein.
    // Bis hier rundete jedes Gewicht für sich: an 3–4 % der Ecken von Hemd und Hose fehlte ein Bit (ε = 1/65 535), auf der
    // Wiese (1,08 km vom Ursprung) 1,7 cm — die Hose stach im Stand am Saum des Hemds durch, dieselben Ecken in der Bindung
    // 4–11 mm innen (zehn Samen, Gang: Hose durch Hemd 2 158 → 204, Haut durch Stoff im Dorf 323 → 18). `w` die Gewichte
    // (Float, je `s` eine Ecke); Antwort Uint16.
    function hautGewichtGanz(w, s) {
        s = s || 4;
        var out = new Uint16Array(w.length),
            r = new Float64Array(s);
        for (var o = 0; o + s <= w.length; o += s) {
            var sum = 0,
                ganz = 0,
                k;
            for (k = 0; k < s; k++) sum += Math.min(1, Math.max(0, w[o + k]));
            if (!(sum > 0)) continue;
            for (k = 0; k < s; k++) {
                var x = (65535 * Math.min(1, Math.max(0, w[o + k]))) / sum;
                out[o + k] = Math.floor(x);
                r[k] = x - out[o + k];
                ganz += out[o + k];
            }
            for (var rest = 65535 - ganz; rest > 0; rest--) {
                var b = 0;
                for (k = 1; k < s; k++) if (r[k] > r[b]) b = k;
                out[o + b]++;
                r[b] = -1;
            }
        }
        return out;
    }
    // Die Bindungs-Matrix eines Meshes (three `bindMatrix`) auf eine Ruhe-Lage: v' = bM · v (der Raum der Knochen-Inversen)
    function _tuchBind(mesh, pos, n, nrm) {
        var e = mesh.bindMatrix.elements,
            r = new Float64Array(3 * n),
            nn = nrm ? new Float64Array(3 * n) : null;
        for (var i = 0; i < n; i++) {
            var x = pos[3 * i], y = pos[3 * i + 1], z = pos[3 * i + 2];
            r[3 * i] = e[0] * x + e[4] * y + e[8] * z + e[12];
            r[3 * i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
            r[3 * i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
            if (nn) {
                var a = nrm[3 * i], b = nrm[3 * i + 1], c = nrm[3 * i + 2];
                var u = e[0] * a + e[4] * b + e[8] * c, v = e[1] * a + e[5] * b + e[9] * c, ww = e[2] * a + e[6] * b + e[10] * c, l = Math.hypot(u, v, ww) || 1;
                nn[3 * i] = u / l; nn[3 * i + 1] = v / l; nn[3 * i + 2] = ww / l;
            }
        }
        var bm = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]];
        return { r: r, n: nn, inv: _m3inv(bm, 0, new Float64Array(9)) };
    }
    // DAS GITTER DES TUCHS (die Gestalt, je Vorlage EINMAL — die Leiber derselben Tracht teilen es, Lehre 14): `sim` die
    // Tuch-Meshes der Stufe, die das Bild trägt (die feine: ihre Ecken tragen das Gitter des Lösers), `folge` die Tuch-Meshes der
    // anderen Stufe (die grobe, die nah nur ihren Schatten wirft: jede Ecke trägt die Abweichung ihrer drei nächsten Punkte des
    // nächsten Kleids, in der Ruhe gewogen 1/d², ohne eigene Kollision), `haut` die Haut-Meshes der Stufe des Bilds (die
    // Kollision: das Tuch liegt über der Haut, mit der es gezeichnet wird), `webe` je sim-Mesh die Webung seiner Kleid-Zeile. Gelesen werden nur Felder der
    // three-SkinnedMeshes (Geometrie-Puffer, bindMatrix) — der Kern bleibt three-frei. Je Kante eine Abstands-Bedingung, je Kante
    // zwischen zwei Dreiecken eine Biege-Bedingung (der Abstand der Gegen-Ecken), die Masse je Ecke ein Drittel ihrer Dreiecke ×
    // die Flächen-Masse.
    // DIE STUFEN DES GITTERS (w11-koerper, Gebot 7 — die Kosten gehören dem Schirm): je Zelle `gitterM` eine Stufe; jede fasst
    // die Ecken einer Zelle zu EINEM Punkt (der Ecke an ihrer Mitte: ihre Haut-Gewichte, ihre Lage) mit der Masse der Zelle; Kanten zwischen Zellen, deren Ecken eine Kante teilen,
    // die Biegung zwischen den Nachbarn, die einander über den Punkt gegenüberliegen. Jede Ecke, die kein Punkt ist (sim und
    // folge), folgt den drei nächsten Punkten. DIE NÄHE DER HAUT: ein Folger prüft die Haut nur, wo sie ihm in der Ruhe näher als
    // `hautM + nahHautM` liegt — und der Takt rechnet nur die Haut-Ecken, die so einer Tuch-Ecke nahe liegen (die Haut unter dem
    // Ärmel, am Kragen, am Bund; nie die Hand). Bis w11-koerper trug das grobe Tuch das Gitter (3 029 Punkte, wie klein der Leib
    // am Schirm auch stand), es prüfte die Haut beider Stufen, und jede der 8 192 Ecken des feinen prüfte sie je Takt als Folger.
    function tuchGitter(sim, folge, haut, webe) {
        var G = TUCH_GESETZ,
            mE = leibMassstab(),
            teile = [],
            n = 0,
            i;
        sim.forEach(function (m, si) {
            var ga = m.geometry.attributes,
                k = ga.position.count,
                bnd = _tuchBind(m, ga.position.array, k, ga.normal ? ga.normal.array : null),
                art = G.webe[(webe && webe[si]) || "_"] || G.webe._;
            teile.push({ n: k, off: n, ruhe: Float32Array.from(ga.position.array), r: bnd.r, nrm: bnd.n, bInv: bnd.inv, bi: ga.skinIndex.array, bw: _tuchGewichte(ga.skinWeight), art: art, idx: m.geometry.index ? m.geometry.index.array : null, lage: m.userData && m.userData.__lage > 0 ? m.userData.__lage : 0, lageAn: m.geometry.userData.__lageAn || null });
            n += k;
        });
        var masse = new Float64Array(n),
            teilVon = new Int32Array(n),
            P0 = new Float64Array(3 * n);
        teile.forEach(function (T, ti) {
            var fl = new Float64Array(T.n),
                kanten = new Map(),
                idx = T.idx;
            for (i = 0; i < 3 * T.n; i++) P0[3 * T.off + i] = T.r[i];
            if (idx)
                for (var t = 0; t + 2 < idx.length; t += 3) {
                    var A = idx[t], B = idx[t + 1], C = idx[t + 2],
                        ux = T.r[3 * B] - T.r[3 * A], uy = T.r[3 * B + 1] - T.r[3 * A + 1], uz = T.r[3 * B + 2] - T.r[3 * A + 2],
                        vx = T.r[3 * C] - T.r[3 * A], vy = T.r[3 * C + 1] - T.r[3 * A + 1], vz = T.r[3 * C + 2] - T.r[3 * A + 2],
                        ar = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
                    fl[A] += ar / 3;
                    fl[B] += ar / 3;
                    fl[C] += ar / 3;
                    for (var e = 0; e < 3; e++) {
                        var a = idx[t + e], b = idx[t + ((e + 1) % 3)], c = idx[t + ((e + 2) % 3)],
                            key = a < b ? a * T.n + b : b * T.n + a,
                            kk = kanten.get(key);
                        if (!kk) kanten.set(key, [a < b ? a : b, a < b ? b : a, c]);
                        else if (kk.length === 3) kk.push(c);
                    }
                }
            T.kanten = [];
            kanten.forEach(function (kk) {
                T.kanten.push(kk);
            });
            // die gezeichneten Ecken (im Index); ohne Index oder ganz gedeckt trägt jede Ecke
            T.benutzt = new Uint8Array(T.n);
            if (idx) for (var bi = 0; bi < idx.length; bi++) T.benutzt[idx[bi]] = 1;
            if (!idx || T.benutzt.indexOf(1) < 0) T.benutzt.fill(1);
            for (i = 0; i < T.n; i++) {
                masse[T.off + i] = Math.max(1e-6, fl[i] * G.dichteKgM2);
                teilVon[T.off + i] = ti;
            }
        });
        // die Folge-Meshes: je Mesh das nächste sim-Kleid (in der Ruhe, im Raum der Bindung)
        var folgeT = folge.map(function (m) {
            var ga = m.geometry.attributes,
                k = ga.position.count,
                bnd = _tuchBind(m, ga.position.array, k, null),
                besten = 0,
                bd = Infinity;
            teile.forEach(function (T, ti) {
                var s = 0, c = 0;
                for (var v = 0; v < k; v += Math.max(1, (k / 40) | 0)) {
                    var md = Infinity;
                    for (var u = 0; u < T.n; u += 3) md = Math.min(md, Math.hypot(T.r[3 * u] - bnd.r[3 * v], T.r[3 * u + 1] - bnd.r[3 * v + 1], T.r[3 * u + 2] - bnd.r[3 * v + 2]));
                    s += md;
                    c++;
                }
                if (s / c < bd) {
                    bd = s / c;
                    besten = ti;
                }
            });
            return { n: k, ruhe: Float32Array.from(ga.position.array), r: bnd.r, bInv: bnd.inv, bi: ga.skinIndex.array, bw: _tuchGewichte(ga.skinWeight), teil: besten };
        });
        // die Haut in der Ruhe, und die Nähe: je Haut-Ecke, ob eine Tuch-Ecke (beider Stufen) näher liegt als die Reichweite —
        // nur sie rechnet der Takt; je Tuch-Ecke, ob eine Haut-Ecke so nahe liegt — nur sie prüft die Haut als Folger
        var reich = (G.hautM + G.nahHautM) / mE,
            hautT = haut.map(function (m) {
                var ga = m.geometry.attributes,
                    k = ga.position.count,
                    bnd = _tuchBind(m, ga.position.array, k, ga.normal.array);
                return { n: k, r: bnd.r, nrm: bnd.n, bi: ga.skinIndex.array, bw: _tuchGewichte(ga.skinWeight) };
            });
        var hautFach = _tuchFach(reich),
            tuchFach = _tuchFach(reich);
        hautT.forEach(function (H) {
            for (var v = 0; v < H.n; v++) hautFach.rein(H.r, v);
        });
        teile.forEach(function (T) {
            for (var v = 0; v < T.n; v++) if (T.benutzt[v]) tuchFach.rein(T.r, v);
        });
        var nh = 0;
        hautT.forEach(function (H) {
            var L = [];
            for (var v = 0; v < H.n; v++) if (tuchFach.nahe(H.r[3 * v], H.r[3 * v + 1], H.r[3 * v + 2])) L.push(v);
            H.nah = Int32Array.from(L);
            nh += L.length;
        });
        var naheHaut = function (r, k) {
            var o = new Uint8Array(k);
            for (var v = 0; v < k; v++) o[v] = hautFach.nahe(r[3 * v], r[3 * v + 1], r[3 * v + 2]) ? 1 : 0;
            return o;
        };
        teile.forEach(function (T) {
            T.nahe = naheHaut(T.r, T.n);
            for (var v = 0; v < T.n; v++) T.nahe[v] &= T.benutzt[v]; // die gedeckte Ecke ist nie im Bild: sie prüft keine Haut
        });
        folgeT.forEach(function (F) {
            F.nahe = new Uint8Array(F.n); // die andere Stufe folgt ohne Kollision (sie trägt das Bild nicht, nur ihren Wurf)
        });
        // die Mitte und die Reichweite des Gitters (Raum der Bindung): die Schranke der Ruhe der Pose (`tuchTakt`)
        var mitte = [0, 0, 0],
            reichR = 0;
        for (i = 0; i < n; i++) for (var a3 = 0; a3 < 3; a3++) mitte[a3] += P0[3 * i + a3] / n;
        for (i = 0; i < n; i++) reichR = Math.max(reichR, Math.hypot(P0[3 * i] - mitte[0], P0[3 * i + 1] - mitte[1], P0[3 * i + 2] - mitte[2])); // prettier-ignore
        hautT.forEach(function (H) {
            for (var v = 0; v < H.n; v++) reichR = Math.max(reichR, Math.hypot(H.r[3 * v] - mitte[0], H.r[3 * v + 1] - mitte[1], H.r[3 * v + 2] - mitte[2])); // prettier-ignore
        });
        var Q = { n: n, nh: nh, teile: teile, folge: folgeT, haut: hautT, teilVon: teilVon, mitte: mitte, reich: reichR };
        Q.stufen = G.gitterM.map(function (zm) {
            return _tuchGitterStufe(Q, P0, masse, zm / mE);
        });
        return Q;
    }
    // Ein Fach-Gitter über Lagen (Kante `zelle`): `rein(r, v)` legt die Lage v des flachen Felds r hinein, `nahe(x, y, z)`
    // fragt, ob eine eingelegte Lage näher als `zelle` liegt
    function _tuchFach(zelle) {
        var F = new Map(),
            ic = 1 / zelle,
            k = function (a, b, c) {
                return (a + 4096) * 67108864 + (b + 4096) * 8192 + (c + 4096);
            };
        return {
            rein: function (r, v) {
                var key = k(Math.floor(r[3 * v] * ic), Math.floor(r[3 * v + 1] * ic), Math.floor(r[3 * v + 2] * ic)),
                    L = F.get(key);
                if (!L) F.set(key, (L = []));
                L.push(r[3 * v], r[3 * v + 1], r[3 * v + 2]);
            },
            nahe: function (x, y, z) {
                var cx = Math.floor(x * ic), cy = Math.floor(y * ic), cz = Math.floor(z * ic), z2 = zelle * zelle;
                for (var dx = -1; dx <= 1; dx++)
                    for (var dy = -1; dy <= 1; dy++)
                        for (var dz = -1; dz <= 1; dz++) {
                            var L = F.get(k(cx + dx, cy + dy, cz + dz));
                            if (!L) continue;
                            for (var j = 0; j < L.length; j += 3) {
                                var ax = L[j] - x, ay = L[j + 1] - y, az = L[j + 2] - z;
                                if (ax * ax + ay * ay + az * az < z2) return true;
                            }
                        }
                return false;
            },
        };
    }
    // EINE STUFE DES GITTERS (Zelle `zE` in Einheiten der Bindung): die Punkte (`idx`: ihre Ecke der Grobstufe), Massen, Kanten,
    // Biegung, die Bindung (α = 1 / (m · ω²), die Eigenfrequenz der Art für die mittlere Masse), der Halter, und je Mesh die
    // Folger. Punkte trägt nur die GEZEICHNETE Ecke (`T.benutzt`): die Lage, die eine äußere deckt (`tuchDrapieren`), folgt nur
    function _tuchGitterStufe(Q, P0, masse, zE) {
        var G = TUCH_GESETZ,
            teile = Q.teile,
            cl = new Int32Array(Q.n),
            idx = [],
            mS = [],
            j;
        teile.forEach(function (T) {
            var zellen = new Map(),
                ic = 1 / zE;
            for (var v = 0; v < T.n; v++) {
                if (!T.benutzt[v]) continue;
                var key = Math.floor(T.r[3 * v] * ic) + "," + Math.floor(T.r[3 * v + 1] * ic) + "," + Math.floor(T.r[3 * v + 2] * ic),
                    L = zellen.get(key);
                if (!L) zellen.set(key, (L = []));
                L.push(v);
            }
            zellen.forEach(function (L) {
                var cx = 0, cy = 0, cz = 0, m = 0, best = L[0], bd = Infinity, k;
                for (k = 0; k < L.length; k++) {
                    cx += T.r[3 * L[k]] / L.length;
                    cy += T.r[3 * L[k] + 1] / L.length;
                    cz += T.r[3 * L[k] + 2] / L.length;
                    m += masse[T.off + L[k]];
                }
                for (k = 0; k < L.length; k++) {
                    var d = Math.hypot(T.r[3 * L[k]] - cx, T.r[3 * L[k] + 1] - cy, T.r[3 * L[k] + 2] - cz);
                    if (d < bd) {
                        bd = d;
                        best = L[k];
                    }
                }
                for (k = 0; k < L.length; k++) cl[T.off + L[k]] = idx.length;
                idx.push(T.off + best);
                mS.push(m);
            });
        });
        var np = idx.length,
            w = new Float64Array(np),
            zMax = new Float64Array(np),
            ruheP = new Float64Array(3 * np),
            hzS = 0,
            mM = 0;
        for (j = 0; j < np; j++) {
            var g = idx[j],
                Tg = teile[Q.teilVon[g]],
                art = Tg.art;
            w[j] = 1 / mS[j];
            zMax[j] = art.freiM;
            hzS += art.hz;
            mM += mS[j] / np;
            ruheP[3 * j] = P0[3 * g];
            ruheP[3 * j + 1] = P0[3 * g + 1];
            ruheP[3 * j + 2] = P0[3 * g + 2];
        }
        // die Kanten: zwischen den Punkten zweier Ecken, die eine Kante teilen; die Biegung: die Nachbarn eines Punkts, die
        // einander über ihn gegenüberliegen (cos < −0,7)
        var paare = [],
            alpha = [],
            gesehen = new Set(),
            nachbarn = [];
        for (j = 0; j < np; j++) nachbarn.push([]);
        var paar = function (a, b, al) {
            if (a === b) return false;
            var key = a < b ? a * np + b : b * np + a;
            if (gesehen.has(key)) return false;
            gesehen.add(key);
            paare.push(a, b);
            alpha.push(al);
            return true;
        };
        teile.forEach(function (T) {
            T.kanten.forEach(function (kk) {
                var a = cl[T.off + kk[0]],
                    b = cl[T.off + kk[1]];
                if (paar(a, b, G.dehnAlpha)) {
                    nachbarn[a].push(b);
                    nachbarn[b].push(a);
                }
            });
        });
        for (j = 0; j < np; j++) {
            var N = nachbarn[j];
            for (var a2 = 0; a2 < N.length; a2++) {
                var ax = ruheP[3 * N[a2]] - ruheP[3 * j], ay = ruheP[3 * N[a2] + 1] - ruheP[3 * j + 1], az = ruheP[3 * N[a2] + 2] - ruheP[3 * j + 2],
                    al = Math.hypot(ax, ay, az) || 1,
                    gb = -1,
                    gc = -0.7;
                for (var b2 = 0; b2 < N.length; b2++) {
                    if (b2 === a2) continue;
                    var bx = ruheP[3 * N[b2]] - ruheP[3 * j], by = ruheP[3 * N[b2] + 1] - ruheP[3 * j + 1], bz = ruheP[3 * N[b2] + 2] - ruheP[3 * j + 2],
                        c = (ax * bx + ay * by + az * bz) / (al * (Math.hypot(bx, by, bz) || 1));
                    if (c < gc) {
                        gc = c;
                        gb = N[b2];
                    }
                }
                if (gb >= 0) paar(N[a2], gb, G.biegeAlpha);
            }
        }
        var om = 2 * Math.PI * (hzS / Math.max(1, np));
        // die Folger: je Ecke die drei nächsten Punkte (sim: des eigenen Kleids, folge: des nächsten), in der Ruhe gewogen 1/d²
        var punkteVon = teile.map(function () {
            return [];
        });
        for (j = 0; j < np; j++) punkteVon[Q.teilVon[idx[j]]].push(j);
        // DIE GEDECKTE ECKE FOLGT DER LAGE ÜBER IHR (leib-ruhe 28, mensch.leib.stoff): sie häutet mit ihr (`_lageHaeuten`; `an`
        // je Ecke die Lage, deren Gewichte sie trägt) und nimmt ihre Eltern aus deren Punkten — so trägt sie die Abweichung des
        // Deckenden, und der Abstand der Ruhe hält in jedem Schritt des Lösers (die Lagen stoßen einander im Takt nicht, nur die Haut)
        var Z = Math.max(0.04, zE),
            zk = function (a, b, c) {
                return (a + 4096) * 67108864 + (b + 4096) * 8192 + (c + 4096);
            },
            faecher = [],
            fachVon = function (t3) {
                if (faecher[t3]) return faecher[t3];
                var f3 = new Map();
                punkteVon[t3].forEach(function (pj) {
                    var key = zk(Math.floor(ruheP[3 * pj] / Z), Math.floor(ruheP[3 * pj + 1] / Z), Math.floor(ruheP[3 * pj + 2] / Z));
                    (f3.get(key) || f3.set(key, []).get(key)).push(pj);
                });
                return (faecher[t3] = f3);
            },
            teilDerLage = function (l) {
                for (var t2 = 0; t2 < teile.length; t2++) if (teile[t2].lage > 0 && Math.abs(teile[t2].lage - l) < 1e-6) return t2;
                return -1;
            };
        var folger = function (r, k, ti0, an) {
            var L, fach, ti;
            var eltern = new Int32Array(3 * k),
                gew = new Float32Array(3 * k),
                best,
                nimm = function (uu, d2) {
                    if (d2 >= best[2][1]) return;
                    best[2] = [uu, d2];
                    best.sort(function (A, B) { return A[1] - B[1] || A[0] - B[0]; });
                };
            for (var v = 0; v < k; v++) {
                ti = an && an[v] > 0 ? teilDerLage(an[v]) : -1;
                if (ti < 0 || ti === ti0) ti = ti0;
                L = punkteVon[ti];
                fach = fachVon(ti);
                var x = r[3 * v], y = r[3 * v + 1], zz = r[3 * v + 2],
                    cx = Math.floor(x / Z), cy = Math.floor(y / Z), cz = Math.floor(zz / Z),
                    d2f = function (uu) {
                        return (ruheP[3 * uu] - x) * (ruheP[3 * uu] - x) + (ruheP[3 * uu + 1] - y) * (ruheP[3 * uu + 1] - y) + (ruheP[3 * uu + 2] - zz) * (ruheP[3 * uu + 2] - zz);
                    };
                best = [[-1, Infinity], [-1, Infinity], [-1, Infinity]];
                for (var ring = 1; ring <= 3 && best[2][0] < 0; ring++)
                    for (var dx = -ring; dx <= ring; dx++)
                        for (var dy = -ring; dy <= ring; dy++)
                            for (var dz = -ring; dz <= ring; dz++) {
                                if (ring > 1 && Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== ring) continue;
                                var F = fach.get(zk(cx + dx, cy + dy, cz + dz));
                                if (F) for (var li = 0; li < F.length; li++) nimm(F[li], d2f(F[li]));
                            }
                // fern vom Gitter (ein Zipfel ohne Gegenstück): die nächsten im ganzen Kleid
                if (best[2][0] < 0) for (var ub = 0; ub < L.length; ub++) nimm(L[ub], d2f(L[ub]));
                var sw = 0;
                for (var bb = 0; bb < 3; bb++) {
                    eltern[3 * v + bb] = best[bb][0] < 0 ? best[0][0] : best[bb][0];
                    var gg = best[bb][0] < 0 ? 0 : 1 / (best[bb][1] + 1e-6);
                    gew[3 * v + bb] = gg;
                    sw += gg;
                }
                for (bb = 0; bb < 3; bb++) gew[3 * v + bb] /= sw || 1;
            }
            return { eltern: eltern, gew: gew };
        };
        return {
            zelleE: zE,
            n: np,
            idx: Int32Array.from(idx),
            w: w,
            paare: Int32Array.from(paare),
            alpha: Float64Array.from(alpha),
            zielAlpha: 1 / (mM * om * om),
            zielMax: zMax,
            tiefe: new Float64Array(np).fill(G.tiefeM),
            ruheP: ruheP,
            simF: teile.map(function (T, ti) {
                return folger(T.r, T.n, ti, T.lageAn);
            }),
            folgeF: Q.folge.map(function (F) {
                return folger(F.r, F.n, F.teil);
            }),
        };
    }
    // DER ZUSTAND DES TUCHS eines Leibs: sein Gitter (`tuchGitter`, geteilt) und seine Meshes in derselben Reihe (sim · folge ·
    // haut) — ihre Skelette (die Knochen dieses Leibs) und die Positions-Puffer, in die `tuchTakt` schreibt; `meterJe` Meter je
    // Einheit der Szene (die Welt 1, das Labor sein Maßstab) — der Löser rechnet in Metern. Die Ruhe-Längen der Kanten nimmt
    // der erste Takt aus den Zielen (die Größe DIESES Leibs). Er beginnt auf der feinsten Stufe; `tuchTakt` wählt sie am Schirm.
    function tuchZustand(gitter, sim, folge, haut, meterJe) {
        var G = TUCH_GESETZ,
            Q = gitter,
            skel = [],
            skelIdx = function (m) {
                var i = skel.indexOf(m.skeleton);
                if (i < 0) {
                    skel.push(m.skeleton);
                    i = skel.length - 1;
                }
                return i;
            };
        var nh = Q.nh;
        var z = {
            art: "tuch",
            gitter: Q,
            mj: meterJe > 0 ? meterJe : 1,
            zielAlle: true,
            kollision: _tuchKollision,
            folge: false,
            iter: G.iter,
            daempfungS: G.daempfungS,
            maxSchritte: G.maxSchritte,
            ruheM: G.ruheM,
            ruheA: G.ruheA,
            ruheSchritte: G.ruheSchritte,
            // der Leib: die Puffer und die Knochen (je Teil das Skelett seines Meshes)
            simPos: sim.map(function (m) { return m.geometry.attributes.position; }),
            folgePos: folge.map(function (m) { return m.geometry.attributes.position; }),
            simSk: sim.map(skelIdx),
            folgeSk: folge.map(skelIdx),
            hautSk: haut.map(skelIdx),
            skel: skel,
            hP: new Float64Array(3 * nh),
            hN: new Float64Array(3 * nh),
            mF: new Float64Array(12),
            inv: new Float64Array(9),
            ms: 0,
            stufe: -1,
        };
        // die Guss-Lage der Puffer, in die der Takt schreibt (`leibGussLage`): die Ruhe des Gitters
        if (_TUCH_RUHE) {
            z.simPos.forEach(function (pa, i) { _TUCH_RUHE.set(pa, Q.teile[i].ruhe); });
            z.folgePos.forEach(function (pa, i) { _TUCH_RUHE.set(pa, Q.folge[i].ruhe); });
        }
        z.skelB = skel.map(function (sk) { return new Float64Array(16 * sk.bones.length); });
        z.skelAlt = z.skelB.map(function (b) { return new Float64Array(b.length); });
        _tuchStufe(z, 0);
        return z;
    }
    // Die Stufe L des Zustands: die Felder des Lösers in ihrer Größe, der Teil-Schritt mit der Zelle (je Stufe doppelt, bis zum
    // Takt), der nächste Takt ist der Sprung in die Haut-Pose
    function _tuchStufe(z, L) {
        var G = TUCH_GESETZ,
            S = z.gitter.stufen[L],
            n = S.n;
        z.stufe = L;
        z.S = S;
        z.n = n;
        z.p = new Float64Array(S.ruheP);
        z.q = new Float64Array(S.ruheP);
        z.w = S.w;
        z.paare = S.paare;
        z.laenge = new Float64Array(S.alpha.length);
        z.alpha = S.alpha;
        z.lam = new Float64Array(S.alpha.length);
        z.ziel = new Float64Array(S.ruheP);
        z.zielAlt = new Float64Array(S.ruheP);
        z.zielAlpha = S.zielAlpha;
        z.zielMax = S.zielMax;
        z.zielN = new Float64Array(3 * n);
        z.tiefe = S.tiefe;
        z.zielD = new Float64Array(3 * n);
        z.abw = new Float64Array(3 * n);
        z.gAbw = new Float64Array(3 * n);
        z.M = new Float64Array(12 * n);
        z.kontakt = new Uint8Array(n);
        z.kontaktAlt = new Uint8Array(n);
        z._dB = new Float64Array(3 * n);
        z.schrittS = G.schrittS;
        z.ruht = false;
        z.still = 0;
        z.frisch = true;
    }
    // Die Stufe am Schirm: die gröbste, deren Zelle höchstens `gitterPx` Bildpunkte deckt (`pxM` Bildpunkte je Meter am Leib),
    // mit der Schwelle `gitterHyst` gegen das Pendeln
    function _tuchStufeWahl(z, pxM) {
        var G = TUCH_GESETZ,
            Z = G.gitterM,
            L = Math.max(0, z.stufe),
            px = function (k) {
                return Z[k] * pxM;
            };
        while (L > 0 && px(L) > G.gitterPx * (1 + G.gitterHyst)) L--;
        while (L + 1 < Z.length && px(L + 1) <= G.gitterPx * (1 - G.gitterHyst)) L++;
        return L;
    }
    // DAS GITTER DER HAUT (je Bild): die Haut-Ecken z.hP[0 … 3·nh) in Zellen der Kante hautM über ihrer Hülle (ein Ring mehr
    // je Seite: jede Lage, die eine Haut-Ecke im Radius hautM hat, liegt im Gitter), je Zelle ihre Ecken (Zählen, Präfix,
    // Füllen) und die NÄHE (die Belegung, um eine Zelle je Achse geweitet: liest eine Lage dort 0, ist keine Haut in Reichweite —
    // eine Lesung statt 27 Zellen).
    function _hautGitter(z, nh) {
        var c = TUCH_GESETZ.hautM,
            ic = 1 / c,
            hP = z.hP,
            x0 = Infinity,
            y0 = Infinity,
            z0 = Infinity,
            x1 = -Infinity,
            y1 = -Infinity,
            z1 = -Infinity,
            i;
        for (i = 0; i < nh; i++) {
            var cx = Math.floor(hP[3 * i] * ic),
                cy = Math.floor(hP[3 * i + 1] * ic),
                cz = Math.floor(hP[3 * i + 2] * ic);
            if (cx < x0) x0 = cx;
            if (cx > x1) x1 = cx;
            if (cy < y0) y0 = cy;
            if (cy > y1) y1 = cy;
            if (cz < z0) z0 = cz;
            if (cz > z1) z1 = cz;
        }
        if (!(nh > 0)) {
            z.gnx = z.gny = z.gnz = 0;
            return;
        }
        x0--;
        y0--;
        z0--;
        var nx = x1 - x0 + 2,
            ny = y1 - y0 + 2,
            nz = z1 - z0 + 2,
            n = nx * ny * nz;
        if (!z.gS || z.gS.length < n + 1) {
            z.gS = new Int32Array(n + 1);
            z.gN = new Uint8Array(n);
            z.gW = new Uint8Array(n);
        }
        if (!z.gL || z.gL.length < nh) z.gL = new Int32Array(nh);
        var S = z.gS,
            N = z.gN,
            W = z.gW,
            L = z.gL,
            zelle = z.gZ && z.gZ.length >= nh ? z.gZ : (z.gZ = new Int32Array(nh));
        S.fill(0, 0, n + 1);
        for (i = 0; i < nh; i++) {
            var k = Math.floor(hP[3 * i] * ic) - x0 + nx * (Math.floor(hP[3 * i + 1] * ic) - y0 + ny * (Math.floor(hP[3 * i + 2] * ic) - z0));
            zelle[i] = k;
            S[k + 1]++;
        }
        for (i = 0; i < n; i++) S[i + 1] += S[i];
        var fuell = z.gF && z.gF.length >= n ? z.gF : (z.gF = new Int32Array(n));
        fuell.set(S.subarray(0, n));
        for (i = 0; i < nh; i++) L[fuell[zelle[i]]++] = i;
        // die Nähe: die Belegung, geweitet längs x, dann y, dann z (eine Zelle: keine Haut näher als hautM, wo sie 0 liest)
        for (i = 0; i < n; i++) N[i] = S[i + 1] > S[i] ? 1 : 0;
        // (je Achse eine Schleife über Zeilen — keine Teilung je Zelle)
        var weiten = function (Q) {
            var x, y, zc, j, b2;
            for (zc = 0; zc < nz; zc++)
                for (y = 0; y < ny; y++)
                    for (x = 0, j = nx * (y + ny * zc); x < nx; x++, j++) W[j] = Q[j] || (x > 0 && Q[j - 1]) || (x < nx - 1 && Q[j + 1]) ? 1 : 0;
            for (zc = 0; zc < nz; zc++)
                for (y = 0; y < ny; y++)
                    for (x = 0, j = nx * (y + ny * zc); x < nx; x++, j++) Q[j] = W[j] || (y > 0 && W[j - nx]) || (y < ny - 1 && W[j + nx]) ? 1 : 0;
            var st = nx * ny;
            for (zc = 0; zc < nz; zc++)
                for (j = st * zc, b2 = j + st; j < b2; j++) W[j] = Q[j] || (zc > 0 && Q[j - st]) || (zc < nz - 1 && Q[j + st]) ? 1 : 0;
            Q.set(W.subarray(0, n));
        };
        weiten(N);
        z.gx0 = x0;
        z.gy0 = y0;
        z.gz0 = z0;
        z.gnx = nx;
        z.gny = ny;
        z.gnz = nz;
    }
    // DIE HAUT BLEIBT INNEN: je Punkt die nächste Haut-Ecke im Radius hautM (die Haut der Stufe, die das Bild trägt); liegt er
    // weniger als luftM über ihr (längs ihrer Normale), hebt er sich auf luftM — die Haut bewegt sich nie (sie ist der Leib). JEDER
    // Punkt prüft sie in JEDEM Takt (wo keine Haut nah ist, liest er eine Zelle der Nähe, `_hautGitter`). Gefallen ist DIE FREIHEIT
    // DER RUHE (w11-koerper, gefallen in w12-tuch-grob): wer weniger abwich als seine in der Ruhe gemessene Höhe über der Haut,
    // prüfte nie — „Tuch und Haut tragen dieselben Haut-Gewichte, jede Pose trägt die Freiheit mit". Die Pose trägt sie nicht: die
    // Mischung der Knochen staucht Achsel, Ellbogen und Hüfte, und der schwingende Unterarm geht durch den Poncho an der Hüfte
    // (haar.K4#2 an b62542c9: die feine Stufe im Gang 3 057 Tuch-Ecken hinter ihrer Haut in 40 von 40 Bildern, die grobe 543). Eine
    // Freiheit, die die Pose misst (die Regung der Haut gegen den Punkt im Rahmen der Wurzel, oder je Takt gegen den letzten), hielt
    // im Gang nie: ~2 200–2 750 der ~3 500 Prüfungen blieben, und ihr Messen kostete mehr, als es sparte. Die Kosten der vollen
    // Prüfung (Kollision 1,1 → 3,3 ms je Takt am Poncho, Gitter-Stufe 0) trägt der Takt selbst: der Schritt teilt nicht mehr je
    // Paar und Runde (`xpbdSchritt`), die Ziele messen ihre Längen ohne `Math.hypot` (`tuchTakt`).
    function _tuchKollision(z) {
        _hautHeben(z, z.p, z.n, z.kontakt, z.q, true, z.zielN);
        if (z.sitz) _tuchSitz(z, z.p, z.n, z.q);
    }
    // DER SITZ TRÄGT DEN STOFF (leib-ruhe 26, mensch.leib.stoff#1): sitzt der Leib auf einer Box (`z.sitz`, die Blocker-Box seiner
    // Bank in der Welt — der Wirt setzt sie je Takt; gedreht `obb`, sonst die Welt-AABB), liegt jede Ecke des Tuchs über ihrer
    // Fläche nie unter der Oberkante + luftM: der Rock liegt auf der Bank und fällt über ihre Kante, der Schoß liegt flach. Bis hier
    // kannte das Tuch nur die Haut — der Rock der Sitzenden hing senkrecht durch die Bank bis zum Boden (Fresnid, die Frau am Tisch
    // 12.30 Uhr, „sie sitzt IN der Bank“). Mit der Lage hebt sich ihre Vorlage (`q0`): die Bank schiebt, sie stößt nicht.
    // Referenz der Gestalt: sitzend fällt der Rock vom Knie senkrecht zum Boden, der Schoß liegt flach (anker-fotos-6, sitzend
    // 019–022); Kniekehle der Frau 38–40 cm (Pheasant & Haslegrave 2006, Bodyspace: 50. Perzentil 400 mm, 5.–95. 355–445 mm)
    // unter der Bank 45 cm (DIN EN 581-2: 40–48 cm) — die Füße hängen 0–9 cm.
    // Jeder Punkt des Gitters hebt sich; wer über der Fläche liegt (um eine Zelle des Gitters gewachsen, `sitzNahM`), merkt es sich
    // (`_sitzNah`) — seine Folger, die gezeichneten Ecken zwischen den Punkten, prüfen den Sitz selbst (`_tuchFolgen`).
    function _tuchSitz(z, p, n, q0) {
        var G = TUCH_GESETZ,
            S = z.sitz,
            nah = z._sitzNah && z._sitzNah.length >= n ? z._sitzNah : (z._sitzNah = new Uint8Array(n));
        for (var i = 0; i < n; i++) {
            var o = 3 * i,
                k = _sitzHub(S, p[o], p[o + 1], p[o + 2], 0);
            nah[i] = p[o + 1] < S.topY + G.sitzNahM && _sitzHub(S, p[o], S.topY, p[o + 2], G.sitzNahM) > 0 ? 1 : 0;
            if (!(k > 0)) continue;
            p[o + 1] += k;
            if (q0) q0[o + 1] += k;
            if (z.kontakt) z.kontakt[i] = 1;
        }
    }
    // Wie weit der Sitz S den Punkt (x, y, zz) hebt: liegt er über der Fläche seiner Box (um `rand` gewachsen) zwischen sitzTiefeM
    // unter der Oberkante und luftM über ihr, auf luftM über sie — sonst 0
    function _sitzHub(S, x, y, zz, rand) {
        var G = TUCH_GESETZ,
            oben = S.topY + G.luftM;
        if (y >= oben || y <= S.topY - G.sitzTiefeM) return 0;
        var ob = S.obb;
        if (ob) {
            var dx = x - ob.cx,
                dz = zz - ob.cz;
            if (Math.abs(dx * ob.c - dz * ob.s) > ob.hx + rand || Math.abs(dx * ob.s + dz * ob.c) > ob.hz + rand) return 0;
        } else if (x < S.minX - rand || x > S.maxX + rand || zz < S.minZ - rand || zz > S.maxZ + rand) return 0;
        return oben - y;
    }
    // DIE PRÜFUNG einer Lage (x, y, zz) gegen die Haut: die nächste Haut-Ecke im Radius hautM und jede im Band um sie (`bandM`:
    // Gleichstände — die Haut beider Stufen liegt oft deckungsgleich, mit anderen Normalen); `q` erhält [nächste, tiefste,
    // tiefe] (Indizes ×3 in hP; tiefste −1, wenn jede Halb-Ebene hält); die Kandidaten im Radius bleiben in z._cd (d², j)
    // × z._cn. Antwort: die nächste (−1: keine Haut nah — die Nähe des Gitters liest 0).
    // DER FUSS DES TUCHS (leib-ruhe 23, mensch.leib.stoff#1): mit der Normale des Tuchs `nc` (ab `no`; null oder eine Null-Normale:
    // ohne) prüft die Lage auch jede Haut-Ecke unter ihrem Fuß — seitlich (quer zu `nc`) näher als `fussM`, gleich gewandt
    // (Skalar der Normalen über `deckt`) — längs der Normale des TUCHS: sie liegt mindestens luftM unter ihm. Die Halb-Ebene der
    // nächsten Haut-Ecke allein hielt das Tuch über EINER Haut-Ecke, nicht über der Haut neben ihr: am Saum des Ärmels, am
    // Kragen und am Bund trat die Haut einen halben Ring weiter um 4–10 mm über den Rand (Radeon, wiese Third, Same k2-stoff:9
    // im Stand: die Saum-Ecke 3,0 mm über ihrer nächsten Haut-Ecke, 5,7 mm unter der Ebene der Haut 4 mm daneben). Ist die
    // tiefste Verletzung eine des Fußes, steht q[3] = 1 (das Heben folgt der Normale des Tuchs), sonst 0.
    function _hautPruefen(z, x, y, zz, q, nc, no, nurFuss) {
        var G = TUCH_GESETZ,
            ic = 1 / G.hautM,
            nx = z.gnx,
            ny = z.gny,
            nz = z.gnz,
            ix = Math.floor(x * ic) - z.gx0,
            iy = Math.floor(y * ic) - z.gy0,
            iz = Math.floor(zz * ic) - z.gz0;
        q[0] = -1;
        q[1] = -1;
        q[2] = G.luftM;
        q[3] = 0;
        z._cn = 0;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= nx || iy >= ny || iz >= nz || !z.gN[ix + nx * (iy + ny * iz)]) return -1;
        var hP = z.hP,
            hN = z.hN,
            S = z.gS,
            L = z.gL,
            cd = z._cd || (z._cd = new Float64Array(1024)),
            cn = 0,
            b = -1,
            bd = G.hautM * G.hautM,
            r2 = bd;
        // nur die Zellen, die den Radius berühren (die Kante ist der Radius: je Achse zwei, nie drei — dieselben Kandidaten in
        // derselben Folge wie die 27 Nachbarn, ein Drittel der Zellen)
        var r = G.hautM,
            ax0 = Math.max(0, Math.floor((x - r) * ic) - z.gx0),
            ax1 = Math.min(nx - 1, Math.floor((x + r) * ic) - z.gx0),
            ay0 = Math.max(0, Math.floor((y - r) * ic) - z.gy0),
            ay1 = Math.min(ny - 1, Math.floor((y + r) * ic) - z.gy0),
            az0 = Math.max(0, Math.floor((zz - r) * ic) - z.gz0),
            az1 = Math.min(nz - 1, Math.floor((zz + r) * ic) - z.gz0);
        for (var cz = az0; cz <= az1; cz++)
            for (var cy = ay0; cy <= ay1; cy++) {
                var zeile = nx * (cy + ny * cz);
                for (var cx = ax0; cx <= ax1; cx++) {
                    var c = zeile + cx;
                    for (var s = S[c], e = S[c + 1]; s < e; s++) {
                        var j = 3 * L[s],
                            ax = hP[j] - x,
                            ay = hP[j + 1] - y,
                            az = hP[j + 2] - zz,
                            d2 = ax * ax + ay * ay + az * az;
                        if (d2 >= r2) continue;
                        if (cn < 1024) {
                            cd[cn++] = d2;
                            cd[cn++] = j;
                        }
                        if (d2 < bd) {
                            bd = d2;
                            b = j;
                        }
                    }
                }
            }
        z._cn = cn;
        q[0] = b;
        if (b < 0) return -1;
        var rb = Math.sqrt(bd) + G.bandM,
            rb2 = rb * rb;
        for (var t = 0; t < cn && !nurFuss; t += 2) {
            if (cd[t] > rb2) continue;
            var jj = cd[t + 1],
                hq = (x - hP[jj]) * hN[jj] + (y - hP[jj + 1]) * hN[jj + 1] + (zz - hP[jj + 2]) * hN[jj + 2];
            if (hq < q[2]) {
                q[2] = hq;
                q[1] = jj;
            }
        }
        // der Fuß: jede gleich gewandte Haut-Ecke quer näher als fussM, längs der Normale des Tuchs
        if (nc) {
            var cx = nc[no], cy = nc[no + 1], cz = nc[no + 2];
            if (cx * cx + cy * cy + cz * cz > 0.25) {
                var f2 = G.fussM * G.fussM;
                for (var u = 0; u < cn; u += 2) {
                    var ju = cd[u + 1];
                    if (hN[ju] * cx + hN[ju + 1] * cy + hN[ju + 2] * cz <= G.deckt) continue;
                    var hc = (x - hP[ju]) * cx + (y - hP[ju + 1]) * cy + (zz - hP[ju + 2]) * cz;
                    if (hc >= q[2] || cd[u] - hc * hc >= f2) continue;
                    q[2] = hc;
                    q[1] = ju;
                    q[3] = 1;
                }
            }
        }
        return b;
    }
    // DIE HAUT BLEIBT INNEN — das Heben: liegt die Ecke hinter einer Halb-Ebene der Prüfung, hebt sie sich längs der tiefsten
    // Verletzung auf luftM; nach dem Heben kann eine andere Haut-Ecke die nächste sein (bis zu vier Runden). Im Takt hebt sie
    // mit der Lage auch ihre Vorlage (`q0`): die Haut schiebt das Tuch, sie stößt es nicht (ein Stoß ginge als Tempo in den
    // nächsten Schritt — das Tuch pendelte zwischen Ziel und Haut). Die Ruhe (`rueckfall`): pendelt sie in einer Falte (Achsel,
    // Schritt — zwei Häute, deren Halb-Ebenen einander ausschließen), setzt sie sich auf die nächste Haut-Ecke, über der sie
    // selbst die Prüfung hält (deren Lage + 1,5 · luftM längs ihrer Normale, sonst 3 und 6 ·; die nächsten zuerst, höchstens
    // 16). Antwort: die Zahl der gehobenen Punkte.
    // `nrm` (leib-ruhe 23): je Punkt die Normale des Tuchs (dieselbe Reihe wie p) — mit ihr prüft er auch die Haut unter seinem Fuß
    function _hautHeben(z, p, n, kontakt, q0, rueckfall, nrm) {
        var G = TUCH_GESETZ,
            luft = G.luftM,
            hP = z.hP,
            hN = z.hN,
            q = z._q || (z._q = new Float64Array(4)),
            gehoben = 0;
        for (var i = 0; i < n; i++) {
            var o = 3 * i,
                hob = false,
                ok = false;
            for (var runde = 0; runde < 4; runde++) {
                if (_hautPruefen(z, p[o], p[o + 1], p[o + 2], q, nrm, o) < 0 || q[1] < 0) {
                    ok = true;
                    break;
                }
                var nb = q[1],
                    k = luft - q[2],
                    R = q[3] ? nrm : hN,
                    ro = q[3] ? o : nb,
                    rx = R[ro],
                    ry = R[ro + 1],
                    rz = R[ro + 2];
                if (q[3]) {
                    var rl = Math.sqrt(rx * rx + ry * ry + rz * rz);
                    rx /= rl;
                    ry /= rl;
                    rz /= rl;
                }
                p[o] += k * rx;
                p[o + 1] += k * ry;
                p[o + 2] += k * rz;
                if (q0) {
                    q0[o] += k * rx;
                    q0[o + 1] += k * ry;
                    q0[o + 2] += k * rz;
                }
                hob = true;
            }
            if (rueckfall && !ok && !(_hautPruefen(z, p[o], p[o + 1], p[o + 2], q, nrm, o) < 0 || q[1] < 0)) {
                // der Rückfall der Falte: die Kandidaten der letzten Prüfung nach Abstand (die 16 nächsten, ohne Müll: in festen Puffern
                // des Zustands, gereiht nach Abstand, dann Index)
                var cd = z._cd,
                    ord = z._rOrd || (z._rOrd = new Float64Array(1024)),
                    idx = z._rIdx || (z._rIdx = new Int32Array(512)),
                    nIdx = 0;
                for (var a = 0; a < z._cn; a += 2) {
                    ord[a] = cd[a];
                    ord[a + 1] = cd[a + 1];
                    var e = nIdx++;
                    while (e > 0 && (ord[idx[e - 1]] > cd[a] || (ord[idx[e - 1]] === cd[a] && ord[idx[e - 1] + 1] > cd[a + 1]))) {
                        idx[e] = idx[e - 1];
                        e--;
                    }
                    idx[e] = a;
                }
                var fertig = false;
                for (var hoch = 1.5; hoch <= 6 && !fertig; hoch *= 2)
                    for (var t = 0; t < nIdx && t < 16; t++) {
                        var jj = ord[idx[t] + 1],
                            px = hP[jj] + hoch * luft * hN[jj],
                            py = hP[jj + 1] + hoch * luft * hN[jj + 1],
                            pz = hP[jj + 2] + hoch * luft * hN[jj + 2];
                        if (_hautPruefen(z, px, py, pz, q, nrm, o) < 0 || q[1] < 0) {
                            p[o] = px;
                            p[o + 1] = py;
                            p[o + 2] = pz;
                            fertig = true;
                            break;
                        }
                    }
            }
            // DAS LETZTE WORT HAT DER FUSS (leib-ruhe 23): hielt die Falte (Kragen, Achsel — zwei Häute, deren Halb-Ebenen einander
            // ausschließen) nach den Runden und dem Rückfall nicht, hebt sich die Ecke längs der Normale des Tuchs über jede Haut
            // unter ihrem Fuß — dorthin, wo das Bild die Haut durch das Tuch zeigte (Radeon, Kind 0,95 m: 1,2 mm am Kragen in einer
            // von drei Reihen zu 160 Posen)
            if (nrm && !ok)
                for (var rf = 0; rf < 2 && _hautPruefen(z, p[o], p[o + 1], p[o + 2], q, nrm, o, true) >= 0 && q[3]; rf++) {
                    var kf = luft - q[2],
                        fx = nrm[o], fy = nrm[o + 1], fz = nrm[o + 2],
                        fL = Math.sqrt(fx * fx + fy * fy + fz * fz);
                    p[o] += (kf * fx) / fL;
                    p[o + 1] += (kf * fy) / fL;
                    p[o + 2] += (kf * fz) / fL;
                    if (q0) {
                        q0[o] += (kf * fx) / fL;
                        q0[o + 1] += (kf * fy) / fL;
                        q0[o + 2] += (kf * fz) / fL;
                    }
                    hob = true;
                }
            if (hob) {
                gehoben++;
                if (kontakt) kontakt[i] = 1;
            }
        }
        return gehoben;
    }
    // DAS TUCH IN DER RUHE (haar.K4): dieselbe Kollision wie im Takt, an der Ruhe-Pose des Leibs — dort, wo seine zwei Stufen
    // zusammenkommen (der Wirt `_tuchVorlageDrapieren`, das Labor `tuchAnlegen`), liegt jede Tuch-Ecke über der Haut, die mit ihr
    // gezeichnet wird: je Stufe ihr Tuch über IHRER Haut (w11-koerper — gegen die Haut beider blieb der Kragen der feinen 22–24 mm
    // in ihrem Hals: die grobe Hals-Haut lag innen und galt als die nächste) (`tuch`, `haut` three-SkinnedMeshes, gelesen im
    // Raum ihrer Bindung; `meterJe` Meter je Einheit dieses
    // Raums). Gemessen am main 5fba36ea lagen in der Ruhe-Pose 544 von 9 950 Tuch-Ecken hinter der Haut — nicht der Saum: die
    // Achsel, die Hand an der Hüfte, der Versatz der Stufen; so steht auch das Ziel des Takts nie in einer Falte (ein Ziel
    // hinter der Haut zöge das Tuch je Bild hinein, die Kollision hinaus). Schreibt die Positionen der Tuch-Meshes (in place,
    // needsUpdate); der Wirt rechnet ihre Normalen neu. Antwort: die Zahl der gehobenen Ecken.
    // DIE FOLGE DER LAGEN (leib-ruhe 23, mensch.leib.stoff): Haut < Unterkleid < Kleid < Überwurf — jede Lage liegt über der Haut UND
    // über jeder Lage unter ihr, nach demselben Gesetz (`_hautHeben`, mit dem Fuß). Die Folge ist die Dicke der Kleid-Zone
    // (`kleidZonen` dicke, der Ofen trägt sie als `__lage` an jedem Stoff aus der Haut bis an die Vorlage): die Hose (0,024 E) unter
    // dem Hemd (0,032), das Kleid (0,04) unter dem Trägerrock (0,075), alles unter dem Umhang (0,09). Bis hier prüfte jede Lage nur
    // die Haut: die Weite des Kleids (bis 0,1 E über der Dicke) hob es unter der Brust durch den Trägerrock (main dc66fc00, dorf:
    // der graue Bogen quer durch das grüne Kleid). Gemessen statt gelesen kippt die Folge — der Median der Höhen über der Haut lag
    // am Trägerrock der Sitzenden bei −7,5 mm (sein Rock fällt weit, die nächste Haut ist das andere Bein), das weiße Kleid kam
    // über den grünen Rock. Der Abstand zweier Lagen ist derselbe wie der zur Haut — die Profis (Marvelous Designer) halten den
    // Stoff 3 mm über dem Avatar und zwei Stoffe 2 × 1,5 mm auseinander. Ein Stoff ohne Lage (der Schuh: der Guss des Fußes, kein
    // Stoff aus der Haut) liegt auf der Haut allein und trägt keine Lage über sich.
    // DIE GROBSTUFE DECKT NICHT (leib-ruhe 26, gate:kreatur-kosten (W)): `decken === false` legt die Lagen in ihre Folge, lässt
    // aber jedes Dreieck der inneren stehen — ihr Wurf ist der Wurf-Teil des Ofens, Dreieck für Dreieck (`budgetSippen`, das Soll
    // der Stufe). Gedeckt (`_tuchDecken`) warf der Mensch-Peer 13 329 Dreiecke gegen sein Soll 13 345. Jenseits ihrer Grenze
    // (40 m) misst ein Pixel ≈ 4,3 cm (1080 Zeilen, 60° Sicht) — der Stich einer inneren Lage (1–7,5 mm) liegt unter einem
    // Sechstel davon; das Verstecken zahlt sich nur nah aus.
    function tuchDrapieren(tuch, haut, meterJe, decken) {
        var e = meterJe > 0 ? meterJe : 1,
            H = haut.map(function (m) {
                var ga = m.geometry.attributes;
                return _tuchBind(m, ga.position.array, ga.position.count, ga.normal.array);
            }),
            i;
        // die Lagen im Raum der Bindung (Meter), ihre Normalen; `lagen` die Unterlage der nächsten: Haut, dann jede gelegte Lage
        var lagen = H.map(function (b) {
            return { r: b.r.map(function (v) { return v * e; }), n: b.n };
        });
        var unterlage = function () {
            var nh = 0;
            lagen.forEach(function (L) {
                nh += L.r.length / 3;
            });
            var zz = { hP: new Float64Array(3 * nh), hN: new Float64Array(3 * nh) },
                o = 0;
            lagen.forEach(function (L) {
                zz.hP.set(L.r, o);
                zz.hN.set(L.n, o);
                o += L.r.length;
            });
            _hautGitter(zz, nh);
            return zz;
        };
        var z = unterlage(),
            gelegt = 0,
            zStand = 0;
        var T = tuch.map(function (m, ti) {
            var pa = m.geometry.attributes.position,
                n = pa.count,
                b = _tuchBind(m, pa.array, n, m.geometry.attributes.normal ? m.geometry.attributes.normal.array : null),
                p = new Float64Array(3 * n);
            for (i = 0; i < 3 * n; i++) p[i] = b.r[i] * e;
            return { m: m, b: b, p: p, n: n, lage: m.userData && m.userData.__lage > 0 ? m.userData.__lage : 0, ti: ti };
        });
        T.sort(function (a, c) {
            return a.lage - c.lage || a.ti - c.ti;
        });
        var k = 0;
        T.forEach(function (L) {
            if (gelegt !== zStand) {
                z = unterlage();
                zStand = gelegt;
            }
            var m = L.m,
                pa = m.geometry.attributes.position,
                n = L.n,
                b = L.b,
                p = L.p,
                t = m.bindMatrix.elements;
            var km = _hautHeben(z, p, n, null, null, true, b.n);
            if (L.lage > 0) {
                lagen.push({ r: p, n: b.n || new Float64Array(3 * n) });
                gelegt++;
            }
            if (!km) return;
            k += km;
            for (i = 0; i < n; i++) {
                var x = p[3 * i] / e - t[12],
                    y = p[3 * i + 1] / e - t[13],
                    zz = p[3 * i + 2] / e - t[14];
                pa.array[3 * i] = b.inv[0] * x + b.inv[1] * y + b.inv[2] * zz;
                pa.array[3 * i + 1] = b.inv[3] * x + b.inv[4] * y + b.inv[5] * zz;
                pa.array[3 * i + 2] = b.inv[6] * x + b.inv[7] * y + b.inv[8] * zz;
            }
            pa.needsUpdate = true;
        });
        _tuchDecken(T, e, decken !== false);
        return k;
    }
    // DIE GEDECKTE LAGE (leib-ruhe 24, mensch.leib.stoff): was eine äußere Lage deckt, zeichnet die innere nicht — kein Dreieck,
    // kein Punkt im Gitter, keine Haut-Prüfung (`T.benutzt` in `tuchGitter`). Jede Ecke einer inneren Lage schaut längs ihrer
    // Normale nach außen: trifft der Strahl ein Dreieck einer äußeren Lage nicht weiter als ihr Abstand in der Folge
    // ((Lage außen − Lage innen) × Maßstab) plus der Schwung beider (`webe.freiM`, so weit weicht ein Punkt höchstens von seinem
    // Ziel), ist sie gedeckt; versteckt wird sie erst, wenn keine ungedeckte Ecke näher liegt als derselbe Schwung (der Saum am
    // Rand des Deckenden bleibt sichtbar, wie weit die Lagen auch gegeneinander schwingen) — ein Dreieck fällt, wenn alle drei
    // fallen. Das Verfahren der Profis (Reallusion Character Creator, „Auto Hide Mesh“: ein Strahl je Ecke bis zur äußersten Lage,
    // ein Ring sichtbarer Flächen als Puffer am Rand). Bis hier zeichnete jede Lage ganz: in der Pose häutet jede Lage mit ihren
    // eigenen Gewichten, und das grüne Kleid stach durch den Trägerrock der Frau in Fresnid (Radeon, Ruhe-Lage: 56 von 3 059
    // Paaren 1–7,5 mm außen; im Löser der Fleck am Oberschenkel); das gedeckte Kleid rechnete 6 563 Ecken mit.
    // DIE GEDECKTE ECKE HÄUTET MIT DER LAGE ÜBER IHR (leib-ruhe 26, mensch.leib.stoff): ihr Strahl trifft ein Dreieck der äußeren
    // Lage, dessen Normale ihr gleich weist (≤ `lageWinkelGrad`) — die Ecke nimmt dessen Haut-Gewichte, baryzentrisch aus seinen drei
    // Ecken (die vier stärksten Knochen, Summe 1). So hält jede Pose den Abstand der Ruhe: bis hier häutete jede Lage mit ihren
    // eigenen Gewichten, und im Gang stach die Hose am Saum des Hemds durch (der Spieler, zehn Samen, 16 Posen: 788–2 113 Ecken
    // über 1 mm außen, Median 5 mm, die Hüfte 0,8–0,95 m über der Sohle). Das Verfahren der Profis: das Kopieren der Gewichte von
    // der nächsten Fläche, nur wo sie gleich weist (Abdrashitov, Raichstat, Monsen, Hill 2023, SIGGRAPH Asia: 30°). `verstecken`
    // (die feine Stufe) nimmt danach die gedeckten Dreiecke aus dem Index; die grobe behält sie (`tuchDrapieren`).
    function _tuchDecken(T, e, verstecken) {
        var G = TUCH_GESETZ,
            frei = function (m) {
                var ud = (m.material && m.material.userData) || {},
                    w = ud.__webe || (ud.foundryMp && ud.foundryMp.webe);
                return (G.webe[w] || G.webe._).freiM;
            };
        T.forEach(function (I) {
            var ix = I.m.geometry.index;
            if (!(I.lage > 0) || !ix || !I.b.n) return;
            var aussen = T.filter(function (O) {
                return O.lage > I.lage && O.m.geometry.index;
            });
            if (!aussen.length) return;
            // die Dreiecke der äußeren Lagen in einem Fach-Gitter (Kante c); je Strahl die Fächer seiner Proben
            var c = 0.03,
                fach = new Map(),
                tri = [],
                triO = [],
                weit = 0,
                schwung = frei(I.m);
            var fk = function (x, y, z) {
                return (Math.floor(x / c) + 4096) * 67108864 + (Math.floor(y / c) + 4096) * 8192 + (Math.floor(z / c) + 4096);
            };
            aussen.forEach(function (O) {
                var a = O.m.geometry.index.array,
                    p = O.p;
                weit = Math.max(weit, (O.lage - I.lage) * e + schwung + frei(O.m));
                for (var t = 0; t + 2 < a.length; t += 3) {
                    var A = 3 * a[t], B = 3 * a[t + 1], C = 3 * a[t + 2], id = tri.length;
                    tri.push(p, A, B, C);
                    triO.push(O);
                    var x0 = Math.floor(Math.min(p[A], p[B], p[C]) / c), x1 = Math.floor(Math.max(p[A], p[B], p[C]) / c),
                        y0 = Math.floor(Math.min(p[A + 1], p[B + 1], p[C + 1]) / c), y1 = Math.floor(Math.max(p[A + 1], p[B + 1], p[C + 1]) / c),
                        z0 = Math.floor(Math.min(p[A + 2], p[B + 2], p[C + 2]) / c), z1 = Math.floor(Math.max(p[A + 2], p[B + 2], p[C + 2]) / c);
                    for (var gx = x0; gx <= x1; gx++)
                        for (var gy = y0; gy <= y1; gy++)
                            for (var gz = z0; gz <= z1; gz++) {
                                var key = (gx + 4096) * 67108864 + (gy + 4096) * 8192 + (gz + 4096),
                                    L = fach.get(key);
                                if (L) L.push(id);
                                else fach.set(key, [id]);
                            }
                }
            });
            var p = I.p,
                nn = I.b.n,
                n = I.n,
                ia = ix.array,
                benutzt = new Uint8Array(n),
                gedeckt = new Uint8Array(n),
                stempel = new Int32Array(tri.length / 4).fill(-1),
                treffer = new Int32Array(n).fill(-1),
                bary = new Float64Array(2 * n),
                v;
            for (v = 0; v < ia.length; v++) benutzt[ia[v]] = 1;
            // die Reichweite der Gewichte: ein Zwanzigstel der Diagonale der inneren Lage (Abdrashitov et al. 2023: 0,05 × die
            // Diagonale des Ziels) — so weit hängt ein weites Hemd über der Hose (in der Ruhe 11–27 mm, am Saum bis 66 mm)
            var lo = [Infinity, Infinity, Infinity],
                hi = [-Infinity, -Infinity, -Infinity];
            for (v = 0; v < 3 * n; v++) {
                lo[v % 3] = Math.min(lo[v % 3], p[v]);
                hi[v % 3] = Math.max(hi[v % 3], p[v]);
            }
            var reich = G.lageReichAnteil * Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]),
                bis = Math.max(weit, reich);
            // der Strahl (Möller–Trumbore) von der Ecke längs ihrer Normale, 0 < t ≤ bis — das nächste Dreieck im ersten Fach,
            // das trifft: bis `reich` häutet die Ecke mit ihm (`treffer`, seine Baryzentrik `bary`), bis `weit` ist sie gedeckt
            for (v = 0; v < n; v++) {
                if (!benutzt[v]) continue;
                var ox = p[3 * v], oy = p[3 * v + 1], oz = p[3 * v + 2],
                    dx = nn[3 * v], dy = nn[3 * v + 1], dz = nn[3 * v + 2],
                    tBest = Infinity;
                for (var s = 0; s <= bis + 1e-9 && tBest === Infinity; s += c / 2) {
                    var Lf = fach.get(fk(ox + s * dx, oy + s * dy, oz + s * dz));
                    if (!Lf) continue;
                    for (var li = 0; li < Lf.length; li++) {
                        var id = Lf[li];
                        if (stempel[id / 4] === v) continue;
                        stempel[id / 4] = v;
                        var P = tri[id], A = tri[id + 1], B = tri[id + 2], C = tri[id + 3],
                            e1x = P[B] - P[A], e1y = P[B + 1] - P[A + 1], e1z = P[B + 2] - P[A + 2],
                            e2x = P[C] - P[A], e2y = P[C + 1] - P[A + 1], e2z = P[C + 2] - P[A + 2],
                            hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x,
                            det = e1x * hx + e1y * hy + e1z * hz;
                        if (Math.abs(det) < 1e-12) continue;
                        var f = 1 / det,
                            sx = ox - P[A], sy = oy - P[A + 1], sz = oz - P[A + 2],
                            u = f * (sx * hx + sy * hy + sz * hz);
                        if (u < 0 || u > 1) continue;
                        var qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x,
                            w = f * (dx * qx + dy * qy + dz * qz);
                        if (w < 0 || u + w > 1) continue;
                        var tt = f * (e2x * qx + e2y * qy + e2z * qz);
                        if (tt > 0 && tt <= bis && tt < tBest) {
                            tBest = tt;
                            treffer[v] = tt <= reich ? id : -1;
                            bary[2 * v] = u;
                            bary[2 * v + 1] = w;
                        }
                    }
                }
                if (tBest <= weit) gedeckt[v] = 1;
            }
            _lageHaeuten(I, triO, tri, treffer, bary);
            if (!verstecken) return;
            // der Saum: versteckt nur, wo keine ungedeckte gezeichnete Ecke näher liegt als der Schwung beider
            var b = schwung + aussen.reduce(function (m, O) { return Math.max(m, frei(O.m)); }, 0),
                offen = new Map(),
                bk = function (x, y, z) {
                    return (Math.floor(x / b) + 4096) * 67108864 + (Math.floor(y / b) + 4096) * 8192 + (Math.floor(z / b) + 4096);
                };
            for (v = 0; v < n; v++)
                if (benutzt[v] && !gedeckt[v]) {
                    var kk = bk(p[3 * v], p[3 * v + 1], p[3 * v + 2]);
                    (offen.get(kk) || offen.set(kk, []).get(kk)).push(v);
                }
            var weg = new Uint8Array(n),
                nWeg = 0;
            for (v = 0; v < n; v++) {
                if (!gedeckt[v]) continue;
                var cx = Math.floor(p[3 * v] / b), cy = Math.floor(p[3 * v + 1] / b), cz = Math.floor(p[3 * v + 2] / b),
                    nah = false;
                for (var ax = -1; ax <= 1 && !nah; ax++)
                    for (var ay = -1; ay <= 1 && !nah; ay++)
                        for (var az = -1; az <= 1 && !nah; az++) {
                            var U = offen.get((cx + ax + 4096) * 67108864 + (cy + ay + 4096) * 8192 + (cz + az + 4096));
                            if (U)
                                for (var ui = 0; ui < U.length; ui++) {
                                    var u3 = 3 * U[ui];
                                    if (Math.hypot(p[u3] - p[3 * v], p[u3 + 1] - p[3 * v + 1], p[u3 + 2] - p[3 * v + 2]) < b) {
                                        nah = true;
                                        break;
                                    }
                                }
                        }
                if (!nah) {
                    weg[v] = 1;
                    nWeg++;
                }
            }
            if (!nWeg) return;
            // die Dreiecke: es fällt, dessen drei Ecken fallen — je Gruppe (die Materialien des Stücks) für sich
            var geo = I.m.geometry,
                gruppen = geo.groups && geo.groups.length ? geo.groups.slice() : [{ start: 0, count: ia.length, materialIndex: 0 }],
                neu = [],
                ng = [];
            gruppen.forEach(function (gr) {
                var s0 = neu.length;
                for (var t = gr.start; t + 2 < Math.min(ia.length, gr.start + gr.count); t += 3)
                    if (!(weg[ia[t]] && weg[ia[t + 1]] && weg[ia[t + 2]])) neu.push(ia[t], ia[t + 1], ia[t + 2]);
                ng.push([s0, neu.length - s0, gr.materialIndex]);
            });
            if (neu.length === ia.length) return;
            geo.setIndex(neu);
            if (geo.groups && geo.groups.length) {
                geo.clearGroups();
                ng.forEach(function (g) {
                    geo.addGroup(g[0], g[1], g[2]);
                });
            }
        });
    }
    // Die Haut-Gewichte der gedeckten Ecken einer inneren Lage `I` aus ihrem Treffer (`_tuchDecken`): Dreieck `treffer[v]` der
    // äußeren Lage `triO`, Baryzentrik `bary` — nur wo dessen Normale der Ecke gleich weist (`lageWinkelGrad`) und jeder Knochen
    // auch am Skelett der inneren hängt (sonst behält die Ecke ihre eigenen). Schreibt skinIndex/skinWeight der Geometrie; die
    // Zahl der gehäuteten Ecken steht an ihr (`__lageHaut`).
    function _lageHaeuten(I, triO, tri, treffer, bary) {
        var geo = I.m.geometry,
            ga = geo.attributes,
            sk = I.m.skeleton;
        if (!ga.skinIndex || !ga.skinWeight || !sk) return 0;
        var cosMin = Math.cos((TUCH_GESETZ.lageWinkelGrad * Math.PI) / 180),
            nn = I.b.n,
            si = ga.skinIndex.array,
            sw = ga.skinWeight.array,
            eins = ga.skinWeight.normalized && !(sw instanceof Float32Array) ? Math.pow(2, 8 * sw.BYTES_PER_ELEMENT) - 1 : 1,
            karte = new Map(),
            k = 0;
        // je äußerer Lage: ihr Knochen j → der Knochen der inneren (dasselbe Objekt, sonst derselbe Name; −1 fehlt)
        var knochen = function (O) {
            var m = karte.get(O);
            if (m) return m;
            var ob = (O.m.skeleton && O.m.skeleton.bones) || [];
            m = ob.map(function (b) {
                var x = sk.bones.indexOf(b);
                if (x < 0)
                    for (var q = 0; q < sk.bones.length && x < 0; q++) if (sk.bones[q].name === b.name) x = q;
                return x;
            });
            karte.set(O, m);
            return m;
        };
        for (var v = 0; v < treffer.length; v++) {
            var id = treffer[v];
            if (id < 0) continue;
            var O = triO[id / 4],
                P = tri[id],
                A = tri[id + 1],
                B = tri[id + 2],
                C = tri[id + 3];
            var ax = P[B] - P[A], ay = P[B + 1] - P[A + 1], az = P[B + 2] - P[A + 2],
                bx = P[C] - P[A], by = P[C + 1] - P[A + 1], bz = P[C + 2] - P[A + 2],
                nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx,
                l = Math.hypot(nx, ny, nz); // prettier-ignore
            if (!(l > 0) || (nx * nn[3 * v] + ny * nn[3 * v + 1] + nz * nn[3 * v + 2]) / l < cosMin) continue;
            var oa = O.m.geometry.attributes,
                osi = oa.skinIndex && oa.skinIndex.array,
                osw = oa.skinWeight && oa.skinWeight.array,
                kn = knochen(O),
                u = bary[2 * v],
                w = bary[2 * v + 1],
                ecken = [A / 3, B / 3, C / 3],
                anteil = [1 - u - w, u, w],
                summe = new Map(),
                fehlt = !osi || !osw;
            for (var c = 0; c < 3 && !fehlt; c++)
                for (var s = 0; s < 4; s++) {
                    var gw = anteil[c] * osw[4 * ecken[c] + s];
                    if (!(gw > 0)) continue;
                    var j = kn[osi[4 * ecken[c] + s]];
                    if (!(j >= 0)) {
                        fehlt = true;
                        break;
                    }
                    summe.set(j, (summe.get(j) || 0) + gw);
                }
            if (fehlt || !summe.size) continue;
            var vier = Array.from(summe).sort(function (x, y) {
                    return y[1] - x[1];
                }).slice(0, 4),
                ges = vier.reduce(function (t, x) {
                    return t + x[1];
                }, 0);
            // die Gewichte in der Skala der Spalte (normiert ganzzahlig: Uint16 trägt 1 als 65 535), der Rest der Rundung am stärksten
            var rest = eins;
            for (s = 3; s >= 0; s--) {
                var q = s >= vier.length ? 0 : s ? (eins === 1 ? vier[s][1] / ges : Math.round((eins * vier[s][1]) / ges)) : rest;
                si[4 * v + s] = s < vier.length ? vier[s][0] : 0;
                sw[4 * v + s] = q;
                rest -= q;
            }
            // die Lage, mit der sie häutet: ihr folgt sie auch im Löser (`tuchGitter`, die Eltern aus deren Punkten)
            (geo.userData.__lageAn || (geo.userData.__lageAn = new Float32Array(treffer.length)))[v] = O.lage;
            k++;
        }
        if (k) {
            ga.skinIndex.needsUpdate = ga.skinWeight.needsUpdate = true;
            geo.userData.__lageHaut = (geo.userData.__lageHaut || 0) + k;
        }
        return k;
    }
    // DER TAKT DES TUCHS: die Stufe des Gitters am Schirm (`pxM` Bildpunkte je Meter am Leib; ohne: die feinste — das Labor),
    // die Knochen des Bilds (die Welt-Matrizen müssen stehen), daraus je Punkt seine Haut-Pose (das Ziel) und DIE SCHWERE ALS
    // ABWEICHUNG: das Tuch hängt in der Ruhe-Pose des Ofens schon unter der Schwere (die Drapierung ist seine Gestalt) — es fällt um
    // das, was die Pose an der Lotrechten seines Punkts ändert (g − g · R(unten); R die Drehung seiner Blend-Matrix: der stehende
    // Leib trägt keine, der gebeugte lässt sein Tuch zur Erde fallen, bis Bindung und Halter es halten). Dann die Haut des Bilds,
    // soweit das Tuch sie erreicht, in ihrem Gitter (`_hautGitter`), EIN Löser-Schritt um dt — dann die Abweichung jedes Punkts
    // zurück in den Raum der Bindung (die Inverse seiner Blend-Matrix) in die Positionen der Meshes und, über die Eltern, der
    // Folger. dt ≤ 0 oder ein Sprung (> sprungS) setzt das Tuch in die Haut-Pose. Stehen alle Knochen und ruht das Tuch, rechnet
    // nichts. Antwort: true, wenn Positionen neu sind (der Wirt lädt sie hoch).
    function tuchTakt(z, dt, pxM) {
        if (!z || z.art !== "tuch") return false;
        var t0 = typeof performance !== "undefined" ? performance.now() : 0;
        if (pxM > 0) {
            var L = _tuchStufeWahl(z, pxM);
            if (L !== z.stufe) _tuchStufe(z, L);
        }
        // DIE RUHE DER POSE (leib-ruhe 24, Gebot 7 — die Kosten gehören der Änderung): ruht das Tuch, rechnet der Leib erst, wenn
        // seine Pose sich seit dem letzten Fall so weit geändert hat, dass eine Ecke um mehr als `luftM` wandern kann — der
        // Abstand, den das Tuch über der Haut hält (Marvelous Designer: Skin Offset 3 mm): darunter erreicht keine Haut das Tuch.
        // Die Schranke je Knochen: √3 · (größte Änderung der Drehung × Reichweite des Gitters + größte Änderung des Versatzes).
        // Bis hier rechnete jede Änderung über 1e-6 Ziel und Ruhe-Probe: der Atem eines stehenden Bewohners trug je Bild das
        // Ziel aller Punkte (die Frau in Fresnid, 10 264 Punkte: 1–2 ms je Bild für ein ruhendes Tuch).
        var reg = 0;
        for (var s = 0; s < z.skel.length; s++) {
            var B = _tuchKnochen(z.skel[s], z.skelB[s]),
                A = z.skelAlt[s];
            if (z.mj !== 1) for (var bm = 0; bm < B.length; bm++) B[bm] *= z.mj;
            for (var o16 = 0; o16 < B.length; o16 += 16) {
                // um die Mitte c des Gitters: ΔM · r = ΔR · (r − c) + (ΔR · c + Δv)
                var dr = 0,
                    c = z.gitter.mitte,
                    dv = 0;
                for (var e = 0; e < 11; e++) if ((e & 3) !== 3) dr = Math.max(dr, Math.abs(B[o16 + e] - A[o16 + e]));
                for (var ax3 = 0; ax3 < 3; ax3++) {
                    var d3 = B[o16 + 12 + ax3] - A[o16 + 12 + ax3];
                    for (var k3 = 0; k3 < 3; k3++) d3 += (B[o16 + 4 * k3 + ax3] - A[o16 + 4 * k3 + ax3]) * c[k3];
                    dv = Math.max(dv, Math.abs(d3));
                }
                reg = Math.max(reg, Math.sqrt(3) * (dr * z.gitter.reich + dv));
            }
        }
        if (z.ruht && !z.frisch && reg < TUCH_GESETZ.luftM) {
            if (dt > 0) z.dtRuhe = (z.dtRuhe || 0) + dt;
            return false;
        }
        for (s = 0; s < z.skel.length; s++) z.skelAlt[s].set(z.skelB[s]);
        // die Zeit seit dem letzten Fall (die Ruhe-Probe misst das Ziel über sie, höchstens bis zum Sprung)
        var dtR = Math.min(dt + (z.dtRuhe || 0), TUCH_GESETZ.sprungS);
        z.dtRuhe = 0;
        var Q = z.gitter,
            S = z.S,
            p = z.p,
            M = z.M,
            ziel = z.ziel,
            zN = z.zielN,
            gA = z.gAbw,
            gS = LEIB.sprung.refG,
            i;
        // die Ziele: die Haut-Pose jedes Punkts, ihre Normale, die Schwere seiner Pose
        for (var j = 0; j < S.n; j++) {
            var g = S.idx[j],
                ti = Q.teilVon[g],
                T = Q.teile[ti],
                Bk = z.skelB[z.simSk[ti]],
                o = 12 * j;
            i = g - T.off;
            _tuchBlend(Bk, T.bi, T.bw, i, M, o);
            var rx = T.r[3 * i], ry = T.r[3 * i + 1], rz = T.r[3 * i + 2];
            ziel[3 * j] = M[o] * rx + M[o + 3] * ry + M[o + 6] * rz + M[o + 9];
            ziel[3 * j + 1] = M[o + 1] * rx + M[o + 4] * ry + M[o + 7] * rz + M[o + 10];
            ziel[3 * j + 2] = M[o + 2] * rx + M[o + 5] * ry + M[o + 8] * rz + M[o + 11];
            if (T.nrm) {
                var nx = T.nrm[3 * i], ny = T.nrm[3 * i + 1], nz = T.nrm[3 * i + 2],
                    ax = M[o] * nx + M[o + 3] * ny + M[o + 6] * nz,
                    ay = M[o + 1] * nx + M[o + 4] * ny + M[o + 7] * nz,
                    az = M[o + 2] * nx + M[o + 5] * ny + M[o + 8] * nz,
                    al = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
                zN[3 * j] = ax / al;
                zN[3 * j + 1] = ay / al;
                zN[3 * j + 2] = az / al;
            }
            // die Lotrechte der Ruhe (−y der Bindung) in der Pose: −(Spalte y der Blend-Matrix), normiert
            var ul = Math.sqrt(M[o + 3] * M[o + 3] + M[o + 4] * M[o + 4] + M[o + 5] * M[o + 5]) || 1;
            gA[3 * j] = (gS * M[o + 3]) / ul;
            gA[3 * j + 1] = -gS + (gS * M[o + 4]) / ul;
            gA[3 * j + 2] = (gS * M[o + 5]) / ul;
        }
        // ruht das Tuch und beschleunigt sein Ziel kaum (das Wiegen, der Atem des stehenden Leibs), trägt es seine Abweichung starr
        // mit: keine Haut, kein Schritt, nichts hochzuladen
        var sprung = z.frisch || !(dt > 0) || dt > TUCH_GESETZ.sprungS;
        _ruheProbe(z, sprung ? 0 : dtR);
        if (z.ruht && !sprung && z.rA < z.ruheA) {
            _zielWeiter(z, dtR);
            return false;
        }
        // die Haut des Bilds, soweit das Tuch sie erreicht: jede nahe Ecke durch ihre Knochen, ins Gitter der Haut
        var hP = z.hP,
            hN = z.hN,
            mF = z.mF,
            nh = 0;
        for (var hi = 0; hi < Q.haut.length; hi++) {
            var H = Q.haut[hi],
                Bh = z.skelB[z.hautSk[hi]],
                NH = H.nah;
            for (var hk = 0; hk < NH.length; hk++) {
                var v = NH[hk],
                    jh = 3 * nh;
                _tuchBlend(Bh, H.bi, H.bw, v, mF, 0);
                var x = H.r[3 * v], y = H.r[3 * v + 1], zz = H.r[3 * v + 2];
                hP[jh] = mF[0] * x + mF[3] * y + mF[6] * zz + mF[9];
                hP[jh + 1] = mF[1] * x + mF[4] * y + mF[7] * zz + mF[10];
                hP[jh + 2] = mF[2] * x + mF[5] * y + mF[8] * zz + mF[11];
                var hx = H.nrm[3 * v], hy = H.nrm[3 * v + 1], hz = H.nrm[3 * v + 2],
                    bx = mF[0] * hx + mF[3] * hy + mF[6] * hz,
                    by = mF[1] * hx + mF[4] * hy + mF[7] * hz,
                    bz = mF[2] * hx + mF[5] * hy + mF[8] * hz,
                    bl = Math.sqrt(bx * bx + by * by + bz * bz) || 1;
                hN[jh] = bx / bl;
                hN[jh + 1] = by / bl;
                hN[jh + 2] = bz / bl;
                nh++;
            }
        }
        _hautGitter(z, nh);
        // der Sprung (der erste Takt, eine Pause, ein Teleport, eine neue Stufe): das Tuch steht in der Haut-Pose, der Löser
        // beginnt in Ruhe
        if (sprung) {
            p.set(ziel);
            z.q.set(ziel);
            z.zielAlt.set(ziel);
            z.zielD.fill(0);
            z.dtAlt = 0;
            z.frisch = false;
            for (var pj = 0, pa = z.paare; pj < z.laenge.length; pj++) {
                var ia = 3 * pa[2 * pj],
                    ib = 3 * pa[2 * pj + 1];
                z.laenge[pj] = Math.hypot(ziel[ib] - ziel[ia], ziel[ib + 1] - ziel[ia + 1], ziel[ib + 2] - ziel[ia + 2]);
            }
            z.ruht = false;
            z.still = 0;
            z.kontakt.fill(0);
            _tuchKollision(z);
            z.q.set(p);
            for (i = 0; i < 3 * z.n; i++) z.abw[i] = p[i] - ziel[i];
        } else {
            z.kontaktAlt.set(z.kontakt);
            z.kontakt.fill(0);
            if (!xpbdSchritt(z, dt, null)) return false;
        }
        _tuchSchreiben(z);
        z.ms = (typeof performance !== "undefined" ? performance.now() : 0) - t0;
        return true;
    }
    // Die Abweichung jedes Punkts von seiner Haut-Pose, zurück in den Raum der Bindung (Blend⁻¹); jede Ecke der Meshes trägt das
    // Mittel ihrer Eltern (die Folger) in den Raum der Geometrie (bindMatrix⁻¹). Ein Folger, dem die Haut in der Ruhe nahe liegt, liegt selbst über ihr (dieselbe Kollision, Ecke für Ecke, durch ihre eigenen Knochen).
    function _tuchSchreiben(z) {
        var Q = z.gitter,
            S = z.S,
            p = z.p,
            ziel = z.ziel,
            M = z.M,
            inv = z.inv,
            dB = z._dB,
            j;
        for (j = 0; j < S.n; j++) {
            var dx = p[3 * j] - ziel[3 * j],
                dy = p[3 * j + 1] - ziel[3 * j + 1],
                dz = p[3 * j + 2] - ziel[3 * j + 2];
            _m3inv(M, 12 * j, inv);
            dB[3 * j] = inv[0] * dx + inv[1] * dy + inv[2] * dz;
            dB[3 * j + 1] = inv[3] * dx + inv[4] * dy + inv[5] * dz;
            dB[3 * j + 2] = inv[6] * dx + inv[7] * dy + inv[8] * dz;
        }
        for (var ti = 0; ti < Q.teile.length; ti++) {
            var T = Q.teile[ti];
            _tuchFolgen(z, T, S.simF[ti], z.simPos[ti], z.skelB[z.simSk[ti]]);
        }
        for (var fi = 0; fi < Q.folge.length; fi++) _tuchFolgen(z, Q.folge[fi], S.folgeF[fi], z.folgePos[fi], z.skelB[z.folgeSk[fi]]);
    }
    // Ein Mesh schreibt seine Ecken: jede folgt ihren Eltern `F`; die gedeckte Ecke (nicht im Index, `D.benutzt`) ist nie im Bild
    function _tuchFolgen(z, D, F, pos, Bk) {
        var a = pos.array,
            fI = D.bInv,
            dB = z._dB,
            mF = z.mF,
            inv = z.inv,
            pt = z._pt || (z._pt = new Float64Array(3)),
            sN = z.sitz ? z._sitzNah : null;
        for (var i = 0; i < D.n; i++) {
            if (D.benutzt && !D.benutzt[i]) continue;
            var o = 3 * i;
            var e0 = 3 * F.eltern[o], e1 = 3 * F.eltern[o + 1], e2 = 3 * F.eltern[o + 2],
                g0 = F.gew[o], g1 = F.gew[o + 1], g2 = F.gew[o + 2];
            var ux = g0 * dB[e0] + g1 * dB[e1] + g2 * dB[e2],
                uy = g0 * dB[e0 + 1] + g1 * dB[e1 + 1] + g2 * dB[e2 + 1],
                uz = g0 * dB[e0 + 2] + g1 * dB[e1 + 2] + g2 * dB[e2 + 2];
            // die Ecke selbst gegen die Haut, wenn sie ihr in der Ruhe nahe liegt: in die Welt durch ihre Knochen, gehoben, zurück
            if (D.nahe[i]) {
                _tuchBlend(Bk, D.bi, D.bw, i, mF, 0);
                var rx = D.r[o] + ux, ry = D.r[o + 1] + uy, rz = D.r[o + 2] + uz;
                pt[0] = mF[0] * rx + mF[3] * ry + mF[6] * rz + mF[9];
                pt[1] = mF[1] * rx + mF[4] * ry + mF[7] * rz + mF[10];
                pt[2] = mF[2] * rx + mF[5] * ry + mF[8] * rz + mF[11];
                var wx = pt[0], wy = pt[1], wz = pt[2],
                    fn = null;
                // die Normale des Folgers (sein Fuß, `_hautPruefen`): seine Ruhe-Normale durch dieselben Knochen
                if (D.nrm) {
                    fn = z._fn || (z._fn = new Float64Array(3));
                    var ax = D.nrm[o], ay = D.nrm[o + 1], az = D.nrm[o + 2];
                    fn[0] = mF[0] * ax + mF[3] * ay + mF[6] * az;
                    fn[1] = mF[1] * ax + mF[4] * ay + mF[7] * az;
                    fn[2] = mF[2] * ax + mF[5] * ay + mF[8] * az;
                    var fl = Math.sqrt(fn[0] * fn[0] + fn[1] * fn[1] + fn[2] * fn[2]) || 1;
                    fn[0] /= fl;
                    fn[1] /= fl;
                    fn[2] /= fl;
                }
                if (_hautHeben(z, pt, 1, null, null, true, fn)) {
                    var cx = pt[0] - wx, cy = pt[1] - wy, cz = pt[2] - wz;
                    _m3inv(mF, 0, inv);
                    ux += inv[0] * cx + inv[1] * cy + inv[2] * cz;
                    uy += inv[3] * cx + inv[4] * cy + inv[5] * cz;
                    uz += inv[6] * cx + inv[7] * cy + inv[8] * cz;
                }
            }
            // der Sitz (leib-ruhe 26, `_tuchSitz`): trägt ein Elter den Sitz nah, prüft die Ecke ihn selbst — in die Welt durch ihre
            // Knochen, auf die Fläche gehoben, zurück (die Zelle des Gitters ist 7–14 cm: zwischen gehobenen Punkten hing der Rock
            // sonst weiter durch die Bank, 384 gezeichnete Ecken bis 38 cm tief)
            if (sN && (sN[e0 / 3] || sN[e1 / 3] || sN[e2 / 3])) {
                _tuchBlend(Bk, D.bi, D.bw, i, mF, 0);
                var sx = D.r[o] + ux, sy = D.r[o + 1] + uy, sz = D.r[o + 2] + uz,
                    hub = _sitzHub(z.sitz, mF[0] * sx + mF[3] * sy + mF[6] * sz + mF[9], mF[1] * sx + mF[4] * sy + mF[7] * sz + mF[10], mF[2] * sx + mF[5] * sy + mF[8] * sz + mF[11], 0); // prettier-ignore
                if (hub > 0) {
                    _m3inv(mF, 0, inv);
                    ux += inv[1] * hub;
                    uy += inv[4] * hub;
                    uz += inv[7] * hub;
                }
            }
            a[o] = D.ruhe[o] + fI[0] * ux + fI[1] * uy + fI[2] * uz;
            a[o + 1] = D.ruhe[o + 1] + fI[3] * ux + fI[4] * uy + fI[5] * uz;
            a[o + 2] = D.ruhe[o + 2] + fI[6] * ux + fI[7] * uy + fI[8] * uz;
        }
        pos.needsUpdate = true;
    }
    // DIE RUHE DES TUCHS: jedes Mesh kehrt in seine Ruhe-Lage zurück (der Leib verlässt die Nähe, die Stufe wechselt) — der Zustand
    // beginnt beim nächsten Takt frisch.
    function tuchRuhe(z) {
        if (!z || z.art !== "tuch") return z;
        var Q = z.gitter;
        Q.teile.concat(Q.folge).forEach(function (T, i) {
            var pos = i < Q.teile.length ? z.simPos[i] : z.folgePos[i - Q.teile.length];
            pos.array.set(T.ruhe);
            pos.needsUpdate = true;
        });
        z.frisch = true;
        return z;
    }

    // ── Der Namensraum (Vertrag v1.1 §7 + §8 MESHFREI) ──
    root.__koerperCore = {
        VERSION: VERSION,
        labProportionen: labProportionen,
        // w28-leib-genom — der Bau als Daten-Gesetz aus dem Genom (Leser: labProportionen · der Roller der Welt · der Leib auf den
        // Knochen seiner Gestalt)
        BAU_GESETZ: BAU_GESETZ,
        ALTER_GESETZ: ALTER_GESETZ,
        alterRegler: alterRegler,
        alterJahre: alterJahre,
        alterPyramide: alterPyramide,
        alterKinder: alterKinder,
        epochenAlter: epochenAlter,
        wuchs: wuchs,
        alterLeib: alterLeib,
        alterGeschlecht: alterGeschlecht,
        alterAbstand: alterAbstand,
        BAU_SOLL: BAU_SOLL,
        KETTE_GELENKE: KETTE_GELENKE,
        leibBau: leibBau,
        bauWurf: bauWurf,
        kopfWurf: kopfWurf,
        leibBauRuhe: leibBauRuhe,
        leibBauAuf: leibBauAuf,
        leibBauArme: leibBauArme,
        labMorph: labMorph,
        labLandmarks: labLandmarks,
        bauMensch: bauMensch,
        morphAuf: morphAuf,
        // w11-koerper — die Ruhe der Arme (Leser: morphAuf), ihr Urteil am Guss (Leser: die Linse gate:mensch-anatomie RUHE) und die
        // Anlage, mit der die Rumpf-Hülle dem ruhenden Arm weicht (Leser: der Mensch-Guss)
        ARM_RUHE: ARM_RUHE,
        armRuheUrteil: armRuheUrteil,
        leibGussGestellt: leibGussGestellt,
        leibUrteil: leibUrteil,
        // w28-leib-nah — das Urteil des Kleids am Guss und seine Bänder (Leser: die Linse gate:mensch-anatomie KLEID)
        kleidUrteil: kleidUrteil,
        KLEID_SOLL: KLEID_SOLL,
        leibKanon: leibKanon,
        gussNetze: gussNetze,
        kopfGussUrteil: kopfGussUrteil,
        kalotteUrteil: kalotteUrteil,
        lidLage: lidLage,
        haarGrenze: haarGrenze,
        randRinge: randRinge,
        armAnlage: armAnlage,
        MATERIAL_KLASSEN: MATERIAL_KLASSEN,
        HAUT_LOOK: HAUT_LOOK,
        HAAR_LOOK: HAAR_LOOK,
        HAAR_STRICH: HAAR_STRICH,
        haarAchse: haarAchse,
        haarLappen: haarLappen,
        haarFlimmern: haarFlimmern,
        haarGlanzSelbsttest: haarGlanzSelbsttest,
        lichtSelbsttest: lichtSelbsttest,
        MENSCH_GESTALT: MENSCH_GESTALT,
        MENSCH_SOLL: MENSCH_SOLL,
        KOPF_SOLL: KOPF_SOLL,
        LEIB_SOLL: LEIB_SOLL,
        LEIB_RELIEF: LEIB_RELIEF,
        leibRelief: leibRelief,
        LEIB_FORM_SOLL: LEIB_FORM_SOLL,
        leibFormUrteil: leibFormUrteil,
        kopfToene: kopfToene,
        // w12-gesicht — das Gesicht im Bild: seine Züge unter seinem Licht (Leser: werkbank bild, die Soll-Tafel mensch-kopf) und sein
        // Selbsttest mit Mutanten (Leser: diag-kamera-laub K5)
        gesichtMasse: gesichtMasse,
        gesichtSelbsttest: gesichtSelbsttest,
        haarKappe: haarKappe,
        HAAR_VOLUMEN: HAAR_VOLUMEN,
        // studios.K1 — die Fülle des Leibs (der Regler mass): das Unterhaut-Fett je Gelenk (Leser: der Mensch-Guss)
        MENSCH_FETT: MENSCH_FETT,
        fettDepot: fettDepot,
        // mensch.K4 — das Gesicht aus dem Genom: die Bereiche der vier Achsen (Leser: der Genom-Roller des Wirts, die Linsen)
        GESICHT_GENOM: GESICHT_GENOM,
        // mensch.K4 — die Schnitte mit Volumen (je Stil die Kappe): die Gestalten einer Siedlung wählen aus ihnen
        HAAR_KAPPE: HAAR_KAPPE,
        // w26-leib-raum — der EINE Leib-Raum der Menge: die Achsen und ihre Knoten, die Vorlage, der Punkt einer Person (Leser: der
        // Ofen der Mengen-Stufen, der Wirt: Genom-Roller und Satz der Bewohner)
        LEIB_RAUM: LEIB_RAUM,
        leibRaumVorlage: leibRaumVorlage,
        leibRaumPunkt: leibRaumPunkt,
        // mensch.K4 — die Töne des Menschen: der Ton je Stoff-Klasse, die Braue, die Palette (Leser: der Ofen, der Wirt)
        MENSCH_TON: MENSCH_TON,
        KOPF_TON: KOPF_TON,
        menschTon: menschTon,
        brauTon: brauTon,
        menschPalette: menschPalette,
        SKIN_TONES: SKIN_TONES,
        CLOTH_COLORS: CLOTH_COLORS,
        // V18.463 — die Hüllen-Maschine (verbatim, THREE-frei):
        surfaceNets: surfaceNets,
        kleidZonen: kleidZonen,
        beckenTeile: function () {
            return _kleidRumpf(true);
        },
        haarStreu: haarStreu,
        HAIR_COLORS: HAIR_COLORS,
        DIAL_MAP: DIAL_MAP,
        STUDIO_VERTRAG: STUDIO_VERTRAG,
        MESHFREI: MESHFREI,
        PORTAL_RENDER_CONFIG: PORTAL_RENDER_CONFIG,
        PRESETS: PRESETS,
        PARAMS_BY_KIND: { koerper: PARAMS },
        // B8 — der Stammbaum (studios.K5): wie das Buch sich und seine Arten nennt (der Wirt leitet den EINEN Baum ab)
        // (die Art `tafel`: der Tisch am Platz aus TAGES_GESETZ.tafel, `tafelSubstanz` — der Bauplan tafel_dorf nennt sein Buch)
        STAMMBAUM: { studio: "Da Vinci", arten: { koerper: "Gestalt des Spielers", tafel: "Tafeln des Orts" } },
        LEIB: LEIB,
        WEBE: WEBE,
        // mensch.K2 — DER TAG (VERHALTEN): das Gesetz, die Orte und die Bindung der Ziel-Kette, der Plan der Stunde (Leser: _bewohnerListe, _bewohnerSoll)
        TAGES_GESETZ: TAGES_GESETZ,
        tagesOrte: tagesOrte,
        tagesBindung: tagesBindung,
        tagesWege: tagesWege,
        tagesGaenge: tagesGaenge,
        tagesPlan: tagesPlan,
        andachtPlatz: andachtPlatz,
        andachtBlock: andachtBlock,
        andachtWeiche: andachtWeiche,
        tafelForm: tafelForm,
        tafelnAmPlatz: tafelnAmPlatz,
        tafelSubstanz: tafelSubstanz,
        TAFEL_BAUPLAENE: TAFEL_BAUPLAENE,
        tafelReihe: tafelReihe,
        tafelRunde: tafelRunde,
        tafelStunden: tafelStunden,
        andachtDa: andachtDa,
        tafelIsst: tafelIsst,
        tafelGedeck: tafelGedeck,
        tagesKette: tagesKette,
        tagesAtus: tagesAtus,
        tagesAtusSoll: tagesAtusSoll,
        tagesSpielAnteil: tagesSpielAnteil,
        tagesFrei: tagesFrei,
        tagesEinkaeufer: tagesEinkaeufer,
        tagesEinkaufFuer: tagesEinkaufFuer,
        tagesEinkaufStaende: tagesEinkaufStaende,
        tagesZiel: tagesZiel,
        tagesZug: tagesZug,
        tagesHaltung: tagesHaltung,
        // kollektiv#2 — DER SCHRECK WANDERT: die Distanz der Gefahr und die Reaktionszeit des Samens (Leser: _bewohnerSchreckTakt)
        SCHRECK_GESETZ: SCHRECK_GESETZ,
        schreckHoerweite: schreckHoerweite,
        schreckZeit: schreckZeit,
        // seuche#2 — DIE SEUCHE: der Erreger, die Kontakte der Ketten, der Ausbruch (Leser: _bewohnerSeuche, _bewohnerLauf krank)
        SEUCHE_GESETZ: SEUCHE_GESETZ,
        seucheKontakte: seucheKontakte,
        seucheAusbruch: seucheAusbruch,
        seucheBeginn: seucheBeginn,
        // rollen-des-tages — die Tat der Rolle: das Revier der Streife, die Haushalte mit Jäger, die Beute des Tags (Leser: _bewohnerListe, _bewohnerBeute)
        tagesStreife: tagesStreife,
        tagesJagdHaushalte: tagesJagdHaushalte,
        tagesJagdWahl: tagesJagdWahl,
        tagesBeute: tagesBeute,
        // leib-liest-satz — DER LEIB LIEST SEINEN SATZ (Leser: _bewohnerGemuet, _koerperMotionProfile, _bewohnerStaende, _bewohnerTracht)
        LEIB_SATZ: LEIB_SATZ,
        leibSatzProfil: leibSatzProfil,
        leibKunst: leibKunst,
        leibSatzNamen: leibSatzNamen,
        // leib-liest-satz-2 — DER GANG LIEST DEN SATZ (Leser: _animateHumanoidRig → leibRigPose, _bewohnerGang, _bewohnerGangPose)
        leibSatzPose: leibSatzPose,
        leibSatzTempo: leibSatzTempo,
        leibSatzBand: leibSatzBand,
        trachtSoll: trachtSoll,
        trachtClo: trachtClo,
        trachtDesTags: trachtDesTags,
        trachtFarbe: trachtFarbe,
        // mensch.sport regeln · mannschaft · arena · geistspiel #1 — DIE REGEL-GRAMMATIK (Leser: _spielTag, tagesPlan orte.spiel, _bewohnerKopf)
        SPIEL_GESETZ: SPIEL_GESETZ,
        spielLeib: spielLeib,
        spielLeistung: spielLeistung,
        spielKlasse: spielKlasse,
        spielKampf: spielKampf,
        spielBrett: spielBrett,
        brettErlaubt: brettErlaubt,
        spielGaesteWahl: spielGaesteWahl,
        spielProgramm: spielProgramm,
        TRAUBE: TRAUBE,
        spielTischPartie: spielTischPartie,
        spielGeschehen: spielGeschehen,
        // mensch.wirtschaft markt S1 · handel S1 — DER BESTAND (die erhaltene Größe; Leser: _bestandHalter, _bestandTausch, _bestandAnkunft, _bestandBild)
        BESTAND_GESETZ: BESTAND_GESETZ,
        tagesFenster: tagesFenster,
        bestandStunden: bestandStunden,
        bestandHalter: bestandHalter,
        bestandAm: bestandAm,
        bestandFassen: bestandFassen,
        bestandNimm: bestandNimm,
        bestandGib: bestandGib,
        bestandAnkunft: bestandAnkunft,
        bestandZiel: bestandZiel,
        scheuneHalter: scheuneHalter,
        scheuneFassen: scheuneFassen,
        // mensch.wirtschaft.energie#2 — DER MEHLBODEN DER MÜHLE (Leser: _mehlImOrt)
        MEHL_GESETZ: MEHL_GESETZ,
        mehlbodenHalter: mehlbodenHalter,
        mehlbodenMahlen: mehlbodenMahlen,
        // mensch.wirtschaft.stoffstrom#1 — DIE STOFFSTROM-KETTE (Erz → Barren → Werkzeug; Leser: _stoffstromAnlegen, _stoffstromFassen, _stoffstromZensus)
        stoffstromHalter: stoffstromHalter,
        stoffstromFassen: stoffstromFassen,
        stoffstromOrte: stoffstromOrte,
        stoffstromHaldeForm: stoffstromHaldeForm,
        // Die Lab-Quellen (die Shell liest DIESE eine Quelle — Aliasse):
        START_PARAMS: START_PARAMS,
        MOTION: MOTION,
        AUGEN_VIS: AUGEN_VIS,
        KPMUL_VIS: KPMUL_VIS,
        // die Bewegungs-Zeile des Menschen (fx.bewegung) — der EINE Takt liest sie über leibGesetz
        bewegung: PRESETS.mensch.fx.bewegung,
        // w4-koerper-park — DER EINE BEWEGUNGS-TAKT DES LEIBS (Welt und Labor rufen dieselben Funktionen, LEIB_TAKT oben)
        VERB_GESETZ: VERB_GESETZ,
        VERB_POSE: VERB_POSE,
        VERB_SOLL: VERB_SOLL,
        leibPoseWinkel: leibPoseWinkel,
        leibTaktZeile: leibTaktZeile,
        LEIB_TAKT_NAMEN: LEIB_TAKT_NAMEN,
        leibSollUrteil: leibSollUrteil,
        MOTION_RIG_MAP: MOTION_RIG_MAP,
        leibGesetz: leibGesetz,
        leibMassstab: leibMassstab,
        hautGewichtGanz: hautGewichtGanz,
        leibMasse: leibMasse,
        leibGroesse: leibGroesse,
        leibWerte: leibWerte,
        VERB_TAFEL: VERB_TAFEL,
        leibVerben: leibVerben,
        leibGehen: leibGehen,
        leibSchwung: leibSchwung,
        leibKoennen: leibKoennen,
        KOENNEN_BEZUG: KOENNEN_BEZUG,
        leibVec: leibVec,
        leibZustand: leibZustand,
        leibRichtung: leibRichtung,
        leibSprungKraft: leibSprungKraft,
        leibAbdruck: leibAbdruck,
        leibSprungKlemme: leibSprungKlemme,
        leibSprung: leibSprung,
        leibLuftsprung: leibLuftsprung,
        leibPlan: leibPlan,
        leibImpuls: leibImpuls,
        leibFall: leibFall,
        leibLandung: leibLandung,
        LEIB_STOSS: LEIB_STOSS,
        LEIB_STOSS_FELDER: LEIB_STOSS_FELDER,
        leibStossMerke: leibStossMerke,
        leibStossLesen: leibStossLesen,
        leibStossSchritt: leibStossSchritt,
        leibStossFuss: leibStossFuss,
        leibStossPose: leibStossPose,
        leibVerbTakt: leibVerbTakt,
        leibSchaukelSchritt: leibSchaukelSchritt,
        leibWippeSchritt: leibWippeSchritt,
        leibRutschSchritt: leibRutschSchritt,
        leibGeraetAusschwingen: leibGeraetAusschwingen,
        leibSchwenk: leibSchwenk,
        leibSchwenkPunkt: leibSchwenkPunkt,
        leibGangBlend: leibGangBlend,
        leibZweiKnochen: leibZweiKnochen,
        leibGangTakt: leibGangTakt,
        leibRig: leibRig,
        leibRigNeutral: leibRigNeutral,
        leibRigEingeschwungen: leibRigEingeschwungen,
        GESTE: GESTE,
        STAND: STAND,
        leibStandBein: leibStandBein,
        leibStandBlick: leibStandBlick,
        leibStandTun: leibStandTun,
        leibTunWert: leibTunWert,
        leibGeste: leibGeste,
        leibStandAtem: leibStandAtem,
        leibStandZeile: leibStandZeile,
        leibStandZeit: leibStandZeit,
        leibRigPose: leibRigPose,
        leibEllbogenLot: leibEllbogenLot,
        leibKette: leibKette,
        leibSohle: leibSohle,
        leibGussLage: leibGussLage,
        leibSitz: leibSitz,
        leibGlieder: leibGlieder,
        leibPose: leibPose,
        leibVerbPose: leibVerbPose,
        leibLuftPose: leibLuftPose,
        // DAS WEICHE GESETZ (physik.K4 · haar.K4): der EINE XPBD-Löser — die Kette des Seils, das Gitter des Tuchs
        xpbdSchritt: xpbdSchritt,
        xpbdKette: xpbdKette,
        TUCH_GESETZ: TUCH_GESETZ,
        tuchGitter: tuchGitter,
        tuchZustand: tuchZustand,
        tuchTakt: tuchTakt,
        tuchRuhe: tuchRuhe,
        tuchDrapieren: tuchDrapieren,
    };
})(typeof self !== "undefined" ? self : globalThis);
